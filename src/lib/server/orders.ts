import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { after } from "next/server";
import prisma from "@/lib/db";
import { computeTotals, MAX_PER_ITEM } from "@/lib/pricing";
import type { Order, OrderStatus } from "@/types/shop";
import { ApiError, emailSchema, phoneSchema } from "./api";
import { consumeCoupon, validateCouponCode } from "./coupons";
import { sendOrderCancelled, sendOrderConfirmation, sendOrderShipped } from "./email";
import { toOrder } from "./mappers";
import { refreshProducts, refreshStorefront } from "./revalidate";
import { getSettings } from "./settings";

type Tx = Prisma.TransactionClient;

export const addressSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: phoneSchema,
  line: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code"),
});

export const addressInputSchema = addressSchema.extend({ isDefault: z.boolean().optional() });

export const createOrderSchema = z.object({
  lines: z.array(z.object({ productId: z.string().min(1).max(64), quantity: z.number().int().min(1).max(MAX_PER_ITEM) })).min(1).max(30),
  address: addressSchema,
  couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  // guests: the email plus the proof from the checkout email check; signed-in customers use their account email
  email: emailSchema.optional(),
  emailToken: z.string().max(200).optional(),
});
/** What createOrder needs: the request body with the (already verified) email filled in by the route. */
export type CreateOrderInput = Omit<z.infer<typeof createOrderSchema>, "email" | "emailToken"> & { email: string };

const include = { items: true } as const;

/** Keeps a delivery address on the customer's account so it is offered again at the next checkout. Never throws. */
export async function rememberAddress(userId: string, a: z.infer<typeof addressSchema>) {
  try {
    const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
    const mine = await prisma.address.findMany({ where: { userId } });
    if (mine.some((m) => norm(m.line) === norm(a.line) && m.pincode === a.pincode && norm(m.name) === norm(a.name))) return;
    if (mine.length >= 10) return;
    await prisma.address.create({ data: { userId, name: a.name, phone: a.phone, line: a.line, city: a.city, state: a.state, pincode: a.pincode, isDefault: mine.length === 0 } });
  } catch (e) {
    console.error("[address] could not save", e);
  }
}

/** Saves the addresses from a customer's latest orders (newest becomes the default) — for accounts that have none yet. */
export async function backfillAddresses(userId: string) {
  const orders = await prisma.order.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 3, select: { shippingAddress: true } });
  for (const o of orders) {
    const parsed = addressSchema.safeParse(o.shippingAddress);
    if (parsed.success) await rememberAddress(userId, parsed.data);
  }
}

/** Prices the cart from the database, takes stock + coupon, and creates the order — all in one transaction. */
export async function createOrder(input: CreateOrderInput, userId: string | null): Promise<Order> {
  const settings = await getSettings();

  const merged = new Map<string, number>();
  for (const l of input.lines) merged.set(l.productId, (merged.get(l.productId) ?? 0) + l.quantity);

  let soldOut = false;
  const slugs: string[] = [];

  const created = await prisma.$transaction(
    async (tx) => {
      const ids = [...merged.keys()];
      const products = await tx.product.findMany({ where: { id: { in: ids }, status: "ACTIVE" }, include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } });
      if (products.length !== ids.length) throw new ApiError(409, "Some items in your bag are no longer available. Please review your bag.");

      for (const p of products) {
        const qty = merged.get(p.id)!;
        const r = await tx.product.updateMany({ where: { id: p.id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (r.count === 0) throw new ApiError(409, p.stock > 0 ? `Only ${p.stock} of “${p.name}” left in stock.` : `“${p.name}” just sold out.`);
        slugs.push(p.slug);
      }
      soldOut = (await tx.product.count({ where: { id: { in: ids }, stock: 0 } })) > 0;

      const subtotal = products.reduce((s, p) => s + p.price * merged.get(p.id)!, 0);

      let discount = 0;
      let couponId: string | null = null;
      let couponCode: string | null = null;
      if (input.couponCode) {
        const v = await validateCouponCode(tx, input.couponCode, subtotal, { email: input.email, userId });
        if (!(await consumeCoupon(tx, v.coupon.id))) throw new ApiError(400, "This coupon has been fully redeemed");
        discount = v.discount;
        couponId = v.coupon.id;
        couponCode = v.coupon.code;
      }

      const totals = computeTotals(subtotal, discount, settings, input.address.pincode);
      const counter = await tx.counter.upsert({ where: { key: "order" }, update: { value: { increment: 1 } }, create: { key: "order", value: 1001 } });

      const order = await tx.order.create({
        data: {
          number: `JBR-${counter.value}`,
          userId,
          customerName: input.address.name,
          email: input.email,
          phone: input.address.phone,
          shippingAddress: input.address,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shipping: totals.shipping ?? 0, // the address schema guarantees a full PIN code
          total: totals.total,
          couponCode,
          paymentMethod: "ONLINE",
          items: { create: products.map((p) => ({ productId: p.id, name: p.name, image: p.images[0]?.url ?? null, price: p.price, quantity: merged.get(p.id)! })) },
        },
        include,
      });
      if (couponId) await tx.couponUsage.create({ data: { couponId, orderId: order.id, email: input.email } });
      return order;
    },
    { timeout: 20000 },
  );

  if (soldOut) refreshStorefront(); // "Sold out" shows on listing pages
  else refreshProducts(slugs);

  // remember the address for next time (signed-in customers); the confirmation email goes out when the payment lands (markOrderPaid)
  if (userId) await rememberAddress(userId, input.address);
  return toOrder(created);
}

/** Gives stock (and the coupon use) back for an order that is being cancelled. Idempotent. */
async function restoreOrder(tx: Tx, orderId: string) {
  const claim = await tx.order.updateMany({ where: { id: orderId, stockRestored: false }, data: { stockRestored: true } });
  if (claim.count === 0) return false;
  const o = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true, coupon: true } });
  const ids = o.items.flatMap((i) => (i.productId ? [i.productId] : []));
  const backInStock = (await tx.product.count({ where: { id: { in: ids }, stock: 0 } })) > 0;
  for (const i of o.items) if (i.productId) await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
  if (o.coupon) {
    await tx.$executeRaw`UPDATE public."Coupon" SET "usedCount" = GREATEST("usedCount" - 1, 0) WHERE "id" = ${o.coupon.couponId}`;
    await tx.couponUsage.delete({ where: { id: o.coupon.id } });
  }
  return backInStock;
}

