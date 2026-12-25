"use client";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";

type Props = Omit<ComponentProps<"input">, "id" | "type" | "className"> & {
  label: string;
  hint?: string;
};

export function PasswordInput({ label, hint, ...props }: Props) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      <div className="relative">
        <LockKeyhole
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
        />
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          required
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="field min-h-13 rounded-xl px-12"
        />
        <button
          type="button"
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-xl text-muted hover:text-burgundy"
        >
          <Toggle aria-hidden className="size-5" />
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
