/** Writes guests and wishes to backups/<time>.json. Contains personal data: do not share or commit it. */
import { mkdir, writeFile } from "node:fs/promises";
import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL_UNPOOLED });
await client.connect();
await client.query("begin transaction isolation level repeatable read read only");
const guests = (await client.query("select * from guests order by created_at")).rows;
const wishes = (await client.query("select * from wishes order by created_at")).rows;
await client.query("commit");
await client.end();

await mkdir("backups", { recursive: true });
const file = `backups/${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
await writeFile(file, JSON.stringify({ guests, wishes }, null, 2), { mode: 0o600 });
console.log(`${guests.length} tamu dan ${wishes.length} ucapan disimpan ke ${file}`);
