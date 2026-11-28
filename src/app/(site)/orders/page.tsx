import type { Metadata } from "next";
import OrdersContent from "@/components/OrdersContent";

export const metadata: Metadata = {
  title: "My Orders — Sunrise Daycare Shop",
  description:
    "Revisit the Sunrise Daycare shop orders placed on this device — item details, delivery address and totals saved for easy reference.",
};

export default function OrdersPage() {
  return <OrdersContent />;
}
