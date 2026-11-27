"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Save } from "lucide-react";
import { saveSettingsAction } from "@/app/admin/actions";
import type { SiteSettings } from "@/data/settings";

const field =
  "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm font-semibold outline-none ring-tang/40 transition placeholder:text-ink/35 focus:border-tang focus:ring-4";
const label = "mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft";

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-ink/5 bg-white p-6 shadow-sm">
      <h2 className="font-lato text-lg font-black tracking-tight text-ink">{title}</h2>
      {hint && <p className="mt-0.5 text-xs text-ink-soft">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [settings, setSettings] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const setGroup = <K extends keyof SiteSettings>(group: K, value: Partial<SiteSettings[K]>) =>
    setSettings((prev) => ({ ...prev, [group]: { ...(prev[group] as object), ...value } }) as SiteSettings);

  const setTop = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const save = () => {
    startTransition(async () => {
      const res = await saveSettingsAction(settings);
      setResult(res);
    });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <Section title="Brand & contact" hint="Shown across the header, footer, contact page and map.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Site name</span>
              <input className={field} value={settings.name} onChange={(e) => setTop("name", e.target.value)} />
            </label>
            <label className="block">
              <span className={label}>Established</span>
              <input type="number" min={1950} max={2100} className={field} value={settings.established} onChange={(e) => setTop("established", Number(e.target.value) || 1998)} />
            </label>
          </div>
          <label className="mt-4 block">
            <span className={label}>Phone</span>
            <input className={field} value={settings.phone} onChange={(e) => setTop("phone", e.target.value)} placeholder="+91 98450 12345" />
          </label>
          <label className="mt-4 block">
            <span className={label}>Email</span>
            <input type="email" className={field} value={settings.email} onChange={(e) => setTop("email", e.target.value)} placeholder="hello@fablekindergarten.in" />
          </label>
          <label className="mt-4 block">
            <span className={label}>Address</span>
            <textarea rows={2} className={field} value={settings.address} onChange={(e) => setTop("address", e.target.value)} />
          </label>
        </Section>

        <Section title="Hours & announcement" hint="The announcement ribbon appears above the top bar when enabled.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Hours (English)</span>
              <input className={field} value={settings.hours.en} onChange={(e) => setGroup("hours", { en: e.target.value })} />
            </label>
            <label className="block">
              <span className={label}>Hours (हिन्दी)</span>
              <input className={field} value={settings.hours.hi} onChange={(e) => setGroup("hours", { hi: e.target.value })} dir="auto" />
            </label>
          </div>
          <div className="mt-5 rounded-2xl border border-ink/10 bg-cream/60 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block text-xs font-black uppercase tracking-widest text-ink">Show announcement ribbon</span>
                <span className="mt-0.5 block text-[10px] font-semibold text-ink-soft">e.g. “Admissions open for 2026–27”</span>
              </span>
              <input
                type="checkbox"
                className="h-6 w-6 accent-tang"
                checked={settings.announcement.enabled}
                onChange={(e) => setGroup("announcement", { enabled: e.target.checked })}
              />
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={label}>Announcement (English)</span>
                <input className={field} value={settings.announcement.en} onChange={(e) => setGroup("announcement", { en: e.target.value })} />
              </label>
              <label className="block">
                <span className={label}>Announcement (हिन्दी)</span>
                <input className={field} value={settings.announcement.hi} onChange={(e) => setGroup("announcement", { hi: e.target.value })} dir="auto" />
              </label>
            </div>
            <label className="mt-3 block">
              <span className={label}>Ribbon link</span>
              <input className={field} value={settings.announcement.href} onChange={(e) => setGroup("announcement", { href: e.target.value })} placeholder="/contact" />
            </label>
          </div>
        </Section>
      </div>

      <div className="flex flex-col gap-6">
        <Section title="Social links" hint="Shown in the top bar and footer. Leave blank to hide an icon.">
          {(["facebook", "instagram", "youtube", "twitter"] as const).map((key) => (
            <label key={key} className="mb-4 block last:mb-0">
              <span className={label}>{key}</span>
              <input type="url" className={field} value={settings.social[key]} onChange={(e) => setGroup("social", { [key]: e.target.value })} placeholder={`https://www.${key}.com/`} />
            </label>
          ))}
        </Section>

        <Section title="Search & sharing (SEO)" hint="Default title and description for the site.">
          <label className="block">
            <span className={label}>Default title</span>
            <input className={field} value={settings.seo.title} onChange={(e) => setGroup("seo", { title: e.target.value })} />
          </label>
          <label className="mt-4 block">
            <span className={label}>Default description</span>
            <textarea rows={3} className={field} value={settings.seo.description} onChange={(e) => setGroup("seo", { description: e.target.value })} />
          </label>
        </Section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-2xl bg-tang px-6 py-4 font-lato text-xs font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
            {pending ? "Saving…" : "Save settings"}
          </button>
          {result && (
            <p role="status" className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold ${result.ok ? "border-leaf/30 bg-leaf-soft text-leaf-dark" : "border-berry/30 bg-berry-soft text-berry-dark"}`}>
              {result.ok && <Check size={15} />} {result.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
