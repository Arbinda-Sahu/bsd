const OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Wall-clock date in Asia/Kolkata, independent of the server timezone. */
export function istNow() {
  const shifted = new Date(Date.now() + OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function istMonthBounds(year = istNow().year, month = istNow().month) {
  const start = new Date(Date.UTC(year, month - 1, 1) - OFFSET_MS);
  const end = new Date(Date.UTC(year, month, 1) - OFFSET_MS);
  return { start, end, year, month };
}

export function startOfTodayIst() {
  const { year, month, day } = istNow();
  return new Date(Date.UTC(year, month - 1, day) - OFFSET_MS);
}

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatInDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function monthLabel(month: number, year: number) {
  return `${MONTHS_SHORT[month - 1] ?? month} ${year}`;
}

/** Store a calendar date at 12:00 UTC so the IST calendar day does not shift. */
export function dateInputToUtcNoon(value: string) {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

export function toDateInputValue(value: string | Date) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}
