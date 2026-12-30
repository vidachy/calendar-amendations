import { foldSearchText } from './languageRegistry';
import { EventScheduleType, Language, TimeZonePreferences } from './types';

export interface CuratedTimeZoneMeta {
  id: string; // Standard IANA identifier
  city: string;
  country: string;
  region: string;
  keywords?: string[];
  /** Approximate latitude/longitude for offline geolocation fallback */
  lat?: number;
  lon?: number;
}

/**
 * Curated offline-friendly directory ensuring country, city, alias, and regional search
 * always work even without external APIs. The 7 required test cities sit at the top.
 */
export const CURATED_TIMEZONES: CuratedTimeZoneMeta[] = [
  { id: 'Europe/Vienna', city: 'Vienna', country: 'Austria', region: 'Europe', keywords: ['Wien', 'Graz', 'Österreich', 'CET', 'CEST'], lat: 48.2082, lon: 16.3738 },
  { id: 'Europe/Berlin', city: 'Berlin', country: 'Germany', region: 'Europe', keywords: ['Deutschland', 'Munich', 'München', 'Frankfurt', 'CET', 'CEST'], lat: 52.52, lon: 13.405 },
  { id: 'Europe/London', city: 'London', country: 'United Kingdom', region: 'Europe', keywords: ['UK', 'Britain', 'England', 'GMT', 'BST'], lat: 51.5072, lon: -0.1276 },
  { id: 'Asia/Tokyo', city: 'Tokyo', country: 'Japan', region: 'Asia', keywords: ['Osaka', 'Kyoto', 'JST'], lat: 35.6762, lon: 139.6503 },
  { id: 'Asia/Tehran', city: 'Tehran', country: 'Iran', region: 'Asia', keywords: ['تهران', 'ایران', 'Persia', 'IRST', 'IRDT'], lat: 35.6892, lon: 51.389 },
  { id: 'America/New_York', city: 'New York', country: 'United States', region: 'Americas', keywords: ['USA', 'NYC', 'Boston', 'Toronto', 'EST', 'EDT'], lat: 40.7128, lon: -74.006 },
  { id: 'Australia/Sydney', city: 'Sydney', country: 'Australia', region: 'Oceania', keywords: ['Melbourne', 'AEST', 'AEDT'], lat: -33.8688, lon: 151.2093 },
  // Additional global & community cities
  { id: 'UTC', city: 'UTC', country: 'Coordinated Universal Time', region: 'Global', keywords: ['GMT', 'Zulu'], lat: 0, lon: 0 },
  { id: 'Europe/Paris', city: 'Paris', country: 'France', region: 'Europe', keywords: ['Lyon', 'Marseille', 'CET', 'CEST'], lat: 48.8566, lon: 2.3522 },
  { id: 'Europe/Zurich', city: 'Zurich', country: 'Switzerland', region: 'Europe', keywords: ['Zürich', 'Geneva', 'Bern', 'Schweiz'], lat: 47.3769, lon: 8.5417 },
  { id: 'Europe/Rome', city: 'Rome', country: 'Italy', region: 'Europe', keywords: ['Milan', 'Roma', 'Italia'], lat: 41.9028, lon: 12.4964 },
  { id: 'Europe/Madrid', city: 'Madrid', country: 'Spain', region: 'Europe', keywords: ['Barcelona', 'España'], lat: 40.4168, lon: -3.7038 },
  { id: 'Europe/Amsterdam', city: 'Amsterdam', country: 'Netherlands', region: 'Europe', keywords: ['Holland', 'Rotterdam'], lat: 52.3676, lon: 4.9041 },
  { id: 'Europe/Stockholm', city: 'Stockholm', country: 'Sweden', region: 'Europe', keywords: ['Gothenburg', 'Sverige'], lat: 59.3293, lon: 18.0686 },
  { id: 'Europe/Warsaw', city: 'Warsaw', country: 'Poland', region: 'Europe', keywords: ['Warszawa', 'Krakow', 'Polska'], lat: 52.2297, lon: 21.0122 },
  { id: 'Europe/Kyiv', city: 'Kyiv', country: 'Ukraine', region: 'Europe', keywords: ['Kiev', 'Lviv', 'Київ', 'Україна', 'EET', 'EEST'], lat: 50.4501, lon: 30.5234 },
  { id: 'Europe/Sarajevo', city: 'Sarajevo', country: 'Bosnia & Herzegovina', region: 'Europe', keywords: ['Bosna', 'BiH'], lat: 43.8563, lon: 18.4131 },
  { id: 'Europe/Zagreb', city: 'Zagreb', country: 'Croatia', region: 'Europe', keywords: ['Hrvatska', 'Split'], lat: 45.815, lon: 15.9819 },
  { id: 'Europe/Belgrade', city: 'Belgrade', country: 'Serbia', region: 'Europe', keywords: ['Beograd', 'Београд', 'Srbija'], lat: 44.7866, lon: 20.4489 },
  { id: 'Europe/Istanbul', city: 'Istanbul', country: 'Turkey', region: 'Europe', keywords: ['Türkiye', 'Ankara', 'Izmir', 'TRT'], lat: 41.0082, lon: 28.9784 },
  { id: 'Europe/Athens', city: 'Athens', country: 'Greece', region: 'Europe', keywords: ['Ελλάδα', 'EET'], lat: 37.9838, lon: 23.7275 },
  { id: 'Europe/Lisbon', city: 'Lisbon', country: 'Portugal', region: 'Europe', keywords: ['Porto', 'Lisboa', 'WET'], lat: 38.7223, lon: -9.1393 },
  { id: 'Europe/Dublin', city: 'Dublin', country: 'Ireland', region: 'Europe', keywords: ['Éire', 'IST'], lat: 53.3498, lon: -6.2603 },
  { id: 'Africa/Cairo', city: 'Cairo', country: 'Egypt', region: 'Africa', keywords: ['القاهرة', 'مصر', 'EET'], lat: 30.0444, lon: 31.2357 },
  { id: 'Africa/Casablanca', city: 'Casablanca', country: 'Morocco', region: 'Africa', keywords: ['Rabat', 'المغرب'], lat: 33.5731, lon: -7.5898 },
  { id: 'Africa/Johannesburg', city: 'Johannesburg', country: 'South Africa', region: 'Africa', keywords: ['Cape Town', 'SAST'], lat: -26.2041, lon: 28.0473 },
  { id: 'Africa/Lagos', city: 'Lagos', country: 'Nigeria', region: 'Africa', keywords: ['Abuja', 'WAT'], lat: 6.5244, lon: 3.3792 },
  { id: 'Asia/Baghdad', city: 'Baghdad', country: 'Iraq', region: 'Asia', keywords: ['Erbil', 'هەولێر', 'بغداد', 'کوردستان', 'Sulaymaniyah'], lat: 33.3152, lon: 44.3661 },
  { id: 'Asia/Damascus', city: 'Damascus', country: 'Syria', region: 'Asia', keywords: ['دمشق', 'سوريا'], lat: 33.5138, lon: 36.2765 },
  { id: 'Asia/Amman', city: 'Amman', country: 'Jordan', region: 'Asia', keywords: ['عمان', 'الأردن'], lat: 31.9454, lon: 35.9284 },
  { id: 'Asia/Beirut', city: 'Beirut', country: 'Lebanon', region: 'Asia', keywords: ['بيروت', 'لبنان'], lat: 33.8938, lon: 35.5018 },
  { id: 'Asia/Dubai', city: 'Dubai', country: 'United Arab Emirates', region: 'Asia', keywords: ['UAE', 'Abu Dhabi', 'GST'], lat: 25.2048, lon: 55.2708 },
  { id: 'Asia/Kabul', city: 'Kabul', country: 'Afghanistan', region: 'Asia', keywords: ['کابل', 'افغانستان', 'AFT'], lat: 34.5553, lon: 69.2075 },
  { id: 'Asia/Karachi', city: 'Karachi', country: 'Pakistan', region: 'Asia', keywords: ['Lahore', 'Islamabad', 'PKT'], lat: 24.8607, lon: 67.0011 },
  { id: 'Asia/Kolkata', city: 'Kolkata / Mumbai', country: 'India', region: 'Asia', keywords: ['Delhi', 'Bangalore', 'IST'], lat: 22.5726, lon: 88.3639 },
  { id: 'Asia/Bangkok', city: 'Bangkok', country: 'Thailand', region: 'Asia', keywords: ['ICT'], lat: 13.7563, lon: 100.5018 },
  { id: 'Asia/Singapore', city: 'Singapore', country: 'Singapore', region: 'Asia', keywords: ['SGT'], lat: 1.3521, lon: 103.8198 },
  { id: 'Asia/Shanghai', city: 'Shanghai / Beijing', country: 'China', region: 'Asia', keywords: ['CST', 'PRC'], lat: 31.2304, lon: 121.4737 },
  { id: 'Asia/Seoul', city: 'Seoul', country: 'South Korea', region: 'Asia', keywords: ['KST', 'Busan'], lat: 37.5665, lon: 126.978 },
  { id: 'America/Toronto', city: 'Toronto', country: 'Canada', region: 'Americas', keywords: ['Montreal', 'Ottawa', 'EST', 'EDT'], lat: 43.6532, lon: -79.3832 },
  { id: 'America/Chicago', city: 'Chicago', country: 'United States', region: 'Americas', keywords: ['Austin', 'Dallas', 'CST', 'CDT'], lat: 41.8781, lon: -87.6298 },
  { id: 'America/Denver', city: 'Denver', country: 'United States', region: 'Americas', keywords: ['Mountain', 'MST', 'MDT'], lat: 39.7392, lon: -104.9903 },
  { id: 'America/Los_Angeles', city: 'Los Angeles', country: 'United States', region: 'Americas', keywords: ['San Francisco', 'Seattle', 'PST', 'PDT'], lat: 34.0522, lon: -118.2437 },
  { id: 'America/Sao_Paulo', city: 'São Paulo', country: 'Brazil', region: 'Americas', keywords: ['Rio', 'Brasil', 'BRT'], lat: -23.5505, lon: -46.6333 },
  { id: 'America/Argentina/Buenos_Aires', city: 'Buenos Aires', country: 'Argentina', region: 'Americas', keywords: ['ART'], lat: -34.6037, lon: -58.3816 },
  { id: 'America/Mexico_City', city: 'Mexico City', country: 'Mexico', region: 'Americas', keywords: ['CDMX', 'CST'], lat: 19.4326, lon: -99.1332 },
  { id: 'Pacific/Auckland', city: 'Auckland', country: 'New Zealand', region: 'Oceania', keywords: ['Wellington', 'NZST', 'NZDT'], lat: -36.8485, lon: 174.7633 },
  { id: 'Australia/Perth', city: 'Perth', country: 'Australia', region: 'Oceania', keywords: ['AWST'], lat: -31.9523, lon: 115.8613 },
];

