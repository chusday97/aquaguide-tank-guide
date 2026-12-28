# Aqua RAG — External Citation Namespace Repair

- Stage: `AQUA-RAG-M0-RESUME-01`
- Task: `knowledge-gap-provenance`
- Divergence: `external_structured_answer_citation_namespace`
- Status: **CLOSED — historical subtask; included in composite `knowledge-gap-provenance` PASS (2026-11-04-04). Not an active task.**
- Parent M0: FAILED · Production: BLOCKED

## Evidence

The 2026-11-04-03 attempt proved the original AQPet source fetch and source-trust path:
- User question: `外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？`
- Pending care rows excluded.
- AQPet original source fetched HTTP 200, tier `trusted`.
- Qwen extracted a verbatim source passage and the external-evidence runtime admitted one direct-support source.
- The source entered answer generation as `S1`.

The first divergence is after retrieval. The model payload included `knowledgeId` and `actualSourceIds`, exposing internal provenance IDs as if they were selectable citation IDs. Qwen then placed `[S1]` inside `directAnswer` and copied the raw `external-source-...` identifier into `sourceFacts.sourceIds`. The structured parser correctly rejected the inline citation and no final SSE result was emitted.

## Bounded repair

1. Change only the model-facing evidence projection in `apps/api/src/aquarium-qa-v2-shadow.ts`: pass `id` (short S#), `topic`, `text`, and `reviewStatus`. Keep canonical/source IDs in server-side source mapping only.
2. Add an explicit prompt rule: `directAnswer` contains no citation markers; all citations belong in `sourceFacts.sourceIds`; source IDs must be selected only from the current candidate's short `id`.
3. Keep `apps/api/src/aquarium-qa-v2-structured-answer.ts` fail-closed. Do not permit raw IDs, knowledge IDs, URLs, or inline direct-answer citations.
4. Add deterministic coverage to `scripts/test-aqua-v2-structured-answer-contract.ts` for the exact safe model projection and invalid inline/raw citations.
5. Re-run the same real Qwen local Lab SSE question. Verify original source URL, trusted tier, S1 mapping, structured parse, exact quote approval, final source link and completed result.

## Acceptance

- Model input contains only the allowed fields for external evidence and no raw provenance IDs.
- Valid `sourceFacts.sourceIds:["S1"]` is accepted.
- `directAnswer` containing `[S1]` remains rejected.
- Raw `external-source-...` IDs in `sourceFacts.sourceIds` remain rejected.
- Real Qwen local Lab emits a final result with `citedSourceIds:["S1"]`, mapped to the original AQPet URL.
- No pending care source, unsupported intervention, external-source fabrication, fallback substitution or Production change.

## Stop conditions

If the model still violates the citation namespace after this one bounded repair, do not relax the parser. Stop and reconsider whether structured JSON generation should be replaced with server-side citation attachment from validated sourceFacts.
