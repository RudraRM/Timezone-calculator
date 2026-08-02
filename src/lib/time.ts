/**
 * Timezone maths built entirely on the browser's own `Intl` time zone database.
 * No network, no API keys, no bundled tzdata — the runtime already ships it.
 */

export interface ZoneReading {
  /** IANA identifier, e.g. "Asia/Kolkata". */
  zone: string;
  /** Minutes since midnight in that zone, 0–1439. */
  minutes: number;
  hour: number;
  minute: number;
  /** e.g. "14:30". */
  time: string;
  /** e.g. "Mon, 4 Aug". */
  date: string;
  /** -1 = previous day, 0 = same day, +1 = next day (relative to the home zone). */
  dayOffset: number;
  /** e.g. "GMT+5:30". */
  offsetLabel: string;
  /** Offset from UTC in minutes, used for sorting. */
  offsetMinutes: number;
  band: TimeBand;
}

export type TimeBand = 'work' | 'waking' | 'night';

export const BAND_META: Record<TimeBand, { label: string; description: string; dot: string; text: string; chip: string }> = {
  work: {
    label: 'Working hours',
    description: '09:00 – 17:00',
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    chip: 'bg-emerald-400/10 border-emerald-400/25',
  },
  waking: {
    label: 'Awake',
    description: '07:00 – 22:00',
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    chip: 'bg-amber-400/10 border-amber-400/25',
  },
  night: {
    label: 'Night',
    description: '22:00 – 07:00',
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    chip: 'bg-rose-400/10 border-rose-400/25',
  },
};

const WORK_START = 9;
const WORK_END = 17;
const WAKE_START = 7;
const WAKE_END = 22;

export function classifyHour(hour: number): TimeBand {
  if (hour >= WORK_START && hour < WORK_END) return 'work';
  if (hour >= WAKE_START && hour < WAKE_END) return 'waking';
  return 'night';
}

/** Every zone the runtime knows about, with a hand-written fallback for old engines. */
export function listTimeZones(): string[] {
  const supported = (
    Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
  ).supportedValuesOf;

  if (typeof supported === 'function') {
    try {
      const zones = supported.call(Intl, 'timeZone');
      if (Array.isArray(zones) && zones.length) return zones;
    } catch {
      /* fall through to the static list */
    }
  }

  return FALLBACK_ZONES;
}

const FALLBACK_ZONES = [
  'UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'Africa/Lagos',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
];

/**
 * Alternate spellings for zones that were renamed upstream. Engines disagree on
 * which name they report — Chromium still says `Asia/Calcutta` where others say
 * `Asia/Kolkata` — so search matches on both regardless of what the list holds.
 */
const ZONE_ALIASES: Record<string, string> = {
  'Asia/Calcutta': 'Kolkata',
  'Asia/Kolkata': 'Calcutta',
  'Asia/Saigon': 'Ho Chi Minh City',
  'Asia/Ho_Chi_Minh': 'Saigon',
  'Asia/Katmandu': 'Kathmandu',
  'Asia/Kathmandu': 'Katmandu',
  'Asia/Rangoon': 'Yangon',
  'Asia/Yangon': 'Rangoon',
  'Europe/Kiev': 'Kyiv',
  'Europe/Kyiv': 'Kiev',
  'America/Godthab': 'Nuuk',
  'America/Nuuk': 'Godthab',
  'Pacific/Ponape': 'Pohnpei',
  'Asia/Chungking': 'Chongqing',
  'Atlantic/Faeroe': 'Faroe',
  UTC: 'GMT Universal Coordinated',
};

export function aliasOf(zone: string): string {
  return ZONE_ALIASES[zone] ?? '';
}

export function localTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** "Asia/Kolkata" -> "Kolkata"; "America/Argentina/Salta" -> "Salta". */
export function cityOf(zone: string): string {
  const parts = zone.split('/');
  return (parts[parts.length - 1] ?? zone).replace(/_/g, ' ');
}

/** "Asia/Kolkata" -> "Asia"; "UTC" -> "Global". */
export function regionOf(zone: string): string {
  const parts = zone.split('/');
  return parts.length > 1 ? parts[0].replace(/_/g, ' ') : 'Global';
}

