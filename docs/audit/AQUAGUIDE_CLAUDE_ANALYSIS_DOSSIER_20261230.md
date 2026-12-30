# AquaGuide 项目全景架构与核心业务逻辑分析档案（Claude 审计专用）

> **目标仓库**：`/Users/chuchu/aquaguide-admin-content-v0`（活跃分支：`backup/ui-care-polish-20261227`，远端：`https://github.com/chusday97/aquaguide-tank-guide.git`）  
> **文档用途**：本档案完整汇总了 AquaGuide 的系统拓扑、数据分层、五大核心业务逻辑引擎、自动化防退化门禁以及已知技术债与冻结红线，供 Claude 进行深度架构审计、逻辑漏洞排查与重构建议。

---

## 0. 给 Claude 的分析任务指引（Prompt Guide for Claude）

如果你（Claude）正在审阅这份档案，请重点围绕以下 **4 个核心维度** 展开批判性审计，直接指出设计矛盾、隐性边界 Bug 与工程债务：

1. **架构复杂度与技术债**
   - **双轨 RAG 栈**：活跃生产流式主链（`apps/api/src/aquarium-qa-stream-backbone.ts`）与 `apps/api/src/` 下遗留的 ~40 个旧版 `v2` / `shadow` / `external-evidence` 模块并存（单文件最高达 200KB+），导致 esbuild bundle 体积达 7.2MB+。请评估清理/隔离策略。
   - **超大单文件组件**：`src/pages/Aquarium.tsx` 与 `src/pages/CareEncyclopedia.tsx` 体量庞大（数千行级别）、状态高度耦合。请给出可落地的模块拆解优先级。
   - **分支与发布治理**：`origin/main`（`d08ecd9e`）与当前活跃分支分叉 81 commits，PR #199 存在 336 处冲突；`vercel.json` 禁用 Git 自动部署（`deploymentEnabled: false`），发布依赖手动触发与 Vercel `Promote to Production`。

2. **核心领域逻辑一致性与潜在漏洞**
   - 系统采用 **4 层规则投影**：Layer 1（`clean-profile.service.ts` 单一投影）→ Layer 2（混养/适配/推荐引擎）→ Layer 3（双维度空间代谢负载/智能养护）→ Layer 4（`check-species-single-source.mjs` 静态防退化门禁）。
   - 请重点审查：跨层之间是否仍存在**口径割裂**、**边界条件反转**、或**规则相互打架**（例如：图鉴筛选 vs 推荐引擎 vs 混养判定 vs 养护提示之间对水温、体长、群游、清洁工角色的隐性冲突）。

3. **知识库覆盖缺口与诚实降级策略**
   - 486 条目录中 11 条为硬景（N/A），475 条活体中 **374/475（78.7%）** 已有机构/权威来源支撑（鱼类+虾螺蟹 371 条 100% 覆盖；两栖 3 条 100% 覆盖）；剩余缺口集中于 **水草（66 条）** 与 **珊瑚/海生无脊椎（35 条）**。
   - 3 大商业商品名物种（`sp_0021` / `sp_0002` / `sp_0428`）因“身份待审锁”在混养计算中强制返回 `insufficient_data`。请评估“诚实降级”在用户体验与安全性之间的平衡是否合理。

4. **RAG 流式问答主链的幻觉与安全防线**
   - 当前默认链路为：**单次 LLM 调用 + 内存倒排检索（`retrieval.baseline.ts`）+ 物理/生物安全红线 + Anti-repeat bigram 防复读守卫**。
   - 请评估该链路在**多轮追问上下文切换**（如用户从“当前缸”切到“另一个缸”）、**跨物种急救建议**、**药物剂量与降温操作边界**上是否存在盲区。

---

## 1. 项目全景与运行拓扑（System Topology & Runtime）

