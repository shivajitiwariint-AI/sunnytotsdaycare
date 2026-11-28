import Link from "next/link";
import {
  IndianRupee, ShoppingBag, Sun, Mail, Users, Package, ArrowRight,
  TriangleAlert, Sparkles, Clock3, Bike,
} from "lucide-react";
import { getAdminOverview } from "@/lib/admin-data";
import { formatInr } from "@/data/products";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusPill from "@/components/admin/StatusPill";

// Dashboard reads live MySQL data on every request.
export const instant = false;

const TONES: Record<string, string> = {
  sun: "bg-sun-soft text-yellow-800",
  tang: "bg-tang-soft text-tang-dark",
  sky: "bg-sky-soft text-sky-dark",
  leaf: "bg-leaf-soft text-leaf-dark",
  grape: "bg-grape-soft text-grape-dark",
  berry: "bg-berry-soft text-berry-dark",
};

function StatCard({
  Icon,
  label,
  value,
  sub,
  tone,
  href,
}: {
  Icon: typeof Sun;
  label: string;
  value: string;
  sub?: string;
  tone: keyof typeof TONES;
  href?: string;
}) {
  const card = (
    <div className="group flex h-full flex-col rounded-3xl border border-ink/5 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${TONES[tone]}`}>
        <Icon size={21} strokeWidth={2} />
      </span>
      <p className="mt-3 text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">{label}</p>
      <p className="mt-1 font-lato text-2xl font-black leading-none tracking-tight text-ink">{value}</p>
      {sub && <p className="mt-1.5 text-[11px] font-semibold text-ink-soft">{sub}</p>}
    </div>
  );
  return href ? <Link href={href} className="block h-full">{card}</Link> : card;
}