export const CORE_TEST_ZONES = [
  'Europe/Berlin',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Vienna',
  'Asia/Tehran',
  'America/New_York',
  'Australia/Sydney',
] as const;

const CURATED_MAP = new Map<string, CuratedTimeZoneMeta>(
  CURATED_TIMEZONES.map((z) => [z.id, z])
);

const TZ_PREFS_KEY = 'mycal-v3-tz-prefs';

export function detectDeviceTimeZone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved && isValidTimeZone(resolved)) return resolved;
  } catch {
    // Fallback below
  }
  return 'Europe/Vienna';
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: tz }).format(new Date(0));
    return true;
  } catch {
    return false;
  }
}

export function getAllAvailableTimeZones(): CuratedTimeZoneMeta[] {
  const seen = new Set<string>(CURATED_TIMEZONES.map((z) => z.id));
  const extra: CuratedTimeZoneMeta[] = [];
  try {
    const supportedValuesOf = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf;
    if (typeof supportedValuesOf === 'function') {
      const ids = supportedValuesOf('timeZone');
      for (const id of ids) {
        if (seen.has(id)) continue;
        seen.add(id);
        const parts = id.split('/');
        const region = parts[0] || 'Other';
        const city = (parts[parts.length - 1] || id).replace(/_/g, ' ');
        extra.push({
          id,
          city,
          country: parts.length > 2 ? parts[1].replace(/_/g, ' ') : region,
          region,
        });
      }
    }
  } catch {
    // Offline/older engine safely falls back to CURATED_TIMEZONES
  }
  return [...CURATED_TIMEZONES, ...extra];
}

