import type { Metadata } from "next";
import { Suspense } from "react";
import ShopContent from "@/components/ShopContent";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop — Books, Blocks & Tiny Treasures",
  description:
    "The Fable Kindergarten shop in Koramangala, Bengaluru: wooden trains, building blocks, paint sets, sipper bottles and backpacks. Cash/UPI on delivery, free delivery above ₹999.",
};

async function ShopLoader() {
  const products = await getProducts();
  return <ShopContent products={products} />;
}

function ShopSkeleton() {
  return (
    <div className="bg-paper py-12" aria-hidden="true">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-8 h-6 w-2/3 max-w-xl animate-pulse rounded-full bg-ink/10" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-3xl bg-ink/5" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopLoader />
    </Suspense>
  );
}
