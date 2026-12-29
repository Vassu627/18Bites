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

/** Earliest allowed slot: next 15-minute mark after now (local) */
export function minDatetimeLocalFuture(): string {
  const d = new Date();
  d.setSeconds(0, 0);
  const mins = d.getMinutes();
  const bump = mins % 15 === 0 ? 15 : 15 - (mins % 15);
  d.setMinutes(mins + bump);
  return toDatetimeLocalValue(d);
}

/** Default: 3 hours from now, but not before minimum future slot */
export function defaultFinishLocal(): string {
  const d = new Date();
  d.setHours(d.getHours() + 3);
  d.setSeconds(0, 0);
  const local = toDatetimeLocalValue(d);
  const min = minDatetimeLocalFuture();
  return local < min ? min : local;
}

/** @deprecated use minDatetimeLocalFuture */
export function minDatetimeLocalNow(): string {
  return minDatetimeLocalFuture();
}

export function isLocalFinishInFuture(local: string): boolean {
  const t = new Date(local).getTime();
  const minT = new Date(minDatetimeLocalFuture()).getTime();
  return !Number.isNaN(t) && t >= minT - 60_000;
}

/** User-facing label with explicit AM/PM */
export function formatLocalFinishLabel(local: string): string {
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) return local;
  return d.toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** If value is before minimum, return minimum (for clamping typed/pasted past times) */
export function clampFinishLocal(local: string): { value: string; clamped: boolean } {
  const min = minDatetimeLocalFuture();
  if (!local || local < min) {
    return { value: min, clamped: true };
  }
  return { value: local, clamped: false };
}