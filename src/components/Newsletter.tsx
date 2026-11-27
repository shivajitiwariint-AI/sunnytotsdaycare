"use client";

import { useState } from "react";
import { Send, CheckCircle2, MailCheck, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

/** Newsletter signup — validated, persisted to MySQL via /api/newsletter. */
export default function Newsletter() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(t.newsletter.invalidEmail);
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      if (!res.ok) throw new Error("request failed");
      setDone(true);
    } catch {
      setError(t.newsletter.sendFailed);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-night px-6 py-10 text-center text-cream sm:px-12">
      {/* crayon squiggles */}
      <svg viewBox="0 0 200 20" aria-hidden="true" className="absolute left-6 top-6 h-5 w-40 text-sun opacity-80">
        <path d="M2 12c18-10 26 10 44 0s26 10 44 0 26 10 44 0 26 10 44 0" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 200 20" aria-hidden="true" className="absolute bottom-6 right-6 h-5 w-40 rotate-180 text-berry opacity-80">
        <path d="M2 12c18-10 26 10 44 0s26 10 44 0 26 10 44 0 26 10 44 0" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>

      <p className="font-handlee text-2xl text-sun">{t.newsletter.kicker}</p>
      <h2 className="mx-auto mt-2 max-w-xl font-lato text-2xl font-black text-white sm:text-3xl">
        {t.newsletter.title}
      </h2>

      {done ? (
        <p className="mx-auto mt-6 flex max-w-md items-center justify-center gap-3 rounded-2xl bg-leaf/15 px-6 py-4 font-bold text-leaf">
          <CheckCircle2 size={26} /> {t.newsletter.success}
        </p>
      ) : (
        <form onSubmit={submit} className="mx-auto mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row" noValidate>
          <label className="sr-only" htmlFor="newsletter-email">{t.form.email}</label>
          <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-5 py-3 focus-within:ring-4 focus-within:ring-sun/50">
            <MailCheck size={19} className="shrink-0 text-ink-soft" />
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder={t.newsletter.placeholder}
              className="w-full bg-transparent text-base text-ink outline-none placeholder:text-ink/40"
              aria-invalid={!!error}
              aria-describedby={error ? "newsletter-error" : undefined}
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-sun px-6 py-3 font-lato font-black text-night transition-all hover:-translate-y-0.5 hover:bg-yellow-300 disabled:opacity-70"
          >
            {sending ? <Loader2 size={17} className="animate-spin" /> : <>{t.newsletter.button} <Send size={17} strokeWidth={2.5} /></>}
          </button>
        </form>
      )}
      {error && !done && <p id="newsletter-error" className="mt-3 text-sm font-bold text-berry">{error}</p>}
    </div>
  );
}
