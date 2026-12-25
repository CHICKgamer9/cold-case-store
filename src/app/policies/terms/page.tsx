import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of Service (Draft)",
  description: "Draft Terms of Service for purchasing digital and physical cold case games.",
};

export default function TermsPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="rounded-sm border border-brass/60 bg-brass/10 p-4 font-mono text-xs text-paper">
        DRAFT POLICY — FOR REVIEW ONLY. Review and update placeholder details before launch.
      </div>

      <div className="space-y-2 border-b border-dossier-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          LEGAL // DRAFT TO REVIEW
        </p>
        <h1 className="font-serif text-4xl text-ink">Terms of Service</h1>
      </div>

      <div className="dossier-card rounded-sm p-6 sm:p-8 space-y-6 text-sm text-ink/90 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">1. About These Terms</h2>
          <p>
            These terms govern purchases made through {BRAND.name}, operated by {BRAND.legalName}{" "}
            (ABN: {BRAND.abn}) in {BRAND.location}. All prices are listed in Australian Dollars
            (AUD).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">2. Personal Use License &amp; Copyright</h2>
          <p>
            All case files, stories, graphics, PDFs, printed props, and QR bonus clues are original
            works protected by copyright. Your purchase grants a personal, non-commercial license to
            play and print the files for your own household or game night. You may not resell,
            redistribute, or publicly upload our PDFs or bonus files.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">3. Digital Delivery &amp; Physical Shipping</h2>
          <p>
            Digital download links expire after 72 hours and allow up to 5 downloads per file.
            Physical Posted Packs are dispatched within Australia via Australia Post; estimated
            delivery timeframes are provided as guides and may vary by location.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">4. Governing Law</h2>
          <p>
            These terms are governed by the laws of Victoria, Australia, and are subject to your
            non-excludable rights under the Australian Consumer Law.
          </p>
        </section>
      </div>
    </div>
  );
}
