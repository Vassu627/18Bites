/** Format a Date for `<input type="datetime-local" />` in the user's local timezone */
export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Parse datetime-local string (local wall time) → ISO UTC for the API */
export function datetimeLocalToIso(local: string): string {
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date and time");
  }
  return d.toISOString();
}

/** Default: 3 hours from now, local time */
export function defaultFinishLocal(): string {
  const d = new Date();
  d.setHours(d.getHours() + 3);
  return toDatetimeLocalValue(d);
}

/** Minimum selectable value (now, local) — use as input `min` */
export function minDatetimeLocalNow(): string {
  return toDatetimeLocalValue(new Date());
}

export function isLocalFinishInFuture(local: string): boolean {
  const t = new Date(local).getTime();
  return !Number.isNaN(t) && t >= Date.now() - 60_000;
}

export function formatLocalFinishLabel(local: string): string {
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) return local;
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}