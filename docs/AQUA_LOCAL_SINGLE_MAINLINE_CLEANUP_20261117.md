# Aqua 本地单主线整合与受控删除 · 2026-11-17

## 本轮执行结果

**单一当前执行主线：** `/Users/chuchu/aquaguide-admin-content-v0`（`main`，HEAD `e446d987` 加保留的全部未提交变更）。唯一当前产品/工程状态以此目录的根层 `PRODUCT.md`、`RULES.md`、`CURRENT_STATE.md`、`BACKLOG.md`、`DECISIONS.md`、`ACCEPTANCE.md`、`FROZEN.yaml` 为准。旧录档中的 `ACTIVE`、`PASS` 不能覆盖较新的失败证据。

用户明确授权**先完整保留与融合，再删除确证安全的旧文件**。本轮不是未经审核的全目录复制或无条件删除。

### 已实际归并并删除（源与目标经SHA256核验）

| 旧目录 | 内容/旧状态 | 主项目保留路径 | 校验 | 旧目录删除 |
|---|---|---|---|---|
| `/Users/chuchu/Documents/New project/n8n/deployment/private/aqua-v5-acceptance-worktree` | 同HEAD的完整Git worktree，无已修改tracked源文件；独有5份untracked V5验收/状态文件 | `.ai/legacy-execution-snapshots/v5-20261114/`保留2份历史冲突文件；另3份已在`.ai/evals/v5/`有完全相同副本；全部tracked内容由主Git HEAD可恢复 | 5/5同SHA；HEAD相同，tracked/index clean | **已执行 `git worktree remove --force`，源路径不存在，`git worktree list`只剩当前主目录** |
| `/Users/chuchu/aqua-acceptance-shot` | 63份历史UI/视觉验收截图 | `docs/legacy-evidence/20261117/aqua-acceptance-shot/` | **63/63**文件名及SHA逐项完全一致 | **已删除源路径** |
| `/Users/chuchu/Documents/New project/.worktree-safety-archive` | 42份历史 UI 工作树恢复图、恢复说明、Git patch等文件（内含曾移除UI atlas树的32张图） | `docs/legacy-evidence/20261117/worktree-safety-archive/` | **42/42**文件名及SHA一致 | **已删除源路径** |

**注意V5进度冲突**：旧验收树的`AQUA_V5_STAGE_STATE.json`为`reconciliationGeneration=2`且两项PASS；当前主项目同名文件为`reconciliationGeneration=14`，任务一`SCOPE_VIOLATION/BLOCKED`、任务二READY/NOT TESTED。旧PASS作为归档；**主项目现有较新失败状态保持不变**。不能为了“统一”把进度回退到PASS。

### 已归并原始证据但暂未删除旧执行来源

| 来源 | 已完成归并 | 不能删的具体原因 |
|---|---|---|
| `/Users/chuchu/.evalpilot-local/projects/aquaguide-frontend` | 155/155评测/截图/运行记录完整复制至`docs/legacy-evidence/20261117/evalpilot-aquaguide-frontend/` | EvalPilot根注册表`/Users/chuchu/.evalpilot-local/projects.json`的Aqua `outputDir`目前**仍指向这里**、`projectRoot`指向旧前端工程；直接删原位置会破坏外部评测工具的配置。未修改IceGlide对应记录。 |
| `/Users/chuchu/Documents/New project/aquaguide_frontend` | `scripts/check-preview-parity.mjs`确认与当前主项目完全同SHA；生成所有可读非秘密文件SHA清单；旧UI Git分支/历史设计源仍可查 | 约2907个审计文件，**243个同路径不同、105个主项目没有**，其中27个src独有UI/SEO模块；还有`.git_corrupt_20260512_1755`历史记录39个及`.project-journal`。约738MB独立历史Git数据库，不可在未把Gemini确认视觉+独有资产/历史权限完整核验前删；外部EvalPilot仍引用。 |
| `/Users/chuchu/Documents/New project/aquaguide-species-seo-preview` | 3个未提交源码修改已保存为可逆的**精准二进制Git patch**：`docs/legacy-evidence/20261117/seo-worktree-3-uncommitted-20261117.patch`，SHA `c93bcb481a4242e64bd3e5b214c32c502b83a26e9a2f1fdf0d918e7fa25f61d2`。另做SHA清单 | 约2945个审计文件，**234个同路径不同、61个主项目没有**；旧物种SEO 3项未提交修改（视觉回归44px按round计算、演示query、sp_0432图片needs_review）**不能直接作为生产功能接入**；与旧仓库共享Git和重要UI分支，需先做路由级新旧功能/视觉归属审核。 |

