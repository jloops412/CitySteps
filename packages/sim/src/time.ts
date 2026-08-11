import { MINUTES_PER_DAY } from "./clock.js";
import { appendEvent, adjustNeeds } from "./journal.js";
import { cloneGameState } from "./save.js";
import type { GameState } from "./types.js";

export interface AdvanceTimeOptions {
  reason?: string;
}

/**
 * Advances deterministic simulation time and processes deadlines. Presentation
 * can animate the result, but should never drive this clock from frame time.
 */
export function advanceTime(state: GameState, minutes: number, options: AdvanceTimeOptions = {}): GameState {
  if (!Number.isInteger(minutes) || minutes < 0) throw new Error("Time advancement must be a non-negative integer minute count.");
  if (minutes === 0) return cloneGameState(state);

  const draft = cloneGameState(state);
  const previousMinute = draft.clock.minute;
  const weekEnd = draft.clock.dayLimit * MINUTES_PER_DAY;
  const nextMinute = Math.min(previousMinute + minutes, weekEnd);
  const elapsed = nextMinute - previousMinute;
  draft.clock.minute = nextMinute;

  applyBackgroundPressure(draft, elapsed);
  processDayBoundaries(draft, previousMinute, nextMinute, options.reason);
  processOpportunities(draft, previousMinute, nextMinute);
  processShiftDeadline(draft, previousMinute, nextMinute);
  processRentDeadline(draft, previousMinute, nextMinute);
  draft.flags.lastProcessedMinute = nextMinute;
  return draft;
}

function applyBackgroundPressure(state: GameState, elapsedMinutes: number): void {
  const hours = elapsedMinutes / 60;
  const before = { ...state.player.needs };
  adjustNeeds(state, {
    energy: -0.7 * hours,
    nourishment: -0.85 * hours,
    stress: 0.16 * hours,
    social: -0.12 * hours,
    purpose: -0.06 * hours,
  });

  if (before.energy >= 20 && state.player.needs.energy < 20) {
    appendEvent(state, {
      type: "need",
      title: "Running on empty",
      summary: "Low energy is narrowing the good options. Rest would restore capacity; pushing through remains possible.",
      deltas: { energy: state.player.needs.energy - before.energy },
      importance: 2,
    });
  }
  if (before.nourishment >= 20 && state.player.needs.nourishment < 20) {
    appendEvent(state, {
      type: "need",
      title: "The pantry matters",
      summary: "Food security is low. A meal, groceries, or community help can turn the day around.",
      deltas: { nourishment: state.player.needs.nourishment - before.nourishment },
      importance: 2,
    });
  }
}

function processDayBoundaries(state: GameState, from: number, to: number, reason?: string): void {
  const firstBoundary = (Math.floor(from / MINUTES_PER_DAY) + 1) * MINUTES_PER_DAY;
  for (let boundary = firstBoundary; boundary <= to; boundary += MINUTES_PER_DAY) {
    const dayNumber = Math.floor(boundary / MINUTES_PER_DAY) + 1;
    if (boundary < state.clock.dayLimit * MINUTES_PER_DAY) {
      appendEvent(state, {
        minute: boundary,
        type: "time",
        title: `Day ${dayNumber} begins`,
        summary: reason ? `A new day begins after ${reason}.` : "The calendar moves on; obligations and opportunities do too.",
        importance: 1,
      });
    }
  }
  if (from < state.clock.dayLimit * MINUTES_PER_DAY && to >= state.clock.dayLimit * MINUTES_PER_DAY) {
    appendEvent(state, {
      minute: state.clock.dayLimit * MINUTES_PER_DAY,
      type: "time",
      title: "The first week is complete",
      summary: "There is no universal win screen. The work, people, setbacks, and momentum now tell the story.",
      importance: 3,
    });
  }
}

