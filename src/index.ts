/**
 * nahw — نحو: Arabic number, plural and formatting utilities.
 *
 * Zero runtime dependencies. Every exported function is pure.
 *
 * - {@link count} the counted phrase, number plus the correctly agreed noun
 * - {@link plural} just the noun form for a number
 * - {@link pluralCategory} the CLDR plural category on its own
 * - {@link numeral} numbers spelled out with gender polarity
 * - {@link relativeTime} «قبل …» / «بعد …»
 * - {@link formatNumber} grouped numbers, latin or Arabic-Indic digits
 * - {@link formatDate} Arabic dates with month and weekday names
 * - {@link ordinal} ordinals with gender agreement
 */

/** The plural category type and the shape of the noun forms you pass in. */
export type { PluralCategory, PluralForms, Digits, Gender } from './types.js';
export { pluralCategory, arabicCategory, plural } from './plural.js';

/** Options for {@link count}. */
export type { CountOptions } from './count.js';
export { count } from './count.js';

/** Options for {@link numeral}. */
export type { NumeralOptions } from './numeral.js';
export { numeral } from './numeral.js';

/** Options for {@link relativeTime}, and the register of its unit names. */
export type { RelativeTimeOptions, Register } from './relative-time.js';
export { relativeTime } from './relative-time.js';

/** Options for {@link formatNumber}. */
export type { FormatNumberOptions } from './format-number.js';
export { formatNumber } from './format-number.js';

/** Options and styles for {@link formatDate}. */
export type { FormatDateOptions, DateStyle } from './format-date.js';
export { formatDate, toDate } from './format-date.js';

/** Options for {@link ordinal}. */
export type { OrdinalOptions } from './ordinal.js';
export { ordinal } from './ordinal.js';
