import type { MetadataRoute } from "next";
import { getCatalogData } from "@/lib/server/catalog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010";
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { collections, categories, products } = await getCatalogData();
  const staticPages = ["", "/shop", "/categories", "/collections", "/about", "/care", "/faq", "/contact", "/shipping-returns", "/privacy-policy", "/terms"].map((p) => ({ url: `${SITE}${p}` }));
  return [
    ...staticPages,
    ...collections.map((c) => ({ url: `${SITE}/collections/${c.slug}` })),
    ...categories.filter((c) => c.active).map((c) => ({ url: `${SITE}/collections/${collections.find((x) => x.id === c.collectionId)?.slug}/${c.slug}` })),
    ...products.map((p) => ({ url: `${SITE}/product/${p.slug}`, lastModified: p.createdAt })),
  ];
}
