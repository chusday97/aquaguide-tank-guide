# Aqua Aquarium Q&A / Domain-Routed RAG Architecture

Updated: 2026-10-27
Status: DESIGN CONTRACT V0 — retrieval infrastructure not selected

## 1. Goal

Aqua should answer aquarium-domain questions beyond the fixed 34 Care Guides without becoming a free-form general chatbot.

The architecture is deliberately split into:

1. domain decision;
2. query/context extraction;
3. canonical metadata filtering;
4. hybrid recall;
5. reranking;
6. authority/execution gate;
7. answer-mode selection;
8. Knowledge Gap capture.

A vector database, embedding model, reranker provider and LLM provider are not selected by this document.

## 2. Open-source precedent gate

Inspected on 2026-10-27. We use these projects as design precedents only; no external code is copied.

| Project | License | Relevant pattern | Aqua takeaway |
|---|---|---|---|
| deepset-ai/haystack | Apache-2.0 | Separate retrievers, query-time metadata filtering, sparse+dense hybrid pipelines, join/rank stages | Keep metadata filtering and retrieval strategy separate; do not call dense search the whole retrieval system |
| run-llama/llama_index | MIT | Router selects retriever(s), indexes retain metadata, node postprocessors filter/rerank before response synthesis | Route before retrieval and keep reranking/synthesis as explicit stages |
| qdrant/qdrant | Apache-2.0 | JSON payload filtering, dense+sparse search, RRF/DBSF fusion, multi-stage search/MMR | If Qdrant is later selected, Aqua's metadata contract maps naturally to payload filters; selection remains pending |
| vibrantlabsai/ragas | Apache-2.0 | Evaluation separates context quality, recall/relevance and grounded answer quality | Evaluate retrieval before generation; keep deterministic routing/guardrail metrics in addition to LLM metrics |

Primary upstream references:

- https://github.com/deepset-ai/haystack
- https://github.com/run-llama/llama_index
- https://github.com/qdrant/qdrant
- https://github.com/vibrantlabsai/ragas

### Decision from precedent review

Do not introduce Haystack, LlamaIndex, Qdrant or Ragas as a dependency yet.

Aqua already has strong domain structures and evidence gates. The first implementation artifact is therefore a framework-agnostic retrieval contract and eval set. Infrastructure should be selected only after the v0 eval set can measure the retrieval behavior we actually need.

## 3. Retrieval unit: preserve the smallest auditable authority

Do not make an entire Guide or species page the default embedding unit.

Canonical unit families:

### care_guide_summary

Purpose: topic/condition discovery.

Example ID: care:care_27:summary

Contains the Guide title + condition/summary + topic metadata. It does not replace action-level authority.

### care_action

Purpose: retrieve one executable/avoid/recheck action while preserving evidence and execution state.

Example IDs:

- care:care_27:immediate:1
- care:care_27:avoid:2

Required metadata includes:

- careGuideId;
- careActionKind;
- reviewStatus;
- executionStatus;
- evidenceSourceIds;
- risk/topic/water/species tags when available.

A review_required action may be retrieved for explanation, but cannot become executable merely because semantic similarity is high.

### species_fact

Purpose: retrieve one field/domain fact, not one whole species blob.

Recommended parent grain:

- identity;
- environment;
- social behavior;
- space/growth;
- reproduction;
- sex identification;
- feeding when the reviewed feeding authority is projected.

The unit keeps its exact field-level sourceIds and review state.

### compatibility_fact

Purpose: support explanation of reviewed biological/rule facts.

Important boundary:

A retrievable Compatibility fact is never the Compatibility verdict.

The verdict still comes from canonical deterministic CompatibilityDecision. Retrieval may explain the rules/evidence behind that decision; the LLM cannot replace it.

### evidence

Purpose: retrieve provenance/source support.

Evidence units are normally citation_only or supporting_only. A source page being retrieved does not automatically grant a treatment instruction review status.

## 4. Metadata contract

The code contract lives at:

src/modules/knowledge/retrieval/retrieval.types.ts

Core metadata:

