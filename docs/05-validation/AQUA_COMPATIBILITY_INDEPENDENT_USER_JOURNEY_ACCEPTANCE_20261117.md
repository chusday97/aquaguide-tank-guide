# Aqua · 混养独立功能主线：三项目标本地验收（2026-11-17）

## Authority / 结论

- **本报告是混养专项验收证据，不取代项目根 Authority 或 RAG 的独立 `.ai/ACTIVE_STAGE_CONTRACT.md`。** 统一主目录 `/Users/chuchu/aquaguide-admin-content-v0`，进度归根 `CURRENT_STATE.md`，任务归根 `BACKLOG.md`，通过证据归根 `ACCEPTANCE.md`。仅依据**本地实际代码与执行结果**，不引用 GitHub 项目进度。
- **混养三项指定本地目标通过**：① 覆盖率测试真实 RED→GREEN 且身份门禁未被放松；② 8 组真实两鱼/三鱼都得到预期四类确定性结论和来源规则；③ 正式 React 本地 Preview 真实用户路径，桌面选鱼→查看出版方引用→添加到已有鱼缸→刷新读回 PASS，390px 手机资料不足→不得入缸 PASS。
- **边界**：本地验收不等于 Production、云端 Supabase 写回、所有物种/品系知识已完成。混养可用运行时档案 **148/308 = 48.05%**；132 份原始已审档案都有引用，**其中 2 份虽然在原审计账本有来源，但身份未确认，在运行时继续禁止使用**；21 条已审核配对规则。RAG G3 BLOCKED、M0 FAILED、Production HOLD 本轮**不改变**。

## 目标1 · 覆盖率测试身份门禁修正

- 修前 `npm run -s test:compatibility-coverage-scorecard` **RED**：`every reviewed species profile must keep at least one citation`。原断言对 `reviewedSpeciesIds` 逐项调用 `getReviewedCompatibilityProfile(id)?.citations`，但这个读取器**会因为 identity hold 正确返回 undefined**。把“禁止此不明确品系获得运行时许可”错判为“知识没有引用”。
- 真正对账 `getCompatibilityEvidenceAudit().reviewedProfiles`，132/132 记录 `citations.length>0`；独立检查 `getCatalogIdentityBoundary` 禁止的物种在 `getReviewedCompatibilityProfile` 以及 `getReviewedCompatibilityProfileForFish` 中均保持不可用。受保护对象包括 `sp_0056` 菠萝鱼（Severum 商业名有分类歧义）及 `sp_0021` 迷你鹦鹉鱼（商业杂交品系身份未确认）。
- 改动 `scripts/test-compatibility-coverage-scorecard.ts`；修后 **GREEN**，同时打印 `reviewedProfilesWithCitations=132`、`identityHeldReviewedProfiles=2`、`runtimeEffectiveSpeciesProfiles=148`、`reviewedPairRules=21`。**未修改**生物身份审定、配对证据或核心规则以强行让测试绿。

## 目标2 · 常见物种两鱼/三鱼四种结论，真实计算＋可追溯规则

源代码 `scripts/test-compatibility-real-pairs-and-triples-20261117.ts`；输入均为实际 `fishData` 对象、运行时审核档案，使用本地独立 100×45×45 cm、淡水 25°C 的明确测试缸，数量来自审核档案最小群体量，不使用 mock 或题目映射替代真实规则。对 8 组全部检查组合聚合、二/三鱼所有 pair、逆序不变性、真实 blocking/warning/metadata/citations、与 `buildCompatibilityDecisionPlan` 的动作一致性。

| 结果 | 两鱼实际案例 | 三鱼实际案例 | 核心判据 |
|---|---|---|---|
| **可以尝试混养** `compatible` | 孔雀鱼×熊猫鼠 | 孔雀鱼×玛丽鱼×熊猫鼠 | 已审条件下没有阻断/待审项，关联已审规则引用存在；**不等于生存保证** |
| **谨慎混养** `caution` | 红绿灯×孔雀鱼 | 红绿灯×宝莲灯×熊猫鼠 | 两鱼pH区间边缘相交；三鱼有FishBase审核的共存条件与边界pH提示；需要核对具体条件 |
| **不推荐** `not_recommended` | 宝莲灯×白云金丝 | 宝莲灯×白云金丝×熊猫鼠 | 已审适温范围不重合/鱼缸温度冲突；真实 blockingRule 且 addPolicy=block |
| **资料不足** `insufficient_data` | 红绿灯×迷你鹦鹉鱼 | 红绿灯×熊猫鼠×迷你鹦鹉鱼 | `commercial_hybrid_identity_unresolved` 身份不可直接套基础种；readiness=unknown、addPolicy=complete_information；不能当成安全通过 |

