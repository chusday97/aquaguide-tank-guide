# Aqua G3 · Merck 持续攻击透明隔板：独立条件性操作权限与真实首答验收（2026-11-19）

## 结论（不得把局部成功写成完整闭环）
- **核心单题：LOCAL PASS（一次真实端到端）**。真实本地 Ollama `qwen3.5:9b` Writer 与独立 Qwen Reviewer 对 `鱼打架怎么办` 生成来源支持的条件性选择，独立操作权限只认可 Merck 透明隔板，最终来源URL可见，产品验收 `status=pass, questionCoverage=pass, usefulNextStep=pass, issueCodes=[]`，耗时 **11,843 ms**。对应`/private/tmp/aqua-merck-after-quality-live-20261119.log`；该次结果Merck1条直接来源，Aqueon的另外一条因果主张未通过当次独立模型评审，被保留为拒绝，绝不伪造多源引用。
- **严格权限回归：PASS**：真实Writer/Reviewer输出的原文重放通过 `scripts/test-aqua-merck-conditional-divider-action-review-20261119.ts`；约12个负例涵盖造假URL/quote/fact role、独立Reviewer撤回支持、只有触发词却无完整隔板关系的quoteSpan、无关水草提问、无条件强制隔离、下药/换水/恢复混养/虚假安全承诺、短暂追逐强制隔离。`care_18`另外6条待审动作均保持pending，`noAutoPhysicalExecution=true`。
- **连续场景仍BLOCKED，绝不可发布**：相同`鱼打架怎么办`曾有一次26秒Writer timeout，说明本地模型延迟不稳定；使用真实首次答复作为对话历史的第二轮`我看到两只鱼一直追咬不停止，该怎么处理？`再次失败（15,064ms），Writer生成`专业建议是考虑使用透明隔板...`，Reviewer认为增加了未证明的专业授权，`answer_contract_invalid`且无最终用户回答；明确的短暂追逐已停止询问重新进入了已审专业检索，却因Writer写成`只有当攻击持续才建议...`的排他条件、Reviewer未通过而无法生成最终回答（5,326ms）。安全门禁没有放行，但用户体验仍不合格。
- **发布状态：本地未部署，G3整体P0 BLOCKED**。未推送GitHub/Vercel、未写Supabase/生产库、未更改FishBase/鱼类混养或原数据库架构。

## 1. 对照真实 Merck 原文（非对其它Care18动作背书）
官方 `https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish`，标题 `Providing a Home for Fish`，`Adding Fish`段落（文章2020 full review，页面2026-04更新）。完整上下文是**新鱼加入后现有鱼追逐/攻击，尤其空间与领地不足时**。短原文精确句：`If the aggression persists, the fish can be separated with a clear plastic tank divider.`。作者说的是**持续攻击时可以使用透明塑料隔板**，不是所有打架必须隔离，更不是分隔时长、药物、疗效保证、可混养许可。页面后句提及在隔板不可行且其它方法失败时可考虑移走鱼，本次**未予授权**。
- 已存在 `src/data/reviewedProfessionalIssueFacts.ts` 两项原子事实，Merck是有前提的非药物动作支持、Aqueon是拥挤增加争斗概率的因果事实。二者 `reviewed` 仅限原始excerpt及条件，不能扩充成所有care_18处理步骤。

## 2. 本次代码范围（只针对证据和操作准入，不是预制FAQ）
1. `scripts/aqua-rag-m0-merck-conditional-divider-authority.ts`新增**独立、失败关闭的条件性操作审核**：必须命中已审专业原始事实、出版社/URL/`Adding Fish`定位/原文全部精确相同；同一Writer JSON中的透明隔板建议必须含持续攻击的IF条件；同一次独立Reviewer必须对动作段给出`support=source`，并且quoteSpan包含透明塑料隔板的原始关系、scopeSpan包含对应中文动作；否认不明来源或无条件断言。通过只授予`permission=conditional_advice_only`，操作从未执行，任何额外加药、换水、移走、重排、疗程、强制立即处理都无法通过。区分用户明确持续/尚未描述/短暂或已停三个状态；短暂不被说成必须立即分隔。
2. `scripts/aqua-rag-m0-typed-runner.ts`在**已有Qwen Writer + 原文Reviewer之后**运行此独立操作门禁。只把实际模型写出且审核通过的句子接入回答并附Merck引用；保留通过的其它专业事实，删除未通过的引用；以风险判断→来源支持的条件性选择→可信原因事实（若审核通过）→一项可改变判断的追问展示。源码中的旧用药/加鱼/带电等限制仍在，不能由这个单原子审核覆盖。
3. `scripts/aqua-rag-m0-dynamic-grounded-writer.ts`补源边界：条件性非药物来源不等于当前用户已实施，不添加`暂时/立即/隔离后结果`等未证实时间与影响；独立Reviewer仍可拒绝。
4. `scripts/aqua-rag-m0-typed-runner.ts`将本地Qwen的G3三条claim Writer输出长度由950 cap到520 token，旨在减少生成时间上界，**没有撤掉Reviewer**；一次11.8秒Pass与一次26秒超时证明仍然不能视为稳定性能通过。
5. `src/data/reviewedProfessionalIssueFacts.ts`只新增短暂`追逐`的检索别名，以免短暂追逐问题漏掉Merck的**不适用条件**。它不是新的科学结论，不能因为检索命中就授予操作。`dynamicOrdinary`入口复用已审professional-unit检索作为普通中文`两条鱼...追逐...`的水族领域依据，保留旧`classifyRestrictedActionScope(question)`和药物/加鱼/电气等所有门禁。

