import type { Metadata } from "next";
import ContactContent from "@/components/ContactContent";

export const metadata: Metadata = {
  title: "Contact — Book a Tour at Sunrise Daycare, Koramangala",
  description:
    "Visit Sunrise Daycare at 42 Lotus Avenue, Koramangala, Bengaluru. Call +91 98450 12345 or send a message — our admissions team replies within one school day.",
};

export default function ContactPage() {
  return <ContactContent />;
}
