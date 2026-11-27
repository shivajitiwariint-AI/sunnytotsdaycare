"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Save, PenLine, Image as ImageIcon, Eye } from "lucide-react";
import { saveBlogPostAction, type ActionState } from "@/app/admin/actions";
import { slugify } from "@/lib/slug";
import { IMAGE_OPTIONS } from "@/data/images";
import type { BlogPost } from "@/lib/blog";

const INITIAL: ActionState = { ok: true, message: "" };

const field =
  "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm font-semibold outline-none ring-tang/40 transition placeholder:text-ink/35 focus:border-tang focus:ring-4";
const label = "mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft";

export default function BlogPostForm({ post }: { post?: BlogPost }) {
  const isEdit = Boolean(post);
  const [state, formAction, pending] = useActionState(saveBlogPostAction, INITIAL);

  const [values, setValues] = useState({
    slug: post?.slug ?? "",
    titleEn: post?.titleEn ?? "",
    titleHi: post?.titleHi ?? "",
    category: post?.category ?? "News",
    image: post?.image ?? "/images/classroom.jpg",
    date: post?.date ?? "",
    readTime: post?.readTime ?? "4 min read",
    excerptEn: post?.excerptEn ?? "",
    excerptHi: post?.excerptHi ?? "",
    bodyEn: post?.bodyEn.join("\n\n") ?? "",
    bodyHi: post?.bodyHi.join("\n\n") ?? "",
    published: post?.published ?? true,
  });
  const slugTouched = useRef(Boolean(post?.slug));

  const set = (key: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
      setValues((prev) => {
        const next = { ...prev, [key]: value } as typeof prev;
        if (key === "titleEn" && !slugTouched.current) next.slug = slugify(String(value));
        return next;
      });
      if (key === "slug") slugTouched.current = true;
    };

  const imageValid = values.image.startsWith("/images/") || values.image.startsWith("http");

  return (
    <form action={formAction} className="grid items-start gap-6 lg:grid-cols-3">
      {post?.id && <input type="hidden" name="id" value={post.id} />}

      {/* ── article copy ─────────────────────────────────────── */}
      <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm lg:col-span-2">
        <p className="flex items-center gap-2 font-handlee text-lg text-tang"><PenLine size={17} /> The story</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Title (English) *</span>
            <input name="titleEn" value={values.titleEn} onChange={set("titleEn")} required maxLength={220} className={field} placeholder="7 Signs Your Child Is Ready for Kindergarten" />
          </label>
          <label className="block">
            <span className={label}>Title (हिन्दी) *</span>
            <input name="titleHi" value={values.titleHi} onChange={set("titleHi")} required maxLength={220} className={field} placeholder="7 संकेत कि आपका बच्चा किंडरगार्टन के लिए तैयार है" />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Excerpt (English) *</span>
            <textarea name="excerptEn" value={values.excerptEn} onChange={set("excerptEn")} required rows={2} className={field} />
          </label>
          <label className="block">
            <span className={label}>Excerpt (हिन्दी) *</span>
            <textarea name="excerptHi" value={values.excerptHi} onChange={set("excerptHi")} required rows={2} className={field} />
          </label>
        </div>

        <p className="mt-5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft">
          Separator: blank line = new paragraph
        </p>
        <label className="mt-2 block">
          <span className={label}>Body (English) *</span>
          <textarea name="bodyEn" value={values.bodyEn} onChange={set("bodyEn")} required rows={12} className={`${field} font-sans leading-relaxed`} placeholder={"First paragraph…\n\nSecond paragraph…"} />
        </label>
        <label className="mt-4 block">
          <span className={label}>Body (हिन्दी) *</span>
          <textarea name="bodyHi" value={values.bodyHi} onChange={set("bodyHi")} required rows={12} className={`${field} leading-relaxed`} placeholder={"पहला पैराग्राफ…\n\nदूसरा पैराग्राफ…"} />
        </label>
      </div>

      {/* ── publishing controls ─────────────────────────────── */}
      <div className="flex flex-col gap-6">
        <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
          <p className="flex items-center gap-2 font-handlee text-lg text-tang"><ImageIcon size={17} /> Photo</p>
          {imageValid && (
            <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={values.image} alt="Article preview" className="h-full w-full object-cover" />
            </div>
          )}
          <label className="mt-3 block">
            <span className={label}>Image path *</span>
            <input name="image" value={values.image} onChange={set("image")} required list="fable-blog-images" className={field} />
            <datalist id="fable-blog-images">
              {IMAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </datalist>
          </label>
        </div>

        <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
          <p className="font-handlee text-lg text-tang">Publishing</p>
          <label className="mt-3 block">
            <span className={label}>Slug * <span className="normal-case text-ink/40">— /blog/…</span></span>
            <input name="slug" value={values.slug} onChange={set("slug")} required maxLength={120} className={`${field} font-mono`} placeholder="ready-for-kindergarten" />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <label className="block">
              <span className={label}>Date label</span>
              <input name="date" value={values.date} onChange={set("date")} maxLength={60} className={field} placeholder="Oct 28, 2026" />
            </label>
            <label className="block">
              <span className={label}>Read time</span>
              <input name="readTime" value={values.readTime} onChange={set("readTime")} maxLength={40} className={field} placeholder="6 min read" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className={label}>Category *</span>
            <select name="category" value={values.category} onChange={set("category")} className={field}>
              <option value="News">News</option>
              <option value="Parenting Tips">Parenting Tips</option>
              <option value="Recipes">Recipes</option>
            </select>
          </label>

          <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-cream/60 px-4 py-3">
            <span>
              <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-ink"><Eye size={13} /> Published</span>
              <span className="mt-0.5 block text-[10px] font-semibold text-ink-soft">Visible on the live blog</span>
            </span>
            <input type="checkbox" name="published" checked={values.published} onChange={set("published")} className="h-6 w-6 accent-tang" />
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
          {pending ? "Saving…" : isEdit ? "Save article" : "Publish article"}
        </button>
        <Link href="/admin/blog" className="rounded-2xl border border-ink/15 px-6 py-4 font-lato text-xs font-black uppercase tracking-[0.18em] text-ink-soft transition-colors hover:bg-cream">
          Cancel
        </Link>
      </div>
    </form>
  );
}
