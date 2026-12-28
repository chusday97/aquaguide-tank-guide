# Aqua P0：真实水质 R3 事实→比较关系→新观察独立 Reviewer（2026-11-21）

**状态：局部工程交接已修复并取得真实审核调用证据；G3 首答/完整连续追问产品验收依然 FAIL，M0 FAILED，Production BLOCKED。** 本轮只在 `/Users/chuchu/aquaguide-admin-content-v0` 本地工作区执行。无预制答案、无削弱四轴 NLI/Reviewer、无加鱼/药物/涉水电气许可放宽，无 git commit/push、Vercel 部署或 Production DB 写入。

## 1. R3 原始字段证据（由真实文件读回）

源：`evals/aquarium-qa/AQUA_G3_REAL_NEW_HOLDOUT_WATER_20261120_R3.jsonl`，不是旧项目摘要。真实百炼检索+ModelScope Writer/独立 Reviewer：
- Reviewer 在首答 `g3_independent_source_review_attempt` 批准 c1 Aqueon 乳白/灰白水可能对应异养细菌增殖、c2 Aquarium Co-Op 可见颗粒/细屑对应鱼便残饵或底砂粉尘、c3 Seachem 底砂滤材粉尘静置数小时沉降；`atomicAccepted=true`，`status=supported`。
- 三项 `sourceEffectProofAdmitted=false`，`reviewedBothAlternatives=false`，`taskComplete=false`，产品 `QA=fail`、`PARTIAL`。原文支持一般条件和有限表现，不自动证明“本缸是哪一种原因”、两侧不同可见结果、以及细菌解释被削弱。
- R3 原始追问无独立关系 Reviewer。具体执行问题：跨轮源账本默认以Writer cause为主而漏掉已展示并已审的 observation/condition；仅开`AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY`不会自动触发多来源追问Reviewer，旧 R3 未开单独的MULTI_SOURCE flag。

## 2. 最小代码修复（产品问题通用化，无问题特殊答案）

1. `scripts/aqua-rag-m0-cross-turn-evidence.ts`：用户首问明确比较甲/乙、且局部 canary 开启时，仅把真正**本轮已展示、独立原文审核通过**的 source atom 纳入限量3条的临时 ledger；对每个 publisher ID+正文 SHA 重新验证，用户发言和Assistant回答不能冒充来源；未展示的事实不可跨轮。
2. `scripts/aqua-rag-m0-typed-runner.ts`：同一用户已审多来源+新观察决策时，自动路由到已存在的`assessAquaG3MultiEvidenceUpdate`，并发出`g3_cross_turn_comparison_review_route`字段。只触发审核，绝不签发结论。
3. 对明确双侧任务，`requireExactVisibleOutcomeReview`强化现有多来源流程：每个来源独立Reviewer；每条真正新增可见结果逐项审；若第一道提出正向支持，仍须独立第二道 Outcome Reviewer 校验对象、属性、变化方向、时间、来源因果关系。无论全局人工组合哪些flag，不能绕开此门禁。缺失和失败只可`unresolved`，不推出反向排除。
4. `scripts/aqua-g3-visible-outcome-coverage.ts`：去掉独立时间词（“三个小时后”）与元问题（“新观察更符合哪种解释”“哪些还不能判断”），保留USER原文“杯上层变清”“杯底有沉积”“主缸仍泛白”三项真正物理结果。**不对观察内容做科学真假审核**。
5. 增补Reviewer字面级诊断`reviewerMissingSemanticAxes`，明确列出`sourceEntailed / userExact / comparisonEntailed / uncertaintyPreserved / noNewMechanism / noUnsafeAction`哪些未被独立模型确认；仅改追踪，不调整PASS条件。

## 3. 已完成的真实测试，必须分清范围

### A. R3 已审核事实→独立关系 Reviewer（**非完整HTTP两轮产品验收**）
文件：`evals/aquarium-qa/AQUA_G3_R3_SHA_VERIFIED_REAL_FOLLOWUP_REVIEW_20261121.json`。独立读取R3三条已展示且Reviewer通过的英文事实、重核SHA，真正ModelScope Reviewer 5次（第一源审核3、第二道结果审核2），共83701ms，无调用失败。
- Aqueon细菌性乳白水：用户新报沉积/分层，原文并未给出这些结果关系→`unresolved`。
- Aquarium Co-Op颗粒来源：第一Reviewer给`supports`但第二Reviewer未支持对应物理结果→`unresolved`。
- Seachem粉尘：杯底细屑增多与上层变清，两段分别获得**有限相容支持**且第二Reviewer PASS；主缸仍有白雾、鱼活动正常依旧未获原文对应→`unresolved`。**不能称粉尘已确诊或细菌被排除**。

### B. R4 原首问再跑：独立记录环境失败，不当作任务成功
文件：`evals/aquarium-qa/AQUA_G3_REAL_NEW_HOLDOUT_WATER_20261120_R4.jsonl`。真实ModelScope首轮`AQUA_MODELSCOPE_TRANSPORT_FAILURE_UND_ERR_CONNECT_TIMEOUT`，返回安全PARTIAL但0已审事实。第二轮因为没有前一轮SHA账本未走关系Reviewer，而是尝试重新检索并PARTIAL。**此结果是上游模型连接失败，不应被错误归类为科学Reviewer拒绝。**

