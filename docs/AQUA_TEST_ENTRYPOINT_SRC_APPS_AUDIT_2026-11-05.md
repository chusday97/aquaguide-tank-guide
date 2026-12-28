# Aqua 测试入口与 src/apps 第一批收敛审计

Date: 2026-11-05
Scope: local-only, read-only evidence plus two new isolated audit scripts
Status: **STATIC ENTRYPOINT PASS / 8 MODULE SMOKE PASS / RAG PARENT M0 FAILED** (see §G for third-batch corrections)

Project: `/Users/chuchu/aquaguide-admin-content-v0`
Branch/HEAD: `main@e446d987`

> 此文是 2026-11-05 的审计证据快照，不拥有项目当前状态权威；实时状态看 `CURRENT_STATE.md`，唯一 RAG 阶段看 `.ai/ACTIVE_STAGE_CONTRACT.md`。RAG 父级 M0 仍 FAILED，Production 仍 BLOCKED。

## A. 统计口径纠偏

以前提到的“492个测试脚本”不是当前脚本总体。按实时 Git porcelain 初始观察：1,434 个脏路径（1,210 untracked、223 modified、1 deleted），其中 scripts 未跟踪 493 项；未跟踪 scripts 不等于测试数。

本轮新增独立只读审计器和回归后，快照为 1,437 状态路径（1,213 untracked、223 modified、1 deleted）。审计器当前遍历 979 个 `scripts/` 下的 TS/JS/Python/Shell 源文件，识别 762 个 `test- / test_ / assert- / assert_ / verify- / verify_` 测试/断言/验证文件（包含新加的审计回归），根 `package.json` 有 809 条命令。工作区存在其他并行会话和非本轮修改，绝不可把这里的数字视为永远固定。

### 测试入口分组（命名启发式，不是科学/覆盖率判定）

| 模块 | 测试/验证文件 | 根 npm 直接入口 | 无根直接入口 |
|---|---:|---:|---:|
| RAG / 问答 | 187 | 93 | **94** |
| 混养 | 141 | 135 | 6 |
| 养护/图文 | 127 | 116 | 11 |
| 物种/分类 | 39 | 34 | 5 |
| UI/浏览器通用 | 12 | 10 | 2 |
| 其他 | 256 | 243 | 13 |
| **合计** | **762** | **631** | **131** |

共 131 个文件无根 npm 命令直接关联，其中 **116 个**还未被其他 `scripts/` 源码按静态路径文本引用。只能标记 `NEEDS_ENTRY_REVIEW`，不能据此删除：动态调用、文档、工作区子包、历史验收链可能仍有消费者。

### 已确认需要逐条解决的根命令路径问题

存在 5 个指向当前不存在的路径的静态引用，影响 6 个根命令：

1. `evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.js`（2 个命令）
2. `scripts/test-business-admin-staging-admin.mjs`
3. `scripts/test-business-admin-staging-readiness.mjs`
4. `scripts/test-business-admin-staging-seed.mjs`
5. `scripts/verify-data-review-ui.mjs`

尚未证明是文件改名、历史废弃、路径拼写错误还是分支遗漏，**禁止直接移除命令或制造空壳测试让门禁变绿**。静态单行 import 检查未发现确定缺失的相对引用；动态 import/拼接字符串仅作提示，不能当作已完整验证。

## B. 本轮落地：一个安全的测试入口发现命令

**与同工作区已有统一执行入口协同，不重复建立测试 Runner：** 当前 `scripts/audit-workspace-entrypoints.mjs` 负责未跟踪文件归属/来源和受限的六组 smoke，根命令 `npm run audit:workspace-entrypoints`、`npm run test:module-smoke` 已由另一轮本地整合注册。本轮新脚本仅补充**全部 762 个测试/验证文件**的根命令及静态依赖缺口检查；它没有 `--run`，也不再注册第二套 npm 执行入口。二者的不同统计口径须明确标示，不能各自宣称拥有项目总状态。

新增以下两个未提交文件：

- `scripts/audit-aqua-test-entrypoints.mjs`：只读索引所有测试源，分组列出根入口、脚本调用关系、潜在网络/浏览器/数据库/写文件特征、静态依赖缺口与 `src/apps` Git 分组；**不执行任何测试、不写任何项目文件**。
- `scripts/test-audit-aqua-test-entrypoints.mjs`：在系统临时目录中用合成项目验证静态发现与缺失路径诊断。

运行：

```bash
node scripts/audit-aqua-test-entrypoints.mjs
node scripts/audit-aqua-test-entrypoints.mjs --module rag --unregistered
node scripts/audit-aqua-test-entrypoints.mjs --module species --list
node scripts/audit-aqua-test-entrypoints.mjs --json
node scripts/audit-aqua-test-entrypoints.mjs --verify
node --test scripts/test-audit-aqua-test-entrypoints.mjs
```

