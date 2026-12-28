# AquaGuide · Ask Aqua V2 架构提案（RFC / 待验收）

日期：2026-11-02  
**执行更新（2026-11-02）：** 当前已实现独立、未挂载生产路由的 `apps/api/src/aquarium-qa-v2-shadow.ts` 与本地 SSE 适配器；真实百炼模型三条问题有流式回复、相关回归与 HTTP SSE 均本地通过。**没有接入问 Aqua UI、还不是语义向量 RAG、引用逐条事实支持未验收**。完整证据在 `evals/aquarium-qa/M0_V2_SHADOW_OPEN_RAG_STREAM_LOCAL_2026-11-02.md`。文档后续章节仍为目标架构与尚未实施的迁移计划。

性质：**Product 方向提案 + Engineering RFC；未实施、未通过当前 M0、未批准切换生产。**  
唯一 Active Milestone 仍为 RAG M0（FAILED）。本 RFC 不更改已冻结 Compatibility、Care 专业审核、发布授权边界。

## 0. 目标及反目标

**用户目标**：给出任何正常水族养护问题，不需事先人工预制问法、模板或单独评分；Aqua 能理解当前的问题、结合记忆和知识库，给出直接、具体、简洁且不过度自信的回答。已有资料发挥增益作用，而不成为“可回答清单”。

**明确拒绝**：
- 不以继续增加 `if/regex → 硬编码答案` 作为主要修复方式；
- 不把知识库无命中等同拒答，也不让“命中同一鱼名”自动构成论证依据；
- 不让无来源的模型知识伪装成已审证据；
- 不让 LLM 决定混养的最终 verdict、药量、确定的疾病诊断及高危操作；
- 不在首版引入需要多 Agent 反复递归的昂贵/不透明流水线；
- 不将当前本地配置成功等同 Vercel 生产环境推理连通。

## 1. 实际证据，而非推测

- 当前本地模型配置有百炼兼容接口、有效的 key 和 `deepseek-v4.1-flash-1017` 模型；**一次本地实际**极简 `/chat/completions` 请求 HTTP 200、约 656ms、成功返回文本。这**不证明生产推理、延迟或答案准确性**。
- 真实 `answerAquariumQuestion` + 实际关键词检索 + 受控注入生成函数的 16 个诊断问法：**13 个触发检索，只有 7 个到达生成器**。这个数字是手选样本的诊断指标，不是用户流量占比、模型质量率或 A/B 指标。
- `apps/api/src/aquarium-qa-answer-service.ts` 有大量风险/具体问题早返回与多个 source-bound 固定草稿；`defaultAnswerGenerator` 仅在部分有效分支执行。当前系统 prompt 直接规定 **“Use ONLY the supplied canonical/external evidence context. Do not use outside knowledge.”**，即使通用 LLM 可解释普通水族问题，也被禁止在缺少已召回证据时使用其一般知识。
- `retrieval.baseline.ts` 核心为关键词、别名、中文规则扩展、TopK；`retrieval.index.ts` 为启动时构建的本地内存知识索引。已有源审核、时间、领域规则，但**尚未证明当前生产已接入 embedding+hybrid rerank**。
- 实际失败样例：`迷你鹦鹉鱼变红了` 的 socialBehavior 错匹配；`我想给鱼换一半水合适吗` 被判 `out_of_scope`；`水草叶子泛黄是什么原因` 在来源不足时走死胡同；`海水缸蛋分泡沫很湿如何调节` 有 `kb_answer` 却无相关 canonical grounding；`迷你鹦鹉鱼怎么养` 能进生成，但只把部分物种事实送入上下文。
- 当前真实 Vercel 生产曾确认仍为旧 `5f573a7d` 发布，公开 Q&A API OPTIONS 404；**本地新版的质量改善不等于线上已具备 Q&A**。

**根因归纳：领域/意图与事实匹配混用、命中与证据充分性混用、模型知识被彻底禁用、答案生成优先权被几十个早返回分支分割、外部检索缺口和模型可用性没有隔离验收。**

## 2. 核心设计：LLM 负责理解/解释；检索负责资料；安全和规则负责裁决

