import { HERO } from "@/data/images";
import { MYSTERY_SLUG } from "@/lib/mystery";
import type { CatalogData, Category, Collection, Product } from "@/types/shop";

/** Collections shoppers can see: a new one appears once it has a live product. Mystery Jars has its own page instead. */
export const shopCollections = (data: Pick<CatalogData, "collections" | "products">) =>
  data.collections.filter((c) => c.slug !== MYSTERY_SLUG && data.products.some((p) => p.collectionId === c.id));

/** Cover photo for a category tile = the first photo of its first live product. */
export function categoryCover(cat: Category, products: Product[]) {
  const p = products.find((x) => x.categoryId === cat.id && x.status === "ACTIVE" && x.images[0]);
  return p?.images[0];
}

const COLLECTION_PHOTOS: Record<string, string> = { festive: HERO.jhumka, "anti-tarnish": HERO.necklace };

/** Cover photo for a collection: the one set in the admin, else its banner photo, else its first product photo. */
export function collectionCover(col: Collection, products: Product[]) {
  return col.imageUrl ?? COLLECTION_PHOTOS[col.slug] ?? products.find((p) => p.collectionId === col.id && p.images[0])?.images[0] ?? HERO.hoops;
}
