"use client";

import { Send } from "lucide-react";
import { useActionState, useState } from "react";
import { saveWish } from "@/app/actions/guest";
import { idle, type ActionState } from "@/app/actions/state";
import { FormMessage } from "../form-message";
import { Card } from "../card";
import { WishWall } from "./wish-wall";

type Props = { token: string; guestName: string; coupleNames: string; own: string };

const MAX_LENGTH = 500;

export function Wishes({ token, guestName, coupleNames, own }: Props) {
  const [saves, setSaves] = useState(0);
  const [state, action, pending] = useActionState(async (prev: ActionState, data: FormData) => {
    const next = await saveWish(token, prev, data);
    if (next.status === "success") setSaves((count) => count + 1);
    return next;
  }, idle);
  const [message, setMessage] = useState(own);

  return (
    <Card title="Ucapan dan doa">
      <form action={action} className="mx-auto max-w-xl space-y-5 text-center">
        <p className="text-muted">Ucapan Anda akan terlihat oleh tamu lain.</p>
        {/* A sheet of letter paper: the ruled lines scroll along with the text. */}
        <label className="letter relative -mx-2 block overflow-hidden rounded-2xl bg-[#f8ecd9] p-5 text-left shadow-[0_0.75rem_2rem_rgb(56_9_26/0.14)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-burgundy sm:mx-0 sm:p-8">
          <span className="text-lg text-burgundy">
            Untuk <span className="font-names text-xl italic">{coupleNames}</span>
          </span>
          <textarea
            name="message"
            required
            maxLength={MAX_LENGTH}
            rows={4}
            placeholder="Tulis ucapan dan doa Anda di sini"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="mt-1 block w-full resize-none border-0 bg-transparent text-xl text-ink outline-none placeholder:text-muted"
          />
          <span className="mt-3 flex items-end justify-between gap-4">
            <span className="text-sm text-muted tabular-nums">
              {message.length}/{MAX_LENGTH}
            </span>
            <span className="min-w-0 text-right text-lg text-burgundy [overflow-wrap:anywhere]">
              {guestName}
            </span>
          </span>
        </label>
        <button disabled={pending} className="btn btn-solid min-h-12 px-9">
          <Send aria-hidden className="size-4.5" />
          {pending ? "Menyimpan…" : own ? "Perbarui ucapan" : "Kirim ucapan"}
        </button>
        <FormMessage state={state} />
      </form>
      {/* The new key reloads the list, so a saved wish shows up. */}
      <WishWall key={saves} token={token} />
    </Card>
  );
}