### 全文件扫描：不仅限于前端TSX

源目录中的可读常规文件经SHA256对照（排除`.git`、依赖/构建缓存、凭据和不安全的环境文件；不输出秘密内容）已记录在：
`docs/AQUA_SINGLE_MAINLINE_LOCAL_FILE_INVENTORY_20261117.json`
主目录基准 6329 个可读文件；旧前端2907（2559同SHA、243不同、105主项目独有来源），旧SEO2945（2650同、234不同、61旧独有），历史验收截图63及旧EvalPilot155。这个文件反映扫描时的状态；之后删除的源目录请以本报告实际清理记录为准。

### Gemini UI 的唯一正确处理

- **用户认可的Gemini视觉与交互是冻结基准**。旧文件分支名称带Codex/Gemini都不是用户确认来源的充分证据；没有真正逐页对照，不能直接把任何旧CSS、React组件覆盖到Nov17已更新的主项目。
- 2026-10-29曾清理过`aquaguide-ui-atlas-care`工作树实体，其旧Git分支`codex/ui-aquatic-stage-v1`和32张图仍可恢复；本轮已把归档图/恢复说明完整复制至当前主项目。
- 当前已审计的旧UI `EditorialPageHeader`、`DetailSurface`、`careSceneGroups`、旧SEO页面等还需要逐页映射到当前 `StandardSubpageHeader/SurfaceHeader/CareTankGuideMap` 和新的公开SEO体系；未证明全被替代，**目前保留旧仓库和SEO树**。
- 本轮没有覆盖`src/App.tsx`、`src/index.css`、`src/pages/Aquarium.tsx`等现有Gemini可能涉及的活跃页面。既有RAG/独立四轴审核也不变。

### 当前真实验收状态

- 上一轮当前主项目 `npm run -s build:web` PASS，Chrome的390/1440px六主要静态路由共12/12 HTTP200，0 pageerror（不是Gemini逐屏对照，不能替代触控/SSE验收）。
- G3真实新题首答和追问仍不稳定、Production HOLD；清理历史目录不等于RAG完成。
- 本轮精确SHA和Git工作树清理门禁均通过。旧目录里存在的独有历史代码/外部工具配置尚未安全合并，**全本地合一仍未完成**。

### 下一执行关口

1. 读取用户已确认Gemini实际可运行页面或原始UI来源，在当前主线中为每个活动页面/弹窗判断“已保留/需要迁入/应有意不使用”，不能用旧树名替代逐页核验。
2. 处理旧前端、SEO各自独有UI模块/资源/业务文件与历史Git refs，安全归并已审有用部分到当前主项目；冻结已确认UI并跑390/1440px网页/交互回归。
3. 将EvalPilot唯一Aqua `projectRoot/outputDir`从旧目录迁往主项目，并验证评测不会读取旧地址；**不能改动独立IceGlide项目的注册项**。
4. 仅在每项独有源码/证据/配置、秘密信息和外部工具引用均迁移校验通过，且Gemini UI无回退后，继续删除旧前端和SEO目录。**不允许提前删除**。
5. 全部文件更新仍先本地构建/验收，不提交Git、不推送、不发布Production。

---
本报告只记录实际动作和剩余阻断，不把“文件已备份”误当作“UI已集成通过”。
