"use client";

import { useTransition } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { resetPageAction } from "@/app/admin/actions";

/** Wipes every customised section on a page back to the bundled copy. */
export default function ResetPageButton({ pageKey, label }: { pageKey: string; label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(`Restore “${label}” to the original copy? All your edits on this page will be lost.`)) return;
        startTransition(async () => {
          await resetPageAction(pageKey);
          router.refresh();
        });
      }}
      className="inline-flex items-center gap-2 rounded-2xl border border-ink/15 px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-ink-soft transition-colors hover:border-berry hover:text-berry-dark disabled:opacity-50"
    >
      {pending ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />}
      Reset page
    </button>
  );
}
