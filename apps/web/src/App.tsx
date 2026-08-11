import { useEffect, useMemo, useState } from "react";
import {
  advanceTime,
  createInitialGameState,
  deserializeGameState,
  getActiveOpportunities,
  getAvailableActions,
  getClockView,
  getTravelQuotes,
  getUpcomingOpportunities,
  getUrgentPressure,
  getWeeklyRecap,
  isWeekComplete,
  performAction,
  serializeGameState,
  travelTo,
  type ActionChoice,
  type GameState,
  type LifeEvent,
  type TravelMode
} from "@citysteps/sim";
import { CityMap, type MapRoute } from "./map";
import { MAP_PLACES, mapPlaceById, type MapPlace } from "./content/places";

const SAVE_KEY = "citysteps.v0.1.save";
type Tab = "map" | "plan" | "life" | "story";

function loadSavedGame(): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    return deserializeGameState(raw);
  } catch {
    localStorage.removeItem(SAVE_KEY);
    return null;
  }
}

function App() {
  const [game, setGame] = useState<GameState | null>(null);
  const [hasSave, setHasSave] = useState(() => Boolean(loadSavedGame()));
  const [showRecap, setShowRecap] = useState(false);

  const start = (playerName: string, seed: string) => {
    const next = createInitialGameState({ playerName, seed, scenarioId: "scenario.core.the_dream" });
    setGame(next);
    setHasSave(true);
    setShowRecap(false);
  };

  if (!game) {
    return (
      <StartScreen
        hasSave={hasSave}
        onContinue={() => {
          const saved = loadSavedGame();
          if (saved) {
            setGame(saved);
            setShowRecap(isWeekComplete(saved.clock));
          }
        }}
        onStart={start}
      />
    );
  }

  if (showRecap) {
    return (
      <WeekRecap
        game={game}
        onReturn={() => setShowRecap(false)}
        onRestart={() => start(game.player.displayName, "city-steps-v0.1")}
        onExit={() => setGame(null)}
      />
    );
  }

  return (
    <GameShell
      game={game}
      onChange={setGame}
      onWeekComplete={() => setShowRecap(true)}
      onExit={() => setGame(null)}
    />
  );
}

