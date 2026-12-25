import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { BRAND } from "@/config/brand";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { generateDownloadTokenString, generateOrderCode } from "@/lib/orders";
import { getProductById } from "@/lib/products";
import { sendDigitalDeliveryEmail, sendOwnerPhysicalOrderEmail } from "@/lib/resend";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { DownloadToken, Order, OrderItem, ProductFormatKey, ShippingAddress } from "@/types/store";

export const runtime = "nodejs";

interface CompactMetaItem {
  p: string;
  f: ProductFormatKey;
  q: number;
  c: string;
  u: number;
}

function extractShippingAddress(session: Stripe.Checkout.Session): ShippingAddress | undefined {
  const details = session.collected_information?.shipping_details;
  const addr = details?.address;
  if (!addr) return undefined;
  return {
    name: details?.name || session.customer_details?.name || undefined,
    line1: addr.line1 || undefined,
    line2: addr.line2 || undefined,
    city: addr.city || undefined,
    state: addr.state || undefined,
    postalCode: addr.postal_code || undefined,
    country: addr.country || undefined,
  };
}

export async function POST(req: Request) {
  if (!isStripeConfigured() || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("[webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  if (!isFirebaseAdminConfigured()) {
    console.error("[webhook] Firebase Admin not configured; cannot record order.");
    return NextResponse.json(
      { error: "Firebase Admin is not configured on the server." },
      { status: 503 }
    );
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const db = getAdminDb();
  const orderRef = db.collection("orders").doc(session.id);

  // Parse compact items metadata
  let metaItems: CompactMetaItem[] = [];
  try {
    metaItems = JSON.parse(session.metadata?.items || "[]");
  } catch {
    metaItems = [];
  }

  const orderItems: OrderItem[] = [];
  const tokensToCreate: DownloadToken[] = [];
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + BRAND.digitalDelivery.expiryHours * 60 * 60 * 1000
  ).toISOString();
  const orderCode = generateOrderCode();

  for (const m of metaItems) {
    const product = await getProductById(m.p);
    const title = product?.title || m.c || m.p;
    const slug = product?.slug || m.p;
    const caseCode = product?.caseCode || m.c;

    orderItems.push({
      productId: m.p,
      slug,
      caseCode,
      title,
      format: m.f,
      quantity: m.q,
      unitPriceCents: m.u,
    });

    if (m.f === "digital" && product?.digitalFilePaths?.length) {
      for (const fileRef of product.digitalFilePaths) {
        tokensToCreate.push({
          token: generateDownloadTokenString(),
          orderId: session.id,
          orderCode,
          productId: product.id,
          productTitle: product.title,
          fileName: fileRef.name,
          storagePath: fileRef.storagePath,
          maxDownloads: BRAND.digitalDelivery.maxDownloads,
          downloadCount: 0,
          expiresAt,
          createdAt: now.toISOString(),
        });
      }
    }
  }

  const hasDigital = orderItems.some((i) => i.format === "digital");
  const hasPhysical = orderItems.some((i) => i.format === "physical");
  const shippingCents = session.shipping_cost?.amount_total ?? 0;
  const totalCents = session.amount_total ?? 0;
  const subtotalCents = session.amount_subtotal ?? Math.max(0, totalCents - shippingCents);

  // Resolve shipping method label if physical
  let shippingMethod: string | undefined;
  if (hasPhysical) {
    shippingMethod =
      shippingCents >= BRAND.shipping.express.cents
        ? BRAND.shipping.express.label
        : BRAND.shipping.standard.label;
  }

  const order: Order = {
    id: session.id,
    orderCode,
    stripeSessionId: session.id,
    stripePaymentIntentId:
      typeof session.payment_intent === "string" ? session.payment_intent : undefined,
    customerEmail: session.customer_details?.email || session.customer_email || "",
    customerName: session.customer_details?.name || undefined,
    items: orderItems,
    hasDigital,
    hasPhysical,
    currency: (session.currency || BRAND.currencyCode).toUpperCase(),
    subtotalCents,
    shippingCents,
    totalCents,
    shippingMethod,
    shippingAddress: hasPhysical ? extractShippingAddress(session) : undefined,
    status: hasPhysical ? "paid" : "fulfilled",
    downloadTokenIds: tokensToCreate.map((t) => t.token),
    createdAt: now.toISOString(),
  };

  // Idempotent transaction: skip if this session was already processed
  let alreadyProcessed = false;
  await db.runTransaction(async (tx) => {
    const existing = await tx.get(orderRef);
    if (existing.exists) {
      alreadyProcessed = true;
      return;
    }

    tx.set(orderRef, order);

    for (const tokenDoc of tokensToCreate) {
      tx.set(db.collection("downloadTokens").doc(tokenDoc.token), tokenDoc);
    }

    for (const item of orderItems) {
      if (item.format === "physical") {
        const prodRef = db.collection("products").doc(item.productId);
        const prodSnap = await tx.get(prodRef);
        if (prodSnap.exists) {
          const currentStock = Number(prodSnap.data()?.physicalStock ?? 0);
          const nextStock = Math.max(0, currentStock - item.quantity);
          tx.update(prodRef, {
            physicalStock: nextStock,
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      }
    }
  });

  if (alreadyProcessed) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  // Send transactional emails via Resend (non-fatal if Resend isn't configured yet)
  if (hasDigital && tokensToCreate.length > 0 && order.customerEmail) {
    try {
      await sendDigitalDeliveryEmail(order, tokensToCreate);
    } catch (err) {
      console.error("[webhook] Digital delivery email failed:", err);
    }
  }

  if (hasPhysical) {
    try {
      await sendOwnerPhysicalOrderEmail(order);
    } catch (err) {
      console.error("[webhook] Owner physical order alert failed:", err);
    }
  }

  return NextResponse.json({ received: true, orderCode: order.orderCode });
}
