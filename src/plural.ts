import type { PluralCategory, PluralForms } from './types.js';

/**
 * Map a number to its CLDR Arabic plural category.
 *
 * The rule is the CLDR one, `n % 100`, not a flat "100 and up" table:
 * 100 → `other`, 101 → `other`, 102 → `other`, 103–110 → `few`,
 * 111–199 → `many`, 200 → `other`, 1000 → `other`, 1003 → `few`.
 * Decimals and non-finite values are `other`.
 *
 * Callers that build their own strings use this to pick a form without
 * passing a forms object.
 *
 * @param n - The number to classify.
 * @returns The plural category for `n`.
 * @example
 * pluralCategory(3);   // 'few'
 * pluralCategory(11);  // 'many'
 * pluralCategory(103); // 'few'
 */
export function pluralCategory(n: number): PluralCategory {
  if (typeof n !== 'number' || !Number.isFinite(n) || !Number.isInteger(n)) return 'other';
  const abs = Math.abs(n);
  if (abs === 0) return 'zero';
  if (abs === 1) return 'one';
  if (abs === 2) return 'two';
  const rest = abs % 100;
  if (rest >= 3 && rest <= 10) return 'few';
  if (rest >= 11 && rest <= 99) return 'many';
  return 'other';
}

/**
 * Alias of {@link pluralCategory}, kept so code written against the first
 * preview of this package keeps working.
 * @deprecated Use {@link pluralCategory}.
 */
export const arabicCategory = pluralCategory;

/**
 * Pick the noun form for a number, with no number in the output.
 *
 * Any missing slot falls back to `other`; `other` itself is required.
 *
 * @param n - The number that selects the form.
 * @param forms - The candidate noun forms.
 * @returns The chosen noun form.
 * @throws TypeError When `forms.other` is missing.
 * @example
 * const f = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
 * plural(3, f);  // 'تعليقات'
 * plural(11, f); // 'تعليقًا'
 */
export function plural(n: number, forms: PluralForms): string {
  if (!forms || typeof forms.other !== 'string') {
    throw new TypeError('nahw: plural() requires forms.other');
  }
  const category = pluralCategory(n);
  const chosen = forms[category];
  return typeof chosen === 'string' ? chosen : forms.other;
}
