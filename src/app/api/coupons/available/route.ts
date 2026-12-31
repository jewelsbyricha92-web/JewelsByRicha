import prisma from "@/lib/db";
import { z } from "zod";
import { body, clientIp, handle, ok, rateLimit } from "@/lib/server/api";
import { bagLines, bagSubtotal, checkCoupon, runningCoupons } from "@/lib/server/coupons";
import { getCustomer } from "@/lib/server/session";
import type { CouponOption } from "@/types/shop";

/** Every running coupon, with whether it can be used on this bag. Orders re-check the coupon when they are placed. */
export const POST = handle(async (req: Request) => {
  const { lines } = await body(req, z.object({ lines: bagLines }));
  await rateLimit(`coupon-list:${clientIp(req)}`, 60, 10 * 60);
  const [me, subtotal, coupons] = await Promise.all([getCustomer(), bagSubtotal(lines), runningCoupons()]);
  const options = await Promise.all(
    coupons.map(async (c): Promise<CouponOption> => {
      const r = await checkCoupon(prisma, c, subtotal, { email: me?.email ?? "", userId: me?.id });
      return { code: c.code, description: c.description, ...("reason" in r ? { eligible: false, reason: r.reason, discount: 0 } : { eligible: true, discount: r.discount }) };
    }),
  );
  // usable ones first, biggest saving on top
  options.sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.discount - a.discount);
  return ok({ coupons: options });
});
