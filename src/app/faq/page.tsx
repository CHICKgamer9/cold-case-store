import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about digital PDF bundles, physical posted packs, Australia Post shipping, and Case Lookup QR clues.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="space-y-3 border-b border-dossier-border pb-6 mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          BRIEFING NOTES
        </p>
        <h1 className="font-serif text-4xl text-ink">Frequently Asked Questions</h1>
        <p className="text-ink-muted">
          Everything you need to know before opening your first dossier.
        </p>
      </div>

      <div className="space-y-4">
        {BRAND.faq.map((item) => (
          <details
            key={item.question}
            className="dossier-card rounded-sm p-5 group"
            open
          >
            <summary className="cursor-pointer list-none font-serif text-xl text-ink flex items-center justify-between gap-4">
              <span>{item.question}</span>
              <span className="font-mono text-xs text-brass group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed border-t border-dossier-border pt-3">
              {item.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 dossier-card rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          Still have a question about a case file or order?
        </p>
        <Link
          href="/contact"
          className="rounded-sm border border-brass/60 bg-surface-elevated px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-paper shrink-0"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
