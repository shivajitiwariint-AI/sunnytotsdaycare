"use client";

import { useState, useTransition } from "react";
import { Check, IndianRupee, Loader2, Save, Bus, Users, Info } from "lucide-react";
import { saveSettingsAction } from "@/app/admin/actions";
import { CLASSES } from "@/data/site";
import { dictionary } from "@/lib/dictionary";
import type { SiteSettings } from "@/data/settings";

const field =
  "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 font-lato text-base font-black tabular-nums outline-none ring-tang/40 transition focus:border-tang focus:ring-4";
const label = "mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft";

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function FeesForm({ initial }: { initial: SiteSettings }) {
  const [fees, setFees] = useState(initial.fees);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const setTuition = (classId: string, value: string) =>
    setFees((prev) => ({ ...prev, tuition: { ...prev.tuition, [classId]: Math.max(0, Math.round(Number(value) || 0)) } }));

  const save = () => {
    startTransition(async () => {
      const res = await saveSettingsAction({ fees });
      setResult(res);
    });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-5">
      {/* tuition by class */}
      <section className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm xl:col-span-3">
        <p className="flex items-center gap-2 font-handlee text-lg text-tang"><IndianRupee size={18} /> Monthly tuition by class</p>
        <p className="mt-0.5 text-xs text-ink-soft">Billed quarterly; meals always included. Quarterly = 3 × monthly, shown automatically.</p>

        <div className="mt-5 overflow-hidden rounded-2xl border border-ink/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
              <tr>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Ages</th>
                <th className="px-4 py-3">Ratio</th>
                <th className="px-4 py-3 w-36">Tuition / mo</th>
                <th className="px-4 py-3 text-right">Quarterly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {CLASSES.map((cls, i) => {
                const copy = dictionary.en.classDetails[i];
                const tuition = Number(fees.tuition[cls.id] ?? cls.tuitionInr);
                return (
                  <tr key={cls.id}>
                    <th className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className={`h-8 w-1.5 rounded-full ${cls.bar}`} aria-hidden="true" />
                        <span className="font-lato font-black text-ink">{copy.name}</span>
                      </span>
                    </th>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-ink-soft">{copy.ages}</td>
                    <td className="px-4 py-3 text-xs font-black text-ink-soft">{cls.ratio}</td>
                    <td className="px-4 py-3">
                      <label className="sr-only" htmlFor={`tuition-${cls.id}`}>Monthly tuition for {copy.name}</label>
                      <input
                        id={`tuition-${cls.id}`}
                        type="number"
                        min={0}
                        step={500}
                        className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2 font-lato text-sm font-black tabular-nums outline-none ring-tang/40 focus:border-tang focus:ring-2"
                        value={tuition}
                        onChange={(e) => setTuition(cls.id, e.target.value)}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-lato text-sm font-black tabular-nums text-tang-dark">{rupees(tuition * 3)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* one-time & optional */}
      <section className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm xl:col-span-2">
        <p className="flex items-center gap-2 font-handlee text-lg text-tang"><Bus size={18} /> One-time &amp; optional</p>

        <label className="mt-4 block">
          <span className={label}>Admission fee (one-time)</span>
          <input type="number" min={0} step={500} className={field} value={fees.admissionInr} onChange={(e) => setFees({ ...fees, admissionInr: Math.max(0, Number(e.target.value) || 0) })} />
          <span className="mt-1 block text-[10px] font-semibold text-ink-soft">Non-refundable registration, paid at enrolment.</span>
        </label>

        <label className="mt-4 block">
          <span className={label}>Transport (per month)</span>
          <input type="number" min={0} step={100} className={field} value={fees.transportInr} onChange={(e) => setFees({ ...fees, transportInr: Math.max(0, Number(e.target.value) || 0) })} />
        </label>

        <label className="mt-4 block">
          <span className={label}>Uniform kit (one-time)</span>
          <input type="number" min={0} step={100} className={field} value={fees.uniformInr} onChange={(e) => setFees({ ...fees, uniformInr: Math.max(0, Number(e.target.value) || 0) })} />
        </label>

        <label className="mt-4 block">
          <span className={label}><Users size={11} className="mr-1 inline" /> Sibling discount on tuition</span>
          <span className="flex items-center gap-2">
            <input type="number" min={0} max={100} step={1} className={field} value={fees.siblingDiscountPct} onChange={(e) => setFees({ ...fees, siblingDiscountPct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} />
            <span className="font-lato text-lg font-black text-ink">%</span>
          </span>
        </label>

        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-sky-soft/60 p-4 text-[11px] leading-relaxed text-sky-dark">
          <Info size={15} className="mt-0.5 shrink-0" />
          Meals are always included in tuition. Changes here update the home page, the Classes grid, class detail pages and /fees instantly.
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-2xl bg-tang px-6 py-4 font-lato text-xs font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
            {pending ? "Saving…" : "Save fee structure"}
          </button>
          {result && (
            <p role="status" className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-[11px] font-bold ${result.ok ? "border-leaf/30 bg-leaf-soft text-leaf-dark" : "border-berry/30 bg-berry-soft text-berry-dark"}`}>
              {result.ok && <Check size={14} />} {result.message}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
