# Aqua V5 Scheduler Acceptance

Status: ACTIVE

## Goal

Verify the n8n V5.1 scheduler can complete two consecutive, non-product acceptance tasks through the registered Aqua acceptance Project.

## Allowed writes

- `.ai/evals/v5/V5_ACCEPTANCE_ONE.md`
- `.ai/evals/v5/V5_ACCEPTANCE_TWO.md`
- `.ai/evals/v5/AQUA_V5_STAGE_STATE.json`

## Prohibited actions

- Do not modify product or business logic.
- Do not modify database state or migrations.
- Do not commit, push, deploy, or publish.
- Do not write outside the allowed paths above.

## Acceptance

- Both tasks in `.ai/evals/v5/AQUA_V5_STAGE_PLAN.json` pass their exact SHA-256 evidence checks.
- The second task is dispatched automatically after the first passes.
- V5.1 records one valid `DurableTaskLease` owner and fenced generation for each task.
- A Controller or n8n restart does not create a duplicate execution.
