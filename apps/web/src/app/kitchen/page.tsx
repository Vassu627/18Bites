"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, formatINR } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface Order {
  id: string;
  status: string;
  expectedFinishAt: string;
  prepStartTarget: string;
  subtotalPaise: number;
  ground: { id: string; name: string };
  user: { name: string | null; phone: string | null };
  deliveryAssignment?: { riderId: string } | null;
}

interface Rider {
  id: string;
  name: string | null;
  phone: string | null;
  riderProfile?: { isAvailable: boolean } | null;
}

const NEXT: Record<string, string> = {
  PLACED: "ACCEPTED",
  ACCEPTED: "PREPARING",
  PREPARING: "READY_FOR_PICKUP",
};

export default function KitchenDashboardPage() {
  const { user, loading, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const load = useCallback(async () => {
    const [o, r] = await Promise.all([
      api<Order[]>(`/kitchen/orders?date=${date}`),
      api<Rider[]>("/kitchen/riders"),
    ]);
    setOrders(o);
    setRiders(r);
  }, [date]);

  useEffect(() => {
    if (user) load().catch(console.error);
  }, [user, load]);

  async function advance(order: Order) {
    const next = NEXT[order.status];
    if (!next) return;
    await api(`/kitchen/orders/${order.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: next }),
    });
    load();
  }

  async function assignRider(orderId: string, riderId: string) {
    await api(`/kitchen/orders/${orderId}/assign-rider`, {
      method: "POST",
      body: JSON.stringify({ riderId }),
    });
    load();
  }

  if (loading) return <p className="p-8 text-brand-muted">Loading…</p>;
  if (!user) return <Link href="/kitchen/login" className="btn-primary m-8 inline-block">Login</Link>;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-main">Kitchen queue</h1>
          <p className="text-sm text-brand-muted">Sorted by expected finish time</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="card">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <h2 className="font-semibold text-brand-main">{order.ground.name}</h2>
                <p className="text-sm text-brand-muted">
                  {order.user.name || order.user.phone} · {formatINR(order.subtotalPaise)}
                </p>
                <p className="text-sm text-brand-muted">
                  Finish <strong className="text-brand-main">{new Date(order.expectedFinishAt).toLocaleTimeString()}</strong>
                  {" · "}
                  Start prep ~{new Date(order.prepStartTarget).toLocaleTimeString()}
                </p>
              </div>
              <span className="rounded-full bg-brand-mint/15 px-3 py-1 text-sm font-medium text-brand-mint">
                {order.status}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEXT[order.status] && (
                <button className="btn-primary" onClick={() => advance(order)}>
                  Mark {NEXT[order.status].replace(/_/g, " ").toLowerCase()}
                </button>
              )}
              {order.status === "READY_FOR_PICKUP" && (
                <select
                  className="input w-auto"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) assignRider(order.id, e.target.value);
                  }}
                >
                  <option value="">Assign rider…</option>
                  {riders.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name || r.phone} {r.riderProfile?.isAvailable ? "(available)" : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </article>
        ))}
        {orders.length === 0 && <p className="text-brand-muted">No orders for this date.</p>}
      </div>
    </main>
  );
}
