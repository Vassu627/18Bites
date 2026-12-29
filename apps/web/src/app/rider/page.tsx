"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface Job {
  id: string;
  orderId: string;
  order: {
    id: string;
    status: string;
    ground: { name: string; address: string; lat: number; lng: number };
    user: { name: string | null; phone: string | null };
  };
}

export default function RiderPage() {
  const { user, loading, logout } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [available, setAvailable] = useState(false);
  const [otp, setOtp] = useState("");
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);

  async function refresh() {
    const list = await api<Job[]>("/rider/jobs");
    setJobs(list);
    if (list[0]) setActiveOrderId(list[0].order.id);
  }

  useEffect(() => {
    if (user) refresh().catch(console.error);
  }, [user]);

  async function toggleAvailability() {
    const next = !available;
    await api("/rider/availability", {
      method: "POST",
      body: JSON.stringify({ isAvailable: next }),
    });
    setAvailable(next);
  }

  function startTracking(orderId: string) {
    if (!navigator.geolocation) return;
    if (watchId) navigator.geolocation.clearWatch(watchId);
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        api("/rider/location", {
          method: "POST",
          body: JSON.stringify({
            orderId,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        }).catch(console.error);
      },
      console.error,
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    setWatchId(id);
    setActiveOrderId(orderId);
  }

  async function pickup(orderId: string) {
    await api(`/rider/deliveries/${orderId}/pickup`, { method: "POST" });
    startTracking(orderId);
    refresh();
  }

  async function complete(orderId: string) {
    await api(`/rider/deliveries/${orderId}/complete`, {
      method: "POST",
      body: JSON.stringify({ otp }),
    });
    setOtp("");
    refresh();
  }

  if (loading) return <p className="p-8 text-brand-muted">Loading…</p>;
  if (!user) return <Link href="/rider/login" className="btn-primary m-8 inline-block">Login</Link>;

  const active = jobs.find((j) => j.order.id === activeOrderId) || jobs[0];

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <header className="mb-6 flex justify-between">
        <h1 className="text-xl font-bold text-brand-main">Deliveries</h1>
        <button className="btn-secondary" onClick={logout}>Logout</button>
      </header>

      <button className={`btn w-full mb-6 ${available ? "btn-primary" : "btn-secondary"}`} onClick={toggleAvailability}>
        {available ? "You are available" : "Go available"}
      </button>

      <div className="space-y-4">
        {jobs.map((job) => (
          <article key={job.id} className="card">
            <h2 className="font-semibold text-brand-main">{job.order.ground.name}</h2>
            <p className="text-sm text-brand-muted">{job.order.ground.address}</p>
            <p className="text-sm text-brand-muted">Customer: {job.order.user.name || job.order.user.phone}</p>
            <p className="text-sm font-medium text-brand-mint">{job.order.status}</p>
            <div className="mt-3 flex flex-col gap-2">
              <a
                className="btn-secondary text-center"
                href={`https://www.google.com/maps/dir/?api=1&destination=${job.order.ground.lat},${job.order.ground.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Navigate
              </a>
              {job.order.status === "READY_FOR_PICKUP" && (
                <button className="btn-primary" onClick={() => pickup(job.order.id)}>
                  Picked up — start delivery
                </button>
              )}
              {job.order.status === "OUT_FOR_DELIVERY" && (
                <>
                  <button className="btn-secondary" onClick={() => startTracking(job.order.id)}>
                    Share live location
                  </button>
                  <input
                    className="input"
                    placeholder="Delivery OTP from player"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                  <button className="btn-primary" onClick={() => complete(job.order.id)}>
                    Complete delivery
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
        {jobs.length === 0 && <p className="text-brand-muted">No active jobs assigned.</p>}
      </div>

      {active && activeOrderId && (
        <p className="mt-4 text-xs text-brand-muted">
          Tracking {activeOrderId === active.order.id ? "active for current job" : ""}
        </p>
      )}
    </main>
  );
}
