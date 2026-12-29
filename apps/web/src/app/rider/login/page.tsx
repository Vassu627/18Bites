"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function RiderLoginPage() {
  const router = useRouter();
  const { loginWithToken } = useAuth();
  const [phone, setPhone] = useState("+919999000001");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [devCode, setDevCode] = useState<string | null>(null);

  async function requestOtp() {
    const res = await api<{ devCode?: string }>("/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ phone, role: "RIDER" }),
    });
    if (res.devCode) setDevCode(res.devCode);
    setStep("otp");
  }

  async function verify() {
    const res = await api<{
      accessToken: string;
      user: { id: string; phone: string; name: string; roles: string[] };
    }>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ phone, code }),
    });
    loginWithToken(res.accessToken, res.user);
    router.push("/rider");
  }

  return (
    <main className="theme-portal mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Logo href="/" height={44} />
      <h1 className="mt-8 text-2xl font-bold text-brand-main">Rider sign in</h1>
      {step === "phone" ? (
        <div className="mt-6 space-y-3">
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button className="btn-primary w-full" onClick={requestOtp}>Send OTP</button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {devCode && (
            <p className="text-sm text-brand-coral">Dev OTP: {devCode}</p>
          )}
          <input className="input" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn-primary w-full" onClick={verify}>Continue</button>
        </div>
      )}
      <Link href="/" className="mt-6 text-sm text-brand-muted hover:text-brand-mint">Home</Link>
    </main>
  );
}
