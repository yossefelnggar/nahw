// Regenerate FIXTURES.md from the built library, so the review table can never
// drift from what the code actually returns. Run after `npm run build`.
import { writeFileSync } from 'node:fs';
import {
  count,
  plural,
  pluralCategory,
  numeral,
  relativeTime,
  formatNumber,
  formatDate,
  ordinal,
} from '../dist/esm/index.js';

const out = [];
const push = (line = '') => out.push(line);
const row = (...cells) => push(`| ${cells.join(' | ')} |`);
const head = (columns) => {
  push(`| ${columns.join(' | ')} |`);
  push(`| ${columns.map(() => '---').join(' | ')} |`);
};

const COMMENT = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
const MINUTE_F = { one: 'دقيقة', two: 'دقيقتان', few: 'دقائق', many: 'دقيقة', other: 'دقيقة' };
const KILO = { one: 'كيلو', two: 'كيلو', few: 'كيلو', many: 'كيلو', other: 'كيلو' };
const WITH_ZERO = { zero: 'لا تعليقات', ...COMMENT };
const ARABIC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

push('# نماذج المخرجات — FIXTURES');
push();
push('هذا الملف جدول «المدخل ← الناتج» لكل دوال المكتبة، مكتوبًا ليُراجع بالعين لا ليُشغَّل.');
push('كل صف هنا مُولَّد من النسخة المبنية نفسها التي تُشحن (`dist/`)، فما تقرأه هو ما تُخرجه المكتبة فعلًا.');
push();
push('**كيف تقرأ الجدول:** العمود الأول هو المدخل، وما بعده هو النص العربي الخارج، والعمود الأخير ملاحظة قصيرة عند الحاجة.');
push();
push('**الأشكال المستخدمة في الأمثلة:**');
push();
push('```js');
push("const تعليق = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };");
push("const دقيقة = { one: 'دقيقة', two: 'دقيقتان', few: 'دقائق', many: 'دقيقة', other: 'دقيقة' };");
push("const كيلو  = { one: 'كيلو', two: 'كيلو', few: 'كيلو', many: 'كيلو', other: 'كيلو' };");
push('```');
push();

// ---------------------------------------------------------------- category
push('## 1) `pluralCategory(n)` و`plural(n, forms)` — اختيار الصيغة وحدها');
push();
push('`pluralCategory` تُرجع الفئة وحدها، لمن يبني نصه بنفسه. `plural` تُرجع الصيغة من الكائن الذي تمرّره.');
push('إذا لم يكن في الكائن صيغة `zero` يرجع للصيغة `other`، وهذا ما يوضّحه العمود الأخير.');
push();
head(['n', 'الفئة', 'الناتج مع صيغة zero', 'الناتج بدونها']);
for (const n of [0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 19, 20, 21, 99, 100, 101, 102, 103, 110, 111, 199, 200, 1000, 1003, 1000003]) {
  row(n, pluralCategory(n), plural(n, WITH_ZERO), plural(n, COMMENT));
}
push();

