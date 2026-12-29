"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OrderMap } from "@/components/OrderMap";
import { api, formatINR } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface OrderDetail {
  order: {
    id: string;
    status: string;
    expectedFinishAt: string;
    prepStartTarget: string;
    subtotalPaise: number;
    deliveryFeePaise: number;
    items: { nameSnapshot: string; quantity: number; pricePaise: number }[];
    ground: { name: string; lat: number; lng: number };
    events: { status: string; createdAt: string }[];
  };
  deliveryOtp?: string | null;
}

export default function PlayerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const [data, setData] = useState<OrderDetail | null>(null);
  const [otp, setOtp] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !id) return;
    api<OrderDetail>(`/orders/${id}`).then((d) => {
      setData(d);
      const stored = sessionStorage.getItem(`deliveryOtp:${id}`);
      setOtp(d.deliveryOtp || stored);
    });
  }, [user, id]);

  if (loading) return <p className="p-8 text-center text-brand-muted">Loading…</p>;
  if (!user) return <Link href="/player/login" className="btn-bites m-8 inline-block">Login</Link>;
  if (!data) return <p className="p-8 text-center text-brand-muted">Loading order…</p>;

  const { order } = data;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/player/orders" className="text-sm text-brand-mint hover:text-brand-mint-hover">← Orders</Link>
      <h1 className="mt-4 font-serif text-3xl text-brand-main">{order.ground.name}</h1>
      <p className="mt-2 text-sm text-brand-muted">
        Status: <span className="text-brand-success">{order.status}</span>
      </p>
      <p className="text-sm text-brand-muted">
        Expected finish {new Date(order.expectedFinishAt).toLocaleString()}
      </p>
      <p className="text-sm text-brand-muted">
        Kitchen should start around {new Date(order.prepStartTarget).toLocaleString()}
      </p>

      {otp && order.status !== "DELIVERED" && (
        <div className="card-player mt-6 border-brand-coral/40 bg-brand-coral/5">
          <p className="text-sm font-medium text-brand-coral">Delivery OTP — show rider only</p>
          <p className="mt-2 font-mono text-4xl font-bold tracking-[0.3em] text-brand-mint">{otp}</p>
        </div>
      )}

      <section className="card-player mt-6">
        <h2 className="font-serif text-lg text-brand-mint">Items</h2>
        <ul className="mt-3 space-y-2 text-sm text-brand-main/80">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex justify-between">
              <span>{i.nameSnapshot} × {i.quantity}</span>
              <span>{formatINR(i.pricePaise * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-semibold text-brand-main">
          Total {formatINR(order.subtotalPaise + order.deliveryFeePaise)}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 font-serif text-lg text-brand-main">Live rider tracking</h2>
        <OrderMap orderId={order.id} groundLat={order.ground.lat} groundLng={order.ground.lng} />
      </section>

      <section className="card-player mt-6">
        <h2 className="font-serif text-lg text-brand-mint">Timeline</h2>
        <ul className="mt-3 space-y-2 text-sm text-brand-muted">
          {order.events.map((e, i) => (
            <li key={i}>
              {e.status} — {new Date(e.createdAt).toLocaleString()}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
