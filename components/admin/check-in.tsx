"use client";

import {
  ArrowRight,
  CameraOff,
  ChevronRight,
  CircleCheck,
  Minus,
  Plus,
  ScanQrCode,
  Search,
  TriangleAlert,
  UserCheck,
} from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { checkIn, lookupGuest, searchGuests, type DoorGuest } from "@/app/actions/admin";
import { formatStamp } from "@/lib/format";

type View =
  | { step: "find"; notice?: string }
  | { step: "confirm"; guest: DoorGuest }
  | { step: "done" | "duplicate"; guest: DoorGuest };

const OFFLINE = "Tidak terhubung ke server. Periksa sinyal, lalu coba lagi.";

const viewFor = (guest: DoorGuest): View => ({
  step: guest.checkedInAt ? "duplicate" : "confirm",
  guest,
});

export function CheckIn() {
  const [view, setView] = useState<View>({ step: "find" });

  if (view.step === "find")
    return <Find notice={view.notice} onFound={(guest) => setView(viewFor(guest))} />;

  const { guest } = view;
  const next = () => setView({ step: "find" });

  if (view.step === "confirm") return <Confirm guest={guest} onChange={setView} onCancel={next} />;

  const duplicate = view.step === "duplicate";
  return (
    <div
      role="status"
      className={`mx-auto flex max-w-xl flex-col items-center rounded-2xl px-6 py-10 text-center ${duplicate ? "bg-[#f5e6cb] text-[#5a3a06]" : "bg-burgundy text-ivory"}`}
    >
      {duplicate ? (
        <TriangleAlert aria-hidden className="size-16" strokeWidth={1.25} />
      ) : (
        <CircleCheck aria-hidden className="size-16" strokeWidth={1.25} />
      )}
      <p className="mt-4 text-lg font-medium">{duplicate ? "Sudah check-in" : "Check-in berhasil"}</p>
      <p className="my-3 font-display text-5xl leading-none [overflow-wrap:anywhere]">{guest.name}</p>
      <p>
        {guest.checkedInCount} orang
        {guest.checkedInAt && `, ${formatStamp(guest.checkedInAt)}`}
      </p>
      <button
        type="button"
        autoFocus
        onClick={next}
        className={`btn mt-8 min-h-14 w-full ${duplicate ? "btn-solid" : "border-ivory bg-ivory text-burgundy"}`}
      >
        Tamu berikutnya
        <ArrowRight aria-hidden className="size-5" />
      </button>
    </div>
  );
}

function Confirm({
  guest,
  onChange,
  onCancel,
}: {
  guest: DoorGuest;
  onChange: (view: View) => void;
  onCancel: () => void;
}) {
  const [people, setPeople] = useState(guest.rsvpCount || guest.quota);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = () =>
    startTransition(async () => {
      try {
        const response = await checkIn(guest.token, people);
        if (response.result === "missing") onChange({ step: "find", notice: "Tamu sudah dihapus." });
        else
          onChange({ step: response.result === "ok" ? "done" : "duplicate", guest: response.guest });
      } catch {
        setError(OFFLINE);
      }
    });

  return (
    <div className="mx-auto max-w-xl space-y-7 rounded-2xl border border-line bg-paper p-6 text-center">
      <div>
        <p className="font-display text-5xl leading-none text-burgundy [overflow-wrap:anywhere]">{guest.name}</p>
        <p className="mt-2 text-muted">
          {guest.group && `${guest.group}. `}
          {guest.rsvpStatus === "attending"
            ? `Konfirmasi ${guest.rsvpCount} orang, kuota ${guest.quota}.`
            : guest.rsvpStatus === "declined"
              ? `Sebelumnya menjawab tidak hadir, kuota ${guest.quota}.`
              : `Belum konfirmasi, kuota ${guest.quota}.`}
        </p>
      </div>
      <div>
        <p className="mb-2">Jumlah yang datang</p>
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            aria-label="Kurangi"
            disabled={people <= 1}
            onClick={() => setPeople(people - 1)}
            className="btn size-14 p-0 text-burgundy"
          >
            <Minus aria-hidden className="size-6" />
          </button>
          <output className="w-20 font-display text-7xl leading-none text-burgundy lining-nums">{people}</output>
          <button
            type="button"
            aria-label="Tambah"
            disabled={people >= 50}
            onClick={() => setPeople(people + 1)}
            className="btn size-14 p-0 text-burgundy"
          >
            <Plus aria-hidden className="size-6" />
          </button>
        </div>
        {people > guest.quota && (
          <p className="mt-2 font-medium text-burgundy">Melebihi kuota undangan.</p>
        )}
      </div>
      <div className="grid gap-2">
        <button type="button" disabled={pending} onClick={submit} className="btn btn-solid min-h-14 text-lg">
          <UserCheck aria-hidden className="size-5" />
          {pending ? "Menyimpan…" : "Check-in"}
        </button>
        <button type="button" disabled={pending} onClick={onCancel} className="btn">
          Batal
        </button>
      </div>
      <p role="alert" className="font-medium text-[#a3161f] empty:hidden">
        {error}
      </p>
    </div>
  );
}

