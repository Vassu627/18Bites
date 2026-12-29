"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function KitchenLoginPage() {
  const router = useRouter();
  const { loginWithToken } = useAuth();
  const [email, setEmail] = useState("kitchen@18bites.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    try {
      const res = await api<{
        accessToken: string;
        user: { id: string; email: string; name: string; roles: string[]; vendorId: string };
      }>("/auth/kitchen/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      loginWithToken(res.accessToken, res.user);
      router.push("/kitchen");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main className="theme-portal mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <div className="mb-8">
        <Logo href="/" height={44} />
      </div>
      <h1 className="text-2xl font-bold text-brand-main">Kitchen sign in</h1>
      <div className="mt-6 space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className="btn-primary w-full" onClick={submit}>Enter dashboard</button>
        {error && <p className="text-sm text-brand-error">{error}</p>}
      </div>
      <Link href="/" className="mt-8 text-sm text-brand-muted hover:text-brand-mint">← Home</Link>
    </main>
  );
}
