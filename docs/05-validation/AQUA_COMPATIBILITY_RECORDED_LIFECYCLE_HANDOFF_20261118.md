# Aqua · 生命阶段已审事实接入正式混养页面 · 本地验收（2026-11-18）

**结论：P0 局部闭环 PASS——鱼缸中真实已记录的成体阶段与用户明确选择的待加入鱼苗，现能经正式混养 Domain 引擎触发同种吞食阻断，且在普通 React 页面展示已有的2条专业来源。原鱼阶段未知时，新增“资料不足”信息门禁，不推断一定存在成鱼。尚未支持持久保存新的 fry/subadult 阶段，不能宣称生命周期存储全闭环或 Production 已可发布。**

## 修改的实际文件

- `src/modules/knowledge/compatibilityKnowledge.ts`：`CompatibilityItem`新增可选 `existingBatches`（只来自真正鱼缸记录）和 `candidateLifeStage`（本次显式选择）。双向物种Pair、三鱼WholeTank以及同种已记录批次都可以把阶段交给既有 `evaluateTankCompatibility`，并按原有状态优先级合并结论。针对同种同ID的成鱼×鱼苗，建立独立阶段比较，不再被“按物种ID去重”漏掉。无硬证据则不造新的捕食断言。
- `src/services/compatibility/compatibility-missing-explanation.service.ts`：新增 `recorded_life_stage_missing`，当拟加入阶段已明确但原住同种鱼的实际阶段未记录时，标记 `insufficient_data`，将补真实鱼缸阶段信息归于用户，不错误称为科研证据不足、也不显示绿色许可。
- `src/components/CompatibilityRiskCalculator.tsx`：原住鱼从 `AquariumFish.batches` 读取 **真实持久化字段**；“本次拟加入阶段”下拉框默认为未知，有 `fry/juvenile/subadult/adult` 显式选项。既有成鱼+本次鱼苗即使只有一个物种ID也可打开正式诊断报告、显示阻断/来源。无原住年龄记录时保留资料不足。计划阶段切换鱼缸、移除物种或刷新后不默默沿用；明确提示本次阶段只用于评估。
- **写入保护**：当前 `onAddToAquarium` 仍只接受 `fishId+quantity`，不能保存临时阶段。对于选了非未知阶段的待新增物种，阻止无阶段写入并给明确提示，不伪称“已保存生命阶段”；未触碰 Supabase schema/Production。

## 真实测试结果

### 10项阶段感知正式引擎对照

脚本：`scripts/test-aqua-recorded-lifecycle-domain-stage-gate-20261118.ts`

- 已记录5尾成年孔雀鱼＋显式鱼苗：1物种同种对照、加入第二鱼及加入第三鱼，**全部 not_recommended**，触发 `conspecific_fry_predation`，2条现有 Reviewed citation；`buildCompatibilityDecisionPlan` 是 `do_not_mix`，Add Policy `block`。
- 成年+成年、成年+幼体、成年+亚成体：**不会套用只针对fry的研究**；现有证据的适用范围不外推。
- 成年＋未选择新鱼阶段：**不臆造鱼苗**。
- 原住孔雀鱼阶段未知或已有记录但缺具体batch，且拟加入鱼苗：**资料不足**，代码 `recorded_life_stage_missing`，用户动作是补实际生命阶段；不是`compatible`，也不编造成鱼捕食。
- 完全没有原住记录时仅仅选择鱼苗，不冒充原住成鱼事实。
- 物种反向排序、两鱼/三鱼对数及硬风险不被第三鱼降低。

### 真实 Chrome 4种浏览器环境

脚本：`scripts/test-aqua-lifecycle-reviewed-stage-real-react-20261118.mjs`

- 390×844 与 1440×900，各自测试 **已有成鱼批次** 和 **原住批次未知** 两组实际本地存储种子，共4套独立浏览器用户场景。
- 新鱼阶段默认`unknown`；明确选择鱼苗后已存成鱼触发“同种成鱼与鱼苗存在吞食风险/孔雀鱼成体捕食同种幼体”阻断，页面显示“**不推荐混养**”，展开依据可访问至少2条来源链接。未知原住阶段不谎称已记录成鱼，要求补充资料。
- 改选成体、改选未知均不留存鱼苗误判；刷新后已存鱼缸成体/未知字段保持原值，临时拟入阶段回到`unknown`，重新选择鱼苗可再次复现规则。没有任何入缸写入。
- 在开发生产等价的本地 Vite build 下、真实 Google Chrome 执行，不是Mock DOM或仅测字符串。

### 回归门禁

- `scripts/test-aqua-real-reviewed-pair-triple-stage-20261118.ts`：既有16组真实2/3鱼PASS、无多鱼冲突软化。
- `scripts/test-compatibility-multispecies-aggregation.ts`：134淡水、120海水三鱼聚合PASS。
- `scripts/test-aqua-compatibility-three-gap-ownership-20261118.ts`：缺口责任归因6例PASS。
- `npm run -s build:web`：PASS（原有的大bundle warning仍保留）。

## 未完成与边界

- **未更改数据库字段**：持久化 `LifeStage` 现为 `unknown|juvenile|adult`；本次 `fry/subadult` 是 *本次显式评估用临时阶段*，不是声称已写入数据库的鱼苗批次。要持久记录鱼苗/亚成体，需单独按授权的 schema/API/表单/读回迁移验收推进；当前严禁虚假“保存成功”。
- 不根据鱼种、体型、日期、数量、繁殖状态推断任何未输入的`lifeStage`；未知仍未知。
- 本轮没有 FishBase 新导入、Reviewed字段晋升、配对规则扩充或“可以混养”许可放宽。308鱼/148有效物种档案/21条已审 Pair Rule保留；原1193字段缺口与91身份HOLD没有被关闭。
- 只在本地操作，无GitHub推送/Vercel部署/Production写入；正式账户/权限与 Supabase 长期持久化尚未验收。

## 下一项

先在隔离 schema 中验证 **新增鱼苗及亚成体批次的可靠存储与刷新读回**，并与鱼缸编辑表单、正式兼容引擎联调。审核过的孔雀鱼成鱼×鱼苗事实不需要再重新检索FishBase；新增持久化模型必须先有迁移/回滚边界，再申请Production授权。
