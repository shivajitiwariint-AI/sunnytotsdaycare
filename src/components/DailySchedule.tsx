"use client";

import { useState } from "react";
import { UtensilsCrossed, Leaf, Info } from "lucide-react";
import { TAG_STYLES, type ScheduleTag } from "@/data/site";
import { useLanguage } from "@/lib/i18n";

type Weekday = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

/** Tabbed weekly timetable + matching meal menu, Sunrise style. */
export default function DailySchedule() {
  const { t } = useLanguage();
  const [day, setDay] = useState<Weekday>("Monday");

  const dayData = t.day.weekdays[day];
  const rows = t.day.schedule.map((row) =>
    row.activity === "FOCUS"
      ? { time: row.time, activity: dayData.focus, tag: t.day.focusTag as ScheduleTag }
      : { time: row.time, activity: row.activity, tag: row.tag as ScheduleTag },
  );
  const weekdayKeys = t.day.weekdayOrder;

  return (
    <div>
      {/* day tabs */}
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label={t.day.title}>
        {weekdayKeys.map((d) => {
          const active = d === day;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={active}
              onClick={() => setDay(d as Weekday)}
              className={`rounded-full px-5 py-2.5 font-lato text-sm font-black uppercase tracking-wider transition-all ${
                active
                  ? "scale-105 bg-tang text-white shadow-lg shadow-tang/30"
                  : "bg-white text-ink-soft ring-1 ring-ink/10 hover:bg-tang-soft hover:text-tang-dark"
              }`}
            >
              {t.day.weekdays[d as Weekday].short}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        {/* timetable */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-ink/5 bg-paper px-6 py-4">
            <h3 className="font-lato text-lg font-black text-ink">{t.day.dayAt.replace("{day}", dayData.name)}</h3>
            <span className="rounded-full bg-sky-soft px-3 py-1 text-[11px] font-black uppercase tracking-wider text-sky-dark">
              {t.day.fullDay}
            </span>
          </div>
          <ul className="divide-y divide-ink/5">
            {rows.map((row) => (
              <li key={row.time + row.activity} className="flex items-center gap-4 px-6 py-2.5 transition-colors hover:bg-cream/60">
                <span className="w-24 shrink-0 rounded-lg bg-cream px-2 py-1 text-center text-[11px] font-black tabular-nums text-ink">
                  {row.time}
                </span>
                <span className="text-sm font-semibold text-ink">{row.activity}</span>
                <span className="ml-auto flex items-center gap-1.5" title={t.day.tagLabels[row.tag]}>
                  <span className={`h-2.5 w-2.5 rounded-full ${TAG_STYLES[row.tag].dot}`} />
                  <span className="hidden text-[10px] font-bold uppercase tracking-wider text-ink-soft sm:inline">
                    {t.day.tagLabels[row.tag]}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* meal menu */}
        <aside className="flex flex-col overflow-hidden rounded-3xl bg-night text-cream shadow-xl lg:col-span-2">
          <div className="border-b border-white/10 px-6 py-5">
            <p className="flex items-center gap-2 font-handlee text-2xl text-sun">
              <UtensilsCrossed size={22} /> {t.day.chefsMenu} — {dayData.name}
            </p>
            <p className="mt-1 text-xs text-cream/70">{t.day.cookedFresh}</p>
          </div>
          <dl className="flex flex-1 flex-col gap-4 px-6 py-6">
            {([
              [t.day.mealLabels.breakfast, dayData.breakfast],
              [t.day.mealLabels.lunch, dayData.lunch],
              [t.day.mealLabels.snacks, dayData.snack],
            ] as const).map(([label, food]) => (
              <div key={label} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <dt className="text-[10px] font-black uppercase tracking-[0.25em] text-sun/90">{label}</dt>
                <dd className="mt-1 font-handlee text-xl leading-snug text-white">{food}</dd>
              </div>
            ))}
          </dl>
          <p className="flex items-start gap-2 border-t border-white/10 px-6 py-4 text-[11px] leading-snug text-cream/70">
            <Leaf size={14} className="mt-0.5 shrink-0 text-leaf" /> {t.day.mealsNote}
          </p>
          <p className="flex items-start gap-2 border-t border-white/10 px-6 pb-5 pt-0 text-[11px] leading-snug text-cream/50">
            <Info size={14} className="mt-0.5 shrink-0" /> {t.day.allergyNote}
          </p>
        </aside>
      </div>
    </div>
  );
}
