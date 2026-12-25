import { SEED_PRODUCTS } from "@/data/seed-products";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import type { Product } from "@/types/store";

export interface ProductLoadResult {
  products: Product[];
  source: "firestore" | "fallback";
}

export async function getActiveProductsWithSource(): Promise<ProductLoadResult> {
  if (!isFirebaseAdminConfigured()) {
    return {
      products: SEED_PRODUCTS.filter((p) => p.active),
      source: "fallback",
    };
  }

  try {
    const db = getAdminDb();
    const snap = await db
      .collection("products")
      .where("active", "==", true)
      .get();

    if (snap.empty) {
      return {
        products: SEED_PRODUCTS.filter((p) => p.active),
        source: "fallback",
      };
    }

    const products = snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Product, "id">),
    }));

    return { products, source: "firestore" };
  } catch (err) {
    console.error("[products] Firestore read failed, using local fallback:", err);
    return {
      products: SEED_PRODUCTS.filter((p) => p.active),
      source: "fallback",
    };
  }
}

export async function getActiveProducts(): Promise<Product[]> {
  const { products } = await getActiveProductsWithSource();
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getActiveProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (isFirebaseAdminConfigured()) {
    try {
      const db = getAdminDb();
      const doc = await db.collection("products").doc(id).get();
      if (doc.exists) {
        return { id: doc.id, ...(doc.data() as Omit<Product, "id">) };
      }
    } catch (err) {
      console.error("[products] getProductById failed:", err);
    }
  }
  return SEED_PRODUCTS.find((p) => p.id === id) ?? null;
}
