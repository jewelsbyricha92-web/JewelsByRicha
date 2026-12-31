"use client";

import { useEffect, useState } from "react";
import { useCatalog } from "@/context/CatalogContext";
import { formatPrice } from "@/lib/utils";
import { MYSTERY_PATH } from "@/lib/mystery";
import Link from "@/components/ui/Link";

export function PromoBanner() {
  const { jars, offers } = useCatalog();
  // pages are cached for up to a day, so an offer that has ended since is dropped in the browser
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);
  const messages: { text: string; href?: string }[] = [
    ...offers.filter((o) => Date.parse(o.endsAt) > now).map((o) => ({ text: `${o.text} · Code ${o.code}` })),
    { text: "Anti-tarnish · Waterproof · Premium quality" },
    { text: "Gift-ready packaging · Free replacement on damaged items" },
    ...(jars.length ? [{ text: `Mystery Jars from ${formatPrice(jars[0].price)}`, href: MYSTERY_PATH }] : []),
  ];
  const count = messages.length;
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % count), 3800);
    return () => clearInterval(t);
  }, [count]);
  return (
    <div className="relative z-50 flex h-10 items-center justify-center overflow-hidden bg-ink px-4 text-center text-[9px] font-medium uppercase tracking-[0.28em] text-gold-light/90 sm:text-[10px] sm:tracking-[0.32em] md:text-[10.5px]" style={{ borderBottom: "1px solid rgba(196, 154, 60, 0.2)" }}>
      {messages.map((m, k) => {
        const shown = k === i % count;
        const cls = `absolute inset-x-4 transition-all duration-700 ${shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`;
        return m.href ? (
          <Link key={k} href={m.href} tabIndex={shown ? 0 : -1} aria-hidden={!shown} className={`${cls} py-3 hover:text-gold-light`}>
            {m.text}
          </Link>
        ) : (
          <span key={k} className={cls} aria-hidden={!shown}>
            {m.text}
          </span>
        );
      })}
    </div>
  );
}
