import { notFound } from "next/navigation";
import { Invitation } from "@/components/invitation";
import { Gifts } from "@/components/sections/gifts";
import { Rsvp } from "@/components/sections/rsvp";
import { Wishes } from "@/components/sections/wishes";
import { formatDate } from "@/lib/format";
import { findGuest, findWish, guestUrl } from "@/lib/guests";
import { qrSvg } from "@/lib/qr";
import { isQrShown } from "@/lib/settings";
import { coupleNames, wedding } from "@/lib/wedding";

export default async function GuestInvitation({ params }: PageProps<"/u/[token]">) {
  const { token } = await params;
  const guest = await findGuest(token);
  if (!guest) notFound();

  const attending = guest.rsvpStatus === "attending";
  const [wish, qr] = await Promise.all([
    findWish(guest.id),
    attending ? isQrShown().then((shown) => (shown ? qrSvg(guestUrl(token)) : null)) : null,
  ]);

  return (
    <Invitation guestName={guest.name}>
      <Rsvp
        token={token}
        guestName={guest.name}
        quota={guest.quota}
        status={guest.rsvpStatus}
        count={guest.rsvpCount}
        qr={qr}
        date={formatDate(wedding.events[0].start)}
        venue={wedding.events[0].venue}
      />
      <Wishes token={token} guestName={guest.name} coupleNames={coupleNames} own={wish} />
      <Gifts />
    </Invitation>
  );
}
