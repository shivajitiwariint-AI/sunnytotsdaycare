import type { Metadata } from "next";
import { Lato, Handlee, Baloo_2, Kalam } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/content";

const lato = Lato({
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-lato",
  display: "swap",
});

const handlee = Handlee({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-handlee",
  display: "swap",
});

// Devanagari companions — browsers pick per-glyph from the stacks in globals.css.
const baloo = Baloo_2({
  weight: ["400", "700", "800"],
  subsets: ["latin", "devanagari"],
  variable: "--font-baloo",
  display: "swap",
});

const kalam = Kalam({
  weight: ["400", "700"],
  subsets: ["devanagari", "latin"],
  variable: "--font-kalam",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: settings.seo.title,
      template: `%s | ${settings.name}`,
    },
    description: settings.seo.description,
    keywords: [
      "kindergarten", "child care", "daycare", "preschool", "nursery",
      "childcare center", "early learning", "play based learning", "किंडरगार्टन", "नर्सरी",
    ],
    applicationName: `${settings.name} Kindergarten`,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${lato.variable} ${handlee.variable} ${baloo.variable} ${kalam.variable}`}
    >
      <body className="min-h-screen bg-cream font-lato text-ink antialiased">{children}</body>
    </html>
  );
}
