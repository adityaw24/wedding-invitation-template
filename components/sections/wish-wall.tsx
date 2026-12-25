"use client";

import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { WishPage } from "@/lib/guests";

const looks = [
  { note: "bg-[#f8ecd9] text-burgundy", seal: "bg-burgundy text-gold", name: "text-muted" },
  { note: "ml-auto bg-burgundy text-ivory", seal: "bg-gold text-burgundy-deep", name: "text-blush" },
  { note: "bg-[#f3dcd6] text-burgundy", seal: "bg-burgundy text-gold", name: "text-[#6b474b]" },
  { note: "ml-auto bg-[#ecd5ab] text-burgundy-deep", seal: "bg-burgundy text-gold", name: "text-[#5c3a1c]" },
];

/** First letter of the name itself, past a title such as "Bapak" or "Ibu". */
const initial = (name: string) =>
  (name.replace(/^(bapak|bpk\.?|ibu|bu|pak|sdr\.?|sdri\.?|kak|mas|mbak)\s+/i, "")[0] ?? "").toUpperCase();

/** Loads the first wishes once the guest scrolls near them, and the rest on request. */
export function WishWall({ token }: { token: string }) {
  const [wishes, setWishes] = useState<WishPage["wishes"]>([]);
  const [status, setStatus] = useState<"first" | "more" | "loading" | "failed" | "end">("first");
  const sentinel = useRef<HTMLParagraphElement>(null);
  const last = wishes.at(-1)?.id;

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await fetch(`/u/${token}/wishes${last ? `?after=${last}` : ""}`, { signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const page: WishPage = await response.json();
        if (signal?.aborted) return;
        setWishes((shown) => [...shown, ...page.wishes]);
        setStatus(page.more ? "more" : "end");
      } catch {
        if (!signal?.aborted) setStatus("failed");
      }
    },
    [token, last],
  );

  useEffect(() => {
    if (status !== "first" || !sentinel.current) return;
    const request = new AbortController();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        load(request.signal);
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(sentinel.current);
    return () => {
      observer.disconnect();
      request.abort();
    };
  }, [status, load]);

  const loadMore = () => {
    setStatus("loading");
    load();
  };

  if (status === "end" && wishes.length === 0) return null;
  return (
    <div className="mt-14">
      <ul aria-label="Ucapan dari tamu" className="space-y-6">
        {wishes.map((wish, index) => {
          const look = looks[index % looks.length];
          return (
            <li
              key={wish.id}
              className={`relative w-[92%] rounded-2xl p-5 pb-6 shadow-[0_0.5rem_1.5rem_rgb(56_9_26/0.14)] [overflow-wrap:anywhere] sm:w-[82%] sm:p-7 ${look.note}`}
            >
              <p className="text-xl leading-relaxed whitespace-pre-line sm:text-2xl">
                {wish.message}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span
                  aria-hidden
                  className={`grid size-10 shrink-0 place-items-center rounded-full font-display text-xl leading-none ${look.seal}`}
                >
                  {initial(wish.name)}
                </span>
                <span className={`min-w-0 ${look.name}`}>{wish.name}</span>
              </div>
            </li>
          );
        })}
      </ul>
      {status === "first" && (
        <p ref={sentinel} className="flex items-center justify-center gap-2 py-8 text-muted">
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
          Memuat ucapan…
        </p>
      )}
      {status === "failed" && (
        <p role="alert" className="mt-8 text-center text-muted">
          Ucapan belum bisa dimuat. Periksa koneksi, lalu coba lagi.
        </p>
      )}
      {(status === "more" || status === "loading" || status === "failed") && (
        <button
          type="button"
          onClick={loadMore}
          disabled={status === "loading"}
          className="relative mx-auto mt-8 mb-20 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-burgundy px-7 text-burgundy transition-colors hover:bg-burgundy hover:text-ivory disabled:cursor-wait disabled:opacity-70"
        >
          {status === "loading" && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
          {status === "loading" ? "Memuat…" : status === "failed" ? "Coba lagi" : "Muat lebih banyak"}
        </button>
      )}
    </div>
  );
}
