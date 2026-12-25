import type { MetadataRoute } from "next";
import { BRAND } from "@/config/brand";
import { getActiveProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = BRAND.siteUrl;
  const products = await getActiveProducts();

  const staticRoutes = [
    "",
    "/shop",
    "/lookup",
    "/faq",
    "/about",
    "/contact",
    "/policies/refunds",
    "/policies/privacy",
    "/policies/terms",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  const caseRoutes = products.map((product) => ({
    url: `${baseUrl}/cases/${product.slug}`,
    lastModified: product.createdAt ? new Date(product.createdAt) : new Date(),
  }));

  return [...staticRoutes, ...caseRoutes];
}
