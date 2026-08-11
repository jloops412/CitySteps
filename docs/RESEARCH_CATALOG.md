# Reuse / Research Catalog

Agents: update this before writing major infrastructure. Verify upstream status and license at time of adoption.

| Candidate | Purpose | License | Current disposition | Notes |
|---|---|---:|---|---|
| Godot 4.7.x | Game engine | MIT | **Adopt** | 4.7 stable released June 2026; 4.7.1 maintenance release available July 2026. Commercial games can use own license with Godot notice. |
| Pyrosm | Read/process `.osm.pbf` | MIT | **Adopt for Region Builder** | v0.12.0 July 2026; actively improved, including streaming/out-of-core and graph work. |
| OSMnx | OSM network/amenity analysis | MIT | **Adopt/evaluate** | Excellent prototyping/QA/network analysis. Avoid relying on public Overpass for production bulk builds; prefer local extracts. |
| OSM2World | OSM → 3D/glTF | MIT | **Evaluate** | Potential major acceleration for interpretation/procedural geometry; likely customize or use as offline reference rather than default art output. |
| Valhalla | Multimodal routing | MIT | **Evaluate later** | Strong offline/regional routing; operational complexity not justified for MVP if simple graph routing works. |
| A/B Street | Real-map transport simulation | Apache-2.0 | **Reference / selective reuse** | Very relevant architecture and traffic simulation. 2025 project evolved into related planning tools. Avoid wholesale integration until need proven. |
| PMTiles | Single-file tiled map archives | BSD-3 | **Adopt candidate** | Excellent for Region Studio/debug/web/static distribution. |
| MapLibre GL JS | Interactive web vector maps | BSD-3 | **Adopt candidate** | Region Studio/admin/web companion; not necessarily Godot runtime renderer. |
| Protomaps basemap tooling | OSM vector basemap build | mixed code/data obligations | **Evaluate tooling** | Useful PMTiles pipeline patterns; retain OSM Produced Work attribution. |
| Geodot Godot plugin | Runtime GDAL/geodata loading | GPL-3.0 | **Reference only** | Useful ideas, but GPLv3 is incompatible with default proprietary/commercial direction unless licensing strategy changes. |
| OpenTTD | Tycoon simulation | GPL | **Design reference only** | Do not copy code. |
| OpenRCT2 | Tycoon simulation | GPL | **Design reference only** | Do not copy code. |
| Micropolis | City simulation | GPL | **Design reference only** | Do not copy code. |
| OpenHistoricalMap | Historical geodata | CC0 default + per-feature exceptions | **Adopt candidate for Era Packs** | Preserve feature-level license/source. |
| Overture Maps | buildings/divisions/places/transport | theme/source dependent | **Adopt selectively** | Buildings/divisions/transportation ODbL; places permissive mix; addresses alpha and source-specific. |

## Required evaluation template

When adding a candidate, record:

- problem to solve
- upstream URL
- version/commit/date checked
- maintenance activity
- license/SPDX
- transitive/native dependencies
- platform support
- performance/size implications
- adoption type: dependency / adapted code / external tool / algorithm reference / rejected
- reason
- attribution obligations

## Research priorities

1. Godot-native chunk/HLOD patterns for procedurally generated cities.
2. OSM2World export/custom-style feasibility for City Steps building/road pipeline.
3. Efficient local routing implementation before committing to Valhalla.
4. USGS 3DEP ingestion/terrain tiling tools.
5. Pittsburgh/Allegheny authoritative GIS licenses/coverage.
6. Port Authority / Pittsburgh Regional Transit GTFS terms and snapshot workflow.
7. Loudoun/Fairfax/DC GIS variation to validate GeoGraph early.
8. OpenHistoricalMap Pittsburgh 1990s coverage.
