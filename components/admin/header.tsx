import { ExternalLink, KeyRound, LogOut, ScanLine, Users } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import type { Role } from "@/lib/session";
import { coupleNames } from "@/lib/wedding";

const item =
  "flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-2.5 sm:px-4 transition-colors hover:bg-ivory/10";

export function AdminHeader({ role, current }: { role: Role; current: "guests" | "checkin" | "password" }) {
  const links = [
    { id: "guests", href: "/admin", label: "Tamu", icon: Users, show: role === "admin" },
    { id: "checkin", href: "/admin/checkin", label: "Check-in", icon: ScanLine, show: true },
  ];
  return (
    <header className="sticky top-0 z-20 bg-burgundy-deep text-ivory">
      <div className="mx-auto flex max-w-6xl items-center gap-0.5 px-2 py-2 sm:gap-1 sm:px-8">
        <p className="mr-auto hidden font-names italic text-3xl leading-none text-gold sm:block">
          {coupleNames}
        </p>
        <nav aria-label="Admin" className="flex gap-1">
          {links
            .filter((link) => link.show)
            .map(({ id, href, label, icon: Icon }) => (
              <Link
                key={id}
                href={href}
                aria-current={id === current ? "page" : undefined}
                className={`${item} aria-[current=page]:bg-ivory aria-[current=page]:text-burgundy`}
              >
                <Icon aria-hidden className="size-4.5" />
                {label}
              </Link>
            ))}
        </nav>
        {role === "admin" && (
          <Link
            href="/admin/password"
            aria-label="Ganti password"
            title="Ganti password"
            aria-current={current === "password" ? "page" : undefined}
            className={`${item} ml-auto aria-[current=page]:bg-ivory aria-[current=page]:text-burgundy sm:ml-4`}
          >
            <KeyRound aria-hidden className="size-4.5" />
          </Link>
        )}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          aria-label="Lihat undangan"
          title="Lihat undangan"
          className={`${item} ${role === "admin" ? "" : "ml-auto sm:ml-4"}`}
        >
          <ExternalLink aria-hidden className="size-4.5" />
        </a>
        <form action={logout}>
          <button aria-label="Keluar" title="Keluar" className={item}>
            <LogOut aria-hidden className="size-4.5" />
          </button>
        </form>
      </div>
    </header>
  );
}