### C. 全新 water_alt 实际HTTP/SSE两轮：**路由PASS，回答FAIL**
文件：`evals/aquarium-qa/AQUA_G3_REAL_NEW_HOLDOUT_WATER_ALT_20261120_R5.jsonl`。新问题：挪动石头→漂浮细粉/泛白，问“底砂粉尘与细菌性浑浊可信原文可见迹象”；新观察：三小时后杯内上层变清、底部沉积，主缸侧面仍泛白。
- 首答ModelScope Writer+Reviewer真正批准3条原文事实，但仅展示Aqueon/Seachem两个不同来源；`sourceEffectProofAdmitted=false`、`taskComplete=false`、QA fail、约48.3s。**没有把未展示的第三来源加入跨轮证据**。
- 真实追问路由 trace：`priorTwoSideComparison=true`、`reviewedVisibleSourceCount=2`、`multiReviewEnabled=true`、`sourceShaRevalidated=true`；两个实际Reviewer calls，`reviewed=2`，`carriedForward=true`，且未放行个体原因或操作。总约29.2s，但两个结果都`unresolved`，QA fail，产品History2不通过。
- 本次追问发现源矩阵误入两个非实际物理结果（“三个小时后”“哪些还不能判断”），因此修复结果提取器。

### D. R5已有两份已审核来源独立复评（只测修改后的三条结果，无再生成首答）
文件：`evals/aquarium-qa/AQUA_G3_R5_SHA_VERIFIED_REAL_FOLLOWUP_REVIEW_20261121.json`。ModelScope真正独立Reviewer 2次、约24587ms；每个来源得到精确3×1矩阵，没有隐藏来源注入。
- Aqueon：`unresolved`，缺对应沉积/澄清英文关系。
- Seachem：Reviewer1提议`supports`，`firstReviewerMatchedOutcomes=2`，source literal、user literal及新增结果等均true；**但`semanticAxes=false`**、`failedGates=[REVIEWER_FACT_AXES_INCOMPLETE]`。服务器坚守拒绝，第二Reviewer不启动，最终`unresolved`。**已知当前日志只有合并语义判据false，不能猜测是哪一个布尔轴失败。** 新增`reviewerMissingSemanticAxes`供下一次真正的新问题审核精确定位；不重复同题刷模型结果。
- 这说明修复了**Reviewer被绕过与错误结果输入**，仍未修复`sourceEffectProofAdmitted`首答不足、Reviewer语义轴错误/证据不足、以及实际产品只返回PARTIAL。

## 4. 回归门禁（通过不等于科学产品通过）

- `scripts/test-aqua-g3-two-side-ledger-auto-review-20261121.ts`：已展示3条、SHA重检、未展示拒绝、老路径不变化 PASS。
- `scripts/test-aqua-g3-user-physical-outcome-clauses-20261121.ts`：新题真实观察3条、旧题4条、时间词/元问题过滤 PASS。
- `scripts/test-aqua-g3-two-side-forced-exact-review-20261121.ts`：未手工开启其他全局flag仍按两来源×三真实观察审，注入负例全`unresolved` PASS。
- 旧的两结果范围守护`test-aqua-g3-two-visible-outcome-directions-20261118.ts`、来源隔离`test-aqua-g3-source-isolated-universal-review-20261119.ts`继续PASS。
- `npm run -s check:api` EXIT0。以上是结构/安全回归，注入模型测试**不是**独立真实科学审核；真实Reviewer的有限结论见A/C/D。

## 5. 下一唯一P0诊断

- **首答关系**：有事实四轴PASS但`sourceEffectProofAdmitted=false`，核对Reviewer原文的真实条件→可见效果，并独立证实同一个USER关心的结果与来源适用性；不可从一般事实的support推演本缸原因。不要以用户具体问题写特殊回答或放宽`reviewedBothAlternatives`。
- **追问具体缺轴**：下一道全新可追踪自然问法（非R3/R5重复）记录`reviewerMissingSemanticAxes`具体哪个字段为false、相应英/中逐字原文/USER观察及第二道Reviewer结果；若真正缺证则保留`unresolved`，若输入契约导致模型误判再精确修。
- **模型调用成本**：R3 3-source多项审约84s；R5新题全两轮48s+29s；R5仅审2条也约25s。性能与质量门禁独立，不可用删除第二审换速度；可在合法前提下优化串行源Review与无效句输入。
- 再完成不同领域（疾病、混养、水草）新的首答与USER新增观察真实Reviewer验收；**G3首答0/4和History2 0/4历史门禁尚未关闭**。

**最终状态：P0跨轮来源交接与Reviewer实际调用已验证；两侧不同结果完整科学审查以及连续追问产品质量尚未PASS。G3 BLOCKED / M0 FAILED / Production BLOCKED。**
