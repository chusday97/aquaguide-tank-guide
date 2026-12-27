# Aqua Work Protocol

Updated: 2026-10-26

## Intake classification

Classify every actionable user message before work:

1. `长期规则`
2. `产品决策`
3. `问题反馈`
4. `临时尝试`
5. `新需求`

Uncertain → `问题反馈`.

Do not treat a problem description as its own solution. Long-term rules must be converted into testable product language with scope, exclusions, rationale, violation check and source decision. Conflicting rules require an explicit conflict decision; never silently overwrite.

## Before work

## Cross-dialogue exclusive writer procedure (T0–T6)

### Scoped recovery fast lane — user authorization, 2026-12-07

- T0/T6 may resolve an unexpected, **exactly identified** Dirty-only BLOCK once by verified recovery to the previous authentic Authority baseline: confirm exact input and target SHA-256, preserve original current bytes in a private folder outside the repository, check workspace HEAD/other changes and any competing write, apply byte-for-byte verified source under CAS, then rerun real `--preflight PASS`. No ordinary seal of unexplained changes and no Git HEAD reset.
- This is a tightly scoped exception for recovery, **not** permission to accept relaxed compatibility rules, bypass original Reviewer/Field Authority, perform database or Production writes, or use possibly billed models. All other BLOCK conditions stay read-only. Keep a source/evidence receipt in the existing `evals/` folder; do not create a new authority, worktree or script.

- This is a division of ownership **within the one current Aqua product P0**, not six simultaneous active milestones, new Git worktrees or a second review/authority system. The chat identity is a requested work domain, not a credential.
- T0 selects one job after reading actual `--preflight` baseline and root `BACKLOG`; each task declares a source-limited file list, tests, freeze boundaries and exactly one owner. Overlaps are resolved by T0 BEFORE coding. T1 scientific approval stays within original Reviewer→Field Authority, independent of T2 or UI acceptance.
- Specialists may search, read and draft candidate QA concurrently; only a single expressly assigned specialist may write the canonical worktree. If another assistant or external tool may be writing, do not infer sole ownership from chat wording—re-check current baseline and ask T0 to stop the overlap.
- Lightweight local file-domain guard (2026-12-07 user authorization): after a fresh PASS and an exact T0 Owner/scope assignment, routine in-scope edits can be made as one continuous task without repeated user approval or new registrations. Run existing `node scripts/test-documentation-authority.mjs --check-task-scope --task-id=T# --expected-baseline-sha=... --allow-changed='exact;paths'` when scope changes, a concurrent writer is suspected, and before the single task-close `--seal`; existing-file edits still require revision/CAS protection. Unowned/new paths require T0 assignment. These checks cannot themselves intercept all external edits.
- The active specialist delivers exact changed-file SHA-256, test jobs, original BADCASE, failing and passing cases, source/rights status and `NOT TESTED` items in the existing `evals/` area. Write to root current state/criteria and seal with exact scope. T6 integrates only accepted evidence into ONE recoverable version. The next role must read a FRESH post-seal preflight.
- **Host-side gap (2026-12-02)**: WebCodex `edit_project_files`, `run_shell` and `run_process` do not require a caller-supplied Aqua task-lease token in their current tool contracts. Host-wide project/task locking, job-tree cancellation and actual cross-session denial are **NOT VERIFIED/NOT INSTALLED**. Do not claim hard concurrency safety until Host-level positive/negative tests demonstrate it.


- confirm task scope;
- read the root Authority relevant to the task;
- inspect current worktree changes;
- preserve unrelated modifications;
- identify the acceptance criteria before implementation.
- for every reported problem, capture the symptom and locate the first divergence before proposing a broad fix;
- explicitly distinguish proven root cause from hypothesis.
- if the task includes an unfamiliar feature/integration/pattern, run the open-source precedent gate before implementation.

## During work

### Root-cause protocol

1. **Expected** — state the intended user outcome.
2. **Observed** — inspect the actual page/output/data/log/API/state.
3. **Gap** — identify the concrete mismatch.
4. **Chain** — write the producing chain end to end.
5. **First Divergence** — locate the earliest failing stage.
6. **Root Cause Hypothesis** — classify as proven / high-probability / unknown.
7. **Evidence** — collect reproducible evidence and rule out credible alternatives.
8. **Minimal Fix** — after proof, change only the smallest correct layer.
9. **Regression Risk** — identify frozen/accepted behavior that could regress.
10. **Acceptance** — reproduce the original badcase and add/update a durable regression.

