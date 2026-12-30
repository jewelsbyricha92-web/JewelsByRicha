"use client";

import { useRouter } from "next/navigation";
import { Gift, PackageCheck, Sparkles, Wand2 } from "lucide-react";
import Link from "@/components/ui/Link";
import { ProductVisual } from "@/components/ui/ProductVisual";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { freeShippingText } from "@/lib/pricing";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/shop";

const STEPS = [
  { icon: Gift, title: "Pick your jar", text: "Choose the one that fits your budget and pay online." },
  { icon: Wand2, title: "We fill it for you", text: "We hand-pick the jewellery that goes into your jar." },
  { icon: PackageCheck, title: "Unbox the surprise", text: "It is dispatched in 1–2 business days. Open it and see what you got." },
];

export function MysteryJars() {
  const { jars, settings } = useCatalog();
  const { items, addToCart, setIsDrawerOpen } = useCart();
  const router = useRouter();

  const buyNow = (jar: Product) => {
    if (!items.some((i) => i.product.id === jar.id)) addToCart(jar);
    setIsDrawerOpen(false);
    router.push("/checkout");
  };

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-ivory">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,174,88,0.28),transparent_65%)]" />
        <div className="mx-auto max-w-3xl px-5 py-14 text-center md:py-20">
          <p className="eyebrow inline-flex items-center gap-2 !text-gold-light"><Sparkles className="h-3.5 w-3.5" /> A surprise in every jar</p>
          <h1 className="mt-4 font-serif text-5xl font-extralight md:text-7xl">Mystery <span className="font-script text-gold-mid">Jars</span></h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ivory/70 md:text-base">
            Tell us your budget, we choose the sparkle. Each jar is filled with jewellery hand-picked by us — no choosing, just the fun of opening it.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
        {jars.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-serif text-2xl">The jars are being refilled. Please check back soon.</p>
            <Link href="/shop" className="btn-dark mt-6">Shop jewellery</Link>
          </div>
        ) : (
          <ul className="grid gap-5 md:grid-cols-3 md:gap-7">
            {jars.map((jar) => {
              const soldOut = jar.stock <= 0;
              return (
                <li key={jar.id} className="flex overflow-hidden border border-gold-light bg-white shadow-soft md:flex-col">
                  <div className="relative w-[38%] shrink-0 bg-ink md:aspect-[4/5] md:w-full">
                    <div className="absolute inset-0"><ProductVisual product={jar} /></div>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col p-4 md:items-center md:p-7 md:text-center">
                    {jar.features[0] && <p className="eyebrow">{jar.features[0]}</p>}
                    <h2 className="mt-1.5 font-serif text-2xl leading-tight md:text-3xl">{jar.name}</h2>
                    <p className="mt-2 font-serif text-3xl text-gold-deep md:text-4xl">{formatPrice(jar.price)}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{jar.shortDescription}</p>
                    {!soldOut && jar.stock <= 5 && <p className="mt-2 text-xs text-red-700">Only {jar.stock} left</p>}
                    <div className="mt-auto flex w-full flex-col gap-2 pt-4">
                      <button type="button" onClick={() => buyNow(jar)} disabled={soldOut} className="btn-gold w-full !px-3 disabled:opacity-50">{soldOut ? "Sold out" : "Buy now"}</button>
                      <button type="button" onClick={() => addToCart(jar)} disabled={soldOut} className={cn("btn-outline w-full !px-3", soldOut && "hidden")}>Add to bag</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <ol className="mt-14 grid gap-6 border-y border-line py-10 md:mt-20 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex flex-col items-center gap-2 text-center">
              <Icon className="h-7 w-7 text-gold" strokeWidth={1.3} />
              <h3 className="font-serif text-xl">{i + 1}. {title}</h3>
              <p className="max-w-xs text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-muted">
          <p>The contents are a surprise and can&apos;t be chosen or exchanged. Orders can&apos;t be cancelled or returned; a damaged piece is replaced free (unboxing video required).</p>
          <p className="mt-2">
            Shipping is charged by PIN code, the same as for every order. {freeShippingText(settings)}. <Link href="/shipping-returns" className="underline">See the charges</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
