import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "About",
  description: `About ${BRAND.name} — independent Australian cold case mystery games for 1–2 players.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <div className="space-y-3 border-b border-dossier-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          CREATOR DOSSIER // {BRAND.location}
        </p>
        <h1 className="font-serif text-4xl text-ink">{BRAND.about.headline}</h1>
      </div>

      <div className="dossier-card rounded-sm p-6 sm:p-8 space-y-5 text-ink/90 leading-relaxed">
        {BRAND.about.paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-3 font-mono text-xs">
        <div className="dossier-card rounded-sm p-5 space-y-2">
          <p className="text-brass uppercase tracking-widest">Designed for 1–2</p>
          <p className="text-ink-muted font-sans text-sm">
            No awkward party roles or waiting on a full group. Built for solo sleuths and duos.
          </p>
        </div>
        <div className="dossier-card rounded-sm p-5 space-y-2">
          <p className="text-brass uppercase tracking-widest">Fair-Play Clues</p>
          <p className="text-ink-muted font-sans text-sm">
            Every deduction is grounded in the evidence in front of you—no cheap twists.
          </p>
        </div>
        <div className="dossier-card rounded-sm p-5 space-y-2">
          <p className="text-brass uppercase tracking-widest">Australian Made</p>
          <p className="text-ink-muted font-sans text-sm">
            Written, printed, and packed by hand in {BRAND.location}.
          </p>
        </div>
      </div>

      <div>
        <Link
          href="/shop"
          className="inline-block rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-ink font-bold"
        >
          Browse Active Case Files
        </Link>
      </div>
    </div>
  );
}