export default async function AdminDashboardPage() {
  const data = await getAdminOverview();

  if (!data) {
    return (
      <div>
        <AdminPageHeader title="Dashboard" subtitle="Sunrise operations at a glance." />
        <div className="rounded-3xl border border-berry/30 bg-white p-6">
          <h2 className="flex items-center gap-2 font-lato text-lg font-black text-berry-dark">
            <TriangleAlert size={20} /> Can&apos;t reach MySQL
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            The admin panel expects the local XAMPP MySQL server on <code>127.0.0.1:3306</code> with the{" "}
            <code>fable_kindergarten</code> database. Start MySQL in the XAMPP control panel, then run{" "}
            <code>node scripts/seed-db.mjs</code> once to (re)create the tables.
          </p>
          <Link href="/admin/pages" className="mt-4 inline-flex items-center gap-2 font-lato text-xs font-black uppercase tracking-widest text-tang-dark hover:text-tang">
            Open the page editor instead <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  const maxRevenue = Math.max(...data.series.map((d) => d.revenue), 1);
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div>
      <AdminPageHeader
        title="Good morning, Sunrise"
        subtitle={today}
        action={
          <>
            <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-2xl border-2 border-night px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun">
              <Package size={15} /> New product
            </Link>
            <Link href="/admin/pages" className="inline-flex items-center gap-2 rounded-2xl bg-tang px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:bg-tang-dark">
              <Sparkles size={15} /> Edit pages
            </Link>
          </>
        }
      />

      {/* ── stat cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
        <StatCard Icon={IndianRupee} label="Revenue" value={formatInr(data.revenue)} sub={`${formatInr(data.todayRevenue)} today`} tone="tang" />
        <StatCard Icon={ShoppingBag} label="Orders" value={String(data.orders)} sub={`${data.active} in progress`} tone="sky" href="/admin/orders" />
        <StatCard Icon={Bike} label="Orders today" value={String(data.todayOrders)} sub="Since midnight" tone="leaf" href="/admin/orders" />
        <StatCard Icon={Mail} label="Enquiries" value={String(data.messages)} sub={`${data.unreadMessages} unread`} tone="berry" href="/admin/messages" />
        <StatCard Icon={Users} label="Subscribers" value={String(data.subscribers)} sub="Newsletter list" tone="grape" href="/admin/subscribers" />
        <StatCard Icon={Package} label="Products" value={String(data.products)} sub={data.lowStock > 0 ? `${data.lowStock} low in stock` : "Shelves stocked"} tone="sun" href="/admin/products" />
      </div>

      {/* ── chart + needs attention ─────────────────────────────── */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-handlee text-lg text-tang">Last 7 days</p>
              <h2 className="font-lato text-xl font-black text-ink">Revenue &amp; orders</h2>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-ink-soft">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-tang" /> Revenue</span>
              <span className="flex items-center gap-1.5"><Clock3 size={12} /> Demand</span>
            </div>
          </div>
          <div className="mt-6 flex h-44 items-end gap-2 sm:h-52 sm:gap-4">
            {data.series.map((point) => {
              const height = Math.max(6, Math.round((point.revenue / maxRevenue) * 100));
              return (
                <div key={point.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[10px] font-bold tabular-nums text-ink-soft">
                    {point.revenue > 0 ? formatInr(point.revenue) : "—"}
                  </span>
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-tang via-tang/80 to-sun"
                    style={{ height: `${height}%` }}
                    title={`${point.label} — ${formatInr(point.revenue)} across ${point.orders} order(s)`}
                  />
                  <span className="text-[10px] font-black uppercase tracking-widest text-ink-soft">{point.label}</span>
                  <span className="-mt-1 text-[9px] font-bold tabular-nums text-ink/40">{point.orders} ord</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* needs attention */}
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-ink/5 bg-night p-5 text-cream shadow-sm">
            <p className="flex items-center gap-2 font-handlee text-lg text-sun"><TriangleAlert size={16} /> Needs attention</p>
            {data.lowStockProducts.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-cream/70">Every product has healthy stock. Lovely.</p>
            ) : (
              <ul className="mt-3 divide-y divide-white/10 text-xs">
                {data.lowStockProducts.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="truncate font-semibold text-cream/90">{product.name}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${product.stock === 0 ? "bg-berry text-white" : "bg-sun text-night"}`}>
                      {product.stock === 0 ? "OUT" : `${product.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/products" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-sun hover:text-white">
              Manage products <ArrowRight size={12} />
            </Link>
          </div>

          <div className="flex-1 rounded-3xl border border-ink/5 bg-white p-5 shadow-sm">
            <p className="font-handlee text-lg text-tang">Best sellers</p>
            {data.topProducts.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">No sales yet — the first order will chart here.</p>
            ) : (
              <ol className="mt-3 space-y-2 text-xs">
                {data.topProducts.map((product, i) => (
                  <li key={product.name} className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cream font-lato text-[10px] font-black text-ink">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink">{product.name}</span>
                    <span className="shrink-0 font-black tabular-nums text-tang-dark">{product.qty}×</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* ── recent orders ─────────────────────────────────────── */}
      <div className="mt-6 rounded-3xl border border-ink/5 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 px-6 py-4">
          <h2 className="font-lato text-lg font-black text-ink">Latest orders</h2>
          <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-tang-dark hover:text-tang">
            All orders <ArrowRight size={13} />
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-ink-soft">No orders yet — when a parent checks out, it lands here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3 text-center">Items</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-cream/60">
                    <td className="px-6 py-3">
                      <Link href={`/admin/orders/${order.id}`} className="font-lato font-black text-tang-dark hover:text-tang">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block font-bold text-ink">{order.customerName}</span>
                      <span className="text-[11px] font-semibold text-ink-soft">+91 {order.customerPhone}</span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold tabular-nums text-ink">{order.items}</td>
                    <td className="px-4 py-3 text-right font-lato font-black tabular-nums text-ink">{formatInr(order.total)}</td>
                    <td className="px-4 py-3"><StatusPill status={order.status} /></td>
                    <td className="px-6 py-3 text-right text-xs font-semibold text-ink-soft">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── latest enquiries ──────────────────────────────────── */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-lato text-lg font-black text-ink">Latest enquiries</h2>
            <Link href="/admin/messages" className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-tang-dark hover:text-tang">
              Inbox <ArrowRight size={13} />
            </Link>
          </div>
          {data.recentMessages.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">No enquiries yet — the contact form feeds this list.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/5">
              {data.recentMessages.map((message) => (
                <li key={message.id} className="flex items-start gap-3 py-3">
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-berry-soft text-[11px] font-black text-berry-dark">
                    {message.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-xs font-black text-ink">{message.name}</span>
                      <StatusPill status={message.status} />
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] font-bold uppercase tracking-widest text-tang-dark">{message.subject}</span>
                    <span className="mt-1 line-clamp-2 text-xs leading-snug text-ink-soft">{message.message}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="overflow-hidden rounded-3xl bg-night p-6 text-cream shadow-sm">
          <p className="font-handlee text-lg text-sun">Quick actions</p>
          <div className="mt-4 grid gap-2">
            {[
              { href: "/admin/pages", title: "Edit the admissions page copy", note: "Bilingual — every page on the site" },
              { href: "/admin/blog", title: "Write a parenting-tips article", note: "Shows on /blog and the home page" },
              { href: "/admin/fees", title: "Update fees for 2026–27", note: "Tuition, transport, uniform & discount" },
              { href: "/admin/settings", title: "Turn on the announcement ribbon", note: "Announce admissions seasonwide" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:border-sun/40 hover:bg-white/10">
                <span>
                  <span className="block text-xs font-black text-white">{item.title}</span>
                  <span className="mt-0.5 block text-[10px] font-semibold text-cream/55">{item.note}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-sun transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
