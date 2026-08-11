# Architecture

## 1. Principle

**Ground, Life, Stories** are separate layers.

- **Ground:** geospatial reality — roads, terrain, parcels/footprints, boundaries, transit, POIs.
- **Life:** universal simulation — time, money, people, jobs, housing, movement, skills, relationships, businesses, opportunities.
- **Stories:** authored variation — campaigns, characters, creator canon, culture, eras, partner content, special events.

No layer should own responsibilities belonging to another.

## 2. Runtime modules

```text
Web client (React + TypeScript PWA)
├── Presentation
│   ├── MapLibre region/neighborhood/local views
│   ├── character portraits/expressions
│   └── responsive touch/keyboard UI and audio
├── Simulation package (framework-independent TypeScript)
│   ├── clock/calendar
│   ├── people/households
│   ├── economy
│   ├── needs/wellbeing
│   ├── jobs/education
│   ├── hobbies/creative careers
│   ├── business
│   ├── relationships/reputation
│   ├── opportunities/events
│   └── deterministic scheduler
├── Region Runtime
│   ├── GeoGraph
│   ├── travel graph
│   ├── GeoJSON/PMTiles chunks/LOD
│   ├── terrain/building assets
│   └── place/entity indexes
├── Content Runtime
│   ├── Pack registry
│   ├── definitions
│   ├── conditions/effects
│   ├── localization
│   └── rights/provenance gates
└── Browser save / optional telemetry boundary / replay journal
```

## 3. Runtime choice

Use a mobile-first **React + TypeScript + Vite PWA** for the primary client. MapLibre GL JS renders versioned Region Pack data that City Steps ships itself. The same interaction hierarchy responsively expands into desktop side rails instead of maintaining a separate desktop product.

Simulation code is a pure TypeScript package with explicit immutable state transitions and no React, DOM or MapLibre dependency. Profile before introducing native/WASM hotspots. The former Godot skeleton is historical scaffolding after CSD-021, not an authoritative second runtime.

## 4. Determinism

- Central simulation time in integer minutes/ticks.
- Persist a master random seed plus subsystem streams or deterministic event IDs.
- Do not use rendering frame rate as simulation time.
- Keep wall-clock/live-data features outside deterministic base simulation.
- Log important commands/events so bugs and shareable scenarios can be reproduced.

## 5. Data-oriented content

Do not use deep inheritance such as `JoeCharacter extends PittsburghCharacter extends Human`.

Prefer entity definitions composed from:

- IDs
- tags
- stat blocks
- components
- relationships
- activity definitions
- conditions
- effects
- content references

Content packs should be declarative. Arbitrary executable scripts in untrusted/mod packs are not allowed by default.

## 6. Pack types

- `region`
- `era`
- `culture`
- `character`
- `creator`
- `campaign`
- `business_partner`
- `event`
- `cosmetic`

Packs declare dependencies and schema versions.

## 7. Geography abstraction

Do **not** enforce `Country > State > County > City > Neighborhood`. Geography differs worldwide.

Use a graph:

```text
GeoArea
- id
- type
- names/localized names
- geometry reference
- parents[]
- children[]
- adjacent[]
- tags[]
- source/provenance
```

A `Place` is an address/POI/building/venue/stop/etc. that can belong to one or more GeoAreas.

## 8. Coordinate architecture

Authoritative source coordinates remain geographic (WGS84/source CRS). Web map presentation consumes WGS84 pack assets; derived routing and simulation costs use meters.

For each Region Pack:

1. choose a suitable projected CRS or local tangent-plane strategy;
2. preserve source lat/lon and source IDs;
3. transform to meter coordinates during build;
4. subtract a region/chunk origin;
5. emit web-runtime GeoJSON/PMTiles plus projected routing metadata;
6. retain source IDs and transforms so later renderers can use chunk-local/floating origins where needed.

## 9. World LOD

### Region view

Simplified terrain/water/roads/building masses, aggregate activity/traffic heat, labels.

### Neighborhood view

Chunked roads, procedural building shells, vehicles/people represented with medium detail, places/events visible.

### Local view

Selected cells receive detailed geometry, characters, props, pathing, interactions, and hero POIs.

### Interiors

Separate instanced scenes for gameplay-significant interiors rather than modeling every building inside.

## 10. Simulation LOD

Every simulated entity has an importance/LOD policy.

- `FULL`: active character, close relationships, nearby interactive NPCs.
- `SCHEDULED`: lightweight named agents with calendars/relationships but no per-frame body.
- `COHORT`: grouped population/jobs/customers/demand.
- `STATISTICAL`: remote regional aggregates.

Transitions must preserve economic/social totals and important individual state.

## 11. Routing architecture

Prototype routing can use a prebuilt network graph and shortest-path/cost functions. Store reusable origin/destination route caches.

Do not start with citywide microscopic traffic. Add progressively:

1. static/free-flow travel times;
2. time-of-day congestion modifiers;
3. incident/event modifiers;
4. demand-based corridor congestion;
5. optional local visible traffic simulation for presentation;
6. only consider full microsimulation if profiling and fun require it.

Valhalla is a future candidate for multimodal routing; do not introduce its operational complexity before basic graph routing proves inadequate.

## 12. Save compatibility

Save files contain:

- save schema version
- game build version
- installed pack IDs/versions
- Region/Era versions
- deterministic seed/state
- entity deltas, not duplicated immutable definitions where practical

Pack upgrades need migration hooks. Never silently invalidate long saves.

## 13. Live data separation

Weather/live events/partner feeds, if added later, must enter through a `LiveOverlay` boundary. The offline/base game remains fully playable without external APIs.

Live overlays are cached, optional, privacy-conscious, and not part of deterministic challenge seeds unless snapshotted. The v0.1 service worker caches only City Steps-owned build assets; it does not cache or prefetch public map services.

## 14. Multiplayer

Architect stable entity IDs and command/event state with multiplayer in mind, but **single-player ships first**. Do not make network synchronization a Wave 1 blocker.
