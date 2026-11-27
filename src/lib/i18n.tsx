"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { dictionary, type Dictionary, type Lang } from "@/lib/dictionary";
import { mergeDeep } from "@/lib/merge";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/data/settings";
import type { ContentOverrides } from "@/data/content";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
  site: SiteSettings;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: dictionary.en,
  site: DEFAULT_SETTINGS,
});

const STORAGE_KEY = "fable-lang";

export function LanguageProvider({
  children,
  overrides,
  settings,
}: {
  children: ReactNode;
  overrides?: ContentOverrides;
  settings?: SiteSettings;
}) {
  const [lang, setLangState] = useState<Lang>("en");

  // Restore the visitor's preferred language on mount (or honour ?lang=hi).
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const next = (fromUrl === "hi" || fromUrl === "en" ? fromUrl : stored) as Lang | null;
    if (next && next !== lang) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage restore must run after mount
      setLangState(next);
      document.documentElement.lang = next === "hi" ? "hi" : "en";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next === "hi" ? "hi" : "en";
  }, []);

  const content = useMemo(
    () => ({
      en: mergeDeep(dictionary.en, overrides?.en ?? {}),
      hi: mergeDeep(dictionary.hi, overrides?.hi ?? {}),
    }),
    [overrides],
  );

  const value = useMemo(
    () => ({ lang, setLang, t: content[lang], site: settings ?? DEFAULT_SETTINGS }),
    [lang, setLang, content, settings],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/** Small convenience hook for admin-editable contact/brand/fee values. */
export function useSite() {
  return useContext(LanguageContext).site;
}
