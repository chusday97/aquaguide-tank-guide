# Aqua RAG 产品纠偏与持续推进规范（2026-11-03）

**状态：Product 已提出纠偏方向；Engineering Stage 尚未启动；现有 M0 发布 FAILED/BLOCKED 不变。** 用户明确反馈 Aqua 的 RAG 不像一般上下文对话、无法自主持续推进。本文传达方向与下一阶段候选验收，不是修复交付，不授权生产发布或无限模型调用。

## 用户希望看到的真实产品
只给普通自然语言和必要上下文，Aqua 自主理解观察对象、现象、否定、用户新确认的历史事实；优先检索既有知识；**先直接回答所问**（条件性原因、怎样区分、可安全采取的下一步），最后最多追问一个关键事实。低风险信息缺口允许明确标注的一般模型知识，不因缺少审核来源只回复待办事项；不能把一般知识或待审指南伪装成已审核引文。混养最终裁决仍由确定性规则负责；药量、治疗、触电、设备拆解、未经依据的精确数值继续严格受限。内部步骤应真实可见，不伪造模型的内部思维链或原始 token 流。

## 当前已证实的偏离
1. 正式 CareQaPanel 仍调用 assistantService.askWithProgress；公开 API 路由调用旧 answerAquariumQuestion。新 V2 runAquaV2Shadow 尚未挂正式问答，因此实验改善不会自动出现在主站。
2. 1711 项知识索引含34篇Care摘要和203条Care动作，全部pending。V2 safeEvidence 限定 reviewed+来源+直接回答权限，故大量养护资料无法成为正式引用。知识存在 ≠ 已获当前主张的来源权限。
3. 词法/固定观察匹配难泛化，单次语义检索一度将鱼体黑毛误当水草黑毛藻。话题相关 ≠ 观察对象匹配 ≠ 原文直接支持某句结论。
4. 旧30次真实模型问答只有3次已审来源入模、1次最终引用；真实回答还出现被误删的正确内容、无依据的精确动作、缺安全条件操作。2026-11-03两份真实模型答案20项逐句来源比对仍有缺口。
5. 旧执行规则“每轮关闭一项问题”与用户要的“自动完成一整个产品阶段”存在目标差异。ACTIVE_STAGE_CONTRACT 长期累积多处“下一P0”和局部PASS，整体M0却FAILED。V2源码 deferTokens=true 先缓冲整段审核后每48字输出，并不等于真正原模型实时token流；若需要展示进度，必须标明真实阶段。
6. 是否在Codex聊天不是RAG答案不好的技术根因。持续无人值守开发还缺经过真实验证的 Coding Worker + Runner + 持久状态/失败停止，普通Chat/Codex会话不自动在结束后继续推进。

## 正确的下一唯一方向（PROPOSED）
名称：**RAG 会话纵向闭环产品验收**。先做最小端到端真实问答而非扩展其它功能或继续修个别问法。
A. 只读冻结真实用户/论坛问答基准：至少12个独立主题，包括Care04/06/08/19、已审物种事实、两个安全反例、3组每组不少于3轮的上下文追问；另有否定、换话题与无缸资料情形。尽量用独立收集的原问题，而不是模型自己写并用来训练同一套规则。
B. 对同一输入记录旧正式路径、V2 Shadow及同模型裸问答：原始问题、检索TopK、召回候选、对象关系 direct_support / contrast_differential / irrelevant、准入原因、真正入模片段、生成原文、主张逐句支持、最终文本/引用、延迟、费用、风险操作。
C. 首个Engineering有界切片只打通普通低风险路径：真实历史输入→正确知识→条件性有用回答；高风险继续保护，已审核结构化事实不得被Verifier误删，待审Care仅在隔离测试作为non_authoritative参考且不得授权操作。必须先证明第一处差异再修改，不换模型堆Prompt、不逐题追加if/regex、不提前建立昂贵向量DB。
D. 独立QA检查真实模型+真实索引+真实UI三层：是否第一段回答问题、是否使用用户新事实、候选机制是否有价值、引文是否对应原文、是否出现无依据具体数字/设备操作、阅读/多轮/切主题是否正常。Mock PASS不能代替此项；联网断线与答案科学质量FAIL分别计数。
E. 通过后才把V2接入现有CareQaPanel的可回滚本地feature flag；Production依然需要现有M0科学安全及发布授权，不可“预览效果好”就上线。
F. 另设项目执行基础设施阶段，验证WebCodex Coding Worker、Project Runner一次性自动接工程→QA→Controller、状态记录、2轮无改善停止、预算/冻结/幂等。Runner只负责执行正确任务，不会替代RAG架构修复。

## Controller 工作方式
唯一当前产品目标是一条可用的真实连续问答路径。每轮只输出：真实用户体验变化、实际输入与完整输出证据、首处失败、改了哪一层、独立QA、下一步、是否阻断。局部单测/Schema/HTTP200不等于用户验收。连续两轮同根因无改善立即Product RETHINK。不得修改其他899项左右未提交并行文件、冻结Compatibility/Gemini UI或发布到GitHub/Production。

## 权威与边界
本文不修改 .ai/ACTIVE_STAGE_CONTRACT.md 的历史结果，不使待审Care批量转为reviewed。根目录PRODUCT.md / DECISIONS.md 指向本文件，实施前必须核对 FROZEN.yaml、现行Stage和已存在的并行工作。相关证据：docs/AQUA_QA_V2_LLM_FIRST_RAG_ARCHITECTURE_RFC_2026-11-02.md；evals/aquarium-qa/M0_V2_30_REAL_QUESTIONS_QA_2026-11-02.md；evals/aquarium-qa/M0_V2_KNOWLEDGE_ADMISSION_FIRST_DIVERGENCE_2026-11-03.md；evals/aquarium-qa/M0_CARE08_CARE19_REAL_ANSWER_CLAUSE_AUDIT_AND_MEDIA_SAFETY_2026-11-03.md。
