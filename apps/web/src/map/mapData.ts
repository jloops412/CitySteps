import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  Position,
} from "geojson";
import type { MapCoordinate, NormalizedMapSnapshot } from "./types";

const DEFAULT_CENTER: MapCoordinate = [-80.012, 40.397];

const GEOMETRY_TYPES = new Set([
  "Point",
  "MultiPoint",
  "LineString",
  "MultiLineString",
  "Polygon",
  "MultiPolygon",
  "GeometryCollection",
]);

const LAYER_KEYS = [
  "water",
  "parks",
  "landuse",
  "buildings",
  "roads",
  "boundaries",
  "features",
] as const;

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isFinitePosition(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1])
  );
}

function asProperties(value: unknown): Record<string, unknown> {
  return isRecord(value) ? { ...value } : {};
}

function geometryFromRecord(
  record: JsonRecord,
  defaultKind?: string,
): Geometry | null {
  if (isRecord(record.geometry) && GEOMETRY_TYPES.has(String(record.geometry.type))) {
    return record.geometry as unknown as Geometry;
  }

  if (!Array.isArray(record.coordinates)) return null;

  if (defaultKind === "roads" || defaultKind === "boundaries") {
    return { type: "LineString", coordinates: record.coordinates as Position[] };
  }

  if (
    defaultKind === "buildings" ||
    defaultKind === "water" ||
    defaultKind === "parks" ||
    defaultKind === "landuse"
  ) {
    const coordinates = record.coordinates as unknown[];
    const rings = isFinitePosition(coordinates[0]) ? [coordinates] : coordinates;
    return { type: "Polygon", coordinates: rings as Position[][] };
  }

  if (isFinitePosition(record.coordinates)) {
    return { type: "Point", coordinates: record.coordinates };
  }

  return null;
}

function classifyFeature(
  properties: GeoJsonProperties,
  defaultKind?: string,
): { kind: string; featureClass: string } {
  const props = properties ?? {};
  const suppliedKind = String(props._kind ?? props.kind ?? props.layer ?? "").toLowerCase();
  const natural = String(props.natural ?? "").toLowerCase();
  const landuse = String(props.landuse ?? props.leisure ?? "").toLowerCase();

  let kind = suppliedKind || defaultKind || "other";
  if (kind.endsWith("s")) kind = kind.slice(0, -1);
  if (props.building && props.building !== "no") kind = "building";
  else if (props.highway || kind === "street") kind = "road";
  else if (props.waterway || natural === "water" || natural === "bay") kind = "water";
  else if (
    ["park", "garden", "playground", "recreation_ground", "grass"].includes(landuse)
  ) {
    kind = "park";
  }

  return {
    kind,
    featureClass: String(
      props._class ?? props.class ?? props.highway ?? props.building ?? landuse ?? "",
    ).toLowerCase(),
  };
}

function normalizeFeature(value: unknown, defaultKind?: string): Feature<Geometry> | null {
  if (!isRecord(value)) return null;

  const isFeature = value.type === "Feature";
  const geometry = isFeature
    ? isRecord(value.geometry) && GEOMETRY_TYPES.has(String(value.geometry.type))
      ? (value.geometry as unknown as Geometry)
      : null
    : geometryFromRecord(value, defaultKind);

  if (!geometry) return null;

  const properties = asProperties(isFeature ? value.properties : value);
  const classification = classifyFeature(properties, defaultKind);
  properties._kind = classification.kind;
  properties._class = classification.featureClass;

  const feature: Feature<Geometry> = {
    type: "Feature",
    geometry,
    properties,
  };

  if (typeof value.id === "string" || typeof value.id === "number") {
    feature.id = value.id;
  }

  return feature;
}

function collectFeatures(value: unknown, defaultKind?: string): Feature<Geometry>[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectFeatures(item, defaultKind));
  }

  if (!isRecord(value)) return [];

  if (value.type === "FeatureCollection" && Array.isArray(value.features)) {
    return value.features.flatMap((item) => collectFeatures(item, defaultKind));
  }

  const single = normalizeFeature(value, defaultKind);
  return single ? [single] : [];
}

