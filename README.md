# Cold Case Store — E-Commerce Storefront

An independent Australian murder-mystery storefront for solo & 2-player cold case files, built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Stripe Checkout (AUD)**, **Firebase (Firestore, Storage, Auth)**, and **Resend**, deployed on **Vercel**.

The storefront builds and runs out of the box with **zero environment variables set**—falling back to local sample seed data and showing graceful setup messages for checkout, lookup, and admin until keys are added.

---

## Architecture Overview

- **Brand & Placeholder Config:** `src/config/brand.ts` (single source of truth for name, colours, contact email, socials, Australia Post rates, reviews, FAQ, and creator bio).
- **Products:** Stored in Firestore `products` collection; falls back to `src/data/seed-products.ts` when Firebase Admin isn't configured.
- **Payments:** Hosted Stripe Checkout only (`/api/checkout`), AUD currency, server-side price & stock verification, Australia Post Standard & Express shipping options collected only when physical items are in the cart.
- **Fulfilment Webhook:** `/api/stripe/webhook` verifies the Stripe signature on `checkout.session.completed`, writes orders idempotently to Firestore `orders/{sessionId}`, decrements `physicalStock`, generates 72h / 5-download tokens for digital PDFs, and triggers Resend emails.
- **Digital Delivery:** Private Firebase Storage files delivered via `/api/download/[token]` (counts uses + redirects to 5-minute signed URL).
- **Case Lookup (QR Bonus Clues):** `/lookup` (supports `/lookup?code=CASE-001`) verifies Order Code + Case Code server-side and returns 15-minute signed URLs.
- **Owner Admin:** `/admin` uses Firebase Auth email/password sign-in, verified server-side against `ADMIN_UID`, to view orders and mark physical packs shipped with Australia Post tracking numbers (auto-emailing the buyer).

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

To push the sample case into Firestore once Firebase Admin env vars are set:

```bash
npm run seed
```

---

## Setup Guide

### 1. Firebase Project (Firestore, Storage & Auth)
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Enable **Firestore Database** (Production mode, Australia region such as `australia-southeast1`).
3. Enable **Storage** (same region).
4. Enable **Authentication → Sign-in method → Email/Password**, and create your owner user account under **Authentication → Users**.
5. Copy your owner user's **User UID** — this goes into `ADMIN_UID`.
6. Register a Web App in **Project Settings → General** and copy the `NEXT_PUBLIC_FIREBASE_*` config values.
7. Generate a server service account key under **Project Settings → Service Accounts → Generate new private key**. From the downloaded JSON, copy:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`
   - Storage bucket name (from Storage tab) → `FIREBASE_STORAGE_BUCKET`

### 2. Deploy Firebase Security Rules
Install the Firebase CLI (`npm i -g firebase-tools`), log in, and deploy the included rules:

```bash
firebase login
firebase use --add   # select your Firebase project
firebase deploy --only firestore:rules,storage
```

- `firestore.rules`: public read on active `products` only; `orders` and `downloadTokens` are strictly server-only.
- `storage.rules`: public read on `/products/**` images only; `/digital/**` and `/bonus/**` are private (served via server-signed URLs).

### 3. Stripe (Test Mode)
1. In the [Stripe Dashboard](https://dashboard.stripe.com/) with **Test mode** enabled, go to **Developers → API keys** and copy your Secret key (`sk_test_...`) into `STRIPE_SECRET_KEY`.
2. Go to **Developers → Webhooks → Add endpoint**:
   - **Endpoint URL:** `https://<your-vercel-domain>/api/stripe/webhook`
   - **Events to listen to:** select `checkout.session.completed`
3. Copy the endpoint's **Signing secret** (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
4. Replace the placeholder `priceCents: 0` values in Firestore with real AUD prices in cents (minimum `50`, e.g. `2400` for A$24.00).

### 4. Resend (Transactional Emails)
1. Sign up at [Resend](https://resend.com/) and verify your sending domain (e.g. `yourdomain.com.au`).
2. Create an API key and set `RESEND_API_KEY`.
3. Set `RESEND_FROM_EMAIL` (e.g. `BRAND NAME <orders@yourdomain.com.au>`) and `OWNER_ALERT_EMAIL`.

---

## Environment Variables (Vercel)

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Production URL (e.g. `https://your-domain.com.au`) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Public | Firebase Web SDK (Admin login) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Public | Firebase Web SDK (Admin login) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Public | Firebase Web SDK (Admin login) |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Public | Firebase Web SDK |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Public | Firebase Web SDK |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Public | Firebase Web SDK |
| `FIREBASE_PROJECT_ID` | Server-only | Firebase Admin SDK |
| `FIREBASE_CLIENT_EMAIL` | Server-only | Firebase Admin SDK |
| `FIREBASE_PRIVATE_KEY` | Server-only | Firebase Admin SDK private key |
| `FIREBASE_STORAGE_BUCKET` | Server-only | Firebase Storage bucket for signed URLs |
| `ADMIN_UID` | Server-only | Owner's Firebase Auth UID for `/admin` APIs |
| `STRIPE_SECRET_KEY` | Server-only | Stripe Test/Live secret key |
| `STRIPE_WEBHOOK_SECRET` | Server-only | Stripe webhook signing secret (`whsec_...`) |
| `RESEND_API_KEY` | Server-only | Resend API key |
| `RESEND_FROM_EMAIL` | Server-only | Verified Resend sender address |
| `OWNER_ALERT_EMAIL` | Server-only | Owner email for physical order alerts |

---

## Adding a New Case (No Code Changes)

1. Upload public gallery images to Firebase Storage under `products/<slug>/`.
2. Upload private digital PDFs under `digital/<slug>/` and QR bonus clue files under `bonus/<slug>/`.
3. In Firestore, add a new document to the `products` collection matching the schema in `src/data/seed-products.ts` (`title`, `slug`, `caseCode`, `description`, `synopsis`, `difficulty`, `difficultyRating`, `playTime`, `playerCount`, `images`, `formats`, `physicalStock`, `digitalFilePaths`, `bonusCluePaths`, `active: true`).
4. The new case immediately appears on `/shop`, `/cases/<slug>`, `/sitemap.xml`, and gets an automatic dynamic Open Graph image.
