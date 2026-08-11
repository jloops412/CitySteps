import { MINUTES_PER_DAY } from "./clock.js";
import type { GameState, LifeEvent, WeeklyRecap } from "./types.js";

export function getWeeklyRecap(state: GameState): WeeklyRecap {
  const income = sum(state.ledger.filter((entry) => entry.amount > 0).map((entry) => entry.amount));
  const spending = Math.abs(sum(state.ledger.filter((entry) => entry.amount < 0).map((entry) => entry.amount)));
  const cashStart = round(state.player.cash - income + spending);
  const visitedIds = new Set(
    state.journal.filter((event) => event.type === "travel" && event.placeId).map((event) => event.placeId as string),
  );
  visitedIds.add(state.player.homeId);
  const highlights = importantEvents(state.journal, ["scenario", "job", "creative", "relationship", "housing", "recovery"])
    .filter((event) => !isSetback(event))
    .slice(-6);
  const setbacks = importantEvents(state.journal, ["job", "opportunity", "housing", "creative", "need"])
    .filter(isSetback)
    .slice(-4);
  const daysPlayed = Math.min(state.clock.dayLimit, Math.max(1, Math.ceil(state.clock.minute / MINUTES_PER_DAY)));

  return {
    title: `${state.player.displayName}'s first week`,
    subtitle: buildSubtitle(state),
    daysPlayed,
    cashStart,
    cashEnd: state.player.cash,
    income,
    spending,
    placesVisited: [...visitedIds].map((id) => state.places[id]?.shortName ?? id),
    highlights,
    setbacks,
    summary: buildSummary(state, income, spending, setbacks),
  };
}

function buildSubtitle(state: GameState): string {
  const project = state.player.musicProject;
  if (project.revenue > 0) return "A hobby found its first paying audience.";
  if (project.stage === "released") return "An unfinished idea became a real release.";
  if (state.player.employment?.status === "employed") return "A fragile start became steady work and new choices.";
  if (state.rent.status === "resolved_with_help") return "A housing setback became a relationship story.";
  return "Seven days of tradeoffs on a real map.";
}

function buildSummary(state: GameState, income: number, spending: number, setbacks: LifeEvent[]): string {
  const project = state.player.musicProject;
  const pieces = [
    `${state.player.displayName} earned $${income.toFixed(2)}, spent $${spending.toFixed(2)}, and ended with $${state.player.cash.toFixed(2)}.`,
  ];
  if (state.player.employment && state.player.employment.status !== "ended") {
    const job = state.jobs[state.player.employment.jobId];
    pieces.push(`${job?.title ?? "Work"} produced ${state.player.employment.shiftsWorked} completed shift${state.player.employment.shiftsWorked === 1 ? "" : "s"}.`);
  } else if (state.player.employment?.status === "ended") {
    pieces.push("A job ended, leaving a recovery path instead of a game-over screen.");
  }
  if (project.performances > 0 || project.stage === "released") {
    pieces.push(`${project.title} reached ${project.audience} people across ${project.performances} performance${project.performances === 1 ? "" : "s"}${project.stage === "released" ? " and a release" : ""}.`);
  } else {
    pieces.push(`${project.title} reached ${Math.round(project.progress)}% progress.`);
  }
  if (state.rent.status === "paid") pieces.push("Rent was paid and housing held steady.");
  if (state.rent.status === "resolved_with_help") pieces.push("When rent failed, asking for help created a shared-housing plan.");
  if (setbacks.length > 0) pieces.push(`${setbacks.length} setback${setbacks.length === 1 ? "" : "s"} changed the route through the week without ending it.`);
  return pieces.join(" ");
}

function importantEvents(journal: LifeEvent[], types: LifeEvent["type"][]): LifeEvent[] {
  return journal.filter((event) => event.importance >= 2 && types.includes(event.type));
}

function isSetback(event: LifeEvent): boolean {
  const text = `${event.title} ${event.summary}`.toLowerCase();
  return (
    text.includes("missed") ||
    text.includes("late") ||
    text.includes("ended") ||
    text.includes("passed") ||
    text.includes("sideways") ||
    text.includes("empty") ||
    text.includes("low")
  );
}

function sum(values: number[]): number {
  return round(values.reduce((total, value) => total + value, 0));
}

function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
