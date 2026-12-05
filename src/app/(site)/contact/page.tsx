import type { Metadata } from "next";
import ContactContent from "@/components/ContactContent";

export const metadata: Metadata = {
  title: "Contact — Book a Tour at Sunrise Daycare, Ghaziabad",
  description:
    "Visit Sunrise Daycare at House 70, Street 9, Om Sai Garden, Chipiyana Bujurg, Gautam Buddh Nagar. Call +91 97185 76341 or send a message — our admissions team replies within one school day.",
};

export default function ContactPage() {
  return <ContactContent />;
}
