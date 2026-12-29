import { Logo } from "@/components/Logo";
import Link from "next/link";

export default function KitchenLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-portal min-h-screen">
      <header className="border-b border-brand-border bg-brand-deep px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Logo href="/" height={36} />
          <Link href="/" className="text-sm text-brand-mint hover:text-brand-mint-hover">Home</Link>
        </div>
      </header>
      {children}
    </div>
  );
}
