"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb, guests, wishes } from "@/lib/db";
import { findGuest } from "@/lib/guests";
import { MAX_PEOPLE } from "@/lib/limits";
import { done, fail, type ActionState } from "./state";

const NOT_FOUND = "Undangan tidak ditemukan. Buka lagi link yang kami kirim.";
const TRY_AGAIN = "Belum tersimpan karena ada gangguan. Coba lagi sebentar.";

const rsvpSchema = z.object({
  status: z.enum(["attending", "declined"]),
  count: z.coerce.number().int().min(1),
});

export async function saveRsvp(
  token: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = rsvpSchema.safeParse({
    status: formData.get("status"),
    count: formData.get("count") ?? 1,
  });
  if (!parsed.success) return fail("Pilih dulu apakah Anda bisa hadir.");
  const { status, count } = parsed.data;
  // The quota is a guide, not a cap: the admin list flags replies that exceed it.
  if (count > MAX_PEOPLE) return fail(`Paling banyak ${MAX_PEOPLE} orang per undangan.`);

  try {
    const guest = await findGuest(String(token));
    if (!guest) return fail(NOT_FOUND);

    await getDb()
      .update(guests)
      .set({
        rsvpStatus: status,
        rsvpCount: status === "attending" ? count : 0,
        rsvpAt: new Date(),
      })
      .where(eq(guests.id, guest.id));
  } catch (err) {
    console.error("rsvp: save failed", err);
    return fail(TRY_AGAIN);
  }

  refresh();
  return done(
    status === "attending"
      ? "Terima kasih, kehadiran Anda sudah kami catat."
      : "Terima kasih sudah memberi kabar. Doa Anda sangat berarti bagi kami.",
  );
}

const wishSchema = z.string().trim().min(1).max(500);

export async function saveWish(
  token: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = wishSchema.safeParse(formData.get("message"));
  if (!parsed.success) return fail("Tulis ucapan antara 1 dan 500 karakter.");

  try {
    const guest = await findGuest(String(token));
    if (!guest) return fail(NOT_FOUND);
    // `hidden` stays untouched, so editing cannot bring back a wish the couple has hidden.
    await getDb()
      .insert(wishes)
      .values({ guestId: guest.id, message: parsed.data })
      .onConflictDoUpdate({ target: wishes.guestId, set: { message: parsed.data } });
  } catch (err) {
    console.error("wish: save failed", err);
    return fail(TRY_AGAIN);
  }

  refresh();
  return done("Ucapan Anda sudah tersimpan. Terima kasih!");
}