export function getTimeZoneLabel(tz: string): { city: string; country: string; region: string } {
  const match = CURATED_MAP.get(tz);
  if (match) return { city: match.city, country: match.country, region: match.region };
  const parts = tz.split('/');
  const city = (parts[parts.length - 1] || tz).replace(/_/g, ' ');
  const region = parts[0] || 'Global';
  return { city, country: region, region };
}

export function searchTimeZones(query: string, allZones: CuratedTimeZoneMeta[]): CuratedTimeZoneMeta[] {
  const q = foldSearchText(query.trim());
  if (!q) return allZones;
  return allZones.filter((z) => {
    const hay = foldSearchText(
      [z.id, z.city, z.country, z.region, ...(z.keywords ?? [])].join(' ')
    );
    return hay.includes(q);
  });
}

export function getDefaultTimeZonePrefs(): TimeZonePreferences {
  const detected = detectDeviceTimeZone();
  return {
    homeTimeZone: 'Europe/Vienna',
    currentTimeZone: detected,
    autoDetectDeviceTz: true,
    autoAdjustWhenTravelling: true,
    favoriteTimeZones: [...CORE_TEST_ZONES],
    worldClockTimeZones: ['Europe/Vienna', 'Europe/Berlin', 'Europe/London', 'Asia/Tokyo', 'Asia/Tehran', 'America/New_York', 'Australia/Sydney'].slice(0, 5),
    showWorldClock: true,
    workingHoursStart: 9,
    workingHoursEnd: 17,
    travelSimulationZone: null,
    lastLocationGuess: null,
  };
}

