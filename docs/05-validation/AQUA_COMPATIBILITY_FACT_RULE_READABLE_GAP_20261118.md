# Aqua 混养 · 已审事实 → 条件推断 → 可读结果：缺口归因 P0 验收

日期：2026-11-18　环境：Aqua 本地，仅 Presentation。状态：**局部产品体验修复 PASS；全面科学覆盖与 Production 仍 BLOCKED**。

## 目标与真实问题

在不改已有确定性 Domain Rules、不扩大“可以混养”许可、不为任意组合添加预制结论的前提下，解决前台混养诊断的误归因。

真实问题：`CompatibilityRiskCalculator.calculateRisk` 原先在 `insufficient_data` 时把“没有整份已审物种 Profile”解释为“物种专业资料缺失”。这错误忽略了独立已审核心字段组合可作为 Domain 条件性推断的事实。另 `getActionHints` 固定要求“先核实物种或商业品系身份”，导致仅缺鱼缸尺寸的用户也被要求替系统查物种身份，不能完成真实用户任务。

## 本次本地最小修改

1. 新增 **纯展示解释器**：`src/services/compatibility/compatibility-missing-explanation.service.ts`。只读取 Canonical `status + missingData[].code`，分成：`identity`、`tank_input`、`science_evidence`；未知 code 默认归 Aqua 科学补证，不当成用户应填表。严格不改 `status`、`addPolicy`、reviewed 证据、Domain Ruler、Stocking Gate。
2. 修改 `src/components/CompatibilityRiskCalculator.tsx`：结果摘要、诊断机制、行动步骤改为真实缺口归因。仅有 `tank_volume_missing` 时明确“用户填写鱼缸长宽高”，不再自动把无整份档案误判成专业未审；同时缺身份、专业证据及实测条件时分别显示“你需要补充 / Aqua 负责核验”，避免“你要自己找论文”的错误任务归属。保持原 Gemini 页面版式与颜色、已审规则引用、四态与入缸权限。
3. 新增 `scripts/test-aqua-compatibility-three-gap-ownership-20261118.ts` 纯函数 6 组正反合同；扩充既有 `scripts/test-aqua-compat-unknown-tank-react-two-viewports-20261118.mjs` 在真实 DOM 直接断言缺尺寸提示、不得错误要求核实物种身份或显示系统还需核验。

## 可追溯验收

- `node --import tsx scripts/test-aqua-compatibility-three-gap-ownership-20261118.ts`：**6/6 PASS**，覆盖用户尺寸、身份 Hold、专业审查缺口、混合缺口、未知代码 Fail Closed、非不足状态不展示假缺口。
- `node --import tsx scripts/test-aqua-compatibility-missing-tank-vs-reviewed-pair-20261118.ts`：**PASS**。已审阿卡西短鲷 × 孔雀鱼，缺尺寸 `insufficient_data + tank_volume_missing`；补齐真实60×30×35cm等受控参数后 `caution`，群体与pH交界风险不丢失，不新增允许入缸。
- `scripts/test-aqua-compatibility-missing-profile-all-entrypoints-20261118.ts`：**PASS**；仅有已审字段而无完整 Profile 的四个样本不被误取消，身份/硬缺口的两个样本仍 Fail Closed。
- `scripts/test-compatibility-real-pairs-and-triples-20261117.ts`：**PASS**；既有两/三物种判定不改变。
- `scripts/test-compatibility-multispecies-aggregation.ts`：**PASS**，既有134淡水与120海水三物种聚合及重排序安全测试不变。
- `scripts/test-compatibility-coverage-scorecard.ts`：**PASS**，308鱼、148运行时有效档案、21已审 Pair Rules，知识覆盖仍 `limited`。
- `npm run -s check:api` / `npm run -s build:web`：**PASS**；仅存在先前就有的构建包体积 warning。
- **真 Google Chrome**：本地 React 390×844 和 1440×900，完整搜索孔雀鱼→混养报告：均 **PASS**。真实页面看到“你需要补充：填写实际鱼缸长、宽、高（cm）”，未误提示核实品系/资料；真实资料链接5条可点、未显示虚构60L/20%负荷、未向假鱼缸写入任何新物种。

## 没有宣称完成的事项

- **没有新增 308 物种之外的科学事实，也没有补齐 1193 个未就绪字段、91 Identity HOLD、鱼×虾跨领域科学证据或新增任何已审 Pair Rule。**
- 已审核单物种字段的条件性 Domain 风险推断在本地已有，本次仅修复其被展示层错误归因的问题；不能将 `compatible` 当作现实鱼缸绝对安全。
- Production 账户、Supabase 持久保存/刷新与正式授权仍未完成；G3 Ask Aqua RAG独立主线仍BLOCKED。
- 没有 GitHub push、Vercel部署、数据库写入或批量调用模型与外部资料库。

## 下一真实 P0

保持本次解释层局部 PASS，下一批应以真实两/三鱼组合为单位，验收“能推断→有条件风险/明确缺口→用户正确理解”，优先查是否存在**已审事实却被错误消音**的情况，并在决策影响明确时才补FishBase专业字段。对仍需源证的品系/生命阶段风险由Aqua自己补证；用户仅需输入自己知道的鱼缸实测事实。完成真实鱼缸保存/刷新和发布门禁验收后才考虑上线。
