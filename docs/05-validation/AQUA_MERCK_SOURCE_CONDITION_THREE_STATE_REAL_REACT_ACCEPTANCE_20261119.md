# Aqua · 已审核来源条件驱动的三状态混养冲突答复：本地完整验收（2026-11-19）

## 结论与范围
- **本地 Aqua G3 这一条专业来源条件性行为答复子链：PASS**。运行门禁：已审 Merck 原始来源与条件精确匹配 → 仅用真实 USER 观察确定 `unknown / persistent / brief_or_stopped` → 用审过的中文原子事实与用户状态形成实际可见答案 → **独立 Qwen3.5:9b Reviewer**核验最终整段答案是否虚构观察、扩大英文来源条件或增加操作 → 程序二次复查来源身份、原句、当前用户信息与 QA 质量 → SSE/React 展示。
- **本地真实 3 轮 × 3 状态 = 9/9 严格通过**；另用 **真实 Chrome + React + 本地 SSE 390px/1440px 共 6/6 正式交互**通过（每视口三轮并保留 history=0/2/4）。两组验证不是把 HTTP200 等同于产品 PASS：所有测试还断言真实 Reviewer PASS、问题覆盖 PASS、下一步 PASS、Merck 可点击来源、实际操作未放行、浏览器无 alert、无伪造 userState。
- **不可误称整个 G3 RAG 已完成或发布上线**：这是 `scripts/aqua-rag-m0-typed-runner.ts` 的本地 opt-in source-conditioned 路径、通过隔离 Preview bridge 接入实际 React。现有 Aqua 正式生产 API 及云端数据、其它无来源/鱼病/水草/设备领域，不属于本次验收。没有部署 GitHub/Vercel、没有 Supabase 迁移/生产写入。
- 该结果 supersedes 历史报告 `AQUA_MERCK_CONDITIONAL_DIVIDER_ACTION_REVIEW_REAL_FIRST_ANSWER_20261119.md` 中“此三状态子链不稳定”的**旧状态**；旧日志作为已修失败基线保留，不删除。

## 科学内容与条件限制
- publisher = Merck Veterinary Manual；标题 `Providing a Home for Fish`；段落 `Adding Fish`；链接 `https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish`。
- 原文已审核事实的 IF→选择关系：`If the aggression persists, the fish can be separated with a clear plastic tank divider.`；在程序里按 exact `sourceId, factId, publisher, URL, condition, actionScope, originalQuote, source-bounded Chinese fact` 联合核对。只允许条件性**透明塑料隔板分隔的资讯/建议**，**不是**立即安装、必须分隔、操作已执行，也不代表鱼种和空间适用或许可重新混养。
- `src/data/reviewedProfessionalIssueFacts.ts` 已审 Merck 原子事实保留原文。Aqueon 已审核的拥挤风险事实没有因本次 Merck 条件审核被伪造为同时获批；本窄子链仅引用 Merck 正式证据。
- 现有 `care_18` **其余6个待审操作继续 HOLD**；药物、换水、移走鱼、带电设备、加鱼/混养、推断分隔时长和保证效果继续没有许可。
- 程序只信任用户自己这一轮以及之前用户真实说过的话；上一轮助理文本不证明状态。最新补充“已停止”应覆盖旧的“持续追咬”；没有状态报告始终为 unknown。

## 三种不同的可见决策
1. `unknown`：没有用户已确认持续追咬的事实；不直接要求隔离，展示 Merck 的 IF 条件，先区分持续还是短暂。
2. `persistent`：用户确实说持续追咬；说明它符合**来源提出这一可选动作的条件前提**，仍需核对鱼种、鱼缸空间是否适用；只显示“可以考虑透明塑料隔板”的已审范围，不宣称必须立即处理。
3. `brief_or_stopped`：用户报告短暂或已经停止；强调不能仅因这次事件把用户所问的“马上隔离”当成必须操作；展示来源条件，但不把该状态当已触发操作许可。保留再次持续追咬的后续观察。

