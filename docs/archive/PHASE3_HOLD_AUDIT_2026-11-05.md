# Aqua 第三阶段 · 第二批历史文件归档候选审计

Updated: 2026-11-05
Scope: **LOCAL, READ-ONLY EVIDENCE + HOLD DECISIONS**
State: **Audit completed; zero additional files approved for relocation**
Authority: This is a historical archive-candidate evidence ledger, not a current product progress source. Refer to `docs/PROJECT_FILE_AUTHORITY_INDEX.md`, `CURRENT_STATE.md`, `.ai/ACTIVE_STAGE_CONTRACT.md` for current authority and `docs/ARCHIVE_POLICY.md` for archive policy.

## 审计范围与方法

1. 从本地 `git ls-files` 和 `git status --porcelain=v1 --untracked-files=all` 查找状态/交接/快照文件，并区分 clean tracked、modified 和 untracked。
2. 扫描 2,390 个可读取文本/配置/代码文件（扩展名 Markdown/MDX/TS/TSX/JS/MJS/CJS/Python/JSON/JSONL/YAML/shell/TOML/HTML/SQL，单个文件不超过 2 MB）。排除 `.git`、`node_modules`、构建产物、coverage、Playwright 输出、虚拟环境等。
3. 针对候选执行**原路径字符串引用搜索**，记录引用文件与数量；这不是 AST 静态依赖解析，也无法排除外部书签、工具、机器或动态拼接路径的消费者。
4. 使用 SHA-256 验证候选当时原始文件内容，保留既有脏文件，不以时间和零字符串引用单独判断可归档。
5. 根据 `docs/ARCHIVE_POLICY.md`：文件必须 Git clean、没有活动消费者，并且其中所有独有的仍有效产品约束已经有权威落点，才可以进一步申请迁移；测试输入、CI 输入、证据不得直接迁移。

## 上一批已验收的归档（不重做）

- 原路径 `HANDOFF-2026-08-17.md` 已是导航占位，完整原文 `docs/archive/handoffs/2026/HANDOFF-2026-08-17.md`。
- 原始字节 26,929，SHA-256 `1277c8a0bec6801883c41f3cb4b203c909744c39e999945c8bbd1638ad7eb895`；归档清单 `docs/archive/manifest.json`。
- 上一批已做 SHA、链接、文档权威及 Runner 12/12 验收。本批不改动该原文或清单记录。

## 第二批候选处理结果（所有 HOLD）

