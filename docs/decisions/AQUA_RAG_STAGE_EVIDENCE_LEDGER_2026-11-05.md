# Aqua RAG Stage & Evidence Ledger

Updated: 2026-11-05
Purpose: content-level index of RAG contracts, Runner attempts, and evaluation evidence.
Authority: historical/evidence index only. It does not replace `CURRENT_STATE.md`, `BACKLOG.md`, `.ai/ACTIVE_STAGE_CONTRACT.md`, or live `npm run runner:status`.

## 1. Current product boundary

- Parent milestone: LLM-first RAG M0 = **FAILED**.
- Production release = **BLOCKED**.
- Formal CareQaPanel/API still uses the legacy answer path; V2 is isolated to the local Lab.
- Six local Runner slices are PASS. This is not parent product acceptance.
- `offline-baseline` is an accepted **BLOCKED** result, not PASS.
- `parent-m0-evaluation` remains **NOT TESTED**. Required gate: original five M0 cases, 12-topic blind set, three same-model multi-turn comparisons, claim-level source support, and real 390px/1280px browser acceptance.

## 2. Runner task → contract → evidence map

The following is transcribed from `.ai/aqua-rag-stage-state.json` and cross-checked against each contract's status line, changedPaths, and evidencePaths.

| Runner task | Final state | Attempt history | Contract / evidence relationship |
|---|---|---|---|
| `offline-baseline` | BLOCKED, accepted as evidence | Baseline record; no product PASS | `AQUA_RAG_M0_RESUME_BASELINE_STAGE_CONTRACT_2026-11-04.md`; detailed baseline is embedded in Runner state |
| `route-lab-proof` | PASS | `route-lab-proof-2026-11-04-01` | Formal route remains legacy; V2 Lab is separate. Evidence: `AQUA_RAG_ROUTE_LAB_PROOF_2026-11-04.json` |
| `reviewed-fact-qwen` | PASS | `reviewed-fact-qwen-2026-11-04-01` FAILED → `...-02` PASS | Three repair contracts below all belong to this task's final attempt: relevance timeout, citation segmentation, claim-verifier timeout. Evidence: `AQUA_RAG_REVIEWED_FACT_FIRST_DIVERGENCE_2026-11-04.json`, `AQUA_RAG_REVIEWED_FACT_QWEN_TRACE_2026-11-04.json` |
| `knowledge-gap-provenance` | PASS | `...-01` FAILED → `...-02` FAILED → `...-03` FAILED → `...-04` PASS | External-search fallback and citation-namespace repairs are recorded as composite subtasks. Evidence: `AQUA_RAG_KNOWLEDGE_GAP_FIRST_DIVERGENCE_2026-11-04.json`, `AQUA_RAG_KNOWLEDGE_GAP_EXTERNAL_PROVENANCE_TRACE_2026-11-04.json`, `AQUA_RAG_KNOWLEDGE_GAP_FALLBACK_REGRESSION_2026-11-04.json`, `AQUA_RAG_KNOWLEDGE_GAP_CITATION_NAMESPACE_TRACE_2026-11-04.json` |
| `two-turn-context` | PASS | `two-turn-context-2026-11-04-01` | `AQUA_RAG_TWO_TURN_CONTEXT_STAGE_CONTRACT_2026-11-04.md`; evidence: `AQUA_RAG_TWO_TURN_CONTEXT_TRACE_2026-11-04.json` |
| `answer-presentation` | PASS | `answer-presentation-2026-11-04-01` | `AQUA_RAG_CITED_ANSWER_FORMAT_REPAIR_STAGE_CONTRACT_2026-11-04.md`; evidence: `AQUA_RAG_CITED_ANSWER_FORMAT_TRACE_2026-11-04.json` |
| `external-search-holdout` | PASS | `external-search-holdout-2026-11-04-02` | `AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_STAGE_CONTRACT_2026-11-04.md`; evidence: `AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_TRACE_2026-11-04.json` |
| `parent-m0-evaluation` | NOT TESTED | No execution packet emitted | Sole next parent gate; see `.ai/ACTIVE_STAGE_CONTRACT.md` and `BACKLOG.md` |

There are 10 Runner records: six final task PASS records, four earlier FAILED attempts, and the separately accepted BLOCKED offline baseline. Failed attempts are retained as first-divergence evidence; they are not duplicates and must not be deleted.

## 3. Stage-contract catalogue

There are **10 RAG contracts** plus **one separate Species Detail contract** in `docs/decisions/`.

### Parent and baseline

