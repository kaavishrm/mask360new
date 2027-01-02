# Weekly shots

One small shareable page a week: a quiz, a score, a roast, a wrapped-style summary of public data. Each shot is a folder here with a `shot.mjs` that exports `{ slug, title, description, summary, intro, body, script, published }` and optionally `lib`, an array of functions from `../toolsite/tools/lib/` inlined before the script (the CTC card uses the tax engine and the professional tax table this way). The tool site build (`../toolsite/build.mjs`) renders every shot under `/shots/<slug>/` with the site chrome, lists them at `/shots/`, and adds them to the sitemap, so a shot ships on the same domain and hosting as the tools and is covered by the same smoke test.

Tenant Calc shots live in `../rentcalc/shots/` and are rendered by that site’s build under its own `/shots/` route with the same module shape (`lib` draws on `../rentcalc/tools/lib/`).

Rules: facts in a shot come from figures the studio has already verified (see the reports), the share image carries the domain, nothing is posted anywhere by the operator, and traffic per shot is tracked once Search Console is connected.

| Week | Shot | Folder |
|---|---|---|
| 2026-11-20 | Money Rules Quiz, FY 2026-27: ten questions, a score card to share | `2026-11-20-tax-quiz/` |
| 2026-11-25 | Your CTC in One Card, FY 2026-27: in-hand, tax, PF and professional tax as a wrapped-style card | `2026-11-25-ctc-card/` |
| 2026-12-01 | How Late Is Your Return? Countdown to 31 December, with the 234F fee and 234A interest so far | `2026-12-01-return-countdown/` |
| 2026-12-08 | What Your FD Really Earns: the post-tax, post-inflation return of a deposit at your slab, with the latest CPI as the default (November 2026 since 14 Dec) | `2026-12-08-fd-real-return/` |
| 2026-12-14 | Small Savings Scoreboard: ₹1 lakh for five years in NSC, SCSS, the five-year time deposit, MIS and a bank FD, ranked before and after tax | `2026-12-14-small-savings-scoreboard/` |
| 2026-12-19 | What Your Loan Really Costs: a flat or reducing quote, the tenure and the fee converted to one effective annual rate | `2026-12-19-loan-true-rate/` |
| 2026-12-27 | Your Deposit Deadline: the date a landlord must return the deposit in any of the 50 states, with the section and the penalty, as a card (the first Tenant Calc shot) | `../rentcalc/shots/2026-12-27-deposit-deadline/` |
