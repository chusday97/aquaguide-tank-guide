# Aqua RAG — Reviewed-Source Relevance Timeout Repair

- Stage ID: AQUA-RAG-M0-RESUME-01 / bounded repair attempt 1
- Status: **CLOSED — historical subtask; included in composite `reviewed-fact-qwen` PASS (attempt `reviewed-fact-qwen-2026-11-04-02`). Not an active task.**
- Parent M0 remains FAILED; Production remains BLOCKED.

## Proven first divergence

The question `红绿灯鱼是不是群游鱼？` retrieves `species:sp_0431:socialBehavior` as a reviewed, direct-answer source with source ID `seriouslyfish-paracheirodon-innesi`. Five safe evidence candidates reach the relevance-assessor boundary. A direct live call to the configured `qwen3.8-max-0902` is aborted at 9005 ms because `apps/api/src/aquarium-qa-v2-evidence-relevance.ts` hard-codes `AbortSignal.timeout(9000)`, although the configured provider timeout is 20000 ms. The assessor catches the timeout and returns an empty list. The Lab then emits no sources and a `general_unverified` answer.

This is a confirmed candidate-admission timeout. It is not evidence that the source is absent, that Qwen authentication/quota failed, or that the public route is fixed.

## Objective

Make the smallest local change so the relevance assessor has a bounded timeout compatible with the already configured provider timeout, then repeat the same reviewed-fact case through the real local Lab SSE path.

## Allowed changes

- `apps/api/src/aquarium-qa-v2-evidence-relevance.ts`: replace the hard-coded 9-second timeout with `min(15000 ms, configured provider timeout)`.
- `scripts/test-aquarium-qa-v2-evidence-relevance.ts`: add an offline assertion that the assessor passes the bounded timeout to its signal factory and preserves existing fail-closed behavior.
- Add one new local evidence report under `evals/aquarium-qa/`.

## Frozen

No public CareQaPanel/API route, Gemini UI, React UI, RAG architecture rewrite, knowledge records, source review status, Compatibility verdict, species identity, Supabase/database, GitHub, Production, dependency install, or image files. Do not run external search in the reviewed-fact test. Do not enable pending Care context.

## Acceptance

1. Existing evidence-relevance regression passes.
2. New test proves the requested timeout is `min(15000, provider timeout)`; failure and invalid responses still fail closed.
3. One real local Lab SSE run for `红绿灯鱼是不是群游鱼？` shows:
   - the reviewed `species:sp_0431:socialBehavior` fragment enters the main model input;
   - the relevance assessor admits only the submitted source ID `S1`;
   - final `sources` includes the registered SeriouslyFish source;
   - final answer retains `[S1]` and `citedSourceIds: ["S1"]`;
   - no external search, pending Care, unsupported action, or fallback-model substitution.
4. The answer directly answers the question and does not add unrelated quantities or a generic multi-step care checklist.
5. Local targeted tests and API TypeScript pass.

## Stop conditions

- If the relevance request still times out at the 15-second cap, or provider quota/auth/network fails, record the exact failure and stop remote calls.
- If Qwen returns no relevant ID despite receiving the exact matching source, classify that as a relevance-classification failure; do not raise timeout again.
- If a second repair attempt for the same divergence shows no measurable improvement, stop and request Product RETHINK.
- This sub-stage cannot close parent M0 or authorize Production.
