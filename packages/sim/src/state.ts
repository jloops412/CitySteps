import { createDefaultJobs, createDefaultPlaces, createDefaultRoutes, createInitialOpportunities, PLACE_IDS } from "./content.js";
import { hashSeed } from "./random.js";
import type { GameState, NewGameOptions } from "./types.js";

const DEFAULT_APTITUDES = {
  grit: 48,
  insight: 52,
  creativity: 68,
  presence: 54,
  pace: 50,
  precision: 57,
} as const;

export function createInitialGameState(options: NewGameOptions = {}): GameState {
  const seed = hashSeed(options.seed ?? "city-steps-v0.1");
  const playerName = options.playerName?.trim() || "Alex";
  const scenarioId = options.scenarioId ?? "scenario.core.the_dream";

  const state: GameState = {
    schemaVersion: 1,
    buildVersion: "0.1.0",
    scenarioId,
    regionId: "region.pittsburgh.prototype",
    clock: { minute: 8 * 60, week: 1, speed: 0, dayLimit: 7 },
    random: { seed, cursor: 0 },
    player: {
      id: "person.save.player",
      displayName: playerName,
      locationId: PLACE_IDS.home,
      homeId: PLACE_IDS.home,
      cash: scenarioId === "scenario.core.fresh_start" ? 135 : 165,
      pantryMeals: 3,
      aptitudes: { ...DEFAULT_APTITUDES },
      needs: {
        energy: 76,
        nourishment: 72,
        stress: 38,
        social: 47,
        purpose: 58,
        housingSecurity: 52,
      },
      skills: { service: 18, music: 24, performance: 16, networking: 18 },
      reputations: { local: 4, professional: 0, creative: 1 },
      relationships: {
        "person.core.fictional.maya": {
          personId: "person.core.fictional.maya",
          displayName: "Maya",
          familiarity: 58,
          trust: 50,
          affection: 54,
          professionalRespect: 12,
          reliability: 48,
          tension: 5,
        },
      },
      employment: null,
      musicProject: {
        id: "project.save.first_track",
        title: "Hills Between Us",
        stage: "concept",
        progress: 8,
        quality: 10,
        awareness: 0,
        investedMinutes: 45,
        investedMoney: 0,
        performances: 0,
        audience: 0,
        revenue: 0,
      },
    },
    places: createDefaultPlaces(),
    routes: createDefaultRoutes(),
    jobs: createDefaultJobs(),
    opportunities: createInitialOpportunities(),
    rent: { amount: 180, dueMinute: 6 * 1440 + 18 * 60, status: "upcoming" },
    ledger: [],
    journal: [
      {
        id: "event.0",
        minute: 8 * 60,
        type: "scenario",
        title: "Seven days begin",
        summary: `${playerName} has one week, a rented room, $${scenarioId === "scenario.core.fresh_start" ? 135 : 165}, and an unfinished song.`,
        actorIds: ["person.save.player"],
        placeId: PLACE_IDS.home,
        causes: [scenarioId],
        deltas: {},
        importance: 3,
        shareability: "safe",
      },
    ],
    flags: {
      eventCounter: 1,
      ledgerCounter: 0,
      lastProcessedMinute: 8 * 60,
      openMicUnlocked: false,
      rentRecoveryOffered: false,
      weekRecapSeen: false,
    },
  };

  return state;
}
