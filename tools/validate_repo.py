from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

REQUIRED_FILES = [
    "AGENTS.md",
    "docs/HANDOFF.md",
    "docs/GAME_BIBLE.md",
    "docs/ARCHITECTURE.md",
    "docs/GEOSPATIAL_AND_REGION_PIPELINE.md",
    "docs/REAL_PEOPLE_CREATOR_POLICY.md",
    "docs/DECISION_LOG.md",
    "docs/BACKLOG.md",
    "third_party/dependencies.json",
    "third_party/geodata_sources.json",
]


def load_json(path: Path) -> object:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001 - CLI validation should report all parsing failures clearly.
        raise ValueError(f"Invalid JSON: {path.relative_to(ROOT)}: {exc}") from exc


def validate_pack_manifest(path: Path, data: dict) -> list[str]:
    errors: list[str] = []
    required = {"schema_version", "id", "kind", "name", "version", "content_rating", "dependencies", "rights"}
    missing = sorted(required - set(data))
    if missing:
        errors.append(f"{path.relative_to(ROOT)} missing keys: {', '.join(missing)}")

    if data.get("kind") in {"creator"}:
        policy = data.get("generative_ai_policy")
        if policy is None:
            errors.append(f"{path.relative_to(ROOT)} creator pack must declare generative_ai_policy")
        rights = data.get("rights") or {}
        if not rights.get("provenance_records"):
            errors.append(f"{path.relative_to(ROOT)} creator pack must declare provenance_records")
    return errors


def validate_geodata_sources(data: dict) -> list[str]:
    errors: list[str] = []
    for source in data.get("sources", []):
        if source.get("status") == "shipping" and source.get("license") in {None, "UNKNOWN", "DATASET_SPECIFIC", "PROVIDER_SPECIFIC"}:
            errors.append(f"Shipping geodata source has unresolved license: {source.get('name')}")
    return errors


def main() -> int:
    errors: list[str] = []

    for relative in REQUIRED_FILES:
        if not (ROOT / relative).exists():
            errors.append(f"Missing required continuity file: {relative}")

    for path in ROOT.glob("packs/**/manifest.json"):
        try:
            data = load_json(path)
            if isinstance(data, dict):
                errors.extend(validate_pack_manifest(path, data))
            else:
                errors.append(f"Pack manifest must be an object: {path.relative_to(ROOT)}")
        except ValueError as exc:
            errors.append(str(exc))

    for path in ROOT.glob("schemas/*.json"):
        try:
            load_json(path)
        except ValueError as exc:
            errors.append(str(exc))

    geodata_path = ROOT / "third_party/geodata_sources.json"
    if geodata_path.exists():
        try:
            data = load_json(geodata_path)
            if isinstance(data, dict):
                errors.extend(validate_geodata_sources(data))
        except ValueError as exc:
            errors.append(str(exc))

    if errors:
        print("City Steps repository validation failed:", file=sys.stderr)
        for error in errors:
            print(f" - {error}", file=sys.stderr)
        return 1

    print("City Steps repository validation passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
