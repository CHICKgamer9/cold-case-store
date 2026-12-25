import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import type { DownloadToken, Order } from "@/types/store";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id")?.trim();

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id parameter." }, { status: 400 });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Firebase Admin is not configured yet, so order lookup is unavailable. Set FIREBASE_* env vars to enable order confirmation.",
      },
      { status: 503 }
    );
  }

  try {
    const db = getAdminDb();
    const orderSnap = await db.collection("orders").doc(sessionId).get();

    if (!orderSnap.exists) {
      return NextResponse.json({
        pending: true,
        message:
          "Your payment is being finalised by the webhook. Refresh in a few seconds or check your email for your download links.",
      });
    }

    const order = orderSnap.data() as Order;
    const tokens: DownloadToken[] = [];

    if (order.downloadTokenIds?.length) {
      const snaps = await Promise.all(
        order.downloadTokenIds.map((id) => db.collection("downloadTokens").doc(id).get())
      );
      for (const s of snaps) {
        if (s.exists) {
          tokens.push(s.data() as DownloadToken);
        }
      }
    }

    return NextResponse.json({ order, tokens });
  } catch (err) {
    console.error("[orders/session] Lookup failed:", err);
    return NextResponse.json({ error: "Unable to look up order." }, { status: 500 });
  }
}