`--verify` 当前返回 **exit 2 / BLOCKED**，因为存在上述 5 个失效路径；这是预期的审计阻断，不表示本轮审计器运行崩溃。不要将 `--verify` 加入整个项目发布 gate 之前先解决已有缺口。本轮不改动已有 809 条 npm 命令，也不启动任何未知用途的脚本，避免造成工作区副作用与外部配额消耗。

## C. src/ 与 apps/ 首批分组核对

按 2026-11-05 实时未提交路径（组别互斥，人工按业务用途分类）：

| 分组 | 变更路径 | 本轮处理结果 |
|---|---:|---|
| `src/modules/knowledge/phase2*` | 59（8 M / 51 ??） | **HOLD**：源证据/批次文件，不能当自动生成垃圾；后续逐批查引用、源注册和身份边界 |
| `apps/api/` 的 RAG 源 | 28（全部 ??） | **HOLD**：真实问答链关键未跟踪源码，必须进入专门 RAG source-closure 回归 |
| `src/modules/knowledge/retrieval/` | 15（全部 ??） | **HOLD**：RAG 检索索引依赖，不可忽略/清理 |
| `src/modules/knowledge/` 其他知识 | 14（6 M / 8 ??） | **HOLD**：资料来源、呈现与遗留兼容性逻辑须独立校对 |
| `src/data/` | 21（13 M / 8 ??） | **HOLD**：物种身份、养护证据与数据同步，禁止无证据批量覆盖 |
| UI `src/pages/components/styles/App` 非混养专属 | 31（22 M / 9 ??） | **FROZEN/COORDINATE**：Gemini 并行 UI 区，本轮没有修改 |
| `src/services/` | 17（13 M / 4 ??） | **HOLD**：按养护、收藏、混养等服务分开审计 |
| 其他 `apps/api/` | 13（6 M / 7 ??） | **HOLD**：包括路由、配置和服务边界，后续检查实际挂载 |
| 混养相关专属 | 7（6 M / 1 ??） | **REGRESSION SAMPLED**：空间输入规则回归通过，不表示整个混养全量完成 |
| `apps/admin-content/` | 4 M | **PROVEN REPRODUCIBLE**：两份 generated JSON 与当前生成器独立重建逐字节一致，禁止当垃圾删除 |
| `src/i18n/` | 3（2 M / 1 D） | **HOLD**：`localizeCareDataAuto.ts` 缺失是现有删除状态；静态全文检索未发现当前字面引用，不代表允许删除 |
| 其他 `src/` | 7 M | **HOLD**：按实际消费者和测试关联再核对 |

`node scripts/audit-worktree-generated-provenance.mjs --verify` 已本地通过：Admin `catalog.generated.json` 的 486 行和 `species-groups.generated.json` 的 274 行均与当前源生成相符；同内容重复生成不修改 mtime。81 个图片候选与现有发布文件字节相同，不是已完成的视觉返工，仍需保留路径引用。一个 prunable worktree 的目录仍存在并有用户文件，只能 HOLD，禁止直接 prune。

## D. QA 实际执行

- 现有统一 `npm run test:module-smoke` 复验：**6 组 PASS**（care、species、compatibility、api TypeScript、RAG Runner 12/12、authority）；这是本地 smoke，不等于任何一个全量科学或页面验收。

- `node --check scripts/audit-aqua-test-entrypoints.mjs`：PASS
- `node --test scripts/test-audit-aqua-test-entrypoints.mjs`：**2/2 PASS**；仅触及临时合成目录
- `node --import tsx scripts/test-species-detail-husbandry-presentation.ts`：**PASS / 486 项**，已审投喂与造景状态边界保持
- `node --import tsx scripts/test-compatibility-space-input-relevance.ts`：**PASS**，空间硬性阻断与缺字段补问保持
- `node --import tsx scripts/test-aqua-v2-structured-answer-contract.ts`：**PASS**，结构、风险、来源与上下文样例通过
- `node scripts/audit-aqua-test-entrypoints.mjs --verify`：**BLOCKED / exit 2**，5 条静态失效路径待处理
- `git diff --check -- src apps`：已有 `src/components/CompatibilityRiskCalculator.tsx` 等变更中的尾随空格提示；此为已存在脏改动，未因本轮审计擅自改 UI

这是**局部、离线、抽样 QA**。没有执行 762 个测试全集，没有进行真实 RAG 模型调用或产品级科学审核。

## E. 下一批逐项闭环顺序

