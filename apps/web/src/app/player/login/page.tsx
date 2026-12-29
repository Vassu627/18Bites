"use client";

import Image from "next/image";
import { Logo } from "@/components/Logo";
import { GoogleSignInPanel } from "@/components/auth/GoogleSignInPanel";
import { images } from "@/lib/marketing-images";

export default function PlayerLoginPage() {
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
          Sign in
        </p>
        <h1 className="mt-2 text-center text-2xl font-bold tracking-tight text-brand-main">
          Welcome back, player!
        </h1>
        <p className="mt-2 text-center text-sm text-brand-muted">
          Continue with Google. New accounts are always players.
        </p>

        <div className="mt-8">
          <GoogleSignInPanel
            portal="player"
            showHeadings={false}
          />
        </div>

        <p className="mt-8 text-center text-xs text-brand-muted">
          Delivery OTP at handoff is separate — shown in the app after you order.
        </p>
      </div>
    </main>
  );
}