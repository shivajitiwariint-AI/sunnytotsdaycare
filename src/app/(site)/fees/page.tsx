import type { Metadata } from "next";
import FeesContent from "@/components/FeesContent";

export const metadata: Metadata = {
  title: "Fees & Price List 2026–27 — Transparent Kindergarten Pricing",
  description:
    "Fable Kindergarten fee structure for 2026–27 in Koramangala, Bengaluru: admission ₹25,000 one-time, monthly tuition ₹12,000–₹18,000 by class, optional bus ₹2,500/month, uniform kit ₹3,500, meals included and a 10% sibling discount.",
};

export default function FeesPage() {
  return <FeesContent />;
}
