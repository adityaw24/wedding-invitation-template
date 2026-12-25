import "server-only";
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, passwords } from "@/lib/db";

export type Role = "admin" | "usher";

const COOKIE = "wedding_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const envPassword = (role: Role) =>
  requiredEnv(role === "admin" ? "ADMIN_PASSWORD" : "USHER_PASSWORD");

const digest = (value: string) => createHash("sha256").update(value).digest();
const safeEqual = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

const derive = promisify<string, string, number, Buffer>(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  return `${salt}.${(await derive(password, salt, 64)).toString("base64url")}`;
}

async function storedHash(role: Role): Promise<string | null> {
  const [row] = await getDb()
    .select({ hash: passwords.hash })
    .from(passwords)
    .where(eq(passwords.role, role));
  return row?.hash ?? null;
}

/** A password changed in the admin area replaces the one in the environment. */
export async function checkPassword(role: Role, password: string): Promise<boolean> {
  const stored = await storedHash(role);
  if (!stored) return safeEqual(password, envPassword(role));
  const [salt, hash] = stored.split(".");
  return safeEqual((await derive(password, salt, 64)).toString("base64url"), hash);
}

export async function setPassword(role: Role, password: string) {
  const hash = await hashPassword(password);
  await getDb()
    .insert(passwords)
    .values({ role, hash })
    .onConflictDoUpdate({ target: passwords.role, set: { hash, updatedAt: sql`now()` } });
}

// The role's password is part of the key, so changing it signs that role out everywhere.
async function sign(payload: string, role: Role) {
  const secret = (await storedHash(role)) ?? envPassword(role);
  return createHmac("sha256", `${requiredEnv("SESSION_SECRET")}:${secret}`)
    .update(payload)
    .digest("base64url");
}

export async function roleForPassword(password: string): Promise<Role | null> {
  const [isAdmin, isUsher] = await Promise.all([
    checkPassword("admin", password),
    checkPassword("usher", password),
  ]);
  return isAdmin ? "admin" : isUsher ? "usher" : null;
}

export async function createSession(role: Role) {
  const payload = `${role}.${Date.now() + MAX_AGE_SECONDS * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${await sign(payload, role)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getRole(): Promise<Role | null> {
  const [role, expires, signature] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  if ((role !== "admin" && role !== "usher") || !expires || !signature) return null;
  if (!safeEqual(signature, await sign(`${role}.${expires}`, role))) return null;
  return Number(expires) > Date.now() ? role : null;
}

/** Call at the top of every admin page and Server Action. Admin can do everything an usher can. */
export async function requireRole(role: Role): Promise<Role> {
  const current = await getRole();
  if (!current) redirect("/admin/login");
  if (role === "admin" && current !== "admin") redirect("/admin/checkin");
  return current;
}
