import { PlayerShell } from "@/components/player/PlayerShell";

export default function PlayerLayout({ children }: { children: React.ReactNode }) {
  return <PlayerShell>{children}</PlayerShell>;
}
