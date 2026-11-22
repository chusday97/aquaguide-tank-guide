# Aqua 项目文件权威索引（唯一文件职责表）

### 本地工作区版本锚点 / 执行门禁（2026-11-21）

- Canonical local workspace: `/Users/chuchu/aquaguide-admin-content-v0`
- 受控活动分支：`main`；Git SHA必须实时核对与登记，**SHA本身不能恢复未跟踪的根Authority与大量本地成果**。六个已登记worktree中其余detached仅是候选/任务/验收区，绝不可因同HEAD自动合并或成为活动权威。
- 唯一启动检查：`node scripts/test-documentation-authority.mjs --preflight`；既有文档测试入口增加可执行的Workspace/P0/Supersedes/Dirty哈希/交接回执门禁。基线：`.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json`；对应交接证据：`.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json`。**二者只是本地派生的哈希和过程回执，不拥有产品决策权**。
- 回执必须与基线SHA一致，写回失败视为未同步；已登记Dirty不等于清理对象。每次有经批准改动且完成测试后，以现有入口`--seal`记录变更范围、证据、生命周期和下一动作。其他会话若检测任何未登记文件差异，必须BLOCK并先诊断；不可自动覆盖旧基线。
- 本轮产品P0与RAG门禁属于不同责任域：根BACKLOG顶部混养M1→M2为产品唯一优先级，`.ai/ACTIVE_STAGE_CONTRACT.md`的RAG M0仅保存独立FAILED机器门禁；被替代的全局P0语句不再驱动新任务。正式替代关系见DECISIONS.md顶部Decision-ID。


> **2026-11-22 本地受控 Git HEAD 过渡：** 原有 --seal 仅逐路径登记同一HEAD内批准的Dirty；提交后HEAD_CHANGED要调用原Authority执行器的专用 --seal-head-transition，经真实Git单父关系、实际提交路径与Dirty变化精确白名单、根内测试证据SHA和项目外旧基线/回执备份校验，随后重新预检PASS。只是完整性回执，不能替代产品科学/图片许可/SQL迁移审核或远端发布授权。

> 2026-11-21 当前用户指定 Aqua **混养 M1→M2 产品工作**优先于继续研究FishBase单书目。执行队列唯一以根`BACKLOG.md`顶部`CURRENT PRODUCT P0`为准、实况以`CURRENT_STATE.md`顶部为准、验收以`ACCEPTANCE.md`顶部为准。**RAG M0唯一机器Gate仍保留在 `.ai/ACTIVE_STAGE_CONTRACT.md` 的原标记块且继续BLOCKED**；无需新增第二份总项目进度或覆盖原RAG状态。下方2026-11-14/11-12条款是文件职责与历史事实，不得自动重选为本轮P0。


Updated: 2026-11-14
Scope: local workspace only
Purpose: prevent parallel status documents, stale handoffs and historical stage contracts from competing as project truth.