export function loadTimeZonePrefs(): TimeZonePreferences {
  const fallback = getDefaultTimeZonePrefs();
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(TZ_PREFS_KEY) : null;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TimeZonePreferences>;
    const home = parsed.homeTimeZone && isValidTimeZone(parsed.homeTimeZone) ? parsed.homeTimeZone : fallback.homeTimeZone;
    const autoDetect = parsed.autoDetectDeviceTz ?? fallback.autoDetectDeviceTz;
    const autoAdjust = parsed.autoAdjustWhenTravelling ?? fallback.autoAdjustWhenTravelling;
    const travelSim = parsed.travelSimulationZone && isValidTimeZone(parsed.travelSimulationZone) ? parsed.travelSimulationZone : null;
    const deviceTz = detectDeviceTimeZone();
    let current = parsed.currentTimeZone && isValidTimeZone(parsed.currentTimeZone) ? parsed.currentTimeZone : home;
    if (travelSim) {
      current = travelSim;
    } else if (autoDetect && autoAdjust) {
      current = deviceTz;
    }
    return {
      homeTimeZone: home,
      currentTimeZone: current,
      autoDetectDeviceTz: autoDetect,
      autoAdjustWhenTravelling: autoAdjust,
      favoriteTimeZones: Array.isArray(parsed.favoriteTimeZones) && parsed.favoriteTimeZones.length > 0
        ? parsed.favoriteTimeZones.filter(isValidTimeZone)
        : fallback.favoriteTimeZones,
      worldClockTimeZones: Array.isArray(parsed.worldClockTimeZones)
        ? parsed.worldClockTimeZones.filter(isValidTimeZone)
        : fallback.worldClockTimeZones,
      showWorldClock: parsed.showWorldClock ?? true,
      workingHoursStart: typeof parsed.workingHoursStart === 'number' ? parsed.workingHoursStart : 9,
      workingHoursEnd: typeof parsed.workingHoursEnd === 'number' ? parsed.workingHoursEnd : 17,
      travelSimulationZone: travelSim,
      lastLocationGuess: parsed.lastLocationGuess ?? null,
    };
  } catch {
    return fallback;
  }
}

export function saveTimeZonePrefs(prefs: TimeZonePreferences): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TZ_PREFS_KEY, JSON.stringify(prefs));
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface WallParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const dtfCache = new Map<string, Intl.DateTimeFormat>();

function getPartsFormatter(tz: string): Intl.DateTimeFormat {
  const key = `parts:${tz}`;
  let fmt = dtfCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    dtfCache.set(key, fmt);
  }
  return fmt;
}

