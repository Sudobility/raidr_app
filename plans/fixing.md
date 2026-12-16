# What still needs fixing

## Claude Code E2E results by language

December 16, 2026 at 09:24 Pacific. Across the earlier 1,000-case English campaign and the current multilingual campaign, **2,381 of 2,960 scored scenarios (80.4%)** returned at least one item and passed every automated check. This includes the language check, which requires at least half of the items to match the request language. Semantic relevance, price compliance, and factual accuracy still require separate evaluation. A valid empty answer counts among the other scored outcomes.

The earlier English campaign produced 909 good results from 1,000 scored cases (90.9%). Another 65 returned items but failed a check, and 26 returned no items. The current multilingual campaign produced 1,472 good results from 1,960 scored scenarios (75.1%), including 111 of 122 in English (91.0%). In total, 1,020 of 1,122 scored English scenarios were good (90.9%). The two English sets share no scenario IDs or identical request-and-location combinations. Two requests use identical wording at different locations.

The multilingual campaign contains 2,470 base use cases with four language-and-city variants each. The snapshot matches each transcript to its current request, incorporates eight focused budget retests, and counts each scenario once. Across both campaigns, 2,381 of 10,880 planned scenarios (21.9%) have a confirmed good result. The 7,920 unscored scenarios comprise 4,951 infrastructure outages, 2,956 without a recorded attempt, 12 with only an earlier prompt, and one interrupted by a timeout. Coverage varies by language and category.

| Language | Planned | Scored | Good | Good / scored | Good / planned |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chinese (Simplified) | 494 | 123 | 92 | 74.8% | 18.6% |
| Chinese (Traditional) | 494 | 122 | 91 | 74.6% | 18.4% |
| English | 3,470 | 1,122 | 1,020 | 90.9% | 29.4% |
| French | 494 | 124 | 89 | 71.8% | 18.0% |
| German | 494 | 124 | 101 | 81.5% | 20.4% |
| Italian | 494 | 124 | 90 | 72.6% | 18.2% |
| Japanese | 494 | 123 | 96 | 78.0% | 19.4% |
| Korean | 494 | 123 | 100 | 81.3% | 20.2% |
| Portuguese | 494 | 124 | 88 | 71.0% | 17.8% |
| Russian | 494 | 119 | 73 | 61.3% | 14.8% |
| Spanish | 988 | 248 | 188 | 75.8% | 19.0% |
| Swedish | 494 | 124 | 99 | 79.8% | 20.0% |
| Thai | 494 | 123 | 92 | 74.8% | 18.6% |
| Ukrainian | 494 | 118 | 80 | 67.8% | 16.2% |
| Vietnamese | 494 | 119 | 82 | 68.9% | 16.6% |
| Non-English | 7,410 | 1,838 | 1,361 | 74.0% | 18.4% |
| All languages | 10,880 | 2,960 | 2,381 | 80.4% | 21.9% |

Within the multilingual campaign, 615 of its 2,470 base use cases have at least one scored locale. Of those, 538 (87.5%) have a good result in at least one locale. That is 21.8% of all 2,470 base use cases. So far, 88 have good results in all four locales. The earlier English campaign is complete. In the current multilingual campaign only 122 of 2,470 planned English scenarios have a score, so the pooled English rate largely reflects the earlier campaign.

Under `raidr_agent_app_rn/scripts/e2e/`, the earlier English evidence is in `scenarios-1000.json` and `results/loop-2026-12-13/results.d/`. The current campaign uses `scenarios-10000.json` and the `results.d/` and `budget-retest/` directories under `results/loop-10000/`. The campaign's `ledger.tsv` records investigated failure patterns and fixes.

## 1. Waiting on a decision from you

