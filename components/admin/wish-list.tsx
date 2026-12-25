"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTransition } from "react";
import { setWishHidden } from "@/app/actions/admin";

export type Wish = { id: string; name: string; message: string; hidden: boolean };

export function WishList({ wishes }: { wishes: Wish[] }) {
  const [pending, startTransition] = useTransition();
  if (wishes.length === 0)
    return (
      <p className="rounded-2xl border border-line bg-paper px-6 py-14 text-center text-muted">
        Belum ada ucapan. Ucapan tamu akan muncul di sini.
      </p>
    );
  return (
    <ul className="gap-4 md:columns-2">
      {wishes.map((wish) => {
        const Icon = wish.hidden ? Eye : EyeOff;
        return (
          <li
            key={wish.id}
            className={`mb-4 break-inside-avoid rounded-2xl border border-line p-6 ${wish.hidden ? "border-dashed" : "bg-paper"}`}
          >
            <p
              className={`font-display text-2xl leading-snug whitespace-pre-line [overflow-wrap:anywhere] ${wish.hidden ? "text-muted" : "text-burgundy"}`}
            >
              {wish.message}
            </p>
            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="min-w-0 text-muted [overflow-wrap:anywhere]">
                {wish.name}
                {wish.hidden && " (disembunyikan)"}
              </p>
              <button
                type="button"
                disabled={pending}
                className="flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 text-burgundy hover:bg-ivory disabled:opacity-50"
                onClick={() => startTransition(() => setWishHidden(wish.id, !wish.hidden))}
              >
                <Icon aria-hidden className="size-4.5" />
                {wish.hidden ? "Tampilkan" : "Sembunyikan"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
