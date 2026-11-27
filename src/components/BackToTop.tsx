"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

/** Floating back-to-top button with smooth scroll. */
export default function BackToTop() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label={t.backToTop}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sun text-night shadow-xl shadow-sun/40 ring-4 ring-cream transition-all hover:-translate-y-1 hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-tang"
    >
      <ArrowUp size={26} strokeWidth={2.8} />
    </button>
  );
}
