import { AdminHeader } from "@/components/admin/header";
import { PasswordForm } from "@/components/admin/password-form";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Ganti password" };

export default async function PasswordPage() {
  const role = await requireRole("admin");
  return (
    <>
      <AdminHeader role={role} current="password" />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-8 sm:py-12 md:grid-cols-[1fr_1.3fr] md:gap-12">
        <div>
          <h1 className="font-display text-5xl leading-none text-burgundy sm:text-6xl">Ganti password</h1>
          <p className="mt-3 max-w-sm text-muted">
            Untuk akun admin. Perangkat lain yang masuk sebagai admin akan otomatis keluar.
          </p>
        </div>
        <PasswordForm />
      </main>
    </>
  );
}
