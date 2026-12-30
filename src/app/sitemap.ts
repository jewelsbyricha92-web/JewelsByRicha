import type { MetadataRoute } from "next";
import { getCatalogData } from "@/lib/server/catalog";
import { shopCollections } from "@/lib/catalog";
import { MYSTERY_SLUG } from "@/lib/mystery";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010";
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getCatalogData();
  // jars have one page of their own; their generic pages only redirect to it
  const jarCollection = data.collections.find((c) => c.slug === MYSTERY_SLUG)?.id;
  const collections = shopCollections(data);
  const categories = data.categories.filter((c) => collections.some((x) => x.id === c.collectionId));
  const products = data.products.filter((p) => p.collectionId !== jarCollection);
  const staticPages = ["", "/shop", "/mystery-jars", "/categories", "/collections", "/about", "/care", "/faq", "/contact", "/shipping-returns", "/privacy-policy", "/terms"].map((p) => ({ url: `${SITE}${p}` }));
  return [
    ...staticPages,
    ...collections.map((c) => ({ url: `${SITE}/collections/${c.slug}` })),
    ...categories.filter((c) => c.active).map((c) => ({ url: `${SITE}/collections/${collections.find((x) => x.id === c.collectionId)?.slug}/${c.slug}` })),
    ...products.map((p) => ({ url: `${SITE}/product/${p.slug}`, lastModified: p.createdAt })),
  ];
}
