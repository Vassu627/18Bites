"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { GoogleSignInPanel } from "@/components/auth/GoogleSignInPanel";

export default function RiderLoginPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <Logo href="/" height={44} />
      <h1 className="mt-8 font-serif text-2xl text-brand-main">Rider sign-in</h1>
      <p className="mt-2 text-sm text-brand-muted">
        Google account must be added by an admin first.
      </p>
      <div className="mt-8">
        <GoogleSignInPanel
          portal="rider"
          title="Rider portal"
          subtitle="Invite-only — use the email your admin registered"
          showHeadings={false}
        />
      </div>
      <Link href="/" className="mt-8 text-center text-sm text-brand-muted hover:text-brand-mint">
        ← Home
      </Link>
    </main>
  );
}