import { Router } from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import { prisma, UserRole } from "@18bites/db";
import {
  otpRequestSchema,
  otpVerifySchema,
  kitchenLoginSchema,
  playerProfileUpdateSchema,
  googleSignInSchema,
  demoSignInSchema,
} from "@18bites/shared";
import { config } from "../config";
import { DEMO_EMAILS } from "../lib/demoUsers";
import { generateOtp, hashOtp } from "../lib/crypto";
import { verifyGoogleIdToken } from "../lib/googleAuth";
import { assertPortalAccess, type AuthPortal } from "../lib/portalAccess";
import { canRevealDevOtp } from "../lib/otpPolicy";
import { sendSms } from "../lib/sms";
import { issueSession } from "../lib/session";
import { signAccessToken, verifyRefreshToken } from "../lib/jwt";
import type { AuthRequest } from "../middleware/auth";
import { authenticate } from "../middleware/auth";
import type { UserRole as SharedUserRole } from "@18bites/shared";

const router = Router();

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many OTP requests" },
});

router.post("/otp/request", otpLimiter, async (req, res) => {
  const parsed = otpRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { phone, role } = parsed.data;
  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  let user = await prisma.user.findUnique({
    where: { phone },
    include: { riderProfile: true },
  });

  if (role === "PLAYER") {
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          roles: [UserRole.PLAYER],
        },
        include: { riderProfile: true },
      });
    } else if (!user.roles.includes(UserRole.PLAYER)) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          roles: { set: [...new Set([...user.roles, UserRole.PLAYER])] },
        },
        include: { riderProfile: true },
      });
    }
  } else if (role === "RIDER") {
    if (!user?.roles.includes(UserRole.RIDER)) {
      res.status(403).json({
        error: "Rider accounts are created by an administrator. Use a seeded rider phone or contact ops.",
      });
      return;
    }
    if (!user.riderProfile) {
      await prisma.riderProfile.create({ data: { userId: user.id } });
      user = await prisma.user.findUnique({
        where: { phone },
        include: { riderProfile: true },
      });
    }
  }

  if (!user) {
    res.status(500).json({ error: "Could not resolve user for OTP" });
    return;
  }

  await prisma.otpChallenge.create({
    data: {
      phone,
      codeHash: hashOtp(code),
      expiresAt,
      userId: user.id,
    },
  });

  await sendSms(phone, `Your 18Bites verification code is ${code}. Valid for 10 minutes.`);

  const devPayload = canRevealDevOtp(phone) ? { devCode: code } : {};

  res.json({ ok: true, message: "OTP sent", ...devPayload });
});

router.post("/otp/verify", async (req, res) => {
  const parsed = otpVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { phone, code } = parsed.data;

  const challenge = await prisma.otpChallenge.findFirst({
    where: { phone },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge || challenge.expiresAt < new Date()) {
    res.status(400).json({ error: "OTP expired or not found" });
    return;
  }
  if (challenge.attempts >= 5) {
    res.status(429).json({ error: "Too many attempts" });
    return;
  }

  if (challenge.codeHash !== hashOtp(code)) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: challenge.attempts + 1 },
    });
    res.status(400).json({ error: "Invalid OTP" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { phone },
    include: { riderProfile: true },
  });
  if (!user) {
    res.status(400).json({ error: "User not found" });
    return;
  }

  res.json(issueSession(res, user));
});

router.post("/google", async (req, res) => {
  const parsed = googleSignInSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { idToken, portal } = parsed.data;

  let profile;
  try {
    profile = await verifyGoogleIdToken(idToken);
  } catch (e) {
    res.status(401).json({ error: (e as Error).message });
    return;
  }

  if (!profile.emailVerified) {
    res.status(403).json({ error: "Use a verified Google email" });
    return;
  }

  let user = await prisma.user.findUnique({ where: { email: profile.email } });

  if (!user) {
    if (portal !== "player") {
      res.status(403).json({
        error:
          "No account for this email. New sign-ups are players only; riders and kitchen are added by an admin.",
      });
      return;
    }
    user = await prisma.user.create({
      data: {
        email: profile.email,
        name: profile.name,
        roles: [UserRole.PLAYER],
      },
    });
  } else if (!user.name && profile.name) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { name: profile.name },
    });
  }

  const denied = assertPortalAccess(user.roles, portal);
  if (denied) {
    res.status(403).json({ error: denied });
    return;
  }

  res.json(issueSession(res, user));
});

router.post("/demo", async (req, res) => {
  if (!config.demoAuthEnabled) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const parsed = demoSignInSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { portal } = parsed.data;
  if (portal === "admin") {
    res.status(403).json({ error: "Admin demo is disabled. Use your own admin Google account." });
    return;
  }

  const emailMap: Record<Exclude<AuthPortal, "admin">, string> = {
    player: DEMO_EMAILS.player,
    kitchen: DEMO_EMAILS.kitchen,
    rider: DEMO_EMAILS.rider,
  };
  const user = await prisma.user.findUnique({ where: { email: emailMap[portal] } });
  if (!user) {
    res.status(404).json({ error: "Demo user missing — run db:seed" });
    return;
  }

  const denied = assertPortalAccess(user.roles, portal);
  if (denied) {
    res.status(403).json({ error: denied });
    return;
  }

  res.json(issueSession(res, user));
});

router.post("/kitchen/login", async (req, res) => {
  const parsed = kitchenLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (
    !user?.passwordHash ||
    (!user.roles.includes("KITCHEN") && !user.roles.includes("ADMIN"))
  ) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const payload = {
    sub: user.id,
    roles: user.roles as SharedUserRole[],
    vendorId: user.kitchenVendorId ?? undefined,
  };

  res.json({
    accessToken: signAccessToken(payload),
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles,
      vendorId: user.kitchenVendorId,
    },
  });
});

router.post("/refresh", async (req, res) => {
  const token = req.cookies?.refreshToken as string | undefined;
  if (!token) {
    res.status(401).json({ error: "No refresh token" });
    return;
  }
  try {
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }
    const fresh = {
      sub: user.id,
      roles: user.roles as SharedUserRole[],
      vendorId: user.kitchenVendorId ?? undefined,
    };
    res.json({ accessToken: signAccessToken(fresh) });
  } catch {
    res.status(401).json({ error: "Invalid refresh token" });
  }
});

router.get("/me", authenticate, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  if (!user) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({
    id: user.id,
    phone: user.phone,
    email: user.email,
    name: user.name,
    roles: user.roles,
    vendorId: user.kitchenVendorId,
  });
});

router.patch("/me", authenticate, async (req: AuthRequest, res) => {
  const parsed = playerProfileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  let phone: string | undefined;
  if (parsed.data.phone !== undefined && parsed.data.phone !== "") {
    const digits = parsed.data.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      res.status(400).json({ error: "Invalid phone number" });
      return;
    }
    phone = parsed.data.phone.trim().startsWith("+")
      ? parsed.data.phone.trim()
      : digits.length === 10
        ? `+91${digits}`
        : `+${digits}`;
  }

  const user = await prisma.user.update({
    where: { id: req.user!.sub },
    data: {
      name: parsed.data.name,
      ...(phone !== undefined ? { phone } : {}),
    },
  });
  res.json({
    id: user.id,
    phone: user.phone,
    email: user.email,
    name: user.name,
    roles: user.roles,
    vendorId: user.kitchenVendorId,
  });
});

export default router;