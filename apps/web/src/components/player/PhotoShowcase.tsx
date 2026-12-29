import Image from "next/image";
import { images } from "@/lib/marketing-images";

const shots = [
  {
    src: images.foodSpread,
    alt: "Fresh meal spread",
    caption: "Fuel up after the innings",
    coral: true,
  },
  {
    src: images.cricketAction,
    alt: "Cricket on the ground",
    caption: "Built for match days",
    coral: false,
  },
  {
    src: images.burgerMeal,
    alt: "Stadium-style food",
    caption: "Courtside favorites",
    coral: true,
  },
];

export function PhotoShowcase() {
  return (
    <section className="relative bg-brand-deep px-4 py-16 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div className="relative mx-auto max-w-6xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-brand-mint">
          On the ground
        </p>
        <h2 className="mt-2 text-center font-serif text-2xl text-brand-main sm:text-3xl">
          Cricket sessions. Real food.{" "}
          <span className="text-brand-coral">No last-minute rush.</span>
        </h2>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {shots.map((shot) => (
            <figure
              key={shot.src}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-brand-border shadow-glass sm:aspect-[3/4]"
            >
              <Image
                src={shot.src}
                alt={shot.alt}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-midnight via-brand-midnight/25 to-transparent" />
              <figcaption
                className={`absolute bottom-0 left-0 right-0 p-5 font-medium ${
                  shot.coral ? "text-brand-coral" : "text-brand-mint"
                }`}
              >
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