If proof is insufficient, remain in investigation mode and prefer logs, intermediate outputs, screenshots, API responses, state comparisons and focused test cases. No Evidence → No Broad Fix.


- prefer systemic fixes over one-off data patches;
- use reviewed field-level evidence for decision-critical facts;
- keep AI explanation separate from deterministic authority;
- do not expand UI scope unless the task explicitly targets it;
- add or update regression coverage for material behavior changes;
- update `CURRENT_STATE.md`, `BACKLOG.md`, `DECISIONS.md`, `ACCEPTANCE.md`, `CONSTRAINTS.yaml` or `FROZEN.yaml` when the change makes them stale.

### Open-source precedent gate

For unfamiliar functionality, do not implement from scratch immediately.

1. Search GitHub for relevant maintained projects or components.
2. Exclude repositories with unclear licensing, abandoned maintenance, or obviously incompatible runtime/dependency assumptions.
3. Compare candidate approaches on:
   - architecture / implementation pattern;
   - dependency footprint and transitive cost;
   - integration surface with this repository;
   - known issues, edge cases and maintenance burden;
   - license compatibility.
4. Select what to **learn/adapt**, not what to blindly copy.
5. Record the chosen precedent and the reason for using or rejecting it when the decision materially affects architecture or dependencies.
6. If no suitable precedent exists, state that explicitly and proceed with the smallest local implementation that satisfies current acceptance criteria.

## Four-role automatic handoff and Stage Contract V1 (2026-11-02)

**Mandatory current role protocol:** `.ai/AI_COLLABORATION_PROTOCOL_V1.md`; `.ai/ACTIVE_STAGE_CONTRACT.md`是**RAG 独立阶段合同**，只管理其五门禁；全项目活动产品P0由根`BACKLOG.md`顶部决定（见`AQUA-P0-M1M2-20261121`）。Controller在本轮任务开始前必须读取同一根Authority和适用的阶段合同。这是同一AI的逻辑职责分工，不构成新授权或独立人工科学签核。
- **Controller at entry**: read the ONE current PRODUCT P0 from root BACKLOG, current target and retry history; independently preserve any applicable RAG M0 gate, frozen boundaries, constraints and evidence; at each transition and exit validate handoff and update the original Authority, never select a historical stage as global product priority.- **Product** if objective/acceptance unknown or two attempts invalidate the approach: state product user outcome, key uncertainty, hypothesis, allowed scope and immutable pass/stop gates before Engineering starts.
- **Engineering diagnosis** if root cause unknown: reproduce input, trace First Divergence, prove or mark unknown. Only after proof and scope approval is narrow Engineering implementation permitted; preserve a pre-change baseline and accepted regression.
- **QA** after implementation: apply the **pre-change** acceptance test with real paths, normal/negative/rollback safety and source/interaction evidence. Distinguish mocked and actual external/model tests; mark missing tests NOT TESTED. Never take Engineering's completion claim or the model's own grading as independently verified scientific accuracy.
- **Controller at exit**: only PASSED/FAILED/BLOCKED/RETHINK, truly closed cases, open cases, source paths, current retry budget and next gate; freeze only a concrete tested behavior + regression (+ screenshot for UI), never an entire system from assertion.

- **Superseded global P0 wording — Decision-ID AQUA-P0-M1M2-20261121:** 2026-11-02 的“RAG M0 five cases remain the only active milestone”只适用于当时RAG任务；2026-11-21起当前**产品唯一P0**由根BACKLOG的混养M1→M2驱动。RAG M0只保留独立未通过门禁（FAILED/BLOCKED），不可抢占当前产品任务，也不可据此放宽独立审核、安全、Production或收费授权。重试次数及RAG原机器门禁仍有效。
## Aqua RAG M0 当前五门禁单主线（2026-11-12）

