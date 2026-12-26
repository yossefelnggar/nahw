/**
 * CLDR Arabic plural categories.
 *
 * `zero` is used for exactly 0, `one` for exactly 1, `two` for exactly 2,
 * `few` for 3–10 (mod 100), `many` for 11–99 (mod 100) and `other` for
 * everything else (100, 200, 1000, decimals, …).
 */
export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

/** The counted-noun forms for one Arabic plural category. */
export interface PluralForms {
  /** Form used for exactly 0. Optional: falls back to `other`. */
  zero?: string;
  /** Form used for exactly 1 (e.g. «تعليق»). */
  one?: string;
  /** Form used for exactly 2, the dual (e.g. «تعليقان»). */
  two?: string;
  /** Form used for 3–10 (e.g. «تعليقات»). */
  few?: string;
  /** Form used for 11–99 (e.g. «تعليقًا»). */
  many?: string;
  /** Form used for everything else. Required. */
  other: string;
}

/** Digit set used when a number is rendered. */
export type Digits = 'latin' | 'arabic';

/**
 * Gender of the *counted noun*, not of the numeral.
 * `'m'` means the noun is masculine (e.g. «تعليق», «يوم»), `'f'` feminine
 * (e.g. «دقيقة», «سنة»). Arabic numerals of 3–10 take the opposite gender.
 */
export type Gender = 'm' | 'f';
