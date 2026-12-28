# Aqua G3 · 专业来源适用性与真实首答诊断（2026-11-20）

## 产品结论
- 百炼真实混合检索在既有专业原文四域金标16题中，15个有明确原文候选的题 Top-5 召回15/15；这是既有来源对应检索成绩，**不等于审核来源适用性/对比结果或用户首答已通过**。
- 新问题：「我刚洗完过滤棉，鱼缸的水就像兑了牛奶一样发白，但鱼没有浮头。怎么判断是滤材碎屑还是细菌性浑浊？」
- 第一轮正式本地 G3 E2E 测试：1.9秒，但 `source_first_question_answered_without_model` 旧路径拦截；Writer 0 / Reviewer 0，生成无关的过滤桶出水观察，PRODUCT FAIL。
- 字段级定位：`isDescriptiveAnimalSymptomQuestion` 旧逻辑跨从句借用了 WATER 的“发白”与被明确否定的“鱼没有浮头”，把水质问题误判为阳性鱼病表现，令 `dynamicOrdinary=false`，触发旧 source-first 假正确回复。
- 已按 **每个正面迹象的局部主语＋否定范围** 修复通用路由，不制作白水模板。新增20项正反回归，水质变化和鱼明确未报告的临床症状不相混；真阳性鱼鳃／身体症状仍进入专业门禁。
- 修复路由后真实 E2E：百炼合法原文 → ModelScope `Qwen/Qwen3.5-35B-A3B` Writer→独立Reviewer；首次约61.1秒，Writer2次/Reviewer1次；3个因果/观察主张4轴审核通过，但比较任务被标other，最终误把“鱼没有浮头”当主要待解释结果，PRODUCT FAIL/PARTIAL。
- 仅本地百炼混合canary：已获独立审核的3个主张不因任务尚不完整而发起无价值的第二Writer；任务识别将“怎么判断 A 还是 B”归类 `distinguish`；缺口展示优先真实异常水体变化，不把否定的其他症状当主结果。不改变 Reviewer 四轴、原文引用、药物/电气或混养权限。
- 修复后同题真实 E2E：45.51秒，**Writer1＋独立Reviewer1**（分别约18.3秒、11.3秒），检索3篇真实专业来源，3条主张均有独立四轴通过；`taskQuality.intent=distinguish`，缺口聚焦“鱼缸的水就像兑了牛奶一样发白”，新增安全只读观察被接纳。
- **仍是 PARTIAL / PRODUCT FAIL**：3条科学事实分别来自已核专业原文，但 `sourceEffectProofAdmitted=false`，尚缺充分的 Reviewer 可核验比较结论、两个备选方向的独立条件/结果证明；不能强行拼接成个体诊断，也不能仅凭两个来源计任务完整。
- 旧 `scripts/test-aqua-m0-g3-first-answer-evidence-task-20261115.ts` 的“/一般规律/”断言与现行展示“/一般来说/”不一致，本轮该旧测试FAIL，非科学审核拒绝，不应为了过测试降低任何证明。新增路由20项正反、两源不等于比较完成、效果维度阻断、混合检索Writer→Reviewer合同 PASS；本轮 `npm run -s check:api` PASS。
- 本轮未提交/推送/部署，未动正式API、UI、数据库、OAuth、Runner、n8n V5/generation14 或现有知识库的事实权限。

## 下一项 P0（唯一）
1. **来源适用性字段级诊断**：取同一次 Writer claim /独立 Reviewer `questionFocusQuote`、`originalEffectQuote`、`sourceEffectProofAdmitted` 的具体断点；不靠增加prompt或放宽四轴。
2. **一次性可审核的区分关系**：现有原文分别支持哪种条件、什么用户可见结果，能否在已核条件下支持区分；来源只能支持一般可能性时明确 PARTIAL 或 SOURCE_GAP，不假装个体已确诊。
3. **自然盲测和 History2**：不依照现有原文撰题，至少疾病、混养、水质、养护各一题，用户提供新观察后检验 Writer、Reviewer 和最终展示；记录每题完整耗时与模型调用。
4. Production/正式入口发布继续 BLOCKED，只有完成独立证据适用性与真用户首答验收才讨论推广。

## 回归命令
```bash
node --import tsx scripts/test-aqua-g3-crossdomain-negated-signs-and-plant-g1-20261119.ts
node --import tsx scripts/test-aqua-g3-task-relevance-multi-source-not-enough-20261118.ts
node --import tsx scripts/test-aqua-g3-source-outcome-focus-20261118.ts
node --import tsx scripts/test-aqua-g3-fourdomain-hybrid-authority-20261120.ts
npm run -s check:api
```