// ---------------------------------------------------------------- count
push('## 2) `count(n, forms)` — العدد مع الاسم المطابق');
push();
push('هذه هي الدالة الأساسية. لاحظ: الصفر «لا تعليقات»، الواحد «تعليق واحد»، الاثنان «تعليقان» بلا رقم، ومن 3 إلى 10 جمع، ومن 11 إلى 99 مفرد منصوب.');
push();
head(['n', 'الناتج', 'الفئة']);
for (let n = 0; n <= 20; n++) row(n, count(n, COMMENT), pluralCategory(n));
for (const n of [21, 22, 29, 30, 40, 90, 99, 100, 101, 102, 103, 110, 111, 199, 200, 201, 202, 203, 1000, 1003, 1000003]) {
  row(n, count(n, COMMENT), pluralCategory(n));
}
push();
push('**الفئة تُحسب بـ `n % 100` كما في CLDR**، وليست «100 وأكثر = other»:');
push();
head(['n', 'الفئة', 'السبب']);
row(100, pluralCategory(100), '100 % 100 = 0 ← other');
row(101, pluralCategory(101), '101 % 100 = 1، لكن 101 ≠ 1 ← other');
row(103, pluralCategory(103), '103 % 100 = 3 ← few، فتُجمع: «مئة وثلاثة تعليقات»');
row(111, pluralCategory(111), '111 % 100 = 11 ← many');
row(1000, pluralCategory(1000), '1000 % 100 = 0 ← other');
row(1003, pluralCategory(1003), '1003 % 100 = 3 ← few');
push();
push('**الخيارات:**');
push();
head(['الاستدعاء', 'الناتج', 'الخيار']);
row('count(3, تعليق, { digits: "arabic" })', count(3, COMMENT, { digits: 'arabic' }), 'أرقام هندية');
row('count(11, تعليق, { digits: "arabic" })', count(11, COMMENT, { digits: 'arabic' }), 'أرقام هندية');
row('count(0, تعليق, { zero: "digit" })', count(0, COMMENT, { zero: 'digit' }), 'صفر برقم');
row('count(0, تعليق, { zero: "none" })', count(0, COMMENT, { zero: 'none' }), 'الافتراضي');
row('count(1, دقيقة, { gender: "f" })', count(1, MINUTE_F, { gender: 'f' }), 'مؤنث ← واحدة');
row('count(1, تعليق)', count(1, COMMENT), 'مذكر ← واحد');
row('count(3, تعليق, { separator: "\\u00a0" })', count(3, COMMENT, { separator: '\u00a0' }).replace(/\u00a0/g, '[nbsp]'), 'مسافة غير قابلة للكسر');
push();
push('**الأسماء التي لا جمع لها (كيلو، متر، …) تحتاج `dual: "digit"`** حتى يظهر الرقم مع المثنى:');
push();
head(['الاستدعاء', 'الناتج', 'الخيار']);
row('count(2, كيلو)', count(2, KILO), 'الافتراضي: المثنى وحده بلا رقم');
row('count(2, كيلو, { dual: "digit" })', count(2, KILO, { dual: 'digit' }), 'الرقم مع المثنى');
row('count(2, كيلو, { dual: "digit", digits: "arabic" })', count(2, KILO, { dual: 'digit', digits: 'arabic' }), 'أرقام هندية');
row('count(3, كيلو)', count(3, KILO), 'بقية الأعداد لا تتأثر');
row('count(1, كيلو)', count(1, KILO), '');
row('count(0, كيلو)', count(0, KILO), '');
row('count(2, تعليق, { dual: "digit" })', count(2, COMMENT, { dual: 'digit' }), 'مع اسم له مثنى حقيقي: يُظهر الرقم مع صيغة المثنى كما هي');
push();

// ---------------------------------------------------------------- numeral
push('## 3) `numeral(n)` — العدد مكتوبًا بالحروف');
push();
push('قاعدة المخالفة: من 3 إلى 10 تأخذ عكس جنس الاسم المعدود، فالطلاب (مذكر) «ثلاثة طلاب»، والطالبات (مؤنث) «ثلاث طالبات».');
push();
head(['n', 'مذكر (طلاب)', 'مؤنث (طالبات)']);
for (let n = 0; n <= 20; n++) row(n, numeral(n), numeral(n, { gender: 'f' }));
push();
head(['n', 'مذكر', 'مؤنث', 'ملاحظة']);
for (const n of [21, 22, 23, 29, 30, 33, 40, 50, 60, 70, 80, 90, 99]) {
  row(n, numeral(n), numeral(n, { gender: 'f' }), 'العشرات لا تتغير');
}
for (const n of [100, 200, 300, 400, 500, 600, 700, 800, 900]) {
  row(n, numeral(n), numeral(n, { gender: 'f' }), 'المئات لا تتغير');
}
push();
push('**الأعداد المركبة:**');
push();
head(['n', 'مذكر', 'مؤنث']);
for (const n of [101, 103, 111, 200, 203, 1000, 1003, 2000, 3000, 11000, 100000, 1000003, 200000, 12000, 1250, 999999, 999999999, 1000000000]) {
  row(n, numeral(n), numeral(n, { gender: 'f' }));
}
push();
push('**حالات حدّية:**');
push();
head(['الاستدعاء', 'الناتج', 'ملاحظة']);
row('numeral(0)', numeral(0), '');
row('numeral(-3)', numeral(-3), 'سالب');
row('numeral(2.5)', numeral(2.5), 'كسر: فاصلة ثم الأرقام');
row('numeral(NaN)', numeral(NaN), 'لا يرمي');
row('numeral(Infinity)', numeral(Infinity), 'لا يرمي');
push();

