/** Removes the password set in the admin area, so ADMIN_PASSWORD applies again. */
import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL_UNPOOLED });
await client.connect();
const { rowCount } = await client.query("delete from passwords where role = 'admin'");
await client.end();
console.log(
  rowCount
    ? "Password admin direset. Masuk dengan ADMIN_PASSWORD."
    : "Password admin belum pernah diganti. Masuk dengan ADMIN_PASSWORD.",
);
