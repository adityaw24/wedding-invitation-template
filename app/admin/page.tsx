import { desc, eq } from "drizzle-orm";
import { TriangleAlert } from "lucide-react";
import { Dashboard } from "@/components/admin/dashboard";
import { AdminHeader } from "@/components/admin/header";
import { QrSwitch } from "@/components/admin/qr-switch";
import { Summary } from "@/components/admin/summary";
import { getDb, guests, wishes } from "@/lib/db";
import { guestUrl } from "@/lib/guests";
import { requireRole } from "@/lib/session";
import { isQrShown } from "@/lib/settings";
import { wedding } from "@/lib/wedding";
import { invitationMessage } from "@/lib/whatsapp";

export const metadata = { title: "Tamu" };

export default async function AdminPage() {
  const role = await requireRole("admin");
  const db = getDb();
  const [allGuests, allWishes, qrShown] = await Promise.all([
    db.select().from(guests).orderBy(guests.name),
    db
      .select({ id: wishes.id, name: guests.name, message: wishes.message, hidden: wishes.hidden })
      .from(wishes)
      .innerJoin(guests, eq(wishes.guestId, guests.id))
      .orderBy(desc(wishes.createdAt)),
    isQrShown(),
  ]);

  const rows = allGuests.map((guest) => {
    const link = guestUrl(guest.token);
    const text = invitationMessage(guest.name, link);
    return {
      ...guest,
      link,
      whatsapp: `https://wa.me/${guest.phone ?? ""}?text=${encodeURIComponent(text)}`,
    };
  });

  const count = (test: (guest: (typeof rows)[number]) => boolean) => rows.filter(test).length;
  const sum = (key: "rsvpCount" | "checkedInCount") => rows.reduce((n, guest) => n + guest[key], 0);

  return (
    <>
      <AdminHeader role={role} current="guests" />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <h1 className="mb-6 font-display text-5xl leading-none text-burgundy sm:text-6xl">
          Tamu undangan
        </h1>
        {wedding.isPlaceholder && (
          <p className="mb-6 flex gap-3 rounded-2xl bg-[#f5e6cb] p-4 text-[#5a3a06]">
            <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
            <span>
              Isi undangan masih contoh. Ganti nama, tanggal, lokasi, dan rekening di{" "}
              <code>lib/wedding.ts</code> sebelum link dibagikan.
            </span>
          </p>
        )}
        <Summary
          totals={{
            invitations: rows.length,
            attending: count((guest) => guest.rsvpStatus === "attending"),
            declined: count((guest) => guest.rsvpStatus === "declined"),
            pending: count((guest) => !guest.rsvpStatus),
            people: sum("rsvpCount"),
            arrivedInvitations: count((guest) => !!guest.checkedInAt),
            arrivedPeople: sum("checkedInCount"),
          }}
        />
        <QrSwitch enabled={qrShown} />
        <div className="mt-10">
          <Dashboard guests={rows} wishes={allWishes} />
        </div>
      </main>
    </>
  );
}
