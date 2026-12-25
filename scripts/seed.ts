/** Adds sample guests to the LOCAL database only. Safe to run twice. */
import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { guests, wishes } from "../lib/db/schema";

const url = new URL(process.env.DATABASE_URL_UNPOOLED ?? "");
if (!["127.0.0.1", "localhost"].includes(url.hostname))
  throw new Error("Seed hanya untuk database lokal.");

const client = new Client({ connectionString: url.href });
await client.connect();
const db = drizzle({ client });

const rows = await db
  .insert(guests)
  .values([
    { token: "contoh000001", name: "Bapak Contoh Satu", group: "Keluarga", quota: 4 },
    { token: "contoh000002", name: "Ibu Contoh Dua", group: "Kantor", quota: 2, rsvpStatus: "attending", rsvpCount: 2, rsvpAt: new Date() },
    { token: "contoh000003", name: "Contoh Tiga", group: "Teman kuliah", quota: 1, rsvpStatus: "declined", rsvpAt: new Date() },
  ])
  .onConflictDoNothing()
  .returning();
const second = rows.find((row) => row.token === "contoh000002");
if (second)
  await db.insert(wishes).values({ guestId: second.id, message: "Selamat menempuh hidup baru. Semoga bahagia selalu!" });

await client.end();
console.log("Tamu contoh siap: /u/contoh000001, /u/contoh000002, /u/contoh000003");
