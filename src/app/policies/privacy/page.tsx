import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy (Draft)",
  description: "Draft Privacy Policy for Australian e-commerce operations.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="rounded-sm border border-brass/60 bg-brass/10 p-4 font-mono text-xs text-paper">
        DRAFT POLICY — FOR REVIEW ONLY. Replace placeholder business details and review against your
        obligations under the Privacy Act 1988 (Cth) before launch.
      </div>

      <div className="space-y-2 border-b border-dossier-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          LEGAL // DRAFT TO REVIEW
        </p>
        <h1 className="font-serif text-4xl text-ink">Privacy Policy</h1>
      </div>

      <div className="dossier-card rounded-sm p-6 sm:p-8 space-y-6 text-sm text-ink/90 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">1. Information We Collect</h2>
          <p>
            When you purchase a case file from {BRAND.legalName} (ABN: {BRAND.abn}), we collect your
            name, email address, order details, and—for Physical Posted Packs only—your Australian
            shipping address. We do not collect or store credit card numbers; all payments are
            processed directly by Stripe.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">2. How We Use Your Information</h2>
          <p>
            We use your information strictly to fulfil your order: issuing secure digital download
            links, verifying Case Lookup requests for QR bonus clues, posting physical packs via
            Australia Post, sending order and shipping emails, and complying with Australian tax and
            consumer laws.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">3. Third-Party Service Providers</h2>
          <p>
            We rely on trusted infrastructure providers to operate the store: Stripe (payments),
            Google Firebase (secure order storage and private file delivery), Resend (transactional
            emails), Vercel (website hosting), and Australia Post (parcel delivery). Some providers
            may process data on servers outside Australia.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">4. Access, Correction &amp; Contact</h2>
          <p>
            You may request access to or correction of the personal information we hold about you by
            emailing <strong>{BRAND.contactEmail}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
