import Link from "next/link";
import { FeatureCards } from "@/components/player/FeatureCards";
import { HeroBackdrop } from "@/components/player/HeroBackdrop";
import { HowItWorks } from "@/components/player/HowItWorks";
import { PhotoShowcase } from "@/components/player/PhotoShowcase";
import { PlayerNav } from "@/components/player/PlayerNav";

export default function HomePage() {
  return (
    <div className="theme-player">
      <PlayerNav />

      <section className="relative min-h-[92vh] overflow-hidden">
        <HeroBackdrop />

        <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-coral">
            Cricket ground food delivery
          </p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-tight text-brand-main sm:text-5xl lg:text-6xl">
            Your game. Your food.{" "}
            <span className="text-brand-mint">Right on time.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-muted sm:text-lg">
            Pre-order your favorite meals and get them delivered around your expected finish time —
            so you can relax, recharge and enjoy after the game.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/player/login" className="btn-bites">
              <span aria-hidden>🍽</span>
              Order Now
              <span aria-hidden>→</span>
            </Link>
            <Link href="#how-it-works" className="btn-bites-outline">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-brand-mint/50 text-xs">
                ▶
              </span>
              Watch How It Works
            </Link>
          </div>
        </div>
      </section>

      <FeatureCards />
      <PhotoShowcase />
      <HowItWorks />

      <section id="about" className="border-t border-brand-border bg-brand-midnight px-4 py-12 text-center sm:px-6">
        <p className="mx-auto max-w-2xl text-sm text-brand-muted">
          18Bites connects players, food courts, and riders at cricket grounds — scheduled prep,
          live tracking, and OTP-verified delivery. Kitchen & rider portals available for staff.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
          <Link href="/kitchen/login" className="text-brand-mint hover:text-brand-mint-hover">
            Kitchen login
          </Link>
          <span className="text-brand-border">·</span>
          <Link href="/rider/login" className="text-brand-mint hover:text-brand-mint-hover">
            Rider login
          </Link>
        </div>
      </section>
    </div>
  );
}
