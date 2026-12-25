"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { useCart } from "@/components/CartContext";

const NAV_LINKS = [
  { href: "/shop", label: "Case Files" },
  { href: "/lookup", label: "Case Lookup" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const { totalItems, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-dossier-border bg-noir/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 group"
          aria-label={`${BRAND.name} Home`}
        >
          <Image
            src="/images/logo-placeholder.svg"
            alt={`${BRAND.name} placeholder logo`}
            width={150}
            height={41}
            priority
            className="h-9 w-auto transition-opacity group-hover:opacity-90"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-mono text-xs uppercase tracking-widest transition-colors ${
                  active ? "text-paper" : "text-ink-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-sm border border-dossier-border bg-surface px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink hover:border-brass/60 transition-colors"
            aria-label={`Shopping cart with ${hydrated ? totalItems : 0} items`}
          >
            <ShoppingBag className="h-4 w-4 text-brass" aria-hidden="true" />
            <span>Cart</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-sm bg-crimson px-1.5 py-0.5 text-[11px] font-bold text-ink">
              {hydrated ? totalItems : 0}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center rounded-sm border border-dossier-border bg-surface p-2 text-ink"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden border-t border-dossier-border bg-surface px-4 py-4 space-y-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-sm px-3 py-2.5 font-mono text-sm uppercase tracking-wider text-ink hover:bg-surface-elevated"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
