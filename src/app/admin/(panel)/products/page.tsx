import Image from "next/image";
import Link from "next/link";
import { Edit, Plus, Trash2, TriangleAlert, Package, Wallet } from "lucide-react";
import { listAdminProducts } from "@/lib/admin-data";
import { deleteProductAction } from "@/app/admin/actions";
import { isPrerenderAbort } from "@/lib/prerender";
import { formatInr } from "@/data/products";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

export const instant = false;

const CATEGORY_LABEL: Record<string, string> = {
  play: "Play & Playsets",
  learn: "Learn & Read",
  mealtime: "Mealtime",
  wear: "Wearables",
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; category?: string }>;
}) {
  const { saved, deleted, category } = await searchParams;

  let products: Awaited<ReturnType<typeof listAdminProducts>> = [];
  let dbError = false;
  try {
    products = await listAdminProducts();
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] products list failed →", error);
    dbError = true;
  }

  const visible = category ? products.filter((p) => p.category === category) : products;
  const inventoryValue = products.reduce((sum, p) => sum + p.priceInr * p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div>
      <AdminPageHeader
        title="Products"
        subtitle="The Sunrise shop catalogue — prices, stock, badges and bilingual copy."
        action={
          <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-2xl bg-tang px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:bg-tang-dark">
            <Plus size={16} strokeWidth={2.6} /> New product
          </Link>
        }
      />

      {(saved || deleted) && (
        <div className="mb-4 rounded-2xl border border-leaf/30 bg-leaf-soft px-4 py-3 text-sm font-bold text-leaf-dark">
          {saved ? "Product saved." : "Product deleted."}
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3 text-[11px] font-bold text-ink-soft">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10"><Package size={13} /> {products.length} products</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10"><Wallet size={13} /> Inventory worth {formatInr(inventoryValue)}</span>
        {lowStockCount > 0 && <span className="rounded-full bg-sun-soft px-3 py-1.5 text-yellow-800 ring-1 ring-sun/40">{lowStockCount} running low</span>}
        {outOfStockCount > 0 && <span className="rounded-full bg-berry-soft px-3 py-1.5 text-berry-dark ring-1 ring-berry/30">{outOfStockCount} out of stock</span>}

        <div className="ml-auto flex flex-wrap gap-1.5">
          {["all", "play", "learn", "mealtime", "wear"].map((tab) => {
            const active = (category ?? "all") === tab;
            return (
              <Link
                key={tab}
                href={tab === "all" ? "/admin/products" : `/admin/products?category=${tab}`}
                className={`rounded-full px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all ${active ? "bg-night text-sun" : "bg-white text-ink-soft ring-1 ring-ink/10 hover:bg-cream"}`}
              >
                {tab === "all" ? "All" : CATEGORY_LABEL[tab]}
              </Link>
            );
          })}
        </div>
      </div>

      {dbError && (
        <div className="rounded-3xl border border-berry/30 bg-white p-6 text-sm text-ink-soft">
          <p className="flex items-center gap-2 font-lato font-black text-berry-dark"><TriangleAlert size={18} /> Can&apos;t load products</p>
          <p className="mt-1">Start MySQL in XAMPP and reload this page.</p>
        </div>
      )}

      {!dbError && (
        <div className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-center">Stock</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {visible.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-cream/60">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
                          <Image src={product.image} alt={product.nameEn} fill sizes="56px" className="object-cover" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-bold leading-snug text-ink">{product.nameEn}</span>
                          <span className="block max-w-56 truncate text-[10px] font-semibold text-ink-soft">{product.nameHi}</span>
                          {(product.badgeEn || product.badgeHi) && (
                            <span className="mt-1 inline-flex rounded-full bg-sun-soft px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-yellow-800">
                              {product.badgeEn ?? product.badgeHi}
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-soft">/{product.slug}</td>
                    <td className="px-4 py-3 text-xs font-bold text-ink-soft">{CATEGORY_LABEL[product.category]}</td>
                    <td className="px-4 py-3 text-right font-lato font-black tabular-nums">{formatInr(product.priceInr)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex min-w-14 justify-center rounded-full px-2.5 py-1 text-[10px] font-black ${
                        product.stock === 0 ? "bg-berry-soft text-berry-dark" : product.stock <= 5 ? "bg-sun-soft text-yellow-800" : "bg-leaf-soft text-leaf-dark"
                      }`}>
                        {product.stock === 0 ? "OUT" : `${product.stock} units`}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/products/${product.id}`}
                          aria-label={`Edit ${product.nameEn}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 text-ink-soft transition-all hover:border-tang hover:bg-tang-soft hover:text-tang-dark"
                        >
                          <Edit size={16} />
                        </Link>
                        <form action={deleteProductAction}>
                          <input type="hidden" name="id" value={product.id} />
                          <ConfirmSubmit
                            message={`Delete “${product.nameEn}”? This cannot be undone.`}
                            ariaLabel={`Delete ${product.nameEn}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 text-ink-soft transition-all hover:border-berry hover:bg-berry-soft hover:text-berry-dark"
                          >
                            <Trash2 size={16} />
                          </ConfirmSubmit>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length === 0 && <p className="px-6 py-10 text-center text-sm text-ink-soft">No products in this category yet.</p>}
        </div>
      )}
    </div>
  );
}
