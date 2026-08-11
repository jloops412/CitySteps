# City Steps — Game Bible

## 1. Vision

City Steps is a **real-place life strategy simulator**. It uses open/authorized geospatial data to reconstruct recognizable regions, then overlays a stylized, performant life simulation and authored regional content.

The world itself is a strategic system: where the character lives affects rent, commute, social access, jobs, services, hobbies, events, transportation, weather exposure, and opportunity. The same player archetype should feel different in Pittsburgh, Loudoun, London, Tokyo, or a historical Pittsburgh Era Pack because real geography and regional systems alter their choices.

## 2. Design pillars

### P1 — Real places create emotional attachment

Players should recognize towns, neighborhoods, roads, hills, bridges, parks, transit, and selected locations. “That is actually my area” is a core delight.

### P2 — The player is a person, not a god

You cannot be everywhere, afford everything, master everything, or control the city. The city exists around you.

### P3 — Meaningful choices, not chores

Realistic systems should create tradeoffs. They should not create constant meter babysitting. Time-compress routine activities and reserve direct interaction for meaningful decisions.

### P4 — Characters change the experience

Different characters see different verbs, reactions, contacts, strengths, risks, and opportunities. Character selection is gameplay.

### P5 — Failure makes stories

Missing rent, losing a job, breaking a car, failing a release, or closing a business should normally redirect the story rather than end the save.

### P6 — Local authenticity is broad

Pittsburgh content includes Pittsburghese and familiar foods, but the region is not reduced to “yinzer jokes.” Reflect geography, neighborhoods, arts, universities, healthcare, technology, sports, outdoors, industry, immigration, food, music, architecture, subcultures, suburbs/exurbs, and history.

### P7 — Modular forever

Core systems are world-agnostic. Region, Era, Culture, Character, Campaign, Creator, Business, and Event packs carry variation.

### P8 — Shareable because stories are interesting

Virality should come from emergent outcomes, hometown recognition, challenges, recaps, creator scenarios, and eras — not referral spam.

## 3. Modes

### Sandbox

Create/select a character and define aspirations. No singular ending.

### Scenarios

Curated constraints/objectives using the same simulation:

- Fresh Start — arrive with little money and limited contacts
- The Grind — stabilize housing and income
- The Dream — pursue a creative career while surviving financially
- Side Hustle — turn a hobby into meaningful income
- No Car — build a viable life without personal car ownership
- Back Home — returning resident with old relationships and changed geography
- Build It — progress from employment to a sustainable small business

### Character/Campaign Packs

Later packs can provide authored campaigns with unique characters while reusing the same simulation. Creator packs can radically change tone and verbs without forking Core.

## 4. Day structure

Game time is accelerated and controllable: pause, 1x, 2x, 4x, and skip-until-next-decision where safe.

A day exposes:

- fixed commitments (work/school/appointments)
- deadlines (rent, bills, applications)
- scheduled social/event opportunities
- dynamic opportunities
- personal goals/projects
- routine needs
- travel time/cost

The player plans, then continually replans as consequences and opportunities occur.

## 5. Strategic resources

Primary resources are deliberately ordinary:

- **Time** — nonrenewable within the day
- **Money** — liquidity, income, expenses, debt/savings
- **Energy/Capacity** — determines what can reasonably be done
- **Mobility** — available modes and reachable places
- **Relationships** — trust, support, information, collaboration
- **Skills** — capability and quality
- **Reputation** — context-specific social/business/creative standing
- **Assets** — housing, vehicles, equipment, tools, creative catalog, business assets

Regional cultural items (pierogies, gumbands, etc.) are items/mechanics, not joke replacements for all economic resources.

## 6. Needs / life pressure

Use slow-moving pressures rather than frantic Sims-style meters:

- housing security
- food/basic needs
- energy/rest
- general wellbeing
- social connection
- purpose/satisfaction

A player should be able to spend an in-game workday without stopping four times to micromanage bodily functions.

## 7. Employment

Jobs include:

- requirements
- schedule/flexibility
- pay
- commute
- stability
- stress/capacity cost
- advancement/skill growth
- workplace relationships
- occasional meaningful shift events

Normal shifts time-compress. Active minigames are optional and only justified for professions where the activity itself is fun.

Unemployment and underemployment are valid states. Support programs may bridge gaps.

