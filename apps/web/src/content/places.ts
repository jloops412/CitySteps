export type PlaceCategory = "home" | "work" | "food" | "creative" | "community" | "social";

export interface MapPlace {
  id: string;
  name: string;
  shortName: string;
  neighborhood: "Brookline" | "Dormont" | "Beechview";
  category: PlaceCategory;
  coordinates: [longitude: number, latitude: number];
  description: string;
  sourceFootprintId?: string;
}

/**
 * Gameplay occupants are fictional; geography and optional footprint references
 * remain tied to the versioned Pittsburgh Region Pack.
 */
export const MAP_PLACES: MapPlace[] = [
  {
    id: "place.region.pittsburgh.brookline.home_01",
    name: "Your Brookline Room",
    shortName: "Home",
    neighborhood: "Brookline",
    category: "home",
    coordinates: [-80.0209, 40.3948],
    description: "A modest rented room, a borrowed keyboard, and one week to build some momentum."
  },
  {
    id: "place.region.pittsburgh.brookline.boulevard",
    name: "Brookline Boulevard",
    shortName: "The Boulevard",
    neighborhood: "Brookline",
    category: "work",
    coordinates: [-80.0185, 40.39445],
    description: "A walkable strip of shops, food, services, and a nearby job lead."
  },
  {
    id: "place.region.pittsburgh.brookline.memorial_park",
    name: "Brookline Memorial Park",
    shortName: "Memorial Park",
    neighborhood: "Brookline",
    category: "social",
    coordinates: [-80.008395, 40.391214],
    sourceFootprintId: "osm.way.164760974",
    description: "A familiar green break from a crowded week."
  },
  {
    id: "place.region.pittsburgh.dormont.junction",
    name: "Dormont Junction",
    shortName: "Dormont Junction",
    neighborhood: "Dormont",
    category: "community",
    coordinates: [-80.0335, 40.3995],
    description: "A useful connection between nearby neighborhoods and opportunities."
  },
  {
    id: "place.region.pittsburgh.dormont.market_01",
    name: "Dormont Neighborhood Market",
    shortName: "Market",
    neighborhood: "Dormont",
    category: "food",
    coordinates: [-80.0354, 40.39775],
    description: "A fictional market in a real borough, with steady work and groceries close at hand."
  },
  {
    id: "place.region.pittsburgh.beechview.venue_01",
    name: "Beechview Listening Room",
    shortName: "Listening Room",
    neighborhood: "Beechview",
    category: "creative",
    coordinates: [-80.03043, 40.404134],
    sourceFootprintId: "osm.way.537751104",
    description: "A fictional all-ages room in a real Broadway Avenue footprint."
  },
  {
    id: "place.region.pittsburgh.beechview.community_01",
    name: "Beechview Community Desk",
    shortName: "Community Desk",
    neighborhood: "Beechview",
    category: "community",
    coordinates: [-80.0267, 40.4031],
    description: "Local notices, practical support, and people willing to help without judging."
  }
];

export const mapPlaceById = new Map(MAP_PLACES.map((place) => [place.id, place]));