const partsCache = new Map<string, Intl.DateTimeFormat>();

function formatter(zone: string): Intl.DateTimeFormat {
  let f = partsCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    partsCache.set(zone, f);
  }
  return f;
}

interface WallClock {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Wall-clock fields for an instant, as seen in `zone`. */
function wallClock(zone: string, instant: Date): WallClock {
  const parts = formatter(zone).formatToParts(instant);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? '0');
  // `hour12: false` yields 24 for midnight in some engines; normalise it.
  const hour = pick('hour') % 24;
  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour,
    minute: pick('minute'),
    second: pick('second'),
  };
}

/** Offset of `zone` from UTC, in minutes, at a given instant. */
export function offsetMinutesAt(zone: string, instant: Date): number {
  const wc = wallClock(zone, instant);
  const asUtc = Date.UTC(wc.year, wc.month - 1, wc.day, wc.hour, wc.minute, wc.second);
  // Round to the second to shed the millisecond remainder.
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000);
}

/**
 * Resolve a wall-clock time in `zone` back to an absolute instant.
 *
 * The offset itself depends on the instant we are solving for, so we guess once
 * with UTC, correct with the offset in effect there, then re-check — two passes
 * settle every real-world zone including DST transitions.
 */
export function instantFromZonedTime(
  zone: string,
  year: number,
  month: number,
  day: number,
  minutesOfDay: number,
): Date {
  const hour = Math.floor(minutesOfDay / 60);
  const minute = minutesOfDay % 60;
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);

  const first = offsetMinutesAt(zone, new Date(guess));
  let utc = guess - first * 60000;

  const second = offsetMinutesAt(zone, new Date(utc));
  if (second !== first) utc = guess - second * 60000;

  return new Date(utc);
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatOffset(offsetMinutes: number): string {
  const sign = offsetMinutes < 0 ? '-' : '+';
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `GMT${sign}${h}` : `GMT${sign}${h}:${pad(m)}`;
}

/** "14:30" or "2:30 PM", depending on `hour12`. */
export function formatClock(hour: number, minute: number, hour12: boolean): string {
  if (!hour12) return `${pad(hour)}:${pad(minute)}`;
  const suffix = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${pad(minute)} ${suffix}`;
}

const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();

function dateLabelFormatter(zone: string): Intl.DateTimeFormat {
  let f = dateFormatterCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat(undefined, {
      timeZone: zone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    dateFormatterCache.set(zone, f);
  }
  return f;
}

/** Whole-day difference between two wall clocks, as -1 / 0 / +1 (or more). */
function dayDelta(a: WallClock, b: WallClock): number {
  const da = Date.UTC(a.year, a.month - 1, a.day);
  const db = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((da - db) / 86400000);
}

/** Read the clock in `zone` at `instant`, relative to `referenceZone`'s calendar day. */
export function readZone(
  zone: string,
  instant: Date,
  referenceZone: string,
  hour12: boolean,
): ZoneReading {
  const wc = wallClock(zone, instant);
  const ref = wallClock(referenceZone, instant);
  const offsetMinutes = offsetMinutesAt(zone, instant);

  return {
    zone,
    minutes: wc.hour * 60 + wc.minute,
    hour: wc.hour,
    minute: wc.minute,
    time: formatClock(wc.hour, wc.minute, hour12),
    date: dateLabelFormatter(zone).format(instant),
    dayOffset: dayDelta(wc, ref),
    offsetLabel: formatOffset(offsetMinutes),
    offsetMinutes,
    band: classifyHour(wc.hour),
  };
}

export function dayOffsetLabel(offset: number): string | null {
  if (offset === 0) return null;
  if (offset === 1) return 'Next day';
  if (offset === -1) return 'Prev day';
  return offset > 0 ? `+${offset} days` : `${offset} days`;
}

/** Minutes-since-midnight for "right now" in a zone. */
export function nowMinutesIn(zone: string): number {
  const wc = wallClock(zone, new Date());
  return wc.hour * 60 + wc.minute;
}

export function todayInZone(zone: string): { year: number; month: number; day: number } {
  const wc = wallClock(zone, new Date());
  return { year: wc.year, month: wc.month, day: wc.day };
}
