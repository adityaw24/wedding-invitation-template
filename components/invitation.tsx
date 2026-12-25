import { formatDate } from "@/lib/format";
import { wedding } from "@/lib/wedding";
import { Film } from "./film";
import { Closing } from "./sections/closing";
import { Couple } from "./sections/couple";
import { Events } from "./sections/events";
import { Gallery } from "./sections/gallery";
import { Opening } from "./sections/opening";

/** `children` holds the sections that only guests with a personal link get. */
export function Invitation({
  guestName,
  children,
}: {
  guestName?: string;
  children?: React.ReactNode;
}) {
  const { scenes, couple, events, music } = wedding;
  const shots = Object.entries(scenes)
    .filter(([id]) => id !== "guest" || children)
    .map(([id, scene]) => ({ id, ...scene }));

  return (
    <Film
      shots={shots}
      first={couple.first.nickname}
      second={couple.second.nickname}
      date={formatDate(events[0].start)}
      guestName={guestName}
      music={music}
    >
      <Events />
      <Opening />
      <Couple />
      <Gallery />
      {children && <div data-scene="guest">{children}</div>}
      <Closing />
    </Film>
  );
}
