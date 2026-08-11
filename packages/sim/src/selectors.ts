import { getClockView, isWeekComplete } from "./clock.js";
import type { GameState, OpportunityState } from "./types.js";

export function getCurrentPlace(state: GameState) {
  return state.places[state.player.locationId];
}

export function getActiveOpportunities(state: GameState): OpportunityState[] {
  return state.opportunities
    .filter((opportunity) => opportunity.status === "available")
    .sort((left, right) => left.expiresAtMinute - right.expiresAtMinute);
}

export function getUpcomingOpportunities(state: GameState): OpportunityState[] {
  return state.opportunities
    .filter((opportunity) => opportunity.status === "upcoming")
    .sort((left, right) => left.availableFromMinute - right.availableFromMinute);
}

export function getDaysRemaining(state: GameState): number {
  if (isWeekComplete(state.clock)) return 0;
  return Math.max(0, state.clock.dayLimit - Math.floor(state.clock.minute / 1440));
}

export function getUrgentPressure(state: GameState): { label: string; detail: string; severity: "low" | "medium" | "high" } {
  if (state.player.needs.energy < 20) return { label: "Energy", detail: "Rest before the next large commitment.", severity: "high" };
  if (state.player.needs.nourishment < 20) return { label: "Food", detail: "Use the pantry, buy food, or pursue support.", severity: "high" };
  if (state.rent.status === "late") return { label: "Housing", detail: "Rent is late; a recovery conversation is available.", severity: "high" };
  if (state.rent.status === "upcoming" && state.rent.dueMinute - state.clock.minute < 1440) {
    return { label: "Rent", detail: `$${state.rent.amount} is due within a day.`, severity: "high" };
  }
  const nextOpportunity = getActiveOpportunities(state)[0];
  if (nextOpportunity) return { label: "Opportunity", detail: nextOpportunity.title, severity: "medium" };
  return { label: "Direction", detail: "Build income, relationships, or the project.", severity: "low" };
}

export function getNetCashFlow(state: GameState): number {
  return Math.round(state.ledger.reduce((total, entry) => total + entry.amount, 0) * 100) / 100;
}
