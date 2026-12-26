import type { Digits } from './types.js';
import { applyDigits } from './digits.js';
import { pluralCategory } from './plural.js';
import { formatDate } from './format-date.js';

/**
 * Register of the unit names.
 *
 * `'msa'` is Modern Standard Arabic («قبل 7 دقائق», «قبل 3 أشهر»), which is
 * what most products should ship. `'egyptian'` is Egyptian colloquial
 * («قبل 7 دقايق», «قبل 3 شهور»), for products that speak that way on purpose.
 */
export type Register = 'msa' | 'egyptian';

interface UnitForms {
  readonly one: string;
  readonly two: string;
  readonly few: string;
  readonly many: string;
  readonly other: string;
}

const SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 86400;

/**
 * Unit names per register.
 *
 * `two` is the dual in its oblique form, because it always follows قبل or بعد:
 * «قبل يومين», not «قبل يومان». `many` (11–99) is the singular accusative.
 */
const UNITS: Record<Register, Record<'second' | 'minute' | 'hour' | 'day' | 'month' | 'year', UnitForms>> = {
  msa: {
    second: { one: 'ثانية', two: 'ثانيتين', few: 'ثوانٍ', many: 'ثانية', other: 'ثانية' },
    minute: { one: 'دقيقة', two: 'دقيقتين', few: 'دقائق', many: 'دقيقة', other: 'دقيقة' },
    hour: { one: 'ساعة', two: 'ساعتين', few: 'ساعات', many: 'ساعة', other: 'ساعة' },
    day: { one: 'يوم', two: 'يومين', few: 'أيام', many: 'يومًا', other: 'يوم' },
    month: { one: 'شهر', two: 'شهرين', few: 'أشهر', many: 'شهرًا', other: 'شهر' },
    year: { one: 'سنة', two: 'سنتين', few: 'سنوات', many: 'سنة', other: 'سنة' },
  },
  egyptian: {
    second: { one: 'ثانية', two: 'ثانيتين', few: 'ثواني', many: 'ثانية', other: 'ثانية' },
    minute: { one: 'دقيقة', two: 'دقيقتين', few: 'دقايق', many: 'دقيقة', other: 'دقيقة' },
    hour: { one: 'ساعة', two: 'ساعتين', few: 'ساعات', many: 'ساعة', other: 'ساعة' },
    day: { one: 'يوم', two: 'يومين', few: 'أيام', many: 'يوم', other: 'يوم' },
    month: { one: 'شهر', two: 'شهرين', few: 'شهور', many: 'شهر', other: 'شهر' },
    year: { one: 'سنة', two: 'سنتين', few: 'سنين', many: 'سنة', other: 'سنة' },
  },
};

/** Options for {@link relativeTime}. */
export interface RelativeTimeOptions {
  /** The instant to measure against. Defaults to `new Date()`. */
  now?: Date | number;
  /** Unit-name register. Defaults to `'msa'`. */
  register?: Register;
  /** `'latin'` (default) renders 0–9; `'arabic'` renders ٠–٩. */
  digits?: Digits;
}

/**
 * Render one unit phrase, e.g. «3 أيام», «يومين», «12 يومًا».
 * @param value - Positive whole number of units.
 * @param unit - The unit's form table.
 * @param digits - Digit set for the number.
 * @returns The phrase without the قبل / بعد prefix.
 */
function phrase(value: number, unit: UnitForms, digits: Digits): string {
  if (value === 1) return unit.one;
  if (value === 2) return unit.two;
  const category = pluralCategory(value);
  const noun = category === 'few' ? unit.few : category === 'many' ? unit.many : unit.other;
  return `${applyDigits(String(value), digits)} ${noun}`;
}

/**
 * Arabic relative time: «قبل 3 أيام», «بعد ساعتين».
 *
 * Seconds, minutes, hours and days are floored, so a duration is never
 * overstated: a date 3 days and 3 hours away reads «بعد 3 أيام», never
 * «بعد 4 أيام». Months and years are rounded to the nearest unit instead,
 * because flooring them reads wrong («قبل سنة» for 720 days); 720 days reads
 * «بعد سنتين».
 *
 * The diff is rounded to the nearest second before any unit is computed, so an
 * exact instant keeps its unit even when the caller's clock and ours are read a
 * fraction of a millisecond apart.
 *
 * A month is 30 days and a year is 365 days, so output does not drift with
 * calendar month length. Days run 0 to 29, months 30 to 359, years from 360.
 *
 * @param input - The date to describe: a `Date`, epoch milliseconds, or a date string.
 * @param options - See {@link RelativeTimeOptions}.
 * @returns The phrase, or `''` for an invalid date.
 * @example
 * const now = new Date('2026-01-01T12:00:00Z');
 * relativeTime(new Date('2026-01-04T15:00:00Z'), { now }); // 'بعد 3 أيام'
 * relativeTime(new Date('2025-12-27T12:00:00Z'), { now }); // 'قبل 5 أيام'
 * relativeTime(new Date('2024-01-15T12:00:00Z'), { now }); // 'قبل سنتين'
 * relativeTime(new Date('2025-12-30T12:00:00Z'), { now, register: 'egyptian' }); // 'قبل يومين'
 */
export function relativeTime(input: Date | number | string, options: RelativeTimeOptions = {}): string {
  const target = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(target.getTime())) return '';

  const nowInput = options.now ?? new Date();
  const now = nowInput instanceof Date ? new Date(nowInput.getTime()) : new Date(nowInput);
  if (Number.isNaN(now.getTime())) return '';

  const digits = options.digits ?? 'latin';
  const units = UNITS[options.register ?? 'msa'] ?? UNITS.msa;

  const delta = target.getTime() - now.getTime();
  const past = delta < 0;
  const abs = Math.abs(delta);

  if (abs < SECOND) return 'الآن';

  // Every unit is computed from whole seconds. Rounding the millisecond diff to
  // the nearest second keeps an exact instant exact: a caller who passes
  // `new Date(Date.now() + 13 * 86400000)` and no `now` would otherwise lose a
  // day to the fraction of a millisecond between their clock read and ours.
  const totalSeconds = Math.round(abs / SECOND);
  const days = Math.floor(totalSeconds / SECONDS_PER_DAY);

  let body: string;

  if (totalSeconds < SECONDS_PER_MINUTE) {
    body = phrase(totalSeconds, units.second, digits);
  } else if (totalSeconds < SECONDS_PER_HOUR) {
    body = phrase(Math.floor(totalSeconds / SECONDS_PER_MINUTE), units.minute, digits);
  } else if (totalSeconds < SECONDS_PER_DAY) {
    body = phrase(Math.floor(totalSeconds / SECONDS_PER_HOUR), units.hour, digits);
  } else if (days < 30) {
    body = phrase(days, units.day, digits);
  } else if (days < 360) {
    body = phrase(Math.max(1, Math.round(days / 30)), units.month, digits);
  } else {
    const years = Math.max(1, Math.round(days / 365));
    if (years >= 100) return formatDate(target, { style: 'withYear', digits });
    body = phrase(years, units.year, digits);
  }

  return `${past ? 'قبل' : 'بعد'} ${body}`;
}
