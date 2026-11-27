import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostContent from "@/components/BlogPostContent";
import { getPublicPosts } from "@/lib/blog";

// Articles come from the CMS; render at request time.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPublicPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return { title: post.titleEn, description: post.excerptEn };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const posts = await getPublicPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const post = posts[index];
  const prev = posts[(index - 1 + posts.length) % posts.length];
  const next = posts[(index + 1) % posts.length];

  return <BlogPostContent post={post} prev={prev} next={next} />;
}
