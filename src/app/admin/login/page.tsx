import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Sun, Users, IndianRupee, Sparkles } from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { getSiteSettings } from "@/lib/content";
import LoginForm from "@/components/admin/LoginForm";

// The login screen reads cookies; render at request time.
export const instant = false;

export const metadata = { title: "Admin Sign In" };

export default async function AdminLoginPage() {
  await connection(); // opt out of prerendering before any Date.now() / cookie access
  const session = await getAdminSession();
  if (session) redirect("/admin");
  const settings = await getSiteSettings();

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* ── brand panel ─────────────────────────────────────── */}
      <div className="relative hidden overflow-hidden bg-night lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Image
          src="/images/park.jpg"
          alt="Children playing in Sunrise's sunlit garden"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-night via-night/70 to-tang/30" aria-hidden="true" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun text-night shadow-xl">
            <Sun size={28} strokeWidth={2.4} />
          </span>
          <span className="leading-tight">
            <span className="block font-lato text-2xl font-black text-white">Sunrise</span>
            <span className="block font-handlee text-lg text-sun">Admin Studio</span>
          </span>
        </div>

        <div className="relative max-w-lg">
          <p className="font-handlee text-2xl text-sun">Big dreams start</p>
          <h1 className="mt-1 font-lato text-6xl font-black leading-[0.95] tracking-tight text-white">
            With small hands.
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-cream/85">
            Manage the whole Sunrise website from one calm command centre — orders, products, bilingual pages,
            blog, fees, enquiries and more.
          </p>
          <div className="mt-8 flex gap-8 border-t border-white/15 pt-6 text-cream/80">
            {[
              { Icon: Users, label: "Families first" },
              { Icon: IndianRupee, label: "Transparent fees" },
              { Icon: Sparkles, label: `Est. ${settings.established}` },
            ].map(({ Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                <Icon size={16} className="text-sun" /> {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── sign-in panel ───────────────────────────────────── */}
      <div className="flex flex-col items-center justify-center bg-[#f7f4ee] px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          {/* mobile brand */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sun text-night">
              <Sun size={24} strokeWidth={2.4} />
            </span>
            <span className="leading-tight">
              <span className="block font-lato text-xl font-black text-ink">Sunrise</span>
              <span className="block font-handlee text-base text-tang">Admin Studio</span>
            </span>
          </div>

          <h2 className="font-lato text-3xl font-black tracking-tight text-ink">Welcome back</h2>
          <p className="mt-1 text-sm text-ink-soft">Sign in to manage orders, products, pages, blog and fees.</p>

          <div className="mt-7">
            <LoginForm />
          </div>

          <Link href="/" className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink-soft transition-colors hover:text-tang-dark">
            <ArrowLeft size={14} /> Back to Sunrise Daycare
          </Link>
        </div>
      </div>
    </div>
  );
}
