# NPExplorer — The Long Way

A browser-based national park road-trip planner. Explore park seasons, choose visit lengths and priorities, compare mainland routes and off-mainland excursions, and export an itinerary as XLSX or CSV. JSON backups can restore complete planning inputs.

In Places, combine place type, region (including Lower 48), search and a Top 10 / Top 25 shortlist. **Select all matching** adds the filtered places while keeping existing selections. The shortlists are editorial starting points for signature scenery, ordinary hiking and wildlife, informed by [National Geographic](https://www.nationalgeographic.com/travel/article/find-the-best-us-national-park-for-you) and [Condé Nast Traveler](https://www.cntraveler.com/gallery/best-national-parks-usa), reviewed November 2, 2026. Neither publisher ranks this exact list; membership does not change personal priorities or optimization. Top 25 includes Top 10. Combine with Lower 48 to exclude regional excursions; the resulting count can be below 10 or 25.

The Trip route map colors each scheduled destination by its actual visit's exploration-weighted seasonal quality. Hover or keyboard focus shows its stop number, dates, exploration allowance, score and date-aware access notes. Choosing another departure-month result updates these details and colors. Season colors remains a separate monthly exploration view.

The app needs no shared accounts, API keys, server database or package installation. Plans stay in each visitor's browser. Travel estimates, seasonal scores and transport windows are provisional planning assumptions, not verified navigation, schedules or reservations.

Driving estimates use a road-distance factor calibrated once against Google Maps comparisons. Trip settings keeps average driving speed and the break allowance editable; calibration fitting is not part of the planning workflow. Existing saved custom factors and calibration records remain compatible. Use Save & export for backups and reports, Restore backup to reopen inputs, and Prepare to track booking research. Longer explanations are available in expandable sections.

Returning planners get a compact header. Map layers, daily driving limits, route-card day details and detailed comparison measures expand when needed. Route cards keep visit dates and driving estimates visible; return-home arrival uses the final occupied road date. Access warnings and research gaps remain visible, while a zero-flag review uses a neutral summary.

## Publish this repository

1. Upload this package's contents to the root of `2AronB/NPExplorer` on the `main` branch. `index.html` and `.github/workflows/pages.yml` must be at those exact paths; do not upload the ZIP itself or an enclosing folder.
2. In **Settings → Pages**, choose **GitHub Actions** under **Build and deployment → Source**.
3. In **Actions**, open **Test and deploy NPExplorer**, choose **Run workflow**, and run it on `main`. If the initial upload triggered a deployment before Pages was enabled, this manual run replaces that failed attempt.
4. When the deployment succeeds, open https://2AronB.github.io/NPExplorer/ .

Later pushes to `main` run the tests and publish automatically. Pull requests run the checks without deploying. The build publishes only an explicit allowlist of runtime files into `dist/`; developer notes, plan exports and test files are not included in the website artifact.

## Local development

Use Node.js 24 (Node 22 also works). No `npm install` is needed.

```text
npm start
npm test
npm run build
```

The local app opens at http://127.0.0.1:4173/ . `dist/` is generated and replaced on each build. Add new runtime assets to `scripts/build-site.mjs` and the source allowlist in `.gitignore`.

The public site is a separate browser origin, so its saved plans are independent from localhost. Use a JSON export/import to transfer an existing local plan. XLSX and CSV are reports rather than restorable backups.

JSON imports accept files up to 5 MB. Imports validate and save before replacing the active inputs; if reading, validation or browser storage fails, the existing trip remains available. Export a JSON backup when browser storage is full or unavailable. Ordinary edits still use best-effort browser persistence; Prepare and saved-trip operations report their own storage failures.

Run `npm run benchmark` (or `node scripts/optimizer-benchmark.mjs`) for repeatable optimizer timings and route-quality checks. Use `--compare <commit>` for exact-result comparisons against a baseline. See [performance measurements and methodology](docs/optimizer-performance.md). Benchmarks are development-only and are excluded from the published website.

## Optimizer calendar contract

Requested `visit.days` are exploration equivalents and never shrink to meet the trip target. With shared exploration/driving enabled, `sharedDays` credits the final road day's spare hours at the destination, rounded down to quarter-day equivalents. Road days fit both the selected driving ceiling and the activity budget after stop allowance and camp setup/teardown. Impossible activity budgets fail with an explanatory error instead of shortening stays. Callers omitting `dayBudget` retain legacy drive-only day counts.

The final exploration morning can be followed by driving, including the return-home leg. The first road day's driving capacity is `min(pace limit, hard limit, (day budget - camp overhead - morning exploration hours) / (1 + break fraction))`. Drive as far as that capacity permits; split a longer leg across that date and later road days. Later driving days divide the remaining driving evenly. Any destination arrival credit subtracts the morning exploration already used, so two parks cannot both claim the same spare hours. A mixed road date is counted once even if it includes exploration at both parks. A full eight-hour exploration day can precede a very short drive if the entire activity budget still fits.

For example, two requested exploration days can be supplied by 0.5 day on arrival, one full day, and 0.5 day on departure morning. With a 10-hour budget, eight-hour exploration equivalent, 1.5-hour camp allowance and 10% breaks, that final four-hour morning leaves `(10 - 4 - 1.5) / 1.1 = 4.09` driving hours (also subject to pace/hard limits). A 24-minute leg finishes that afternoon; a 10-hour leg drives about 4.09 hours that afternoon and 5.91 hours the next day. Arrival sightseeing, if any, must fit what remains of that same day's budget.

`arrival` is the first exploration date. `departure` remains the exclusive end of exploration dates. `stayStart` / new `stayEnd` delimit only the standalone calendar allocation; `calendarDays = ceil(days - sharedDays - departureSharedDays)`. New `departureSharedDays` records the final morning's exploration equivalents, and `departureDriveDate` identifies its shared road date. `unusedDays = calendarDays - (days - sharedDays - departureSharedDays)` records capacity still reserved locally when no departure drive can use it. `sharedParkDays` totals arrival and departure equivalents. Each mainland leg exposes `dailyActivities` with date, driveHours, breakHours, campHours, departureExplorationHours, arrivalExplorationHours and totalHours. Disabling sharing retains full standalone park days and disables both morning sharing and arrival credits; activity-budget road limits still apply.

Seasonal quality and priority-weighted penalties sample exploration on its actual dates, including arrival and departure dates, and weight every sample by exploration equivalents. Closure checks cover those same occupied dates. Personal stops, closure waits, park-access transfers and regional visits do not release a shared departure morning. Regional access, flights and buffers remain explicit whole-day allocations; a mainland morning drive to a departure gateway still completes before the regional block starts on the next date. Hawaii car transfers retain a one-day minimum and expand if driving limits require it.

Reports allocate stay rows from `stayStart` through exclusive `stayEnd`; notes identify arrival and departure exploration. Road rows own shared calendar dates, with notes breaking down each day's activity hours. A zero-calendar-day stay still reports its requested exploration. Total days reconcile as driving + requested exploration - shared exploration + reserved stay fractions + transfers + waits + rest + final rounding. Regional blocks reconcile through their own transport/visit ledger. `roundingDays` remains the final trip rounding field, separate from per-visit `unusedDays`. This is an hour-budget model rather than a clock-time itinerary: actual sunrise, daylight, entrances, schedules and hiking fatigue are unverified. A visit completed entirely on its arrival road date does not start another road leg that same date.

## Data and software notices

Licences: the project's own code is MIT (`LICENSE`) and its own data is CC BY 4.0 (`DATA-LICENSE.md`). Third-party libraries and map data in `vendor/`, and photos referenced in the data, keep their own licences.

CONUS park/site positions use a retained November 2022 public NPS boundary snapshot; coordinates are approximate. Separately maintained park metadata adds off-mainland parks and the current Chiricahua designation. Access-source links and draft seasonal assumptions are available in the app. Maps and optimization are schematic and heuristic.

Bundled third-party libraries: Leaflet 1.9.4, topojson-client, US Census-derived us-atlas geometry, and ExcelJS 4.4.0 (MIT). Their notices are in `vendor/`. The pinned ExcelJS browser bundle is loaded locally on the first XLSX export, without a CDN or external plan processing. SheetJS Community Edition 0.20.3 is retained only for independent export regression reads and its notice remains in `vendor/`.

XLSX exports contain an overview, chronological allocation itinerary, sourced park guide, travel details and action checklist. JSON remains the restorable input backup. Park experiences are editorial options researched from official NPS sources, not assigned activities. Generate synthetic review workbooks with `node scripts/sample-itineraries.mjs`; see `ITINERARY_INTEGRATION.md` for adapter assumptions and validation.

## Compare trips and review access

After calculating a route, expand **Core access needs review** to see modeled restrictions on its actual exploration dates, including shared arrival and departure mornings. Calendar marks affected dates without changing activity colors. CSV notes and the XLSX checklist use the same review. Monthly highlights guidance, published recurring visitor closures and unknown service availability remain separate. This is saved research, not live conditions; the review does not change route scoring or user overrides.

Use **Compare** to save up to eight named alternatives, with a separate recovery copy of the previous active trip. Compare days, estimated driving, seasonal quality, access flags and fixed-date conflicts. Saved reports include the displayed departure-month result. Viewing or exporting one leaves the active plan in place; **Restore inputs** preserves the previous active trip before replacing inputs and requires recalculation. Older results are labeled after application/data updates. JSON backups restore inputs; XLSX/CSV remain reports. Alternatives stay in this browser; export JSON backups for use elsewhere.

Calendar supports arrow-key date navigation, Home/End week edges and Page Up/Down month changes. **Next access concern** jumps between distinct flagged periods. Long route searches can be stopped with **Cancel calculation** without changing saved inputs or alternatives. Compare also expands the input differences behind each alternative's totals.

## Place rest between visits

Expand **Place rest days** below the map to assign whole days after selected destinations. These days come from the existing reserve: placed + unplaced always equals the total reserve. Deselecting a stop preserves its placement without using the active reserve; over-allocation must be resolved explicitly. Recalculate after edits. The scheduler finishes immediate return access transfers before resting at an unspecified nearby base/gateway, and preserves requested exploration days. A rest block prevents departure-morning sharing across that block, so moving reserve may change total time, later seasons, waits, appointments and regional service-window feasibility. Calendar, CSV/XLSX, JSON backups and Compare retain the placement and its accounting. Accommodation and bookings remain unassigned.

## Set park arrival dates

Open a national park’s details and expand **First exploration dates**. Set an earliest date, a latest date, or the same date in both fields for an exact arrival. Include the travel year. The constraint applies to the first exploration, including sightseeing shared with an arrival drive; personal-stop appointments still refer to their first full day. Deselecting a park preserves its dates without constraining the active route. Use **Clear arrival window** to remove them.

Recalculate after edits. Earlier arrivals can wait at a gateway; regional trips shift their whole excursion together. Date waiting remains separate from closures, service windows, rest and personal appointments. A missed latest date is flagged on the route and Calendar, with **Next arrival-date conflict** to review it. The search keeps all requested exploration and does not prove that no feasible itinerary exists. Check or revise the route and constraints before booking. Compare, JSON backups and CSV/XLSX reports retain the requested and calculated dates.

Calendar’s **Next waiting period** shortcut jumps to the start of each arrival, closure, transport or personal-appointment wait, including adjacent waits with different causes. It wraps to the first waiting period after the last.

## Choose a signature outing

Open a national park in Explore, then expand **Signature outings**. Each option shows what to see, where to start, an editorial exploration allowance and an official source for access checks. The catalog covers all 64 parks. Budget the approach to the park and regional transfers separately.

**Save outing** keeps the current visit length and route. **Set visit to …** applies a whole-day allowance as an explicit edit. Recalculate after updating the length of a selected stop. The outing remains saved if you clear the park from the trip or change its duration. Calendar, Prepare, Compare and itinerary reports use the saved focus. JSON backups restore the choice.

In the Places shortlist, **Most visited · 2025** orders the ten busiest national parks by NPS recreation visits. **Hidden gems** features eight editorial picks with fewer than 550,000 visits in the same year. Both groups include extra outing choices and access notes. [NPS annual visitation abstract](https://irma.nps.gov/DataStore/DownloadFile/759491)

After saving your main outing, choose **Save as Plan B** on a different card. **Use Plan B** swaps the choices while keeping your current visit length. Check the starting point before switching districts. When you change the main outing independently, review its fallback before using it. The backup, saved alternatives, CSV and workbook identify Plan B as a contingency.

## Track preparation

Use **Prepare** to record research and arrangements for selected parks and whole-trip logistics. Each topic has **Not checked**, **Researched**, **Ready to book**, **Booked**, or **Not needed** status, optional notes and a checked date you enter. Open the research link or park details for published release rounds, exceptions and sources. Programs are research prompts for your travel year; no future deadline or availability is inferred.

Saving a record keeps the calculated route. After recalculation, a changed exploration/departure date flags the record for review while retaining its status; save again after reviewing the new date. Reloading without a calculated route does not invent a date change. **Needs attention** includes records with changed dates. Deselecting a park retains its inactive records. **Reset record** clears that topic's status, notes and checked date.

Preparation is browser-local and travels with JSON backups and saved alternatives. Saved reports retain their preparation topics; their own exports use the saved records. XLSX Checklist and CSV notes include user statuses and notes. These records do not establish verified bookings or suppress scheduling/access conflicts. Export JSON for a portable backup.

## Discover stops Along the Way

After calculating a route, open **Along the Way** to browse other mainland NPS sites along it. Set **Maximum extra driving per stop** in minutes, search names/states, filter monuments, historic places or scenic sites, and sort by added driving or driving plus visit time. The saved limit also appears in Trip settings. It measures the estimated extra drive to leave and rejoin a displayed route leg, including home return; an open finish can move. It is a discovery filter, not a permanent route-order constraint or verified road-routing promise.

**All site profiles** also works before calculating a route. Search places and outing descriptions, compare fast/slow allowances, set a maximum allowance in hours, and filter by inventory state, logistics or existing selections. The guide includes all 334 reviewed records, with non-public/administrative entries clearly marked; the candidate filter excludes those two records. Comparison filters keep the trip preset and explicit overrides unchanged. Open a profile to review or edit the actual visit. Hours use the trip's exploration-day setting; the state filter follows the retained inventory location rather than claiming every state traversed by a long corridor.

Each candidate starts with an editable family fast/slow allowance for the selected visit style. Your saved site overrides take precedence. **Preview schedule impact** inserts one stop while retaining the displayed order, departure month and regional gateways. It reports allocated-day changes, total date conflicts/days late, service conflicts and downstream visit-date changes. Preview keeps your active inputs untouched. **Add visit & recalculate** saves your chosen allowance and runs the full optimizer; its final order and dates can differ. Evaluate another stop against the updated route rather than adding independent detour estimates together.

Other NPS sites now accept **0.25-day increments** in Explore and location details, as well as this tab. A quarter day uses one quarter of your full exploration-day hours (two hours with the default eight). These are user timeboxes, not official minimum visit recommendations. Selected national parks and personal appointments keep their existing whole-day rules; saved whole-day site choices are retained.

Sites can share exploration with arrival/departure driving when enabled and when the activity budget fits. Two consecutive roadside sites of up to half an exploration day each can share a road date when the first visit finishes on arrival and the second drive and visit fit the remaining daily hours and driving limit. The date is counted once and both drives and visits appear in Calendar and reports. With sharing off or insufficient time, standalone calendar dates round up and unused capacity stays visible. The CSV column named Full destination days reports exploration equivalents, including fractions. Verify opening hours, entrances and any tour requirements.

## Family fast and slow estimates for other NPS sites

All 334 non-park sites have editorial family-tour estimates, shown in details and Along the Way. Comfortable Exploration uses slow estimates; Hit the Highlights uses fast estimates. Uniform park mode keeps slow site estimates. Explicit per-site day overrides always win; **Use route default for this site** removes only that site's duration override. Existing park presets and personal appointments retain their own rules.

All 334 retained non-park inventory records were reviewed individually on November 1, 2026. Each now describes a fast outing, what the slower outing adds, access/family caveats, and reviewed official or operator references. Activity-overview reviews are distinguished from selected access-detail checks. The exact durations remain editorial judgments, not official NPS minimums, measured impressiveness rankings, verified opening-hour fits or a complete future operating-rules audit. Long trails and parkways mean a chosen local segment; overlapping memorials and component units should not be counted twice. See the [audit methodology and limits](docs/site-stay-methodology.md).

Hohokam Pima is not open to the public, and National Capital Parks is an administrative umbrella rather than a single visitor destination. Neither is automatically suggested or added by circle selection; existing explicit selections remain with a warning. Boat, restricted-access, rough-road and child-tour caveats are shown before adopting a visit. Local boats and shuttles are not verified road or transport allocations. The inventory still reflects its retained boundary snapshot; it is not a current official NPS unit list. The Reagan Boyhood Home record links its visitor operator rather than implying NPS-run tours.

Selected other sites also appear in **Prepare**, with statuses and notes that do not alter the calculated route or silence source caveats. CSV, XLSX and Calendar retain those caveats, including visits fully shared with driving. New Compare snapshots freeze the research context; legacy saved reports identify missing archived reviews instead of silently acquiring current facts.

Calendar's **Next access concern** includes other-site boat, tour, vehicle and restricted-access cautions. These are planning prompts, not verified date-specific availability. Startup controls remain inactive until data and saved inputs are ready; a missing asset shows a reload/recovery message without clearing saved inputs.

Download [all 334 audited outing scopes and estimates](data/site-stays.csv), including caveats, review depth, references and source update dates. Hour columns assume an 8-hour exploration day; the app uses your chosen full-day hours. Examples: Dinosaur 1/2 days fast/slow; Chaco 0.5/1.5; Florissant 0.25/0.75; compact memorials 0.25/0.25. Edit the canonical `data/site-stay-audit.json`, then run `node scripts/build-site-stays.mjs` to regenerate the module and CSV; tests check that all three agree.

## Start and keep your own trip

New trip offers a blank selection or Utah, Washington, Appalachian and longer Southwest examples. Choose a Lower 48 start, exact departure date, available days, visit style and route priority. Examples are editable starting selections, not verified packages that fit those dates. Creating a trip preserves the previous active inputs/report in Compare recovery; export JSON for a separate backup. Existing visitors keep their saved settings. New visitors see setup on their first visit.

Saved on this device reports successful local persistence. Download backup always exports current JSON inputs, including unsaved edits. Saved trips opens the named Compare library. A best-effort comparison before active-plan writes and storage/focus checks pause stale-tab saving when another tab changes the plan; this is not a transactional multi-tab lock. Download unsaved inputs before loading the latest saved trip. Clearing site data or changing origin/browser can lose local plans; export/import JSON when moving to a new domain. No cloud sync or account was added.

Trip length review reports the last allocated date against available time and links to visit allowances, settings and saved alternatives. It never removes destinations or shortens visits automatically, and unassigned time does not establish access or bookings.

## Visitor-center starting points

Open a national park's details for a **Suggested first stop**, source-backed latitude/longitude and **View on Google Maps**. One editorial starting point is shown for each of the 64 retained parks, with 44 selected district/entrance alternatives collapsed underneath. Remote and outside-park centers are labeled. These are facility pins, not measured popularity rankings, verified parking entrances or changes to the optimizer's routing points. The full 64-row CSV is downloadable from each card. See docs/visitor-centers.md for review scope and updating instructions.
