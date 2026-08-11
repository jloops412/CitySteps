# Contributing to City Steps

City Steps is currently owner-directed pre-production. Public repository visibility does not imply an open contribution license; see `docs/PROJECT_LICENSE_STATUS.md`.

## Required workflow

1. Read `AGENTS.md` and `docs/HANDOFF.md`.
2. Choose a backlog item or clearly document the reason for new scope.
3. For substantial infrastructure, update `docs/RESEARCH_CATALOG.md` with reuse research before implementation.
4. Work on a focused branch.
5. Keep changes modular and data-driven.
6. Update tests/validation and applicable docs/manifests.
7. Open a PR using the template.
8. Do not merge code that introduces unknown third-party licensing or unapproved real-person content.

## Definition of done

A change is not done because it works once. It should, where applicable:

- have clear module boundaries;
- preserve deterministic simulation expectations;
- validate content/schema inputs;
- record dependencies/data sources;
- handle failure states;
- avoid region/person hardcoding;
- include lightweight tests or reproducible checks;
- update backlog/decision log when scope changes.

## Scope discipline

Prefer a small complete vertical slice over broad scaffolding with no playable value. Avoid speculative abstractions that have no current consumer, but preserve the agreed pack boundaries.
