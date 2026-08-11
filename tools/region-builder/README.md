# City Steps Region Builder

Offline build tool that converts open/authorized geospatial snapshots into City Steps Region Packs.

## Why offline

The game must not parse planet-scale raw PBFs or depend on community tile servers during normal play. Region Builder does expensive GIS work ahead of time and emits versioned, attributed, game-native data.

## Intended pipeline

```text
region config
  ↓
source acquisition / snapshot manifest
  ↓
PBF + Overture + GIS + terrain + GTFS readers
  ↓
normalize/reproject
  ↓
conflate + preserve source IDs
  ↓
GeoAreas + places + travel graph + terrain + building records
  ↓
chunk/LOD/procedural bake
  ↓
QA
  ↓
Region Pack + attribution
```

## Development rules

- never download OSM public map tiles for Region Packs;
- never scrape Google Maps/Street View;
- every source needs license/terms metadata before shipping;
- raw/large geodata lives outside Git;
- build output is reproducible from a source manifest where source access permits;
- keep ODbL-derived database layers separable from proprietary game overlays.

## Early commands

The initial CLI is only scaffolding. Next agent should implement:

```bash
citysteps-region init pittsburgh-prototype
citysteps-region inspect-sources pittsburgh-prototype
citysteps-region ingest-osm pittsburgh-prototype path/to/extract.osm.pbf
citysteps-region build-graph pittsburgh-prototype
citysteps-region build-terrain pittsburgh-prototype
citysteps-region qa pittsburgh-prototype
citysteps-region pack pittsburgh-prototype
```

Prefer adding focused commands that generate inspectable intermediate artifacts over one opaque “do everything” function.
