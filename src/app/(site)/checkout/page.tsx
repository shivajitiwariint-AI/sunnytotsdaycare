import type { Metadata } from "next";
import CheckoutContent from "@/components/CheckoutContent";

export const metadata: Metadata = {
  title: "Checkout — Cash / UPI on Delivery",
  description:
    "Complete your Fable Kindergarten shop order. Add your name, phone and delivery address — pay cash or UPI when your order arrives. Free delivery above ₹999 in Bengaluru.",
};

export default function CheckoutPage() {
  return <CheckoutContent />;
}