export function getWallPartsInZone(instant: Date, tz: string): WallParts {
  const parts = getPartsFormatter(tz).formatToParts(instant);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  // Guard against rare browsers returning hour 24 at midnight
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second ?? 0,
  };
}

/**
 * Computes the exact UTC offset in minutes for an instant in an IANA time zone.
 * Example: Vienna winter = +60, Vienna summer = +120, Tehran = +210, New York winter = -300.
 */
export function getOffsetMinutesAt(instant: Date, tz: string): number {
  const w = getWallPartsInZone(instant, tz);
  const asUtcMs = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  const instantSecMs = Math.floor(instant.getTime() / 1000) * 1000;
  return Math.round((asUtcMs - instantSecMs) / 60000);
}

export function formatOffsetString(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

export function getTimeZoneShortName(instant: Date, tz: string, lang: Language = 'en'): string {
  try {
    const parts = new Intl.DateTimeFormat(lang === 'de' ? 'de-AT' : 'en-GB', {
      timeZone: tz,
      timeZoneName: 'short',
    }).formatToParts(instant);
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? tz;
  } catch {
    return tz;
  }
}

export function isDstAt(instant: Date, tz: string): boolean {
  const year = instant.getUTCFullYear();
  const jan = new Date(Date.UTC(year, 0, 15, 12, 0, 0));
  const jul = new Date(Date.UTC(year, 6, 15, 12, 0, 0));
  const janOff = getOffsetMinutesAt(jan, tz);
  const julOff = getOffsetMinutesAt(jul, tz);
  if (janOff === julOff) return false;
  const standardOff = Math.min(janOff, julOff);
  return getOffsetMinutesAt(instant, tz) > standardOff;
}

export function getTimeZoneSnapshot(tz: string, instant: Date = new Date(), lang: Language = 'en') {
  const safeTz = isValidTimeZone(tz) ? tz : 'UTC';
  const offsetMinutes = getOffsetMinutesAt(instant, safeTz);
  const wall = getWallPartsInZone(instant, safeTz);
  const dateStr = `${wall.year}-${String(wall.month).padStart(2, '0')}-${String(wall.day).padStart(2, '0')}`;
  const timeStr = `${String(wall.hour).padStart(2, '0')}:${String(wall.minute).padStart(2, '0')}`;
  return {
    id: safeTz,
    ...getTimeZoneLabel(safeTz),
    dateStr,
    timeStr,
    hour: wall.hour,
    minute: wall.minute,
    offsetMinutes,
    offsetLabel: formatOffsetString(offsetMinutes),
    shortName: getTimeZoneShortName(instant, safeTz, lang),
    isDst: isDstAt(instant, safeTz),
    hasDst: (() => {
      const y = instant.getUTCFullYear();
      const jan = getOffsetMinutesAt(new Date(Date.UTC(y, 0, 15, 12)), safeTz);
      const jul = getOffsetMinutesAt(new Date(Date.UTC(y, 6, 15, 12)), safeTz);
      return jan !== jul;
    })(),
  };
}

/**
 * Finds the next DST offset transition date within the next 200 days using binary search.
 */
export function findNextDstTransition(tz: string, fromInstant: Date = new Date()): { date: string; fromOffset: string; toOffset: string } | null {
  const safeTz = isValidTimeZone(tz) ? tz : 'UTC';
  const stepMs = 86400 * 1000;
  let prev = fromInstant.getTime();
  let prevOff = getOffsetMinutesAt(new Date(prev), safeTz);

  for (let day = 1; day <= 200; day++) {
    const next = prev + stepMs;
    const nextOff = getOffsetMinutesAt(new Date(next), safeTz);
    if (nextOff !== prevOff) {
      // Binary search down to the hour
      let lo = prev;
      let hi = next;
      while (hi - lo > 60 * 60 * 1000) {
        const mid = Math.floor((lo + hi) / 2);
        if (getOffsetMinutesAt(new Date(mid), safeTz) === prevOff) lo = mid;
        else hi = mid;
      }
      const snap = getWallPartsInZone(new Date(hi), safeTz);
      return {
        date: `${snap.year}-${String(snap.month).padStart(2, '0')}-${String(snap.day).padStart(2, '0')}`,
        fromOffset: formatOffsetString(prevOff),
        toOffset: formatOffsetString(nextOff),
      };
    }
    prev = next;
    prevOff = nextOff;
  }
  return null;
}

export interface LocalToInstantResult {
  instant: Date;
  status: 'exact' | 'ambiguous' | 'nonexistent';
  /** All matching UTC instants when status === 'ambiguous' (earlier first) */
  candidates: Date[];
  /** Suggested resolved local HH:MM when status === 'nonexistent' */
  resolvedLocalDate?: string;
  resolvedLocalTime?: string;
  offsetMinutes: number;
  offsetLabel: string;
}

function wallMatches(w: WallParts, y: number, m: number, d: number, hh: number, mm: number): boolean {
  return w.year === y && w.month === m && w.day === d && w.hour === hh && w.minute === mm;
}

/**
 * Safely converts a wall-clock (YYYY-MM-DD, HH:MM) in an IANA time zone into a UTC instant.
 * Explicitly detects:
 *  - 'ambiguous' (fall-back DST hour occurring twice, e.g. 2027-10-31 02:30 in Europe/Berlin)
 *  - 'nonexistent' (spring-forward gap, e.g. 2027-03-28 02:30 in Europe/Berlin)
 */
export function resolveLocalDateTime(
  dateStr: string,
  hhmm: string,
  tz: string,
  preferLater = false
): LocalToInstantResult {
  const safeTz = isValidTimeZone(tz) ? tz : 'UTC';
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const targetUtcNaive = Date.UTC(y, m - 1, d, hh, mm, 0);

  // Sample offsets around the target (-18h, target, +18h) to cover every DST shift globally
  const probeOffsets = new Set<number>();
  for (const deltaHours of [-18, -3, 0, 3, 18]) {
    probeOffsets.add(getOffsetMinutesAt(new Date(targetUtcNaive + deltaHours * 3600000), safeTz));
  }

  const candidateMsSet = new Set<number>();
  for (const off of probeOffsets) {
    const candidateMs = targetUtcNaive - off * 60000;
    const w = getWallPartsInZone(new Date(candidateMs), safeTz);
    if (wallMatches(w, y, m, d, hh, mm)) {
      candidateMsSet.add(candidateMs);
    }
  }

  const candidates = Array.from(candidateMsSet)
    .sort((a, b) => a - b)
    .map((ms) => new Date(ms));

  if (candidates.length === 1) {
    const off = getOffsetMinutesAt(candidates[0], safeTz);
    return {
      instant: candidates[0],
      status: 'exact',
      candidates,
      offsetMinutes: off,
      offsetLabel: formatOffsetString(off),
    };
  }

  if (candidates.length > 1) {
    const chosen = preferLater ? candidates[candidates.length - 1] : candidates[0];
    const off = getOffsetMinutesAt(chosen, safeTz);
    return {
      instant: chosen,
      status: 'ambiguous',
      candidates,
      offsetMinutes: off,
      offsetLabel: formatOffsetString(off),
    };
  }

  // Nonexistent local time (spring-forward gap): use pre-transition offset so instant lands right after the jump
  const preOff = getOffsetMinutesAt(new Date(targetUtcNaive - 3 * 3600000), safeTz);
  const adjustedInstant = new Date(targetUtcNaive - preOff * 60000);
  const adjWall = getWallPartsInZone(adjustedInstant, safeTz);
  const adjOff = getOffsetMinutesAt(adjustedInstant, safeTz);
  return {
    instant: adjustedInstant,
    status: 'nonexistent',
    candidates: [],
    resolvedLocalDate: `${adjWall.year}-${String(adjWall.month).padStart(2, '0')}-${String(adjWall.day).padStart(2, '0')}`,
    resolvedLocalTime: `${String(adjWall.hour).padStart(2, '0')}:${String(adjWall.minute).padStart(2, '0')}`,
    offsetMinutes: adjOff,
    offsetLabel: formatOffsetString(adjOff),
  };
}

/**
 * Signed day difference (targetDate - sourceDate), e.g. -1 (previous day), 0 (same day), +1 (next day).
 */
export function computeDayDifference(sourceDate: string, targetDate: string): number {
  const [y1, m1, d1] = sourceDate.split('-').map(Number);
  const [y2, m2, d2] = targetDate.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86400000);
}

