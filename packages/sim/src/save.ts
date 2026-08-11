import type { GameState } from "./types.js";

export const SAVE_SCHEMA_VERSION = 1 as const;

export function serializeGameState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeGameState(serialized: string): GameState {
  let candidate: unknown;
  try {
    candidate = JSON.parse(serialized);
  } catch {
    throw new Error("City Steps save is not valid JSON.");
  }
  assertGameState(candidate);
  return candidate;
}

export function cloneGameState(state: GameState): GameState {
  return deserializeGameState(serializeGameState(state));
}

export function getSaveFingerprint(state: GameState): string {
  const serialized = serializeGameState(state);
  let hash = 2166136261;
  for (let index = 0; index < serialized.length; index += 1) {
    hash ^= serialized.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function assertGameState(candidate: unknown): asserts candidate is GameState {
  if (!candidate || typeof candidate !== "object") throw new Error("City Steps save is empty.");
  const value = candidate as Partial<GameState>;
  if (value.schemaVersion !== SAVE_SCHEMA_VERSION) {
    throw new Error(`Unsupported City Steps save schema: ${String(value.schemaVersion)}.`);
  }
  if (!value.clock || !Number.isInteger(value.clock.minute) || value.clock.minute < 0) {
    throw new Error("City Steps save has an invalid simulation clock.");
  }
  if (!value.player || typeof value.player.cash !== "number" || typeof value.player.locationId !== "string") {
    throw new Error("City Steps save has invalid player state.");
  }
  if (!value.places || !value.places[value.player.locationId]) {
    throw new Error("City Steps save references an unknown player location.");
  }
  if (!Array.isArray(value.journal) || !Array.isArray(value.ledger) || !Array.isArray(value.opportunities)) {
    throw new Error("City Steps save is missing journal, ledger, or opportunity state.");
  }
}
