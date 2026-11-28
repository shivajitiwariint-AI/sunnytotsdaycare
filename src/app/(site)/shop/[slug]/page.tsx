import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetailContent from "@/components/ProductDetailContent";
import { getProductBySlug, getProducts } from "@/lib/products";
import { PRODUCTS } from "@/data/products";

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: `${product.nameEn} — Sunrise Shop`,
    description: `${product.descriptionEn} ₹${product.priceInr}, cash/UPI on delivery with free delivery above ₹999 in Bengaluru.`,
  };
}

/** Pre-render the bundled catalogue; new DB-only products still render on demand. */
export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

async function ProductLoader({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const all = await getProducts();
  const related = all
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => {
      const sameA = a.category === product.category ? 0 : 1;
      const sameB = b.category === product.category ? 0 : 1;
      return sameA - sameB || a.id - b.id;
    })
    .slice(0, 3);

  return <ProductDetailContent product={product} related={related} />;
}

function ProductSkeleton() {
  return (
    <div className="bg-paper py-12" aria-hidden="true">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-[2rem] bg-ink/5" />
        <div className="space-y-4">
          <div className="h-5 w-28 animate-pulse rounded-full bg-ink/10" />
          <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-ink/10" />
          <div className="h-10 w-40 animate-pulse rounded-xl bg-ink/10" />
          <div className="h-24 animate-pulse rounded-2xl bg-ink/5" />
          <div className="h-12 w-56 animate-pulse rounded-full bg-ink/10" />
        </div>
      </div>
    </div>
  );
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductLoader slug={slug} />
    </Suspense>
  );
}
