"use client";

import { useState } from "react";
import { ChevronDown, MessageCircleQuestion } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

type FaqItem = { q: string; a: string };

/** Accessible single-open FAQ accordion. Pass `items` to reuse it outside the classes page. */
export default function FaqAccordion({ items }: { items?: FaqItem[] }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number>(0);
  const faqs = items ?? t.faqs;

  return (
    <div className="mx-auto max-w-3xl divide-y divide-ink/5 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5">
      {faqs.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
              id={`faq-button-${i}`}
              className="flex w-full items-center gap-4 px-6 py-5 text-left transition-colors hover:bg-cream/60"
            >
              <MessageCircleQuestion size={22} className="shrink-0 text-tang" />
              <span className="font-lato font-black text-ink">{item.q}</span>
              <ChevronDown
                size={20}
                className={`ml-auto shrink-0 text-ink-soft transition-transform duration-300 ${isOpen ? "rotate-180 text-tang" : ""}`}
              />
            </button>
            {isOpen && (
              <div
                id={`faq-panel-${i}`}
                role="region"
                aria-labelledby={`faq-button-${i}`}
                className="px-6 pb-5 pl-[3.75rem] text-sm leading-relaxed text-ink-soft"
              >
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
