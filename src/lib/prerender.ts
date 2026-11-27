// True when the error is the intentional prerender-abort signal thrown by
// `connection()` — not a real failure. React handles it; we can stay quiet.
export function isPrerenderAbort(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { digest?: string }).digest === "HANGING_PROMISE_REJECTION"
  );
}
