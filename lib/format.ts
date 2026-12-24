// Formatting and date helpers. Turfs are in Bangladesh, so "today" and "now"
// always mean Dhaka time, whatever the visitor's own time zone is.
const ZONE = "Asia/Dhaka";

export const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM to 10 PM

export function taka(amount: number) {
  return `৳${amount.toLocaleString("en-IN")}`;
}

export function hourLabel(hour: number) {
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
}

export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date()); // YYYY-MM-DD
}

function currentHour() {
  return Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", hourCycle: "h23" }).format(
      new Date(),
    ),
  );
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function dateLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

// "Today", "Tomorrow" or "Sat 26 Dec"
export function dayName(date: string) {
  if (date === today()) return "Today";
  if (date === addDays(today(), 1)) return "Tomorrow";
  return dateLabel(date, { weekday: "short", day: "numeric", month: "short" });
}

// An hour can be booked if nobody has it and it has not started yet.
export function isFree(date: string, hour: number, taken: number[]) {
  if (taken.includes(hour)) return false;
  return date > today() || (date === today() && hour > currentHour());
}

// A date from the URL, or null when it is missing, made up or in the past.
export function validDate(date: string | null) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  const real = !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
  return real && date >= today() ? date : null;
}
