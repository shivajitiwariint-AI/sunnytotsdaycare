"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, Package, FileText, PenLine, IndianRupee,
  Mail, Users, Settings, Menu, X, ExternalLink, LogOut, Sun,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

type BadgeKey = "orders" | "messages";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; exact?: boolean; badge?: BadgeKey }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, badge: "orders" },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/pages", label: "Pages & copy", icon: FileText },
  { href: "/admin/blog", label: "Blog", icon: PenLine },
  { href: "/admin/fees", label: "Fees", icon: IndianRupee },
  { href: "/admin/messages", label: "Messages", icon: Mail, badge: "messages" },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavList({ pathname, badges, onNavigate }: { pathname: string; badges: Record<BadgeKey, number>; onNavigate?: () => void }) {
  return (
    <ul className="mt-6 space-y-1.5">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = item.icon;
        const badgeCount = item.badge ? badges[item.badge] : 0;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all ${
                active
                  ? "bg-sun text-night shadow-[0_10px_30px_-12px_rgba(255,194,14,0.55)]"
                  : "text-cream/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={19} strokeWidth={2.1} className={active ? "text-night" : "text-sun"} />
              <span className="flex-1">{item.label}</span>
              {badgeCount > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-tang px-1.5 text-[10px] font-black text-white">
                  {badgeCount}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function AdminShell({
  email,
  badges,
  children,
}: {
  email: string;
  badges: Record<BadgeKey, number>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const brand = (
    <Link href="/admin" className="flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sun text-night shadow-lg">
        <Sun size={26} strokeWidth={2.4} />
      </span>
      <span className="leading-tight">
        <span className="block font-lato text-xl font-black tracking-tight text-white">Sunrise</span>
        <span className="block font-handlee text-sm text-sun">Admin Studio</span>
      </span>
    </Link>
  );

  const footer = (
    <div className="mt-auto border-t border-white/10 pt-4">
      <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tang font-lato text-sm font-black text-white">
          {email.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[10px] font-black uppercase tracking-widest text-cream/50">Signed in as</span>
          <span className="block truncate text-xs font-bold text-cream">{email}</span>
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-1.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold text-cream/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={15} /> View website
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold text-berry-soft transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut size={15} /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f4ee] font-lato text-ink">
      {/* mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink/10 bg-night px-3 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-sun"
        >
          <Menu size={22} />
        </button>
        <div className="[&_a]:text-white">{brand}</div>
        <Link href="/" target="_blank" aria-label="View website" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-cream">
          <ExternalLink size={20} />
        </Link>
      </div>

      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col overflow-y-auto bg-night px-5 py-6 text-cream lg:flex">
        {brand}
        <NavList pathname={pathname} badges={badges} />
        {footer}
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-night/60 backdrop-blur-sm" />
          <aside className="absolute inset-y-0 left-0 flex w-80 max-w-[88vw] flex-col overflow-y-auto bg-night px-5 py-5 text-cream">
            <div className="flex items-center justify-between">
              {brand}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close admin menu"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-sun"
              >
                <X size={22} />
              </button>
            </div>
            <NavList pathname={pathname} badges={badges} onNavigate={() => setOpen(false)} />
            {footer}
          </aside>
        </div>
      )}

      <main className="px-4 py-6 sm:px-6 lg:py-8 lg:pl-80 lg:pr-8 xl:pl-80 xl:pr-10">{children}</main>
    </div>
  );
}
