"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { loginAction, type ActionState } from "@/app/admin/actions";

const INITIAL: ActionState = { ok: true, message: "" };

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, INITIAL);
  const [show, setShow] = useState(false);

  const field =
    "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3.5 text-sm font-semibold text-ink outline-none ring-tang/40 transition placeholder:text-ink/35 focus:border-tang focus:ring-4";

  return (
    <form action={formAction} className="w-full max-w-md">
      {state.message && !state.ok && (
        <div role="alert" className="mb-4 rounded-2xl border border-berry/30 bg-berry-soft px-4 py-3 text-sm font-semibold text-berry-dark">
          {state.message}
        </div>
      )}

      <label className="block">
        <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft">Email</span>
        <span className="relative block">
          <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" aria-hidden="true" />
          <input
            type="email"
            name="email"
            required
            autoComplete="username"
            placeholder="admin@sunrisedaycare.local"
            className={`${field} pl-11`}
          />
        </span>
      </label>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.2em] text-ink-soft">Password</span>
        <span className="relative block">
          <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" aria-hidden="true" />
          <input
            type={show ? "text" : "password"}
            name="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className={`${field} pl-11 pr-12`}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-ink/40 transition-colors hover:bg-cream hover:text-ink"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-tang px-6 py-4 font-lato text-sm font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
        {pending ? "Signing in…" : "Sign in to Admin"}
      </button>

      <div className="mt-5 rounded-2xl border border-sun/40 bg-sun-soft/40 px-4 py-3 text-center text-[11px] leading-relaxed text-yellow-800">
        <p className="font-black uppercase tracking-widest">Demo credentials</p>
        <p className="mt-1 font-mono text-xs">admin@sunrisedaycare.local · fable-admin</p>
        <p className="mt-1 text-[10px] opacity-80">Change these in <code>.env.local</code> before deploying.</p>
      </div>
    </form>
  );
}
