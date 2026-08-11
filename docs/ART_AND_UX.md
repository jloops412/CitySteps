# Art Direction & UI/UX

## Art target

**Stylized modern city-sim 3D.**

Avoid:

- Minecraft/voxel look
- pixel-art world as primary presentation
- photorealistic digital-twin burden
- generic mobile-city-builder toy plasticity

Aim for:

- clean geometry
- readable silhouettes
- attractive terrain/water
- recognizable street/block/building patterns
- model-railroad sense of place
- modern lighting without extreme GPU cost
- expressive stylized people

## Visual fidelity hierarchy

The player's eye should recognize, in order:

1. terrain/rivers/coastline
2. street pattern and major infrastructure
3. neighborhood/building massing
4. regional architectural character
5. hero landmarks/venues
6. people/vehicles/activity

Not every façade needs literal replication.

## Buildings

Procedural building system uses real footprints plus tags/height inference. Regional Style Kits define:

- wall materials
- roof families
- setbacks/yards
- storefront patterns
- porches/stoops
- industrial/commercial patterns
- vegetation/props

Pittsburgh kits should distinguish rowhouses, detached hillside homes, neighborhood storefronts, industrial structures, suburban forms, etc. Do not use one “Pittsburgh house.”

## Characters

Use moderately stylized human proportions, good silhouettes, readable outfits, economical animation. Avoid chibi/bobblehead and hyperreal uncanny-valley targets.

Use higher-fidelity 2D illustrated/animated portraits for dialogue/expressions if that provides better creator scalability than full facial rigs.

## Camera levels

### Region view

High-level strategy: places, opportunities, commute lines, neighborhood labels, traffic/conditions, character locations. On mobile this is the default portrait surface, with details in a bottom sheet.

### Neighborhood view

Primary city-sim view: tilted 3D, buildings/roads/vehicles/people, selectable places and activities.

### Local/interaction view

Closer context around a venue/building/block, character visible, interactables and conversations readable. It does not become a free-roam WASD action game.

## Navigation

Tap/click destinations and activities. Route is visible. Character travels; player can follow, speed time, or manage other screens while travel completes. Every map action also exists in a reachable-places list; no action is hover-, drag-, right-click-, or long-press-only.

## HUD principles

Persistent top-level information:

- date/time + speed controls
- current money / urgent financial flags
- character portrait/state
- current/next commitment
- actionable notifications

Map remains the dominant canvas.

Avoid one enormous menu tree. Contextual actions should appear on selected character/place/activity.

## Planning UI

Calendar/time budget is a first-class strategic surface. Player should be able to see conflicts, estimated travel time, deadlines and commitments before confirming a plan.

## Information density

Support casual players with progressive disclosure:

- simple top-level status
- hover/expand for detail
- advanced panels for power users

Do not remove depth; organize it.

## Accessibility baseline

Plan from first prototype for:

- scalable UI/text
- touch first, plus keyboard and mouse; controller mapping architecture later
- 44×44 CSS-pixel minimum touch targets and safe-area inset support
- semantic controls, logical focus order and a text/list equivalent for map content
- high-contrast/color-blind-safe states
- icons + text, not color alone
- reduced motion/camera shake
- subtitle/text speed controls
- pausable decision prompts
- clear time acceleration controls
- remappable actions later

## Performance art budget

Prefer instancing, HLOD, texture atlases, repeated regional kits and baked distant geometry. Detail should concentrate where the player is looking, not across the entire loaded region.
