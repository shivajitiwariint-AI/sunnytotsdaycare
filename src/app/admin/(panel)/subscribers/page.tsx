import { Trash2, Users, TriangleAlert, Mail } from "lucide-react";
import { getAdminSubscribers } from "@/lib/admin-data";
import { deleteSubscriberAction } from "@/app/admin/actions";
import { isPrerenderAbort } from "@/lib/prerender";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import DownloadSubscribersButton from "@/components/admin/DownloadSubscribersButton";

export const instant = false;

export default async function AdminSubscribersPage() {
  let subscribers: Awaited<ReturnType<typeof getAdminSubscribers>> = [];
  let dbError = false;
  try {
    subscribers = await getAdminSubscribers();
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] subscribers list failed →", error);
    dbError = true;
  }

  return (
    <div>
      <AdminPageHeader
        title="Subscribers"
        subtitle="Parents who signed up for the Sunrise newsletter."
        action={<DownloadSubscribersButton subscribers={subscribers.map((s) => s.email)} />}
      />

      {dbError ? (
        <div className="rounded-3xl border border-berry/30 bg-white p-6 text-sm text-ink-soft">
          <p className="flex items-center gap-2 font-lato font-black text-berry-dark"><TriangleAlert size={18} /> Can&apos;t load subscribers</p>
          <p className="mt-1">Start MySQL in XAMPP and reload this page.</p>
        </div>
      ) : (
        <>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-ink-soft ring-1 ring-ink/10">
            <Users size={14} className="text-tang-dark" /> {subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"}
          </p>
          <div className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-sm">
            {subscribers.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-ink-soft">No subscribers yet — the newsletter form on the home page feeds this list.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
                    <tr>
                      <th className="px-6 py-3">Email</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/5">
                    {subscribers.map((subscriber) => (
                      <tr key={subscriber.id} className="transition-colors hover:bg-cream/60">
                        <td className="px-6 py-3.5">
                          <a href={`mailto:${subscriber.email}`} className="flex items-center gap-2 font-semibold text-ink hover:text-tang-dark">
                            <Mail size={14} className="text-tang" /> {subscriber.email}
                          </a>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-ink-soft">
                          {new Date(subscriber.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-6 py-3.5">
                          <form action={deleteSubscriberAction} className="flex justify-end">
                            <input type="hidden" name="id" value={subscriber.id} />
                            <ConfirmSubmit
                              message={`Remove ${subscriber.email} from the list?`}
                              ariaLabel={`Delete ${subscriber.email}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 text-ink-soft transition-all hover:border-berry hover:bg-berry-soft hover:text-berry-dark"
                            >
                              <Trash2 size={16} />
                            </ConfirmSubmit>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
