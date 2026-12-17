import Link from "next/link";
import { Suspense } from "react";
import { HeaderSearch } from "./HeaderSearch";
import { Logo } from "./Logo";
import { UserMenu } from "./UserMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="text-brand-800 flex items-center gap-2 text-xl font-bold">
          <Logo />
          سوق
        </Link>
        <HeaderSearch />
        <div className="flex-1" />
        <Suspense fallback={<div className="h-9 w-40 animate-pulse rounded-xl bg-slate-100" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
