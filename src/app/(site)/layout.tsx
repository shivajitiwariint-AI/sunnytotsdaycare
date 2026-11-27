import type { ReactNode } from "react";
import type { Metadata } from "next";
import { LanguageProvider } from "@/lib/i18n";
import { CartProvider } from "@/lib/cart";
import { getSiteContent, getSiteSettings } from "@/lib/content";
import AnnouncementBar from "@/components/AnnouncementBar";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: settings.seo.title,
      template: `%s | ${settings.name} Kindergarten`,
    },
    description: settings.seo.description,
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [overrides, settings] = await Promise.all([getSiteContent(), getSiteSettings()]);

  return (
    <LanguageProvider overrides={overrides} settings={settings}>
      <CartProvider>
        <div className="flex min-h-screen flex-col">
          <AnnouncementBar />
          <TopBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTop />
        </div>
      </CartProvider>
    </LanguageProvider>
  );
}