1. **入口恢复批**：以 5 个失效目标为最小清单，逐条查历史来源、真实消费者及替代入口；已知不等于可安全运行。对 131 个无根入口的测试先区分主动验收/手工研究/历史证据/联网浏览器/危险写操作，再精选 offline smoke 做集中入口，而不是再增加百条 npm script。
2. **RAG source-closure 批**：对 28 个 `apps/api` RAG 未跟踪源 + 15 个检索源 + 94 个无直接 npm 入口的 RAG 脚本，建立直接导入图和正式 legacy / V2 Lab 两条路由边界。仅离线检查；不能把局部6项 PASS 升为 M0 PASS。
3. **知识与物种批**：59 个 Phase2、14 个知识模块和 21 个数据文件，按物种 identity、来源注册、冻结语义分批；Admin 4 个已完成字节溯源，不重复修。
4. **服务/混养与页面批**：先只读审计 services 和混养源，再在 Gemini UI 完成后核对页面/组件改动，避免并行写同一批文件。
5. **每批验收**：逐文件确认来源/消费者/是否当前生效、对应回归、Git diff、失败原因和保留/HOLD/归档（必须有证据）结论。没有证据不得删除、忽略、推送、部署。

**本轮边界：** 仅新增两份审计源码/测试和本审计报告；不修改业务逻辑、`package.json` 命令、UI、生成内容、数据库或 Production；无 git stage/commit/push/deploy。


## F. 第二批：路径误判纠正、RAG 离线入口和 API/检索源码归属（2026-11-05）

**本节是后续核实结果，优先于上方第一批的“5 个缺失文件 / --verify BLOCKED”叙述。** 第一批记录保留以追溯 First Divergence，不可再引用为当前故障。

### F1. 5 条“缺失脚本路径”全部为静态审计器假阳性

直接检查确认：根命令引用的是完整的 `apps/admin-content/scripts/test-business-admin-staging-readiness.mjs`、`test-business-admin-staging-seed.mjs`、`test-business-admin-staging-admin.mjs`、`verify-data-review-ui.mjs`（均存在），以及 `evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.json`（也存在）。旧正则误将 `apps/admin-content/scripts/...` 的路径截为 `scripts/...`，将 `.json` 数据路径截成 `.js`。根命令并未指向不存在的文件。

**最小修复**：仅修改 `scripts/audit-aqua-test-entrypoints.mjs` 的完整路径/扩展名识别，不改任何现有 npm 命令、不恢复/创建空测试文件；在 `scripts/test-audit-aqua-test-entrypoints.mjs` 增加完整 workspace 路径、JSON fixture、真实缺失目标的正反例。**3/3 合成回归 PASS**、`node scripts/audit-aqua-test-entrypoints.mjs --verify` **PASS / exit 0**，当前静态缺失目标 0、静态相对 import 缺失 0。它们不是动态模块解析、实际测试运行和文件内容正确性的全量证明。

### F2. 94 个 RAG 无直接根入口：先分风险，再收敛一组可靠离线测试

最新脚本扫描维持 `762` 个测试/断言/验证文件、`131` 个无根 npm 直接入口；RAG 分组 `187`，无直接入口 `94`，无静态脚本调用者从原 `86` 降至 `82`，全体无静态调用者从 `116` 降至 `112`。减少的是被统一 smoke 间接引用的脚本，并非源码被删除或所有测试新增根命令。

基于脚本文本的**非确定性风险提示**（绝不可当运行安全许可）：94 个中 42 无明显提示、22 浏览器+网络关键字、17 网络关键字、9 文件写入关键字、3 网络+写入、1 浏览器+网络+写入。没有提示也不等于可安全执行；历史评测、真实外部模型/浏览器/数据库和会改变本地文件的脚本保持 HOLD。

现有 `scripts/audit-workspace-entrypoints.mjs` 的同一 `suites` allowlist 新增 **`rag-answer`**，只指定 5 个已经逐项离线通过的测试：

- `test-aquarium-qa-v2-shadow.ts`（开放低风险问答/历史/权限委托）
- `test-aqua-v2-source-bound-breeding-fallback.ts`（缺失繁殖来源时的限定回答）
- `test-aquarium-qa-v2-uncited-certainty.ts`（无源肯定语气降级）
- `test-aqua-v2-generic-uncited-claim-boundary.ts`（保存真实答案重放的断言边界）
- `test-aqua-v2-structured-answer-contract.ts`（结构化、来源和安全契约）

该套件运行 `node --import tsx --test`，没有新增根级 npm 命令和第二套 Runner；统一 `npm run test:module-smoke` 现为 **7/7 套件 PASS**（原六套 + `rag-answer` 5/5；原 RAG Runner 12/12）。此级别是本地注入/保存答案回归，不会调用付费 LLM、浏览器、Production 或 Supabase。

