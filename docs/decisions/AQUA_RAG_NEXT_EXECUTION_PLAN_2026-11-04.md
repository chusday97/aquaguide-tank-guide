# Aqua RAG — Consolidated Current Execution Plan

Updated: 2026-11-05
Parent milestone: LLM-first RAG M0
Parent status: **FAILED**
Production release status: **BLOCKED**
Execution scope: local-only; no GitHub push, database mutation, Production change or deployment.

## 1. Current verified state

The isolated V2 Lab has six bounded local controller slices recorded as PASS:

1. `route-lab-proof` — confirmed formal Care QA route remains legacy and V2 runs only in the isolated Lab.
2. `reviewed-fact-qwen` — one real Qwen 3.8 Max reviewed-species fact retained the exact reviewed source and final citation.
3. `knowledge-gap-provenance` — external source provenance and citation namespace were exercised through the composite repair record.
4. `two-turn-context` — real three-turn dialogue retained the user-confirmed species, resolved the follow-up, and isolated a new topic.
5. `answer-presentation` — cited answers preserve section spacing, headings, lists, follow-up and source citation.
6. `external-search-holdout` — diatom evidence gap and unobservable past-feeding event both completed with no fabricated citations and explicit evidence boundaries.

The offline baseline is an accepted **BLOCKED** result, not a RAG pass. The Runner currently reports `parent-m0-evaluation = NOT TESTED`.

## 2. What is not accepted

- The public CareQaPanel/API still calls the legacy service; V2 is not the production/user route.
- Six local slices do not prove broad product answer quality.
- The original five M0 cases have not been re-accepted as a complete current run.
- The 12-topic blind set and three same-model, at-least-three-turn comparisons are not complete.
- Claim-by-claim source support and real 390px/1280px browser acceptance are not complete for the parent M0 gate.
- No claim is made that Production has been freshly read back in this governance reconciliation. The last stored deployment anchor is dated 2026-10-21.

## 3. Next gate — Controller-only parent M0 evaluation

Before any new implementation, reconcile the evidence and prepare one bounded Controller packet covering:

1. Original locked M0 cases `#01/#09/#12/#16/#17`.
2. Twelve independent blind topics, with expected answer points, source requirements and forbidden claims.
3. Three same-model comparisons (legacy / V2 / bare LLM), each at least three turns.
4. Exact source-to-claim support, citation retention, no unsupported numeric or treatment claims, and deterministic Compatibility authority.
5. Actual local browser interaction at 390px mobile and 1280px desktop: send, progress, answer, sources, follow-up, refresh/history, retry and error states.

The Controller packet must mark every item PASS / FAIL / BLOCKED / NOT TESTED with an evidence path. Do not repair new failures until the first divergence and retry budget are reconciled.

## 4. Fixed authority and release boundary

- Product/project state: root `CURRENT_STATE.md`.
- Remaining work and priority: root `BACKLOG.md`.
- Sole active Stage Contract: `.ai/ACTIVE_STAGE_CONTRACT.md`.
- Product decisions: root `DECISIONS.md`.
- Acceptance definitions: root `ACCEPTANCE.md`.
- Machine execution bookkeeping only: `.ai/aqua-rag-stage-plan.json` and `.ai/aqua-rag-stage-state.json`.
- Evidence archive: `evals/aquarium-qa/`; historical sub-stage contracts under `docs/decisions/` are not independent active tasks.
- Production, public route, UI/Gemini, Supabase/DB, GitHub and deployment remain frozen. The pending Runner packet does not authorize model/web calls or quota spending.

## 5. Close condition

Parent M0 can close only after all original cases, blind topics, multi-turn comparisons, source-support checks and real browser checks pass together, with no unresolved P0 safety or provenance blocker. Unit tests, local fixtures, a successful model response, or a completed Runner task alone cannot close M0.
