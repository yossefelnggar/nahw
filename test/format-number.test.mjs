import test from 'node:test';
import { formatNumber } from '../dist/esm/index.js';
import { eq, ok } from './helpers.mjs';

const ARABIC_DIGIT = /[\u0660-\u0669]/;
const LATIN_DIGIT = /[0-9]/;

test('formatNumber: grouping and decimals', () => {
  eq(formatNumber(0), '0', '0');
  eq(formatNumber(7), '7', '7');
  eq(formatNumber(999), '999', '999');
  eq(formatNumber(1000), '1,000', '1000');
  eq(formatNumber(1234), '1,234', '1234');
  eq(formatNumber(1234567), '1,234,567', '1234567');
  eq(formatNumber(1234567.891), '1,234,567.891', 'fraction kept');
  eq(formatNumber(-1234), '-1,234', 'negative');
  eq(formatNumber(-1234567.5), '-1,234,567.5', 'negative with fraction');
  eq(formatNumber(0.5), '0.5', 'leading zero');
  eq(formatNumber(-0.5), '-0.5', 'negative fraction');
});

test('formatNumber: grouping can be turned off', () => {
  eq(formatNumber(1234567, { grouping: false }), '1234567', 'no grouping');
  eq(formatNumber(1000, { grouping: false }), '1000', 'no grouping 1000');
  eq(formatNumber(1234.5, { grouping: true }), '1,234.5', 'explicit grouping');
});

test('formatNumber: arabic digits', () => {
  eq(formatNumber(1234, { digits: 'arabic' }), '\u0661\u066C\u0662\u0663\u0664', 'grouped arabic');
  eq(formatNumber(1234567, { digits: 'arabic' }), '\u0661\u066C\u0662\u0663\u0664\u066C\u0665\u0666\u0667', 'two groups');
  eq(formatNumber(-12, { digits: 'arabic' }), '-\u0661\u0662', 'negative arabic');
  eq(formatNumber(1234, { digits: 'arabic', grouping: false }), '\u0661\u0662\u0663\u0664', 'ungrouped arabic');
});

test('formatNumber: maxFractionDigits', () => {
  eq(formatNumber(1.23456, { maxFractionDigits: 2 }), '1.23', 'two places');
  eq(formatNumber(1.005, { maxFractionDigits: 2 }), '1.01', 'rounds half up');
  eq(formatNumber(1234.5678, { maxFractionDigits: 0 }), '1,235', 'zero places, no mangling');
  eq(formatNumber(1200, { maxFractionDigits: 0 }), '1,200', 'integer keeps its digits');
  eq(formatNumber(1.5, { maxFractionDigits: 3 }), '1.5', 'trailing zeros dropped');
  eq(formatNumber(2, { maxFractionDigits: 2 }), '2', 'no decimal point for integers');
});

test('formatNumber: decimal separator', () => {
  eq(formatNumber(1.5, { decimal: '\u066B' }), '1\u066B5', 'arabic decimal separator');
  eq(formatNumber(1.5, { decimal: ',' }), '1,5', 'comma decimal');
  eq(formatNumber(1234.5, { decimal: ',' }), '1,234,5', 'comma decimal with grouping');
});

test('formatNumber: latin never leaks arabic digits, and the reverse', () => {
  const values = [0, 1, 9, 10, 99, 100, 999, 1000, 12345, 1234567, 0.5, -0.25, 1e6, -987654.321];
  for (const value of values) {
    ok(!ARABIC_DIGIT.test(formatNumber(value)), `latin output for ${value}`);
    ok(!ARABIC_DIGIT.test(formatNumber(value, { digits: 'latin' })), `explicit latin for ${value}`);
    ok(!LATIN_DIGIT.test(formatNumber(value, { digits: 'arabic' })), `arabic output for ${value}`);
  }
});

test('formatNumber: non-finite input does not throw', () => {
  eq(formatNumber(NaN), 'NaN', 'NaN');
  eq(formatNumber(Infinity), '∞', 'Infinity');
  eq(formatNumber(-Infinity), '-∞', '-Infinity');
});
