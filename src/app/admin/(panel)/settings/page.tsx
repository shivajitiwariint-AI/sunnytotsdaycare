import type { Metadata } from "next";
import { getAdminSettings } from "@/lib/content";
import { isPrerenderAbort } from "@/lib/prerender";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import SettingsForm from "@/components/admin/SettingsForm";

export const instant = false;
export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  let settings;
  try {
    settings = await getAdminSettings();
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] settings load failed →", error);
    throw error;
  }

  return (
    <div>
      <AdminPageHeader
        title="Settings"
        subtitle="Brand details, opening hours, the announcement ribbon, socials and SEO — applied instantly across the site."
      />
      <SettingsForm initial={settings} />
    </div>
  );
}