抽样暴露一处真正的**旧测试契约错误**：`test-aquarium-qa-v2-shadow.ts` 断言模型提示词应包含内部 `species:...:sexIdentification` 知识 ID，但现行 V2 已隔离内部 ID，只传审核后的来源主题与模型级引用上下文。旧断言导致生成阶段抛错，没有 `result`。先独立复现事件序列，再将断言改为“审核主题仍存在、内部知识 ID 不泄露、pending ID 不泄露”，完整 Shadow 测试 RED→GREEN。没有放宽模型答案权限或修改后端。

### F3. src/apps RAG 源码依赖（本地源码的静态导入图）

以 `apps/api/src/index.ts` 为正式 API 入口、`apps/api/src/aquarium-qa-v2-shadow.ts` 为独立 V2 入口，用 TypeScript `preProcessFile` 遍历相对静态 import（含 type import），与当前 Git 未提交路径交集核对 `apps/api/src/aquarium-qa*.ts` 和 `src/modules/knowledge/retrieval/*.ts` **43/43 个未跟踪文件**：

| 路径归属 | 文件数 | 处理 |
|---|---:|---|
| 正式 API 独占 | 10 | KEEP；包含正式 `answer-service`，不可从待发布源码集遗漏 |
| V2 Shadow 独占 | 15 | KEEP/LAB；不据此认为正式路由已经启用 V2 |
| 两者共有 | 12 | KEEP；审核知识和词法检索底层依赖 |
| 两者入口静态导入均未直接/间接到达 | 6 | HOLD；已搜到各自独立测试/构建工具消费者，不能判为孤儿 |

这 6 个模块分别为：`apps/api/src/aquarium-qa-v2-shadow-sse.ts`（本地 Lab server/SSE 测试）；`src/modules/knowledge/retrieval/care-answer-claim-admission.ts`（claim admission pilot）；`care-source-pdf-watch.ts`、`care-source-update-review.ts`、`care-source-watch.ts`（来源跟踪及后端发布门禁）；`retrieval.rerank.ts`（rerank 契约测试）。**全部保持 HOLD/KEEP，不移动、不忽略、不删。**

根 `apps/api/src/routes/index.ts` → `routes/aquarium-qa.ts` → `answerAquariumQuestion` 是当前正式 API 路由；`runAquaV2Shadow` 在 `apps/api` 中只见 V2 shadow / shadow-sse 模块内的调用，不在正式 API 入口导入闭包中。正式入口尚未切 V2；同时这些正式 API 闭包依赖的本地未跟踪文件意味着不可只选择已跟踪 Git 代码假装已具备发布闭包。

一次 TS 文本预扫描曾标记 `packages/domain-rules/src/water-change.ts → ./tank-state.js`，但源文件 `tank-state.ts` 存在，且实际 `npm run check:api`、`npm run lint` 均 PASS；该提示来自诊断脚本未模拟 TypeScript 的 `.js→.ts` 源码解析规则，不记为真实缺失依赖。

### F4. 第二批验收与剩余工作

**PASSED**：3/3 审计器回归、静态入口 `--verify` exit0、5/5 RAG 答案离线回归、12/12 Runner 测试、统一 7/7 模块 smoke、API + 全工作区 TypeScript。没有执行全部 762 个测试、真实模型联网问答、科学引文支持审核或 390/1280 浏览器完整验收。

**下一批唯一工程治理焦点**：针对余下 89 个 RAG 无直接根入口（94 总量中 5 个已进入核心 smoke），做脚本级分类/消费者逐项核验；优先追踪测试源和现有引用、标记确实离线可执行者，其他保留手工/网络/浏览器隔离，然后继续 Phase2 知识批次与 `src/data` 审核。不得无差别让 `npm test` 跑所有历史评测，也不得把 `parent-m0-evaluation NOT TESTED` 错标完成。

父级 RAG M0：**FAILED**；Production：**BLOCKED**；GitHub / DB / Vercel / Gemini UI：**均未修改或发布**。

## G. 第三批：RAG脚本、Phase2、数据指纹与Runner保护状态（2026-11-05）

本节是较新核实结果，优先于 §E/F 中的旧统计。RAG M0 仍 FAILED，Production BLOCKED。所有未获得来源与执行许可的文件均 KEEP/HOLD。

### G1. RAG 入口风险分流与离线回归

