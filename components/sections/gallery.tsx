import Image from "next/image";
import { wedding } from "@/lib/wedding";

/** Two strips of film running in opposite directions. */
export function Gallery() {
  const { gallery } = wedding;
  const half = Math.ceil(gallery.length / 2);
  const rows = [gallery.slice(0, half), gallery.slice(half)].filter((row) => row.length > 0);

  return (
    <section
      data-scene="gallery"
      aria-label="Galeri foto"
      className="flex flex-col justify-center gap-4 py-[13svh] sm:gap-6"
    >
      {rows.map((row, index) => (
        <div key={index} data-reveal className="reel-row overflow-hidden [scrollbar-width:none]">
          <ul className={`reel flex w-max ${index ? "reel-back" : ""}`}>
            {/* Four copies: the strip moves by half its width, so the loop has no seam. */}
            {[0, 1, 2, 3].flatMap((copy) =>
              row.map((photo) => (
                <li
                  key={`${copy}-${photo.src.src}`}
                  aria-hidden={copy > 0}
                  className="relative mr-4 h-[36svh] shrink-0 border border-gold/50 p-1.5 sm:mr-6 sm:h-[40svh]"
                >
                  <Image
                    src={photo.src}
                    alt={copy ? "" : photo.alt}
                    sizes="(min-width: 640px) 60svh, 54svh"
                    className="h-full w-auto max-w-none"
                  />
                </li>
              )),
            )}
          </ul>
        </div>
      ))}
    </section>
  );
}
