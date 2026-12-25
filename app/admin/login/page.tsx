import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Corner } from "@/components/ornament";
import { getRole } from "@/lib/session";
import { coupleNames, wedding } from "@/lib/wedding";

export const metadata = { title: "Masuk" };

export default async function LoginPage() {
  const role = await getRole();
  if (role) redirect(role === "admin" ? "/admin" : "/admin/checkin");
  const { src, position } = wedding.scenes.cover;
  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-burgundy-deep px-4 py-8 sm:px-8">
      <Image
        src={src}
        alt=""
        fill
        preload
        sizes="(orientation: portrait) 150vh, 100vw"
        style={{ objectPosition: position }}
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-burgundy-deep via-burgundy-deep/55 to-burgundy-deep/45" />
      <div className="w-full max-w-md">
        <p className="film-text mb-7 text-center font-names text-[min(12vw,3.75rem)] leading-tight text-ivory italic sm:mb-10">
          {coupleNames}
        </p>
        <div className="relative overflow-hidden rounded-3xl bg-paper p-6 pt-9 shadow-[0_2rem_6rem_rgb(20_2_7/0.55)] sm:p-10 sm:pt-12">
          <Corner still className="-top-3 -right-3 w-36! -scale-x-100 text-[#b98f55]! opacity-40" />
          <div className="relative">
            <h1 className="font-display text-4xl leading-none text-burgundy sm:text-5xl">Kelola undangan</h1>
            <p className="mt-3 mb-7 text-muted">Masuk sebagai pengantin atau petugas penerima tamu.</p>
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
