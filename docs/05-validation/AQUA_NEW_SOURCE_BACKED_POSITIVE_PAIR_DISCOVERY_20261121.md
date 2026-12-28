# Aqua P0｜正向混养科学覆盖：严筛 → 直接专业来源 → 独立审核门禁（2026-11-21）

## 结论

**生物学候选自动筛选 PASS；原始专业来源配对关系定位 PASS；独立 Reviewer 本轮 TRANSPORT/RESULT UNKNOWN、科学签核未通过；Production/新增 positive PairRule 继续 BLOCKED。**

这是为了替代此前无法通过实质水质交集审查的“孔雀鱼×红绿灯”（GH完全不交）和“宝莲灯×荷兰凤凰”（温度只有27°C边界交点）。未改变旧组判定阈值或现有reviewed PairRule；不把“资料不足”当作唯一产品解释。全阶段只在本地 `/Users/chuchu/aquaguide-admin-content-v0`，未 commit/push/deploy/生产 DB 写入。

## 1．复用现有成熟资料自动筛选，而不是0-1知识库

唯一专业字段入口：`fishData`、`getReviewedSpeciesKnowledgeForFish`、`getReviewedCompatibilityProfileForFish`、`getCompatibilityCoreFieldCoverageRow` 和现有审过的 `getReviewedPairRule`。

`scripts/aqua-reviewed-harmonious-pair-screening-20261121.ts` 从已有鱼种自动作如下可核验筛查：
- **物种身份**：有效双名、catalogIdentityBoundary无HOLD，非商品品系，不允许由变体继承pair正向许可。
- **已审专业事实**：淡水+reviews/环境水质、行为、空间、群养真实最小数量与体型均存在；不将通用鱼种库完整覆盖率夸大为可推荐覆盖。
- **行为负例**：排除已审高领地/捕食/追鳍/繁殖高风险、原有直接`caution`/`not_recommended`配对。
- **水质交集**：必须温度交集宽度至少3°C，pH至少0.5，GH至少2 dGH，排除端点接壤。
- 不把“每种鱼的最小缸长”相加或等于共享混养总体空间；另做真实鱼缸及每群体数审核。

实际结果：11条鱼种记录通过全部严格字段（与此前45条**仅具已审三维水质**记录不同：严格筛查增加行为/体型/身份/群养要求）；**29组**具有实质三轴交集的鱼鱼组合。上述29组都不是已审正向`compatible`。

## 2．明确指出双方的原始专业来源（3组）

