type SectionHeaderProps = {
  kicker: string;
  title: string;
  sub?: string;
  align?: "center" | "left";
};

/** Hand-lettered kicker + chunky Lato headline + crayon squiggle, Sunrise style. */
export default function SectionHeader({ kicker, title, sub, align = "center" }: SectionHeaderProps) {
  const alignCls = align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`flex flex-col gap-3 ${alignCls}`}>
      <span className="inline-flex -rotate-2 items-center gap-2 font-handlee text-2xl text-tang">
        <svg width="26" height="14" viewBox="0 0 26 14" fill="none" aria-hidden="true" className="text-sun">
          <path d="M1 9.5C6.5 3 9 12 13.5 6.5S21 3 25 8" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        {kicker}
        <svg width="26" height="14" viewBox="0 0 26 14" fill="none" aria-hidden="true" className="text-sun -scale-x-100">
          <path d="M1 9.5C6.5 3 9 12 13.5 6.5S21 3 25 8" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </span>
      <h2 className="max-w-2xl font-lato text-3xl font-black leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {sub ? <p className="max-w-xl text-base leading-relaxed text-ink-soft">{sub}</p> : null}
    </div>
  );
}
