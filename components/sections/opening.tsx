import { wedding } from "@/lib/wedding";
import { Divider } from "../ornament";

export function Opening() {
  return (
    <section
      data-scene="opening"
      className="film-text flex flex-col items-center px-6 pt-[14svh] pb-[36svh] text-center"
    >
      <Divider />
      <p className="mt-8 max-w-3xl font-display text-[clamp(1.625rem,4.2vw,3.25rem)] leading-[1.25]">
        {wedding.opening.split(" ").map((word, index) => (
          <span key={index}>
            <span
              data-reveal
              style={{ "--order": index * 0.5 } as React.CSSProperties}
              className="inline-block"
            >
              {word}
            </span>{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
