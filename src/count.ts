import type { Digits, Gender, PluralForms } from './types.js';
import { pluralCategory } from './plural.js';
import { formatNumber } from './format-number.js';

/** Options for {@link count}. */
export interface CountOptions {
  /** `'latin'` (default) renders 0–9; `'arabic'` renders ٠–٩. */
  digits?: Digits;
  /**
   * What to do with a count of zero.
   * `'none'` (default) returns «لا تعليقات»; `'digit'` returns «0 تعليق».
   */
  zero?: 'none' | 'digit';
  /** Separator between the number and the noun. Defaults to a normal space. */
  separator?: string;
  /** Gender of the counted noun, used for «واحد» / «واحدة». Defaults to `'m'`. */
  gender?: Gender;
  /**
   * How to write a count of two. `'word'` (default) prints the dual form on its
   * own («تعليقان»); `'digit'` prints the number with the dual form («2 كيلو»),
   * which is what invariant nouns such as «كيلو» need.
   */
  dual?: 'word' | 'digit';
}

/**
 * The counted phrase: number plus the correctly agreed noun.
 *
 * This is the function most apps want. It selects the CLDR category, then:
 * - 0 with `zero: 'none'` → «لا تعليقات»
 * - 0 with `zero: 'digit'` → «0 تعليق»
 * - 1 → «تعليق واحد» (noun plus «واحد» / «واحدة»)
 * - 2 → the dual, «تعليقان», or «2 تعليقان» with `dual: 'digit'`
 * - 3–10 → «3 تعليقات»
 * - 11–99 → «11 تعليقًا»
 * - 100+ → «100 تعليق»
 *
 * @param n - The count.
 * @param forms - Noun forms per plural category. `other` is required.
 * @param options - See {@link CountOptions}.
 * @returns The counted phrase. Digits are never grouped.
 * @throws TypeError When `forms.other` is missing.
 * @example
 * const comments = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
 * count(3, comments);  // '3 تعليقات'
 * count(11, comments); // '11 تعليقًا'
 * count(2, comments);  // 'تعليقان'
 * count(1, comments);  // 'تعليق واحد'
 * count(0, comments);  // 'لا تعليقات'
 *
 * const kilo = { one: 'كيلو', two: 'كيلو', few: 'كيلو', many: 'كيلو', other: 'كيلو' };
 * count(2, kilo, { dual: 'digit' }); // '2 كيلو'
 */
export function count(n: number, forms: PluralForms, options: CountOptions = {}): string {
  if (!forms || typeof forms.other !== 'string') {
    throw new TypeError('nahw: count() requires forms.other');
  }
  const digits = options.digits ?? 'latin';
  const separator = options.separator ?? ' ';
  const gender = options.gender ?? 'm';

  const category = pluralCategory(n);

  if (category === 'zero') {
    if (options.zero === 'digit') {
      const noun = forms.zero ?? forms.one ?? forms.other;
      return `${formatNumber(0, { digits, grouping: false })}${separator}${noun}`;
    }
    return `لا ${forms.few ?? forms.other}`;
  }

  if (category === 'one') {
    return `${forms.one ?? forms.other} ${gender === 'f' ? 'واحدة' : 'واحد'}`;
  }

  if (category === 'two') {
    const dual = forms.two ?? forms.other;
    if (options.dual === 'digit') {
      return `${formatNumber(2, { digits, grouping: false })}${separator}${dual}`;
    }
    return dual;
  }

  const noun = category === 'few' ? forms.few : category === 'many' ? forms.many : forms.other;
  const number = formatNumber(n, { digits, grouping: false });
  return `${number}${separator}${noun ?? forms.other}`;
}
