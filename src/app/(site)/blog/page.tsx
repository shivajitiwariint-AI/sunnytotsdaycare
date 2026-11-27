import type { Metadata } from "next";
import BlogContent from "@/components/BlogContent";
import { getPublicPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog — Stories From Our Classrooms",
  description:
    "Parenting tips, in-class stories, healthy lunchbox ideas and kindergarten wisdom from the teachers at Fable Children Kindergarten, Koramangala, Bengaluru.",
};

export default async function BlogPage() {
  const posts = await getPublicPosts();
  return <BlogContent posts={posts} />;
}
