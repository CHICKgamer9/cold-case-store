"use client";

import Link from "next/link";
import { CheckCircle2, Download, Package, QrCode } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/components/CartContext";
import { formatAud, formatDateAu } from "@/lib/format";
import type { DownloadToken, Order } from "@/types/store";

interface SessionOrderResponse {
  order?: Order;
  tokens?: DownloadToken[];
  pending?: boolean;
  message?: string;
  error?: string;
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();

  const [data, setData] = useState<SessionOrderResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(
          `/api/orders/session?session_id=${encodeURIComponent(sessionId!)}`
        );
        const json: SessionOrderResponse = await res.json();
        if (!cancelled) {
          setData(json);
          if (json.order) {
            clearCart();
          }
        }
      } catch {
        if (!cancelled) {
          setData({ error: "Could not verify order details. Please check your email." });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [sessionId, clearCart]);

  if (!sessionId) {
    return (
      <div className="dossier-card rounded-sm p-8 space-y-4">
        <h1 className="font-serif text-3xl text-ink">Order Confirmation</h1>
        <p className="text-sm text-ink-muted">
          No checkout session ID was found in the URL. If you just completed an order, check your
          email for your Order Code and secure download links.
        </p>
        <Link
          href="/shop"
          className="inline-block rounded-sm bg-crimson px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-ink font-bold"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dossier-card rounded-sm p-8">
        <p className="font-mono text-sm text-ink-muted">Verifying your order dossier…</p>
      </div>
    );
  }

  if (data?.error) {
    return (
      <div className="dossier-card rounded-sm p-8 space-y-4">
        <h1 className="font-serif text-3xl text-ink">Order Status</h1>
        <p className="text-sm text-ink-muted">{data.error}</p>
        <Link href="/shop" className="font-mono text-xs uppercase tracking-widest text-brass underline">
          Back to Case Files
        </Link>
      </div>
    );
  }

  if (data?.pending || !data?.order) {
    return (
      <div className="dossier-card rounded-sm p-8 space-y-4">
        <CheckCircle2 className="h-10 w-10 text-brass" aria-hidden="true" />
        <h1 className="font-serif text-3xl text-ink">Payment Received — Finalising Dossier</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          {data?.message ||
            "Your payment succeeded and our server is preparing your order record and secure download links. Refresh this page in a few seconds or check your email."}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-sm bg-crimson px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-ink font-bold"
        >
          Refresh Order Status
        </button>
      </div>
    );
  }

  const { order, tokens = [] } = data;

  return (
    <div className="space-y-8">
      <div className="dossier-card rounded-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 text-brass shrink-0" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-crimson">
              ORDER CONFIRMED
            </p>
            <h1 className="font-serif text-3xl text-ink">Your Case File Is Opened</h1>
          </div>
        </div>

        <div className="rounded-sm border border-brass/50 bg-noir/80 p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Your Order Code (Keep for Case Lookup)
            </span>
            <span className="font-mono text-2xl font-bold text-paper">{order.orderCode}</span>
          </div>
          <div className="text-right font-mono text-xs text-ink-muted">
            <span className="block">Sent to {order.customerEmail}</span>
            <span className="block text-ink font-bold">Total: {formatAud(order.totalCents)} AUD</span>
          </div>
        </div>
      </div>

      {tokens.length > 0 && (
        <section className="dossier-card rounded-sm p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <Download className="h-5 w-5 text-brass" aria-hidden="true" />
            <h2 className="font-serif text-2xl text-ink">Your Digital Downloads</h2>
          </div>
          <p className="text-sm text-ink-muted">
            These links have also been emailed to <strong>{order.customerEmail}</strong>. Each link
            is valid for 72 hours and up to 5 downloads.
          </p>
          <ul className="space-y-3">
            {tokens.map((t) => (
              <li
                key={t.token}
                className="rounded-sm border border-dossier-border bg-noir/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-paper">{t.fileName}</p>
                  <p className="font-mono text-xs text-ink-muted">
                    Downloads used: {t.downloadCount}/{t.maxDownloads} • Expires{" "}
                    {formatDateAu(t.expiresAt)}
                  </p>
                </div>
                <a
                  href={`/api/download/${encodeURIComponent(t.token)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-crimson hover:bg-crimson-hover px-4 py-2 font-mono text-xs uppercase tracking-widest text-ink font-bold shrink-0"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download PDF
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {order.hasPhysical && (
        <section className="dossier-card rounded-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5">
            <Package className="h-5 w-5 text-brass" aria-hidden="true" />
            <h2 className="font-serif text-2xl text-ink">Physical Evidence Pack Dispatch</h2>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed">
            Your physical pack is queued for hand-assembly and dispatch via Australia Post. As soon
            as it ships, you&apos;ll receive an email with your tracking number.
          </p>
        </section>
      )}

      <div className="dossier-card rounded-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <QrCode className="h-5 w-5 text-brass shrink-0" aria-hidden="true" />
          <p className="text-sm text-ink-muted">
            When you encounter a QR code inside your case, use Order Code{" "}
            <strong className="font-mono text-paper">{order.orderCode}</strong> on Case Lookup.
          </p>
        </div>
        <Link
          href="/lookup"
          className="font-mono text-xs uppercase tracking-widest text-brass hover:text-paper underline shrink-0"
        >
          Go to Case Lookup →
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Suspense fallback={<p className="font-mono text-sm text-ink-muted">Loading order…</p>}>
        <OrderSuccessContent />
      </Suspense>
    </div>
  );
}
