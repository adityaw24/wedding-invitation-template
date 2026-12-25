"use client";

import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}
const currentSecond = () => Math.floor(Date.now() / 1000);

export function Countdown({ start, end }: { start: string; end: string }) {
  // The server does not know the visitor's "now", so it renders dashes.
  const now = useSyncExternalStore(subscribe, currentSecond, () => null);
  const left = now === null ? null : Math.floor(Date.parse(start) / 1000) - now;

  if (now !== null && left !== null && left <= 0) {
    return (
      <p className="font-display text-4xl text-blush">
        {now * 1000 < Date.parse(end) ? "Hari ini kami menikah" : "Kami sudah resmi menikah"}
      </p>
    );
  }

  const parts = [
    ["hari", left === null ? null : Math.floor(left / 86400)],
    ["jam", left === null ? null : Math.floor(left / 3600) % 24],
    ["menit", left === null ? null : Math.floor(left / 60) % 60],
    ["detik", left === null ? null : left % 60],
  ] as const;

  return (
    <dl className="flex justify-center divide-x divide-gold/40">
      {parts.map(([label, value]) => (
        <div key={label} className="flex w-[4.75rem] flex-col-reverse items-center sm:w-28">
          <dt className="text-sm text-blush">{label}</dt>
          <dd className="font-display text-4xl leading-none tabular-nums lining-nums sm:text-5xl">
            {value === null ? "–" : String(value).padStart(2, "0")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
