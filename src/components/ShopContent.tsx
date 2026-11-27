"use client";

import PageHeader from "@/components/PageHeader";
import ShopGrid from "@/components/ShopGrid";
import { useLanguage } from "@/lib/i18n";
import type { Product } from "@/data/products";

export default function ShopContent({ products }: { products: Product[] }) {
  const { t } = useLanguage();
  return (
    <>
      <PageHeader kicker={t.shop.kicker} title={t.shop.title} crumb={t.shop.kicker} />
      <section className="bg-paper py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mx-auto mb-8 max-w-2xl text-center text-ink-soft">{t.shop.sub}</p>
          <ShopGrid products={products} />
        </div>
      </section>
    </>
  );
}