export function formatDayDeltaTag(delta: number, lang: Language = 'en'): string {
  if (delta === 0) return '';
  if (delta === 1) return lang === 'de' ? '+1 Tag' : '+1d';
  if (delta === -1) return lang === 'de' ? '−1 Tag' : '−1d';
  return delta > 0 ? `+${delta}d` : `−${Math.abs(delta)}d`;
}

export interface ConvertedEventTime {
  date: string;
  startTime: string;
  endTime: string;
  dayDelta: number;
  endDayDelta: number;
  offsetLabel: string;
  offsetMinutes: number;
  shortName: string;
  isDst: boolean;
  startHourFloat: number;
  endHourFloat: number;
  isAllDay: boolean;
  sourceStatus: 'exact' | 'ambiguous' | 'nonexistent';
  sourceResolvedStartTime?: string;
}

export function convertEventTime(
  dateStr: string,
  startTime: string,
  endTime: string,
  sourceTz: string,
  targetTz: string,
  options?: {
    eventType?: EventScheduleType;
    isAllDay?: boolean;
    preferLater?: boolean;
    lang?: Language;
  }
): ConvertedEventTime {
  const isAllDay = Boolean(options?.isAllDay || options?.eventType === 'all-day');
  const safeSrc = isValidTimeZone(sourceTz) ? sourceTz : 'UTC';
  const safeTarget = isValidTimeZone(targetTz) ? targetTz : 'UTC';

  if (isAllDay) {
    const mid = resolveLocalDateTime(dateStr, '12:00', safeTarget).instant;
    const off = getOffsetMinutesAt(mid, safeTarget);
    return {
      date: dateStr,
      startTime: '00:00',
      endTime: '23:59',
      dayDelta: 0,
      endDayDelta: 0,
      offsetLabel: formatOffsetString(off),
      offsetMinutes: off,
      shortName: getTimeZoneShortName(mid, safeTarget, options?.lang ?? 'en'),
      isDst: isDstAt(mid, safeTarget),
      startHourFloat: 0,
      endHourFloat: 24,
      isAllDay: true,
      sourceStatus: 'exact',
    };
  }

  const startRes = resolveLocalDateTime(dateStr, startTime, safeSrc, options?.preferLater);
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  let durationMin = (eh * 60 + em) - (sh * 60 + sm);
  if (durationMin <= 0) durationMin += 24 * 60;

  const endInstant = new Date(startRes.instant.getTime() + durationMin * 60000);
  const startWall = getWallPartsInZone(startRes.instant, safeTarget);
  const endWall = getWallPartsInZone(endInstant, safeTarget);

  const targetDate = `${startWall.year}-${String(startWall.month).padStart(2, '0')}-${String(startWall.day).padStart(2, '0')}`;
  const targetEndDate = `${endWall.year}-${String(endWall.month).padStart(2, '0')}-${String(endWall.day).padStart(2, '0')}`;
  const targetStartTime = `${String(startWall.hour).padStart(2, '0')}:${String(startWall.minute).padStart(2, '0')}`;
  const targetEndTime = `${String(endWall.hour).padStart(2, '0')}:${String(endWall.minute).padStart(2, '0')}`;
  const off = getOffsetMinutesAt(startRes.instant, safeTarget);

  return {
    date: targetDate,
    startTime: targetStartTime,
    endTime: targetEndTime,
    dayDelta: computeDayDifference(dateStr, targetDate),
    endDayDelta: computeDayDifference(targetDate, targetEndDate),
    offsetLabel: formatOffsetString(off),
    offsetMinutes: off,
    shortName: getTimeZoneShortName(startRes.instant, safeTarget, options?.lang ?? 'en'),
    isDst: isDstAt(startRes.instant, safeTarget),
    startHourFloat: startWall.hour + startWall.minute / 60,
    endHourFloat: endWall.hour + endWall.minute / 60,
    isAllDay: false,
    sourceStatus: startRes.status,
    sourceResolvedStartTime: startRes.resolvedLocalTime,
  };
}