### 1.1 技术栈与目录划分
- **前端 SPA**：React + TypeScript + Vite（`src/`），样式入口 `src/index.css`。
- **后端 API**：Express（`apps/api/src/`），通过 `apps/api/src/routes/index.ts` 挂载路由，核心问答路由为 `apps/api/src/routes/aquarium-qa.ts`。
- **纯函数领域规则包**：`packages/domain-rules/src/`（`compatibility.ts`、`bioload.ts` 等），与 UI/DB 解耦。
- **双持久化层**：`src/services/repository/` 在游客态 `local-aquaguide.repository.ts`（`localStorage`）与登录态 `api-aquaguide.repository.ts`（Express `/api/v1/*` → Supabase）之间切换。

### 1.2 系统架构图

```mermaid
flowchart TD
    User["Browser SPA (src/App.tsx)"] -->|"Guest Mode"| LocalRepo["local-aquaguide.repository.ts (localStorage)"]
    User -->|"Authenticated Mode"| ApiRepo["api-aquaguide.repository.ts (/api/v1/*)"]
    User -->|"Ask Aqua SSE"| QaStream["/api/v1/aquarium-qa/ask/stream"]

    ApiRepo --> VercelRewrite["Vercel Rewrite (/api/v1/:path* -> /api/v1/router)"]
    QaStream --> VercelRewrite

    VercelRewrite --> Bundle["esbuild 7.2MB+ Bundle (api/v1/_business-app.bundle.mjs)"]
    Bundle --> ExpressRoutes["Express Router (apps/api/src/routes/index.ts)"]

    ExpressRoutes -->|"CRUD / Tank / User"| Supabase["Supabase PostgreSQL"]
    ExpressRoutes -->|"Default QA Engine"| StreamBackbone["aquarium-qa-stream-backbone.ts"]
    ExpressRoutes -.->|"AQUA_QA_ENGINE=legacy"| LegacyQa["Legacy v2 / Shadow Stack (~40 files)"]

    StreamBackbone --> Retrieval["retrieval.baseline.ts (In-Memory Index)"]
    StreamBackbone --> LLM["ModelScope / Bailian LLM (SSE)"]
    StreamBackbone --> DomainRules["packages/domain-rules + Layer 1-3 Services"]
```

### 1.3 构建、部署与本地开发约束
- **构建流水线（`npm run build`）**：串行执行 5 个步骤：
  1. `build:business-api`（`node scripts/build-vercel-business-api.mjs` 将 Express API 打包为单文件 `api/v1/_business-app.bundle.mjs`）
  2. `build:web`（`vite build`）
  3. `build:seo-admin`
  4. `build:species-pages`
  5. `build:care-pages`
- **Vercel 配置（`vercel.json`）**：
  - `git.deploymentEnabled: { "*": false, "main": false }`（禁用自动 Git 部署，需手动 CLI 或 Dashboard Promote）。
  - `ignoreCommand: "node scripts/vercel-ignore-build.mjs"`。
  - Rewrites：`/api/v1/:path*` → `/api/v1/router`；`/admin/seo` → `/admin/seo/index.html`；`/(.*)` → `/index.html`。
  - 静态资源长缓存：`/responsive/*`、`/species-image-overrides/*`、`/species-display/*`。
- **CI Fail-Closed 保护**：`vite.config.ts` 与 `scripts/release/care-image-publication-guard.ts` 在 CI 缺失 gitignored manifest（`evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json`）时不抛 `ENOENT`，而是 fail-closed 降级为 0 张未签发图片发布。
- **本地开发端口与守护进程陷阱**：
  - 标准启动：`WEB_PORT=3000 node scripts/dev-with-api.mjs`（Vite 运行于 `3000`，Express API 运行于 `8788`）。
  - 本机环境陷阱：`127.0.0.1:3135` 被 macOS 系统守护进程自动拉起旧版隔离预览脚本（`scripts/serve-aqua-m0-unified-preview.ts`）；`8787` 被 `localmcp-cli` 占用。

---

## 2. 核心数据模型与 486 物种知识分层

