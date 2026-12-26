import type { Gender } from './types.js';
import { numeral } from './numeral.js';

const UNITS: Record<Gender, string[]> = {
  m: ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'],
  f: ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'],
};

const TEENS: Record<Gender, string[]> = {
  m: [
    '',
    'الحادي عشر',
    'الثاني عشر',
    'الثالث عشر',
    'الرابع عشر',
    'الخامس عشر',
    'السادس عشر',
    'السابع عشر',
    'الثامن عشر',
    'التاسع عشر',
  ],
  f: [
    '',
    'الحادية عشرة',
    'الثانية عشرة',
    'الثالثة عشرة',
    'الرابعة عشرة',
    'الخامسة عشرة',
    'السادسة عشرة',
    'السابعة عشرة',
    'الثامنة عشرة',
    'التاسعة عشرة',
  ],
};

/** Tens 20–90 as ordinals. They end in ـون and are the same for both genders. */
const TENS = ['', '', 'العشرون', 'الثلاثون', 'الأربعون', 'الخمسون', 'الستون', 'السبعون', 'الثمانون', 'التسعون'];

const HUNDREDS = ['', 'المئة', 'المئتان', 'الثلاثمئة', 'الأربعمئة', 'الخمسمئة', 'الستمئة', 'السبعمئة', 'الثمانمئة', 'التسعمئة'];

/** Units 1 and 2 inside 21–99. */
const COMPOUND_UNITS: Record<Gender, string[]> = {
  m: ['', 'الحادي', 'الثاني'],
  f: ['', 'الحادية', 'الثانية'],
};

/** Whole powers of ten that have their own ordinal word. */
const SCALE_ORDINALS: Record<string, string> = {
  '1000': 'الألف',
  '2000': 'الألفان',
  '1000000': 'المليون',
  '2000000': 'المليونان',
  '1000000000': 'المليار',
  '2000000000': 'الملياران',
};

/**
 * Ordinal for 1–99.
 * @param n - Integer in 1–99.
 * @param gender - Gender of the counted noun.
 * @returns The ordinal word.
 */
function subHundred(n: number, gender: Gender): string {
  if (n <= 10) return UNITS[gender][n];
  if (n < 20) return TEENS[gender][n - 10];
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  if (unit === 0) return TENS[tens];
  const unitWord = unit <= 2 ? COMPOUND_UNITS[gender][unit] : UNITS[gender][unit];
  return `${unitWord} و${TENS[tens]}`;
}

/**
 * Ordinal for 100–999.
 * @param n - Integer in 100–999.
 * @param gender - Gender of the counted noun.
 * @returns The ordinal phrase, e.g. «المئة والخامس والعشرون».
 */
function subThousand(n: number, gender: Gender): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const head = HUNDREDS[hundreds];
  return rest === 0 ? head : `${head} و${subHundred(rest, gender)}`;
}

/** Options for {@link ordinal}. */
export interface OrdinalOptions {
  /** Gender of the counted noun. Defaults to `'m'`. */
  gender?: Gender;
}

/**
 * Arabic ordinals with gender agreement: «الأول» / «الأولى», «الثالث» /
 * «الثالثة», «الحادي عشر» / «الحادية عشرة», «العشرون», «المئة».
 *
 * Tens (20–90) are the same in both genders. Numbers of 100 and above are
 * composed from the hundreds word and the remaining ordinal.
 *
 * @param n - The position, 1 or greater.
 * @param options - See {@link OrdinalOptions}.
 * @returns The ordinal. 0 returns «الصفر», negatives are prefixed with «سالب », and a non-finite value returns `''`.
 * @example
 * ordinal(1);                    // 'الأول'
 * ordinal(1, { gender: 'f' });   // 'الأولى'
 * ordinal(11);                   // 'الحادي عشر'
 * ordinal(11, { gender: 'f' });  // 'الحادية عشرة'
 * ordinal(100);                  // 'المئة'
 */
export function ordinal(n: number, options: OrdinalOptions = {}): string {
  const gender = options.gender ?? 'm';
  if (typeof n !== 'number' || !Number.isFinite(n)) return '';

  const rounded = Math.trunc(Math.abs(n));
  const negative = n < 0;

  let out: string;
  if (rounded === 0) out = 'الصفر';
  else if (rounded <= 99) out = subHundred(rounded, gender);
  else if (rounded <= 999) out = subThousand(rounded, gender);
  else if (SCALE_ORDINALS[String(rounded)]) out = SCALE_ORDINALS[String(rounded)];
  else out = `ال${numeral(rounded, { gender })}`;

  return negative ? `سالب ${out}` : out;
}