/**
 * Classifies how convenient a meeting start/end window is in a participant's local time.
 */
export function assessMeetingConvenience(
  converted: ConvertedEventTime,
  workStart = 9,
  workEnd = 17
): 'optimal' | 'stretch' | 'inconvenient' {
  if (converted.isAllDay) return 'optimal';
  const start = converted.startHourFloat;
  let end = converted.endHourFloat;
  if (converted.endDayDelta > 0 || end <= start) end += 24;
  if (start >= workStart && end <= workEnd) return 'optimal';
  if (start >= Math.max(7, workStart - 1.5) && end <= Math.min(21, workEnd + 2.5)) return 'stretch';
  return 'inconvenient';
}

/**
 * Offline coarse latitude/longitude -> nearest curated IANA zone.
 * Used ONLY after explicit user permission from navigator.geolocation.
 */
export function estimateTimeZoneFromCoords(lat: number, lon: number): string {
  let best = 'UTC';
  let bestDist = Infinity;
  for (const z of CURATED_TIMEZONES) {
    if (z.lat === undefined || z.lon === undefined || z.id === 'UTC') continue;
    const dLat = lat - z.lat;
    const dLon = lon - z.lon;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < bestDist) {
      bestDist = dist;
      best = z.id;
    }
  }
  return best;
}

