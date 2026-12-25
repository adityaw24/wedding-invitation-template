"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_PEOPLE } from "@/lib/limits";

const step =
  "grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border border-burgundy text-burgundy transition-colors hover:bg-burgundy hover:text-ivory disabled:pointer-events-none disabled:opacity-35";

/** Minus, "3 orang", plus. Submits the number under `name`. */
export function PeopleStepper({
  name,
  value,
  onChange,
}: {
  name: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Kurangi jumlah orang"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={step}
      >
        <Minus aria-hidden className="size-5" />
      </button>
      <output aria-live="polite" className="w-22 text-center whitespace-nowrap">
        <strong className="text-2xl tabular-nums">{value}</strong> orang
      </output>
      <button
        type="button"
        aria-label="Tambah jumlah orang"
        disabled={value >= MAX_PEOPLE}
        onClick={() => onChange(value + 1)}
        className={step}
      >
        <Plus aria-hidden className="size-5" />
      </button>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
