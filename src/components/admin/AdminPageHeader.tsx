import type { ReactNode } from "react";

export default function AdminPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
      <div className="min-w-0">
        <p className="font-handlee text-lg leading-none text-tang">Sunrise Daycare · Admin Studio</p>
        <h1 className="mt-1.5 font-lato text-2xl font-black tracking-tight text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm leading-snug text-ink-soft">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}
