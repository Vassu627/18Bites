import type { UserRole } from "@prisma/client";

export type AuthPortal = "player" | "rider" | "kitchen" | "admin";

export function assertPortalAccess(roles: UserRole[], portal: AuthPortal): string | null {
  switch (portal) {
    case "player":
      return roles.includes("PLAYER") ? null : "This account is not set up for player ordering.";
    case "rider":
      return roles.includes("RIDER")
        ? null
        : "Rider access is invite-only. Ask an administrator to add your Google email.";
    case "kitchen":
      return roles.includes("KITCHEN") || roles.includes("ADMIN")
        ? null
        : "Kitchen access is invite-only. Ask an administrator to add your Google email.";
    case "admin":
      return roles.includes("ADMIN")
        ? null
        : "Admin access is restricted to platform owners.";
    default:
      return "Invalid portal";
  }
}