| 组合（对应目录ID） | 已审温度交集 | pH交集 | GH交集 | 实际来源/重要条件 |
|---|---:|---:|---:|---|
| 喷火灯 `Hyphessobrycon amandae` (`sp_0469`) × 精灵鼠 `Corydoras pygmaeus` (`sp_0053`) | 22–26°C | 6.4–7.0 | 1–8 dGH | [AquaInfo: Ember Tetra](https://aquainfo.nl/en/article/hyphessobrycon-amandae-ember-tetra/)，在`Suitable Tank Mates`原文列表的`Small Catfish`条明确有`Pygmy Corydoras`。各自至少8条/6条，最小缸长分别45/45cm**不等于两群实际同缸可用**；精灵鼠被压制/抢食风险要审，成年/幼体共养不被该列表自动证明 |
| 喷火灯 `Hyphessobrycon amandae` (`sp_0469`) × 金三角灯 `Trigonostigma heteromorpha` (`sp_0468`) | 21–28°C | 5.0–7.0 | 1–10 dGH | 同一AquaInfo原来源`Rasboras`明确列`Harlequin Rasbora`。两群至少8+8；金三角至少60cm，实际总空间要另审，鱼卵/仔鱼不能视为全部安全 |
| 白云金丝 `Tanichthys albonubes` (`sp_0434`) × 斑马鱼 `Danio rerio` (`sp_0435`) | 18–22°C | 6.0–8.0 | 5–19 dGH | [Fishkeepers Handbook: White Cloud](https://fishkeepershandbook.com/temperate-fish/white-cloud-mountain-minnow-care/)，在`Best tankmates > Zebra Danios`原段明确介绍搭配。两群至少10+8，斑马鱼已审最低缸长90cm、游动强度高，真正混缸容量和速度/压力待审 |

**关键身份边界**：Aqua `sp_0114` 红莲灯与 `sp_0469` 喷火灯同为 `Hyphessobrycon amandae`。原文章是这个学名/Ember Tetra，本文源关系候选绑定`sp_0469`（喷火灯），`sp_0114`保留为**重复学名目录别名待审**，**不能直接自动继承正向 PairRule**。类似Common Name来源只直接出现“Pygmy Corydoras / Harlequin Rasbora / Zebra Danios”，其精确accepted拉丁名需要独立身份复核；只是同名命中不等于双学名科学签核。

实际原文核对方式：`scripts/aqua-new-positive-pair-original-source-verify-20261121.py`，只针对两篇Publisher网页在正确的`Suitable Tank Mates` / `Best tankmates`层级抓取**3个配对原文短片段**，为原段生成SHA和至多18英语词的定位引用，不保存完整网页或整篇原文。**重复Live抓取3个原段指纹不变，但HTML外壳SHA会变化**；已加门禁：关系片段SHA变化必须阻断旧证据并版本复核，不因导航栏/脚本更新重复科学审核。Source ≠ PairRule许可。

## 3．来源适用性、群养与版权

- `AquaInfo` <https://aquainfo.nl/en/terms-and-conditions/> 的原使用条款保留知识产权，限制转载、出售、复制、重新分发文章材料；Aqua未取得商业再利用授权。内部仅记录短关系定位+SHA+Publisher URL，不复制全文到正式产品或对外声称许可。
- `Fishkeepers Handbook` 本批尚未取得明确的结构化商业转载许可；同样保持来源URL和短引定位，不上传原站文章、不默认可商业复制。
- 既有FishBase、SeriouslyFish专业字段仍沿它们独立的商业/非商业许可，不会因为重新引用的Publisher文章而自动刷新授权或“放宽GH/pH”。
- 即使成人和平社区缸有来源建议，**亲鱼、鱼卵、仔鱼的生存、群居数量、实际鱼缸的GH/pH/温度、空间、底床、流速、分时喂食与捕食可能性**还必须在独立科学审核与真实缸决策中通过。
- 条件化可考虑的配对与“正式可入缸”是不同权限层：前者可作为未签核研究候选，后者绝不能用来源短引或模型生成通过。

## 4．独立 ModelScope Reviewer 实际执行与回执

执行 `scripts/aqua-new-three-pair-modelscope-independent-review-20261121.ts`：
- 新独立请求：含3组双学名、现有Reviewed专业字段、原始Publisher关系短引+SHA、群数、空间、生命阶段和许可状态；请求前已持久化唯一SHA `d2756885df5d813e45021893f4f0e4f10a479105e7e719c22923d99a1eec973d`；模型`Qwen/Qwen3.5-35B-A3B`，单次有限请求且禁传输重试。
- **真实执行失败（fail closed）**：`REVIEWER_MODEL_TRANSPORT_OR_TIMEOUT_UNVERIFIED`；无有效原始模型响应、无Reviewer PASS，不能归因定为“模型科学不同意”，也不能宣称审核通过；提供商可能已经收到请求，因此再次调用同任务会被账本阻断。
- 结果文件：`evaluation/product/aqua-new-three-pair-review-request-ledger-20261121.json`（防重发），`evaluation/product/aqua-new-three-pair-independent-review-result-20261121.json`（FAIL CLOSED）。显式再次运行得到`AQUA_THREE_PAIR_REVIEW_EXISTING_ATTEMPT_NO_RETRY`，没有第二次收费请求。
- 这次传输未知是独立执行阻断。后续必须先核对提供商处理状态/独立新任务授权，不能靠自动重试直到某次输出PASS。
- 另发现旧账本`sourceIDs=[null,null,null]`：原因是首次派生队列在`source`对象未投影`sourceId`，但原始Publisher验证源包含完整ID。已修正**未来**Reviewer请求代码：用`pairKey + 原始关系SHA + Publisher URL`回查并断言唯一，再写入账本；既有已发出请求账本不倒填或篡改，仍标结果未知，绝不自动重发。


## 5．真实验收及P0剩余风险

**已PASS：**
- `node --import tsx scripts/aqua-reviewed-harmonious-pair-screening-20261121.ts` → 11记录、29个交集候选；0正向许可
- `python3 scripts/aqua-new-positive-pair-original-source-verify-20261121.py` → 2原Publisher页面、3个真实关系SHA，重复取回原片段不变
- `node --import tsx scripts/aqua-new-three-pair-build-independent-review-queue-20261121.ts` → 3组已核专业source/每来源SHA/Reviewed fieldSource IDs+身份别名HOLD
- `node --import tsx scripts/test-aqua-new-positive-sourced-pair-evidence-holds-20261121.ts` → 3组仍被`positive_pair_direct_evidence_missing`硬挡、原负例不进入、Reviewer字段伪造也不能直接给positive；产物`evaluation/product/aqua-new-positive-pair-science-hold-acceptance-20261121.json`
- `npm run -s test:compatibility-service` PASS；`npm run -s check:api` PASS；`aqua-new-three-pair-modelscope-independent-review-20261121.ts`重入时能正确拒绝自动重试

**仍FAIL/BLOCKED：**
- 上述新3组真实独立Reviewer因为**传输/超时或未收到可验证回执**失败；Science Relation Approval 0/3，产品依旧无新的`compatible` PairRule。
- `npm run -s test:compatibility` 仍EXIT1，仅旧`reviewed Pygmy-cory authority enforces group, space and prey-vulnerability context`检查失败。本轮字段复现：`sp_0053`精灵鼠群体不足与体积警告及完整群体规则正常；但与神仙鱼`sp_0446`同缸时引擎给`predation_scope_uncertain`，旧测试期望`predation_vulnerability_context`，不同风险分类的来源责任需单独核查，不能为测试绿灯随意调危险性。这是精灵鼠相关科学候选的一个额外阻断。
- Source publisher商业使用许可未批，真实缸水质/人数/体积/鱼苗/产卵条件未验，重复学名 `sp_0114/sp_0469`尚待authoritative identity/alias consolidation，G3/M0/Production仍BLOCKED。
- 本轮只读原Runtime/Domain PairRule，原21条已Review直接pair中0条正向`compatible`；不是0个水质交集，也不等于现有系统已实现自动正向物种推荐。

## 下一执行点（唯一最短主线）

1. **恢复独立Reviewer接线，先确认上一条未知提供商请求结果，不自动重发**；对这3个已有source+field已存队列完成独立原文关系、对象与条件审核。
2. 把Reviewer的科学事实许可与当前生物资料GH/pH、真实阶段/空间、版权明确分开；只有具备可签核的单Pair生命周期条件才形成正式**本地受审正向候选**，其后再独立验证来源和运行时准入。未达要求标`HOLD`，但仍可向用户解释“条件下可进一步核验”的依据。
3. 先处理精灵鼠大型鱼捕食风险分类回归，再对三组设计正反对照与实际鱼缸核验；到这时才考虑在真实UI做正向推荐读回。不要再给已确证GH/温度冲突的旧两组改数值或制造模板答案。

所有修改仅存在于本地dirty工作树，尚未commit/push/deploy/生产DB写入。
