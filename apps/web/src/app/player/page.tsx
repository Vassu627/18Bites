"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { OrderFlowSteps } from "@/components/player/OrderFlowSteps";
import { api, formatINR } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  clampFinishLocal,
  datetimeLocalToIso,
  defaultFinishLocal,
  formatLocalFinishLabel,
  isLocalFinishInFuture,
  minDatetimeLocalFuture,
} from "@/lib/datetime-local";

interface Ground {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

interface MenuItem {
  id: string;
  name: string;
  description?: string | null;
  pricePaise: number;
  isVeg: boolean;
  prepMinutes: number;
}

interface MenuResponse {
  categories: { id: string; name: string; items: MenuItem[] }[];
  uncategorized: MenuItem[];
}

interface Recommendation {
  menuItemId: string;
  reason: string;
  item: MenuItem;
}

type OrderStep = 0 | 1 | 2 | 3;

export default function PlayerHomePage() {
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState<OrderStep>(0);
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [groundId, setGroundId] = useState("");
  const [finishAt, setFinishAt] = useState(defaultFinishLocal);
  const [finishError, setFinishError] = useState("");
  const [menu, setMenu] = useState<MenuResponse | null>(null);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);

  const selectedGround = grounds.find((g) => g.id === groundId);

  useEffect(() => {
    api<Ground[]>("/grounds").then(setGrounds).catch(console.error);
  }, []);

  useEffect(() => {
    if (!groundId) {
      setMenu(null);
      setRecs([]);
      return;
    }
    api<MenuResponse>(`/grounds/${groundId}/menu`).then(setMenu).catch(console.error);
    api<Recommendation[]>(`/grounds/${groundId}/recommendations`).then(setRecs).catch(() => setRecs([]));
  }, [groundId]);

