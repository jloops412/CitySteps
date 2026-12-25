# Engineering workflow (v1)

This is a compact, repository-local development standard. It supplements rather than replaces the project's AGENTS.md, accepted decisions, existing release gates, or the owner's current authorized scope. Do not install another toolchain merely to follow this guide.

## 1. Know the current state before changing it (A)

Read the repository's current status/handoff, accepted decisions and relevant issue/backlog. Confirm the actual branch/head, open work, last released/deployed artifact and recovery target from evidence. A draft, merge, release tag or old chat is not evidence of production readiness. If no release exists, record that instead of inventing one. Reconcile material discrepancies in the owning record, not a parallel source of truth. Keep source links/commit IDs with significant claims. Never commit credentials, private user data or unnecessary logs.

## 2. Define, implement and test one bounded outcome (M)

Write an observable acceptance criterion and relevant risks before the change. Reproduce a bug through the real entry point where feasible, isolate the cause, and add a meaningful failing regression before or alongside the smallest maintainable fix. Reuse established interfaces; avoid unrelated refactors and unnecessary abstractions. Test the actual behavior, including failure and recovery where material. For simple changes use a fast lane: inspect, make one small change, run the relevant checks, record results. Do not add ceremony or rerun identical checks without new evidence.

## 3. Coordinate what can safely run in parallel (P)

Assign independent tasks by contract and file ownership. Use isolated branches/worktrees, not overlapping uncommitted edits. One integration owner checks dependencies, review status, exact patches and evidence and resolves collisions. For consequential changes use an independent review of the requirements and implementation. Budget tests and agent work by risk; never parallelize a dependent edit just to appear busy. Respect existing agent lanes and don't silently reopen deferred work.

## 4. Ship with evidence (G)

Separate planned, implemented, tested, merged, packaged, deployed and user/field-verified states. Run relevant local/CI checks and smoke tests through the real entry point after deployment when authorized. Record exact commands/results and what could not be tested, commit/artifact/revision, recovery target and who owns remaining work. Check deployment triggers and any spend, customer-impact or provider side effects before merging; do not silently start them. Require existing project approvals where applicable. Do not substitute synthetic tests for hardware, provider or user acceptance. A merge or screenshot alone does not close a release gate.

## Handoff / PR receipt

Use the existing issue/PR or handoff template. Append only facts whose truth changed:

- Objective and explicit acceptance criteria; base and candidate commit or artifact.
- Scope and change paths; independent review when warranted.
- Focused commands, results, observations, and unverified boundaries.
- Release state, exact deployed/packaged revision if applicable, rollback and remaining next action.
- Links to updated canonical status, decisions and issue records.

For documentation-only changes, prove the diff is limited to documentation, links resolve and existing rules are preserved. Record CI/release impact without claiming a product change or release.

## Project-specific acceptance boundaries

- Read [handoff](HANDOFF.md), [decision log](DECISION_LOG.md), [backlog](BACKLOG.md), [test and performance](TEST_AND_PERFORMANCE_STRATEGY.md) and relevant domain spec. Respect non-combat, pack-first, reusable systems and the approved source/license/creator policies. Preserve current prototype lane; don't silently promote it as the production engine.
- Prove deterministic saves/replays, pack schemas and version compatibility, source provenance/attribution and geometry/routing where applicable. Exercise the actual current game entry point, including first-run, inputs, save/restore, errors and representative display/device behavior when available. Profile material performance claims and test the agreed small vertical slice before broad world expansion.
- Use fictional or approved sourced content only; no unsupported real-person claims, proprietary map scraping or unauthorized content. Never claim a deploy or playtest that did not occur.
