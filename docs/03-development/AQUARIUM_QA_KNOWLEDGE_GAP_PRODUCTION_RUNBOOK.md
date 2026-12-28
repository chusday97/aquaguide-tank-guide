# Aquarium Q&A Knowledge Gap Production Activation Runbook

Status: LOCAL PREPARATION ONLY  
Migration: `20261027123406_aquarium_qa_knowledge_gap_queue.sql`

This runbook does not authorize Production changes. Database migration, Production environment changes, deploy/cutover, and any mutating smoke each require the relevant explicit authorization.

## Why a guarded single-migration path is required

This repository contains historical/deferred Supabase migrations. Do **not** use a broad `supabase db push` for this activation. The Knowledge Gap release must apply only the frozen migration above through the dedicated guard.

## Activation order

1. **Local gate**
   - `npm run test:aquarium-qa-knowledge-gap`
   - `npm run test:aquarium-qa-knowledge-gap-db-contract`
   - `npm run test:aquarium-qa-knowledge-gap-production-guard`
   - `npm run check:api`
   - affected Web/RAG release gate
   - scoped `git diff --check`

2. **Read-only Production preflight**
   - `npm run preflight:aquarium-qa-knowledge-gap-production`
   - accepted phases:
     - `READY_TO_APPLY_SINGLE_MIGRATION`
     - `MIGRATION_ALREADY_APPLIED_AND_VERIFIED`
   - `BLOCKED_PARTIAL_OR_DRIFTED_STATE` is a hard stop.

3. **Apply the single guarded migration** — explicit Production DB authorization required
   - keep `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE` disabled.
   - set the one-time confirmation token:
     - `AQUARIUM_QA_KNOWLEDGE_GAP_PRODUCTION_CONFIRM=EXECUTE_AQUARIUM_QA_KNOWLEDGE_GAP_20261027`
   - execute:
     - `npm run execute:aquarium-qa-knowledge-gap-production`
   - the guard pins the linked Production ref, freezes the migration fingerprint, rejects partial state, and bundles only this migration.

4. **Post-migration verification while persistence remains disabled**
   - rerun the read-only preflight.
   - require table + RPC + migration history + RLS.
   - require no anon/authenticated direct table SELECT or RPC EXECUTE.
   - require service-role table SELECT/INSERT/UPDATE and RPC EXECUTE.

5. **Enable runtime persistence** — separate Production environment/deploy authorization required
   - set `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE=enabled` in the Production API environment.
   - deploy the already accepted runtime.
   - never expose the service-role key to the browser.

6. **Post-activation smoke**
   - canonical hit: answers normally and creates no gap.
   - ambiguous/out-of-domain: creates no gap.
   - controlled in-domain canonical miss: increments exactly one normalized topic.
   - high-risk insufficient evidence: remains `safe_guidance` and enters `queued_for_review` if recorded.
   - Admin queue remains auth/admin protected.
   - promotion still requires review note + canonical reference.

## Rollback / containment

The first rollback action is **disable persistence**, not schema deletion:

1. change `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE` away from `enabled`;
2. redeploy/restart the API so runtime stops writing;
3. verify Q&A still works and recorder failure remains best-effort;
4. leave the additive table/RPC in place while investigating.

Do not delete the table, function, migration-history row, or gap records as an emergency shortcut. A schema rollback, if ever required, is a separate reviewed migration and separate explicit Production authorization.

## Acceptance boundary

Local preparation can be marked PASS when guard/tests/runbook pass. Production activation is not PASS until migration application, ACL/RLS read-back, explicit flag enablement, runtime deploy, and post-activation smoke all pass.
