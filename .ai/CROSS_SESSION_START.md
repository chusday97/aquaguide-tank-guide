# AquaGuide Cross-Session Start

Updated: 2026-11-05

> This file is a short pointer only. It is not an independent status or task authority.

## Required entry sequence

1. Read root `AGENTS.md`.
2. Read `.ai/BOOTSTRAP.md`.
3. Read the root Project Authority in order:
   `PRODUCT.md` → `RULES.md` → `CURRENT_STATE.md` → `BACKLOG.md` → `DECISIONS.md` → `ACCEPTANCE.md` → `CONSTRAINTS.yaml` → `FROZEN.yaml`.
4. Read `.ai/WORK_PROTOCOL.md` and the sole active contract `.ai/ACTIVE_STAGE_CONTRACT.md`.
5. Inspect the actual current workspace, branch, HEAD and `git status --short` before editing. Never infer the current path from this file or from an older handoff.
6. From the pinned root run `node scripts/test-documentation-authority.mjs --preflight`. `BLOCK` forbids edits, even if Git HEAD matches another worktree. The baseline and matching handoff receipt in `.ai/consolidation/` are read-only evidence, never a second source of product truth. At exit, update the root Authority first, run the relevant tests, then seal a new local receipt. The receipt must reflect the real lifecycle: 未执行→执行中→待验收→已验收→已发布; blocked/failed/rolled back are independent, not success.

## Single-source rules

- Current project status: root `CURRENT_STATE.md`.
- Current remaining work and priority: root `BACKLOG.md`.
- Current pass/stop conditions: `.ai/ACTIVE_STAGE_CONTRACT.md`.
- Product decisions: root `DECISIONS.md`.
- Acceptance criteria: root `ACCEPTANCE.md`.
- Constraints and frozen areas: root `CONSTRAINTS.yaml` and `FROZEN.yaml`.
- Historical logs, old handoffs and old queues are evidence only. They never override the root Authority.

## Workspace safety

The current local worktree may contain intentional dirty and untracked work. Preserve it. Do not reset, clean, stage, commit, push, deploy or mutate Production/DB unless the user explicitly authorizes that exact action.

A synchronized `main` commit does not imply that untracked local Project Authority, Stage Contracts, evaluation traces or source files are present in another checkout. Verify file presence and Git tracking separately.