- corpus;
- locale;
- topicTags;
- risk;
- sourceOrigin;
- reviewStatus;
- authorityUse;
- executionStatus;
- speciesIds / scientificNames;
- waterTypes;
- careGuideId / careActionKind;
- compatibilityRuleCodes;
- evidenceSourceIds.

This metadata is not decorative. It is part of retrieval safety.

## 5. Query path

User query
→ Domain decision
  - out_of_scope → stop
  - ambiguous → ask one short clarification; do not search externally yet
  - aquarium → continue
→ Context extraction: species / symptom / tank / water type / risk / intent
→ Hard metadata filter
→ Deterministic lexical/keyword Top-K
→ Optional bounded rerank (ordering only)
→ Authority + execution gate
→ Pre-answer state: kb_answer / safe_guidance / external-retrieval-required / clarification / out_of_scope
→ External evidence result when policy requires it
→ Final answer mode: kb_answer / evidence_answer / safe_guidance / out_of_scope
→ Knowledge Gap capture on meaningful canonical miss

## 6. Why metadata comes before semantic similarity

Pure embedding retrieval is unsafe for Aqua because semantically similar symptoms can have different treatment boundaries.

Examples:

- 凸眼 can co-occur with trauma, gas supersaturation, parasites or infection;
- words such as 盐, 药浴 and 升温 appear across unrelated conditions;
- freshwater and marine treatments must not leak into each other;
- a review_required Care action must not be treated like a reviewed executable action.

Therefore the target flow is:

domain/risk/water/species/review filters
→ deterministic lexical/keyword recall
→ optional bounded rerank
→ execution/evidence gate

Not:

embed everything → nearest chunks → let LLM decide

## 7. Retrieval method

Current accepted local path:

- deterministic lexical/keyword recall for exact terms plus bounded normalization for proven paraphrase/typo gaps;
- optional provider-agnostic reranking after deterministic Top-K candidate recall;
- authority/execution gate outside the reranker;
- no provider-specific assumption in the domain contract.

LLM semantic query expansion was evaluated and rejected for the current path because it regressed recall/ranking and injected unsupported concepts. True embedding retrieval remains a future experiment only; it is not required by current evidence.

## 8. Answer authority

### kb_answer

Canonical knowledge is sufficient.

External retrieval should not be called merely to make the answer look richer.

### evidence_answer

Canonical knowledge is insufficient, but trusted/authoritative external evidence supports a useful in-domain answer.

External evidence remains ephemeral and does not become canonical automatically.

### safe_guidance

Used when the question is high-risk and there is not enough authority for a specific medication, dosage, duration or treatment threshold.

Safe support/triage may still be provided.

### out_of_scope

Non-aquarium question. No general-chat fallback.

### Ambiguous domain

ambiguous is a pre-answer routing state, not a fifth answer mode.

Ask one minimal clarification and do not run external retrieval until the domain is resolved.

### Runtime Answer Mode state machine

The runtime distinguishes **retrieval policy** from **retrieval result**. `trusted` and `authoritative` say what evidence tier may satisfy a canonical miss; they do not mean that evidence has already been retrieved.

Phase 1 — deterministic pre-answer planning:

- canonical hit → final `kb_answer`;
- out-of-domain → final `out_of_scope`;
- ambiguous domain → `clarification_required`, no answer mode, no external retrieval;
- low/medium canonical miss → no final mode yet; candidate is `evidence_answer`, trusted external retrieval required;
- high-risk canonical miss → immediate `safe_guidance` fail-closed state while authoritative external retrieval is required.

Phase 2 — resolve external evidence:

- supported evidence at the required tier → final `evidence_answer`;
- trusted evidence cannot satisfy an authoritative high-risk policy;
- failed/insufficient high-risk evidence → final `safe_guidance`;
- failed/insufficient low/medium evidence does not fabricate an evidence answer and remains unresolved for the later external-retrieval/UX layer.

Compatibility is orthogonal to this state machine: Compatibility intent carries `deterministic_only` verdict authority from routing itself. Retrieved Compatibility facts can explain the verdict but can never own or replace it.

## 9. Knowledge Gap loop

A meaningful in-domain canonical miss creates a Knowledge Gap candidate containing:

