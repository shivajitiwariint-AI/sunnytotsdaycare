import type { Metadata } from "next";
import ClassesContent from "@/components/ClassesContent";

export const metadata: Metadata = {
  title: "Our Classes — Little Lambs to Little Explorers",
  description:
    "Explore Sunrise's four age groups in Koramangala, Bengaluru: Little Lambs (12–18 mo), Shining Stars (18–24 mo), Rainbow Artists (2–3 yr) and Little Explorers (4–5 yr). Ratios, tuition in ₹, capacity and what's included.",
};

export default function ClassesPage() {
  return <ClassesContent />;
}
