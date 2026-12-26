# نحو · nahw

أدوات عربية للأعداد والجمع والتنسيق، بلا أي اعتماديات وقت التشغيل.

> **Python:** نسخة بايثون من نفس المكتبة بنفس النتائج، باختبارات تقارنها بالجافاسكريبت حالة بحالة: [`nahw` on PyPI](https://pypi.org/project/nahw/) · [المصدر](https://github.com/Yossefelnggar/nahw-py)

---

## بالعربية

### لماذا هذه المكتبة

قواعد مطابقة العدد للاسم في العربية ليست جدولًا يُحفظ، بل نحو. وهذه أخطاء تُشحن فعلًا في تطبيقات عربية كل يوم، وكل واحدة منها دالة هنا:

| الخطأ الذي يُشحن | الصحيح | الدالة |
| --- | --- | --- |
| «5 طالب» | «5 طلاب» | `count` |
| «11 تعليق» | «11 تعليقًا» | `count` |
| «2 تعليقات» | «تعليقان» | `count` |
| «0 تعليق» والشاشة لا تعرض شيئًا | «لا تعليقات» | `count` |
| «ثلاثة طالبات» | «ثلاث طالبات» | `numeral` |
| «قبل 4 أيام» لموعد بينك وبينه 3 أيام و3 ساعات | «بعد 3 أيام» | `relativeTime` |
| «2026-12-26» تظهر في الواجهة | «السبت، 26 ديسمبر 2026» | `formatDate` |
| أرقام هندية تظهر في شاشة لاتينية أو العكس | تحويل كامل في الاتجاهين | `formatNumber` |

### التثبيت

```sh
npm install @yossefelnggar/nahw
```

تعمل في المتصفح وفي Node 18 أو أحدث، بصيغتي ESM و CommonJS، ومعها ملفات تعريف TypeScript، وبلا أي اعتماديات.

**الحجم الفعلي:** 4.54 كيلوبايت مضغوطة كما تُشحن، و3.33 كيلوبايت مضغوطة بعد التصغير.

### في المتصفح بلا خطوة بناء

الحزمة مكتوبة ESM أصلًا، فلا تحتاج مُجمِّعًا. بعد نشرها على npm يمكن استيرادها مباشرة من CDN:

```html
<script type="module">
  import { count, relativeTime } from 'https://unpkg.com/@yossefelnggar/nahw/dist/esm/index.js';
  const comment = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
  document.body.textContent = count(3, comment); // «3 تعليقات»
</script>
```

نفس الملف متاح من jsDelivr: `https://cdn.jsdelivr.net/npm/@yossefelnggar/nahw/dist/esm/index.js`.

### مثال سريع

```js
import { count, plural, numeral, relativeTime, formatDate, formatNumber, ordinal } from '@yossefelnggar/nahw';

const comment = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };

count(0, comment);   // «لا تعليقات»
count(1, comment);   // «تعليق واحد»
count(2, comment);   // «تعليقان»
count(3, comment);   // «3 تعليقات»
count(11, comment);  // «11 تعليقًا»

plural(5, comment);  // «تعليقات»  (الصيغة وحدها، بلا رقم)

const inThreeDays = new Date(Date.now() + 3 * 86400000 + 3 * 3600000);
relativeTime(inThreeDays);                       // «بعد 3 أيام» لا «بعد 4 أيام»
relativeTime(new Date(Date.now() - 7 * 60000));  // «قبل 7 دقائق»
relativeTime(new Date(Date.now() - 7 * 60000), { register: 'egyptian' }); // «قبل 7 دقايق»

formatDate(new Date(2026, 11, 26));                        // «السبت، 26 ديسمبر»
formatDate(new Date(2026, 11, 26), { style: 'withYear' }); // «السبت، 26 ديسمبر 2026»

numeral(3);                   // «ثلاثة»
numeral(3, { gender: 'f' });  // «ثلاث»
numeral(123);                 // «مئة وثلاثة وعشرون»

formatNumber(1234567);                     // «1,234,567»
formatNumber(1234, { digits: 'arabic' });  // «١٬٢٣٤»

ordinal(11);                  // «الحادي عشر»
ordinal(11, { gender: 'f' }); // «الحادية عشرة»
```

### الدوال

| الدالة | ما تُخرجه | مثال |
| --- | --- | --- |
| `count(n, forms, options?)` | العدد مع الاسم المطابق له | `count(11, f)` ← «11 تعليقًا» |
| `plural(n, forms)` | الصيغة وحدها بلا رقم | `plural(3, f)` ← «تعليقات» |
| `pluralCategory(n)` | فئة الجمع وحدها، لمن يبني نصه بنفسه | `pluralCategory(11)` ← `many` |
| `numeral(n, options?)` | العدد مكتوبًا بالحروف مع المخالفة الصحيحة | `numeral(3)` ← «ثلاثة» |
| `relativeTime(date, options?)` | «قبل …» أو «بعد …» | `relativeTime(d)` ← «قبل 3 ساعات» |
| `formatNumber(n, options?)` | أرقام لاتينية أو هندية مع تجميع الآلاف | `formatNumber(1234)` ← «1,234» |
| `formatDate(date, options?)` | تاريخ عربي بأسماء الشهور وأيام الأسبوع | `formatDate(d)` ← «السبت، 26 ديسمبر» |
| `ordinal(n, options?)` | الترتيب بالمذكر أو المؤنث | `ordinal(3)` ← «الثالث» |

### الخيارات

- `count`: `digits` (`'latin'` أو `'arabic'`)، `zero` (`'none'` أو `'digit'`)، `separator`، `gender` (`'m'` أو `'f'`)، `dual` (`'word'` أو `'digit'`)
- `numeral`: `gender`
- `relativeTime`: `now`، `register` (`'msa'` أو `'egyptian'`، والافتراضي `'msa'`)، `digits`
- `formatNumber`: `digits`، `grouping`، `decimal`، `maxFractionDigits`
- `formatDate`: `style` (`'long'` أو `'withYear'` أو `'short'`)، `digits`
- `ordinal`: `gender`

### قواعد النحو التي التزمت بها المكتبة

1. **فئات الجمع تُحسب بـ `n % 100` كما في CLDR**، لا بجدول «100 وأكثر = other». لذلك `100` ← other، و`101` ← other (لأن 101 ليست 1)، و`103` ← few فتُجمع: «مئة وثلاثة تعليقات»، و`111` ← many. الفرق عن الجدول المختصر يظهر في 103–110 و111–199 وما شابهها.
2. **المخالفة في 3 إلى 10:** العدد يأخذ عكس جنس الاسم المعدود. «ثلاثة طلاب» (طلاب مذكر) و«ثلاث طالبات» (طالبات مؤنث).
3. **1 و2 يطابقان الاسم:** «واحد» و«واحدة»، «اثنان» و«اثنتان».
4. **11 و12 يطابقان الاسم أيضًا** («أحد عشر» و«إحدى عشرة»، «اثنا عشر» و«اثنتا عشرة»)، ومن 13 إلى 19 يأخذ الجزء الأول عكس الجنس ويأتي `عشر` أو `عشرة` مطابقًا للاسم.
5. **العشرات من 20 إلى 90 لا تتغير** بين المذكر والمؤنث، وكذلك المئات وما فوقها.
6. **في `relativeTime`:** الثواني والدقائق والساعات والأيام تُقرَّب **لأسفل**، فلا يُبالغ في المدة أبدًا. الشهور والسنوات تُقرَّب **لأقرب عدد صحيح**، لأن التقريب لأسفل فيهما يقرأ خطأ: 720 يومًا «سنتين» لا «سنة».
7. **الشهر 30 يومًا والسنة 365 يومًا**، والأيام من 0 إلى 29 والشهور من 30 إلى 359، حتى لا يتغير الناتج بتغير طول الشهر الميلادي.
8. **المثنى في `relativeTime` مجرور** دائمًا لأنه يقع بعد «قبل» أو «بعد»: «قبل يومين» لا «قبل يومان».
9. **لا تُخرج المكتبة علامات إعراب.** تنوين النصب في «تعليقًا» يأتي من الشكل الذي تمرره أنت في `forms`، لأن آخر الكلمة يختلف بحسب موقعها في الجملة.

### ما لا تفعله المكتبة

- **لا تعرف جنس الاسم من نفسه.** أنت تمرر `gender: 'f'` أو تمرر الأشكال الصحيحة، لأن الجنس في العربية ليس قاعدة تُستنتج من الحروف.
- **لا تولّد صيغ الجمع.** تمرر «تعليق / تعليقان / تعليقات / تعليقًا» كما تريدها في واجهتك.
- **لا تعرف أن اسمًا ما لا جمع له.** مع الأسماء الثابتة (كيلو، متر، …) تمرر الصيغة نفسها في كل الخانات، وتحتاج `dual: 'digit'` حتى يظهر الرقم مع المثنى: `count(2, kilo, { dual: 'digit' })` ← «2 كيلو»، وبلا هذا الخيار تُطبع صيغة المثنى وحدها بلا رقم: «كيلو». و`count` لا تنبّهك إن ملأت بعض الخانات فقط، لأنها لا ترى إلا النصوص التي مررتها.
- **لا تصرّف الأفعال ولا تطابقها مع الفاعل.** «عملت» مقابل «عمل» ليست من نطاق المكتبة.
- **لا تُخرج علامات إعراب** (تنوين، جر، نصب) ولا تشكيلًا، إلا ما جاء في صيغ الوحدات داخل `relativeTime`.
- **لا تنسّق العملات** ولا الأرقام الرومانية ولا المقاييس.
- **لا تستخدم `Intl` في مسار الشحن.** أسماء الشهور والأيام وقواعد الجمع مكتوبة داخل المكتبة، و`Intl` يُستخدم في الاختبارات فقط للتأكد من مطابقة قواعد CLDR.
- **لا تتعامل مع التقويم الهجري.** التواريخ الميلادية فقط، وتُقرأ بحقول التقويم المحلية للجهاز.
- **لا تُراعي المنطقة الزمنية في `formatDate`.** التاريخ يُنسَّق كما هو في توقيت الجهاز.
- **لا تُقدّم أسماء الشهور الشامية** (كانون الثاني، شباط، …). المستخدم هنا هو التسمية المصرية/الخليجية الميلادية (يناير، فبراير، …).

### الترخيص

MIT © يوسف النجار (Yossef Elnggar)

---

## In English

Arabic number, plural and formatting utilities. Zero runtime dependencies, 4.54 KB gzipped as shipped (3.33 KB minified), ESM + CommonJS + TypeScript declarations, Node 18+ and the browser.

### Why this library exists

Arabic agreement is grammar, not a lookup table. These are the mistakes that ship in real apps every day, and each one is a function here:

| Shipped as | Correct | Function |
| --- | --- | --- |
| «5 طالب» | «5 طلاب» | `count` |
| «11 تعليق» | «11 تعليقًا» | `count` |
| «2 تعليقات» | «تعليقان» | `count` |
| «0 تعليق» on an empty screen | «لا تعليقات» | `count` |
| «ثلاثة طالبات» | «ثلاث طالبات» | `numeral` |
| «قبل 4 أيام» for a date 3 days 3 hours away | «بعد 3 أيام» | `relativeTime` |
| «2026-12-26» leaking into the UI | «السبت، 26 ديسمبر 2026» | `formatDate` |
| Arabic-Indic digits in a latin screen, or the reverse | converted both ways | `formatNumber` |

### Install

```sh
npm install @yossefelnggar/nahw
```

### In the browser, no build step

The package ships native ESM, so a bundler is optional. Once it is on npm you can import it straight from a CDN:

```html
<script type="module">
  import { count } from 'https://unpkg.com/@yossefelnggar/nahw/dist/esm/index.js';
  const comment = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };
  document.body.textContent = count(3, comment); // '3 تعليقات'
</script>
```

The same file is served by jsDelivr: `https://cdn.jsdelivr.net/npm/@yossefelnggar/nahw/dist/esm/index.js`.

### Quick start

```js
import { count, numeral, relativeTime, formatDate } from '@yossefelnggar/nahw';

const comment = { one: 'تعليق', two: 'تعليقان', few: 'تعليقات', many: 'تعليقًا', other: 'تعليق' };

count(0, comment);   // 'لا تعليقات'
count(1, comment);   // 'تعليق واحد'
count(2, comment);   // 'تعليقان'
count(3, comment);   // '3 تعليقات'
count(11, comment);  // '11 تعليقًا'

numeral(3);                        // 'ثلاثة'   (masculine noun: ثلاثة طلاب)
numeral(3, { gender: 'f' });       // 'ثلاث'    (feminine noun: ثلاث طالبات)
relativeTime(new Date(Date.now() + 3 * 86400000 + 3 * 3600000)); // 'بعد 3 أيام'
relativeTime(new Date(Date.now() - 7 * 60000));                  // 'قبل 7 دقائق'
formatDate(new Date(2026, 11, 26)); // 'السبت، 26 ديسمبر'
```

CommonJS works too:

```js
const { count } = require('@yossefelnggar/nahw');
```

### API

| Function | Returns | Example |
| --- | --- | --- |
| `count(n, forms, options?)` | the counted phrase, number plus agreed noun | `count(11, f)` → '11 تعليقًا' |
| `plural(n, forms)` | just the noun form for `n` | `plural(3, f)` → 'تعليقات' |
| `pluralCategory(n)` | the CLDR category on its own, for callers building their own strings | `pluralCategory(11)` → 'many' |
| `numeral(n, options?)` | the number spelled out, with gender polarity | `numeral(3)` → 'ثلاثة' |
| `relativeTime(date, options?)` | «قبل …» / «بعد …» phrase | `relativeTime(d)` → 'قبل 3 ساعات' |
| `formatNumber(n, options?)` | grouped number, latin or Arabic-Indic digits | `formatNumber(1234)` → '1,234' |
| `formatDate(date, options?)` | Arabic date with month and weekday names | `formatDate(d)` → 'السبت، 26 ديسمبر' |
| `ordinal(n, options?)` | ordinal word, masculine or feminine | `ordinal(3)` → 'الثالث' |

Options at a glance:

- `count`: `digits` (`'latin'` | `'arabic'`), `zero` (`'none'` | `'digit'`), `separator`, `gender` (`'m'` | `'f'`), `dual` (`'word'` | `'digit'`)
- `numeral`: `gender`
- `relativeTime`: `now`, `register` (`'msa'` | `'egyptian'`, default `'msa'`), `digits`
- `formatNumber`: `digits`, `grouping`, `decimal`, `maxFractionDigits`
- `formatDate`: `style` (`'long'` | `'withYear'` | `'short'`), `digits`
- `ordinal`: `gender`

### Grammar rules this library implements

1. **Plural categories follow CLDR, `n % 100`.** Not a flat "100 and up" table: `100` → other, `101` → other, `103` → few («مئة وثلاثة تعليقات»), `111` → many, `1003` → few.
2. **3 to 10 take the opposite gender of the counted noun.** «ثلاثة طلاب» but «ثلاث طالبات».
3. **1 and 2 agree with the noun:** «واحد» / «واحدة», «اثنان» / «اثنتان».
4. **11 and 12 also agree** («أحد عشر» / «إحدى عشرة», «اثنا عشر» / «اثنتا عشرة»). From 13 to 19 the unit takes the opposite gender and `عشر` / `عشرة` matches the noun.
5. **Tens from 20 to 90 never inflect**, and neither do hundreds and above.
6. **In `relativeTime`:** seconds, minutes, hours and days floor, so a duration is never overstated. Months and years round to nearest, because flooring them reads wrong: 720 days is «سنتين», not «سنة».
7. **A month is 30 days and a year is 365 days**, with days running 0 to 29 and months 30 to 359, so output does not drift with calendar month length.
8. **The dual in `relativeTime` is always genitive**, because it follows قبل or بعد: «قبل يومين», never «قبل يومان».
9. **No case endings are emitted.** The accusative tanwin in «تعليقًا» comes from the form you pass in `forms`, because the ending depends on the word's position in the sentence.

### What this library does not do

- **It does not guess a noun's gender.** You pass `gender` or the correct forms; gender in Arabic is not derivable from letters.
- **It does not generate plural forms.** You supply «تعليق / تعليقان / تعليقات / تعليقًا».
- **It does not know a noun has no plural.** For invariant nouns (كيلو, متر, …) you pass the same form in every slot, and you need `dual: 'digit'` for the number to appear with the dual: `count(2, kilo, { dual: 'digit' })` → '2 كيلو'. Without it the bare dual form is printed with no number: 'كيلو'. `count` cannot warn you about a half-filled forms object, because all it sees is the strings you gave it.
- **It does not conjugate verbs or agree them with a subject.** «عملت» vs «عمل» is out of scope.
- **It does not emit case endings or diacritics**, beyond the unit forms inside `relativeTime`.
- **It does not format currency**, Roman numerals, or units of measure.
- **It does not use `Intl` on the shipped path.** Month names, weekday names and the plural rule are built in. `Intl.PluralRules` appears in the test suite only, as an outside check against CLDR data.
- **It does not do the Hijri calendar**, and `formatDate` reads the local calendar fields of the date you pass in.
- **It does not offer Levantine month names** (كانون الثاني، شباط، …). It uses the Egyptian and Gulf Gregorian names (يناير، فبراير، …).

### Project layout

```
src/        TypeScript source, one module per function plus shared numeral and digits modules
dist/       built ESM (dist/esm) and CJS (dist/cjs), each with its own .d.ts
test/       node:test suite, 76 tests and 6,390+ assertions
FIXTURES.md input to output tables, generated from the built package, for review by eye
examples/   quickstart.mjs, the block above, runnable as is
```

```sh
npm run build   # tsc to dist/esm and dist/cjs
npm test        # node --test test/*.test.mjs
npm run size    # gzipped size of the shipped build
```

### License

MIT © Yossef Elnggar
