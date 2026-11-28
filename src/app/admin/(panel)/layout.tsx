import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminBadges } from "@/lib/admin-data";
import { isPrerenderAbort } from "@/lib/prerender";
import AdminShell from "@/components/admin/AdminShell";

// The panel guard reads the session cookie; render at request time.
export const instant = false;

export const metadata = { title: "Admin" };

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  await connection(); // opt out of prerendering before any Date.now() / cookie access
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let badges = { orders: 0, messages: 0 };
  try {
    badges = await getAdminBadges();
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] badges failed →", error);
  }

  return (
    <AdminShell email={session.email} badges={badges}>
      {children}
    </AdminShell>
  );
}
