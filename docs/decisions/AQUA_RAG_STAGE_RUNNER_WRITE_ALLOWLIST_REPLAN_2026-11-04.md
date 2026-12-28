> **HISTORICAL RUNNER DESIGN RECORD.** The current sole active Stage Contract is `.ai/ACTIVE_STAGE_CONTRACT.md`; current task bookkeeping is `.ai/aqua-rag-stage-plan.json` / `.ai/aqua-rag-stage-state.json`. This file explains the original allowlist design and is not an active task.

# Aqua RAG Stage Runner — Explicit Write-Allowlist Replan

Date: 2026-11-04

## Why this replan is required

The runner began as read-only bookkeeping. After first-divergence evidence was established, the controller added exact, task-specific write allowlists so a bounded repair can be recorded without granting arbitrary project write access. The scheduler remains an on-demand bookkeeping tool, not an autonomous coding agent or unattended Goal scheduler.

## Exact task write allowlists

### `reviewed-fact-qwen`

- `apps/api/src/aquarium-qa-v2-evidence-relevance.ts`
- `scripts/test-aquarium-qa-v2-evidence-relevance.ts`
- `apps/api/src/aquarium-qa-v2-claim-verifier.ts`
- `scripts/test-aquarium-qa-v2-claim-gate.ts`
- `docs/decisions/AQUA_RAG_RELEVANCE_ASSESSOR_TIMEOUT_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `docs/decisions/AQUA_RAG_CITATION_SEGMENTATION_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `docs/decisions/AQUA_RAG_CLAIM_VERIFIER_TIMEOUT_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `evals/aquarium-qa/AQUA_RAG_REVIEWED_FACT_FIRST_DIVERGENCE_2026-11-04.json`
- `evals/aquarium-qa/AQUA_RAG_REVIEWED_FACT_QWEN_TRACE_2026-11-04.json`
- `docs/decisions/AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md`

### `knowledge-gap-provenance`

- `apps/api/src/aquarium-qa-external-evidence-provider.ts`
- `scripts/test-aquarium-qa-bailian-network-provider.ts`
- `docs/decisions/AQUA_RAG_EXTERNAL_SEARCH_FALLBACK_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `evals/aquarium-qa/AQUA_RAG_KNOWLEDGE_GAP_FALLBACK_REGRESSION_2026-11-04.json`
- `docs/decisions/AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md`

All other tasks retain an empty write allowlist. The runner code pins each exact list, the plan repeats it, and `runner:record` rejects any changed path outside the active task's list. Protected Project Authority files remain protected.

## Scheduler semantics

- `runner:status` and `runner:dry-run` remain read-only.
- `runner:once` executes at most one deterministic local action or emits one controller packet; it does not run model/web requests or edit application code.
- A controller may perform local work only within the packet's exact `proposedWritePaths`.
- The controller lists actual changed paths in `changedPaths`; evidence files are hashed separately through `evidencePaths`.
- Plan updates are reviewed and the pinned plan SHA256 in state is updated in the same change.
- No native WebCodex Goal scheduler or unattended background runner is claimed.

## Current RAG plan

1. Reviewed local fact through Qwen, exact source fragment, claim verification, final citation and SSE — PASS for this narrow local slice.
2. External knowledge gap, original-source retrieval, trust/provenance and retained citation — currently repairing the discovery fallback after a recorded failure.
3. Two-turn user-confirmed fact and topic-switch isolation.
4. Parent M0 evaluation: original five cases, 12-topic blind set, three same-model multi-turn comparisons, source support, and 390px + 1280px browser QA.

The local V2 Lab is not the public route. Parent M0 remains FAILED; Production remains BLOCKED.
