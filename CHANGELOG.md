# Changelog

## 0.1.1

### Fixed

- **`relativeTime` lost a unit at exact instants.** `relativeTime(new Date(Date.now() + 13 * 86400000))`, called without an explicit `now`, could read «بعد 12 يومًا» instead of «بعد 13 يومًا»: the caller's clock advanced a fraction of a millisecond before the function read its own, and the millisecond diff was floored. The diff is now rounded to the nearest second before any unit is computed, so an exact instant keeps its unit. Up to half a second of clock drift is absorbed, in both directions.
- The floors themselves are unchanged: 3 days 3 hours still reads «بعد 3 أيام»، 3 days 23 hours still «بعد 3 أيام»، and 29 days 23 hours still «بعد 29 يومًا».

### Changed

- `relativeTime` now works at whole-second granularity: a sub-second remainder rounds to the nearest second, so 59.999 seconds reads «دقيقة» rather than «59 ثانية». Anything under one second is still «الآن».
- Regression test added: 8 exact offsets, 200 iterations each, forward and backward, asserting the same answer every time. It is the test that would have caught this.

## 0.1.0

First release.

### Added

- `count(n, forms, options?)`: the counted phrase with the correctly agreed noun («3 تعليقات»، «11 تعليقًا»، «تعليقان»، «تعليق واحد»، «لا تعليقات»), with `digits`, `zero`, `separator`, `gender` and `dual` options.
- `plural(n, forms)`: CLDR Arabic category selection, with no number in the output.
- `pluralCategory(n)`: the CLDR category on its own, following the `n % 100` rule, for callers building their own strings. `arabicCategory` is a deprecated alias.
- `numeral(n, options?)`: numbers spelled in Arabic words with gender polarity, 0 to 999,999,999.
- `relativeTime(date, options?)`: «قبل …» / «بعد …» with MSA unit names by default and `register: 'egyptian'` as an opt-in, floored seconds through days, nearest-rounded months and years.
- `formatNumber(n, options?)`: latin or Arabic-Indic digits, thousands grouping, decimal separator, `maxFractionDigits`.
- `formatDate(date, options?)`: Arabic month and weekday names in three styles.
- `ordinal(n, options?)`: Arabic ordinals with masculine and feminine forms.

### Notes

- Zero runtime dependencies. ESM + CJS + TypeScript declarations, Node 18+ and browsers.
- 4.37 KB gzipped as shipped, 3.33 KB minified.
- `Intl` is used only in the test suite, as a cross-check against CLDR plural data.
- The plural rule follows the official CLDR chart (`n % 100`), so 103–110 and 111–199 take `few` and `many` rather than `other`.
