import test from 'node:test';
import { numeral } from '../dist/esm/index.js';
import { eq, ok } from './helpers.mjs';

test('numeral: 0-10 in both genders', () => {
  const masc = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  const fem = ['صفر', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
  for (let n = 0; n <= 10; n++) {
    eq(numeral(n), masc[n], `numeral(${n}) masculine`);
    eq(numeral(n, { gender: 'm' }), masc[n], `numeral(${n}) explicit masculine`);
    eq(numeral(n, { gender: 'f' }), fem[n], `numeral(${n}) feminine`);
  }
});

test('numeral: gender polarity for 3-10', () => {
  eq(numeral(3), 'ثلاثة', 'ثلاثة طلاب');
  eq(numeral(3, { gender: 'f' }), 'ثلاث', 'ثلاث طالبات');
  eq(numeral(7), 'سبعة', 'سبعة أيام');
  eq(numeral(7, { gender: 'f' }), 'سبع', 'سبع ليال');
  eq(numeral(10), 'عشرة', 'عشرة كتب');
  eq(numeral(10, { gender: 'f' }), 'عشر', 'عشر صفحات');
});

test('numeral: 11-19 in both genders', () => {
  const masc = ['', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  const fem = ['', 'إحدى عشرة', 'اثنتا عشرة', 'ثلاث عشرة', 'أربع عشرة', 'خمس عشرة', 'ست عشرة', 'سبع عشرة', 'ثماني عشرة', 'تسع عشرة'];
  for (let n = 11; n <= 19; n++) {
    eq(numeral(n), masc[n - 10], `numeral(${n}) masculine`);
    eq(numeral(n, { gender: 'f' }), fem[n - 10], `numeral(${n}) feminine`);
  }
});

test('numeral: 20-29 in both genders', () => {
  const masc = ['عشرون', 'واحد وعشرون', 'اثنان وعشرون', 'ثلاثة وعشرون', 'أربعة وعشرون', 'خمسة وعشرون', 'ستة وعشرون', 'سبعة وعشرون', 'ثمانية وعشرون', 'تسعة وعشرون'];
  const fem = ['عشرون', 'إحدى وعشرون', 'اثنتان وعشرون', 'ثلاث وعشرون', 'أربع وعشرون', 'خمس وعشرون', 'ست وعشرون', 'سبع وعشرون', 'ثماني وعشرون', 'تسع وعشرون'];
  for (let i = 0; i < 10; i++) {
    eq(numeral(20 + i), masc[i], `numeral(${20 + i}) masculine`);
    eq(numeral(20 + i, { gender: 'f' }), fem[i], `numeral(${20 + i}) feminine`);
  }
});

test('numeral: tens do not inflect for gender', () => {
  const tens = { 30: 'ثلاثون', 40: 'أربعون', 50: 'خمسون', 60: 'ستون', 70: 'سبعون', 80: 'ثمانون', 90: 'تسعون' };
  for (const [n, word] of Object.entries(tens)) {
    eq(numeral(Number(n)), word, `numeral(${n})`);
    eq(numeral(Number(n), { gender: 'f' }), word, `numeral(${n}) feminine`);
  }
});

test('numeral: 90-99 in both genders', () => {
  const masc = ['تسعون', 'واحد وتسعون', 'اثنان وتسعون', 'ثلاثة وتسعون', 'أربعة وتسعون', 'خمسة وتسعون', 'ستة وتسعون', 'سبعة وتسعون', 'ثمانية وتسعون', 'تسعة وتسعون'];
  const fem = ['تسعون', 'إحدى وتسعون', 'اثنتان وتسعون', 'ثلاث وتسعون', 'أربع وتسعون', 'خمس وتسعون', 'ست وتسعون', 'سبع وتسعون', 'ثماني وتسعون', 'تسع وتسعون'];
  for (let i = 0; i < 10; i++) {
    eq(numeral(90 + i), masc[i], `numeral(${90 + i}) masculine`);
    eq(numeral(90 + i, { gender: 'f' }), fem[i], `numeral(${90 + i}) feminine`);
  }
});

test('numeral: hundreds', () => {
  const cases = {
    100: 'مئة',
    200: 'مئتان',
    300: 'ثلاثمئة',
    400: 'أربعمئة',
    500: 'خمسمئة',
    600: 'ستمئة',
    700: 'سبعمئة',
    800: 'ثمانمئة',
    900: 'تسعمئة',
  };
  for (const [n, word] of Object.entries(cases)) {
    eq(numeral(Number(n)), word, `numeral(${n})`);
    eq(numeral(Number(n), { gender: 'f' }), word, `numeral(${n}) feminine, hundreds do not inflect`);
  }
});

test('numeral: compound numbers', () => {
  const cases = {
    101: 'مئة وواحد',
    103: 'مئة وثلاثة',
    111: 'مئة وأحد عشر',
    200: 'مئتان',
    203: 'مئتان وثلاثة',
    1000: 'ألف',
    1003: 'ألف وثلاثة',
    2000: 'ألفان',
    3000: 'ثلاثة آلاف',
    11000: 'أحد عشر ألف',
    100000: 'مئة ألف',
    1000003: 'مليون وثلاثة',
  };
  for (const [n, word] of Object.entries(cases)) {
    eq(numeral(Number(n)), word, `numeral(${n})`);
  }
});

test('numeral: compound numbers with a feminine noun', () => {
  eq(numeral(103, { gender: 'f' }), 'مئة وثلاث', '103 feminine');
  eq(numeral(203, { gender: 'f' }), 'مئتان وثلاث', '203 feminine');
  eq(numeral(1003, { gender: 'f' }), 'ألف وثلاث', '1003 feminine');
  eq(numeral(1000003, { gender: 'f' }), 'مليون وثلاث', '1000003 feminine');
});

test('numeral: the scale nouns', () => {
  eq(numeral(1000), 'ألف', '1000');
  eq(numeral(2000), 'ألفان', '2000');
  eq(numeral(3000), 'ثلاثة آلاف', '3000');
  eq(numeral(10000), 'عشرة آلاف', '10000');
  eq(numeral(1000000), 'مليون', '1e6');
  eq(numeral(2000000), 'مليونان', '2e6');
  eq(numeral(3000000), 'ثلاثة ملايين', '3e6');
  eq(numeral(1000000000), 'مليار', '1e9');
  eq(numeral(2000000000), 'ملياران', '2e9');
  eq(numeral(3000000000), 'ثلاثة مليارات', '3e9');
  eq(numeral(200000), 'مئتا ألف', '200000 uses the construct hundred');
  eq(numeral(12000), 'اثنا عشر ألف', '12000');
});

test('numeral: long compound', () => {
  eq(numeral(123), 'مئة وثلاثة وعشرون', '123');
  eq(numeral(1250), 'ألف ومئتان وخمسون', '1250');
  eq(numeral(999999), 'تسعمئة وتسعة وتسعون ألف وتسعمئة وتسعة وتسعون', '999999');
  eq(
    numeral(999999999),
    'تسعمئة وتسعة وتسعون مليون وتسعمئة وتسعة وتسعون ألف وتسعمئة وتسعة وتسعون',
    '999999999',
  );
});

test('numeral: negatives, zero and decimals', () => {
  eq(numeral(0), 'صفر', '0');
  eq(numeral(-0), 'صفر', '-0');
  eq(numeral(-1), 'سالب واحد', '-1');
  eq(numeral(-3), 'سالب ثلاثة', '-3');
  eq(numeral(2.5), 'اثنان فاصلة خمسة', '2.5');
  eq(numeral(1.25), 'واحد فاصلة اثنان خمسة', '1.25');
  eq(numeral(NaN), 'صفر', 'NaN does not throw');
  eq(numeral(Infinity), 'لا نهاية', 'Infinity does not throw');
  eq(numeral(-Infinity), 'سالب لا نهاية', '-Infinity does not throw');
});

test('numeral: output is never empty and never contains latin digits', () => {
  for (let n = 0; n <= 2000; n += 7) {
    const word = numeral(n);
    ok(word.length > 0, `non-empty for ${n}`);
    ok(!/[0-9]/.test(word), `no latin digits for ${n}`);
  }
});
