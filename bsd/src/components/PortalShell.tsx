"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { LogoutButton } from "./LogoutButton";

export function PortalShell({
  title,
  links,
  children,
}: {
  title: string;
  links: { href: string; label: string; exact?: boolean }[];
  children: React.ReactNode;
}) {
  const path = usePathname();
  return (
    <div className="min-h-screen bg-saffron-50">
      <header className="bg-maroon-800 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href={links[0]?.href ?? "/"} className="flex items-center gap-2">
            <Logo className="h-9 w-9" />
            <span>
              <span className="block text-sm font-extrabold leading-tight">Bhojpuri Samaaj Dhakuakhana</span>
              <span className="block text-xs text-saffron-100">{title}</span>
            </span>
          </Link>
          <LogoutButton className="text-sm text-saffron-100 underline" />
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 pb-2">
          {links.map((l) => {
            const active = l.exact ? path === l.href : path === l.href || path.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${active ? "bg-saffron-500 text-maroon-900" : "text-saffron-100 hover:bg-white/10"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
