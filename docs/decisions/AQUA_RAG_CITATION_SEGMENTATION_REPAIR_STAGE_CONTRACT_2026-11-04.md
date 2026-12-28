# Aqua RAG — Citation After Punctuation Repair

- Stage ID: AQUA-RAG-M0-RESUME-01 / bounded repair after relevance admission
- Status: **CLOSED — historical subtask; included in composite `reviewed-fact-qwen` PASS (attempt `reviewed-fact-qwen-2026-11-04-02`). Not an active task.**
- Parent M0 remains FAILED; Production remains BLOCKED.

## Proven first divergence

After the relevance-assessor timeout repair, the same real local Lab case successfully admitted `S1`: Qwen 3.8 Max returned `relevant_ids:["S1"]` in 12.34 seconds, the exact reviewed `species:sp_0431:socialBehavior` fragment entered the answer-generation prompt, and the model generated a source fact with `sourceIds:["S1"]`.

The rendered answer places citations after sentence punctuation: `。 [S1]`. `checkAquaV2CitedDraft` currently splits on Chinese punctuation before it attaches citation tokens, producing a separate citation-only segment. A deterministic reproduction shows the verifier receives `text:""`, removes the source sentence, and returns no cited source IDs. The real Qwen verifier also returned `supported:false` with an empty quote for this empty claim.

## Objective

Keep trailing `[S#]` citation tokens attached to the sentence they qualify, then prove the rendered source fact is preserved only when the exact source quote and numeric grounding pass.

## Allowed changes

- `apps/api/src/aquarium-qa-v2-claim-verifier.ts`: adjust sentence segmentation so citations after Chinese punctuation remain attached to the preceding sentence.
- `scripts/test-aquarium-qa-v2-claim-gate.ts`: add a regression using the actual structured-answer renderer and a citation after punctuation.
- Add one local evidence report under `evals/aquarium-qa/`.

## Frozen

No public CareQaPanel/API route, Gemini UI, React UI, knowledge records, source review status, Compatibility verdict, species identity, Supabase/database, GitHub, Production, or image files. Do not weaken quote matching, source ID allowlisting, numeric grounding, or fail-closed behavior.

## Acceptance

1. Existing claim-gate positive/negative/fail-closed tests pass.
2. New regression proves the renderer's `。 [S1]` format is parsed as a non-empty claim and retains `S1` only when a verbatim quote and all numeric values are grounded.
3. The same real local Lab SSE case retains `[S1]` and `citedSourceIds:["S1"]`; sources event remains tied to the reviewed SeriouslyFish record.
4. The answer remains bounded and contains no unsupported intervention.
5. API TypeScript passes.

## Stop conditions

- If the real Qwen verifier rejects a non-empty claim with a verbatim exact quote, stop and classify the verifier model decision separately; do not weaken deterministic checks.
- If the citation still disappears after this single repair, stop for Product RETHINK rather than stacking regex exceptions.
- This sub-stage cannot close parent M0 or authorize Production.