function processOpportunities(state: GameState, from: number, to: number): void {
  for (const opportunity of state.opportunities) {
    if (opportunity.status === "upcoming" && opportunity.availableFromMinute <= to) {
      opportunity.status = "available";
      appendEvent(state, {
        minute: Math.max(from, opportunity.availableFromMinute),
        type: "opportunity",
        title: opportunity.title,
        summary: opportunity.description,
        placeId: opportunity.placeId,
        causes: [opportunity.definitionId],
        importance: 2,
      });
    }
    if (opportunity.status === "available" && opportunity.expiresAtMinute < to) {
      opportunity.status = "missed";
      appendEvent(state, {
        minute: opportunity.expiresAtMinute,
        type: "opportunity",
        title: "An opening passed",
        summary: `${opportunity.title} expired. Missing it changes this week; it does not end the story.`,
        placeId: opportunity.placeId,
        causes: [opportunity.id],
        importance: 2,
      });
    }
  }
}

function processShiftDeadline(state: GameState, from: number, to: number): void {
  const employment = state.player.employment;
  if (!employment || !employment.nextShiftMinute || employment.status === "ended") return;
  let missAt = employment.nextShiftMinute + 120;
  while (employment.status !== "ended" && from < missAt && to >= missAt) {
    employment.shiftsMissed += 1;
    employment.reliability = Math.max(0, employment.reliability - 18);
    employment.status = employment.shiftsMissed >= 2 ? "ended" : "warning";
    appendEvent(state, {
      minute: missAt,
      type: "job",
      title: employment.status === "ended" ? "The counter moved on" : "A shift was missed",
      summary:
        employment.status === "ended"
          ? "The job ended after repeated missed shifts, but other work and support paths remain open."
          : "The manager kept the next shift open, with less trust and a warning.",
      causes: [employment.jobId],
      deltas: { reliability: -18 },
      importance: 3,
    });
    if (employment.status !== "ended") {
      employment.nextShiftMinute = (employment.nextShiftMinute ?? missAt - 120) + MINUTES_PER_DAY;
      missAt = employment.nextShiftMinute + 120;
    } else {
      offerJobRecovery(state);
    }
  }
}

function offerJobRecovery(state: GameState): void {
  if (state.opportunities.some((opportunity) => opportunity.id === "opportunity.recovery.market_01")) return;
  state.opportunities.push({
    id: "opportunity.recovery.market_01",
    definitionId: "opportunity.core.second_chance_job",
    title: "A longer commute, a clean slate",
    description: "The Dormont market still needs help. It is farther away, but the week is not over.",
    placeId: "place.region.pittsburgh.dormont.market_01",
    availableFromMinute: state.clock.minute,
    expiresAtMinute: state.clock.dayLimit * MINUTES_PER_DAY,
    status: "available",
    actionId: "action.job.accept_market",
    source: "recovery",
  });
}

function processRentDeadline(state: GameState, from: number, to: number): void {
  if (state.rent.status === "paid" || state.rent.status === "resolved_with_help") return;
  if (from < state.rent.dueMinute && to >= state.rent.dueMinute) {
    state.rent.status = "late";
    adjustNeeds(state, { housingSecurity: -22, stress: 16 });
    appendEvent(state, {
      minute: state.rent.dueMinute,
      type: "housing",
      title: "Rent came due",
      summary: "There was not enough set aside in time. A late payment, honest conversation, or shared-housing recovery can still stabilize things.",
      causes: ["obligation.save.rent"],
      deltas: { housingSecurity: -22, stress: 16 },
      importance: 3,
    });
    if (!state.flags.rentRecoveryOffered) {
      state.flags.rentRecoveryOffered = true;
      state.opportunities.push({
        id: "opportunity.recovery.housing_01",
        definitionId: "opportunity.core.housing_recovery",
        title: "Call Maya and be honest",
        description: "A trusted friend may know a temporary roommate arrangement. Asking costs pride, not a life.",
        availableFromMinute: state.rent.dueMinute,
        expiresAtMinute: state.clock.dayLimit * MINUTES_PER_DAY,
        status: "available",
        actionId: "action.recovery.housing_call",
        source: "recovery",
      });
    }
  } else if (to >= state.rent.dueMinute && state.rent.status === "upcoming") {
    state.rent.status = "due";
  }
}
