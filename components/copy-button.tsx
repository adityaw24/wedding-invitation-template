"use client";

import { Check, Copy, Link2, TriangleAlert } from "lucide-react";
import { useState } from "react";

export function CopyButton({
  text,
  label = "Salin",
  className = "btn",
  iconOnly = false,
  ariaLabel,
}: {
  text: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
  /** Says what is copied when the visible label alone does not. */
  ariaLabel?: string;
}) {
  const [result, setResult] = useState<"ok" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("ok");
    } catch {
      setResult("failed");
    }
    setTimeout(() => setResult(null), 2000);
  }

  const status = result === "ok" ? "Tersalin" : result === "failed" ? "Gagal, salin manual" : label;
  const Icon = result === "ok" ? Check : result === "failed" ? TriangleAlert : iconOnly ? Link2 : Copy;

  return (
    <button type="button" onClick={copy} title={iconOnly ? status : undefined}
      aria-label={ariaLabel && !result ? ariaLabel : undefined}
      className={className}>
      <Icon aria-hidden className="size-4.5 shrink-0" />
      <span aria-live="polite" className={iconOnly ? "sr-only" : undefined}>
        {status}
      </span>
    </button>
  );
}
