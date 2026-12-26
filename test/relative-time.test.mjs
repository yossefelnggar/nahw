import test from 'node:test';
import { relativeTime } from '../dist/esm/index.js';
import { eq, ok } from './helpers.mjs';

const NOW = new Date('2026-06-15T12:00:00Z');
const S = 1000;
const M = 60 * S;
const H = 60 * M;
const D = 24 * H;

function at(offsetMs) {
  return new Date(NOW.getTime() + offsetMs);
}

// MSA is the default register.
const MSA = [
  [0, 'الآن'],
  [1 * S, 'ثانية'],
  [59 * S, '59 ثانية'],
  [60 * S, 'دقيقة'],
  [2 * M, 'دقيقتين'],
  [3 * M, '3 دقائق'],
  [7 * M, '7 دقائق'],
  [11 * M, '11 دقيقة'],
  [12 * M, '12 دقيقة'],
  [59 * M, '59 دقيقة'],
  [1 * H, 'ساعة'],
  [2 * H, 'ساعتين'],
  [3 * H, '3 ساعات'],
  [11 * H, '11 ساعة'],
  [12 * H, '12 ساعة'],
  [23 * H, '23 ساعة'],
  [1 * D, 'يوم'],
  [2 * D, 'يومين'],
  [3 * D, '3 أيام'],
  [6 * D, '6 أيام'],
  [13 * D, '13 يومًا'],
  [21 * D, '21 يومًا'],
  [27 * D, '27 يومًا'],
  [29 * D, '29 يومًا'],
  [30 * D, 'شهر'],
  [45 * D, 'شهرين'],
  [90 * D, '3 أشهر'],
  [330 * D, '11 شهرًا'],
  [360 * D, 'سنة'],
  [730 * D, 'سنتين'],
  [1095 * D, '3 سنوات'],
];

test('relativeTime: MSA boundaries, past and future', () => {
  for (const [offset, body] of MSA) {
    const prefix = body === 'الآن' ? '' : 'قبل ';
    const suffix = body === 'الآن' ? '' : 'بعد ';
    eq(relativeTime(at(-offset), { now: NOW }), `${prefix}${body}`, `past ${offset / 1000}s`);
    eq(relativeTime(at(offset), { now: NOW }), `${suffix}${body}`, `future ${offset / 1000}s`);
  }
});

test('relativeTime: MSA is the default and can be asked for by name', () => {
  eq(relativeTime(at(-7 * M), { now: NOW }), 'قبل 7 دقائق', 'default register');
  eq(relativeTime(at(-7 * M), { now: NOW, register: 'msa' }), 'قبل 7 دقائق', 'explicit msa');
  eq(relativeTime(at(-7 * M), { now: NOW, register: 'egyptian' }), 'قبل 7 دقايق', 'egyptian');
});

test('relativeTime: Egyptian register', () => {
  const cases = [
    [2 * M, 'دقيقتين'],
    [3 * M, '3 دقايق'],
    [90 * D, '3 شهور'],
    [330 * D, '11 شهر'],
    [730 * D, 'سنتين'],
    [1095 * D, '3 سنين'],
    [14 * D, '14 يوم'],
    [2 * D, 'يومين'],
  ];
  for (const [offset, body] of cases) {
    eq(relativeTime(at(-offset), { now: NOW, register: 'egyptian' }), `قبل ${body}`, `egyptian past ${offset / 1000}s`);
    eq(relativeTime(at(offset), { now: NOW, register: 'egyptian' }), `بعد ${body}`, `egyptian future ${offset / 1000}s`);
  }
});

test('relativeTime: dual forms take the genitive after قبل and بعد', () => {
  eq(relativeTime(at(-2 * D), { now: NOW }), 'قبل يومين', 'not «قبل يومان»');
  eq(relativeTime(at(-2 * 30 * D), { now: NOW }), 'قبل شهرين', 'not «قبل شهران»');
  eq(relativeTime(at(-730 * D), { now: NOW }), 'قبل سنتين', 'not «قبل سنتان»');
  eq(relativeTime(at(-29 * D), { now: NOW }), 'قبل 29 يومًا', 'days run to 29');
  eq(relativeTime(at(2 * H), { now: NOW }), 'بعد ساعتين', 'not «بعد ساعتان»');
});

