import test from 'node:test';
import { arabicCategory, plural, pluralCategory } from '../dist/esm/index.js';
import { eq, throws } from './helpers.mjs';

// The CLDR Arabic rule, restated here independently of the implementation.
function expectedCategory(n) {
  if (n === 0) return 'zero';
  if (n === 1) return 'one';
  if (n === 2) return 'two';
  const rest = n % 100;
  if (rest >= 3 && rest <= 10) return 'few';
  if (rest >= 11 && rest <= 99) return 'many';
  return 'other';
}

const labelled = {
  zero: 'ZERO',
  one: 'ONE',
  two: 'TWO',
  few: 'FEW',
  many: 'MANY',
  other: 'OTHER',
};

test('arabicCategory: every integer 0-120', () => {
  for (let n = 0; n <= 120; n++) {
    eq(arabicCategory(n), expectedCategory(n), `category of ${n}`);
  }
});

test('arabicCategory: above 120 follows n % 100', () => {
  const cases = {
    121: 'many',
    199: 'many',
    200: 'other',
    201: 'other',
    202: 'other',
    203: 'few',
    210: 'few',
    211: 'many',
    999: 'many',
    1000: 'other',
    1001: 'other',
    1003: 'few',
    1011: 'many',
    11000: 'other',
    100000: 'other',
    1000003: 'few',
    999999999: 'many',
  };
  for (const [n, category] of Object.entries(cases)) {
    eq(arabicCategory(Number(n)), category, `category of ${n}`);
  }
});

test('arabicCategory: decimals, negatives and non-finite values', () => {
  eq(arabicCategory(0.5), 'other', '0.5');
  eq(arabicCategory(1.5), 'other', '1.5');
  eq(arabicCategory(3.0001), 'other', '3.0001');
  eq(arabicCategory(-3), 'few', '-3 keeps the absolute value');
  eq(arabicCategory(-1), 'one', '-1');
  eq(arabicCategory(-2), 'two', '-2');
  eq(arabicCategory(NaN), 'other', 'NaN');
  eq(arabicCategory(Infinity), 'other', 'Infinity');
  eq(arabicCategory(-Infinity), 'other', '-Infinity');
  eq(arabicCategory(-0), 'zero', '-0');
});

test('pluralCategory: exported on its own, same rule as arabicCategory', () => {
  for (let n = 0; n <= 300; n++) {
    eq(pluralCategory(n), expectedCategory(n), `pluralCategory(${n})`);
  }
  eq(pluralCategory(11), 'many', '11');
  eq(pluralCategory(103), 'few', '103');
  eq(pluralCategory(100), 'other', '100');
  eq(pluralCategory(-3), 'few', 'negative');
  eq(pluralCategory(2.5), 'other', 'decimal');
  eq(pluralCategory(NaN), 'other', 'NaN');
  eq(arabicCategory(11), pluralCategory(11), 'alias agrees');
});

test('plural: every integer 0-120 returns the form for its category', () => {
  for (let n = 0; n <= 120; n++) {
    eq(plural(n, labelled), labelled[expectedCategory(n)], `form for ${n}`);
  }
});

test('plural: the cases that shipped as bugs', () => {
  const students = { one: 'طالب', two: 'طالبان', few: 'طلاب', many: 'طالبًا', other: 'طالب' };
  eq(plural(5, students), 'طلاب', '5 -> few');
  eq(plural(11, students), 'طالبًا', '11 -> many');
  eq(plural(1, students), 'طالب', '1 -> one');
  eq(plural(2, students), 'طالبان', '2 -> two');
  eq(plural(100, students), 'طالب', '100 -> other');
});

test('plural: missing slots fall back to other', () => {
  eq(plural(0, { other: 'X' }), 'X', 'zero falls back');
  eq(plural(1, { other: 'X' }), 'X', 'one falls back');
  eq(plural(2, { other: 'X' }), 'X', 'two falls back');
  eq(plural(5, { other: 'X' }), 'X', 'few falls back');
  eq(plural(11, { other: 'X' }), 'X', 'many falls back');
  eq(plural(3, { few: 'F', other: 'X' }), 'F', 'explicit few wins');
});

test('plural: zero slot is used when provided', () => {
  const forms = { zero: 'لا شيء', one: 'واحد', two: 'اثنان', few: 'قليل', many: 'كثير', other: 'آخر' };
  eq(plural(0, forms), 'لا شيء', 'zero');
  eq(plural(-0, forms), 'لا شيء', '-0');
});

test('plural: a missing other is a programmer error', () => {
  throws(() => plural(1, { one: 'x' }), 'throws without other');
  throws(() => plural(1, undefined), 'throws without forms');
});

test('plural: does not mutate the forms object', () => {
  const forms = { one: 'a', two: 'b', few: 'c', many: 'd', other: 'e' };
  const snapshot = { ...forms };
  plural(3, forms);
  plural(0, forms);
  eq(JSON.stringify(forms), JSON.stringify(snapshot), 'forms untouched');
});
