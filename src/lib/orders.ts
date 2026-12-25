import crypto from "node:crypto";
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase-admin";

export function generateOrderCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `CC-${code}`;
}

export function generateDownloadTokenString(): string {
  return crypto.randomBytes(24).toString("hex");
}

export async function verifyAdminRequest(
  authHeader: string | null
): Promise<{ ok: true; uid: string } | { ok: false; status: number; error: string }> {
  if (!isFirebaseAdminConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Firebase Admin is not configured on the server.",
    };
  }

  const expectedUid = process.env.ADMIN_UID;
  if (!expectedUid) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_UID environment variable is not set.",
    };
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Missing authorization token." };
  }

  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: "Empty authorization token." };
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    if (decoded.uid !== expectedUid) {
      return {
        ok: false,
        status: 403,
        error: "Signed-in account is not authorized as store admin.",
      };
    }
    return { ok: true, uid: decoded.uid };
  } catch {
    return { ok: false, status: 401, error: "Invalid or expired session token." };
  }
}