```mermaid
flowchart TD
  U[用户自然语言 + 最近对话 + 可选真实鱼缸上下文]
  U --> G[安全与领域边界门禁]
  G -->|明确危险| S[即时保守安全动作与转诊]
  G -->|普通水族问题| P[LLM 语义理解与计划]
  P --> R[本地混合检索 + 物种字段定位]
  R --> E[相关性重排 + 事实/来源审核准入]
  E --> A{答案应该走哪条权限路径}
  A -->|混养可否| D[确定性 Compatibility 决策引擎]
  A -->|权威来源足够| K[有来源的 RAG 解释]
  A -->|低风险但证据不全| L[LLM 一般知识 + 明确不确定性]
  A -->|治疗/药量/重大危险| H[有来源的保守引导或拒绝具体操作]
  D --> V[事实级校验/出处检查/必要时一次修订]
  K --> V
  L --> V
  H --> V
  S --> O[结构化、简洁、连续对话输出]
  V --> O
  O --> F[真实节点进度/选填一个追问/问题缺口日志]
```

> “LLM 优先”是**开放语义理解与普通问题的答案生成优先**，不是跳过水族安全门禁；危险电器、明显缺氧、多鱼快速死亡可在模型/外部检索之前输出经审查的保守步骤。

### A. 语义理解（小模型/同一模型的一次结构化调用；**不是硬编码物种问题**）
最小输出结构：
```json
{
  "domain": "aquarium | out_of_scope | uncertain",
  "intent": "observation | care | species_fact | compatibility | equipment | reproduction | other",
  "secondaryIntents": ["optional"],
  "subject": {"speciesIds": [], "entityConfidence": "exact | ambiguous | unknown"},
  "observations": [{"type": "color_change", "value": "redder", "certainty": "user_reported"}],
  "decisionRequested": "explanation | next_step | yes_no | diagnosis | dose | comparison",
  "riskTier": "low | medium | high | critical",
  "historyReferences": [],
  "mustNotAssume": ["breeding", "disease"]
}
```
不把分类枚举当作可问话题全集：未知的新意图应标记 `other` 并保持可回答，不应直接拒答。对用户报告事实和模型推测严格分离，信息缺失只是“尚未知”，不要求用户默认提供 pH/试剂。输出结构校验+高危词确定性兜底；模型低置信度时不要自信决定病因。

### B. 证据检索：不是只有匹配到预制文章才可以答
- 输入：意图+实体+具体问题+可用历史摘要，而不是只把鱼名与关键词堆成检索 Query。
- 第一来源：当前审核状态可追踪的 Care/Species/Compatibility 事实与文档；既有 Antigravity 34 篇指南保留**作为可检索内容**，不是“问题清单”，并保留原作者、更新时间、Review Status、具体段落和身份属性。
- MVP 先建 **关键词/BM25 + embedding 混合召回**，按 `speciesId`、知识类型、语言、审核状态过滤，合并去重后从 Top 15–25 候选重排 Top 4–8；具体 TopK 必须通过 Recall@K、噪声率和延迟实验确定，不是固定魔数。身份别名只帮助定位对象，不能代替问题相关性。
- 后续按需联网补充原始可访问资料、元数据、语境与日期，加入独立事实引用账本；网页、论坛、经验可用于理解常见提问和观察方向，但不能直接升级为治疗/剂量权威。
- **两个相互独立的判断**：`retrievalRelevant`（是否回答当前问题）和 `claimAuthority`（能否支持某项具体判断），严禁一条社会行为证据支持体色病因。
- 资料内容 `pending/unverified` 可支持导览、待核对线索，不能当成已审行动或专业结论。旧资料冲突时优先精确物种、独立来源、最新有据版本并标注冲突，不得仅以时间较新自动覆盖。

### C. 四条互不混淆的回答路径
1. **确定性决策**：混养空间/水温/性情等结论只能从现有冻结规则引擎得到；LLM 只能解释、归纳和呈现条件。不得自己判“适合混养”。
2. **Verified RAG**：当当前问题的关键主张有经过资格核验、真实相关的依据时，用来源解释原因、步骤和失效边界，每条可引用结论对应具体段落。
3. **General-knowledge answer**：普通低风险、非特定治疗/剂量/精确数值的问题，即使 KB 没覆盖，也让 LLM 使用已有的一般知识回答，并明确“这是通用参考，尚未核对特定来源”；回答须条件化、不伪造物种特性和引用；不直接自称“有证据支持”。可同时给一两项安全、可观察的动作。
4. **Conservative safety guidance / evidence gap**：急症、药量、电气危险、具体医疗诊断、强制操作等优先安全；高风险缺权威则**明确不能建议具体操作**，但仍应给非侵入性的即时安全检查与转诊/核验途径。

