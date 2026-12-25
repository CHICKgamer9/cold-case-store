"use client";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { AlertTriangle, CheckCircle2, LogOut, Package, RefreshCw, Shield } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { getClientAuth, isFirebaseClientConfigured } from "@/lib/firebase-client";
import { formatAud, formatDateAu } from "@/lib/format";
import type { Order } from "@/types/store";

export default function AdminPage() {
  const configured = isFirebaseClientConfigured();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!configured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    const auth = getClientAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, [configured]);

  const fetchOrders = useCallback(async (currentUser: User) => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setOrdersError(data.error || "Failed to load orders.");
        setOrders([]);
        return;
      }
      setOrders(data.orders || []);
    } catch {
      setOrdersError("Network error while loading orders.");
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchOrders(user);
    }
  }, [user, fetchOrders]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    try {
      const auth = getClientAuth();
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in failed.");
    }
  }

  async function handleMarkShipped(orderId: string) {
    if (!user) return;
    const trackingNumber = (trackingInputs[orderId] || "").trim();
    if (!trackingNumber) {
      setOrdersError("Enter an Australia Post tracking number before marking shipped.");
      return;
    }

    setShippingOrderId(orderId);
    setOrdersError(null);
    setActionMsg(null);

    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/ship`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ trackingNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrdersError(data.error || "Failed to mark order shipped.");
        return;
      }
      setActionMsg(
        data.emailSent
          ? `Order marked shipped and tracking email sent to customer.`
          : `Order marked shipped (Resend email not sent: ${data.emailReason || "not configured"}).`
      );
      await fetchOrders(user);
    } catch {
      setOrdersError("Network error while marking order shipped.");
    } finally {
      setShippingOrderId(null);
    }
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="dossier-card rounded-sm p-8 space-y-4">
          <div className="flex items-center gap-2 text-brass font-mono text-xs uppercase tracking-widest">
            <Shield className="h-4 w-4" aria-hidden="true" />
            Admin Panel — Setup Required
          </div>
          <h1 className="font-serif text-3xl text-ink">Firebase Auth Not Configured Yet</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Set the public Firebase Web SDK environment variables (
            <code>NEXT_PUBLIC_FIREBASE_API_KEY</code>,{" "}
            <code>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</code>,{" "}
            <code>NEXT_PUBLIC_FIREBASE_PROJECT_ID</code>) plus server-side Firebase Admin keys and{" "}
            <code>ADMIN_UID</code> in Vercel to enable the owner order dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="font-mono text-sm text-ink-muted">Checking admin session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <form onSubmit={handleLogin} className="dossier-card rounded-sm p-6 sm:p-8 space-y-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
              OWNER ACCESS ONLY
            </p>
            <h1 className="font-serif text-3xl text-ink mt-1">Admin Sign In</h1>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block font-mono text-xs uppercase text-paper">
              Owner Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-2.5 text-sm text-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block font-mono text-xs uppercase text-paper">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-2.5 text-sm text-ink"
            />
          </div>

          {authError && (
            <p role="alert" className="rounded-sm border border-crimson/70 bg-crimson/15 p-3 text-xs text-ink">
              {authError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-sm bg-crimson hover:bg-crimson-hover px-5 py-3 font-mono text-xs uppercase tracking-widest text-ink font-bold"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dossier-border pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
            OWNER ORDER DISPATCH
          </p>
          <h1 className="font-serif text-4xl text-ink mt-1">Admin Dashboard</h1>
          <p className="font-mono text-xs text-ink-muted mt-1">
            Signed in as {user.email} (UID: {user.uid})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fetchOrders(user)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-dossier-border bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper hover:border-brass/60"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => signOut(getClientAuth())}
            className="inline-flex items-center gap-1.5 rounded-sm border border-dossier-border bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink-muted hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {ordersError && (
        <div
          role="alert"
          className="rounded-sm border border-crimson/70 bg-crimson/15 p-4 text-sm text-ink flex items-start gap-2.5"
        >
          <AlertTriangle className="h-4 w-4 text-crimson shrink-0 mt-0.5" aria-hidden="true" />
          <span>{ordersError}</span>
        </div>
      )}

      {actionMsg && (
        <div
          role="status"
          className="rounded-sm border border-brass/60 bg-brass/10 p-4 text-sm text-paper flex items-center gap-2.5"
        >
          <CheckCircle2 className="h-4 w-4 text-brass shrink-0" aria-hidden="true" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loadingOrders ? (
        <p className="font-mono text-sm text-ink-muted">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="dossier-card rounded-sm p-8 text-center">
          <p className="text-ink-muted font-mono text-sm">No orders recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="dossier-card rounded-sm p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dossier-border pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-lg font-bold text-paper">
                      {order.orderCode}
                    </span>
                    <span
                      className={`px-2 py-0.5 font-mono text-[11px] uppercase rounded-sm ${
                        order.status === "shipped"
                          ? "bg-brass/20 text-brass border border-brass/50"
                          : "bg-crimson/20 text-ink border border-crimson/50"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-ink-muted mt-1">
                    {formatDateAu(order.createdAt)} • {order.customerName || "Customer"} (
                    {order.customerEmail})
                  </p>
                </div>
                <p className="font-mono text-base font-bold text-ink">
                  {formatAud(order.totalCents)} AUD
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2 text-sm">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs uppercase text-brass">Items</p>
                  <ul className="space-y-1 text-ink/90">
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.quantity}× {item.title}{" "}
                        <span className="font-mono text-xs text-ink-muted">
                          ({item.format.toUpperCase()})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {order.hasPhysical && (
                  <div className="space-y-1.5">
                    <p className="font-mono text-xs uppercase text-brass">
                      Shipping ({order.shippingMethod || "Australia Post"})
                    </p>
                    {order.shippingAddress ? (
                      <address className="not-italic text-ink-muted text-xs leading-relaxed">
                        {order.shippingAddress.name && <div>{order.shippingAddress.name}</div>}
                        {order.shippingAddress.line1 && <div>{order.shippingAddress.line1}</div>}
                        {order.shippingAddress.line2 && <div>{order.shippingAddress.line2}</div>}
                        <div>
                          {[
                            order.shippingAddress.city,
                            order.shippingAddress.state,
                            order.shippingAddress.postalCode,
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        </div>
                      </address>
                    ) : (
                      <p className="text-xs text-ink-muted">No address stored.</p>
                    )}
                  </div>
                )}
              </div>

              {order.hasPhysical && (
                <div className="border-t border-dossier-border pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {order.status === "shipped" ? (
                    <p className="font-mono text-xs text-brass flex items-center gap-2">
                      <Package className="h-4 w-4" aria-hidden="true" />
                      Shipped • Tracking: <strong>{order.trackingNumber}</strong>
                    </p>
                  ) : (
                    <>
                      <label htmlFor={`track-${order.id}`} className="sr-only">
                        Australia Post Tracking Number
                      </label>
                      <input
                        id={`track-${order.id}`}
                        type="text"
                        placeholder="Australia Post tracking number"
                        value={trackingInputs[order.id] || ""}
                        onChange={(e) =>
                          setTrackingInputs((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-sm border border-dossier-border bg-noir px-3.5 py-2 font-mono text-xs text-ink"
                      />
                      <button
                        type="button"
                        disabled={shippingOrderId === order.id}
                        onClick={() => handleMarkShipped(order.id)}
                        className="rounded-sm bg-crimson hover:bg-crimson-hover px-4 py-2 font-mono text-xs uppercase tracking-widest text-ink font-bold disabled:opacity-50"
                      >
                        {shippingOrderId === order.id
                          ? "Updating…"
                          : "Mark Shipped & Email Customer"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
