const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Short weekday label ("Mon") for a date, matching ClinicSettings.workingDays entries. */
export function dayLabel(date: Date) {
  return DAY_LABELS[date.getDay()];
}

/** True if this date falls on a day not listed in the clinic's working days. */
export function isNonWorkingDay(date: Date, workingDays: string[]) {
  if (!workingDays || workingDays.length === 0) return false;
  return !workingDays.includes(dayLabel(date));
}

function parseTimeToMinutes(time: string | null | undefined) {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

/** True if `at` is after the clinic's opening time on its own day. */
export function isLateArrival(at: Date, openTime: string | null | undefined) {
  const openMinutes = parseTimeToMinutes(openTime);
  if (openMinutes === null) return false;
  const atMinutes = at.getHours() * 60 + at.getMinutes();
  return atMinutes > openMinutes;
}

/** True if `at` is before the clinic's closing time on its own day. */
export function isEarlyDeparture(at: Date, closeTime: string | null | undefined) {
  const closeMinutes = parseTimeToMinutes(closeTime);
  if (closeMinutes === null) return false;
  const atMinutes = at.getHours() * 60 + at.getMinutes();
  return atMinutes < closeMinutes;
}

/** True if `at` falls before the clinic's opening time or after its closing time. */
export function isOutsideClinicHours(
  at: Date,
  openTime: string | null | undefined,
  closeTime: string | null | undefined
) {
  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);
  const atMinutes = at.getHours() * 60 + at.getMinutes();
  if (openMinutes !== null && atMinutes < openMinutes) return true;
  if (closeMinutes !== null && atMinutes > closeMinutes) return true;
  return false;
}

export function formatPKR(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Midnight of the given date (local time) — used for day-bucketed rows. */
export function startOfDay(date: Date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function startOfWeek(date: Date = new Date()) {
  const d = startOfDay(date);
  const day = d.getDay(); // 0 = Sun
  const diff = day === 0 ? 6 : day - 1; // week starts Monday
  d.setDate(d.getDate() - diff);
  return d;
}

export function startOfMonth(date: Date = new Date()) {
  const d = startOfDay(date);
  d.setDate(1);
  return d;
}
