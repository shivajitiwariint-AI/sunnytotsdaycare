import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Search, ShoppingBag, TriangleAlert } from "lucide-react";
import { getAdminOrders } from "@/lib/admin-data";
import { isPrerenderAbort } from "@/lib/prerender";
import { formatInr } from "@/data/products";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusPill from "@/components/admin/StatusPill";
import { ORDER_STATUSES } from "@/lib/admin-write";

export const instant = false;

const STATUS_TABS = ["all", ...ORDER_STATUSES] as const;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string; saved?: string }>;
}) {
  const { status = "all", q = "", page: pageParam, saved } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  let result: Awaited<ReturnType<typeof getAdminOrders>> | null = null;
  let dbError = false;
  try {
    result = await getAdminOrders({ status, q, page });
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] orders list failed →", error);
    dbError = true;
  }

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.perPage)) : 1;
  const baseParams = (p: number) => {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (q) params.set("q", q);
    params.set("page", String(p));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Orders"
        subtitle="Every shop order from the website — confirm, pack and hand over."
        action={
          <Link href="/shop" target="_blank" className="inline-flex items-center gap-2 rounded-2xl border-2 border-night px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun">
            <ShoppingBag size={15} /> View shop
          </Link>
        }
      />

      {saved && (
        <div className="mb-4 rounded-2xl border border-leaf/30 bg-leaf-soft px-4 py-3 text-sm font-bold text-leaf-dark">
          Order updated.
        </div>
      )}

      {/* ── filter bar ─────────────────────────────────────────── */}
      <form method="get" action="/admin/orders" className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" aria-hidden="true" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search order number, parent name or phone…"
            className="w-full rounded-2xl border border-ink/15 bg-white py-3 pl-10 pr-4 text-sm font-semibold outline-none ring-tang/40 transition placeholder:text-ink/35 focus:border-tang focus:ring-4"
          />
        </label>
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <button type="submit" className="rounded-2xl bg-night px-5 py-3 font-lato text-[11px] font-black uppercase tracking-widest text-sun transition-colors hover:bg-night-soft">
          Search
        </button>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = tab === status;
          const params = new URLSearchParams();
          if (tab !== "all") params.set("status", tab);
          if (q) params.set("q", q);
          return (
            <Link
              key={tab}
              href={`/admin/orders?${params.toString()}`}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-4 py-2 font-lato text-[10px] font-black uppercase tracking-widest transition-all ${
                active ? "bg-tang text-white shadow-md shadow-tang/30" : "bg-white text-ink-soft ring-1 ring-ink/10 hover:bg-tang-soft hover:text-tang-dark"
              }`}
            >
              {tab}
            </Link>
          );
        })}
      </div>

      {/* ── results ─────────────────────────────────────────────── */}
      {dbError && (
        <div className="rounded-3xl border border-berry/30 bg-white p-6 text-sm text-ink-soft">
          <p className="flex items-center gap-2 font-lato font-black text-berry-dark"><TriangleAlert size={18} /> Can&apos;t load orders</p>
          <p className="mt-1">Start MySQL in XAMPP and reload this page.</p>
        </div>
      )}

      {result && (
        <div className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 px-6 py-4">
            <p className="text-xs font-black uppercase tracking-widest text-ink-soft">
              {result.total} order{result.total === 1 ? "" : "s"}
              {status !== "all" && <> · <span className="text-tang-dark">{status}</span></>}
              {q && <> · “{q}”</>}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-ink/40">Page {result.page} of {totalPages}</p>
          </div>

          {result.list.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-ink-soft">No orders match. Try clearing the search or filter.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
                  <tr>
                    <th className="px-6 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3 text-center">Items</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Placed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {result.list.map((order) => (
                    <tr key={order.id} className="group transition-colors hover:bg-cream/60">
                      <td className="px-6 py-3.5">
                        <Link href={`/admin/orders/${order.id}`} className="flex items-center gap-1.5 font-lato font-black text-tang-dark group-hover:text-tang">
                          {order.orderNumber} <ArrowRight size={13} className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="block font-bold text-ink">{order.customerName}</span>
                        <span className="text-[11px] font-semibold text-ink-soft">+91 {order.customerPhone}</span>
                      </td>
                      <td className="max-w-48 truncate px-4 py-3.5 text-xs text-ink-soft">{order.address}</td>
                      <td className="px-4 py-3.5 text-center font-bold tabular-nums">{order.items}</td>
                      <td className="px-4 py-3.5 text-right font-lato font-black tabular-nums">{formatInr(order.total)}</td>
                      <td className="px-4 py-3.5"><StatusPill status={order.status} /></td>
                      <td className="px-6 py-3.5 text-right text-xs font-semibold text-ink-soft">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-ink/5 px-6 py-3">
              <Link
                href={baseParams(Math.max(1, result.page - 1))}
                aria-disabled={result.page <= 1}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black uppercase tracking-widest ${result.page <= 1 ? "pointer-events-none text-ink/25" : "text-ink-soft hover:bg-cream"}`}
              >
                <ChevronLeft size={15} /> Prev
              </Link>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 7).map((p) => (
                  <Link
                    key={p}
                    href={baseParams(p)}
                    aria-current={p === result.page ? "page" : undefined}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black ${p === result.page ? "bg-tang text-white" : "text-ink-soft hover:bg-cream"}`}
                  >
                    {p}
                  </Link>
                ))}
              </div>
              <Link
                href={baseParams(Math.min(totalPages, result.page + 1))}
                aria-disabled={result.page >= totalPages}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black uppercase tracking-widest ${result.page >= totalPages ? "pointer-events-none text-ink/25" : "text-ink-soft hover:bg-cream"}`}
              >
                Next <ChevronRight size={15} />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
