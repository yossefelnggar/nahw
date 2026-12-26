// Checks the shipped artifacts, not the source: both module systems, the
// declaration files, and the promise that the runtime path stays clean.
import test from 'node:test';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as esm from '../dist/esm/index.js';
import { eq, ok } from './helpers.mjs';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('package: metadata', () => {
  eq(pkg.name, '@yossefelnggar/nahw', 'name');
  eq(pkg.version, '0.1.0', 'version');
  eq(pkg.license, 'MIT', 'license');
  eq(pkg.author, 'Yossef Elnggar', 'author');
  eq(pkg.sideEffects, false, 'sideEffects');
  eq(pkg.dependencies, undefined, 'no runtime dependencies');
  ok(pkg.engines.node.includes('18'), 'node 18+');
  for (const keyword of ['arabic', 'arabic-plural', 'plural', 'i18n', 'l10n', 'rtl', 'arabic-numbers', 'arabic-date', 'relative-time', 'formatting']) {
    ok(pkg.keywords.includes(keyword), `keyword ${keyword}`);
  }
});

test('package: exports resolve to real files', () => {
  const entry = pkg.exports['.'];
  for (const condition of ['import', 'require']) {
    ok(existsSync(join(root, entry[condition].default)), `${condition} entry exists`);
    ok(existsSync(join(root, entry[condition].types)), `${condition} types exist`);
  }
  ok(existsSync(join(root, pkg.main)), 'main exists');
  ok(existsSync(join(root, pkg.module)), 'module exists');
  ok(existsSync(join(root, pkg.types)), 'types exists');
  ok(pkg.files.includes('dist'), 'dist shipped');
  ok(pkg.files.includes('FIXTURES.md'), 'fixtures shipped');
});

test('package: CommonJS build works', () => {
  const cjs = require(join(root, 'dist/cjs/index.js'));
  eq(typeof cjs.count, 'function', 'count');
  eq(typeof cjs.plural, 'function', 'plural');
  eq(typeof cjs.numeral, 'function', 'numeral');
  eq(typeof cjs.relativeTime, 'function', 'relativeTime');
  eq(typeof cjs.formatNumber, 'function', 'formatNumber');
  eq(typeof cjs.formatDate, 'function', 'formatDate');
  eq(typeof cjs.ordinal, 'function', 'ordinal');
  eq(typeof cjs.arabicCategory, 'function', 'arabicCategory');
  eq(typeof cjs.pluralCategory, 'function', 'pluralCategory');
  const forms = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
  eq(cjs.count(11, forms), '11 تعليقًا', 'CJS behaves');
});

test('package: ESM and CJS agree', () => {
  const cjs = require(join(root, 'dist/cjs/index.js'));
  const forms = { one: 'يوم', two: 'يومان', few: 'أيام', many: 'يومًا', other: 'يوم' };
  for (const n of [0, 1, 2, 3, 11, 100, 1003]) {
    eq(esm.count(n, forms), cjs.count(n, forms), `count(${n}) matches`);
    eq(esm.numeral(n), cjs.numeral(n), `numeral(${n}) matches`);
  }
  eq(esm.formatNumber(1234.5), cjs.formatNumber(1234.5), 'formatNumber matches');
  eq(esm.ordinal(11), cjs.ordinal(11), 'ordinal matches');
});

test('package: declarations cover the public API', () => {
  const dts = readFileSync(join(root, 'dist/esm/index.d.ts'), 'utf8');
  for (const name of ['count', 'plural', 'numeral', 'relativeTime', 'formatNumber', 'formatDate', 'ordinal', 'arabicCategory', 'pluralCategory']) {
    ok(dts.includes(name), `declaration mentions ${name}`);
  }
  const countDts = readFileSync(join(root, 'dist/esm/count.d.ts'), 'utf8');
  ok(countDts.includes('CountOptions'), 'options type declared');
  ok(readFileSync(join(root, 'dist/cjs/index.d.ts'), 'utf8').includes('count'), 'cjs declarations exist');
});

test('package: the shipped path has no console, no network, no Intl', () => {
  const files = readdirSync(join(root, 'dist/esm')).filter((f) => f.endsWith('.js'));
  ok(files.length > 0, 'has built files');
  for (const file of files) {
    const source = readFileSync(join(root, 'dist/esm', file), 'utf8');
    ok(!source.includes('console.'), `${file} has no console`);
    ok(!source.includes('Intl.'), `${file} has no Intl`);
    ok(!/\bfetch\(/.test(source), `${file} has no fetch`);
    ok(!/require\(/.test(source), `${file} has no require`);
    ok(!/from ['"]node:/.test(source), `${file} imports no node builtin`);
    ok(!/process\./.test(source), `${file} touches no process`);
  }
});

test('package: every public function is pure', () => {
  const forms = { one: 'x', two: 'y', few: 'z', many: 'w', other: 'v' };
  const before = JSON.stringify(forms);
  for (let i = 0; i < 3; i++) {
    esm.count(5, forms);
    esm.plural(5, forms);
    esm.numeral(5);
    esm.ordinal(5);
    esm.formatNumber(5);
    esm.formatDate(new Date(2026, 0, 1));
    esm.relativeTime(new Date(), { now: new Date(0) });
  }
  eq(JSON.stringify(forms), before, 'no mutation');
  eq(esm.count(5, forms), esm.count(5, forms), 'same input, same output');
});
