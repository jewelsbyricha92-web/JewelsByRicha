import { cache } from "react";
import { unstable_cache } from "next/cache";
import prisma from "@/lib/db";
import type { CatalogData, Product } from "@/types/shop";
import { getSettings } from "./settings";
import { toCategory, toCollection, toProduct } from "./mappers";
import { CATALOG_TAG } from "./revalidate";
import { MYSTERY_SLUG } from "@/lib/mystery";

/** Upper bound for the storefront catalogue payload (listing cards only need a lean subset of each product). */
const MAX_LISTED_PRODUCTS = 1000;

async function loadCatalog(): Promise<CatalogData> {
  const [collections, categories, products, settings] = await Promise.all([
    prisma.collection.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.category.findMany({ orderBy: [{ collectionId: "asc" }, { sortOrder: "asc" }] }),
    prisma.product.findMany({ where: { status: "ACTIVE" }, include: { images: { orderBy: { sortOrder: "asc" }, take: 2 } }, orderBy: { createdAt: "desc" }, take: MAX_LISTED_PRODUCTS }),
    getSettings(),
  ]);
  const jarCollection = collections.find((c) => c.slug === MYSTERY_SLUG)?.id;
  return {
    collections: collections.map(toCollection),
    categories: categories.map(toCategory),
    products: products.map((p) => {
      const lean = { ...toProduct(p), description: "", material: "", careInstructions: "" };
      // the jar page shows each jar's summary and piece count; every other listing does without them
      return p.collectionId === jarCollection ? lean : { ...lean, shortDescription: "", features: [] };
    }),
    settings,
  };
}

/**
 * Everything the public storefront needs to render: live products only, in a LEAN form (long text fields are left out;
 * the product page loads the full record itself). Cached, so visitors don't reach the database; admin changes and sell-outs
 * clear it (lib/server/revalidate.ts). If the database is unreachable this throws, and the last good page keeps being served.
 */
export const getCatalogData = unstable_cache(loadCatalog, ["catalog-v2"], { tags: [CATALOG_TAG], revalidate: 86400 });

/** Find an active product by its URL slug (shared between the page and its metadata). */
export const findProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const p = await prisma.product.findFirst({ where: { slug, status: "ACTIVE" }, include: { images: true } });
  return p ? toProduct(p) : null;
});
