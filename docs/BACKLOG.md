# Product / Engineering Backlog

Priority legend: P0 blocker, P1 next, P2 important, P3 later, HOLD intentional defer.

## P0 — Foundation

- [x] Supersede Godot/Windows runtime validation with CSD-021 mobile-first web architecture.
- [x] Establish React/TypeScript/Vite workspace and isolated deterministic simulation package.
- [x] Add installable offline-capable PWA shell and responsive mobile/desktop layout.
- [ ] Finalize pack schema validation beyond initial minimum.
- [ ] Implement canonical IDs and semantic pack versioning.
- [ ] Implement deterministic SimulationClock tests.
- [ ] Implement structured LifeEvent journal.
- [ ] Implement agent/continuity checks in CI where practical.
- [ ] Decide project source license before outside contributors are accepted.

## P0 — Region Builder spike

- [x] Define compact Pittsburgh prototype bounds for Brookline / Dormont / Beechview.
- [x] Download/record a compact approved 2026-08-10 OSM snapshot (not public runtime tiles).
- [ ] Build Pyrosm extraction: roads, buildings, natural/water, land use, POIs, boundaries.
- [ ] Add local/authoritative Pittsburgh neighborhood/municipality GIS evaluation.
- [ ] Evaluate Overture buildings/divisions/places as supplemental coverage.
- [x] Preserve source WGS84 coordinates and declare prototype projected CRS/routing origin.
- [ ] Generate travel graph.
- [ ] Acquire/test USGS elevation and generate terrain tile.
- [x] Render real road geometry in MapLibre from the local Region Pack snapshot.
- [x] Render real building footprints with lightweight web massing/style.
- [x] Generate attribution/source manifest.
- [ ] Add geometry/graph QA.

## P1 — Core gameplay prototype

- [x] Calendar/day planner/time acceleration.
- [x] Player character definition/state.
- [x] Character location + tap/click-to-travel.
- [x] Money ledger.
- [x] Housing/rent/bills.
- [x] Basic wellbeing/energy.
- [x] Food/basic shopping abstraction.
- [x] Employment system with 3 prototype jobs.
- [x] Commute/travel time as job cost.
- [x] Opportunity Director v0.
- [x] Relationship v0.
- [x] One recovery/support path.
- [x] Weekly Life Story recap.

## P1 — Creative path

- [ ] Skill/practice.
- [ ] Project/song object.
- [ ] Create/refine/package/release pipeline.
- [ ] Local performance/open-mic opportunity.
- [ ] Promotion choices.
- [ ] Audience/reputation response model.
- [ ] Revenue/expense reporting.

## P1 — Character differentiation

- [ ] Six aptitude model.
- [ ] Fictional preset character pack.
- [ ] Character creator minimum.
- [ ] Expression semantic states.
- [ ] Contextual/special interaction verbs.
- [ ] Signature/affinity item support.

## P2 — Employment/life depth

- [ ] Gig work.
- [ ] Shift events and employer relationships.
- [ ] Education/training.
- [ ] Roommates/households.
- [ ] Vehicles, fuel/maintenance/insurance abstraction.
- [ ] Debt/savings.
- [ ] More support programs.
- [ ] Social events/groups.

## P2 — Business

- [ ] Service side hustle.
- [ ] Formalization/startup costs.
- [ ] Pricing/capacity/demand.
- [ ] Marketing.
- [ ] Location/lease.
- [ ] Staff.
- [ ] Cash-flow/failure/recovery.
- [ ] Later: retail/inventory/food-specific depth.

## P2 — Pittsburgh content

- [ ] Broad Culture Pack taxonomy.
- [ ] Regional building Style Kits.
- [ ] Real transit snapshot/GTFS review.
- [ ] Weather profile.
- [ ] Events/festivals archetypes.
- [ ] Hero landmark policy/model pipeline.
- [ ] Factual real business policy pilot.

## P2 — Performance

- [ ] Chunk streaming.
- [ ] MultiMesh/instancing.
- [ ] HLOD/impostors.
- [ ] simulation LOD.
- [ ] route cache.
- [ ] save-state delta optimization.
- [ ] low/mid/high graphics presets.

## P3 — Region Studio

- [ ] Source download/import UI.
- [ ] MapLibre/PMTiles web/editor prototype.
- [ ] boundary/CRS config.
- [ ] source conflation UI.
- [ ] geometry QA viewer.
- [ ] style kit editor.
- [ ] build/sign pack.

## P3 — Era Packs

- [ ] Temporal schema.
- [ ] OpenHistoricalMap importer.
- [ ] feature-level license filter.
- [ ] historical confidence model.
- [ ] first nostalgic slice.

## P3 — Virality/community

- [ ] deterministic challenge seeds.
- [ ] Life Story cards.
- [ ] time-lapse/replay summary.
- [ ] “survive in my hometown” scenario templates.
- [ ] optional share-safe location redaction.

## HOLD — Creator/partner systems

- [ ] Creator provenance workflow UI.
- [ ] creator pack signature/approval gate.
- [ ] content rating/mature pack filters.
- [ ] first creator pilot.
- [ ] Joe canon corpus/approval only when ready.
- [ ] partner dashboard.
- [ ] partner event feed.

## HOLD — Long horizon

- [ ] multiplayer/co-op households/businesses.
- [ ] mobile/AR companion.
- [ ] live weather/events.
- [ ] mod marketplace.
- [ ] any blockchain/crypto experiment.
