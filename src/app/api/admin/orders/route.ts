import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { verifyAdminRequest } from "@/lib/orders";
import type { Order } from "@/types/store";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const authResult = await verifyAdminRequest(req.headers.get("authorization"));
  if (!authResult.ok) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  try {
    const db = getAdminDb();
    const snap = await db
      .collection("orders")
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();

    const orders = snap.docs.map((d) => d.data() as Order);
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("[admin/orders] Failed to fetch orders:", err);
    return NextResponse.json({ error: "Failed to load orders from Firestore." }, { status: 500 });
  }
}
