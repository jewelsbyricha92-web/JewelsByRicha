"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/Link";
import { ProductVisual } from "@/components/ui/ProductVisual";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/shop";

const DETAILS = [
  { title: "What you get", text: "The number of pieces is fixed for each jar. We choose the pieces ourselves, so we can't take requests for a particular design, colour or size." },
  { title: "Delivery", text: "Jars are dispatched in 1 to 2 business days. The shipping charge depends on your PIN code and is shown at checkout before you pay." },
  { title: "Returns", text: "Jars can't be exchanged, returned or cancelled. If a piece reaches you damaged, send us your unboxing video within 48 hours and we will replace it." },
];

export function MysteryJars() {
  const { jars, products } = useCatalog();
  const { items, addToCart, setIsDrawerOpen } = useCart();
  const router = useRouter();

  // real photos from the shop, one per category so they don't look alike
  const pieces = useMemo(() => {
    const seen = new Set<string>();
    return products.filter((p) => p.images[0] && p.stock > 0 && !seen.has(p.categoryId) && seen.add(p.categoryId)).slice(0, 4);
  }, [products]);

  const buyNow = (jar: Product) => {
    if (!items.some((i) => i.product.id === jar.id)) addToCart(jar);
    setIsDrawerOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 md:px-8 md:pb-24 md:pt-12">
      <nav className="text-xs text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">Mystery Jars</span>
      </nav>

      <header className="mt-6 max-w-xl md:mt-8">
        <h1 className="font-serif text-4xl font-light md:text-5xl">Mystery Jars</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          Choose a jar by price and we fill it with jewellery from our shop. You find out what is inside when you open it.
        </p>
      </header>

      {jars.length === 0 ? (
        <div className="mt-10 border-t border-line pt-10">
          <p>All the jars are sold out right now. Please check back in a few days.</p>
          <Link href="/shop" className="btn-dark mt-6">Shop jewellery</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-7">
          {jars.map((jar) => {
            const soldOut = jar.stock <= 0;
            return (
              <li key={jar.id} className="flex gap-4 md:flex-col md:gap-0">
                <div className="aspect-[4/5] w-[40%] shrink-0 self-start overflow-hidden bg-cream md:aspect-square md:w-full">
                  <ProductVisual product={jar} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col md:pt-5">
                  <h2 className="font-serif text-xl leading-snug md:text-2xl">{jar.name}</h2>
                  {jar.features[0] && <p className="mt-1 text-sm text-muted">{jar.features[0]}</p>}
                  <p className="mt-2 text-lg font-medium">{formatPrice(jar.price)}</p>
                  {!soldOut && jar.stock <= 5 && <p className="mt-1 text-xs text-red-700">Only {jar.stock} left</p>}
                  {soldOut ? (
                    <p className="mt-4 text-sm text-muted">Sold out</p>
                  ) : (
                    <div className="mt-4 flex flex-col gap-2 lg:flex-row">
                      <button type="button" onClick={() => buyNow(jar)} aria-label={`Buy ${jar.name} now`} className="btn-dark flex-1 !px-3">Buy now</button>
                      <button type="button" onClick={() => addToCart(jar)} aria-label={`Add ${jar.name} to bag`} className="btn-outline flex-1 !px-3">Add to bag</button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section className="mt-14 grid gap-10 border-t border-line pt-10 md:mt-20 md:grid-cols-2 md:gap-14 md:pt-14">
        <div>
          <h2 className="font-serif text-2xl md:text-3xl">Before you order</h2>
          <dl className="mt-5 space-y-5 text-sm leading-relaxed">
            {DETAILS.map((d) => (
              <div key={d.title}>
                <dt className="font-medium">{d.title}</dt>
                <dd className="mt-1 text-ink-soft">{d.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-ink-soft">
            Read the full <Link href="/shipping-returns" className="underline underline-offset-2 hover:text-ink">shipping and returns policy</Link>, or <Link href="/contact" className="underline underline-offset-2 hover:text-ink">write to us</Link> if you have a question.
          </p>
        </div>

        {pieces.length === 4 && (
          <figure>
            <div className="grid grid-cols-2 gap-2 md:gap-3">
              {pieces.map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`} className="block aspect-square overflow-hidden bg-cream" aria-label={p.name}>
                  <ProductVisual product={p} />
                </Link>
              ))}
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted">Some of the pieces we sell. Your jar may have different ones.</figcaption>
          </figure>
        )}
      </section>
    </div>
  );
}
