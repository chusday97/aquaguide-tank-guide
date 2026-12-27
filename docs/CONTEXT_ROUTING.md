# Context Routing — Canonical Authority Map

Updated: 2026-11-05

This file routes readers to the canonical homes. It does not create a second authority.

## Current state — exactly one home per fact

| Information type | Canonical destination | Rule |
|---|---|---|
| Product promise and non-goals | `PRODUCT.md` | Root Product Authority wins. |
| Confirmed product, project and delivery rules | `RULES.md` and `DECISIONS.md` | Rules are durable; decisions retain rationale. |
| **Current project state / what is actually done** | **`CURRENT_STATE.md`** | The only current status summary. |
| **Remaining work and priority** | **`BACKLOG.md`** | The only current P0/P1/P2 task queue. |
| **Current active stage / pass-stop contract** | **`.ai/ACTIVE_STAGE_CONTRACT.md`** | The only active Stage Contract. |
| Acceptance definitions | `ACCEPTANCE.md` | Defines how a feature is accepted; does not independently report current progress. |
| Change constraints / frozen areas | `CONSTRAINTS.yaml` / `FROZEN.yaml` | Machine-readable boundaries. |
| Collaboration and bootstrap protocol | `AGENTS.md` → `.ai/BOOTSTRAP.md` → `.ai/WORK_PROTOCOL.md` | Follow this order before work. |
| Machine execution bookkeeping | `.ai/aqua-rag-stage-plan.json` / `.ai/aqua-rag-stage-state.json` | Scheduler records task attempts; it cannot override Project Authority or prove product quality. |
| Detailed architecture, data and design | `docs/` and source/tests | Reference material; root Authority sets scope. |
| Evaluation datasets and run evidence | `evals/` | Evidence only; a trace does not by itself close a parent milestone. |
| Material authority change history | `.ai/CHANGELOG.md` | Chronological audit trail, not a second current-state file. |

## Historical / specialized files

The following are retained for traceability and must not be used to infer the current goal, current task or current project status:

- `.ai/CURRENT_GOAL.md`
- `.ai/TASK_QUEUE.md`
- `.ai/LIVE_STATUS.md`
- `.ai/HANDOFF_LATEST.md`
- `.ai/BRANCH_STATUS.md`
- `.ai/DECISION_LOG.md`
- `.ai/EXECUTION_LOG.md`
- root `HANDOFF_LATEST.md` and `PROGRESS.md`
- `docs/01-definition/CURRENT_PRODUCT_STATUS.md`
- `docs/PROJECT_TRUTH.md` and static deployment/evaluation snapshots
- dated sub-stage contracts under `docs/decisions/` once closed

Their historical content may be useful evidence, but the root Project Authority and the one active Stage Contract always win.

## Release-state boundary

`.ai/PROJECT_STATE.json` is a historical branch/deployment metadata snapshot, not the current product status and not a live Vercel/Supabase read-back. `npm run project:status` reports local Git-ref comparisons only. Current Production state requires a separate authorized live read-back; never infer it from old static files.

## Rule

One current fact has one canonical home. Update the canonical home when a material change occurs; append the reason to `.ai/CHANGELOG.md`. Do not create another current status, task queue or handoff file.
