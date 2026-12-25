import Link from "next/link";
import { BRAND } from "@/config/brand";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-dossier-border bg-surface/80 mt-20">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
              {BRAND.heroEyebrow}
            </p>
            <p className="font-serif text-xl text-ink">{BRAND.name}</p>
            <p className="text-sm text-ink-muted max-w-md leading-relaxed">
              {BRAND.tagline}. Independent Australian murder-mystery case files crafted for 1–2
              detectives. Prices in AUD.
            </p>
            <p className="font-mono text-xs text-ink-muted">
              {BRAND.location} • ABN: {BRAND.abn}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-paper">
              Investigate
            </h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/shop" className="hover:text-ink transition-colors">
                  All Case Files
                </Link>
              </li>
              <li>
                <Link href="/lookup" className="hover:text-ink transition-colors">
                  Case Lookup (QR Clues)
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-ink transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-ink transition-colors">
                  About the Creator
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ink transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-paper">
              Policies &amp; Admin
            </h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/policies/refunds" className="hover:text-ink transition-colors">
                  Refund Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-ink transition-colors">
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-ink transition-colors">
                  Terms of Service (Draft)
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-ink transition-colors">
                  Owner Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-dossier-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-ink-muted">
            © {year} {BRAND.legalName}. All rights reserved. Secure payments via Stripe.
          </p>
          <div className="flex flex-wrap gap-4 font-mono text-xs text-ink-muted">
            {BRAND.socials.instagram && (
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                Instagram
              </a>
            )}
            {BRAND.socials.tiktok && (
              <a
                href={BRAND.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                TikTok
              </a>
            )}
            {BRAND.socials.youtube && (
              <a
                href={BRAND.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                YouTube
              </a>
            )}
            {BRAND.socials.x && (
              <a
                href={BRAND.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                X
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
