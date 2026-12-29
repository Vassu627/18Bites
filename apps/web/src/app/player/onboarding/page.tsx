"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { images } from "@/lib/marketing-images";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { needsPlayerOnboarding } from "@/lib/player-onboarding";

export default function PlayerOnboardingPage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/player/login");
    }
  }, [loading, user, router]);

  async function saveName() {
    setError("");
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter your name (at least 2 characters)");
      return;
    }
    setSaving(true);
    try {
      const payload: { name: string; phone?: string } = { name: trimmed };
      const phoneDigits = phone.replace(/\D/g, "");
      if (phoneDigits.length >= 10) {
        payload.phone = phoneDigits.length === 10 ? `+91${phoneDigits}` : `+${phoneDigits}`;
      }
      await api("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      await refreshUser();
      router.push("/player");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading || !user) {
    return <p className="p-8 text-center text-brand-muted">Loading…</p>;
  }

  if (!needsPlayerOnboarding(user)) {
    return null;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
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

        <p className="mt-4 text-center text-xs font-semibold uppercase tracking-widest text-brand-mint">
          Step 3 of 3
        </p>
        <h1 className="mt-2 text-center text-2xl font-bold tracking-tight text-brand-main">
          What should we call you?
        </h1>
        <p className="mt-2 text-center text-sm text-brand-muted">
          Add your name and mobile so riders can reach you. SMS verification comes later.
        </p>

        <div className="mt-8 space-y-4">
          <div>
            <label htmlFor="player-name" className="mb-2 block text-sm text-brand-muted">
              Your name
            </label>
            <input
              id="player-name"
              className="input-player"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="player-phone" className="mb-2 block text-sm text-brand-muted">
              Mobile number (optional)
            </label>
            <input
              id="player-phone"
              className="input-player"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              inputMode="tel"
            />
          </div>
        </div>

        {error && <p className="mt-4 text-center text-sm text-brand-error">{error}</p>}

        <button
          type="button"
          className="btn-bites mt-6 w-full py-3.5 text-base font-bold"
          disabled={saving}
          onClick={saveName}
        >
          Continue to home
          <span aria-hidden>→</span>
        </button>
      </div>
    </main>
  );
}
