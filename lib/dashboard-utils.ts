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

/** Combine a local date (yyyy-mm-dd) and time (HH:mm) into a Date. */
export function combineDateTime(date: string, time: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

/** yyyy-mm-dd for a date, in local time (not UTC, unlike toISOString). */
export function toDateInput(date: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** HH:mm for a date, in local time. */
export function toTimeInput(date: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(date.getHours())}:${p(date.getMinutes())}`;
}

export function endOfAppointment(startAt: Date, durationMins: number) {
  return new Date(startAt.getTime() + durationMins * 60_000);
}

/** Short clock label, e.g. "2:30 PM". */
export function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

/** "45 min" / "1h 30m" — how long a visit is booked for. */
export function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** True when two bookings overlap in time (touching edges do not count). */
export function overlaps(
  aStart: Date,
  aMins: number,
  bStart: Date,
  bMins: number
) {
  return (
    aStart < endOfAppointment(bStart, bMins) &&
    bStart < endOfAppointment(aStart, aMins)
  );
}

/** True when any part of the visit falls outside the clinic's opening hours. */
export function visitOutsideHours(
  startAt: Date,
  durationMins: number,
  openTime: string | null | undefined,
  closeTime: string | null | undefined
) {
  const end = endOfAppointment(startAt, durationMins);
  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);
  const startMins = startAt.getHours() * 60 + startAt.getMinutes();
  // An appointment running past midnight is out of hours by definition.
  const endMins =
    end.toDateString() === startAt.toDateString()
      ? end.getHours() * 60 + end.getMinutes()
      : 24 * 60 + 1;
  if (openMinutes !== null && startMins < openMinutes) return true;
  if (closeMinutes !== null && endMins > closeMinutes) return true;
  return false;
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function endOfDay(date: Date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}