- **唯一执行指针**只在 `.ai/ACTIVE_STAGE_CONTRACT.md` 顶部 `AQUA_RAG_M0_ACTIVE_CHAIN_V1`；`CURRENT_STATE.md`/`BACKLOG.md` 有一个必须与它一致的镜像标记，历史“唯一 P0”不可被视为另一个活跃任务。
- **Controller 入场和离场强制跑** `node scripts/aqua-rag-m0-chain-audit.mjs --check`；`--json` 可机读。状态与证据文件映射错误则先停止宣布完成，核实真实证据；不能静默修复为PASS。旧Runner保护指纹不匹配须独立披露，不得为使旧Runner变绿自动改`protectedSha256`/reset历史任务。
- 每轮修复必须绑定5门禁之一，并记录先验失败、根因证据、范围内改动、真实或Mock验收、未验项、已接受回归、下一阻断。Controller 仅在有证据时更新合同门禁状态及本轮阶段；同步更新CURRENT_STATE、BACKLOG和ACCEPTANCE的证据映射，保留旧记录为历史。
- `LOCAL_PASS`表示**局部有限条件通过**，不是产品/专业/上线PASS。G2外部原文失败时，即使G3缓存命中或G5浏览器显示正常，也不可升级全域RAG或Production。连续2次同一第一处错误没有改善必须切Product重新评估路线，跨轮不清零。
- 本治理脚本只做结构/证据文件存在性检查，不联网检索、不开付费服务、不调用模型、不自动部署，也不会代替QA真实复验。完成仍需真实原始证据、专家和权限判断。

## `推进` semantics

`推进` means:

1. read current Project Authority;
2. select the highest-priority unclosed issue;
3. confirm blockers/dependencies;
4. diagnose before editing;
5. locate First Divergence;
6. make the minimal proven fix;
7. validate;
8. update Project Authority;
9. close the issue or record why it remains open.

Prefer closing one explicit issue per round. Do not use `推进` as permission for unrelated cleanup or multiple speculative changes.

## Validation

Use the smallest meaningful focused tests first, then the relevant release gate.

Minimum hygiene:

- relevant tests PASS;
- type/build checks when affected;
- `git diff --check` PASS.

A Production claim additionally requires the Production acceptance section in `ACCEPTANCE.md`.

### Local-first promotion gate

Before any GitHub commit/push/PR intended to publish current work:

1. finish implementation locally;
2. pass the focused regression for the changed behavior;
3. pass affected build/type checks when applicable;
4. pass `git diff --check` for the promoted scope;
5. verify the relevant product acceptance criteria are satisfied;
6. only then may GitHub promotion be considered, and existing explicit authorization for Git operations still applies.

Do not use GitHub as the trial environment for incomplete work. If a gate fails, keep the change local and continue diagnosis/fix locally.

### Batch-only release checkpoint — default local

- Every `推进` cycle ends with **local changed files + tests/build + Authority update**. Do not stage/commit/push/PR/deploy after each successfully fixed issue; multiple accepted fixes accumulate into a deliberately scoped local release batch.
- Before any GitHub or Production write, verify: (1) an explicit user instruction to release to that destination; (2) a specific milestone/batch and file allowlist; (3) all applicable tests and frozen-area regression evidence; (4) clean `git diff --check`; (5) target branch and whether pushes trigger Vercel/Cloudflare deployment; (6) explicit production authorization if a GitHub push automatically deploys Production. If any item is missing, stop at local acceptance, record the blocker, and do not publish.
- Distinguish **本地改动完成 / 本地测试通过 / 已推送 GitHub / 线上部署且验收通过** in status reports. A local `vite build` is not a release; a GitHub push is not proof that Production has the intended version.
- Read-only external research and read-only existing deployment checks remain allowed when appropriate; they cannot authorize remote writes.

## Change control

Do not:

- reset/clean the dirty worktree;
- bulk stage or commit unrelated files;
- wholesale merge historical branches;
- push incomplete/unaccepted work merely to test it remotely;
- deploy or migrate Production without explicit authorization;
- change a frozen product rule just to satisfy a failing test.

## Handoff / end-of-round cognition update

For material changes append a short entry to `.ai/CHANGELOG.md` with:

- date;
- area;
- what changed;
- why;
- validation;
- whether Production changed.

Every work round must also finish with these six user-facing/project-cognition fields:

- **本轮确认** — what problem/unknown/acceptance/decision actually closed;
- **新增规则** — any new long-term rule, or `无`;
- **新增决策** — any new product decision and rationale, or `无`;
- **冻结区域** — newly accepted/frozen surfaces, or unchanged frozen scope;
- **未解决** — remaining blocker/unknown;
- **下一步** — exactly one highest-value next step.

Do not count file volume as progress. Progress requires a closed problem, localized unknown cause, passed acceptance, or explicit product decision.
