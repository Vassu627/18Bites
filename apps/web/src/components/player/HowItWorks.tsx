const steps = [
  {
    n: 1,
    title: "Plan Your Order",
    desc: "Select your ground and expected finish time, then browse the menu.",
  },
  {
    n: 2,
    title: "We Prepare & Pack",
    desc: "The kitchen starts prep on schedule so meals are fresh for your window.",
  },
  {
    n: 3,
    title: "Enjoy at the Ground",
    desc: "Track your rider, verify with OTP, and eat right after the game.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-brand-border bg-brand-deep/50 px-4 py-16 backdrop-blur-sm sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-brand-mint">
          How it works
        </p>
        <h2 className="mt-2 text-center font-serif text-2xl text-brand-main sm:text-3xl">
          From your game to your plate — in 3 simple steps
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="card-player text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-brand-mint bg-brand-midnight font-serif text-lg text-brand-mint">
                {s.n}
              </div>
              <h3 className="mt-4 font-serif text-lg text-brand-mint">{s.title}</h3>
              <p className="mt-2 text-sm text-brand-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
