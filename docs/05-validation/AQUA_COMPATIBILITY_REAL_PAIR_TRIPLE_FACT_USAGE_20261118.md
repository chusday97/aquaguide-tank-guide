# Aqua · 真实两鱼/三鱼已审事实利用与可见结果验收（2026-11-18）

**本地 P0 结论：16 组真实物种组合的已审事实 → 条件性 Domain 判断回归通过；真实 React/Chrome 揭示并定点修复了一个已审捕食范围被摘要前三条挤掉的问题。生命周期阶段从底层引擎到普通混养页面的交接仍未完成，不得宣称整个功能完成。**

## 验收输入和限制

- 使用 `fishData` 真实物种、已有 Reviewed 资料、`evaluateCompatibilityDecision` 正式规则引擎；100×45×45cm、淡水25°C的隔离测试鱼缸仅用于同条件回归，不是给用户的实际养鱼建议。
- 8组两鱼、8组三鱼；核验全部配对方向、反向顺序不变、总体结论不弱于任一高风险配对、重要规则的 Reviewed 状态和引用来源。
- 16组结果：1“已审条件下可以混养”，6“谨慎”，8“不推荐”，1“资料不足”。无新增科学事实、无新增正向入缸许可。

## 逐组实测

| 组合 | 状态 | 进入判断的已审核风险或边界 |
|---|---|---|
| 神仙鱼 × 红绿灯 | 谨慎 | `predation_scope_uncertain`、`territorial_pressure_context`；不能升成已证食红绿灯 |
| 神仙鱼 × 红绿灯 × 熊猫鼠 | 谨慎 | 同一猎物体型不确定边界保留，第三鱼不覆盖 |
| 神仙鱼 × 七彩神仙鱼 | 不推荐 | `tank_temperature_conflict`；未将中型鱼假设为极小猎物 |
| 红宝石鱼 × 红绿灯 | 不推荐 | `predation_risk`、`tank_temperature_conflict` |
| 红宝石鱼 × 孔雀鱼 × 熊猫鼠 | 不推荐 | `predation_risk`，高风险配对未被第三鱼软化 |
| 黑斑水虎 × 孔雀鱼 | 不推荐 | `predation_risk`、`species_tank_required` |
| 黑斑水虎 × 红绿灯 × 熊猫鼠 | 不推荐 | 双重捕食风险与物种缸规则均保留 |
| 刺鳅 × 孔雀鱼 | 不推荐 | `predation_risk` |
| 半月斗鱼 × 孔雀鱼 | 不推荐 | `single_housing_required` |
| 黑裙鱼 × 孔雀鱼 | 谨慎 | `fin_nipping_target_vulnerability`；非捕食风险 |
| 黑裙鱼 × 孔雀鱼 × 熊猫鼠 | 谨慎 | 同一追鳍边界保留 |
| 阿卡西短鲷 × 孔雀鱼 | 谨慎 | `ph_range_edge_overlap` |
| 阿卡西短鲷 × 红绿灯 × 熊猫鼠 | 已审条件下可以混养 | 未报告繁殖期时不能凭空激活护域风险；仅限测试条件 |
| 红草尾孔雀鱼 × 孔雀鱼 × 红绿灯 | 谨慎 | `ph_range_edge_overlap`；鱼苗证据不外推至成鱼 |
| 宝莲灯 × 白云金丝 × 熊猫鼠 | 不推荐 | `temperature_range_conflict` |
| 红绿灯 × 迷你鹦鹉鱼 × 熊猫鼠 | 资料不足 | `species_identity_unresolved`；品系身份 Hold 不允许继承基础种的安全许可 |

## 真实浏览器发现与已修复 P0

**失败证据**：神仙鱼 × 红绿灯在 Domain 已产生带 Reviewed/Citations 的 `predation_scope_uncertain`，但是混养页的前三条依据被领地、最低群体数量、空间筛查占满，已审猎物体型范围并未出现在重要结果中，造成“知识有了，用户仍看不到”的真实产品失败。

**最小修复**：`src/lib/compatibility/rule-semantics.ts` 增加 `selectVisibleCompatibilityCautions`，只对真实 Reviewed 且有引文的 `predation_scope_uncertain` 提供前三条依据的可见性兜底，替换第三个次要概要；`src/components/CompatibilityRiskCalculator.tsx` 应用该选择。绝不把不确定猎物范围升级为已证捕食、绝不修改 Domain 排名/状态/审核权限。完整规则和证据仍保留在详细依据区域。

**真实验收**：`scripts/test-aqua-real-angelfish-neon-scoped-predation-react-20261118.mjs`，本地真实 Chrome 390×844 与 1440×900 都 PASS：显示谨慎混养与来源范围提示，每端5条可追溯来源链接，入缸写入0。`scripts/test-aqua-real-reviewed-pair-triple-stage-20261118.ts` 已加入规则优先级断言，神仙鱼两鱼和三鱼都不会再把该已审来源挤出三条可见提示。Web本地构建与API类型检查通过；既有134淡水、120海水三鱼聚合测试通过，308鱼／148有效档案／21条已审 Pair Rule 不变。

## 下一真正技术 P0：生命周期交接（已证实，不能靠 FishBase 解决）

- 底层阶段敏感引擎已利用 **2条Reviewed孔雀鱼同种成鱼吞食鱼苗来源**：在已有成年批次时，候选 `fry` -> `not_recommended` 与 `conspecific_fry_predation`；成年候选不会误触发。
- 但是普通用户混养页的 `CompatibilityItem` 目前只传物种与数量，没有完整传已有鱼缸鱼苗/成鱼批次及候选生命周期信息；用户侧**尚未通过**该端到端验收。
- 下一步先做带真实已知阶段的鱼缸选择→条件推断→用户可见风险→存储恢复的隔离验收，只在信息确实记录时触发阶段规则。未明确阶段绝不能由AI猜测。
- 本批16组既有Reviewed信息均可解释其现有四态结论；**当前没有证据表明再导入FishBase字段会改变这些结论**，故不扩大新数据源。

## 复现和发布边界

```bash
node --import tsx scripts/test-aqua-real-reviewed-pair-triple-stage-20261118.ts
node scripts/test-aqua-real-angelfish-neon-scoped-predation-react-20261118.mjs
node --import tsx scripts/test-compatibility-multispecies-aggregation.ts
node --import tsx scripts/test-compatibility-coverage-scorecard.ts
npm run -s check:api
npm run -s build:web
```

证据JSON：`evaluation/product/aqua-real-reviewed-compatibility-pair-triple-stage-20261118.json`。只做本地隔离修复，无 GitHub push、Vercel 部署、Production DB 写入；1193核心字段尚未就绪、91身份Hold未关闭，G3 RAG依旧独立阻断。
