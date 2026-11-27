"use client";

import { useState } from "react";
import PostCard from "@/components/PostCard";
import type { PostCategory } from "@/data/site";
import type { BlogPost } from "@/lib/blog";
import { useLanguage } from "@/lib/i18n";

const FILTERS: Array<"All" | PostCategory> = ["All", "News", "Parenting Tips", "Recipes"];

/** Client-side category filter for the blog index. */
export default function BlogGrid({ posts }: { posts: BlogPost[] }) {
  const { t } = useLanguage();
  const [category, setCategory] = useState<"All" | PostCategory>("All");
  const filtered = category === "All" ? posts : posts.filter((p) => p.category === category);

  const filterLabel = (f: "All" | PostCategory): string => {
    if (f === "All") return t.blog.filterAll;
    if (f === "News") return t.blog.filterNews;
    if (f === "Parenting Tips") return t.blog.filterTips;
    return t.blog.filterRecipes;
  };

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.blog.title}>
        {FILTERS.map((f) => {
          const active = f === category;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setCategory(f)}
              aria-pressed={active}
              className={`rounded-full px-5 py-2.5 font-lato text-xs font-black uppercase tracking-widest transition-all ${
                active
                  ? "scale-105 bg-tang text-white shadow-lg shadow-tang/30"
                  : "bg-cream text-ink-soft ring-1 ring-ink/10 hover:bg-tang-soft hover:text-tang-dark"
              }`}
            >
              {filterLabel(f)}
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center text-sm font-semibold text-ink-soft">{t.blog.emptyCategory}</p>
      )}
    </>
  );
}
