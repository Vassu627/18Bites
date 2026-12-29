"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function AdminPage() {
  const { user, loginWithToken, logout } = useAuth();
  const [email, setEmail] = useState("admin@18bites.local");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function login() {
    const res = await api<{
      accessToken: string;
      user: { id: string; email: string; roles: string[] };
    }>("/auth/kitchen/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (!res.user.roles.includes("ADMIN")) {
      setMessage("Not an admin account");
      return;
    }
    loginWithToken(res.accessToken, res.user);
  }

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
        <div className="mt-6 space-y-3">
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-primary w-full" onClick={login}>Sign in</button>
        </div>
        {message && <p className="mt-2 text-sm text-brand-error">{message}</p>}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <header className="flex justify-between">
        <h1 className="text-2xl font-bold text-brand-main">Admin</h1>
        <button className="btn-secondary" onClick={logout}>Logout</button>
      </header>
      <p className="mt-2 text-sm text-brand-muted">
        Grounds, vendors, and menu are seeded via <code className="text-brand-mint">npm run db:seed</code>. Use Prisma Studio or extend this UI for CRUD.
      </p>
      <section className="card mt-6 space-y-3">
        <h2 className="font-semibold text-brand-main">AI — recommendations cache</h2>
        <p className="text-sm text-brand-muted">
          Recompute popularity and personal history scores for all grounds.
        </p>
        <button className="btn-primary" onClick={refreshRecs}>Refresh recommendations</button>
        {message && <p className="text-sm text-brand-success">{message}</p>}
      </section>
      <section className="card mt-4 text-sm text-brand-muted">
        <p>API admin endpoints: POST /admin/vendors, /admin/grounds, /admin/menu/items, /admin/riders</p>
      </section>
    </main>
  );
}
