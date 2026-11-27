import type { Metadata } from "next";
import OrderContent from "@/components/OrderContent";

export const metadata: Metadata = {
  title: "Order Confirmed — Fable Kindergarten Shop",
  description:
    "Thank you for your Fable Kindergarten shop order. We'll call to confirm delivery, and you can pay cash or UPI when it arrives.",
};

// Order numbers are customer-specific, so this route renders at request time.
export const instant = false;

export default async function OrderPage({ params }: PageProps<"/order/[orderNumber]">) {
  const { orderNumber } = await params;
  return <OrderContent orderNumber={decodeURIComponent(orderNumber)} />;
}
