import { revalidatePath, revalidateTag } from "next/cache";

/** Cache tag of the storefront catalogue (see lib/server/catalog.ts). */
export const CATALOG_TAG = "catalog";

/**
 * Storefront pages are served from the cache, so anything that changes what shoppers see must call this.
 * The pages are rebuilt one by one as they are next visited.
 */
export function refreshStorefront() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

/** Only these product pages (their stock count changed). */
export function refreshProducts(slugs: string[]) {
  for (const slug of slugs) revalidatePath(`/product/${slug}`);
}
