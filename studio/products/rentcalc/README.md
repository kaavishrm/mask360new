# Tenant Calc

Free US landlord and tenant calculators that cite the statute. Static site built with the same zero-dependency builder as Hisaab Tools.

```
node build.mjs          # builds public/ from tools/*.mjs, templates/ and site.config.mjs
node test/smoke.mjs     # serves public/ locally and checks every page with Playwright
```

- `tools/lib/deposit-rules.mjs` holds the per-state security deposit rules. Each entry names the statute section, quotes the operative rule in plain words, and carries the date it was verified against the legislature's published text. A state is added only after that verification; see `studio/reports/` for the record. Forty-five states as of 24 December 2026. A notice spec also accepts `fromNextMonth: true` where the days run from the first day of the month after the notice (Delaware), and an increase tier set accepts `inclusive: true` where the threshold is "10 percent or more" (Maine). `state-pages.mjs` renders `/states/` (one table of every rule for every state) and `/states/<state>/` (the full rule text, sources and dates for one state, with buttons into each tool) from the same four libraries at build time, so a state page can never disagree with the calculator; the tools accept `?state=XX` in the URL to preselect the state (handled in `H.bind`). A notice spec accepts `toEnd: true` where the statute counts the days to the last day of the rental period rather than to the rent day (Utah, Louisiana). The notice rules accept `{ lease: true }` where no statute sets a period, the deposit rules accept `fwdDays` where the deadline is the later of a fixed period and a number of days after the forwarding address, and the late fee rules accept `graceWeekly`, `capLabel`, `capSub` and `nullVerdict(c)` where the cap is a structure rather than a figure. `tools/lib/late-fee-rules.mjs` does the same for late rent fee caps and grace periods; entries with `statute: false` rest on named published charts because no statewide statute was found, and say so on the page. `tools/lib/notice-rules.mjs` holds the month-to-month notice and rent increase notice rules with a `noticeMath()` helper for the rent-day arithmetic; the notice tools and the notice to vacate letter generator use it. `tools/lib/inspection-rules.mjs` holds the move-in and move-out inspection rights from the deposit statutes, with a `dates()` function per state that turns the statute’s numbers into dates from the move-out day; the move-out inspection checklist uses it.
- `site.config.mjs`: name, domain (provisional), categories, static pages.
- Deploy: Vercel project with root directory `studio/products/rentcalc`.

The build refuses em dashes in prose. US English, USD, month-day-year dates.
