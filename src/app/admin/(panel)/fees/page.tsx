import type { Metadata } from "next";
import { getAdminSettings } from "@/lib/content";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import FeesForm from "@/components/admin/FeesForm";

export const instant = false;
export const metadata: Metadata = { title: "Fees" };

export default async function AdminFeesPage() {
  const settings = await getAdminSettings();

  return (
    <div>
      <AdminPageHeader
        title="Fees"
        subtitle="2026–27 fee structure — tuition per class, admission, transport, uniform and the sibling discount."
      />
      <FeesForm initial={settings} />
    </div>
  );
}
