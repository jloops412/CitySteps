# Simulation Systems Specification

## 1. Simulation clock

Canonical time unit: integer game minute. Activities reserve/consume time ranges. High-frequency visual motion is presentation-only.

Calendar supports:

- day/week/month/year
- seasons
- weekday/weekend
- regional holidays/event calendars
- Era Pack calendars
- fixed commitments/deadlines

## 2. Person state

A person state references an immutable Person/Character definition plus save-state values:

- location
- household/housing
- money/accounts/debt
- schedule
- aptitudes
- learned skills
- interests
- general wellbeing/energy
- possessions/assets
- employment/education
- hobbies/projects
- reputation dimensions
- relationships
- knowledge/discovered places
- goals/aspirations
- current effects/statuses

## 3. Economy

Model understandable cash flow rather than financial-accounting cosplay.

Core:

- cash/liquid balance
- recurring expenses
- wages/gig income
- business income/expenses
- debt/repayment (later depth)
- savings
- taxes as appropriate abstraction by campaign/region
- price indices by region/era

Every money event should have a category/source so Life Story and analytics can explain outcomes.

## 4. Needs/wellbeing

Suggested variables:

- energy
- nourishment/basic-needs security
- stress/load
- social connection
- purpose/satisfaction
- housing security

Use thresholds/trends and recovery modifiers. Avoid second-by-second meter decay.

## 5. Activity system

All major actions share a common contract:

```text
ActivityDefinition
- id
- tags
- duration model
- location requirements
- schedule requirements
- money inputs/outputs
- skill checks/contributions
- need effects
- relationship effects
- conditions
- outcome table
- interruption policy
- presentation hook
```

Examples: work shift, study, practice music, grocery run, hang out, gig, interview, exercise, repair vehicle, apply for support, perform, create content, work on business.

## 6. Universal action families

Use these as content Lego bricks:

- Work
- Learn
- Create
- Connect
- Travel
- Explore
- Buy/Sell
- Maintain
- Organize
- Negotiate
- Improve
- Recover

Character tags/skills can expose specialized variants without forking systems.

## 7. Jobs

`JobDefinition`:

- employer/place
- role/industry
- hourly/salary model
- typical schedule
- flexibility
- requirements
- skill growth
- workload/stress
- advancement ladder
- job security
- benefits abstraction
- shift event pool

`EmploymentState` tracks attendance, performance, relationships, tenure, promotions, warnings, leave, termination.

## 8. Support programs

`SupportProgramDefinition` should use abstract rule primitives:

- residency/category conditions
- income/resource thresholds
- application time/friction
- review delay
- benefit amount/type/duration
- recertification

Real program names/rules require reviewed regional content and clear non-authoritative disclaimer.

## 9. Housing/households

`HousingUnit` is linked to a real/simulated building/place but its interior/state can be fictional.

Properties:

- rent/ownership cost
- bedrooms/capacity
- condition/comfort
- storage
- workspace
- parking/access
- utilities
- pet/roommate constraints

`Household` tracks occupants, shared expenses/assets, relationship effects, and agreements.

## 10. Mobility

`TravelPlan` stores:

- origin/destination
- mode
- route
- depart/arrive estimate
- monetary cost
- reliability range
- energy impact
- disruptions

Travel can be watched at local view or time-compressed. A commute is a strategic cost, not mandatory screen time.

## 11. Skills and aptitudes

Aptitudes are broad tendencies; skills are learned capabilities.

Skill gain depends on time, instruction/quality, aptitude synergy, current level, and activity difficulty. Avoid infinite grind by using diminishing returns and opportunities that require actual application.

## 12. Relationships

Each relationship can store independent dimensions:

- familiarity
- trust
- affection
- professional respect
- reliability
- tension

NPCs have goals/schedules and memory summaries, not necessarily full human psychology simulation.

## 13. Reputation

Reputation is contextual:

- neighborhood/local
- professional/industry
- creative audience
- business/customer
- organization/community

Avoid one global fame number.

## 14. Hobbies/creative work

A `Project` can represent song, photo set, performance set, craft, writing, etc.

Project state:

- concept
- invested time/money
- relevant skills
- quality dimensions
- collaborators
- completion/readiness
- packaging/presentation
- release/performance history

Audience response is modeled from quality + fit + awareness + trust/reputation + distribution + timing + network amplification + bounded randomness.

## 15. Business

`BusinessState`:

- model/type
- owner(s)
- location(s)
- startup capital
- fixed/variable costs
- pricing
- capacity
- demand/audience
- quality
- staffing
- inventory when relevant
- marketing
- cash
- reputation
- compliance/permit abstraction

Start with service/gig businesses because they share fewer inventory/production complexities. Add retail/food once universal economics is proven.

## 16. Opportunity Director

Each simulation cycle, evaluate candidate opportunities by:

1. mandatory campaign/world events;
2. schedule and place events;
3. relationship/contact triggers;
4. employment/business triggers;
5. hobby/creative triggers;
6. region/culture triggers;
7. recovery/support triggers;
8. controlled random ambient opportunities.

Use weights/cooldowns to avoid spam/repetition. Opportunities expire if that makes sense.

## 17. Event consequence graph

Outcomes should enqueue future consequences rather than immediately resolve everything. Example:

Open mic → meet venue manager → relationship improves → later paid-gig opportunity → conflicts with work shift → player chooses → employer relationship changes.

This chained consequence structure creates emergent stories.

## 18. City/region macro simulation

Remote areas use aggregate demand:

- residents/households cohorts
- job supply
- consumer demand
- housing pressure
- event attendance
- travel demand
- business health

Player actions can influence local aggregates, but the player is not omnipotent.

## 19. Weather and season

Weather modifies travel reliability, outdoor activities, attendance, wellbeing, utility costs, etc. Base game can use representative/procedural weather profiles. Optional live weather later enters through LiveOverlay.

## 20. Journal

Every major state transition writes a structured `LifeEvent` with timestamp, entities, place, reason and optional presentation copy ID. This powers recaps, debugging, replay, achievements, and share cards.
