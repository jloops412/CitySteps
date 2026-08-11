import { adjustNeeds, appendEvent, changeMoney } from "./journal.js";
import { cloneGameState } from "./save.js";
import { advanceTime } from "./time.js";
import type { ActionResult, GameState, RouteDefinition, TravelMode, TravelQuote } from "./types.js";

export function quoteTravel(state: GameState, destinationId: string, mode: TravelMode): TravelQuote | null {
  const originId = state.player.locationId;
  if (originId === destinationId) return { originId, destinationId, mode, minutes: 0, cost: 0, energyCost: 0 };
  if (!state.places[destinationId]) return null;

  const result = shortestRoute(state.routes, originId, destinationId, mode);
  if (!result) return null;
  const energyCost = mode === "walk" ? Math.max(1, Math.round(result.minutes / 18)) : mode === "transit" ? 1 : 0;
  return { originId, destinationId, mode, minutes: result.minutes, cost: result.cost, energyCost };
}

export function getTravelQuotes(state: GameState, destinationId: string): TravelQuote[] {
  return (["walk", "transit", "rideshare"] as const)
    .map((mode) => quoteTravel(state, destinationId, mode))
    .filter((quote): quote is TravelQuote => quote !== null);
}

export function travelTo(state: GameState, destinationId: string, mode: TravelMode): ActionResult {
  const startingEvents = state.journal.length;
  const quote = quoteTravel(state, destinationId, mode);
  if (!quote) return unavailable(state, `No ${mode} route reaches that place in this prototype.`);
  if (quote.cost > state.player.cash) return unavailable(state, `You need $${quote.cost.toFixed(2)} for that trip.`);
  if (state.clock.minute + quote.minutes > state.clock.dayLimit * 1440) return unavailable(state, "The seven-day slice ends before that trip would finish.");
  if (quote.minutes === 0) return unavailable(state, "You are already there.");

  let draft = cloneGameState(state);
  const originName = draft.places[quote.originId]?.shortName ?? "the previous place";
  const destinationName = draft.places[quote.destinationId]?.shortName ?? "the destination";
  if (quote.cost > 0) {
    changeMoney(draft, -quote.cost, {
      category: "travel",
      sourceId: `travel.${mode}`,
      description: `${mode === "transit" ? "Transit fare" : "Rideshare"} to ${destinationName}.`,
    });
  }
  draft = advanceTime(draft, quote.minutes, { reason: `travel from ${originName}` });
  draft.player.locationId = destinationId;
  adjustNeeds(draft, { energy: -quote.energyCost, stress: mode === "rideshare" ? -1 : 0 });
  appendEvent(draft, {
    type: "travel",
    title: `Arrived at ${destinationName}`,
    summary: `${mode === "walk" ? "Walked" : mode === "transit" ? "Took transit" : "Caught a rideshare"} from ${originName} in ${quote.minutes} minutes.`,
    placeId: destinationId,
    causes: [`travel.${mode}`],
    deltas: { cash: -quote.cost, energy: -quote.energyCost, minutes: quote.minutes },
    importance: 1,
  });

  return {
    state: draft,
    actionId: `action.travel.${mode}`,
    success: true,
    outcome: "success",
    message: `Reached ${destinationName} in ${quote.minutes} minutes.`,
    newEventIds: draft.journal.slice(startingEvents).map((event) => event.id),
  };
}

function unavailable(state: GameState, message: string): ActionResult {
  return { state: cloneGameState(state), actionId: "action.travel", success: false, outcome: "unavailable", message, newEventIds: [] };
}

function shortestRoute(
  routes: RouteDefinition[],
  originId: string,
  destinationId: string,
  mode: TravelMode,
): { minutes: number; cost: number } | null {
  const nodes = new Set<string>();
  for (const route of routes) {
    nodes.add(route.fromId);
    nodes.add(route.toId);
  }
  const distances = new Map<string, number>([[originId, 0]]);
  const costs = new Map<string, number>([[originId, 0]]);
  const unsettled = new Set(nodes);

  while (unsettled.size > 0) {
    let current: string | undefined;
    let best = Number.POSITIVE_INFINITY;
    for (const node of unsettled) {
      const distance = distances.get(node) ?? Number.POSITIVE_INFINITY;
      if (distance < best) {
        current = node;
        best = distance;
      }
    }
    if (!current || !Number.isFinite(best)) break;
    if (current === destinationId) return { minutes: best, cost: costs.get(current) ?? 0 };
    unsettled.delete(current);

    for (const route of routes) {
      if (route.fromId !== current && route.toId !== current) continue;
      const duration = route.minutes[mode];
      const segmentCost = route.costs[mode];
      if (duration === null || segmentCost === null) continue;
      const neighbor = route.fromId === current ? route.toId : route.fromId;
      if (!unsettled.has(neighbor)) continue;
      const candidate = best + duration;
      if (candidate < (distances.get(neighbor) ?? Number.POSITIVE_INFINITY)) {
        distances.set(neighbor, candidate);
        costs.set(neighbor, (costs.get(current) ?? 0) + segmentCost);
      }
    }
  }
  return null;
}
