/**
 * Seed script: pushes sample placeholder case(s) to Firestore `products`.
 * Usage: npm run seed
 * Requires FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in .env.local or environment.
 */
import fs from "node:fs";
import path from "node:path";
import { SEED_PRODUCTS } from "../src/data/seed-products";
import { getAdminDb, isFirebaseAdminConfigured } from "../src/lib/firebase-admin";

// Minimal .env.local loader so `npm run seed` works without extra deps
function loadEnvFile(filename: string) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  if (!isFirebaseAdminConfigured()) {
    console.error(
      "Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local first."
    );
    process.exit(1);
  }

  const db = getAdminDb();
  for (const product of SEED_PRODUCTS) {
    await db.collection("products").doc(product.id).set(product, { merge: true });
    console.log(`Seeded product: ${product.id} (${product.title})`);
  }
  console.log("Done.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