187 个 RAG 测试中有 94 个没有根 npm 直接命令。现有同一个 `scripts/audit-workspace-entrypoints.mjs` allowlist 间接受控 **13 个**：原 Runner 1 个、`rag-answer` 5 个、此次 `rag-knowledge` 7 个。新增的 7 个为：`test-aquarium-m0-protected-phase2-source-integrity.ts`、`test-aquarium-m0-feeding-only-care-review-merge.ts`、`test-aquarium-m0-phase2-audit-source-parity.ts`、`test-aqua-v2-contextual-retrieval.ts`、`test-aqua-m0-observed-entity-relations.ts`、`test-aqua-m0-model-observation-boundary.ts`、`test-aqua-v2-provisional-action-safety.ts`（均在 `scripts/`）。覆盖 Phase2 来源/合并、上下文检索、对象关系、注入式假模型和保存答案安全闸；均不发真实模型/网页请求，不直接修改项目数据。没有新建 Runner 或 npm 根级命令。

| 余下 81 条（静态风险特征，不是执行许可） | 数量 | 处理 |
|---|---:|---|
| 未命中高风险关键词 | 31 | HOLD，后续逐项判断实际执行行为 |
| 可能网络或真实模型 | 17 | HOLD，需要隔离与配额门禁 |
| 浏览器 / SSE 本地服务 | 23 | HOLD，需要独立浏览器验收方案 |
| 存在文件写入特征（可同时涉及网络） | 10 | HOLD，先证实写入范围 |

实时明细可运行 `node scripts/audit-aqua-test-entrypoints.mjs --module rag --unregistered --list`，并与 `scripts/audit-workspace-entrypoints.mjs` 的受控 suite allowlist 对照。统一 `npm run test:module-smoke` **8/8 PASS**；RAG Runner 12/12、答案契约5/5、知识/来源7/7，共24/24；审计器 3/3、静态 `--verify` exit0、API及前台 TypeScript 均 PASS。没有执行全部762个历史测试。

### G2. 59 个 Phase2 脏路径与 src/data 21 个源的消费者

`src/modules/knowledge/phase2*` 未提交59个文件（8 modified、51 untracked），100个批次全部被 `phase2AuthorityRegistry.ts` 导入。扩展现有 `test-aquarium-m0-feeding-only-care-review-merge.ts` 为全部100批次的引用完整性验证：475个活体物种、995个合并字段（252 reviewed_supported、743 reviewed_unknown）、1349个历史字段出现、1516次来源ID引用，未注册来源0、受支持字段引用未审核来源0、已受支持事实被后批次降为unknown=0，22个 Care 旧支持结果未被 feeding-only 批次覆盖。原58批次发布清单 SHA 也通过。

`fishData` 486 项中额外11项是石材、沉木、底床等硬景，不能当作“尚未补齐的11个活体物种”。有132个 Phase2 的 first-supported 与 current-runtime 引用集合不同，其中4个 reviewed_supported feeding 项（sp_0475 / sp_0431 / sp_0013 / sp_0447）已经有 source-parity 测试，另128个是 reviewed_unknown 记录差异；记录为来源优先级边界，不是直接证明132个科学错误。

`src/data` 未提交21项（13 modified、8 untracked），静态根导入图归属：API+Web共有18、仅API一项（`careGuideVersionManifest.generated.ts`）、仅Web一项（`runtimeContentCatalog.ts`）、其余一项（`careGuidesMaster34.snapshot.json`）不在运行时闭包但由测试直接读取。全数 KEEP/HOLD，特别是物种身份、兼容性证据和版本快照不能按未跟踪状态删除。

### G3. Care02 唯一版本差异已最小修复；图片仍 HOLD

原 `build-care-guide-version-manifest --check` 与 `test-care-guide-version-lineage` RED：34篇中仅 `care_02.actionEvidenceSha256` 不同；正文 SHA、5条动作数量、候选来源并未变化。枚举旧状态后证实旧哈希把 `care_02:next:1` 视为 review_required，当前实现将**否定固定时间药浴、建议持续复检**视为可陈述的低风险观察，属于 executable，不是药浴处方。已独立通过 `test-care-review-negated-treatment`、`test-care-execution-evidence-gate`。本批只把版本清单的一个 SHA 同步为当前安全状态，并把旧 `test-care-fixed-water-fraction-execution` 对阻断动作数的过期3→2断言修正；未修改来源、指南正文、审核状态、用药安全实现。随后 manifest --check、lineage、安全门禁与 `audit-care-evidence` 全 PASS：**34篇指南、203条动作、0 reviewed、203 pending、2条治疗动作保持执行阻断**。指纹吻合不代表获得专业来源审核。

独立图片 HOLD：`care_02` 步骤1原始SHA不变，步骤2、步骤3与封面3图 SHA 与历史 golden pin 不匹配，`test-care02-plant-quarantine-source.ts` 仍 FAIL；资产在磁盘存在且是未跟踪文件，未替换/删除/修改图片，也未擅自更新旧 golden hash。应另行核对由哪一份 Antigravity/Gemini 原画或替换稿所产生及风格/图文一致性，不与本轮版本指纹混淆。

### G4. Runner 状态保护差异（本批Controller审查）