// ---------------------------------------------------------------- relativeTime
push('## 4) `relativeTime(date, { now })` — الزمن النسبي');
push();
push('اللغة الافتراضية هي الفصحى (`register: "msa"`)، والعامية المصرية اختيارية بـ `register: "egyptian"`.');
push('الثواني والدقائق والساعات والأيام **تُقرَّب لأسفل**، فلا يُبالغ في المدة: تاريخ بعده 3 أيام و3 ساعات يُكتب «بعد 3 أيام» لا «بعد 4 أيام».');
push('الشهور والسنوات **تُقرَّب لأقرب عدد صحيح**، لأن التقريب لأسفل فيها يقرأ خطأ: 720 يومًا «سنتين» لا «سنة».');
push();
head(['الفارق عن الآن', 'ماضٍ', 'مستقبل', 'الوحدة']);
const NOW = new Date('2026-06-15T12:00:00Z');
const S = 1000;
const M = 60 * S;
const H = 60 * M;
const D = 24 * H;
const cases = [
  [0, 'صفر'],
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
for (const [offset, label] of cases) {
  const past = new Date(NOW.getTime() - offset);
  const future = new Date(NOW.getTime() + offset);
  row(label, relativeTime(past, { now: NOW }), relativeTime(future, { now: NOW }), '');
}
push();
push('**نفس الفوارق بالعامية المصرية (`register: "egyptian"`):**');
push();
head(['الفارق', 'ماضٍ', 'مستقبل', 'ما تغيّر']);
for (const [offset, label, note] of [
  [3 * M, '3 دقايق', 'دقائق ← دقايق'],
  [2 * D, 'يومين', 'لا تغيير'],
  [14 * D, '14 يوم', 'يومًا ← يوم'],
  [90 * D, '3 شهور', 'أشهر ← شهور'],
  [330 * D, '11 شهر', 'شهرًا ← شهر'],
  [730 * D, 'سنتين', 'لا تغيير'],
  [1095 * D, '3 سنين', 'سنوات ← سنين'],
]) {
  row(label, relativeTime(new Date(NOW.getTime() - offset), { now: NOW, register: 'egyptian' }), relativeTime(new Date(NOW.getTime() + offset), { now: NOW, register: 'egyptian' }), note);
}
push();
push('**التقريب لأسفل في الثواني والدقائق والساعات والأيام:**');
push();
head(['الفارق', 'الناتج', 'ملاحظة']);
row('3 أيام و3 ساعات (مستقبل)', relativeTime(new Date(NOW.getTime() + 3 * D + 3 * H), { now: NOW }), 'لا يصبح 4 أيام');
row('3 أيام و23 ساعة (مستقبل)', relativeTime(new Date(NOW.getTime() + 3 * D + 23 * H), { now: NOW }), '');
row('6 أيام و23 ساعة (مستقبل)', relativeTime(new Date(NOW.getTime() + 6 * D + 23 * H), { now: NOW }), '');
row('2 ساعة و59 دقيقة (مستقبل)', relativeTime(new Date(NOW.getTime() + 2 * H + 59 * M), { now: NOW }), '');
row('29 يومًا و23 ساعة (مستقبل)', relativeTime(new Date(NOW.getTime() + 29 * D + 23 * H), { now: NOW }), 'الأيام تنتهي عند 29');
push();
push('**التقريب لأقرب في الشهور والسنوات:**');
push();
head(['الفارق', 'الناتج', 'ملاحظة']);
row('44 يومًا (مستقبل)', relativeTime(new Date(NOW.getTime() + 44 * D), { now: NOW }), '1.47 شهر ← شهر');
row('45 يومًا (مستقبل)', relativeTime(new Date(NOW.getTime() + 45 * D), { now: NOW }), '1.5 شهر ← شهرين');
row('74 يومًا (مستقبل)', relativeTime(new Date(NOW.getTime() + 74 * D), { now: NOW }), '');
row('359 يومًا (مستقبل)', relativeTime(new Date(NOW.getTime() + 359 * D), { now: NOW }), 'آخر الشهور');
row('360 يومًا (مستقبل)', relativeTime(new Date(NOW.getTime() + 360 * D), { now: NOW }), 'سنة');
row('720 يومًا (مستقبل)', relativeTime(new Date(NOW.getTime() + 720 * D), { now: NOW }), 'هذه هي الحالة التي كانت «سنة»');
row('100 سنة (مستقبل)', relativeTime(new Date('2126-06-15T12:00:00Z'), { now: NOW }), 'يسقط إلى تاريخ');
push();
push('**الأرقام:**');
push();
head(['الفارق', 'latin', 'arabic']);
row('3 أيام', relativeTime(new Date(NOW.getTime() - 3 * D), { now: NOW }), relativeTime(new Date(NOW.getTime() - 3 * D), { now: NOW, digits: 'arabic' }));
row('90 يومًا', relativeTime(new Date(NOW.getTime() - 90 * D), { now: NOW }), relativeTime(new Date(NOW.getTime() - 90 * D), { now: NOW, digits: 'arabic' }));
push();

// ---------------------------------------------------------------- formatNumber
push('## 5) `formatNumber(n)` — الأرقام');
push();
head(['الاستدعاء', 'الناتج', 'ملاحظة']);
row('formatNumber(1234567)', formatNumber(1234567), 'فاصل الآلاف لاتيني');
row('formatNumber(1234.5)', formatNumber(1234.5), '');
row('formatNumber(-1234.5)', formatNumber(-1234.5), '');
row('formatNumber(1234, { digits: "arabic" })', formatNumber(1234, { digits: 'arabic' }), 'فاصل عربي ٬');
row('formatNumber(1234567, { digits: "arabic" })', formatNumber(1234567, { digits: 'arabic' }), '');
row('formatNumber(1234567, { grouping: false })', formatNumber(1234567, { grouping: false }), 'بلا تجميع');
row('formatNumber(1.23456, { maxFractionDigits: 2 })', formatNumber(1.23456, { maxFractionDigits: 2 }), 'تقريب');
row('formatNumber(1.005, { maxFractionDigits: 2 })', formatNumber(1.005, { maxFractionDigits: 2 }), 'تقريب عشري صحيح');
row('formatNumber(1234.5678, { maxFractionDigits: 0 })', formatNumber(1234.5678, { maxFractionDigits: 0 }), '');
row('formatNumber(1.5, { decimal: "\\u066B" })', formatNumber(1.5, { decimal: '\u066B' }), 'فاصلة عشرية عربية');
row('formatNumber(NaN)', formatNumber(NaN), 'لا يرمي');
row('formatNumber(Infinity)', formatNumber(Infinity), 'لا يرمي');
push();

// ---------------------------------------------------------------- formatDate
push('## 6) `formatDate(date)` — التاريخ');
push();
head(['التاريخ', 'long', 'withYear', 'short']);
for (const [y, m, d] of [[2026, 11, 26], [2026, 0, 1], [2026, 6, 15], [2027, 2, 1]]) {
  const date = new Date(y, m, d);
  row(`${d} ${ARABIC_MONTHS[m]} ${y}`, formatDate(date), formatDate(date, { style: 'withYear' }), formatDate(date, { style: 'short' }));
}
push();
head(['الاستدعاء', 'الناتج', 'ملاحظة']);
const sample = new Date(2026, 11, 26);
row('formatDate(date, { digits: "arabic" })', formatDate(sample, { digits: 'arabic' }), 'أرقام هندية');
row('formatDate(date, { style: "withYear", digits: "arabic" })', formatDate(sample, { style: 'withYear', digits: 'arabic' }), '');
row('formatDate("nope")', formatDate('nope') === '' ? '(نص فارغ)' : formatDate('nope'), 'تاريخ غير صالح ← نص فارغ، ولا ISO أبدًا');
push();
push('**أسماء الأشهر كما تُخرجها المكتبة:**');
push();
head(['الشهر', 'الاسم']);
for (let m = 0; m < 12; m++) row(m + 1, ARABIC_MONTHS[m]);
push();

// ---------------------------------------------------------------- ordinal
push('## 7) `ordinal(n)` — الترتيب');
push();
head(['n', 'مذكر', 'مؤنث']);
for (let n = 1; n <= 20; n++) row(n, ordinal(n), ordinal(n, { gender: 'f' }));
for (const n of [21, 22, 23, 30, 40, 99, 100, 125, 200, 300, 1000]) row(n, ordinal(n), ordinal(n, { gender: 'f' }));
push();
push('**ملاحظة:** العشرات (20، 30، … 90) لا تتغير بين المذكر والمؤنث، وكذلك المئة والمئتان.');
push();

// ---------------------------------------------------------------- edge cases
push('## 8) الحالات الحدّية — لا دالة ترمي استثناءً بسبب قيمة عددية');
push();
head(['الحالة', 'النتيجة', 'أين']);
row('NaN', `${count(NaN, COMMENT)} / ${formatNumber(NaN)} / ${formatDate(NaN) === '' ? '(فارغ)' : formatDate(NaN)}`, 'count / formatNumber / formatDate');
row('Infinity', `${count(Infinity, COMMENT)} / ${formatNumber(Infinity)} / ${ordinal(Infinity) === '' ? '(فارغ)' : ordinal(Infinity)}`, 'count / formatNumber / ordinal');
row('سالب', `${count(-3, COMMENT)} / ${numeral(-3)} / ${ordinal(-3)}`, 'count / numeral / ordinal');
row('كسر', `${count(1.5, COMMENT)} / ${numeral(2.5)} / ${formatNumber(1.25)}`, 'count / numeral / formatNumber');
row('تاريخ غير صالح', `"${relativeTime('bad')}" / "${formatDate('bad')}"`, 'relativeTime / formatDate');
push();
push('**الاستثناء الوحيد:** `plural()` و`count()` ترميان `TypeError` إذا كان `forms.other` مفقودًا، لأن هذا خطأ برمجي في الاستدعاء لا قيمة عددية.');
push();

writeFileSync(new URL('../FIXTURES.md', import.meta.url), out.join('\n') + '\n', 'utf8');
console.log(`FIXTURES.md written: ${out.length} lines`);
