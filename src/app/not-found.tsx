import Link from "next/link";

/** Global fallback for unmatched URLs (the designed 404 lives in (site)/not-found.tsx). */
export default function RootNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-cream px-6 py-20 text-center">
      <p className="font-handlee text-2xl text-tang">Oh no — this page wandered off</p>
      <h1 className="font-lato text-5xl font-black text-ink">404</h1>
      <p className="max-w-sm text-ink-soft">The page you are looking for doesn&apos;t exist or has moved.</p>
      <Link href="/" className="rounded-full bg-tang px-6 py-3 font-lato text-sm font-black uppercase tracking-widest text-white">
        Back to Sunrise Daycare
      </Link>
    </main>
  );
}
