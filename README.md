# City Steps

> **Working title — brand/trademark clearance still required.**
>
> **Product thesis:** a character-driven, non-combat life strategy game built from legitimate real-world geography.

City Steps turns real cities, towns, neighborhoods, roads, terrain, transit, buildings, businesses, culture, and history into a playable life simulation. The first flagship Region Pack is Pittsburgh / Southwestern Pennsylvania, but **no core system may depend on Pittsburgh**. The same engine must eventually support Loudoun County / the DMV and places anywhere in the world.

## Start here

Agents and contributors must read, in order:

1. [`AGENTS.md`](AGENTS.md)
2. [`docs/HANDOFF.md`](docs/HANDOFF.md)
3. [`docs/GAME_BIBLE.md`](docs/GAME_BIBLE.md)
4. [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
5. [`docs/GEOSPATIAL_AND_REGION_PIPELINE.md`](docs/GEOSPATIAL_AND_REGION_PIPELINE.md)
6. [`docs/SIMULATION_SYSTEMS.md`](docs/SIMULATION_SYSTEMS.md)
7. [`docs/CHARACTERS_AND_CONTENT_PACKS.md`](docs/CHARACTERS_AND_CONTENT_PACKS.md)
8. [`docs/REAL_PEOPLE_CREATOR_POLICY.md`](docs/REAL_PEOPLE_CREATOR_POLICY.md)
9. [`docs/ROADMAP.md`](docs/ROADMAP.md)
10. [`docs/BACKLOG.md`](docs/BACKLOG.md)
11. [`docs/DECISION_LOG.md`](docs/DECISION_LOG.md)

## Non-negotiable guardrails

- **Real geography is foundational.** Do not invent Pittsburgh streets/municipalities when authoritative/open data exists.
- **The game is non-combat.** Real-world conflict may exist as simulation/events, but there is no player combat loop, weapons progression, enemies, or territory warfare.
- **Fictional/default characters first.** Joe Long, Don, Deb, Doug, Glen, Fungi Flows, other creators, public figures, and licensed characters are later content packs/campaigns.
- **No invented real-person lore.** Creator content must be sourced, rights-cleared, provenance-tracked, and explicitly approved according to policy.
- **No Pittsburgh-specific logic in Core.** Pittsburgh is a Region/Culture/Era/Content pack.
- **Reuse before rebuild.** Search mature open-source libraries/repositories before implementing major infrastructure; verify licensing first and record the decision.
- **Do not depend on OpenStreetMap public tile/API services at runtime.** Ingest licensed geodata offline into versioned Region Packs and render City Steps' own game world.
- **No crypto dependency.** Property, money, items, saves, and progression must work as ordinary game systems. Blockchain is not part of the current product plan.
- **No speculative virtual-land economy.** Housing/property is a life/economic simulation mechanic, not an investment token market.
- **The base game must be fun without partners, creators, live events, or licensed brands.**

## Technology direction

- **Primary client:** mobile-first React + TypeScript + Vite progressive web app; responsive desktop layout from the same interaction hierarchy.
- **Map runtime:** MapLibre GL JS rendering City Steps-hosted/versioned Region Pack assets with no public tile/API dependency during play.
- **Gameplay/simulation:** deterministic, data-driven pure TypeScript package, isolated from React and rendering.
- **Persistence:** local-first browser saves for v0.1; cloud services remain optional future infrastructure.
- **Geodata build tooling:** Python, Pyrosm, OSMnx, GeoPandas/Shapely/PyProj and related permissively licensed tools.
- **Real-world data:** OpenStreetMap plus reviewed supplemental sources such as Overture Maps, authoritative local GIS, USGS, Census, GTFS, and OpenHistoricalMap.
- **World delivery:** versioned offline Region Packs; raw world-scale geodata does not belong in Git.

## First playable goal

Build a **small but geographically real Pittsburgh slice** around Brookline / Dormont / Beechview with one fictional protagonist and enough systems to play seven in-game days:

- time/calendar
- housing and rent
- money/bills
- food/energy/wellbeing at strategy-level granularity
- walking/transit/car travel
- 3 jobs
- 1 hobby
- a meaningful creative/music path
- relationships
- opportunities/events
- basic business/side-hustle path
- visible real streets/terrain/building footprints
- Life Story recap

**Success criterion:** from a mobile or desktop browser, after seven game-days a player can tell an interesting unscripted story about what happened. Do not expand the map until that is true.

## Run the playable web build

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev
```

The app is an installable PWA and uses a compact bundled map snapshot. Normal gameplay makes no live map requests.

## Project source licensing

No open-source license has been granted for City Steps' original source/content yet. Public visibility on GitHub does **not** grant reuse rights. Third-party code and data retain their own licenses and attribution requirements. See [`docs/OPEN_SOURCE_AND_LICENSING.md`](docs/OPEN_SOURCE_AND_LICENSING.md).