`npm run runner:status` 初始 BLOCKED：`protected_file_changed:CURRENT_STATE.md`。逐一对比11个固定保护 SHA，仅 `CURRENT_STATE.md` 与 `BACKLOG.md` 因已记录的工程进度更新而变更，其余9份（含唯一 Active Stage、FROZEN、PRODUCT、RULES、ACCEPTANCE、CONSTRAINTS）完全一致；现有机器 state.planSha256 与旧 plan 本身匹配。此保护机制正确禁止未经审核的变更自动推进，但状态/待办写回后需要 Controller 显式复审两份治理文件，再在文档冻结时同步 plan 的两个 SHA 与 state 的 plan SHA。不得删除保护规则、伪造科学测试、绕过权限或写生产。

本轮剩余：81条风险未确认的历史脚本、Care02三图专项验收、父级M0原始5题/12主题盲测/三组同模型多轮对照/逐句来源支持/390px与1280px真实浏览器测试，均不得从此处离线通过推定为 PASS。GitHub、Production、数据库、并行Gemini UI保持原样。

## H. 2026-11-05 第二批：独立RAG测试收敛到原有统一入口（LOCAL PASS，父级不变）

- **范围/出发点**：针对原有94个RAG无根直接入口的测试继续审查，而不是把未跟踪文件当垃圾删除。当前静态索引动态快照为763个测试、188个RAG测试、95个RAG无根直接入口（比上一批+1，因其它本地修改动态变化），无根且无静态脚本调用者的RAG文件70个。此类“无静态调用者”不是可安全删除依据。
- **本地逐项执行**：先检查7个非联网、非浏览器、非工作区写入的RAG测试，初跑6/7 PASS。第7项 `scripts/test-aqua-v2-llm-first-boundary.ts` 初次因旧断言在第30行期望模型输入暴露内部 `sourceBoundKnowledgeBoundary.knowledgeId` 而RED；另外修正后下一条失败是修复prompt要求旧短语“两只/两条鱼”，而当前规则使用“若用户没有明确提供鱼只数量”。
- **已证明的First Divergence及最小修正**：真实 `apps/api/src/aquarium-qa-v2-shadow.ts` 中 `enableLlmWithSourceBoundBreeding` 开关和 `sourceBoundKnowledgeBoundary` 均仍存在（旧版 `rg` 命令不可用造成的“实现消失”判断已撤销）。当前模型输入按事实/适用边界传递 `reviewedFact` 与 `supportedScope`，正式来源以 `B1` 事件保留，不再通过该对象暴露内部 `knowledgeId`；现行补救指令明确禁止凭空猜测鱼只数量。只更新原测试的这两处旧期望，检查B1权威来源、已审事实、未知边界、一次修复和失败关闭行为，**未修改任何RAG业务实现**。最终该测试独立回归 PASS；先前两个失败是旧测试契约漂移，不据此认定产品退化。
- **7个整合对象与验证**：在现有 `scripts/audit-workspace-entrypoints.mjs` 的 `rag-answer` 统一白名单增加本批7项：`test-aqua-v2-unreviewed-medication-output-gate.ts`、`test-aqua-v2-reviewed-reproduction-method.ts`、`test-aquarium-qa-v2-care04-cloudy-water.ts`、`test-aquarium-qa-v2-care08-algae-boundaries.ts`、`test-aquarium-qa-v2-normality-not-safety-proof.ts`、`test-aquarium-qa-v2-safe-delegate-answer.ts`、`test-aqua-v2-llm-first-boundary.ts`。不新建Runner、根npm命令或第二套项目主线。`node scripts/audit-workspace-entrypoints.mjs --smoke rag-answer` **12/12 PASS**；最终版本 `npm run test:module-smoke` **8/8模块PASS（exit0）**，RAG知识7/7、Runner12/12；静态入口 `--verify` PASS，缺失根目标/静态相对import均0。
- **动态统计与保留边界**：当前静态报告 763个测试，其中RAG188个，无根直接命令95个；统一smoke间接受控从13增至**20**个，余**75**个未进入该白名单，其中**70**个尚无可检测静态脚本调用者（静态0引用≠可删除）。本批原测试/`evals`证据均保留，新增删除0。第一批已归档的9个`scratch`文件名使用现有 `grep` 命令重新全仓查证，除归档 `docs/archive/manifest.json` 中的追溯清单外未发现代码/文档静态消费者；原始9/9归档可恢复。
- **产品与发布边界**：本批仅执行本地注入/回放式安全与RAG答案结构测试，没有重新调用真实付费模型、联网网页、验证专业鱼病事实或正式浏览器产品E2E；81张重复候选图、既有 prunable worktree 的用户文件、并行Gemini UI和其余未提交源码均HOLD。父级M0保持 **FAILED**、Production **BLOCKED**、`parent-m0-evaluation` **NOT TESTED**；不stage/commit/push/deploy/迁移。下批先核实75个其余RAG候选的实际消费者、独有覆盖/风险后才允许新的小批集成或可恢复归档。

