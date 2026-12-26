import test from 'node:test';
import { count } from '../dist/esm/index.js';
import { eq, ok, throws } from './helpers.mjs';

const COMMENTS = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
const MINUTES = { one: 'دقيقة', two: 'دقيقتان', few: 'دقايق', many: 'دقيقة', other: 'دقيقة' };

// Expected output restated from the CLDR rule, not from the implementation.
function expected(n, forms, gender = 'm') {
  if (n === 0) return `لا ${forms.few}`;
  if (n === 1) return `${forms.one} ${gender === 'f' ? 'واحدة' : 'واحد'}`;
  if (n === 2) return forms.two;
  const rest = n % 100;
  if (rest >= 3 && rest <= 10) return `${n} ${forms.few}`;
  if (rest >= 11 && rest <= 99) return `${n} ${forms.many}`;
  return `${n} ${forms.other}`;
}

test('count: every integer 0-120', () => {
  for (let n = 0; n <= 120; n++) {
    eq(count(n, COMMENTS), expected(n, COMMENTS), `count(${n})`);
  }
});

test('count: every integer 0-120 with a feminine noun', () => {
  for (let n = 0; n <= 120; n++) {
    eq(count(n, MINUTES, { gender: 'f' }), expected(n, MINUTES, 'f'), `count(${n}, feminine)`);
  }
});

test('count: the headline examples', () => {
  eq(count(3, COMMENTS), '3 تعليقات', '3');
  eq(count(11, COMMENTS), '11 تعليقًا', '11');
  eq(count(2, COMMENTS), 'تعليقان', '2');
  eq(count(1, COMMENTS), 'تعليق واحد', '1');
  eq(count(0, COMMENTS), 'لا تعليقات', '0');
  eq(count(1, MINUTES, { gender: 'f' }), 'دقيقة واحدة', '1 feminine');
  eq(count(5, { one: 'طالب', two: 'طالبان', few: 'طلاب', many: 'طالبًا', other: 'طالب' }), '5 طلاب', '5 طلاب');
});

test('count: above 120', () => {
  eq(count(200, COMMENTS), '200 تعليق', '200');
  eq(count(1000, COMMENTS), '1000 تعليق', '1000, no grouping');
  eq(count(1003, COMMENTS), '1003 تعليقات', '1003');
  eq(count(11111, COMMENTS), '11111 تعليقًا', '11111 mod 100 = 11 -> many');
});

test('count: digits option', () => {
  eq(count(3, COMMENTS, { digits: 'arabic' }), '٣ تعليقات', 'arabic few');
  eq(count(11, COMMENTS, { digits: 'arabic' }), '١١ تعليقًا', 'arabic many');
  eq(count(100, COMMENTS, { digits: 'arabic' }), '١٠٠ تعليق', 'arabic other');
  eq(count(3, COMMENTS, { digits: 'latin' }), '3 تعليقات', 'latin explicit');
  ok(!/[\u0660-\u0669]/.test(count(7, COMMENTS)), 'no arabic digits by default');
  ok(/^[\u0660-\u0669]/.test(count(7, COMMENTS, { digits: 'arabic' })), 'arabic digits when asked');
});

test('count: zero option', () => {
  eq(count(0, COMMENTS, { zero: 'digit' }), '0 تعليق', 'digit zero');
  eq(count(0, COMMENTS, { zero: 'digit', digits: 'arabic' }), '٠ تعليق', 'arabic digit zero');
  eq(count(0, COMMENTS, { zero: 'none' }), 'لا تعليقات', 'explicit none');
  eq(count(0, COMMENTS), 'لا تعليقات', 'default none');
  const withZero = { ...COMMENTS, zero: 'صفر تعليقات' };
  eq(count(0, withZero, { zero: 'digit' }), '0 صفر تعليقات', 'zero slot wins when provided');
});

test('count: dual option', () => {
  eq(count(2, COMMENTS), 'تعليقان', 'dual word by default');
  eq(count(2, COMMENTS, { dual: 'word' }), 'تعليقان', 'explicit word');
  eq(count(2, COMMENTS, { dual: 'digit' }), '2 تعليقان', 'digit with a normal noun');
  const kilo = { one: 'كيلو', two: 'كيلو', few: 'كيلو', many: 'كيلو', other: 'كيلو' };
  eq(count(2, kilo), 'كيلو', 'invariant noun, word dual');
  eq(count(2, kilo, { dual: 'digit' }), '2 كيلو', 'invariant noun, digit dual');
  eq(count(2, kilo, { dual: 'digit', digits: 'arabic' }), '٢ كيلو', 'arabic digits');
  eq(count(2, kilo, { dual: 'digit', separator: '\u00a0' }), '2\u00a0كيلو', 'separator applies');
  eq(count(2, { other: 'كيلو' }, { dual: 'digit' }), '2 كيلو', 'no two slot falls back to other');
  eq(count(12, kilo, { dual: 'digit' }), '12 كيلو', 'dual option leaves other counts alone');
  eq(count(0, kilo), 'لا كيلو', 'invariant noun at zero');
  eq(count(1, kilo), 'كيلو واحد', 'invariant noun at one');
});

test('count: separator option', () => {
  eq(count(3, COMMENTS, { separator: '\u00a0' }), '3\u00a0تعليقات', 'nbsp separator');
  eq(count(11, COMMENTS, { separator: ' ' }), '11 تعليقًا', 'space separator');
  eq(count(3, COMMENTS, { separator: '' }), '3تعليقات', 'empty separator');
  ok(count(3, COMMENTS).includes(' '), 'default is a normal space');
});

test('count: negatives and decimals', () => {
  eq(count(-3, COMMENTS), '-3 تعليقات', '-3');
  eq(count(-11, COMMENTS), '-11 تعليقًا', '-11');
  eq(count(-1, COMMENTS), 'تعليق واحد', '-1 uses the one slot');
  eq(count(1.5, COMMENTS), '1.5 تعليق', '1.5 -> other');
  eq(count(2.5, COMMENTS), '2.5 تعليق', '2.5 -> other');
  eq(count(-1.5, COMMENTS), '-1.5 تعليق', '-1.5');
  eq(count(NaN, COMMENTS), 'NaN تعليق', 'NaN does not throw');
  eq(count(Infinity, COMMENTS), '∞ تعليق', 'Infinity does not throw');
});

test('count: a missing other is a programmer error', () => {
  throws(() => count(1, { one: 'x' }), 'throws without other');
  throws(() => count(1, null), 'throws without forms');
});

test('count: is pure', () => {
  const before = JSON.stringify(COMMENTS);
  count(5, COMMENTS, { digits: 'arabic' });
  count(0, COMMENTS, { zero: 'digit' });
  eq(JSON.stringify(COMMENTS), before, 'forms untouched');
  eq(count(5, COMMENTS), count(5, COMMENTS), 'repeatable');
});
