import { Language } from './types';

export const SIMULATED_TODAY = '2027-01-11'; // Monday 11 January 2027
export const TIMEZONE_LABEL = 'Europe/Vienna';

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function formatISODate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const d = parseISODate(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return formatISODate(d);
}

export function addMonths(monthAnchor: string, months: number): string {
  const d = parseISODate(monthAnchor);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  return formatISODate(d);
}

// Monday = 0, Sunday = 6
export function getMondayIndex(dateStr: string): number {
  const day = parseISODate(dateStr).getUTCDay();
  return day === 0 ? 6 : day - 1;
}

export function getStartOfWeek(dateStr: string): string {
  const idx = getMondayIndex(dateStr);
  return addDays(dateStr, -idx);
}

export function getWeekDates(weekStartDate: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStartDate, i));
}

export function getMonthGridDates(monthAnchor: string): string[] {
  const firstOfMonth = `${monthAnchor.slice(0, 7)}-01`;
  const start = getStartOfWeek(firstOfMonth);
  const dates: string[] = [];
  for (let i = 0; i < 42; i++) {
    dates.push(addDays(start, i));
  }
  return dates;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function timesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  const a1 = timeToMinutes(startA);
  const a2 = timeToMinutes(endA);
  const b1 = timeToMinutes(startB);
  const b2 = timeToMinutes(endB);
  return a1 < b2 && b1 < a2;
}