## I. M1 工程主线收敛—测试入口可复现，版本闭包待审定（2026-11-05）

**结果：本地工程治理 QA PASS；M1 整体交付尚未关闭。** 延续本页 §A–H 的事实及历史尝试；本节是更新的动态结果，不覆写此前失败证据，不新增 Project Authority 或 RAG Stage。

- **唯一入口与离线回归**：现有根命令 `npm run test:module-smoke` 仍调用原 `scripts/audit-workspace-entrypoints.mjs`，扩为12组（care、species、compatibility、api、care-evidence、species-evidence、core-contract、rag、rag-legacy、rag-answer、rag-knowledge、authority），最终本地完整运行 **12/12 PASS / exit0**。本轮新分流 legacy QA 和 V2 Lab，并将 Care/物种来源、混养/i18n/navigation 的已运行测试收进同一入口，没有创建第二套Runner或根级测试命令。静态测试入口 `--verify` PASS，0缺失npm目标、0缺失相对import；`npm run lint`、文档权威、两份Admin generated JSON隔离复现均PASS。
- **覆盖统计口径**：现行静态识别763个测试；132个无根npm直接命令，其中**66个由现有统一smoke间接执行**（RAG44、非RAG22），**剩66**维持独立执行/HOLD（RAG51、其他15）。RAG剩余51按静态特征：11可能写入、22浏览器、17网络/模型、1实际执行会写`evals`报告的source-closure测试；不可当作无用文件或自动连网运行。非RAG其余15含4个本轮确认为RED、11个仍需限定条件与独立审查；“静态无引用”不构成删除授权。
- **测试旧契约纠偏**：`test-aquarium-qa-v2-cause-first.ts` 曾强制旧prompt原句；`test-aquarium-qa-v2-provisional-care-lane.ts` 曾期待向模型暴露内部knowledgeId；`test-aquarium-qa-routine-guide-first-answer.ts` 曾把尚未专业审核的Care03首答误当正式有引文的kb_answer。已核对真实代码、注入离线复现，**只改测试断言**：要求原因问题含条件/观察线索、pending指南仅有非引用入模、Care03有实质无引文初答。三者单独PASS并入统一smoke；未经专业审核的指南权威没有被升级。
- **4个RED不纳入PASS白名单**：`assert_knowledge_layer.ts` 淡水缸×海水珊瑚组合状态与旧断言冲突；`test-care-detail-review-presentation.ts` 的Gemini并行UI来源标记缺失；`test-color-morph-knowledge-precedence.ts` 和 `test-completion-runtime-inheritance-accounting.ts` 对sp_0240部分继承边界/运行时已审核状态冲突。均**保留原测试作为失败证据、未降低安全期望、未改冻结物种/混养/并行Gemini UI**。需要独立Root Cause和业务权威审查，不能说“全部测试通过”。
- **真实Web+API版本闭包**：使用既有只读 `scripts/check-aquarium-m0-release-source-closure.mjs` 基于实际生产入口做esbuild+TS依赖图，生成`evals/aquarium-qa/M1_MAINLINE_SOURCE_CLOSURE_2026-11-05.json`：**566**个源路径有SHA/工作区状态，**191个变更（109 untracked、82 tracked modified）**。来源分组：knowledge 80 changed、并行Gemini Web UI 35、API 25、data 20、services 16，其余shared/lib/admin/i18n。文件大小313005字节、SHA256 `a6892d6ebd004d92c2d0a85b23ca5e03ad60669a914894e3b7a666f2e7f152a9`。源闭包审批仍**BLOCKED**（预期exit2），原因是大量待审定Git源/冻结共享数据，不是构建器运行失败。没有提交或声明候选可发布。
- **保留/回滚边界**：前批9个旧scratch有逐字节可复原tar+manifest；本轮新增删除0。Admin catalog486及species groups274可按当前源复现；81候选图字节与已发布图相同但QA/提示词仍引用所以HOLD；已有prunable worktree保留用户文件。继续保留`src/`、`apps/`、`evals/`、`evaluation/`以及UI未提交文件，不执行`git clean/reset/prune`。Git本轮末检查1,444脏路径，未stage、commit、push、部署或迁移。
- **未关闭M1项**：对191个活跃源逐批审定变化来源/模块依赖/冻结权限，4个RED诊断后明确修复或长期HOLD，和Gemini UI集成时再跑真实页面与完整源码门禁；形成经确认的**精确Git版本候选**（需另行提交/发布许可）。M1只有离线入口QA与源闭包盘点阶段PASS，**不是M1最终完成**。RAG产品阶段仍`AQUA-RAG-M0-RESUME-01`，父级FAILED、Production BLOCKED、`parent-m0-evaluation` PENDING/NOT TESTED。


