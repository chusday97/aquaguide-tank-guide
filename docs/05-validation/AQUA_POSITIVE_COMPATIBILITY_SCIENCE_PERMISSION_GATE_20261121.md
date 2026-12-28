# Aqua · 正向混养科学许可门禁与真实配对证据审计（2026-11-21）

## 核心结论

**LOCAL P0 正向许可门禁通过核心回归，但大范围混养科学覆盖仍 LIMITED、生产仍 BLOCKED。** 旧“没有发现冲突=compatible/可加入”的正向结论不能成立：实际审查当前 21 条 Reviewed Direct Pair Rule（使用现有数据和只读审计），**兼容`compatible` 0条；其余是 `caution` 或 `not_recommended`**。因此全体绿结论均不可将缺少直接正向配对证据宣传为“可以混养”。

这是**证据门槛**，不是发现物种全部不兼容的生物学实验结果。真实安全和具体风险仍需要明确的专业适用原文、具体个体/水质/空间条件、实际后续观察。不能把“资料不足”展示为“不推荐/不能共养”。

## 审计复现及首个错误位置

- 目前目录486，适用混养308，运行时有效 Reviewed Species Profile148，专门的 Reviewed Pair Rule21条（无正向 compatible）。旧完整物种审核8字段：水体、适温、pH、成体尺寸、空间、社交行为、领地、捕食（`GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS`）。部分条件虽有字段签核，但还没有任意两鱼直接正向关系签核。
- `src/lib/tankCompatibilityEngine.ts` 原旧 species_only 路径可在无blocking/missing/warning时返回`compatible`；Domain canonical 也可能产生`compatibility_clear`，本义只是“未命中明确冲突”。外层`enforceReviewedSpeciesBoundary`仅审查身份与部分字段，未要求每个两鱼组合存在直接Reviewed正向配对依据。
- 2026-11-18测试`sp_0017`阿卡西短鲷+`sp_0431`红绿灯+`sp_0443`熊猫鼠为`compatible`。实核三物种八类字段均已审，**三组两两配对0组具有直接Reviewed compatible规则**。本次从`compatible`降为`insufficient_data`，3条`positive_pair_direct_evidence_missing`独立列出，不增加任何臆造科学事实。
- 原页面物种图鉴/详情直接调用raw `src/lib/tankCompatibilityEngine.ts`，可能展示旧“绿色”，而正式计算/加入走中央服务。已将这两个前端展示入口接到中央`src/services/compatibility/compatibility.service.ts`。

## 真实专业判定条件与缺口输出

只在原Canonical/Reviewed结果是`compatible`时追加**六大门禁**（不改已有`caution`/`not_recommended`/原`insufficient_data`）：

1. **身份**：`getCatalogIdentityBoundary`不能HOLD；每个物种8类核心Reviewed状态必须有可追溯`evidenceIds`，继承必须先获得既有Identity/字段审查。
2. **每对直接正向专业依据**：全部两两关系必须确有`verdict=compatible`、`reviewStatus=reviewed`、至少一条真实`citations`，且引用源状态也是Reviewed。否则按两鱼ID生成各自明确的`positive_pair_direct_evidence_missing`，**`reviewStatus=draft`且`citations=[]`**，不能制造虚构直接兼容来源或凭“无禁配”晋级。
3. **捕食、领地、群体风险**：依照现有8类审核字段；实际冲突与谨慎规则仍由原Canonical Domain决定，绝不能因缺其他正向证据抹掉`fin_nipping_target_vulnerability`、`predation_scope_uncertain`、`predation_risk`等已审提示。
4. **生命周期**：候选实际阶段与已记录原住鱼批次阶段必须有明确非unknown来源；未提供时不假设成鱼；物种理论预览绝不当作当前个体入缸许可。
5. **鱼缸空间**：用户实测长宽高齐备；原Domain仍独立校验已审最低空间和负荷风险；空值不能当安全通过。
6. **水质交集**：用户已确认水体类型、目标温度和pH，并由原Domain校验物种适用范围/冲突；仅有目录区间交集不等于真实鱼缸已确认。

缺口规则包括`positive_species_identity_unverified`,`positive_species_risk_fields_unverified`,`positive_pair_direct_evidence_missing`,`positive_tank_context_unverified`,`positive_tank_space_unverified`,`positive_tank_water_unverified`,`positive_life_stage_unverified`等。严守Canonical四态，不添加“安全百分比”。没有正向权威时强制`insufficient_data`，元数据`decisionReadiness=unknown`，实际PlannedAddition策略`complete_information`，不签`allow`；“已审资料完整”和“本组合已证明安全”不再混为一谈。

缺口责任划分：
- 用户负责自己的鱼缸实际长宽高、水体、温度、pH、原住与候选生命阶段；
- Aqua负责物种身份、8类专业事实、**直接配对来源**；
- 对已填写真实参数但未核验配对的任务，首屏优先显示“还有N组配对缺少已审核的直接兼容证据”，用户下一步才显示需补生命周期，避免错误地说鱼缸本身缺条件。只有用户可补数据才打开设置页，专业来源缺口不能错误导向鱼缸设置。