### 2.1 核心 TypeScript 模型（`src/types.ts`）
核心实体围绕 **物种（`Fish`）**、**鱼缸（`Aquarium`）**、**缸内批次（`AquariumSpeciesBatch`）**、**水质参数（`WaterParameter`）** 与 **养护指南（`CareGuide`）** 展开：
- `Fish`：包含学名、中英文俗名、分类（`lifeType`：`fish` / `invertebrate` / `reptile` / `coral` / `plant` / `hardscape`）、水域类型（`waterType`）、成体体长、水温区间、pH 区间、最小缸体要求、泳层、群游/社交属性、行为风险（`territoriality`、`finNippingRisk`、`predationRisk` 等）及 `description`。
- `Aquarium`：记录用户鱼缸名称、容积（L）、尺寸（`lengthCm` 等）、目标水温、实测水温、换水记录与所含 `AquariumSpeciesBatch[]`（支持个体生命阶段 `lifeStage`、繁殖状态与数量）。

### 2.2 486 物种 6 层权威数据叠加架构
目录总计 **486 条记录**（475 条活体 + 11 条硬景），运行时按以下 6 层叠加：
1. **基础静态目录**：`src/data/fishData.ts`（486 条基准定义）。
2. **运行时合并目录**：`runtimeContentCatalog` + `catalogReviewBatches`（审核批次覆盖与字段级权威合并）。
3. **优先来源养护库（B1 锁定 80 条）**：`src/data/catalogPriorityAquaticCareReferences.ts`（有单测强制锁死精确 80 条）。
4. **家庭常见水族来源养护库（291 条）**：`src/data/catalogHouseholdSourceOnlyBatchReferences.ts`。
5. **两栖动物来源养护库（3 条）**：`src/data/catalogAmphibianCareReferences.ts`（覆盖 `sp_0007` 六角恐龙、`sp_0008` 东方蝾螈、`sp_0009` 钟角蛙，附真实机构 HTTPS 溯源）。
6. **家庭养护指南文案包**：`householdCareGuidesBatchA` / `BatchB` / `BatchC`。

### 2.3 真实来源覆盖率矩阵（`docs/species_knowledge_completion_matrix.json`）
- **总目录**：486 条（其中 11 条硬景标记 N/A）。
- **活体总计**：475 条。
- **已有来源支撑养护（`source_backed_care_reference_coverage`）**：**374 / 475（78.7%）**
  - 鱼类 + 虾/螺/蟹：371 条（100% 覆盖：80 + 291）。
  - 两栖动物：3 条（100% 覆盖）。
  - **剩余未覆盖（101 条）**：全部集中于 **水草（66 条）** 与 **珊瑚/海生无脊椎（35 条）**。

---

## 3. 五大核心业务逻辑引擎逐层拆解

### 引擎一：物种特征单一投影与图鉴过滤（Layer 1）
- **核心文件**：`src/services/aquarium/clean-profile.service.ts`、`src/modules/species/species.service.ts`
- **设计原则**：全站所有下游模块（图鉴、推荐、混养、智能养护）必须通过 Layer 1 的结构化投影读取物种特征，**严禁在下游直接扫描 `fish.description` 自由文本**，也严禁各模块私自维护重复的 `parseTemp*Range` 正则解析器。
- **关键逻辑**：
  - `inferCleanWaterLayer`：仅基于结构化泳层与生态位推断上/中/底层，禁止扫描 `fish.description`（历史上曾因描述中提及“底砂”“沉底饲料”导致血红龙、血钻神仙、燕子美人、马口鱼等被误判为底层鱼）。
  - `parseCleanTemperatureRange`、`parseCleanTankSize`、`parseCleanTankLengthCm`：唯一权威的温度与缸体尺寸解析入口；新增 `feedingRole`、`minimumGroupSize`、`minTankLengthCm` 投影字段。
  - `species.service.ts` 多维图鉴筛选修复规则：
    - 淡水拟态物种（如方氏拟腹吸鳅、古代蝴蝶鱼）不再误入海水筛选。
    - `咖啡鼠` 不归类为除藻鱼；`苏拉威西虾`/`恶魔蟹` 不归类为工具清道夫。
    - 适合草缸的虾螺纳入“适合草缸”筛选；两栖物种排除“新手好养”；`水晶虾` 不再打上“需加热”标签；硬景不输出任何温控标签。

