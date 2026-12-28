# Aqua RAG — External Search Fallback Repair

- Stage ID: AQUA-RAG-M0-RESUME-01 / knowledge-gap-provenance / bounded repair attempt 2
- Status: **CLOSED — historical subtask; included in composite `knowledge-gap-provenance` PASS (2026-11-04-04). Not an active task.**
- Parent contract: `docs/decisions/AQUA_RAG_M0_RESUME_BASELINE_STAGE_CONTRACT_2026-11-04.md`
- Parent M0 remains FAILED; Production remains BLOCKED.

## Proven first divergence

The question `鱼缸里出现硅藻，需要全部清除吗？` has zero reviewed local direct-answer candidates. Pending Care material was correctly excluded. External retrieval ran at the trusted tier. Tavily keyless search returned HTTP 429. Europe PMC returned one academic candidate (PMID 27053318); the PubMed HTML endpoint returned HTTP 203 and the provider used NCBI E-utilities to retrieve machine-readable original text with HTTP 200. Qwen's extraction call returned `{"items":[]}`, so the external runtime correctly admitted zero direct-support evidence and the final result had no sources/citations.

Code inspection found a separate deterministic fallback bug in `discoverAquariumQaExternalUrls`: when the primary search candidate list is empty but Europe PMC returns any candidate, lines 967–969 copy the academic candidate into `modelCandidates`. This makes the later Responses/legacy fallback condition false. An unrelated or non-supporting academic candidate therefore suppresses the general web-search fallback after Tavily fails.

## Objective

Keep Europe PMC results as secondary candidates. If Tavily/primary discovery returns no usable candidates, still attempt the configured Responses search and then the existing legacy discovery fallback. Preserve Europe PMC candidates in the final bounded candidate list without allowing them to starve primary search.

## Exact allowed write paths

- `apps/api/src/aquarium-qa-external-evidence-provider.ts`
- `scripts/test-aquarium-qa-bailian-network-provider.ts`
- `docs/decisions/AQUA_RAG_EXTERNAL_SEARCH_FALLBACK_REPAIR_STAGE_CONTRACT_2026-11-04.md`
- `evals/aquarium-qa/AQUA_RAG_KNOWLEDGE_GAP_FALLBACK_REGRESSION_2026-11-04.json`
- `docs/decisions/AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md`

No other application path may change in this task.

## Frozen

No public route, UI/Gemini, knowledge records, source trust allowlist, review status, claim-support threshold, original-source fetching rules, exact-quote validation, extraction schema, Supabase/database, GitHub, Production, image files, or dependency installs. Do not promote any external candidate based only on its search result or title.

## Acceptance

1. A deterministic regression simulates Tavily HTTP 429 while Europe PMC returns an irrelevant academic candidate. It must prove the Responses fallback is still attempted.
2. The fallback returns a trusted/authoritative candidate; the provider fetches its original page, extracts a verbatim quote, and only then admits direct evidence.
3. Existing `scripts/test-aquarium-qa-bailian-network-provider.ts` cases all pass, including source trust, exact quote, no-call routing, and fallback retry behavior.
4. One bounded live local V2 test repeats the diatom question (or a strictly equivalent low-risk gap). Success requires a fetched original source, non-empty direct evidence, an external source link, and a retained citation. If the upstream search or source support still fails, record that as BLOCKED/FAILED; do not label a general-knowledge answer as RAG success.
5. No pending Care row is cited; no unsafe intervention or unsupported parameter is introduced.

## Stop conditions

- If Tavily rate-limits and both Responses and legacy discovery fail, stop remote calls and record the exact provider result.
- If a fetched original page does not directly support the question, return no citation; do not weaken source trust or quote gates.
- If a second attempt for this stable divergence produces no improvement, stop for Product RETHINK.
- This repair cannot close parent M0 or authorize Production.
