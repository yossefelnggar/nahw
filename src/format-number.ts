import type { Digits } from './types.js';
import { ARABIC_GROUP_SEPARATOR, applyDigits } from './digits.js';

/** Options for {@link formatNumber}. */
export interface FormatNumberOptions {
  /** `'latin'` (default) renders 0–9; `'arabic'` renders ٠–٩. */
  digits?: Digits;
  /** Group thousands. Defaults to `true`. */
  grouping?: boolean;
  /** Decimal separator. Defaults to `'.'`; pass `'٫'` for Arabic-style decimals. */
  decimal?: string;
  /** Maximum digits after the decimal point. Trailing zeros are dropped. */
  maxFractionDigits?: number;
}

/**
 * Round a plain decimal string to `places` digits after the point.
 *
 * Working on the written digits instead of `toFixed` avoids binary-float
 * surprises: 1.005 with 2 places rounds to 1.01, not 1.00.
 *
 * @param text - Digits with an optional `.` fraction, no sign, no exponent.
 * @param places - Digits to keep after the point.
 * @returns The rounded digits, still without trailing-zero trimming.
 */
function roundDecimalString(text: string, places: number): string {
  const dot = text.indexOf('.');
  if (dot === -1) return text;
  const integer = text.slice(0, dot);
  const fraction = text.slice(dot + 1);
  if (fraction.length <= places) return text;

  const kept = fraction.slice(0, places);
  const next = fraction.charCodeAt(places) - 48;
  if (next < 5) return places === 0 ? integer : `${integer}.${kept}`;

  const digits = (integer + kept).split('');
  let i = digits.length - 1;
  while (i >= 0) {
    if (digits[i] === '9') {
      digits[i] = '0';
      i--;
    } else {
      digits[i] = String(Number(digits[i]) + 1);
      break;
    }
  }
  const carried = (i < 0 ? '1' : '') + digits.join('');
  if (places === 0) return carried;
  const cut = carried.length - places;
  return `${carried.slice(0, cut)}.${carried.slice(cut)}`;
}

/**
 * Insert a separator every three digits of an integer string.
 * @param integer - Digits only, no sign.
 * @param separator - The thousands separator to insert.
 * @returns The grouped string.
 */
function group(integer: string, separator: string): string {
  let out = '';
  for (let i = 0; i < integer.length; i++) {
    out += integer[i];
    const remaining = integer.length - i - 1;
    if (remaining > 0 && remaining % 3 === 0) out += separator;
  }
  return out;
}

/**
 * Format a number with Arabic-aware grouping and digits.
 *
 * The output is built from ASCII digits and then mapped, so `digits: 'latin'`
 * can never leak an Arabic-Indic digit.
 *
 * @param value - The number to format.
 * @param options - See {@link FormatNumberOptions}.
 * @returns The formatted number. `NaN` returns `'NaN'`, infinities return `'∞'` / `'-∞'`.
 * @example
 * formatNumber(1234567.891);                       // '1,234,567.891'
 * formatNumber(1234, { digits: 'arabic' });        // '١٬٢٣٤'
 * formatNumber(-1234.5, { maxFractionDigits: 0 }); // '-1,235'
 */
export function formatNumber(value: number, options: FormatNumberOptions = {}): string {
  const digits = options.digits ?? 'latin';
  const grouping = options.grouping ?? true;
  const decimalSeparator = options.decimal ?? '.';
  const maxFractionDigits = options.maxFractionDigits;

  if (typeof value !== 'number' || Number.isNaN(value)) return 'NaN';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '-∞';

  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  let text = String(abs);
  // Absurd magnitudes come back in exponential form; leave them alone rather than mangle them.
  if (text.indexOf('e') !== -1 || text.indexOf('E') !== -1) return sign + applyDigits(text, digits);

  if (maxFractionDigits !== undefined && Number.isFinite(maxFractionDigits)) {
    const places = Math.max(0, Math.min(20, Math.floor(maxFractionDigits)));
    text = roundDecimalString(text, places);
    if (text.indexOf('.') !== -1) text = text.replace(/0+$/, '').replace(/\.$/, '');
  }

  const dot = text.indexOf('.');
  const integerPart = dot === -1 ? text : text.slice(0, dot);
  const fractionPart = dot === -1 ? '' : text.slice(dot + 1);

  const separator = digits === 'arabic' ? ARABIC_GROUP_SEPARATOR : ',';
  const integerOut = grouping ? group(integerPart, separator) : integerPart;
  const fractionOut = fractionPart ? decimalSeparator + fractionPart : '';

  return applyDigits(sign + integerOut + fractionOut, digits);
}
