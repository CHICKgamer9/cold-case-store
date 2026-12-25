import { Resend } from "resend";
import { BRAND } from "@/config/brand";
import { formatAud } from "@/lib/format";
import type { DownloadToken, Order } from "@/types/store";

let cachedResend: Resend | null = null;

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

function getResend(): Resend {
  if (cachedResend) return cachedResend;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    throw new Error("Resend is not configured. Set RESEND_API_KEY.");
  }
  cachedResend = new Resend(key);
  return cachedResend;
}

function getFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL || BRAND.fromEmail;
}

function getOwnerAlertEmail(): string {
  return process.env.OWNER_ALERT_EMAIL || BRAND.ownerAlertEmail;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendDigitalDeliveryEmail(
  order: Order,
  tokens: DownloadToken[]
): Promise<{ sent: boolean; reason?: string }> {
  if (!isResendConfigured()) {
    return { sent: false, reason: "RESEND_API_KEY not set" };
  }

  const baseUrl = BRAND.siteUrl;
  const linksHtml = tokens
    .map(
      (t) => `
      <li style="margin-bottom:12px;">
        <strong>${escapeHtml(t.fileName)}</strong><br/>
        <a href="${baseUrl}/api/download/${encodeURIComponent(t.token)}" style="color:#b5332a;font-weight:bold;">
          Download PDF
        </a>
        <span style="color:#666;font-size:12px;">
          (Expires in ${BRAND.digitalDelivery.expiryHours}h • Max ${t.maxDownloads} downloads)
        </span>
      </li>`
    )
    .join("");

  const html = `
    <div style="font-family:Georgia,serif;background:#0f0e0c;color:#f2ece1;padding:32px;">
      <div style="max-width:600px;margin:0 auto;background:#191613;border:1px solid #332c24;padding:28px;">
        <p style="font-family:monospace;color:#b5332a;letter-spacing:2px;font-size:12px;margin:0 0 8px;">
          ${escapeHtml(BRAND.name)} // DIGITAL DOSSIER DELIVERY
        </p>
        <h1 style="margin:0 0 16px;font-size:24px;color:#f2ece1;">Your Cold Case Files Are Ready</h1>
        <p style="color:#d6cbb8;line-height:1.6;">
          Thank you for your order! Your Order Code is
          <strong style="font-family:monospace;color:#f2ece1;">${escapeHtml(order.orderCode)}</strong>.
          Keep this code handy—you will need it for QR-linked bonus clues on our Case Lookup page.
        </p>
        <h2 style="font-size:16px;color:#e6dcc5;margin-top:24px;">Secure Download Links</h2>
        <ul style="padding-left:18px;color:#f2ece1;line-height:1.6;">${linksHtml}</ul>
        <p style="color:#a49a89;font-size:13px;margin-top:24px;line-height:1.6;">
          Need QR bonus clues while investigating? Visit
          <a href="${baseUrl}/lookup" style="color:#e6dcc5;">${baseUrl}/lookup</a>
          and enter your Order Code (${escapeHtml(order.orderCode)}) and the Case Code printed on your dossier.
        </p>
        <hr style="border:none;border-top:1px solid #2c2721;margin:24px 0;"/>
        <p style="color:#8b8172;font-size:12px;margin:0;">
          Questions? Reply or email ${escapeHtml(BRAND.contactEmail)}
        </p>
      </div>
    </div>
  `;

  const resend = getResend();
  await resend.emails.send({
    from: getFromEmail(),
    to: order.customerEmail,
    subject: `[${BRAND.name}] Your Case Files — Order ${order.orderCode}`,
    html,
  });

  return { sent: true };
}

export async function sendOwnerPhysicalOrderEmail(
  order: Order
): Promise<{ sent: boolean; reason?: string }> {
  if (!isResendConfigured()) {
    return { sent: false, reason: "RESEND_API_KEY not set" };
  }

  const addr = order.shippingAddress;
  const addressLines = [
    addr?.name || order.customerName,
    addr?.line1,
    addr?.line2,
    [addr?.city, addr?.state, addr?.postalCode].filter(Boolean).join(" "),
    addr?.country,
  ]
    .filter(Boolean)
    .map((l) => escapeHtml(String(l)))
    .join("<br/>");

  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.quantity}× ${escapeHtml(i.title)} <strong>(${escapeHtml(i.format.toUpperCase())})</strong> — ${formatAud(i.unitPriceCents * i.quantity)}</li>`
    )
    .join("");

  const html = `
    <div style="font-family:monospace;background:#111;color:#f2ece1;padding:24px;">
      <h2 style="color:#b5332a;margin-top:0;">NEW PHYSICAL ORDER TO PACK: ${escapeHtml(order.orderCode)}</h2>
      <p><strong>Customer:</strong> ${escapeHtml(order.customerName || "N/A")} (${escapeHtml(order.customerEmail)})</p>
      <p><strong>Shipping Method:</strong> ${escapeHtml(order.shippingMethod || "Standard")} (${formatAud(order.shippingCents)})</p>
      <p><strong>Total Paid:</strong> ${formatAud(order.totalCents)} AUD</p>
      <h3>Items</h3>
      <ul>${itemsHtml}</ul>
      <h3>Shipping Address</h3>
      <p>${addressLines || "No address provided"}</p>
      <p style="margin-top:20px;">
        <a href="${BRAND.siteUrl}/admin" style="color:#e6dcc5;">Open Admin Dashboard to Mark Shipped &amp; Add Tracking</a>
      </p>
    </div>
  `;

  const resend = getResend();
  await resend.emails.send({
    from: getFromEmail(),
    to: getOwnerAlertEmail(),
    subject: `[NEW PHYSICAL ORDER] ${order.orderCode} — ${formatAud(order.totalCents)}`,
    html,
  });

  return { sent: true };
}

export async function sendShippingNotificationEmail(
  order: Order,
  trackingNumber: string
): Promise<{ sent: boolean; reason?: string }> {
  if (!isResendConfigured()) {
    return { sent: false, reason: "RESEND_API_KEY not set" };
  }

  const ausPostUrl = `https://auspost.com.au/mypost/track/details/${encodeURIComponent(trackingNumber)}`;

  const html = `
    <div style="font-family:Georgia,serif;background:#0f0e0c;color:#f2ece1;padding:32px;">
      <div style="max-width:600px;margin:0 auto;background:#191613;border:1px solid #332c24;padding:28px;">
        <p style="font-family:monospace;color:#b5332a;letter-spacing:2px;font-size:12px;margin:0 0 8px;">
          ${escapeHtml(BRAND.name)} // DISPATCH NOTICE
        </p>
        <h1 style="margin:0 0 16px;font-size:24px;color:#f2ece1;">Your Case Pack Has Shipped</h1>
        <p style="color:#d6cbb8;line-height:1.6;">
          Your physical evidence pack for order
          <strong style="font-family:monospace;">${escapeHtml(order.orderCode)}</strong>
          is on its way via Australia Post.
        </p>
        <div style="background:#110f0d;border:1px solid #332c24;padding:16px;margin:20px 0;">
          <p style="margin:0 0 6px;font-family:monospace;font-size:12px;color:#a49a89;">TRACKING NUMBER</p>
          <p style="margin:0;font-family:monospace;font-size:18px;color:#f2ece1;">${escapeHtml(trackingNumber)}</p>
        </div>
        <p>
          <a href="${ausPostUrl}" style="display:inline-block;background:#b5332a;color:#f2ece1;padding:12px 20px;text-decoration:none;font-family:monospace;font-weight:bold;">
            Track on Australia Post
          </a>
        </p>
        <p style="color:#a49a89;font-size:13px;margin-top:24px;">
          Remember to keep your Order Code (<strong>${escapeHtml(order.orderCode)}</strong>) for QR bonus clues at
          <a href="${BRAND.siteUrl}/lookup" style="color:#e6dcc5;">${BRAND.siteUrl}/lookup</a>.
        </p>
      </div>
    </div>
  `;

  const resend = getResend();
  await resend.emails.send({
    from: getFromEmail(),
    to: order.customerEmail,
    subject: `[${BRAND.name}] Order ${order.orderCode} Has Shipped!`,
    html,
  });

  return { sent: true };
}

export async function sendContactFormEmail(input: {
  name: string;
  email: string;
  message: string;
}): Promise<{ sent: boolean; reason?: string }> {
  if (!isResendConfigured()) {
    return { sent: false, reason: "RESEND_API_KEY not set" };
  }

  const resend = getResend();
  await resend.emails.send({
    from: getFromEmail(),
    to: BRAND.contactEmail,
    replyTo: input.email,
    subject: `[${BRAND.name} Contact] Message from ${input.name}`,
    html: `<p><strong>From:</strong> ${escapeHtml(input.name)} (${escapeHtml(input.email)})</p><p style="white-space:pre-wrap;">${escapeHtml(input.message)}</p>`,
  });

  return { sent: true };
}