## 真实本地验收

### 高风险对照与实际写入门禁

`scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`（exit0）：
- 阿卡西短鲷×红绿灯×熊猫鼠3/3正向配对证据缺口、3物种已审核8字段保留、结果`insufficient_data`，Meta Domain同态，`complete_information`；
- 即便构造完整100×45×45鱼缸、实测pH、明确成鱼批次，**缺3项直接正向证据依旧不能绿色**；
- 缺空间、水质、生命周期时分别输出精确用户缺口；
- 半月斗鱼×孔雀鱼`not_recommended`保持；黑裙鱼×孔雀鱼`caution`保持；
- 黑裙鱼×孔雀鱼×熊猫鼠包含已知`fin_nipping_target_vulnerability`且另有配对未知，整体`insufficient_data`，但风险显示并未删；
- 真`reviewSpeciesAdditions`返回`complete_information`，真`executeSpeciesAddition`即使`confirmedCaution=true`亦`added=false`、`reason=missing_information`、鱼缸0鱼。

`scripts/test-aqua-positive-compatibility-gap-owner-20261121.ts`（exit0）：专业配对缺口归Aqua；已填写/未填写的缸长宽高、水质、阶段归用户；只有真实用户测量缺口打开`size`或`parameters`，纯专业来源缺口不跳错表单。

### 回归结果

- `scripts/test-aqua-real-reviewed-pair-triple-stage-20261118.ts`：16真实组更新当前科学合同后**PASS**，状态由历史`1 compatible/6 caution/8 not_recommended/1 insufficient`修正为`0 compatible/3 caution/8 not_recommended/5 insufficient`。**保留历史2026-11-18报告原结果**；本次只更新回归断言并要求正向缺口`draft/无伪引用`，原有风险引用仍核验。
- `npm run -s test:compatibility-service` PASS：原Platy×CherryBarb旧绿色被正确转为unknown；旧单物种身份与硬冲突保持。
- `npm run -s test:compatibility-multispecies-aggregation` PASS：淡水134三鱼/海水120三鱼，顺序无关、三对完整、有高风险配对不得弱化；其中淡水18组、海水55组因缺正向配对证据而保守HOLD，不属于实际确认“不兼容”。
- `npm run -s test:compatibility-fully-informed-matrix` PASS：7260个八类单物种已审两鱼组合为`0 compatible / 2568 caution / 4005 not_recommended / 687 insufficient`。注意这只是**组合规则/权威的确定性回归**，非7260对现实养殖实证；687资料不足仍属知识覆盖欠缺。
- `npm run -s test:compatibility-coverage-scorecard` PASS：物种目录及Profile/PairRule计数未因修复伪变化。
- **单独未关闭**：`npm run -s test:compatibility`中此前raw legacy`reviewed Pygmy-cory authority enforces group, space and prey-vulnerability context`断言FAIL，代码直接调用raw `evaluateLegacyTankCompatibility`，不属于新增中央正向门禁调用链；尚未取得第一条具体predicate失败与历史先验对照，不能声称该全套测试通过、也不能无证据宣称长期既有故障。
- `npm run -s check:api` PASS，`npm run -s build:web` PASS，3350 modules/约7.13s，Vite大chunk>500KB既有warning；除Encyclopedia历史空白尾空格外相关变更`git diff --check`通过。

### 真实 Chrome UI

脚本`scripts/test-aqua-ui-positive-compatibility-proof-20261121.mjs`，390×844和1440×900真实Chrome均exit0、无uncaught JS：定位`/compatibility?tank=tank-A&species=sp_0017,sp_0431,sp_0443`，首屏展示“资料不足 · 暂不入缸”、“还有3组配对缺少已审核的直接兼容证据；不能把‘未发现冲突’当作安全许可。”、“还缺：核对原住鱼生命阶段，并明确本次拟加入鱼的生命阶段”；正文显示配对科学缺口与已审谨慎风险，LocalStorage缸鱼只0。真实网页及API健康200。此处是隔离localStorage而不是Production真账户。

## 未关闭及下一事项

- **P0专业正向证据建设未完成**：21条直接配对没有positive verdict，不代表鱼永远不能混养；优先从成熟权威物种/混养数据源（已有专业数据库/官方养护结构化数据或API），规范学名、生命阶段、场景及来源许可，针对实际高频组合取得直接可核验正向证据和Reviewer字段签核，才允许绿色重新出现；**不依靠预制答案、手工逐篇搜索或AI未经审批的补全**。
- 系统的`risk_coverage_partial`、已审温度交集、性情风险和实际鱼缸状态必须继续提供有用信息；科学来源不足不能假装用户少填信息。
- 全量RAG独立Reviewer/跨域G3依然BLOCKED/M0 FAILED，Production BLOCKED；本次局部混养科学许可门禁PASS不等于整体发布许可。
- 尤须独立补`Pygmy Cory`raw引擎失败字段证据、真实混养数据授权和生产账户持久读回。无commit/push/deploy/生产数据库写入。
