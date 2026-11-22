# Aqua Project Authority

**Mandatory fail-closed local editing gate (2026-11-21):** Before any WebCodex code/document mutation, run `node scripts/test-documentation-authority.mjs --preflight` from this exact Git root. Any BLOCK means diagnostic/read-only mode only; never auto-reseal an unexpected Dirty or HEAD change. At task exit, update root Authority and use the same existing governance entrypoint `--seal` with a real test evidence file, scope, next step and lifecycle status. A different worktree, stale P0, unregistered Dirty change or missing receipt is not permission to edit. This is a repo-level procedural gate; WebCodex Host must still honor it before invoking an editor.

Before changing this repository, read `.ai/BOOTSTRAP.md`, then the canonical Project Authority in this order:

1. `PRODUCT.md`
2. `RULES.md`
3. `CURRENT_STATE.md`
4. `BACKLOG.md`
5. `DECISIONS.md`
6. `ACCEPTANCE.md`
7. `CONSTRAINTS.yaml`
8. `FROZEN.yaml`

These root files are the canonical product/project authority.

Then read `.ai/WORK_PROTOCOL.md` before making changes. Use `docs/` for deeper architecture/data/design detail and `evals/` as the evaluation entrypoint.

Do not infer current state from chat memory when it conflicts with Project Authority.

Operational defaults:

- review `git status` before edits;
- preserve unrelated dirty-worktree changes;
- do not reset/clean/wholesale-merge historical work;
- no commit/push/deploy/Production DB migration unless explicitly authorized;
- update the root Authority files when a material change makes them stale;
- append `.ai/CHANGELOG.md` for material authority/product-state changes.

Older `.ai/CURRENT_GOAL.md`, `.ai/TASK_QUEUE.md`, `.ai/LIVE_STATUS.md`, `.ai/HANDOFF_LATEST.md`, `.ai/DECISION_LOG.md` and other specialized `.ai/*` files remain historical/specialized evidence. If they conflict with root Project Authority, root Project Authority wins.
