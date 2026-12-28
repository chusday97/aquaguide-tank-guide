# Aqua 混养确定性规则 GH 接线、候选探索与专业 API 字段缺口

日期：2026-11-21。执行范围：本地现有 Domain/Compatibility service 与既有右侧栏候选展示；**不是**新引擎、已授权正向配对、生产发布或整个 RAG 验收。

## 产品决策及当前结果
- 用户确认路线：先用 Aqua 已审结构化物种字段修正式混养计算，再按真实数据缺口评估专业 API，最后批量验证真实用户能理解的条件匹配、风险与关键缺口。参照 AqAdvisor 的确定性规则、Think Fish 的实际鱼缸条件，以及 Aqua 的独立证据与入缸授权。
- **第一处已证实偏差**：`SpeciesKnowledge.environment.hardnessDgh` 已有 reviewed 区间，却没有传入 `DomainSpeciesFact` 与混养 Domain 比较；原替代筛选只筛温度/pH，缺 GH。
- 新增 GH Domain 两鱼范围交叉判定（无交集 `gh_range_conflict` → not_recommended；仅端点相交 `gh_range_edge_overlap` → caution）、真实鱼缸实测 GH 违背已审范围的谨慎提示、字段数值与来源显示。实测 GH 未填不伪造冲突；GH 合格不赋予入缸权限。旧 Case `sp_0431 × sp_0432` 已审 GH 为 1–2 与 5–12 dGH，旧 caution 断言改为有据的 not_recommended；无调阈值或改科学来源。GH 未包含在原 8 项品系继承授权内，品系不自动继承本次 GH 许可。
- **第二处已证实偏差**：探索替代候选把所有群游候选 `candidateQuantity:1`，致 reviewed 最低群体不足、系统性过滤。只在探索使用已审群游最低数量或明确标示的非群游假设数量；鱼缸已有记录优先真实数量；候选写明「假设 ×n／待核验」。不修改真正的入缸数量及 Domain add-policy；没有直接审核过的正向 PairRule 仍 fail closed。
- 在当前右侧栏原入口展示温度、pH、GH 共同区间、假设群体数量和待审核状态；原有用户选择按钮仅换当前试算组合，不直接添加鱼。

## 本地验收（不是 Production 用户验收）
- `scripts/test-aqua-reviewed-gh-compatibility-20261121.ts`：无 GH 不凭空推断，已审硬度无交集/端点相交，真实鱼 GH 不匹配，原 GH 来源及数值，双向单条展示，品系继承 HOLD，正向入缸仍 0；PASS。
- `scripts/test-aqua-compatibility-reviewed-alternative-screening-20261121.ts`：160 cm 有来源初筛可见且不授权；100 cm 过滤已审最低 120 cm 物种但仍显示较小空间候选；鱼缸 GH 20 dGH 无合格候选；单养/三鱼风险与绿色权限负例；PASS。
- `scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`npm run -s test:compatibility-service`、`npm run -s check:api`、`npm run -s build`：PASS；仅有既有大 bundle / deprecated warning。
- 同一筛选基线 `evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json` 的16组去重已审环境候选，`scripts/test-aqua-gh-user-combination-batch-20261121.ts` 输出到 `evaluation/product/aqua-gh-user-combination-batch-20261121.json`：**16/16 有 GH 来源关系；可展示至少一条替代候选的案例由 0/16 → 15/16；绿色许可仍 0**。剩余 `sp_0053__sp_0469` 存在已审 `predation_vulnerability_context` 未被强行放行。16个 status 在单条数量直接两鱼预览中均为 `caution`，原因主要是最低群体数量；这不是16组已科学通过正向混养审核。
- 真正的网页 First Divergence 另行定位：浏览器所载鱼缸尚未记录 pH（初始化测试素材声称有值，但实际加载记录没有）；原筛选把 `positive_tank_water_unverified` 同配对科学证据缺失一起排除。现在仅**探索层**允许“实测pH仍缺”而继续展示有源物种范围交集，明确提示pH/GH未测；实际入缸策略仍 fail closed。
- 真实 Chrome 390px/1440px、`http://127.0.0.1:3000` 原右侧栏：`scripts/test-aqua-aquarium-screened-alternative-user-flow-20261121.mjs` 两视口 PASS。阿卡西短鲷×红绿灯在160cm、25°C、水质缺pH/GH时显示樱桃灯假设×6、咖啡鼠假设×4、刚果美人假设×5 及各自已审水质交集。点击候选仅换选/同步本地模拟数量并重算为资料不足、暂不入缸；路由未变、0 JS异常、鱼缸真实鱼数始终0、未写生产数据。该结果不是3项正向许可，0/21绿色仍阻断。
- 真机 Safari、真实已保存多鱼鱼缸的长期记录/刷新读回、完整多生命阶段用户验收尚未完成；无 commit/push/deploy/生产 DB 写。全量历史 Pygmy Cory 断言在既往记录中 FAIL，本次未宣称关闭。

## 外部专业 API：字段级增益与权限
- Aquarist Atlas Facts API 已在前次现场只读探测成功（`/api/v1/index.json`、两条 `species/` JSON）：清单数16,821，不等于已授权可复制记录。例 `Hyphessobrycon amandae` 的 `facts.water` 包含 `tempMinC`、`tempMaxC`、`phMin`、`phMax`；`facts.size` 有体长及繁殖部分事实。
- 实测样本缺 **GH、群体最低数量、领地/捕食/鳍咬细分属性、两鱼直接关系、真实鱼缸总空间适配**。不能以其温度/pH 值替换 Aqua 已审专业事实，也不能据它的字段声称兼容。
- 外站限制复制/镜像整个编纂数据库与竞争性副本。当前**未建立 Aquarist Atlas 数据镜像、未批量抓取、未升级其数据为 reviewed**。下一数据缺口优先基于 Aqua 已审缓存对字段逐项评估，再对可以合法增量使用的原始专业 API/FishBase 等建立许可证、版本、学名身份和字段级差分审核；未经书面明确授权不得把 Atlas 当批量种库。
- 未闭环：GH 字段权限与核心八项字段继承治理分开审批；群体数量场景模型继续需真实鱼缸数据验证，正向科学/PairRule 源许可门禁仍 0/21，G3/M0/Production BLOCKED。

## 下一验收
- 已在真实Chrome390/1440完成候选显示/选择/重新计算及无实际加鱼的回归；下一验收进一步覆盖**真实已保存**鱼缸记录的三鱼、生命阶段、数量与实测 GH，Safari 实机、刷新后持久化数据，不能将这次干净测试鱼缸的PASS冒充全部产品验收。
- 真实 API 接入必须先取得字段使用许可与源身份映射，优先只同步可获合法权利的缺失字段；切勿为了把列表染绿而重新启动逐对全文搜索/Reviewer 或放宽审核阈值。
