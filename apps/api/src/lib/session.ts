import type { Response } from "express";
import type { User } from "@prisma/client";
import { signAccessToken, signRefreshToken } from "./jwt";
import type { UserRole as SharedUserRole } from "@18bites/shared";

export function issueSession(res: Response, user: User) {
  const payload = {
    sub: user.id,
    roles: user.roles as SharedUserRole[],
    vendorId: user.kitchenVendorId ?? undefined,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return {
    accessToken,
    user: {
      id: user.id,
      phone: user.phone,
      email: user.email,
      name: user.name,
      roles: user.roles,
      vendorId: user.kitchenVendorId,
    },
  };
}