| Decision | What it unblocks | Scenarios |
| --- | --- | --- |
| A keyed **travel API** (flights, hotels, car rental) | Fares, hotel prices, free cancellation, car rental. Every fare/hotel site answers 401/403/404 to an honest client. | flights-01/02/03/05, hotels-04/08, cars-08/13, travel-04, parking-01/08 (~40) |
| A keyed **news search API** | Topical news ("why are rates changing", election result, award shows) and anything about *this week* (rail strike, power cut today). News sites only expose latest-headline tools; GDELT answers 429; Google News terms forbid it. | news-04..09, news-13, transit-06, utilities-07, concerts-12 (~35) |
| A free **Adzuna key** | Job search in DE/ES/FR/IT/MX/BR/SG beyond the curated boards. | jobs-02/04/06/07/12 (part) |
| **ODPT key** (Japan) | Tokyo transit schedules; Japan's GTFS feeds need it. Korea publishes none. | transit-03/08/13.ja |

## 2. Deploys pending

- **raidr_api** — `src/transit/catalog.ts`: a catalogue area that runs to
  exactly latitude/longitude 0 (from a stop the agency left at (0,0)) is no
  longer believed; the feed is placed from its own stops. Today an Idaho bus
  company is offered for Mexico City. 21 transit tests pass.
- **raidr_agent_api** has local changes in general source routing and Claude CLI diagnostics. Its latest suite passed 242 tests.
- **raidr_crawler** has local changes for outage handling and recovery jobs. Its latest unit suite passed 488 tests. All five workers are stopped (§4).

## 3. Product gaps with no source yet

Each needs a native source per country that passes the three checks (answers
the honest UA `raidr-agent/1.0` with 200; robots.txt readable and allows the
path for `*` without shutting out AI agents; the reader extracts real listings).
Where none passes, the class stays open.

| Gap | Countries / scenarios | Why open |
| --- | --- | --- |
| Product search & price comparison | DE, ES, FR, IT, MX, BR, SE, KR, VN (shopping-01..10, tech-01..08, pet_care-02/10, vision-13) | Native comparison sites refuse (idealo, geizhals, PriceRunner 404s), robots shut out agents (add.ua), or draw results in the browser. BigGo covers TH/SG only. Waiting on re-crawl (§4). |
| Provider comparisons: energy, gas, broadband, mobile plans, 5G coverage | KZ, UA, TH, TW, SG, MX, BR, VN, KR, IT (utilities-01/03/05, telecom-02/06/07/09/11/12, tech-07) | Comparison tables weren't captured by the crawler (fixed, §4); carriers refuse or need sign-in. |
| Finance comparisons (cards, loans, mortgages) | ES, FR, IT (finance-01/02/07) | Waiting on re-crawl of the comparison sites (§4). |
| Housing listings and prices | TH, SG, TW, KZ, BR, MX, SE (housing-01..09) | Native property sites missing or bot-walled; queued for crawl. |
| Tickets & concerts in native cities | UA, ES, FR, MX, IT, BR, KR, SE, TH, TW, VN (concerts-01..06, sports-08/12) | Waiting on the native ticket-site re-crawl. |
| Used cars / new-car prices | (cars-01/05/07) | Waiting on native car-site re-crawl (JP/SE/KZ/VN/UA have curated sources already). |
| Volunteering boards | TW, SG, UA, VN, MX, BR, ES, IT, KR | Boards refuse a plain client, render in the browser, or robots disallow search. |
| Shipping & postal rates, courier prices, parcel forwarding | KZ, UA, VN, SE, FR, TH, TW, SG, MX, IT, BR (shipping-01/04/07/10/13) | No rate calculator or courier comparison in the catalogue. |
| Tax-software / tax-filing service prices | DE, ES, FR, TH, TW, SG (taxes-05/13) | No comparison source. |
| Typical costs (car service, LASIK, spay, dog walking, home inspection) | many (vehicle_service-04/06/09, vision-02, veterinary-02, pet_care-03, housing-13) | No source carries typical prices; the encyclopedia rightly has none. |
| Pet insurance comparison | KZ, UA, VN (veterinary-09) | No native comparison source. |
| Parking prices, parking apps | DE, ES, BR, VN (parking-07/08/11) | No source. |
| Booking-style availability (dog daycare tomorrow, pet-food subscriptions) | TH, MX, IT (pet_care-06/08) | No source. |
| Hiking trails | JP (outdoor-01) | Place search finds nothing for the Japanese query; AllTrails refuses. |
| How-to advice without a question mark | JP (cars-11) and similar | No licence-clean how-to source (wikiHow is CC BY-NC-SA); the encyclopedia is deliberately not used for how-tos. |
| Transit information questions (how to buy a pass, holiday service, night buses) | SE, VN, UA (transit-03/06/08/10) | Not schedule data; part is news. |
| Local running groups, dated cooking classes, day tours | DE, KZ, UA (sports-07, recipes-12, travel-07) | Sites answered, nothing matched. |

