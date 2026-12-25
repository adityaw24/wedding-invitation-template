import { sql } from "drizzle-orm";
import { boolean, check, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const rsvpStatus = pgEnum("rsvp_status", ["attending", "declined"]);

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const guests = pgTable(
  "guests",
  {
    id: uuid().primaryKey().defaultRandom(),
    token: text().notNull().unique(),
    name: text().notNull(),
    phone: text(),
    group: text(),
    quota: integer().notNull().default(2),
    rsvpStatus: rsvpStatus("rsvp_status"),
    rsvpCount: integer("rsvp_count").notNull().default(0),
    rsvpAt: timestamptz("rsvp_at"),
    checkedInAt: timestamptz("checked_in_at"),
    checkedInCount: integer("checked_in_count").notNull().default(0),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    check("guests_quota_range", sql`${t.quota} between 1 and 20`),
    check("guests_checkin_positive", sql`${t.checkedInCount} >= 0`),
  ],
);

export const wishes = pgTable("wishes", {
  id: uuid().primaryKey().defaultRandom(),
  guestId: uuid("guest_id")
    .notNull()
    .unique()
    .references(() => guests.id, { onDelete: "cascade" }),
  message: text().notNull(),
  hidden: boolean().notNull().default(false),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

export const loginAttempts = pgTable("login_attempts", {
  ip: text().primaryKey(),
  count: integer().notNull(),
  resetAt: timestamptz("reset_at").notNull(),
});

/** Passwords changed in the admin area. Without a row, the one in the environment applies. */
export const passwords = pgTable("passwords", {
  role: text().primaryKey(),
  hash: text().notNull(),
  updatedAt: timestamptz("updated_at").notNull().defaultNow(),
});

/** Switches in the admin area. Without a row, the default in `lib/settings.ts` applies. */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  enabled: boolean().notNull(),
});

export type Guest = typeof guests.$inferSelect;
