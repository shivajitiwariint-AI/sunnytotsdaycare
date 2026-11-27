import type { Metadata } from "next";
import AboutContent from "@/components/AboutContent";

export const metadata: Metadata = {
  title: "About Us — Our Story, Values & Teachers",
  description:
    "Meet the family behind Fable Kindergarten in Koramangala, Bengaluru: 25 years of play-based early learning, certified teachers, fresh meals and a promise that every child deserves a magical start.",
};

export default function AboutPage() {
  return <AboutContent />;
}
