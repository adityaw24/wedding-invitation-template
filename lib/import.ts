import { MAX_PEOPLE } from "./limits";

export type GuestInput = { name: string; group: string | null; quota: number; phone: string | null };

/**
 * 0812..., +62 812..., 62812... all become 62812... Returns null when it is not a phone number.
 * Spreadsheets drop the leading zero, so a bare 812... is Indonesian too; write +81... for Japan.
 */
export function normalizePhone(value: string): string | null {
  const digits = value.replace(/[\s().+-]/g, "").replace(/^0/, "62").replace(/^8/, value.trim().startsWith("+") ? "8" : "628");
  return /^[1-9]\d{8,14}$/.test(digits) ? digits : null;
}

/**
 * One guest per line: Nama; Grup; Kuota; WhatsApp. Only the name is required.
 * Tabs work too, so rows can be pasted straight from a spreadsheet.
 */
export function parseGuests(text: string): { rows: GuestInput[]; errors: string[] } {
  const rows: GuestInput[] = [];
  const errors: string[] = [];

  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    // Header row copied along with a spreadsheet.
    if (index === 0 && /^\s*nama[^;\t]*[;\t]\s*(grup|group)\b/i.test(line)) return;
    const [name = "", group = "", quota = "", phone = ""] = line
      .split(line.includes("\t") ? "\t" : ";")
      .map((cell) => cell.trim());
    const at = `Baris ${index + 1}`;
    const seats = quota ? Number(quota) : 2;
    const number = phone ? normalizePhone(phone) : null;

    if (!name || name.length > 120) errors.push(`${at}: nama kosong atau lebih dari 120 karakter`);
    else if (group.length > 60) errors.push(`${at}: grup lebih dari 60 karakter`);
    else if (!Number.isInteger(seats) || seats < 1 || seats > MAX_PEOPLE)
      errors.push(`${at}: kuota harus angka 1 sampai ${MAX_PEOPLE}`);
    else if (phone && !number) errors.push(`${at}: nomor WhatsApp tidak valid`);
    else rows.push({ name, group: group || null, quota: seats, phone: number });
  });

  return { rows, errors };
}
