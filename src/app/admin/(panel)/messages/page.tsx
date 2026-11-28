import { Mail, Phone, Inbox, Trash2, TriangleAlert, CheckCheck, Reply, ShieldCheck } from "lucide-react";
import { getAdminMessages } from "@/lib/admin-data";
import { setMessageStatusAction, deleteMessageAction } from "@/app/admin/actions";
import { isPrerenderAbort } from "@/lib/prerender";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusPill from "@/components/admin/StatusPill";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

export const instant = false;

const TABS = ["all", "new", "read", "replied"] as const;

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status = "all" } = await searchParams;

  let messages: Awaited<ReturnType<typeof getAdminMessages>> = [];
  let dbError = false;
  try {
    messages = await getAdminMessages(status);
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] messages list failed →", error);
    dbError = true;
  }

  const newCount = status === "new" ? messages.length : undefined;

  return (
    <div>
      <AdminPageHeader
        title="Enquiries"
        subtitle="Every message from the contact page — tour requests, admissions and questions."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = tab === status;
          return (
            <a
              key={tab}
              href={tab === "all" ? "/admin/messages" : `/admin/messages?status=${tab}`}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-4 py-2 font-lato text-[10px] font-black uppercase tracking-widest transition-all ${
                active ? "bg-tang text-white shadow-md shadow-tang/30" : "bg-white text-ink-soft ring-1 ring-ink/10 hover:bg-tang-soft hover:text-tang-dark"
              }`}
            >
              {tab}{tab === "new" && newCount !== undefined ? ` (${newCount})` : ""}
            </a>
          );
        })}
      </div>

      {dbError ? (
        <div className="rounded-3xl border border-berry/30 bg-white p-6 text-sm text-ink-soft">
          <p className="flex items-center gap-2 font-lato font-black text-berry-dark"><TriangleAlert size={18} /> Can&apos;t load enquiries</p>
          <p className="mt-1">Start MySQL in XAMPP and reload this page.</p>
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-3xl border border-ink/5 bg-white px-6 py-14 text-center shadow-sm">
          <Inbox size={38} className="mx-auto text-ink/20" />
          <p className="mt-3 font-lato font-black text-ink">Inbox zero</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">No enquiries in this view. The contact form feeds this list.</p>
        </div>
      ) : (
        <ul className="grid gap-4">
          {messages.map((message) => (
            <li key={message.id} className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-sm">
              <div className="grid gap-0 md:grid-cols-[1fr_auto]">
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tang-soft font-lato text-xs font-black text-tang-dark">
                      {message.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="font-lato text-sm font-black leading-none text-ink">{message.name}</p>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-tang-dark">{message.subject}{message.classInterested ? ` · ${message.classInterested}` : ""}</p>
                    </div>
                    <span className="ml-auto flex items-center gap-2">
                      <StatusPill status={message.status} />
                      <span className="text-[10px] font-bold text-ink/40">
                        {new Date(message.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink">{message.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-ink-soft">
                    <a href={`mailto:${message.email}`} className="flex items-center gap-1.5 hover:text-tang-dark"><Mail size={13} /> {message.email}</a>
                    {message.phone && <a href={`tel:${message.phone}`} className="flex items-center gap-1.5 hover:text-tang-dark"><Phone size={13} /> {message.phone}</a>}
                  </div>
                </div>
                <div className="flex flex-row items-center justify-end gap-2 border-t border-ink/5 bg-cream/50 p-4 md:flex-col md:border-l md:border-t-0">
                  {message.status !== "read" && (
                    <form action={setMessageStatusAction}>
                      <input type="hidden" name="id" value={message.id} />
                      <input type="hidden" name="status" value="read" />
                      <button type="submit" title="Mark as read" className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-white text-ink-soft transition-all hover:border-sky hover:bg-sky-soft hover:text-sky-dark">
                        <CheckCheck size={18} />
                      </button>
                    </form>
                  )}
                  {message.status !== "replied" && (
                    <form action={setMessageStatusAction}>
                      <input type="hidden" name="id" value={message.id} />
                      <input type="hidden" name="status" value="replied" />
                      <button type="submit" title="Mark as replied" className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-white text-ink-soft transition-all hover:border-leaf hover:bg-leaf-soft hover:text-leaf-dark">
                        <Reply size={18} />
                      </button>
                    </form>
                  )}
                  {message.status !== "new" && (
                    <form action={setMessageStatusAction}>
                      <input type="hidden" name="id" value={message.id} />
                      <input type="hidden" name="status" value="new" />
                      <button type="submit" title="Mark as unread" className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-white text-ink-soft transition-all hover:border-tang hover:bg-tang-soft hover:text-tang-dark">
                        <ShieldCheck size={18} />
                      </button>
                    </form>
                  )}
                  <form action={deleteMessageAction}>
                    <input type="hidden" name="id" value={message.id} />
                    <ConfirmSubmit
                      message={`Delete the enquiry from ${message.name}?`}
                      ariaLabel="Delete enquiry"
                      className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-white text-ink-soft transition-all hover:border-berry hover:bg-berry-soft hover:text-berry-dark"
                    >
                      <Trash2 size={18} />
                    </ConfirmSubmit>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
