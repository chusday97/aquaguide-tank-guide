## Accepted local-development override — 2026-12-10

User approved loosening ordinary local development for this project. Follow `.ai/LOCAL_DEVELOPMENT_POLICY.md`; it supersedes older single-checkout/single-writer, mandatory begin/finish, per-edit reseal and global Dirty-stop requirements below. Default `--preflight` is local readiness; `--preflight --strict` retains full registration checks. Task worktrees invoke the canonical checker by absolute path from their own cwd. Authorized ordinary edits/tests/local commits can proceed; frozen behavior, protected governance, source review and all release/Production/credential approvals remain independent. Do not clean, reset or overwrite unrelated changes.

# Aqua Project Authority

**Aqua 七对话统一执行约束（2026-12-02）：** 在一个 Aqua ChatGPT Project 中由 00 总控(T0)协调 T1 物种审核、T2 混养引擎、T3 RAG、T4 我的鱼缸、T5 UI、T6 工程发布，所有对话共用唯一正式工作区，不创建平行 Authority 或工作树。每个专项有单一业务代码所有权；跨模块请求交给负责对话，不能互相修改。只有 T0 当前指定的一个任务允许写入，其余只读。详细角色与交接见 `.ai/CROSS_SESSION_START.md`；在现有 `--check-task-scope`／`--seal` 上可附 `--task-id=T#` 检查已映射模块归属，但**这不是服务端互斥锁**：WebCodex Host 仍必须对全部 mutation 入口强制同一项目原子租约，未验收前只能声称流程互斥、不能宣称硬技术互斥。


**2026-12-07 · 用户授权的开发快车道（T0）：** 日常开发在唯一正式工作区中，经过一次有效 `--preflight PASS` 和 T0 指定的精确 Owner/文件范围后，可连续修改与测试；不必每次「推进」重复申请写入许可、重复登记任务或新增审核系统。范围发生变化、确认其他写入者活动或封存前才需重新核查 `--check-task-scope`，任务结束仍需一次真实验收、`--seal` 和新预检。对仅因少量未登记源码 Dirty 而 `BLOCK` 的异常，用户已特别授权 T0/T6 使用**精确恢复例外**：先确认原 Authority 与现存源字节的 SHA、版本/Owner/安全回归及唯一写入条件，完整备份异常源文件到仓库外，对目标内容执行逐文件 SHA/CAS 比对，仅恢复到上次已接纳的原样源码，然后立即重新 `--preflight`；若有未知其他变更或任何检验失败，停止写入。该例外不是对未知 Dirty 的自动 `--seal`，也不允许绕过 T1 Reviewer→Field Authority、混养硬风险、用户真实入缸确认、Production/密钥/付费模型权限。Host 跨会话硬锁未验证时仍不宣称多写者并行安全。

**Aqua 日常任务持续授权（2026-11-27）：** 用户已授权的范围内直接编辑、测试和登记，无需逐笔确认。新建或恢复任务时先在唯一 Aqua 主目录运行 `node scripts/test-documentation-authority.mjs --preflight`，保存输出的 `baselineSha256` 和本次精确文件清单。首次编辑后可在当前 Owner 和已登记精确范围内连续修复；任务范围变化、发现并行写入或封存前运行 `--check-task-scope --expected-baseline-sha=<摘要> --allow-changed=<以分号分隔的精确路径>`，并持续使用 WebCodex 文件读取版本保护已有文件。收尾以同一摘要及清单运行 `--seal` 并复跑正式预检。恢复旧会话时先重新核对范围和当前基线。范围外改动、失效基线、不可逆操作和研究内容签核各按现有规则处理。 Any BLOCK means diagnostic/read-only mode only except the user-authorized exact safe-source recovery procedure above; never auto-reseal an unexpected Dirty or HEAD change. At task exit, update root Authority and use the same existing governance entrypoint `--seal` with a real test evidence file, scope, next step and lifecycle status. A different worktree, stale P0, unregistered Dirty change or missing receipt is not permission to edit. This is a repo-level procedural gate; WebCodex Host must still honor it before invoking an editor.

**Approved local Git HEAD transition (2026-11-22):** Normal --seal records explicitly approved Dirty within an unchanged HEAD. After an authorized, exactly scoped local Git commit, a HEAD_CHANGED preflight is expected; never force an ordinary reseal or initialize. Use the existing protected executor directly via node scripts/aqua-authority-preflight.mjs --seal-head-transition, supplying the old/new full SHA, exact committed and changed path allowlists, in-repository evidence file and its SHA-256, and a private recovery directory OUTSIDE this repo; lifecycle status remains 待验收 until independent product QA. This mode must verify one direct Git parent, previous receipt authenticity, unchanged unrelated Dirty, and external preservation of both old derived records. Always rerun normal preflight afterwards. No wildcard scope, remote push, migration, or implicit quality signoff is authorized by a HEAD receipt.

Before changing this repository, read `.ai/BOOTSTRAP.md`, then the canonical Project Authority in this order:

1. `PRODUCT.md`
2. `RULES.md`
3. `CURRENT_STATE.md`
4. `BACKLOG.md`
5. `DECISIONS.md`
6. `ACCEPTANCE.md`
7. `CONSTRAINTS.yaml`
8. `FROZEN.yaml`

These root files are the canonical product/project authority.

Then read `.ai/WORK_PROTOCOL.md` before making changes. Use `docs/` for deeper architecture/data/design detail and `evals/` as the evaluation entrypoint.

Do not infer current state from chat memory when it conflicts with Project Authority.

Operational defaults:

- review `git status` before edits;
- preserve unrelated dirty-worktree changes;
- do not reset/clean/wholesale-merge historical work;
- no commit/push/deploy/Production DB migration unless explicitly authorized;
- update the root Authority files when a material change makes them stale;
- append `.ai/CHANGELOG.md` for material authority/product-state changes.

Older `.ai/CURRENT_GOAL.md`, `.ai/TASK_QUEUE.md`, `.ai/LIVE_STATUS.md`, `.ai/HANDOFF_LATEST.md`, `.ai/DECISION_LOG.md` and other specialized `.ai/*` files remain historical/specialized evidence. If they conflict with root Project Authority, root Project Authority wins.
