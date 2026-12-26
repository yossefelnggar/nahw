// Report the shipped size: the ESM build concatenated, raw and gzipped.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = new URL('../dist/esm/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
const ordered = [...files.filter((f) => f !== 'index.js'), 'index.js'];
const source = ordered.map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');

const raw = Buffer.byteLength(source, 'utf8');
const gz = gzipSync(source, { level: 9 }).length;
console.log(`files: ${ordered.join(', ')}`);
console.log(`raw:    ${raw} bytes (${(raw / 1024).toFixed(2)} KB)`);
console.log(`gzip:   ${gz} bytes (${(gz / 1024).toFixed(2)} KB)`);
console.log(gz < 8 * 1024 ? 'OK: under 8 KB gzipped' : 'OVER BUDGET');
