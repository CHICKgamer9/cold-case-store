import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Refund Policy (Draft)",
  description: "Draft Australian Consumer Law compliant refund and returns policy.",
};

export default function RefundsPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="rounded-sm border border-brass/60 bg-brass/10 p-4 font-mono text-xs text-paper">
        DRAFT POLICY — FOR REVIEW ONLY. Review with your business details (ABN, email, return
        address) and remove this notice before launch. This draft does not constitute legal advice.
      </div>

      <div className="space-y-2 border-b border-dossier-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          LEGAL // DRAFT TO REVIEW
        </p>
        <h1 className="font-serif text-4xl text-ink">Refund &amp; Returns Policy</h1>
      </div>

      <div className="dossier-card rounded-sm p-6 sm:p-8 space-y-6 text-sm text-ink/90 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">Australian Consumer Law (ACL)</h2>
          <p>
            Our goods come with guarantees that cannot be excluded under the{" "}
            <strong>Australian Consumer Law</strong>. You are entitled to a replacement or refund
            for a major failure and compensation for any other reasonably foreseeable loss or damage.
            You are also entitled to have the goods repaired or replaced if the goods fail to be of
            acceptable quality and the failure does not amount to a major failure.
          </p>
          <p>
            Nothing in this policy limits, excludes, or modifies your statutory rights under the
            Competition and Consumer Act 2010 (Cth).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">Digital PDF Bundles</h2>
          <p>
            Because Digital PDF Bundles are delivered immediately upon purchase, we generally do not
            offer change-of-mind refunds once the download links have been issued.
          </p>
          <p>
            <strong>However, digital goods are still covered by the Australian Consumer Law.</strong>{" "}
            If a digital file is corrupted, missing required case pages, unreadable, or fails to
            match its description—constituting a major failure under the ACL—you are entitled to a
            full refund or a corrected replacement file at no extra cost. If you have trouble
            downloading within the 72-hour window, email us and we will happily reissue your links.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">Physical Posted Packs</h2>
          <p>
            If your Physical Posted Pack arrives damaged in transit, is missing sealed evidence
            envelopes or props, or has a printing defect, contact us at{" "}
            <strong>{BRAND.contactEmail}</strong> with your Order Code and a photo of the issue. We
            will promptly send replacement components, a full replacement pack, or a refund in line
            with your ACL rights.
          </p>
          <p>
            For change-of-mind returns on unopened physical packs with all evidence seals intact,
            please contact us within 14 days of delivery. Return postage for change-of-mind returns
            is the buyer&apos;s responsibility.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">How to Request a Refund or Replacement</h2>
          <p>
            Email <strong>{BRAND.contactEmail}</strong> with your Order Code (e.g. CC-XXXXXX) and a
            brief description of the issue. Approved refunds are processed back to your original
            payment method via Stripe within 5–10 business days.
          </p>
        </section>
      </div>
    </div>
  );
}
