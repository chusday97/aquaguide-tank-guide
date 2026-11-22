# Aqua Agent Bootstrap

Updated: 2026-10-26

## Local session startup guard (2026-11-21)

From the **canonical pinned root only**, run `node scripts/test-documentation-authority.mjs --preflight` before any source or Authority edit; on nonzero exit stay read-only and report the precise conflict. Registered Dirty is protected by `.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json` and its matching receipt, not automatically cleaned. Regenerate that snapshot only after approved in-scope changes, actual tests, and root Authority update; never silently accept changed files, other branches or historical worktrees. `--seal` is local handoff recording, not Git commit, product signoff or release.

## Local-commit Authority HEAD transition (2026-11-22)

After an independently reviewed local Git commit, ordinary --seal intentionally rejects HEAD_CHANGED. Do not reset/clean, initialize or reapprove arbitrary Dirty. Use node scripts/aqua-authority-preflight.mjs --seal-head-transition with the direct-parent old/new SHA, exact commit/Dirty allowlists, a repository-local test evidence path and evidence SHA-256, and --recovery-dir pointing outside the Aqua Git root. It retains private exact copies of the old baseline and receipt, rejects unrelated changes, records status 待验收 rather than product acceptance, and must end with node scripts/test-documentation-authority.mjs --preflight PASS. Image approval and database migrations remain separate gates.

## File authority index

Read `docs/PROJECT_FILE_AUTHORITY_INDEX.md` first. It defines the single owner for every project-status question and explicitly demotes historical handoffs, progress snapshots and old stage contracts. Never reconcile conflicting snapshots by choosing the newest filename; follow the authority table.

## Before changing anything

Read the canonical Project Authority in this order:

1. Read `PRODUCT.md`.
2. Read `CURRENT_STATE.md`.
3. Read `CONSTRAINTS.yaml`.
4. Read `FROZEN.yaml`.
5. Read the active milestone in `BACKLOG.md`.
6. Read the relevant acceptance criteria in `ACCEPTANCE.md`.

Also read `AGENTS.md` and `.ai/WORK_PROTOCOL.md` for repository-level operating rules, and inspect `git status --short` before editing.

Do not implement immediately.

## Natural-language intake gate

Before diagnosing or implementing, classify the user's current message as one primary type:

- `长期规则` — normalize and persist a reusable testable rule;
- `产品决策` — persist the selected product choice and rationale;
- `问题反馈` — treat as an observed symptom, not a solution;
- `临时尝试` — keep experimental and non-authoritative;
- `新需求` — add to backlog unless explicitly selected as the active task.

When uncertain, classify as `问题反馈`.

For a new or changed long-term rule, record its scope, exclusions, rationale, violation check and originating decision. If it conflicts with an existing rule, stop and identify the conflict before changing Authority.

## Diagnostic gate

Before proposing or making a change, explicitly determine:

- **Expected** — what the user should see, understand or accomplish;
- **Observed** — what actually happens, preferably from the real page/output/data/log/API/state rather than code alone;
- **Gap** — the concrete mismatch between Expected and Observed;
- **Chain** — the end-to-end path that produces the result;
- **First Divergence** — the earliest step where the chain diverges;
- **Root Cause Hypothesis** — label each candidate `proven`, `high-probability`, or `unknown`;
- **Evidence** — reproducible facts that support the diagnosis and rule out alternatives;
- **Minimal Fix** — the smallest layer allowed to change once the cause is proven;
- **Regression Risk** — accepted/frozen behavior that could be affected;
- **Acceptance** — the focused test/badcase/release gate that proves resolution;
- **task level** — diagnosis, local fix, systemic fix, data/evidence, UI, release, or another bounded level;
- **frozen areas** — anything protected by `FROZEN.yaml`, passed acceptance criteria, or unrelated stable behavior.

If any of these are unknown, investigate first. Do not silently widen the change boundary.

## Root-cause and scope rules

- **No evidence → no root-cause claim.**
- **No root cause → no broad fix.**
- **No acceptance test → task is not complete.**
- **Passed areas remain frozen.**
- **Do not expand scope silently.**

A hypothesis may justify observation, instrumentation, a focused test, or a reversible local experiment. It does not justify a broad refactor, page-wide redesign, bulk data rewrite, architecture change, migration, or cross-module rewrite.

Fix the earliest **proven** divergence, not the most visible downstream symptom.

## `推进` command

When the user says `推进`, do not freely choose unrelated work. Read current Authority, select the highest-priority unclosed issue, confirm it is not blocked, run the diagnostic gate, fix only the proven First Divergence, validate, update Authority, then close the issue or record the blocker.

## Authority rule

Root Project Authority wins over chat memory, old handoff files and historical branch notes.

Existing specialized `.ai/*`, `docs/*` and `evaluation/*` files remain evidence and detailed references; they are not a parallel product authority.

## Workspace rule

The worktree may be intentionally dirty. Preserve unrelated changes.

Do not reset, clean, stage, commit, push, deploy, migrate Production, or modify frozen areas unless the current task explicitly authorizes it.

