import type { Metadata } from "next";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import BlogPostForm from "@/components/admin/BlogPostForm";

export const instant = false;
export const metadata: Metadata = { title: "New Article" };

export default function NewBlogPostPage() {
  return (
    <div>
      <AdminPageHeader title="New article" subtitle="A new story for the Sunrise blog — in English and Hindi." />
      <BlogPostForm />
    </div>
  );
}
