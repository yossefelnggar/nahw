// Intl is used only here, as an outside check on the plural rule.
import test from 'node:test';
import { arabicCategory } from '../dist/esm/index.js';
import { eq } from './helpers.mjs';

test('cross-check: arabicCategory agrees with Intl.PluralRules("ar") for 0-2000', () => {
  const rules = new Intl.PluralRules('ar');
  let mismatches = 0;
  for (let n = 0; n <= 2000; n++) {
    if (arabicCategory(n) !== rules.select(n)) mismatches++;
  }
  eq(mismatches, 0, 'no mismatch with CLDR data');
});

test('cross-check: sample values against Intl', () => {
  const rules = new Intl.PluralRules('ar');
  for (const n of [0, 1, 2, 3, 10, 11, 99, 100, 101, 102, 103, 110, 111, 199, 200, 201, 1000, 1003, 1000003]) {
    eq(arabicCategory(n), rules.select(n), `category of ${n}`);
  }
});

test('cross-check: decimals are other, as in CLDR', () => {
  const rules = new Intl.PluralRules('ar');
  for (const n of [0.5, 1.5, 2.5, 3.5, 11.5]) {
    eq(arabicCategory(n), 'other', `${n} is other`);
    eq(rules.select(n), 'other', `Intl agrees for ${n}`);
  }
});
