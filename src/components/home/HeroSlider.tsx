"use client";

import Link from "@/components/ui/Link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { HERO } from "@/data/images";
import { IMG, sized } from "@/lib/image";
import { cn, formatPrice } from "@/lib/utils";
import { useCatalog } from "@/context/CatalogContext";
import { MYSTERY_PATH } from "@/lib/mystery";

const SLIDES = [
  {
    eyebrow: "Anti-tarnish · Waterproof",
    title: (
      <>
        Everyday gold,
        <br />
        <span className="font-script text-gold-mid">never fades</span>
      </>
    ),
    text: "Light, skin-friendly pieces that go from the shower to the party, and still shine tomorrow.",
    cta: { label: "Shop anti tarnish", href: "/collections/anti-tarnish" },
    img: HERO.necklace,
    pos: "object-[68%_45%] md:object-[60%_50%]",
  },
  {
    eyebrow: "The Festive Edit",
    title: (
      <>
        Jhumkas &amp; jewels
        <br />
        for <span className="font-script text-gold-mid">celebrations</span>
      </>
    ),
    text: "Kashmiri earrings, moissanite sparkle and heirloom-inspired kadas for every festive occasion.",
    cta: { label: "Shop festive", href: "/collections/festive" },
    img: HERO.jhumka,
    pos: "object-[50%_55%]",
  },
  {
    eyebrow: "Heritage kadas",
    title: (
      <>
        Kadas with
        <br />
        <span className="font-script text-gold-mid">a story</span>
      </>
    ),
    text: "Heritage kadas and American-diamond bangles with an heirloom finish, made to be stacked and treasured.",
    cta: { label: "Shop heritage kada", href: "/collections/festive/heritage-bangle-kada" },
    img: HERO.kadas,
    pos: "object-[50%_50%]",
  },
];

export function HeroSlider() {
  const { jars } = useCatalog();
  const jarPhoto = jars.at(-1)?.images[0];
  // while jars are on sale they are the fourth and last slide
  const slides = jarPhoto
    ? [
        ...SLIDES,
        {
          eyebrow: "Mystery Jars",
          title: (
            <>
              A surprise
              <br />
              in <span className="font-script text-gold-mid">every jar</span>
            </>
          ),
          text: `Jars start at ${formatPrice(jars[0].price)}. Choose one by price and we fill it with jewellery from our shop.`,
          cta: { label: "See the jars", href: MYSTERY_PATH },
          img: jarPhoto,
          pos: "max-md:object-contain max-md:object-top max-md:px-12 md:object-[50%_45%]",
        },
      ]
    : SLIDES;
  const count = slides.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + count) % count), [count]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % count), 6500);
    return () => clearInterval(t);
  }, [paused, count]);

  const s = slides[i % count];

  return (
    <section
      className="relative isolate overflow-hidden bg-ink text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="relative h-[calc(100svh-6.5rem)] min-h-[580px] md:h-[calc(100svh-7rem)] md:max-h-[860px] md:min-h-[640px]">
        {/* photo */}
        <div className="absolute inset-0 overflow-hidden md:left-[44%]">
          <AnimatePresence mode="sync">
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 1.1 }, scale: { duration: 7, ease: "easeOut" } }}
              className="absolute inset-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sized(s.img, IMG.banner)} alt="" className={cn("h-full w-full object-cover", s.pos)} />
            </motion.div>
          </AnimatePresence>
          {/* mobile: darken bottom; desktop: fade into left panel */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 via-40% to-ink/5 md:hidden" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/40 via-12% to-transparent to-55% md:block" />
        </div>

        {/* text panel */}
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_18%_55%,rgba(196,154,60,0.12),transparent_55%)] md:block" />
        <div className="relative mx-auto flex h-full max-w-7xl items-end px-5 pb-24 md:items-center md:px-8 md:pb-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[34rem]"
            >
              <p className="eyebrow !text-gold-mid">{s.eyebrow}</p>
              <h1 className="mt-5 font-serif text-[2.6rem] font-extralight leading-[1.02] md:text-[3.8rem] lg:text-[4.8rem] [&_.font-script]:text-[1.2em]">{s.title}</h1>
              <p className="mt-6 max-w-md text-[14px] leading-[1.8] text-ivory/65 md:text-[15px]">{s.text}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={s.cta.href} className="btn-gold pointer-events-auto">
                  {s.cta.label} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/categories" className="btn pointer-events-auto border border-ivory/35 text-ivory hover:border-gold-mid hover:text-gold-light max-md:hidden">
                  All categories
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* controls */}
        <div className="absolute inset-x-0 bottom-6 z-10 mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-2" role="tablist">
            {slides.map((_, k) => (
              <button key={k} role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} onClick={() => go(k)} className="group py-3">
                <span className={cn("block h-[1.5px] transition-all duration-700 ease-out", k === i ? "w-14 bg-gold-mid" : "w-5 bg-ivory/30 group-hover:bg-ivory/60")} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-ivory/70">
            <span className="hidden sm:block">0{i + 1} / 0{count}</span>
            <button onClick={() => go(i - 1)} aria-label="Previous slide" className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 hover:border-gold-mid hover:text-gold-light"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => go(i + 1)} aria-label="Next slide" className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 hover:border-gold-mid hover:text-gold-light"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
