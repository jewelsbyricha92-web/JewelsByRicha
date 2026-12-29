import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalogData } from "@/lib/server/catalog";
import { ShopView } from "@/components/shop/ShopView";

type Props = { params: Promise<{ collection: string }> };

export function generateStaticParams() {
  return [];
}

const find = async (slug: string) => (await getCatalogData()).collections.find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection } = await params;
  const c = await find(collection);
  return c ? { title: c.name, description: c.description || undefined } : { title: "Collection not found" };
}

export default async function CollectionPage({ params }: Props) {
  const { collection } = await params;
  if (!(await find(collection))) notFound();
  return <ShopView collectionSlug={collection} />;
}
