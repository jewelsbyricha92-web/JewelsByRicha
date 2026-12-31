import { z } from "zod";
import prisma from "@/lib/db";
import { body, clientIp, emailSchema, handle, ok, rateLimit } from "@/lib/server/api";
import { bagLines, bagSubtotal, validateCouponCode } from "@/lib/server/coupons";
import { getCustomer } from "@/lib/server/session";

const schema = z.object({
  code: z.string().trim().min(1).max(40),
  lines: bagLines,
  email: emailSchema.optional().or(z.literal("")),
});

/** Previews a coupon for the current bag. Authoritative checks run again when the order is placed. */
export const POST = handle(async (req: Request) => {
  const input = await body(req, schema);
  await rateLimit(`coupon:${clientIp(req)}`, 30, 10 * 60);
  const me = await getCustomer();
  const subtotal = await bagSubtotal(input.lines);
  const v = await prisma.$transaction((tx) => validateCouponCode(tx, input.code, subtotal, { email: me?.email || input.email || "", userId: me?.id }));
  return ok({ code: v.coupon.code, discount: v.discount, description: v.coupon.description });
});
