export const NAIROBI = "Africa/Nairobi";

export function nairobiToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: NAIROBI,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function shiftDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  const yyyy = next.getUTCFullYear();
  const mm = String(next.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(next.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function weekdayOf(isoDate: string): string {
  return new Intl.DateTimeFormat("en-KE", {
    timeZone: NAIROBI,
    weekday: "short",
  }).format(new Date(`${isoDate}T12:00:00+03:00`));
}

export function dayNumber(isoDate: string): string {
  return new Intl.DateTimeFormat("en-KE", {
    timeZone: NAIROBI,
    day: "numeric",
  }).format(new Date(`${isoDate}T12:00:00+03:00`));
}

export function formatNairobi(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-KE", {
    timeZone: NAIROBI,
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function nairobiDateKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return nairobiToday(date);
}

/** datetime-local has no zone. Treat the value as Nairobi time (UTC+3, no DST). */
export function localInputToUtc(value: string): string | null {
  if (!value) return null;
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  const date = new Date(`${withSeconds}+03:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function upcomingDays(count: number, now = new Date()): string[] {
  const start = nairobiToday(now);
  return Array.from({ length: count }, (_, index) => shiftDate(start, index));
}
