import prisma from "@/lib/db";
import type { StoreSettings } from "@/types/shop";

export const DEFAULT_SETTINGS: StoreSettings = {
  freeShippingThreshold: 999,
  shippingRates: { delhiNcr: 70, north: 140, metro: 180, other: 260 },
  contactEmail: "jewelsbyricha92@gmail.com",
  contactPhone: "+91 97110 57258",
  businessHours: "Monday to Saturday, 10:00 a.m. to 6:00 p.m.",
  instagram: "jewels_by_richa",
  lowStockThreshold: 5,
};

export async function getSettings(): Promise<StoreSettings> {
  const row = await prisma.siteSettings.findUnique({ where: { key: "store" } });
  const saved = (row?.value as Partial<StoreSettings> | null) ?? {};
  return { ...DEFAULT_SETTINGS, ...saved, shippingRates: { ...DEFAULT_SETTINGS.shippingRates, ...saved.shippingRates } };
}

export async function saveSettings(next: StoreSettings) {
  await prisma.siteSettings.upsert({ where: { key: "store" }, update: { value: next as object }, create: { key: "store", value: next as object } });
  return next;
}
