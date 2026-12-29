export type AuthPortal = "player" | "rider" | "kitchen" | "admin";

export function homeAfterPortalLogin(portal: AuthPortal): string {
  switch (portal) {
    case "player":
      return "/player";
    case "rider":
      return "/rider";
    case "kitchen":
      return "/kitchen";
    case "admin":
      return "/admin";
  }
}