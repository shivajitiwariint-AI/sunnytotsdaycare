import Link from "next/link";
import {
  Home, Smile, Blocks, IndianRupee, PenLine, ShoppingBag, Phone, ShoppingCart,
  CreditCard, BadgeCheck, ClipboardList, Globe, ArrowRight, Sparkles, ExternalLink, Layers,
} from "lucide-react";
import { CONTENT_PAGES, PAGE_GROUPS, type AdminPageDef } from "@/data/admin-pages";
import { getCustomSectionCounts } from "@/lib/content";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const instant = false;

const ICONS: Record<string, typeof Home> = {
  Home, Smile, Blocks, IndianRupee, PenLine, ShoppingBag, Phone, ShoppingCart,
  CreditCard, BadgeCheck, ClipboardList, Globe,
};

function PageCard({ page, customCount }: { page: AdminPageDef; customCount: number }) {
  const Icon = ICONS[page.icon] ?? Layers;
  return (
    <div className="group flex h-full flex-col rounded-3xl border border-ink/5 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tang-soft text-tang-dark">
          <Icon size={22} strokeWidth={2} />
        </span>
        {customCount > 0 && (
          <span className="rounded-full bg-sun-soft px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-yellow-800">
            {customCount} customised
          </span>
        )}
      </div>
      <h2 className="mt-3 font-lato text-lg font-black tracking-tight text-ink">{page.label}</h2>
      <p className="mt-1 flex-1 text-xs leading-relaxed text-ink-soft">{page.description}</p>
      <div className="mt-3 flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-ink/40">
        <span>{page.sections.length} section{page.sections.length === 1 ? "" : "s"}</span>
        {page.path && (
          <a href={page.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-tang-dark hover:text-tang">
            <ExternalLink size={11} /> {page.path}
          </a>
        )}
      </div>
      <Link
        href={`/admin/pages/${page.key}`}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-night px-4 py-3 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all group-hover:bg-night group-hover:text-sun"
      >
        Edit copy <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

export default async function AdminPagesIndexPage() {
  const customCounts = await getCustomSectionCounts();
  const totalCustom = Object.values(customCounts).reduce((sum, n) => sum + n, 0);

  return (
    <div>
      <AdminPageHeader
        title="Pages & copy"
        subtitle="Edit the words on every page of the website — English and Hindi, side by side. Changes go live instantly."
      />

      {/* intro banner */}
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-3xl bg-night p-5 text-cream">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun text-night">
          <Sparkles size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-handlee text-lg leading-none text-sun">How the CMS works</p>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-cream/80">
            Pick a page, edit its sections in English and Hindi, and hit Save — the live site updates immediately.
            Don&apos;t like a change? Reset any section back to the original Sunrise copy.
          </p>
        </div>
        <div className="shrink-0 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-center">
          <p className="font-lato text-2xl font-black text-white">{totalCustom}</p>
          <p className="text-[9px] font-black uppercase tracking-widest text-sun">sections customised</p>
        </div>
      </div>

      {PAGE_GROUPS.map((group) => {
        const pages = CONTENT_PAGES.filter((page) => page.group === group.key);
        if (pages.length === 0) return null;
        return (
          <section key={group.key} className="mb-8">
            <h2 className="mb-3 flex items-center gap-2 font-lato text-[11px] font-black uppercase tracking-[0.3em] text-ink-soft">
              <span className="h-px w-6 bg-tang" aria-hidden="true" /> {group.label}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pages.map((page) => (
                <PageCard key={page.key} page={page} customCount={customCounts[page.key] ?? 0} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
