import "server-only";
import { formatDate, formatTime } from "./format";
import { wedding } from "./wedding";

const { couple, events, timeZoneLabel, whatsappMessage } = wedding;

const time = (event: (typeof events)[number]) => `${formatTime(event.start)} ${timeZoneLabel}`;
const place = (event: (typeof events)[number]) => `${event.venue}, ${event.address}`;

/** Date and place are written once when every event shares them. */
function schedule(): string {
  const [first] = events;
  const shared = events.every(
    (event) => formatDate(event.start) === formatDate(first.start) && place(event) === place(first),
  );
  if (!shared)
    return events
      .map((event) => `*${event.name}*\n${formatDate(event.start)}, ${time(event)}\n${place(event)}`)
      .join("\n\n");
  return [
    `Hari, tanggal: ${formatDate(first.start)}`,
    ...events.map((event) => `${event.name}: ${time(event)}`),
    `Tempat: ${place(first)}`,
  ].join("\n");
}

const details: Record<string, string> = {
  pasangan: `${couple.first.fullName} & ${couple.second.fullName}`,
  panggilan: `${couple.first.nickname} & ${couple.second.nickname}`,
  acara: schedule(),
};

/** Fills the template in one pass, so a guest name containing "{link}" stays plain text. */
export function invitationMessage(name: string, link: string): string {
  const values: Record<string, string> = { ...details, nama: name, link };
  return whatsappMessage.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