export function isTimeInQuietHours(nowHHMM: string, startHHMM: string, endHHMM: string): boolean {
  const now = timeToMinutes(nowHHMM);
  const start = timeToMinutes(startHHMM);
  const end = timeToMinutes(endHHMM);
  if (start === end) return false;
  if (start < end) {
    return now >= start && now < end;
  }
  // Overnight quiet window (e.g. 22:00 - 07:00)
  return now >= start || now < end;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${startTime}–${endTime}`;
}

import { languageRegistry } from './languageRegistry';

const WEEKDAYS_LONG: Record<string, string[]> = {
  // Sunday = 0 .. Saturday = 6 (matches Date.getUTCDay())
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  fa: ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'],
  ckb: ['یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی', 'شەممە'],
  kmr: ['Yekşem', 'Duşem', 'Sêşem', 'Çarşem', 'Pêncşem', 'În', 'Şemî'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  uk: ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'],
  bs: ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'],
  hr: ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'],
  'sr-Latn': ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'],
  'sr-Cyrl': ['недеља', 'понедељак', 'уторак', 'среда', 'четвртак', 'петак', 'субота'],
};

const WEEKDAYS_SHORT: Record<string, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  de: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
  fa: ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'],
  ckb: ['یە', 'دو', 'سێ', 'چو', 'پێ', 'هە', 'شە'],
  kmr: ['Yk', 'Du', 'Sê', 'Ça', 'Pê', 'În', 'Şe'],
  ar: ['أحد', 'إث', 'ثل', 'أر', 'خم', 'جم', 'سب'],
  tr: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
  uk: ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  bs: ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub'],
  hr: ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub'],
  'sr-Latn': ['Ned', 'Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub'],
  'sr-Cyrl': ['Нед', 'Пон', 'Уто', 'Сре', 'Чет', 'Пет', 'Суб'],
};

const MONTHS_LONG: Record<string, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  fa: ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'],
  ckb: ['کانوونی دووەم', 'شوبات', 'ئادار', 'نیسان', 'ئایار', 'حوزەیران', 'تەممووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'],
  kmr: ['Çile', 'Sibat', 'Adar', 'Nîsan', 'Gulan', 'Hezîran', 'Tîrmeh', 'Tebax', 'Îlon', 'Cotmeh', 'Mijdar', 'Kanûn'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  uk: ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'],
  bs: ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'],
  hr: ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'],
  'sr-Latn': ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'],
  'sr-Cyrl': ['јануар', 'фебруар', 'март', 'април', 'мај', 'јун', 'јул', 'август', 'септембар', 'октобар', 'новембар', 'децембар'],
};

const MONTHS_SHORT: Record<string, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jän', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  fa: ['ژان', 'فور', 'مار', 'آور', 'مه', 'ژوئ', 'ژول', 'اوت', 'سپت', 'اکت', 'نوا', 'دسا'],
  ckb: ['ک.دو', 'شوب', 'ئاد', 'نیس', 'ئای', 'حوز', 'تەم', 'ئاب', 'ئەی', 'ت.یە', 'ت.دو', 'ک.یە'],
  kmr: ['Çil', 'Sib', 'Ada', 'Nîs', 'Gul', 'Hez', 'Tîr', 'Teb', 'Îlo', 'Cot', 'Mij', 'Kan'],
  ar: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
  tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  uk: ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'],
  bs: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
  hr: ['sij', 'velj', 'ožu', 'tra', 'svi', 'lip', 'srp', 'kol', 'ruj', 'lis', 'stu', 'pro'],
  'sr-Latn': ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'],
  'sr-Cyrl': ['јан', 'феб', 'мар', 'апр', 'мај', 'јун', 'јул', 'авг', 'сеп', 'окт', 'нов', 'дец'],
};

function resolveDateLang(lang: Language): string {
  if (WEEKDAYS_LONG[lang]) return lang;
  const fb = languageRegistry.get(lang)?.fallback;
  if (fb && WEEKDAYS_LONG[fb]) return fb;
  return 'en';
}

export function formatDateLong(dateStr: string, lang: Language): string {
  const d = parseISODate(dateStr);
  const k = resolveDateLang(lang);
  const wd = WEEKDAYS_LONG[k][d.getUTCDay()];
  const day = d.getUTCDate();
  const month = MONTHS_LONG[k][d.getUTCMonth()];
  const year = d.getUTCFullYear();
  if (k === 'de' || k === 'bs' || k === 'hr' || k === 'sr-Latn' || k === 'sr-Cyrl') {
    return `${wd}, ${day}. ${month} ${year}`;
  }
  return `${wd} ${day} ${month} ${year}`;
}

export function formatDateShort(dateStr: string, lang: Language): string {
  const d = parseISODate(dateStr);
  const k = resolveDateLang(lang);
  const wd = WEEKDAYS_SHORT[k][d.getUTCDay()];
  const day = d.getUTCDate();
  const month = MONTHS_SHORT[k][d.getUTCMonth()];
  return `${wd} ${day} ${month}`;
}

export function formatWeekdayShort(dateStr: string, lang: Language): string {
  const d = parseISODate(dateStr);
  const k = resolveDateLang(lang);
  return WEEKDAYS_SHORT[k][d.getUTCDay()];
}

export function formatDayNumber(dateStr: string): string {
  return String(Number(dateStr.slice(8, 10)));
}

export function formatMonthYear(dateStr: string, lang: Language): string {
  const d = parseISODate(dateStr);
  const k = resolveDateLang(lang);
  return `${MONTHS_LONG[k][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatWeekRangeLabel(weekStartDate: string, lang: Language): string {
  const end = addDays(weekStartDate, 6);
  const k = resolveDateLang(lang);
  const d1 = parseISODate(weekStartDate);
  const d2 = parseISODate(end);
  const sameMonth = d1.getUTCMonth() === d2.getUTCMonth();
  const day1 = d1.getUTCDate();
  const month1 = MONTHS_SHORT[k][d1.getUTCMonth()];
  const day2 = d2.getUTCDate();
  const month2 = MONTHS_SHORT[k][d2.getUTCMonth()];
  const year = d2.getUTCFullYear();
  if (sameMonth) {
    return `${day1}–${day2} ${month2} ${year}`;
  }
  return `${day1} ${month1} – ${day2} ${month2} ${year}`;
}
