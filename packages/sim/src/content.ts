import type { JobDefinition, OpportunityState, PlaceDefinition, RouteDefinition, TravelMode } from "./types.js";

export const PLACE_IDS = {
  home: "place.region.pittsburgh.brookline.home_01",
  boulevard: "place.region.pittsburgh.brookline.boulevard",
  park: "place.region.pittsburgh.brookline.memorial_park",
  junction: "place.region.pittsburgh.dormont.junction",
  market: "place.region.pittsburgh.dormont.market_01",
  venue: "place.region.pittsburgh.beechview.venue_01",
  community: "place.region.pittsburgh.beechview.community_01",
} as const;

export const JOB_IDS = {
  cafe: "job.core.counter_shift_01",
  market: "job.core.stock_shift_01",
  community: "job.core.community_desk_01",
} as const;

export function createDefaultPlaces(): Record<string, PlaceDefinition> {
  const places: PlaceDefinition[] = [
    {
      id: PLACE_IDS.home,
      name: "Your Brookline Room",
      shortName: "Home",
      areaName: "Brookline",
      kind: "home",
      description: "A modest rented room, a borrowed keyboard, and one week to build some momentum.",
      tags: ["housing", "rest", "creative"],
      map: { x: 20, y: 70 },
    },
    {
      id: PLACE_IDS.boulevard,
      name: "Brookline Boulevard",
      shortName: "The Boulevard",
      areaName: "Brookline",
      kind: "commercial",
      description: "A walkable strip of shops, services, food, and the people who hear about local openings first.",
      tags: ["jobs", "food", "social"],
      map: { x: 34, y: 57 },
    },
    {
      id: PLACE_IDS.park,
      name: "Brookline Memorial Park",
      shortName: "Memorial Park",
      areaName: "Brookline",
      kind: "park",
      description: "A familiar green break from a crowded week.",
      tags: ["recover", "social", "outdoors"],
      map: { x: 18, y: 39 },
    },
    {
      id: PLACE_IDS.junction,
      name: "Dormont Junction",
      shortName: "Dormont Junction",
      areaName: "Dormont",
      kind: "transit",
      description: "A useful transit connection between nearby neighborhoods and opportunities.",
      tags: ["transit", "jobs"],
      map: { x: 55, y: 37 },
    },
    {
      id: PLACE_IDS.market,
      name: "Dormont Neighborhood Market",
      shortName: "Neighborhood Market",
      areaName: "Dormont",
      kind: "commercial",
      description: "A fictional market in a real borough, with steady work and groceries close at hand.",
      tags: ["jobs", "food"],
      map: { x: 73, y: 33 },
    },
    {
      id: PLACE_IDS.venue,
      name: "Beechview Listening Room",
      shortName: "Listening Room",
      areaName: "Beechview",
      kind: "venue",
      description: "A fictional all-ages room that gives new local performers a short set and a real audience.",
      tags: ["music", "performance", "social"],
      map: { x: 72, y: 66 },
    },
    {
      id: PLACE_IDS.community,
      name: "Beechview Community Desk",
      shortName: "Community Desk",
      areaName: "Beechview",
      kind: "community",
      description: "Local notices, practical support, and a few people willing to help without judging.",
      tags: ["support", "jobs", "social"],
      map: { x: 53, y: 77 },
    },
  ];

  return Object.fromEntries(places.map((place) => [place.id, place]));
}

const modes = (walk: number | null, transit: number | null, rideshare: number | null): Record<TravelMode, number | null> => ({
  walk,
  transit,
  rideshare,
});

function route(
  id: string,
  fromId: string,
  toId: string,
  minutes: Record<TravelMode, number | null>,
  costs: Record<TravelMode, number | null>,
): RouteDefinition {
  return { id, fromId, toId, minutes, costs };
}

