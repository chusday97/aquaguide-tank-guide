# Aqua · 混养目标鱼缸与 RAG 条件—结果关系（2026-11-20）

范围：仅当前本地Aqua唯一主线，保留约1946项历史Dirty变更；本轮未清理、不提交、不推送、不部署、不进行Production写入。用户要求UI先修数据身份和资料直达，不先调外观；RAG必须逐项核验原文条件、可见结果和USER观察。

## 页面：已实施的最小逻辑修复
1. `src/components/CompatibilityRiskCalculator.tsx` 的完整组合与单候选回调均带`selectedAquarium.id`，单候选快捷操作不得越过`getTankCompatibilityAddPolicy`；切换鱼缸将通知正式页面，不能继续用旧外层active tank当作偏好物种/存储目标。
2. `src/pages/Compatibility.tsx` 和`Encyclopedia.tsx`以`requireCompatibilityTargetTank`选定精确目标ID；保存前从Repository重新读，找不到该ID直接失败而非回退第一缸或全局缸；保留现有`reviewSpeciesAdditions`危险操作审批。
3. `getCompatibilityMissingExplanation`的`missingTank`与`missingScience/missingIdentity`继续分离；仅真实缺少长度/容量→`#settings-size`，水温/水体→`#settings-parameters`。只有专业原文不足、身份HOLD、生命阶段未知等不会误导到水质设置。展示`去补充鱼缸实测资料`，结果主按钮在用户可补缺资料时先跳该任务，否则保存候选但不授权加鱼。
4. `taskRoutes.aquarium.settingsForCompatibility`在URL中保存目标tank和原`speciesIds`的returnTo；鱼缸页只在实际选中目标ID后打开正确设置面板、监听hash/search变化，不因同页跳转无反应。保存成功后`getCompatibilityReturnAfterTankSettings`仅允许同ID且明确来源的本地混养页面返回，**从不自动重新执行物种写入**；回到页面依现有Domain规则重新评估。
5. UI外观和RAG主问答服务未重构。其他导航/弹窗问题仍需后续独立验收。

## 页面：已取得的可复核证据
- `scripts/test-aqua-compat-selected-tank-and-resume-20261120.ts`：两个不同鱼缸A/B，精确ID匹配/丢失即拒绝、`tank=B`和`species`路由往返、另一鱼缸保存/站外returnTo阻断、科研缺证不能跳设置，PASS（无需网络与写入）。
- `scripts/test-aqua-compatibility-missing-tank-vs-reviewed-pair-20261118.ts`：相同已审物种，有容量缺失=insufficient_data，补有容量后=独立caution；不能把容量缺失误称空间不合格，也不能把补齐当作allow，PASS。
- 2026-11-20本地真实390px Chrome dev-server测试未通过：`/compatibility?tank=tank-B&species=...`在现有环境的localStorage fixture下没有稳定出现双缸select(`tank-choice=null`)，后续点击诊断报告超时；因此**浏览器鱼缸资料编辑→保存→同tank返回未验收**。不能据此称UI完全通畅。
- `npm run -s check:api`在150秒终止，`npm run -s build:web`在300秒仍transforming并终止；**检查未通过（超时，不是代码证实编译错误）**。不因局部测试PASS宣布可发布。

## RAG：条件—原文结果—用户可见现象逐侧验证
- `scripts/test-aqua-g3-source-condition-outcome-user-anchor-20261120.ts`从现有独立SHA专业段落读取两个真实Original Publisher来源：Aqueon细菌性乳白条件`in an established aquarium`及原文可见`Water that's turned a milky white or gray`，USER`旧鱼缸水发乳白色`；Seachem底砂粉尘条件`Dust from substrate or filter media can cloud water`，可见效果`will usually settle out of the water given a few hours`，USER`几小时粉尘沉降`。两个侧各有同源的条件、不同原文效果与USER逐字观察，并由注入的独立Reviewer四轴合同测试PASS。
- 负例：不存在的USER观察、伪造英文结果、只属背景关系、USER否定结果冒充正向证据，均拒绝。
- `test-aqua-g3-reviewed-two-alternatives-20261118.ts`验证即便两条条件来源均为真，只要未有不同结果对应关系，`reviewedBothAlternatives=false`、`completeForQuestion=false`（PARTIAL）；PASS。
- 本测试的Reviewer是**注入的确定性回执**，不是本次新获取的ModelScope独立真实科学Reviewer；`supports_not_diagnostic`只表明有原文支持某个一般关系，不表示另一原因被削弱、个体确诊、鱼缸混养许可或实物处理授权。四领域新问History2真实有效验收依旧0/4，G3/M0/Production继续BLOCKED。

## 未关闭验收
1. 给React 390与1440提供受控、可读回的两个真实**测试**鱼缸，逐步操作：选B→查看B评估→补B尺寸/水温→保存→返回原组合→重新判断→确认A数据、B数据都正确，最终写入只能属于B；复验无故意补齐情况下的HOLD。
2. 找出本地dev-server `content-bootstrap`曾HTTP500、本轮测试状态无法装载的实际日志；重跑API/Web构建，不以无日志猜根因。
3. 真正由ModelScope Writer/独立Reviewer针对两个新可能性及USER新的观察做字段级`condition/sourceOutcome/userOutcome/direction`验证、运行耗时和拒绝原因读回；未核验的反证必须`unresolved`，不得伪造`weakens`。
