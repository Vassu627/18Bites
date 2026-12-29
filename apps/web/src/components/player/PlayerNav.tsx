"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/#players", label: "Players" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#about", label: "About" },
];

export function PlayerNav({ showCta = true }: { showCta?: boolean }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const onPlayerApp = pathname.startsWith("/player");

  return (
    <header className="sticky top-0 z-50 border-b border-brand-border/80 bg-brand-deep/75 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-3 sm:px-6">
        <div className="justify-self-start">
          <Logo href="/" height={40} />
        </div>

        <nav className="hidden items-center justify-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-brand-main/90 transition hover:text-brand-mint"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-2">
          {user && onPlayerApp ? (
            <>
              <Link href="/player/orders" className="btn-bites-outline hidden px-4 py-2 text-xs sm:inline-flex">
                My orders
              </Link>
              <button type="button" onClick={logout} className="btn-bites-outline px-4 py-2 text-xs">
                Logout
              </button>
            </>
          ) : showCta ? (
            <Link href={user ? "/player" : "/player/login"} className="btn-bites text-xs sm:text-sm">
              Login / Order Now
              <span aria-hidden>→</span>
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
