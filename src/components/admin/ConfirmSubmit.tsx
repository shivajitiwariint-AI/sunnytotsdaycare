"use client";

import { useState, type ReactNode } from "react";

/** Submit button that asks for confirmation first (deletes, resets, etc.). */
export default function ConfirmSubmit({
  message,
  className,
  children,
  ariaLabel,
}: {
  message: string;
  className: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="submit"
      aria-label={ariaLabel}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
        else setBusy(true);
      }}
      disabled={busy}
      className={`${className} ${busy ? "cursor-wait opacity-60" : ""}`}
    >
      {children}
    </button>
  );
}