/** A tiny offline graph for the seven-day slice; no live map service is required. */
export function createDefaultRoutes(): RouteDefinition[] {
  return [
    route("route.home.boulevard", PLACE_IDS.home, PLACE_IDS.boulevard, modes(12, 8, 5), modes(0, 2.75, 8)),
    route("route.home.park", PLACE_IDS.home, PLACE_IDS.park, modes(15, null, 5), modes(0, null, 7)),
    route("route.boulevard.park", PLACE_IDS.boulevard, PLACE_IDS.park, modes(19, 11, 6), modes(0, 2.75, 8)),
    route("route.boulevard.junction", PLACE_IDS.boulevard, PLACE_IDS.junction, modes(31, 14, 9), modes(0, 2.75, 12)),
    route("route.junction.market", PLACE_IDS.junction, PLACE_IDS.market, modes(14, 8, 5), modes(0, 2.75, 8)),
    route("route.junction.venue", PLACE_IDS.junction, PLACE_IDS.venue, modes(31, 15, 9), modes(0, 2.75, 13)),
    route("route.boulevard.community", PLACE_IDS.boulevard, PLACE_IDS.community, modes(38, 19, 11), modes(0, 2.75, 14)),
    route("route.community.venue", PLACE_IDS.community, PLACE_IDS.venue, modes(18, 10, 6), modes(0, 2.75, 8)),
    route("route.home.community", PLACE_IDS.home, PLACE_IDS.community, modes(43, 21, 12), modes(0, 2.75, 15)),
  ];
}

export function createDefaultJobs(): Record<string, JobDefinition> {
  const jobs: JobDefinition[] = [
    {
      id: JOB_IDS.cafe,
      title: "Counter Shift",
      employerName: "Boulevard Coffee Counter",
      placeId: PLACE_IDS.boulevard,
      hourlyWage: 16.25,
      shiftMinutes: 240,
      description: "Flexible four-hour shifts close to home. The fictional counter rewards reliability and people skills.",
      skill: "service",
    },
    {
      id: JOB_IDS.market,
      title: "Stock Clerk",
      employerName: "Dormont Neighborhood Market",
      placeId: PLACE_IDS.market,
      hourlyWage: 17.5,
      shiftMinutes: 300,
      description: "Steadier pay, a longer commute, and more physical strain.",
      skill: "service",
    },
    {
      id: JOB_IDS.community,
      title: "Community Desk Assistant",
      employerName: "Beechview Community Desk",
      placeId: PLACE_IDS.community,
      hourlyWage: 15.5,
      shiftMinutes: 240,
      description: "Part-time front desk work unlocked by showing up for the neighborhood.",
      skill: "networking",
    },
  ];
  return Object.fromEntries(jobs.map((job) => [job.id, job]));
}

export function createInitialOpportunities(): OpportunityState[] {
  return [
    {
      id: "opportunity.job.counter_01",
      definitionId: "opportunity.core.local_job_lead",
      title: "Help wanted on the Boulevard",
      description: "A nearby counter needs someone dependable. Applying costs an hour; the commute is mercifully short.",
      placeId: PLACE_IDS.boulevard,
      availableFromMinute: 8 * 60,
      expiresAtMinute: 2 * 1440 + 18 * 60,
      status: "available",
      actionId: "action.job.apply_counter",
      source: "job",
    },
    {
      id: "opportunity.music.open_mic_01",
      definitionId: "opportunity.core.open_mic",
      title: "Tuesday open mic signup",
      description: "The Beechview Listening Room has one newcomer slot. Practice helps, but showing up may matter more.",
      placeId: PLACE_IDS.venue,
      availableFromMinute: 1 * 1440 + 12 * 60,
      expiresAtMinute: 2 * 1440 + 21 * 60,
      status: "upcoming",
      actionId: "action.music.perform_open_mic",
      source: "creative",
    },
    {
      id: "opportunity.job.community_01",
      definitionId: "opportunity.core.community_job",
      title: "Community desk needs a neighbor",
      description: "Part-time desk work pays a little less, grows local connections, and sits near the music venue.",
      placeId: PLACE_IDS.community,
      availableFromMinute: 2 * 1440 + 9 * 60,
      expiresAtMinute: 5 * 1440 + 17 * 60,
      status: "upcoming",
      actionId: "action.job.accept_community",
      source: "job",
    },
  ];
}
