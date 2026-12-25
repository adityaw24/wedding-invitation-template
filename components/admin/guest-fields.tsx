"use client";

import type { Ref } from "react";
import { PeopleStepper } from "../people-stepper";

export type GuestValues = { name: string; group: string; quota: number; phone: string };

/** Groups already in use, most common first. Starter names until there are any. */
export function groupSuggestions(guests: { group: string | null }[]): string[] {
  const counts = new Map<string, number>();
  for (const { group } of guests) if (group) counts.set(group, (counts.get(group) ?? 0) + 1);
  if (counts.size === 0) return ["Keluarga", "Teman", "Kantor"];
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([group]) => group);
}

export function GuestFields({
  values,
  onChange,
  groups,
  nameRef,
}: {
  values: GuestValues;
  onChange: (values: GuestValues) => void;
  groups: string[];
  nameRef?: Ref<HTMLInputElement>;
}) {
  const set = (change: Partial<GuestValues>) => onChange({ ...values, ...change });
  return (
    <div className="space-y-5">
      <label className="block font-medium">
        Nama tamu
        <input
          ref={nameRef}
          name="name"
          required
          maxLength={120}
          autoComplete="off"
          placeholder="Bapak Budi dan keluarga"
          value={values.name}
          onChange={(event) => set({ name: event.target.value })}
          className="field mt-1.5 min-h-12 rounded-xl px-4 font-normal"
        />
        <span className="mt-1 block text-sm font-normal text-muted">
          Tampil di undangan persis seperti ini.
        </span>
      </label>

      <div className="flex items-center justify-between gap-4">
        <p className="font-medium">Diundang untuk</p>
        <PeopleStepper name="quota" value={values.quota} onChange={(quota) => set({ quota })} />
      </div>

      <label className="block font-medium">
        Nomor WhatsApp <span className="font-normal text-muted">(opsional)</span>
        <input
          name="phone"
          type="tel"
          autoComplete="off"
          placeholder="0812 3456 7890"
          value={values.phone}
          onChange={(event) => set({ phone: event.target.value })}
          className="field mt-1.5 min-h-12 rounded-xl px-4 font-normal"
        />
      </label>

      <div>
        <label className="block font-medium">
          Grup <span className="font-normal text-muted">(opsional)</span>
          <input
            name="group"
            maxLength={60}
            autoComplete="off"
            placeholder="Pilih di bawah atau tulis sendiri"
            value={values.group}
            onChange={(event) => set({ group: event.target.value })}
            className="field mt-1.5 min-h-12 rounded-xl px-4 font-normal"
          />
        </label>
        <div role="group" aria-label="Pilihan grup" className="mt-2 flex flex-wrap gap-2">
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              aria-pressed={values.group === group}
              onClick={() => set({ group: values.group === group ? "" : group })}
              className="min-h-10 max-w-full cursor-pointer truncate rounded-full border border-line px-4 text-sm transition-colors hover:border-burgundy aria-pressed:border-burgundy aria-pressed:bg-burgundy aria-pressed:text-ivory"
            >
              {group}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
