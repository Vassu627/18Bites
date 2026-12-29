const STEPS = ["Ground", "Finish time", "Menu", "Payment"] as const;

export function OrderFlowSteps({ current }: { current: number }) {
  return (
    <ol className="mb-8 flex flex-wrap items-center justify-center gap-2 sm:gap-0">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center">
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium sm:text-sm ${
                active
                  ? "bg-brand-mint/15 text-brand-mint"
                  : done
                    ? "text-brand-mint"
                    : "text-brand-muted"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                  active
                    ? "bg-brand-mint text-brand-midnight"
                    : done
                      ? "border border-brand-mint text-brand-mint"
                      : "border border-brand-border text-brand-muted"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={`mx-1 hidden h-px w-6 sm:mx-2 sm:inline-block sm:w-10 ${
                  i < current ? "bg-brand-mint/50" : "bg-brand-border"
                }`}
                aria-hidden
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
