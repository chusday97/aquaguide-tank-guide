# Local Aqua RAG stage runner

This is deterministic, on-demand bookkeeping for AQUA-RAG-M0-RESUME-01. It is
not an AI controller, daemon, native WebCodex Goal, or authorization for remote
work. The canonical `.ai/ACTIVE_STAGE_CONTRACT.md` remains authoritative.
Parent M0 stays FAILED; Production stays BLOCKED, even if every packet is recorded.

Commands (Node built-ins only):

- `npm run runner:status` — read-only state, next action, stops.
- `npm run runner:dry-run` — read-only preview; executes nothing.
- `npm run runner:once` — one pinned offline baseline subprocess **or** one pending
  controller work packet. Repeating a pending packet does not write or redispatch.
- `npm run runner:record -- path/to/local-evidence.json` — explicitly record a
  controller's reviewed evidence; never executes the packet.
- `node --test scripts/test-aqua-rag-stage-runner.mjs` — synthetic offline tests.

CLI exit codes: 0 = PASS / NOT TESTED, 1 = FAILED, 2 = BLOCKED, 3 = RETHINK.
The baseline's **expected** exit 2 + JSON `status=BLOCKED` is accepted as a
completed baseline observation. It does not pass RAG, verify Qwen availability,
or emit the next packet in that invocation. Any other exit/JSON combination fails
and stops. `nextAction` is a preview, not proof of execution.

Plan and state: `.ai/aqua-rag-stage-plan.json` / `.ai/aqua-rag-stage-state.json`.
The fixed order is baseline → formal route vs Lab → reviewed fact through Qwen
and citation trace → external knowledge gap/provenance → two-turn context →
parent-stage evaluation packet (12 blind topics, three multi-turn comparisons,
original five cases, real 390/1280 browser QA, next bounded Markdown contract).
Each controller packet exposes its exact `proposedWritePaths`; the reviewed-fact
and knowledge-gap slices have separate code-pinned allowlists. `runner:record`
accepts `changedPaths` only within the active task's allowlist and blocks all
other writes. The scheduler never executes code, loads `.env.local`, probes
providers, calls web/model APIs, toggles experiments, or spends quota.Record example, **schema only; not evidence of completed work**:

```json
{
  "attemptId": "route_attempt_1",
  "taskId": "route-lab-proof",
  "result": "PASS",
  "summary": "Describe the actual observed result and evidence limits here.",
  "divergenceId": "formal_route_wiring",
  "nonImproving": false,
  "priorNonImprovingAttempts": 0,
  "changedPaths": [],
  "stopReasons": [],
  "evidencePaths": ["path/to/actual-local-evidence.md"],
  "checks": { "formalRoute": true, "isolatedLab": true, "historicalBudget": true }
}
```

Results: PASS / FAILED / BLOCKED / RETHINK / NOT TESTED. PASS requires all
packet checks true and existing local evidence files, stored with SHA256s.
These are **controller attestations**, not automated scientific/source validation.
Do not store secrets in evidence. Use stable divergence IDs and reconcile earlier
attempts from Markdown/evaluation records into `priorNonImprovingAttempts` before
recording; the scheduler cannot discover unrecorded historical attempts. The ledger
keeps the maximum prior count across tasks/invocations and never resets on improvement.
At two non-improving attempts, RETHINK stops progression. A FAILED result with
measured improvement may be recorded with `nonImproving:false`; explain that evidence.
NOT TESTED stays pending. Retry after FAILED requires another explicit `once`.
Reusing an attempt ID with identical content/evidence is a no-op; conflicting reuse fails.
Records retain the submitted result alongside the effective stop verdict. An unexpected
filesystem error may report `actionCount:null`; reconcile state before retrying.

`stopReasons`: `quota`, `network`, `fabricated_citation`, `safety_breach`,
`frozen_scope`. Quota/network → BLOCKED; fabricated citation/safety → FAILED;
any nonempty `changedPaths` → frozen-scope BLOCKED. Stops latch. The controller
must disable an unsafe Lab experiment separately; this runner cannot modify it.
Packets permit no application writes and confer no remote-call authorization.

Protected authority/contract/baseline SHA256 drift, plan edits after initialization,
symlinks, unknown task states, interrupted RUNNING state or a stale lock stop dispatch.
Do not delete the lock/reset the ledger to retry blindly. Reconcile actual process,
evidence, retry history and scope first, then explicitly review any plan/state recovery.
There is deliberately no automatic unlock, reset, background polling or remote retry.
