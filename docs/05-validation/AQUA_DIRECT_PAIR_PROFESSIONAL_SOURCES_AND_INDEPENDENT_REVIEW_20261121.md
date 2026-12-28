# Aqua · 高频混养直接关系专业来源复用与独立审核（2026-11-21）

## 本阶段结论

**专业来源发现和复用技术闭环：局部 PASS；直接正向PairRule科学签核：0 PASS，Production仍BLOCKED。**

- 现有兼容审查基线：21条已审PairRule，0条正向compatible。原始规则不改，实际加鱼许可依旧由Domain确定性兼容服务与单独操作准入审核管理。
- 本阶段只读扫描 **4条Aquarium Co-Op原Publisher页面**，按确定性精确条件定位 **5条短原文关系锚**，对齐现有Aqua fishData ID并合并为**4个配对**，其中**2鱼—鱼**、**2鱼—虾（跨域HOLD）**。这只是以既有热门页面/真实用户问题为**产品优先级代理**，**非真实用户请求频次指标**。
- 已审专业物种档案（现有FishBase/SeriouslyFish/Aqua CatalogFieldReview）直接关联到每一配对候选，未复制或重新制作知识库；**已有物种档案不能等同“直接配对安全”**。
- 来源页面原始HTML仅瞬时读取，记录 SHA256 + URL + 单关系段落SHA256 + 不超过22词的定位摘录；不保存或大量复制第三方原文，也**不主张已取得版权再利用许可**。同一原文段落哈希不变但HTML外壳变化时不误当新增科学事实；段落哈希变化必须重新审核。

## 真实来源与裁定

