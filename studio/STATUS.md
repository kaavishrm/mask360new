# Status

Last run: 2026-12-02 (twenty-second scheduled operator run)

Pull request for the studio branch: #3, open as a draft. Do not open another; push to the branch and the PR updates. The scheduled task is named "Studio operator" and fires daily at 02:45 IST.

## Products

| Product | Status | Live URL | Notes |
|---|---|---|---|
| P1 Hisaab Tools | built, tested, not live | none yet | 33 tools, 3 pages, sitemap, robots, print styles, smoke test passing. Blocked on domain and Vercel project (see APPROVALS.md). |
| P2 Chat extension | milestones 1 to 4 built and tested, not published | none yet | Conversation Shelf 0.4.0 (provisional name). Side panel lists conversations from the page's own links on ChatGPT, Claude and Gemini with active marker and live updates; folders (create, rename, delete, file from a drop-down, filter by folder or unfiled); search over titles and the message text of every conversation opened while the shelf was on, indexed locally with snippets, a searchable count and a Clear button; export of the open conversation to Markdown with role labels and of a folder to a zip of Markdown files (own zip writer, no libraries); all stored per site in chrome.storage.local with a localStorage fallback. 69 Playwright checks against hand-written fixtures (`node test/run.mjs`). Blocked on the Chrome developer registration for publishing only. |
| P3 Weekly shot | three shots built, not live | none yet | Shots are authored in products/shots and rendered by the tool site build under /shots/. Shot 1 (20 Nov): Money Rules Quiz FY 2026-27 with a 1200×630 score card. Shot 2 (25 Nov): Your CTC in One Card, built on the in-hand salary engine and the shared professional tax table, with a 1200×630 card. Shot 3 (1 Dec): How Late Is Your Return, a countdown to 31 December 2026 with the 234F fee and 234A interest, with a card. Traffic per shot unmeasured until the site is live and Search Console is connected. |
| P4 Tenant Calc (US) | milestones 1 to 3 built, tested, not live | none yet | products/rentcalc, same builder as P1. Security deposit return deadline calculator for 20 states (AZ, CA, CO, FL, GA, IL, IN, MA, MD, MI, MO, NJ, NY, NC, OH, PA, TN, TX, VA, WA), each rule cited to its section and dated, with business-day, calendar-month and no-deadline handling; late rent fee checker for the same 20 states (11 with a statute, 9 marked as resting on published charts); prorated rent calculator by three methods; notice to vacate date calculator and rent increase notice generator for the same 20 states (notice periods, rent-day alignment, cause-only states, tiers by occupancy and size of increase, a printable letter). 5 tools, 3 pages, smoke test passing. Plan in reports/2026-11-19-usd-demand-scan.md. Blocked for publishing on a domain and a Vercel project (APPROVALS.md). |

## Backlog, in priority order

1. P4 milestone 4: notice to vacate letter generator (tenant and landlord versions) on the rent increase letter pattern, and a move-out inspection checklist; then the same tools for ten more states.
2. P1: goal planner (education, house down payment) on the inflation and SIP engines; EMI with part-prepayment schedule; FD laddering; term insurance cover calculator.
3. P4 content accuracy: re-read Georgia 44-7-34 from an official or newer source (the reproduction read was current to March 2024 and its damages subsection could not be read); re-check Texas chapter 92 and RCW 59.18.280 and 59.18.170 against the official pages when they serve text; confirm the Illinois Act's scope; find an open current text of Tennessee 66-28-201 and 66-28-301 (the reproduction read is current to January 2024); check whether Ohio has any late fee statute (one chart lists a cap the other two do not); replace the nine chart-based late fee entries with statute reads or a reasoned statement that none exists; for the notice tools, read Colorado 38-12-1302 (for-cause rules), Illinois 9-207.5, New York 232-a (New York City), California CCP 1013 (mail days), and the official RCW 59.18.140 text with the 2025 cap figures; confirm how Maryland 8-209 applies to month-to-month tenancies. Re-verify all twenty states each January.
4. P2 content accuracy: the fixtures are hand-written to the sites' URL shapes (/c/, /chat/, /app/). Replace them with saved copies of the real navigation markup when a signed-in page can be captured, and re-run the tests.
5. P1 content accuracy, due April 2027: re-verify professional tax schedules after the state budgets (verified 16 Nov 2026; Telangana, Andhra Pradesh and Madhya Pradesh were not re-checked against official texts), the EPF rate for FY 2026-27, the PPF rate for Jan to Mar 2027, any Budget 2027 slab change, and the Cost Inflation Index for 2027-28 (notified around June) for the property calculator. Sections 72, 76, 78, 82, 85 and 86 of the 2025 Act were read in a bill-stage reproduction (ai.jamku.app) and 197 and 2(101) in a post-enactment one (taxcode.in); re-read them from the official text when incometaxindia.gov.in serves it to a machine. Read the text of Sections 17(1)(d) and 49 of the Registration Act, 1908 (indiankanoon and India Code refused automated reading on 30 Nov 2026; the rent agreement page's wording rests on Supreme Court quotations in search summaries) and confirm the TDS-on-rent form numbers (141 and 132, from a Taxmann note of 18 Nov 2026) against the Income-tax Rules. Re-read Section 34 of the CGST Act from the CBIC text (it returned 503 on 29 Nov 2026; the credit note tool's time limit rests on agreeing practitioner summaries) and confirm Section 451 of the Income-tax Act, 2025 against the enacted text. Re-check the RBI housing loan LTV table (read 28 Nov 2026 in the Commercial Banks Credit Facilities Directions updated 1 Oct 2026) and the inflation target (4% with a 2% to 6% band, S.O. 1580(E) of 25 Mar 2026, to March 2031) once a year.

6. P3 shot 4, due the week of 11 Dec: candidates are "your deposit deadline" for Tenant Calc, or "what your FD really earns" (post-tax, post-inflation return as a card) on the inflation engine. One shot a week; keep each under a day.

7. P2 milestone 6: store listing assets (screenshots from the fixtures, a 440 by 280 promo tile, the description and privacy text) so publishing can start the day the Chrome developer registration is granted; milestone 5 (Paddle licence check) waits for the Paddle account in APPROVALS.md.

## Blocked on owner

See APPROVALS.md. Nothing in the backlog above is blocked; publishing is.

## Metrics

Unmeasured. No product is live.
