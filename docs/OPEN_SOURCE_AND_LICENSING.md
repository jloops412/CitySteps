# Open Source, Data Licensing & Reuse Policy

## Project-source status

City Steps original source/assets currently have **no granted open-source license**. Public GitHub visibility alone does not authorize reuse. The owner can choose a project license later.

This file is engineering policy, not legal advice. Commercial release requires counsel review of geodata, real-person, trademark, music and partner rights.

## Reuse-before-rebuild rule

For every major subsystem, agents must search current mature projects first. Reuse may mean:

- direct dependency
- adapted code under compatible license
- external build tool
- file-format adoption
- algorithm/reference study

The goal is not maximum dependencies; it is minimum unnecessary reinvention.

## Default code-license policy

### Generally acceptable to evaluate/integrate

- MIT
- BSD-2-Clause / BSD-3-Clause
- Apache-2.0
- similarly permissive licenses after review

Retain notices/attributions and comply with license terms.

### Review required / reference-only by default

- GPL
- AGPL
- LGPL depending linkage/distribution
- MPL depending file modifications
- source-available/noncommercial licenses
- unknown/custom licenses

Do not copy code from incompatible repositories into City Steps even if the code is publicly visible.

## Known candidates (August 2026)

- Godot — MIT — approved engine direction
- Pyrosm — MIT — approved Region Builder candidate
- OSMnx — MIT — approved analysis/prototyping candidate
- OSM2World — MIT — evaluate offline OSM→3D generation/reference
- Valhalla — MIT — evaluate later for multimodal routing
- A/B Street — Apache-2.0 — transportation architecture/algorithm reference, selective reuse only if fit justifies integration
- PMTiles — BSD-3 — approved candidate for map tooling/distribution
- MapLibre GL JS — BSD-3 — approved candidate for Region Studio/web/debug maps
- Geodot plugin — GPLv3 — reference-only by default
- OpenTTD/OpenRCT2/Micropolis — strong copyleft — design/reference only by default

## OSM/ODbL boundary

OpenStreetMap data is ODbL. Produced Works and derivative databases have different obligations. Architecture deliberately separates OSM-derived geodata databases from proprietary game overlays/assets.

Never rely on vague “attribution is enough” assumptions. Before release, document what constitutes the distributed OSM-derived database, make required derivative database access available where applicable, and provide required attribution/license notice.

## OSM services

OSM data is open; OSMF public tile servers are limited shared services. Do not bulk-download/prefetch them or use them for offline Region Packs. Use extracts/self-hosted/authorized providers.

## Overture

Retain Overture release version and upstream source attribution. Current themes differ in license; buildings/divisions/transportation are ODbL, places contain multiple permissive sources, and addresses require source-specific review.

## Historical data

OpenHistoricalMap is CC0 by default but supports feature-specific licenses. Preserve those fields. Historical business facts and historical map graphics are different legal categories; do not assume an old image is free to copy.

## Assets

Every third-party font, texture, model, icon, sound, music track, animation, dataset and code dependency needs a recorded source/license.

Do not share or redistribute font files without license permission.

## Dependency manifest

`third_party/dependencies.json` is the machine-readable inventory. Update it in the same PR that introduces/removes a dependency.

## Geodata manifest

`third_party/geodata_sources.json` records potential and shipping data sources. A source cannot be marked `shipping` with an unknown license.

## Credits generation

Long-term CI/build tooling should generate in-game credits/notices from manifests so attribution is not a manual release-day task.

## SBOM

Before external alpha, generate an SPDX or CycloneDX software bill of materials for shipped code dependencies and maintain a parallel data-source bill of materials.
