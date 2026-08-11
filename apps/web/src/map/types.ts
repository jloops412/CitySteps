import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";

/** WGS84 longitude/latitude, matching GeoJSON coordinate order. */
export type MapCoordinate = readonly [longitude: number, latitude: number];

export type PlaceKind =
  | "home"
  | "work"
  | "food"
  | "music"
  | "social"
  | "support"
  | "education"
  | "transit"
  | "other";

/**
 * Small, renderer-facing projection of a simulation Place.
 *
 * Core game objects can contain more fields; structural typing means they only
 * need to expose these values to be passed to CityMap.
 */
export interface MapPlace {
  id: string;
  name: string;
  coordinates: MapCoordinate;
  kind?: PlaceKind | (string & {});
  /** Alias used by content packs; `kind` wins when both are present. */
  category?: PlaceKind | (string & {});
  available?: boolean;
  statusLabel?: string;
}

export interface PlayerMapMarker {
  coordinates: MapCoordinate;
  label?: string;
}

export interface MapRoute {
  coordinates: readonly MapCoordinate[];
  mode?: "walk" | "transit" | "car" | "rideshare" | (string & {});
}

export interface NormalizedMapSnapshot {
  features: FeatureCollection<Geometry, GeoJsonProperties>;
  center: MapCoordinate;
  bounds?: readonly [MapCoordinate, MapCoordinate];
}

export interface CityMapProps {
  /** Interactive game destinations. They are deliberately separate from OSM facts. */
  places: readonly MapPlace[];
  player: PlayerMapMarker;
  selectedPlaceId?: string | null;
  route?: MapRoute | readonly MapCoordinate[] | null;
  onPlaceSelect?: (place: MapPlace) => void;
  onMapSelect?: (coordinates: MapCoordinate) => void;
  /** Inject parsed snapshot data, useful for pack loaders and deterministic previews. */
  mapData?: unknown;
  /** Must be same-origin. No public tile/API endpoint is accepted. */
  mapDataUrl?: string;
  className?: string;
  initialCenter?: MapCoordinate;
  initialZoom?: number;
  fitSnapshotOnLoad?: boolean;
  cooperativeGestures?: boolean;
  showNavigationControls?: boolean;
  ariaLabel?: string;
}
