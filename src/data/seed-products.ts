import type { Product } from "@/types/store";

/**
 * Local fallback & seed data.
 * Used automatically when Firebase Admin env vars are not yet configured,
 * and pushed to Firestore when running `npm run seed`.
 *
 * NOTE ON PLACEHOLDER PRICES:
 * priceCents is set to 0 so the storefront clearly shows "A$00.00" until you
 * decide your final AUD pricing. Stripe requires at least 50 cents (A$0.50)
 * for real Checkout Sessions — update priceCents (e.g. 2400 / 4900) before
 * running live or test Stripe checkouts.
 */
export const SEED_PRODUCTS: Product[] = [
  {
    id: "case-001-blackwood-dossier",
    slug: "case-001-the-blackwood-dossier",
    caseCode: "CASE-001",
    title: "CASE #001: The Blackwood Estate Dossier (SAMPLE)",
    subtitle: "Placeholder Case File — Unsolved Homicide, Autumn 1998",
    description:
      "PLACEHOLDER DESCRIPTION: On a rain-lashed night in regional Victoria, estranged antiquities collector Arthur Blackwood was found dead inside a locked study. Police ruled it an accident and sealed the box. Twenty-eight years later, a fresh witness statement has reopened the file.",
    synopsis:
      "PLACEHOLDER SYNOPSIS: Sift through 18+ authentic-style case documents—police interviews, forensic sketches, bank ledgers, newspaper clippings, and handwritten letters. Cross-reference alibis, spot the forged receipt, scan QR codes for sealed bonus files, and unmask both the killer and their motive before closing the dossier.",
    difficulty: "Detective",
    difficultyRating: 3,
    playTime: "60–120 min",
    playerCount: "1–2 players",
    images: [
      {
        url: "/images/case-001-cover.svg",
        alt: "Placeholder manila dossier cover for Case #001 The Blackwood Estate Dossier",
        caption: "PLACEHOLDER IMAGE — Replace with your case cover photography",
      },
      {
        url: "/images/case-001-evidence.svg",
        alt: "Placeholder evidence sheet and crime scene diagram for Case #001",
        caption: "PLACEHOLDER IMAGE — Evidence exhibits & witness statements",
      },
      {
        url: "/images/case-001-physical.svg",
        alt: "Placeholder physical posted pack flatlay with sealed evidence envelopes",
        caption: "PLACEHOLDER IMAGE — Physical Posted Pack with sealed envelopes & props",
      },
    ],
    formats: {
      digital: {
        enabled: true,
        priceCents: 0, // PLACEHOLDER (A$00.00) — e.g. set to 2400 for A$24.00
        label: "Digital PDF Bundle",
        subtitle: "Instant secure download — print at home or solve on tablet",
        inclusions: [
          "Complete high-resolution case file PDF (A4 print-ready + screen edition)",
          "All witness statements, evidence exhibits, floor plans & clippings",
          "Access to QR-linked bonus clue files via Case Lookup",
          "Tiered spoiler-free hint guide & sealed solution packet",
          "Delivered immediately via secure link (72h / 5 downloads)",
        ],
      },
      physical: {
        enabled: true,
        priceCents: 0, // PLACEHOLDER (A$00.00) — e.g. set to 4900 for A$49.00
        label: "Physical Posted Pack",
        subtitle: "Printed archival dossier with sealed evidence envelopes & props",
        inclusions: [
          "Everything in the Digital case — professionally printed on heavy stock",
          "Manila case folder with brass fastener & stamped evidence tags",
          "3 sealed physical evidence envelopes & tactile mystery props",
          "Printed QR cards linking to bonus digital audio/document clues",
          "Tracked Australia Post delivery (Standard or Express at checkout)",
        ],
      },
    },
    physicalStock: 25,
    digitalFilePaths: [
      {
        name: "CASE-001 Complete Dossier (Print & Screen PDF)",
        storagePath: "digital/case-001/blackwood-dossier-bundle.pdf",
      },
      {
        name: "CASE-001 Hints & Sealed Solution PDF",
        storagePath: "digital/case-001/blackwood-hints-solution.pdf",
      },
    ],
    bonusCluePaths: [
      {
        name: "Exhibit B-4: Coroner's Addendum (Sealed)",
        description: "Unlocked via QR code inside Envelope #2.",
        storagePath: "bonus/case-001/exhibit-b4-coroner-addendum.pdf",
      },
      {
        name: "Exhibit D-9: Recovered Voicemail Transcript",
        description: "Unlocked via QR code on the estate phone log.",
        storagePath: "bonus/case-001/exhibit-d9-voicemail-transcript.pdf",
      },
    ],
    active: true,
    featured: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];
