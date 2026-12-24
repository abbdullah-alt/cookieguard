"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";

interface NavbarProps {
  authenticated?: boolean;
}

export function Navbar({ authenticated = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#fafaf9]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
            <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <span className="text-base font-bold tracking-tight">CookieGuard</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#scanner" className="transition-colors hover:text-slate-950">
            Live Scanner
          </Link>
          <Link href="/#how-it-works" className="transition-colors hover:text-slate-950">
            How It Works
          </Link>
          <Link href="/#pricing" className="transition-colors hover:text-slate-950">
            Pricing
          </Link>
          <Link href="/#customers" className="transition-colors hover:text-slate-950">
            Customers
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {authenticated ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-slate-800 active:scale-[0.98]"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                Sign In
              </Link>
              <Link
                href="/login?demo=1"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.98]"
              >
                Try Demo Workspace
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