## J. 2026-11-06 M1 本地工程主线关闭（更新§I旧状态）

**本地 M1 治理关 CLOSE；Git/Production/RAG 父级仍 BLOCKED/FAILED。** 不删除§I历史失败，只更新已证实的变更。

- **RED→GREEN：3/3。** `scripts/assert_knowledge_layer.ts` 曾用未注册的合成海水珊瑚 ID，当前证据优先引擎正确拒绝伪造已审来源而返回`insufficient_data`；切换为真实 Catalog `sp_0431` 红绿灯、`sp_0427` 大和藻虾、`sp_0318` 海水珊瑚后，真实水体硬冲突`water_type_conflict`成立。`scripts/test-color-morph-knowledge-precedence.ts`与`test-completion-runtime-inheritance-accounting.ts`此前误将变种对象级经引用批准的`CatalogFieldReview`投影等同于越权整套父种继承，现同时核验 full-inheritance=false、对象级 water 批准来源 ID、matrix direct Knowledge 标识，6 个变种不放宽父种泛化。三项只改测试，未改冻结Runtime。
- **第四项RED独立移交Gemini/UI。** `CareArticleDetail`调用`getCareReferences`却不消费`careReferences`，没有`data-care-guide-sources`/`data-care-guide-review-notice`，亦无`presentation="detail"`使用；`test-care-detail-review-presentation.ts`仍exit1（来源可见性失败）。修复必须是详情中一处可点击来源/待审核声明，高风险处置仍阻断，不能声称 pending 已 reviewed；须实际390/1280浏览器QA。用户已授权Gemini负责UI，因此本阶段不改UI，M4单独跟踪。
- **M1统一回归。** 现有 `npm run test:module-smoke` 12/12组PASS、`npm run lint`、文档Authority、静态依赖入口与非UI `git diff --check`PASS。132个无根npm直接测试中69进入原统一入口，剩63专项风险/HOLD（RAG51，其他12）；零静态调用者不是删除依据。离线模块绿灯**不包含第四项UI RED**，也不代表真实RAG科学审查。
- **191源码完整归属及原字节恢复。** 正式Web/API+TS依赖566源的内容SHA逐项与`M1_MAINLINE_SOURCE_CLOSURE_2026-11-05.json`比对0漂移；191已改动源码(109 untracked, 82 modified)逐条分类：Aqua工程75、受保护领域80、Gemini UI36，见 `evals/aquarium-qa/M1_MAINLINE_OWNER_DISPOSITION_2026-11-06.json`（SHA256 `87464800eaa050dc46a92d47b187db1c39c5ab0e83b11ac11d71f0887dacb1a4`）。这191份源码已保存到 `evals/aquarium-qa/M1_MAINLINE_ACTIVE_SOURCE_SNAPSHOT_2026-11-06.tar.gz`（1,145,108 bytes；SHA256 `0e458ab243d4f0edcf0ed2091b486116539418e0d4a151d24fb618c7f1c65041`）；解包逐字节校验191/191。配合当前 HEAD 仅可恢复这566个运行时源图，**不是完整Git/静态资产/测试/发布版本**。
- **收口边界。** 本地`main@e446d987`仍约1447脏Git路径，index=0 staged，未commit/push/deploy/DB迁移。冻结领域科学批准、Gemini UI、Git release candidate与RAG父级验收保持独立门禁。M1作为**工程归属/测试入口/可恢复本地版本锚**关闭，后续不重复扫描历史文件；下一产品工程关仍是唯一RAG M0的`parent-m0-evaluation`（PENDING/NOT TESTED，父级FAILED，Production BLOCKED）。
- **Runner指纹防护定向恢复**：更新本轮唯一Authority `CURRENT_STATE.md`与`BACKLOG.md`后，Runner按设计以 `protected_file_changed` 拦截；Controller对11项保护文件逐项核验，仅这两项状态更新使SHA发生变化。只修改 `.ai/aqua-rag-stage-plan.json` 对应两个受保护SHA和 `.ai/aqua-rag-stage-state.json` 的 `planSha256` 指纹，未禁用守卫、未改任务列表或验收记录。重检11/11无漂移，`npm run runner:status`恢复并仍显示 `AQUA-RAG-M0-RESUME-01`、父级FAILED、Production BLOCKED、`parent-m0-evaluation` PENDING/NOT TESTED；Runner独立12/12测试PASS。该操作只修复治理文件的完整性锚，不推进RAG产品验收。

