"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, formatINR } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface Order {
  id: string;
  status: string;
  expectedFinishAt: string;
  subtotalPaise: number;
  ground: { name: string };
}

export default function PlayerOrdersPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    api<Order[]>("/orders/mine").then(setOrders).catch(console.error);
  }, [user]);

  if (loading) return <p className="p-8 text-center text-brand-muted">Loading…</p>;
  if (!user) return <Link href="/player/login" className="btn-bites m-8 inline-block">Login</Link>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/player" className="text-sm text-brand-mint hover:text-brand-mint-hover">← Back to menu</Link>
      <h1 className="mt-4 font-serif text-3xl text-brand-main">My orders</h1>
      <ul className="mt-8 space-y-4">
        {orders.map((o) => (
          <li key={o.id}>
            <Link
              href={`/player/orders/${o.id}`}
              className="card-player block transition hover:border-brand-mint/40"
            >
              <div className="flex justify-between gap-2">
                <span className="font-medium text-brand-main">{o.ground.name}</span>
                <span className="rounded-full bg-brand-mint/15 px-2 py-0.5 text-xs text-brand-mint">{o.status}</span>
              </div>
              <p className="mt-2 text-sm text-brand-muted">
                Finish {new Date(o.expectedFinishAt).toLocaleString()} · {formatINR(o.subtotalPaise)}
              </p>
            </Link>
          </li>
        ))}
        {orders.length === 0 && <p className="text-brand-muted">No orders yet.</p>}
      </ul>
    </main>
  );
}