function Find({ notice, onFound }: { notice?: string; onFound: (guest: DoorGuest) => void }) {
  const [message, setMessage] = useState(notice ?? "");
  const [results, setResults] = useState<DoorGuest[] | null>(null);
  const [pending, startTransition] = useTransition();

  const search = (data: FormData) =>
    startTransition(async () => {
      try {
        setResults(await searchGuests(String(data.get("query"))));
        setMessage("");
      } catch {
        setMessage(OFFLINE);
      }
    });

  return (
    <div className="grid items-start gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
      <Scanner onFound={onFound} onMessage={setMessage} />
      <div className="space-y-6 md:rounded-3xl md:border md:border-line md:bg-paper md:p-6 lg:p-8">
        <p role="alert" className="rounded-xl bg-[#f5e6cb] px-4 py-3 text-[#5a3a06] empty:hidden">
          {message}
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            search(new FormData(event.currentTarget));
          }}
        >
          <label htmlFor="query" className="mb-2 block font-medium">
            Cari nama tamu
          </label>
          <div className="flex gap-2">
            <input
              id="query"
              name="query"
              type="search"
              required
              minLength={2}
              className="field min-h-12 rounded-full px-5"
            />
            <button disabled={pending} className="btn btn-solid min-h-12">
              <Search aria-hidden className="size-4.5" />
              Cari
            </button>
          </div>
        </form>
        {results && (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
            {results.map((guest) => (
              <li key={guest.token}>
                <button
                  type="button"
                  onClick={() => onFound(guest)}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-ivory"
                >
                  <span className="mr-auto min-w-0 [overflow-wrap:anywhere]">
                    <span className="block font-medium">{guest.name}</span>
                    <span className="text-sm text-muted">{guest.group}</span>
                  </span>
                  {guest.checkedInAt && <span className="shrink-0 text-sm text-muted">Sudah tiba</span>}
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-5 py-8 text-center text-muted">Tidak ada nama yang cocok.</li>}
          </ul>
        )}
      </div>
    </div>
  );
}

function Scanner({
  onFound,
  onMessage,
}: {
  onFound: (guest: DoorGuest) => void;
  onMessage: (message: string) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active || !video.current) return;
    const element = video.current;
    let cancelled = false;
    let busy = false;
    let rejected = "";
    let stop = () => {};

    void (async () => {
      const { default: QrScanner } = await import("qr-scanner");
      if (cancelled) return;
      const scanner = new QrScanner(
        element,
        async ({ data }) => {
          // The camera reads the same code many times a second.
          if (busy || data === rejected) return;
          busy = true;
          try {
            const guest = await lookupGuest(data);
            if (cancelled) return;
            if (guest) return onFound(guest);
            rejected = data;
            onMessage("Kode ini bukan undangan yang terdaftar. Coba cari namanya.");
          } catch {
            if (!cancelled) onMessage(OFFLINE);
          }
          busy = false;
        },
        { preferredCamera: "environment", maxScansPerSecond: 5, highlightScanRegion: true, returnDetailedScanResult: true },
      );
      stop = () => scanner.destroy();
      try {
        await scanner.start();
        if (cancelled) scanner.destroy();
      } catch {
        if (cancelled) return;
        setActive(false);
        onMessage("Kamera tidak bisa dibuka. Izinkan akses kamera di browser, atau cari nama tamu.");
      }
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, [active, onFound, onMessage]);

  return (
    <div className="relative aspect-square max-h-[calc(100svh-13rem)] min-h-72 w-full overflow-hidden rounded-3xl bg-burgundy-deep text-ivory">
      <video
        ref={video}
        muted
        playsInline
        className={`size-full object-cover ${active ? "" : "invisible"}`}
      />
      {!active && (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 px-6 pb-20 text-center">
          <ScanQrCode aria-hidden className="size-20 text-gold" strokeWidth={1} />
          <p className="max-w-64 text-blush">Arahkan kamera ke kode QR di undangan tamu.</p>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          onMessage("");
          setActive(!active);
        }}
        className={`btn absolute inset-x-5 bottom-5 z-10 min-h-14 text-lg ${active ? "border-ivory/50 bg-burgundy-deep/80 text-ivory" : "border-gold bg-gold text-burgundy-deep hover:bg-ivory"}`}
      >
        {active ? <CameraOff aria-hidden className="size-5" /> : <ScanQrCode aria-hidden className="size-5" />}
        {active ? "Tutup kamera" : "Pindai QR tamu"}
      </button>
    </div>
  );
}
