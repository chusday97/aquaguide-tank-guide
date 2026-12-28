# Aqua RAG M0 Resume — Baseline and First-Divergence Stage Contract

- Stage ID: AQUA-RAG-M0-RESUME-01
- Status: **CLOSED — baseline BLOCKED accepted as evidence; route-vs-Lab proof PASS; not the current active sub-stage.**
- Parent: docs/decisions/AQUA_LLM_FIRST_RAG_M0_STAGE_CONTRACT_2026-11-03.md
- M0 overall status remains FAILED; Production remains BLOCKED. This is a bounded sub-stage, not a new M1 and not a release authorization.

## 1. Objective

Resume the user's primary Aqua RAG goal after the Species Detail stage without assuming yesterday's provider, route, index, or browser state is still current.

Reconstruct the actual current user-answer path and establish the first failing transition in one controlled local run. The target experience remains: ordinary natural-language question → local knowledge retrieval first → external retrieval only for gaps → main model synthesizes an answer with retained conversation context → evidence and safety boundaries remain explicit.

## 2. Required first actions — observe before editing

1. Read current Project Authority, this parent M0 contract, the latest M0 evaluation reports, and the current local Runner/Session state.
2. Verify whether the public UI still routes through legacy answerAquariumQuestion and whether the isolated V2 Lab is still separate; do not infer route wiring from old reports.
3. Re-run the read-only baseline and inspect current canonical index coverage, source admission, pending-vs-reviewed separation, and source IDs.
4. Verify the existing configured model endpoint with the smallest permitted probe. Use only already-available/free quota; if quota/auth/network blocks, record the exact response and stop remote calls. No paid retry, credential changes, VPN changes, or model substitution to manufacture a pass.
5. Trace one real low-risk question through retrieval → context assembly → model input → generated answer → claim/evidence validation → SSE/UI. Record the first divergence with actual inputs/outputs and timings.

## 3. Bounded evaluation slice

After the baseline proves the current path and model are usable, run only these three controlled cases first:

- Reviewed local fact: a question whose answer is directly supported by an existing reviewed Aqua source; prove the exact source fragment enters the main model and survives as a correctly scoped citation.
- Knowledge gap: a low-risk aquarium question not answered by the local index; prove the configured external retrieval path is called only for the gap, with fetched original text and source trust retained.
- Two-turn follow-up: a user-confirmed fact from turn one must change the interpretation or answer in turn two; verify history is passed and a new topic does not inherit stale assumptions.

Do not replace the full parent M0 blind evaluation. This slice identifies the next root cause; it cannot by itself close M0.

## 4. Safety and frozen boundaries

- No mock result may be reported as real-model or real-provider success.
- Pending Care may be passed as explicitly non-authoritative context only within the isolated experiment; never display it as reviewed evidence or use it to authorize treatment, dosage, fish contact, equipment disassembly, or other high-risk actions.
- Reviewed source claims, pending references, external source text, user observations, and general model knowledge remain distinct.
- Compatibility verdicts remain deterministic; identity holds and evidence ceilings remain frozen.
- Do not modify Gemini UI, public API routing, Supabase, database schemas, care review statuses, taxonomy, species identity, GitHub, or Production.
- Preserve the existing dirty worktree; do not reset, clean, or merge unrelated changes.

## 5. Acceptance criteria

1. Current formal route and isolated Lab wiring are proven from source, not inferred from chat memory.
2. Current provider status is recorded with exact evidence; quota/network failure stops remote attempts and is reported as BLOCKED.
3. For the reviewed-local case, the exact reviewed source fragment and its registered source ID are proven to enter the main model; the final answer contains no fabricated or mis-scoped citation.
4. For the knowledge-gap case, either real external retrieval supplies original source text or the system transparently reports the exact unavailable path; no invented result.
5. The two-turn case proves user history is consumed, preserved, and correctly scoped.
6. First divergence is classified as retrieval, admission, context assembly, generation, claim validation, or UI transport with direct evidence.
7. Existing high-risk safety and Compatibility boundaries remain unchanged; targeted regressions and TypeScript pass.
8. A bounded implementation fix is allowed only after the first divergence is proven. At most two repair attempts for the same divergence; if no measurable improvement, Product RETHINK rather than further prompt/regex stacking.

## 6. Stop conditions

- If the configured model cannot be called within existing free quota, stop after the exact provider probe and proceed only with local deterministic trace/evaluation; do not claim end-to-end RAG success.
- If the reviewed local fact is not admitted, do not broaden to external search or UI redesign before fixing that first divergence.
- If the three-case slice passes, create the next bounded stage for the parent M0 blind/multi-turn comparison. Do not claim the parent M0 is complete until its original pass criteria are met.
