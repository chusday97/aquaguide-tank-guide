# Aqua G3 · 字段级结果关系、失效隔离与真实用户盲测（2026-11-20）

## 结论与范围
- 本地实验，无提交、推送、发布、数据库或高风险实物操作授权。原有 30 条 SHA 校验专业短段仍是现有资料，未制作问答模板或增加来源。
- 已修复两项通用程序门禁：(1) 两侧 SOURCE CONDITION 不能冒充双侧可见 OUTCOME 证明，(2) 含“其中一条、后者”的真实鱼类追问，在上一轮 USER 明确水族语境时只恢复话题路由。独立新主张 Reviewer、原文 SHA 和物理操作审批未降低。
- 新增字段诊断 `atomicAccepted` / `atomicRejectionReason`：用于**下次**现场 Reviewer 与最终程序裁决对比；不能追溯替代旧报告缺失的拒绝详情。

## 同一次 Reviewer 字段级证据（真实 ModelScope 水质首答）
原记录：`evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_WATER_20261120.json`。
USER：“水突然像薄雾，近看有小点漂浮，怎样区分悬浮颗粒与细菌引起？”
- c1 Aqueon old：Reviewer supported；用户可见目标“水突然像罩了一层薄雾”；原文结果 `turned a milky white`；原文条件 `typically caused by bacterial overgrowth`；`sourceEffectProofAdmitted=true`；最终纳入。
- c2 Aqueon new：Reviewer supported；用户现象“小点漂浮”；原文结果 `free-floating bacteria`；条件 `begin to multiply unchecked`；`sourceEffectProofAdmitted=false`，但这一指标本质仅记录通过的 **cause** 任务结果集合，并非 Reviewer 事实拒绝。
- c3 Aquarium Co-Op：Reviewer supported；用户现象“小点漂浮”；原文结果 `specks or particles`，也属于原始条件句 `If there are specks or particles in the water` 的内容；这不足以单独证明条件→另一个可见结果。最终只有 c1 纳入，颗粒侧未计来源结果对比。
- 此次正式存档未保留 c2/c3 每条最终 `auditAquaDocumentDecisions.rejected.reason`，所以**不能**声称已经证明它们各自被哪一项程序条件拒绝。原 Reviewer supported、原子 Audit 接纳以及任务对比放行是三个不同关口。

## 最小通用修复
1. `scripts/aqua-rag-m0-document-first-shadow.ts`：每侧只有在已纳入的原子事实具备四轴支持、来源内逐字条件、独立的来源可见结果、USER 结果原文锚点且严格`verifyAquaSpecificEffectProof`通过后，才记为被审核支持的对比侧。结果若只是条件的重复片段，不能计有效对比。
2. 逐侧诊断记录 `originalConditionQuote`、`originalEffectQuote`、`questionFocusQuote`、`direction=supports_not_diagnostic`。没有必要条件与实际反例，不提供 `weakens` 方向或个体确诊；药物、混养入缸及电气动作仍独立禁入。
3. `scripts/aqua-rag-m0-typed-runner.ts`：仅当真实前一轮 USER 具有明确“鱼/虾＋合缸/同缸”等水族语境、当前明示继续并以“其中一条/后者”等指代追咬行为时，恢复领域路由；拒绝无关话题和从 Assistant 文字继承鱼类上下文。
4. `scripts/test-aqua-g3-cloud-comparison-handoff-20261120.ts` 已更新：合成向量＋注入 Reviewer 仅有两条独立条件时，虽保留两条专业事实，必须 `reviewedBothAlternatives=false`、`completeForQuestion=false`、`status=partial`。过去的伪“完整 PASS”被纠正。

## 真实四领域本地 HTTP/SSE 新题 (另一组)
原始记录：`evals/aquarium-qa/AQUA_G3_FOUR_NOVEL_DOMAINS_TRUE_SSE_HISTORY2_20261120_{disease,mixing,water,care}.jsonl`。
- 疾病/歪游：首答 45.756s FAIL、追问 89.253s；后者机器 QA 曾报 PASS，但上轮无有效来源首答，不算有效 History2。
- 混养/追咬：首答 84.630s FAIL、追问 0.016s 错判“非水族养护的新话题”（**修改前的实测**）。上下文路由已通过定向回归，但尚未取得修改后同题的真 SSE 来源质量 PASS。
- 水质/滤棉粉尘：首答 21.782s FAIL、追问 54.339s FAIL；追问 Reviewer 已支持 3 条原子主张，但仍未解决真实双侧比较。
- 养护/水草旧叶透明：首答 39.632s 运行异常，无有效第二轮。
以上是 **执行覆盖**，不是通过率。首答质量通过 0/4、完整有效两轮 0/4。未以无审核模型概述计成功，也未替换为人工预制答案。

## 本轮本地回归
- `test-aqua-m0-g3-generic-elliptical-followup-domain-20261115.ts`：PASS（鱼类指代连续性、显式无关话题及 Assistant-only 身份反例）。
- `test-aqua-g3-cloud-comparison-handoff-20261120.ts`：PASS（两来源仅有条件但无不同结果，必须 PARTIAL，Writer1＋原子Reviewer1，合成向量仅合同测试）。
- `test-aqua-g3-task-relevance-multi-source-not-enough-20261118.ts`：PASS。
- `test-aqua-g3-source-outcome-focus-20261118.ts`：PASS。
- `npm run -s check:api` 与涉及文件 `git diff --check`：同一 `set -e` 作业退出码 0。
- 尚缺修改后的真独立 Reviewer 对两种原因的结果方向/用户第二轮变化审核、用户可见有效下一步、全四域真实稳定历史连续验收及正式 React 浏览器检查；G3/M0/Production 继续 BLOCKED。