## 4. Crawler follow-ups (raidr_crawler)

On December 16, workers w1 through w5 and their restart loops were stopped after Claude became unavailable. A process check confirmed all five workers and their loops had exited. Production re-crawl verification is pending.

**Crawler exit on Claude outages (December 16).** AI-enabled workers now ask Claude for a short readiness response before contacting the queue. A missing CLI, a failed call, a timeout, or an empty or invalid CLI response stops the worker with exit 75. The restart loop respects that exit. If the outage happens during a job, the worker leaves its lease in place. Explicit rules-only operation remains available. A real supervisor test used a failing mock Claude and counted one invocation and zero queue requests. The crawler unit suite passed all 488 tests, and typecheck passed.

**Live queue recovery (December 16, 09:18 Pacific).** The first affected job in the final outage finished at 01:51 Pacific. Matching the five supervisor logs and the job journal to live records identified 343 unique sites through shutdown. This includes jobs with earlier successful calls, jobs that never reached AI, and five interrupted claims. The transaction preserved 280 completed and 58 failed attempts as history, added a pending retry for each, and returned the five interrupted jobs to pending. It checked one pending retry per affected site. The queue API then reported 516,302 pending and zero crawling, up from 515,959 pending. The workers remain stopped. The retry jobs retain their priorities, labels, and full catalog mode. They use ordinary headless browsing, stop on access challenges, skip speculative chunk downloads and source reconstruction, and stay within the assigned set of sites. The per-site receipt is `raidr_agent_app_rn/scripts/e2e/results/loop-10000/crawler-outage-recovery.tsv`.

Three crawler bugs were fixed on 2026-12-16:

1. Server-rendered sites were stopped after 2–4 pages, before any comparison
   table was opened. The frontier now visits up to 12 listing-named pages
   (2 per section) first, and listing words are recognised in DE/FR/ES/PT/IT/
   SV/RU/UK/VI. Named offers nested under one heading `Product` now count.
2. The crawler looked for the English label in the results URL after typing a
   native query; non-Latin queries compared as empty; whole-card product links
   counted as undescribed.
3. A first regression of (1), also fixed: product-detail pages and magazine
   articles became "list" tools; a redirected category page became "site
   search".

Still to do:

- **Verify on production.** Local no-publish crawls confirmed the fixes
  (sostariffe.it 0→5 list tools, kelisto.es none→5, flip.kz gains a keyword
  search). No production crawl under the fixed code has yet given a shop a
  keyword-search tool. ~280 native re-crawls are queued
  (`requested_by` `e2e-10000-native2-*`, `native3-listing-pages`,
  `native4-search-pages`, `native5-detail-pages`); retest the waiting
  scenarios as they land.
- **Junk tools still live** until re-crawled: `list_entries_page_*` product
  pages on `www.elgiganten.se`, magazine/product pages on `www.idealo.{de,fr,es}`,
  and idealo.fr's `search_products` pointing at the laptop category page.
- **Sites the crawler cannot reach**: `geizhals.de` refuses the crawler
  (bot wall — not worked around by policy); `hotline.ua` loads 2 pages in
  200 s and the search is never driven. A curated results-page manifest is
  the route wherever the site answers a plain client.
- `tests/crawl/crawler.test.ts` flakes ("body-evicted") in the full suite
  under load; it passes alone.

## 5. Transit (raidr_api)

