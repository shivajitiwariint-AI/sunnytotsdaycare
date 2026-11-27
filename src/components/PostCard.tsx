"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import type { PostCategory } from "@/data/site";
import type { BlogPost } from "@/lib/blog";
import { useLanguage } from "@/lib/i18n";

const CATEGORY_CHIP: Record<PostCategory, string> = {
  News: "bg-tang-soft text-tang-dark",
  "Parenting Tips": "bg-sky-soft text-sky-dark",
  Recipes: "bg-leaf-soft text-leaf-dark",
};

type Props = { post: BlogPost };

/** Shared blog card used on the home page and the blog index. */
export default function PostCard({ post }: Props) {
  const { lang, t } = useLanguage();
  const title = lang === "hi" ? post.titleHi : post.titleEn;
  const excerpt = lang === "hi" ? post.excerptHi : post.excerptEn;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden" tabIndex={-1} aria-hidden="true">
        <Image
          src={post.image}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest backdrop-blur ${CATEGORY_CHIP[post.category]}`}>
          {t.news.categoryLabel[post.category] ?? post.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-4 text-[11px] font-bold text-ink-soft">
          <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {post.date}</span>
          <span className="flex items-center gap-1.5"><Clock3 size={13} /> {post.readTime}</span>
        </div>
        <h3 className="font-lato text-xl font-black leading-snug text-ink transition-colors group-hover:text-tang-dark">
          <Link href={`/blog/${post.slug}`}>{title}</Link>
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{excerpt}</p>
        <Link href={`/blog/${post.slug}`} className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[11px] font-black uppercase tracking-widest text-tang-dark transition-all hover:gap-3">
          {t.blog.readArticle} <ArrowRight size={14} strokeWidth={2.6} />
        </Link>
      </div>
    </article>
  );
}
