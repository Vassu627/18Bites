/** Allow small clock difference between client and server */
export const FINISH_TIME_CLOCK_SKEW_MS = 60_000;

export function parseFinishTime(iso: string): Date {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid expected finish time");
  }
  return d;
}

/** Returns a user-facing error message, or null if valid */
export function finishTimeValidationError(finish: Date, now: Date = new Date()): string | null {
  if (finish.getTime() < now.getTime() - FINISH_TIME_CLOCK_SKEW_MS) {
    return "Expected finish time must be in the future";
  }
  return null;
}

export function isFinishTimeInFuture(iso: string, now: Date = new Date()): boolean {
  try {
    return finishTimeValidationError(parseFinishTime(iso), now) === null;
  } catch {
    return false;
  }
}