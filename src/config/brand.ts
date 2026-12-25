/**
 * ============================================================================
 * SINGLE SOURCE OF TRUTH FOR ALL BRAND SETTINGS & PLACEHOLDERS
 * Edit this file to customise your store name, colours, contact details,
 * socials, shipping rates, reviews, FAQ, and creator story.
 * ============================================================================
 */

export const BRAND = {
  // Core Identity (PLACEHOLDERS — replace before launch)
  name: "BRAND NAME",
  shortName: "BRAND NAME",
  legalName: "BRAND NAME (Sole Trader)",
  abn: "00 000 000 000 (PLACEHOLDER ABN)",
  tagline: "Unsolved Cold Case Files for 1–2 Detectives",
  heroEyebrow: "ARCHIVE DIVISION // AUSTRALIA",
  heroHeadline: "Open the file. Follow the paper trail. Close the case.",
  heroSubheadline:
    "Tactile solo & 2-player murder mystery case files crafted by an independent Australian creator. Play instantly as a printable PDF dossier or receive a sealed physical evidence pack posted anywhere in Australia.",

  // Location & Currency
  location: "Victoria, Australia",
  country: "AU" as const,
  currency: "AUD" as const,
  currencyCode: "aud" as const,
  currencySymbol: "A$",
  locale: "en-AU",

  // Contact & Transactional Email Defaults
  contactEmail: "hello@yourdomain.com.au",
  ownerAlertEmail: "orders@yourdomain.com.au",
  fromEmail: "BRAND NAME <orders@yourdomain.com.au>",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://cold-case-store.vercel.app",

  // Social Links (PLACEHOLDERS — replace with your real profiles or set to "")
  socials: {
    instagram: "https://instagram.com/yourhandle",
    tiktok: "https://tiktok.com/@yourhandle",
    youtube: "https://youtube.com/@yourhandle",
    x: "https://x.com/yourhandle",
  },

  // Theme Palette (synced with globals.css custom properties)
  colors: {
    background: "#0b0a09",
    surface: "#151311",
    surfaceElevated: "#1d1a16",
    paper: "#e6dcc5",
    paperMuted: "#b9ac92",
    accent: "#b5332a", // Crimson wax / red-string evidence stamp
    accentHover: "#cf3d33",
    brass: "#c69c52", // Folder tab / brass fastener highlight
    ink: "#f2ece1",
    inkMuted: "#a49a89",
    border: "#2c2721",
  },

  // Australia Post Flat-Rate Shipping Options (in AUD cents)
  // PLACEHOLDER RATES — verify against current Australia Post parcel rates before launch.
  shipping: {
    allowedCountries: ["AU"] as const,
    standard: {
      id: "au-post-standard",
      label: "Australia Post Standard Parcel",
      cents: 1095, // A$10.95 placeholder
      minDays: 3,
      maxDays: 6,
      estimate: "3–6 business days",
    },
    express: {
      id: "au-post-express",
      label: "Australia Post Express Post",
      cents: 1495, // A$14.95 placeholder
      minDays: 1,
      maxDays: 3,
      estimate: "1–3 business days",
    },
    dispatchNote:
      "Physical case packs are hand-assembled and dispatched within 2–3 business days via Australia Post with tracking.",
  },

  // Digital Download Security Policy
  digitalDelivery: {
    expiryHours: 72,
    maxDownloads: 5,
  },

  // Placeholder Reviews shown on Home page (replace with real customer reviews)
  placeholderReviews: [
    {
      id: "rev-1",
      quote:
        "PLACEHOLDER REVIEW: Spread the autopsy report, bank statements, and floor plan across the dining table and lost two hours straight. Felt like a real cold case archive.",
      author: "Detective A. M.",
      location: "Melbourne, VIC",
      caseTitle: "CASE #001 (Sample)",
      rating: 5,
    },
    {
      id: "rev-2",
      quote:
        "PLACEHOLDER REVIEW: Played solo on a rainy Sunday with a red pen and a mug of coffee. The QR bonus clues unlocked right when we needed a fresh lead.",
      author: "Detective J. K.",
      location: "Brisbane, QLD",
      caseTitle: "CASE #001 (Sample)",
      rating: 5,
    },
    {
      id: "rev-3",
      quote:
        "PLACEHOLDER REVIEW: The physical evidence envelopes and printed props make it an unforgettable date night for two — zero apps required until you're ready to verify.",
      author: "Detective S. & T.",
      location: "Adelaide, SA",
      caseTitle: "CASE #001 (Sample)",
      rating: 5,
    },
  ],

  // Placeholder FAQ items
  faq: [
    {
      question: "How many players do I need?",
      answer:
        "Every case is designed from the ground up for 1–2 players. You can investigate completely solo at your own pace, or team up with a partner for a 60–120 minute mystery night.",
    },
    {
      question: "What is the difference between the Digital PDF Bundle and the Physical Posted Pack?",
      answer:
        "Both editions contain the complete mystery and all clues needed to solve the case. The Digital PDF Bundle is delivered immediately via secure download links (print at home or read on a tablet). The Physical Posted Pack is printed on heavier archival-style stock with sealed evidence envelopes, tactile props, and posted to your Australian address via Australia Post.",
    },
    {
      question: "How do digital downloads work?",
      answer:
        "Right after checkout, your secure download links appear on the order confirmation page and are emailed to you automatically. For security, each download link remains active for 72 hours and allows up to 5 downloads.",
    },
    {
      question: "What is Case Lookup and how do QR bonus clues work?",
      answer:
        "Inside your case file you'll find QR codes and a Case Code (e.g. CASE-001) for sealed digital evidence—such as audio transcripts, lab updates, or secondary witness files. Visit the Case Lookup page, enter your Order Code and Case Code, and unlock the bonus files securely.",
    },
    {
      question: "Where do you ship physical packs?",
      answer:
        "Currently we ship physical packs Australia-wide via Australia Post Standard Parcel and Express Post. Digital PDF Bundles are available worldwide.",
    },
    {
      question: "What if I get stuck on a clue?",
      answer:
        "Each case includes tiered, spoiler-free hints and a sealed final solution dossier so you can nudge yourself forward without ruining the ending.",
    },
  ],

  // Placeholder About Story
  about: {
    headline: "Built by a solo Australian creator obsessed with paper trails.",
    paragraphs: [
      "PLACEHOLDER BIO: BRAND NAME started with a simple frustration—most murder mystery games are built for noisy 8-person dinner parties, not for one or two detectives who want a quiet, atmospheric, genuinely clever puzzle.",
      "Every dossier we create is written, designed, and playtested in Australia. We obsess over realistic typography, contradictory witness timelines, authentic-feeling documents, and fair-play deductions where every answer is earned.",
      "Whether you download a PDF for tonight or wait for a wax-sealed evidence pack to land in your letterbox, thank you for supporting an independent creator.",
    ],
  },
} as const;
