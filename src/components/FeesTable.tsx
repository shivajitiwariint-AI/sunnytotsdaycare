"use client";

import { Check } from "lucide-react";
import { CLASSES } from "@/data/site";
import { tuitionFor } from "@/data/settings";
import { formatInr } from "@/data/products";
import { useLanguage } from "@/lib/i18n";

type FeesTableProps = {
  /** Tighter table for the home page — hides the quarterly column. */
  compact?: boolean;
};

/** Bilingual fee table; class rows are derived from the same CLASSES data used everywhere. */
export default function FeesTable({ compact = false }: FeesTableProps) {
  const { t, site } = useLanguage();
  const rows = CLASSES.map((cls, i) => {
    const tuitionInr = tuitionFor(site, cls.id, cls.tuitionInr);
    return { cls, fee: { tuitionInr, quarterlyInr: tuitionInr * 3 }, copy: t.classDetails[i] };
  });

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-xl shadow-ink/5 ring-1 ring-ink/10">
      {/* desktop / tablet table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
              <th scope="col" className="px-5 py-3.5">{t.fees.tableProgram}</th>
              <th scope="col" className="px-3 py-3.5">{t.fees.tableAge}</th>
              <th scope="col" className="px-3 py-3.5">{t.fees.tableRatio}</th>
              <th scope="col" className="px-4 py-3.5 text-right">{t.fees.tableMonthly}</th>
              {!compact && <th scope="col" className="px-5 py-3.5 text-right">{t.fees.tableQuarterly}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {rows.map(({ cls, fee, copy }) => (
              <tr key={cls.id} className="group transition-colors hover:bg-cream/60">
                <th scope="row" className="px-5 py-4">
                  <span className="flex items-center gap-3">
                    <span className={`h-9 w-1.5 shrink-0 rounded-full ${cls.bar}`} aria-hidden="true" />
                    <span>
                      <span className="block font-lato text-sm font-black text-ink">{copy.name}</span>
                      {!compact && (
                        <span className="block text-[10px] font-bold uppercase tracking-widest text-ink-soft">
                          Sunrise · Koramangala
                        </span>
                      )}
                    </span>
                  </span>
                </th>
                <td className="whitespace-nowrap px-3 py-4 text-xs font-bold text-ink-soft">{copy.ages}</td>
                <td className="whitespace-nowrap px-3 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black ${cls.soft} ${cls.text}`}>
                    {cls.ratio}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-right">
                  <span className="font-lato text-lg font-black text-tang-dark">{formatInr(fee.tuitionInr)}</span>
                  <span className="ml-1 text-[10px] font-bold text-ink-soft">{t.fees.perMonth}</span>
                </td>
                {!compact && (
                  <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-black tabular-nums text-ink">
                    {formatInr(fee.quarterlyInr)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* mobile cards */}
      <ul className="divide-y divide-ink/5 sm:hidden">
        {rows.map(({ cls, fee, copy }) => (
          <li key={cls.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className={`mt-1 h-10 w-1.5 shrink-0 rounded-full ${cls.bar}`} aria-hidden="true" />
                <div>
                  <p className="font-lato text-sm font-black text-ink">{copy.name}</p>
                  <p className="text-[11px] font-bold text-ink-soft">{copy.ages} · {cls.ratio}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-lato text-lg font-black leading-none text-tang-dark">{formatInr(fee.tuitionInr)}</p>
                <p className="mt-0.5 text-[10px] font-bold text-ink-soft">{t.fees.perMonth}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-[11px] font-bold">
              <span className="text-ink-soft">{t.fees.tableQuarterly}</span>
              <span className="tabular-nums text-ink">{formatInr(fee.quarterlyInr)}</span>
            </div>
          </li>
        ))}
      </ul>

      <p className="flex items-start gap-2 border-t border-ink/5 bg-cream/70 px-5 py-3 text-[11px] font-semibold leading-relaxed text-ink-soft">
        <Check size={14} className="mt-0.5 shrink-0 text-leaf-dark" />
        {t.fees.mealsNote} · {t.homeFees.note}
      </p>
    </div>
  );
}
