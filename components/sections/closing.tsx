import { wedding } from "@/lib/wedding";
import { Divider } from "../ornament";
import { ScriptText } from "../script-text";

export function Closing() {
  const { couple, closing } = wedding;
  // The top padding is extra distance from the gifts; the rest fills the last screen, text centred.
  return (
    <footer
      data-scene="closing"
      className="film-text flex min-h-[125svh] flex-col items-center justify-center px-6 pt-[25svh] text-center"
    >
      <Divider />
      <p data-reveal className="mt-6 max-w-xl font-display text-2xl leading-snug sm:text-3xl">
        {closing}
      </p>
      <p className="mt-8 whitespace-nowrap text-[min(12vw,9rem)]">
        <ScriptText className="text-gold">
          {couple.first.nickname} &amp; {couple.second.nickname}
        </ScriptText>
      </p>
    </footer>
  );
}