**8/8 PASS**。还运行 `test:compatibility`、`test:compatibility-multispecies-aggregation`、`test:runtime-compatibility-authority`、`test:compatibility:identity-debt-routing` 及修正后的 coverage，全部 PASS。已有测试与新测试相互独立；没有把机器状态颜色当做科学事实的许可。

## 目标3 · 正式 React 页面本地真实操作（独立浏览器上下文）

代码 `scripts/test-compatibility-real-react-save-refresh-20261117.mjs`，使用 Mac 已安装 Chrome 的 Playwright，访问**正式** `/compatibility` 路由，打包后的 Vite local Preview `http://127.0.0.1:4173`；所有环境独立于个人真实浏览器和云账号。仅在全新上下文初次初始化一个`只用于本地验收的鱼缸`（原住熊猫鼠6），**刷新时不重新灌入种子资料**，所以读回证明是实际保存，不是伪造结果。

- 桌面 1280px：通过**真实页面搜索框**输入“孔雀鱼”，从搜索结果选择基础品种 `sp_0436`；实际点击+按钮将拟入数量从1调整为5，风险从因群体数量不足而 caution 转为兼容；展开 `data-ui-block=compatibility-evidence`，读取到 **6 条实际 HTTPS 出版方来源链接**；点击“确认后记录到我的鱼缸”；`LocalAquaGuideRepository` 真正持久化后刷新，独立读取 `aquarium_app_state_v1`，确有 `sp_0436` 5尾、没有重复添加。**PASS**。
- 首轮浏览器 RED 发现搜索按图鉴原始排序截取前6名，“孔雀鱼”的多种长名称改良品系挤掉精确匹配的基础种，导致错选。通用修复：**精确名称 → 前缀 → 精确科学名 → 科学名前缀 → 其他包含项**排序，不增加具体物种名字黑名单。之后真实 UI 搜索成功并保存精确基础种 ID。
- 手机 390px：打开用户待测“迷你鹦鹉鱼”并结合现有熊猫鼠；渲染明确 `资料不足·暂不入缸` 与“商业品系身份待核验、不能借用基础种安全结论”；确认旧的“黄色造景可破”图例被消除。实际点击“资料不足·保存候选”后鱼缸仓库内容完全不变，`sp_0021` 未加入。**PASS**。
- 真正由原 `CompatibilityRiskCalculator.tsx` UI 存在的问题：过去将 insuff 判成 caution，并在所有红/黄/绿状态用没有核验的“致命捕食”“造景确保安全”“水温pH完全契合导致鳃健康”等固定句。现保留 Gemini 已确认三列/卡片布局结构，只将文案和来源生成修为 `result.decision?.summary`、`currentPairResult.primaryReason`、`result.ruleResult.blockingRules/warningRules/passedRules` **当前真实规则**；资料不足明确写出未确认的物种，禁止许诺安全；可展开 `compatibility-evidence` 真正可点击原始来源；更正主CTA文案对应 addPolicy。没有对 Gemini 的排版、版式布局、图标整体重做。

## 最终测试 / 剩余工作

- 本地最终 `npm run -s build:web` **PASS（5.94 秒）**，JavaScript bundle>500k 的既有警告保留，不等于用户交互失败。
- 浏览器独立测试在最新构建版本再次执行：`REACT_COMPATIBILITY_DESKTOP_REAL_SAVE_REFRESH_PASS`，`REACT_COMPATIBILITY_MOBILE_IDENTITY_FAIL_CLOSED_PASS`，进程exit0；无前端 JS pageerror。
- 当前真正限制：308 个适用物种中仅 148 个可获得运行时有效身份/档案；对资料不足和商业品系禁止冒用来源，即使界面有引用也不自动形成安全许可。正式 Production 使用真实登录权限/云端存储、不同鱼缸数据的隔离和真实Safari真机未验收；这一范围继续 HOLD，不作为混养本地三项要求的阻断。
- 本轮不提交/推送GitHub，不部署/写入Production，不删除已确认Gemini UI或剩余旧本地目录，不改变独立 RAG G3 的真实阶段状态。下个混养阶段应专注**真实云端存储与权限的非生产隔离验收**以及后续提高物种身份/知识覆盖，而非继续重复同8组case。
