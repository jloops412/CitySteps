# Test & Performance Strategy

## Testing philosophy

Test the systems that make long saves trustworthy: determinism, money/time conservation, pack compatibility, geography, save migration, and source provenance.

## Test tiers

### Unit

- simulation clock/calendar
- conditions/effects
- ledger math
- skill progression
- route-cost calculations
- opportunity weighting/cooldowns
- serialization/migrations

### Property/invariant

Examples:

- time never moves backward through normal advancement;
- money transactions balance against a source/sink/category;
- a character cannot be in two physical places at one time;
- scheduled activities cannot silently overlap unless explicitly allowed;
- pack dependency graph has no unresolved dependencies/cycles where prohibited;
- route paths connect origin/destination;

### Content/schema

CI validates every pack manifest, provenance record, source manifest and structured content file.

### Region QA

- geometry validity
- connectivity
- projection/units
- chunk seams
- attribution completeness
- known-route sanity tests

### Save/replay

Run deterministic headless scenarios for 1, 7, 30, and eventually 365 game-days, compare checkpoints and ensure migrations preserve important state.

### Playtests

Automated tests cannot answer “is this fun?” Seven-day human playtests are a formal gate.

## Performance budgets — initial targets

These are design targets, not release promises:

- 60 FPS target on representative midrange PC at 1080p neighborhood view
- 30 FPS minimum performance mode on supported low-end target hardware
- avoid >16 ms main-thread spikes during normal chunk streaming
- background region streaming should not freeze interaction
- first playable slice memory well below 4 GB; establish measured budgets before scale

## World rendering

Use:

- spatial chunks
- MultiMesh/instancing
- HLOD/impostors
- pooled characters/vehicles
- simplified distant materials
- occlusion where helpful
- asynchronously prepared resources

Do not instantiate every building as a complex independent scene node across an entire county.

## Simulation performance

Simulation is event/schedule-driven where possible, not “tick every person every frame.”

Remote cohorts update at coarse intervals. Fully simulated people are capped by relevance and hardware profile.

## Profiling gates

Before native rewrites:

1. reproduce bottleneck;
2. profile Godot/Python tool path;
3. optimize algorithm/data access;
4. only then consider GDExtension/native code.

## Region Builder performance

Large-source processing happens offline. Prefer reproducibility and bounded memory over shaving seconds. Pyrosm's 2026 out-of-core support is a useful path for larger PBFs.

## CI

Initial CI should remain lightweight and fast: syntax/JSON/manifests/policy checks. Add Godot headless tests once the project includes actual test scenes/scripts.
