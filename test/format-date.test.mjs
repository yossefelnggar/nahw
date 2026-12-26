import test from 'node:test';
import { formatDate } from '../dist/esm/index.js';
import { eq, ok } from './helpers.mjs';

const ARABIC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const ARABIC_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const ISO = /^\d{4}-\d{2}-\d{2}/;

test('formatDate: the three styles', () => {
  const date = new Date(2026, 11, 26);
  eq(formatDate(date), 'السبت، 26 ديسمبر', 'long');
  eq(formatDate(date, { style: 'long' }), 'السبت، 26 ديسمبر', 'explicit long');
  eq(formatDate(date, { style: 'withYear' }), 'السبت، 26 ديسمبر 2026', 'withYear');
  eq(formatDate(date, { style: 'short' }), '26 ديسمبر', 'short');
});

test('formatDate: every month name', () => {
  for (let month = 0; month < 12; month++) {
    eq(formatDate(new Date(2026, month, 15), { style: 'short' }), `15 ${ARABIC_MONTHS[month]}`, `month ${month}`);
  }
});

test('formatDate: every weekday name', () => {
  for (let day = 1; day <= 7; day++) {
    const date = new Date(2026, 2, day);
    const expected = ARABIC_WEEKDAYS[date.getDay()];
    ok(formatDate(date).startsWith(`${expected}، `), `weekday of 2026-03-0${day} is ${expected}`);
  }
});

test('formatDate: digits', () => {
  const date = new Date(2026, 11, 26);
  eq(formatDate(date, { digits: 'arabic' }), 'السبت، \u0662\u0666 ديسمبر', 'arabic day');
  eq(formatDate(date, { digits: 'arabic', style: 'withYear' }), 'السبت، \u0662\u0666 ديسمبر \u0662\u0660\u0662\u0666', 'arabic year');
  ok(!/[\u0660-\u0669]/.test(formatDate(date)), 'latin by default');
});

test('formatDate: never an ISO string, for a whole year of dates', () => {
  for (let i = 0; i < 366; i++) {
    const date = new Date(2026, 0, 1 + i);
    const text = formatDate(date, { style: 'withYear' });
    ok(!ISO.test(text), `no ISO for ${date.toDateString()}`);
    ok(text.includes('،'), `has the Arabic comma for ${date.toDateString()}`);
    ok(ARABIC_MONTHS.some((month) => text.includes(month)), `has a month name for ${date.toDateString()}`);
  }
});

test('formatDate: accepts Date, epoch millis and strings', () => {
  const date = new Date(2026, 11, 26);
  eq(formatDate(date.getTime(), { style: 'short' }), '26 ديسمبر', 'epoch millis');
  eq(formatDate(date, { style: 'short' }), '26 ديسمبر', 'Date');
  eq(formatDate('2026-12-26T12:00:00', { style: 'short' }), '26 ديسمبر', 'date string');
});

test('formatDate: invalid input does not throw and is never ISO', () => {
  eq(formatDate('nope'), '', 'garbage string');
  eq(formatDate(new Date(NaN)), '', 'invalid Date');
  eq(formatDate(NaN), '', 'NaN millis');
});
