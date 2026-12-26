import type { Digits } from './types.js';
import { applyDigits } from './digits.js';

/** Arabic month names, January first. */
const MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/** Arabic weekday names, Sunday first (matches `Date#getDay`). */
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/** Layout of a formatted date. */
export type DateStyle = 'long' | 'withYear' | 'short';

/** Options for {@link formatDate}. */
export interface FormatDateOptions {
  /** `'long'` (default), `'withYear'` or `'short'`. */
  style?: DateStyle;
  /** `'latin'` (default) renders 0–9; `'arabic'` renders ٠–٩. */
  digits?: Digits;
}

/**
 * Turn the input into a `Date`, or `null` when it is not a valid date.
 * @param input - A `Date`, an epoch millisecond value, or a date string.
 * @returns A valid `Date`, or `null`.
 */
export function toDate(input: Date | number | string): Date | null {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Format a date in Arabic: month and weekday names, never an ISO string.
 *
 * Weekday and month are read from the date's local calendar fields, so the
 * output always matches the calendar day the date falls on.
 *
 * @param input - A `Date`, epoch milliseconds, or a date string.
 * @param options - See {@link FormatDateOptions}.
 * @returns The Arabic date, or `''` for an invalid date.
 * @example
 * formatDate(new Date(2026, 11, 26));                             // 'السبت، 26 ديسمبر'
 * formatDate(new Date(2026, 11, 26), { style: 'withYear' });      // 'السبت، 26 ديسمبر 2026'
 * formatDate(new Date(2026, 11, 26), { style: 'short' });         // '26 ديسمبر'
 */
export function formatDate(input: Date | number | string, options: FormatDateOptions = {}): string {
  const date = toDate(input);
  if (date === null) return '';

  const style = options.style ?? 'long';
  const digits = options.digits ?? 'latin';
  const day = String(date.getDate());
  const month = MONTHS[date.getMonth()];
  const year = String(date.getFullYear());
  const weekday = WEEKDAYS[date.getDay()];

  let out: string;
  if (style === 'short') out = `${day} ${month}`;
  else if (style === 'withYear') out = `${weekday}، ${day} ${month} ${year}`;
  else out = `${weekday}، ${day} ${month}`;

  return applyDigits(out, digits);
}
