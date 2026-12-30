import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import { collectionCover, shopCollections } from "@/lib/catalog";
import { getCatalogData } from "@/lib/server/catalog";
import { sized } from "@/lib/image";

export const metadata: Metadata = {
  title: "Our Collections",
  description: "All the jewellery collections from Jewels by Richa, from festive sets to everyday anti-tarnish pieces.",
};

export default async function CollectionsPage() {
  const data = await getCatalogData();
  const collections = shopCollections(data);
  return (
    <>
      {/* Header */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#140e0c] via-[#201714] to-[#140e0c] text-ivory py-16 md:py-24 border-b border-[#362923]">
        <div className="mx-auto max-w-7xl px-5 text-center md:px-10">
          <nav className="mb-4 text-xs uppercase tracking-[0.2em] text-ivory/60">
            <Link href="/" className="hover:text-gold-light">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gold-light">Our Collections</span>
          </nav>
          <h1 className="mt-4 font-serif text-4xl font-extralight md:text-6xl lg:text-7xl">
            Our <span className="font-script text-gold-mid">Collections</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory/70 md:text-base">
            From heritage kadas &amp; festive treasures to waterproof everyday 18K gold-plated essentials.
          </p>
        </div>
      </section>

      {/* Collection Cards */}
      <div className="mx-auto w-full max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-10 md:grid-cols-2 md:gap-8">
          {collections.map((col) => (
            <div
              key={col.slug}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#ebd8cc] bg-gradient-to-b from-[#fdf8f4] to-[#faf2eb] shadow-lift transition-all duration-700 hover:shadow-2xl"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#201714]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sized(collectionCover(col, data.products), 800)}
                  loading="lazy"
                  alt={col.name}
                  className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#140e0c]/80 via-[#140e0c]/25 to-transparent" />
                <div className="absolute inset-4 border border-[#e8cca0]/30 transition-all duration-700 group-hover:border-[#d4ae58]/80" />
                {col.tagline && <span className="absolute inset-x-8 bottom-8 text-sm text-ivory">{col.tagline}</span>}
              </div>

              <div className="flex flex-1 flex-col justify-between p-8 md:p-10">
                <div>
                  <h2 className="font-serif text-3xl font-light text-ink md:text-4xl">{col.name}</h2>
                  {col.description && <p className="mt-3 text-sm leading-relaxed text-muted">{col.description}</p>}
                </div>

                <div className="mt-8 pt-6 border-t border-[#ebd8cc]">
                  <Link
                    href={`/collections/${col.slug}`}
                    className="btn-dark inline-flex items-center gap-2"
                  >
                    Shop {col.name} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
