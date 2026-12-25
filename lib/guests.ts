import "server-only";
import { randomBytes } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb, guests, wishes } from "./db";

// 32 symbols without look-alikes, so every random byte maps evenly: 12 characters = 60 bits.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz023456789";
const TOKEN_RE = /^[a-z0-9]{12}$/;

export const createToken = () =>
  Array.from(randomBytes(12), (byte) => ALPHABET[byte % ALPHABET.length]).join("");

export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
export const guestUrl = (token: string) => `${siteUrl()}/u/${token}`;

/** Accepts a scanned personal link or a bare token. */
export function parseToken(value: string): string | null {
  const last = value.trim().split(/[?#]/)[0].split("/").filter(Boolean).at(-1) ?? "";
  return TOKEN_RE.test(last) ? last : null;
}

export async function findGuest(token: string) {
  if (!TOKEN_RE.test(token)) return null;
  const [guest] = await getDb().select().from(guests).where(eq(guests.token, token)).limit(1);
  return guest ?? null;
}

export async function findWish(guestId: string) {
  const [wish] = await getDb()
    .select({ message: wishes.message })
    .from(wishes)
    .where(eq(wishes.guestId, guestId))
    .limit(1);
  return wish?.message ?? "";
}

const WISHES_PER_PAGE = 10;

/** Visible wishes, newest first, starting after the wish with id `after`. */
export async function listVisibleWishes(after: string | null) {
  const rows = await getDb()
    .select({ id: wishes.id, name: guests.name, message: wishes.message })
    .from(wishes)
    .innerJoin(guests, eq(wishes.guestId, guests.id))
    .where(
      and(
        eq(wishes.hidden, false),
        after
          ? sql`(${wishes.createdAt}, ${wishes.id}) < (select w.created_at, w.id from wishes w where w.id = ${after})`
          : undefined,
      ),
    )
    .orderBy(desc(wishes.createdAt), desc(wishes.id))
    .limit(WISHES_PER_PAGE + 1);
  return { wishes: rows.slice(0, WISHES_PER_PAGE), more: rows.length > WISHES_PER_PAGE };
}
export type WishPage = Awaited<ReturnType<typeof listVisibleWishes>>;