## 本次代码变化
- `scripts/aqua-rag-m0-reviewed-condition-runtime.ts`：独立来源条件三状态判断、合法来源与原文事实投影、实际答案的独立 Reviewer 契约、程序重验与 fail-closed；无网页写入/数据库动作。
- `scripts/aqua-rag-m0-merck-conditional-divider-authority.ts`：现有严格 Merck 来源身份核验仅导出供程序复用；原来的 Reviewer 专项权限检查及其回归保留。
- `scripts/aqua-rag-m0-typed-runner.ts`：在已审专业来源检索成功、其它药物/电气/加鱼高风险门禁已通过后，使用上述三状态程序投影，并**单独实际调用本地Qwen作为独立 Reviewer审核用户可见全文**。Reviewer未通过、源身份变更、用户前提不匹配、最终产品QA不通过时不显示，返回 `answer_contract_invalid`。真实可见回答保留 Merck `[S1]`。
- `src/components/care/care-answer-presentation.ts` 与 `CareAnswerView.tsx`：修复通用答案解析器丢掉 `可考虑的条件性处理/资料适用条件/来源边界` 的展示错误。审过的条件和原文引用现在不靠展开参考资料，也可在核心判断下直接看到，出处限制单独清晰可见；没有渲染虚构操作按钮。
- 本次没有继续向通用 Writer 增加鱼打架专用提示词，没有改动科学原子事实或批量放宽 Review。

## 可重现实证
- `node --import tsx scripts/test-aqua-merck-reviewed-condition-three-state-20261119.ts`：9 个状态及矛盾/最新补充反例 + 11 个独立 Reviewer、来源身份篡改/无关领域负例 PASS。
- `node --import tsx scripts/test-aqua-merck-conditional-divider-action-review-20261119.ts`：原有实际Writer/Reviewer记录正例及12类禁止动作负例 PASS。
- `node --import tsx scripts/test-aqua-g3-reviewed-behavior-source-rag-20261119.ts`：2个已审原子来源、3个无关主题阻断、6个待审care_18动作保持HOLD。
- `AQUA_MERCK_STRICT_ACCEPTANCE=1 node --import tsx scripts/test-aqua-merck-real-conditional-multiturn-20261119.ts`：连续3轮状态，对每轮真实返回/实际来源/状态/原Qwen独立 Reviewer/产品 QA/FALSE physical execution做断言；**连跑3次9/9 PASS**。三次耗时ms分别 `[2153,1987,2091]`、`[2011,1998,2063]`、`[2026,1975,2073]`。诊断日志：`/private/tmp/aqua-merck-reviewed-three-state-strict-3runs-20261119.log`。
- `node --import tsx scripts/test-aqua-merck-care-answer-presentation-20261119.ts`：三种状态源事实、边界/步骤在UI解析后均存在，通用非相关问题没有意外条件区块。
- `node --import tsx scripts/test-aqua-merck-real-react-conditional-20261119.ts`：**Chrome 真 React/真实按钮/真实SSE/真实Qwen Reviewer、390px/1440px × 3轮 = 6/6 PASS**。逐轮检测HTTP200、history 0/2/4、Merck真实引用链接、独立Reviewer/QA两层通过、无弹窗错误、主答内条件区块`data-care-answer-source-condition`可见并包含“攻击持续→透明隔板”，来源边界可见。原始实证：`/private/tmp/aqua-merck-real-react-visible-proof-20261119.log`，浏览器六轮耗时ms `[2911,2352,2535,2673,2265,2453]`。
- `npm run -s check:api` PASS；`npm run -s build:web` PASS (10.74s，有旧版bundle>500kb警告但非编译错误)。
- 既有混养回归未变化：`compatibilityEligibleSpecies=308`, `runtimeEffectiveSpeciesProfiles=148`, `reviewedPairRules=21`，来自真实`scripts/test-compatibility-coverage-scorecard.ts`。

## 尚未覆盖（不得据此自动发布）
- 这是**本地隔离Runner与Preview桥**，不是将这条逻辑部署到实际 Production API。需另做正式应用API真实用户会话+安全负例回归与受保护预览，且发布必须独立授权。
- 三状态仅用 Merck 已审的一条持续攻击可选动作；不能代表所有攻击原因、所有鱼种/阶段或自动兼容性判定，不能据此关闭整条广义G3 RAG。
- 若未来用户仅回复“现在停了”而完全不提鱼，当前生产路由可能不进入本限定来源分支；需用真实同缸历史及独立推断门禁另验，不能悄悄把之前助手文本当用户证据。
- 扩展其它养护操作必须再次审查原始Publisher事实与权限，不允许复制此条PASS到其它步骤。
