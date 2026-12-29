"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Logo } from "@/components/Logo";
import { images } from "@/lib/marketing-images";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { playerHomePath } from "@/lib/player-onboarding";

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6.6 3.2h2.2c.5 0 .9.4 1 .9l.4 2.4a1 1 0 0 1-.3.9l-1.4 1.4a12 12 0 0 0 5.5 5.5l1.4-1.4a1 1 0 0 1 .9-.3l2.4.4c.5.1.9.5.9 1v2.2c0 .6-.4 1-1 1.1C10.2 18.5 5.5 13.8 5.3 7.2c0-.6.5-1 1.1-1h.2z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5 5 6.2v5.8c0 4.2 3 7.9 7 9 4-1.1 7-4.8 7-9V6.2L12 3.5z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m9.2 12.2 1.8 1.8 3.8-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BallWatermark() {
  return (
    <svg
      className="pointer-events-none absolute -right-2 bottom-0 h-24 w-24 opacity-[0.12]"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
    >
      <circle cx="32" cy="32" r="22" fill="#E53935" />
      <path d="M32 12 Q20 32 32 52" stroke="#F8FAFC" strokeWidth="2" />
      <path d="M32 12 Q44 32 32 52" stroke="#F8FAFC" strokeWidth="2" />
    </svg>
  );
}

export default function PlayerLoginPage() {
  const router = useRouter();
  const { loginWithToken } = useAuth();
  const [localPhone, setLocalPhone] = useState("");
  const phone = useMemo(() => {
    const digits = localPhone.replace(/\D/g, "");
    return digits ? `+91${digits}` : "+91";
  }, [localPhone]);
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestOtp() {
    setError("");
    if (phone.length < 12) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    try {
      const res = await api<{ ok: boolean; devCode?: string }>("/auth/otp/request", {
        method: "POST",
        body: JSON.stringify({ phone, role: "PLAYER" }),
      });
      if (res.devCode) setDevCode(res.devCode);
      setStep("otp");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await api<{
        accessToken: string;
        user: { id: string; phone: string; name: string; roles: string[] };
      }>("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ phone, code }),
      });
      loginWithToken(res.accessToken, res.user);
      router.push(playerHomePath(res.user));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8 sm:px-6">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src={images.heroBackground}
          alt=""
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-brand-midnight/75 backdrop-blur-[6px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-midnight/40 via-transparent to-brand-midnight/90" />
      </div>

      <div className="w-full max-w-md rounded-2xl border border-brand-border/80 bg-[#0c1518]/95 p-8 shadow-glass sm:p-9">
        <div className="flex justify-center">
          <Logo href="/" height={48} />
        </div>

        <p className="mt-5 text-center text-xs font-semibold uppercase tracking-widest text-brand-mint">
          {step === "phone" ? "Step 1 of 3" : "Step 2 of 3"}
        </p>
        <h1 className="mt-2 text-center text-2xl font-bold tracking-tight text-brand-main">
          {step === "phone" ? "Welcome back, player!" : "Check your phone"}
        </h1>
        <p className="mt-2 text-center text-sm text-brand-muted">
          {step === "phone"
            ? "Sign in with your mobile number to continue"
            : `We sent a code to ${phone}`}
        </p>

        {step === "phone" ? (
          <div className="mt-8 space-y-5">
            <div>
              <label htmlFor="player-phone" className="mb-2 block text-sm text-brand-muted">
                Mobile number
              </label>
              <div
                className="flex items-center gap-2.5 rounded-xl border border-brand-mint/35 bg-brand-midnight/80 px-3.5 py-3 transition focus-within:border-brand-mint focus-within:ring-2 focus-within:ring-brand-mint/20"
              >
                <PhoneIcon className="shrink-0 text-brand-mint" />
                <span className="shrink-0 border-r border-brand-border pr-3 text-sm font-medium text-brand-main">
                  +91
                </span>
                <input
                  id="player-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="Enter your mobile number"
                  className="min-w-0 flex-1 bg-transparent text-sm text-brand-main placeholder:text-brand-muted/80 focus:outline-none"
                  value={localPhone}
                  onChange={(e) => setLocalPhone(e.target.value.replace(/[^\d\s]/g, ""))}
                  maxLength={14}
                />
              </div>
            </div>

            <button
              type="button"
              className="btn-bites w-full py-3.5 text-base font-bold"
              disabled={loading}
              onClick={requestOtp}
            >
              Send OTP
              <span aria-hidden>→</span>
            </button>

            <div className="relative overflow-hidden rounded-xl border border-brand-mint/25 bg-brand-deep/50 px-4 py-3.5">
              <BallWatermark />
              <div className="relative flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-mint/15 text-brand-mint">
                  <ShieldCheckIcon />
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-mint">Secure &amp; Quick Login</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-brand-muted">
                    We&apos;ll send a one-time code to your number
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {devCode && (
              <p className="rounded-xl border border-brand-coral/30 bg-brand-coral/10 px-3 py-2.5 text-center text-sm text-brand-coral">
                Dev OTP: <strong>{devCode}</strong>
              </p>
            )}
            <div>
              <label htmlFor="player-otp" className="mb-2 block text-sm text-brand-muted">
                6-digit code
              </label>
              <input
                id="player-otp"
                className="input-player text-center text-lg tracking-[0.35em]"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="••••••"
              />
            </div>
            <button
              type="button"
              className="btn-bites w-full py-3.5 text-base font-bold"
              disabled={loading}
              onClick={verifyOtp}
            >
              Verify &amp; start ordering
              <span aria-hidden>→</span>
            </button>
            <button
              type="button"
              className="w-full text-sm text-brand-muted transition hover:text-brand-mint"
              onClick={() => {
                setStep("phone");
                setCode("");
                setDevCode(null);
              }}
            >
              Change mobile number
            </button>
          </div>
        )}

        {error && <p className="mt-4 text-center text-sm text-brand-error">{error}</p>}

        <p className="mt-8 text-center text-sm text-brand-muted">
          New to 18Bites?{" "}
          <span className="text-brand-main/90">Enter your mobile above to create your account.</span>
        </p>
      </div>
    </main>
  );
}
