import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { verifyAdminRequest } from "@/lib/orders";
import { sendShippingNotificationEmail } from "@/lib/resend";
import type { Order } from "@/types/store";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await verifyAdminRequest(req.headers.get("authorization"));
  if (!authResult.ok) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { id } = await params;
  let body: { trackingNumber?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const trackingNumber = (body.trackingNumber || "").trim();
  if (!trackingNumber) {
    return NextResponse.json({ error: "Tracking number is required." }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const orderRef = db.collection("orders").doc(id);
    const snap = await orderRef.get();

    if (!snap.exists) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const order = snap.data() as Order;
    const shippedAt = new Date().toISOString();

    await orderRef.update({
      status: "shipped",
      trackingNumber,
      shippedAt,
    });

    let emailResult: { sent: boolean; reason?: string } = {
      sent: false,
      reason: "No customer email on order",
    };

    if (order.customerEmail) {
      try {
        emailResult = await sendShippingNotificationEmail(order, trackingNumber);
      } catch (err) {
        console.error("[admin/ship] Failed to send shipping email:", err);
        emailResult = { sent: false, reason: "Resend error — check server logs" };
      }
    }

    return NextResponse.json({
      ok: true,
      shippedAt,
      emailSent: emailResult.sent,
      emailReason: emailResult.reason,
    });
  } catch (err) {
    console.error("[admin/ship] Failed to update order:", err);
    return NextResponse.json({ error: "Failed to mark order shipped." }, { status: 500 });
  }
}
