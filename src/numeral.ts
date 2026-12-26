import type { Gender } from './types.js';

/**
 * Units 1–10. The `m` row is used when the counted noun is masculine,
 * the `f` row when it is feminine: 3–10 take the opposite gender of the noun,
 * so «ثلاثة طلاب» but «ثلاث طالبات».
 */
const UNITS: Record<Gender, string[]> = {
  m: ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'],
  f: ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'],
};

/** 11–19: the unit is written first, then عشر / عشرة. */
const TEENS: Record<Gender, string[]> = {
  m: [
    '',
    'أحد عشر',
    'اثنا عشر',
    'ثلاثة عشر',
    'أربعة عشر',
    'خمسة عشر',
    'ستة عشر',
    'سبعة عشر',
    'ثمانية عشر',
    'تسعة عشر',
  ],
  f: [
    '',
    'إحدى عشرة',
    'اثنتا عشرة',
    'ثلاث عشرة',
    'أربع عشرة',
    'خمس عشرة',
    'ست عشرة',
    'سبع عشرة',
    'ثماني عشرة',
    'تسع عشرة',
  ],
};

/** Tens 20–90. They end in ـون and never inflect for gender. */
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];

/** Hundreds 100–900. Hundreds never inflect for gender polarity. */
const HUNDREDS = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

/** Hundreds in construct state, used directly before ألف / مليون / مليار. */
const HUNDREDS_CONSTRUCT = ['', 'مئة', 'مئتا', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

/** Units 1 and 2 inside 21–99, where feminine uses «إحدى» rather than «واحدة». */
const COMPOUND_UNITS: Record<Gender, string[]> = {
  m: ['', 'واحد', 'اثنان'],
  f: ['', 'إحدى', 'اثنتان'],
};

interface Scale {
  readonly value: number;
  readonly one: string;
  readonly two: string;
  readonly few: string;
}

/** Scale nouns, largest first. All three are masculine, so their multipliers of 3–10 take ـة. */
const SCALES: readonly Scale[] = [
  { value: 1_000_000_000, one: 'مليار', two: 'ملياران', few: 'مليارات' },
  { value: 1_000_000, one: 'مليون', two: 'مليونان', few: 'ملايين' },
  { value: 1_000, one: 'ألف', two: 'ألفان', few: 'آلاف' },
];

/**
 * Spell 1–99 with gender polarity.
 * @param n - Integer in 1–99.
 * @param gender - Gender of the counted noun.
 * @returns The spelled number.
 */
function subHundred(n: number, gender: Gender): string {
  if (n <= 0) return '';
  if (n <= 10) return UNITS[gender][n];
  if (n < 20) return TEENS[gender][n - 10];
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  if (unit === 0) return TENS[tens];
  const unitWord = unit <= 2 ? COMPOUND_UNITS[gender][unit] : UNITS[gender][unit];
  return `${unitWord} و${TENS[tens]}`;
}

/**
 * Spell 1–999.
 * @param n - Integer in 1–999.
 * @param gender - Gender of the counted noun (only the sub-hundred part inflects).
 * @param construct - Use the construct hundred («مئتا») for use before a scale noun.
 * @returns The spelled number.
 */
function subThousand(n: number, gender: Gender, construct: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const hundredsWord = construct ? HUNDREDS_CONSTRUCT[hundreds] : HUNDREDS[hundreds];
  if (rest === 0) return hundredsWord;
  if (hundreds === 0) return subHundred(rest, gender);
  return `${hundredsWord} و${subHundred(rest, gender)}`;
}

/**
 * Spell one group (the multiplier of a scale noun).
 * 1 → «ألف», 2 → «ألفان», 3–10 → «ثلاثة آلاف», 11–99 → «أحد عشر ألف», 100+ → «مئة ألف».
 */
function scaleGroup(group: number, scale: Scale, gender: Gender): string {
  if (group === 1) return scale.one;
  if (group === 2) return scale.two;
  if (group <= 10) return `${UNITS[gender][group]} ${scale.few}`;
  if (group <= 99) return `${subHundred(group, gender)} ${scale.one}`;
  return `${subThousand(group, gender, true)} ${scale.one}`;
}

/**
 * Spell a non-negative integer in Arabic words, without case endings.
 * @param n - Integer ≥ 0.
 * @param gender - Gender of the counted noun.
 * @returns The spelled number, e.g. «مئة وثلاثة وعشرون».
 */
function integerWords(n: number, gender: Gender): string {
  if (n === 0) return 'صفر';
  const parts: string[] = [];
  let rest = n;
  for (const scale of SCALES) {
    const group = Math.floor(rest / scale.value);
    if (group > 0) {
      // Scale nouns are masculine, so their 3–10 multipliers take the feminine form.
      parts.push(scaleGroup(group, scale, 'm'));
      rest -= group * scale.value;
    }
  }
  if (rest > 0) parts.push(subThousand(rest, gender, false));
  return parts.join(' و');
}

/**
 * Spell the digits after the decimal point, one digit at a time.
 * @param fraction - Digits of the fractional part, e.g. `'25'` for .25.
 * @returns The spelled digits joined by spaces.
 */
function fractionWords(fraction: string): string {
  const words: string[] = [];
  for (const char of fraction) words.push(integerWords(Number(char), 'm'));
  return words.join(' ');
}

/** Options for {@link numeral}. */
export interface NumeralOptions {
  /** Gender of the counted noun. Defaults to `'m'`. */
  gender?: Gender;
}

/**
 * Spell a number in Arabic words with correct gender polarity.
 *
 * For 3–10 the numeral takes the opposite gender of the counted noun
 * («ثلاثة طلاب» but «ثلاث طالبات»). 1 and 2 agree with the noun
 * («واحد» / «واحدة», «اثنان» / «اثنتان»). 11–19 take the opposite gender in the
 * unit and the matching one in عشر / عشرة. 20–99 keep an invariable tens word
 * and only inflect the unit. Hundreds and above never inflect for polarity.
 *
 * Case endings (إعراب) are not produced: the output is the uninflected
 * dictionary form, which is what UI copy uses.
 *
 * @param n - The number to spell. Integers from 0 to 999,999,999 are supported.
 * @param options - See {@link NumeralOptions}.
 * @returns The number in Arabic words.
 * @example
 * numeral(3);        // 'ثلاثة'    (masculine noun, e.g. طلاب)
 * numeral(3, { gender: 'f' }); // 'ثلاث' (feminine noun, e.g. طالبات)
 * numeral(123);      // 'مئة وثلاثة وعشرون'
 * numeral(2000);     // 'ألفان'
 */
export function numeral(n: number, options: NumeralOptions = {}): string {
  const gender = options.gender ?? 'm';
  if (typeof n !== 'number' || Number.isNaN(n)) return 'صفر';
  if (!Number.isFinite(n)) return n > 0 ? 'لا نهاية' : 'سالب لا نهاية';

  const negative = n < 0;
  const abs = Math.abs(n);
  const whole = Math.floor(abs);
  const fraction = abs - whole;

  let out = integerWords(whole, gender);
  if (fraction > 0) {
    const digits = fraction.toFixed(10).slice(2).replace(/0+$/, '');
    if (digits) out = `${out} فاصلة ${fractionWords(digits)}`;
  }
  return negative ? `سالب ${out}` : out;
}