export interface DstTestRow {
  label: string;
  date: string;
  sourceTz: string;
  sourceTime: string;
  berlin: string;
  tokyo: string;
  london: string;
  vienna: string;
  tehran: string;
  newYork: string;
  sydney: string;
  statusNote: string;
}

/**
 * Generates live native Intl verification rows for the 7 required test cities
 * across winter, EU/US spring DST jumps, summer, autumn fall-back, and ambiguous/nonexistent times.
 */
export function runDstVerificationSuite(): DstTestRow[] {
  const cases = [
    { label: 'Winter baseline (Berlin 10:00)', date: '2027-01-15', time: '10:00', end: '11:00', tz: 'Europe/Berlin' },
    { label: 'US DST active, EU winter', date: '2027-03-16', time: '10:00', end: '11:00', tz: 'Europe/Berlin' },
    { label: 'EU spring-forward gap (02:30)', date: '2027-03-28', time: '02:30', end: '03:30', tz: 'Europe/Berlin' },
    { label: 'Summer baseline (Berlin 10:00)', date: '2027-07-15', time: '10:00', end: '11:00', tz: 'Europe/Berlin' },
    { label: 'EU fall-back ambiguous (02:30)', date: '2027-10-31', time: '02:30', end: '03:30', tz: 'Europe/Berlin' },
  ];

  const fmt = (date: string, time: string, end: string, src: string, tgt: string) => {
    const r = convertEventTime(date, time, end, src, tgt);
    const delta = r.dayDelta === 0 ? '' : r.dayDelta > 0 ? ' (+1d)' : ' (−1d)';
    return `${r.startTime}${delta} ${r.offsetLabel.replace('UTC', '')}`;
  };

  return cases.map((c) => {
    const res = resolveLocalDateTime(c.date, c.time, c.tz);
    const statusNote =
      res.status === 'nonexistent'
        ? `Nonexistent -> adjusted to ${res.resolvedLocalTime}`
        : res.status === 'ambiguous'
          ? `Ambiguous (${res.candidates.length} occurrences)`
          : 'Exact';
    return {
      label: c.label,
      date: c.date,
      sourceTz: c.tz,
      sourceTime: c.time,
      berlin: fmt(c.date, c.time, c.end, c.tz, 'Europe/Berlin'),
      tokyo: fmt(c.date, c.time, c.end, c.tz, 'Asia/Tokyo'),
      london: fmt(c.date, c.time, c.end, c.tz, 'Europe/London'),
      vienna: fmt(c.date, c.time, c.end, c.tz, 'Europe/Vienna'),
      tehran: fmt(c.date, c.time, c.end, c.tz, 'Asia/Tehran'),
      newYork: fmt(c.date, c.time, c.end, c.tz, 'America/New_York'),
      sydney: fmt(c.date, c.time, c.end, c.tz, 'Australia/Sydney'),
      statusNote,
    };
  });
}
