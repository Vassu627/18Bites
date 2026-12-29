"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { GoogleSignInPanel } from "@/components/auth/GoogleSignInPanel";

export default function KitchenLoginPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <div className="mb-6 flex justify-center">
        <Logo href="/" height={44} />
      </div>
      <h1 className="font-serif text-2xl text-brand-main">Kitchen sign-in</h1>
      <p className="mt-2 text-sm text-brand-muted">
        Staff Google emails are linked to your vendor by an administrator.
      </p>
      <div className="mt-8">
        <GoogleSignInPanel portal="kitchen" showHeadings={false} />
      </div>
      <Link href="/" className="mt-8 text-center text-sm text-brand-muted hover:text-brand-mint">
        ← Back to 18Bites
      </Link>
    </main>
  );
}