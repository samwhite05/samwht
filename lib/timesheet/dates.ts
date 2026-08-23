export const TIMEZONE = 'Europe/London';

export function toLondonISODate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function parseISODateToUtcNoon(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export function addDaysISO(iso: string, days: number): string {
  const utc = parseISODateToUtcNoon(iso);
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function startOfWeekISO(iso: string): string {
  const utc = parseISODateToUtcNoon(iso);
  const day = utc.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  utc.setUTCDate(utc.getUTCDate() + diff);
  return utc.toISOString().slice(0, 10);
}

export function weekDays(startISO: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDaysISO(startISO, i));
}

export function formatDayHeading(iso: string): { weekday: string; date: string } {
  const utc = parseISODateToUtcNoon(iso);
  return {
    weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(utc),
    date: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(utc),
  };
}

export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseISODateToUtcNoon(iso));
}

export function formatInvoiceDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseISODateToUtcNoon(iso));
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parseISODateToUtcNoon(iso));
}

export function londonParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

export function fromLondonLocal(date: string, time: string): Date {
  const wanted = `${date}T${time}:00`;
  const guess = new Date(`${wanted}Z`);
  const shown = londonParts(guess);
  const shownMs = Date.parse(`${shown.date}T${shown.time}:00Z`);
  const wantedMs = Date.parse(`${wanted}Z`);
  return new Date(guess.getTime() + (wantedMs - shownMs));
}

export function minutesBetween(start: Date, end: Date): number {
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 60_000));
}

export function formatMinutes(minutes: number): string {
  const safe = Math.max(0, minutes);
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours && mins) return `${hours}h ${mins}m`;
  if (hours) return `${hours}h`;
  return `${mins}m`;
}

export function formatDecimalHours(minutes: number): string {
  return (Math.max(0, minutes) / 60).toFixed(2);
}

export function formatClock(date: Date): string {
  return londonParts(date).time;
}

export function isValidISODate(value: string | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export function weekRangeLabel(startISO: string) {
  return `${formatShortDate(startISO)} – ${formatShortDate(addDaysISO(startISO, 6))}`;
}

export function elapsedClock(startedAt: string, now = Date.now()) {
  const totalSeconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}