| 文件 | Git 状态 | 原路径字符串引用数 | 处理及依据 |
|---|---|---:|---|
| `.ai/CODEX_FIGMA_SEO_HANDOFF.md` | CLEAN | 0 | **HOLD · 语义审核未完成**。虽无文本引用，但 2026-08-28 交接保留了 Base Species/Variant、SEO 权限边界、中文与英文审核、Figma 页面设计等已商定要求；未证明这些细节全部已进入现行权威，且 Admin/SEO 是受控范围。不能仅凭零引用移动。 |
| `.ai/CODEX_COMPATIBILITY_HANDOFF_20260916.md` | CLEAN | 3 | **HOLD · 被引用**。由 `PROGRESS.md`、`docs/BACKEND_INTEGRATION_FILE_MANIFEST_20260922.json` 及同名 `.md` 清单引用。 |
| `docs/05-validation/SUPABASE_PARITY_REPORT.md` | CLEAN | 4 | **HOLD · 验收证据与引用**。`HANDOFF.md`、`HANDOFF_LATEST.md`、`PROGRESS.md`、`docs/03-development/DEPLOYMENT_STATE.md` 中仍引用。 |
| `CONTRACT.md` | CLEAN | 62 | **HOLD · 合同/测试依赖**。不仅是旧进度，而是被大量脚本、文档或快照消费的数据契约。 |
| `content/care-seo/staging-snapshot.json` | CLEAN | 5 | **HOLD · 构建/测试/CI 输入**，引用包括 `scripts/build-care-seo-artifact.ts` 与 `.github/workflows/admin-content-ci-gate.yml`。 |
| `content/species-seo/staging-snapshot.json` | CLEAN | 6 | **HOLD · 构建/测试/CI 输入**，引用包括 `server/admin-repo/github.mjs`、`scripts/build-species-seo-artifact.mjs`。 |
| `HANDOFF.md` | MODIFIED | 15 | **HOLD · 脏文件和历史/CI/脚本消费者**，涉及 `scripts/verify-interaction-consistency.mjs` 与 `.github/workflows/admin-content-ci-gate.yml`。 |
| `HANDOFF_LATEST.md` | MODIFIED | 13 | **HOLD · 脏文件/历史交接依赖**，包括 `AGENTS.md` 与后端集成清单。 |
| `PROGRESS.md` | MODIFIED | 18 | **HOLD · 脏文件/交接证据依赖**，包括 `docs/CONTEXT_ROUTING.md` 等。 |
| `.ai/PRODUCT_RECOVERY_STATUS.md` | MODIFIED | 1 | **HOLD · 脏文件**，虽已有历史标签，也不允许覆盖用户未提交修改；归档规则仍有引用。 |
| `.ai/CURRENT_GOAL.md` | MODIFIED | 9 | **HOLD · 脏文件/项目入口和历史引用**。已标历史快照，不作为现行任务列表。 |
| `.ai/TASK_QUEUE.md` | MODIFIED | 7 | **HOLD · 脏文件/项目入口和历史引用**。 |
| `.ai/LIVE_STATUS.md` | MODIFIED | 5 | **HOLD · 脏文件/CI 引用**，不允许移动。 |
| `.ai/HANDOFF_LATEST.md` | MODIFIED | 10 | **HOLD · 脏文件/项目入口和历史引用**。 |
| `.ai/BRANCH_STATUS.md` | MODIFIED | 1 | **HOLD · 脏文件**；已标记旧版本，`docs/CONTEXT_ROUTING.md` 仍引用。 |
| `.ai/PROJECT_STATE.json` | MODIFIED | 13 | **HOLD · 机器/脚本消费者**，包含 `scripts/project-status.mjs` 和 `scripts/verify-project-truth.mjs`，禁止清理。 |
| `.ai/CHANGELOG.md` | UNTRACKED | 7 | **HOLD · 历史权威/日志**，被 `AGENTS.md`、`scripts/test-documentation-authority.mjs` 等引用；继续追加而不是搬走。 |

**补充：** `docs/AQUA_V2_GEMINI_UI_HANDOFF_2026-11-02.md` 和 `docs/CARE_DETAIL_REVIEW_STATUS_UI_HANDOFF_2026-11-03.md` 为未跟踪的近期并行协作文档，不属于旧文件归档候选，保留原位。

## 第二批结论

- **没有文件满足全部归档准入条件**：无真实文件迁移、删除、覆盖或清理。
- 本次不为减少数量而修改 CI、RAG、知识库、数据快照、Figma/SEO 或原始评测证据。
- 所有被引用或仍含未核准迁移规则的记录进入 HOLD，而不是假定过期。
- 第一批归档保留；之后若获得证据证明规则已正式迁入权威文件，才可重新评估 `.ai/CODEX_FIGMA_SEO_HANDOFF.md`。
- 若需要实际减少项目脏文件数量，应作为**单独的 Git/worktree 集成与提交任务**制定 Stage Contract；历史文档归档不能替代代码合并或自动改变未提交状态。

## 复核范围与验收

本审计只确认**第二批没有安全可移动候选**，不声称所有旧记录已物理归档。现行权威依然是根目录 Project Authority，Runner 独立报告 RAG 父级 M0 状态：FAILED；Production BLOCKED。对后续当前任务，优先从 `docs/PROJECT_FILE_AUTHORITY_INDEX.md` 进入，不从这些历史快照自动恢复任务。
