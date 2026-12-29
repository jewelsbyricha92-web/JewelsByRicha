import type { StoreSettings } from "@/types/shop";

/** Most pieces of one product a single order may contain (the order API enforces the same limit). */
export const MAX_PER_ITEM = 10;

/** Discount in rupees for a coupon on a subtotal (pure; usable on client and server). */
export function couponAmount(c: { type: "PERCENT" | "FLAT"; value: number; maxDiscount?: number | null }, subtotal: number) {
  let d = c.type === "PERCENT" ? Math.round((subtotal * c.value) / 100) : c.value;
  if (c.maxDiscount) d = Math.min(d, c.maxDiscount);
  return Math.max(0, Math.min(d, subtotal));
}

type Shipping = Pick<StoreSettings, "freeShippingThreshold" | "shippingFee">;

/** True when no order ever pays for shipping (fee or threshold set to 0). */
export const alwaysShipsFree = (s: Shipping) => s.shippingFee === 0 || s.freeShippingThreshold === 0;

export const freeShippingText = (s: Shipping) => (alwaysShipsFree(s) ? "Free shipping on all orders" : `Free shipping on orders above ₹${s.freeShippingThreshold.toLocaleString("en-IN")}`);

/** Rupees still to add before shipping becomes free. */
export const toFreeShipping = (subtotal: number, s: Shipping) => (alwaysShipsFree(s) ? 0 : Math.max(s.freeShippingThreshold - subtotal, 0));

export function computeTotals(subtotal: number, discount: number, s: Pick<StoreSettings, "freeShippingThreshold" | "shippingFee">) {
  const after = subtotal - discount;
  const shipping = subtotal === 0 || after >= s.freeShippingThreshold ? 0 : s.shippingFee;
  return { subtotal, discount, shipping, total: after + shipping };
}
