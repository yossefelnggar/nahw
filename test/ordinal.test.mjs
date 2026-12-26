import test from 'node:test';
import { ordinal } from '../dist/esm/index.js';
import { eq, ok } from './helpers.mjs';

test('ordinal: 1-10 in both genders', () => {
  const masc = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const fem = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
  for (let n = 1; n <= 10; n++) {
    eq(ordinal(n), masc[n], `ordinal(${n}) masculine`);
    eq(ordinal(n, { gender: 'f' }), fem[n], `ordinal(${n}) feminine`);
  }
});

test('ordinal: 11-19 in both genders', () => {
  const masc = ['الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر'];
  const fem = ['الحادية عشرة', 'الثانية عشرة', 'الثالثة عشرة', 'الرابعة عشرة', 'الخامسة عشرة', 'السادسة عشرة', 'السابعة عشرة', 'الثامنة عشرة', 'التاسعة عشرة'];
  for (let n = 11; n <= 19; n++) {
    eq(ordinal(n), masc[n - 11], `ordinal(${n}) masculine`);
    eq(ordinal(n, { gender: 'f' }), fem[n - 11], `ordinal(${n}) feminine`);
  }
});

test('ordinal: tens are the same in both genders', () => {
  const tens = { 20: 'العشرون', 30: 'الثلاثون', 40: 'الأربعون', 50: 'الخمسون', 60: 'الستون', 70: 'السبعون', 80: 'الثمانون', 90: 'التسعون' };
  for (const [n, word] of Object.entries(tens)) {
    eq(ordinal(Number(n)), word, `ordinal(${n})`);
    eq(ordinal(Number(n), { gender: 'f' }), word, `ordinal(${n}) feminine`);
  }
});

test('ordinal: 21-29', () => {
  const masc = ['الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون'];
  const fem = ['الحادية والعشرون', 'الثانية والعشرون', 'الثالثة والعشرون', 'الرابعة والعشرون', 'الخامسة والعشرون', 'السادسة والعشرون', 'السابعة والعشرون', 'الثامنة والعشرون', 'التاسعة والعشرون'];
  for (let i = 0; i < 9; i++) {
    eq(ordinal(21 + i), masc[i], `ordinal(${21 + i})`);
    eq(ordinal(21 + i, { gender: 'f' }), fem[i], `ordinal(${21 + i}) feminine`);
  }
});

test('ordinal: hundreds and above', () => {
  eq(ordinal(100), 'المئة', '100');
  eq(ordinal(101), 'المئة والأول', '101');
  eq(ordinal(125), 'المئة والخامس والعشرون', '125');
  eq(ordinal(200), 'المئتان', '200');
  eq(ordinal(300), 'الثلاثمئة', '300');
  eq(ordinal(1000), 'الألف', '1000');
  eq(ordinal(2000), 'الألفان', '2000');
  eq(ordinal(1000000), 'المليون', '1e6');
  eq(ordinal(1500), 'الألف وخمسمئة', '1500 composed');
  eq(ordinal(125, { gender: 'f' }), 'المئة والخامسة والعشرون', '125 feminine');
});

test('ordinal: edge input does not throw', () => {
  eq(ordinal(0), 'الصفر', '0');
  eq(ordinal(-3), 'سالب الثالث', '-3');
  eq(ordinal(3.9), 'الثالث', 'truncates decimals');
  eq(ordinal(NaN), '', 'NaN');
  eq(ordinal(Infinity), '', 'Infinity');
  ok(ordinal(7).length > 0, 'non-empty');
});
