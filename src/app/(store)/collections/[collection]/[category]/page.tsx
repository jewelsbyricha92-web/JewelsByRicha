import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MYSTERY_PATH, MYSTERY_SLUG } from "@/lib/mystery";
import { shopCollections } from "@/lib/catalog";
import { getCatalogData } from "@/lib/server/catalog";
import { ShopView } from "@/components/shop/ShopView";

type Props = { params: Promise<{ collection: string; category: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = (await getCatalogData()).categories.find((x) => x.slug === category);
  return c ? { title: c.name, description: c.description } : { title: "Category not found" };
}

export default async function CategoryPage({ params }: Props) {
  const { collection, category } = await params;
  if (collection === MYSTERY_SLUG) redirect(MYSTERY_PATH);
  const data = await getCatalogData();
  const cat = data.categories.find((c) => c.slug === category);
  if (!cat || !cat.active || shopCollections(data).find((c) => c.id === cat.collectionId)?.slug !== collection) notFound();
  return <ShopView collectionSlug={collection} categorySlug={category} />;
}
