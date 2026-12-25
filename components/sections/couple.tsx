import { wedding } from "@/lib/wedding";
import { ScriptText } from "../script-text";

export function Couple() {
  const { first, second } = wedding.couple;
  return [first, second].map((person, index) => (
    <section
      key={person.nickname}
      data-scene={index ? "second" : "first"}
      className={`film-text flex flex-col px-6 pt-[19svh] pb-[22svh] sm:px-[8vw] ${index ? "items-end text-right" : ""}`}
    >
      <h2>
        <span aria-hidden className="block text-[min(30vw,16rem)] text-gold">
          <ScriptText>{person.nickname}</ScriptText>
        </span>
        <span
          data-reveal
          style={{ "--order": 5 } as React.CSSProperties}
          className="mt-4 block font-display text-4xl leading-tight sm:text-6xl"
        >
          {person.fullName}
        </span>
      </h2>
      <p data-reveal style={{ "--order": 7 } as React.CSSProperties} className="mt-3 text-[1.375rem] leading-snug text-balance sm:text-3xl">
        {person.parents}
      </p>
    </section>
  ));
}
