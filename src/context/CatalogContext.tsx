"use client";

/**
 * Storefront catalogue. The server renders the page with the catalogue already loaded (see the (store) layout),
 * so there is no loading flash and search engines see real content. Admin edits show up on the next page load.
 */

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import type { CatalogData, Category, Collection, Offer, Product, StoreSettings } from "@/types/shop";
import { shopCollections } from "@/lib/catalog";
import { MYSTERY_SLUG } from "@/lib/mystery";

interface CatalogContextType {
  collections: Collection[];
  categories: Category[];
  products: Product[];
  /** Mystery Jars, cheapest first. They are not part of `products`, `categories` or `collections`. */
  jars: Product[];
  settings: StoreSettings;
  offers: Offer[];
  ready: boolean;
  getCategory: (id: string) => Category | undefined;
  getProduct: (id: string) => Product | undefined;
}

const CatalogContext = createContext<CatalogContextType | null>(null);

export function CatalogProvider({ data, children }: { data: CatalogData; children: ReactNode }) {
  const getCategory = useCallback((id: string) => data.categories.find((c) => c.id === id), [data.categories]);
  const getProduct = useCallback((id: string) => data.products.find((p) => p.id === id), [data.products]);
  const value = useMemo<CatalogContextType>(() => {
    const jarCollection = data.collections.find((c) => c.slug === MYSTERY_SLUG)?.id;
    const collections = shopCollections(data);
    return {
      settings: data.settings,
      offers: data.offers,
      collections,
      categories: data.categories.filter((c) => collections.some((x) => x.id === c.collectionId)),
      products: data.products.filter((p) => p.collectionId !== jarCollection),
      jars: data.products.filter((p) => p.collectionId === jarCollection).sort((a, b) => a.price - b.price),
      ready: true,
      getCategory,
      getProduct,
    };
  }, [data, getCategory, getProduct]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

/** Like useCatalog, but returns null outside the storefront (e.g. in the admin panel) instead of throwing. */
export function useCatalogOptional() {
  return useContext(CatalogContext);
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within CatalogProvider");
  return ctx;
}