2026-11-14 B2归档补充：原B1未审计985项中再核对7项；Qwen历史脚本中只有3个测试逻辑完全一致且仅输出报告JSON目标不同，可逆tar+SHA归档后从`scripts/`退役，保留对应原执行入口、全部历史结果和两份问题覆盖不同的`source-gap-unseen`测试（HOLD）。完整逐项数据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_AUDIT_20261114.json`，说明`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_RETIREMENT_20261114.md`，唯一归档登记`docs/archive/manifest.json`（`aqua-archive-2026-11-14-004`）。原始1004项累计26项核对、5项退役、978项未逐项核对；本记录不创建第二套项目状态或扩大可删除授权。


2026-11-14 B1收敛补充：`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_AUDIT_20261114.json`对旧1,004项非当前G3闭包脚本中的19项建立逐项调用、来源及唯一结果审计；其中两个`run-aqua-m0-epistemic-real-qwen-retest-{b,c}-20261109.ts`仅历史结果输出文件名不同，已精确SHA归档并从旧脚本路径退役，保留1个原工具及全部三次真实输出。唯一归档账本仍为`docs/archive/manifest.json`的`aqua-archive-2026-11-14-003`，说明见`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_RETIREMENT_20261114.md`。原先主线快照`safeToDelete=0`是**此前检查时点的快照**，不应覆盖本次经独立归档核验的后续变更。其余非G3文件一律HOLD，G3阶段权威仍为唯一Active Chain。


2026-11-14 G3工程主线补充：仍以本文件和唯一Active Chain为权威，不新建平行状态。真实静态依赖入口为 `scripts/aqua-rag-m0-typed-runner.ts`、`scripts/serve-aqua-m0-unified-preview.ts`、`scripts/test-aqua-m0-g3-novel-four-domain-react-20261113.ts`；三者合计406源码/依赖文件、208个脏路径。G3离线14项回归已接入现有 `node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3`（14/14 PASS），无新的Runner或付费调用。全量逐路径归属、87组重复文件及81张有审计角色的图像候选HOLD清单位于 `evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_MANIFEST_20261114.json`，说明位于 `evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_20261114.md`。上述均是证据快照，**safeToDelete=0**，不因无静态引用、哈希相同、旧日期或历史worktree就自动删除。G3与Production仍BLOCKED。

2026-11-14 补充：旧`npm run runner:status`仍是不可覆写的历史Runner状态，其2026-11-04静态保护指纹与当前权威7处不同并继续BLOCKED，不能作为G3下一任务队列。当前G3受控角色交接入口`node scripts/aqua-rag-g3-role-handoff.mjs status|dry-run|canary`只读取唯一Active Chain，历史plan/state只作只读证据，canary报告（`.ai/aqua-rag-g3-handoff-canaries/`）不是另一个项目权威，也不是常驻自动编码Agent或真正G3内容质量验收。详见`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_FOUR_ROLE_HANDOFF_CANARY.md`。


2026-11-14 当前G3真实执行补充：`scripts/aqua-rag-g3-execution-gate.mjs`（`plan|qa|reconcile`）为本地临时执行和回执审计工具，**不拥有新任务/状态权威**；仅由现有Active Chain派生任务和权限，ACP由WebCodex Host原生派发/观测，QA运行真实3135已有案例，Controller回执追加到`.ai/aqua-rag-g3-executions/`。因ACP Codex额度拒绝本轮实际编码Agent未执行，QA局部PASS但Controller正确BLOCKED，详见`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_ACP_REAL_EXECUTION_QA_CONTROLLER.md`。不代表后台持续调度或G3产品质量通过。

## 0. RAG M0 五道门禁的唯一当前指针（2026-11-12）

`.ai/ACTIVE_STAGE_CONTRACT.md` 顶部 `AQUA_RAG_M0_ACTIVE_CHAIN_V1` 是**唯一当前门禁状态与下一动作**。`CURRENT_STATE.md`仅陈述已发生事实、`BACKLOG.md`仅承接当前任务/历史开放项；它们的 `AQUA_RAG_M0_ACTIVE_GATE_MIRROR` 不是第二份状态权威。其下历史多处“唯一P0”都已降级为当时的阶段记录。

执行 `node scripts/aqua-rag-m0-chain-audit.mjs --check` 必须验证：一条当前阻断、五步门禁顺序、真实证据文件存在、上游失败不准将下游宣称完整PASS、跨轮两次无改善要切Product、两个状态镜像一致且生产/付费/危险操作授权不被修改。**机器治理PASS不是RAG产品PASS，证据文件存在也不等于重跑或科学认证。**

历史 `npm run runner:status` 仍是独立Runner运行状态，现因旧保护基线与更新的权威文件不同而BLOCKED；不得为了消除报错自动刷新Runner的保护SHA或改变它的独立权限规则。

## 1. 唯一权威来源

| 问题 | 唯一权威文件/入口 | 其他文件的地位 |
|---|---|---|
| 产品做什么、不做什么 | `PRODUCT.md` | 讨论记录不能覆盖产品决策 |
| 长期产品/数据/UI规则 | `RULES.md` | 测试、handoff只能引用规则 |
| 当前项目事实与总进度 | `CURRENT_STATE.md` | 所有旧进度、快照、handoff均非当前状态 |
| 尚未关闭的产品/工程任务 | `BACKLOG.md` | 历史 TODO 不得自动成为 active |
| 已确认决策及理由 | `DECISIONS.md` | 阶段合同不能另建产品决策 |
| 完成/发布验收门槛 | `ACCEPTANCE.md` | 单元测试 PASS 不替代产品验收 |
| 环境、权限、资源约束 | `CONSTRAINTS.yaml` | 不得从旧记录推断授权 |
| 冻结范围 | `FROZEN.yaml` | 已通过/冻结范围不得被旧任务重新打开 |
| RAG M0独立机器阶段与范围（非全项目P0） | `.ai/ACTIVE_STAGE_CONTRACT.md` | **当前产品P0唯一由根BACKLOG顶部控制**；历史Stage Contract须由Evidence Ledger核对角色，不得覆盖混养主线 || Runner 机器任务状态 | `npm run runner:status` 的实时输出 | `.ai/aqua-rag-stage-plan.json` 定义任务、`.ai/aqua-rag-stage-state.json` 保存机器记录，均不拥有产品决策权 |
| 验收证据 | `evals/`中与任务对应的原始 trace、报告和测试输出 | 证据不可被摘要或状态文件替代 |

## 2. 文件读取顺序

每次开始任务必须按以下顺序读取：

1. 本索引；
2. `AGENTS.md`、`.ai/BOOTSTRAP.md`、`.ai/WORK_PROTOCOL.md`；
3. 根目录 Project Authority：PRODUCT → CURRENT_STATE → RULES → BACKLOG → DECISIONS → ACCEPTANCE → CONSTRAINTS → FROZEN；
4. `.ai/ACTIVE_STAGE_CONTRACT.md`；
5. 仅当任务涉及 Runner 时，读取 Runner plan/state 并执行只读 `npm run runner:status`；
6. 只读取当前任务直接相关的历史合同与 eval evidence，不扫描/重放全部历史任务。

## 3. 历史合同、证据和专项文档的职责

以下文件保留，不删除、不自动同步，也不作为第二套当前状态来源：

- `docs/decisions/AQUA_LLM_FIRST_RAG_M0_STAGE_CONTRACT_2026-11-03.md`：RAG 父级产品/验收治理合同，仍然有效；父级 M0 仍 FAILED。它不负责实时任务状态。
- `docs/decisions/AQUA_RAG_M0_RESUME_BASELINE_STAGE_CONTRACT_2026-11-04.md`：已关闭的基线/路由核验子阶段；BLOCKED 基线是被接受的证据，不是 PASS。
- 其余 8 份 RAG 修复/切片合同：历史子任务验收依据，所属 Runner task、attempt ID 和证据路径统一见 `docs/decisions/AQUA_RAG_STAGE_EVIDENCE_LEDGER_2026-11-05.md`。
- `docs/decisions/AQUA_SPECIES_DETAIL_HUSBANDRY_CLASSIFICATION_STAGE_CONTRACT_2026-11-04.md`：独立的 Species Detail 本地完成阶段，不计入 RAG M0 验收。
- `AQUA_RAG_CONVERSATION_PRODUCT_RESET_2026-11-03.md`：产品方向纠偏记录；`AQUA_RAG_NEXT_EXECUTION_PLAN_2026-11-04.md`：历史执行快照，不是第二个实时状态源；`AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md`：Runner 设计记录。
- `DECISION_LOG.md`、`P0_COMPATIBILITY_CONTRACT.md`：独立决策/混养契约，不属于 RAG 进度文件。
- 根目录 `HANDOFF.md`、`HANDOFF_LATEST.md`、`PROGRESS.md`、`PROGRESS_LATEST.md`：历史交接、进度快照；若存在代码或文档消费者，必须保留原位。`CONTRACT.md` 为测试依赖的数据契约，不属于可归档旧进度；`PROJECT_STRUCTURE.md` 为结构说明。
- `HANDOFF-2026-08-17.md` 已作单文件可逆归档：原路径仅保留导航入口，完整原文存放于 `docs/archive/handoffs/2026/HANDOFF-2026-08-17.md`。规则与哈希清单分别见 `docs/ARCHIVE_POLICY.md`、`docs/archive/manifest.json`。
- 第三阶段第二批候选已完成引用/脏文件审计，但没有新的安全可移动文件；归档候选 HOLD 清单见 `docs/archive/PHASE3_HOLD_AUDIT_2026-11-05.md`。不得根据文件旧、无引用或已加“历史”标记直接迁移。
- `.ai/CURRENT_GOAL.md`、`.ai/TASK_QUEUE.md`、`.ai/LIVE_STATUS.md`、`.ai/HANDOFF_LATEST.md`、`.ai/DECISION_LOG.md`、`.ai/EXECUTION_LOG.md`、`.ai/PROJECT_STATE.json`及其他旧快照：历史/专项证据。与根目录 Authority 冲突时一律忽略。
- `evals/**`：原始评测证据，按 attemptId / 日期保留；不得把历史 PASS 当成当前产品 PASS。
- `scripts/**`：测试与工具源码，不是项目状态文档。

## 4. 历史检查点：Aqua RAG 状态（2026-11-05，非当前）

- 父级 LLM-first RAG M0：**FAILED**；Production release：**BLOCKED**。
- 正式 CareQaPanel/API：仍为 legacy；V2 仅隔离 Local Lab。
- 六个本地切片：route-lab-proof、reviewed-fact-qwen、knowledge-gap-provenance、two-turn-context、answer-presentation、external-search-holdout 均 PASS。
- offline-baseline：被接受的 BLOCKED 证据，不是 PASS。
- 唯一下一关：parent-m0-evaluation，尚 NOT TESTED；不得将六个局部 PASS 合并表述为产品完成。
- 历史合同与 Runner attempt 的准确映射见 `docs/decisions/AQUA_RAG_STAGE_EVIDENCE_LEDGER_2026-11-05.md`；该文件仅用于追溯，不拥有当前状态。
- 具体状态只维护在 `CURRENT_STATE.md`、`BACKLOG.md`和本索引所指向的唯一 Active Stage Contract；机器执行细节通过 `npm run runner:status`读取。
## 5. 历史工作区盘点（2026-11-05，非当前）

2026-11-05 本次只读 `git status --porcelain=v1 --untracked-files=all`观察：

- 1,425 个状态路径：1,204 untracked、220 modified、1 deleted（本索引文件计入后）。
- 脏路径主要集中在 scripts（578）、public（243）、evals（181）、src（174）、evaluation（106）、docs（51）、apps（43）、.ai（23）。
- WebCodex bootstrap 快照曾报告 982 paths，根 `CURRENT_STATE.md` 旧记录为 958；两者与当时直接 Git porcelain 观察不一致。这些均是历史快照，不得用作当前状态计数。
- 在 `.ai`、`docs/decisions`、`evals/aquarium-qa`、`scripts`的 Markdown/JSON/YAML 文件中未发现字节级完全相同的文件组；这不排除语义重复或过期内容。
- 当前分支 `main`，HEAD `e446d9876714898e6aca72c83b09154abd9db3d2`，与 `origin/main`同步；大量本地文件未提交。禁止 reset/clean/stage/commit/push/deploy。
- 有 1 个本地删除状态，必须保留，不得自动恢复；所有 1,425 个状态路径视为用户/项目工作成果，未经逐项证据不得删除或覆盖。
## 6. 后续文件整合规则

1. 新状态只更新唯一权威文件，不复制整份状态到 handoff、progress、current_goal、task_queue。
2. 历史合同和 trace 只追加/保留，不因“看起来旧”而删除；需要降级时在本索引记录其历史属性。
3. 若确需合并同一内容，先逐文件比较语义、来源、引用关系、测试/脚本依赖，再做小批次、可逆迁移。
4. 删除文件必须同时满足：已证明无唯一证据、无代码/脚本引用、无外部消费者、已迁移全部有效内容，并单独复核 Git diff。默认采用“标记历史/迁移引用”，不做批量删除。
5. 本索引只解决文件职责和状态冲突，不代表 RAG 产品验收通过，也不授权任何线上变更。
## 7. Git 工作区与生成产物来源（动态验收入口）

- 先运行 `node scripts/audit-worktree-generated-provenance.mjs --verify`，获得本次实时 Git 状态、Admin 两级生成源与输出哈希、养护图候选副本以及 worktree 注册信息。该脚本只在系统临时目录运行生成器，**不写工作区、不删除/隐藏未跟踪文件**。
- Admin 依赖链：`src/data/fishData.ts` → `apps/admin-content/scripts/generate-catalog.mjs` → `apps/admin-content/src/catalog.generated.json` → `generate-species-groups.mjs` → `apps/admin-content/src/species-groups.generated.json`。`predev/prebuild` 会运行生成器；**内容不变时不再重写文件，内容变化时才更新**。不得单凭 Git M 判定“垃圾”，先做独立生成后的逐字节比较。
- `public/care-guides-handdrawn/rebuild-candidates/` 与 `covers/rebuild-candidates/` 仅为候选位；与正式文件哈希相同者不能标记为“已重新生成”或“通过图审”。已有图审报告及提示词引用候选路径，未经过消费者核对前不可删除、改名、忽略或重写。
- Git 显示 `prunable` 的 worktree 也可能仍包含独立目录、环境文件和输出。须同时核实目录是否存在、.git 指针以及真实内容，禁止只依据 `git worktree prune --dry-run` 就执行 prune。当前只 HOLD，不执行自动 prune。
- `scripts/`、`evals/`、`evaluation/product/` 大量未跟踪文件包含测试源代码与失败证据；要先确认唯一用途、运行入口及引用，再决定分批集成。不能通过 `.gitignore` 隐藏这些项目成果来伪造干净状态。
- **统一脚本入口与模块门禁**：`npm run audit:workspace-entrypoints` 只读扫描 Git 状态、npm/源码直接引用、脚本类别以及 `src/` 与 `apps/` 的模块归属；`node scripts/audit-workspace-entrypoints.mjs --json --detail --module rag` 查看一类脚本的逐文件证据。`npm run test:module-smoke` 顺序复用已验证的 care / species / compatibility / API 类型检查 / RAG Runner / RAG answer / RAG knowledge / docs authority 八组既有测试，不新建独立业务判断或写入线上数据。- 无静态引用只表示“当前扫描未发现入口”，**不授权删除**。未提交的测试与运行证据属于项目成果；后续只对确认无动态消费者、无唯一覆盖与已迁移有效信息的文件提出单独归档或整合合同。
- `src/`/`apps/` 核查按功能模块批次进行：后端 API 类型检查、养护目录、物种 identity、混养规则、Web TypeScript 和隔离 Vite 构建需分别验收；这些 PASS 不等于浏览器 UI 验收，也不能将 V2 Lab 视为正式 RAG 发布。
- 本节只定义复核入口和权限边界。**每次实时数量必须以脚本输出为准**，不得把某次审计数量复制为永久当前状态。

## 8. 2026-11-05 临时脚本归档与删除（可恢复）

- 旧 `scratch/` 下9个单次浏览器检查/图像修正脚本（2个Git clean tracked、7个untracked；最后修改于2026-10-09至10-28），经全路径和basename扫描均无仓内静态引用；它们不是现行代码、统一测试入口、权威文件或RAG证据，且包含旧本机绝对目录/临时页面约定。两份tracked源码已与HEAD字节哈希一致；静态扫描不能排除外部手工消费者。
- 根据用户本次本地收敛及过期清理指令，将9个原始文件归入 `docs/archive/scratch/2026/aqua-retired-scratch-2026-11-05.tar.gz`；解包逐文件字节比对9/9通过，压缩包SHA-256=`7148444736a34f3b1f4ce39a00ad0e4db53ab6122125b8ec871c0f7d13f20901`，回滚与单文件SHA见 `docs/archive/manifest.json`。随后仅删除9个旧原路径；若其他工具仍需要，须校验归档后恢复，而不能从历史文档重建。
- 本次直接Git快照在删除前共1,444路径（224 modified、1 deleted、1,219 untracked）；这是审计时点，清理后及并行工具可能继续变化，禁止当成固定现况。**不涉及** Admin两个生成JSON、81个图像副本、RAG/测试/源码/评测、现行Authority、并行Gemini UI。它们仍依据前述HOLD规则保留。- 本动作是文件治理，不解锁RAG M0：仍FAILED / Production BLOCKED；无Git commit、push、部署或数据库操作。

## 9. 2026-11-05 第二批测试入口收敛

- 已将本批**7个**经本地执行的离线RAG测试归入现有`rag-answer`白名单，没有创建第二Runner/新根npm命令；单组`rag-answer` **12/12 PASS**，最终版本全体`npm run test:module-smoke` **8/8模块PASS（exit0）**，RAG知识7/7、Runner12/12。静态入口核查0缺失目标/静态import。
- 2026-11-05动态数：RAG188个测试，95个无根直接命令；统一smoke间接受控13→**20**，仍有**75**个未被纳入，其中**70**个无当前扫描到的静态调用者。0静态引用不能作为删除依据。
- 旧 `test-aqua-v2-llm-first-boundary.ts` 曾出现2处旧断言RED：要求已不在模型输入对象中的内部knowledgeId，以及过时的数量限制修复短语。已通过源码和来源B1事件核查，更新**测试断言而不是运行时行为**，独立PASS。第一批9个`scratch`原脚本复查仅归档清单有路径提及；其可恢复备份保持。完整证据见 `docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §H。RAG父级仍FAILED、Production BLOCKED。

## 10. 2026-11-05 M1 工程主线治理最新状态

- **状态由`CURRENT_STATE.md`和`BACKLOG.md`唯一负责**；本索引仅描述文件归属和查证路径，不构建平行Project Authority。现有本地`main`为单一工程工作树，**不是已提交或已获发布批准的干净Git版本**。
- 统一执行入口`npm run test:module-smoke`现为**12/12组PASS**；763个测试中132个无根直接命令，66个加入原脚本受控调用（RAG44、非RAG22），余66个需要专项执行或证据审定。4个跨Care UI/兼容性/sp_0240继承的RED明确保留，不削减断言以伪造PASS。
- 实际正式Web/API入口依赖闭包566文件、191未提交源（109 untracked、82 tracked modified）的路径与SHA只记录于`evals/aquarium-qa/M1_MAINLINE_SOURCE_CLOSURE_2026-11-05.json`；细节/源分类/未做事项见`docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §I。Admin生成可复现，81图副本和旧worktree仍HOLD；无本轮新增删除、stage/commit/push/deploy。RAG产品M0父级FAILED/Production BLOCKED。
## 11. 2026-11-06 M1 本地工程主线最终边界

- `CURRENT_STATE.md`与`BACKLOG.md`是唯一当前状态。M1 `LOCAL CLOSED`仅表示工程主线归属/测试入口/源码字节回滚已验收，**不表示干净Git提交、受保护物种字段科学审核、Gemini UI或Production可用**。
- 566源码指纹`evals/aquarium-qa/M1_MAINLINE_SOURCE_CLOSURE_2026-11-05.json`；191文件归属`evals/aquarium-qa/M1_MAINLINE_OWNER_DISPOSITION_2026-11-06.json`；191原字节备份`evals/aquarium-qa/M1_MAINLINE_ACTIVE_SOURCE_SNAPSHOT_2026-11-06.tar.gz`。证据及Gemini唯一未通过的Care详情来源显示测试见`docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §J。
- 保留M4 UI、精确Git候选和RAG M0父级产品验收三项独立门禁；不要重新打开M1反复做历史Markdown/测试目录扫描。




