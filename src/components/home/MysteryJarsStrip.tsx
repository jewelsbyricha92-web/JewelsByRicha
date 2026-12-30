"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "@/components/ui/Link";
import { ProductVisual } from "@/components/ui/ProductVisual";
import { useCatalog } from "@/context/CatalogContext";
import { MYSTERY_PATH } from "@/lib/mystery";
import { formatPrice } from "@/lib/utils";

/** Home page shortcut to the Mystery Jars; hidden when no jar is live. */
export function MysteryJarsStrip() {
  const { jars } = useCatalog();
  if (jars.length === 0) return null;
  return (
    <section className="border-b border-[#362923] bg-[#1c1411] text-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 md:grid-cols-[1fr_1.2fr] md:px-10 md:py-16">
        <div className="text-center md:text-left">
          <p className="eyebrow inline-flex items-center gap-2 !text-gold-light"><Sparkles className="h-3.5 w-3.5" /> New</p>
          <h2 className="mt-3 font-serif text-4xl font-light md:text-5xl">Mystery Jars</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ivory/65 md:mx-0">Pick your budget and we fill the jar with hand-picked surprise jewellery.</p>
          <Link href={MYSTERY_PATH} className="btn-gold mt-6">Choose your jar <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-3 gap-3 md:gap-5">
          {jars.slice(0, 3).map((jar) => (
            <Link key={jar.id} href={MYSTERY_PATH} className="group block text-center">
              <div className="aspect-[4/5] overflow-hidden ring-1 ring-[#c49e49]/35 transition group-hover:ring-[#d4ae58]">
                <ProductVisual product={jar} />
              </div>
              <p className="mt-3 font-serif text-2xl text-gold-light">{formatPrice(jar.price)}</p>
              {jar.features[0] && <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/55">{jar.features[0]}</p>}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
