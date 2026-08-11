from __future__ import annotations

import argparse
import json
from pathlib import Path


def _init_region(args: argparse.Namespace) -> int:
    target = Path(args.directory or args.region_id)
    target.mkdir(parents=True, exist_ok=True)
    config_path = target / "region-build.json"
    if config_path.exists() and not args.force:
        raise SystemExit(f"Refusing to overwrite {config_path}; pass --force to replace it.")

    payload = {
        "schema_version": 1,
        "region_id": args.region_id,
        "source_crs": "EPSG:4326",
        "projected_crs": None,
        "bounds": None,
        "sources": [],
        "notes": "Configure bounds/CRS and reviewed source snapshots before ingestion.",
    }
    config_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(config_path)
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="citysteps-region")
    sub = parser.add_subparsers(dest="command", required=True)

    init = sub.add_parser("init", help="Create a Region Builder configuration skeleton.")
    init.add_argument("region_id")
    init.add_argument("--directory")
    init.add_argument("--force", action="store_true")
    init.set_defaults(func=_init_region)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
