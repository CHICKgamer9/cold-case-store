import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { getActiveProductsWithSource } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop Case Files",
  description:
    "Browse all solo and 2-player cold case murder mystery dossiers available in Digital PDF and Physical Posted Pack editions.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const { products, source } = await getActiveProductsWithSource();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="space-y-3 border-b border-dossier-border pb-8 mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          EVIDENCE ARCHIVE // ALL ACTIVE CASES
        </p>
        <h1 className="font-serif text-4xl text-ink">Case Files</h1>
        <p className="text-ink-muted max-w-2xl">
          Every case is playable by 1–2 detectives in 60–120 minutes. Choose instant Digital PDF
          delivery or a Physical Posted Pack with sealed evidence envelopes shipped via Australia
          Post.
        </p>
        {source === "fallback" && (
          <p className="inline-block rounded-sm border border-brass/40 bg-brass/10 px-3 py-1.5 font-mono text-xs text-paper">
            Showing local sample seed data (Firebase Admin env vars not configured yet).
          </p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="dossier-card rounded-sm p-10 text-center space-y-2">
          <p className="font-serif text-2xl text-ink">The archive is currently empty.</p>
          <p className="text-sm text-ink-muted">
            Add an active product document to the Firestore <code>products</code> collection or run{" "}
            <code>npm run seed</code>.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
