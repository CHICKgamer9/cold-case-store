import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { BRAND } from "@/config/brand";
import { isPlaceholderPrice } from "@/lib/format";
import { getProductById } from "@/lib/products";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { ProductFormatKey } from "@/types/store";

export const runtime = "nodejs";

interface CheckoutItemInput {
  productId: string;
  format: ProductFormatKey;
  quantity: number;
}

export async function POST(req: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "Checkout is not configured yet. Add STRIPE_SECRET_KEY in your Vercel environment variables to enable hosted Stripe Checkout.",
        code: "STRIPE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  let body: { items?: CheckoutItemInput[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const compactMetaItems: Array<{
    p: string;
    f: ProductFormatKey;
    q: number;
    c: string;
    u: number;
  }> = [];

  let hasPhysical = false;
  let hasDigital = false;

  for (const item of rawItems) {
    if (
      !item ||
      typeof item.productId !== "string" ||
      (item.format !== "digital" && item.format !== "physical")
    ) {
      return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
    }

    const quantity = Math.floor(Number(item.quantity));
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 20) {
      return NextResponse.json({ error: "Invalid item quantity." }, { status: 400 });
    }

    // Re-read authoritative product data & pricing server-side
    const product = await getProductById(item.productId);
    if (!product || !product.active) {
      return NextResponse.json(
        { error: `Case "${item.productId}" is no longer available.` },
        { status: 400 }
      );
    }

    const formatOpt = product.formats[item.format];
    if (!formatOpt || !formatOpt.enabled) {
      return NextResponse.json(
        { error: `The ${item.format} format is not available for ${product.title}.` },
        { status: 400 }
      );
    }

    if (isPlaceholderPrice(formatOpt.priceCents)) {
      return NextResponse.json(
        {
          error: `"${product.title}" still has placeholder pricing (A$00.00). Update priceCents in Firestore (minimum 50 cents AUD) before running Stripe Checkout.`,
          code: "PLACEHOLDER_PRICE",
        },
        { status: 400 }
      );
    }

    if (item.format === "physical") {
      if (product.physicalStock < quantity) {
        return NextResponse.json(
          {
            error: `Only ${product.physicalStock} physical pack(s) left in stock for ${product.title}.`,
            code: "OUT_OF_STOCK",
          },
          { status: 400 }
        );
      }
      hasPhysical = true;
    } else {
      hasDigital = true;
    }

    lineItems.push({
      quantity,
      price_data: {
        currency: BRAND.currencyCode,
        unit_amount: formatOpt.priceCents,
        product_data: {
          name: `${product.title} — ${formatOpt.label}`,
          description: formatOpt.subtitle,
          metadata: {
            productId: product.id,
            caseCode: product.caseCode,
            format: item.format,
          },
        },
      },
    });

    compactMetaItems.push({
      p: product.id,
      f: item.format,
      q: quantity,
      c: product.caseCode,
      u: formatOpt.priceCents,
    });
  }

  const origin =
    req.headers.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    BRAND.siteUrl;

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    line_items: lineItems,
    success_url: `${origin}/order/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    metadata: {
      items: JSON.stringify(compactMetaItems).slice(0, 500),
      hasPhysical: String(hasPhysical),
      hasDigital: String(hasDigital),
    },
  };

  // Collect shipping address & Australia Post rates ONLY when physical items are in cart
  if (hasPhysical) {
    sessionParams.shipping_address_collection = {
      allowed_countries: [...BRAND.shipping.allowedCountries],
    };
    sessionParams.shipping_options = [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: {
            amount: BRAND.shipping.standard.cents,
            currency: BRAND.currencyCode,
          },
          display_name: BRAND.shipping.standard.label,
          delivery_estimate: {
            minimum: { unit: "business_day", value: BRAND.shipping.standard.minDays },
            maximum: { unit: "business_day", value: BRAND.shipping.standard.maxDays },
          },
        },
      },
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: {
            amount: BRAND.shipping.express.cents,
            currency: BRAND.currencyCode,
          },
          display_name: BRAND.shipping.express.label,
          delivery_estimate: {
            minimum: { unit: "business_day", value: BRAND.shipping.express.minDays },
            maximum: { unit: "business_day", value: BRAND.shipping.express.maxDays },
          },
        },
      },
    ];
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create(sessionParams);
    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("[checkout] Stripe session creation failed:", err);
    return NextResponse.json(
      { error: "Stripe Checkout session creation failed. Check server logs and Stripe test keys." },
      { status: 500 }
    );
  }
}
