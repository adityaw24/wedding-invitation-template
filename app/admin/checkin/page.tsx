import { CheckIn } from "@/components/admin/check-in";
import { AdminHeader } from "@/components/admin/header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Check-in" };

export default async function CheckInPage() {
  const role = await requireRole("usher");
  return (
    <>
      <AdminHeader role={role} current="checkin" />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <h1 className="mb-6 font-display text-5xl leading-none text-burgundy sm:text-6xl">Check-in tamu</h1>
        <CheckIn />
      </main>
    </>
  );
}
