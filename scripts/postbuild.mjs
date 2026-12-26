// Finish the build:
//  1. stamp each directory with the module system Node should use for it
//  2. strip the JSDoc blocks from the emitted JavaScript, so the shipped code
//     stays small while every declaration file keeps its documentation
import { writeFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

mkdirSync('dist/esm', { recursive: true });
mkdirSync('dist/cjs', { recursive: true });
writeFileSync('dist/esm/package.json', JSON.stringify({ type: 'module', sideEffects: false }, null, 2) + '\n');
writeFileSync('dist/cjs/package.json', JSON.stringify({ type: 'commonjs', sideEffects: false }, null, 2) + '\n');

for (const dir of ['dist/esm', 'dist/cjs']) {
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.js')) continue;
    const path = join(dir, file);
    const source = readFileSync(path, 'utf8');
    if (source.includes('/*') && !source.includes('*/')) throw new Error(`unbalanced comment in ${path}`);
    const stripped = source.replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/\n{3,}/g, '\n\n');
    writeFileSync(path, stripped);
  }
}
