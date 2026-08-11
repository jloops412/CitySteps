import assert from "node:assert/strict";
import test from "node:test";
import {
  createInitialGameState,
  deserializeGameState,
  getSaveFingerprint,
  performAction,
  serializeGameState,
  travelTo,
} from "../dist/index.js";

test("same seed and commands produce the same save", () => {
  const play = () => {
    let state = createInitialGameState({ seed: "deterministic-week" });
    state = performAction(state, "action.music.create").state;
    state = performAction(state, "action.social.call_maya").state;
    return state;
  };
  assert.equal(getSaveFingerprint(play()), getSaveFingerprint(play()));
});

test("travel conserves one player location and charges its quoted cost", () => {
  const initial = createInitialGameState();
  const result = travelTo(initial, "place.region.pittsburgh.brookline.boulevard", "walk");
  assert.equal(result.success, true);
  assert.equal(result.state.player.locationId, "place.region.pittsburgh.brookline.boulevard");
  assert.equal(result.state.player.cash, initial.player.cash);
  assert.ok(result.state.clock.minute > initial.clock.minute);
});

test("save serialization round-trips canonical state", () => {
  const state = performAction(createInitialGameState({ playerName: "River" }), "action.music.create").state;
  const restored = deserializeGameState(serializeGameState(state));
  assert.deepEqual(restored, state);
});
