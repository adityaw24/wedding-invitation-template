"use client";

import { MessageSquareHeart, UserPlus, Users, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { type GuestRow, GuestTable } from "./guest-table";
import { ImportForm } from "./import-form";
import { type Wish, WishList } from "./wish-list";

export function Dashboard({ guests, wishes }: { guests: GuestRow[]; wishes: Wish[] }) {
  const [tab, setTab] = useState<"guests" | "wishes">("guests");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const added = useCallback((message: string) => {
    dialog.current?.close();
    setTab("guests");
    setNotice(message);
  }, []);

  const tabs = [
    { id: "guests", label: "Daftar tamu", count: guests.length, icon: Users },
    { id: "wishes", label: "Ucapan", count: wishes.length, icon: MessageSquareHeart },
  ] as const;

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full gap-1 rounded-full border border-line bg-paper p-1 sm:w-auto">
          {tabs.map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className="flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 font-medium transition-colors hover:bg-ivory aria-pressed:bg-burgundy aria-pressed:text-ivory"
            >
              <Icon aria-hidden className="size-4.5" />
              {label}
              <span className="text-sm opacity-70">{count}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setNotice("");
            dialog.current?.showModal();
          }}
          className="btn btn-solid min-h-12 w-full sm:w-auto"
        >
          <UserPlus aria-hidden className="size-4.5" />
          Tambah tamu
        </button>
      </div>

      <p role="status" className="mb-4 rounded-xl bg-burgundy px-4 py-3 text-ivory empty:hidden">
        {notice}
      </p>

      {tab === "guests" ? <GuestTable guests={guests} /> : <WishList wishes={wishes} />}

      <dialog
        ref={dialog}
        aria-labelledby="tambah-judul"
        className="m-auto w-[min(34rem,calc(100vw-1.5rem))] rounded-2xl bg-paper p-5 text-ink shadow-2xl backdrop:bg-burgundy-deep/70 sm:p-8"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="tambah-judul" className="font-display text-4xl leading-none text-burgundy">
            Tambah tamu
          </h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => dialog.current?.close()}
            className="-m-2 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-ivory"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <ImportForm guests={guests} onAdded={added} />
      </dialog>
    </section>
  );
}
