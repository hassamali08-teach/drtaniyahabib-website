/**
 * Every date in the dashboard is reasoned about in the clinic's own timezone,
 * never the server's. Vercel runs functions in UTC while the clinic runs on
 * Pakistan time, so without this a 2:30 PM booking renders as 9:30 AM, an
 * evening check-in lands on the previous day, and "today's revenue" covers
 * the wrong window. `TZ` is a reserved variable on Vercel and can't be set,
 * so the zone is pinned here instead.
 */
export const CLINIC_TIMEZONE = "Asia/Karachi";

const PART_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: CLINIC_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  weekday: "short",
});

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
};

/** The wall-clock parts of an instant, as read in the clinic's timezone. */
function zonedParts(date: Date): ZonedParts {
  const parts = PART_FORMATTER.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  // "24" at midnight in some engines; normalise to 0.
  const hour = Number(get("hour")) % 24;
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour,
    minute: Number(get("minute")),
    second: Number(get("second")),
    weekday: parts.find((p) => p.type === "weekday")?.value ?? "",
  };
}

/** The clinic zone's offset from UTC, in ms, at the given instant. */
function zoneOffsetMs(date: Date) {
  const p = zonedParts(date);
  const asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asIfUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/**
 * The instant at which the clinic's wall clock reads the given local time.
 * Resolved in two passes so it stays correct across any offset change.
 */
function zonedTimeToInstant(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  ms = 0
) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second, ms);
  const firstOffset = zoneOffsetMs(new Date(guess));
  const candidate = guess - firstOffset;
  const secondOffset = zoneOffsetMs(new Date(candidate));
  return new Date(firstOffset === secondOffset ? candidate : guess - secondOffset);
}

// ---------------------------------------------------------------------------
// Working days & clinic hours
// ---------------------------------------------------------------------------

/** Short weekday label ("Mon"), matching ClinicSettings.workingDays entries. */
export function dayLabel(date: Date) {
  return zonedParts(date).weekday;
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

/** Minutes past midnight, clinic time. */
function minutesOfDay(date: Date) {
  const p = zonedParts(date);
  return p.hour * 60 + p.minute;
}

/** True if `at` is after the clinic's opening time on its own day. */
export function isLateArrival(at: Date, openTime: string | null | undefined) {
  const openMinutes = parseTimeToMinutes(openTime);
  if (openMinutes === null) return false;
  return minutesOfDay(at) > openMinutes;
}

/** True if `at` is before the clinic's closing time on its own day. */
export function isEarlyDeparture(at: Date, closeTime: string | null | undefined) {
  const closeMinutes = parseTimeToMinutes(closeTime);
  if (closeMinutes === null) return false;
  return minutesOfDay(at) < closeMinutes;
}

/** True if `at` falls before the clinic's opening time or after its closing time. */
export function isOutsideClinicHours(
  at: Date,
  openTime: string | null | undefined,
  closeTime: string | null | undefined
) {
  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);
  const atMinutes = minutesOfDay(at);
  if (openMinutes !== null && atMinutes < openMinutes) return true;
  if (closeMinutes !== null && atMinutes > closeMinutes) return true;
  return false;
}

/** True when any part of the visit falls outside the clinic's opening hours. */
export function visitOutsideHours(
  startAt: Date,
  durationMins: number,
  openTime: string | null | undefined,
  closeTime: string | null | undefined
) {
  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);
  const startMins = minutesOfDay(startAt);
  // A visit running past midnight is out of hours by definition.
  const endMins = startMins + durationMins;
  if (openMinutes !== null && startMins < openMinutes) return true;
  if (closeMinutes !== null && endMins > closeMinutes) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Day boundaries (all resolved against the clinic's calendar)
// ---------------------------------------------------------------------------

/** Midnight at the start of this date's clinic-local day. */
export function startOfDay(date: Date = new Date()) {
  const p = zonedParts(date);
  return zonedTimeToInstant(p.year, p.month, p.day, 0, 0, 0, 0);
}

/** The last millisecond of this date's clinic-local day. */
export function endOfDay(date: Date = new Date()) {
  const p = zonedParts(date);
  return zonedTimeToInstant(p.year, p.month, p.day, 23, 59, 59, 999);
}

/** Monday-start week containing this date, clinic time. */
export function startOfWeek(date: Date = new Date()) {
  const p = zonedParts(date);
  const dayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  const back = dayIndex <= 0 ? 6 : dayIndex - 1;
  const monday = new Date(startOfDay(date).getTime() - back * 86_400_000);
  return startOfDay(monday);
}

/** First day of this date's clinic-local month. */
export function startOfMonth(date: Date = new Date()) {
  const p = zonedParts(date);
  return zonedTimeToInstant(p.year, p.month, 1, 0, 0, 0, 0);
}

export function addDays(date: Date, days: number) {
  return startOfDay(new Date(date.getTime() + days * 86_400_000));
}

// ---------------------------------------------------------------------------
// Form inputs
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, "0");

/** yyyy-mm-dd as the clinic sees it — for <input type="date">. */
export function toDateInput(date: Date) {
  const p = zonedParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** HH:mm as the clinic sees it — for <input type="time">. */
export function toTimeInput(date: Date) {
  const p = zonedParts(date);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** Combine a date (yyyy-mm-dd) and time (HH:mm) entered as clinic-local. */
export function combineDateTime(date: string, time: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  if ([y, m, d, hh, mm].some((n) => Number.isNaN(n))) return new Date(NaN);
  return zonedTimeToInstant(y, m, d, hh, mm);
}

// ---------------------------------------------------------------------------
// Display
// ---------------------------------------------------------------------------

/** Short clock label in clinic time, e.g. "2:30 PM". */
export function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    timeZone: CLINIC_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "9 Oct 2026" by default; pass options to vary it. */
export function formatDate(
  date: Date,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
) {
  return date.toLocaleDateString("en-US", { timeZone: CLINIC_TIMEZONE, ...options });
}

/** Date and time together, clinic time. */
export function formatDateTime(date: Date) {
  return date.toLocaleString("en-US", {
    timeZone: CLINIC_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "Friday, 9 October 2026" — the day-view heading. */
export function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    timeZone: CLINIC_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function endOfAppointment(startAt: Date, durationMins: number) {
  return new Date(startAt.getTime() + durationMins * 60_000);
}

/** "45 min" / "1h 30m" — how long a visit is booked for. */
export function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** True when two bookings overlap in time (touching edges do not count). */
export function overlaps(aStart: Date, aMins: number, bStart: Date, bMins: number) {
  return (
    aStart < endOfAppointment(bStart, bMins) && bStart < endOfAppointment(aStart, aMins)
  );
}

export function formatPKR(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);
}