- Confirmed on prod after the 2026-12-16 deploy: Kyiv is now served by its
  own agency (area worked out from the feed's stops).
- Pending deploy: zero-edge area rule (§2).
- Catalog investigation: feed 1090 (Public Transport Germany) has a published rectangle spanning 39.08–69.58°N, 0.34–67.73°E, covering all three cities on paper. Stockholm feed 1320 is deprecated and current national feeds 2661/2939 require a key. Coverage remains open.
- Original symptom: a Germany-wide feed (`gtfs.de`, DELFI) is listed for
  Kyiv, Lviv and Stockholm; Stockholm has no local agency; Almaty returns no
  agency at all.
- No feed in the Mobility Database for Tokyo (needs ODPT key) or Seoul.
- **Nearby service verification (local fix, 2026-12-16).** Production returned 200 Lithuanian routes in Stockholm from feed 2991 with zero stops within 10 km. Feed 3483 also had zero stops within 10 km of Lviv, but really serves Stockholm Cityterminalen (892 m). VD-Express has a boarding stop within 10 km of Lviv. The `/transit/nearby` route now checks for a boarding stop in the existing 10 km service radius before returning a feed. Displayed nearest stops retain their 1.5 km radius. The regression failed before the fix, then the full raidr_api suite passed (137 tests) and typecheck passed. Production still needs this change. The fast `/transit/agencies` catalog lookup still uses rectangles; production also still lists Idaho feed 2282 in Mexico City.
- 2026-12-16 08:44 Pacific production recheck confirmed all three outstanding examples. Mexico City still listed Idaho feed 2282. Stockholm still listed feed 2991 with 200 routes and no nearby stops. Lviv still listed feed 3483 with no nearby stops.
- The 39 scored non-English transit scenarios produced 20 good outcomes and 19 other outcomes. Live verification of the pending nearby-feed fix still requires a production deploy.

## 6. Infrastructure failures (rerun, not product)

- **Why 4,951 scenarios were blocked.** In 4,950 transcripts, Claude exited at the first step, `POST /intent`, and the retry also failed (HTTP 502). One other scenario timed out twice at `/route` (HTTP 504). The old batch driver checked HTTP reachability and continued assigning scenarios while the engine was down. Of the 4,951 cases, 4,949 have old-driver receipts and two have outage logs from the new driver. None of the transcripts contains an explicit quota message.

- **Morning fix, December 16.** The old chunk driver kept taking new scenarios while Claude repeatedly exited at intent. The new resumable driver (`scripts/e2e/batch.py`) pauses dispatch across workers sharing a results directory. One worker tries a pending scenario after 60 seconds, with delays doubling to at most 15 minutes on continued outages. Recovery resumes normal concurrency. Existing receipts and transcripts survive failed attempts. Resume checks the exit code, including legacy `3 OTHER`, and reruns changed request text. Verified with concurrent workers and an outage-to-recovery replay. The live batch has now entered the outage wait on `arts_crafts-05.pt-br-sopaul`. The file `loop-10000/engine-outage-retest.ids` lists the 4,898 exit-3 IDs from the earlier 08:43 checkpoint.

- **Claude CLI error reporting, December 16.** On a failed CLI call, the agent API now reads the error message from the structured Claude result. Previously it truncated the JSON envelope before the explanation. The E2E harness recognizes Claude’s explicit usage-limit message and skips its immediate retry. A regression reproduced the truncation with a long envelope. All 242 agent API tests, its typecheck, and app verification (296 tests) passed. The earlier live transcripts only establish that the engine exited.

- 2026-12-15 21:24–21:32 local: the local Claude Code engine exited 1 with zero
  tokens for every call; ~170 scenarios failed at `/intent` in two seconds
  each. A direct engine call afterwards succeeded.
- Right after the raidr_api deploy, prod `/route` took 20–50 s per call (past
  the harness's 20 s limit) for a few minutes; it is back to ~0.3 s.
- Of the 190 unique IDs in the earlier `loop-10000/infra.ids` retry list, 121 now have good results, 68 have other scored outcomes, and one is still blocked by infrastructure.
- **Local fix, 2026-12-16.** The agent API now returns HTTP 504 when its upstream call throws TimeoutError. Previously this was a generic HTTP 500. Its route test passed; all 241 agent API tests and its typecheck passed. The E2E runner already retried 5xx errors. It now retries a reported engine exit or upstream timeout once, records persistent outages separately, and skips retries for exhausted quota. Suite scoring and baseline updates exclude identified outages. Isolated end-to-end replays verified retry counts for a persistent engine exit, upstream timeout, exhausted quota, recovered engine call, generic 500 and invalid request mentioning a timeout. The suite kept outage baselines and still detected product regressions. New loop batches mark exit 3 as INFRA and automatically recheck transient outages once after the batch. Repeated outages stay eligible for a later resume. Confirmed quota failures and genuine empty answers skip the batch-end retry. Tested four driver outcomes offline. An already-started driver retains its loaded code.

### Retesting the blocked scenarios

The immutable replay list, `loop-10000/blocked-4951-2026-12-16.ids`, contains all 4,951 scenario IDs identified at 09:24 Pacific, including the two recorded only in outage logs. The macOS login job `app.raidr.e2e-blocked-20261216` is registered and was verified running. It waits on the same Claude availability check as the active campaign, then runs the normal end-to-end flow with two workers. Per-scenario locks and current-prompt receipts prevent duplicate runs across batches. Newly launched replay workers make one attempt on an explicit planning outage before deferring to the shared backoff. A sign-in or startup failure leaves the scenario pending. The job can resume on login or after a process failure. It writes `loop-10000/blocked-4951.complete` when it finishes the list, including product failures or timeouts. Outcomes and transcripts are in `results.d/`.

### Faster checks while fixing a failure

1. Reproduce the failing assertion with a local test. The existing E2E harness tests run the real command against fixture API responses without a provider call.
2. Select up to three current failures with the same symptom from saved transcripts. From `raidr_agent_app_rn`, `python3 scripts/e2e/select_failures.py --category legal --check 'form needs nothing typed'` selects `legal-09.ru-kz-almaty`. Filters also support language and receipt outcome. Selection uses no API calls.
3. Exercise the stage changed by the fix with an exact scenario ID and `--through=intent`, `--through=route`, or `--through=prepare`. For repeated route or prepare checks, `--reuse-plan=<file>` reuses matching, validated earlier inputs for up to ten minutes. The stage under test runs live every time. A changed request or expired capture makes the harness fetch the earlier stages again. An upstream fix should be tested at its own stage first.
4. Confirm the fix with a full run of the selected cases, then expand to the affected cases as needed. Full runs use fresh planning responses and the standard product checks. Partial diagnostics are labeled separately.

Example for a prepare fix on the local Claude API, from the app directory:

```sh
E2E_SCENARIOS=scripts/e2e/scenarios-10000.json bun --env-file=../raidr_agent_api/.env run scripts/e2e.ts \
  --api=http://localhost:8071 --id=legal-09.ru-kz-almaty --through=prepare \
  --reuse-plan=scripts/e2e/results/loop-10000/legal-09-prepare-plan.json
```

In the offline regression, the first prepare diagnostic made three stage calls and the repeat made one. The repeat detected a newly introduced required-field failure. These are measured request counts. Live token and latency savings have yet to be measured.

**Additional local verification, December 16 at 09:39 Pacific.** All 917 tests passed without a live Claude call: 291 app tests, 205 agent library tests, 242 agent API tests, 137 catalog API tests, and 42 crawler listing, site-list and queue-priority tests. A temporary rebuild reproduced all 9,880 scenario fixtures byte for byte with zero missing translations. All 4,951 replay IDs were unique and present in the rebuilt set. Live scenario scores are unchanged by these checks.

### Required form fields

- **Local library fix (2026-12-16).** The E2E transcripts often report a required field with no default. Reproduced one cause in `raidr_agent_lib`: if the first site supplied a field without a default, merging dropped the default supplied by a later site of the same field type. The merged form now retains the first compatible default, including zero and false. Two regression checks failed before the change. Afterwards all 205 library tests and its typecheck passed. This does not supply information absent from every site. Live impact awaits the updated library in the agent API.

## 7. Scenario artefacts (fix the scenarios, not the agent)

- **Native-language harness fix (2026-12-16).** Running a mixed-language file by category or through `e2e:suite` previously sent English to the API for native requests. Direct and suite runs now use each fixture’s language. The suite filters prelocalized cases by language and retains translation-table behavior for untagged cases. Replays verified the request text, intent locale, route language, report language and job counts for default, explicit Japanese, and all-language execution. Empty selections now exit 2 before authentication, including mistyped exact IDs. The main loop’s exact-ID runs already used native language. The app verification passed (296 tests, including five harness regressions). A second live suite invocation was blocked during Firebase token refresh by sandbox DNS; the eight earlier live reports remain available.

- **Budgets not converted** when localised: "under 30" in baht or pesos,
  "under 1000 yen", "under 100 tenge/hryvnia/dong" — no product exists at that
  price (tech-02.ja, sports-11.ru/uk/vi, pet_care-13.th and others).
- **Budget fixture correction (local, 2026-12-16).** Updated eight localized requests across tech-02 (JA/SV), sports-11 (VI/UK/RU-KZ) and pet_care-13 (TH/ZH-TW/ZH-SG) with explicit, rounded local-currency budgets. The RU/UK filled translations match their source. Regenerated all 9,880 scenarios with zero missing translations or validation errors. Live retests on :8071 returned results in six of eight cases: Tokyo 60, Stockholm 65, Ho Chi Minh City 30, Taipei 29, Singapore 34, Bangkok 57. Kyiv and Almaty returned zero after correction. In Kyiv, prom.ua exposed no product search, the tool shop returned no shoes and the sneaker site returned 403. Almaty routed to an apparel category API and unrelated tools with no local shoe results. Counts do not establish price compliance. Reports: `loop-10000/budget-retest/`. Other budget cases still need review.
- **Further budget fixtures (2026-12-16).** Corrected the remaining 15 explicitly monetary “under” requests shared by the Almaty, Kyiv and Ho Chi Minh City locales (45 scenarios). Used rounded fixture budgets consistent with sports-11, preserving billing periods and all geographic inputs. Updated the translation brief. A full rebuild had zero errors; comparing every generated record confirmed that exactly those 45 request texts changed. Live outcomes for these 45 are recorded in the next entry.
- **December 16, 09:24 Pacific budget checkpoint.** Of the 45 additional corrections, 31 hit an infrastructure failure on the new prompt, two reached the product but failed a check (one at prepare, one with zero items), and 12 still have only an old-prompt run.
- **Missing inputs**: "track a parcel with the tracking number" gives no
  number; "check my tax refund status" needs a signed-in account
  (shipping-02.de/es/fr, taxes-10.de/es/fr).
- **Correct-empty**: Coldplay on-sale date, free open-air concerts in December,
  classical concerts in Kaohsiung next month — the local seller answered and
  lists none (concerts-05/10/11/12).

## 8. Watching

- **Overnight retesting.** The local watcher finished at 07:00 Pacific on December 16. It checked the four working trees for source changes, reran regression suites, and wrote its final snapshot to `loop-10000/overnight/status.json`. The report distinguishes stale prompt texts from genuinely retested budget fixtures. The 45 fixture IDs are in `loop-10000/budget-fixture-retest.ids`: 15 had prior results at the time of the fix and 30 were awaiting their first run.
- **App test isolation fix.** The first full serial run failed after the PasswordsSection Jest environment had been torn down: renderers from previous tests remained subscribed to its store. Tests now unmount those renderers inside React `act` after each case. The four screen tests passed on the focused rerun. The overnight watcher detected the change and reran all 296 app tests successfully at 23:12 Pacific. All four regression suites were green at that checkpoint.

- sports-13.it: the intent step labels an Italian table-tennis rankings
  question as recipes, twice running. Single case; change the prompt if more
  appear.

## 9. After the Claude Code pass

Per the engine order: rerun the set on Codex (`AI_ENGINE=codex`), then the
deepseek backend only after both pass.
