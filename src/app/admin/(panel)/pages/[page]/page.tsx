import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, CircleDot } from "lucide-react";
import { getContentPage } from "@/data/admin-pages";
import { getAdminContentPair, getAdminContentRows } from "@/lib/content";
import { dictionary } from "@/lib/dictionary";
import ContentEditor from "@/components/admin/ContentEditor";
import ResetPageButton from "@/components/admin/ResetPageButton";

export const instant = false;

export default async function PageEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { page: pageKey } = await params;
  const { section: sectionParam } = await searchParams;

  const page = getContentPage(pageKey);
  if (!page) notFound();

  const selectedKey = page.sections.some((s) => s.key === sectionParam) ? sectionParam! : page.sections[0].key;
  const selected = page.sections.find((s) => s.key === selectedKey)!;

  const [rows, pair] = await Promise.all([
    getAdminContentRows(page.key),
    getAdminContentPair(page.key, selectedKey),
  ]);
  const customSections = new Map(rows.map((row) => [row.sectionKey, row.updatedAt]));

  const defaults = dictionary as unknown as {
    en: Record<string, unknown>;
    hi: Record<string, unknown>;
  };
  const isCustom = pair.en !== undefined || pair.hi !== undefined;
  const initialEn = pair.en ?? defaults.en[selectedKey];
  const initialHi = pair.hi ?? defaults.hi[selectedKey];
  const updatedAt = pair.updatedAt ?? customSections.get(selectedKey) ?? null;

  return (
    <div>
      {/* header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
        <div className="min-w-0">
          <Link href="/admin/pages" className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-ink-soft transition-colors hover:text-tang-dark">
            <ArrowLeft size={13} /> Pages
          </Link>
          <h1 className="mt-1.5 font-lato text-2xl font-black tracking-tight text-ink sm:text-3xl">{page.label}</h1>
          <p className="mt-1 max-w-xl text-sm leading-snug text-ink-soft">{page.description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {page.path && (
            <a
              href={page.path}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-night px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun"
            >
              <ExternalLink size={15} /> View page
            </a>
          )}
          {customSections.size > 0 && <ResetPageButton pageKey={page.key} label={page.label} />}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[260px_1fr]">
        {/* section rail */}
        <nav aria-label="Sections" className="rounded-3xl border border-ink/5 bg-white p-3 shadow-sm lg:sticky lg:top-6">
          <p className="px-2 pb-2 pt-1 text-[9px] font-black uppercase tracking-[0.3em] text-ink-soft">
            {page.sections.length} sections
          </p>
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {page.sections.map((section) => {
              const active = section.key === selectedKey;
              const customised = customSections.has(section.key);
              return (
                <li key={section.key} className="shrink-0">
                  <Link
                    href={`/admin/pages/${page.key}?section=${section.key}`}
                    aria-current={active ? "true" : undefined}
                    className={`flex w-56 items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-xs font-bold transition-all lg:w-full ${
                      active ? "bg-night text-sun shadow-md" : "text-ink hover:bg-cream"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{section.label}</span>
                      {section.hint && <span className={`mt-0.5 block truncate text-[9px] font-semibold ${active ? "text-cream/60" : "text-ink/40"}`}>{section.hint}</span>}
                    </span>
                    {customised && (
                      <span title="Customised" className={active ? "text-sun" : "text-tang"}>
                        <CircleDot size={14} />
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* editor */}
        <ContentEditor
          key={`${selectedKey}:${updatedAt ?? "original"}`}
          pageKey={page.key}
          sectionKey={selectedKey}
          label={selected.label}
          hint={selected.hint}
          initialEn={initialEn}
          initialHi={initialHi}
          isCustom={isCustom}
          updatedAt={updatedAt}
        />
      </div>
    </div>
  );
}
