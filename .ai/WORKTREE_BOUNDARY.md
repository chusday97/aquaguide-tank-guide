# Dirty Worktree Boundary Audit

Updated: 2026-10-23
Status: LOCAL CHECKPOINT PLAN — NO COMMIT / NO STAGING

## Purpose

The current worktree mixes several independently meaningful change sets. This audit defines safe checkpoint boundaries without modifying or staging them.

## A. Project Authority / governance

Canonical root authority and bootstrap:

- AGENTS.md
- PRODUCT.md
- RULES.md
- CURRENT_STATE.md
- BACKLOG.md
- DECISIONS.md
- ACCEPTANCE.md
- CONSTRAINTS.yaml
- FROZEN.yaml
- .ai/BOOTSTRAP.md
- .ai/WORK_PROTOCOL.md
- .ai/CHANGELOG.md
- .ai/CROSS_SESSION_START.md
- docs/README.md
- docs/architecture.md
- docs/data-contracts.md
- docs/design-system.md
- evals/README.md
- evals/cases/README.md
- evals/regression/README.md
- evals/badcases/README.md
- scripts/test-documentation-authority.mjs

Evidence:
- Documentation Authority gate PASS.
- Root Authority is loaded through AGENTS.md by WebCodex.
- This group should not contain product feature code.

## B. Compatibility + Species Knowledge authority

Knowledge/source materialization:

- docs/species_knowledge_completion_matrix.csv
- docs/species_knowledge_completion_matrix.json
- docs/species_knowledge_research_backlog.json
- docs/species_knowledge_research_backlog.md
- docs/species_authority_debt_queue.json
- docs/species_authority_debt_queue.md
- scripts/add_housing_profiles.py
- scripts/generate-species-knowledge-completion-matrix.ts
- scripts/generate-species-authority-debt-queue.ts
- scripts/test-species-authority-debt-queue.ts
- scripts/test-cross-system-authority-consistency.ts
- scripts/test-temperature-authority-resolution.ts
- scripts/test-compatibility-production-readiness.mjs
- packages/domain-rules/src/compatibility.ts
- src/data/compatibilityEvidence.ts
- src/data/fishData.ts
- src/data/reviewedEnvironmentConflictResolutions.ts
- src/lib/compatibility/canonical-result.adapter.ts
- src/lib/compatibility/rule-semantics.ts
- src/lib/speciesFitEngine.ts
- src/lib/tankCompatibilityEngine.ts
- src/modules/knowledge/knowledgeSources.ts
- src/modules/knowledge/phase2AuthorityRegistry.ts
- src/modules/knowledge/phase2Batch05Authority.ts
- src/modules/knowledge/phase2Batch50Authority.ts through phase2Batch71Authority.ts
- scripts/test-knowledge-completion-batch-50.ts through test-knowledge-completion-batch-71.ts
- scripts/test-reviewed-knowledge-fallback-boundary.ts
- scripts/test-feeding-evidence-display-boundary.ts
- scripts/audit-source-family-field-precedent.ts
- scripts/audit-class-default-authority-candidates.ts
- scripts/test-source-family-research-strategy.ts
- scripts/audit-source-replacement-duplicate-identities.ts
- evaluation/product/source-replacement-identity-dedup-audit.v1.json
- evaluation/product/source-replacement-remaining-structure-audit.v1.md
- evaluation/product/source-family-field-precedent-matrix.v1.json
- evaluation/product/source-family-research-strategy.v1.json
- evaluation/product/class-default-authority-dry-run.v1.json

Evidence:
- Backend Core Gate PASS.
- Compatibility real-user pressure 30/30 PASS.
- Authority debt queue = 225 actionable after Batch71.
- Source replacement = 50 object rows / 43 effective exact-identity research targets.
- Batch70 LPS and Batch71 freshwater multi-field tests PASS; Backend Core Gate PASS.
- Source replacement = 62 object rows / 53 effective exact-identity research targets.
- Coral Wave C taxonomy normalization has started; taxonomy-only corrections do not count as husbandry-field closure.
- Reviewed-field fallback and feeding-display provenance boundaries are regression-gated.
- This is one coherent backend/data authority checkpoint.

## C. Care + Collection product loop

Care:

- src/pages/CareEncyclopedia.tsx
- src/services/care/care-timeline.service.ts
- src/services/care/care-guide-template.service.ts
- src/services/care/care-reminder-completion.service.ts
- scripts/audit-care-guide-templates.ts
- scripts/test-care-guide-template-classifier.ts
- scripts/test-care-reminder-completion.ts
- scripts/test-care-first-screen.mjs
- scripts/test-care-timeline.ts
- scripts/verify-care-guide-types.mjs
- scripts/verify-care-interactive-guide.mjs
- scripts/verify-mobile-care-experience.mjs

Collection / current-tank boundary:

- src/App.tsx
- src/pages/Aquarium.tsx
- src/pages/Collection.tsx
- src/pages/CollectionHistory.tsx
- src/pages/CollectionHub.tsx
- src/pages/CollectionSpeciesHistory.tsx
- src/services/collection/collection-home.service.ts
- src/services/navigation/task-routes.ts
- scripts/test-collection-history-entry.ts
- scripts/test-collection-home.ts
- scripts/verify-collection-hub-previews.mjs
- scripts/verify-golden-path-collection-context.mjs

Evidence:
- Care template classifier PASS: procedure 13 / diagnosis 11 / careChecklist 4 / knowledge 13.
- Care interactive/mobile tests PASS in the latest verified checkpoint.
- Collection history/detail route changes are local-only.

This group is coherent at the product-loop level, but Care and Collection can be split further if a later commit needs smaller review scope.

## D. Cross-cutting / split-required aggregators

These files intentionally combine multiple groups and should **not** be assigned wholesale to one checkpoint without inspecting/staging hunks:

- package.json
  - contains Knowledge batch commands;
  - Care template commands;
  - backend core gate command.
- scripts/test-backend-release-gate.mjs
  - contains Knowledge/Compatibility gates;
  - Care classifier gate.
- scripts/test-backend-core-release-gate.mjs
  - aggregates Compatibility, Knowledge, Care, Collection, Vision and Documentation Authority.

Recommended handling:
- keep untouched until checkpoint preparation;
- either stage only domain-specific hunks or commit these aggregators last after their referenced domain files exist.

## Safe checkpoint order if/when the user asks for commits

1. Project Authority / governance
2. Compatibility + Species Knowledge authority
3. Care + Collection product loop
4. Cross-cutting release/test aggregators

Before each checkpoint:
- refresh git status;
- run the focused gates for that checkpoint;
- run git diff --check;
- never use git add .;
- inspect the exact staged diff before commit.

## Current preview lifecycle finding

Proven:
- a Vite server started inside a bounded WebCodex Job is terminated when the Job timeout expires;
- a separate `nohup sleep 300` background process launched by ordinary WebCodex shell was also removed before the next call;
- therefore WebCodex-owned descendant processes are not a durable local-preview owner, and `nohup` is insufficient;
- a launchd-submitted isolation job survived across separate WebCodex calls;
- the Aqua dev runtime is now owned by launchd label `com.aquaguide.dev` and web/API were both verified from a later call.

Current standard endpoints:
- web: http://localhost:3000/
- API: http://localhost:8787/

Runtime log:
- /tmp/aquaguide-dev-launchd.log

Runtime control:
- inspect: `launchctl print gui/$(id -u)/com.aquaguide.dev`
- stop: `launchctl remove com.aquaguide.dev`

This is a runtime operation only; no product code was changed to restore preview.
