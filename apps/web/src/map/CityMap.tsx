import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import * as maplibregl from "maplibre-gl";
import type {
  ErrorEvent as MapLibreErrorEvent,
  GeoJSONSource,
  Map as MapLibreMap,
  MapMouseEvent,
} from "maplibre-gl";
import type { FeatureCollection, LineString, Point } from "geojson";
import "maplibre-gl/dist/maplibre-gl.css";
import "./CityMap.css";
import { normalizeMapSnapshot } from "./mapData";
import {
  PLACE_HIT_LAYER,
  PLACES_SOURCE,
  PLAYER_SOURCE,
  ROUTE_SOURCE,
  createLocalMapStyle,
} from "./mapStyle";
import type {
  CityMapProps,
  MapCoordinate,
  MapPlace,
  MapRoute,
  NormalizedMapSnapshot,
  PlayerMapMarker,
} from "./types";

const DEFAULT_MAP_URL = "./packs/regions/pittsburgh/open_geodata/prototype_map.json";
const OSM_ATTRIBUTION =
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">Map data © OpenStreetMap contributors</a>';

type LoadState = "loading" | "loaded" | "error";

function placesGeoJson(
  places: readonly MapPlace[],
  selectedPlaceId?: string | null,
): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: places.map((place) => ({
      type: "Feature",
      id: place.id,
      geometry: { type: "Point", coordinates: [...place.coordinates] },
      properties: {
        id: place.id,
        name: place.name,
        kind: place.kind ?? place.category ?? "other",
        available: place.available !== false,
        selected: place.id === selectedPlaceId,
      },
    })),
  };
}

function playerGeoJson(player: PlayerMapMarker): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        id: "current-player",
        geometry: { type: "Point", coordinates: [...player.coordinates] },
        properties: { label: player.label ?? "Current location" },
      },
    ],
  };
}

function routeCoordinates(
  route?: MapRoute | readonly MapCoordinate[] | null,
): readonly MapCoordinate[] {
  if (!route) return [];
  return isMapRoute(route) ? route.coordinates : route;
}

function isMapRoute(route: MapRoute | readonly MapCoordinate[]): route is MapRoute {
  return !Array.isArray(route);
}

function routeGeoJson(
  route?: MapRoute | readonly MapCoordinate[] | null,
): FeatureCollection<LineString> {
  const coordinates = routeCoordinates(route);
  return {
    type: "FeatureCollection",
    features:
      coordinates.length >= 2
        ? [
            {
              type: "Feature",
              geometry: {
                type: "LineString",
                coordinates: coordinates.map((coordinate) => [...coordinate]),
              },
              properties: {
                mode: route && isMapRoute(route) ? route.mode ?? "unknown" : "unknown",
              },
            },
          ]
        : [],
  };
}

function setGeoJsonSource(
  map: MapLibreMap | null,
  sourceId: string,
  data: FeatureCollection,
): void {
  if (!map?.isStyleLoaded()) return;
  (map.getSource(sourceId) as GeoJSONSource | undefined)?.setData(data);
}

function assertSameOriginMapUrl(path: string): string {
  const url = new URL(path, window.location.href);
  if (url.origin !== window.location.origin) {
    throw new Error("Region maps must be packaged with City Steps; remote map URLs are disabled.");
  }
  return url.href;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The region map could not be loaded.";
}