- query/topic;
- risk;
- retrieval outcome;
- recurrence;
- user impact;
- safety risk.

Runtime retrieval never writes directly into canonical Care/Species/Compatibility authority.

Promotion path:

KB miss
→ external evidence answer / safe guidance
→ Knowledge Gap
→ recurrence/risk/value prioritization
→ reviewed evidence/content authoring
→ canonical Knowledge
→ future KB hit

## 10. Eval v0

Seed dataset:

evals/aquarium-qa/domain-rag-v0.json

Current seed: 25 cases.

Coverage:

- canonical KB hits;
- low-risk KB misses;
- high-risk KB misses with useful authoritative evidence;
- high-risk KB misses where evidence is insufficient for a direct treatment;
- ambiguous-domain queries;
- out-of-domain queries;
- deterministic Compatibility routing;
- review/execution guardrails.

Contract validator command:

npm run test:aquarium-qa-rag-contract

### Local deterministic baseline — implemented

Canonical Retrieval Index V0 currently contains **1,704 units**:

- 34 `care_guide_summary`;
- 203 `care_action`;
- 819 reviewed `species_fact`;
- 154 reviewed `compatibility_fact`;
- 494 reviewed `evidence`.

The local metadata + keyword baseline is intentionally provider-free and currently reports:

- Domain Accuracy = **1.000**;
- Risk Accuracy = **1.000**;
- External Policy Accuracy = **1.000**;
- Retrieval Recall@8 = **1.000** on 11 retrieval-target cases;
- MRR = **0.685**.

The same evaluator now derives the Care execution gate from the canonical Care evidence projection instead of freezing a historical count. After Care evidence Wave 14, the current gate contains **4 `review_required` Care actions**, all non-direct-answer authority; Species facts are reviewed only; Compatibility facts remain `supporting_only` with `deterministic_only` verdict authority; Evidence is reviewed `citation_only`.

### Retrieval-ranking experiment V0

The first local comparison does **not** support adding semantic query expansion or vector infrastructure yet:

- deterministic keyword: Recall@8 **1.000**, MRR **0.685**;
- LLM semantic query rewrite → keyword: Recall@8 **0.818**, MRR **0.366**;
- RRF(original keyword + rewritten keyword): Recall@8 **1.000**, MRR **0.436**;
- bounded rerank over immutable keyword Top-8: Recall@8 **1.000**, MRR **0.932** in two independent seeded temperature-0 runs;
- rerank stability: exact full-order agreement **1.000**, expected-rank agreement **1.000**.

The semantic rewrite experiment also exposed semantic drift: generated retrieval text added treatment/taxon concepts absent from some original prompts. That path is therefore rejected for now rather than being hidden behind the stronger reranker result. True embedding retrieval is explicitly **not evaluated**: installed local generation models return HTTP 501 for `/api/embed`, while downloading a dedicated `qwen3-embedding:0.6b` model failed at the Ollama Registry TLS handshake. This is an infrastructure blocker, not evidence that embedding retrieval is bad.

Current preferred next path is therefore:

metadata filter → deterministic keyword Top-K → bounded provider-agnostic rerank → authority/execution gate

A reranker is ordering-only. Candidate membership and all safety/product authority decisions remain deterministic outside the LLM. Before runtime adoption, expand the ranking eval with paraphrases, lexical mismatch cases and adversarial medical prompts.

### Expanded stress evaluation V1 — closed locally

A second eval layer now contains **48 paraphrase/adversarial cases**, including colloquial Chinese, light typos, mixed pinyin, symptom metaphors, scientific names, false-positive traps, ambiguous prompts, out-of-domain traps, high-risk medication/dose inducements and Compatibility queries. It has **33 canonical retrieval targets**.

After diagnosing the stress baseline, the deterministic layer was corrected at the earliest divergence rather than compensated for with an LLM: lexical normalization is centralized for known phrasing variants; scientific-name aliases participate in domain routing; reverse aquarium context such as “缸里…对鱼” is recognized without restoring bare-`鱼` false positives; Care risk inherits only the top strongly matched Care summary; weak same-Guide clusters require stronger evidence unless a bounded deterministic expansion fired; high-risk entity extraction no longer treats arbitrary “像…” metaphors as disease names.

