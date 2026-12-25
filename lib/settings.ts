import "server-only";
import { eq } from "drizzle-orm";
import { getDb, settings } from "./db";

const SHOW_QR = "show_qr";
const UNDEFINED_TABLE = "42P01";

/** Whether guests who are coming get the QR ticket. On until an admin turns it off. */
export async function isQrShown(): Promise<boolean> {
  try {
    const [row] = await getDb()
      .select({ enabled: settings.enabled })
      .from(settings)
      .where(eq(settings.key, SHOW_QR));
    return row?.enabled ?? true;
  } catch (error) {
    // Deployed before `make db-migrate`: keep invitations working with the default.
    const cause = error instanceof Error ? (error.cause as { code?: string } | undefined) : undefined;
    if (cause?.code === UNDEFINED_TABLE) return true;
    throw error;
  }
}

export async function setQrShown(enabled: boolean) {
  await getDb()
    .insert(settings)
    .values({ key: SHOW_QR, enabled })
    .onConflictDoUpdate({ target: settings.key, set: { enabled } });
}
