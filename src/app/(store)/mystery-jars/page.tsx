import type { Metadata } from "next";
import { MysteryJars } from "@/components/shop/MysteryJars";

export const metadata: Metadata = {
  title: "Mystery Jars",
  description: "Pick your budget and get a jar of hand-picked surprise jewellery: ₹699, ₹999 or ₹1,499.",
};

export default function MysteryJarsPage() {
  return <MysteryJars />;
}
