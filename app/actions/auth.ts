"use server";

import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, loginAttempts } from "@/lib/db";
import {
  checkPassword,
  createSession,
  destroySession,
  requireRole,
  roleForPassword,
  setPassword,
} from "@/lib/session";
import { done, fail, type ActionState } from "./state";

const MAX_ATTEMPTS = 10;

const MIN_LENGTH = 10;
const MAX_LENGTH = 200;
const blockedMessage = "Terlalu banyak percobaan. Coba lagi dalam 15 menit.";

/** Counts one password guess from this address. Call `clear` once the guess was right. */
async function countAttempt() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  // Count first, in one statement, so parallel guesses cannot slip past the limit.
  const [attempt] = await getDb()
    .insert(loginAttempts)
    .values({ ip, count: 1, resetAt: sql`now() + interval '15 minutes'` })
    .onConflictDoUpdate({
      target: loginAttempts.ip,
      set: {
        count: sql`case when ${loginAttempts.resetAt} <= now() then 1 else ${loginAttempts.count} + 1 end`,
        resetAt: sql`case when ${loginAttempts.resetAt} <= now() then now() + interval '15 minutes' else ${loginAttempts.resetAt} end`,
      },
    })
    .returning({ count: loginAttempts.count });
  return {
    blocked: attempt.count > MAX_ATTEMPTS,
    clear: () => getDb().delete(loginAttempts).where(eq(loginAttempts.ip, ip)),
  };
}

const read = (formData: FormData, key: string) =>
  String(formData.get(key) ?? "").slice(0, MAX_LENGTH + 1);

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const attempt = await countAttempt();
  if (attempt.blocked) return fail(blockedMessage);

  const role = await roleForPassword(read(formData, "password"));
  if (!role) return fail("Password salah.");

  await attempt.clear();
  await createSession(role);
  redirect(role === "admin" ? "/admin" : "/admin/checkin");
}

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("admin");
  const next = read(formData, "next");
  if (next.length < MIN_LENGTH) return fail(`Password baru minimal ${MIN_LENGTH} karakter.`);
  if (next.length > MAX_LENGTH) return fail(`Password baru maksimal ${MAX_LENGTH} karakter.`);
  if (next !== read(formData, "repeat")) return fail("Kedua password baru tidak sama.");

  const attempt = await countAttempt();
  if (attempt.blocked) return fail(blockedMessage);
  if (!(await checkPassword("admin", read(formData, "current"))))
    return fail("Password sekarang salah.");
  await attempt.clear();

  if (await checkPassword("admin", next)) return fail("Password baru sama dengan yang lama.");
  // One login form serves both roles, so the passwords must differ.
  if (await checkPassword("usher", next)) return fail("Password ini sudah dipakai untuk petugas.");

  await setPassword("admin", next);
  // Every admin session is now signed out. Keep this one.
  await createSession("admin");
  return done("Password berhasil diganti. Perangkat lain yang masuk sebagai admin otomatis keluar.");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
