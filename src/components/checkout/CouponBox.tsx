"use client";

import { useState } from "react";
import { Tag } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import type { CouponOption } from "@/types/shop";

/** The running coupons (tap to apply; ones that can't be used say why) and a box for typing a code. */
export function CouponBox({ options, applied, msg, busy, onApply, onRemove }: {
  options: CouponOption[];
  applied: string | null;
  msg: { ok: boolean; text: string } | null;
  busy: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
}) {
  const [code, setCode] = useState("");
  const submit = () => code.trim() && onApply(code.trim());
  return (
    <div>
      {options.length > 0 && (
        <ul className="mb-3 space-y-2">
          {options.map((c) => {
            const on = applied === c.code;
            return (
              <li key={c.code}>
                <button
                  type="button"
                  disabled={!c.eligible || busy}
                  aria-pressed={on}
                  onClick={() => (on ? onRemove() : onApply(c.code))}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 border px-3 py-2.5 text-left transition-colors",
                    on ? "border-gold bg-cream" : c.eligible ? "border-line hover:border-gold" : "cursor-not-allowed border-dashed border-line",
                  )}
                >
                  <span className={cn("min-w-0", !c.eligible && "opacity-60")}>
                    <span className="block text-sm font-semibold tracking-wider">{c.code}</span>
                    {c.description && <span className="block text-xs text-muted">{c.description}</span>}
                    <span className={cn("mt-0.5 block text-xs", c.eligible ? "text-emerald-700" : "text-ink-soft")}>{c.eligible ? `You save ${formatPrice(c.discount)}` : c.reason}</span>
                  </span>
                  {c.eligible && <span className="shrink-0 text-xs font-semibold text-gold-deep underline underline-offset-2">{on ? "Remove" : "Apply"}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mb-2 flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
            placeholder="Coupon code"
            aria-label="Coupon code"
            className="input !pl-9 uppercase"
          />
        </div>
        <button type="button" onClick={submit} disabled={busy} className="btn-outline !px-5">Apply</button>
      </div>
      {msg && <p role="status" className={cn("mb-3 text-xs", msg.ok ? "text-emerald-700" : "text-red-700")}>{msg.text}</p>}
    </div>
  );
}