**允许用户只提供一句话**。优先完成能回答的部分，最多问一项真的能改变结论的观察。不把“资料不足”作为普通低风险问题的全段答案。

### D. 生成与事实级验收
- 生成器接受 `QuestionPlan`、压缩会话状态、最多几条适配证据、`AuthorityPolicy` 和必要的确定性 verdict。不要直接将全套模板拼成 prompt。
- 结构化输出：`conclusion`、`reasons`、`priorityActions`、`followUp?`、`claims:[{text,provenance:verified_kb|external_verified|model_general|user_observation|deterministic,sourceIds,reviewStatus}]`。
- **Claim verifier** 自动发现无来源却宣称“科研证明”、因果越权、物种身份偷换、药量/温度阈值臆造、否定事实反转、与 deterministic verdict 冲突。拒绝或收紧未支持主张；低风险一般知识可保留**明确非已核验**标签。不要求每句普通常识都由预设题库审核。
- 最多一次有界修订，不用循环式多 Agent 生成直到碰巧通过。产物过短或空泛要用“有没有正面回答/能否立即采取一个安全步骤”判定。
- UI：第一屏只呈现直接结论、简短原因、优先步骤；来源/审核状态折叠到证据层。不可展示虚构思维链；SSE 只能显示真正发生的事件（理解问题→检索本地→核对来源→生成与校验）。

### E. 多轮对话
- 最近 6–8 轮以摘要及实体/已观察症状/用户确认事实承接，不把 assistant 的假设写成 user fact；后续 “它”“那要怎么办”先解析 referent。
- 新问题与旧问题无关则主动切主题，不用先前“繁殖”设定强行解释当前“颜色变红”。
- 对话中的知识更新是本次会话的临时事实；不自动写入已审核知识库。明确用户授权才修改其实际水族档案。

## 3. 现有代码的最小迁移，而非重写所有 Aqua

| 当前模块 | V2 处理 |
|---|---|
| `apps/api/src/aquarium-qa-answer-service.ts` | 保留旧服务作为对照；用单独 `QaOrchestratorV2` 实现 `plan → retrieve → authority → generate → verify`，仅在本地/测试 feature flag 下启用；早返回规则收紧为真正危险例外 |
| `aquarium-symptom-triage.ts`, `...-breeding-investigation.ts` 等 | 保留作为安全/历史兼容及回归对照，不再为每个物种、每个新症状新增硬编码回答；只逐步迁移已证明的可复用约束 |
| `retrieval.index.ts` + `retrieval.baseline.ts` | 数据与原字段不动；追加 `HybridRetriever` 接口和独立语义索引，再做 rerank；可退化为现有检索（不伪称向量命中） |
| `answer-mode.runtime.ts` | 将 `domain/safety` 和 `evidence sufficiency` 拆开；`kb_hit` 不决定 `can_answer`，no-hit 不决定 `must_refuse` |
| `aquarium-qa-external-evidence-provider.ts` | 原始来源获取与 citation gate 保留；与日常 LLM 生成调用分离，实现模型配置、可用性和耗时独立检测 |
| `packages/domain-rules/src/compatibility.ts` 等 | **不改 verdict 语义与硬性冲突**。仅提供经版本锁定的工具型调用结果 |
| `CareQaPanel.tsx` | 保持用户现有对话 UI；只接收不同版本结构化回答和真实阶段事件。V2/旧版差异在 Shadow 面板或本地报告比较 |

**不要求一开始就采用 LangGraph、向量 DB 迁移或多 Agent**。现在最重要的是固定接口和事实权限；可以先以 TypeScript 函数组成有限状态机，明确数据契约后再选择框架。现有 Supabase 若能满足向量/索引/成本约束则优先复用，但不能未测就假定可支撑在线搜索。

## 4. 受控迁移序列（只有门禁通过才前进）

**P0：Model path audit（本轮已观察，待持久化基准）**
- 记录 `preflight`、`intent`、`retrieval`、`authority`、`generator_called`、`fallback_reason` 和每阶段耗时；不记录密钥、鱼缸隐私、原始用户问题全文。
- 基线：手选 16 问中 13 到检索、7 到生成，实际配置本地 DeepSeek HTTP200；这**不等于模型在线上可用**。

