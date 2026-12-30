import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { PolicyLayout } from "@/components/ui/PolicyLayout";
import { getCatalogData } from "@/lib/server/catalog";
import { SHIPPING_REGIONS } from "@/lib/pricing";

export const metadata: Metadata = { title: "Shipping & returns" };

export default async function ShippingReturns() {
  const s = (await getCatalogData()).settings;
  return (
    <PolicyLayout eyebrow="Policies" title="Shipping & returns" intro="Everything you need to know about delivery, cancellations and damaged items.">
      <section>
        <h2>Shipping</h2>
        <table className="mb-4 w-full border border-line text-left">
          <thead>
            <tr className="border-b border-line bg-cream"><th className="p-3 font-medium">Delivery region</th><th className="p-3 text-right font-medium">Charge</th></tr>
          </thead>
          <tbody>
            {SHIPPING_REGIONS.map((r) => (
              <tr key={r.key} className="border-b border-line last:border-0">
                <td className="p-3"><b>{r.label}</b><span className="block text-xs text-muted">{r.areas}</span></td>
                <td className="p-3 text-right">
                  {s.shippingRates[r.key] === 0 ? "Free" : `₹${s.shippingRates[r.key]}`}
                  {r.key === "delhiNcr" && s.shippingRates.delhiNcr > 0 && s.freeShippingThreshold > 0 && (
                    <span className="block text-xs text-muted">Free on orders of ₹{s.freeShippingThreshold.toLocaleString("en-IN")} &amp; above, after discounts</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul>
          <li>We deliver across India.</li>
          <li>Shipping is charged per order, based on your delivery PIN code. The exact charge is shown at checkout before you pay.</li>
          <li>Orders are packed and dispatched within 1 to 2 business days of payment.</li>
          <li>Delivery time after dispatch depends on your delivery address. Remote areas may take a little longer.</li>
          <li>Once your order ships we email you the tracking number, and you can also find it under My account → Orders.</li>
          <li>Please enter a complete address and a working phone number, as the courier will call you before delivery.</li>
        </ul>
      </section>

      <section>
        <h2>Payments</h2>
        <p>All orders are <b>prepaid</b>. We accept UPI and credit / debit cards through our secure payment partner, Razorpay. We do not offer Cash on Delivery.</p>
      </section>

      <section>
        <h2>Cancellations, returns &amp; refunds</h2>
        <p>Every piece is packed to order, so <b>we do not accept order cancellations, returns or refunds</b> once an order has been placed. Please check the product, size and address carefully before you pay.</p>
      </section>

      <section>
        <h2>Damaged products</h2>
        <p>If your jewellery reaches you damaged, we will gladly <b>replace it free of charge</b>. To help us process this quickly:</p>
        <ul>
          <li>Record a continuous <b>unboxing video</b> that shows the sealed parcel (with the shipping label visible) being opened, and the damaged item.</li>
          <li>Email the video, your order number and a couple of clear photos of the damage to <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a> <b>within 48 hours of delivery</b>.</li>
          <li>Once we have verified the video, we will dispatch a replacement at no extra cost. If the same design is out of stock, we will offer you a similar piece.</li>
        </ul>
        <p>Claims without an unboxing video, claims made after 48 hours, and damage caused after delivery (wear, mishandling, contact with perfume or chemicals) cannot be accepted. A different colour shade caused by screen settings is not treated as damage.</p>
      </section>

      <section>
        <h2>Need help?</h2>
        <p>
          Write to us at <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a>{s.contactPhone ? ` or call ${s.contactPhone}` : ""} ({s.businessHours}). You can also use the <Link href="/contact">contact form</Link>.
        </p>
      </section>
    </PolicyLayout>
  );
}
