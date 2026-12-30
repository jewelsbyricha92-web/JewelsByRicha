"use client";

import Link from "@/components/ui/Link";
import { ProductVisual } from "@/components/ui/ProductVisual";
import { useCatalog } from "@/context/CatalogContext";
import { MYSTERY_PATH } from "@/lib/mystery";
import { formatPrice } from "@/lib/utils";

/** Home page section for the Mystery Jars; hidden when no jar is live. */
export function MysteryJarsStrip() {
  const { jars } = useCatalog();
  if (jars.length === 0) return null;
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 md:grid-cols-[1fr_1.5fr] md:gap-14 md:px-10 md:py-20">
        <div>
          <h2 className="font-serif text-4xl font-light md:text-5xl">Mystery Jars</h2>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-ink-soft">Choose a jar by price and we fill it with jewellery from our shop. You find out what is inside when you open it.</p>
          <Link href={MYSTERY_PATH} className="btn-dark mt-6">See the jars</Link>
        </div>
        <div className="grid grid-cols-3 gap-3 md:gap-5">
          {jars.slice(0, 3).map((jar) => (
            <Link key={jar.id} href={MYSTERY_PATH} className="block">
              <div className="aspect-[4/5] overflow-hidden bg-cream"><ProductVisual product={jar} /></div>
              <p className="mt-3 font-medium">{formatPrice(jar.price)}</p>
              {jar.features[0] && <p className="text-xs text-muted">{jar.features[0]}</p>}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