function StartScreen({
  hasSave,
  onContinue,
  onStart
}: {
  hasSave: boolean;
  onContinue: () => void;
  onStart: (name: string, seed: string) => void;
}) {
  const [name, setName] = useState("Alex");
  const [seed, setSeed] = useState("city-steps-v0.1");

  return (
    <main className="start-screen">
      <div className="start-wrap">
        <section className="start-copy" aria-labelledby="game-title">
          <div className="brand-lockup">
            <img src="./city-steps-mark.svg" alt="" />
            <span>City Steps</span>
          </div>
          <p className="eyebrow">Playable v0.1 · Pittsburgh</p>
          <h1 id="game-title">Live the real map.</h1>
          <p className="lead">
            Seven days. One rented room. An unfinished song. Real streets turn every job,
            friendship, meal, and opportunity into a choice about the life you are building.
          </p>
        </section>

        <section className="start-card" aria-labelledby="scenario-title">
          <p className="eyebrow">Scenario · The Dream</p>
          <h2 id="scenario-title">Make something without losing everything else.</h2>
          <p>
            Start in Brookline with $165, rent due Sunday, three possible jobs, one close friend,
            and a creative path that only works if you make time for it.
          </p>
          <div className="scenario-meta" aria-label="Scenario facts">
            <div><strong>7 days</strong><span>20–30 minute story</span></div>
            <div><strong>Real map</strong><span>Offline region snapshot</span></div>
            <div><strong>No combat</strong><span>Pressure makes the story</span></div>
          </div>
          <label className="field-label">
            Character name
            <input value={name} maxLength={24} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="field-label">
            Story seed
            <input value={seed} maxLength={48} onChange={(event) => setSeed(event.target.value)} />
          </label>
          <div className="button-row">
            <button className="btn btn-primary" onClick={() => onStart(name.trim() || "Alex", seed)}>
              Begin the week
            </button>
            {hasSave && (
              <button className="btn btn-secondary" onClick={onContinue}>
                Continue autosave
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function GameShell({
  game,
  onChange,
  onWeekComplete,
  onExit
}: {
  game: GameState;
  onChange: (state: GameState) => void;
  onWeekComplete: () => void;
  onExit: () => void;
}) {
  const [tab, setTab] = useState<Tab>("map");
  const [selectedPlaceId, setSelectedPlaceId] = useState(game.player.locationId);
  const [toast, setToast] = useState<string | null>(null);
  const clock = getClockView(game.clock);
  const currentMapPlace = mapPlaceById.get(game.player.locationId) ?? MAP_PLACES[0]!;
  const selectedMapPlace = mapPlaceById.get(selectedPlaceId) ?? currentMapPlace;
  const pressure = getUrgentPressure(game);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, serializeGameState(game));
  }, [game]);

  useEffect(() => {
    if (game.clock.speed === 0 || isWeekComplete(game.clock)) return;
    const timer = window.setInterval(() => {
      onChange(advanceTime(game, 15 * game.clock.speed, { reason: "letting the plan run" }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [game, onChange]);

  useEffect(() => {
    if (isWeekComplete(game.clock)) onWeekComplete();
  }, [game.clock, onWeekComplete]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const commit = (next: GameState, message?: string) => {
    onChange(next);
    if (message) setToast(message);
  };

  const setSpeed = (speed: 0 | 1 | 2 | 4) => {
    onChange({ ...game, clock: { ...game.clock, speed } });
  };

  const selectTab = (next: Tab) => {
    setTab(next);
    if (next !== "map") setSpeed(0);
  };

  const selectPlace = (place: { id: string }) => {
    setSelectedPlaceId(place.id);
    setTab("map");
    setSpeed(0);
  };

  const route: MapRoute | null =
    selectedPlaceId !== game.player.locationId
      ? { coordinates: [currentMapPlace.coordinates, selectedMapPlace.coordinates] }
      : null;

  const mapPlaces = MAP_PLACES.map((place) => ({
    ...place,
    kind: place.category,
    available: true,
    statusLabel: place.id === game.player.locationId ? "Current location" : place.neighborhood
  }));

  return (
    <main className="game-shell">
      <header className="game-hud" aria-label="Current game status">
        <div className="hud-brand"><img src="./city-steps-mark.svg" alt="" /><span>City Steps</span></div>
        <div className="hud-stat time"><span>Day {clock.dayNumber} · {clock.weekday}</span><strong>{formatClock(clock.hour, clock.minute)}</strong></div>
        <div className="hud-stat"><span>Cash</span><strong>{formatMoney(game.player.cash)}</strong></div>
        <div className="hud-stat energy"><span>Energy</span><strong>{Math.round(game.player.needs.energy)}%</strong></div>
        <div className="speed-controls" aria-label="Time speed">
          {([0, 1, 2, 4] as const).map((speed) => (
            <button
              key={speed}
              className="speed-btn"
              aria-label={speed === 0 ? "Pause time" : `Run time at ${speed} times speed`}
              aria-pressed={game.clock.speed === speed}
              onClick={() => setSpeed(speed)}
            >
              {speed === 0 ? "Ⅱ" : `${speed}×`}
            </button>
          ))}
        </div>
      </header>

      <section className="map-stage" aria-label="Pittsburgh region map">
        <CityMap
          places={mapPlaces}
          player={{ coordinates: currentMapPlace.coordinates, label: `${game.player.displayName} at ${currentMapPlace.shortName}` }}
          selectedPlaceId={selectedPlaceId}
          route={route}
          onPlaceSelect={selectPlace}
          cooperativeGestures
        />
      </section>

      <aside className="desktop-rail" aria-label="This week's direction">
        <p className="eyebrow">Right now</p>
        <h2 style={{ margin: "4px 0 6px" }}>{pressure.label}</h2>
        <p style={{ marginTop: 0, color: "var(--ink-soft)", lineHeight: 1.5 }}>{pressure.detail}</p>
        <div className="info-card" style={{ padding: 12, marginTop: 12 }}>
          <strong>Rent · {formatMoney(game.rent.amount)}</strong>
          <p style={{ marginBottom: 0, color: "var(--ink-soft)", fontSize: ".78rem" }}>
            Due Sunday at 6:00 PM · {game.rent.status.replaceAll("_", " ")}
          </p>
        </div>
        <div className="info-card" style={{ padding: 12, marginTop: 10 }}>
          <strong>{game.player.musicProject.title}</strong>
          <p style={{ marginBottom: 5, color: "var(--ink-soft)", fontSize: ".78rem" }}>
            {Math.round(game.player.musicProject.progress)}% progress · {game.player.musicProject.stage}
          </p>
          <div className="meter-track"><div className="meter-fill" style={{ width: `${game.player.musicProject.progress}%` }} /></div>
        </div>
        <button className="btn btn-secondary" style={{ width: "100%", marginTop: 12 }} onClick={onExit}>Save & exit</button>
      </aside>

      <section className="context-sheet" aria-label={`${tab} panel`}>
        <div className="sheet-handle" aria-hidden="true" />
        {tab === "map" && (
          <PlacePanel
            game={game}
            place={selectedMapPlace}
            onTravel={(mode) => {
              const result = travelTo(game, selectedMapPlace.id, mode);
              commit(result.state, result.message);
              if (result.success) setSelectedPlaceId(selectedMapPlace.id);
            }}
            onAction={(action) => {
              const result = performAction(game, action.id);
              commit(result.state, result.message);
            }}
          />
        )}
        {tab === "plan" && <PlanPanel game={game} onSelectPlace={selectPlace} />}
        {tab === "life" && <LifePanel game={game} />}
        {tab === "story" && <StoryPanel game={game} />}
      </section>

      <nav className="bottom-nav" aria-label="Game sections">
        {([
          ["map", "⌖", "Map"],
          ["plan", "▦", "Plan"],
          ["life", "◉", "Life"],
          ["story", "≡", "Story"]
        ] as const).map(([id, icon, label]) => (
          <button key={id} className="nav-btn" aria-current={tab === id ? "page" : undefined} onClick={() => selectTab(id)}>
            <span aria-hidden="true">{icon}</span>{label}
          </button>
        ))}
      </nav>

      {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}
    </main>
  );
}

function PlacePanel({
  game,
  place,
  onTravel,
  onAction
}: {
  game: GameState;
  place: MapPlace;
  onTravel: (mode: TravelMode) => void;
  onAction: (action: ActionChoice) => void;
}) {
  const isHere = game.player.locationId === place.id;
  const actions = useMemo(
    () =>
      getAvailableActions(game).filter((action) => {
        if (!isHere) return false;
        return !action.placeId || action.placeId === place.id;
      }),
    [game, isHere, place.id]
  );
  const quotes = isHere ? [] : getTravelQuotes(game, place.id);

  return (
    <>
      <header className="sheet-header">
        <div className="sheet-header-copy">
          <p className="eyebrow">{place.neighborhood} · {isHere ? "You are here" : "Destination"}</p>
          <h2>{place.name}</h2>
          <p>{place.description}</p>
        </div>
      </header>
      <div className="sheet-body">
        {!isHere ? (
          <>
            <div className="section-title"><span>Choose how to get there</span><span>Preview</span></div>
            <div className="action-list">
              {quotes.map((quote) => (
                <button key={quote.mode} className="action-card" disabled={quote.cost > game.player.cash} onClick={() => onTravel(quote.mode)}>
                  <div className="action-card-top">
                    <strong>{travelLabel(quote.mode)}</strong>
                    <span style={{ marginLeft: "auto", fontWeight: 900 }}>{quote.minutes} min</span>
                  </div>
                  <div className="impact-chips">
                    <span className="chip">{quote.cost ? formatMoney(-quote.cost) : "Free"}</span>
                    <span className={`chip ${quote.energyCost ? "bad" : ""}`}>{quote.energyCost ? `−${quote.energyCost} energy` : "No energy cost"}</span>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="section-title"><span>Available here</span><span>{actions.filter((action) => action.enabled).length} ready</span></div>
            <div className="action-list">
              {actions.map((action) => (
                <button key={action.id} className={`action-card ${action.featured ? "featured" : ""}`} disabled={!action.enabled} onClick={() => onAction(action)}>
                  <strong>{action.title}</strong>
                  <small>{action.enabled ? action.description : action.disabledReason}</small>
                  <div className="impact-chips">
                    <span className="chip">{formatDuration(action.durationMinutes)}</span>
                    <span className={`chip ${action.moneyDelta > 0 ? "good" : action.moneyDelta < 0 ? "bad" : ""}`}>
                      {action.moneyDelta ? formatMoney(action.moneyDelta) : "$0"}
                    </span>
                    <span className={`chip ${estimatedEnergy(action) < 0 ? "bad" : estimatedEnergy(action) > 0 ? "good" : ""}`}>
                      {estimatedEnergy(action) === 0 ? "Energy varies" : `${estimatedEnergy(action) > 0 ? "+" : ""}${estimatedEnergy(action)} energy`}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function PlanPanel({ game, onSelectPlace }: { game: GameState; onSelectPlace: (place: { id: string }) => void }) {
  const active = getActiveOpportunities(game);
  const upcoming = getUpcomingOpportunities(game).slice(0, 3);
  return (
    <>
      <header className="sheet-header"><div className="sheet-header-copy"><p className="eyebrow">Calendar & pressure</p><h2>Plan the next move</h2><p>Compare openings against travel, rent, energy, and the work you want to make.</p></div></header>
      <div className="sheet-body">
        <div className="section-title"><span>Active opportunities</span><span>{active.length}</span></div>
        <div className="card-list">
          {active.length === 0 && <div className="info-card" style={{ padding: 12 }}>No urgent opening. Build skills, money, or relationships.</div>}
          {active.map((opportunity) => (
            <button key={opportunity.id} className="action-card featured" onClick={() => opportunity.placeId && onSelectPlace({ id: opportunity.placeId })}>
              <strong>{opportunity.title}</strong>
              <small>{opportunity.description}</small>
              <div className="impact-chips"><span className="chip">Ends {getClockView(opportunity.expiresAtMinute).label}</span></div>
            </button>
          ))}
        </div>
        {upcoming.length > 0 && <><div className="section-title" style={{ marginTop: 16 }}><span>Coming up</span></div><div className="card-list">{upcoming.map((opportunity) => <div className="info-card" style={{ padding: 12 }} key={opportunity.id}><strong>{opportunity.title}</strong><p style={{ margin: "5px 0 0", color: "var(--ink-soft)", fontSize: ".76rem" }}>Opens {getClockView(opportunity.availableFromMinute).label}</p></div>)}</div></>}
        <div className="section-title" style={{ marginTop: 16 }}><span>Reachable places</span></div>
        <div className="place-list">
          {MAP_PLACES.map((place) => <button key={place.id} className="place-row" onClick={() => onSelectPlace(place)}><span className="place-dot" /><span className="place-row-copy"><strong>{place.shortName}</strong><span>{place.neighborhood}</span></span><span aria-hidden="true">›</span></button>)}
        </div>
      </div>
    </>
  );
}

function LifePanel({ game }: { game: GameState }) {
  const needs = game.player.needs;
  const maya = game.player.relationships["person.core.fictional.maya"];
  return (
    <>
      <header className="sheet-header"><div className="sheet-header-copy"><p className="eyebrow">{game.player.displayName}</p><h2>A life, not a level</h2><p>Progress is stability, skill, people, and work—not a universal XP bar.</p></div></header>
      <div className="sheet-body">
        <div className="meter-grid">
          <Meter label="Energy" value={needs.energy} />
          <Meter label="Food" value={needs.nourishment} />
          <Meter label="Purpose" value={needs.purpose} />
          <Meter label="Stress" value={needs.stress} stress />
          <Meter label="Social" value={needs.social} />
          <Meter label="Housing" value={needs.housingSecurity} />
        </div>
        <div className="section-title" style={{ marginTop: 16 }}><span>Creative path</span></div>
        <div className="info-card" style={{ padding: 13 }}><strong>{game.player.musicProject.title}</strong><p style={{ color: "var(--ink-soft)", fontSize: ".78rem" }}>{Math.round(game.player.musicProject.progress)}% complete · quality {Math.round(game.player.musicProject.quality)} · audience {game.player.musicProject.audience}</p><div className="meter-track"><div className="meter-fill" style={{ width: `${game.player.musicProject.progress}%` }} /></div></div>
        <div className="section-title" style={{ marginTop: 16 }}><span>Work & people</span></div>
        <div className="card-list">
          <div className="info-card" style={{ padding: 13 }}><strong>{game.player.employment ? game.jobs[game.player.employment.jobId]?.title : "Looking for work"}</strong><p style={{ marginBottom: 0, color: "var(--ink-soft)", fontSize: ".78rem" }}>{game.player.employment ? `${game.player.employment.shiftsWorked} shifts · ${Math.round(game.player.employment.reliability)} reliability` : "Three different work paths put different pressure on the week."}</p></div>
          {maya && <div className="info-card" style={{ padding: 13 }}><strong>Maya · trusted friend</strong><p style={{ marginBottom: 0, color: "var(--ink-soft)", fontSize: ".78rem" }}>Trust {Math.round(maya.trust)} · affection {Math.round(maya.affection)} · reliability {Math.round(maya.reliability)}</p></div>}
        </div>
      </div>
    </>
  );
}

function StoryPanel({ game }: { game: GameState }) {
  const events = [...game.journal].reverse().slice(0, 20);
  return (
    <>
      <header className="sheet-header"><div className="sheet-header-copy"><p className="eyebrow">Life Story</p><h2>What happened here</h2><p>The journal remembers causes and consequences, not only completed objectives.</p></div></header>
      <div className="sheet-body" aria-live="polite">
        {events.map((event) => <JournalItem key={event.id} event={event} />)}
      </div>
    </>
  );
}

function WeekRecap({ game, onReturn, onRestart, onExit }: { game: GameState; onReturn: () => void; onRestart: () => void; onExit: () => void }) {
  const recap = getWeeklyRecap(game);
  return (
    <main className="recap-screen">
      <div className="recap-wrap">
        <section className="recap-hero">
          <p className="eyebrow">Week one complete</p>
          <h1>{recap.title}</h1>
          <p style={{ color: "#dce5f4", fontSize: "1.05rem", lineHeight: 1.6 }}>{recap.subtitle}</p>
        </section>
        <div className="recap-grid">
          <RecapStat value={formatMoney(recap.cashEnd)} label="cash left" />
          <RecapStat value={formatMoney(recap.income)} label="earned" />
          <RecapStat value={`${game.player.musicProject.audience}`} label="music audience" />
          <RecapStat value={`${recap.placesVisited.length}`} label="places reached" />
        </div>
        <section className="start-card">
          <p className="eyebrow">Your story</p>
          <h2>{recap.summary}</h2>
          <div className="section-title" style={{ marginTop: 20 }}><span>Highlights</span></div>
          {recap.highlights.map((event) => <JournalItem key={event.id} event={event} />)}
          {recap.setbacks.length > 0 && <><div className="section-title"><span>Setbacks that changed the route</span></div>{recap.setbacks.map((event) => <JournalItem key={event.id} event={event} />)}</>}
          <div className="button-row" style={{ marginTop: 18 }}>
            <button className="btn btn-primary" onClick={onRestart}>Replay this seed</button>
            <button className="btn btn-secondary" onClick={onReturn}>Review the map</button>
            <button className="btn btn-secondary" onClick={onExit}>Main menu</button>
          </div>
        </section>
      </div>
    </main>
  );
}

function Meter({ label, value, stress = false }: { label: string; value: number; stress?: boolean }) {
  return <div className="meter-card"><div className="meter-label"><span>{label}</span><strong>{Math.round(value)}</strong></div><div className="meter-track"><div className={`meter-fill ${stress ? "stress" : ""}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div></div>;
}

function JournalItem({ event }: { event: LifeEvent }) {
  return <article className="journal-item"><strong>{event.title}</strong><span>{getClockView(event.minute).label} · {event.summary}</span></article>;
}

function RecapStat({ value, label }: { value: string; label: string }) {
  return <div className="recap-stat"><strong>{value}</strong><span>{label}</span></div>;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: value % 1 ? 2 : 0, signDisplay: value ? "auto" : "never" }).format(value);
}

function formatClock(hour: number, minute: number): string {
  const display = hour % 12 || 12;
  return `${display}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function travelLabel(mode: TravelMode): string {
  return mode === "walk" ? "Walk" : mode === "transit" ? "Transit" : "Rideshare";
}

function estimatedEnergy(action: ActionChoice): number {
  if (action.id.includes("sleep")) return 67;
  if (action.id.includes("eat") || action.id.includes("meal")) return 5;
  if (action.id.includes("park_break")) return 6;
  if (action.id.includes("practice")) return -8;
  if (action.id.includes("music.create")) return -12;
  if (action.id.includes("work_shift")) return -18;
  if (action.id.includes("perform") || action.id.includes("gig")) return -14;
  return 0;
}

export default App;