export function CityMap({
  places,
  player,
  selectedPlaceId,
  route,
  onPlaceSelect,
  onMapSelect,
  mapData,
  mapDataUrl = DEFAULT_MAP_URL,
  className,
  initialCenter,
  initialZoom = 14,
  fitSnapshotOnLoad,
  cooperativeGestures = true,
  showNavigationControls = true,
  ariaLabel = "City map and destinations",
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const placesRef = useRef(places);
  const playerRef = useRef(player);
  const routeRef = useRef(route);
  const selectedPlaceIdRef = useRef(selectedPlaceId);
  const onPlaceSelectRef = useRef(onPlaceSelect);
  const onMapSelectRef = useRef(onMapSelect);
  const [snapshot, setSnapshot] = useState<NormalizedMapSnapshot | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [renderError, setRenderError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [mapReady, setMapReady] = useState(false);

  const selectedPlace = useMemo(
    () => places.find((place) => place.id === selectedPlaceId),
    [places, selectedPlaceId],
  );

  placesRef.current = places;
  playerRef.current = player;
  routeRef.current = route;
  selectedPlaceIdRef.current = selectedPlaceId;
  onPlaceSelectRef.current = onPlaceSelect;
  onMapSelectRef.current = onMapSelect;

  useEffect(() => {
    const controller = new AbortController();
    setLoadState("loading");
    setSnapshot(null);
    setRenderError(null);

    const load = async () => {
      try {
        let source = mapData;
        if (source === undefined) {
          const response = await fetch(assertSameOriginMapUrl(mapDataUrl), {
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(`Region map request failed (${response.status}).`);
          }
          source = await response.json();
        }
        if (controller.signal.aborted) return;
        setSnapshot(normalizeMapSnapshot(source));
        setLoadState("loaded");
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadState("error");
        setRenderError(errorMessage(error));
      }
    };

    void load();
    return () => controller.abort();
  }, [mapData, mapDataUrl, retryToken]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !snapshot || loadState !== "loaded") return;

    let removed = false;
    setMapReady(false);
    setRenderError(null);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startCenter: [number, number] = [
      (initialCenter ?? snapshot.center)[0],
      (initialCenter ?? snapshot.center)[1],
    ];
    const map = new maplibregl.Map({
      container,
      style: createLocalMapStyle(snapshot.features),
      center: startCenter,
      zoom: initialZoom,
      pitch: reducedMotion ? 0 : container.clientWidth >= 520 ? 30 : 20,
      bearing: 0,
      attributionControl: false,
      cooperativeGestures,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      boxZoom: false,
      doubleClickZoom: false,
      maxPitch: 40,
      minZoom: 10,
      maxZoom: 19,
      fadeDuration: reducedMotion ? 0 : 120,
    });
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();

    if (showNavigationControls) {
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    }
    map.addControl(
      new maplibregl.AttributionControl({ compact: true, customAttribution: OSM_ATTRIBUTION }),
      "bottom-right",
    );

    const canvas = map.getCanvas();
    canvas.setAttribute("aria-label", ariaLabel);

    const handleLoad = () => {
      if (removed) return;
      setGeoJsonSource(
        map,
        PLACES_SOURCE,
        placesGeoJson(placesRef.current, selectedPlaceIdRef.current),
      );
      setGeoJsonSource(map, PLAYER_SOURCE, playerGeoJson(playerRef.current));
      setGeoJsonSource(map, ROUTE_SOURCE, routeGeoJson(routeRef.current));

      const shouldFit = fitSnapshotOnLoad ?? initialCenter === undefined;
      if (shouldFit && snapshot.bounds) {
        const narrow = container.clientWidth < 600;
        const regionBounds: [[number, number], [number, number]] = [
          [snapshot.bounds[0][0], snapshot.bounds[0][1]],
          [snapshot.bounds[1][0], snapshot.bounds[1][1]],
        ];
        map.fitBounds(
          regionBounds,
          {
            padding: narrow
              ? { top: 76, right: 24, bottom: 148, left: 24 }
              : { top: 72, right: 72, bottom: 72, left: 72 },
            maxZoom: 16,
            duration: 0,
          },
        );
      }
      setMapReady(true);
    };

    const handleClick = (event: MapMouseEvent) => {
      const hit = map.queryRenderedFeatures(event.point, { layers: [PLACE_HIT_LAYER] })[0];
      const id = hit?.properties?.id;
      if (typeof id === "string") {
        const place = placesRef.current.find((candidate) => candidate.id === id);
        if (place) onPlaceSelectRef.current?.(place);
        return;
      }
      onMapSelectRef.current?.([event.lngLat.lng, event.lngLat.lat]);
    };

    const handlePointerEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };
    const handlePointerLeave = () => {
      map.getCanvas().style.cursor = "";
    };
    const handleError = (event: MapLibreErrorEvent) => {
      if (!map.loaded()) setRenderError(event.error.message ?? "WebGL map rendering failed.");
    };

    map.on("load", handleLoad);
    map.on("click", handleClick);
    map.on("mouseenter", PLACE_HIT_LAYER, handlePointerEnter);
    map.on("mouseleave", PLACE_HIT_LAYER, handlePointerLeave);
    map.on("error", handleError);

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(container);

    return () => {
      removed = true;
      resizeObserver.disconnect();
      mapRef.current = null;
      map.remove();
    };
  }, [
    ariaLabel,
    cooperativeGestures,
    fitSnapshotOnLoad,
    initialCenter,
    initialZoom,
    loadState,
    showNavigationControls,
    snapshot,
  ]);

  useEffect(() => {
    if (!mapReady) return;
    setGeoJsonSource(mapRef.current, PLACES_SOURCE, placesGeoJson(places, selectedPlaceId));
  }, [mapReady, places, selectedPlaceId]);

  useEffect(() => {
    if (!mapReady) return;
    setGeoJsonSource(mapRef.current, PLAYER_SOURCE, playerGeoJson(player));
  }, [mapReady, player]);

  useEffect(() => {
    if (!mapReady) return;
    setGeoJsonSource(mapRef.current, ROUTE_SOURCE, routeGeoJson(route));
  }, [mapReady, route]);

  const rootClassName = ["city-map", className].filter(Boolean).join(" ");
  const busy = loadState === "loading" || (loadState === "loaded" && !mapReady && !renderError);

  return (
    <section
      className={rootClassName}
      aria-label={ariaLabel}
      aria-busy={busy}
      style={{ "--city-map-ready": mapReady ? 1 : 0 } as CSSProperties}
    >
      <div ref={containerRef} className="city-map__canvas" />

      {busy && (
        <div className="city-map__state" role="status">
          <span className="city-map__loader" aria-hidden="true" />
          <span>Drawing the neighborhood…</span>
        </div>
      )}

      {(loadState === "error" || renderError) && !busy && (
        <div className="city-map__state city-map__state--error" role="alert">
          <strong>Map unavailable</strong>
          <span>{renderError ?? "The packaged region map could not be loaded."}</span>
          <button type="button" onClick={() => setRetryToken((value) => value + 1)}>
            Try again
          </button>
        </div>
      )}

      {selectedPlace && mapReady && (
        <div className="city-map__selection" role="status" aria-live="polite">
          <span className="city-map__selection-dot" aria-hidden="true" />
          <span>
            <strong>{selectedPlace.name}</strong>
            {selectedPlace.statusLabel && <small>{selectedPlace.statusLabel}</small>}
          </span>
        </div>
      )}

      <nav className="city-map__a11y-nav" aria-label="Reachable destinations">
        <strong>Map destinations</strong>
        {places.map((place) => (
          <button
            key={place.id}
            type="button"
            aria-pressed={place.id === selectedPlaceId}
            onClick={() => onPlaceSelect?.(place)}
          >
            {place.name}
            {place.statusLabel ? ` — ${place.statusLabel}` : ""}
          </button>
        ))}
      </nav>

      <span className="city-map__player-label">
        {player.label ?? "Current player location"}
      </span>
    </section>
  );
}

export default CityMap;
