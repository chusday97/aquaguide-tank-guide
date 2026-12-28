# Aqua RAG — Claim Verifier Timeout Repair

- Stage ID: AQUA-RAG-M0-RESUME-01 / bounded repair after source admission and citation segmentation
- Status: **CLOSED — historical subtask; included in composite `reviewed-fact-qwen` PASS (attempt `reviewed-fact-qwen-2026-11-04-02`). Not an active task.**
- Parent M0 remains FAILED; Production remains BLOCKED.

## Proven first divergence

The relevance-assessor timeout repair now admits the reviewed source `S1` for `红绿灯鱼是不是群游鱼？` in 12.36 seconds. Qwen receives the exact reviewed source fragment and generates a structured source fact with `sourceIds:["S1"]`. The citation segmentation repair also passes a deterministic regression: the renderer's `。 [S1]` now reaches the verifier as a non-empty claim.

The subsequent real Qwen claim-verifier request is locally aborted at 10010 ms. The provider's configured timeout is 20000 ms, while the verifier still hard-codes a 10000 ms timeout. The final response therefore drops the citation and reports no cited source IDs. This is a verifier transport timeout, not a negative source-support verdict.

## Objective

Give the claim verifier the same bounded timeout policy as the relevance assessor: `min(15000 ms, configured provider timeout)`. Preserve exact quote matching, numeric grounding, source allowlisting and fail-closed behavior.

## Allowed changes

- `apps/api/src/aquarium-qa-v2-claim-verifier.ts`
- `scripts/test-aquarium-qa-v2-claim-gate.ts`
- One new local evidence report under `evals/aquarium-qa/`.

## Frozen

No public route, UI/Gemini, knowledge records, source review status, Compatibility, identity, Supabase/database, GitHub, Production, image files, dependency installs, or broad prompt changes. No external search or pending Care context in the reviewed-fact case.

## Acceptance

1. Claim-gate positive, negative, exact-quote and fail-closed regressions pass.
2. A new offline test proves the verifier requests `min(15000 ms, configured provider timeout)`.
3. One real local Lab SSE run retains the reviewed `S1` citation after Qwen claim verification, with no fallback-model substitution.
4. Final answer is concise, answers the question first, and does not introduce unsupported quantities or actions.
5. API TypeScript passes.

## Stop conditions

- If the verifier still times out at the 15-second cap, record exact evidence and stop remote calls.
- If a non-empty claim with a verbatim source quote is rejected, classify it as a model-verdict problem; do not weaken deterministic source/number checks.
- No more than two non-improving attempts for this stable divergence.
- This repair cannot close parent M0 or authorize Production.
