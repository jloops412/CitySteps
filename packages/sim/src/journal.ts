import type { GameState, LifeEvent, MoneyEntry, NeedKey, RelationshipState } from "./types.js";

type EventDraft = Omit<LifeEvent, "id" | "minute" | "actorIds" | "causes" | "deltas" | "shareability"> &
  Partial<Pick<LifeEvent, "minute" | "actorIds" | "causes" | "deltas" | "shareability">>;

export function appendEvent(state: GameState, event: EventDraft): LifeEvent {
  const record: LifeEvent = {
    id: `event.${state.flags.eventCounter}`,
    minute: event.minute ?? state.clock.minute,
    actorIds: event.actorIds ?? [state.player.id],
    causes: event.causes ?? [],
    deltas: event.deltas ?? {},
    shareability: event.shareability ?? "safe",
    ...event,
  };
  state.flags.eventCounter += 1;
  state.journal.push(record);
  return record;
}

export function changeMoney(
  state: GameState,
  amount: number,
  details: Omit<MoneyEntry, "id" | "minute" | "amount" | "balanceAfter">,
): MoneyEntry {
  state.player.cash = roundMoney(state.player.cash + amount);
  const entry: MoneyEntry = {
    id: `ledger.${state.flags.ledgerCounter}`,
    minute: state.clock.minute,
    amount: roundMoney(amount),
    balanceAfter: state.player.cash,
    ...details,
  };
  state.flags.ledgerCounter += 1;
  state.ledger.push(entry);
  appendEvent(state, {
    type: "money",
    title: amount >= 0 ? "Money in" : "Money out",
    summary: details.description,
    causes: [details.sourceId],
    deltas: { cash: amount },
    importance: Math.abs(amount) >= 50 ? 2 : 1,
  });
  return entry;
}

export function adjustNeeds(state: GameState, deltas: Partial<Record<NeedKey, number>>): void {
  for (const [key, delta] of Object.entries(deltas) as [NeedKey, number][]) {
    state.player.needs[key] = clamp(state.player.needs[key] + delta, 0, 100);
  }
}

export function adjustRelationship(
  state: GameState,
  personId: string,
  deltas: Partial<Omit<RelationshipState, "personId" | "displayName" | "lastMeaningfulEventId">>,
): RelationshipState | undefined {
  const relationship = state.player.relationships[personId];
  if (!relationship) return undefined;
  for (const [key, delta] of Object.entries(deltas) as [keyof typeof deltas, number][]) {
    const current = relationship[key];
    if (typeof current === "number") {
      (relationship[key] as number) = clamp(current + delta, 0, 100);
    }
  }
  return relationship;
}

export function clamp(value: number, minimum = 0, maximum = 100): number {
  return Math.max(minimum, Math.min(maximum, value));
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
