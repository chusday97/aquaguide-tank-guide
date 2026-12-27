## Accepted local-development override — 2026-12-10

User approved loosening ordinary local development for this project. Follow `.ai/LOCAL_DEVELOPMENT_POLICY.md`; it supersedes older single-checkout/single-writer, mandatory begin/finish, per-edit reseal and global Dirty-stop requirements below. Default `--preflight` is local readiness; `--preflight --strict` retains full registration checks. Task worktrees invoke the canonical checker by absolute path from their own cwd. Authorized ordinary edits/tests/local commits can proceed; frozen behavior, protected governance, source review and all release/Production/credential approvals remain independent. Do not clean, reset or overwrite unrelated changes.

# AquaGuide Cross-Session Start

Updated: 2026-12-02

> This file is a short pointer only. It is not an independent status or task authority.

## Seven ChatGPT conversations (same Aqua project, NOT seven repositories)

This section is a **dispatch pointer**, subordinate to the root Authority and the existing active milestone. It does not allocate a Host/Runner lock, create a second Authority, approve scientific facts or allow Production writes.

| Dialogue / task ID | Exclusive business owner | Owns or supplies | Must not decide |
|---|---|---|---|
| 00 / T0 | Controller | Priority, exact task scope, acceptance and change handoff in the root Authority | Direct edits to scientific/UX logic |
| 01 / T1 | Species & Reviewer | Catalog identity, household husbandry fields, source rights and original Reviewer→Field Authority | Compatibility verdicts, UI or RAG behavior |
| 02 / T2 | Compatibility Domain | Two-/three-fish evaluation, risks, planned/existing fish conditions, approved PairRule consumption | Approving source rights or species facts; styling |
| 03 / T3 | RAG | Formal QA API, retrieval, Writer, independent source review, SSE, user answers and follow-ups | Species approvals or stocking decisions |
| 04 / T4 | My Aquarium | Tank records, water conditions, lifecycle state, saving and read-back | Compatibility science and reviewer permissions |
| 05 / T5 | UI/UX | Responsive pages, side-drawer, readable cards, image/display and Safari | Business verdicts, source facts and back-end review |
| 06 / T6 | Integration/Release | Existing Authority gate, Git convergence, builds, cross-module regression, protected Preview | Unapproved business rewrite or bypassing release approval |

**File ownership examples (not a blanket wildcard grant):** T1: `src/data/catalog*`, `src/data/compatibilityEvidence.ts`; T2: `src/services/compatibility/`, `src/lib/tankCompatibilityEngine.ts`; T3: `apps/api/src/aquarium-qa-*`, `src/modules/knowledge/retrieval/`; T4: aquarium record/state services; T5: `src/components/`, `src/pages/`; T6: existing Authority scripts/build tools. An overlapping or unmapped file requires T0 to assign a single owner before work. An owner can read others' files but MUST NOT edit them directly; instead record a dependency for that owner.

**How to start one of the seven chats:**

1. Create a normal conversation inside the SAME Aqua ChatGPT Project and name it `00 总控`, `01 物种资料`, `02 混养`, `03 RAG`, `04 我的鱼缸`, `05 UI`, or `06 工程发布`. ChatGPT does **not** create those conversations automatically when this file changes.
2. State the role (`T0`–`T6`) in its first message. Read the required root Authority and `--preflight`. Report the actual HEAD, baseline hash and which files the role owns.
3. T0 checks root `BACKLOG.md` and assigns ONE currently writable task ID with a specific deliverable and an exact file list. All other conversations are read-only; they may prepare candidate evidence without editing the shared worktree.
4. Before every scoped write, run existing `--check-task-scope --task-id=T# --expected-baseline-sha=... --allow-changed='exact;paths'`. The new `--task-id` check rejects known cross-role file ownership, unknown IDs and unassigned paths. Only exact declared, owned paths are allowed for the intended task. On any BLOCK or stale baseline, stop writing and return to T0.
5. QA must supply exact changed file hashes, original failing case, PASS/FAIL/NOT TESTED with real evidence, and remaining scientific/legal restrictions. The current writer updates root `CURRENT_STATE`/`BACKLOG`/`ACCEPTANCE` and uses existing `--seal --task-id=T#` before `--preflight`; T6 verifies the integrated candidate and the protected Preview separately.
6. The next task reads the **new** Authority baseline and receipt. Do not trust an earlier chat transcript or merge old worktrees blindly. Any rule replacement must be explicit in root `DECISIONS.md` so contradictory rules do not coexist.

**Enforcement truth:** existing `--preflight`, baseline SHA, exact `--check-task-scope` and `--seal` are available, and the optional `--task-id` path-owner check is local to that tool. It is **NOT** a server-side or OS-level lock: a caller can omit `--task-id` or write using unrestricted `run_shell`/`edit_project_files`. Until WebCodex Host makes task ID and durable lease mandatory for **every** mutation entrypoint and full job lifetime (including background/async and cancellation), cross-chat concurrency is **process-controlled only, not proven technically exclusive**. Never claim HOST_LOCK_PASS from these docs/tests.


## Required entry sequence

1. Read root `AGENTS.md`.
2. Read `.ai/BOOTSTRAP.md`.
3. Read the root Project Authority in order:
   `PRODUCT.md` → `RULES.md` → `CURRENT_STATE.md` → `BACKLOG.md` → `DECISIONS.md` → `ACCEPTANCE.md` → `CONSTRAINTS.yaml` → `FROZEN.yaml`.
4. Read `.ai/WORK_PROTOCOL.md` and the sole active contract `.ai/ACTIVE_STAGE_CONTRACT.md`.
5. Inspect the actual current workspace, branch, HEAD and `git status --short` before editing. Never infer the current path from this file or from an older handoff.
6. From the pinned root run `node scripts/test-documentation-authority.mjs --preflight`. `BLOCK` forbids edits, even if Git HEAD matches another worktree. The baseline and matching handoff receipt in `.ai/consolidation/` are read-only evidence, never a second source of product truth. At exit, update the root Authority first, run the relevant tests, then seal a new local receipt. The receipt must reflect the real lifecycle: 未执行→执行中→待验收→已验收→已发布; blocked/failed/rolled back are independent, not success.

## Single-source rules

- Current project status: root `CURRENT_STATE.md`.
- Current remaining work and priority: root `BACKLOG.md`.
- Current pass/stop conditions: `.ai/ACTIVE_STAGE_CONTRACT.md`.
- Product decisions: root `DECISIONS.md`.
- Acceptance criteria: root `ACCEPTANCE.md`.
- Constraints and frozen areas: root `CONSTRAINTS.yaml` and `FROZEN.yaml`.
- Historical logs, old handoffs and old queues are evidence only. They never override the root Authority.

## Workspace safety

The current local worktree may contain intentional dirty and untracked work. Preserve it. Do not reset, clean, stage, commit, push, deploy or mutate Production/DB unless the user explicitly authorizes that exact action.

A synchronized `main` commit does not imply that untracked local Project Authority, Stage Contracts, evaluation traces or source files are present in another checkout. Verify file presence and Git tracking separately.