function readExplicitBounds(value: unknown): readonly [MapCoordinate, MapCoordinate] | undefined {
  if (isRecord(value)) {
    const west = Number(value.west);
    const south = Number(value.south);
    const east = Number(value.east);
    const north = Number(value.north);
    if ([west, south, east, north].every(Number.isFinite)) {
      return [
        [west, south],
        [east, north],
      ];
    }
  }

  if (!Array.isArray(value)) return undefined;

  if (value.length >= 4 && value.slice(0, 4).every(Number.isFinite)) {
    return [
      [Number(value[0]), Number(value[1])],
      [Number(value[2]), Number(value[3])],
    ];
  }

  if (value.length >= 2 && isFinitePosition(value[0]) && isFinitePosition(value[1])) {
    return [
      [value[0][0], value[0][1]],
      [value[1][0], value[1][1]],
    ];
  }

  return undefined;
}

function forEachPosition(value: unknown, visit: (position: MapCoordinate) => void): void {
  if (!Array.isArray(value)) return;
  if (isFinitePosition(value)) {
    visit([value[0], value[1]]);
    return;
  }
  for (const nested of value) forEachPosition(nested, visit);
}

function calculateBounds(
  features: readonly Feature<Geometry>[],
): readonly [MapCoordinate, MapCoordinate] | undefined {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;

  const visitGeometry = (geometry: Geometry): void => {
    if (geometry.type === "GeometryCollection") {
      geometry.geometries.forEach(visitGeometry);
      return;
    }
    forEachPosition(geometry.coordinates, ([longitude, latitude]) => {
      if (Math.abs(longitude) > 180 || Math.abs(latitude) > 90) return;
      west = Math.min(west, longitude);
      south = Math.min(south, latitude);
      east = Math.max(east, longitude);
      north = Math.max(north, latitude);
    });
  };

  features.forEach((feature) => visitGeometry(feature.geometry));
  if (![west, south, east, north].every(Number.isFinite)) return undefined;
  return [
    [west, south],
    [east, north],
  ];
}

function centerOf(bounds?: readonly [MapCoordinate, MapCoordinate]): MapCoordinate {
  if (!bounds) return DEFAULT_CENTER;
  return [
    (bounds[0][0] + bounds[1][0]) / 2,
    (bounds[0][1] + bounds[1][1]) / 2,
  ];
}

/**
 * Accepts standard GeoJSON or the compact Region Pack form with named arrays
 * (`roads`, `buildings`, `water`, etc.). Every feature is classified once so
 * the renderer never needs Pittsburgh-specific branches.
 */
export function normalizeMapSnapshot(input: unknown): NormalizedMapSnapshot {
  if (!isRecord(input)) throw new Error("The region map snapshot is not a JSON object.");

  const features: Feature<Geometry>[] = [];
  const hasNamedLayers = LAYER_KEYS.some((key) => key !== "features" && input[key] != null);

  if (input.type === "FeatureCollection") {
    features.push(...collectFeatures(input));
  } else {
    for (const key of LAYER_KEYS) {
      features.push(...collectFeatures(input[key], key));
    }

    if (isRecord(input.layers)) {
      for (const [key, layer] of Object.entries(input.layers)) {
        features.push(...collectFeatures(layer, key));
      }
    }

    if (!hasNamedLayers && features.length === 0 && Array.isArray(input.features)) {
      features.push(...collectFeatures(input.features));
    }
  }

  if (features.length === 0) {
    throw new Error("The region map snapshot contains no renderable features.");
  }

  const metadataBounds = isRecord(input.citysteps) ? input.citysteps.bounds : undefined;
  const bounds =
    readExplicitBounds(input.bounds ?? input.bbox ?? metadataBounds) ?? calculateBounds(features);
  const declaredCenter = isFinitePosition(input.center)
    ? ([input.center[0], input.center[1]] as MapCoordinate)
    : undefined;

  return {
    features: { type: "FeatureCollection", features },
    bounds,
    center: declaredCenter ?? centerOf(bounds),
  };
}
