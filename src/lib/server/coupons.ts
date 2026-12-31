import type { Coupon, Prisma } from "@prisma/client";
import { z } from "zod";
import prisma from "@/lib/db";
import { couponAmount } from "@/lib/pricing";
import { ApiError } from "./api";

type Tx = Prisma.TransactionClient;

/** Orders that count as "already ordered". An abandoned payment must not use up someone's first-order or one-time coupon. */
const PAID_ORDER = { status: { not: "CANCELLED" }, paymentStatus: { in: ["PAID", "REFUNDED"] } } satisfies Prisma.OrderWhereInput;

export const bagLines = z.array(z.object({ productId: z.string().min(1).max(64), quantity: z.number().int().min(1).max(10) })).min(1).max(30);

/** Bag value at the current prices (the browser's own figure is never trusted). */
export async function bagSubtotal(lines: z.infer<typeof bagLines>) {
  const merged = new Map<string, number>();
  for (const l of lines) merged.set(l.productId, (merged.get(l.productId) ?? 0) + l.quantity);
  const products = await prisma.product.findMany({ where: { id: { in: [...merged.keys()] }, status: "ACTIVE" }, select: { id: true, price: true } });
  if (products.length === 0) throw new ApiError(400, "Your bag is empty");
  return products.reduce((s, p) => s + p.price * (merged.get(p.id) ?? 0), 0);
}

/** Coupons customers can currently be offered: switched on, not expired, not fully redeemed. */
export async function runningCoupons() {
  const list = await prisma.coupon.findMany({ where: { active: true, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "asc" } });
  return list.filter((c) => c.usageLimit == null || c.usedCount < c.usageLimit);
}

/**
 * Whether a coupon can be used on this order: the discount, or a customer-friendly reason why not.
 * Pass `userId` / `email` so first-order-only and per-customer limits can be enforced.
 */
export async function checkCoupon(tx: Tx, coupon: Coupon, subtotal: number, who: { email: string; userId?: string | null }): Promise<{ discount: number } | { reason: string }> {
  if (!coupon.active) return { reason: "This coupon is no longer active" };
  if (coupon.expiresAt < new Date()) return { reason: "This coupon has expired" };
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) return { reason: "This coupon has been fully redeemed" };

  const email = who.email.toLowerCase();
  if (coupon.firstOrderOnly) {
    const prior = await tx.order.count({ where: { ...PAID_ORDER, OR: [{ email }, ...(who.userId ? [{ userId: who.userId }] : [])] } });
    if (prior > 0) return { reason: "This coupon is only valid on your first order" };
  }
  if (coupon.perCustomerLimit != null) {
    const used = await tx.couponUsage.count({ where: { couponId: coupon.id, email, order: PAID_ORDER } });
    if (used >= coupon.perCustomerLimit) return { reason: "You have already used this coupon" };
  }
  if (subtotal < coupon.minOrder) return { reason: `Add ₹${coupon.minOrder - subtotal} more to use this coupon` };
  return { discount: couponAmount(coupon, subtotal) };
}

/** Validates a typed coupon code and returns the discount. Throws ApiError(400) with a customer-friendly message. */
export async function validateCouponCode(tx: Tx, code: string, subtotal: number, who: { email: string; userId?: string | null }) {
  const coupon = await tx.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!coupon) throw new ApiError(400, "Invalid coupon code");
  const r = await checkCoupon(tx, coupon, subtotal, who);
  if ("reason" in r) throw new ApiError(400, r.reason);
  return { coupon, discount: r.discount };
}

/** Atomically takes one use of a coupon; false when the usage limit was reached in the meantime. */
export async function consumeCoupon(tx: Tx, couponId: string) {
  const n = await tx.$executeRaw`UPDATE public."Coupon" SET "usedCount" = "usedCount" + 1 WHERE "id" = ${couponId} AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit")`;
  return n === 1;
}
