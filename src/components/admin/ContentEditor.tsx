"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown, ArrowUp, Check, Loader2, Plus, RotateCcw, Save, Trash2, FileText,
} from "lucide-react";
import { saveContentAction, resetContentAction } from "@/app/admin/actions";

type Path = (string | number)[];

const input =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-xs font-semibold outline-none ring-tang/40 transition placeholder:text-ink/35 focus:border-tang focus:ring-2";
const textarea = `${input} min-h-20 leading-relaxed`;

const HUMAN: Record<string, string> = {
  kicker: "Kicker", lineOne: "Line 1", lineTwo: "Line 2", accent: "Accent", title: "Title",
  body: "Body", sub: "Subtitle", cta: "Button", href: "Link", image: "Image path", alt: "Alt text",
  excerpt: "Excerpt", quote: "Quote", name: "Name", blurb: "Blurb", ages: "Ages", includes: "Includes",
  q: "Question", a: "Answer", label: "Label", desc: "Description", readTime: "Read time",
  date: "Date", slug: "Slug", category: "Category", postTitle: "Title",
};

const TEXTAREA_KEY = /body|description|note|blurb|quote|excerpt|success|message|about|sub|paragraph|welcome|founder|teachers|policies/i;

const fieldLabel = (path: Path): string => {
  const key = String(path[path.length - 1] ?? "section");
  return HUMAN[key] ?? key
    .replace(/[-_]/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
};

const isPlain = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const deepBlank = (template: unknown): unknown => {
  if (typeof template === "string") return "";
  if (typeof template === "number") return 0;
  if (typeof template === "boolean") return false;
  if (Array.isArray(template)) return [];
  if (isPlain(template)) {
    return Object.fromEntries(Object.entries(template).map(([k, v]) => [k, deepBlank(v)]));
  }
  return "";
};

const itemTitle = (item: unknown, index: number): string => {
  if (isPlain(item)) {
    for (const key of ["title", "name", "q", "label", "kicker", "slug", "ages"]) {
      const value = item[key];
      if (typeof value === "string" && value.trim()) return value;
    }
  }
  if (typeof item === "string" && item.trim()) return item;
  return `Item ${index + 1}`;
};

/** Keep both languages structurally identical (same keys, same array lengths). */
function alignPair(en: unknown, hi: unknown): { en: unknown; hi: unknown } {
  if (Array.isArray(en) || Array.isArray(hi)) {
    const a = Array.isArray(en) ? en : [];
    const b = Array.isArray(hi) ? hi : [];
    const len = Math.max(a.length, b.length);
    const outA: unknown[] = [];
    const outB: unknown[] = [];
    for (let i = 0; i < len; i++) {
      const aligned = alignPair(a[i], b[i]);
      outA.push(aligned.en);
      outB.push(aligned.hi);
    }
    return { en: outA, hi: outB };
  }
  if (isPlain(en) || isPlain(hi)) {
    const a = isPlain(en) ? en : {};
    const b = isPlain(hi) ? hi : {};
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    const outA: Record<string, unknown> = {};
    const outB: Record<string, unknown> = {};
    for (const key of keys) {
      const aligned = alignPair(a[key], b[key]);
      outA[key] = aligned.en;
      outB[key] = aligned.hi;
    }
    return { en: outA, hi: outB };
  }
  // Leaf with a missing side → duplicate so both panes stay editable.
  if (en === undefined) return { en: hi ?? "", hi: hi ?? "" };
  if (hi === undefined) return { en, hi: en };
  return { en, hi };
}

export default function ContentEditor({
  pageKey,
  sectionKey,
  label,
  hint,
  initialEn,
  initialHi,
  isCustom,
  updatedAt,
}: {
  pageKey: string;
  sectionKey: string;
  label: string;
  hint?: string;
  initialEn: unknown;
  initialHi: unknown;
  isCustom: boolean;
  updatedAt: string | null;
}) {
  const router = useRouter();
  const aligned = alignPair(initialEn, initialHi);
  const [draft, setDraft] = useState(aligned);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(aligned));
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const dirty = JSON.stringify(draft) !== savedSnapshot;

  const setAt = (path: Path, enValue: unknown, hiValue: unknown) => {
    setDraft((prev) => {
      const nextEn = structuredClone(prev.en) as unknown;
      const nextHi = structuredClone(prev.hi) as unknown;
      const write = (root: unknown, value: unknown) => {
        if (path.length === 0) return value;
        let ref = root as Record<string | number, unknown>;
        for (let i = 0; i < path.length - 1; i++) {
          ref = ref[path[i]] as Record<string | number, unknown>;
        }
        ref[path[path.length - 1]] = value;
        return root;
      };
      return { en: write(nextEn, enValue), hi: write(nextHi, hiValue) };
    });
    setBusy("idle");
  };

  const arrayOp = (path: Path, op: "add" | "remove" | "up" | "down", index?: number) => {
    setDraft((prev) => {
      const mapArray = (root: unknown): unknown[] => {
        if (path.length === 0) return root as unknown[];
        let ref = root as Record<string | number, unknown>;
        for (const segment of path) ref = ref[segment] as Record<string | number, unknown>;
        return ref as unknown as unknown[];
      };
      const enArr = [...mapArray(prev.en)];
      const hiArr = [...mapArray(prev.hi)];
      if (op === "add") {
        enArr.push(deepBlank(enArr[0]));
        hiArr.push(deepBlank(hiArr[0]));
      } else if (index !== undefined) {
        if (op === "remove") { enArr.splice(index, 1); hiArr.splice(index, 1); }
        else if (op === "up" && index > 0) {
          [enArr[index - 1], enArr[index]] = [enArr[index], enArr[index - 1]];
          [hiArr[index - 1], hiArr[index]] = [hiArr[index], hiArr[index - 1]];
        } else if (op === "down" && index < enArr.length - 1) {
          [enArr[index + 1], enArr[index]] = [enArr[index], enArr[index + 1]];
          [hiArr[index + 1], hiArr[index]] = [hiArr[index], hiArr[index + 1]];
        }
      }
      const write = (root: unknown, arr: unknown[]) => {
        const next = structuredClone(root) as unknown;
        if (path.length === 0) return arr;
        let ref = next as Record<string | number, unknown>;
        for (let i = 0; i < path.length - 1; i++) ref = ref[path[i]] as Record<string | number, unknown>;
        ref[path[path.length - 1]] = arr;
        return next;
      };
      return { en: write(prev.en, enArr), hi: write(prev.hi, hiArr) };
    });
    setBusy("idle");
  };

  const onSave = () => {
    startTransition(async () => {
      setBusy("saving");
      const result = await saveContentAction(pageKey, sectionKey, draft.en, draft.hi);
      if (result.ok) {
        setSavedSnapshot(JSON.stringify(draft));
        setBusy("saved");
      } else {
        setBusy("error");
      }
      setMessage(result.message);
    });
  };

  const onReset = () => {
    if (!window.confirm("Restore this section to the original Sunrise copy? Your edits will be lost.")) return;
    startTransition(async () => {
      setBusy("saving");
      const result = await resetContentAction(pageKey, sectionKey);
      if (result.ok) {
        router.refresh();
        return;
      }
      setBusy("error");
      setMessage(result.message);
    });
  };

  /* ── recursive renderer ─────────────────────────────────── */

  const renderNode = (en: unknown, hi: unknown, path: Path, depth: number): React.ReactNode => {
    if (Array.isArray(en) || Array.isArray(hi)) {
      const enArr = Array.isArray(en) ? en : [];
      const hiArr = Array.isArray(hi) ? hi : [];
      return (
        <div key={path.join(".") || "root"} className={`overflow-hidden rounded-2xl border border-ink/10 ${depth > 0 ? "bg-cream/40" : "bg-white"}`}>
          <div className="flex items-center justify-between gap-2 border-b border-ink/10 bg-cream/60 px-4 py-2">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
              {fieldLabel(path)} · {enArr.length}
            </span>
            <button
              type="button"
              onClick={() => arrayOp(path, "add")}
              className="inline-flex items-center gap-1 rounded-lg bg-night px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-sun transition-colors hover:bg-night-soft"
            >
              <Plus size={12} strokeWidth={3} /> Add
            </button>
          </div>
          <div className="divide-y divide-ink/5">
            {enArr.map((item, i) => (
              <div key={i} className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-ink/10 px-1 font-lato text-[10px] font-black text-ink-soft">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[10px] font-bold uppercase tracking-widest text-ink-soft">
                    {itemTitle(item, i)}
                  </span>
                  <button type="button" onClick={() => arrayOp(path, "up", i)} aria-label="Move up" className="flex h-7 w-7 items-center justify-center rounded-lg text-ink/40 transition-colors hover:bg-cream hover:text-ink">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" onClick={() => arrayOp(path, "down", i)} aria-label="Move down" className="flex h-7 w-7 items-center justify-center rounded-lg text-ink/40 transition-colors hover:bg-cream hover:text-ink">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" onClick={() => arrayOp(path, "remove", i)} aria-label="Remove" className="flex h-7 w-7 items-center justify-center rounded-lg text-berry/70 transition-colors hover:bg-berry-soft hover:text-berry-dark">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="mt-2">{renderNode(enArr[i], hiArr[i], [...path, i], depth + 1)}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (isPlain(en) || isPlain(hi)) {
      const obj = isPlain(en) ? en : {};
      const mirror = isPlain(hi) ? hi : {};
      const keys = [...new Set([...Object.keys(obj), ...Object.keys(mirror)])];
      return (
        <div key={path.join(".") || "root"} className={`grid gap-2 ${depth > 0 ? "rounded-xl border border-ink/5 bg-white/60 p-2" : ""}`}>
          {keys.map((key) => (
            <div key={key} className="grid gap-1.5">
              <span className="text-[9px] font-black uppercase tracking-[0.22em] text-tang-dark/80">{fieldLabel([...path, key])}</span>
              {renderNode(obj[key], mirror[key], [...path, key], depth + 1)}
            </div>
          ))}
        </div>
      );
    }

    if (typeof en === "number" || typeof hi === "number") {
      return (
        <div key={path.join(".")} className="grid grid-cols-2 gap-2">
          <input type="number" value={String(en ?? 0)} onChange={(e) => setAt(path, Number(e.target.value), hi)} className={input} aria-label="English value" />
          <input type="number" value={String(hi ?? 0)} onChange={(e) => setAt(path, en, Number(e.target.value))} className={input} aria-label="Hindi value" />
        </div>
      );
    }

    if (typeof en === "boolean" || typeof hi === "boolean") {
      return (
        <div key={path.join(".")} className="flex items-center gap-6">
          <label className="flex cursor-pointer items-center gap-2 text-[10px] font-black uppercase tracking-widest text-ink-soft">
            <input type="checkbox" checked={Boolean(en)} onChange={(e) => setAt(path, e.target.checked, hi)} className="h-5 w-5 accent-tang" /> English
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[10px] font-black uppercase tracking-widest text-ink-soft">
            <input type="checkbox" checked={Boolean(hi)} onChange={(e) => setAt(path, en, e.target.checked)} className="h-5 w-5 accent-tang" /> Hindi
          </label>
        </div>
      );
    }

    const key = String(path[path.length - 1] ?? "");
    const long = TEXTAREA_KEY.test(key) || String(en ?? "").length > 90 || String(hi ?? "").length > 90;
    if (long) {
      return (
        <div key={path.join(".")} className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <textarea
            value={String(en ?? "")}
            onChange={(e) => setAt(path, e.target.value, hi)}
            className={textarea}
            rows={2}
            aria-label="English"
          />
          <textarea
            value={String(hi ?? "")}
            onChange={(e) => setAt(path, en, e.target.value)}
            className={textarea}
            rows={2}
            aria-label="Hindi"
            dir="auto"
          />
        </div>
      );
    }
    return (
      <div key={path.join(".")} className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <input
          value={String(en ?? "")}
          onChange={(e) => setAt(path, e.target.value, hi)}
          className={input}
          aria-label="English"
        />
        <input
          value={String(hi ?? "")}
          onChange={(e) => setAt(path, en, e.target.value)}
          className={input}
          aria-label="Hindi"
          dir="auto"
        />
      </div>
    );
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm">
      {/* header */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-white/95 px-5 py-3.5 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-tang-dark">
            <FileText size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="font-lato text-sm font-black tracking-tight text-ink">{label}</h2>
            {hint && <p className="truncate text-[10px] font-semibold text-ink-soft">{hint}</p>}
          </div>
          <span className={`ml-1 hidden shrink-0 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-widest sm:inline-flex ${isCustom ? "bg-sun-soft text-yellow-800" : "bg-cream text-ink-soft"}`}>
            {isCustom ? `Custom${updatedAt ? ` · ${new Date(updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : ""}` : "Original"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {isCustom && (
            <button
              type="button"
              onClick={onReset}
              disabled={pending}
              title="Restore original copy"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-ink/15 px-3 text-[10px] font-black uppercase tracking-widest text-ink-soft transition-colors hover:border-berry hover:text-berry-dark disabled:opacity-50"
            >
              <RotateCcw size={14} /> Reset
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            disabled={!dirty || pending}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-tang px-4 font-lato text-[10px] font-black uppercase tracking-widest text-white shadow-md shadow-tang/25 transition-all hover:bg-tang-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy === "saving" || pending ? <Loader2 size={15} className="animate-spin" /> : busy === "saved" && !dirty ? <Check size={15} /> : <Save size={15} />}
            Save
          </button>
        </div>
      </div>

      {/* column headers */}
      <div className="grid grid-cols-2 gap-2 border-b border-ink/5 bg-cream/40 px-5 py-2 text-[9px] font-black uppercase tracking-[0.25em] text-ink-soft">
        <span>English</span>
        <span>हिन्दी (Hindi)</span>
      </div>

      <div className="p-4 sm:p-5">
        {renderNode(draft.en, draft.hi, [], 0)}
      </div>

      {message && (
        <div className={`mx-4 mb-4 rounded-2xl border px-4 py-2.5 text-[11px] font-bold ${busy === "error" ? "border-berry/30 bg-berry-soft text-berry-dark" : "border-leaf/30 bg-leaf-soft text-leaf-dark"}`} role="status">
          {message}
        </div>
      )}
    </section>
  );
}
