"use client";

import { Check, Download } from "lucide-react";
import { useActionState, useState } from "react";
import { saveRsvp } from "@/app/actions/guest";
import { idle } from "@/app/actions/state";
import { FormMessage } from "../form-message";
import { Card } from "../card";
import { Corner } from "../ornament";
import { PeopleStepper } from "../people-stepper";

type Status = "attending" | "declined";

const answers = [
  {
    value: "attending",
    note: "Dengan senang hati",
    title: "Hadir",
    checked: "has-checked:bg-burgundy has-checked:text-ivory",
    ornament: "peer-checked:text-gold!",
  },
  {
    value: "declined",
    note: "Mohon maaf",
    title: "Berhalangan",
    checked: "has-checked:bg-[#e6c795] has-checked:text-burgundy-deep",
    ornament: "peer-checked:text-burgundy!",
  },
] as const;

export function Rsvp({
  token,
  guestName,
  quota,
  status,
  count,
  qr,
  date,
  venue,
}: {
  token: string;
  guestName: string;
  quota: number;
  status: Status | null;
  count: number;
  qr: string | null;
  date: string;
  venue: string;
}) {
  const [state, action, pending] = useActionState(saveRsvp.bind(null, token), idle);
  const [choice, setChoice] = useState<Status | null>(status);
  const [people, setPeople] = useState(Math.max(count, 1));

  return (
    <Card title="Apakah Anda bisa hadir?">
      <form
        action={action}
        // React resets the form after saving, which would visually clear the chosen answer.
        onReset={(event) => event.preventDefault()}
        className="flex flex-col items-center gap-8"
      >
        <fieldset className="w-full">
          <legend className="sr-only">Kehadiran</legend>
          <div className="-mx-2 grid grid-cols-2 gap-3 sm:mx-0 sm:gap-5">
            {answers.map(({ value, title, note, checked, ornament }) => (
              <label
                key={value}
                className={`relative flex min-h-48 cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-[#b98f55]/70 bg-[#fdf6ea] p-4 text-burgundy transition-[background-color,box-shadow,translate] duration-500 hover:-translate-y-1 has-checked:shadow-[0_1rem_2.5rem_rgb(56_9_26/0.35)] has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-burgundy sm:min-h-56 sm:p-6 ${checked}`}
              >
                <input
                  type="radio"
                  name="status"
                  value={value}
                  required
                  checked={choice === value}
                  onChange={() => setChoice(value)}
                  className="peer absolute inset-0 z-10 cursor-pointer appearance-none outline-none"
                />
                <Corner
                  still
                  className={`-top-3 -right-3 w-32! -scale-x-100 text-[#b98f55]! opacity-60 transition-colors duration-500 sm:w-44! ${ornament}`}
                />
                <span className="absolute top-4 left-4 grid size-7 place-items-center rounded-full border border-current opacity-50 peer-checked:opacity-100 sm:top-6 sm:left-6 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100">
                  <Check aria-hidden className="size-4 transition-opacity" strokeWidth={2.5} />
                </span>
                <span className="relative">{note}</span>
                <span className="relative font-display font-normal text-[clamp(1.25rem,5vw,2.25rem)] leading-tight">
                  {title}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {choice === "attending" && (
          <div role="group" aria-labelledby="jumlah-hadir" className="flex w-full flex-col items-center gap-3 rounded-2xl bg-[#f8ecd9] px-4 py-7">
            <p id="jumlah-hadir">Jumlah yang hadir, termasuk Anda</p>
            <PeopleStepper name="count" value={people} onChange={setPeople} />
            <p aria-live="polite" className="max-w-xs text-center text-sm text-muted empty:hidden">
              {people > quota &&
                `Undangan ini kami siapkan untuk ${quota} orang. Jumlah tambahan tetap kami terima.`}
            </p>
          </div>
        )}
        <button disabled={pending} className="btn btn-solid min-h-12 px-9">
          {pending ? "Menyimpan…" : status ? "Perbarui konfirmasi" : "Kirim konfirmasi"}
        </button>
        <FormMessage state={state} />
      </form>
      {qr && (
        <div className="relative -mx-2 mt-14 sm:mx-auto sm:max-w-md">
          {/* Notches on both sides make it read as a ticket. */}
          <div className="ticket relative overflow-hidden rounded-3xl bg-[linear-gradient(155deg,#8a2540,#5a1024_50%,#38091a)] text-center text-ivory">
            <Corner still className="-top-3 -left-3 w-40! opacity-50 sm:w-48!" />
            <Corner still className="-top-3 -right-3 w-40! -scale-x-100 opacity-50 sm:w-48!" />
            <div className="relative flex h-72 flex-col items-center justify-end px-6 pb-8">
              <h3 className="font-display text-4xl leading-none text-gold">
                Sampai jumpa di sana
              </h3>
              <p className="mt-5 line-clamp-2 text-xl font-medium [overflow-wrap:anywhere]">{guestName}</p>
              <p className="text-blush">Berlaku untuk {count} orang</p>
            </div>
            <div className="relative border-t-2 border-dashed border-gold/50 px-6 pt-8 pb-9">
              <div className="mx-auto w-56 rounded-xl bg-white p-3">
                <div
                  role="img"
                  aria-label="Kode QR untuk check-in"
                  dangerouslySetInnerHTML={{ __html: qr }}
                />
              </div>
              <p className="mt-6 font-display text-xl lining-nums">{date}</p>
              <p className="text-blush">{venue}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <a href={`/u/${token}/tiket`} download className="btn btn-solid min-h-12 px-9">
              <Download aria-hidden className="size-5 shrink-0" />
              Unduh QR
            </a>
          </div>
          <p className="mx-auto mt-4 max-w-sm px-2 text-center text-muted">
            Tunjukkan kode ini ke penerima tamu. Unduh sekarang untuk berjaga-jaga jika sinyal di
            lokasi lemah.
          </p>
        </div>
      )}
    </Card>
  );
}
