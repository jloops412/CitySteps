# City Steps — Agent Operating Rules

This file is mandatory continuity context for every coding/design agent.

## 1. Read before changing anything

Read `docs/HANDOFF.md`, `docs/DECISION_LOG.md`, `docs/BACKLOG.md`, and the domain spec relevant to your task. Do not silently redesign settled fundamentals.

## 2. Preserve the core product

City Steps is a **non-combat, character-driven life strategy simulation built from real geography**. It is not GTA, not SimCity with an invisible mayor, not an Upland clone, not a crypto property game, and not a Pittsburgh stereotype game.

## 3. Reuse-before-rebuild is mandatory

Before implementing a substantial subsystem (mapping, routing, terrain, procedural buildings, traffic, save serialization, UI framework, simulation scheduler, etc.):

1. Search current open-source libraries/repositories and official docs.
2. Prefer mature MIT/BSD/Apache components when they fit.
3. Check maintenance status and license compatibility.
4. Record candidates and the decision in `docs/RESEARCH_CATALOG.md`.
5. Record any new shipped dependency/source in `third_party/dependencies.json` or `third_party/geodata_sources.json`.

GPL/AGPL or other strong-copyleft code is **reference-only by default** unless the owner explicitly changes the licensing strategy and approves integration after legal review.

## 4. Real-person safety and provenance

Do not create, infer, improvise, paraphrase-as-canon, clone a voice, or generate new dialogue/behavior for a real creator or their established characters unless the content passes `docs/REAL_PEOPLE_CREATOR_POLICY.md`.

Joe Long and his characters are intentionally **not Wave 1**. Their eventual pack must be canon/source-backed and Joe-approved. Respect creator-specific AI restrictions. A character pack may declare generative AI prohibited.

## 5. Geography rules

- Core code uses generic `GeoArea` / `Place` / graph concepts, never assumptions such as `City -> Neighborhood`.
- Region source coordinates remain traceable to WGS84/source IDs.
- Runtime rendering uses region-local meter coordinates/chunks and floating-origin strategies where necessary.
- Do not scrape Google Maps/Street View or other prohibited/proprietary map assets.
- Do not use OSM public tiles as the game's runtime backend.
- Maintain attribution/source manifests.

## 6. Pack-first modularity

New regions, eras, characters, creators, businesses, campaigns, culture, and events should normally be **data/content packs**, not new hard-coded branches in Core.

Avoid code such as `if region == "pittsburgh"` or `if character == "joe"`. Extend schemas/components instead.

## 7. Simulation rules

- Simulation must be deterministic where practical from a saved seed/state.
- Use simulation level-of-detail: individual agents near/important to the player; cohorts/aggregates farther away.
- Ordinary jobs and chores should time-compress; do not make realism tedious.
- The primary strategic pressures are time, money, energy/wellbeing, mobility, relationships, and opportunity cost.
- Failure should usually create new stories rather than a hard game-over.

## 8. UI/UX rules

- Map-first, readable, modern city-sim presentation.
- Avoid voxel/Minecraft aesthetics and photorealistic digital-twin ambitions.
- Support regional, neighborhood, and local interaction views.
- Time controls must include pause and acceleration.
- Keep important decisions visible; do not bury actions in nested menus.
- Accessibility is part of the design, not a final polish task.

## 9. GitHub continuity

Every meaningful PR should update as appropriate:

- `docs/BACKLOG.md`
- `docs/DECISION_LOG.md` for new durable decisions
- `docs/RESEARCH_CATALOG.md` for evaluated dependencies/repos/data sources
- source/attribution manifests when applicable

Do not create parallel competing architectures without documenting why.

## 10. Scope discipline

Do not build all Pittsburgh first. Prove the seven-day vertical slice. Deep universal systems beat hundreds of shallow bespoke systems.

## Shared engineering workflow

Read [docs/engineering-workflow.md](docs/engineering-workflow.md) for bounded implementation, risk-scaled verification, branch coordination and release evidence. Existing project-specific requirements and release gates above remain controlling. Do not treat this workflow as authorization to build or deploy outside the current issue.
