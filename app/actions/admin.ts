"use server";

import { and, eq, isNull, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb, guests, wishes } from "@/lib/db";
import { createToken, findGuest, parseToken } from "@/lib/guests";
import { parseGuests } from "@/lib/import";
import { requireRole } from "@/lib/session";
import { setQrShown } from "@/lib/settings";
import { done, fail, type ActionState } from "./state";

const idSchema = z.uuid();

export async function importGuests(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("admin");
  const { rows, errors } = parseGuests(String(formData.get("guests") ?? ""));
  if (errors.length > 0) return fail(`Belum ada yang disimpan. ${errors.slice(0, 5).join(". ")}.`);
  if (rows.length === 0) return fail("Tulis minimal satu nama tamu.");
  if (rows.length > 1000) return fail("Maksimal 1000 tamu sekali impor.");

  await getDb().insert(guests).values(rows.map((row) => ({ ...row, token: createToken() })));
  refresh();
  return done(`${rows.length} tamu ditambahkan.`);
}

export async function updateGuest(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  // Reuse the import rules by building the same kind of row.
  const cell = (key: string) => String(formData.get(key) ?? "").replace(/[\t\r\n]+/g, " ");
  const { rows, errors } = parseGuests(["name", "group", "quota", "phone"].map(cell).join("\t"));
  if (errors.length > 0 || !rows[0])
    return fail(errors[0]?.replace(/^Baris 1: /, "Periksa lagi: ") ?? "Nama wajib diisi.");

  await getDb().update(guests).set(rows[0]).where(eq(guests.id, idSchema.parse(id)));
  refresh();
  return done("Tersimpan.");
}

export async function deleteGuest(id: string) {
  await requireRole("admin");
  await getDb().delete(guests).where(eq(guests.id, idSchema.parse(id)));
  refresh();
}

export async function undoCheckIn(id: string) {
  await requireRole("admin");
  await getDb()
    .update(guests)
    .set({ checkedInAt: null, checkedInCount: 0 })
    .where(eq(guests.id, idSchema.parse(id)));
  refresh();
}

export async function setWishHidden(id: string, hidden: boolean) {
  await requireRole("admin");
  await getDb()
    .update(wishes)
    .set({ hidden: z.boolean().parse(hidden) })
    .where(eq(wishes.id, idSchema.parse(id)));
  refresh();
}

export async function toggleQr(enabled: boolean) {
  await requireRole("admin");
  await setQrShown(z.boolean().parse(enabled));
  refresh();
}

/** What an usher may see: no phone number. */
const doorFields = {
  token: guests.token,
  name: guests.name,
  group: guests.group,
  quota: guests.quota,
  rsvpStatus: guests.rsvpStatus,
  rsvpCount: guests.rsvpCount,
  checkedInAt: guests.checkedInAt,
  checkedInCount: guests.checkedInCount,
};
export type DoorGuest = Pick<typeof guests.$inferSelect, keyof typeof doorFields>;

export async function lookupGuest(scanned: string): Promise<DoorGuest | null> {
  await requireRole("usher");
  const token = parseToken(String(scanned).slice(0, 500));
  if (!token) return null;
  const [guest] = await getDb().select(doorFields).from(guests).where(eq(guests.token, token));
  return guest ?? null;
}

export async function searchGuests(query: string): Promise<DoorGuest[]> {
  await requireRole("usher");
  const term = String(query).trim().slice(0, 80);
  if (term.length < 2) return [];
  return getDb()
    .select(doorFields)
    .from(guests)
    .where(sql`position(lower(${term}) in lower(${guests.name})) > 0`)
    .orderBy(guests.name)
    .limit(20);
}

export async function checkIn(
  token: string,
  count: number,
): Promise<{ result: "ok" | "duplicate"; guest: DoorGuest } | { result: "missing" }> {
  await requireRole("usher");
  const people = z.number().int().min(1).max(50).parse(count);

  // The IS NULL condition makes this atomic: of two simultaneous scans only one gets a row back.
  const [guest] = await getDb()
    .update(guests)
    .set({ checkedInAt: new Date(), checkedInCount: people })
    .where(and(eq(guests.token, String(token)), isNull(guests.checkedInAt)))
    .returning(doorFields);
  if (guest) return { result: "ok", guest };

  const existing = await findGuest(String(token));
  if (!existing) return { result: "missing" };
  const { name, group, quota, rsvpStatus, rsvpCount, checkedInAt, checkedInCount } = existing;
  return {
    result: "duplicate",
    guest: { token: existing.token, name, group, quota, rsvpStatus, rsvpCount, checkedInAt, checkedInCount },
  };
}
