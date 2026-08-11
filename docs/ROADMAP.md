# Roadmap

Roadmap principle: **prove fun before breadth; prove pack architecture before licensed creators; prove offline real-map pipeline before live services.**

## Phase 0 — Foundation (complete for v0.1)

Goals:

- canonical docs/decisions
- Godot project skeleton
- pack schemas
- Region Builder skeleton
- licensing/provenance inventory
- CI validation
- fictional-character-first policy
- mobile-first web/PWA architecture and deterministic TypeScript simulation boundary

Exit: agents can implement without re-litigating the game's identity.

## Phase 1 — Real Map Technical Spike (compact v0.1 slice shipping)

Area: small Brookline/Dormont/Beechview bounding region.

Build:

- acquire OSM PBF snapshot
- ingest roads/buildings/land use/water/POIs
- acquire/test terrain source
- projected/local coordinates
- GeoGraph and travel graph
- procedural road/building massing
- region/neighborhood/local camera LOD
- attribution manifest

v0.1 overlap: a compact, source-traceable road/building snapshot ships with the seven-day game so geography and the life loop can be tested together. Terrain, richer routing and the repeatable PBF pipeline remain Phase 1 work.

Exit: user can visually recognize the geography and tap/click a real route between known places.

Do **not** add broad life simulation or map breadth until the pipeline is repeatable via CLI. The narrowly scoped seven-day system is the deliberate exception approved by CSD-021.

## Phase 2 — Seven-Day Life Prototype (v0.1)

One fictional protagonist.

Minimum systems:

- clock/calendar/time controls
- apartment/housing
- money/rent/bills
- food/energy/wellbeing abstraction
- walking/transit/basic car travel
- 3 distinct jobs
- one relationship/friend
- one hobby
- deep-enough music/creative project path
- basic opportunities
- one recovery/support path
- Life Story journal/weekly recap

Exit: multiple testers independently tell interesting seven-day stories and want to continue.

## Phase 3 — Character Differentiation

- character creator baseline
- at least six fictional presets stressing different aptitudes
- expression system
- character-specific interaction verbs
- background/local/newcomer/returning starts
- items/equipment
- contextual reputation

Exit: testers can identify meaningful gameplay differences without seeing the character's name.

## Phase 4 — Simulation Depth

- richer relationships/social network
- education/training
- gig work
- creative release/promotion/audience systems
- side hustle → business progression
- household/roommate systems
- vehicle ownership/maintenance
- employment progression
- more recovery/failure branches

Exit: 30–60 game-day saves remain interesting.

## Phase 5 — Pittsburgh Vertical Slice

Expand to several distinct environments with strong data/visual quality. Do not immediately model all Allegheny County at local fidelity.

Add:

- richer neighborhoods/municipalities
- transit/commute diversity
- regional weather/seasons
- Culture Pack (broad Pittsburgh content, not stereotype-only)
- hero POIs
- events
- more business categories
- regional economic calibration

Exit: players recognize Pittsburgh and strategic location differences matter.

## Phase 6 — Region Studio & Pack Tooling

- GUI/web/editor tooling using MapLibre/PMTiles as appropriate
- boundary/source selection
- source conflation QA
- style-kit editing
- POI/hero curation
- pack validation/build
- attribution generation

Exit: adding Loudoun is primarily data/content work, not engine coding.

## Phase 7 — Era Pack Pilot

Build a limited historical Pittsburgh slice (exact era chosen by source availability, potentially 1990s).

- temporal records
- OpenHistoricalMap ingestion
- historical buildings/businesses where documented
- era economy/tech/transit/content
- provenance/confidence display tools

Exit: era changes gameplay, not just visuals.

## Phase 8 — First Real Creator Pilot

Only after provenance gates are implemented.

- rights agreement
- source corpus
- creator-specific AI policy
- approved expressions/dialogue/items/actions
- removable pack/save migration
- content rating filters

Joe Long is **not** the default first test unless owner and Joe explicitly decide the system is ready.

## Phase 9 — Pittsburgh Early Access

Broader region + polish:

- performance/HLOD
- save migrations
- robust tutorials
- challenge seeds
- share cards/recaps
- accessibility
- web distribution/PWA packaging and telemetry privacy; Steam packaging is optional later
- partner-ready business layer

## Phase 10 — Second Region: DMV / Loudoun

This is the architecture test.

If Loudoun requires Pittsburgh-specific core changes, the architecture failed. Fix abstractions rather than adding conditionals.

## Later

- creator campaigns
- partner real-world events
- optional native companion/AR features; the primary web client is already mobile-first
- community/mod packs
- multiplayer/shared households/businesses if single-player foundation remains strong
- additional countries and localization
- historical eras

## Explicitly deferred

- blockchain/crypto
- virtual-property marketplace
- full citywide traffic microsimulation
- massive multiplayer persistent world
- live-world dependency
- photorealistic digital twin