- `AQUA_LLM_FIRST_RAG_M0_STAGE_CONTRACT_2026-11-03.md` — parent product/acceptance governance contract. It remains relevant; parent M0 is FAILED. It does not own live task bookkeeping.
- `AQUA_RAG_M0_RESUME_BASELINE_STAGE_CONTRACT_2026-11-04.md` — closed baseline/route reconstruction substage. Its BLOCKED baseline is accepted evidence; route-vs-Lab proof passed.

### Reviewed-fact composite — `reviewed-fact-qwen-2026-11-04-02` PASS

- `AQUA_RAG_RELEVANCE_ASSESSOR_TIMEOUT_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `AQUA_RAG_CITATION_SEGMENTATION_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `AQUA_RAG_CLAIM_VERIFIER_TIMEOUT_REPAIR_STAGE_CONTRACT_2026-11-04.md`

These three contracts were previously mislabeled as belonging to `knowledge-gap-provenance`. Runner `changedPaths` proves all three were included in `reviewed-fact-qwen` attempt `2026-11-04-02`. Their status lines have been corrected accordingly.

### Knowledge-gap composite — `knowledge-gap-provenance-2026-11-04-04` PASS

- `AQUA_RAG_EXTERNAL_SEARCH_FALLBACK_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `AQUA_RAG_EXTERNAL_CITATION_NAMESPACE_REPAIR_STAGE_CONTRACT_2026-11-04.md`

The final task PASS is composite. Earlier failed attempts remain in Runner state. Do not infer that each subtask has a separate standalone PASS record.

### Other local slices

- `AQUA_RAG_TWO_TURN_CONTEXT_STAGE_CONTRACT_2026-11-04.md` → `two-turn-context` PASS.
- `AQUA_RAG_CITED_ANSWER_FORMAT_REPAIR_STAGE_CONTRACT_2026-11-04.md` → `answer-presentation` PASS.
- `AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_STAGE_CONTRACT_2026-11-04.md` → `external-search-holdout` PASS.

### Separate workstream — not part of RAG M0

- `AQUA_SPECIES_DETAIL_HUSBANDRY_CLASSIFICATION_STAGE_CONTRACT_2026-11-04.md` — completed LOCAL ONLY. Keep its acceptance and evidence separate; it does not advance the RAG parent gate.

## 4. Other decision documents: do not treat as parallel status sources

- `AQUA_RAG_CONVERSATION_PRODUCT_RESET_2026-11-03.md` — product-direction correction and historical diagnosis.
- `AQUA_RAG_NEXT_EXECUTION_PLAN_2026-11-04.md` — dated execution snapshot; useful context and referenced by historical evidence, but not a second live status authority.
- `AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md` — historical Runner design/allowlist rationale; not an active task.
- `DECISION_LOG.md` and `P0_COMPATIBILITY_CONTRACT.md` — separate decision/compatibility records, not RAG status duplicates.

## 5. Evaluation corpus inventory and retention rules

Read-only inventory on 2026-11-05:

- `evals/aquarium-qa/`: **163 files** — 93 JSON, 53 Markdown, 15 PNG, 2 JSONL; one nested `screenshots/` directory contains three of the PNGs.
- Byte-for-byte duplicate audit: **zero duplicate groups** across these 163 files.
- Content roles include original fixtures/golden sets, blind/holdout sets, first-divergence records, real-model traces, source/provenance audits, evaluation reports, narrative analysis, and browser screenshots.
- Before/after pairs such as CARE06 holdout vs after-rescue, reviewed Neon fact source-retention vs after, and local Ollama three-turn vs after-context are distinct comparative evidence. Keep both sides.
- Do not merge JSON traces into Markdown summaries, overwrite earlier attempts with later attempts, or move evidence without updating every reference and hash.

## 6. Test entry-point audit

- `package.json` contains 132 RAG/Aquarium-QA-named scripts.
- No two of those entries have identical command strings.
- They are not proven duplicates; they expose different focused tests, reports, live probes, and browser checks. No aliases were removed and no script was renamed.
- The Runner commands remain `runner:status`, `runner:dry-run`, and `runner:once`; use the Runner's live status rather than creating another status file.

## 7. Consolidation decisions

1. Keep all 163 evaluation files and all historical contracts in place.
2. Correct the three verified contract-to-task mapping errors described above.
3. Use this ledger for historical navigation only. Current status remains exclusively in `CURRENT_STATE.md`, `BACKLOG.md`, `.ai/ACTIVE_STAGE_CONTRACT.md`, and live Runner output for machine bookkeeping.
4. Future composite Runner tasks may have multiple bounded repair contracts, but each child contract must name its owning Runner task and final attempt ID. Never create a second independent progress narrative for the same task.
5. Create new evidence only for a new attempt or a materially new first divergence. Preserve original evidence and hashes.
6. No source code, knowledge data, screenshots, eval fixtures, database, Production, GitHub, or deployment changes were made in this consolidation.