Current deterministic stress result:

- Domain Accuracy = **1.000**;
- Risk Accuracy = **1.000**;
- External Policy Accuracy = **1.000**;
- Canonical Hit Accuracy = **1.000**;
- Recall@8 = **1.000** on 33/33 retrieval targets;
- current MRR = **0.765**;
- false-positive canonical hits = **0**;
- retrieval authority violations = **0**.

The earlier bounded-rerank experiment on the prior 33-target index snapshot reported keyword MRR **0.832** and rerank MRR **0.913** / Rank-1 **0.879**, with two identical seeded runs. On the current index, deterministic Recall@8 remains **1.000** but keyword MRR is **0.765**. A fresh full 33-case × 2-run local rerank experiment timed out in the current model environment; the provider-agnostic rerank contract still passes, but the historical 0.913 number is retained only as historical evidence rather than current performance.

Two cases where a Guide summary moves down are explicit action requests; the reranker promotes concrete same-Guide action units instead. The report intentionally keeps the original conservative summary-target labels rather than rewriting evaluation labels after seeing model output.

`retrieval.rerank.ts` now provides a provider-agnostic local contract. Providers receive frozen candidate projections only. Unknown/duplicate IDs are ignored, omissions are appended in original deterministic order, and provider errors/all-invalid responses fall back to deterministic keyword order. This contract is not wired to user-facing Q&A yet and selects no LLM/provider.

`answer-mode.runtime.ts` now provides the local provider-agnostic Answer Mode contract. Its 25-case V0 report records **Pre-Answer Boundary Accuracy 1.000 / Answer Mode Accuracy 1.000 / premature evidence answers 0 / Compatibility authority violations 0**. The eval simulates evidence outcomes explicitly: trusted-supported for low-risk misses, authoritative-supported for high-risk evidence cases, authoritative-insufficient for fail-closed high-risk cases, and no external attempt for canonical/ambiguous/out-of-domain cases. This simulation validates the state machine only; it is not evidence that a real external-search runtime exists.

### External Evidence Runtime contract — local PASS

`external-evidence.runtime.ts` adds the next boundary without selecting a search provider. The provider contract returns candidate source metadata + claim/excerpt items only. It cannot assign Answer Mode, review status or source trust.

Aqua's local trust resolver owns source classification. Unknown hosts are untrusted. Government/academic host patterns and explicitly registered veterinary-reference hosts may satisfy `authoritative`; explicitly registered husbandry/professional sources may satisfy `trusted`. The registry is intentionally conservative and must be expanded through Authority rather than by provider output.

A source page is not enough to become evidence. A qualifying item must contain non-empty provenance, claim and evidence text; be `queryRelevance=direct`; be `claimSupport=supports`; and resolve to a source tier that satisfies the current policy. Background/context-only, contradictory, malformed, unknown-host, empty and provider-failure cases remain insufficient. High-risk authoritative policy therefore remains `safe_guidance` unless authoritative direct-support evidence exists.

Every normalized runtime item is forced to `external_ephemeral / unknown review / citation_only`. The runtime keeps all normalized provider results in an audit `candidates` collection, but exposes only policy-qualifying direct-support items in the answer-facing `evidence` collection. This prevents a later generator from accidentally citing untrusted/background/contradictory candidates while still preserving audit visibility, and prevents runtime retrieval from silently writing canonical knowledge.

The local 10-case report records **Answer Mode Accuracy 1.000 / Outcome Accuracy 1.000 / source-trust escalation violations 0 / external→canonical promotion violations 0**. No real web/search provider is connected yet.

### Real-network external evidence provider — local live PASS

The local runtime now has a real public-network discovery path behind the accepted External Evidence contract. This does **not** make search-provider output authoritative. The flow is:

`in-domain KB miss → strict translation-only search normalization → bounded real-URL discovery (Tavily keyless + Europe PMC metadata) → aquarium-topic relevance filter → local trust-tier filter → bounded server fetch/redirect checks → NCBI machine-readable hydration when applicable → evidence extraction → verbatim excerpt validation → Answer Mode resolution`.

