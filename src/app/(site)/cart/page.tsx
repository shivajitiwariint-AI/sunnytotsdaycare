import type { Metadata } from "next";
import CartContent from "@/components/CartContent";

export const metadata: Metadata = {
  title: "Manage Cart — Fable Kindergarten Shop",
  description:
    "Review your cart, apply coupon FABLE10 for 10% off, and place your order — cash or UPI on delivery. Free delivery above ₹999.",
};

export default function CartPage() {
  return <CartContent />;
}