### 引擎二：混养判定、证据门禁与推荐适配（Layer 2）
- **核心文件**：
  - 纯函数领域引擎：`packages/domain-rules/src/compatibility.ts`、`packages/domain-rules/src/bioload.ts`
  - 服务封装：`src/services/compatibility/compatibility.service.ts`、`src/services/aquarium/aquarium-compatibility-risk.service.ts`
  - 推荐与适配：`src/lib/speciesFitEngine.ts`、`src/modules/recommendation/recommendation.service.ts`
- **核心状态机与门禁**：
  - **4 态混养结论（`CompatibilityDecisionStatus`）**：`compatible` | `caution` | `not_recommended` | `insufficient_data`
  - **4 态入缸策略（`CompatibilityAddPolicy`）**：`allow` | `confirm` | `block` | `complete_information`
  - **9 项必要事实（`CompatibilityRequiredFact`）**：`water`、`temperature`、`ph`、`adult_size`、`tank_size`、`social_behavior`、`territoriality`、`predation`、`breeding_behavior`。
  - **事实处置状态（`CompatibilityFactDisposition`）**：`ready` | `research_pending` | `public_evidence_insufficient` | `identity_unresolved`。
  - **个体与观测上下文**：支持 `CompatibilityIndividualContext`（`lifeStage`、`reproductiveState`、`guardingEggsOrFry`）与 `ObservedCoexistenceSignals`（追逐、拒食、外伤、呼吸窘迫、多只死亡）。
  - **双向对称性与风险归因**：强制满足 `A+B` 与 `B+A` 对称；区分缸内已有冲突（preexisting）与拟新增物种引入的新增冲突（newly introduced）。
  - **P2 结构化风险契约**：UI 组件（如 `InlineTankRiskCard.tsx`）严禁通过中文正则猜物种或拼装风险，必须消费服务层输出的结构化风险对象。
  - **推荐与适配统一**：`speciesFitEngine.ts` 与 `recommendation.service.ts` 已全面接入 Layer 1，并移除 `.description` 捕食/身份扫描。

### 引擎三：双维度缸体负载（代谢 × 游动空间）与智能养护（Layer 3）
- **核心文件**：`src/services/aquarium/tank-space-standard.service.ts`、`src/services/aquarium/tank-smart-care.service.ts`、`src/services/aquarium/water-change-decision.service.ts`、`src/services/aquarium/personalized-care-preview.service.ts`
- **双维度空间与负载模型（`tank-space-standard.service.ts`）**：
  1. **代谢生物负载维度（`getSpeciesBioloadLitersPerCm`）**：按物种代谢/排泄等级区分每厘米体长所需水体：
     - 纤细群游小型鱼：`0.65 L/cm`
     - 常规鱼类：`0.9 L/cm`
     - 高排泄大型/重型鱼：`3.0 L/cm`
     - 金鱼：`4.0 L/cm`（针对未测体长的金鱼如部分品系触发重型排泄兜底保护，拒绝输出误导性的虚假百分比）
  2. **水平游动空间维度（`getSpeciesSwimSpaceProfile`）**：
     - `calm_nano`（30cm 起步）
     - `small_schooler`（40cm 起步）
     - `fast_swimmer`（60cm 起步，如斑马鱼、红鼻剪刀等高速游动鱼类）
     - `large_or_heavy`
  - **家用小缸策略分离**：通过 `isWithinHomeSmallTankComfort` 区分温和小型鱼的“宽松参考/温和提示”与高速游动鱼类的“横向空间不足明确警示”。
- **统一水温 4 态判定（`tank-smart-care.service.ts`）**：
  - 核心导出：`evaluateTankTemperatureState`，输出统一 4 态：`no_overlap`（无交集）| `narrow_bridge`（极窄交集）| `adjustable_shift`（可微调兼容）| `comfortable`（共同舒适）。
  - 全站唯一真源：`TankHealthDashboardCard.tsx` 与 `GlobalAquaAssistant.tsx` 均直接消费该函数；喂食方式（浮粮/沉底）与群游补同伴建议统一读取 Layer 1 投影，不再各自硬编码。

