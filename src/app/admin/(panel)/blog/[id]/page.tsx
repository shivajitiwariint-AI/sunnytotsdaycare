import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminPost } from "@/lib/blog";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import BlogPostForm from "@/components/admin/BlogPostForm";

export const instant = false;
export const metadata: Metadata = { title: "Edit Article" };

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const post = await getAdminPost(id);
  if (!post) notFound();

  return (
    <div>
      <AdminPageHeader title={`Edit · ${post.titleEn}`} subtitle={`/blog/${post.slug}`} />
      <BlogPostForm post={post} />
    </div>
  );
}
