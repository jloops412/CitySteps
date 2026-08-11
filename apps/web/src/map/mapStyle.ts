import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";
import type { StyleSpecification } from "maplibre-gl";

export const GEOGRAPHY_SOURCE = "citysteps-geography";
export const PLACES_SOURCE = "citysteps-places";
export const PLAYER_SOURCE = "citysteps-player";
export const ROUTE_SOURCE = "citysteps-route";

export const PLACE_HIT_LAYER = "citysteps-places-hit";

const EMPTY_COLLECTION: FeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

/**
 * A completely local MapLibre style. It intentionally has no tile, glyph,
 * sprite, terrain, or API URLs. Region Pack data is supplied in memory.
 */
export function createLocalMapStyle(
  geography: FeatureCollection<Geometry, GeoJsonProperties>,
): StyleSpecification {
  return {
    version: 8,
    name: "City Steps Region Pack",
    sources: {
      [GEOGRAPHY_SOURCE]: {
        type: "geojson",
        data: geography,
        tolerance: 0.3,
      },
      [ROUTE_SOURCE]: { type: "geojson", data: EMPTY_COLLECTION },
      [PLACES_SOURCE]: { type: "geojson", data: EMPTY_COLLECTION },
      [PLAYER_SOURCE]: { type: "geojson", data: EMPTY_COLLECTION },
    },
    layers: [
      {
        id: "citysteps-background",
        type: "background",
        paint: { "background-color": "#e9e3d7" },
      },
      {
        id: "citysteps-landuse",
        type: "fill",
        source: GEOGRAPHY_SOURCE,
        filter: ["==", ["get", "_kind"], "landuse"],
        paint: {
          "fill-color": "#ddd8c9",
          "fill-opacity": 0.8,
        },
      },
      {
        id: "citysteps-parks",
        type: "fill",
        source: GEOGRAPHY_SOURCE,
        filter: ["==", ["get", "_kind"], "park"],
        paint: {
          "fill-color": "#b9c9aa",
          "fill-opacity": 0.9,
          "fill-outline-color": "#9db18f",
        },
      },
      {
        id: "citysteps-water",
        type: "fill",
        source: GEOGRAPHY_SOURCE,
        filter: ["==", ["get", "_kind"], "water"],
        paint: {
          "fill-color": "#5e9da1",
          "fill-opacity": 0.92,
          "fill-outline-color": "#427f84",
        },
      },
      {
        id: "citysteps-road-casing",
        type: "line",
        source: GEOGRAPHY_SOURCE,
        filter: ["==", ["get", "_kind"], "road"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#b7aea1",
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11,
            ["match", ["get", "_class"], ["motorway", "trunk"], 2.8, 1.2],
            17,
            ["match", ["get", "_class"], ["motorway", "trunk"], 15, ["primary", "secondary"], 11, 6],
          ],
        },
      },
      {
        id: "citysteps-roads",
        type: "line",
        source: GEOGRAPHY_SOURCE,
        filter: ["==", ["get", "_kind"], "road"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": [
            "match",
            ["get", "_class"],
            ["motorway", "trunk"],
            "#efd49c",
            ["primary", "secondary"],
            "#f3e3bc",
            "#f7f3e9",
          ],
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11,
            ["match", ["get", "_class"], ["motorway", "trunk"], 2, 0.7],
            17,
            ["match", ["get", "_class"], ["motorway", "trunk"], 12, ["primary", "secondary"], 8, 4],
          ],
        },
      },
      {
        id: "citysteps-buildings",
        type: "fill-extrusion",
        source: GEOGRAPHY_SOURCE,
        minzoom: 12.5,
        filter: ["==", ["get", "_kind"], "building"],
        paint: {
          "fill-extrusion-color": [
            "match",
            ["get", "_class"],
            ["commercial", "retail"],
            "#c7a98b",
            ["industrial", "warehouse"],
            "#a9a69f",
            "#c9b9a5",
          ],
          "fill-extrusion-height": [
            "coalesce",
            ["to-number", ["get", "height"]],
            ["*", ["to-number", ["get", "levels"]], 3],
            7,
          ],
          "fill-extrusion-base": ["coalesce", ["to-number", ["get", "min_height"]], 0],
          "fill-extrusion-opacity": 0.9,
        },
      },
      {
        id: "citysteps-route-halo",
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "rgba(255, 255, 255, 0.9)",
          "line-width": ["interpolate", ["linear"], ["zoom"], 11, 5, 17, 10],
        },
      },
      {
        id: "citysteps-route",
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#176f76",
          "line-width": ["interpolate", ["linear"], ["zoom"], 11, 2.5, 17, 5],
        },
      },
      {
        id: "citysteps-place-selected-halo",
        type: "circle",
        source: PLACES_SOURCE,
        filter: ["==", ["get", "selected"], true],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 11, 17, 16],
          "circle-color": "rgba(255, 255, 255, 0.35)",
          "circle-stroke-color": "#172f35",
          "circle-stroke-width": 3,
        },
      },
      {
        id: "citysteps-places",
        type: "circle",
        source: PLACES_SOURCE,
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 6.5, 17, 10],
          "circle-color": [
            "case",
            ["==", ["get", "available"], false],
            "#777f80",
            ["==", ["get", "selected"], true],
            "#f0ad36",
            "#c9861f",
          ],
          "circle-stroke-color": "#fffaf1",
          "circle-stroke-width": 2.5,
        },
      },
      {
        id: PLACE_HIT_LAYER,
        type: "circle",
        source: PLACES_SOURCE,
        paint: {
          "circle-radius": 24,
          "circle-color": "rgba(0, 0, 0, 0.01)",
        },
      },
      {
        id: "citysteps-player-halo",
        type: "circle",
        source: PLAYER_SOURCE,
        paint: {
          "circle-radius": 14,
          "circle-color": "rgba(32, 112, 122, 0.22)",
          "circle-stroke-color": "rgba(255, 255, 255, 0.9)",
          "circle-stroke-width": 2,
        },
      },
      {
        id: "citysteps-player",
        type: "circle",
        source: PLAYER_SOURCE,
        paint: {
          "circle-radius": 7,
          "circle-color": "#174e56",
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2.5,
        },
      },
    ],
  };
}
