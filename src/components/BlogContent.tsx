"use client";

import PageHeader from "@/components/PageHeader";
import BlogGrid from "@/components/BlogGrid";
import type { BlogPost } from "@/lib/blog";
import { useLanguage } from "@/lib/i18n";

export default function BlogContent({ posts }: { posts: BlogPost[] }) {
  const { t } = useLanguage();
  return (
    <>
      <PageHeader kicker={t.blog.kicker} title={t.blog.title} crumb={t.blog.crumb} />
      <section className="bg-paper py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <BlogGrid posts={posts} />
        </div>
      </section>
    </>
  );
}
