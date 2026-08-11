export type EntityId = string;
export type GameMinute = number;

export type AptitudeKey =
  | "grit"
  | "insight"
  | "creativity"
  | "presence"
  | "pace"
  | "precision";

export type NeedKey =
  | "energy"
  | "nourishment"
  | "stress"
  | "social"
  | "purpose"
  | "housingSecurity";

export type SkillKey = "service" | "music" | "performance" | "networking";
export type ReputationKey = "local" | "professional" | "creative";
export type TravelMode = "walk" | "transit" | "rideshare";
export type ActionFamily =
  | "work"
  | "learn"
  | "create"
  | "connect"
  | "travel"
  | "explore"
  | "buy_sell"
  | "maintain"
  | "organize"
  | "negotiate"
  | "improve"
  | "recover";

export interface GameClock {
  /** Integer minutes since Monday 00:00 of the scenario week. */
  minute: GameMinute;
  week: number;
  speed: 0 | 1 | 2 | 4;
  dayLimit: number;
}

export interface RandomState {
  seed: number;
  cursor: number;
}

export interface NeedsState {
  energy: number;
  nourishment: number;
  /** Higher stress is worse; every other need is better when higher. */
  stress: number;
  social: number;
  purpose: number;
  housingSecurity: number;
}

export interface RelationshipState {
  personId: EntityId;
  displayName: string;
  familiarity: number;
  trust: number;
  affection: number;
  professionalRespect: number;
  reliability: number;
  tension: number;
  lastMeaningfulEventId?: EntityId;
}

export interface MoneyEntry {
  id: EntityId;
  minute: GameMinute;
  amount: number;
  balanceAfter: number;
  category: "wage" | "gig" | "food" | "travel" | "housing" | "support" | "project" | "other";
  sourceId: EntityId;
  description: string;
}

export interface EmploymentState {
  jobId: EntityId;
  status: "available" | "applied" | "employed" | "warning" | "ended";
  hourlyWage: number;
  performance: number;
  reliability: number;
  shiftsWorked: number;
  shiftsMissed: number;
  nextShiftMinute?: GameMinute;
}

export interface MusicProjectState {
  id: EntityId;
  title: string;
  stage: "concept" | "draft" | "refined" | "ready" | "released";
  progress: number;
  quality: number;
  awareness: number;
  investedMinutes: number;
  investedMoney: number;
  performances: number;
  audience: number;
  revenue: number;
}

export interface PlayerState {
  id: EntityId;
  displayName: string;
  locationId: EntityId;
  homeId: EntityId;
  cash: number;
  pantryMeals: number;
  aptitudes: Record<AptitudeKey, number>;
  needs: NeedsState;
  skills: Record<SkillKey, number>;
  reputations: Record<ReputationKey, number>;
  relationships: Record<EntityId, RelationshipState>;
  employment: EmploymentState | null;
  musicProject: MusicProjectState;
}

export interface PlaceDefinition {
  id: EntityId;
  name: string;
  shortName: string;
  areaName: string;
  kind: "home" | "commercial" | "venue" | "park" | "community" | "transit";
  description: string;
  tags: string[];
  map: { x: number; y: number };
}

export interface RouteDefinition {
  id: EntityId;
  fromId: EntityId;
  toId: EntityId;
  minutes: Record<TravelMode, number | null>;
  costs: Record<TravelMode, number | null>;
}

export interface JobDefinition {
  id: EntityId;
  title: string;
  employerName: string;
  placeId: EntityId;
  hourlyWage: number;
  shiftMinutes: number;
  description: string;
  skill: SkillKey;
}

export interface OpportunityState {
  id: EntityId;
  definitionId: EntityId;
  title: string;
  description: string;
  placeId?: EntityId;
  availableFromMinute: GameMinute;
  expiresAtMinute: GameMinute;
  status: "upcoming" | "available" | "completed" | "missed" | "declined";
  actionId: EntityId;
  source: "world" | "relationship" | "job" | "creative" | "recovery";
}

export interface RentObligation {
  amount: number;
  dueMinute: GameMinute;
  status: "upcoming" | "due" | "paid" | "late" | "resolved_with_help";
}

export interface LifeEvent {
  id: EntityId;
  minute: GameMinute;
  type:
    | "scenario"
    | "time"
    | "travel"
    | "money"
    | "need"
    | "job"
    | "relationship"
    | "creative"
    | "opportunity"
    | "housing"
    | "recovery";
  title: string;
  summary: string;
  actorIds: EntityId[];
  placeId?: EntityId;
  causes: EntityId[];
  deltas: Record<string, number>;
  importance: 1 | 2 | 3;
  shareability: "safe" | "private";
}

export interface GameFlags {
  eventCounter: number;
  ledgerCounter: number;
  lastProcessedMinute: GameMinute;
  openMicUnlocked: boolean;
  rentRecoveryOffered: boolean;
  weekRecapSeen: boolean;
}

export interface GameState {
  schemaVersion: 1;
  buildVersion: "0.1.0";
  scenarioId: EntityId;
  regionId: EntityId;
  clock: GameClock;
  random: RandomState;
  player: PlayerState;
  places: Record<EntityId, PlaceDefinition>;
  routes: RouteDefinition[];
  jobs: Record<EntityId, JobDefinition>;
  opportunities: OpportunityState[];
  rent: RentObligation;
  ledger: MoneyEntry[];
  journal: LifeEvent[];
  flags: GameFlags;
}

export interface NewGameOptions {
  seed?: number | string;
  playerName?: string;
  scenarioId?: "scenario.core.fresh_start" | "scenario.core.the_dream";
}

export interface ActionChoice {
  id: EntityId;
  family: ActionFamily;
  title: string;
  description: string;
  durationMinutes: number;
  moneyDelta: number;
  placeId?: EntityId;
  opportunityId?: EntityId;
  enabled: boolean;
  disabledReason?: string;
  featured?: boolean;
}

export interface ActionResult {
  state: GameState;
  actionId: EntityId;
  success: boolean;
  outcome: "success" | "mixed" | "setback" | "unavailable";
  message: string;
  newEventIds: EntityId[];
}

export interface TravelQuote {
  originId: EntityId;
  destinationId: EntityId;
  mode: TravelMode;
  minutes: number;
  cost: number;
  energyCost: number;
}

export interface WeeklyRecap {
  title: string;
  subtitle: string;
  daysPlayed: number;
  cashStart: number;
  cashEnd: number;
  income: number;
  spending: number;
  placesVisited: string[];
  highlights: LifeEvent[];
  setbacks: LifeEvent[];
  summary: string;
}
