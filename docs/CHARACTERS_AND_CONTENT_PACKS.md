# Characters & Content Pack Architecture

## 1. Character choice is gameplay

A character pack controls more than appearance:

- starting background/resources
- aptitudes/skills
- personality/tags
- interests
- contacts/relationships
- expressions/portrait/animation hooks
- wardrobe/items
- available/special interaction verbs
- opportunity weights
- dialogue/content tables
- campaign hooks
- content rating

The engine must never need `if character == joe` branches.

## 2. Fictional Wave 1

Launch development with a robust creator and six or more fictional preset characters plus custom character creation. Fictional presets deliberately stress different systems:

- creative/presence aspiring artist
- grit/precision trade/craft worker
- insight/precision student/technical path
- pace/presence gig/hustle path
- insight/presence organizer/community path
- creativity/precision maker/design path

Names, backgrounds and demographics should be authored thoughtfully later. The architecture, not placeholder lore, is what matters now.

## 3. Expression vocabulary

Universal semantic states:

- neutral
- happy
- excited
- amused
- embarrassed
- frustrated
- angry
- confused
- suspicious
- surprised
- exhausted
- proud
- disappointed
- thinking
- performing

A character supplies its own visual/audio representation for any supported state. The simulation requests `frustrated`; it never requests `joe_angry.png`.

## 4. Interaction verbs

Characters can add specialized verbs by declarative conditions/effects.

Example generic situation: a café wants more customers.

Universal options might include analyze, promote, organize event, connect owner with contact.

A creative performer character might expose perform here; a skilled designer might expose redesign collateral; a networker may expose invite contacts. These are content-defined variants built from shared systems.

## 5. Signature items

Items use universal components but can have character affinity/requirements. Example: a microphone is universally usable, while a character's signature performance gear may unlock an authored interaction or bonus.

## 6. Character creation

Recommended fields:

- appearance/body presentation
- age bracket
- pronouns/name
- clothing/style
- background
- starting relationship to region: born here / newcomer / returning / temporary
- aptitude allocation
- interests
- strengths/weaknesses
- starting aspiration(s)
- accessibility/preferences where relevant

Do not force the protagonist to be local or use regional dialect.

## 7. Content pack format

All packs have:

- stable ID
- semantic version
- schema version
- kind
- dependencies
- content rating
- source/rights metadata
- localization IDs
- definitions/assets

## 8. Declarative content

Pack content should use versioned conditions/effects/event graphs rather than arbitrary code whenever possible.

Example primitives:

Conditions:

- has_tag
- skill_at_least
- relationship_at_least
- money_at_least
- in_geoarea
- time_window
- owns_item
- campaign_flag

Effects:

- add_money
- add_skill_xp
- change_relationship
- change_reputation
- consume_time
- add_item
- start_project
- schedule_event
- unlock_definition
- set_flag

New primitives are implemented centrally and versioned.

## 9. Pack security

Community/mod packs later are untrusted data. Do not allow arbitrary filesystem/network/script execution from normal packs.

Official signed packs may eventually have privileged extension points, but this requires explicit security review.

## 10. Creator campaigns

A licensed creator should feel like a distinct lens, not a skin. A Creator/Campaign pack may alter:

- starting situation
- authored contacts
- unique verbs
- expressions/portraits
- canon dialogue
- signature items
- music
- opportunity tables
- goals/story arcs
- content rating

while using the same economy, map, job, travel, relationship, business and opportunity systems.
