import type { Metadata } from "next";
import HomeContent from "@/components/HomeContent";
import { getPublicPosts } from "@/lib/blog";
import { getSiteSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `${settings.name} — Children Kindergarten & Daycare in Bengaluru`,
    description: settings.seo.description,
  };
}

export default async function Home() {
  const posts = await getPublicPosts();
  return <HomeContent posts={posts} />;
}
