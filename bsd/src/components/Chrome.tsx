"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { ORG } from "@/lib/org";

export function Chrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/member")) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 bg-maroon-800 text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <Logo className="h-10 w-10 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-extrabold">Bhojpuri Samaaj</span>
              <span className="block text-xs text-saffron-100">Dhakuakhana, Assam</span>
            </span>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/quick-pay" className="hidden text-saffron-100 sm:inline">
              Quick Pay
            </Link>
            <Link href="/enroll" className="hidden text-saffron-100 md:inline">
              Apply
            </Link>
            <Link href="/login" className="rounded-lg bg-saffron-500 px-3 py-2 font-semibold text-maroon-900">
              Member Login
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
      <footer className="mt-8 bg-maroon-900 text-sm text-saffron-100">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:grid-cols-2">
          <div>
            <p className="font-semibold text-white">{ORG.name}</p>
            <p className="mt-1 text-saffron-100/90">{ORG.addressShort}</p>
            {ORG.phone && <p className="mt-1">{ORG.phone}</p>}
            {ORG.email && <p>{ORG.email}</p>}
          </div>
          <nav className="flex flex-wrap content-start gap-x-4 gap-y-2 sm:justify-end">
            <Link href="/contact" className="underline-offset-2 hover:underline">Contact</Link>
            <Link href="/terms" className="underline-offset-2 hover:underline">Terms</Link>
            <Link href="/privacy-policy" className="underline-offset-2 hover:underline">Privacy Policy</Link>
            <Link href="/refund-policy" className="underline-offset-2 hover:underline">Refund Policy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
