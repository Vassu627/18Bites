"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayerNav } from "@/components/player/PlayerNav";
import { useAuth } from "@/lib/auth-context";
import { needsPlayerOnboarding, playerHomePath } from "@/lib/player-onboarding";

const PUBLIC_PATHS = ["/player/login"];

export function PlayerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p);
  const isOnboarding = pathname === "/player/onboarding";

  useEffect(() => {
    if (loading) return;

    if (user && pathname === "/player/login") {
      router.replace(playerHomePath(user));
      return;
    }

    if (needsPlayerOnboarding(user) && !isPublic && !isOnboarding) {
      router.replace("/player/onboarding");
      return;
    }

    if (user && user.name?.trim() && isOnboarding) {
      router.replace("/player");
    }
  }, [loading, user, isPublic, isOnboarding, router]);

  const showNav = !isOnboarding;

  return (
    <div className="theme-player min-h-screen">
      {showNav && <PlayerNav showCta={!user && !isPublic} />}
      {children}
    </div>
  );
}