## 8. Public/community support

Model `SupportProgram` generically. Region Packs configure eligibility abstractions, duration, application friction, and benefit type.

The system must not claim to be a real eligibility calculator. Assistance is not framed as cheating or moral failure; it is one available life strategy with tradeoffs.

## 9. Housing

Housing affects:

- recurring cost
- commute/location
- capacity/comfort
- storage
- roommates/household relationships
- workspace
- parking/mobility
- eligibility for home-based hobbies/businesses

Players may begin with family, couch-surfing, a room, shared rental, apartment, etc. Housing instability creates branches, not automatic game-over.

## 10. Transportation

Movement should be strategic rather than tedious. Modes can include walking, cycling, transit, rideshare/taxi, personal/borrowed vehicles, and region-specific modes.

Each route has time, monetary cost, reliability, accessibility, and potentially energy/weather impacts.

Early simulation should use graph routing and aggregate congestion modifiers, **not** full citywide individual vehicle microsimulation.

## 11. Relationships

Relationships have contextual dimensions rather than one universal friendship meter, e.g. familiarity, trust, affection, professional respect, reliability, conflict/tension.

Contacts can unlock information/opportunities but should not be pure stat buffs. Social support matters when the player is under pressure.

## 12. Hobbies and side income

Universal progression:

**interest → practice → skill → hobby output → paid opportunity → side hustle → profession/business (optional)**

Examples: music, photography, cooking, gardening, woodworking, comedy, writing, gaming/content, crafts, fitness, outdoors, sports.

Not every hobby needs a full minigame. Build on Activity + Skill + Item + Opportunity systems.

## 13. Creative careers

Creative careers are a showcase system, especially music.

Pipeline:

**Practice → Create → Refine → Package → Release/Perform → Promote → Audience Response → Revenue/Reputation → Learn**

Inputs include skill, quality, time, budget, collaborators, venue, audience fit, promotional planning, catalog history, consistency, luck, and local/network effects.

Players must be able to pursue poor strategies (e.g. spend heavily recording and release immediately with no promotion) and experience believable outcomes. Viral surprises can occur but should be rare and systemically explainable.

## 14. Entrepreneurship

Business is intentionally harder than employment.

Systems:

- startup capital
- location/lease/home operation
- permits/licensing abstraction
- equipment/assets
- pricing
- capacity
- demand
- marketing
- staffing
- customer satisfaction/reputation
- cash flow
- failure/closure

Progression can move from occasional gig → side business → formal business → staff/location expansion.

## 15. Education and skills

Education trades money/time for skills, credentials, contacts, and opportunity access. Support formal schooling, training/certifications, mentorship, and self-study through universal systems.

## 16. Opportunity Director

A deterministic, data-driven Opportunity Director creates situations from:

- character state/tags/skills
- relationships
- location/neighborhood
- calendar/time/season
- weather
- employment/business state
- regional events
- city demand
- random seed
- campaign rules

Runtime LLMs are not necessary. Authored templates plus systemic variables provide safer, reproducible content and allow strict creator canon.

## 17. Conflict without combat

Real life can contain crime, arguments, accidents, emergencies, and fights, but the game has no combat input loop. Possible responses include leave, de-escalate, call someone, call services/security, help afterward, avoid, document, or accept consequences.

No fighting skill tree, HP combat loop, weapon inventory meta, or enemies.

## 18. Progression

Do not use a universal “Level 42 Human.” Progress is visible through:

- life stability
- skill growth
- career
- education
- money/debt/savings
- housing
- vehicles/equipment
- relationships
- reputation
- audience/creative catalog
- businesses
- neighborhood knowledge
- milestones/experiences

## 19. Life Story

The save maintains an event journal that can generate meaningful recaps:

- moves
- jobs hired/lost/promoted
- income and major spending
- relationships formed/changed
- creative works released
- gigs/events
- business milestones
- places discovered
- major setbacks/recoveries

This journal powers end-of-week/month recaps and shareable story cards.

## 20. World simulation scale

Never simulate every real resident as an individual.

- **Active/local:** fully instantiated important/nearby people and vehicles.
- **District:** lightweight scheduled agents/cohorts where gameplay requires them.
- **Remote region:** aggregate population/demand/economic models.

Promote/demote entities between simulation levels while preserving statistically important state.
