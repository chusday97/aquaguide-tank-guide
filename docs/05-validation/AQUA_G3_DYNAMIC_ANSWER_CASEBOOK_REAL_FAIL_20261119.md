# Aqua · G3 真实失败溯源与专业问答结构样例 · 2026-11-19

状态：**真实首答仍 BLOCKED；通用动态编辑结构接线与失败状态展示 LOCAL PASS**。不允许把新的提示词、模拟回答或有URL的普通背景材料当作审核通过的科学事实。

## 一、可重复的真实失败
向本机正在运行的 3135 SSE 发送 `鱼打架怎么办`（2026-11-19）；事件记录 `/private/tmp/aqua-fishfight-prechange-20261119.sse`：`knowledge_summary.matchedCount=0,answerableFromKnowledge=false`，最终`answerMode=null,sources=[]`；终审`qualityGate.status=fail,questionCoverage=fail,usefulNextStep=review`，`issueCodes=question_not_answered,next_step_relevance_needs_review`。可见回答仅未核领地/个性假设加观察，未解决用户“怎么办”。
原因分层：`care_18` 现存于 `src/data/latestCareGuideCatalog.ts` “两只鱼疯狂打架追咬、咬烂鱼鳞”但 `retrieval.index.ts` 对Guide summary `reviewStatus=pending`，不能冒充已审专业证据。311? 不涉及数据库；不可改 pending 为 reviewed。另一方面本地 `scripts/aqua-rag-m0-typed-runner.ts` 的无来源路径已显式允许`PARTIAL`并`productTaskComplete:false`，然而前台完成时间线原来仍显示绿色✓。

## 二、真实外部专业范例（只作编辑学习或待进一步原文/许可/适用条件审核，不自动导入）
1. Merck Veterinary Manual《Providing a Home for Fish》https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish 的 “Adding Fish”：说明新鱼可能遭遇老住户的攻击，背景是已有领地与空间；持续攻击时可考虑隔板或移出个体。优秀之处是行为风险→条件→可操作决策，但实际 Aqua 行为仍必须通过其独立操作权限审批，不直接复制这段形成固定答案。
2. Aqueon《Ultimate Fishkeeping Guide / Fish Compatibility》https://www.aqueon.com/ultimate-fishkeeping-guide ：分开的影响因子为体型、品种、数量、性别与繁殖；特别强调繁殖防御可能改变平时行为。优秀之处是按已知物种与生命阶段缩小问题，而不是“某只鱼一定因为性格不好”。物种未确认时不得外推个体。
3. Practical Fishkeeping 《What can I do about this aggressive Angel?》https://www.practicalfishkeeping.co.uk/fishkeeping-answers/what-can-i-do-about-this-aggressive-angel/ ：读者具体神仙鱼场景，分析成熟/领地/入缸变化，再讨论适用的空间与饲养策略；优秀之处是场景条件与选择的因果联系，不能把神仙鱼处理方案泛化所有鱼。
4. Aquatic Arts《Community Aquariums: How Do I Know if a New Fish Will Fit My Community Aquarium?》https://aquaticarts.com/pages/guides/aquarium-care-community-aquariums-how-do-i-know-if-a-new-fish-will-fit-my-community-aquarium ：清楚区分短暂追逐、持续追赶、伤口、不能进食和长期躲藏。优秀之处是可观察行为与实际风险层级一一对应；这一来源亦需独立核验后才授予Aqua专业主张和操作权限。
Reddit 类真实求助用来设计语言、追问、用户关切覆盖；不能被当作专业科学事实审核证据。

## 三、三类“回答形状”，而非三份题目预制答案
### A. 怎么办 · 风险决策型
- 第一段：现在应先作什么风险判断？仅当用户真说出持续追咬、受伤、无法进食等现象且相关专业关系有来源/授权时给与其对应的可执行保护建议；否则仅以条件句、低风险信息提供。
- 第二段：来源支持的两种有区分价值的情况，例如短暂同缸冲突与持续伤害，新鱼后变化与繁殖期护域；不按未经核查的发生概率排序。
- 第三段：一个真正改变风险等级的可见问题。绝不让“继续观察有没有打架”成为唯一结论。
### B. 为什么 · 条件因果型
- 先给“哪项有原文支持的可能机制 + 在什么条件下”，再说明什么实际报告支持/削弱这个解释；未核鱼种和时间线不能当成用户事实。没有源证也不能用术语排比凑三个猜想。
### C. 怎么区分 · 信息增益型
- 分别讲两个用户能看见的结果以及方向性判断，例如短暂追逐与持续攻击；若两个结果无法得到有证据的不同解释，则不得编造“如果A证明B”，应标记部分未解决并请求系统继续补证。
以上结构统一保存在 `scripts/aqua-rag-m0-dynamic-answer-structure.ts`，由现有模型根据问题类型+真实检索证据动态填充；已接到有来源的G3动态Writer和无来源Qwen通用Fallback。不是 `question => fixed answer` 映射。任何从来源之外生成的确切机制、疾病判断和实体操作仍受独立Reviewer拦截。

## 四、真实模型与产品门禁
本地Qwen3.5:9b在新结构下生成了更贴题的“鱼打架怎么办”草稿，但自行提出“立即隔离”等未经本轮源证与程序审核的操作，既有`auditAquaGeneralFallback`正确拒绝；4项拒绝：`empty_explanation_requires_bounded_answer_and_readonly_check`、`unauthorized_physical_intervention`、`unsupported_clinical_inference_or_reassurance`、`unsupported_source_free_causal_or_safety_inference`。**这不是首答改善PASS，不能放宽审核！**
另修复`CareQaExecutionTimeline`：原先将“服务端处理完”一律打绿色✓；新增`taskPassed`投影，由质量门禁传入，FAIL时显示“核对流程已结束，但回答未完成”与非绿色感叹号。`scripts/test-aqua-g3-incomplete-answer-timeline-20261119.ts`实际React SSR对正反结果PASS；原统计时长21.0秒仍显示；前端Web build PASS、既有答案展示与状态决策用例PASS。
已有历史测试 `test-aqua-g3-no-source-first-answer-visible-20261117.ts` 仍有词句断言不匹配，原因是其预期旧文案，实际无源回退已改为 `PARTIAL · 证据不足`。此旧用例FAIL不可作为新模板回归结果；本次未改测试来美化PASS。

## 五、唯一正确下一项工程P0
- 不再增加鱼打架专用答案或更多模板。对`care_18`已有指南的**各条来源事实**进行原文来源/条件/对象/证据关系核验，跟现有来源身份、Reviewer与操作权限字段对齐，保证能动态回答“何时立即保护、何时短时观察、先核对哪项”。
- 再次对同一问题跑正式3135 SSE，必须见到相关可直接支持的源证、准确第一句、不同后果的风险分流、可被审核的实际操作、来源展示、质量门禁 PASS、耗时记录。随机挑另两种全新问题验收通用性和追问，不能只修`鱼打架`字符串。
- 客户端不再假装“已审绿色成功”；只有来源与质量同时通过方可关闭G3。无Push/Deploy/Production DB写入。
