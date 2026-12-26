import type { Digits } from './types.js';

/** Arabic-Indic digits, in code-point order for 0–9. */
const ARABIC_INDIC = ['\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669'];

/** Arabic thousands separator (U+066C). */
export const ARABIC_GROUP_SEPARATOR = '\u066C';

/**
 * Replace every ASCII digit in `text` with its Arabic-Indic counterpart.
 * Non-digit characters are left untouched.
 * @param text - Text that may contain ASCII digits.
 * @returns The same text with 0–9 replaced by ٠–٩.
 * @example toArabicDigits('12') // '١٢'
 */
export function toArabicDigits(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    out += code >= 48 && code <= 57 ? ARABIC_INDIC[code - 48] : text[i];
  }
  return out;
}

/**
 * Apply the requested digit set to a string built from ASCII digits.
 * @param text - Text that may contain ASCII digits.
 * @param digits - `'latin'` leaves the text untouched.
 * @returns The text in the requested digit set.
 */
export function applyDigits(text: string, digits: Digits): string {
  return digits === 'arabic' ? toArabicDigits(text) : text;
}