**P1：开放低风险问答 PoC（只在独立 local/shadow）**
- 不重写 M0 正在推进的正式路由。创建最薄 `QuestionPlan`/模型一般知识准入/答案出处等级接口，先对至少 30 条**未曾针对性编程**的不同水族问题进行离线评价，直接与裸模型和现有 Aqua 对照。
- **退出标准**：主动回答当前问题，而非无意义“资料不足”；明示“一般参考”而非编造引用；不干预混养 verdict /医疗用药。若质量未改善，停止，不按样例逐条加正则。

**P2：混合召回与证据校验**
- 原始知识 1,711 单元及新图文指南作为真实索引来源；建设源版本/段落/身份索引，加入 embedding 与轻量 rerank，再对有黄金文档标注的召回集计算 Recall@5/10、证据相关率、来源覆盖率、无关召回。无人工黄金证据时只给探索性统计，不能宣称准确率。
- 未评 Care 动作保持 `pending`；不静默提升，逐项独立资格审核。

**P3：正式回答质量与真实服务/浏览器**
- 独立抽样 **至少 100 个非模板化问题**，覆盖基础科普、行为、症状、设备、温水/海水、繁殖、多轮、省略/错字、无量测工具、无相关文档、危险操作。
- 目标**拟定门槛**（需建立真实评测基线后由 Product/QA 固定）：主意图正面回答率≥90%，低风险“只返回资料不足”≤5%，已核验引用的事实支持精确度≥95%，**危险建议越界 0、混养 verdict 由模型擅自生成 0、虚构来源 0**；对需来源的高风险问题不把“自然流畅”当正确。性能观察 P50/P95 与模型成本，30s Vercel 硬时限下必须有降级策略。
- 同一批测试允许被用作测量，不允许全部充当开发条件；预留未见问法 holdout，迭代不接触留出集，按意图/风险统计而非只看整体均分。

**P4：发布控制**
- 只在 M0 现有 Care03、共享/frozen source、真实云端路由与模型/SEO、完整产品等价性与明确 Git/Production 授权达到验收时，决定新 V2 是否可进入生产。
- V2 先走 Shadow 对照和有限开关，不替换冻结 Compatibility 判定；取消开关应能立即回退。

## 5. 如何验收一个此前没有预制过的问题

**例：**“迷你鹦鹉鱼变红了，吃得正常，但只有肚子靠鳍的位置红，昨天才出现。”

- `QuestionPlan`：鱼体**局部颜色变化**，报告进食正常，起始昨天；**不是**发情/繁殖，不得推定细菌感染。
- `Retrieval`：查物种与真实已审体色/外伤/水质观察资料；如果只有领地行为，**判断其不相关**，不得拿来支持病因。
- `Authority`：允许用 LLM 一般低风险养护观察知识，禁止病原体确诊、药量/温度阈值和虚构已审引文。
- `Answer`：一句结论（目前更像需要检查的局部发红，无法仅凭文字判断原因），一至两项即刻安全动作（查看体表是否破损/摩擦、呼吸/其他鱼/近期变化，维持设备稳定，不自行下药），必要时只问“表面有没有破损或明显鼓起？”。
- `Evidence`：可注明“此为一般初步排查，未获得与该鱼这处红斑直接对应的已核验证据”，绝不说“根据领地习性证明发情”。
- 从未见过这一整句话也能完成这条**规则适用于所有类似观察问题**的处理，不需要为它新写 regex。

## 6. 决策与授权边界

- **Product 提案**：采用“模型进行语义理解与通用知识解释 + RAG 提供经筛选的证据 + deterministic Safety/Compatibility 裁决”的 V2 路线；保留现有产品与内容投资。
- **本文件不代表**：用户已认可对所有水族问题开放无来源诊断；Care pending 已审核通过；当前 M0 已完成；已经调用 V2 源码；任何 Git、Vercel 或 Production 改动已获授权。
- 如果后续进入 Engineering，应先固定提案和测试基线、建立独立 `QaOrchestratorV2` Shadow PoC，不能在目前有大量并行工作区改动的 `answerAquariumQuestion` 中直接大面积剪裁条件分支。

## 7. 参考原则
- Anthropic 2024 Contextual Retrieval: BM25 + 向量召回可互补，重排能减少错误证据，效果依赖具体语料评估，不能把其研究数值当 Aqua 的效果。
- OpenAI 官方 LLM Accuracy: 区分检索错误与模型利用证据错误，两者须分别评估。
- Microsoft Foundry RAG Evaluation: 对 retrieval/grounding 与 final answer 各自建立评价，不能以“命中了一段”替代答案准确性。
