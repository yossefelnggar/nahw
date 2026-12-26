// The README block, runnable as is: node examples/quickstart.mjs
import { count, plural, numeral, relativeTime, formatDate, formatNumber, ordinal } from '../dist/esm/index.js';

const comment = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };

console.log(count(0, comment), '|', count(1, comment), '|', count(2, comment), '|', count(3, comment), '|', count(11, comment));
console.log(plural(5, comment));
console.log(relativeTime(new Date(Date.now() + 3 * 86400000 + 3 * 3600000)));
console.log(relativeTime(new Date(Date.now() - 7 * 60000)));
console.log(relativeTime(new Date(Date.now() - 7 * 60000), { register: 'egyptian' }));
console.log(formatDate(new Date(2026, 11, 26)), '|', formatDate(new Date(2026, 11, 26), { style: 'withYear' }));
console.log(numeral(3), '|', numeral(3, { gender: 'f' }), '|', numeral(123));
console.log(formatNumber(1234567), '|', formatNumber(1234, { digits: 'arabic' }));
console.log(ordinal(11), '|', ordinal(11, { gender: 'f' }));
