"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Clock, FileText, Package, ShieldCheck, ShoppingBag, Users } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/CartContext";
import { BRAND } from "@/config/brand";
import { formatAud, isPlaceholderPrice } from "@/lib/format";
import type { Product, ProductFormatKey } from "@/types/store";

export function CaseDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState<ProductFormatKey>(
    product.formats.physical.enabled ? "physical" : "digital"
  );
  const [addedBanner, setAddedBanner] = useState(false);

  const activeImage = product.images[selectedImageIdx] || product.images[0];
  const formatOption = product.formats[selectedFormat];
  const outOfStock = selectedFormat === "physical" && product.physicalStock <= 0;

  function handleAddToCart(redirectToCart: boolean) {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      caseCode: product.caseCode,
      title: product.title,
      format: selectedFormat,
      priceCents: formatOption.priceCents,
      image: product.images[0]?.url || "/images/case-001-cover.svg",
    });
    if (redirectToCart) {
      router.push("/cart");
    } else {
      setAddedBanner(true);
      setTimeout(() => setAddedBanner(false), 3500);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Gallery Column */}
      <div className="lg:col-span-6 space-y-4">
        <div className="dossier-card rounded-sm overflow-hidden">
          <div className="relative aspect-[4/3] bg-noir">
            {activeImage && (
              <Image
                src={activeImage.url}
                alt={activeImage.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            )}
            <span className="absolute top-3 left-3 bg-noir/85 border border-dossier-border px-3 py-1 font-mono text-xs uppercase tracking-widest text-paper">
              {product.caseCode}
            </span>
          </div>
          {activeImage?.caption && (
            <p className="border-t border-dossier-border bg-surface px-4 py-2.5 font-mono text-xs text-ink-muted">
              {activeImage.caption}
            </p>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="grid grid-cols-3 gap-3">
            {product.images.map((img, idx) => (
              <button
                key={img.url}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`relative aspect-[4/3] rounded-sm overflow-hidden border transition-all ${
                  idx === selectedImageIdx
                    ? "border-brass ring-1 ring-brass"
                    : "border-dossier-border opacity-75 hover:opacity-100"
                }`}
                aria-label={`View image ${idx + 1}: ${img.alt}`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details & Format Picker Column */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-3">
          <span className="stamp">{product.difficulty}</span>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
            {product.title}
          </h1>
          <p className="font-mono text-xs uppercase tracking-widest text-brass">
            {product.subtitle}
          </p>
        </div>

        {/* Metadata Strip */}
        <div className="grid grid-cols-3 gap-3 rounded-sm border border-dossier-border bg-surface p-4 font-mono text-xs">
          <div>
            <span className="block text-ink-muted uppercase">Play Time</span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-ink font-bold">
              <Clock className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              {product.playTime}
            </span>
          </div>
          <div>
            <span className="block text-ink-muted uppercase">Players</span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-ink font-bold">
              <Users className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              {product.playerCount}
            </span>
          </div>
          <div>
            <span className="block text-ink-muted uppercase">Difficulty</span>
            <span className="mt-1 block text-ink font-bold">
              {product.difficultyRating}/5
            </span>
          </div>
        </div>

        <p className="text-ink/90 leading-relaxed">{product.description}</p>

        {/* Format Picker */}
        <div className="space-y-3" role="radiogroup" aria-label="Select case format">
          <p className="font-mono text-xs uppercase tracking-widest text-paper">
            Choose Your Edition (AUD)
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["digital", "physical"] as const).map((key) => {
              const opt = product.formats[key];
              if (!opt.enabled) return null;
              const isSelected = selectedFormat === key;
              const isPhysOut = key === "physical" && product.physicalStock <= 0;

              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedFormat(key)}
                  className={`text-left rounded-sm border p-4 transition-all ${
                    isSelected
                      ? "border-brass bg-surface-elevated ring-1 ring-brass/60"
                      : "border-dossier-border bg-surface hover:border-ink-muted/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-paper">
                      {key === "digital" ? (
                        <FileText className="h-4 w-4 text-brass" aria-hidden="true" />
                      ) : (
                        <Package className="h-4 w-4 text-brass" aria-hidden="true" />
                      )}
                      <span>{opt.label}</span>
                    </div>
                    <span className="font-mono text-sm font-bold text-ink">
                      {formatAud(opt.priceCents)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                    {opt.subtitle}
                  </p>
                  {key === "physical" && (
                    <p
                      className={`mt-2 font-mono text-[11px] ${
                        isPhysOut ? "text-crimson" : "text-brass"
                      }`}
                    >
                      {isPhysOut
                        ? "Currently sold out"
                        : `In stock (${product.physicalStock} available) + Australia Post`}
                    </p>
                  )}
                  {key === "digital" && (
                    <p className="mt-2 font-mono text-[11px] text-brass">
                      Instant delivery • No postage required
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inclusions List for Selected Format */}
        <div className="rounded-sm border border-dossier-border bg-surface/80 p-5 space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-paper">
            What&apos;s Inside — {formatOption.label}
          </h2>
          <ul className="space-y-2 text-sm text-ink/90">
            {formatOption.inclusions.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-brass shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {selectedFormat === "physical" && (
            <p className="border-t border-dossier-border pt-3 font-mono text-xs text-ink-muted">
              Shipping: {BRAND.shipping.standard.label} ({formatAud(BRAND.shipping.standard.cents)}) or{" "}
              {BRAND.shipping.express.label} ({formatAud(BRAND.shipping.express.cents)}) at checkout.
            </p>
          )}
        </div>

        {isPlaceholderPrice(formatOption.priceCents) && (
          <p className="rounded-sm border border-brass/40 bg-brass/10 px-4 py-3 font-mono text-xs text-paper">
            Placeholder pricing ({formatAud(formatOption.priceCents)}). Replace{" "}
            <code>priceCents</code> in Firestore or <code>src/data/seed-products.ts</code>{" "}
            with your real AUD price before enabling live Stripe Checkout.
          </p>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-sm border border-brass/60 bg-surface-elevated hover:bg-surface px-5 py-3.5 font-mono text-xs uppercase tracking-widest text-paper font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(true)}
            className="flex-1 rounded-sm bg-crimson hover:bg-crimson-hover px-5 py-3.5 font-mono text-xs uppercase tracking-widest text-ink font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {outOfStock ? "Sold Out" : "Buy Now"}
          </button>
        </div>

        {addedBanner && (
          <div
            role="status"
            className="rounded-sm border border-brass/50 bg-surface-elevated px-4 py-3 font-mono text-xs text-paper flex items-center justify-between"
          >
            <span>Added {formatOption.label} to your cart.</span>
            <Link href="/cart" className="underline text-brass hover:text-paper">
              View Cart →
            </Link>
          </div>
        )}

        <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 text-brass shrink-0" aria-hidden="true" />
          <span>Hosted Stripe Checkout (AUD). We never store or touch your card details.</span>
        </div>

        {/* Full Synopsis */}
        <div className="border-t border-dossier-border pt-6 space-y-2">
          <h2 className="font-mono text-xs uppercase tracking-widest text-paper">
            Investigation Briefing
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed">{product.synopsis}</p>
        </div>
      </div>
    </div>
  );
}
