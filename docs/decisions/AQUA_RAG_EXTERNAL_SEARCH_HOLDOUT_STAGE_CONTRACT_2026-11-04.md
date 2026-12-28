# Aqua RAG — External Search Holdout Repair Contract

- Stage: `AQUA-RAG-M0-RESUME-01`
- Task: `external-search-holdout`
- Status: **CLOSED — LOCAL PASS, attempt `external-search-holdout-2026-11-04-02`; historical evidence only.**
- Parent M0: FAILED · Production: BLOCKED

## First-run evidence and divergences

### Diatom question

Question: `鱼缸里出现褐色硅藻，应该怎么处理？`

- External provider completed: 6 discovered, 6 trusted candidates, 3 source pages fetched with HTTP 200.
- One PDF was correctly rejected as unsupported content type; three HTML pages were verified.
- Evidence extraction proposed 0 items; accepted direct-support evidence count was 0.
- The answer correctly had no formal citations and mode `general_unverified`, but still asserted that brown diatoms are common in new tanks and will disappear as the biological system matures.
- First divergence: the no-evidence boundary was not explicit in the answer. General model knowledge was presented too confidently despite zero directly supporting extracted evidence.

### Unanswerable past-observation question

Question: `昨晚凌晨2点，我家红绿灯鱼有没有吃掉沉底的那一粒饲料？`

- External provider completed, but accepted direct-support evidence count was 0; this private past event cannot be inferred from general species pages.
- Qwen's first draft correctly stated it had no live monitoring ability.
- The structured parser rejected the valid epistemic phrase `无法确认` as `directAnswer:unqualified_causality=无法`.
- The bounded repair retained `仍无法确认`, which the same parser also rejected.
- First divergence: `unqualifiedCause` treats the word `无法` inside epistemic phrases (`无法确认/判断/知道`) as a causal assertion.

## Bounded repair

1. Add a system and structured-prompt rule: when there is no direct candidate evidence and no direct external context, `directAnswer` must explicitly disclose that no reliable directly supporting source was found. Do not state a general-knowledge cause as a verified conclusion; keep any useful hypotheses conditional.
2. Extend the parser's uncertainty vocabulary for `无法确认/判断/确定/知道/得知`.
3. In `unqualifiedCause`, skip only those exact epistemic-inability phrases when the matched cause token is `无法`. Continue rejecting causal constructions such as `滤材堵塞无法建立稳定水流` or `滤材堵塞导致水流变弱`.
4. Add parser regressions for both accepted epistemic uncertainty and rejected causal impossibility.
5. Update the live holdout script to capture draft/repair diagnostics and error details without printing credentials.
6. Re-run both questions with real Qwen 3.8 Max and the external provider.

## Acceptance

- Diatom: if extracted direct-support evidence remains zero, the answer explicitly discloses the missing evidence, contains no formal citation, and keeps general possibilities conditional.
- Unanswerable observation: the answer explicitly says the event cannot be confirmed without observation/video/records; the structured contract completes without error.
- The parser accepts `无法确认` as uncertainty but still rejects unsupported causal uses of `无法`.
- All formal citations map to trusted/authoritative direct-support sources; partial/untrusted/context-only evidence never becomes a citation.
- No pending care guide is promoted.
- No Production, GitHub or database changes.

## Evidence

`evals/aquarium-qa/AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_TRACE_2026-11-04.json` stores provider diagnostics, original fetch statuses, evidence extraction outcomes, model drafts/repairs, final citations and the final answer.