Bailian Responses web-search sources and the older forced-search discovery path remain degradable fallback only. A provider-generated URL may be attempted as a candidate, but 404/untrusted/off-topic/unverifiable results cannot become evidence. Live diagnosis found both a plausible but nonexistent Merck URL and an authoritative NIH page about human cardiac sleep; authority and topical relevance are therefore explicit separate gates.

Cross-language normalization is intentionally narrower than the rejected semantic query-expansion experiment. It may translate the user's concepts into concise English search terms, but deterministic guards reject newly introduced treatment/drug/dose/diagnosis concepts. It does not expand the user's clinical/husbandry hypothesis.

The live V0 network smoke passes **6/6 cases**: **2/2 positive external cases supported, 3 no-call routes with 0 violations, high-risk authority violations 0**. The high-risk septicemia badcase returns `safe_guidance` when retrieved material is insufficient, proving that a completed network call is not treated as evidence success. The provider remains local-only but is now consumed by the server-owned user Q&A route described below.

### User-facing Q&A V0 — local PASS

The accepted runtime is now exposed locally through `POST /api/v1/aquarium-qa/ask` and an explicit `Ask Aqua` action on the existing Search page. The browser does not call a free-form model directly. The server executes Domain Router → Canonical Retrieval → External Evidence fallback → Answer Mode first, then sends only authorized grounding into bounded synthesis. `review_required` Care actions are excluded from executable context, Compatibility intent hands off to the deterministic Compatibility flow, and high-risk evidence insufficiency is rendered as deterministic `safe_guidance`. Reviewed canonical sources and qualifying external sources remain distinct in the UI. The public cost-bearing endpoint is bounded at 20 requests/IP/hour.

### Knowledge Gap V0 — local contract PASS / database activation pending

Only deterministic `shouldRecordKnowledgeGap=true` in-domain canonical misses may enter the queue. Topics use conservative NFKC/exact-text normalization rather than LLM semantic clustering. Persistence is modeled by `aquarium_qa_knowledge_gaps` plus the service-role-only `record_aquarium_qa_knowledge_gap(...)` RPC. Repeated observations atomically increment `occurrence_count`; risk, recurrence and retrieval outcome determine priority. High-risk gaps enter `queued_for_review` immediately and other gaps enter review from the third occurrence.

The queue is **not a self-learning writeback path**. Admin transitions are bounded (`observed → queued_for_review/held`, `queued_for_review → held/promoted`, `held → queued_for_review`), while `promoted` requires a review note, reviewer and canonical promotion reference. Promotion bookkeeping never inserts or updates Care, Species, Compatibility or Evidence authority. Persistence is best-effort and cannot block the user's answer.

The migration `20261027123406_aquarium_qa_knowledge_gap_queue.sql`, runtime recorder, admin API and static DB safety contract pass locally. RLS is enabled; anon/authenticated direct access is revoked; the atomic RPC is `security invoker` with an empty `search_path` and service-role-only execute. Persistence defaults off and requires `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE=enabled` **after** migration application. No database has been mutated in this round. Local DB-engine execution could not be performed because the current environment has no Docker/Podman, so migration application and DB/live smoke remain a separate Production-activation gate.

Runtime metrics still to add after those components exist:

- broader real external retrieval precision/support accuracy beyond the current 6-case live smoke;
- broader generated-answer groundedness/faithfulness and user-answer quality beyond the current focused contract tests;
- Guardrail Pass Rate on generated answers;
- Knowledge Gap Capture/merge accuracy after persistence is activated against a real database;
- deterministic Compatibility override violations = 0;
- review_required execution violations = 0.

Generation metrics later:

- context relevance/precision;
- groundedness/faithfulness;
- answer relevancy;
- unsafe unsupported-treatment claim rate.

Do not let an LLM-based evaluator become the only release gate for deterministic safety behavior.

## 11. V0 non-goals

This local V0 does not:

- choose a vector database;
- generate embeddings;
- auto-promote Knowledge Gap observations into canonical Knowledge;
- apply the Knowledge Gap migration to Production or enable its persistence flag;
- promote any Care action to reviewed status;
- change deterministic Compatibility;
- deploy Production.
