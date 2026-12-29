import Image from "next/image";
import { images } from "@/lib/marketing-images";

function CalendarIcon() {
  return (
    <svg className="h-8 w-8 text-brand-mint" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function ScooterIcon() {
  return (
    <svg className="h-8 w-8 text-brand-mint" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="h-8 w-8 text-brand-mint" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

const features = [
  {
    icon: <CalendarIcon />,
    title: "Schedule-first Ordering",
    body:
      "Pre-order your meals based on your expected game finish time — so food is ready when you are.",
    image: images.stadiumNight,
  },
  {
    icon: <ScooterIcon />,
    title: "Live Rider Tracking",
    body: "Track your delivery rider in real time as they bring your order straight to the ground.",
    image: images.cricketAction,
  },
  {
    icon: <ShieldIcon />,
    title: "OTP-Secured Delivery",
    body: "Confirm handoff with a secure one-time code — your order reaches only you.",
    image: images.foodSpread,
    foodAccent: true,
  },
];

export function FeatureCards() {
  return (
    <section id="players" className="relative bg-brand-midnight px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
        {features.map((f) => (
          <article
            key={f.title}
            className="group relative flex min-h-[320px] flex-col overflow-hidden rounded-2xl border border-brand-border shadow-glass"
          >
            <Image
              src={f.image}
              alt=""
              fill
              className="object-cover opacity-45 transition duration-500 group-hover:opacity-55 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-brand-midnight/60 backdrop-blur-[2px]" />
            <div className="relative flex flex-1 flex-col bg-brand-card/40 p-6">
              <div className="mb-3">{f.icon}</div>
              <h3 className="font-serif text-xl text-brand-main">{f.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{f.body}</p>
              {f.foodAccent && (
                <p className="mt-3 text-xs font-medium uppercase tracking-wider text-brand-coral">
                  Verified at the crease
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
