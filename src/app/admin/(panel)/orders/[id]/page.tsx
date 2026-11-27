import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft, Phone, MapPin, BadgeCheck, PackageCheck, ChefHat, CheckCircle2,
  XCircle, Clock, Tag, Receipt, StickyNote,
} from "lucide-react";
import { getAdminOrder } from "@/lib/admin-data";
import { updateOrderAction } from "@/app/admin/actions";
import { formatInr } from "@/data/products";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusPill from "@/components/admin/StatusPill";
import PrintButton from "@/components/admin/PrintButton";
import { ORDER_STATUSES } from "@/lib/admin-write";

export const instant = false;

const STEPS = [
  { key: "placed", label: "Placed", Icon: Clock },
  { key: "confirmed", label: "Confirmed", Icon: BadgeCheck },
  { key: "ready", label: "Ready for pickup / packing", Icon: PackageCheck },
  { key: "completed", label: "Delivered", Icon: CheckCircle2 },
] as const;

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id: idParam } = await params;
  const { saved } = await searchParams;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const order = await getAdminOrder(id);
  if (!order) notFound();

  const cancelled = order.status === "cancelled";
  const currentStep = cancelled ? -1 : STEPS.findIndex((step) => step.key === order.status);

  return (
    <div>
      <AdminPageHeader
        title={order.orderNumber}
        subtitle={`Placed ${new Date(order.createdAt).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}`}
        action={
          <>
            <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-2xl border border-ink/15 px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-ink-soft transition-colors hover:bg-cream">
              <ArrowLeft size={15} /> All orders
            </Link>
            <PrintButton label="Print slip" />
          </>
        }
      />

      {saved && (
        <div className="mb-4 rounded-2xl border border-leaf/30 bg-leaf-soft px-4 py-3 text-sm font-bold text-leaf-dark">
          Order updated — the customer timeline reflects the new status.
        </div>
      )}

      {/* ── status stepper ─────────────────────────────────────── */}
      <div className="mb-6 rounded-3xl border border-ink/5 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusPill status={order.status} />
          <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-ink-soft">
            <Receipt size={13} /> {order.items.length} line items · cash/UPI on delivery
          </span>
        </div>
        {cancelled ? (
          <p className="mt-4 flex items-center gap-2 rounded-2xl bg-berry-soft px-4 py-3 text-sm font-bold text-berry-dark">
            <XCircle size={18} /> This order was cancelled.
          </p>
        ) : (
          <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STEPS.map(({ key, label, Icon }, i) => {
              const done = i <= currentStep;
              const current = i === currentStep;
              return (
                <li
                  key={key}
                  aria-current={current ? "step" : undefined}
                  className={`relative flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-center transition-all ${
                    done ? "border-tang/30 bg-sun-soft/40" : "border-ink/10 bg-cream/40 opacity-60"
                  }`}
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full ${done ? "bg-tang text-white" : "bg-ink/10 text-ink/40"} ${current ? "ring-4 ring-tang/25" : ""}`}>
                    <Icon size={20} />
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest leading-tight text-ink">{label}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── items + totals ───────────────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-sm">
            <div className="border-b border-ink/5 px-6 py-4">
              <h2 className="font-lato text-lg font-black text-ink">Items ordered</h2>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-4 py-3 text-right">Unit</th>
                  <th className="px-4 py-3 text-center">Qty</th>
                  <th className="px-6 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-3.5 font-bold text-ink">{item.name}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-ink-soft">{formatInr(item.unitPrice)}</td>
                    <td className="px-4 py-3.5 text-center font-bold tabular-nums">{item.quantity}</td>
                    <td className="px-6 py-3.5 text-right font-lato font-black tabular-nums">{formatInr(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="space-y-1.5 border-t border-ink/10 px-6 py-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <dt>Subtotal</dt><dd className="tabular-nums font-semibold">{formatInr(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ink-soft">
                <dt>Delivery</dt><dd className="tabular-nums font-semibold">{order.deliveryFee === 0 ? "Free" : formatInr(order.deliveryFee)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-leaf-dark">
                  <dt className="flex items-center gap-1.5"><Tag size={13} /> Discount{order.couponCode ? ` · ${order.couponCode}` : ""}</dt>
                  <dd className="tabular-nums font-semibold">−{formatInr(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-ink/10 pt-2 font-lato text-lg font-black text-ink">
                <dt>Total</dt><dd className="tabular-nums text-tang-dark">{formatInr(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* ── customer + status form ────────────────────────────── */}
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl bg-night p-6 text-cream shadow-sm">
            <p className="font-handlee text-lg text-sun">Deliver to</p>
            <p className="mt-2 font-lato text-xl font-black text-white">{order.customerName}</p>
            <a href={`tel:${order.customerPhone}`} className="mt-2 flex items-center gap-2 text-sm font-bold text-sun transition-colors hover:text-white">
              <Phone size={15} /> +91 {order.customerPhone}
            </a>
            <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-cream/85">
              <MapPin size={16} className="mt-0.5 shrink-0 text-tang" /> {order.customerAddress}
            </p>
          </div>

          <form action={updateOrderAction} className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
            <input type="hidden" name="id" value={order.id} />
            <p className="flex items-center gap-2 font-lato text-lg font-black text-ink"><ChefHat size={19} className="text-tang" /> Update order</p>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft">Status</span>
              <select
                name="status"
                defaultValue={order.status}
                className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm font-bold outline-none ring-tang/40 focus:border-tang focus:ring-4"
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft">
                <StickyNote size={12} /> Admin note
              </span>
              <textarea
                name="adminNote"
                defaultValue={order.adminNote}
                rows={3}
                placeholder="e.g. Left with the gate security; will confirm by phone…"
                className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none ring-tang/40 placeholder:text-ink/35 focus:border-tang focus:ring-4"
              />
            </label>
            <button type="submit" className="mt-4 w-full rounded-2xl bg-tang px-6 py-3.5 font-lato text-xs font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark">
              Save changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
