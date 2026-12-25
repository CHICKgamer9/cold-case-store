import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, FileSearch, FileText, Package, QrCode, Star, Users } from "lucide-react";
import { BRAND } from "@/config/brand";
import { formatAud } from "@/lib/format";
import { getActiveProductsWithSource } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, source } = await getActiveProductsWithSource();
  const featured = products.find((p) => p.featured) || products[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative border-b border-dossier-border overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="stamp">{BRAND.heroEyebrow}</span>
                {source === "fallback" && (
                  <span className="font-mono text-[11px] uppercase tracking-wider text-brass border border-brass/40 px-2.5 py-1">
                    Preview Mode (Local Seed Data)
                  </span>
                )}
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.08] tracking-tight">
                {BRAND.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
                {BRAND.heroSubheadline}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-ink font-bold transition-colors"
                >
                  Browse Case Files
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {featured && (
                  <Link
                    href={`/cases/${featured.slug}`}
                    className="inline-flex items-center gap-2 rounded-sm border border-dossier-border bg-surface hover:border-brass/60 px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-paper transition-colors"
                  >
                    Inspect {featured.caseCode}
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-dossier-border max-w-lg font-mono text-xs">
                <div>
                  <span className="block text-paper font-bold text-sm">1–2 Players</span>
                  <span className="text-ink-muted">Solo or partner</span>
                </div>
                <div>
                  <span className="block text-paper font-bold text-sm">60–120 Min</span>
                  <span className="text-ink-muted">Per dossier</span>
                </div>
                <div>
                  <span className="block text-paper font-bold text-sm">AUD • AU Made</span>
                  <span className="text-ink-muted">Digital or posted</span>
                </div>
              </div>
            </div>

            {featured && (
              <div className="lg:col-span-5">
                <Link
                  href={`/cases/${featured.slug}`}
                  className="block dossier-card rounded-sm overflow-hidden group transition-transform hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/3] bg-noir">
                    <Image
                      src={featured.images[0]?.url || "/images/case-001-cover.svg"}
                      alt={featured.images[0]?.alt || featured.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-noir/85 border border-dossier-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest text-paper">
                      FEATURED // {featured.caseCode}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="font-serif text-xl text-ink group-hover:text-paper transition-colors">
                      {featured.title}
                    </p>
                    <p className="text-xs font-mono text-ink-muted">
                      Digital {formatAud(featured.formats.digital.priceCents)} • Physical{" "}
                      {formatAud(featured.formats.physical.priceCents)}
                    </p>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Case Spotlight */}
      {featured && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
                ACTIVE INVESTIGATION
              </p>
              <h2 className="font-serif text-3xl text-ink mt-1">Featured Cold Case</h2>
            </div>
            <Link
              href="/shop"
              className="font-mono text-xs uppercase tracking-widest text-brass hover:text-paper inline-flex items-center gap-1.5"
            >
              View All Cases <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="dossier-card rounded-sm p-6 sm:p-8 grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 relative aspect-[4/3] rounded-sm overflow-hidden border border-dossier-border bg-noir">
              <Image
                src={featured.images[1]?.url || featured.images[0]?.url || "/images/case-001-evidence.svg"}
                alt={featured.images[1]?.alt || featured.title}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                <span className="border border-dossier-border bg-noir px-2.5 py-1 text-paper">
                  {featured.caseCode}
                </span>
                <span className="border border-dossier-border bg-noir px-2.5 py-1 text-ink-muted inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  {featured.playTime}
                </span>
                <span className="border border-dossier-border bg-noir px-2.5 py-1 text-ink-muted inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  {featured.playerCount}
                </span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-ink">{featured.title}</h3>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {featured.synopsis}
              </p>
              <div className="grid sm:grid-cols-2 gap-3 pt-1 font-mono text-xs">
                <div className="rounded-sm border border-dossier-border bg-noir/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-paper">
                      <FileText className="h-4 w-4 text-brass" aria-hidden="true" />
                      Digital PDF Bundle
                    </span>
                    <strong className="text-ink">
                      {formatAud(featured.formats.digital.priceCents)}
                    </strong>
                  </div>
                  <p className="mt-1.5 text-ink-muted">Instant secure download</p>
                </div>
                <div className="rounded-sm border border-dossier-border bg-noir/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-paper">
                      <Package className="h-4 w-4 text-brass" aria-hidden="true" />
                      Physical Posted Pack
                    </span>
                    <strong className="text-ink">
                      {formatAud(featured.formats.physical.priceCents)}
                    </strong>
                  </div>
                  <p className="mt-1.5 text-ink-muted">Sealed envelopes + Australia Post</p>
                </div>
              </div>
              <Link
                href={`/cases/${featured.slug}`}
                className="inline-flex items-center gap-2 rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink font-bold transition-colors"
              >
                Open Case Dossier
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="border-y border-dossier-border bg-surface/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-xl mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
              STANDARD OPERATING PROCEDURE
            </p>
            <h2 className="font-serif text-3xl text-ink mt-1">How It Works</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="dossier-card rounded-sm p-6 space-y-3">
              <span className="font-mono text-xs text-brass tracking-widest">STEP 01</span>
              <h3 className="font-serif text-xl text-ink">Choose Digital or Physical</h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Download a print-ready PDF bundle immediately after checkout, or order a tactile
                posted pack with sealed evidence envelopes shipped via Australia Post.
              </p>
            </div>
            <div className="dossier-card rounded-sm p-6 space-y-3">
              <span className="font-mono text-xs text-brass tracking-widest">STEP 02</span>
              <h3 className="font-serif text-xl text-ink">Examine the Evidence</h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Spread out witness statements, floor plans, forensic notes, and clippings. Spot
                contradictions, cross-check alibis, and unlock QR-linked bonus files via Case Lookup.
              </p>
            </div>
            <div className="dossier-card rounded-sm p-6 space-y-3">
              <span className="font-mono text-xs text-brass tracking-widest">STEP 03</span>
              <h3 className="font-serif text-xl text-ink">Close the Case</h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                When you&apos;ve nailed the killer, motive, and method, break open the sealed
                solution packet to see if your deduction holds up in court.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Placeholder Reviews */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
              FIELD REPORTS (PLACEHOLDER REVIEWS)
            </p>
            <h2 className="font-serif text-3xl text-ink mt-1">What Detectives Say</h2>
          </div>
          <p className="font-mono text-xs text-ink-muted">
            Replace in <code>src/config/brand.ts</code> once real reviews arrive.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {BRAND.placeholderReviews.map((review) => (
            <blockquote
              key={review.id}
              className="paper-note rounded-sm p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-crimson" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#241e18]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <footer className="border-t border-[#c4b698] pt-3 font-mono text-xs text-[#4a4033]">
                <span className="font-bold block text-[#1c1713]">{review.author}</span>
                <span>
                  {review.location} • {review.caseTitle}
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Case Lookup Callout */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="dossier-card rounded-sm p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="rounded-sm border border-brass/40 bg-noir p-3 text-brass shrink-0">
              <QrCode className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-2xl text-ink">
                Already investigating a case?
              </h2>
              <p className="text-sm text-ink-muted max-w-xl">
                Scan a QR code from your dossier or enter your Order Code and Case Code in Case
                Lookup to unlock sealed digital bonus exhibits.
              </p>
            </div>
          </div>
          <Link
            href="/lookup"
            className="inline-flex items-center gap-2 rounded-sm border border-brass/60 bg-surface-elevated hover:bg-noir px-5 py-3 font-mono text-xs uppercase tracking-widest text-paper shrink-0 transition-colors"
          >
            <FileSearch className="h-4 w-4 text-brass" aria-hidden="true" />
            Open Case Lookup
          </Link>
        </div>
      </section>
    </div>
  );
}
