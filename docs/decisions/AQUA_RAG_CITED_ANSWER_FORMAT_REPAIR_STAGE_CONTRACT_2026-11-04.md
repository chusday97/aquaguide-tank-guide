# Aqua RAG — Citation-Preserving Answer Formatting Repair

- Stage: `AQUA-RAG-M0-RESUME-01`
- Task: `answer-presentation`
- Status: **CLOSED — LOCAL PASS, attempt `answer-presentation-2026-11-04-01`; historical evidence only.**
- Parent M0: FAILED · Production: BLOCKED

## Proven first divergence

Real Qwen 3.8 Max local V2 answers without citations preserve section spacing. When a reviewed source is cited, the final text loses all newlines between the direct answer, source facts, possibilities, next steps and follow-up.

A deterministic reproduction was run through:
`renderAquaV2StructuredAnswer → checkAquaV2CitedDraft → formatAquaV2SafeAnswer`.

The renderer emits correct `\n\n` separators and the final safety editor preserves them. The loss occurs in `apps/api/src/aquarium-qa-v2-claim-verifier.ts`:
- The segment regex has a zero-length-capable `[^。！？\n]*` branch alongside the newline alternative.
- Empty matches can consume positions before the newline branch, so newline separators are omitted from the segment list.
- `kept.join('')` then concatenates the remaining segments without restoring paragraph boundaries.

## Bounded repair

1. Replace the segment matcher with a non-empty tokenizer that preserves newline separators as explicit segments.
2. Keep a citation marker attached to the exact preceding Chinese sentence; do not loosen source matching or citation acceptance.
3. Preserve all non-cited lines, headings, bullets and blank-line section separators.
4. Add a regression to `scripts/test-aquarium-qa-v2-claim-gate.ts` using a rendered structured answer with a valid S1 source fact plus possibilities, next steps and follow-up.
5. Assert both that the citation remains approved and that every section boundary survives the claim verifier.
6. Re-run the real Qwen 3.8 Max reviewed-fact question locally and inspect the final SSE result.

## Acceptance

- Valid source-backed claim still retains `[S1]` and `citedSourceIds:['S1']`.
- Unsupported/wrong-source claims remain rejected.
- `\n\n**已核实资料**\n`, `\n\n**可能性**\n`, `\n\n**现在可以先做**\n` and the final follow-up boundary survive.
- Final answer no longer concatenates headings, numbered items, bullets or follow-up text.
- No change to source trust, claim-verifier policy, answer model, public route, database, GitHub or Production.

## Known boundary

This task fixes formatting only. It does not certify the scientific correctness of all general-knowledge possibilities, complete the external-search holdout set, or prove formal browser-route integration.
