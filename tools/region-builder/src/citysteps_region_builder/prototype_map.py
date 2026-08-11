"""Build the compact City Steps v0.1 map snapshot from an Overpass JSON export.

The runtime file is deliberately self-contained: no public map service is used by
the game. Source element IDs and attribution metadata remain attached to every
feature so the prototype can be reproduced and audited.
"""

from __future__ import annotations

import argparse
import json
from datetime import date
from pathlib import Path
from typing import Any


PROTOTYPE_BOUNDS = {
    "south": 40.389,
    "west": -80.038,
    "north": 40.410,
    "east": -80.005,
}


def _coordinates(element: dict[str, Any]) -> list[list[float]]:
    return [
        [round(float(point["lon"]), 6), round(float(point["lat"]), 6)]
        for point in element.get("geometry", [])
        if "lon" in point and "lat" in point
    ]


def build_snapshot(raw: dict[str, Any], snapshot_date: str) -> dict[str, Any]:
    features: list[dict[str, Any]] = []
    for element in raw.get("elements", []):
        tags = element.get("tags", {})
        coordinates = _coordinates(element)
        source_id = f"osm.way.{element.get('id')}"

        if "highway" in tags and len(coordinates) >= 2:
            features.append(
                {
                    "type": "Feature",
                    "id": source_id,
                    "properties": {
                        "source_id": source_id,
                        "layer": "road",
                        "class": tags.get("highway", "road"),
                        "name": tags.get("name", ""),
                    },
                    "geometry": {"type": "LineString", "coordinates": coordinates},
                }
            )
            continue

        if "building" in tags and len(coordinates) >= 4:
            if coordinates[0] != coordinates[-1]:
                coordinates.append(coordinates[0])
            features.append(
                {
                    "type": "Feature",
                    "id": source_id,
                    "properties": {
                        "source_id": source_id,
                        "layer": "building",
                        "class": tags.get("building", "yes"),
                    },
                    "geometry": {"type": "Polygon", "coordinates": [coordinates]},
                }
            )

    return {
        "type": "FeatureCollection",
        "citysteps": {
            "schema_version": 1,
            "region_id": "region.pittsburgh",
            "slice": "Brookline / Dormont / Beechview v0.1",
            "bounds": PROTOTYPE_BOUNDS,
            "source": "OpenStreetMap contributors",
            "source_snapshot_date": snapshot_date,
            "source_license": "ODbL-1.0",
            "attribution": "© OpenStreetMap contributors",
            "runtime_network_required": False,
        },
        "features": features,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="Overpass JSON export created from a reviewed bbox query")
    parser.add_argument("output", type=Path, help="Destination compact GeoJSON file")
    parser.add_argument("--snapshot-date", default=date.today().isoformat())
    args = parser.parse_args()

    raw = json.loads(args.input.read_text(encoding="utf-8"))
    snapshot = build_snapshot(raw, args.snapshot_date)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    roads = sum(feature["properties"]["layer"] == "road" for feature in snapshot["features"])
    buildings = len(snapshot["features"]) - roads
    print(f"Wrote {roads} roads and {buildings} building footprints to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
