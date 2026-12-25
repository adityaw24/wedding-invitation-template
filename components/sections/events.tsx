import { formatDate, formatTime } from "@/lib/format";
import { wedding } from "@/lib/wedding";
import { Countdown } from "../countdown";
import { Divider } from "../ornament";

const order = (index: number) => ({ "--order": index }) as React.CSSProperties;

export function Events() {
  const { events, timeZoneLabel } = wedding;
  const [weekday, day] = formatDate(events[0].start).split(", ");
  const venues = events.filter(
    (event, index) => events.findIndex((other) => other.venue === event.venue) === index,
  );

  return (
    <section
      id="acara"
      data-scene="event"
      aria-labelledby="acara-judul"
      className="film-text flex min-h-svh flex-col items-center justify-center px-5 py-[7svh] text-center"
    >
      <h2 id="acara-judul">
        <span className="sr-only">Waktu dan tempat: </span>
        <span data-reveal className="block font-display text-[min(9vw,5.5svh)] leading-none text-gold">
          {weekday}
        </span>{" "}
        <span
          data-reveal
          style={order(3)}
          className="mt-2 block font-display text-[min(12vw,14svh)] leading-[0.95] lining-nums"
        >
          {day}
        </span>
      </h2>
      <Divider className="mt-5" />

      <div className="mt-6 flex w-full max-w-3xl divide-x divide-gold/50">
        {events.map((event, index) => (
          <article key={event.name} data-reveal style={order(4 + index * 2)} className="flex-1 px-2">
            <h3 className="font-display text-3xl sm:text-4xl">{event.name}</h3>
            <p className="mt-1 font-display text-[min(12vw,11svh)] leading-none text-gold lining-nums">
              {formatTime(event.start)}
            </p>
            <p className="mt-2 text-sm sm:text-lg">
              sampai {formatTime(event.end)} {timeZoneLabel}
            </p>
          </article>
        ))}
      </div>

      {venues.map((event) => (
        <div key={event.venue} data-reveal style={order(8)} className="mt-[3.5svh]">
          <p className="font-display text-[2rem] leading-tight text-balance sm:text-5xl">{event.venue}</p>
          <p className="mt-2">{event.address}</p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.mapQuery)}`}
            target="_blank"
            rel="noreferrer"
            className="btn mt-5 min-h-12 border-gold bg-gold px-9 text-burgundy-deep hover:bg-transparent hover:text-gold"
          >
            Petunjuk arah
          </a>
        </div>
      ))}
      <div data-reveal style={order(10)} className="mt-[3.5svh]">
        <Countdown start={events[0].start} end={events[events.length - 1].end} />
      </div>
    </section>
  );
}
