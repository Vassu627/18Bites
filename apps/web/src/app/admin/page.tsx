"use client";

import { useState } from "react";
import { GoogleSignInPanel } from "@/components/auth/GoogleSignInPanel";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [message, setMessage] = useState("");

  async function refreshRecs() {
    const res = await api<{ refreshed: number }>("/admin/recommendations/refresh", {
      method: "POST",
    });
    setMessage(`Refreshed ${res.refreshed} recommendation rows`);
  }

  if (!user?.roles.includes("ADMIN")) {
    return (
      <main className="mx-auto max-w-md px-6 py-12">
        <h1 className="mt-4 text-2xl font-bold text-brand-main">Admin</h1>
        <p className="mt-2 text-sm text-brand-muted">
          Owner-only Google sign-in. Set your Gmail in{" "}
          <code className="text-brand-mint">ADMIN_EMAIL</code> before{" "}
          <code className="text-brand-mint">db:seed</code>.
        </p>
        <div className="mt-6">
          <GoogleSignInPanel portal="admin" showHeadings={false} />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <header className="flex justify-between">
        <h1 className="text-2xl font-bold text-brand-main">Admin</h1>
        <button type="button" className="btn-secondary" onClick={logout}>
          Logout
        </button>
      </header>
      <p className="mt-2 text-sm text-brand-muted">
        Grounds, vendors, and menu are seeded via <code className="text-brand-mint">npm run db:seed</code>.
        Add riders/kitchen staff by Google email via API.
      </p>
      <section className="card mt-6 space-y-3">
        <h2 className="font-semibold text-brand-main">Recommendations cache</h2>
        <p className="text-sm text-brand-muted">
          Recompute popularity and order-history scores (not ML — rule-based).
        </p>
        <button type="button" className="btn-primary" onClick={refreshRecs}>
          Refresh recommendations
        </button>
        {message && <p className="text-sm text-brand-success">{message}</p>}
      </section>
      <section className="card mt-4 text-sm text-brand-muted">
        <p>
          POST /admin/riders with <code>email</code> · POST /admin/kitchen-users with{" "}
          <code>email</code> + <code>vendorId</code>
        </p>
      </section>
    </main>
  );
}