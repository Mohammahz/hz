/**
 * Jalali (Shamsi / Persian) Date Utility Functions
 * Based on the standard astronomical Persian Calendar algorithm.
 */

// Month names in Persian
export const PERSIAN_MONTH_NAMES = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند'
];

export const PERSIAN_WEEK_DAYS = [
  { short: 'ش', full: 'شنبه', index: 0 },
  { short: 'ی', full: 'یک‌شنبه', index: 1 },
  { short: 'د', full: 'دوشنبه', index: 2 },
  { short: 'س', full: 'سه‌شنبه', index: 3 },
  { short: 'چ', full: 'چهارشنبه', index: 4 },
  { short: 'پ', full: 'پنج‌شنبه', index: 5 },
  { short: 'ج', full: 'جمعه', index: 6 },
];

/**
 * Checks if a Jalali year is a leap year (366 days)
 */
export function isJalaliLeapYear(jy: number): boolean {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  let bl = breaks.length;
  let jp = breaks[0];
  let jm: number;
  let jump: number;
  let leap: number;
  let n: number;

  if (jy < jp || jy >= breaks[bl - 1]) return false;

  for (let i = 1; i < bl; i += 1) {
    jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) {
      n = jy - jp;
      leap = n % 33;
      if (jump !== 33 && jump - n === 1) leap = 33;
      return (leap % 4 === 1 && leap !== 33) || (leap % 4 === 0 && leap !== 0);
    }
    jp = jm;
  }
  return false;
}

/**
 * Returns the number of days in a given Jalali month
 */
export function getDaysInJalaliMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

/**
 * Convert Gregorian date to Jalali
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = 355666 + (365 * gy) + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + (33 * Math.floor(days / 12053));
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  let jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
  return { jy, jm, jd };
}

/**
 * Convert Jalali date to Gregorian
 */
export function jalaliToGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  let gy = jy + 621;
  let marchDay = 21;
  let leap = isJalaliLeapYear(jy);
  if (isJalaliLeapYear(jy - 1)) {
    marchDay = 20;
  }
  
  // Calculate day of year in Jalali
  let dayOfYear = (jm <= 6) ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd;
  
  const gDate = new Date(Date.UTC(gy, 2, marchDay + dayOfYear - 1));
  return {
    gy: gDate.getUTCFullYear(),
    gm: gDate.getUTCMonth() + 1,
    gd: gDate.getUTCDate()
  };
}

/**
 * Get the day of week for the 1st of a Jalali month (0 = Saturday/شنبه, 6 = Friday/جمعه)
 */
export function getJalaliMonthFirstDayOfWeek(jy: number, jm: number): number {
  const { gy, gm, gd } = jalaliToGregorian(jy, jm, 1);
  const d = new Date(gy, gm - 1, gd);
  const day = d.getDay(); // 0 = Sunday, 6 = Saturday
  // Convert to Saturday-first index (0 = Sat, 1 = Sun, ..., 6 = Fri)
  return (day + 1) % 7;
}

/**
 * Format year, month, day to YYYY/MM/DD
 */
export function formatJalaliDate(jy: number, jm: number, jd: number): string {
  return `${jy}/${jm.toString().padStart(2, '0')}/${jd.toString().padStart(2, '0')}`;
}

/**
 * Parse YYYY/MM/DD or YYYY-MM-DD Jalali string
 */
export function parseJalaliDate(str: string): { jy: number; jm: number; jd: number } | null {
  if (!str) return null;
  const parts = str.toString().trim().split(/[/ -]/).map(p => parseInt(p, 10));
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return { jy: parts[0], jm: parts[1], jd: parts[2] };
  }
  return null;
}

/**
 * Compare two Jalali date strings (YYYY/MM/DD).
 * Returns:
 * -1 if date1 < date2 (date1 is before date2)
 *  0 if date1 === date2
 *  1 if date1 > date2 (date1 is after date2)
 */
export function compareJalaliDates(d1: string, d2: string): number {
  const p1 = parseJalaliDate(d1);
  const p2 = parseJalaliDate(d2);
  if (!p1 && !p2) return 0;
  if (!p1) return -1;
  if (!p2) return 1;

  if (p1.jy !== p2.jy) return p1.jy < p2.jy ? -1 : 1;
  if (p1.jm !== p2.jm) return p1.jm < p2.jm ? -1 : 1;
  if (p1.jd !== p2.jd) return p1.jd < p2.jd ? -1 : 1;
  return 0;
}

