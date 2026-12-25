"use client";

import { ClipboardList, LoaderCircle, TriangleAlert, UserPlus } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import { importGuests } from "@/app/actions/admin";
import { done, fail, idle, type ActionState } from "@/app/actions/state";
import { parseGuests } from "@/lib/import";
import { FormMessage } from "../form-message";
import { groupSuggestions, GuestFields, type GuestValues } from "./guest-fields";

type Props = {
  guests: { name: string; group: string | null }[];
  onAdded: (message: string) => void;
};

const modes = [
  { id: "one", label: "Satu tamu", icon: UserPlus },
  { id: "many", label: "Banyak sekaligus", icon: ClipboardList },
] as const;

export function ImportForm(props: Props) {
  const [mode, setMode] = useState<"one" | "many">("one");
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-ivory p-1">
        {modes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-2 text-sm font-medium transition-colors aria-pressed:bg-burgundy aria-pressed:text-ivory sm:text-base"
          >
            <Icon aria-hidden className="hidden size-4.5 shrink-0 sm:block" />
            {label}
          </button>
        ))}
      </div>
      {/* Both stay mounted so switching never loses what was typed. */}
      <div hidden={mode !== "one"}>
        <OneGuest {...props} />
      </div>
      <div hidden={mode !== "many"}>
        <ManyGuests {...props} />
      </div>
    </>
  );
}

function save(text: string) {
  const data = new FormData();
  data.set("guests", text);
  return importGuests(idle, data);
}

const empty: GuestValues = { name: "", group: "", quota: 2, phone: "" };

function OneGuest({ guests, onAdded }: Props) {
  const [values, setValues] = useState(empty);
  const nameInput = useRef<HTMLInputElement>(null);

  const [state, action, pending] = useActionState(async (_prev: ActionState, data: FormData) => {
    const row = [values.name, values.group, values.quota, values.phone]
      .map((cell) => String(cell).replace(/\s+/g, " ").trim())
      .join("\t");
    const { errors } = parseGuests(row);
    if (errors[0]) return fail(`Periksa lagi: ${errors[0].replace(/^Baris 1: /, "")}.`);
    const next = await save(row);
    if (next.status !== "success") return next;

    const message = `${values.name.trim()} ditambahkan.`;
    if (data.get("again")) {
      // The next guest is often from the same group.
      setValues({ ...empty, group: values.group });
      nameInput.current?.focus();
      return done(message);
    }
    setValues(empty);
    onAdded(message);
    return idle;
  }, idle);

  const name = values.name.trim().toLowerCase();
  const exists = !pending && name !== "" && guests.some((guest) => guest.name.toLowerCase() === name);

  return (
    <form action={action} className="space-y-5">
      <GuestFields
        values={values}
        onChange={setValues}
        groups={groupSuggestions(guests)}
        nameRef={nameInput}
      />
      {exists && (
        <p className="flex gap-2 rounded-xl bg-[#f5e6cb] px-4 py-3 text-[#5a3a06]">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          Nama ini sudah ada di daftar. Tetap bisa disimpan jika orangnya berbeda.
        </p>
      )}
      <FormMessage state={state} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <button disabled={pending} className="btn btn-solid min-h-12">
          {pending && <LoaderCircle aria-hidden className="size-4.5 animate-spin" />}
          Simpan tamu
        </button>
        <button name="again" value="1" disabled={pending} className="btn min-h-12 text-burgundy">
          Simpan, tambah lagi
        </button>
      </div>
    </form>
  );
}

function ManyGuests({ onAdded }: Props) {
  const [text, setText] = useState("");
  const { rows, errors } = parseGuests(text);
  const [state, action, pending] = useActionState(async () => {
    const next = await save(text);
    if (next.status !== "success") return next;
    setText("");
    onAdded(next.message);
    return idle;
  }, idle);

  return (
    <form action={action} className="space-y-5">
      <label className="block font-medium">
        Tempel daftar tamu
        <span className="mt-1 mb-3 block font-normal text-muted">
          Satu baris satu tamu, cukup namanya. Dari Excel atau Google Sheets, salin kolom dengan
          urutan: nama, grup, jumlah orang, WhatsApp.
        </span>
        <textarea
          name="guests"
          rows={5}
          required
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={"Bapak Budi\nIbu Sari\nTeman Kuliah"}
          className="field rounded-xl p-4 font-normal"
        />
      </label>

      {errors.length > 0 && (
        <div role="alert" className="rounded-xl bg-[#f5e6cb] px-4 py-3 text-[#5a3a06]">
          <p className="flex gap-2 font-medium">
            <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
            Perbaiki {errors.length} baris ini dulu
          </p>
          <ul className="mt-1 max-h-32 overflow-y-auto pl-7 text-sm">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {rows.length > 0 && (
        <div>
          <p className="mb-2 font-medium">Hasil yang terbaca</p>
          <ul className="max-h-48 divide-y divide-line overflow-y-auto rounded-xl border border-line">
            {rows.map((row, index) => (
              <li key={index} className="px-4 py-2 [overflow-wrap:anywhere]">
                {row.name}
                <span className="block text-sm text-muted">
                  {[row.group, `${row.quota} orang`, row.phone && `+${row.phone}`]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <FormMessage state={state} />
      <button
        disabled={pending || errors.length > 0 || rows.length === 0}
        className="btn btn-solid min-h-12 w-full disabled:opacity-50 sm:w-auto"
      >
        {pending && <LoaderCircle aria-hidden className="size-4.5 animate-spin" />}
        {rows.length > 0 ? `Simpan ${rows.length} tamu` : "Simpan semua"}
      </button>
    </form>
  );
}
