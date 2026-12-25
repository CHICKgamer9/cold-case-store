import { ImageResponse } from "next/og";
import { BRAND } from "@/config/brand";
import { getProductBySlug } from "@/lib/products";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CaseOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  const title = product?.title || "Cold Case Dossier";
  const caseCode = product?.caseCode || "ARCHIVE";
  const meta = product
    ? `${product.difficulty} • ${product.playTime} • ${product.playerCount}`
    : BRAND.tagline;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0b0a09",
          color: "#f2ece1",
          padding: "56px",
          border: "14px solid #1d1a16",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 22,
              letterSpacing: 4,
              color: "#e26158",
              border: "2px solid #b5332a",
              padding: "8px 18px",
            }}
          >
            {caseCode} // CLASSIFIED
          </span>
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 20,
              color: "#c69c52",
              letterSpacing: 2,
            }}
          >
            {BRAND.name}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 58, lineHeight: 1.1, color: "#f2ece1" }}>
            {title}
          </div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 24,
              color: "#e6dcc5",
            }}
          >
            {meta}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #2c2721",
            paddingTop: 22,
            fontFamily: "monospace",
            fontSize: 18,
            color: "#a49a89",
          }}
        >
          <span>Digital PDF Bundle &amp; Physical Posted Pack (AUD)</span>
          <span>{BRAND.location}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
