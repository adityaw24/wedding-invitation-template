import { Corner, Divider } from "./ornament";

/** A paper card lying over the film. Holds everything a guest fills in or copies. */
export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-4 py-[12svh] sm:px-8">
      <div
        data-reveal
        className="relative mx-auto max-w-2xl overflow-hidden bg-paper px-6 pt-28 pb-14 text-ink shadow-[0_2rem_6rem_rgb(20_2_7/0.55)] sm:px-14 sm:pt-32 sm:pb-20"
      >
        <div className="pointer-events-none absolute inset-3 border border-[#b98f55]/50" />
        <Corner className="top-0 left-0 w-48! text-[#b98f55]! sm:w-60!" />
        <Corner className="right-0 bottom-0 w-48! rotate-180 text-[#b98f55]! opacity-50 sm:w-60!" />
        <div className="relative">
          <h2 className="text-center font-display text-[clamp(2.5rem,12vw,3.75rem)] leading-none text-burgundy">
            {title}
          </h2>
          <Divider className="mt-6 mb-10 w-52! text-[#b98f55]!" />
          {children}
        </div>
      </div>
    </section>
  );
}