## 3. 实际正反例与质量指标
### 已通过
- 原问题 `鱼打架怎么办`，真实Qwen Writer+独立 Reviewer，11.843秒；输出风险判断`未确认是否持续`；条件性处理`若攻击持续，可以考虑透明隔板分开` + Merck真实URL；下一步对比持续追咬和短暂追逐；引用Merck唯一已通过的原始事实；质量评价`pass/pass/pass`。
- 另一轮原问题（修改问答首段相关性前）19.023秒，Aqueon一般风险事实和Merck条件性动作均引用，说明多源链路有能力成功；但其文本在旧QA中`questionCoverage=fail`，后来改为直接对应用户问题的首句及下一步后，**通过的是源输出投影离线评分，不得冒充另一轮实时模型成功**。
- 注册证据检索：2项审过原子来源，3个无关话题没有错引，6项待审Care18动作始终未自动升级（`scripts/test-aqua-g3-reviewed-behavior-source-rag-20261119.ts`）。
### 仍失败
- 首答相同问题连续运行之一：本地Qwen Writer等待26秒后`timeout_or_abort`，未产出正式答案，不能宣称稳定首答。
- 真正两轮新观察：持续攻击已报告，Writer增加`暂时`（来源无分隔时长）或者`专业建议是考虑`这种独立Reviewer不认可的专业权威化表达，均按原规则拒绝，不把失败伪装为安全通过。
- 对比短暂追逐并已停止：早期漏召回专业unit；现已补全别名与路由，真检索命中Merck，但Writer不当扩大为`只有当...才...`，独立Reviewer拒绝，**最终用户没有完整回答**。

## 4. 下一项最小P0——不是继续调提示词
- 在来源事实的**条件适用关系**和现有操作授权之间建立稳定的结构化判定：用户确认持续、用户明确短暂/已停、尚未提供这条信息三种状态分别投影，不依赖Qwen每次写出完全相同的汉语句式。原文的动作语义仍由原子来源与独立审核核对，执行时长/物种适配/重新混养一律不得靠推断批准。
- 再次用真实独立Qwen Reviewer验证**该判定输出的实际用户答案**，同一轮输出满足操作、来源、信息增益及风险适用检查；本地React页面有真实保存/多轮路径后，才考虑正式Preview。保留未知阶段/身份门禁与药物等安全措施。
- 验收最小单位：普通首答`鱼打架怎么办`、真实用户确认持续追咬、短暂追逐已结束、另一个无关问题。必须多次稳定得到真实可见结果，不是单次成功截图；源链接可见、`Care18`其它6动作未解禁、无越权API、真实时长记录。

## 再现脚本
- `node --import tsx scripts/test-aqua-merck-conditional-divider-action-review-20261119.ts`：源/Reviewer/操作负例回放 PASS。
- `node --import tsx scripts/test-aqua-g3-reviewed-behavior-source-rag-20261119.ts`：2项源和跨主题边界 PASS。
- `AQUA_MERCK_TEST_CASE=fish_fight_unknown_context node --import tsx scripts/test-aqua-merck-real-conditional-multiturn-20261119.ts`：曾得到真实11.843秒 `quality.status=pass`，但存在26秒模型超时，重跑不能假定PASS。
- `AQUA_MERCK_TEST_CASE=fish_persistent_aggression_new_observation node --import tsx scripts/test-aqua-merck-real-conditional-multiturn-20261119.ts`：读取上次真实Qwen回答作为用户历史，15.064秒真实FAIL。
- `AQUA_MERCK_TEST_CASE=brief_chase_stopped node --import tsx scripts/test-aqua-merck-real-conditional-multiturn-20261119.ts`：真实检索+Reviewer完成，质量FAIL，未放行操作。
