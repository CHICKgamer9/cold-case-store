import { NextResponse } from "next/server";
import { getAdminDb, getAdminStorage, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { getProductById } from "@/lib/products";
import type { Order } from "@/types/store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { orderCode?: string; caseCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const orderCode = (body.orderCode || "").trim().toUpperCase();
  const caseCode = (body.caseCode || "").trim().toUpperCase();

  if (!orderCode || !caseCode) {
    return NextResponse.json(
      { error: "Please enter both your Order Code and Case Code." },
      { status: 400 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Case Lookup is not connected to Firebase yet. Once Firebase Admin env vars are configured and orders exist in Firestore, verified buyers will receive signed bonus clue links here.",
      },
      { status: 503 }
    );
  }

  try {
    const db = getAdminDb();
    const snap = await db
      .collection("orders")
      .where("orderCode", "==", orderCode)
      .limit(1)
      .get();

    if (snap.empty) {
      return NextResponse.json(
        { error: "No order matched that Order Code. Check your confirmation email and try again." },
        { status: 404 }
      );
    }

    const order = snap.docs[0].data() as Order;
    const matchedItem = order.items.find(
      (item) => item.caseCode.toUpperCase() === caseCode
    );

    if (!matchedItem) {
      return NextResponse.json(
        {
          error: `Order ${orderCode} does not include case ${caseCode}. Check the Case Code printed on your dossier.`,
        },
        { status: 403 }
      );
    }

    const product = await getProductById(matchedItem.productId);
    if (!product || !product.bonusCluePaths?.length) {
      return NextResponse.json({
        notice: "Your order is verified, and this case has no extra digital bonus files uploaded yet.",
        files: [],
      });
    }

    const bucket = getAdminStorage().bucket();
    const files = await Promise.all(
      product.bonusCluePaths.map(async (clue) => {
        const [url] = await bucket.file(clue.storagePath).getSignedUrl({
          version: "v4",
          action: "read",
          expires: Date.now() + 15 * 60 * 1000, // 15 minutes
        });
        return {
          name: clue.name,
          description: clue.description,
          url,
        };
      })
    );

    return NextResponse.json({
      notice: `Clearance verified for ${product.title}.`,
      files,
    });
  } catch (err) {
    console.error("[lookup] Verification failed:", err);
    return NextResponse.json(
      { error: "Could not verify codes right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