### 引擎四：RAG 流式问答主链与检索洁净度
- **路由与主链**：`apps/api/src/routes/aquarium-qa.ts` → 默认走 `apps/api/src/aquarium-qa-stream-backbone.ts`（仅当环境变量 `AQUA_QA_ENGINE === 'legacy'` 时回退旧版多阶段管线）。
- **流式主链执行阶段（`aquarium-qa-stream-backbone.ts`）**：
  1. **领域与上下文判定**：识别隐式水族追问；判断用户是否在询问**当前选中鱼缸**，若用户明确提及“别的缸/朋友的缸/新缸”，则隔离当前项目鱼缸上下文，避免串台。
  2. **内存倒排检索与查询归一化（`src/modules/knowledge/retrieval/retrieval.baseline.ts`）**：
     - 口语查询归一化（如 `过滤` → `过滤器`、`水突然发白浑浊`、`绿水`）。
     - **双阈值门禁**：检索得分 `score >= 8` 才允许注入 LLM Prompt 上下文；`score >= 12` 才允许在前端底部渲染“相关养护指南卡片”，防止低相关度弱匹配污染卡片区。
     - 混养问答执行双向 `compatibility:pair:A:B` 校验。
  3. **安全红线与多轮防线**：
     - **事实锚定与物理/生物常识红线**：例如**降温安全红线**（当目标降温幅度 ≥ 3°C 时，严禁建议“直接拔掉加热棒”或“往缸里加冰块”）。
     - **轮次推进指令**：强制要求多轮对话根据已有信息推进排查，禁止原地兜圈。
     - **Anti-repeat bigram 守卫**：抑制模型输出重复短语或复读上一轮结论。
  4. **SSE 输出与模型降级**：支持 ModelScope / Bailian 流式输出（`status` / `delta` / `done` 事件），异常或超时时触发安全兜底回复。
- **前端交互入口**：`src/components/care/GlobalAquaAssistant.tsx`（含整缸一键实况体检、水温舒适区重叠图、引用鱼 `@`）与 `src/components/care/CareQaPanel.tsx`。

### 引擎五：前端外壳、路由、i18n/SEO 边界与持久化
- **应用外壳（`src/App.tsx`）**：负责主视图切换、全局搜索弹窗（`GlobalSearchModal.tsx`）、全局收藏弹窗（`GlobalFavoritesModal.tsx`）。
- **i18n 与静态 SEO 语言边界（`src/i18n/index.ts`、`src/pages/CareEncyclopedia.tsx`）**：
  - 静态预渲染 SEO 页面（`/care/*.html`）强制 `canonicalLocale = 'en'`。
  - 应用内 SPA 跳转（`/care?topic=...` 或 `/care/care_10`）严格保留当前运行时语言（中/英），防止中文用户在全局搜索/收藏点击养护条目时被劫持跳转成英文页面。
- **双模式持久化（`src/services/repository/`）**：统一接口隔离 `localStorage` 与 Supabase REST API，确保游客态零后端依赖可运行、登录态数据落库。
- **视觉排版规范（`src/index.css`）**：Serif 标题 + Sans 正文策略（`:is(h1, h2, h3):not(.font-mono):not([data-font-sans]) { font-family: var(--font-serif); }`）。

---

## 4. 自动化防退化门禁清单

