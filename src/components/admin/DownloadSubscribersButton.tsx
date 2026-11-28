"use client";

import { Download } from "lucide-react";

export default function DownloadSubscribersButton({ subscribers }: { subscribers: string[] }) {
  if (subscribers.length === 0) return null;

  const download = () => {
    const csv = ["email", ...subscribers].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sunrise-subscribers.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={download}
      className="inline-flex items-center gap-2 rounded-2xl border-2 border-night px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun"
    >
      <Download size={15} /> Export CSV
    </button>
  );
}
