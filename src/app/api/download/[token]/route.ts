import { NextResponse } from "next/server";
import { getAdminDb, getAdminStorage, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import type { DownloadToken } from "@/types/store";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Download service is not configured yet (Firebase Admin env vars missing)." },
      { status: 503 }
    );
  }

  const db = getAdminDb();
  const tokenRef = db.collection("downloadTokens").doc(token);

  try {
    const result = await db.runTransaction(async (tx) => {
      const snap = await tx.get(tokenRef);
      if (!snap.exists) {
        return { ok: false as const, status: 404, error: "Download link not found." };
      }

      const data = snap.data() as DownloadToken;
      if (new Date(data.expiresAt).getTime() < Date.now()) {
        return {
          ok: false as const,
          status: 410,
          error: "This download link has expired (72-hour window). Email us with your Order Code to reissue it.",
        };
      }

      if (data.downloadCount >= data.maxDownloads) {
        return {
          ok: false as const,
          status: 429,
          error: `Download limit reached (${data.maxDownloads}/${data.maxDownloads}). Email us with your Order Code if you need a reset.`,
        };
      }

      tx.update(tokenRef, {
        downloadCount: data.downloadCount + 1,
        lastDownloadedAt: new Date().toISOString(),
      });

      return { ok: true as const, data };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const bucket = getAdminStorage().bucket();
    const file = bucket.file(result.data.storagePath);
    const [signedUrl] = await file.getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + 5 * 60 * 1000, // 5-minute single-use redirect URL
      responseDisposition: `attachment; filename="${result.data.fileName.replace(/"/g, "")}.pdf"`,
    });

    return NextResponse.redirect(signedUrl, { status: 302 });
  } catch (err) {
    console.error("[download] Failed to issue signed URL:", err);
    return NextResponse.json(
      { error: "Unable to generate download URL. Ensure the PDF exists in private Firebase Storage." },
      { status: 500 }
    );
  }
}
