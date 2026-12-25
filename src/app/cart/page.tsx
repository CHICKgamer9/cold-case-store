"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Lock, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/CartContext";
import { BRAND } from "@/config/brand";
import { formatAud } from "@/lib/format";

export default function CartPage() {
  const { items, hydrated, subtotalCents, hasPhysical, updateQuantity, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleCheckout() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            format: i.format,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to start checkout.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      } else {
        setErrorMsg("Stripe did not return a checkout URL.");
      }
    } catch {
      setErrorMsg("Network error while contacting checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="border-b border-dossier-border pb-6 mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          EVIDENCE REQUISITION
        </p>
        <h1 className="font-serif text-4xl text-ink mt-1">Your Cart</h1>
      </div>

      {!hydrated ? (
        <p className="font-mono text-sm text-ink-muted">Loading cart…</p>
      ) : items.length === 0 ? (
        <div className="dossier-card rounded-sm p-10 text-center space-y-4">
          <ShoppingBag className="h-10 w-10 text-brass mx-auto" aria-hidden="true" />
          <h2 className="font-serif text-2xl text-ink">Your cart is empty</h2>
          <p className="text-sm text-ink-muted">
            Pick a cold case dossier to begin your investigation.
          </p>
          <Link
            href="/shop"
            className="inline-block rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink font-bold"
          >
            Browse Case Files
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.format}`}
                className="dossier-card rounded-sm p-4 sm:p-5 flex gap-4 items-start"
              >
                <Link
                  href={`/cases/${item.slug}`}
                  className="relative h-20 w-24 shrink-0 rounded-sm overflow-hidden border border-dossier-border bg-noir"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/cases/${item.slug}`}
                        className="font-serif text-lg text-ink hover:text-paper transition-colors"
                      >
                        {item.title}
                      </Link>
                      <p className="font-mono text-xs uppercase tracking-wider text-brass">
                        {item.format === "digital" ? "Digital PDF Bundle" : "Physical Posted Pack"}
                      </p>
                    </div>
                    <p className="font-mono text-sm font-bold text-paper shrink-0">
                      {formatAud(item.priceCents * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-dossier-border rounded-sm bg-noir">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.format, item.quantity - 1)
                        }
                        className="p-1.5 text-ink-muted hover:text-ink"
                        aria-label={`Decrease quantity of ${item.title}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 font-mono text-xs text-ink">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.format, item.quantity + 1)
                        }
                        className="p-1.5 text-ink-muted hover:text-ink"
                        aria-label={`Increase quantity of ${item.title}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.format)}
                      className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted hover:text-crimson transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="dossier-card rounded-sm p-6 space-y-5 sticky top-24">
              <h2 className="font-mono text-xs uppercase tracking-widest text-paper">
                Order Summary (AUD)
              </h2>

              <div className="space-y-2.5 text-sm border-b border-dossier-border pb-4">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Subtotal</span>
                  <span className="font-mono font-bold text-ink">{formatAud(subtotalCents)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Shipping</span>
                  <span className="font-mono text-xs text-ink-muted text-right">
                    {hasPhysical
                      ? `AU Post from ${formatAud(BRAND.shipping.standard.cents)}`
                      : "Free (Digital only)"}
                  </span>
                </div>
              </div>

              <p className="text-xs text-ink-muted leading-relaxed">
                {hasPhysical
                  ? "Your cart includes a physical pack. You will select Australia Post Standard or Express and enter your Australian shipping address on Stripe Checkout."
                  : "Digital-only order: no shipping address will be requested. Download links are shown immediately after checkout and emailed to you."}
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-sm border border-crimson/70 bg-crimson/15 p-3.5 text-xs text-ink flex items-start gap-2.5"
                >
                  <AlertTriangle className="h-4 w-4 text-crimson shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleCheckout}
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-crimson hover:bg-crimson-hover px-5 py-3.5 font-mono text-xs uppercase tracking-widest text-ink font-bold transition-colors disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {loading ? "Preparing Stripe Checkout…" : "Proceed to Stripe Checkout"}
              </button>

              <p className="font-mono text-[11px] text-ink-muted text-center">
                Prices are verified server-side. Hosted Stripe Checkout (Test Mode).
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
