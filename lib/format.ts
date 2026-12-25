import { timeZone } from "./time-zone";

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("id-ID", { timeZone, ...options });
  return (value: string | Date) => formatter.format(new Date(value));
};

export const formatDate = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const formatShortDate = format({ day: "numeric", month: "long", year: "numeric" });
export const formatTime = format({ hour: "2-digit", minute: "2-digit" });
export const formatStamp = format({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** 12.06.27 */
export const formatNumericDate = (value: string) =>
  format({ day: "2-digit", month: "2-digit", year: "2-digit" })(value).replace(/\D+/g, ".");
