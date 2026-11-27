"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Save, FlaskConical, Image as ImageIcon } from "lucide-react";
import { saveProductAction, type ActionState } from "@/app/admin/actions";
import { slugify } from "@/lib/slug";
import { IMAGE_OPTIONS } from "@/data/images";
import type { ProductCategory } from "@/data/products";
import type { AdminProduct } from "@/lib/admin-data";

const INITIAL: ActionState = { ok: true, message: "" };

const field =
  "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm font-semibold outline-none ring-tang/40 transition placeholder:text-ink/35 focus:border-tang focus:ring-4";
const label = "mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft";

export default function ProductForm({ product }: { product?: AdminProduct }) {
  const isEdit = Boolean(product);
  const [state, formAction, pending] = useActionState(saveProductAction, INITIAL);

  const [values, setValues] = useState({
    slug: product?.slug ?? "",
    nameEn: product?.nameEn ?? "",
    nameHi: product?.nameHi ?? "",
    descriptionEn: product?.descriptionEn ?? "",
    descriptionHi: product?.descriptionHi ?? "",
    category: product?.category ?? ("play" as ProductCategory),
    priceInr: product?.priceInr?.toString() ?? "",
    stock: product?.stock?.toString() ?? "50",
    image: product?.image ?? "/images/hero-play.jpg",
    badgeEn: product?.badgeEn ?? "",
    badgeHi: product?.badgeHi ?? "",
  });
  const slugTouched = useRef(Boolean(product?.slug));

  const set = (key: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setValues((prev) => {
        const next = { ...prev, [key]: value };
        if (key === "nameEn" && !slugTouched.current) next.slug = slugify(value);
        return next;
      });
      if (key === "slug") slugTouched.current = true;
    };

  const imageValid = values.image.startsWith("/images/") || values.image.startsWith("http");

  return (
    <form action={formAction} className="grid items-start gap-6 lg:grid-cols-3">
      {product?.id && <input type="hidden" name="id" value={product.id} />}

      {/* ── copy ─────────────────────────────────────────────── */}
      <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm lg:col-span-2">
        <p className="flex items-center gap-2 font-handlee text-lg text-tang"><FlaskConical size={17} /> Bilingual copy</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Name (English) *</span>
            <input name="nameEn" value={values.nameEn} onChange={set("nameEn")} required maxLength={160} className={field} placeholder="Wooden Train Set" />
          </label>
          <label className="block">
            <span className={label}>Name (हिन्दी) *</span>
            <input name="nameHi" value={values.nameHi} onChange={set("nameHi")} required maxLength={160} className={field} placeholder="लकड़ी की ट्रेन" />
          </label>
        </div>

        <label className="mt-4 block">
          <span className={label}>Description (English) * <span className="normal-case text-ink/40">— max 255 chars</span></span>
          <textarea name="descriptionEn" value={values.descriptionEn} onChange={set("descriptionEn")} required maxLength={255} rows={2} className={field} placeholder="Chunky lacquered engines and wagons for little hands." />
        </label>
        <label className="mt-4 block">
          <span className={label}>Description (हिन्दी) *</span>
          <textarea name="descriptionHi" value={values.descriptionHi} onChange={set("descriptionHi")} required maxLength={255} rows={2} className={field} placeholder="छोटी हथेलियों के लिए रंगीन लकड़ी की ट्रेन।" />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Badge (English) <span className="normal-case text-ink/40">— optional</span></span>
            <input name="badgeEn" value={values.badgeEn} onChange={set("badgeEn")} maxLength={60} className={field} placeholder="Best Seller" />
          </label>
          <label className="block">
            <span className={label}>Badge (हिन्दी)</span>
            <input name="badgeHi" value={values.badgeHi} onChange={set("badgeHi")} maxLength={60} className={field} placeholder="बेस्ट सेलर" />
          </label>
        </div>
      </div>

      {/* ── catalogue controls ───────────────────────────────── */}
      <div className="flex flex-col gap-6">
        <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
          <p className="flex items-center gap-2 font-handlee text-lg text-tang"><ImageIcon size={17} /> Photo</p>
          {imageValid && (
            <div className="relative mt-3 aspect-[4/3] overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={values.image} alt="Product preview" className="h-full w-full object-cover" />
            </div>
          )}
          <label className="mt-3 block">
            <span className={label}>Image path *</span>
            <input name="image" value={values.image} onChange={set("image")} required list="fable-images" className={field} />
            <datalist id="fable-images">
              {IMAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </datalist>
            <span className="mt-1 block text-[10px] font-semibold text-ink-soft">Pick from the list or paste any /images path.</span>
          </label>
        </div>

        <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
          <p className="font-handlee text-lg text-tang">Shelf details</p>
          <label className="mt-3 block">
            <span className={label}>Slug * <span className="normal-case text-ink/40">— /shop/…</span></span>
            <input name="slug" value={values.slug} onChange={set("slug")} required maxLength={80} className={`${field} font-mono`} placeholder="wooden-train-set" />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <label className="block">
              <span className={label}>Price (₹) *</span>
              <input name="priceInr" type="number" min={1} step="0.01" value={values.priceInr} onChange={set("priceInr")} required className={field} placeholder="1299" />
            </label>
            <label className="block">
              <span className={label}>Stock *</span>
              <input name="stock" type="number" min={0} step="1" value={values.stock} onChange={set("stock")} required className={field} />
            </label>
          </div>
          <label className="mt-4 block">
            <span className={label}>Category *</span>
            <select name="category" value={values.category} onChange={set("category")} required className={field}>
              <option value="play">Play &amp; Playsets</option>
              <option value="learn">Learn &amp; Read</option>
              <option value="mealtime">Mealtime</option>
              <option value="wear">Wearables</option>
            </select>
          </label>
        </div>
      </div>

      {/* ── footer ───────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 lg:col-span-3">
        {!state.ok && (
          <p role="alert" className="rounded-2xl border border-berry/30 bg-berry-soft px-4 py-3 text-xs font-bold text-berry-dark">{state.message}</p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-2xl bg-tang px-6 py-4 font-lato text-xs font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          {pending ? "Saving…" : isEdit ? "Save product" : "Create product"}
        </button>
        <Link href="/admin/products" className="rounded-2xl border border-ink/15 px-6 py-4 font-lato text-xs font-black uppercase tracking-[0.18em] text-ink-soft transition-colors hover:bg-cream">
          Cancel
        </Link>
      </div>
    </form>
  );
}