  useEffect(() => {
    if (step !== 1) return;
    const { value, clamped } = clampFinishLocal(finishAt);
    if (clamped) {
      setFinishAt(value);
      setFinishError("Past times aren't allowed — pick a future date and time (AM/PM after now).");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-check when opening step 1
  }, [step]);

  const cartLines = useMemo(() => {
    if (!menu) return [];
    const all = [...menu.categories.flatMap((c) => c.items), ...menu.uncategorized];
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = all.find((i) => i.id === id);
        return item ? { item, qty } : null;
      })
      .filter(Boolean) as { item: MenuItem; qty: number }[];
  }, [cart, menu]);

  const subtotal = cartLines.reduce((s, l) => s + l.item.pricePaise * l.qty, 0);
  const deliveryFee = 2000;

  function addToCart(id: string) {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  }

  async function placeOrder() {
    if (!groundId || !finishAt || cartLines.length === 0) return;
    if (!isLocalFinishInFuture(finishAt)) {
      setMessage("Finish time cannot be in the past — update to a future AM/PM slot.");
      setStep(1);
      return;
    }
    setPlacing(true);
    setMessage("");
    try {
      const res = await api<{ order: { id: string }; deliveryOtp: string }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          groundId,
          expectedFinishAt: datetimeLocalToIso(finishAt),
          items: cartLines.map((l) => ({ menuItemId: l.item.id, quantity: l.qty })),
        }),
      });
      sessionStorage.setItem(`deliveryOtp:${res.order.id}`, res.deliveryOtp);
      window.location.href = `/player/orders/${res.order.id}`;
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setPlacing(false);
    }
  }

  if (authLoading) {
    return <p className="p-8 text-center text-brand-muted">Loading…</p>;
  }

  if (!user) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8">
        <p className="text-brand-muted">Sign in to place your order.</p>
        <Link href="/player/login" className="btn-bites">Login / Order Now</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-4 border-b border-brand-border pb-6 text-center sm:text-left">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-mint">Player home</p>
        <h1 className="mt-1 font-serif text-3xl text-brand-main">Hey {user.name?.split(" ")[0] || "there"}!</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Order food for your session — ground, finish time, menu, then pay on delivery.
        </p>
      </header>

      <OrderFlowSteps current={step} />

      {step === 0 && (
        <section className="card-player mx-auto max-w-lg">
          <h2 className="font-serif text-xl text-brand-main">Select ground</h2>
          <p className="mt-1 text-sm text-brand-muted">Where are you playing today?</p>
          <div className="mt-6">
            <label className="label-player">Cricket ground</label>
            <select
              className="input-player"
              value={groundId}
              onChange={(e) => setGroundId(e.target.value)}
            >
              <option value="">Choose a ground</option>
              {grounds.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            {selectedGround && (
              <p className="mt-2 text-xs text-brand-muted">{selectedGround.address}</p>
            )}
          </div>
          <button
            type="button"
            className="btn-bites mt-6 w-full"
            disabled={!groundId}
            onClick={() => setStep(1)}
          >
            Continue
            <span aria-hidden>→</span>
          </button>
        </section>
      )}

      {step === 1 && (
        <section className="card-player mx-auto max-w-lg">
          <h2 className="font-serif text-xl text-brand-main">Expected finish time</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Pick a <strong className="text-brand-main">future</strong> date and time in your local
            timezone. Past slots (earlier AM/PM today or any earlier day) cannot be used.
          </p>
          <p className="mt-3 text-sm text-brand-mint">{selectedGround?.name}</p>
          <div className="mt-6">
            <label className="label-player">When do you expect to finish?</label>
            <input
              type="datetime-local"
              className="input-player"
              value={finishAt}
              min={minDatetimeLocalFuture()}
              step={900}
              onChange={(e) => {
                const { value, clamped } = clampFinishLocal(e.target.value);
                setFinishAt(value);
                setFinishError(
                  clamped
                    ? "That time has already passed. Choose a later time (PM/AM after now)."
                    : ""
                );
              }}
            />
            <p className="mt-3 rounded-lg border border-brand-border/80 bg-brand-deep/40 px-3 py-2 text-sm text-brand-main">
              Selected:{" "}
              <span className="font-semibold text-brand-mint">{formatLocalFinishLabel(finishAt)}</span>
            </p>
            <p className="mt-2 text-xs text-brand-muted">
              12-hour clock with AM/PM · earliest slot is about 15 minutes from now
            </p>
          </div>
          {finishError && <p className="mt-2 text-sm text-brand-error">{finishError}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" className="btn-bites-outline flex-1" onClick={() => setStep(0)}>
              Back
            </button>
            <button
              type="button"
              className="btn-bites flex-1"
              onClick={() => {
                if (!isLocalFinishInFuture(finishAt)) {
                  setFinishError(
                    "Pick a future finish time — not an earlier AM/PM slot or a past date."
                  );
                  return;
                }
                setFinishError("");
                setStep(2);
              }}
            >
              Continue
              <span aria-hidden>→</span>
            </button>
          </div>
        </section>
      )}

      {step === 2 && menu && (
        <section className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-brand-main">Menu</h2>
                <p className="text-sm text-brand-muted">{selectedGround?.name}</p>
              </div>
              <button type="button" className="text-sm text-brand-mint hover:underline" onClick={() => setStep(1)}>
                ← Edit finish time
              </button>
            </div>

            {recs.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-brand-mint">Recommended for you</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {recs.map((r) => (
                    <article key={r.menuItemId} className="card-player py-4">
                      <p className="text-[10px] uppercase tracking-wider text-brand-mint">
                        {r.reason.replace("_", " ")}
                      </p>
                      <h4 className="font-medium text-brand-main">{r.item.name}</h4>
                      <p className="text-sm text-brand-muted">{formatINR(r.item.pricePaise)}</p>
                      <button className="btn-bites mt-2 w-full py-2 text-xs" onClick={() => addToCart(r.item.id)}>
                        Add
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {menu.categories.map((cat) => (
              <div key={cat.id}>
                <h3 className="font-serif text-lg text-brand-main">{cat.name}</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {cat.items.map((item) => (
                    <article key={item.id} className="card-player flex flex-col py-4">
                      <div className="flex-1">
                        <h4 className="font-medium text-brand-main">{item.name}</h4>
                        <p className="text-sm text-brand-muted">{item.description}</p>
                        <p className="mt-2 text-sm text-brand-muted">
                          {formatINR(item.pricePaise)} ·{" "}
                          <span className={item.isVeg ? "text-brand-mint" : "text-brand-coral"}>
                            {item.isVeg ? "Veg" : "Non-veg"}
                          </span>
                        </p>
                      </div>
                      <button
                        className="btn-bites-outline mt-3 w-full py-2 text-xs"
                        onClick={() => addToCart(item.id)}
                      >
                        Add to cart
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <aside className="card-player h-fit border-brand-border lg:sticky lg:top-24">
            <h3 className="font-serif text-lg text-brand-mint">Your cart</h3>
            {cartLines.length === 0 ? (
              <p className="mt-3 text-sm text-brand-muted">Add items to continue</p>
            ) : (
              <ul className="mt-4 space-y-2 text-sm text-brand-main/80">
                {cartLines.map((l) => (
                  <li key={l.item.id} className="flex justify-between gap-2">
                    <span>{l.item.name} × {l.qty}</span>
                    <span className="text-brand-mint">{formatINR(l.item.pricePaise * l.qty)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 font-semibold text-brand-main">Subtotal: {formatINR(subtotal)}</p>
            <div className="mt-4 flex gap-2">
              <button type="button" className="btn-bites-outline flex-1 text-xs" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                type="button"
                className="btn-bites flex-1 text-xs"
                disabled={cartLines.length === 0}
                onClick={() => setStep(3)}
              >
                Review & pay
                <span aria-hidden>→</span>
              </button>
            </div>
          </aside>
        </section>
      )}

      {step === 2 && !menu && groundId && (
        <p className="text-center text-brand-muted">Loading menu…</p>
      )}

      {step === 3 && (
        <section className="card-player mx-auto max-w-lg">
          <h2 className="font-serif text-xl text-brand-main">Payment</h2>
          <p className="mt-1 text-sm text-brand-muted">Pay on delivery — cash or UPI to the rider.</p>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-brand-border pb-3">
              <dt className="text-brand-muted">Ground</dt>
              <dd className="text-right font-medium text-brand-main">{selectedGround?.name}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-brand-border pb-3">
              <dt className="text-brand-muted">Finish time</dt>
              <dd className="text-right text-brand-main">{formatLocalFinishLabel(finishAt)}</dd>
            </div>
            <div className="border-b border-brand-border pb-3">
              <dt className="text-brand-muted">Items</dt>
              <ul className="mt-2 space-y-1">
                {cartLines.map((l) => (
                  <li key={l.item.id} className="flex justify-between text-brand-main">
                    <span>{l.item.name} × {l.qty}</span>
                    <span>{formatINR(l.item.pricePaise * l.qty)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-between">
              <dt className="text-brand-muted">Delivery</dt>
              <dd className="text-brand-main">{formatINR(deliveryFee)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <dt className="text-brand-main">Total due on delivery</dt>
              <dd className="text-brand-mint">{formatINR(subtotal + deliveryFee)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-xl border border-brand-border bg-brand-deep/50 px-3 py-2 text-xs text-brand-muted">
            After placing your order you can <strong className="text-brand-main">track your rider</strong> live and
            use your <strong className="text-brand-main">delivery OTP</strong> when food arrives.
          </p>

          <div className="mt-6 flex gap-3">
            <button type="button" className="btn-bites-outline flex-1" onClick={() => setStep(2)}>
              Back
            </button>
            <button
              type="button"
              className="btn-bites flex-1"
              disabled={placing || cartLines.length === 0}
              onClick={placeOrder}
            >
              Place order
              <span aria-hidden>→</span>
            </button>
          </div>
          {message && <p className="mt-3 text-sm text-brand-error">{message}</p>}
        </section>
      )}

      <p className="mt-10 text-center">
        <Link href="/player/orders" className="text-sm text-brand-mint hover:underline">
          View past orders
        </Link>
      </p>
    </main>
  );
}
