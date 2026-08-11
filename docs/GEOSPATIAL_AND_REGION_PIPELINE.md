# Geospatial Architecture & Region Builder

## Goal

City Steps must depict legitimate real places without becoming a raw map application. Geodata is **build input**, not the final UI.

```text
Open / authorized sources
        ↓
Region Builder
        ↓
normalize + conflate + simplify + attribute
        ↓
GeoGraph + travel graph + terrain + building/POI records
        ↓
procedural/style generation + runtime chunking
        ↓
versioned Region Pack
        ↓
City Steps renderer + simulation
```

## 1. Source priority

A region may use multiple sources; trust is field-specific.

Recommended U.S. order:

1. authoritative local/state GIS where license permits
2. OpenStreetMap
3. Overture Maps
4. USGS terrain/elevation/hydrography
5. U.S. Census geography/statistics
6. transit agency GTFS
7. Mapfolk-authored/City-Steps-authored corrections and gameplay metadata
8. OpenHistoricalMap/historical public-domain sources for Era Packs

Never assume a single source is best for every layer.

## 2. OpenStreetMap policy

OSM database data is licensed under ODbL and can be used commercially with attribution/share-alike obligations for qualifying derivative databases.

**Do not use `tile.openstreetmap.org` or OSMF vector tiles as the production/offline game backend.** OSMF public tile services prohibit bulk/offline prefetching and provide no production SLA.

Preferred workflow: obtain `.osm.pbf` regional extracts or other properly licensed data, process offline, then ship self-rendered world assets/data with correct attribution.

### Compliance-oriented separation

Keep these logically separable:

- `open_geodata/` — OSM/ODbL-derived database layers and required source metadata
- `game_overlay/` — proprietary simulation parameters, fictional occupants, quests, authored culture, art assets
- `generated_visuals/` — rendered/baked Produced Works with attribution metadata

This separation makes ODbL obligations easier to reason about and prevents accidental leakage of proprietary content into a share-alike geodatabase. Legal review is required before commercial release.

## 3. Overture Maps

Use Overture selectively, not blindly.

As of the June 2026 releases:

- buildings: ODbL theme
- divisions: ODbL
- transportation: ODbL
- places: mixed permissive upstreams such as CDLA Permissive, Apache-2.0, CC0
- addresses: alpha and many source-specific terms/attributions

Region Builder must retain Overture `sources`/GERS IDs and release version so attribution can be regenerated.

## 4. Historical data

OpenHistoricalMap is a preferred candidate for Era Packs because its data is CC0/public-domain by default, with individual features able to declare different licenses. Region Builder must inspect feature-level `license=*`/source metadata rather than assume every record is CC0.

Other historical sources require per-dataset review. Do not trace/copy copyrighted historical maps without permission.

## 5. Terrain

For U.S. regions, USGS 3DEP is a preferred public-data source for real elevation. Terrain pipeline:

1. obtain appropriate DEM/elevation tiles;
2. reproject into region coordinates;
3. clip and stitch;
4. create multi-resolution height tiles;
5. derive slopes/normals and optional gameplay grade metrics;
6. bake simplified region mesh + local high-detail tiles.

Topography affects travel time, cycling/walking effort, views, building placement, and visual authenticity.

## 6. Buildings

Building source record should include where available:

- footprint
- height or levels
- building/use tags
- roof shape/material hints
- address/place linkage
- source IDs
- temporal validity

Generation tiers:

### Tier C — Procedural massing

Most buildings. Real footprint + inferred height/use + regional style kit.

### Tier B — Regional archetype

Rowhouses, detached homes, storefronts, industrial structures, etc. Use local procedural kits.

### Tier A — Hero POI

Custom/curated model for important landmarks or approved partner locations.

Do not hand-model entire cities.

## 7. Roads and travel graph

Normalize source ways/segments into a graph with:

- nodes/intersections
- directed edges
- mode permissions
- length
- estimated speed
- grade
- surface/class
- turn restrictions where available
- transit links/stops

Keep visual road geometry separate from routing topology.

## 8. Transit

GTFS is the standard input format, but each agency feed has its own data terms. Store feed publisher, URL, feed date/version, and license/terms.

At runtime, a full exact timetable is optional. Region Builder can derive representative weekday/weekend schedules/frequencies for a stable game era while retaining the source snapshot.

## 9. Boundaries

Use flexible `GeoArea` types. Pittsburgh neighborhoods, boroughs, townships, independent cities, census areas, Loudoun communities, DC wards, and international divisions do not fit one rigid hierarchy.

Do not invent neighborhood boundaries solely because a map UI wants a polygon; represent colloquial/local areas with confidence and source metadata when official geometry does not exist.

## 10. POIs/businesses

Never scrape Google Maps, Google Street View, or other prohibited sources.

POI ingestion records factual fields and provenance. Logos, brand artwork, interiors, product imagery, and promotional copy require separate rights.

Initial prototype can use real geometry/streets with fictionalized business occupants to keep legal/content scope small.

## 11. Region Pack logical layout

```text
region-pack/
├── manifest.json
├── attribution.json
├── open_geodata/
│   ├── geoareas.*
│   ├── places.*
│   ├── travel_graph.*
│   └── source_manifest.json
├── terrain/
├── chunks/
├── generated_visuals/
├── game_overlay/
│   ├── economy.json
│   ├── culture.json
│   └── opportunities.json
└── indexes/
```

Exact binary formats may evolve. Logical separation is the contract.

## 12. Region build stages

1. Define boundary and region origin/CRS.
2. Acquire snapshots, never uncontrolled live dependencies.
3. Validate licenses/source terms.
4. Normalize geometry and IDs.
5. Conflate sources using explicit priority rules.
6. Build GeoAreas/containment/adjacency.
7. Build travel graph.
8. Process terrain.
9. Process buildings and land use.
10. Process POIs/transit.
11. Chunk and generate LOD.
12. Bake procedural visual assets where useful.
13. Generate attribution/source manifest.
14. Run geospatial QA.
15. Package/version/hash Region Pack.

## 13. Geospatial QA

Automated checks should detect:

- invalid/self-intersecting geometry
- orphan graph edges
- disconnected travel components
- absurd building heights
- roads through water where not bridges/tunnels
- duplicate POIs
- missing source/license metadata
- CRS/unit mismatch
- chunk edge seams
- route-time outliers

Visual spot checks compare against legitimate references but must not copy proprietary imagery.

## 14. Candidate tools

Preferred/evaluate:

- Pyrosm (MIT) — PBF reading/extraction; actively updated in 2026
- OSMnx (MIT) — network analysis/prototyping
- OSM2World (MIT) — evaluate for offline OSM→3D/glTF acceleration and interpretation patterns
- Valhalla (MIT) — evaluate later for production multimodal routing
- PMTiles (BSD-3) + MapLibre GL JS (BSD-3) — Region Studio/debug/web companion, not necessarily in-game renderer
- A/B Street (Apache-2.0) — transportation simulation/import architecture reference and possible selectively reusable algorithms

Reference-only by default:

- Geodot plugin — GPLv3, creates licensing risk for a proprietary commercial distribution
- OpenTTD/OpenRCT2/Micropolis and similar GPL projects — design/architecture research only unless licensing strategy changes

All final dependency decisions must be recorded in `docs/RESEARCH_CATALOG.md` and `third_party/` manifests.
