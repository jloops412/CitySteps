# City Steps — Canonical Handoff

**Status:** pre-production foundation, August 2026.

This document captures the product direction the owner has locked sufficiently for implementation. The next agents should build against it rather than resume open-ended concept ideation.

## One-sentence product

**City Steps is a character-driven, non-combat life strategy game that turns legitimate real-world places into stylized playable simulations where limited people build lives under time, money, mobility, social, and opportunity pressures.**

Working public-facing phrase: **“Live the real map.”**

## Why it should exist

Most life simulations use fictional geography. Most real-map products are navigation utilities, geospatial visualizers, location games, property economies, or crypto-adjacent virtual land systems. City Steps aims at a different space: **the emotional recognition of a real hometown plus the systems depth and replayability of a good life/strategy simulation.**

The initial flagship is Pittsburgh / Southwestern Pennsylvania because it is geographically distinctive and culturally deep, not because the engine is Pittsburgh-specific. Later Region Packs must support the DMV (including Loudoun County) and ultimately arbitrary world regions.

## Player fantasy

The player chooses/creates a person, begins with a life situation, and tries to make something of that life in a real place. Their goal may be stability, family, education, a career, art/music, local reputation, entrepreneurship, exploration, wealth, community involvement, or some combination. There is no universal “correct life.”

A typical day is a strategic puzzle:

- rent is approaching;
- work has a schedule and commute;
- a better job interview competes with another obligation;
- a friend invites the character somewhere;
- a hobby/creative project needs time and money;
- a local opportunity will expire;
- sleep/energy and transport constrain the plan.

**Time and opportunity cost create tension instead of combat.**

## Core loop

**PLAN → TRAVEL → DO → CONSEQUENCE → GROW → REPLAN**

1. Review calendar, money, obligations, needs, opportunities, messages, and map.
2. Choose activities and destinations.
3. Travel using real geography and available mobility.
4. Resolve activity/interactions using character traits, skills, relationships, items, place, time, and simulation state.
5. Advance consequences: money, skills, reputation, relationships, wellbeing, job/business state, city demand, future opportunities.
6. Replan as the world changes.

## Gameplay identity

### Yes

- life strategy
- character selection/customization
- expressive characters and different interaction options
- employment and unemployment
- government/community support systems as legitimate strategies, abstracted by region
- rent, bills, housing, roommates, moving
- walking, transit, vehicles, commute tradeoffs
- hobbies that can remain hobbies or become side income/careers
- deep creative-career paths, especially music/content/performance
- entrepreneurship that is possible but materially harder/riskier than employment
- relationships, contacts, reputation, social support
- education and skills
- exploration and local familiarity
- events, seasons, weather, neighborhood conditions
- real businesses/venues when rights/data policy allows
- fictional and later licensed creator campaigns
- historical/nostalgia Era Packs
- optional future real-world event and AR companion integrations

### No

- combat loop
- weapons progression
- enemy factions/territory conquest
- zombie/survival-horror framing
- forced walking-simulator traversal
- crypto requirement
- speculative tradeable real-property tokens
- runtime generative AI dependency
- unapproved AI-created real-person dialogue/lore
- dependence on live OSM tile servers
- entire-city per-human microscopic simulation

## Character philosophy

The player is not an invisible mayor. A selected character is the lens through which the same world is experienced.

Characters vary through:

- aptitudes and skills
- interests and aspirations
- personality/tags
- relationships and contacts
- starting money/housing/assets
- expressions/animation/portrait sets
- dialogue style
- available interaction verbs
- unique/signature items
- opportunity weighting
- campaign-specific story content

The underlying city simulation remains universal.

### Core aptitudes

Use non-combat equivalents of RPG class differentiation:

- **Grit** — endurance, physical/manual tasks, persistence
- **Insight** — analysis, planning, learning, technical thinking
- **Creativity** — art, invention, music, unconventional solutions
- **Presence** — persuasion, performance, networking, social reach
- **Pace** — mobility, gig throughput, multitasking, quick execution
- **Precision** — craft, quality, detail, specialized tasks

Do not lock players into permanent classes. Life changes people.

## Real creators

Fictional characters prove the character/content architecture first. Real creators come later.

Joe Long is specifically deferred until the provenance/approval system is mature. Joe is strongly opposed to AI use; his eventual content must only contain verified existing canon or material he explicitly supplies/approves. Do not infer what Joe, Don, Deb, Doug, or Glen “would say/do.”

## Real map philosophy

The world must be geographically authentic without becoming a heavy digital twin.

- real streets
- real municipality/neighborhood structure
- real rivers/topography
- real building footprints where available
- real transit geometry/schedules where data permits
- real parks/POIs where appropriate
- stylized procedural buildings and vegetation
- custom “hero” landmarks only where value justifies effort

**Geographically authentic + artistically interpreted.**

## First slice

Use a compact Pittsburgh area that tests multiple jurisdiction and transport patterns: **Brookline / Dormont / Beechview**, with adjacent connections as needed. This gives city neighborhood + independent borough + hills + transit + commercial streets + residential blocks.

Wave 1 should use fictionalized occupants/businesses in real footprints unless a factual business layer is explicitly cleared.

## Prototype outcome

A tester should be able to say something like:

> “I started nearly broke, took a job I could reach without a car, skipped a shift to play an open mic, made a useful contact, missed rent, moved in with a roommate, sold photos for extra cash, and by day seven had a better job interview and a small audience for my music.”

If the systems cannot generate stories like that, expanding geographic coverage is the wrong next step.
