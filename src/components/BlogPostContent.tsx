"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Tag } from "lucide-react";
import type { BlogPost } from "@/lib/blog";
import { useLanguage } from "@/lib/i18n";

const CATEGORY_CHIP: Record<string, string> = {
  News: "bg-tang-soft text-tang-dark",
  "Parenting Tips": "bg-sky-soft text-sky-dark",
  Recipes: "bg-leaf-soft text-leaf-dark",
};

export default function BlogPostContent({
  post,
  prev,
  next,
}: {
  post: BlogPost;
  prev: BlogPost;
  next: BlogPost;
}) {
  const { lang, t } = useLanguage();
  const hi = lang === "hi";
  const title = hi ? post.titleHi : post.titleEn;
  const body = hi ? post.bodyHi : post.bodyEn;
  const prevTitle = hi ? prev.titleHi : prev.titleEn;
  const nextTitle = hi ? next.titleHi : next.titleEn;

  return (
    <article className="bg-paper">
      {/* hero */}
      <div className="relative h-64 w-full sm:h-96">
        <Image src={post.image} alt={title} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/30 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-4xl px-4 pb-6 sm:px-6">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${CATEGORY_CHIP[post.category]}`}>
            <Tag size={11} /> {t.news.categoryLabel[post.category] ?? post.category}
          </span>
          <h1 className="mt-2 font-lato text-2xl font-black leading-tight text-white sm:text-4xl">{title}</h1>
        </div>
      </div>

      {/* body */}
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-ink/10 pb-5 text-xs font-bold text-ink-soft">
          <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {post.date}</span>
          <span className="flex items-center gap-1.5"><Clock3 size={14} /> {post.readTime}</span>
          <Link href="/blog" className="ml-auto flex items-center gap-1.5 text-tang-dark hover:text-tang">
            <ArrowLeft size={14} /> {t.blog.allArticles}
          </Link>
        </div>

        <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink">
          {body.map((paragraph, i) => (
            <p key={i} className={i === 0 ? "dropcap" : undefined}>{paragraph}</p>
          ))}
        </div>

        {/* prev / next */}
        <nav aria-label="More articles" className="mt-10 grid gap-4 border-t border-ink/10 pt-8 sm:grid-cols-2">
          <Link href={`/blog/${prev.slug}`} className="group rounded-2xl bg-cream p-5 ring-1 ring-ink/5 transition-all hover:bg-tang-soft">
            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-ink-soft">
              <ArrowLeft size={12} /> {t.blog.previous}
            </span>
            <span className="mt-2 block font-lato font-black leading-snug text-ink group-hover:text-tang-dark">{prevTitle}</span>
          </Link>
          <Link href={`/blog/${next.slug}`} className="group rounded-2xl bg-cream p-5 text-right ring-1 ring-ink/5 transition-all hover:bg-tang-soft">
            <span className="flex items-center justify-end gap-1 text-[10px] font-black uppercase tracking-widest text-ink-soft">
              {t.blog.next} <ArrowRight size={12} />
            </span>
            <span className="mt-2 block font-lato font-black leading-snug text-ink group-hover:text-tang-dark">{nextTitle}</span>
          </Link>
        </nav>
      </div>
    </article>
  );
}