/**
 * Calculate difference in days between two Jalali dates (to - from).
 * Positive if `to` is after `from` (remaining days).
 * Negative if `to` is before `from` (overdue days).
 */
export function getJalaliDaysDifference(fromJalali: string, toJalali: string): number {
  const pFrom = parseJalaliDate(fromJalali);
  const pTo = parseJalaliDate(toJalali);
  if (!pFrom || !pTo) return 0;

  const gFrom = jalaliToGregorian(pFrom.jy, pFrom.jm, pFrom.jd);
  const gTo = jalaliToGregorian(pTo.jy, pTo.jm, pTo.jd);

  const dFrom = new Date(Date.UTC(gFrom.gy, gFrom.gm - 1, gFrom.gd));
  const dTo = new Date(Date.UTC(gTo.gy, gTo.gm - 1, gTo.gd));

  const diffTime = dTo.getTime() - dFrom.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Calculate due date status relative to today.
 */
export function getDueDateStatus(dueDateStr: string): {
  isOverdue: boolean;
  isToday: boolean;
  isNear: boolean;
  daysDiff: number; // >0: days remaining, <0: days overdue, 0: today
  label: string;
  badgeClass: string;
} {
  if (!dueDateStr) {
    return {
      isOverdue: false,
      isToday: false,
      isNear: false,
      daysDiff: 0,
      label: 'نامشخص',
      badgeClass: 'bg-slate-800 text-slate-400 border-slate-700'
    };
  }

  const todayStr = getTodayJalali().str;
  const daysDiff = getJalaliDaysDifference(todayStr, dueDateStr);

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      isOverdue: true,
      isToday: false,
      isNear: false,
      daysDiff,
      label: `${overdueDays} روز گذشته از موعد`,
      badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
    };
  } else if (daysDiff === 0) {
    return {
      isOverdue: false,
      isToday: true,
      isNear: true,
      daysDiff: 0,
      label: 'سررسید امروز',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse'
    };
  } else if (daysDiff <= 3) {
    return {
      isOverdue: false,
      isToday: false,
      isNear: true,
      daysDiff,
      label: `${daysDiff} روز مانده (فوری)`,
      badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
    };
  } else if (daysDiff <= 10) {
    return {
      isOverdue: false,
      isToday: false,
      isNear: true,
      daysDiff,
      label: `${daysDiff} روز مانده`,
      badgeClass: 'bg-blue-500/10 text-blue-300 border-blue-500/30'
    };
  } else {
    return {
      isOverdue: false,
      isToday: false,
      isNear: false,
      daysDiff,
      label: `${daysDiff} روز مانده`,
      badgeClass: 'bg-slate-800 text-slate-300 border-slate-700'
    };
  }
}

/**
 * Get current Jalali date
 */
export function getTodayJalali(): { jy: number; jm: number; jd: number; str: string } {
  const now = new Date();
  const res = gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return {
    ...res,
    str: formatJalaliDate(res.jy, res.jm, res.jd)
  };
}

/**
 * Add days to a Jalali date string
 */
export function addDaysToJalali(dateStr: string, daysToAdd: number): string {
  const parsed = parseJalaliDate(dateStr) || getTodayJalali();
  const g = jalaliToGregorian(parsed.jy, parsed.jm, parsed.jd);
  const d = new Date(g.gy, g.gm - 1, g.gd);
  d.setDate(d.getDate() + daysToAdd);
  const nextJ = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return formatJalaliDate(nextJ.jy, nextJ.jm, nextJ.jd);
}

/**
 * Add months to a Jalali date string
 */
export function addMonthsToJalali(dateStr: string, monthsToAdd: number): string {
  const parsed = parseJalaliDate(dateStr) || getTodayJalali();
  let totalMonths = parsed.jm + monthsToAdd;
  let newYear = parsed.jy + Math.floor((totalMonths - 1) / 12);
  let newMonth = ((totalMonths - 1) % 12 + 12) % 12 + 1;
  let maxDays = getDaysInJalaliMonth(newYear, newMonth);
  let newDay = Math.min(parsed.jd, maxDays);
  return formatJalaliDate(newYear, newMonth, newDay);
}
