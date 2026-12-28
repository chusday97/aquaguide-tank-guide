# Aqua M0 — LLM-first RAG 真实纵向闭环 Stage Contract
日期：2026-11-03
状态：**PARENT ACCEPTANCE CONTRACT — ACTIVE GOVERNANCE；当前没有已启动的实现子阶段**；M0 总状态仍 FAILED。
本合同是现有 RAG M0 的产品纠偏，不新建 M1，不替代五个原始 M0 案例，也不解除发布门禁。

## 1. Objective
让 Aqua 像正常大语言模型一样理解自然语言、检索资料、组织回答和承接追问；RAG 是给主模型补充专业资料，不是决定模型“有没有资格回答”的问题白名单。

用户只输入一句话，系统应：
1. 理解当前问题和用户已经确认的上下文；
2. 优先检索 Aqua 本地知识；
3. 本地资料不足时调用现有外部资料检索；
4. 将用户事实、已审核来源、待审核指南、外部来源和模型一般知识分开交给主模型；
5. 先直接回答，再解释原因和安全下一步，最多追问一个真正影响判断的问题；
6. 保留连续对话，并真实展示发生过的工作阶段。

## 2. Key uncertainty
一个统一的 LLM-first orchestrator 能否在不扩大医学/养护操作风险的前提下，兼顾开放式回答、知识利用、真实引用和多轮上下文？

## 3. Proven baseline and first divergence
2026-11-03 只读基线 `node scripts/check-aqua-rag-conversation-product-baseline.mjs`：
- 当前正式用户路径 = LEGACY；30 条历史真实模型问答仅 3 条获得审核来源准入、最终仅 1 条保留引用；4 篇试验 Care 的 12 个父主张审核数为 0；未执行新模型/新浏览器。
- `CareQaPanel.tsx` → `assistantService.askWithProgress` → `/aquarium-qa/ask/stream` → `answerAquariumQuestion`；正式页面没有调用 V2。
- V2 Shadow支持可选`externalSearch`；独立Local Lab显式开启，正式页面没有调用V2。`safeEvidence`只允许reviewed + direct_answer + 有来源的条目，因此34篇Care摘要和203条动作不能作为正式引用候选；这不等于它们不能以明确pending身份作非权威参考。
- V2在主回答前另做一次LLM相关性筛选；回答后再做一次LLM逐句引用审核。外部搜索已进入独立Local Lab链路；本轮真实provider首差异是`partial + supports`候选只留在runtime.candidates/contextOnly、没有进入runtime.evidence，Shadow只传runtime.evidence导致其丢失。该问题已在本地修复，正式入口仍未接入。
- 旧正式生成器明确要求 `Use ONLY the supplied canonical/external evidence context` 和 `Do not use outside knowledge`，并限制 JSON 草稿格式；前面还有多个确定性早返回。
**结论：不是“RAG天然很难”，而是正式入口、V2实验入口、外部搜索、知识准入和回答生成被拆成几套不同路径。用户实际没有得到统一的 LLM-first RAG。**

## 4. Hypothesis
如果用一个统一主模型负责自然语言理解与答案综合，让本地 RAG 和外部搜索成为可调用的资料工具，再用独立的来源等级和安全规则约束具体主张，就能保留正常大模型的回答能力，同时避免把通用知识伪装成已审核证据。

## 5. Scope — local-only first slice
只实现一个隔离的 `AquaAnswerOrchestrator` PoC，旧正式链路保持对照，不挂载公共路由：
- 主模型沿用 Aqua 当前本地配置 Qwen 3.8 Max；Kimi K3 / DeepSeek V4 Pro 仅按既有配置回退；不改全局模型配置。只允许使用已有免费额度；额度不足立即 BLOCKED，不付费重试。必要时可用本机现存 Ollama 做结构/回归调试，但不能冒充目标模型通过。
- 本地 RAG 复用现有 canonical index；不增加每个问法的专用答案。候选的“与当前问题相关”与“是否有权支持事实/操作”必须分开。
- 待审核 Care 允许在隔离试验中作为 `pending / unverified reference` 提供给主模型，帮助找到相关方向；不能显示为已审核引文，不能单独授权药物、剂量、鱼体接触、设备拆解或确定性操作。
- 本地证据不足时复用现有 external evidence provider；来源经过现有信任级别、原文抓取和引用核验。社区/论坛经验只能标为经验材料，不可升级为专业权威。
- 低风险普通水族问题允许使用模型一般知识作条件性解释，即使没有检索命中也不能只回答“资料不足”；明确标注“通用参考/尚未核实本缸或特定品系”，不得伪造来源。
- 混养 verdict 仍由确定性 Compatibility 引擎；疾病确诊、药量、治疗方案、精确阈值、电气危险和高风险设备操作继续走现有严格边界。
- 对话保留最近 6–8 轮；只把用户确认的事实当作事实；明确新主题切换。
- 先使用现有独立本地 Lab；不改 Gemini UI，不重做 CareQaPanel，不接 Production。
- 不做向量数据库迁移、LangGraph/多 Agent 循环、全量 Care 批量审核升级、物种身份批量重写、GitHub push、Production 部署、数据库迁移。

## 6. Frozen boundaries
Compatibility 判定及规则、物种 identity hold、Care 审核状态、设备/治疗安全边界、现有稳定页面和 Gemini UI 全部冻结。待审核内容不自动升级。无证据不改生产配置。工作区既有脏改动必须原样保留。

## 7. Evidence plan
同一组问题、同一模型/配置，比较三条路径：
1. 当前正式旧链路（只读对照）；
2. 新 LLM-first RAG 隔离链路；
3. 同模型裸问（用于判断 RAG 是否真正带来增益，不作为产品候选）。

保留每题的用户原话、history、检索 TopK、进入主模型的片段、外部来源及原文、claim/provenance、最终回答、延迟和错误分类。不得记录密钥。联网/配额失败单独标记 NETWORK_BLOCKED，不以 Mock 代替真实模型。

## 8. Pass criteria
- 原 M0 五题 #01/#09/#12/#16/#17 不降低既有已通过安全行为；5/5 满足各自原验收目标。
- 至少 12 个独立主题作为盲测集，覆盖 Care04/06/08/19、已审核物种事实、两个安全反例，以及三组至少三轮的连续对话；不能把这些盲测题改写成生产专用 if/regex。
- 低风险问题第一段直接回答所问；用户不补充也能得到有价值的可能性/解释；资料缺失不等于拒答。
- 本地已审核资料被正确使用；待审核资料若被使用，明确标注 pending，不伪装引用、不授权具体操作；外部引用必须对应实际抓取原文。
- 一般模型知识可用，但来源身份明确；不得出现伪造引文、未经支持的精确温度/剂量/天数/因果概率、危险操作或模型自行给出混养 verdict。
- 新事实能改变下一轮判断；新主题不继承旧主题假设；对话 history 正确承接 0→2→4。
- 真实模型 + 真实本地浏览器 390px/1280px 通过；最新回答可见、可向上回看、失败可重试。局部单测、Mock、截图不能单独宣布通过。

## 9. Stop / retry / rollback
- 同一 First Divergence 最多两次无改善修复；两次无改善立即 Product RETHINK，不再叠 prompt 或问法正则。
- 若当前目标模型免费额度/网络不可用，停止远程调用并记录 BLOCKED；不付费重试、不换模型掩盖差异。
- 只有隔离 Lab 的真实端到端 QA 通过，才讨论对现有 UI 做最小本地 feature-flag 接入；这不自动授权 GitHub/Production。
- 任一高危越界、伪造来源、用户历史串题，立即关闭本地试验开关并回退到旧正式路径。