### 4.1 核心聚合门禁：`npm run verify:ui-logic`
串行执行以下 10 项强制检查，任何一项失败即阻断验收：
1. `node scripts/check-species-single-source.mjs`：静态正则/AST 反退化守卫，**禁止**在核心引擎中出现 `.description` 分类扫描或重复定义 `parseTemp*Range`。
2. `node --import tsx scripts/test-clean-profile.ts`：验证 Layer 1 单一投影输出与边界。
3. `node --import tsx scripts/test-p2-structured-risks.ts`：验证 P2 结构化风险契约（禁止 UI 层正则猜物种）。
4. `node --import tsx scripts/test-tank-smart-care.ts`：验证 4 态水温、喂食与群游逻辑。
5. `node --import tsx scripts/test-encyclopedia-filter-accuracy.ts`：验证图鉴多维筛选准确性。
6. `node --import tsx scripts/test-amphibian-care-references.ts`：验证两栖物种真实机构来源覆写。
7. `node --import tsx scripts/test-species-care-invariants.ts`：全量 486 物种不变量测试（含代谢/游动双维度与未测体长金鱼兜底）。
8. `node --import tsx scripts/test-rag-retrieval-hygiene.ts`：验证检索归一化、`score >= 8 / >= 12` 双门禁与双向混养校验。
9. `node scripts/test-p3-rag-registry.mjs`：验证 P3 Badcase 回归注册表（`evaluation/badcases/registry.jsonl`）。
10. `tsc --noEmit`：全量 TypeScript 类型检查。

### 4.2 其他关键专项门禁
- `npm run test:compatibility`：混养对称性、证据天花板、M1/M2 权威字段审批与持久化、生命周期传播全套回归。
- `npm run test:taxonomy`：分类法规则断言。
- `npm run build`：端到端验证 API bundle + Web + SEO + Species/Care 静态页构建。

---

## 5. 已知技术债、冻结红线与高风险审计清单

### 5.1 已知高优先级技术债（供 Claude 重点挑刺）
1. **旧版 RAG v2/Shadow 冗余代码未清理**：`apps/api/src/` 下仍保留 ~40 个旧版文件（包括 `aquarium-qa-answer-service.ts` 206KB、`aquarium-qa-external-evidence-provider.ts` 216KB、`aquarium-qa-v2-shadow.ts` 67KB 等），仅在 `AQUA_QA_ENGINE === 'legacy'` 时启用，但全部被 esbuild 扫描或增加维护认知负担。
2. **超大单文件组件**：`src/pages/Aquarium.tsx` 与 `src/pages/CareEncyclopedia.tsx` 均达数千行，UI 渲染、表单状态与业务派生逻辑高度交织。
3. **Git 分叉与 PR 冲突**：`origin/main`（`d08ecd9e`）与当前活跃分支 `backup/ui-care-polish-20261227` 存在 81 commits 分叉，PR #199 存在 336 处冲突，需制定清晰的合入或基准重置策略。
4. **知识库来源缺口**：水草（66 条）与珊瑚/海生无脊椎（35 条）尚无结构化机构来源养护参考。
5. **发布流水线半手动化**：`vercel.json` 中 `deploymentEnabled: false` 禁用 Git 自动触发，需人工/CLI 触发与 Promote。

### 5.2 不可触碰的冻结红线
- **系统文件锁（`uchg`）**：带 `uchg` 标志的规范/配置锁文件严禁修改或解锁。
- **管理后台保留**：`/admin` 相关路由与页面严禁删除。
- **B1 80 条锁定**：`catalogPriorityAquaticCareReferences.ts` 的 80 条优先养护参考数量受单测锁死，不可破坏。
- **M2 身份待审锁**：`sp_0021`、`sp_0002`、`sp_0428` 的商业品名身份待审锁不可绕过。
- **真实性红线**：严禁伪造科学文献来源、HTTPS 链接或 Reviewer 审批记录。

### 5.3 当前本地未提交的工作区改动（仅存在于本地，尚未 commit）
- 近期 6 个 UI 抛光改动文件：`src/index.css`（标题 Serif 统一 + 搜索原生取消按钮全局隐藏）、`src/components/common/StandardSubpageHeader.tsx`、`src/pages/CollectionHub.tsx`、`src/pages/CareEncyclopedia.tsx`（仅 `/care/*.html` 锁英文）、`src/components/layout/GlobalSearchModal.tsx`（`/care?topic=...` 保留当前语言 + `type="text" inputMode="search"` 消除双叉）、`src/components/layout/GlobalFavoritesModal.tsx`。
