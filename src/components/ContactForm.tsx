"use client";

import { useState } from "react";
import { Send, CheckCircle2, Loader2, Phone } from "lucide-react";
import { CLASSES } from "@/data/site";
import { telHref } from "@/data/settings";
import { useLanguage } from "@/lib/i18n";

type FormState = { name: string; email: string; phone: string; subjectIdx: number; message: string; classId: string };

/** Contact form — validated, persisted to MySQL via /api/contact. */
export default function ContactForm() {
  const { t, site } = useLanguage();
  const [form, setForm] = useState<FormState>({ name: "", email: "", phone: "", subjectIdx: 0, message: "", classId: "" });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [sending, setSending] = useState(false);
  const [sentName, setSentName] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const set = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = key === "subjectIdx" ? Number(e.target.value) : e.target.value;
      setForm((f) => ({ ...f, [key]: value } as FormState));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
      setFailed(false);
    };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (form.name.trim().length < 2) next.name = t.form.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = t.form.errEmail;
    if (form.message.trim().length < 10) next.message = t.form.errMessage;
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          subject: t.form.subjectOptions[form.subjectIdx],
          classInterested: form.classId || null,
          message: form.message.trim(),
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setSentName(form.name.trim().split(" ")[0]);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  if (sentName) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-ink/5">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-leaf-soft text-leaf-dark">
          <CheckCircle2 size={42} />
        </span>
        <h2 className="font-lato text-2xl font-black text-ink">{t.form.sentTitle}</h2>
        <p className="max-w-sm text-ink-soft">{t.form.sentBody.replace("{name}", sentName)}</p>
        <button
          type="button"
          onClick={() => { setForm({ name: "", email: "", phone: "", subjectIdx: 0, message: "", classId: "" }); setSentName(null); }}
          className="mt-2 font-lato text-xs font-black uppercase tracking-widest text-tang-dark underline decoration-sun decoration-2 underline-offset-4"
        >
          {t.form.sentAgain}
        </button>
      </div>
    );
  }

  const field = "w-full rounded-2xl border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-tang focus:ring-4 focus:ring-tang/15";
  const err = "mt-1.5 text-xs font-bold text-berry-dark";

  return (
    <form onSubmit={submit} noValidate className="flex h-full flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">{t.form.name}</label>
          <input id="name" name="name" value={form.name} onChange={set("name")} className={field} placeholder="Alex Rivera" aria-invalid={!!errors.name} />
          {errors.name && <p className={err}>{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">{t.form.phone}</label>
          <input id="phone" name="phone" type="tel" value={form.phone} onChange={set("phone")} className={field} placeholder="98765 43210" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">{t.form.email}</label>
          <input id="email" name="email" type="email" value={form.email} onChange={set("email")} className={field} placeholder="you@example.com" aria-invalid={!!errors.email} />
          {errors.email && <p className={err}>{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="subject" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">{t.form.subject}</label>
          <select id="subject" name="subject" value={form.subjectIdx} onChange={set("subjectIdx")} className={field}>
            {t.form.subjectOptions.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="class" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">{t.form.childClass}</label>
        <select id="class" name="class" value={form.classId} onChange={set("classId")} className={field}>
          <option value="">{t.form.childClassDefault}</option>
          {CLASSES.map((c, i) => <option key={c.id} value={c.id}>{t.classDetails[i].name} · {t.classDetails[i].ages}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">{t.form.message}</label>
        <textarea id="message" name="message" rows={4} value={form.message} onChange={set("message")} className={field} placeholder={t.form.messagePlaceholder} aria-invalid={!!errors.message} />
        {errors.message && <p className={err}>{errors.message}</p>}
      </div>

      {failed && <p role="alert" className="text-sm font-bold text-berry-dark">{t.form.sendFailed}</p>}

      {/* fills the card's lower third with a quick-contact strip */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-ink/15 bg-cream/70 px-4 py-3">
        <p className="max-w-56 text-[11px] font-semibold leading-snug text-ink-soft">{t.form.preferTalk}</p>
        <a
          href={telHref(site.phone)}
          className="inline-flex items-center gap-2 rounded-full bg-night px-4 py-2 font-lato text-[11px] font-black tracking-wide text-sun transition-colors hover:bg-night-soft"
        >
          <Phone size={15} /> {site.phone}
        </a>
      </div>

      <button
        type="submit"
        disabled={sending}
        className="inline-flex w-fit items-center gap-2 rounded-full bg-tang px-8 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark disabled:cursor-wait disabled:opacity-70"
      >
        {sending ? (<>{t.form.sending} <Loader2 size={18} className="animate-spin" /></>) : (<>{t.form.send} <Send size={17} strokeWidth={2.5} /></>)}
      </button>
    </form>
  );
}