/** Cancels an order: restocks, frees the coupon, and flags the payment (PAID -> REFUNDED means "refund owed"). */
export async function cancelOrder(number: string): Promise<Order> {
  let backInStock = false;
  let changed = false;
  const updated = await prisma.$transaction(async (tx) => {
    const o = await tx.order.findUnique({ where: { number } });
    if (!o) throw new ApiError(404, "Order not found");
    if (o.status === "CANCELLED") return tx.order.findUniqueOrThrow({ where: { id: o.id }, include });
    if (o.status === "SHIPPED" || o.status === "DELIVERED") throw new ApiError(400, "This order has already been shipped and can't be cancelled.");
    backInStock = await restoreOrder(tx, o.id);
    changed = true;
    return tx.order.update({
      where: { id: o.id },
      data: { status: "CANCELLED", paymentStatus: o.paymentStatus === "PAID" ? "REFUNDED" : "FAILED" },
      include,
    });
  });
  const order = toOrder(updated);
  if (changed) {
    if (backInStock) refreshStorefront();
    // emails are sent after the response; a plain un-awaited promise can be cut off on serverless hosting
    after(() => sendOrderCancelled(order));
  }
  return order;
}

/** Admin: change status and/or tracking number. */
export async function adminUpdateOrder(number: string, patch: { status?: OrderStatus; trackingNumber?: string | null }): Promise<Order> {
  const current = await prisma.order.findUnique({ where: { number } });
  if (!current) throw new ApiError(404, "Order not found");

  if (patch.status === "CANCELLED" && current.status !== "CANCELLED") return cancelOrder(number);
  if (current.status === "CANCELLED" && patch.status && patch.status !== "CANCELLED") throw new ApiError(400, "A cancelled order can't be reopened. Ask the customer to place a new order.");

  const data: Prisma.OrderUpdateInput = {};
  if (patch.status) data.status = patch.status;
  if (patch.trackingNumber !== undefined) data.trackingNumber = patch.trackingNumber?.trim() || null;

  const updated = await prisma.order.update({ where: { id: current.id }, data, include });
  const order = toOrder(updated);
  if (patch.status === "SHIPPED" && current.status !== "SHIPPED") after(() => sendOrderShipped(order));
  return order;
}

/** Marks an online order paid (idempotent). Used by payment verification and the Razorpay webhook. */
export async function markOrderPaid(orderId: string, payment: { providerOrderId?: string | null; providerPaymentId: string; method?: string | null }) {
  const result = await prisma.$transaction(async (tx) => {
    const claim = await tx.order.updateMany({ where: { id: orderId, paymentStatus: { notIn: ["PAID", "REFUNDED"] } }, data: { paymentStatus: "PAID" } });
    if (claim.count === 0) return { order: await tx.order.findUniqueOrThrow({ where: { id: orderId }, include }), changed: false };
    const o = await tx.order.findUniqueOrThrow({ where: { id: orderId } });

    const existing = payment.providerOrderId ? await tx.payment.findUnique({ where: { providerOrderId: payment.providerOrderId } }) : null;
    if (existing) await tx.payment.update({ where: { id: existing.id }, data: { status: "PAID", providerPaymentId: payment.providerPaymentId, method: payment.method ?? null } });
    else await tx.payment.create({ data: { orderId, providerOrderId: payment.providerOrderId ?? null, providerPaymentId: payment.providerPaymentId, amount: o.total, status: "PAID", method: payment.method ?? null } });

    // If the order was auto-cancelled while the customer was paying, flag it clearly: money received, refund or reinstate manually.
    const status = o.status === "PENDING" ? "CONFIRMED" : o.status;
    const order = await tx.order.update({ where: { id: orderId }, data: { status }, include });
    return { order, changed: true };
  });
  const order = toOrder(result.order);
  if (result.changed && order.status !== "CANCELLED") after(() => sendOrderConfirmation(order));
  return order;
}

/** Cancels online orders that were never paid within an hour, so reserved stock is not locked forever. */
export async function expireUnpaidOrders() {
  const cutoff = new Date(Date.now() - 60 * 60 * 1000);
  const stale = await prisma.order.findMany({ where: { paymentStatus: { in: ["PENDING", "FAILED"] }, status: "PENDING", createdAt: { lt: cutoff } }, select: { number: true } });
  for (const s of stale) {
    try {
      await cancelOrder(s.number);
    } catch (e) {
      console.error("[expire]", s.number, e);
    }
  }
  return stale.length;
}
