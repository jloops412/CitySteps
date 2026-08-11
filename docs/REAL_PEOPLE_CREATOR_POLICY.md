# Real People / Creator / Licensed Character Policy

## Purpose

City Steps is designed to eventually include real Pittsburgh creators and potentially other licensed real/animated characters. This cannot be handled casually. The system must protect people, rights holders, the game, and creator intent.

## Wave policy

### Wave 1

Fictional characters only. Prove the system.

### Wave 2

A willing low-risk creator pilot after provenance tooling, content approval workflow, content-rating controls, and pack removal/save-migration behavior are functional.

### Wave 3+

More sensitive/high-value creator universes such as Joe Long and his established characters only after the workflow is mature.

## Joe-specific rule

Joe Long is strongly against AI use. Unless Joe explicitly approves a narrower exception in writing, treat his future pack as:

`generative_ai_policy = prohibited`

Do not:

- invent dialogue
- infer character canon
- generate “what Joe/Don/Deb/Doug/Glen would do”
- imitate/clone voice
- generate likeness assets from unapproved datasets
- automatically transcribe his content with AI if that violates his expectations

The eventual Joe project should first build a source corpus of his real published material using an approval-compatible transcription/review method, catalog exact canon, and have Joe approve what enters the game.

## Allowed source classes for a real creator

1. Existing creator-produced content explicitly permitted for use.
2. Creator-provided scripts/character bible/assets.
3. Creator-written new material.
4. New material explicitly approved by creator/rightsholder.

No “close enough” inference.

## Provenance record

Each substantive creator content item must trace to:

- creator/rightsholder ID
- source URI/file/archive ID
- source date/version
- exact transcript/excerpt/reference where applicable
- rights basis
- allowed media/territory/term
- creator AI policy
- editorial transformation history
- approval status
- approver + date/version
- content rating
- expiration/termination behavior

## Approval states

- `draft`
- `source_verified`
- `rights_reviewed`
- `creator_review`
- `approved`
- `rejected`
- `withdrawn`

Production builds must reject unapproved real-person content.

## Likeness/voice

Do not treat public social media images as a free training dataset. Likeness, voice, logos, music, trademarks and character IP require explicit rights appropriate to the intended use.

Use supplied/approved reference material and art direction. Voice cloning is off by default.

## Removal/termination

Creator content must be modular enough to disable/remove without corrupting the base simulation.

Save migration policy:

- preserve generic progression where possible;
- replace unavailable creator-specific items/quests with neutral tombstones/rewards;
- do not keep distributing withdrawn copyrighted assets;
- retain audit metadata required for legal/accounting purposes.

## Real public figures and non-partner people

Do not populate the game with scraped real residents or identifiable private people. Public figures should not become playable/voiced characters without a rights/content decision. Factual historical references are handled separately from character exploitation.

## AI policy field

All official creator packs declare one of:

- `prohibited`
- `source_only` (AI may assist indexing/search but not create content)
- `editorial_assist` (defined transformations allowed)
- `generative_with_review`

The strictest applicable policy wins.
