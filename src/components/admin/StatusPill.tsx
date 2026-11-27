const STATUS_STYLES: Record<string, string> = {
  placed: "bg-sky-soft text-sky-dark",
  confirmed: "bg-sun-soft text-yellow-800",
  ready: "bg-grape-soft text-grape-dark",
  completed: "bg-leaf-soft text-leaf-dark",
  cancelled: "bg-berry-soft text-berry-dark",
  new: "bg-tang-soft text-tang-dark",
  read: "bg-sky-soft text-sky-dark",
  replied: "bg-leaf-soft text-leaf-dark",
};

export default function StatusPill({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-cream text-ink-soft";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest ${style}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {status}
    </span>
  );
}
