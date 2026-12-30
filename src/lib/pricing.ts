import type { StoreSettings } from "@/types/shop";

/** Most pieces of one product a single order may contain (the order API enforces the same limit). */
export const MAX_PER_ITEM = 10;

/** Discount in rupees for a coupon on a subtotal (pure; usable on client and server). */
export function couponAmount(c: { type: "PERCENT" | "FLAT"; value: number; maxDiscount?: number | null }, subtotal: number) {
  let d = c.type === "PERCENT" ? Math.round((subtotal * c.value) / 100) : c.value;
  if (c.maxDiscount) d = Math.min(d, c.maxDiscount);
  return Math.max(0, Math.min(d, subtotal));
}

export type ShippingRegion = "delhiNcr" | "north" | "metro" | "other";
export type ShippingRates = Record<ShippingRegion, number>;

export const SHIPPING_REGIONS: { key: ShippingRegion; label: string; areas: string }[] = [
  { key: "delhiNcr", label: "Delhi NCR", areas: "Delhi, Gurugram, Faridabad, Noida, Ghaziabad" },
  { key: "north", label: "North India", areas: "Haryana, Punjab, Chandigarh, Uttar Pradesh" },
  { key: "metro", label: "Metro", areas: "Mumbai, Bengaluru, Kolkata, Gujarat" },
  { key: "other", label: "North East & other regions", areas: "Everywhere else in India" },
];

/** The region a delivery PIN code belongs to, or null while the PIN code is incomplete. */
export function shippingRegion(pincode: string): ShippingRegion | null {
  const pin = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) return null;
  if (/^(110|121|122|201)/.test(pin)) return "delhiNcr";
  // Uttarakhand shares the 24-26 range with Uttar Pradesh but is not in the North India list
  if (/^(248|249|263|246[0-4]|24766)/.test(pin)) return "other";
  if (/^(1[2-6]|2[0-8])/.test(pin)) return "north";
  if (/^(400|401|560|562|700|3[6-9])/.test(pin)) return "metro";
  return "other";
}

type Shipping = Pick<StoreSettings, "freeShippingThreshold" | "shippingRates">;

/** Whether Delhi NCR orders can reach free shipping by amount (threshold 0 turns that off). */
const hasThreshold = (s: Shipping) => s.shippingRates.delhiNcr > 0 && s.freeShippingThreshold > 0;

/** Charge for one order. Only Delhi NCR ships free, from the threshold (measured after any discount). */
export function shippingCharge(region: ShippingRegion, amount: number, s: Shipping) {
  if (region === "delhiNcr" && hasThreshold(s) && amount >= s.freeShippingThreshold) return 0;
  return s.shippingRates[region];
}

export function freeShippingText(s: Shipping) {
  if (s.shippingRates.delhiNcr === 0) return "Free shipping across Delhi NCR";
  if (hasThreshold(s)) return `Free shipping in Delhi NCR on orders of ₹${s.freeShippingThreshold.toLocaleString("en-IN")} & above`;
  return "We ship across India";
}

/** Rupees still to add before a Delhi NCR order ships free; null when there is no such amount to reach. */
export const toFreeShipping = (amount: number, s: Shipping) => (hasThreshold(s) ? Math.max(s.freeShippingThreshold - amount, 0) : null);

/** `shipping` is null until the delivery PIN code is known, and `total` then excludes it. */
export function computeTotals(subtotal: number, discount: number, s: Shipping, pincode = "") {
  const after = subtotal - discount;
  const region = shippingRegion(pincode);
  const shipping = region && subtotal > 0 ? shippingCharge(region, after, s) : null;
  return { subtotal, discount, region, shipping, total: after + (shipping ?? 0) };
}
