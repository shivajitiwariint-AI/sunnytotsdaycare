"use client";

import { Printer } from "lucide-react";

export default function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-2xl border-2 border-night px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun"
    >
      <Printer size={15} /> {label}
    </button>
  );
}
