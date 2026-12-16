# What still needs fixing

Status of the non-English e2e run (the 10,000-scenario phase: native language in
a native city, e.g. Japanese in Tokyo), as of 2026-12-16.

- Run: `raidr_agent_app_rn/scripts/e2e/results/loop-10000/`, engine Claude Code
  (local agent :8071 → prod raidr_api). 1,650 of 7,410 non-English scenarios
  run so far; 1,208 pass.
- Of the 442 not passing, **186 are infrastructure, not product, failures**
  (see §6) and are being rerun. The real pass rate is about 81–82%.
- Every pattern, with its scenarios and outcome, is in `loop-10000/ledger.tsv`.
  This file is the summary of what is still open.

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
- **raidr_agent_api** (`generalSources.ts` + test, 240 tests pass) and
  **raidr_crawler** (11 files, 489+ tests pass) are uncommitted. The local
  agent and the crawl workers already run them; prod picks up the crawler
  output as sites are re-crawled.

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

Three crawler bugs were fixed on 2026-12-16 and are live on the workers:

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
- Not yet investigated: a Germany-wide feed (`gtfs.de`, DELFI) is listed for
  Kyiv, Lviv and Stockholm; Stockholm has no local agency; Almaty returns no
  agency at all.
- No feed in the Mobility Database for Tokyo (needs ODPT key) or Seoul.
- 19 failing transit scenarios are being rerun against the deploy; no result
  yet.

## 6. Infrastructure failures (rerun, not product)

- 2026-12-15 21:24–21:32 local: the local Claude Code engine exited 1 with zero
  tokens for every call; ~170 scenarios failed at `/intent` in two seconds
  each. A direct engine call afterwards succeeded.
- Right after the raidr_api deploy, prod `/route` took 20–50 s per call (past
  the harness's 20 s limit) for a few minutes; it is back to ~0.3 s.
- 186 such scenarios are listed in `loop-10000/infra.ids` and are being rerun.
- Worth adding to the harness: retry `/intent` and `/route` once on an engine
  exit or timeout, so an outage is not scored as a product failure.

## 7. Scenario artefacts (fix the scenarios, not the agent)

- **Budgets not converted** when localised: "under 30" in baht or pesos,
  "under 1000 yen", "under 100 tenge/hryvnia/dong" — no product exists at that
  price (tech-02.ja, sports-11.ru/uk/vi, pet_care-13.th and others).
- **Budget fixture correction (local, 2026-12-16).** Updated eight localized requests across tech-02 (JA/SV), sports-11 (VI/UK/RU-KZ) and pet_care-13 (TH/ZH-TW/ZH-SG) with explicit, rounded local-currency budgets. The RU/UK filled translations match their source. Regenerated all 9,880 scenarios with zero missing translations or validation errors. Live retests pending. Other budget cases still need review.
- **Missing inputs**: "track a parcel with the tracking number" gives no
  number; "check my tax refund status" needs a signed-in account
  (shipping-02.de/es/fr, taxes-10.de/es/fr).
- **Correct-empty**: Coldplay on-sale date, free open-air concerts in December,
  classical concerts in Kaohsiung next month — the local seller answered and
  lists none (concerts-05/10/11/12).

## 8. Watching

- sports-13.it: the intent step labels an Italian table-tennis rankings
  question as recipes, twice running. Single case; change the prompt if more
  appear.

## 9. After the Claude Code pass

Per the engine order: rerun the set on Codex (`AI_ENGINE=codex`), then the
deepseek backend only after both pass.
