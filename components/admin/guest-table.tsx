"use client";

import {
  CircleCheck,
  CircleHelp,
  CircleX,
  MessageCircle,
  Pencil,
  Search,
  Trash2,
  TriangleAlert,
  Undo2,
  UserCheck,
} from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { deleteGuest, undoCheckIn, updateGuest } from "@/app/actions/admin";
import { idle, type ActionState } from "@/app/actions/state";
import type { Guest } from "@/lib/db/schema";
import { formatStamp } from "@/lib/format";
import { CopyButton } from "../copy-button";
import { FormMessage } from "../form-message";
import { groupSuggestions, GuestFields } from "./guest-fields";

export type GuestRow = Guest & { link: string; whatsapp: string };

const filters = {
  all: ["Semua", () => true],
  attending: ["Hadir", (g: GuestRow) => g.rsvpStatus === "attending"],
  declined: ["Berhalangan", (g: GuestRow) => g.rsvpStatus === "declined"],
  pending: ["Belum menjawab", (g: GuestRow) => !g.rsvpStatus],
  arrived: ["Sudah tiba", (g: GuestRow) => !!g.checkedInAt],
} as const satisfies Record<string, readonly [string, (g: GuestRow) => boolean]>;

const answers = {
  attending: { icon: CircleCheck, style: "bg-[#f6dfe3] text-burgundy" },
  declined: { icon: CircleX, style: "bg-[#f5e6cb] text-[#6b4508]" },
  pending: { icon: CircleHelp, style: "bg-[#eee6e1] text-muted" },
};

const action =
  "grid size-10 cursor-pointer place-items-center rounded-full text-burgundy transition-colors hover:bg-[#f6dfe3] disabled:opacity-50";

export function GuestTable({ guests }: { guests: GuestRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<keyof typeof filters>("all");
  const [editing, setEditing] = useState<string | null>(null);

  if (guests.length === 0)
    return (
      <p className="rounded-2xl border border-line bg-paper px-6 py-14 text-center text-muted">
        Belum ada tamu. Klik &ldquo;Tambah tamu&rdquo; untuk memasukkan daftar pertama.
      </p>
    );

  const term = query.trim().toLowerCase();
  const visible = guests.filter(
    (guest) =>
      filters[filter][1](guest) && `${guest.name} ${guest.group ?? ""}`.toLowerCase().includes(term),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative lg:w-72">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            aria-label="Cari nama atau grup"
            placeholder="Cari nama atau grup"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="field rounded-full pl-11"
          />
        </div>
        <div role="group" aria-label="Saring tamu" className="flex flex-wrap gap-1.5">
          {(Object.keys(filters) as (keyof typeof filters)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="min-h-9 cursor-pointer rounded-full border border-line px-3 text-sm transition-colors hover:border-burgundy aria-pressed:border-burgundy aria-pressed:bg-burgundy aria-pressed:text-ivory"
            >
              {filters[key][0]} <span className="opacity-70">{guests.filter(filters[key][1]).length}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="divide-y divide-line">
        {visible.map((guest) => (
          <li key={guest.id} className="px-4 py-4 transition-colors hover:bg-ivory/60 sm:px-6">
            {editing === guest.id ? (
              <EditForm guest={guest} groups={groupSuggestions(guests)} onClose={() => setEditing(null)} />
            ) : (
              <GuestItem guest={guest} onEdit={() => setEditing(guest.id)} />
            )}
          </li>
        ))}
      </ul>
      {visible.length === 0 && (
        <p className="px-6 py-14 text-center text-muted">Tidak ada tamu yang cocok.</p>
      )}
    </div>
  );
}

function GuestItem({ guest, onEdit }: { guest: GuestRow; onEdit: () => void }) {
  const [pending, startTransition] = useTransition();
  const status = guest.rsvpStatus ?? "pending";
  const { icon: Icon, style } = answers[status];
  const answer = {
    attending: `Hadir ${guest.rsvpCount} orang`,
    declined: "Berhalangan",
    pending: "Belum menjawab",
  }[status];

  return (
    <div className="grid gap-x-6 gap-y-3 md:grid-cols-[minmax(0,1fr)_15rem_auto] md:items-center">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="text-lg leading-snug font-medium">{guest.name}</p>
        <p className="text-sm text-muted">
          {[guest.group, `kuota ${guest.quota}`, guest.phone && `+${guest.phone}`].filter(Boolean).join(", ")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${style}`}>
          <Icon aria-hidden className="size-4" />
          {answer}
        </span>
        {guest.rsvpCount > guest.quota && (
          <span className="inline-flex items-center gap-1.5 text-[#6b4508]">
            <TriangleAlert aria-hidden className="size-4" />
            Lebih {guest.rsvpCount - guest.quota} dari kuota
          </span>
        )}
        {guest.checkedInAt && (
          <span className="inline-flex items-center gap-1.5 text-muted">
            <UserCheck aria-hidden className="size-4" />
            Tiba {guest.checkedInCount} orang, {formatStamp(guest.checkedInAt)}
          </span>
        )}
      </div>
      <div className="-ml-2 flex items-center gap-0.5 md:ml-0 md:justify-end">
        <a
          href={guest.whatsapp}
          target="_blank"
          rel="noreferrer"
          aria-label={`Kirim WhatsApp ke ${guest.name}`}
          className="mr-1 ml-2 flex min-h-10 items-center gap-2 rounded-full bg-burgundy px-4 text-sm font-medium text-ivory transition-colors hover:bg-burgundy-deep"
        >
          <MessageCircle aria-hidden className="size-4.5" />
          WhatsApp
        </a>
        <CopyButton text={guest.link} label="Salin link" iconOnly className={action} />
        <button type="button" title="Ubah" aria-label={`Ubah ${guest.name}`} className={action} onClick={onEdit}>
          <Pencil aria-hidden className="size-4.5" />
        </button>
        {guest.checkedInAt && (
          <button
            type="button"
            title="Batalkan check-in"
            aria-label={`Batalkan check-in ${guest.name}`}
            disabled={pending}
            className={action}
            onClick={() => {
              if (confirm(`Batalkan check-in ${guest.name}?`))
                startTransition(() => undoCheckIn(guest.id));
            }}
          >
            <Undo2 aria-hidden className="size-4.5" />
          </button>
        )}
        <button
          type="button"
          title="Hapus"
          aria-label={`Hapus ${guest.name}`}
          disabled={pending}
          className={action}
          onClick={() => {
            if (confirm(`Hapus ${guest.name}? RSVP dan ucapannya ikut terhapus.`))
              startTransition(() => deleteGuest(guest.id));
          }}
        >
          <Trash2 aria-hidden className="size-4.5" />
        </button>
      </div>
    </div>
  );
}

function EditForm({
  guest,
  groups,
  onClose,
}: {
  guest: GuestRow;
  groups: string[];
  onClose: () => void;
}) {
  const [values, setValues] = useState({
    name: guest.name,
    group: guest.group ?? "",
    quota: guest.quota,
    phone: guest.phone ? `+${guest.phone}` : "",
  });
  const [state, action, pending] = useActionState(async (prev: ActionState, data: FormData) => {
    const next = await updateGuest(guest.id, prev, data);
    if (next.status === "success") onClose();
    return next;
  }, idle);

  return (
    <form action={action} className="max-w-xl space-y-5 py-2">
      <GuestFields values={values} onChange={setValues} groups={groups} />
      <FormMessage state={state} />
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-solid min-h-12">
          Simpan
        </button>
        <button type="button" onClick={onClose} className="btn min-h-12">
          Batal
        </button>
      </div>
    </form>
  );
}