| Pair ID / 物种 | 出处与直接关系 | 原始来源证据 | 独立Reviewer实际结果 | 下游许可 |
|---|---|---|---|---|
| `sp_0436` 孔雀鱼 × `sp_0431` 红绿灯 | [Aquarium Co-Op Guppy Care Guide](https://www.aquariumcoop.com/blogs/aquarium/guppy-care-guide)：同伴建议中**明确提及 neon tetras**；水质偏好差异、群体、个体阶段另审 | 1个真实段落SHA | 首次ModelScope请求后日志/回执保存失败：**POST_CALL_RESULT_LOST**，模型端是否完成不可确认。已有任务账本，禁止对此请求自动重发。 | **HOLD，无已审正向结果** |
| `sp_0432` 宝莲灯 × `sp_0448` 荷兰凤凰 | [Aquarium Co-Op Cardinal Tetra](https://www.aquariumcoop.com/blogs/aquarium/cardinal-tetra) + [Top 10 Colorful Fish](https://www.aquariumcoop.com/blogs/aquarium/top-10-colorful-fish)：提及German blue rams及cardinal tetras为社区鱼候选，但不是家庭鱼缸所有阶段长期安全试验 | 2个真实Publisher段落，各自独立SHA | **真实Qwen/Qwen3.5-35B-A3B Reviewer 1次、HTTP200、6.881s、738/212 tokens**；sourceSupport=`partial`、pairExact=false、explicitPairRelation=false、lifeStagesVerified=false；温度/行为/繁殖与体型范围仍有缺口 | **HOLD，不可绿色/入缸** |
| `sp_0027` 极火虾 × `sp_0053` 精灵鼠 | [Aquarium Co-Op Cherry Shrimp Tankmates](https://www.aquariumcoop.com/blogs/aquarium/cherry-shrimp-tankmates)：Corydoras pygmaeus与成体虾可能共存，不等于幼虾不被捕食 | 1个真实关系段落SHA | 未运行（现有鱼类引擎不支持鱼虾，虾品系继承需独立身份核对） | **FISH_INVERTEBRATE_OUT_OF_DOMAIN HOLD** |
| `sp_0027` 极火虾 × `sp_0436` 孔雀鱼 | 同一Aquarium Co-Op Cherry Shrimp原文：有guppy/虾共养实例，带水族箱、躲避空间与幼虾风险情境，**不是通用正向规则** | 1个真实关系段落SHA | 未运行，跨域/品系/生命周期需单独审 | **HOLD** |

对其他常见组合：阿卡西短鲷×红绿灯、红绿灯×熊猫鼠目前没有从本批可信原文取得精确两物种的直接正向证据，不能拿同属/同科通用描述代替；红绿灯×宝莲灯已有`caution`字段交集结论不可冒升绿色；孔雀鱼×虎皮鱼仍有已审`not_recommended`，不能被新“社区鱼”文章覆盖。

## 工程主线与证据文件

1. `scripts/aqua-direct-pair-publisher-source-scan-20261121.py`：四个精确已知缺口的Publisher短关系段落+SHA定位，非全网逐篇重做。
   - `evaluation/product/aqua-direct-pair-publisher-candidates-20261121.json`
2. `scripts/aqua-direct-pair-build-independent-review-queue-20261121.ts`：将来源关联已有identity、variant、reviewed profiles、环境证据ID、现有Pair Rule，分流fish/invert，明确所有HOLD。
   - `evaluation/product/aqua-direct-pair-independent-review-queue-20261121.json`（来源发现时的**待审核快照**，不能单独代表后续reviewer结果）
3. `scripts/aqua-direct-pair-modelscope-independent-review-canary-20261121.ts`：仅一例真实跨模型独立审，运行前先写持久化请求账本，禁止同一source已调用时自动重发；审核从Publisher重新拉取原文段落并核对SHA，逐对象/条件/生命阶段/正反风险返回结构结果。模型支持源关系不是正向生物科学签核。
   - `evaluation/product/aqua-direct-pair-review-attempt-ledger-20261121.json`（guppy原请求结果未知，后续cardinal持久化成功）
   - `evaluation/product/aqua-direct-pair-independent-model-review-cardinal-ram-20261121.json`（ModelScope真实Reviewer部分支持）
4. `scripts/aqua-direct-pair-source-independent-review-acceptance-20261121.ts`：合并真实回执与未归属的Source队列，断言原Part规则不变、原始SOURCE正文未持久化、全部Pair继续被正向许可门禁拦截。
   - `evaluation/product/aqua-direct-pair-science-acceptance-20261121.json`（**本阶段最终统一状态**）

## 已实际执行验收

- `python3 scripts/aqua-direct-pair-publisher-source-scan-20261121.py` → 4 sources, 5 located relation anchors / no source gaps（成功，Publisher实时HTTP读取）
- `node --import tsx scripts/aqua-direct-pair-build-independent-review-queue-20261121.ts` → 4 pairs, 2 fish + 2 invertebrate held, 21/0基线（成功）
- 首次 guppy Reviewer调用后在回执构建时ReferenceError `sha`；一次潜在收费调用结果**未知且不再重发**，记录账本
- `node --import tsx scripts/aqua-direct-pair-modelscope-independent-review-canary-20261121.ts aquariumcoop-cardinal-care-pair` → 真实独立Reviewer HTTP200，sourceSupport=partial，0可发布
- `node --import tsx scripts/aqua-direct-pair-source-independent-review-acceptance-20261121.ts` → **PASS**，4组明确各自HOLD，模型回执1完整、1未知
- `node --import tsx scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts` → **PASS**，其他已审not_recommended/caution与missing positive gate仍保留
- `npm run -s test:compatibility-service` → **PASS**，Domain owns compatibility
- `npm run -s check:api` → **PASS**，无新增正式runtime规则或数据库写入
- 本轮未变更`src/data/compatibilityEvidence.ts`或Domain准入逻辑，尽管前者在开始前已经是Dirty。历史全量Pygmy Cory相关断言仍未关闭，未运行本次全部真实用户浏览器；本阶段仅证据与Reviewer，不宣称全站RAG或安全准入可发布。

## 下一项真正的P0

**不是继续生成更多“已发现”的来源卡片，而是科学审核已有这2个鱼—鱼关系**：
1. 直接以已有的AquariumCoop Publisher两条来源以及本地已审FishBase/SeriouslyFish状态做**原文条件和双物种独立核对**。宝莲灯×荷兰凤凰不能把英文common name命中视为同一无条件行为结论；检查成年/幼鱼、群体规模、繁殖护域、温度pH/GH以及现有risk profile；只有达到审批要求，才能形成**有条件**且可追溯的PairRule，而非改原本缺失控制。
2. 孔雀鱼×红绿灯的第一次Provider结果未知，不重试同一请求；可用**原文SHA下的新授权Reviewer/人工科学审核**继续（须明确新请求ID/审批、费用预算），不能冒充已有model签核。
3. 先解决第三方来源reuse license/原文存储的政策边界；必要时仅短引+Publisher链接。任何正向PairRule需独立科学Reviewer PASS、生命周期/原水质对齐、所有硬风险冲突阻断、真实tank设置齐备、发布门禁与负例不回退，才允许再单独审批本地候选发布。鱼×虾分流为未来模块，不能偷偷纳入鱼—鱼compatible。
4. 仅在科学审结论与完整负回归成功之后，将新候选纳入`RuntimeCompatibilityRegistry`有版本的reviewed authority；不得借本任务写Production。RAG G3/M0/Production仍BLOCKED。
