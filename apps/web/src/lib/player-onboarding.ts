import type { AuthUser } from "@/lib/auth-context";

export function needsPlayerOnboarding(user: AuthUser | null | undefined): boolean {
  if (!user) return false;
  if (!user.roles.includes("PLAYER")) return false;
  return !user.name?.trim();
}

export function playerHomePath(user: AuthUser | null | undefined): string {
  if (needsPlayerOnboarding(user)) return "/player/onboarding";
  return "/player";
}