test('relativeTime: seconds through days floor, months and years round', () => {
  eq(relativeTime(at(3 * D + 3 * H), { now: NOW }), 'بعد 3 أيام', '3 days 3 hours is 3 days');
  eq(relativeTime(at(-(3 * D + 3 * H)), { now: NOW }), 'قبل 3 أيام', '3 days 3 hours ago');
  eq(relativeTime(at(3 * D + 23 * H), { now: NOW }), 'بعد 3 أيام', '3 days 23 hours is 3 days');
  eq(relativeTime(at(59 * S + 999), { now: NOW }), 'بعد دقيقة', '59.999 seconds rounds to the nearest second, which is a minute');
  eq(relativeTime(at(2 * H + 59 * M), { now: NOW }), 'بعد ساعتين', '2 hours 59 minutes is 2 hours');
  eq(relativeTime(at(6 * D + 23 * H), { now: NOW }), 'بعد 6 أيام', '6 days 23 hours is 6 days');
  eq(relativeTime(at(13 * D), { now: NOW }), 'بعد 13 يومًا', '13 days stays days');
  eq(relativeTime(at(29 * D + 23 * H), { now: NOW }), 'بعد 29 يومًا', '29 days 23 hours stays days');
  eq(relativeTime(at(44 * D), { now: NOW }), 'بعد شهر', '44 days rounds to one month');
  eq(relativeTime(at(45 * D), { now: NOW }), 'بعد شهرين', '45 days rounds to two months');
  eq(relativeTime(at(74 * D), { now: NOW }), 'بعد شهرين', '74 days rounds to two months');
  eq(relativeTime(at(359 * D), { now: NOW }), 'بعد 12 شهرًا', '359 days is still months');
  eq(relativeTime(at(360 * D), { now: NOW }), 'بعد سنة', '360 days is a year');
  eq(relativeTime(at(720 * D), { now: NOW }), 'بعد سنتين', '720 days is two years');
  eq(relativeTime(at(730 * D), { now: NOW }), 'بعد سنتين', '730 days is two years');
  eq(relativeTime(at(1095 * D), { now: NOW }), 'بعد 3 سنوات', 'three years');
});

test('relativeTime: an exact instant never loses a unit to millisecond drift', () => {
  // The bug this guards: relativeTime(new Date(Date.now() + 13 * 86400000)) with
  // no explicit `now` read «بعد 12 يومًا», because the caller's clock advanced a
  // fraction of a millisecond before ours read it and the diff was floored.
  const cases = [
    [2 * D, 'يومين'],
    [3 * D, '3 أيام'],
    [13 * D, '13 يومًا'],
    [29 * D, '29 يومًا'],
    [30 * D, 'شهر'],
    [45 * D, 'شهرين'],
    [360 * D, 'سنة'],
    [720 * D, 'سنتين'],
  ];
  for (const [offset, body] of cases) {
    for (let i = 0; i < 200; i++) {
      eq(relativeTime(new Date(Date.now() + offset)), `بعد ${body}`, `+${offset / D}d, iteration ${i}`);
      eq(relativeTime(new Date(Date.now() - offset)), `قبل ${body}`, `-${offset / D}d, iteration ${i}`);
    }
  }
});

test('relativeTime: sub-minute', () => {
  eq(relativeTime(at(0), { now: NOW }), 'الآن', 'exactly now');
  eq(relativeTime(at(999), { now: NOW }), 'الآن', 'under a second ahead');
  eq(relativeTime(at(-999), { now: NOW }), 'الآن', 'under a second ago');
  eq(relativeTime(at(-1), { now: NOW }), 'الآن', '1 ms ago');
  eq(relativeTime(at(-1000), { now: NOW }), 'قبل ثانية', '1 second ago');
  eq(relativeTime(at(-30 * S), { now: NOW }), 'قبل 30 ثانية', '30 seconds ago');
});

test('relativeTime: digits', () => {
  eq(relativeTime(at(-3 * D), { now: NOW, digits: 'arabic' }), 'قبل ٣ أيام', 'arabic digits');
  eq(relativeTime(at(-3 * D), { now: NOW, register: 'egyptian', digits: 'arabic' }), 'قبل ٣ أيام', 'arabic with egyptian');
  ok(!/[\u0660-\u0669]/.test(relativeTime(at(-3 * D), { now: NOW })), 'latin by default');
});

test('relativeTime: beyond the year range falls back to a date', () => {
  const far = new Date('2200-01-05T12:00:00Z');
  const text = relativeTime(far, { now: NOW });
  ok(!/^\d{4}-\d{2}-\d{2}/.test(text), 'never ISO');
  ok(text.includes('يناير'), 'contains an Arabic month name');
  eq(relativeTime(new Date('2125-06-15T12:00:00Z'), { now: NOW }), 'بعد 99 سنة', '99 years still reads as a duration');
  eq(relativeTime(new Date('2126-06-15T12:00:00Z'), { now: NOW }), 'السبت، 15 يونيو 2126', '100 years falls back to a date');
});

test('relativeTime: accepts dates, epoch millis and strings', () => {
  eq(relativeTime(NOW.getTime() - 3 * D, { now: NOW }), 'قبل 3 أيام', 'epoch millis');
  eq(relativeTime(at(-3 * D), { now: NOW.getTime() }), 'قبل 3 أيام', 'now as epoch millis');
  eq(relativeTime(new Date(NOW.getTime() - 3 * D).toISOString(), { now: NOW }), 'قبل 3 أيام', 'ISO string');
});

test('relativeTime: an unknown register falls back to MSA', () => {
  eq(relativeTime(at(-7 * M), { now: NOW, register: 'nonsense' }), 'قبل 7 دقائق', 'falls back');
});

test('relativeTime: invalid input does not throw', () => {
  eq(relativeTime('not a date'), '', 'invalid date string');
  eq(relativeTime(new Date(NaN)), '', 'invalid Date');
  eq(relativeTime(NOW, { now: new Date(NaN) }), '', 'invalid now');
});
