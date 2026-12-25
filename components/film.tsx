"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Petals } from "./petals";

export type Shot = { id: string; src: StaticImageData; position: string; shade?: number };

/** How long the title stays before the page glides on to the event details. */
const TITLE_MS = 3500;
const GLIDE_MS = 2000;

/** Scrolls slowly to an element. Any touch, wheel, key or click hands control back to the guest. */
function glideTo(id: string, delay: number) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  let frame = 0;

  const stop = () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    inputs.forEach((name) => removeEventListener(name, stop));
  };
  const timer = setTimeout(() => {
    const from = scrollY;
    const started = performance.now();
    const step = (now: number) => {
      const t = reduced ? 1 : Math.min(Math.max((now - started) / GLIDE_MS, 0), 1);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      // Measured on every frame, so late layout shifts cannot make it miss.
      const to = target.getBoundingClientRect().top + scrollY;
      scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
      if (t < 1) frame = requestAnimationFrame(step);
      else stop();
    };
    frame = requestAnimationFrame(step);
  }, delay);

  inputs.forEach((name) => addEventListener(name, stop, { passive: true }));
  return stop;
}

/**
 * The stage. Photos stay fixed behind the page and cross-fade as each `data-scene` section
 * reaches the middle of the screen.
 */
export function Film({
  shots,
  first,
  second,
  date,
  guestName,
  music,
  children,
}: {
  shots: Shot[];
  first: string;
  second: string;
  date: string;
  guestName?: string;
  music: string | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const [playing, setPlaying] = useState(false);
  const main = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);

  // While the cover is up the page is locked, so it must be at the top: a reload would otherwise
  // restore the old position and leave the guest stuck far away from the button.
  useEffect(() => {
    if (open) return;
    const root = document.documentElement;
    const { scrollRestoration } = history;
    history.scrollRestoration = "manual";
    scrollTo({ top: 0, behavior: "instant" });
    root.style.overflow = "hidden";

    // Trying to scroll opens the invitation too, so the cover never feels frozen.
    let touchY = 0;
    const onWheel = (event: WheelEvent) => event.deltaY > 4 && setOpen(true);
    const onTouchStart = (event: TouchEvent) => void (touchY = event.touches[0].clientY);
    const onTouchMove = (event: TouchEvent) =>
      touchY - event.touches[0].clientY > 24 && setOpen(true);
    const onKey = (event: KeyboardEvent) =>
      ["ArrowDown", "PageDown", "End"].includes(event.key) && setOpen(true);
    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, { passive: true });
    addEventListener("keydown", onKey);

    return () => {
      root.style.overflow = "";
      history.scrollRestoration = scrollRestoration;
      removeEventListener("wheel", onWheel);
      removeEventListener("touchstart", onTouchStart);
      removeEventListener("touchmove", onTouchMove);
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    main.current?.focus({ preventScroll: true });
    return glideTo("acara", TITLE_MS);
  }, [open]);

  useEffect(() => {
    if (!open || !main.current) return;
    const scenes = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = shots.findIndex((shot) => shot.id === (entry.target as HTMLElement).dataset.scene);
          if (index < 0) continue;
          setActive(index);
          setLoaded((count) => Math.max(count, index + 1));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-seen", "");
          reveals.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    main.current.querySelectorAll("[data-scene]").forEach((element) => scenes.observe(element));
    main.current.querySelectorAll("[data-reveal]").forEach((element) => reveals.observe(element));
    return () => {
      scenes.disconnect();
      reveals.disconnect();
    };
  }, [open, shots]);

  function begin() {
    setOpen(true);
    // Browsers only allow sound after a tap, and this is one.
    audio.current?.play().catch(() => {});
  }

  return (
    <div data-opened={open} className="bg-burgundy-deep text-ivory">
      <noscript>
        <style>{"[data-reveal],[data-reveal] *{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important;stroke-dashoffset:0!important}"}</style>
      </noscript>

      <div aria-hidden className="grain fixed inset-x-0 top-0 h-lvh overflow-hidden">
        {shots.map((shot, index) => (
          <div key={shot.id} data-active={index === active} className="shot absolute inset-0">
            {index <= loaded && (
              <div className="camera absolute inset-0">
                <Image
                  src={shot.src}
                  alt=""
                  fill
                  preload={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  sizes="(orientation: portrait) 150vh, 100vw"
                  style={{ objectPosition: shot.position }}
                  className="object-cover"
                />
              </div>
            )}
            <div className="absolute inset-0 bg-burgundy-deep" style={{ opacity: shot.shade ?? 0 }} />
          </div>
        ))}
        <div className="soft-focus absolute inset-0">
          <Image
            src={shots[0].src}
            alt=""
            fill
            sizes="320px"
            style={{ objectPosition: shots[0].position }}
            className="scale-110 object-cover blur-lg brightness-75"
          />
        </div>
        <div className="light absolute -inset-1/4 bg-[radial-gradient(35%_35%_at_65%_30%,rgb(255_190_130/0.38),transparent)] mix-blend-screen" />
        <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_50%_45%,transparent_35%,rgb(30_4_11/0.72))]" />
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/85 via-burgundy-deep/25 to-burgundy-deep/35" />
      </div>
      <Petals />

      <main ref={main} tabIndex={-1} className="relative z-10 overflow-x-clip outline-none">
        <section
          data-scene={shots[0].id}
          // Once open, the section ends sooner but its padding keeps the title mid-screen, so the event
          // details follow closely.
          className={`film-text flex flex-col items-center justify-center px-5 text-center ${open ? "h-[82svh] pt-[18svh]" : "h-svh"}`}
        >
          {!open && <p className="fade font-display text-2xl sm:text-3xl">Undangan pernikahan</p>}
          {/* The key replays the handwriting when the title appears. */}
          <h1
            key={String(open)}
            className={`my-6 transition-none ${open ? "text-[min(27vw,17svh)] md:text-[min(12.5vw,28svh)]" : "text-[min(21vw,13svh)] md:text-[min(10vw,20svh)]"}`}
          >
            <span className="script write">{first}</span>{" "}
            {/* On phones the ampersand sits centred on its own line, between the names. */}
            <span className="block text-[0.6em] leading-none text-gold md:inline md:text-[0.8em]">
              <span className="script write write-late">&amp;</span>
            </span>{" "}
            <span className="block md:inline">
              <span className="script write write-late">{second}</span>
            </span>
          </h1>
          <p
            className={`fade font-display lining-nums ${open ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"}`}
          >
            {date}
          </p>
          {!open && (
            <div className="fade mt-[7svh] flex flex-col items-center gap-6">
              <p className="max-w-[80vw]">
                <span className="block text-blush">Kepada Yth.</span>
                <span className="mt-1 line-clamp-2 font-display text-3xl [overflow-wrap:anywhere]">
                  {guestName ?? "Bapak/Ibu/Saudara/i"}
                </span>
              </p>
              <button
                type="button"
                onClick={begin}
                className="btn min-h-13 border-gold bg-gold px-10 text-burgundy-deep hover:bg-transparent hover:text-gold"
              >
                Buka undangan
              </button>
            </div>
          )}
        </section>
        <div inert={!open}>{children}</div>
      </main>

      <div aria-hidden className="pointer-events-none fixed inset-0 z-20">
        <div className="bar top-0" />
        <div className="bar bottom-0" />
      </div>

      {music && (
        <>
          <audio
            ref={audio}
            src={music}
            loop
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          {open && (
            <button
              type="button"
              onClick={() => (playing ? audio.current?.pause() : audio.current?.play().catch(() => {}))}
              className="btn fixed right-4 bottom-4 z-30 border-gold/60 bg-burgundy-deep/80 px-4 text-sm text-ivory"
            >
              {playing ? "Jeda musik" : "Putar musik"}
            </button>
          )}
        </>
      )}
    </div>
  );
}
