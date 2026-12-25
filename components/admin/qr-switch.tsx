"use client";

import { QrCode } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { toggleQr } from "@/app/actions/admin";

export function QrSwitch({ enabled }: { enabled: boolean }) {
  const [shown, setShown] = useOptimistic(enabled);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function toggle() {
    setFailed(false);
    startTransition(async () => {
      setShown(!shown);
      try {
        await toggleQr(!shown);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section className="mt-4 flex items-center gap-4 rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <QrCode aria-hidden className="size-6 shrink-0 text-burgundy" />
      <div className="min-w-0 flex-1">
        <h2 id="qr-judul" className="font-medium">
          Tiket QR di undangan
        </h2>
        <p id="qr-info" className="text-sm text-muted">
          {shown
            ? "Tampil untuk tamu yang konfirmasi hadir, dan bisa diunduh."
            : "Disembunyikan dari tamu. Check-in tetap bisa lewat pencarian nama."}
        </p>
        <p role="alert" className="mt-1 text-sm font-medium text-burgundy empty:hidden">
          {failed && "Belum tersimpan. Coba lagi."}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-labelledby="qr-judul"
        aria-describedby="qr-info"
        disabled={pending}
        onClick={toggle}
        className="group grid min-h-11 shrink-0 cursor-pointer place-items-center disabled:cursor-wait"
      >
        <span className="flex h-8 w-14 items-center rounded-full bg-[#8d7a78] p-1 transition-colors group-aria-checked:bg-burgundy">
          <span className="size-6 rounded-full bg-white shadow transition-transform group-aria-checked:translate-x-6" />
        </span>
      </button>
    </section>
  );
}
