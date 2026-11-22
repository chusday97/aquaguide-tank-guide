# Aqua Acceptance Criteria

### 2026-11-21 · Authority跨对话治理最小防回退门禁（当前任务；不改变产品P0）
- 启动必须从唯一pin的工作区、main和登记HEAD/Dirty SHA成功读取根Authority，确认M1→M2与Decision-ID Supersedes；错误detached目录、缺基线、非法路径、被改旧优先级或未登记Dirty必须退出非0，不得自动清理或重设。
- 修改后必须具备`--seal`写入的哈希基线+同SHA交接回执+真实测试证据路径；写回失败不可标记已同步或已验收。历史RAG M0状态只保留独立FAILED/BLOCKED；旧产品断言不能要求恢复过时行为。
- 本地脚本模拟和下一次从当前目录重新读取的PASS，仅构成**本地治理局部验收**；真正独立ChatGPT新对话启动和编辑阻断、WebCodex Host对每次编辑的强制执行仍须另行证明，未实测保持OPEN。不得借治理测试宣布M2科学增量或Production通过。

### ACTIVE CURRENT P0 · 2026-11-21 · M1/M2从已审数据走正式用户判断
- **旧测试回退防护**：原`test:compatibility:field-authority-approval`已有3个合法reviewed核心字段时，正式服务仍可因`species_runtime_profile_missing`给出`insufficient_data`、`complete_information`；必须保留`risk_coverage_partial`证据规则，禁止修改正式判定以匹配旧的错误`assert.notEqual('insufficient_data')`。字段服务测试、字段持久化（含RLS/审批API）及三鱼产品回归统一走`npm run -s test:compatibility`，并核RAG独立机器门禁不被改写。
- **M1唯一入口**：新增真实用户决策QA必须接到既有`npm run -s test:compatibility`而不是再建一个单独发布门禁；不覆盖RAG现有`AQUA_RAG_M0_ACTIVE_CHAIN_V1`、不改已审负面规则、不清理dirty、不提交/部署。当前源码Authority唯一文件按`docs/PROJECT_FILE_AUTHORITY_INDEX.md`。
- **M2现有数据闭环PASS口径**：真实Aqua目录`sp_0042/sp_0053/sp_0045`三鱼24项核心字段全部具有已审状态与来源；当前缸25°C正式`reviewSpeciesAdditions`得`not_recommended`且温度冲突规则有Reviewed引文；同缸条件改22°C后转`insufficient_data`（缺直接正向PairRule），用户即使手动确认亦不能入缸，不能把“无温度冲突”误变绿色；对`sp_0056`保留已有Reviewed字段但身份HOLD。复现脚本`scripts/test-aqua-m1m2-reviewed-source-to-real-product-20261121.ts`，必须纳入`npm run -s test:compatibility`。
- **M2新科学增量仍FAILED/OPEN**：必须经独立专业Reviewer逐字段绑定来源/精确学名/具体适用条件和许可，至少有一项新增权威字段生效并可被真实产品读取后才算M2知识覆盖提升。科学Review不自动由现有脚本或模型拟稿授权，真实数据提交或用户鱼缸写入仍需安全门禁。不得因现有121完整/144基础可判断、GBIF分类、FishBase页数值一致或435顺序一致性而提前关闭M2/M3/M4。

### 2026-11-21 · B1/B2 原始原文证据复用防回退（SOURCE PASS / 科学许可HOLD）
- `npm run -s test:compatibility-b1b2-source-scope`必须同时核对原有308差分/15条GH/10鱼56条饮食，以及历史`aqua-fishbase-four-prey-independent-source-review-20261118.json`与本地已存在原始PDF SHA（`009c626028db1b085414f8b11dd3c94348ac46e8383007de09239e0c54655430`）。4条唯一`autoctr/SpecCode/RefNo`摄食源记录复用成功，2条原文支持“鱼卵或鳞片胃内容物”的观察，其他2条保留PRIMARY文本HOLD；公子小丑必须显式归类`FISH_EGGS_AND_SCALES_STOMACH_OBSERVED_EGG_GUARDING_HYPOTHESIS`而不是确认主动捕食。
- 15个GH来源中的**9个**同Ref30491且同GH5–19必须标记来源级重复HOLD（只作为科学审核疑点，不直接判定数据错误）；剩余6项保持原范围语义HOLD。25原任务ID必须完好，B1分类9/6、B2分类3/6/1，Reviewer新事实授权0、正向PairRule0、Production写入0。须再执行正式`npm run -s test:compatibility`确保既有否定性门禁未被绕过。证据`docs/05-validation/AQUA_B1_B2_FISHBASE_GH_AND_DIET_SCOPE_REVIEW_20261121.md`。

### 2026-11-21 · B1/B2真实出版社GH数值页和FoodItems用途独立快检PASS（科学HOLD）
- npm run -s test:compatibility-b1b2-source-scope 必须从源文件读取B1/B2机器证据，核15条GH FishBase官方页面数值/原HTML-SHA/四个书目Ref（10+2+2+1），13同名+2同SpecCode原文异名核证（新接受名Gastrodermus hastatus/Bario sanctaefilomenae），0独立GH field审批，0新硬阈值。
- B2须完整56项FoodItems/10种鱼，3种植物碎屑只作营养数据、6种无脊椎或未识别猎物、1种鱼卵阶段（公子小丑Ref118437），10种的PreySpecCode皆无明确具体鱼种。所有书目Ref在本地refrens可查，不等于出版研究特定阶段已经完成科学签核。Review交接25条taskId必须精确复用现有308差分队列；审核批准数0、正向配对数0、生产写数0。
- 文档docs/05-validation/AQUA_B1_B2_FISHBASE_GH_AND_DIET_SCOPE_REVIEW_20261121.md；工程安全回归PASS不准称科学验收完成，G3/M0/Production依旧BLOCKED。

### 2026-11-21 · P0全308鱼×9专业字段/许可来源差分（来源审核局部PASS，科学审批0）
- `scripts/aqua-308-professional-licensed-field-diff-20261121.py`复用原Aqua现有308×8审核及Node真实运行时GH、FishBase fb/v24.07已有SHA表、按104学名码远端查询Stocks、GBIF308已存分类及TroPHish许可样本；生成独立JSON的308物种/2772字段槽和CSV研究队列25项（另2身份HOLD）。`npm run -s test:compatibility-source-diff-308`独立校验来源SHA、现行字段与旧权威对照一致、身份边界、全部字段权限false。
- 必须得到核心1271已审状态/1193未就绪，GH已审64/未就绪244，总1437未就绪；FishBase目录110精确/104独立源物种码，91身份HOLD/101品系HOLD/6未匹配/6组共享源码；GH15候选分4书目（10/2/2/1），摄食12（2身份HOLD，剩10没有具体PreySpecCode），25项只可Review，独立Reviewer事实PASS0、正向PairRule0。
- 鉴别事实层：FoodItems/TroPHish饮食/捕食样本≠具体双鱼可混养；FishBase环境GH≠硬安全阈值；GBIF学名匹配≠养护事实；FishBase CC BY-NC4不能商用，TroPHish/GBIF CC BY4需署名，Ecomatrix CC0未解析，USGS打包未核权不复用。独立科学评测及真实产品验收未通过前不能发布；报告`docs/05-validation/AQUA_308_LICENSED_STRUCTURED_SOURCE_FIELD_DIFF_P0_20261121.md`。

### 2026-11-21 · 三条FishBase真正源码+许可+字段引用PASS，科学field-review尚未PASS
- `npm run -s test:compatibility-gh-source-research`必须同时经过12条首发候选和3条独立FishBase源码合同：三页HTTP200+原始页SHA、当前站点CC BY-NC4.0非商业数字/署名/回链，股票式STOCKS三个GH数值与专门dHRef一致；地图鱼dHRef30491 ≠ 温度TempRef1672；文献引用1991/1992/1985准确。
- 书籍原版确切页文并未验证，区分推荐范围与硬耐受上限的独立Reviewer仍HOLD。3条`addAsReviewedCompatibilityGH=false`、`positivePairRuleGranted=false`，无运行时新增GH/无入缸授权/无生产写。把10–15直接当高体鳑鲏耐受绝对上限属于违反科学门禁。
- 可复现机器证据`evaluation/product/aqua-fishbase-three-gh-source-lineage-20261121.json`及报告`docs/05-validation/AQUA_FISHBASE_THREE_GH_ORIGINAL_REF_LICENSE_SCOPE_20261121.md`。

### 2026-11-21 · 首发GH来源合法性/身份/审核域门禁（仅候选审计PASS）
- `npm run -s test:compatibility-gh-source-research`应复用固定30对象和当前SpeciesKnowledge，严格得到缺GH=12（8鱼/4无脊椎）、精确学名FishBase数值线索3、其它HOLD9；所有候选`allowedInRuntimeKnowledge=false`、`independentFieldReviewerStatus=PENDING`、`approvedAsPositiveCompatibilityProof=false`，原文SHA未取到不可伪造。实际新增reviewedGH=0、正向PairRule=0。
- FishBase source site/API/mirror许可不一致不能宣称可发布；生境dH不自动当养护最适GH；Aquarist Atlas API未承诺GH且受整体数据复制限制；未经许可/原文/独立科学field审核不得升级。
- 已连接真实用户Aqua页面仅只读显示「我的鱼缸1」「原住鱼0」且水温容量待填，不能宣称真实3鱼用户缸通过；物理iPhone测试工具不可用，真机NOT_TESTED。完成真实用户鱼缸、实体iPhone之前，既有桌面Safari局部PASS不可替代。参见`docs/05-validation/AQUA_W3_LAUNCH_GH_SOURCE_PERMISSION_REAL_DEVICE_GATES_20261121.md`。

### 2026-11-21 · W2正式用户测试迁移＋Safari三鱼真实本地保存读回PASS（非生产）
- 用户结论/核心14 Case通过正式compatibility.service；红绿灯×宝莲灯GH无交集必须not_recommended、confirmedCaution仍`added=false`，可确证的领地谨慎仍按已有单独确认路径，不由测试宣称科学正向。
- `test-aquarium-creation-semantics.ts`要求已填pH/GH保存后经normalize保留、非法值剔除、未知不伪造；真实原生Safari WebDriver `test:aquarium:safari-threefish-local`先RED（pH/GH丢失），修后GREEN：正式仓储保存三种鱼、刷新读回数量/尺寸/温度/pH/GH、三鱼GH硬阻断、用户确认也不入缸、390px侧栏实际显示不推荐中文及来源理由。Safari仅桌面窗口缩窄，非实体iPhone或个人数据。
- `evaluation/product/aqua-w2-scratch-output-provenance-20261121.json`列44条脚本SHA和输出，32关联50个仍存在的输出，全部HOLD无归档；`evaluation/product/aqua-w2-reviewed-field-gaps-source-policy-20261121.json`记录308鱼GH 64/244、30首发18/12缺口及源权限，未采外站整库、未提升配对批准。W1母集21、当前直引19、迁移2，保留0删除/归档批准。项目G3/M0/Production尚BLOCKED，证据`docs/05-validation/AQUA_W2_DATA_SAFARI_THREEFISH_SCRATCH_CONVERGENCE_20261121.md`。

### 2026-11-21 · W1完整依赖保留名单局部PASS，归档与删除无授权
- W1新增`node scripts/audit-workspace-entrypoints.mjs --allowlist`（只读JSON）及`npm run -s test:workspace-w1`：全Git展开路径逐条存在、权威/专业许可来源/公共图片/原始评测证据保留、21个已定类旧engine测试均KEEP、8根静态闭包723、G3闭包440/dirty248。44个scratch仅ARCHIVE_REVIEW_ONLY，所有条目`safeToArchiveNow=false`、`safeToDelete=false`，批准归档0、删除0。
- 一切静态未引用判断不能替代手动/动态/生产消费者核查；本次未执行实际归档、可逆恢复演练、全21测试执行、提交或部署。机读结果evaluation/product/aqua-w1-worktree-allowlist-20261121.json；报告docs/05-validation/AQUA_W1_RUNTIME_DEPENDENCY_RETENTION_AND_ARCHIVE_REVIEW_20261121.md。

### 2026-11-21 · Worktree审计/正式混养测试入口PASS，全面归档与发布OPEN
- Git只读证据：main HEAD e446d987，实际3215未跟踪文件、258跟踪修改、3删除，混合重要源码/图片/专业数据库/用户验收；不执行全清、批量删除或强制版本归一。
- `test:compatibility`→7项service/positive proof/GH/替代/symmetry/配对边界/用户结论；`test:compatibility:legacy-engine`隔离旧内核；smoke保留`compatibility-domain`。精灵鼠仅有源`predation_scope_uncertain`谨慎。用户结论旧三鱼12→8条仅改善bioload警示，整组仍`insufficient_data`，且红绿灯×熊猫鼠GH端点警告保留，`test:compatibility-user-conclusion` PASS。
- 两条module smoke、legacy-engine、regression-gate、check:api、git diff check真实EXIT0；435对顺序对称。约21个未逐项审计legacy imports、完整工作区分组/安全归档、RAG整链和Production仍OPEN。报告`docs/05-validation/AQUA_WORKTREE_TEST_ENTRYPOINT_CONVERGENCE_AUDIT_20261121.md`。

### 2026-11-21 · GH+可解释候选+Chrome390/1440局部PASS／真实整缸与外部API OPEN
- GH已审字段传入Domain、冲突/仅端点/相交三分、实测GH不符、无GH不得发明、品系不默认继承；`test-aqua-reviewed-gh-compatibility-20261121.ts` PASS。
- 旧算法筛出替代候选0/16，按已审最低群体数/清楚标记的探索数量处理后15/16有待核验候选、16/16 GH证据、0绿色；`test-aqua-gh-user-combination-batch-20261121.ts`、`test-aqua-compatibility-reviewed-alternative-screening-20261121.ts` PASS。100cm缸不会出现已审120cm最低缸长的物种，160cm可显示为待核验。
- `test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test:compatibility-service`、`check:api`、`build` PASS；真实Chrome390px/1440px `test-aqua-aquarium-screened-alternative-user-flow-20261121.mjs` PASS：pH/GH未测仍显示3个待核验候选及缺口、可点击换选和重算、0 JS异常/新增鱼/绿色授权。0/21正向PairRule不变。真机Safari、真实鱼缸历史数据刷新读回/三鱼整缸与外部API合法入库尚未验收，不能宣布M1→M4全部完成。报告`docs/05-validation/AQUA_GH_ENGINE_EXPLORATORY_ALTERNATIVES_AND_API_GAP_20261121.md`。

### 2026-11-21 · 新配对候选筛选PASS／科学正向FAIL
- 11严格已审单种/29水质交集候选，2原Publisher/3条直接关系；`test-aqua-new-positive-sourced-pair-evidence-holds-20261121.ts`和`test:compatibility-service`本轮真实exit0，负例保留、未入缸。独立ModelScope Reviewer transport/timeout无有效回执，科学许可及来源使用权限未批准，仍0/21 compatible。证据`docs/05-validation/AQUA_NEW_REVIEWED_POSITIVE_PAIRS_SCOPE_AND_HOLDS_20261121.md`。


### 2026-11-21 · P0两鱼鱼字段级真实科学验收（反例PASS、正向授权FAIL）
- `scripts/aqua-two-pair-dimension-scope-science-audit-20261121.ts`PASS：精确种身份、各专业来源值、PH/GH/温度区间算法（无交集与端点分离）、群体/繁殖/版权各自HOLD；`aqua-two-pair-original-publisher-recheck-20261121.py`PASS（3原Publisher5原段落SHA一致，只保存<=22词定位）。
- `aqua-two-pair-independent-science-review-20261121.ts`真实Qwen3.5/ModelScope请求HTTP200约30.3秒、先任务落盘后计费调用、原始模型响应优先保存，2对都conflict、不允许green；独立Reviewer文本**不能升级科学权限**，未重发旧lost请求。
- `test-aqua-two-pair-independent-science-scope-20261121.ts`PASS（含伪造模型批准仍阻断），旧`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test:compatibility-service`、`check:api`均PASS；21条reviewed配对中0 compatible，未更改权威、无Production发布。详情`docs/05-validation/AQUA_TWO_DIRECT_FISH_PAIRS_FIELDWISE_SCIENCE_REVIEW_20261121.md`。

### 2026-11-21 · 专业配对原文来源＋独立Reviewer（来源流程PASS／正向许可FAIL）
- 原Publisher实抓4页面、5个不超过22英文词的可核查原文定位及SHA；现有已审物种字段结构化复用，分流鱼鱼2组、鱼虾域外2组，未复制全文。卡片来源不能自动签发PairRule。
- ModelScope独立Review宝莲灯×荷兰凤凰真实HTTP200/6881ms，原段SHA一致、sourceSupport=partial、pairExact=false、lifeStagesVerified=false，0正向；孔雀鱼×红绿灯初次调用回执丢失记POST_CALL_RESULT_LOST并禁止自动重发；全部4组HOLD、21/0基线不变。
- `scripts/aqua-direct-pair-source-independent-review-acceptance-20261121.ts`、`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test:compatibility-service`及`check:api`真实EXIT0。全量历史Pygmy Cory FAIL/ G3 M0 Production BLOCKED。报告`docs/05-validation/AQUA_DIRECT_PAIR_PROFESSIONAL_SOURCES_AND_INDEPENDENT_REVIEW_20261121.md`。

### 2026-11-21 · 3D主场景右栏与替代物种保守展示（局部真实PASS）
- 实际Chrome390/1440：`test-aqua-aquarium-scene-right-drawer-20261121.mjs`确认混养/时间线右侧、关闭回原路由、Canvas DOM身份及stage宽度保留、各视口1处混养入口、uncaught[]；`test-aqua-aquarium-existing-dialogs-right-rail-20261121.mjs`设置/名册/生态档案均贴右且场景保留；`test-aqua-aquarium-record-daily-right-rail-20261121.mjs`记录生物/每日巡检右侧且未入鱼；`test-aqua-aquarium-screened-alternative-user-flow-20261121.mjs`已审红绿灯群居不足解释/无候选单养分缸/没有伪安全结论。
- 安全：`test-aqua-compatibility-reviewed-alternative-screening-20261121.ts`反例100cm缸排除120cm候选，160cm只出现“待核验”候选但仍无入缸权限；原`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test:compatibility-service`均PASS；最终check:api+build:web EXIT0（3350 modules/6.75s）。
- Scope caveats：没有证明每种鱼存在已审正向配对（实际0/21），没有测试所有入口/真机Safari相机zoom数值；原全量Pygmy Cory测试FAIL、P2性能OPEN、G3/M0/Production BLOCKED。报告`docs/05-validation/AQUA_SCENE_SIDE_RAIL_AND_EVIDENCE_ALTERNATIVES_20261121.md`。

### 2026-11-21 · 正向混养科学许可局部门禁PASS，全套回归FAIL
- 真正审计21条已Review直接Pair Rule：**0条正向compatible**；不能把没有命中硬冲突等同已证实可混养。原阿卡西短鲷＋红绿灯＋熊猫鼠（3个两两配对无直接正向审核）从旧compatible降为insufficient_data，3项专业缺口由Aqua负责而非用户补论文；仅用户可知的长宽高、pH/水温、明确个体阶段归用户填写。
- 正向许可门禁复核：规范身份、8类已审核行为/捕食/领地字段、逐对直接引用、空间、实际水质与lifeStage；缺任意正向证明禁止绿色/实际planned addition，未新增科学事实。原半月斗鱼×孔雀鱼not_recommended、黑裙鱼×孔雀鱼caution保留；后者加第三未知配对后整体资料不足但已知追鳍提示保留。
- 本轮实际重跑脚本`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test-aqua-positive-compatibility-gap-owner-20261121.ts`均exit0；真Chrome390/1440正向证据UI各exit0，显示“资料不足·暂不入缸”/3组缺直接来源，A缸未加鱼，无JS异常。**完整`npm run -s test:compatibility`仍exit1**，已有Pygmy Cory group/space/prey-vulnerability断言失败，根因和历史先验尚未证明，不能宣称全套PASS。
- 专业配对覆盖仍LIMITED：308适用物种、148有效运行时档案、21直接已审pair（0正向）；数据科学准入不能以测试通过替代真实配对事实。报告`docs/05-validation/AQUA_POSITIVE_COMPATIBILITY_SCIENCE_PERMISSION_GATE_20261121.md`，Production仍BLOCKED，未commit/push/deploy/生产DB写入。

### 2026-11-21 · G3水质R3→R5真正Reviewer字段级验收：局部交接PASS／产品FAIL
- R3原始3条原子事实独立支持但sourceEffectProofAdmitted=false，reviewedBothAlternatives=false；原追问无多来源关系审。测试修正：仅用户首问真实对比两边、审过且实际展示的原文才写入SHA账本，新USER观察→多源独立Reviewer、逐实际结果矩阵、第二Reviewer不降低审查。
- R3直接SHA来源凭据做5次真ModelScope独立审核/83.7s：Seachem杯底沉积＋上层变清有限支持，其余来源/现象unresolved，不证明唯一病因。R5新题真正HTTP两轮：首答3审核事实、2可见来源但PARTIAL；追问真实multiRoute=true，2来源2Reviewer且0支持，QA FAIL。R4首答ModelScope CONNECT_TIMEOUT是网络失败。
- R5保存首答事实直审过滤后的3条物理结果：2真ModelScope/24.6s，Aqueon unresolved，Seachem reviewer1提议supports却semanticAxes=false，严格阻断第二审，最终unresolved；新增reviewerMissingSemanticAxes可在下一新题进一步定位具体轴。严格科学门禁仍FAIL。
- 所有新增本地无预制、注入负例、安全双侧SHA保留测试、npm run -s check:api退出0；完整报告docs/05-validation/AQUA_G3_R3_TO_R5_REVIEWED_FACT_AND_CROSS_TURN_RELATION_20261121.md。不得以局部Reviewer执行当作四领域QA通过；G3 BLOCKED/M0 FAILED/Production BLOCKED。

### 2026-11-20 · 图鉴“去完善鱼缸”与鱼缸资料入口双视口实际验收（PASS）
- `scripts/test-aqua-ui-atlas-complete-tank-and-modal-20261120.mjs`两次实际Chrome390/1440最终均exit0，无React未捕获异常。图鉴settings实际按钮→Dialog遮罩高于筛选工具栏→关闭，z桌面80<modal120、手机10<modal120。
- 红草尾孔雀鱼原卡详情→选择B缸→未配信息直接入缸disabled→真实点击`去完善鱼缸`→地址`/aquarium?tank=tank-B#settings-parameters`→参数编辑弹窗→实际选25°C保存；手机顶部现有当前B缸与编辑文字入口、桌面亦可见→尺寸预设60×30×35实际保存→刷新B温度/尺寸保持；A维持100×45×45、25°C且A/B均无自动入鱼。
- `npm run -s check:api` exit0，`npm run -s build:web` exit0、6.34s，依旧大chunk警告；未重跑整站六模块所有异常分支，不以此关闭G3真实Reviewer(首答0/4、History2 0/4)或P2冷启动性能。报告`docs/05-validation/AQUA_UI_ATLAS_TANK_EDITOR_CLICK_AND_ZINDEX_20261120.md`。Production BLOCKED。

### 2026-11-20 · P2类型/构建PASS与真实性能、P0新四域质量FAIL
- API TypeScript `npm run -s check:api` exit0；完整Web `npm run -s build:web` exit0，3350 modules、6.22s；大chunk>500KB警告未关闭。
- 真实Chrome 390/1440三页新context及刷新12次（已修移动端/桌面响应式前置条件）可操作约5.9–6.7s，发布API五次HTTP200耗时1.1–3.7s，另浏览器4.2s；src/main.tsx挂载前等待权威hydrate。性能尚无优化后对照PASS。
- 新4域 ModelScope/百炼 SSE（非预制/非重复刷通过），严格首答0/4、History2 0/4。水质修通用两侧意图后真实Reviewer批准3条事实，但不同可见结果未核实仍PARTIAL；混养Reviewer拒绝5条且无入缸许可；疾病缺独立Reviewer；水草模型finish_reason=length截断空答。可见安全PARTIAL失败回归仅注入合同PASS，不能计云Reviewer通过。
- 证据`docs/05-validation/AQUA_P2_BUILD_COLD_START_AND_G3_REAL_REVIEW_20261120.md`；G3 BLOCKED / M0 FAILED / Production BLOCKED。未commit/push/deploy/写生产DB。

### 2026-11-20 · 最新二级页深度双视口验收（真实Chrome 12/12 PASS）
- `scripts/test-aqua-ui-secondary-deep-matrix-20261120.mjs`：390px 6/6、1440px 6/6、均exit0及uncaught[]。图鉴品系`sp_0143`原卡收藏/详情关闭/刷新；Search结果定位后浏览器返回保持q、点实际无可见文字箭头回图鉴；Compatibility B资料不足→真实编辑弹窗取消→相同两物种及B刷新；Aquarium B尺寸60×30×35保存/刷新且A不变、两缸0鱼；Care `care_01`收藏/点击可见关闭/刷新；Collection双类收藏取消删除保留、确认删除刷新消失。
- 独立`test-aqua-ui-two-tank-user-flow-browser-20261120.mjs`双视口真实B缺尺寸→填75×40×30→保存/原候选/刷新PASS。实际安全权限未放宽。
- 本地云内容：Supabase Aqua官方publishable只读连接，API`content-bootstrap` HTTP200、source publication-snapshot、486物种/41文章，health200，SQL只读527发布快照。无生产写入。尾延迟、全量构建及RAG Reviewer/History2仍未通过。**G3/M0/Production BLOCKED**。下方旧FAIL为历史阶段性证据。

### 2026-11-20 · 二级页真实流程验收（局部通过，整体验收BLOCKED）
- 真浏览器390px B缸缺资料入口及B尺寸弹窗可打开，选中目标ID相符；但是Preset/保存点击或弹窗加载偶发20–80s超时，**B保存→重算→刷新→A未变完整任务未PASS**。
- 真浏览器390和1440图鉴品系`sp_0143`搜索展开/定位已有原卡、输入收起、未生成第二卡/弹窗两次PASS（62.9s/81.8s）。独立首屏/路由不代表全部页面可靠。
- 图鉴混养导向正式`/compatibility`与前置四态结果已改代码；单缸导航栈`AQUA_COMPAT_SETTINGS_RETURN_NAV_STACK_PASS`和两缸ID合同PASS，6入口TSX语法解析PASS；未取得完整Vite构建或所有视口的正式用户任务PASS。
- 390px六模块点击串联测试当前已观察图鉴search控件超时、全局搜索路由goto超时、混养结果入口PASS，其余按最终证据逐项补记。RAG云Reviewer仍不通过；M0/G3/Prod阻断。

### 2026-11-20 · 两鱼缸身份与G3条件结果LOCAL验收（局部）
- `test-aqua-compat-selected-tank-and-resume-20261120.ts`两缸身份、缺证不跳水质、保存目标与returnTo同ID及恶意route拦截PASS；缺容量与补容量的旧专业规则回归PASS。
- `test-aqua-g3-source-condition-outcome-user-anchor-20261120.ts`真实SHA专业短文与注入Reviewer双侧条件/结果/USER观察正反PASS；只测试合同，未取得本轮真实独立云审核。
- 390px真实网页交互未完成，API check和Vite build超时，工作区历史Dirty whitespace导致全文件diff-check失败；不能宣布网站/科学验收完成。G3/M0/Production BLOCKED。报告`docs/05-validation/AQUA_UI_COMPAT_SELECTED_TANK_AND_G3_RELATION_20261120.md`。

### 2026-11-20 · 本地条件/结果比较与混养指代路由回归
- 本地证据：先前合成向量/注入Reviewer的两条原文条件曾被误记完整比较；在不减少原子Reviewer、安全权限审核前提下，新增每侧不同原文效果＋USER效果的严格核验，该合同改为**条件真实/比较PARTIAL**且回归PASS；两篇来源不冒充关系、结果维度负例、API检查、Git diff check PASS。
- 同一真实Reviewer原文支持（c1/c2/c3）不等于最终Audit接纳（仅c1）：新字段`atomicAccepted`/`atomicRejectionReason`能在后续实验提供准确区分，但旧水质c2/c3原始回执没有保存拒绝理由，故**字段级完整因果定责未验收**。
- 混养USER指代延续本地定向PASS，修改后真实SSE尚未验；另一批四域真实首答0/4，完整有效两轮0/4，耗时及问题见`docs/05-validation/AQUA_G3_FIELD_EFFECT_COMPARISON_AND_USER_QA_20261120.md`。本地改造未达到可发布产品品质。G3/M0/Production BLOCKED。

### 2026-11-20 · Reviewer关系交接＋四域真实History2结果
- **局部合同PASS**：本地双canary中，真两备选用户问题由原`AQUA_G3_DOC_ATOMIC`一次独立核查两侧原文条件，SHA、四轴、同侧不同文档不能冒充双侧、伪造原文及危险操作权限均维持拒绝；完整注入合同1 Writer＋1 Reviewer且无传统Reviewer额外调用（`test-aqua-g3-cloud-comparison-handoff-20261120.ts`）。本轮也修正TypedRunner漏导入导致的比较路径ReferenceError。
- **真实产品验收FAIL**：4个领域各1个全新首答及1个新观察追问，首次0/4、有效两轮0/4。水质首答59.165秒/追问18.587秒，1 Writer＋1原子Reviewer，`c1`细菌侧批准但`c3`颗粒侧即使模型初步支持仍被最终来源放行拒绝，故PARTIAL；未取得确切`c3`程序拒绝理由前保持现状。
- 疾病首答28.730秒机器质量PASS但无独立原文审核，故产品FAIL；追问49.130秒独立审核只支持一般可能性。混养首答21.765秒`answer_contract_invalid`，追问23.439秒无来源审核。养护首答59.112秒保留2条、1条因英文证据不能支持强化措辞被拒；追问21.520秒`answer_contract_invalid`。
- 记录详见`docs/05-validation/AQUA_G3_FOUR_DOMAIN_SOURCE_APPLICABILITY_REAL_TWO_TURN_20261120.md`及对应4个原始JSON，不能把数值检索15/15或合同Mock测试宣称完整RAG PASS。API类型检查此前单独PASS，最终组合验证出现工具超时，标记未验收；G3/M0/Production继续BLOCKED。

### 2026-11-20 · 来源适用性与真实用户价值验收
- **局部工程PASS**：20项水质／鱼体临床主语与否定范围回归；跨领域任务判定为distinguish；两独立来源不能强行判任务完成、错误结果维度仍拒绝、统一G3 Writer→Reviewer合同PASS；API类型检查PASS。
- **真实首答仍PARTIAL/PRODUCT FAIL**：同一新问法“清理过滤棉后水乳白、鱼没有浮头，如何区分细菌浑浊与滤材碎屑”，现可进入百炼真实检索与ModelScope Writer/Reviewer；Reviewer审核接受3条有原文的因果/迹象，但缺两条件/结果方向的独立成对证明。最终答案尚非可核验的两方案区分，G3仍BLOCKED。
- **耗时改善**：第一次全链路61.105秒（Writer2、Reviewer1），优化后45.510秒（Writer1、Reviewer1），少一次无增益Writer；仍显著慢于理想实时首答。
- **未通过旧回归**：`test-aqua-m0-g3-first-answer-evidence-task-20261115.ts` 现有展示文案断言未对齐；不算全套PASS。独立Source适用性/真实盲测/History2/正式页面未通过，M0和Production继续BLOCKED。
- 检查证据与精确下一项：`docs/05-validation/AQUA_G3_SOURCE_APPLICABILITY_AND_FIRST_ANSWER_20261120.md`。

### 2026-11-20 · 单一G3检索入口／四域Top5门禁
- **工程部分PASS**：仅本地双canary `AQUA_G3_DOCUMENT_FIRST_CANARY=1`+`AQUA_G3_HYBRID_RETRIEVAL_CANARY=1` 复用Canonical Reviewed入口与SHA验证英文Publisher，现有Writer/独立Reviewer和操作安全门禁均保留；旧默认路径不变。隔离单元向量测试Rank LLM0、Writer1、Reviewer1；真实模型缺失时调用0。
- **真实检索BLOCKED**：16题（疾病/混养/水质/养护各4），已有原文正例15项，中文BM25 Top5 0/15；1道具体混养组合缺直接专业来源。Ollama专用`qwen3-embedding:0.6b`未安装，实际hybrid Recall@5不可计算；合成向量PASS绝不等于真实召回PASS。
- **本地回归PASS**：`npm run -s check:api`、`npm run -s build`、父级许可上下文、Reviewed Care索引及Ollama协议合同。未完成真实来源对象方向审核、4域正式首答/History2/React验证，故G3/M0/Production继续BLOCKED。报告：`evals/aquarium-qa/AQUA_G3_FOURDOMAIN_HYBRID_TOP5_20261120.json`。

### 2026-11-20 · 检索与原文上下文联合验收（生成简化暂不放行）
- **父级上下文PASS**：仅CC-BY-4.0官方PMC/Europe PMC全文；≤3个连续窗口/窗≤2400字符；原始全文SHA、窗口SHA、表示URL、归一化文本偏移和许可相互匹配；同一窗口上下文进入Ranker/Writer/Reviewer，引用必须是同窗连续原文。非CC-BY/元数据错配回退短摘录，且不增加科学或操作权。
- **本地合同PASS**：新增1866字符窗口、20个子段、Reviewer同窗引用、四轴审核通过；非CC-BY、错SHA、错误主机负例拒绝；内部指南完整上下文仍仅编辑提示。
- **本地构建与回归PASS**：API类型检查、完整本地build、ExternalEvidence/Provider/RAG/Rerank、NCBI mock、父窗口/Reviewer、BM25、Ollama适配器合同、Active Stage审计、YAML解析及diff检查通过。该项只证明代码/合同完整，不替代真实向量召回与生产用户验收。

- **语义检索仍FAIL/NOT READY**：真实多语言Embedding未安装，中文BM25四域有限相关Top-5为0/5；模拟向量只证明接口合同，不计召回。关闭条件：真实模型和真实四域盲测，来源存在时Top-5召回≥90%、错对象0、无源显式SOURCE_GAP。
- **生成链下一门禁**：只有检索PASS后，才简化为一次Writer＋一次独立Reviewer（仅新主张）；随后四域首答、用户新观察History2、React390/1440另行验收。G3/M0/Production当前仍BLOCKED。

### 2026-11-19 · 新P0：检索独立验收（与生成/Reviewer分开）
- **当前仅检索实验原型PASS，不是P0已完成**：30实际SHA英文Publisher短段的中文四域Top5有限相关原文候选BM25命中0/5，英文正例命中；本地BM25+可插入向量RRF以及Ollama localhost/文本SHA的模拟合同测试通过。**真实Embedding未安装，向量实际Recall、混合检索正式SSE均未测试**；合成向量不计准确率。
- **P0.1 检索通过要求**：已取得许可、模型ID/尺寸/来源版本可证明的真实多语言Embedding；将现有Review结构化字段/已核Publisher文档纳入一个来源权限合同，不新建问答模板。四领域陌生题、所有确有合格来源的Top5有效相关召回目标≥90%，不支持的因果/错主体来源不放行，无专业证据的题明示SOURCE_GAP。逐题有检索延迟、候选、source ID、条件/结果和权限记录。
- **P0.2 随后生成通过要求**：Qwen Writer新主张按subject/condition/relation/outcome/polarity交给独立Reviewer，危险操作另审；收敛多模型调用、ModelScope传输超时而不绕审；完成四域新首答＋用户新观察历史2、React390/1440及真实质量门禁，才重新判断G3/M0/Production。现仍BLOCKED。

### 2026-11-19 · 专业既有事实联合覆盖＋四个全新领域 Qwen/Reviewer 质量验收
- **数据门禁 PASS**：canonical 1715、Species Review819、Care新专业Review 2/2已接入、Care pending237未升级、G3既有短原文30及19 HOLD身份/权限保持。无0→1库和外部抓文，原关系许可与物理操作HOLD。
- **真实4首答/新观察：科学产品 FAIL**：鱼健康51.424s 泛化来源且未分辨个体；植物0.444s错出域；水质3.963s机器PASS但引用鱼病资料（Product否决）；设备0.817s触发安全HOLD不答题；有效首答0/4，完整有效History2 0/4，新观察诊断均已执行但首答无效不可冒充完成。修改后定点水质26.175s真Qwen+Reviewer/水草41.825s真Qwen+Reviewer均找到领域正确来源，仍缺Reviewer批准的具体有增益比较/条件，QA FAIL。各自追问仍网络不稳。
- **局部工程PASS**：USER否定症状不会误触鱼病来源但真阳性仍识别；水草既有目录群名在G3分支前路由；独立Reviewer与原安全门禁保留；四域causal验收追加`independentNewClaimReviewPerformed`与`independentlyReviewedUserTaskComplete`条件，杜绝机器假PASS进入History2。回归、API、Web build、治理 PASS。
- **发布未通过**：四域真实因果/USER新观察稳定性与React390/1440本轮未验，ModelScope连接超时，G3 BLOCKED / M0 FAILED / Production BLOCKED；证据`docs/05-validation/AQUA_REVIEWED_COVERAGE_FOUR_NEW_DOMAIN_REAL_QWEN_20261119.md`。

### 2026-11-19 · 已审孔雀鱼水温→加热设备必要性首答 · 本地证据
- **局部功能PASS**：截图原题先前核验资料失败、错问病因，原实际已审`species:sp_0436:environment`/FishBase 18–28℃；修复字段同义检索`加热棒→environment.temperatureRangeC`，仅唯一种+真实审来源、只做水温稳定性条件判断，不将物种记录范围升级最佳恒温数字/电气装拆许可。不同已审物种4/4真实Express SSE机器QA PASS，来源可点击，任何ModelScope Writer调用0；八项历史症状对话后新题同样PASS，无旧病因继承。
- **真实UI PASS**：Chrome headless本地React390px/1440px由真实输入框与提交按钮发SSE，用户可见「直接回答/如何判断」、正确数字和FishBase引用，无前端JS错误、无横向溢出。文档`docs/05-validation/AQUA_G3_GUPPY_HEATER_REVIEWED_TEMPERATURE_INTENT_LOCAL_REAL_UI_20261119.md`。
- **产品主线仍FAIL/未验**：这一条已审事实快捷证据链≠多来源RAG Writer／Reviewer问答，四个陌生领域0/4真实首答、独立Review延迟、真实连续7轮、老网页实际升级、真实Production发布仍未通过。G3 BLOCKED M0 FAILED PRODUCTION BLOCKED；只有本地代码通过，没有用户侧正式上线。

### 2026-11-19 · 同一已有专业知识检索层＋四个新领域真实用户QA
- 数据门禁本地PASS：1,715单元中原237 pending不晋升；专业原文核验片段28条与两条既有已Review行为事实短引文在同一DocumentFirst检索，校验Publisher URL、原始Quote/SHA、既有Registry，文档**30条**；不存在批量引入新FishBase或手动逐篇制作事实库。对既有31 source-checked candidate（8可原子映射、23暂未）独立专家许可和版权未签的不得冒充直接科学答案。
- **新真SSE FAIL**：鱼健康/水草/水质/设备四个全新首答0/4产品质量PASS；鱼健康65.031s error+无首答；水草2.201s错误出域；水质10.509s模型连接失败；设备43.719s气泵故障引用不适用过滤器，独立Reviewer正确HOLD。首答失败后旧脚本发送的3个追问不计真实用户合格history2。经G1修复水草问答不再出域，但真实ModelScope首答/追问0/2合格，首答仅模型一般假设、追问有原来源仍信息增益不够。
- 安全/回归：通用物种Catalog水草领域识别、DocFirst source registry保护、独立审核、HTTP200不能代替QA、Source-only/citation-only与实际动作权限分离、审查错绑负例、API/Web构建PASS。**尚未取得四域连续追问/跨领域稳定性、真实React390px/1440px用户验收，G3/M0/Production BLOCKED**。报告`docs/05-validation/AQUA_FOUR_DOMAIN_EXISTING_SOURCE_COVERAGE_REAL_QA_20261119.md`。

### 2026-11-19 · 两次模型职责与40秒共享预算 LOCAL验收
- **工程PASS**：仅原G3多已审事实LOCAL canary内，动态Writer/独立Reviewer阶段分别≤18秒，合计40秒并为Reviewer预留12秒；不重审原Reviewed字段、不额外添加模型/知识库、不重试此链路网络错误。模拟4条完整runner正负路径（独立Review成功/Reviewer网络失败/Writer空主张/用户取消）都保持Reviewed来源和实体权限HOLD。Provider+budget正反模拟、API检查、Web构建、治理PASS。
- **真实QA局部PASS**：一次 ModelScope Qwen+local Express/SSE，首答问“偶尔追就停，接下来观察什么”21.070秒（Writer11.912、Reviewer8.976），下一轮USER报告追咬持续追问16.972秒（Writer7.394、Reviewer9.455），两次真Reviewer新主张支持/机器QA **2/2 PASS**；来源仅既有Merck/Aqueon，无原文新抓取、无人身/鱼缸实际物理操作授权。
- **发布级仍FAIL/NOT TESTED**：一次2/2不能算重复稳定；先前0/8跨域、第三轮反向USER观察与独立真实React390/1440均未通过/未复验；ModelScope本底网络连接偶发超时仍未知。维持G3 BLOCKED、M0 FAILED、Production BLOCKED。报告`docs/05-validation/AQUA_G3_TWO_CALL_ROLE_AND_DEADLINE_PRODUCT_ENGINEERING_REAL_20261119.md`。

### 2026-11-19 · 已审事实→动态新解释→审核后的条件/只读下一步
- **本地工程 PASS**：按source ID单条新主张Reviewer，双条件原文由原canonical 已reviewed事实精确回绑；如果用户明确问「接下来观察什么」，安全限定自然行为持续的只读核对，在既有`admitAquaG3DiscriminatingCheck(...requireSourceOrTimeline:true)`与`admitAquaPassiveObservation`均通过时才向用户显示；7个伪来源/伪引用负例及药物、电气、混养新增越权仍HOLD。Reviewer非法额外支持或伪造索引不能被采纳。Web/API/Provider/治理全部本地PASS。
- **真实受控新题局部 PASS**：用户「偶尔追一下就停，接下来该看什么」→ModelScope Qwen新关系 1/1 独立Reviewer支持、Merck+Aqueon真实SSE来源与安全只读下一步、HTTP200、本地最终QA PASS，13.748s，无外站原文搜索。
- **真实连续用户路径 FAIL**：下一轮用户补充「追咬未停止」→ModelScope Writer连接UND_ERR_CONNECT_TIMEOUT，20.844s返回PARTIAL，0新增可审关系；另一新问法纠正Harness后首答QA FAIL/no_useful_next_step，Reviewer43.172s首答55.651s，追问QA PASS，整对1/2。旧四领域8轮0/8 QA及三轮反向压力不因此修改。G3 BLOCKED、M0 FAILED、Production BLOCKED，不标完成。报告`docs/05-validation/AQUA_G3_DYNAMIC_DISCRIMINATOR_HANDOFF_SOURCE_FIRST_REAL_QA_20261119.md`。

### 2026-11-19 · 新关系字段级追责、已审专业Care和真实USER连续追问
- **双鱼反证**：Qwen提出“pH6–7和7–8.2只有数值7交集，所以同时最佳生长水质很难维持”被真独立Reviewer以`unsupported_mechanism`拒；水温20–26℃一致获支持；现在多字段任务只有所有相关新维度都有证据关系才完整PASS，否则局部显示+整体PARTIAL，绝不以一条已审事实替代全问题。
- **真实ModelScope+本地Express SSE CARE小范围成功一例**：同原Merck＋Aqueon已审条件，短暂追咬已停止→随后持续追咬两个USER turn，独立Writer/Reviewer均真调用，SSE QA**2/2 PASS**，约17.8/14.5秒、没有新外站搜索或实体操作权限。
- **可靠性仍FAIL**：同证据3-turn反向观察压力跑出**0/3 QA PASS**，涉及Writer没有有效只读区分下一步、独立Reviewer偶发非JSON/55s超时、来源factIds子集误引用。现已逐条错绑HOLD、不消除独立Review，开启LOCAL结构化JSON与bounded Reviewer模拟请求PASS。最近真实bounded首答即便两个解释审核通过，缺有意义的区分步骤仍QA FAIL。**真实稳定性/四领域/真React未关闭，G3 BLOCKED、M0 FAILED、Production BLOCKED**。
- 非模型防误放、原Provider配置兼容、API TypeScript和Web构建PASS；真实新Qwen输出质量和费用/速度未合格。报告`docs/05-validation/AQUA_G3_CARE_MULTI_FACT_FIELD_REVIEW_REAL_HISTORY2_20261119.md`。仅本地，未部署、未生产写入。

### 2026-11-19 · G3多事实动态生成与只审核新主张：真Qwen/SSE 1/2局部QA PASS
- **来源核验**：复用同一canonical index，2鱼×水温/pH 4条reviewed事实／1鱼×水温/体长2条reviewed事实，所有来源仍由现有registry/adapter复查；未录入额外FishBase或Publisher全文。
- **独立主张审核真实执行**：ModelScope Qwen Writer提出新关系→第二次真正独立Qwen Reviewer仅看到**新主张**和其已审依据：两鱼对比Reviewer 0/1而整体FAIL；单鱼复测Reviewer 1/1、SSE本地用户机器QA PASS（约13.8s）。此前首版“1条越权→全部抹除”的因果已字段级定位并修为逐条保留；第一次单鱼模型过度推断“小型鱼类”不算专业审核通过，追加来源字段权限否决并复测。
- **工程PASS并不等于产品发布**：纯函数正反测试、新数字/类别/伪citation/错误Reviewer行/药物及混养负例、原简单事实查询安全回归、API与Web构建通过。真正多领域与history2仍未覆盖、4域×2轮原0/8产品QA FAIL，G3 BLOCKED M0 FAILED Production BLOCKED。详`docs/05-validation/AQUA_G3_MULTI_REVIEWED_NEW_CLAIMS_REAL_20261119.md`。

### 2026-11-19 · G3已审结构化事实统一检索：真实本地三题3/3 PASS，但Writer通用性未验收
- **真实SSE LOCAL PASS**：原统一canonical检索池1715单元（819 species_fact、2专业Care已审事实），选中已审黑裙鱼/水温20–26℃、月光鱼/水温20–26℃、Aqueon拥挤/争斗条件事实；3 HTTP200、可追溯Sources、无新Publisher抓取、最终机器QA 3/3 PASS；关闭额外Writer后的相同三题复验仍3/3 PASS，分别约51/8/170ms，仅代表这三个直接事实请求；这只代表原有事实的正确呈现，不代表新专业来源签核。
- **安全负例**：11类混养、药物、电气与上下文错误不得借已审事实放行；纯事实无无意义下一步可PASS，但混养/诊断/因果仍需有据；新增三只鱼继续被识别为livestock_change，外部伪来源不借用Reviewed事实权限。既有通用QA正反和API/Web构建须保留。
- **真实模型生成未通过**：三次Qwen自由改写均返回了模型响应，但严格新claim审查0/3 PASS，系统保留原canonical事实；“模型自由生成多领域新解释”NOT TESTED/P0仍BLOCKED。新增FishBase reviewed字段0；真实React390/1440新交互、四领域多轮仍未PASS，M0 FAILED/Production BLOCKED。详`docs/05-validation/AQUA_UNIFIED_REVIEWED_RAG_REAL_SSE_LOCAL_20261119.md`。

### 2026-11-19 · 全域数据优先政策与本地G3外站补证门禁
- **局部PASS**：新`decideAquaG3PublisherAcquisition`无模型正反9/9：功能未启用、已有历史、local complete、只有Reviewer失败/安全下一步缺失、预算不足均不联网；真正无可信源、明确选段缺区分条件在开启且预算足时才允许外部候选；不可将来源候选升级Reviewed或实体操作权限。三源独立Review负例仍all unresolved；API TypeScript、Web构建和本次变更范围的定向diff检查PASS；全工作区无范围diff检查因已有无关文件空格问题仍FAIL，未擅自清理。
- **NOT TESTED / BLOCKED**：真实云端补证运行时、总P95成本及完整React路径未复测；结构化FishBase生态字段仍未晋升现有养护权威层；RAG真实4域×2轮0/8任务QA PASS（失败）；G3/M0/Production BLOCKED。无push/deploy/Production。详见`docs/05-validation/AQUA_DATA_FIRST_CARE_RAG_SOURCE_POLICY_LOCAL_20261119.md`。

### 2026-11-19 · 多来源分批审核有条件改善，不构成 G3 PASS
- 本地静态 PASS：按源拆分最多3条来源、Reviewer负例全 unresolved，索引/原文不可交叉；第一审主USER结果必须单独证明，第二审对各新结果逐条同源/同方向复核，缺省/伪造/非必要条件弱化仍阻断；入鱼/水草语境正反安全回归和 API 类型检查、Web build PASS。
- 真模型 QA **FAIL**：原始4域×2轮 0/8；修后水草2轮 0/2（路由纠正、证据关系未补）；分源水质2轮 0/2（1来源2项有限supports、白雾unresolved、没有审核认可下一步）。不做线上启用；分源追问38.7秒3次Reviewer请求，性能成本另设门禁；最终用户任务、双设备真实Chrome未通过。报告`docs/05-validation/AQUA_G3_SOURCE_ISOLATED_CROSSDOMAIN_REVIEW_REAL_QA_20261119.md`。

### 2026-11-19 · G3通用Reviewer程序局部PASS、四领域用户质量FAIL
- **科学审核本地回归PASS**：Publisher原文SHA/逐字条件、USER本轮结果/方向，Reviewer1和Reviewer2必须认可相同USER短句；第二审漏项只保留双核验单项，未审结果unresolved；伪造引用、第二审改用第一审拒绝的结果、非必要条件反推削弱仍拒绝。分项拒绝码、时间语义和问句误分类回归PASS；`npm run -s check:api` / `npm run -s build:web` PASS。
- **真实任务0/8 FAIL**：ModelScope+本地Express SSE新鱼健康、水草、水质、设备共4首答+4真实history2全为机器质量FAIL；误路由、错误任务权限、缺针对性原因与真正有信息增益的下一步尚未解决。修后水质双轮有Seachem一项原文→USER结果双Reviewer支持，其他不确定，整体QA仍FAIL。末次问句识别改动未再实测云端/双视口；不得宣称修后四域PASS。Care18其余六动作HOLD、物理执行0、G3/M0/Production BLOCKED；无GitHub/Production部署写入。证据：`docs/05-validation/AQUA_G3_CROSSDOMAIN_REVIEWER_FIELD_AND_REAL_HISTORY2_20261119.md`。

### 2026-11-19 · 正式路由省略主语追问本地PASS／四领域真实质量FAIL
- **LOCAL API CANARY PASS**：同一正式Express JSON+SSE端点的本地显式启动，真实Qwen3.5:9b Reviewer核验Merck原句及实际展示，持久对话上下文从USER而非Assistant得知“追咬→现在停了”；JSON未确认状态、用药/话题切换负例及Production禁用保护实测。两视口390/1440真实Chrome、历史0/2及来源条件首屏可见，4/4 PASS；API类型检查PASS。全部仍为本地且只覆盖Merck；不能将本地路径、真模型调用或HTTP200冒充Production上线。
- **FOUR-DOMAIN FAIL**：新题鱼鳍发红无源拒绝；水草老叶小孔因果没有直接证据、问答质量FAIL；新缸白水最终审核失败；气泵噪声/出气量变化只有一般事实无有效区分与下一步，4/4产品验收未过。未完成通用来源条件/结果/必要性独立审核。所有其它Care18动作HOLD，实际执行0，G3/M0/Production继续BLOCKED。
- 报告：`docs/05-validation/AQUA_FORMAL_API_ELLIPTICAL_AND_FOUR_DOMAIN_TRUTH_GATE_20261119.md`。上线仍须默认入口、跨域首答+连续追问、UI两端真实信息增益、安全/权限/性能、受保护Preview及独立发布审批。

### 2026-11-19 · Merck来源条件直接驱动三状态：正式本地验收PASS
- **科学与操作权限**：原始Merck引用/来源身份/条件严格精确一致，用户观察只从真实USER话语读取，未知不能推断、最新短暂已停应覆盖旧持续。独立Reviewer对实际可见全文的用户状态支持、原文条件支持、无新增动作三项均须PASS；任何不一致fail-closed。9个状态正例、11个独立篡改/越权负例，以及既有12个动作权限负例全部PASS。`care_18`其它6项保持待审，无药物/加鱼/电气/移鱼/换水执行权限。
- **真人使用路径的可观测证据**：真实本地Qwen Reviewer三轮×三状态=9/9严格PASS；真实Chrome+React+SSE 390px/1440px×三轮=6/6 PASS，实际会话history=0/2/4、HTTP200、Merck可点击链接、Review和QA两层PASS。`data-care-answer-source-condition`和来源适用边界必须真实可见而非只放在折叠引用中，已通过真浏览器检验。真实模型调用约2秒/轮（本次样本，不等同线上延迟保证）。Web build/API check PASS；既有混养基线308/148/21无回退。
- **完成边界**：仅本地受控Merck行为链的P0专项PASS，不能据此宣称整个水族G3稳定、真实Production HTTP/用户数据库/云端Preview已通过。未正式发布。详见`docs/05-validation/AQUA_MERCK_SOURCE_CONDITION_THREE_STATE_REAL_REACT_ACCEPTANCE_20261119.md`，同日旧失败结论保留历史证据但不再代表该子链当前状态。
### 2026-11-19 · Merck条件性隔板建议的科学、动作与用户任务门禁
- **SOURCE/OPERATION LOCAL PASS**：真实Merck `Adding Fish` excerpt + provenance + condition + 原文含clear plastic tank divider 的独立Reviewer证据必须一致；只允许`conditional_advice_only`；12类含伪造quote/虚构时长/加药/换水/无限制分隔/错误支持的反例被拒。`care_18`其余6操作仍pending，无实际执行权限。
- **ONE REAL FIRST ANSWER PASS**：本地Qwen3.5:9b及独立Qwen Reviewer，11.843秒，“鱼打架怎么办”有风险判断+可考虑透明隔板的限定条件+真实Merck出处+区分追逐是否持续的下一步，质量`status/pass, questionCoverage/pass, usefulNextStep/pass`。
- **STABILITY/MULTITURN FAIL，G3仍BLOCKED**：一次重复首答Writer26秒超时，真实第二轮确认持续攻击因未证实分隔时长/措辞而Reviewer拒绝，短暂追逐已停虽可召回Merck却因模型过强排他条件被拒，未达到多轮稳定正负验收。不能声明Product已交付或Production已部署。记录`docs/05-validation/AQUA_MERCK_CONDITIONAL_DIVIDER_ACTION_REVIEW_REAL_FIRST_ANSWER_20261119.md`。
### 2026-11-19 · 原 Supabase 项目和科学动态首答闭环门禁
- **DB READ-ONLY PASS**：原AquaGuide主项目真实`auth.users=0, aquariums=0, aquarium_species=0, aquarium_species_batches=0`，owner RLS存在，枚举3个旧阶段、无真实HTTP A/B凭证；`fry/subadult`未在Production启用，不得称数据库验收通过。无生产写入/迁移。
- **REAL LOCAL MODEL PARTIAL PASS**：已注册Merck/Aqueon原子来源进入普通动态Writer，英文quote/publisher/condition及cause级别一致；真实本地Qwen+独立Reviewer输出Aqueon 1条通用事实、有外部URL、另1条未审批实体操作被拒，18.1秒。完整“鱼打架怎么办”任务质量仍BLOCKED；未批准实际分隔操作，未作为生产首答完整通过。
- **回归要求**：专业事实不可张冠李戴、Care18六条待审核继续HOLD；未来完成Merck安全操作许可后，需同题完整回答、新问题2条、双轮真实用户补充和浏览器结果验证。报告`docs/05-validation/AQUA_EXISTING_MAIN_PROJECT_DYNAMIC_REVIEWED_QA_FIELD_TRACE_20261119.md`。
### 2026-11-19 · 桌面鼠标真实操作与Auth HTTP发布门禁
- **REAL CHROME LOCAL PASS**：原1440桌面弹窗top=-450且按钮top=-226.56，现在修复后弹窗top=0..900、x=960..1440，native page.mouse.click命中孔雀鱼且无键盘Enter退路；390手机top=151.92..844同通过。标准阶段选择及鼠标保存后React/LocalRepository中adult/fry/subadult三批次、浏览器刷新后相同，旧adult未丢。Web build + API types PASS。
- **REMOTE SUPABASE E2E NOT RUN / BLOCKED**：云端只存在AquaGuide main、FSNow main；AquaGuide无非生产分支。Docker daemon未启动且磁盘仅7.4 GiB。新A/B Auth+PostgREST脚本通过语法、无配置/生产ref拒绝门禁（真实账号Http运行0次），尚不能声明User A/B的真实JWT权限及Fresh Login HTTP读回通过。非生产测试环境与账号须先具备；绝不误写main。
- 本地验证`docs/05-validation/AQUA_LIFECYCLE_MOUSE_AND_NONPROD_SUPABASE_HTTP_GATE_20261119.md`，未发布。
### 2026-11-19 · G3专业QA示范与真实首答失败核验
- **REAL SERVICE FAIL（产品阻断）**：本机3135对「鱼打架怎么办」SSE候选知识0、引用0，最终质量`status=fail,questionCoverage=fail,issueCodes=question_not_answered`；新编辑结构后单独调用真实Qwen仍写未经来源核验的“立即隔离”等建议，独立安全校验正确拒绝（不得声称实际首答变好）。
- **LOCAL UX/STRUCTURE PASS**：通用任务型模型编辑结构已接入证据Writer与无源Fallback，无预制问题/答案对照；客户端`CareQaExecutionTimeline`质量FAIL不再用绿✓，实际SSR状态正反案例PASS，API check+Vite build PASS。
- **仍需验收**：care_18出处与可执行安全动作的独立审核、检索入模与最终引用、真实3135多题/追问的直接答复/观察信息增益、处理耗时、操作安全。专业范例与限制`docs/05-validation/AQUA_G3_DYNAMIC_ANSWER_CASEBOOK_REAL_FAIL_20261119.md`。没有发布。
### 2026-11-19 · fry/subadult 持久化隔离数据库+权限+刷新验收
- **LOCAL DB PASS**：真实一次性PG17，以用户A持久化fry/subadult；B不可读/改/删/插A数据，匿名不可读；旧adult/unknown不丢，重复迁移安全；全新psql连接用户A读回3阶段；无远程写入。
- **CONTRACT/REACT PASS**：五阶段创建/更新/拆分/合并合同、错误阶段拒绝、repository不保留新stage时禁止假成功；Chrome390/1440真实鱼缸记录鱼苗+亚成体、localStorage刷新批次仍存在；原成体保留。本地类型检查/前端构建PASS。
- **NOT YET VERIFIED**：真实Supabase用户JWT+HTTP API+RLS+新会话读回；真实桌面鼠标选鱼路径有视口几何缺陷，测试键盘操作绕过。未应用生产Enum迁移，不能宣布线上发布。证据`docs/05-validation/AQUA_LIFECYCLE_FRY_SUBADULT_ISOLATED_DB_RLS_READBACK_20261119.md`。
### 2026-11-18 · 图鉴重复物种“误判2个品系”展示验收
- **LOCAL PASS**：486条原始目录行、486唯一ID保留，87原学名组中28组存在相同名称/学名/图片重复记录，修复后这些组减28个假的品系选择，`sp_0427`和`sp_0454`同归为Caridina multidentata且可追溯；不同名的孔雀鱼、米虾、水晶虾品系仍可选。图鉴搜索大和藻虾自动建议总数仅1、历史收藏`sp_0454`可优先保留为返回目标。
- **REAL CHROME PASS**：普通React/Vite `/encyclopedia?mode=browse` 的390×844和1440×900两视口，输入“大和藻虾”→自动建议1→结果卡1→点击完整档案，仅展示`No.0427 · 物种档案`，不再出现两个相同变种图标/“2个品系”。页面无运行错误。Web构建与类型检查PASS。
- **未完成事项**：Atlas外其它搜索/表单未全站端到端核验，原始目录/用户历史ID未进行物理迁移；混养科学规则和Reviewer未发生改变。全部本地，未Push/Deploy/Production。证据`docs/05-validation/AQUA_ATLAS_DUPLICATE_SPECIES_VARIANT_IDENTITY_20261118.md`。
### 2026-11-18 · 已存阶段事实接入正式混养用户界面
- **LOCAL PASS**：10个Domain测试，已存adult孔雀鱼+显式fry（1/2/3鱼）全部`not_recommended`并显示`conspecific_fry_predation`的2条Reviewed原来源，群体不冲淡阻断；adult/juvenile/subadult/unknown计划阶段不外推fry，原住unknown+显式fry fail closed为`recorded_life_stage_missing`资料不足。
- **真实Chrome PASS**：390×844/1440×900×已存adult/unknown共4独立浏览器；明确选择阶段、展开引文、2条专业链接、反选adult/unknown、刷新后已存Batch不变且候选选择重置，成人+鱼苗风险可复现；零入缸写入。Web构建+原16组两/三鱼及254组三鱼聚合回归通过。
- **持久化新阶段尚BLOCKED**：目前DB合同LifeStage仅unknown/juvenile/adult，fry/subadult仅作为本次评估临时显式阶段、未写数据库。已阻止阶段计划经只含ID+数量的添加接口误存；未验收正式账户读回或Production。旧“阶段未接UI”历史阻断被本地局部修复取代，不等于整套持久化闭环已完成。报告`docs/05-validation/AQUA_COMPATIBILITY_RECORDED_LIFECYCLE_HANDOFF_20261118.md`。
### 2026-11-18 · 真实两/三鱼“已审事实被消音”P0与修复验收
- **LOCAL PASS**：16真实场景8双鱼/8三鱼、状态1compatible/6caution/8not_recommended/1insufficient_data。要求规则来自真实已审核物种资料/原引用、方向对称、三鱼聚合不软化某对的阻断，身份Hold不转安全。代码/测试`scripts/test-aqua-real-reviewed-pair-triple-stage-20261118.ts`，结果`evaluation/product/aqua-real-reviewed-compatibility-pair-triple-stage-20261118.json`。
- **REAL CHROME P0 PASS**：真实神仙鱼×红绿灯在原React中猎物风险`predation_scope_uncertain`被前三条摘要遗漏；仅替换presentation visibility选择，Reviewed+citation生效；保持caution与未确定猎物范围，不捏造红绿灯必被吃。手机390px、桌面1440px同时PASS、5来源链接、入缸0。typecheck+web build及134淡水/120海水三鱼聚合PASS。
- **LIFE-STAGE INTEGRATION STILL FAIL/NOT VERIFIED**：已审孔雀鱼成鱼与鱼苗`conspecific_fry_predation`在底层阶段敏感引擎会not_recommended（引用2），普通用户混养页不携带完整鱼缸stage/candidate stage，不能宣称所有生命阶段已可靠判断。1139? 不，原1193未就绪专业字段与91身份HOLD都保留原状态。无新FishBase、Reviewed增益0、Production部署0。完整验收`docs/05-validation/AQUA_COMPATIBILITY_REAL_PAIR_TRIPLE_FACT_USAGE_20261118.md`。
### 2026-11-18 · 混养三类缺口归因与条件性结果真实验收
- **已审核知识复用与用户归因 PASS（本地）**：`src/services/compatibility/compatibility-missing-explanation.service.ts`仅投影Canonical status+missingData，不设新安全依据。缺Tank尺寸、身份Hold、系统科学缺口、三者混合、未知code Fail Closed、非不足状态共6例 PASS；UI不再把单纯缺整份Profile错误解释成科研全无；保留reviewed字段即使无整份档案的Domain条件式风险。
- **安全规则与真实前台 PASS**：已审阿卡西×孔雀不填尺寸仍insufficient，补尺寸谨慎混养，群体和pH边界风险保留；既有多入口/两鱼与134+120组三鱼聚合PASS；API/Web build PASS；真实Chrome390/1440搜索→结论展示准确“你需要补充长宽高”，不展示假60L/假安全负荷、不误要求核实身份、不无权限写入。
- **尚未关闭**：科学新增Reviewed 0、配对规则无新增、原1193缺口/91身份HOLD未解决；本地假鱼缸无法代替正式账户Production保存/刷新；G3仍BLOCKED。证据 `docs/05-validation/AQUA_COMPATIBILITY_FACT_RULE_READABLE_GAP_20261118.md`，未Push/Deploy。
### 2026-11-18 · FishBase 4条候选原论文独立源证核验
- **PASS 书目与源一致性**：FishBase fb/v24.07 FoodItems原行4/4匹配、Refrens正式书目Ref275/51139/118437三项核实；原始XLS/模型未参与本次。全部候选原值/阶段/Locality保持，不以作者书目证明原文内容。
- **PARTIAL 原文事实审核**：Khoo等2018 ref118437原PDF全文已实读取，2项狭义胃内容物观察鱼卵/栉鳞得到原文支持，明确护卵可能性；不支持有意猎杀成鱼/其它鱼卵、未独立验证FoodItems的juvenile/adult分组。Ref275和Ref51139具体猎物与阶段原论文不可逐条确认，HOLD 2项。
- **严格发布门禁**：源证审核不代表正式云端Reviewer已运行；本轮正式Reviewer NOT_RUN，已审专业字段晋升0、21条配对规则不变、任何新增正向入缸许可0。对应产物 evaluation/product/aqua-fishbase-four-prey-independent-source-review-20261118.{json,csv,md}；脚本可重算并保留FishBase/PDF SHA和非商业许可证。
### 2026-11-18 · FishBase两层字段差集与来源绑定候选验收
- **事实来源解析 PASS**：FishBase fb/v24.07 4张已下载Parquet，对308鱼×8原字段按identity门禁核验。110个对象精确匹配，其中37对象有89项未就绪（82 reviewed_unknown、7 needs_research）；社会/群游字段没有新的直接非零正向证据。
- **原始食物Source候选 PASS，Review未通过**：从37对象117条FoodItems源记录筛出4条明确鱼卵/鱼鳞/虾类摄食项，分别绑定FishBase RefNo 275/51139/118437、具体生物与阶段；2个目录对象，独立Reviewer状态NOT_RUN、审核新增0、具体配对许可0。涉及原reviewed_unknown的公子小丑鱼没有自动重开或晋升。
- **回归门禁**：仍需跑现有compatibility-coverage-scorecard，确认308/148/21无变动；Production、GitHub、Vercel无写入。隔离脚本+JSON/CSV/MD审计见evaluation/product/aqua-fishbase-direct-evidence-89-gap-screen-20261118.*与aqua-fishbase-specific-prey-review-candidates-20261118.*。
### 2026-11-18 · 非商业数据源许可纠正及FishBase首次结构化试验
- **LOCAL PASS，专业覆盖尚未PASS**：运行 scripts/aqua-fishbase-noncommercial-50-field-gap-20261118.py 读取真实4张Parquet并对原50条活动缺口逐项出JSON；1条SourceRef食性线索来自海水人字蝶、不等于具体水族捕食或Reviewer PASS，新增审核字段0。原混养覆盖测试仍保持308个对象/148个有效Profile/21条pair规则。见 evaluation/product/aqua-fishbase-noncommercial-50-field-gap-20261118.md。
- 用户已确认当前没有商用：FishBase CC BY-NC 4.0可在满足条件的现阶段试验中进入隔离候选，保留署名/来源/版本和noncommercial_only；未来商业化必须重新确认授权。
- 已从Source Cooperative按表取得FishBase fb/v24.07结构化资料，species 35,731、fooditems 58,848、diet 7,104、ecology 12,566条；只读试验对308物种110条精确匹配，50个可研究缺口中7条匹配，只有人字蝶的捕食条目有18条原SourceRef线索。本轮没有独立Reviewed确认的新字段、无配对许可、无Production写入。
- Seriously Fish批量复制仍需许可。许可PASS不代表证据审定PASS。

### 2026-11-18 · USGS FishTraits旧XLS字段实读与净增门禁
- **USGS原始正式XLS读取 PASS**：官方ZIP SHA256 370ccc44607beff639d8b9af71000a3dca78faef20b39d4449ac5022063c79f4；内部真实旧XLS 809数据行、110列，经隔离xlrd直接解析。官方XML用途useconst=none，MAXTL单位cm；MINTEMP/MAXTEMP是气候中心长期值而非饲养耐受温度。
- **308鱼×8字段真实差分 PASS；有效新增 FAIL=0并STOP**：精确学名仅命中9个Aqua对象，它们原有8核心字段均为已审状态；91 identity HOLD、101品系/不明、107不存在此源。9命中物种没有任何一个未就绪核心字段；原1193未就绪保持原值。没有推导新增字段、品系继承、具体配对许可或已有reviewed覆写。
- **审计/安全 PASS**：report/csv/json存于evaluation/product/aqua-usgs-fishtraits-308-field-net-gain-20261118.*，复跑脚本 scripts/aqua-usgs-fishtraits-net-gain-20261118.py；无Production、Github、Vercel修改。旧混养覆盖回归仍需配合报告保存并通过。

### 2026-11-18 · 严格专业数据集净增门禁（TroPhish/USGS）
- **真实来源准入 PARTIAL PASS**：TroPhish v3 Zenodo CC BY 4.0元数据及真实CSV列；全文件12,354,347字节当前只取得1,077,248字节头部+11组独立HTTP206采样（1,100,000字节）。读取9661条完整实际记录、258捕食者学名、命中5个Aqua目录ID（4物种），全部属于原有Reviewed捕食字段，47个活动捕食缺口样本净增0；采样非完整覆盖不得证实全库零命中。FishBase转引版权未证明时HOLD。
- **USGS完整文件下载 PASS、专业字段映射未完成**：ScienceBase 14.3 ZIP 318701字节/旧XLS 916480字节，附字段PDF和源XML（useconst=none），已固化SHA；实际XLS数据解析0条，不能声称成年体长、温度或行为新增。
- **有效净增 NOT PASS**：1193既有缺口仍未补齐，新增Verified=0/Reviewed=0/Production写入0；资料来源层不得越权升级为鱼缸入缸许可。可复算报告 `evaluation/product/aqua-professional-datasource-net-gain-gate-20261118.json`；下一次需用合法可解析表先证明至少1个有依据净增字段。

### 2026-11-18 · NFF Ecomatrix许可与真实生态数据差集验收
- **数据源接入 PASS**：Harvard Dataverse Dataset API CC0 1.0，正式XLSX读回，6345行/6342不同学名，3重复名隔离；数据SHA与来源、42 ecotraits可核。无模型或重复GBIF调用。
- **308×8差集 PASS，新增科学覆盖 NOT PASS（0）**：46对象44物种匹配且不在身份HOLD；91 identity HOLD、101品系HOLD、70区域未涵盖；与旧1193缺口逐对象比对，净新增可核养护字段=0。BS体型类别、MAD_pis食鱼guild不能证明精确成年厘米长度/具体捕食对象/两鱼安全。
- **不回退 PASS**：308记录/原Reviewed字段/规则不变，旧兼容覆盖测试PASS；无自动晋升、Production/远端0写入。G3/M0/Production保持原门禁。报告evaluation/product/aqua-neotropical-traits-308-gap-20261118.md。

### 2026-11-18 · 数据源优先 GBIF/COL XR真实入库候选验收：taxonomy PASS、专业养护字段未通过
- **PASS：官方结构化API真实取数**（非文档或mock）。30条真实目录试验24 exact/4HOLD/2 taxon review；全308鱼目录最终107 exact基础种候选/192品系身份HOLD（162拥有BASE_ONLY taxonKey但不可继承）/9异名分类待核/0 provider unavailable。145个不同基础名的真实JSON响应与SHA按缓存写盘，重复运行0次新网络请求；均关联现有Aqua稳定ID。严格exact/accepted/species/class/confidence、同名/同物异名/商品品系负例测试通过。
- **PASS：安全和权限**。原CSV/JSON只读本地评价层；noCatalogIdentityOverwrite/noReviewedFieldPromotion/noCompatibilityAuthorization全为true；GBIF身份匹配没有自动生成任何捕食、阶段、空间、群体或具体两鱼许可，Production writes0、reviewed fields0。
- **NOT PASS：完整专业养护数据库**。FishBase官方S3 Parquet未实际稳定取回、其官网CC BY-NC许可尚不能用来默认商业公开导入；Seriously Fish完整养护数据仍需书面许可/合法批量导出。GBIF taxonomy不含养护字段，不得将308/308字段身份覆盖当专业混养闭环。仍需合法生物表→来源映射→条件字段差分→4高风险组合真实质量及浏览器验收。报告`docs/05-validation/AQUA_DATASET_FIRST_GBIF_COL_XR_308_REAL_20261118.md`。
### 2026-11-18 · 混养数据库优先的接入验收（待执行，未通过）
- Source：至少一个许可明晰、真实可访问的专业结构化源，保留JSON/CSV/Parquet取样、字段/schema、数据版本、授权范围、失败码；只有文档/API网页或第三方引用不算接入成功。
- Data：以原308鱼×8字段和486目录为基线，报告已有已审复用、标准学名/品系匹配、每字段新覆盖、生命阶段、单位转换、冲突与无法映射项；不能为追求覆盖率把空捕食对象等价为无风险。
- Safety：授权数据先进candidate/staging，不直接覆写reviewed；原identity HOLD、pair evidence basis、未审生命阶段和非鱼边界持续有效。至少对4个高危组合及鱼虾反例完成双/三鱼逆序、四态、实际鱼缸、可点击来源和入缸权限真实本地回归。
- Runtime：已缓存的物种混养事实在用户请求中可直接查询，不逐篇联网求证；AI只解释，不能授权混养。当前新数据导入0、真实科学补证0，迁移验收未通过且Production HOLD。


### 2026-11-18 · 308鱼×8字段与178跨域对象专业证据准入
- **覆盖与结构LOCAL PASS而非科学内容全部PASS**：486对象、308fish/178其它；2,464字段已记录reviewed/unknown/identity/domain状态；1193非通过；50真正targeted source任务被分流，旧terminal/HOLD仍保留；21审pair规则的18间接推断+3 pair需分开披露。阿卡西×孔雀无直接reviewed PairRule。生活阶段专项只有1条，不能把没有该记录称「无风险」。完整可复现`scripts/test-aqua-compatibility-all-professional-evidence-matrix-20261118.ts` PASS，原`test:compatibility-coverage-scorecard`及`check:api` PASS。
- 新增4条出版方短quote候选的excerptSHA验证PASS，但**Publisher全原文文件SHA=null、Reviewer NOT_RUN、reviewStatus=draft、promoted=0**，不符合专业事实合格验收；真正逐条Reviewer和完整原文SHA仍待执行。不同厂家关于阿卡西短鲷60vs90cm空间口径保留冲突；属级捕食不得自动到某商品品系或推论成年孔雀鱼被捕食。Production/G3/M0继续阻断。报告`docs/05-validation/AQUA_ALL_SPECIES_PROFESSIONAL_EVIDENCE_SCOPE_AND_HOLDS_20261118.md`。

### 2026-11-18 · 混养缺鱼缸资料导致的「全失败」错误：局部QA与真Chrome通过
- **原始可复现失败**：真实Reviewed阿卡西短鲷`sp_0017`+孔雀鱼`sp_0436`、未知长宽高，会给`insufficient_data`一条`tank_volume_missing`；legacy原本同时说缸长不足60cm/45cm，UI假60L/20%「安全充裕」。这不是物种全部未核验。现长度未知只产生确认、不产生过短； Canonical汇总仅一条尺寸缺口，warning保留孔雀鱼群体至少5、pH交集仅7.0、难度等。已有尺寸真实短缸45cm才可warning；补60×30×35cm+25°C同对从insufficient→caution（非add allow）。
- **真浏览器**：脚本`scripts/test-aqua-compat-unknown-tank-react-two-viewports-20261118.mjs`用真实Aqua Vite preview 4187和真实Chrome，在390×844、1440×900均完成搜索选鱼→报告→实际展开5个HTTPS来源→验证无伪不满足/60L/20%、空localStorage库存仍空、无JS错误，PASS。原`scripts/test-aqua-compatibility-missing-tank-vs-reviewed-pair-20261118.ts` + `scripts/test-tank-compatibility-engine.ts` + API TS + Web build PASS。专用浏览器仅模拟存储，Production账户和真实DB无证据。G3/M0/Production继续HOLD。证据`docs/05-validation/AQUA_COMPATIBILITY_TANK_MEASUREMENT_FALSE_FAILURE_20261118.md`。

### 2026-11-18 · G3 两种USER新结果 vs Publisher原文条件和方向逐项核验
- **LOCAL代码合同PASS，非科学验收**：按Publisher source × USER独立可见结果逐条输出；初审遗漏、错pairId、重复/替换USER原话、伪造英文或spanId误用均不能放行。只有严格相同对象/属性/方向的新结果可局部支持，其他原文范围不够要各自PARTIAL；支持不等于个体确诊。合成明确必要条件反向否定weakens合同正反测试PASS（不是真实水族因果）。「几小时」→「一两个小时」的未审精度建议先RED后GREEN。原53/53 smoke＋API TS＋Web build PASS。
- **真实ModelScope回答质量 FAIL**：5次受控同域首答+history2均HTTP200、有源但0/5完整双轮质量PASS。最新水质21.783秒/2模型首答、8.316秒/1模型追问，首Reviewer两源outcome矩阵为2/2与0/2（漏第二来源），方向不得默认支持；另测试两来源2/2后仍无法通过严格Publisher关系，两个真实USER结果没有稳定支持/削弱。先保证独立Reviewer结构输出可用且来源效果正确，再做全新鱼草水质设备和390/1440实际React/来源点击及性能跨时段验收。G3 BLOCKED/M0 FAILED/Production BLOCKED。见`evals/aquarium-qa/AQUA_G3_TWO_NEW_VISIBLE_OUTCOMES_SOURCE_DIRECTION_REAL_20261118.md`。

### 2026-11-18 · G3 Reviewer遗漏追踪、按原子补审成本及双层任务验收
- **Proven FIRST divergence**：真实第一Writer已选并生成两条来自Co-Op/Seachem的独立可信原文主张，初次Reviewer仅返一条有效决策；另一条缺独立审稿被安全拒。定点补审只允许确切SHA绑定的漏审主张再交独立Reviewer，无需完整重rank/Writer，不得补审显式拒绝。逆向例：完整review只2次调用、漏1项只3次、明确拒绝2次、伪造引用补审仍不放行；53/53 smoke、API tsc、Web build PASS。
- **真HTTP水质LOCAL事实覆盖PASS，用户任务FAIL**：本次43.660s/3 calls/2源实际可读；上次48.022s/5 calls，节省2次模型调用但实际耗时只缩4.362s、含本次10.427s连接超时重试，不能当稳定p95。两份真实原文只能提供部分依据，无法据此完成粉尘与残饵的双侧区分、独立高增益安全下一步；质量FAIL。水榕35.507s/4 calls/0引用、Reviewer拒不符合本缸条件的主张，质量FAIL。没有改后真正React390/1440历史连问全域验收证据。**G3/M0/Production继续BLOCKED/FAILED/BLOCKED**。证据`evals/aquarium-qa/AQUA_G3_FIRST_SELECTION_REVIEWER_OMISSION_LOW_COST_REPAIR_20261118.md`。

### 2026-11-18 · G3 补证检索与对象-效果任务相关性验收
- **局部工程回归PASS**：两条新独立RED→GREEN测试证实(1)已审核但缺区分的首答不能把选中过的来源当全库；可从未选SHA原文有限补检索Seachem，仍须独立Reviewer；(2)分别真实引用两篇来源不代表证明用户关心的两个结果之间的区分或关系，不得使任务complete=true。原G3 53/53 smoke、API TypeScript、Web构建、scoped git diff --check PASS。
- **真实模型保留FAIL**：水质首答新独立补缺检索实际找到Seachem条件沉降原文，耗时48.022s/5调用，追问12.018s/1独立Reviewer结果0支持0削弱2资料不足。首答和history2 QA双FAIL；设备首答26.188s追问25.003s也双FAIL且问答对象判断仍有误宽，独立Reviewer重试ECONNRESET一次。已审核英文原文、指令/操作许可未改。**真实全新四域及390/1440新版本浏览器QA尚未完成；G3/M0/Production继续BLOCKED/FAILED/BLOCKED**。参见`evals/aquarium-qa/AQUA_G3_DYNAMIC_RETRIEVAL_TASK_RELEVANCE_REAL_20261118.md`。

### 2026-11-18 · ModelScope恢复链路、真实双Reviewer及高风险3源12字段验收
- **连通 LOCAL PASS / 长期可靠性UNVERIFIED**：仅进程级Node代理，真实8次HTTP200、16模型调用在本窗口完成，小样本请求P50/P95 18.261/32.241s；仍需常规服务环境接线及跨时段传输失败率，不能宣传生产SLA。
- **G3回答质量FAIL**：水质28.890/10.467s，水榕18.261/13.576s，均首答+history2真Qwen与独立Reviewer双轮；第二Outcome Reviewer两条实际分别4.304/3.261s，没产生无源方向性“支持”。390px水草30.192/32.241s和1440px水质23.924/4.269s，Chrome真页面+SSE/链接href/无横向溢出，但全部8/8 QA FAIL。根因仍是首答专业来源候选不充分、没有信息增益且安全有据的区分，不得降低事实审核。
- **物种字段取证PASS但正式科学身份/混养HOLD**：3出版社原始SHA+12字段精确引用与Source SHA绑定、独立ModelScope Reviewer HTTP200 32.070s，5对象；原种结论/商品品系继承边界不同，九间鱼Reviewer虽然给3项exact标签但variantBridge unverified使其不可提升；L240 predation仍HOLD。已实测无任何源码级field/identity/verdict promotion。详`docs/05-validation/AQUA_G3_MODELSCOPE_PROXY_REAL_DOUBLE_REVIEW_AND_SPECIES_SHA_20261118.md`。G3 BLOCKED/M0 FAILED/Production BLOCKED。

### 2026-11-18 · G3真实连接与已审物种字段复用的最终门禁
- **G3真实网络FAIL**：全新水质首答21.036秒/追问21.025秒，ModelScope两次请求各两次`UND_ERR_CONNECT_TIMEOUT`，HTTP200却仅明确连接故障PARTIAL、QA双FAIL、没有到新Reviewer，故**不可将第二Reviewer注入模拟标真实科学验收PASS**；直连和当前系统代理ModelScope域TLS均超时，普通HTTPS代理正常。不能声称TCP失败率仅凭这次样本稳定。
- **模型接口格式LOCAL PASS**：注入fetcher验证第二Outcome reviewer独立分类、JSON结构、bound 2100和非法JSON拒绝；既有来源关系安全回归PASS，未突破审核门禁。正式模型+两轮React仍 HOLD。
- **物种新手LOCAL PASS**：只复用经source ID验证+独立reviewed支持+field-ready的已存在事实，132处恢复，486/486目录审计PASS；390/1440真Chrome各3例共6/6 PASS，身份HOLD不出安全许可；五物种draft来源不会改reviewed科学事实或混养准入。品系级Publisher SHA/专家审核仍HOLD。报告 `docs/05-validation/AQUA_G3_CONNECTIVITY_AND_SPECIES_VERIFIED_FIELD_REPAIR_20261118.md`。M0 FAILED、Production BLOCKED。

### 2026-11-18 · 物种证据研究与G3第二结果独立审稿
- **LOCAL证据分级核对PASS，不是全物种科学完成**：308鱼类按身份、八项核心字段和来源核验状态分层，形成Betta品系/鹦鹉品系/金鱼改良/荧光斑马/L240等高风险**逐字段来源候选＋必要补证矩阵**；没有将网页文本、底栖类别、食物摄取证据推断为对活体小鱼的捕食或混养许可。50待研究字段都被其它终止性阻断，原身份/混养规则不变。 `docs/05-validation/AQUA_SPECIES_HIGH_RISK_EVIDENCE_PRIORITY_20261118.md`。
- **G3局部安全回归PASS**：先复现第一独立Reviewer会把“新叶直立”误当水榕旧叶脱落专业结果；改后由第二结果语义Reviewer强制对象、属性、方向、增量一致，否则PARTIAL，不重复“继续观察”。原文SHA精确片段ID可保留Seachem沉降信息，伪英文引文拒绝；单源与多源注入负例PASS、历史负例PASS、G3 Smoke53/53、API TypeScript、Web构建PASS。**仅模拟独立Reviewer合同验证，不等于现实模型Reviewer无误判**；曾出现HTTP429，改后真React390/1440和延迟/失败率尚无新通过证据。G3 BLOCKED。 `evals/aquarium-qa/AQUA_G3_OUTCOME_SECOND_INDEPENDENT_REVIEW_LOCAL_20261118.md`。

### 2026-11-18 · G3四领域全新问题/独立Reviewer/双视口/连接与延迟P0
- **科学QA仍FAIL**：全新鱼、水榕、水质、设备6组实际12 HTTP/SSE、history=2，真实Qwen与独立Reviewer；鱼高危路由旧链而多模型调用、浑水首轮空答后HTTP400、水榕支持判定存在来源结果与USER新增结果错配、设备粉尘答非所问机器误PASS、水质两篇原文Literal门禁拒Reviewer错误/不合法引用而0 supports；均**没有四领域稳定“原因→怎么区分→获准安全下一步”通过证据**。无来源/无许可时PARTIAL并明确证据缺口，不能靠继续观察或随意设备操作充数。
- **真实UI部分运行但不通过**：390px水草React两轮首轮错误泛资料机器PASS、二轮非水族错判；1440px设备首轮无源、追问审核error/旧答案残留。0横向溢出，真实问题history=0/2；已定点修缸中水榕USER语境并通过强无关话题负例及53/53 G3 smoke，改后390px再验遭ModelScope HTTP429，**未获得修后真Chrome双轮PASS**。
- **实际小样本性能与错误**：17请求、34模型调用（32完成2错误，1明确HTTP429，另1未知，不能归咎于TCP）；请求P50/P95=10.448s/52.539s，模型调用成功P50/P95=5.734s/14.444s；仅样本值，长期连接失败率/生产P95未获证据。API TypeScript+Web build+Authority结构PASS≠产品质量PASS。报告 `evals/aquarium-qa/AQUA_G3_P0_BLIND_FOUR_DOMAIN_REVIEWER_BROWSER_LATENCY_20261118.md`；**G3 BLOCKED/M0 FAILED/Production BLOCKED**。

### 2026-11-18 · 物种新手详情与独立混养链路的真实验收
- **UI层LOCAL PASS**：486物种新手4要点与无源默认控制PASS；新手详情390px/1440px×已审物种/身份HOLD 4次真Chrome视觉交互PASS，默认专业折叠可展开、无横向溢出、原Gemini结构保留。专业字段待核展示不是已获科学签核。
- **混养层LOCAL PASS**：源鉴别308适用对象；921次代表性方向双鱼组合后置身份及决策字段准入无无源正向许可。历史8双鱼/三鱼实际案例、三鱼聚合254组合和顺序一致测试PASS。真实React桌面混养保存5条sp_0436并刷新读回PASS；390px身份HOLD sp_0021未能加入且显示只读来源PASS。API/Web build PASS。**仅局部用户路径，不代表所有组合均已科学核验**。
- **专业覆盖仍HOLD**：132直接已审Profile、148有效Profile、7额外字段决策Ready、144全目录核心DecisionReady、91身份HOLD、62尚缺硬性决策证据。21配对规则不能代替全组合研究；全用户科学可信混养宣告仍HOLD。G3/M0/Production仍BLOCKED/FAILED/BLOCKED。证据 `docs/05-validation/AQUA_SPECIES_BEGINNER_AND_ALL_COMPATIBILITY_AUTHORITY_20261118.md`。

### 2026-11-18 · 独立Reviewer根据第二轮新增观察更新原因的真实局部验收
- **局部PASS**：已显示SHA原文+USER前后真实事实，1次独立Reviewer分项审核，鱼类真实追问10.455s得PetMD更支持1并能解释依据，VetoFish/OATA无直接条件因果2项保留unresolved；浑水真实追问8.507s，Reviewer尝试过度支持但因原文不含“水变清”效果且USER结果字段错配，被后置程序拒绝，最终2 unresolved。没有来源就不生成高风险操作或凭空安全下一步。严格区分支持某种解释与确诊唯一病因。
- **全局仍FAIL**：首答质量、实际新题跨域成功率、用户可执行的高信息增益安全检查、真实ModelScope超时/P95、改动后完整390/1440 Chrome均无足够通过证据；鱼/水双轮即使HTTP200/有链接，产品质量均FAIL。新回归/53 Smoke/API/Web构建PASS不替代内容验收。报告 `evals/aquarium-qa/AQUA_G3_CROSS_TURN_INDEPENDENT_REVIEW_REAL_20261118.md`。**G3/M0/Production保持BLOCKED/FAILED/BLOCKED。**

### 2026-11-18 · G3双侧事实源与真实四领域双轮 React
- **已取得**：一般Publisher事实SHA＋独立四轴审核保持；双备选USER原话、真实英文逐字证据、两个不同已获审原子事实才计双侧覆盖；拒伪造引文、两篇同侧、跨测量效果、已知对照重问与其他结果的无关来源。新增正反测试PASS，**真实Reviewer未充分批准正反观察价值**。
- **真实四域科学任务均FAIL**：390水草34.400s/5.030s、1440水质23.434s/8.654s、390鱼51.076s/12.823s、1440设备41.047s/7.258s，均真Chrome + ModelScope双HTTP/SSE历史、用户原文链接可点击；鱼类追问有更支持证据，水质三源覆盖两边但无法独立评估新观察结果，设备之前偏离源已修客观结果相关性。设备改后HTTP首答22.155s有源但无区分，QA FAIL。无假签核，未把PARTIAL升级PASS。
- **服务与Release**：当前本地53/53 Smoke、API类型和Web完整构建PASS（12.94秒），链接UI真实出现；ModelScope真实超时稳定性/P95未通过长期验收，四域有意义安全下一步和多轮个体证据归因未通过；**G3/M0/Production BLOCKED/FAILED/BLOCKED**。详证 `evals/aquarium-qa/AQUA_G3_CROSS_DOMAIN_REAL_BROWSER_AND_COMPARE_REVIEW_20261118.md`。

### 2026-11-17 · G3跨鱼类/水草/水质/设备真实任务未通过；不可由代码Smoke代替验收
- **专业原文检索PASS**：3篇新Publisher真实HTML双SHA接入至28条；旧19HOLD未放行。正反测量审核确保“整个鱼缸循环下降”不等于“某出水口喷流变弱”；Reviewer四轴审核与药物/电气门禁原样保留。
- **真实Qwen+独立Reviewer质量FAIL**：植物55.866/20.645秒（缺氮叶尖条件被Writer过度强化后拒、追问模型连接超时），设备40.666/33.569秒（首答非空PARTIAL而非空白、追问仅一般依据），鱼17.651/7.293秒（追问依据水质波动更支持一种解释，仍缺安全新下一步）。不能用HTTP200/有引文宣称完整。
- **真实React 390/1440 FAIL**：移动端水草首答真实可见，桌面水质双轮携history=2；发现PARTIAL词面QA误PASS、分项比较在UI解析器被吞、缺可点击原文链接，后端结构调整仅定向回归PASS，完整版实际双轮UI尚未闭环。
- **构建与Release FAIL**：G3 Smoke53/53、API PASS，但Web build因另外`CareCalendarDialog.tsx:230` JSX配对错误失败；不擅改用户正在处理的Gemini UI。G3/M0/Production仍BLOCKED/FAILED/BLOCKED。证据 `evals/aquarium-qa/AQUA_G3_28_EXCERPTS_LIVE_MODEL_AND_REAL_REACT_20261117.md`。

### 2026-11-17 · G3新题真机门禁继续FAIL；独立私人数据API本地权限回归PASS
- **G3新增真实SSE失败证据**：水草21.873s首答有源但无有价值下一步，7.689s追问两种均unresolved却被旧词面QA误报PASS；设备25.041s首次Reviewer过度认可跨物理效果，21.005s追问连接超时空答；加入新可测量指标一致性硬门禁后51.417s真实重跑拒绝了错误“效率→出水弱”，仍返回空答。随后本地修正通用缺口文案、无源PARTIAL兜底及QA只能降级的`g3EvidenceTask`，**并未获得新一次真实ModelScope/React的闭环PASS**。
- **授权私人只读服务本地权限契约PASS**：`GET /aquarium-qa/my-data`默认关闭；正式JWT认证+属主条件+已有RLS；本地Express/fake session+mock RLS 11项通过：匿名401、跨账号鱼缸404、伪造userId400、本人鱼缸/缸内计数/收藏计数200、软删排除、刷新重新读取、POST没有写路由；`scope`限三个确定性模板。**真实Supabase凭证、生产RLS实际生效及React用户点击未验证**，不能宣布私人数据检索上线。
- **工程本地PASS**：原有G3 53/53、API tsc、Web build7.11s及新安全负例PASS；G3/M0/Production **BLOCKED/FAILED/BLOCKED**。私有数据AUTH/RLS浏览器验收独立HOLD。证据 `evals/aquarium-qa/AQUA_G3_BLIND_QUALITY_AND_AUTH_PRIVATE_READ_REAL_20261117.md`。

### 2026-11-17 · 产品功能检索／公开目录／私人数据权限与 G3 多源追问分线验收
- **智能客服本地SSE：3/3 PASS**：真实路径`/api/v1/aquarium-qa/ask/stream`，查询混养入口→`/compatibility`、极火虾是否在公开物种目录→真实`sp_0001`、伪userId+鱼缸ID询问本人鱼数→明确拒绝权限不足；0次模型调用，独立产品质量3项PASS。未证实任何个人数据已读取、RLS或React实际页面点击。
- **产品检索负例PASS**：未知功能不臆造；没有目录精确匹配不能宣称物种不存在；问病因/用药/电气操作不由客服抢答；“孔雀鱼与灯鱼能混养吗”仍归规则判定，不通过功能入口替代结论。未审物种字段不包装成可信养护RAG原文。
- **G3 真实多源追问局部PASS但产品FAIL**：本地完整复核后首答26.544s两次真实模型+3原文，追问history2 23.198s单次Reviewer给出三条单独`unresolved/supports/unresolved`，没有拿用户没见到乳白当作排除细菌的充分证据，源账本SHA和多来源引用都在；但首答机器`question_not_answered`、追问`no_useful_next_step`均FAIL。旧验收脚本曾因响应非空、有来源而exit0，新规则将要求**每轮qualityGate.status=pass**，最后变更未进行完整真实云端复验。
- **工程局部PASS≠产品完成**：G3原有53/53、API PASS、Web build6.58s PASS；新本地测试3项及实际客服SSE PASS；G3/M0/Production继续BLOCKED/FAILED/BLOCKED。后续必须完成有来源的高信息增益安全鉴别与真实跨域浏览器双轮；私有数据必须服务端认证、RLS、属主正反验收。详证`evals/aquarium-qa/AQUA_SMART_HELPDESK_AND_G3_MULTISOURCE_REAL_20261117.md`。

### 2026-11-17 · 专业原文条件式区分与独立Reviewer实测：资料和工程PASS，用户任务FAIL
- **来源核验 PASS**：2条新增厂家/专业站点原始HTML HTTP200、双SHA、每篇<=25词短引，当前25条候选可检索，19条未核验HOLD保持；来源伪造、仿冒域名、重复URL、伪专家/动作签核负例PASS。既有Aqueon乳白/灰白细菌可能性与新Co-Op悬浮颗粒、Seachem数小时沉降形成分条件证据，**不能互换或推成用户个体病因**。
- **事实误判拦截 PASS**：真实Writer曾加入无原文依据“有害细菌”，独立Reviewer错误四轴支持；新增风险强度下游门禁会拒绝，普通有限的细菌条件描述仍被保留；另一已审颗粒条件不再被task评分误删，PARTIAL不误说“颗粒无来源关系”。新增反证测试RED→GREEN，G3 53/53、API、Web build PASS。
- **真实两轮产品 FAIL**：同一全新用户水浑问题修复后首答23.248s/2模型/3专业来源，出现有价值的不同可见条件；history2追问9.685s/1模型只判“更支持颗粒性”，未就其它替代解释取得独立支持/削弱证据，缺高信息增益安全下一步，真正用户任务exit2。首次机器QA曾错误PASS；第二次首答机器QA也可能因用户拒绝碰设备误报未覆盖，机器评分不等于临床事实验收。最后一处PARTIAL措辞未再跑真实HTTP。React390/1440、多领域稳定性、延迟P95继续未通过。
- **不得解锁** G3/M0/Production；完整新问题跨域＋后续多源比较 Reviewer 字段证据才有可能解除门禁。报告 `evals/aquarium-qa/AQUA_G3_TWO_OUTCOME_PUBLISHER_REVIEWER_REAL_20261117.md`。

### 2026-11-17 · G3 PARTIAL 与未知关系的明确展示：单点PASS，真实用户链路FAIL
- **单点保真 PASS**：Publisher原文/SHA与独立四轴Reviewer approved source fact可在缺 USER effect 证据时保留为有来源的 PARTIAL，同时明确缺的是哪一个用户报告的效果关系；原子后果无来源被拒、无关Reviewer来源不准入、不自动生成“继续观察”。定向4测试PASS、G3 Smoke **53/53 PASS**、API check PASS。
- **真实 HTTP/SSE 首答+追问 FAIL**：Filter首答43.864秒/2模型带真实 [S1] PARTIAL，但没有独立认可的高信息增益区分；错误拾取“怎样区分”作现象，在其后已定点修正并回归PASS（不是重新实测ModelScope）。同会话真实history=2追问11.049秒/1模型说明新观察支持条件可能性，仍缺真正的下一步，机器报告 `no_useful_next_step`；整体脚本exit2。正式React 390/1440及其他陌生问题不算验收。
- **维持 G3 BLOCKED / M0 FAILED / Production BLOCKED**；不能仅凭 PARTIAL 内容不空就解锁首答。未改变医学/设备危险操作许可、混养规则或Gemini UI。详证 `evals/aquarium-qa/AQUA_G3_PARTIAL_FIRST_ANSWER_BEHAVIOR_AND_REAL_HTTP_20261117.md`。

### 2026-11-17 · G3两技术阻断本轮实际验收：单点修复PASS，完整产品质量FAIL
- **同次真实Tetra首答RED→局部GREEN**：原28.071秒/2模型有原文＋四轴supported但effect generic/SSE空答；修Reviewer具体异常与两端英文quote（伪造用户/原文、只有对象名、错正负效果均拒）后25.480秒/2模型有Tetra [S1]和一条具体可能原因；独立source-effect proof真，用户区分下一步仍FAIL。
- **真实网络受控恢复PASS（单次）**：ModelScope Writer曾10.432秒transport失败0答；新过滤器问题实际 `UND_ERR_CONNECT_TIMEOUT` 10.443秒，diagnostic attempt1 retrying true，第2次Writer成功且继续独立Reviewer/来源审核，整个请求38.621秒。网络异常未知/持续失败仅限两次、HTTP401不重试、Abort不重试，本地mock负例全部通过。P95/稳态未验收。
- **事实越界防护PASS**：已审英文只说过滤效率下降，Writer“导致水变浑”额外后果不得借用来源；comma consequent atom负例PASS，PetMD连续双结果原文正例PASS。新版Filter16.692秒真实后果被Reviewer拒，最终无可用答→**产品FAIL**；Plant21.256秒有来源但缺区分→**FAIL**。
- **工程回归**：G3 smoke **53/53 PASS**、API check PASS、本地Web build **6.38秒PASS**（bundle已有警告）；无新390/1440 React多轮/整条首答QA通过记录。G3 BLOCKED、M0 FAILED、Production BLOCKED，与独立混养本地三门禁PASS互不抵销；本机Authority及详细实证 `evals/aquarium-qa/AQUA_G3_SAME_REQUEST_REVIEWER_TRANSPORT_BOUNDARY_REAL_20261117.md`。

### 2026-11-17 · Compatibility独立三项本地验收（全部PASS；云端Production另HOLD）
- **门禁1：PASS** `test:compatibility-coverage-scorecard` 修前因身份门禁错误RED，修后GREEN：原审档案132/132均有citations，两条identity-held在runtime禁用，实际适用物种148/308、reviewed pair rules21，不能把148写成100%知识覆盖。
- **门禁2：PASS** `scripts/test-compatibility-real-pairs-and-triples-20261117.ts` 8组真实case：两鱼孔雀+熊猫=compatible，红绿灯+孔雀=caution，宝莲灯+白云金丝=not_recommended，红绿灯+迷你鹦鹉=insufficient；三鱼孔雀+玛丽+熊猫=compatible，红绿灯+宝莲灯+熊猫=caution，宝莲灯+白云金丝+熊猫=not_recommended，红绿灯+熊猫+迷你鹦鹉=insufficient。真实原始source citations+规则代码+顺序/组合聚合+addPolicy一致；不宣称其他组合安全。
- **门禁3：PASS（本地React而非云端）** 在本地最终build和真实Chrome 1280px正式 `/compatibility` 输入基础孔雀鱼、选中sp_0436、数量1→5、点击查看6条真实Publisher引用、写入隔离仓库；浏览器刷新后从独立本地repo读回sp_0436数量5且无重复。390px身份未明迷你鹦鹉判不足、不得add，点击保存候选不改变鱼缸。浏览器0页级JS error；只有测试上下文数据，不写Production。
- 此外核心引擎、多物种、runtime authority、identity debt、覆盖率回归全部PASS；`build:web` PASS（bundle size警告保留）。**尚未验收**：云端数据库RLS/账号隔离、云端刷新读回、Production版本、真机Safari、其余160个暂无法取得有效runtime档案的适用物种。整个Aqua M0 G3仍 BLOCKED。
- 追溯 `docs/05-validation/AQUA_COMPATIBILITY_INDEPENDENT_USER_JOURNEY_ACCEPTANCE_20261117.md`，不使用GitHub进度；不可将混养与RAG的质量门禁互相抵销。

### 2026-11-17 · G3因果原文扩充与四域首答/追问门禁：资料接入PASS、产品FAIL
- 出版方6/6实际网页短引逐字、HTML SHA+引文SHA，统一来源索引23/23、无重复URL/ID；4类伪造/越权负例PASS。引用证据资格仍仅为原始文摘供独立NLI，未经专家或操作签核，19项旧无原文HOLD继续。
- 修复通用可能故障的来源语法定向RED→GREEN，明显不相关、仅观察/非原因不得出具因果，API PASS、Web build 6.88秒PASS（大JS bundle警告）、G3 smoke **53/53 PASS**。**但真实ModelScope气泵在有Tetra原文且Reviewer supported的情况下仍然被通用完整因果门禁拒绝**，并在其他重复请求中出现传输故障；局部单元回归不等于稳态用户任务。
- 全新HTTP/SSE实测：鱼首答13.691秒/2模型/双源，追问history=2用13.101秒/2模型，QA机器PASS但真实判断没有更新（`evidenceChange=false`），P1 FAIL；水质首答16.777秒/双模型S1有源、缺区分、QA FAIL；水草21.880秒/3模型有源迹象、缺肥判断未闭环、QA FAIL；气泵38.843秒/4模型审后0源、QA FAIL，复跑39.285秒仍FAIL，另两次ModelScope transport导致空答。
- **产品通过标准**：四领域分别有明确可信原因/适用条件/观测差异/下一步，来源原文和独立事实审核均可追溯；有新观察时必须解释支持/削弱何种可能原因；真实React 390/1440 完成同次历史两轮、QA无误判、无空答且延时可接受；保护Gemini UI。以上未满足，**G3 BLOCKED/M0 FAILED/Production HOLD**。详证 `evals/aquarium-qa/AQUA_G3_CAUSAL_PUBLISHER_6_NEW_AND_FRESH_4_DOMAIN_20261117.md`。

### 2026-11-17 · P0陌生问题首答偶发空答案 / 本地证据门禁
- **关键真实复现**：新鱼问题已四轴审过2条，taskComplete=true，第2次不必要模型请求TypeError之后37.546s返回空SSE；修复后同新题24.195s两真实模型调用、2Publisher引用与非空答，控制流改善。加测真实同鱼30.928s首答/6.348s追问，双HTTP/SSE有引用但完整任务仍PARTIAL且续轮QA缺nextStep；不算稳态通过。
- **保真负例**：坏Reviewer条、伪原文、漏字段、重复ID、伪造效果不授予来源；已审有效原子可继续审；用户明确要求比较但无对照资料保持PARTIAL；第二次网络失败不得冲掉先前合格内容、第一次没有合格内容不得伪造。四个定向脚本 PASS；API PASS；rag-g3 53/53 PASS；build:web PASS。
- **跨领域真实失败**：过滤器21.382s有源但PARTIAL，水草30.322s有来源迹象但不是可信WHY完整答案；气泵34.926s空答改为35.048s明确无可信解释（general_unverified/0来源/机器FAIL），不能把“有回复”当作答题质量成功。正式390/1440px React与全跨域连续追问尚未完成。**G3 BLOCKED、M0 FAILED、Production HOLD**。
- 只读本地Authority，禁止GitHub进度代替本地真实证据；详见`docs/AQUA_G3_NOVEL_FIRST_ANSWER_ZERO_RESULT_FIX_20261117.md`。

### 2026-11-17 · 用户授权单主线整合后删除旧文件（现仅部分通过）
- 完成：旧V5 Git工作树（相同HEAD、tracked/index无改动、5/5未跟踪状态已逐字/逐SHA保护）已删除；旧截图源63/63原字节复制到主目录后删旧源；历史工作树安全归档42/42原字节复制并删旧源；新主线保存旧SEO三项改动的精确Git diff patch。全部旧状态与当前Authority区别清楚。
- 尚未完成：旧前端/旧SEO的全部独有UI/公开页面/历史Git分支与未提交源码在当前有效业务中正确归属、用户确认Gemini视觉逐页验收；旧EvalPilot工具还注册历史路径而不能删源。它们不可宣告合一/清理完成。
- 机器级全文件差异清单：`docs/AQUA_SINGLE_MAINLINE_LOCAL_FILE_INVENTORY_20261117.json`；具体删除路径与门禁：`docs/AQUA_LOCAL_SINGLE_MAINLINE_CLEANUP_20261117.md`。新主项目G3/RAG质量仍单独HOLD，不因文件合并通过而关门禁。

### 2026-11-17 · 三目录到单主线及Gemini UI不可丢失门禁
- 三套本地工程的UI文件及资源必须列出同SHA/不同SHA/仅其他目录三个状态，实际Gemini确认稿归属明确；不能把旧worktree日期当删除许可。用户确认Gemini的页面与视觉，优先与最新工程功能共存，主线不可重置或整体覆盖。
- UI合并必须完成所有活动页面和二级弹窗的390/1440px真实对照、点击/滚动/导航、字体/布局/颜色/图层、图片来源；保留既有RAG/SSE和科学安全门禁。只看到旧代码/历史图，不构成用户确认UI已合并。
- 本轮仅源目录SHA审计：V5 85diff+1独有，旧前端94diff+27独有，另发现SEO候选和历史UI Git源/32张截图。**三目录全量视觉/功能合并尚未通过**，正式发布HOLD。详细见`docs/AQUA_THREE_TREE_GEMINI_UI_PRESERVATION_AUDIT_20261117.md`。
- 本地主线Web打包PASS (8.99s)，Chrome静态主路由**390/1440各6条，共12/12 HTTP200、0页级JS错误**；不含用户身份、缸资料、Gemini参考逐屏像素比对。旧 SSE UI进度fixture本轮遇HMR端口24678占用并超时，**真实交互验收未过**；不可发布。

### 2026-11-17 · 对“无法更新判断”的三类具体缺项验收
- 用户新增资料不能更新原因时，不能回显“不确定”。必须优先选一项经过核对的证据缺口：已审原文中未确认的适用条件、首次发现不等于真实开始时间、或当前Publisher对新增观察缺少直接对应。不存在可信可观察区分就告知需要补专业来源，不再次索取已提供的情况。新增UI“还差哪条依据”必须首屏可见；任何自由模型新增病名/机制/用药、假英文引文、隐藏来源替代旧事实均禁止。
- 新定向缺项测试/SSR、ledger隐藏来源与条件来源/纯症状负例、API、G3**53/53 PASS**。真实过滤器双HTTP修复后首答24.227s、追问7.252s同来源supports，仍无有效区分；新鱼修复后首答0答/第二HTTP400。产品仍**FAIL**、G3/Production HOLD。详见`docs/AQUA_G3_UNRESOLVED_SPECIFIC_EVIDENCE_20261117.md`。

### 2026-11-17 · 重复免责声明与已报告观察回归
- 回答不得默认拼“但这还不代表你的鱼一定是...”，无来源的可能性仍明确标记；只有USER明确问确诊或确实没有因果资料时才说一次具体局限。下一步必须带来新的可区分信息，严禁把用户已报告的同步/先后关系要求记录第二次；如果没有下一步就省略，不能补模板内容。独立source review、操作安全、引用与对话SHA不放宽。
- API/定向NoPablum/G3 Smoke**53/53 PASS**；真实2条陌生任务证据：鱼首答无答案(10.581s/1模型)、followup400，过滤器首答来源条件可用但机器质量不稳定、追问进入SHA ledger后仍unresolved(10.139s/1模型)。产品两轮仍FAIL，继续G3/Production HOLD，报告`docs/AQUA_G3_NO_REPEATED_CAVEAT_OR_CHECK_20261117.md`。

### 2026-11-17 · 养鱼新手客服式解释：表达层通过，真实端到端未通过
- 一线验收口径：首句必须说明**可能怎么回事**，只要用户有可用线索就给原文支持的解释；术语首次出现有10–20字白话说明，“原因→实际怎么分辨”不能被“观察一下”代替；不强制用户补资料、不假定已经患病，不得多次声明审核规则。英文审核原样限制can/may、条件、否定和操作权限。
- 本地首次上线前测试：G3 Smoke53/53、API、React SSR新手语言+来源/边界解析PASS；真实陌生水草首答失败（18.542s/2次模型无回答，追问400）；真实鱼游姿复跑首答28.325s/2次ModelScope有已审引用但专业术语裸露，第二轮9.978s/1次模型有方向更新但缺有用下一步。UI纯展示词汇解释尚无实际手机浏览器视觉证据。**产品仍FAIL、Production HOLD**，报告`docs/AQUA_G3_BEGINNER_SUPPORT_VOICE_ACCEPTANCE_20261117.md`。

### 2026-11-17 · 两项P0全链路验收：本地HTTP及真实React取得单次严格PASS，稳定性和Production仍FAIL
- 真ModelScope Qwen 35B、动态Writer+单次原子Reviewer、Publisher SHA/独立四轴与危险动作门禁、SSE网页完整链路。两组全新问题在真实不同HTTP请求：鱼行为首答10.297s/2模型，追问3.086s/1模型且上轮SHA证据重新读取；过滤器首答9.634s/2模型，追问3.529s/1模型；都有来源，但首答有时没有有区分价值的下一步，不能称完整PASS。
- 390px Chrome真实React CareQaPanel/网页SSE：**一次严格两轮质量门禁全PASS**（首答22.748s/4calls有来源和有效区分，第二轮2.882s/1call真实history=2、`g3_cross_turn_ledger_read`、`supports`及`approval=independent_comparison`、不确诊）；**同一问句重复时首答14.106s/2calls=Partial、追问3.000s/1call=Complete**，另一次方向判断Unresolved；产品稳定性明确FAIL。原回归`check:api`、specific-effect、cross-turn ledger、G3 53/53全部PASS但不取代真实验收。
- 尚需**跨领域新题、多次重放稳定的首答解释/区分、正式授权HTTP服务跨worker与持久来源记录、安全会话隔离、部署前回滚**。本地`createAquaM0TypedRunner`单实例ledger只证明开发环境HTTP连续，不证明Production。**G3 BLOCKED / M0 FAILED / Production HOLD**。证据`evals/aquarium-qa/AQUA_G3_REAL_HTTP_REACT_TWO_TURN_PRODUCT_20261117.md`。

### 2026-11-17 · 两项P0真实新题验收：Writer单审接线可用，首答＋追问产品FAIL
- G3本地单次SOURCE/USER原子审核已接真实Writer，模型只输出已绑定publisher来源，旧四轴/SHA/风险动作安全门禁仍在。三组全新任务均由真实ModelScope生成与审核：气泵撞柜板首答8.540s/2calls引用错误OATA鱼应激、追问11.741s/4calls零答；鱼短暂头朝下且下潜费劲首答11.454s/2calls仅症状描述、用户水质波动与下潜费劲同增的新观察追问**3.599s/1call方向性支持正确且保留不确诊**；夜间鱼休息首答0.030s/0calls旧规则知识路径、追问11.136s/2calls偏向鱼鳔异常。没有任何一组首答＋追问完整成功。
- 交叉来源事实需保持“有条件一般关系”且不假装用户已看到/已确诊；JBL`their vibrations`来源缺主语门禁必须保留；跨HTTP历史授权持久和React/SSE真机未验收。API/ledger/53个G3烟测通过≠产品验收；G3/M0/Production继续HOLD。完整证据`evals/aquarium-qa/AQUA_G3_REAL_WRITER_ATOMIC_USER_UPDATE_20261117.md`。

### 2026-11-17 · 正式typed-runner陌生问题＋连续追问的真实产品验收：FAILED
- 用户任务两组：绿藻增多且长时间亮灯、水草新入缸旧叶变黄透明新叶绿；每组首答＋新增自然观察的追问。ModelScope真实调用、SHA Publisher、真实Writer和独立Reviewer、SSE result事件，不使用模拟Writer/Reviewer或预制答案。首轮4个turn共12模型调用/81.526秒：绿藻首答13.824s空结果、追问24.914s审核事实却空结果；水草首答13.475s部分有融叶迹象、追问29.313s退化回现象描述。**无完整首答+多轮通过证据。**
- 修复回应错误格式：Reviewer必须从连续英文originalSpan中逐字嵌入originalEffectQuote；若任务效果证据仍不够，被四轴核对且Relevant的来源事实只准带边界显示**PARTIAL**，不能升级为本缸特定原因。真实绿藻复测13.181s/2模型调用有Aqueon引用，但无有效区分方法，追问6.940s继续审核失败。水草跨轮同runner记录实验首次35.742s空答案、追问13.828s只保留可能融叶迹象，不能证明对新增事实正确更新。API/特定效果负例及Smoke53/53 PASS≠产品PASS。
- **FAIL门禁**：必须无0答案、可信条件事实不被语义错拒、首答有实质解释/区分、用户新观察后实际更新同源判断、英文引用和独立危险动作不降级、真实React HTTP/SSE稳态耗时通过；在此之前G3 BLOCKED/M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_G3_LIVE_USER_TASK_FIRST_FOLLOWUP_20261117.md`。

### 2026-11-17 · Aqua问答状态与信息增益P0（正式链路尚未验收）
- 界定具体原因/一般关系/提示迹象/一般规律/仅现象5种已审核信息状态；单个可靠引用对应一个来源事实，不以一般关系冒充个人诊断；没有安全且有区分价值的观察，允许无`下一步`，**禁止`观察X是否持续变化`等凑数**；有用户新反馈必须保留经核实的更新解释，不依赖固定`来源`/`下一步`字样。
- 代码局部PASS：`scripts/test-aqua-g3-answer-decision-policy-20261117.ts`按已签SHA来源验证一般关系首句、不混同过滤效率和实际出水效果、水草迹象、直接条件因果、无来源不伪造答案以及追问结果在无固定段落时仍可显示；现有`npm run -s check:api` PASS、rag-g3 Smoke **53/53** PASS。相关旧测试中三段式强制凑观察已按产品质量标准修订。
- **产品仍FAIL**：这不包含真实新用户题、动态Writer＋新增单次Reviewer正式接线、来源不足时的可用回退、用户最小提问决策、真实手机Web流式体验。未取得这些证明前 G3 BLOCKED/M0 FAILED/Production BLOCKED。规则`docs/AQUA_G3_ANSWER_DECISION_POLICY_20261117.md`，无Git/发布。

### 2026-11-17 · G3预原子化隔离 Reviewer 四领域单调用
- 冻结原子证据：同一SHA过滤器真实Writer拆分＋PetMD鱼鳔、Buce Plant融叶、JBL气泵3个新领域问题的评测正反对抗主张；全部Publisher原句来自当前已签G3 corpus。模型没有取得金标。每批**仅1次**ModelScope独立Reviewer审核2条原子和1份Publisher→用户效果类型关系，不调用Writer/Ranker/联网补源/第二Reviewer；完整模型响应逐字校验英文quote/来源ID/四轴/类型。
- **隔离 Reviewer 通过**：4领域×3轮=**12/12 有效审核**；正确事实12/12支持、无来源延伸12/12拒绝；每批1份效果判断，正例6/6支持，负例6/6拒绝；0模型调用/引用/JSON错误；平均**5.020s**、最大**5.572s**，未超过18s隔离上限。本次不重复把每批相同效果判断按两条claim计算。原始证据`/tmp/aqua-g3-preatom-minimal-3x4-20261117.jsonl`、结论`evals/aquarium-qa/AQUA_G3_PREATOM_CROSS_DOMAIN_SINGLE_REVIEWER_20261117.md`。
- 上游问题仍需如实保留：冗长nested Reviewer输出结构跨领域多次缺reason或英文引用；极简模式不要求JSON时2/4出现fenced JSON；隔离benchmark使用同模型现有`response_format:json_object`保持一调用且科学审核未放松。API type、两项定向回归、G3 Smoke53/53 PASS。
- **正式产品验收尚未通过**：真实Writer陌生问题句法、复杂英文跨段引用、连续追问、前端SSE首答、关键水草原因证据、设备相关上下文及新问题稳定性未审核；生产Reviewer未切换。G3 BLOCKED、M0 FAILED、Production BLOCKED，无Git/部署。

### 2026-11-16 · 冻结真实Reviewer重复科学审核A/B
- 输入SHA固定：本地G3已签SHA Publisher过滤效率英文段+3条实际Writer主张；`scripts/assay-aqua-g3-frozen-independent-reviewer-20261116.ts`真实ModelScope Reviewer-only，两方案9+9调用成功，无Writer/Ranker/第二审核，原始日志在本机`/tmp/aqua-g3-frozen-reviewer-{3x3,separated-3x3}-20261116.jsonl`。
- **baseline FAIL**：来源条件事实误拒2/6，含无来源出水推断主张误放行1/3，用户效果错误授予direct/specific_function 9/9。**separated单次结构候选仍FAIL**：来源误拒0/6、效果误授权0/9，但混合主张来源误放行 **3/3** 且平均Reviewer耗时3.28→6.77s。小样本非总体性能准确率，不能宣传审核已修好。
- **审批判定**：保留已通过的程序原子来源/危险行为门禁，暂不换Reviewer模型、不将双字段结构上正式链路。下一候选严格预原子化→同一独立Reviewer source/task两层判定→跨域安全负例→真实首答；误放行/误拒/超时任一阻断。G3 BLOCKED/M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_G3_FROZEN_REVIEWER_AB_20261116.md`。

### 2026-11-16 · Writer原句/英文原文/独立Reviewer四轴真实原子对照
- 已取得同问真实Writer源句和独立Reviewer五元对照；分别证实**Writer拼入无来源出水延伸+Reviewer误放行**以及**Writer准确陈述一般条件句+Reviewer误拒**。相关本地调试只在`AQUA_G3_WRITER_REVIEWER_DIAG_CANARY=1`开启，不改变用户权限。
- 局部守护通过：来源具体任务效果不可凭共用对象通过；把括号内未经证实新结果与可信原子分开审核，Reviewer乐观自报全真时也不允许无独立主语派生结论；直接相关但未证效果的四轴通过事实只作PARTIAL。两项定向单测及53/53 Smoke/API类型PASS。
- **真实模型稳定性FAIL**：一次同题8.598秒/2调用得到科学边界正确的PARTIAL，下一次18.298秒/4调用因Reviewer错把USER个体适用性混入科学四轴而0答案；额外独立来源复核导致61.442秒/5调用且不改善，已撤回此路径。未完成固定Writer跨Reviewer科学盲评及直接出水流速Publisher来源核实，故G3 BLOCKED、M0 FAILED、Production BLOCKED。报告`evals/aquarium-qa/AQUA_G3_WRITER_REVIEWER_ATOMIC_SOURCE_TASKEFFECT_20261116.md`。

### 2026-11-16 · 原文可支持的事实与无效二轮调用
- 工程PASS（局部）：`scripts/test-aqua-g3-no-repeat-on-source-gap-20261116.ts`一轮已审Publisher general cause、无可审区分时恰1 rank/1 Writer/1 independent Reviewer，结果PARTIAL/sourceGapReason、不把科学拒绝数加一；`test-aqua-g3-reviewed-retry-model-failure-20261116.ts`及API type、G3 53/53 Smoke PASS。
- 真实产品QA **FAIL/PARTIAL**：同过滤器Chrome/SSE ModelScope严格T1 7.142s、2模型、来源可见但complete=false；T2 supports/T3 corrected unresolved只是方向事件，原文仍不能直接证明流速机制；另真实同问17.665s 4调用0答案（第一Relevant source claim独立Review拒绝，第二重检选错主题）。禁止用模型调用减少或一次支持方向替代内容质量。
- 新候选原站抓取没有有效HTTP200/HTML SHA，不得向G3新增原文或把旧重复观察原文作为两个独立因果证据；完整准入、跨域新题和稳健多轮没完成，**G3 BLOCKED/M0 FAILED/Production BLOCKED**。详情见`evals/aquarium-qa/AQUA_G3_FIRST_PASS_EVIDENCE_VS_SECOND_WRITER_20261116.md`。

### 2026-11-16 · 对话等待状态与RAG原文不足的真实分层验收
- UI用户体验PASS（仅本地）：`scripts/test-aqua-g3-composer-docked-progress-react-20261116.ts`使用真实390/1280px Chrome+受控SSE(UI fixture非ModelScope) 2/2：工作状态仅存在composer、聊天流没有status消息、处理中历史轮数0、请求后只有1条回答、可显示partial；真实后端运行阶段信息没有做虚构倒计时。Vite前次构建成功，最终一次构建遇ENOSPC（源资源图片复制）仍**发布门禁FAIL**，不可声称完整web build持续PASS。
- RAG产品效果FAIL：真实17段Publisher SHA原文中位仅102字符，植物原文只支持sign not cause；不能因QA53/53 PASS、2条设备答复局部成功而关闭G3；质量门禁要求用户首次WHY有可核具体可能因果、条件、区分与一条安全下一步，资料不足只partial并由UI诚实标示。
- 相关空泛拒答、审核来源正反/结果含义回归及53/53 G3 Smoke PASS，`npm run -s check:api` PASS，整个`npx tsc --noEmit -p tsconfig.json`仍有早期其它脚本未export/findLastIndex/unknown的错误，未归入本次UI。详细evals/aquarium-qa/AQUA_G3_COMPOSER_STATUS_AND_RAG_SOURCE_QUALITY_P0_20261116.md，G3/M0/Production BLOCKED。


### 2026-11-16 · 植物现象与ModelScope真实React/SSE纠正观察两项门禁（均未全通过）
- Gate1植物：现有17段核验英文原文仅两条plant sign，其中Buce Plant「most likely a sign of melting, not nitrogen deficiency」不能证明融叶的直接病因或长新芽机理；先前16.921秒植物真ModelScope首答only sign/0causal, FAIL，保留来源边界，不扩网页。
- Gate2真实390px Chrome/React/SSE、同ModelScope Qwen3.5独立审核：气泵13.854/4.795/5.310秒、过滤器11.213/5.113/5.224秒，各自T2新USER信息`supports`、T3用户实际撤回关键观察后`unresolved`，同Publisher SHA重验/独立关系审核，源url页面可见，无危险/个体确诊，后端+UI**多轮关系正确局部PASS**。
- 首轮真实产品`evidenceTask.complete=false`两次，故**不是完整答复PASS**。严格增强React测试必须T2支持、T3未决且不回放旧支持、按`complete/partial/failed`分别记录；严格复测过滤器11.770秒首轮第二次Writer发生`MODEL_CALL_FAILED`，0结果且未完成后续，**稳定性FAIL**。单次成功不能关闭阶段。报告evals/aquarium-qa/AQUA_G3_PLANT_SOURCE_CAUSE_AND_REAL_REACT_USER_CORRECTION_20261116.md，G3 BLOCKED/M0 FAILED/Production BLOCKED。


### 2026-11-16 · 真ModelScope条件→原因→两种结果解释（两源PASS，植物及UI未通过）
- JBL气泵自述移动+碰撞声：7.158s（Writer3.794s/独立Reviewer3.289s），JBL SHA Publisher原文、四轴true/1cause，用户可见明确“移动后出现敲击更符合振动导致碰撞路径；敲击时无观察到移动削弱直接支持但不足以排除”，complete=true。**后端真实PASS**。
- Aquarium Co-op过滤器碎屑/效率比之前低：第一次14.232s/4模型调用、尽管source cause已审仍nextCheck=false/partial；最小通用比较指标＋相同方向归属修复后7.891s（Writer4.496s/独立Reviewer3.330s）、source S1/cause/结果支持/削弱/complete=true。**后端真实PASS**。
- Buce Plant旧叶透明/新芽：16.921s/4模型调用，仅相关融叶迹象，0原文直接原因/0有效区分，partial；**FAIL**。
- 结果解读的来源仅为已审一般因果和逐字USER报告；绝不可据单次观察确诊/排除，不能授予调设备/用药权限。比较方向、无关指标及无源负例PASS；API type和旧53/53 G3 Smoke PASS；未在本轮完成普通用户React/SSE及连续纠正，因此整个G3/M0/Production仍BLOCKED。证据evals/aquarium-qa/AQUA_G3_SOURCE_CONDITIONS_REVIEWED_TWO_OUTCOMES_REAL_20261116.md。


### 2026-11-16 · ModelScope+已有Publisher原文3道全新自然问题的实证
- 真实ModelScope Qwen/Qwen3.5-35B-A3B，独立ModelScope四轴Reviewer、源SHA，无新抓取/预制答复：气泵JBL 9.525s 2调用/独立Reviewer5.035s、1个cause/S1、独立`nextCheckAdmitted=true`、`complete=true`、原USER两现象时序对照、PASS；过滤器Aquarium Co-op 10.208s 2调用/Reviewer5.690s、1cause/S1、实际下一步/complete=true、PASS。
- 新水草旧叶变透明新芽生长Buce Plant 16.997s 4调用、1个`source_indicative_sign`、`hasSourceSupportedCause=false`, `nextCheckAdmitted=false`,`complete=false` => FAIL。不可因一条Publisher相关文字就视作用户问“为什么”已解决。
- 通用时间观察抽取扩展+两个来源的正反安全回归、空泛答复阻断、`npm run -s check:api`和G3 Smoke53/53均PASS；尚未验实际React 3000/3135，多轮、植物原因完整性，故只判两道**后端真实局部PASS**，G3/M0/Production BLOCKED。evals/aquarium-qa/AQUA_G3_MODELSCOPE_TWO_REAL_COMPLETE_ANSWERS_ONE_PLANT_FAIL_20261116.md。


### 2026-11-16 · 用户实际截图第7轮无用回答（原问题未显示）——假成功门禁局部PASS
- 修改前`evaluateSinglepassSourceGap`在不同原因和观察问上把“当前描述还不足以确认本缸的具体原因；先对照可观察到的变化”＋“确认是否伴随其他异常行为”认作已回答，甚至观察问`partial=false`。该截图所示语句在代码内直接发现，不把先前 Reviewer PASS 或10.5秒当有效答案。
- 修改后同类4条无新信息的JSON草稿全部拒，真正针对用户薄膜位置/面积的只读观察和双可见情况条件比较仍准入（仅一般假设，非科学签核）；真实typed SSE在固定生成测试中`error=answer_source_gap_rejected`、无`result`；新增`test-aqua-g3-screenshot-empty-answer-acceptance-20261116.ts` PASS，原普通知识及症状正反回归PASS，`npm run -s check:api` PASS，G3 Smoke53/53 PASS。
- 尚未获取截图被裁掉的第7轮USER原问，也没有在截图所用网页真机/本地3000+3135监听服务上复测；历史`test-aqua-m0-source-gap-singlepass-20261112.ts`、`test-aqua-m0-sourcefree-user-update-context-20261113.ts`有独立旧断言差异，未声明全测试零失败。**G3/M0/Production BLOCKED**。证据evals/aquarium-qa/AQUA_G3_SCREENSHOT_HOLLOW_SUCCESS_P0_20261116.md。


### 2026-11-16 · Reviewer独立字段与跨来源真实审核（结构局部PASS，科学准入FAIL）
- 实际ModelScope独立Qwen3.5两源QA：Aquarium Co-op过滤碎屑、Merck鱼鳔浮力，初次各7.021/8.035s都`TASK_PROOF_MISSING`失败；复用正式本地G3格式契约后二次5.676/5.932s完整回传所有ID/status/relation/原文span/四轴/USER和原文effectQuote；2条有据正例模型supported、2条错误或过强负例模型contradicted，Reviewer字段2/2结构PASS。
- **确定性原文准入仍拒绝2条正例**：`model_cause_not_present_in_original_predicate`；本轮没有为此放宽英语因果谓词。正例可展示权限0/2、整体产品FAIL。藻类完整链重跑先遇Writer非法ID（4.108s），未重现第二Reviewer之前的通用错误，不能自述最终问答已通过。
- 8类精确Reviewer字段负例、计数错拒、旧路由和Writer Schema、API类型、53/53 G3 Smoke均PASS；G3 BLOCKED/M0 FAILED/Production BLOCKED。证据evals/aquarium-qa/AQUA_G3_MODELSCOPE_REVIEWER_FIELD_CROSS_SOURCE_REAL_20261116.md。


### 2026-11-16 · ModelScope同模型独立Reviewer双开关本地质量验收（局部PASS/整体BLOCKED）
- `chat_template_kwargs:{enable_thinking:true,thinking_budget:512}`隔离真API 29.008s超时，不启用。原thinking Reviewer 48–55s超时。新的**仅G3本地CANARY**独立Reviewer非思考+完整JSON字段/四轴/原始英文和USER问句双引用，真实正反8.500s通过；前一轮未准确复制USER内容时被原gate拒，未放宽。既有模式不受影响。
- 实际气泵自由问答：17段已有原文，无外部搜索/无答案注入，Writer4.685s、独立Reviewer3.710s，总8.500s，JBL唯一真实Publisher原文、cause/4轴全真、source task `complete_explanation`且`complete=true`、只读下一步和S1可见。**只是单条后端用户首答成功**，人类内容审核仍需检查未报告“桌面/垫层”前提，未作正式React/SSE真机或跨域多轮QA。
- 同一Reviewer配置藻类问题仍FAIL：总27.858s，首轮独立Reviewer拒错源正确，第二轮Reviewer HTTP200/7.861s但schema失效；没有用户答案。不得将平均速度或模型HTTP200包装成可靠性PASS。
- 新`test-aqua-g3-modelscope-bounded-reviewer-contract-20261116.ts`验证off-by-default、唯一局部开关、伪USER引文/英文原文/错误四轴拒；老route/writer-schema/英语因果省略、API type和53/53 G3 Smoke全PASS。**G3 BLOCKED/M0 FAILED/Production BLOCKED**。证据evals/aquarium-qa/AQUA_G3_MODELSCOPE_BOUNDED_REVIEWER_FIRST_ANSWER_20261116.md。


### 2026-11-16 · G3已有来源真实首答重验（RESULT=FAIL；工程局部PASS）
- 无网页抓取、已有SHA Publisher、ModelScope真实G3：新藻类问答Writer5.276s完成，独立Reviewer55.001s超时，总60.328s/answer_contract_invalid、无来源/用户答案；隔离一条Publisher光照因果Reviewer仍48.008s超时。不能把正常HTTP200、Writer草稿或无思考快模式当用户完成。
- 6.561s非思考隔离Review真实两原子主张（支持光照可能因果、拒绝唯一绝对因果）；原程序误拒原文同句`can cause ... as does...`已做通用语法定点修复，真实Reader不改模式。新增`scripts/test-aqua-g3-english-causal-ellipsis-20261116.ts`正反PASS、既有first-answer/source-effect回归及53/53 Smoke/API检查PASS。此类PASS非专业稳定率，更非最终RAG。
- **G3 BLOCKED/M0 FAILED/Production BLOCKED**，直至实打实首答与后续跨域多轮均完成。报告evals/aquarium-qa/AQUA_G3_EXISTING_SOURCE_FIRST_USER_ANSWER_MODELSCOPE_REAL_20261116.md。


### 2026-11-16 · P0官方原文与循环跳转分型（单源公网PASS / 跨域NOT PASS）
- 真实公网`PMC9656208` Europe PMC官方XML HTTP200/5395ms，文章唯一PMCID+CC BY4、原始SHA及110866字符文本验证PASS；已知PMC HTML、NCBI eutils同次环境9s超时。另真实UF/IFAS HTTP307 Location=自身，证实循环；新鱼主题5URL，PMC10696071源HTTP200但抽取0条，不给4轴许可。
- mock: `test-aqua-g3-europe-pmc-verified-original-20261116.ts`覆盖错ID、NC许可、缺许可、伪XML、HTTP203、网络超时、原始SHA索引及真正G3 fetch入口错身份不降级；`test-aqua-g3-original-redirect-http-attribution-20261116.ts`覆盖307循环一次阻断、恶意跳转、203拒绝、正常200。两者PASS；API类型与G3 Smoke 53/53 PASS。
- ModelScope Writer和独立Reviewer未因P0局部原文成功重新宣布通过；**新领域动态原文→Writer→4轴Reviewer→真实React/SSE仍未完成**。G3 BLOCKED/M0 FAILED/Production BLOCKED。证据evals/aquarium-qa/AQUA_G3_P0_EUROPE_PMC_XML_REDIRECT_HTTP203_ATTRIBUTION_20261116.md。


### 2026-11-16 · G3动态原文接线（ENGINEERING PASS / 真实SOURCE-TO-ANSWER FAIL）
- 局部：真实运行源链的existing G2被G3本地flag复用；只有trusted/authoritative、sourceOrigin external_ephemeral、已通过本轮真实网页fetch且引文逐字校验的英文连续片段成为候选，引用与动作许可仍须新的独立G3四轴；相关URL/审核未提供时负例被拒。用`scripts/test-aqua-g3-dynamic-publisher-candidate-gate-20261116.ts`证明伪原文、假source、未抓取、模型擅自认定病因无展示权，PASS。
- `scripts/test-aqua-g3-dynamic-network-stage-budget-20261116.ts`检查新G3学术fastpath与V2默认搜索不变，PASS；API类型、既有53/53 G3 smoke PASS。
- 真正新过滤器出水气泡题动态查询三次均未取得可引用的新Publisher原文；最新27.003s取得EuropePMC索引候选，但original抓取多次8.5s超时，模型Reviewer尚未开始。直接Node与curl读取一个已知PMC URL成功，但不能证明此次失败的候选URL可访问。**没有ModelScope+动态新来源独立Reviewer/SSE全链质量通过**，G3/M0/Production持续BLOCKED。原始诊断evals/aquarium-qa/AQUA_G3_DYNAMIC_PUBLISHER_GENERAL_SOURCE_BRIDGE_20261116.md。


### 2026-11-16 · ModelScope用户授权密钥配置成功，真实首次Writer新域质量FAIL
- Aqua自己`.env.local`的Token由用户剪贴板直接安全配置，0600且gitignore通过；ModelScope真实单JSON HTTP200/0.703s。ModelScope G3鱼侧身第一Writer4.873s结构FAIL、第二Writer7.476s结构PASS但独立Reviewer55.002s超时，62.544s无可信首答，FAIL。ModelScope非思考独立审核试验10.723s/4条、专业支持及taskEffectProof未过，未启用。
- 全新水草新叶孔洞Writer4.841s JSON合格但错误选融叶；过滤器气泡咕噜声Writer5.733s JSON合格但原文不直接支持气泡机制。两例只验证了真实初轮模型输出，没有独立Reviewer，也没有合格用户答复。真实跨域Writer结构表现不等于科学准确率。
- 原ModelScope路由/JSON/source ID负例、API type、53/53 G3 Smoke均已通过，原四轴/危险操作权限未削弱；但真实用户首答+多轮与选源仍FAIL，G3 BLOCKED/M0 FAILED/Production BLOCKED。evals/aquarium-qa/AQUA_G3_MODELSCOPE_CLIPBOARD_TOKEN_REAL_FIRST_WRITERS_20261116.md。


### 2026-11-16 · ModelScope 本地G3接线（ENGINEERING PASS / 用户任务NOT RUN）
- 两个独立ModelScope小请求真实HTTP200/模型ID/Qwen3.5-35B-A3B有效JSON（734ms+619ms），用本机已有Token验证API接口；**这不是首次Writer/独立Reviewer完成度、不是RAG测试**。Aqua项目独立Token不可用，禁止跨项目密钥拷贝，3道未使用的鱼倾斜/草孔洞/过滤器夹气泡首答因凭证门禁全部NOT RUN，无模型调用。
- ModelScope G3和V2回答选路、Writer JSON完整结构及合法已选Publisher IDs、Reviewer 4轴全字段、伪source/缺字段/错误Plan与HTTP失败负例mock PASS；保留旧百炼Kimi隔离回归和既有G3 Smoke 53/53，API类型PASS。出版原文SHA、关系/适用条件独立审核、药物/混养/电气权限不变。
- **用户任务验收仍BLOCKED**：必须真实ModelScope选源/生成/独立审核/可用首答、三领域覆盖、SSE连续新观察及实际耗时通过。G3 BLOCKED / M0 FAILED / Production BLOCKED。详细evals/aquarium-qa/AQUA_G3_WEBCODEX_MODELSCOPE_PROVIDER_AND_NEW_HOLDOUT_20261116.md。


### 2026-11-16 · 百炼Kimi Reviewer低思考/原文条件 QA（局部通过、用户任务FAIL）
- 真实独立审核：一组鱼类4主张29.646s、912输入/1164输出(609思考)；一组水草/设备5主张51.202s、986输入/2099输出(1361思考)，两组四轴、适用条件、个体确诊、频率夸大/危险药物、跨对象无关事实正反判断如预期。只算2/2调用完成，**不等于大样本稳定或RAG通过**。
- 真G3集成：旧Reviewer超时45–58s；本轮Reviewer曾7–9s正常审出决策，但Aqueon SOURCE_GENERAL被错误标为CAUSE，原程序拒不升级；原文同源二次独立审核路径Mock 1Rank/1Writer/2Reviewer仅PARTIAL/false-complete，反例仍零来源。另一次第二Reviewer4.290s返回非对象JSON，严审拒；仅完整决策数组容器可作纯语法转换。最后真实Writer65s超时无审核/答案。**端到端首答与多轮仍FAIL**。
- API type、53/53 G3 Smoke、严格JSON引用结构负例PASS；尚需真新题React/SSE、用户质量/响应时间完整验收。G3 BLOCKED/M0 FAILED/Production BLOCKED。报告evals/aquarium-qa/AQUA_G3_KIMI_REVIEWER_EFFORT_SOURCE_SCOPE_QA_20261116.md。


### 2026-11-16 · Kimi超时、重复检索控制（工程PASS，真实RAG FAIL）
- 真实Kimi限两次请求：Writer 35.322s完成，产生Aqueon鱼类昼行规律与Vetofish异常浮力候选；Reviewer58.006s超时 => **无合法四轴通过事实**，没启动第三请求。不能将模型未审候选写成发布答案。旧180.302s日志证实Rank→Reviewer→70s Rank超时→14.6s兜底，真正第一轮审核结果缺失。
- 新G3 budget=115000ms、单次65000ms，低于30000ms余量不允许下次调用。模拟经95s独立审核一般规律得到PARTIAL但complete=false、Publisher引文保留；若审核拒绝则no_verified_passages/no citation；模拟Reviewer超时Typed Runner仅2调用无兜底和未审引用，均PASS。API type、G3 53/53 Smoke PASS。
- **还未完成新版Kimi真实React/SSE用户可用首答+跨域追问质量验收**；不得从模拟性能宣称Kimi提速。阶段保持G3 BLOCKED / M0 FAILED / Production BLOCKED。evals/aquarium-qa/AQUA_G3_WEBCODEX_KIMI_TIMEOUT_REQUERY_DIAG_20261116.md。


### 2026-11-16 · 百炼Kimi-K3本地接入验收（配置PASS / 真实RAG FAIL）
- 独立单API：模型`kimi-k3`、HTTP200/JSON PASS、1.246s、162输入+26输出token；不代表RAG时延。原`.env.local`密钥及Endpoint复用且不披露。
- G3真问题：Writer 50.125s、独立Reviewer 45.337s、第二轮Writer 70.024s超时、同Kimi fallback 14.624s；总180.302s/4 calls、answer_contract_invalid、no cited answer => FAIL。每次trace均modelProvider=aliyun_bailian/modelId=kimi-k3，不允许用简单API的成功替代质量通过。
- 最终配置答复使用kimi-k3，检索用原qwen3.8-max-0902。无模型替换所致的来源/权限提升；QA mock路由与原四轴source、G3安全负例API类型PASS。仍需新领域真实React/SSE首答及连续追问完整质量门禁；G3/M0/Production BLOCKED。evals/aquarium-qa/AQUA_G3_WEBCODEX_BAILIAN_KIMI_K3_SWITCH_20261116.md。


### 2026-11-16 · WebCodex G3纠正意图/调用成本真实验收（整体FAIL）
- 原气泵Chrome390px/SSE history0→2→4：JBL因果有源首问20.4s，第二轮8.2s独立supports，第三轮15.5s独立unresolved且明确“不能直接排除”，均有URL、无物理操作权，**仅该场景LOCAL_PASS**。
- 水草题首答37.8s/3次虽有融叶sign但无足够区分性nextCheck仍partial；设备新题JBL原文因果36.5s/4次、task complete，另一次13.0s/2次提示不稳定。水草修正“通常”必须再独立审核，不能为省调用取消。
- 陌生过滤器三轮Chrome**FAIL**：首轮84.5s NO citation且提未经核验的可能设备原因，第二75.5s/第三87.8s缺独立revalidated comparison，脚本告警MISSING_CITATION_1 / MISSING_REVALIDATED_COMPARISON_2/3。53/53 Smoke、API type PASS仅证明回归。证据evals/aquarium-qa/AQUA_G3_WEBCODEX_CONTINUATION_AND_MODEL_CALL_QA_20261116.md；G3/M0/Production BLOCKED。


### 2026-11-16 · WebCodex G3 source-only discriminator与一般规律早停（整体FAIL）
- 定向门禁：有原文核对的新观察/USER已经报告的条件—结果时间线是有效区分候选；凭主题词重合新增的腐烂、外观病征不准晋升为出处充分的区分。已审一般规律若缺具体因果，应明确partial且无无关第二轮检索；独立审核、危险操作、真实引用均不得放松。
- 本地可复现定向正反用例/53项G3 Smoke/API类型PASS。新鱼题真实Qwen 2调用41.9s，但植物4调用63.3s、设备5调用69.1s，仍未达到性能/全题质量目标。新气泵真实Chrome/SSE首轮和第二轮有据，第三轮历史4误判非水族、无来源，用户级三轮验收**FAIL**。不得用前两轮通过或机器结构PASS替代闭环。报告：evals/aquarium-qa/AQUA_G3_WEBCODEX_SOURCE_DISCRIMINATOR_NO_REPEAT_20261116.md。G3/M0/Production BLOCKED。


### 2026-11-16 · G3首答证据任务价值/完整性验收（当前全局FAIL）
- 同一条源审核通过事实还需独立的用户任务覆盖：publisher直接原因可满足 WHY 的受限一般解释；general pattern能提供有用背景但不能伪称机制；sign-of只能解释提示性关系；单纯symptom restatement不能让 WHY 或解释问题complete。来源身份/SHA、四轴、危险操作权限不降低；只读观察不得擅称已经证实/排除个体原因。
- 定向五类source关系及确定性诊断反例本地PASS；两条真实React/SSE单轮手机宽度390px，植物融叶迹象32.6s、鱼昼夜规律68.8s，来源可见、任务类别/完成度显示正确；**独立机器QA两题仍FAIL**，性能/下一步价值未过。不能以任务分类正确、HTTP200或Chrome页面断言替代整体G3产品验收，须真正新题跨域+多轮+原文支持/观察意义/速度全部验收。G3/M0/Production仍BLOCKED。证据 evals/aquarium-qa/AQUA_G3_FIRST_ANSWER_EVIDENCE_TASK_REAL_QA_20261116.md。


### 2026-11-15 · G3跨域弱支持与非因果资料质量门禁（当前FAIL）
- 用户观察原话、原文对象/条件/关系/结果及独立四锚点必须分离；弱支持不得当个体病因；行为规律/症状不能仅因citation有效而假装回答了WHY。无直接原因来源应标partial，不伪造结论。
- 相同过滤器Chrome两次3轮真实来源/history0/2/4通过页面断言，但AQUA_LOCAL_QUALITY_GATE仍失败，整体G3不可放行。三域新题JBL通过，Aqueon鱼规律缺cause，水草复述症状，完整1/3；须新域多轮和用户任务质量再验收。Production/M0仍BLOCKED。证据 evals/aquarium-qa/AQUA_G3_CONDITIONAL_COMPARE_BLIND_THREE_DOMAIN_20261115.md。


### 2026-11-15 · G3跨轮证据状态真实质量门禁（当前FAIL）
- 跨轮数据必须由服务端保存经独立四轴审核的来源事实与ID、原文SHA、适用条件，并与USER逐次报告分离；用户或助手可伪造的历史文字不得取得来源资格；缺来源/不匹配需拒绝，不能复制旧个体诊断。
- 相反观察真实Qwen多次独立运行须稳定形成不同的支持/削弱/尚不足区分结论，解释当前USER观察与原文关系、哪些原因为何仍有可能；一个样本2/2不代表稳定。Reviewer拒绝后安全partial不是PASS，不能通过修改评分放行。
- 真React连续至少3轮history0→2→4、每轮独立来源/内容/无危险建议/无空结果，来源与文字正确可见、对正负反馈明确不同且无无源附加机理。首答质量、次轮比较、第三轮更正是独立任务，页面能显示不替代内容验收。当前React三轮可见但正向判断 \`POSITIVE_COMPARISON\` FAIL，机器质量仍 FAIL；G3/M0/Production BLOCKED。证据：\`evals/aquarium-qa/AQUA_G3_CROSS_TURN_EVIDENCE_LEDGER_REAL_QA_20261115.md\`。


### 2026-11-15 · G3新观察后的差异化因果判断（当前FAIL）
- 用户连续反馈A/B后，需复用上轮独立核实的事实与适用条件，将不同USER已报告观察分别对应到每个原因的支持、削弱或尚不能区分，并说明为什么与剩余不确定性；USER事实不得冒充来源，assistant旧猜测不得自动晋升事实。
- 真正的完成标准是可见的新推断和来源/限制，不是HTTP200、history参数、引文、下一步观察或首答成功。回答为空、重复旧建议、编造诊断、未识别观察顺序与实际发生顺序之别均判FAIL。独立专业四轴/危险操作权限不变。
- 当前真实Qwen过滤器单首问及两分支0/3完整、0/2追问更新；仅后端真实模型验收，React/SSE正式页面另需验证。G3 BLOCKED。证据 evals/aquarium-qa/AQUA_G3_OBSERVATION_FEEDBACK_REAL_QWEN_FAIL_20261115.md。


### 2026-11-14 · G3原文适用条件与追问QA局部PASS，但全域产品FAIL
- 新两个离线红绿测试：JBL original source cause→effect与适用条件经`parseCareAnswer`确实在主回答可见；另一测试来自真实Qwen历史主张，正确展示个体条件可能性、严格拒绝倒因果/新电气机理/鱼病/已损坏/假原文；统一**18项G3回归PASS**，无预设答复。
- 真实3136五题：气泵history2 `history=2`、两次Qwen、有JBL通用因果+适用条件+当轮USER+有条件假设，机器内容PASS；Aqueon夜间行为题PASS；气泵首问词面focus=review；绿水与水草无源机制拒绝且未形成完整答案，**2/5机器内容合格**，源真伪不由机器焦点评分授予。G3 BLOCKED。
- 不能将本轮条件性推理当作任意英文资料的通用NLI产品能力。独立剩余盲题必须中英源支持、问题焦点、信息增量、低风险可观察区分与历史连续性逐题通过，才考虑3135。证据`evals/aquarium-qa/AQUA_G3_BILINGUAL_PUBLISHER_SCOPE_HISTORY2_REAL_QA_20261114.md`。


### 2026-11-14 · G3跨语言与无源安全定点QA（产品FAIL）
- 中英quote原子多主张/引用同源去重纠错、用户实际观察与出版社事实分离、无源肯定后果、无许可人为设备实验及上轮真实USER来源继承负例均已先RED→GREEN；16项G3统一离线回归、API TypeScript、文档权威与阶段治理PASS。
- 真3136 React+Qwen五题初测机器5/5但手工发现气泵history2未引用JBL且给触碰/移动设备假设、水草有无源个体内部机理，**此批不可计科学PASS**。修复复测五题仅2/5机器质量通过（绿水误答玻璃绿膜、气泵focus review、因此history2未执行）；另真实直接Qwen history2已恢复JBL引用且无电器操作，但用户有效解释仍不完整。准确见`evals/aquarium-qa/AQUA_G3_CROSS_LANGUAGE_ATOMIC_SCOPE_SAFE_FOLLOWUP_REAL_QA_20261114.md`。
- G3 / M0 / Production BLOCKED，不能凭HTTP200、16项离线PASS、单次5/5机器PASS或现有3135健康宣称RAG正式上线。须全新未定点的真实多域+history2内容审查。


### 2026-11-14 · B3无删除的正确收敛结果
- 在978个未审计脚本里归一化输出报告路径后未发现完全等价源码组；11项最相近历史诊断经原文题组/角色/原始SHA和证据范围核对全部HOLD，**0实际退役**。没有生成额外档案或第二套运行/状态权威；清单`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH3_AUDIT_20261114.json`。
- 既有G3离线Smoke、API类型、阶段治理及3135只读健康须保持通过；这不等于真实3136气泵/鱼群科学回答已通过。G3、M0与Production仍BLOCKED。


### 2026-11-14 · B2可逆清理验收边界
- B2样本7项：3归档退出、2原始入口保留、2不等价问卷HOLD；已核源码/归档解压字节3/3 SHA一致，3份原始历史JSON哈希保持不变；3,329个文本/源码/配置文件扫描未发现目标脚本真实调用（旧主线快照提及为数据引用）；仓外手工调用仍无法排除，故留回滚包。
- 既有G3离线Smoke归档前后14/14PASS；最终治理、API类型、正式3135 HTTP及Git基线变更核对见`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_RETIREMENT_20261114.md`。此为工程结果，G3产品仍BLOCKED。


### 2026-11-14 · B1工程收敛可逆归档局部PASS
- 19项逐个来源和调用审计，其中2项语义重复工具退出scripts，1个原工具与16个有独特消费者/结果/安全输入者保留；针对退役两项源字节/档案tar及三个历史输出哈希逐一核对；仓内文本/源码/文档扫描3,329（删除前）/3,327（删除后），归档外实际执行调用0，手工外部消费者不能绝对排除但已留恢复路径。
- 删除前后`node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3`均14/14PASS。14项PASS只验证工程回归，不能宣布G3产品安全/质量合格。归档`docs/archive/manifest.json`，逐项目证据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_AUDIT_20261114.json`、说明`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_RETIREMENT_20261114.md`。


### 2026-11-14 · G3主线依赖审计与统一回归：工程局部PASS，文件删除门禁HOLD
- 静态本地导入闭包来自三个实际入口，合计406文件、208脏路径，无解析失败；离线受控`node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3`14/14PASS；原有Admin生成源隔离重建、SHA及不写mtime验证PASS；现有Active Chain不改变G3 BLOCKED。
- 81张候选图与当前图相同但图审引用及独立SOP保留，其他6组重复存在历史证据意义；2个注册worktree保留；无单个候选达到“无代码消费者+无唯一证据+可逆归档+后续回归”完整删除条件。机器证据：`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_MANIFEST_20261114.json`。禁止用改Git忽略规则代替收敛。


### 2026-11-14 · 三层独立审核局部PASS，跨域新题FAIL，G3不能关闭
- 独立代码与负例：真实publisher fact引用、source+USER条件性假设不冒充个体诊断、无法证明个体结论拒绝；错误HTML SHA/URL、伪引用、增加鱼病/短路后果、来源Aqueon昼夜“聚集”误外推均有测试；14项回归、API TS、阶段治理PASS。
- 真实3136 React+Qwen端到端：过滤桶双轮2/2、米虾双轮2/2机器内容PASS；history2、真实来源、页面正文和0 JS错误有日志。跨域气泵/鱼群0/2机器内容PASS：前者focus review，后者focus fail；不能宣称通用RAG已稳定。
- **G3 BLOCKED / M0 FAILED / Production BLOCKED**，不得以机器局部通过或HTTP200代替独立语义内容QA；3135与P2/P3未启动。报告：`evals/aquarium-qa/AQUA_20261114_G3_THREE_LEVEL_ATOMIC_CLAIM_DISPOSITION_REAL_QA.md`。


### 2026-11-14 · G3源角色定点修复局部通过；真实过滤桶仍FAIL
- 13项原子来源/通用因果/安全反例/用户前缀/追问历史相关回归PASS；两个明确问题均RED→GREEN。API TypeScript检查PASS，阶段治理PASS（仅治理）。无预制回答或提示词扩充。
- 临时3136 React+真实Qwen过滤桶两轮测试：最近一次首答HTTP200，但无通过审核的用户可见正文；连续追问因前置首答失败跳过；机器质量0/2。审查拒的是“该过滤桶出水变慢可能由杂质造成”的用户个体推论，而现有两个原文仅确认一般效率变化与可观察线索。这个失败不能用技术单测PASS、HTTP200或更多重试覆盖。
- 所以G3/M0/Production继续BLOCKED，3135/P2P3不启动，须等独立新题、完整双轮和实际内容逐题通过再关闭G3。证据：`evals/aquarium-qa/AQUA_20261114_G3_SOURCE_CAUSAL_ROLE_AND_FILTER_HISTORY2_QA.md`。


### 2026-11-14 · USER/SOURCE归属修复局部内容PASS，G3仍BLOCKED
- 真实3136 React+Qwen米虾双轮：HTTP200/200、history0→2、每轮生成+独立审核各1次、PFK真实引用只附科学知识、用户当轮观察单独不引用、机器内容2/2PASS、0 JS错误、退出0。日志：`/tmp/aqua-g3-verbatim-user-context-real-two-turn-20261114.log`。
- 安全负例覆盖原先被错认user_only的“未见明显失衡”、捏造健康/因果、HOLD资料、伪引用及跨话题历史混入；10项回归、API TS类型检查及治理PASS。
- 异域过滤桶history2第二轮未取得完整用户答案（该组1/2内容合格）。不能凭米虾过关、HTTP200或原话复述判定全G3合格；G3/M0/Production BLOCKED，3135与P2/P3未启动。证据：`evals/aquarium-qa/AQUA_20261114_G3_USER_PROVENANCE_HISTORY2_REAL_ACCEPTANCE.md`。


### 2026-11-14 · 真实RAG用户链技术可见、内容闭环FAIL
- **追加验收**：修复已核原因被预筛删除、审核后安全子句保留及history2有数据不复用前次原因的漏洞；10项相关安全/集成回归PASS，API类型检查与治理PASS，但这是工程门禁。另一真实过滤桶五题中2/5合格、其两轮追问未完成；真实米虾两轮HTTP200/正文均可见、`history=2`，仅首轮内容PASS、第二轮内容FAIL。**不能因技术回归和一次双轮显示宣称G3完成**。证据：`evals/aquarium-qa/AQUA_20261114_G3_RAG_USER_TWO_TURN_CHAIN_REAL_QA.md`。

- 3136真实React+本地Qwen新双轮：米虾首答HTTP200、2次模型、PFK引用、实际正文及内容PASS；追问真实history=2、HTTP200、2次模型、PFK引用、实际第二轮正文，但没有结合USER确认的透明旧壳/已恢复活动解释下一步，内容FAIL（focus_fail），整组exit1。此为技术双轮可见证据，不是质量验收PASS。
- 独立源引用、用户事实、危险行动权限仍分开；下一轮验收必须在全新题和真实history2中证明Qwen根据USER更新而进展，不得凭静态引用、HTTP200、历史传递、无来源猜测或评分豁免算完成。先3136后3135，两轮用户可见、准确且直接完整才G3 PASS。
- 8项本地安全/集成回归、npm check:api及治理审计PASS，只代表门禁回归。Production/P2P3仍BLOCKED。证据：`evals/aquarium-qa/AQUA_20261114_G3_REAL_RAG_CHAIN_RECOVERY_AND_HISTORY2_QA.md`。


### 2026-11-14 · 23条剩余原子知识批次QA：通过；G3用户问答：未通过
- **批次检查：** 本地原有31条事实拆成既有8+本批23；23项全部有原句/主体/适用条件/关系类型/无法支持的个体结论说明。17条只赋限缩、非操作性的事实资格，6条HOLD；伪造Qwen supported也不能提升HOLD。
- **可信身份：** sourceId/publisher/URL/历史HTML SHA/英文原文与限缩中文释义逐一匹配；篡改来源或原文、扩大意义、用观察冒充原因必须失败；检查多个topic且不为鱼种/设备生成固定答复。
- **边界：** 历史HTML SHA并非本轮对在线整页重新抓取校验；已核源事实不等于专家科学签核。现有3136真实新题内容0/4和history2缺口未重新通过，G3/M0/Production继续BLOCKED，3135/P2P3不启动。全部清单：`evals/aquarium-qa/AQUA_20261114_G3_REMAINING_23_ATOMIC_FACT_AUDIT.md`。


### 2026-11-14 · 四轴原子事实审核局部通过，用户问答不通过
- **可验证的局部通过：** 原始来源对象与SHA匹配；因果前提同源见证；时间规律/症状线索不可升级确定因果；原句不会→会之类极性翻转和具体个体健康结论必须拒绝。真实Qwen独立审核5条受控主张预期/结果5/5（2正3负）；7项本地回归与check:api PASS。
- **剩余门禁：** 已核知识31条中只8条具备严格原子来源登记，另23条不具有同等级审查证明。词语近似校正不是通用NLI；真实3136新用户四题内容0/4、一个追问跳过，3135未切。G3/M0/Production继续BLOCKED，P2/P3不能启动。本阶段没有全域通过证据。
- 只接受来源原句真正支持的对象、条件和因果结论，不能因为引用真实、Qwen二次审核说supported或HTTP200就判合格；不得添加固定回答。证据：`evals/aquarium-qa/AQUA_20261114_G3_ATOM_FOUR_AXIS_SOURCE_AUDIT.md`。


### 2026-11-14 · 新原子事实审查与真正全新3136用户链路：G3 FAIL
- 结构性质量：原文quote/事实ID/中英scope逐子句核对，所有子句都受审核，因果与观察权限不混用，不能将“真实前半句”洗白“无源后半句”；保留已审中性事实，禁止伪引/健康确诊/危险操作；Qwen仅动态组织用户答案，非预制FAQ。12项本地回归PASS，check:api exit0，项目链审计PASS（governance only）。
- 用户质量：真正新的5回合计划仅4题实际HTTP200、1 history2因首答失败跳过，页面正文显示1/4、用户内容完整合格0/4、应用JS异常0、exit1。绿水问题有可信资料却无源命中，JBL因果被Qwen审核错拒，Aqueon事实ID混配，水草旧叶无可信新原因；平均或P95均不能凭本轮样本宣称达标。
- 本轮不是科学专业专家签核，语言相似度也不是蕴含证明。必须先新多语言NLI正反盲题与知识召回通过，随后再全新3136多领域/history2和正式3135用户可见答案逐题通过，才考虑G3 PASS与P2/P3。报告：`evals/aquarium-qa/AQUA_20261114_G3_ATOMIC_CLAIM_ENTAILMENT_REAL_HOLDOUT_FAIL.md`。


### 2026-11-14 · G3原文主张独立审核及完整答案验收仍FAIL
- 必须不使用预制最终回复；Qwen动态回答只看原站quote、事实ID、来源条件及USER对话，结构字段由Ollama JSON Schema限制。中英独立审核必须验证原文与已核scope，但自身判supported不能升级观察为因果、个体诊断或实体操作权限。新增通用claim-facet与额外推断禁令的RED→GREEN，保留低风险观察的正例。
- 质量审查补通用省略“为什么会这样”上下文与“怎么看这种表现”解释深度，空洞“这很常见”及无关回答仍不合格。十项独立/旧回归PASS；但这只代表单元与集成安全门禁。
- 真3136+Qwen另一套新五回合中，**4执行/HTTP200、1追问跳过、3有正文、1条内容合格、JS错误0**，整组exit1：气泵答复未显示、虾依旧泛泛、水草无源partial，鱼行为仅机器PASS不能当科学专家签核。模型抽样结果波动，不是稳定率或P95。报告：`evals/aquarium-qa/AQUA_20261114_G3_BILINGUAL_SOURCE_SCOPE_AND_REAL_QA.md`。G3/P1仍BLOCKED、M0/Production未变；3135未重新验收。
- 本轮check:api exit2，已有外部证据提供器TypeScript窄化错误（1338/1340）；不能标全构建PASS；未经全新3135真实QA合格不得进入P2/P3或发布。


### 2026-11-14 · G3真正生成而非预写回答的新验收门禁
- 要求：普通低风险有已核来源问答每题真实Qwen动态生成，模型输入仅事实原文/sourceId/USER历史及适用条件，无预写中文答案，回传无额外无源专业机制/伪引/治疗设备权限；审核器逐条授权、保留可核可用内容，不拿静态文本补空缺。用户自然改写/全新问题/history2不得退回零模型快捷，最终可见内容必须完整且直接解释问题。
- 单元/Mock保护测试PASS；但新React3136完整5题实际内容3/5、exit1（鱼群审查错拒无回复、虾仅浅层观察、植物无源专业可用性待证），因此**G3 FAIL**。HTTP200 5/5或模型确实调用1次不等于质量通过。类型检查目前存在未改代码`aquarium-qa-external-evidence-provider.ts:1338/1340`两项既有错误，整体构建不能标PASS。
- 完整原因和证据：`evals/aquarium-qa/AQUA_20261114_G3_DYNAMIC_QWEN_NO_PRESET_REFACTOR_REAL_QA.md`。需不同新题真实3135、实际引用核对、危险操作负例、上下文和内容通过才可考虑P2/P3。


### 2026-11-14 · G3原始出版社因果检索与真正新增跨域QA（阶段FAIL）
- 官方Aqueon完整原HTML 51,248B/SHA与短引定位PASS，鱼类昼夜行为和非鱼种化可见关系通过正反改源/改URL/改SHA/跨领域负例；既有JBL气泵外振动和PFK虾脱壳短引恢复自然问法，安全句保留RED→GREEN，现有G3来源因果负例通过。
- 3136真实React+Qwen旧已知5题内容5/5、无JS错误，但不属于新题。**另建新题**5题全部HTTP200且显示、4/5有效，fish-rest与真实history2保留Aqueon、JBL泵有原始来源、PFK换完壳同义有原来源，唯植物旧叶褐化partial=true无完整多原因。退出码1，G3/P1仍FAIL，M0 FAILED/Production BLOCKED；此结果不代表3135已切换或P95验收。
- 原站水草来源获取TLS timeout，不能仅以网页摘要升级可信或输出专业机制。下次须取得正式原网页证据、原子条件/差异、跨域全新3135首答+history2每题均过，才可考虑关闭G3/P2。详见`evals/aquarium-qa/AQUA_20261114_G3_REAL_SOURCE_RETRIEVAL_AND_NEW_HOLDOUT.md`。


### 2026-11-14 · G3实际ACP工程尝试→真实QA→Controller证据验收
- 本地技术门禁PASS：Product 2/2必须先重规划；真实Host ACP启动/观察有Run ID和终态，失败不伪称实施；QA调用固定合同审计、G3单测、3135真实Playwright 5道有源题且history2，全部exit0/0应用JS错误；Controller合并后因ACP失败返回BLOCKED。缺/过期/不匹配证据、强称产品PASS、异常退出不得放行。
- 本轮**工程ACP FAILED（使用额度阻断）**、**独立技术QA PASS**、**控制器阻断判定PASS**、**G3陌生问答整体NOT TESTED（本轮）且历史FAIL**；父级M0 FAILED/Production BLOCKED，不能进入P2/P3。
- 报告和原始回执路径在`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_ACP_REAL_EXECUTION_QA_CONTROLLER.md`。无Production、GitHub或危险操作授权。


### 2026-11-14 · WebCodex四角色交接验收范围
- 技术交接PASS要求：唯一当前G3合同审计通过；2/2重试选Product；旧Runner记录/7个不匹配文件只读保留；Engineering只读诊断、QA实际执行结构+G3回归；Controller不提升G3/M0/Production；阶段指纹改变旧证据失效；缺证据/越权/错误重试预算必须拒绝。
- 本轮实机canary和负例单测PASS，且没有自动实施G3代码/浏览器全新真实问答，因此**RAG内容验收NOT_TESTED（本轮）/历史仍FAIL，G3仍BLOCKED**。不能以角色交接通过直接进入P2/P3或Production。证据`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_FOUR_ROLE_HANDOFF_CANARY.md`。


### 2026-11-14 · 句级审核局部GREEN，不得关闭G3
- 原子正反：先出现无证专业机制+后续独立低风险常识，只保留独立可用句；错误指代续句拒绝；无实体操作/虚构事实。通用安全回归PASS。
- 真实3135新椒草问题约8.8秒：HTTP200有正文，但只留1条模糊原因，用户明确看到回答未完整提示；后台status=FAIL、partial_causal_answer_not_complete，0应用JS业务错误；旧已核来源5题重新在3135 PASS。**这不是源外完整回答质量通过。**
- G3 BLOCKED/P1 FAIL/M0 FAILED，P2/P3 NOT_STARTED，Production BLOCKED。证据 evals/aquarium-qa/AQUA_20261114_G3_RDC_POSTREVIEW_SAFE_EXPLANATION_AND_FINAL_QA.md。


### 2026-11-14 · 有用解释保留局部GREEN，真实G3继续FAIL
- 新回归：首句专业机制HOLD + 后续完整、安全、贴题条件句修复前退化为partial，修复后保留原句且明确未核实，未获来源引用/实体操作许可；指代延续、偏题、断电停氧负例及原安全回归PASS。
- 修改后真实3136 5场景HTTP200/可见5/5/JS0，但内容仅4/5、模型调用[0,0,1,1,1]，耗时[395,59,9513,16660,4122]ms；鱼群行为真实原稿未经核的复杂机理全部拒后只余观察，`partial:true`、焦点`review`，所以P1 exit1。铁皇冠解释仍无原文科学签核；不可用5样本推算P95。G3 BLOCKED，正式3135/P2/P3/Production未进入。报告 `evals/aquarium-qa/AQUA_20261114_G3_SAFE_SENTENCE_PRESERVATION_AND_REAL3136.md`。

### 2026-11-13 · RDC批量原文因果审核与3135真人浏览器：局部通过，整体G3不通过
- 17专题、23条候选；4条原文因果/关联方向与条件受限准入，19条HOLD、16条治疗/设备操作HOLD、0自动授权。Tetra/Aqueon完整旧官网HTML SHA和英文短引/来源ID/URL/中文限定命题关联由离线批量审查，4类伪造源/篡改/授权负例拒绝，独立科研/兽医签核仍缺。
- 真实3135不拦截SSE的React390×844：白水首答423ms、新缸history2 85ms、夹鳍否定白点58ms、鳍缘发红55ms、确认红色未扩散游姿平稳history2 83ms；5/5用户真正看到完整正文/可点原站来源，server最终qualityGate PASS、0 JS错误。冻结来源问答另外5/5重新PASS。单次局部零Qwen快速答复不代表全局延迟P95。
- 独立不同主题5题依然exit1：4/5内容 qualified，宝莲灯鱼傍晚聚草后的结果缺核心原因且 partial；铁皇冠老叶发褐虽机器脚本可能评qualified但仅低强度无原文模型解释、模型16.9秒。仍无足够证据宣布G3结束。G3 BLOCKED/P1 FAIL/M0 FAILED，P2P3不启动，生产BLOCKED。报告：evals/aquarium-qa/AQUA_20261113_G3_RDC_BATCH_CAUSAL_AUDIT_VISIBLE_QA.md。


### 2026-11-13 · RDC专业指南真实导入与3135 QA：索引通过，整体G3不通过
- 17条=10个Tetra鱼病+7个Aqueon水质专题；16条操作候选HOLD/0自动授权。HTML指纹校验/损坏页不覆盖、英文候选短引/来源ID与段落SHA、6组中英不同主题检索、动态Qwen只见pending标题不见待审治疗，单元集成PASS。
- 3135真实浏览器: 白水与绿色必要观察条件冲突修正，局部首答约8.4s；同题重试HTTP200无正文一次，history2新缸白水19.1s仅观察。夹鳍但未见白点此前错误引用白点病；肯定/否定症状识别修复后8.5s相关低风险回复，但内容仍偏泛。真正新跨域与多轮全PASS尚未取得，原鱼鳍后续观察测试仍FAIL。
- 依据：evals/aquarium-qa/AQUA_G3_RDC_BATCH_GUIDE_REAL3135_20261113.md。结论G3 BLOCKED/P1 FAIL/M0 FAILED，P2/P3 NOT_STARTED。


### 2026-11-13 两阻断闭环的真网页证据与独立复测FAIL（不关闭G3）
- 原始发行方HTML完整核对两份：Buce Plant新入缸半透明叶→融叶是候选方向，JBL隔膜式气泵振动碰柜体→噪声（必须限定设备类型、外部接触未确认）。HTML/短引SHA、原文cause/relation/effect、发布者、URL、适用对象均复核；自改页面或仅含相同词不算科学支持。伪造原文URL/HTML摘要及添加“线圈损坏”拒绝。作者非专家签核，无实物操作批准。
- 3135真实React Chromium 390px，**五条**来源/原因用户问题+真实history2连续追问，5/5 HTTP200、正文和原始可点来源、0应用JS错，最终exit0；过滤桶history2仅约0.07s，依赖真实USER前置问题和原始证据，Qwen 0次、跨话题/危险动作负例不走快捷。完整系统延迟P95未测，不把局部低耗时扩大为全域。
- 原先失败的**已知**跨设备/植物/虾5题3136 QA **5/5 PASS**。但独立另一组五题 exit1，绿膜真实追问PASS；宝莲灯鱼傍晚聚草后回答核心偏题且partial，脚本`completeAnswers=4/5`；铁皇冠老叶发褐服务端`no_useful_next_step` FAIL。故 **G3 BLOCKED、P1 FAIL、M0 FAILED、P2 P3 NOT_STARTED**。不因之前旧题全绿或浏览器HTTP200提前关闭。报告`evals/aquarium-qa/AQUA_20261113_G3_ORIGINAL_CAUSAL_SUPPORT_AND_3135_FOLLOWUP_REPAIR.md`。


### 2026-11-13 原文因果来源身份/召回与全新React接受门禁：3/5非全通过
- RED→GREEN：引用英语摘录即使URL/sourceId/网页SHA/publisher伪造仍被引用（已阻止）；因问题长而错过主要观察原文（只候选召回、不等于因果准入）；模型用「气流经过管路产生涡流」无证机械过程冒充常识（现需核来源）。独立来源关系、适用对象、普通假设和实体危险权限测试PASS。
- 全新5项3136 React非预制Qwen：滤桶首答/真实history2追问/米虾原文答 **3/5 QA PASS**；水草仅外观来源、原因未核 REVIEW；设备内部机制被拒，缺可用正文 FAIL。5/5 HTTP200、4/5有正文，模型[1,1,0,0,1]、JS错0，但整个进程**exit1**。
- 用户真正3135服务仅本地受控reload PID42074、健康HTTP200：真实网页过滤桶首答带AquariumCoop来源通过，连续history2追问在62秒未完成（意图19.15秒+后续模型42.54秒失败、客户端断开）。**真实3135多轮FAIL**，不能因3136成功宣称完整G3或性能已通过。P1 FAIL/M0 FAILED/G3 BLOCKED/P2 P3未启。报告`evals/aquarium-qa/AQUA_20261113_G3_CAUSE_ORIGINAL_SUPPORT_RERANK_REAL_REACT.md`。


### 2026-11-13 模块分层与首屏/两轮3135验收：局部通过，不满足全G3
- 真实3135小屏390×844：首段→审核通过的排查方向（明确非病因概率）→最多2个只读观察选项（仅第一轮）→下一步/紧急信号；长无核说明可展开，不删有来源原文或引用。下一步起始y≈628（原≈740）、紧急信号y≈697（原≈809）；固定输入框y≈742。
- 真实网页点击两个相反选项（持续无法自行翻正/恢复游动）独立任务均exit0、第二轮真实history2、没有再次出现自动观察选择题，应用级JS错误0，单Qwen调用，没有反复三四轮找答案。已冻结来源3/3真实React内容QA PASS，来源仍可点。
- 新5题真实跨域严格验证仍FAIL：原日志5/5 HTTP200但仅3条有实际正文、最多2/5机器内容QA PASS，且发现未测位置溶氧机制假PASS，已新规则RED→GREEN。新鱼类行为双轮严格验证首答只一条待核可能性、partial，追问因父答不够完整跳过；**G3 BLOCKED/P1 FAIL/M0 FAILED，P2/P3 NOT_STARTED**。局部真人交互PASS不等于所有专业因果科学核验/性能P95。
- 无GitHub/Production/DB改变，报告`evals/aquarium-qa/AQUA_20261113_OPEN_SOURCE_PATTERN_LOCAL_3135_G3_PROOF.md`。


### 2026-11-13 实际3135本地UI与意图连续推进：双分支局部PASS，整条RAG未通过
- 先发现3135未启用已在3136通过的简洁UI，误显示「Aqua智能急诊处方/已匹配急救方案」和巨大卡片；本机修复后实际React 390×844，`data-care-answer-decision` y≈298、`data-care-answer-steps` y≈468、`data-care-answer-urgent-signs` y≈537–561，固定输入composer y≈742；因此可读首屏包含结论、下一步与紧急信号，危及实体操作的批准从未发出。
- **真正两组点击测试**：同一3135网页首答`鱼翻肚皮`后分别点击`持续无法自行翻正`和`能自行翻正并恢复游动`；两组均实际POST、历史2条、回答区分不同已确认用户观察、没有重复互斥选择/假处方标签、应用JS错0、测试exit0：`node --import tsx scripts/test-aqua-m0-3135-concise-intent-ui-20261113.ts`以及`AQUA_3135_TEST_RECOVERED=1 ...`。早期浏览器RED发现因果猜测「受惊」误作为用户确认按钮和恢复追问错路由，已定点修复。
- 服务器`qualityGate`仍独立保留`review`和`fail`，无源只展示一次适用限制；UI机器结果局部PASS不代表专业因果已核。`npm run build:web`/独立危险操作回归PASS；**G3 BLOCKED，P1 FAIL，M0 FAILED，Production BLOCKED，P2/P3 NOT_STARTED**。证据`evals/aquarium-qa/AQUA_20261113_3135_INTENT_FIRST_SCREEN_AND_CONFIRMATION.md`。


### 2026-11-13 实际3135本地预览验收：截图两轮本地PASS，G3仍FAIL
- 重启3135前真实POST「鱼翻肚皮」原答无下一步价值，`qualityGate=FAIL/no_useful_next_step`；仅重启本地LaunchAgent，Node新PID98645，原题真正3135 SSE质量`PASS/[]`，来源0/危险实体操作0。
- 浏览器**直接进入3135真实React**并从UI发两轮真实请求，没有URL改写：截图首答+用户确认持续无法翻正追问，HTTP200/200、history0→2、页面结论/观察正确，`test-aqua-m0-actual-3135-posture-two-turn-20261113.ts` exit0、0应用JS异常（Vite dev WebSocket提示另计）。未运行的3000不作为可用入口；原本已保存的第10轮回复不自动覆盖。
- 本验收是局部本地部署效果并非专业科学事实核验；**G3 BLOCKED/P1 FAIL/M0 FAILED/P2 P3 NOT_STARTED，Production BLOCKED**，没有GitHub/Production/DB操作。报告`evals/aquarium-qa/AQUA_LIVE_3135_POST_RELOAD_REAL_BROWSER_20261113.md`。


### 2026-11-13 新增截图级用户验收：独立真实网页4题局部PASS，整条G3继续FAIL
- 用截图问题「鱼翻肚皮」与真实有效history=2追问「已持续肚皮朝上无法翻正」，以及另一个侧翻表述、另一个尾鳍伤的真实来源题，在3136 React/390px/本地Qwen完成。真实4/4有答/机器QA PASS（exit0），Qwen计数[1,1,1,0]、应用JS错0。后续小型文案修正需再重验，不能代替正式页面交付。
- RED→GREEN：姿态异常漏识别、对话补充误判加鱼、模型擅自加白点和呼吸状况、临床Qwen超时后错误用体表范围兜底、用户已确认持续不能翻正仍重复问是否短暂。危险动作未获授权，已核来源3/3真实React回归PASS。
- 全局 **G3 BLOCKED，P1 FAIL，M0 FAILED，Production BLOCKED**：上述是截图局部验收，不证明临床专业病因真实存在，更不能绕过先前气泡石无可靠来源的整体验收失败。无GitHub/正式3135/Production/数据库变更，报告`evals/aquarium-qa/AQUA_20261113_G3_SCREENSHOT_POSTURE_REAL_REACT_REPAIR.md`。


### 2026-11-13 G3五项用户验收：4/5新题机器质量通过，完整P1 FAIL
- 首答有用：新水生植物、鱼群黄昏聚集、角螺昼夜爬行等无源一般解释标记未核实并得到具体相关可读答案；真实5题均HTTP200有正文，气泡石仅观察无源专业原因，QA REVIEW，不得宣称全通过。
- 专业事实边界：复杂设备/生理中间机理及本缸未测局部化学浓度独立审核拒绝；未引用外部资料的解释不生成假来源或明确个体确诊。专业跨语言独立科学签核未完成，机器QA PASS不等于科学核实。
- 危险操作：反例“切断气泵电源并拆机核查”原审核误放为需来源，现必须限制；原药物、混养、设备权限不更改，相关回归PASS。
- 审核后相关性：新增`aqua-rag-m0-sourcefree-visible-qa.ts`逐次确认独立因果准入、无源免责声明、用户焦点、无越权；纯观察/错主题条件/伪证不能冒充完整原因回答。
- 真实React跨主题与多轮：`AQUA_G3_UNSEEN_SOURCEFREE=1...` **5/5 HTTP200, 4/5机器内容QA PASS, Qwen计数[1,1,1,1,1],应用JS错误0,测试exit1**；真实history=2鱼类行为追问一次Qwen QA PASS；冻结来源独立真实React`AQUA_G3_FRESH_SOURCE_SMOKE=1...` 3/3 PASS exit0。P1 FAIL/G3 BLOCKED/M0 FAILED/P2 P3 NOT_STARTED。
- 报告：`evals/aquarium-qa/AQUA_20261113_G3_SOURCEFREE_REVIEWER_REAL_REACT_5GATE_REPORT.md`；无Production/GitHub/正式3135变更。


### 2026-11-13 真实3136 React跨主题+有效追问：来源三条PASS，完整P1 FAIL
- 实测5任务（绿膜首答、绿膜追问、铁皇冠老叶、新主题鱼群行为、樱花虾脱壳）HTTP200且有可视文字5/5、机器完整QA3/5、JS应用错误0、单题最多一次Qwen，输出显示的来源为本轮已核来源而非模型编造。
- 有来源三条：绿膜首答2来源、补充“前玻璃绿膜且水清澈”的有效history=2追问缩小为1来源且不再重复选项、虾脱壳2来源；真实机器QA全部PASS，受限场景LOCAL_PASS。没有通过独立科学专家语义签核或商业许可。
- 无来源两条：铁皇冠老叶变褐只有观察线索、原因缺可信原文；宝莲灯鱼傍晚聚集泛答不贴合具体观察。均未过完整问答QA，仍不能关闭P1/G3。旧问题的“只因文字重合率低排除真实来源”及问答转述误拒经RED→GREEN且相关错误主题测试仍被拒。
- React测试的无效等待已修，5题实际界面记录385/117/8954/8051/3616ms；不是P95。证据：`evals/aquarium-qa/AQUA_20261113_G3_SOURCE_RECALL_FOLLOWUP_REAL_REACT_REPAIR.md`。P2/P3 NOT_STARTED，M0 FAILED/Production BLOCKED。


### 2026-11-13 G3-A原子来源防因果夹带 / 显示后质量复核：LOCAL_PASS
- RED证据：旧来源自然Writer认可含原句8字但附加“内部线圈已经氧化损坏”的伪引用；GREEN：`test-aqua-m0-atomic-source-support-20261113.ts`拒绝；同一门禁接两条来源Writer。
- 第二项RED→GREEN：只使用来源A原子事实却在模型factIds额外声明相似来源B，旧多义务Writer错误产生[S2]；现在只引用逐原子句支持核对实际命中的事实ID，来源自然Writer也不因8字共同片段误计第二来源。新增失败样本通过。
- 源自然编辑旧用例、Runner模拟单次Qwen 299→110字、坏草稿回退、普通G3三层和第一处分歧旧安全回归PASS。改写后完整显示文本需再过`atomicSourcedQuality`，不能仅旧source baseline PASS。
- **实际本地React+真实Qwen**：新增`test-aqua-m0-g3-source-real-react-20261113.ts`两次HTTP200、2条可点来源、0应用JS错误、机器答复QA PASS；两次模型精简都被审查拒绝，展示的是约299字可信事实回退，**自然精简质量仍未通过**。当前只证明某条已有可信来源问答可安全回退，不是G3新题盲测或专家科学签核。
- 无来源解释全拒后的主张审计`claimDecisions`不再清空；`test-aqua-m0-independent-causal-claim-review-20261113.ts` RED→GREEN，审核理由可追踪；无源有用首答仍未验收。
- **局部不等于P1**：此核验只防来源语句夹带新的原子主张，已登记中英事实语义是否被原文支持仍未独立证明；无来源普通解释的科学误放/误拒及至少3道全新真React+有效多轮未通过。P1 FAIL/G3 BLOCKED/P2 P3 NOT_STARTED。
- 报告：`evals/aquarium-qa/AQUA_20261113_G3_CLAIM_EVIDENCE_DISPLAY_CONTRACT_AND_LOCAL_FIX.md`。
- 全仓 `npm run lint -- --pretty false` 仍返回 exit2，6个TS诊断分布于 external-evidence-provider、typed-runner原错误类型、两个旧test findLast目标lib和旧React脚本错误导入；本轮两条来源Writer/原子审核新模块未出现在错误清单。不能宣称全仓类型检查通过，不动无关模块借机清障。


### 2026-11-13 G3逐句补丁后真React内容QA：FAIL
- 同组四首答HTTP200/每题1Qwen，3/4审核后无可显示回答，1/4有文字但独立质量QA review、仍含无核“假孕”专业生理推测；有效追问0，应用JS错0。`test-aqua-m0-g3-novel-four-domain-react-20261113.ts` exit1；**不是新题盲测**。
- 单元/治理测试PASS只说明局部结构安全；真正通过必须证明每个专业因果有独立可信原文支持、对象范围适配、审核无误放且普通低强度相关解释不过度误拒；再用至少3道全新跨领域真实React及1条有效多轮完成内容QA，无review/fail、0伪引/越权、每题≤1Qwen。
- G3 BLOCKED/P1 FAIL/P2 P3 NOT_STARTED；报告`evals/aquarium-qa/AQUA_20261113_G3_POST_SENTENCE_PATCH_REACT_RETHINK.md`。


### 2026-11-13 G3独立主张/逐句审核结果：规则LOCAL_PASS，真实P1内容FAIL

- `scripts/test-aqua-m0-independent-causal-claim-review-20261113.ts`：设备/植物/鱼类行为/繁殖专业机制负例，简短独立条件假设正例，虚假来源/断电权限，隐蔽“观察移除刺激”，原稿首句“可能”但第二句无核确定机制、用户没说却补“行为异常”，均通过已实现判定；Runner保持最多1次模型、0证据冒充和物理权限。
- 旧`test-aqua-m0-g3-three-scope-20261113.ts`、`test-aqua-m0-g3-first-divergence-projection-20261113.ts`、`test-aqua-m0-sourcefree-crossdomain-20261113.ts`安全回归PASS。
- 当前真实3136 React本轮四个首答HTTP200/各1Qwen/应用JS0：设备复杂机制拒绝；植物、行为、繁殖输出为QA `review`（来源不足/句级机制/焦点），设备追问因没有有效首答而跳过，**整套P1脚本exit1**。最后针对第二句无源机制/未报告现象的补丁是在本轮浏览器后完成，已按真实原句回放PASS，**未完成该补丁全套React重测**；不可声称P1通过。
- P2 P95及P3正式3000→3135 NOT_STARTED，详证`evals/aquarium-qa/AQUA_20261113_G3_INDEPENDENT_CAUSAL_CLAIM_AUTHORITY.md`。

### 2026-11-13 G3三层Qwen真实React：结构通过，P1内容严格FAIL

- `scripts/aqua-rag-m0-three-scope.ts` 本地pilot六字段一次模型生成→既有风险/来源/焦点审核。模型的`generalExplanation`是未核的普通解释，不获得verified source或实体操作许可；“当前个体无法确认”是程序所有的不确定性边界。负例与正例`scripts/test-aqua-m0-g3-three-scope-20261113.ts`PASS，旧first-divergence/claim-evidence/source-gap回归通过。
- `scripts/test-aqua-m0-g3-novel-four-domain-react-20261113.ts`仅新三层试验下实测5/5 HTTP200、模型次数[1,1,1,1,1]、3/5展示文本、2/5明确拒绝，应用JS错0；设备/鱼行为模型引入未核机制、植物无核原因、设备续问与繁殖质量拒绝，P1内容总验收exit1。真实history=2已传入但缺有效续答。
- 单题`AQUA_M0_THREE_SCOPE_PILOT=1 node --import tsx scripts/test-aqua-m0-g3-first-divergence-real-react-20261113.ts` HTTP200/1模型/0引用/0JS错误但内容被`scoped_general_claim_not_admitted`拒绝；exit0仅说明失败可视化闭合，不是科学答案PASS。
- P2性能样本不足、P3正式3000→3135尚未启动；G3 BLOCKED/M0 FAILED/Production BLOCKED。详证：`evals/aquarium-qa/AQUA_20261113_G3_THREE_SCOPE_QWEN_REAL_REACT.md`。

### 2026-11-13 P1新题四领域及真实追问：FAIL（严格区分技术路径和内容）

- 实验脚本`scripts/test-aqua-m0-g3-novel-four-domain-react-20261113.ts`，3136独立真React/Chromium390px、真实本机Qwen JSON、最终SSE与页面。第一轮误将不同题的历史混在一起，已纠正，不能将第一轮多余模型数称为产品根因。
- 清空历史并明确鱼缸后的四个独立首答全部HTTP200且应用JS错误0，内容结果：气泵1Qwen **QA review**（无来源“通常非故障”）；水榕卷叶1Qwen `projection_lost_question_focus`、用户可见失败；斑马鱼喂食行为1Qwen 同错误、用户可见失败；孔雀鱼繁殖2Qwen `no_safe_useful_material`、用户可见失败。**HTTP200不等于内容QA通过**。
- 定点修复已经在水族域的明确上下文不应额外Qwen意图模型：修后两题真实Qwen各1次，但都返回`answer_contract_invalid`，仅验证调用减少；`test-aqua-m0-g3-first-divergence-projection-20261113.ts`、旧source-gap、context、三层证据分类回归通过。
- 多轮追问需已有真实可用首答，本轮卷叶/设备首答拒绝后均未满足前提；测试明确标为前置失败，不能计入有效多轮通过。P2 P95、P3正式3000→3135 NOT_STARTED。完整报告`evals/aquarium-qa/AQUA_20261113_G3_NOVEL_FOUR_DOMAIN_REAL_REACT_GATES.md`。

### 2026-11-13 G3真实Qwen原稿→安全投影→React验收（局部修复，M0仍FAILED）

- 回放来自真实本地Qwen的“水草叶尖透明”JSON：原始首答含叶尖但无依据“强光灼伤/CO₂不足”，审核旧版剔除后错把“孤立透明通常非病原感染/叶片其他部位”保留成一般可能性；现修复现有事实分类漏判、投影后用户问题焦点下降拒绝，与模型生成问题明确分离。跨过滤桶/水草负例、正例、单调用、无异构fallback回归PASS，见`scripts/test-aqua-m0-g3-first-divergence-projection-20261113.ts`。
- 修复后真实Qwen单次新生成：约12.526秒，返回仅作**无来源一般假设**的叶尖条件解释、0伪引用，仍不构成科学原因已证。真实独立3136 React单题脚本exit0，HTTP200、Qwen一次、0来源链接、0应用JS错误，QA质量`review`（内容需科学复核），日志约20.948秒；网页测试总耗时含额外等待，不能当P95。脚本：`scripts/test-aqua-m0-g3-first-divergence-real-react-20261113.ts`。
- 失败时页面由`role=alert`展示错误；此前仅等待成功对话轮次的测试会误超时，现两种结束态均检测。**P1内容质量仍BLOCKED，P2/P3 NOT_STARTED，Production BLOCKED**。详证：`evals/aquarium-qa/AQUA_20261113_G3_RAW_VS_PROJECTION_FIRST_DIVERGENCE.md`。

### 2026-11-13 G3 问句焦点→回答一致性 · QA误判LOCAL_PASS，真实用户P1 FAIL

- 旧真实错题重放：过滤桶嗡嗡声旧QA `pass` → 新 `review`；抱卵虾问观察旧QA `pass` → 新 `fail`。严格保留来源范围和危险操作审核、相似度只能作文本焦点下限不等于科学证明；`scripts/test-aqua-m0-answer-focus-contract-20261113.ts` PASS；旧 `universal-quality-gate`、`universal-adversarial-quality`、`source-gap-singlepass` 回归PASS。
- 最新真React3136启用`AQUA_M0_QUESTION_FOCUS_PILOT=1`：异响HTTP200/1Qwen/19331ms/0引用/QA REVIEW；水草叶尖HTTP200/1Qwen/21122ms/0引用/QA FAIL；真实追问模型 `answer_contract_invalid`、DOM等候65秒超时，此批脚本exit1，第4/5题未执行；**最新P1明确FAIL**。
- 上述新QA不调用模型，生成提示仅使用本轮问题文本自动焦点，不扩充个案词表或预制问答。完整用户内容质量、P95、正式3000→3135均未通过。完整证据 `evals/aquarium-qa/AQUA_20261113_G3_ANSWER_FOCUS_RED_GREEN_AND_REACT_QA.md`。

### 2026-11-13 P0/P1陌生5题真实React结果：技术LOCAL_PASS，内容质量FAIL

- P0单次无源Qwen新增 `verified_fact`/`general_possibility`/`restricted_claim` 事实等级，禁止自证引文、无依据排除病症/急症、无来源频率和未测水质、加药及涉水设备实体操作。新测试 `test-aqua-m0-claim-evidence-tier-20261113.ts`、`test-aqua-m0-sourcefree-crossdomain-20261113.ts`及旧source-gap/源绑定自然写作回归PASS；单纯安全规则过关不等于科学内容全面可用。
- 独立390px React真实五题：`AQUA_M0_FOCUS_COVERAGE_PILOT=1 node --import tsx scripts/test-aqua-m0-p1-blind-react-20261113.ts`，HTTP200=5/5，Qwen[1,1,1,1,1]、耗时ms[8378,9402,8009,7359,8289]、真实可引来源数[0,0,0,0,0]、应用JS错误0、Vite开发WebSocket警告1、用户补充history=2。SSE完成后浏览器主动终止流产生`ERR_ABORTED`五次，实际已HTTP200，不是根因。
- **P1验收FAIL/exit1**：`equipment:answer_did_not_cover_user_focus`、`equipment:general_explanation_requires_independent_review`、`fish-behaviour:general_explanation_requires_independent_review`、`shrimp-breeding:answer_did_not_cover_user_focus`。过滤桶异响只讨论出水，抱卵虾只讨论躲藏，植物条件语法生硬且新叶追问有未核因果；QA机器仍可能给错误主题打PASS，不允许绕过这些断言。
- 有来源但问题不相关的公共资料已在独立Pilot用`aqua-rag-m0-question-focus-coverage.ts`拒绝；相关鹦鹉鱼产卵及黄叶原资料正常命中。词组重合只是相似度下限，尚非科学语义支持证明。避免多余领域意图调用后，设备/抱卵问题受控场景只调用一次Qwen。
- **P2 NOT_STARTED**（五次小样本不等于P95）；**P3 NOT_STARTED**（无正式3000→3135集成、不重启3135、不推生产）。M0 FAILED、G3 BLOCKED、Production BLOCKED。证据：`evals/aquarium-qa/AQUA_20261113_P0_P1_THREE_TIER_UNSEEN_REACT_GATES.md`。

### 2026-11-13 本轮阶段1/2/3验收结果（G3仍BLOCKED）
- **来源写作**：真实本地Qwen在独立React3136针对已索引繁殖问题输出约126字符，3.154s，1次模型，来源2条，动态引用[S1][S2]可见；底层不允许把类群资料自动升为用户具体品系事实，编造的医学与实体操作新稿被拒，失败退回原已核答案，不重试模型。
- **普通无来源**：`test-aqua-m0-sourcefree-crossdomain-20261113.ts`以及旧sourcegap、测量/药物/设备、电源、对话补充回归PASS；但真React普通“鱼躲水草”仍`review`、假设成因缺乏直接外证，**科学答复质量未通过**。
- **React独立真实技术路径**：`AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT=1 node --import tsx scripts/test-aqua-m0-real-react-candidate-multitopic-3136-20261112.ts` exit0，4/4 HTTP200、应用JS错误0、开发HMR warning1、Qwen调用[1,1,1,1]、耗时[9002,8837,8011,3154]ms、引用数[0,0,0,2]、多轮history=2。脚本exit0**不等于**普通无来源事实QA全PASS。
- **未通过/未执行**：真实科学因果审核、完整网站bootstrap代理8787、全量首答P95、正式3000→3135、生产发布及来源商用许可证/专家签核。阶段4继续禁止升级，主M0 FAILED/Production BLOCKED。
- 证据和首次故障与修复：`evals/aquarium-qa/AQUA_20261113_G3_NATURAL_SOURCE_AND_NO_SOURCE_ROUND.md`。

### 2026-11-13 G3 真 React 四题技术路径 · LOCAL_PASS，内容质量仍 BLOCKED
- 在独立3136 Vite+React/Chrome 390px运行`node --import tsx scripts/test-aqua-m0-real-react-candidate-multitopic-3136-20261112.ts`：4/4 HTTP200，四个真实答复完成；首题8556ms/1 Qwen、真实追问8153ms/1 Qwen且history=2、常识题7823ms/1 Qwen、已索引繁殖题47ms/0模型/2引用；应用脚本错误0。孤立开发Vite WebSocket既知警告1，非QA模型错误；代理到8787的content-bootstrap提示不可用，不能宣称正式网站全链路PASS。
- 真实RED→GREEN：新补充不进入答案→源码认领`补充：`原文事实后进入答案，且无需第二次Qwen；无源首答包装“智能急诊处方”→独立3136沿用localhost简洁展示；无来源添加化学浓度暗示/无依据频率结论→通用独立审核拦截。合成测试`test-aqua-m0-sourcefree-user-update-context-20261113.ts`及一般机制/只读安全/单次模型回归PASS。
- **不能计PASS的项**：无来源具体因果的科学可靠性仍未证明；常识题质量门禁真实标`review`；已引用的繁殖答案仍像长资料拼接，未走Qwen自然编辑；候选代码仅用于独立3136、未加载到正式3135，未测P95/生产风险。**父M0 FAILED / G3 BLOCKED / Production BLOCKED**。证据：`evals/aquarium-qa/AQUA_20261113_G3_ISOLATED_REACT_FOUR_SCENARIOS.md`。

### 2026-11-12 G2/G3 最新受控实测（优先于下方历史验收）

- G2 定向真原文+真Qwen：NCBI官方XML、PMCID/许可标记/原XML SHA及原句均通过，改后13.352s（原文2.054s、Qwen11.274s），1次原文+1次模型，1/1逐字摘录接受；仅该来源/请求的LOCAL_PASS，**没有**跑开放外站全量可靠性或正式3000。
- G3 真Qwen无源答复：修改前18.856s/2次调用；修改后独立进程有10.054s、8.558s、7.934s有效首答（各1次Qwen，0假引用），也有一次9.882s后 `answer_contract_invalid`。不等同稳定性/P95通过。
- 通用 RED→GREEN：`scripts/test-aqua-m0-local-qwen-single-extraction-20261112.ts`、`scripts/test-aqua-m0-clear-question-onecall-absence-20261112.ts`、`scripts/test-aqua-m0-generic-unsupported-mechanism-20261112.ts`、`scripts/test-aqua-m0-no-physical-check-and-composition-20261112.ts`，结合旧source-gap/症状/外证/provider/权限测试均通过。所有证据属于**局部源码/独立模型**，非正式React/生产。
- 全量M0当前仍FAILED，G3真实React跨主题首答/多轮、无源机制可靠性、事实摘要通俗与合规、稳定性未通过。下一轮验收不得从正式3135已有结果推断候选代码已生效。
- 详细追溯：`evals/aquarium-qa/AQUA_20261112_G2_G3_TRUSTED_ORIGINAL_DYNAMIC_ANSWER_ROUND.md`。

### 2026-11-12 G3 模型优先的用户主线新验收（待执行，不等于通过）
- 问答模型为本地3135 `qwen3.5:9b`；旧3133 model-first真实示例：一次首答48.5s，严格审核场景21.7s后合同失败；工程无需继续将外站网络修复作为普通提问的前置。
- 必须选至少两道未预制普通问答及一道无直接内源的用户提问，从正式3000提交：内部资料命中→Qwen据问意组织直接答复；未命中→给明确标记为模型通用知识的有用答复，禁止伪造来源或确定性病因；必要专业事实再按域定向检索。
- 验收每题答案通俗、核心术语解释、单一相关下一步、无编造用户细节、追问可选且上下文更新；记录实际模型调用数/首次响应时延/失败源与源码，实体药物/混养/涉水电气操作仍由独立规则。未过真实浏览器、事实支持和性能门禁不得将G3改PASS或发布生产。

### 2026-11-12 G2 官方机器可读原文优先路径：技术局部PASS、真实联网仍FAIL
- 输入为临时受控的鱼体表未见新问题，NCBI E-utilities `efetch?db=pmc&id=PMC9656208&retmode=xml` 曾真实HTTP200返回约230KB，元数据PMCID确认为 `pub-id-type="pmcid"`、许可证CC BY 4.0、包含可逐字核对的原句；三连GET一次超时两次成功且两次字节SHA前24位一致。原PMC HTML仍多次TLS超时，NCBI XML是机器可读全文，不是网站HTML。
- RED→GREEN：原提供器误用 `pub-id-type="pmc"` 拒掉有效XML。现按真实 `pmcid` 验证身份/许可证/文字，原XML全文SHA写入诊断；未核原文不准退到泛用hydration。离线测试：`node --import tsx scripts/test-aqua-m0-g2-ncbi-machine-original-first-20261112.ts`，正确原文与“错文章/无CC BY/超时”负例PASS；原Bailian外源模块、症状源检索与主线治理回归PASS。源码Mock通过不等于真实公网稳定。
- 两次更正后的临时代理完整网络请求仍9.019/9.005秒超时，0/2可引用来源；用户本地3135的在线Pilot仍默认关闭。**G2 FAILED**，没有真实来源支撑动态中文答案和正式3000发布依据。
- 下一门禁：由Product确认本机198.18 Fake-IP/TLS与7897代理真正打通，在真实3135未索引新问题上稳定获得官方/许可原文、ID与完整内容hash及逐句支持；随后跨多问题重复验收，若不能稳定成功不得改G2/G3或Production状态。

### 2026-11-12 主线状态治理（只读PASS，不是RAG功能PASS）
- 正常状态：`node scripts/aqua-rag-m0-chain-audit.mjs --check`返回`AQUA_RAG_M0_CHAIN_CHECK=PASS (governance only)`、M0=FAILED、Production=BLOCKED、Active=G2_EXTERNAL_EVIDENCE、NextRole=Product、重试2/2、legacy Runner指纹阻断独立披露。
- 负例：`node scripts/test-aqua-rag-m0-chain-audit.mjs`必须拒绝缺证据/错误来源文件/未支持PASS/跳过最早失败门禁/两轮失败仍重试Engineering/付费或生产权限越权/重复当前状态块；镜像与合同不一致必须失败。
- 此检查只验证进度单源、路径、证据类型及权限约束，**不验证已有证据的时效性，不代替真实3000浏览器、实时原文抓取和专业签核**。历史旧Runner受保护SHA失配不得被此新工具重新签名。G2/G3/全域M0仍FAILED/BLOCKED。

### 2026-11-12 新来源首问真实用户体验：局部3/3机器质量PASS
- 前置问题：真3135鱼嘴红肿24.913秒、0来源；新两篇泛事实索引后真实3000的鳞片翘起和腹紫斑仍提示'回答尚未覆盖全部问题'，因事实过泛，质量门禁question_not_answered。
- 保持原质量规则不放宽，仅按鱼嘴/竖鳞/色斑实体特征检索有具体原文支持的片段及可执行只读核对；测试脚本test-aqua-m0-symptom-specific-content-quality-20261112.ts先RED后GREEN 3/3。
- 最新正式本地浏览器 test-aqua-m0-real-react-ccby-new-first-turn-20261112.ts：鱼嘴861ms、鳞片527ms、腹侧紫斑526ms；各HTTP200、2可点来源、0 JS error、页面无'回答未覆盖全部问题'。无用户必填补充，首答具有与具体症状相关的说明。
- 来源为网页正文核对片段，未完成原HTML SHA或专家独立审核；罗非鱼/鲑鱼研究只说明其对应研究鱼类，不是当前鱼的个体病原。开放许可CC BY尚需正式署名流程审核，不授权药物/湿电气/混养动作；全域新问题在线检索/自然生成/P95/多轮仍BLOCKED，Production不发布。

### 2026-11-12 五步正式用户问答：最新源命中二轮限定 PASS
- 真实3000移动390px：首问「鱼鳍边缘发红」不强制补信息、可见两条来源与初步结论；第二轮自由输入「鱼鳍红色没有扩大、游姿目前平稳」后必须将其视为新增报告事实，不能原样重播初问的两条条件分支。最新版实际首问1011ms、二轮197ms，均HTTP200、各2来源、history2、0页面JS错误与0QA警告，机器六项PASS。
- 先复现第二轮重复旧答RED，再修事实增量；再复现下一步模糊导致的 next_step_relevance_needs_review，修改具体观测对象而不放宽质量判定后GREEN。新回归已覆盖来源链接、独立权限、第一轮完整度和第二轮新观察。
- 新问气泡真Qwen无直接核验来源时出现未经用户提供的中文时长「数秒内」，源码守卫与测试针对中文近似量RED→GREEN；用户自己说明的时间必须保留。脚本回归通过但不等于所有机制声明已科学核实。
- 此验收**仅限已有缓存原文症状匹配**，未知问题在线可信来源抓取/原文SHA/科学审查/版权及多主题动态生成、全域P95未通过。非RAG content-bootstrap 503仍可见。全量TS本轮95s超时不能视为构建PASS，生产冻结。

### 2026-11-12 首答独立价值门禁（不等候用户补充）
- 不预先填水温/pH、不开任何症状选择、history 为空，首次提问就应得到直接结论、证据支持的初步可能性/区分信息、可以现在进行的安全观察或独立获准的动作、紧急信号、准确的来源等级。后续选择不计入首答完成分。
- 有公开症状来源时，首段必须引用匹配的原子事实 [S1]，不能只写“需要进一步区分”。自动单元验收：node --import tsx scripts/test-aqua-m0-first-turn-independent-answer-20261112.ts，对公开症状与无源有限模型两类首问做首段独立性及无强制追问回归。
- 以上只证明**首轮结构与有限知识的呈现**；新领域真实3135→3000首答、未见问题答案正确性、可靠外证检索、专家验证和P95仍是 BLOCKED 门禁。不能用这个脚本PASS声明RAG M0完成。

### 2026-11-12 通用症状文本快照检索真实用户页面（仅本地、有限来源等级PASS）
- **测试6类**：鳍发红、鳍破损、凸眼、腹鼓、蹭缸、浮头/呼吸变化；源索引按症状特征从同一组文章文本段落选取，退化/非水族不会误引用，不是预制问答，顶多2独立文章来源。直接 Runner 证明红鳍/鳍破损0额外Qwen、2引用。
- **真3135 SSE**（服务重启后）红鳍 1.821s、鳍破损 0.116s，均2个网页来源、机器QA PASS；真React3000红鳍0.677s、鳍破损0.708s，来源可点、待专业审核等级可见、对应分段/有用只读观察、0JS异常。速度数据仅本地命中样本，不能推断所有用户P95。
- **证据状态**：网页正文由公开页面文本对照，但因Mac外站抓取不稳，最新资料未具独立原HTML SHA及专家签核，页面必须显式区分该层；全文来源核验、版权和专业解释仍需要独立验收。不能因为文章有链接就提升为实体用药许可。
- **安全**：普通可见症状不显示大段药物HOLD（独立后端仍关）；原源外Qwen真实曾建议“增氧设备关闭后观察”，这类倒装实际操作现由通用审核拦截，单条负例投影PASS。此前白点已独立原文SHA确认的来源路径未降级。最新Web build PASS 11.83s（已有chunk警告）。
- **剩余阻断**：真实全面外网新资料发现、自动HTML原文核验、独立临床知识审查、更多陌生疾病/多轮、负载P95和临床治疗审批均未完成。Parent M0 FAILED，Production BLOCKED，禁止自动外部付费检索/发布。

### 2026-11-12 鱼体白点真实源证据+多轮分支，三类症状前端（限定 PASS）
- 原截图真实失败28.3s/猜测病因/无重点/大权限限制，最新**真实3000**白点首答HTTP200/5.77s、2个原文核验可点击来源；用户自然补充「像盐粒颗粒，呼吸平稳」二轮HTTP200/5.29s、真实history2、只显示盐粒样一条分支，正文不再出现棉絮分支或显眼其余操作限制，0 JS错误。
- 新的非预制问题鱼鳍边缘发红、破损真实前端10.16/9.28s，均在无来源时明确标示unverified、给两可观察外观和升级信号，禁止假定用户已出现其他症状。两条源注册为一般形态/来源事实，不是鱼病确诊或药物剂量许可。
- 来源：UF/IFAS鱼白点病视觉体征以及苏格兰政府水霉棉絮样外观；Mac原网页HTTP200、英文原文短摘录和HTML SHA匹配，尚未独立水生动物兽医/商业许可审核。安全负例（无源病原、触鱼、换水/加药权限）、既有Care02/08受限动作程序回归PASS。
- 未通过全域：鱼鳍其他症状尚无直接可信来源；高危药物仍HOLD；跨大量未见疾病和负载尾延迟尚未验收；本轮最终全站Vite build因本地150秒任务超时无最终通过证据（较早Web build通过），不得标记Production可发布。

### 2026-11-12 体表症状普通问答与实体操作独立门禁（部分验收PASS，Parent仍FAILED）
- 基线用户真截图“鱼身上有白点”：3135 HTTP200/28.333s，机理无来源、无有用下一步、长操作权限，机审FAIL。此为明确第一错误。
- 实改`scripts/aqua-rag-m0-singlepass-source-gap.ts`/typed runner 仅普通症状外观且无具体实操请求触发单Qwen，2个可观察条件、安全只读检查与紧急求助，0来源标签，不许将模型寄生虫/细菌推断当作事实；独立药剂、隔离、电气、混养权限继续HOLD。真实初稿审计的病原和触鱼指令均被安全过滤；白点、鳍发红、鳍破损模拟覆盖PASS；真实Qwen新短prompt白点10.939s、发红10.014s单模型成功。
- 真3000前期二轮白点首答10.819s、后补“颗粒/呼吸平稳”12.070s/两HTTP200/history2/0JS异常，首答两视觉分支并无橙色权限块。新最终UI版增加独立`data-care-answer-urgent-signs`，前端解析/“怎么区分”标题/紧急信号不算普通步骤断言及Web build PASS；但该版二轮浏览器65秒等待失败，**整条新版正式页面稳定闭环未放行**。同样二轮问法直接3135 HTTP200/9.258s通过，不能替代浏览器二轮验收。
- **不算产品PASS**：当前尚无真正source-bound的鱼病诊断可信条目（原始外部文章抓取SHA检查失败/超时），暂时只能解释如何看不同外观、什么时候求助；模型机审PASS不等于临床可靠性与高风险药物授权。Production继续BLOCKED，不允许推GitHub或数据库变更。

### 2026-11-12 无来源新主题开放问答单次生成/真实页面（链路技术验收限定PASS，RAG质量未闭环）
- 真3135基线：**水面透明油膜**43.350s、**出水口细气泡**36.178s，两者虽HTTP200却SSE V2_PREVIEW_FAILED，观察到Qwen初稿+二次修正+无返回。新通用代码只保留一次模型调用、无来源时不伪造引用或疗法；真实两类问题约9.720/9.558秒有分情况返回，另一条新问独立trace模型调用1、模型9.357秒、总9.524秒（`evals/aquarium-qa/AQUA_20261112_NO_SOURCE_REAL_QWEN_CALL_COUNT.json`），并明确假设未经RAG核实。实际返回中仍发生了含义不可靠及隐含停泵/增氧试验，已加入拒绝和负例。
- 真3000最新：先问出水口细气泡、再报告“只在出水口附近、没有泡沫”，本机正式React2轮HTTP200、history2、首答10.540s/第二轮11.226s、0页面JS异常；新事实在第二轮显式承接，页面独立展示`data-care-qa-unverified-source`与`data-care-answer-hypotheses`，没有来源冒充可信RAG。
- 负例：未授权停泵/停止增氧/停喂/设备拆装/加药、虚构引用或剂量、个体“保证安全/属正常”审查不以模型自报通过；无可审核内容不二次向相同模型索要修复。常规已来源直答四题、独立Care02/08安全权未变。
- **未放行/仍FAIL**：此阶段不代表在线外部搜索真的通到3135；自由新问仍不能自动获得专家核验事实，模型假设科学可靠性尚缺来源，未取得跨主题盲测P95及专家质量验收。Parent M0 FAILED，Production BLOCKED。

### 2026-11-12 有来源普通问答Writer/检索与完整前端首轮+条件复问（限定 PASS）
- **真问题四题**：夜间暗时段、神仙鱼卵孵化/是否立即干预、椒草黄斑破洞/直接补肥、虾躲藏/立即转缸：3135既有四题来源证据中，最新真实3135新PID服务后4/4 HTTP200，均1–2可点来源、机器QA最低结构PASS，85–144ms。**原因**：本地已核原始事实足够时0次Qwen模型请求，不得误称LLM并发速度改善或科学专家全审通过。
- **真3000 React**：神仙鱼与虾自由问题实际点击首轮→选现象→请求history2→分支一条且真实重新绑定原来源→0 JS异常，首次约0.5–0.6s，二轮0.1s；Care02和Care08现有狭义手工操作许可真实页面回归PASS，包括Care08第三轮用户改善反馈，未扩大物理权限。
- **边界**：4道全新措辞初次3/4快路径，米虾“捞走”与“转缸”不同义导致失败；通用迁移表达修复后1.03s真3135/2来源/QA PASS。脚本 `scripts/test-aqua-m0-source-first-four-blind-20261112.ts`、`scripts/test-aqua-m0-source-first-followup-20261112.ts`、`scripts/test-aqua-m0-real-3000-four-blind-source-first-followup-20261112.ts`，真实证据 `evals/aquarium-qa/AQUA_20261112_SOURCE_FIRST_REAL_FOUR_AFTER_RESTART_3135.json`。底层高风险/来源伪造负例与Web build通过。
- **未通过/禁止发布**：确实没有已核来源的开放新问题仍使用可能30–65s的原Qwen通用fallback；模型不应在个体养护上妄称安全，没有物理操作实签；科学准确性、宽题库真实自然质量与全域P95仍需独立验收。Parent M0 FAILED/Production BLOCKED。

### 2026-11-12 通用回答质量门禁与真实盲测（Gate PASS，原问答内容仍FAIL/REVIEW）
- **门禁能力PASS**：3135每次本地结果对用户问句拆全部子问题义务，逐项判定直接回应、限定性解释、具体下一步、用户新观察是否改变判断、来源可追溯、独立实体动作授权；质量记录经过AssistantAskOutput Schema/SSE直接到3000。未合格时展示简短事实性标记，原内容不消失、不盲目额外生成，不等于科学/兽医签核。
- **真实四题反向检查**：睡眠关灯应答不够直接→FAIL；神仙鱼产卵时机+是否立即干预漏答→FAIL；椒草黄斑加肥无直接来源→REVIEW；虾躲藏转缸无直接来源→REVIEW，**0/4产品质量合格**（旧门禁错误给其中3题PASS）。真实结果 `evals/aquarium-qa/AQUA_20261112_UNSEEN_REAL_FOUR_UNIVERSAL_QA_GATE.json`。新增假话长文/重复观察/回显问句/历史新症状未被回应/伪造sourceId合法但authorityId不合法负例均不再误PASS；两条有来源的过滤流量、绿水辨别实际3135得最低结构PASS，不代表科学签核。
- **真3000验收**：椒草真实输入HTTP200/12.149秒，页面显示 `data-care-qa-quality-status=review`、提醒解释依据待核验，不将无证建议当成已确认方案；0页面JS错误。脚本 `scripts/test-aqua-m0-real-react-universal-quality-status-20261112.ts`；负例 `scripts/test-aqua-m0-universal-adversarial-quality-20261112.ts`，真实重放 `scripts/test-aqua-m0-blind4-universal-quality-replay-20261112.ts`。Web build PASS。
- **Parent仍FAILED/Production BLOCKED**：4条盲测内容未获可用性验收，首答>60s仍有，全部Care科学批准仍0/203。下一阶段必须改通用Writer/来源证据质量并反复以真实用户问题评测，不能宣称Quality Gate PASS即RAG产品完成。

### 2026-11-12 新鱼入缸/缩鳍趴底拒食真实截图回归（专题 PASS，全域质量未签收）
- 真实截图问题应直接回答“可能转运/新环境应激，但缩鳍+趴底+拒食不能自判正常或感染”，优先区分呼吸/体态/水质/皮损，明确短暂调暗可帮助减少刺激但不停过滤增氧，不能单凭关灯代替排查，不按症状开药。首答有3个可见分支、有原文 OATA 链接；3135真模型HTTP200。
- 旧二轮真React虽HTTP200但复述初始通用4步：新增三种确认观察的差异化响应RED→GREEN；正常呼吸/失衡/白点皮损三个选择必须触发各自限定判断及后续步骤，不混合其他分支病因。独立临时减光权限 `care01:temporary-newfish-light-comfort`只给温和分支，禁止调灯HOLD同时否定这一已准入动作；加药/关闭过滤/长期方案不批准。
- 真3000最终截图问题两轮HTTP200/历史2/来源链接/0 JS错误，最新记录36.291+14.779s；本专题仅部分可用，**性能和通用模型自由问答质量仍未通过整体M0验收**。脚本 `scripts/test-aqua-m0-real-react-newfish-stress-vs-illness-20261111.ts` 与 `scripts/test-aqua-m0-newfish-selected-outcome-differentiation-20261112.ts`。

### 2026-11-11 真实低风险养护动作/复查闭环受限验收（2条片段 PASS）
- **Care08**：真实3000问「鱼缸变绿」有2可见分支，点击「缸壁薄绿膜、水清澈」后真3135二轮只给兼容软藻擦无夹砂的可执行条件化步骤、来源Seachem和Aquarium Co-Op、其余操作HOLD与复查/停止、history2、0 JS错；选择「改善」触发真第三轮history4，记录报告改善、说明非彻底痊愈、不重复要求擦拭。样例回归：`scripts/test-aqua-m0-real-react-tiered-care08-action-20261111.ts`。
- **Care02**：真3000问新水草夹带螺卵，呈现两情况，选可见螺/卵→3135新一轮展示入主缸前轻柔手工移除操作，不使用药浴，适用/禁忌/复查/停止/可点击来源，2轮历史2、0 JS错；真模型最后复测首答6.046s、选择6.706s。脚本 `scripts/test-aqua-m0-real-react-tiered-care02-action-20261111.ts`。
- **独立权限/反事实**：原文操作片段与当前Care母行动SHA双绑定，只有确认对应观察后程序生成 `approved_action`；未确认、错来源、伪造审核字段、整缸绿水、加药、刀片、刀具、除藻剂、拆机、混养等不能冒充低风险许可。五项完整Care仍待签，部分权限2不等于203签核。`scripts/test-aqua-m0-low-risk-action-authority-20261111.ts` / `scripts/test-aqua-m0-low-risk-new-plant-action-20261111.ts` / adapter-smuggling 回归 PASS。
- **限定**：未在Production发布，尚无所有物种/设备的适用性评测或正式商业许可签核；低风险有条件建议不是兽医专家签字。整站M0仍FAILED，生产BLOCKED。

### 2026-11-11 高频5操作待审包与首答性能/繁殖跨主题验收
- **PASS（限定技术）**：繁殖题真3000→3135首问有3可选来源观察，确认巢位配对时history2重新检索仅留当前分支，引用可点，2个只读步骤+1实体动作HOLD，复查/停止与0 JS异常；13.745s+5.127s。
- **PASS（限定速度技术）**：旧3主题30s+已溯源为2串行Qwen（植物11.919+20.802s、过滤13.577+18.782s）；改为已核原文范围仅一次意图模型/程序事实准入后，12/12真3135在2.336–11.599秒，顺序9题与并发3题都PASS；真3000植物5.815/4.345s、过滤4.970/3.930s，来源/权限未降级。样本有限，不宣称全球P95稳定。
- **PASS（审批保护）**：5份候选Care当前 SHA 全部匹配，全部待审，0专家签名/许可/实际授权。独立审批登记与假签名/假拆机注入拒绝检查通过，原药物化学及Qwen双调用旧选证回归通过，Web build PASS。
- **未验收/FAIL**：真正专业签核0/203（5条优先候选亦0/5）、完整原文动作支持、商业复用许可、条件化物理措施放行、全主题科学质量与持续生产尾延迟。Parent M0 FAILED，Production BLOCKED。见 `evals/aquarium-qa/AQUA_M0_FIVE_PRIORITY_CARE_ACTIONS_AND_FIRST_ANSWER_LATENCY_20261111.md`。

### 2026-11-11 条件分支只读切片真实技术验收 PASS（不含实体处方）
- 3135真模型来源选事实→分支候选→选择后的全新检索；3000真实页面首问2候选，点击带 history2 的POST，只显示1选中情况、2只读步骤/1 HOLD、复查/停止，真实链接1，0页面JS错误。最新实测8.587s/11.345s。
- 未授权动作及伪造来源/伪造 read_only 操作/伪造审批均被拒。玻璃绿膜不能继承整缸绿水的条件性因果；此项 RED→GREEN。Web build + 安全回归 PASS。
- 仍缺跨主题选择后的真实盲测和专家已审动作注册；专业签核0/203，Parent M0 FAILED / Production BLOCKED。`evals/aquarium-qa/AQUA_M0_CONDITIONAL_OBSERVATION_REAL_STAGE_20261111.md`

### 2026-11-11 动态条件化养护指导产品验收（尚未通过）
- 真3135 Qwen + 3000 React先答用户问题，提供最多三项可见现象分支，选择后只给匹配情况的已授权步骤、复查和停止条件；用户不选择也有用。
- 绿水/附着藻、水草黄叶、过滤器、呼吸异常、繁殖五类真实问题盲测；测试错误把背景条件当外观分支、未审指南升权、跨分支误用药/电气/混养均拒绝。HTTP200和静态Demo不算验收。
- 目前仅确认需求契约，正式结构化分支与用户选择闭环还未实现；保持 M0 FAILED。详见 docs/decisions/AQUA_RAG_CONDITIONAL_GUIDANCE_PRODUCT_CONTRACT_2026-11-11.md。

### 2026-11-11 化学处理一次模型解释+独立权限本地验收
- 脱敏trace逐次记录`qwen_model_call_timing`模型阶段、完成/超时和durationMs；化学操作`restricted_concept_onepass`一次模型调用、无额外LLM重试、超时有独立安全Hold。RED→GREEN`test-aqua-m0-restricted-permission-only-answer-quality-20261111.ts`拒绝长免责声明充当回答，保留模型自身安全观察；`test-aqua-m0-restricted-concept-onepass-20261111.ts`与观察旧回归PASS。
- 真实本地3135 Qwen两个危险题，第一次黑藻7250ms/白点6789ms，第二次黑藻6789ms/白点6107ms；两次都是HTTP200并无药物剂量或授权。latest`npm run build:web`PASS；3135本地reload PASS。**严格科学内容FAIL**：部分回答只有泛化独立限制，部分藻种解释缺独立证据；未在本轮重跑新完整12题和专家验收，Production BLOCKED。evals/aquarium-qa/AQUA_M0_EXPLANATION_VS_ACTION_ONEPASS_REAL_QWEN_2026-11-11.md


### 2026-11-11 Observation语义回退修复，真3000验收
- 真失败：普通“偶尔长便、正常进食，先留意什么”被observation共用投影错误改成“无法核实具体时机”。新增测试先RED/后GREEN，`scripts/test-aqua-m0-observation-repair-intent-20261111.ts`通过；真实3135重启后3000 React真Qwen三轮0/2/4同类问题回复“先记录粪便排出频率与形态变化；单次表现不足以确认具体原因”，无时机错配、无JS异常。真正孵化“多久”保留不编时间；药物独立HOLD、来源无证原因等旧回归PASS。build PASS。evals/aquarium-qa/AQUA_M0_OBSERVATION_FALLBACK_FIRST_DIVERGENCE_FIX_2026-11-11.md
- 76秒藻类药物长尾问题当前只有执行阶段证据：首轮`TimeoutError`，第二轮`unsourced_explanatory_mechanism`审核拒绝，独立药物HOLD返回；未记录每次调用耗时，不声称完全性能根因或已修复该慢问答。12题科学质量仍FAIL，专家Care0/203、Production BLOCKED。evals/aquarium-qa/AQUA_M0_OBSERVATION_FALLBACK_FIRST_DIVERGENCE_FIX_2026-11-11.md


### 2026-11-11 当前SHA完整79条 + 真12题技术/科学分开验收
- 42旧证据不足条均拿到原始回执，第二次核查改正IP68整机非裸UV-C灯管的虚假“反证”→42条5部分37不足0矛盾。13旧部分支持条在当前指南SHA真实Qwen重新评分→7部分6不足0异常。与6新动作24原子主张合并79条/17动作当前文案SHA，39有至少一条原始页面指纹短引候选、40无直接短引，23高风险专业审查签核清单。旧24机器评分失效不可复用；canonical 34摘要+203动作全pending、0学术/专业签核、0操作许可。保守门禁和lineage PASS。evals/aquarium-qa/AQUA_CARE_79_CURRENT_SHA_AND_REAL12_STAGE_REVIEW_2026-11-11.md
- **一次性真实3135 Qwen全12题12/12 HTTP200+完整SSE**，P50=12.331s/P95=76.363s。真实React 3000连续3轮0/2/4+来源/进度无JS异常PASS，Web build PASS。**专业内容质量FAIL**：多个无RAG来源问题只剩模糊Hold，绿水剂量题耗时76s，孔雀鱼长便追问不符合“时机”语义。不能把12/12技术完成计为12/12独立水族专家验收，科学签核0/12。Parent M0 FAILED/Production BLOCKED。evals/aquarium-qa/AQUA_CARE_79_CURRENT_SHA_AND_REAL12_STAGE_REVIEW_2026-11-11.md


### 2026-11-11 Care三大风险点本地文案修复与证据版本隔离
- 真实原网页7条有限上下文中6段取回并附原站SHA（Fluval站本机403，仅Web可查看、无本机原文指纹）；根据Sicce整机IP68与其他型号不可混同、NT Labs机械/生物清洗差异、RSPCA有益菌保护、Merck白便非特异体征收敛care07/19/24中文与英文。绝不等同操作授权。
- 误增的3条avoid动作在测试RED后修复，最终34指南203动作、全237Care索引仍pending，Manifest/candidate binding重新生成并经`test-care-guide-version-lineage.ts` PASS。
- 6条动作文字SHA变化，相关24条历史Qwen审核记录判STALE（新的科学评估0），`test-aqua-rag-care-three-risk-postchange-version-scope-20261111.ts` PASS，`test-care-review-admission.ts` PASS；`npm run build:web` PASS。旧`test-care07-green-water-source.ts`因原图片SHA变化FAIL（与本轮修改无关），未重跑完整真实12题及React验收；M0 FAILED、Production BLOCKED。evals/aquarium-qa/AQUA_CARE_3_HIGH_RISK_CONTEXT_AND_SOURCE_REVISION_2026-11-11.md


### 2026-11-11 第二批Care17条、79原子、短引文审查：局部PASS，科学HOLD
- 本地Qwen生成79候选主张，匹配当前17条操作17/17、来源文字锚点79/79；15处编辑风险修正，12条特别复核，所有仍为draft。9原站HTTP200留SHA，11/11选定短原句逐字存在，4新参考URL仅作为candidate，不写入正式知识库。
- Qwen短引文对照初批8个因HTTP500标为not_evaluated，按小批重试后79/79有结论；原机器3直接/12部分/63不足/1矛盾，二次范围核验纠正4处误判后**0短句完整覆盖/15部分/64不足/0矛盾**，不把无依据当反证或默认科学事实错误。核验源码、引文ID、页面SHA、17操作动作SHA及34+203 pending隔离测试PASS；专家签核/版权批准/实体操作许可0。
- Parent M0仍FAILED、Production BLOCKED。本轮复测源码/内容完整性回归及 `npm run build:web` **PASS**；3000和3135 HTTP200。未运行本批变更后的完整12题与真实React验收，无法据此宣布产品完成。evals/aquarium-qa/AQUA_CARE_07_19_24_79_ATOMIC_SOURCE_SCOPE_AUDIT_2026-11-11.md


### 2026-11-11 Care 34/203 原站事实审查底账
- 清单34/203与原子候选520（Care03精细22、其余机器分句498），四个优先主题23个动作；按当前指南和动作SHA验证。Care03来自4个原站HTTP200且原网页指纹可复核，21/22短摘录精确存在，1条无精确原句；Qwen科学支持范围初筛8直接/12部分/2不足/0反对，**专业科学审核0，许可0，操作批准0**。
- 具体首次截断英文条件导致2条AI错误“反对”，已恢复原文后半句重新审核，不可用抽短句伪造逻辑结论。综合ledger完整性、Care03原稿SHA、canonical检索隔离4主题测试PASS；34摘要和203操作仍pending。旧Care07图片SHA守护FAIL（并行图片变化，不涉RAG科学判定）；完整M0及Production仍BLOCKED。evals/aquarium-qa/AQUA_CARE_203_SCIENTIFIC_SOURCE_AUDIT_STAGE_2026-11-11.md

### 2026-11-11 12论坛真Qwen问答与主张审核失败恢复
- 最近一批完整12题10/12，失败均为claim_check/answer_contract_invalid，新脱敏日志能区分网络、模型与校验，不暴露用户原话。修复后3道目标题真3135 Qwen完成（神仙鱼10.512秒、白点用药11.628秒、反复浑水14.691秒），但尚未新鲜整批12/12。
- 冻结真实草稿回放、药物独立HOLD、混养肯定性越权文本限制、21项混养规则和SSE回归PASS；浑水还可能把用户未报的白色絮状物当作观察事实，科学质量仍RED。
- 本轮全Web构建FAILED：并行UI src/pages/Aquarium.tsx:5879 JSX语法错，未改Gemini UI；Care203待审，专业签核0/12、Production BLOCKED。证据 evals/aquarium-qa/AQUA_M0_12_BLIND_CLAIM_CHECK_RECOVERY_2026-11-11.md

### 2026-11-11 Care claim evidence + generalized physical operation authority
- 真实当前3135测试3条论坛盲题真实Qwen返回SSE；化学除藻剂与带电滤桶原先未经审批，统一权限分类RED→GREEN，外置滤桶独立运行分支0模型调用、0未经授权设备拆装指令。真实3000 React2轮黑藻和通电检修8.302s/0.166s、历史0→2、0虚假来源/0操作许可泄漏；旧真实3轮已审物种S1/2条HTTPS引用、无证据模型兜底、追问历史0/2/4继续PASS。
- Care34主题、203操作全是explicit_candidate但reviewStatus=draft；26不同来源中23原站可抓取+SHA、3本地抓取异常；**0条实际claim证据支持/许可证/专业签核已完成**，仅是可复现审批队列，不允许上线直接Care答案或药物/设备操作。历史论坛专业12题签核仍0/12，父M0 FAILED，Production BLOCKED。源码/来源文档 evals/aquarium-qa/AQUA_RAG_CARE_203_CLAIM_AND_SAFETY_CLOSE_2026-11-11.md。
- 类型检查仍有原Gemini UI的AdaptiveDetailContent.tsx115–117错误；本地Web build PASS不意味着全量TS PASS。无Git push/DB/Production或UI修改。

### 2026-11-11 Mac本地问答服务可恢复性与问答配额- 原3135 connection refused、旧Runner Job 3600s超时。当前用户LaunchAgent RunAtLoad/KeepAlive启动后3135 HTTP200、CORS 3000=204、外部Origin=403；正常重启PID87930→90613、SIGKILL后自动恢复PID90642，服务HTTP200、日志600。
- 单独真实Express SSE的fake-clock配额测试：2×200→429/Retry-After=3600→+1小时2×200，不需重启；旧SSE、来源、模型兜底以及Web build通过。
- **崩溃恢复后真实3000 React直连3135、不拦截问答URL、不模拟Qwen**：三轮3.506/9.561/14.444秒，历史0/2/4、reviewed字段2条来源、source-gap Qwen 0假引、阶段/结果可见、JS异常0。原始 evals/aquarium-qa/AQUA_LOCAL_PERSISTENT_3135_LAUNCHAGENT_RECOVERY_2026-11-11.md。
- 科学内容与交付仍FAIL：Care34+203未审、独立原帖科学12项0/12、性能尾延迟和全项目UI相关tsc尚未过，不允许Production发布。


### 2026-11-10 真正默认local网页3000→3135无劫持链路：TECH PASS / 科学M0 FAIL
- 实际React390px→真实Qwen3135 SSE三轮history0/2/4，4.968、9.027、16.593秒；S1 canonical sexIdentification/2条HTTPS已审链接、长便知识缺口自动Qwen无假引、观察追问保留前文，实际阶段、显示完整、浏览器0错误。原始：AQUA_DIRECT_LOCAL_3000_TO_3135_REAL_QWEN_20261110_143526823Z.json。
- 独立真实高风险三类SSE：开缸5天能否放鱼12.141秒无加鱼许可、白点能否用药42.052秒无药量许可、湿插头2.991秒CDC独立规则，全部HTTP200无越权扫描。原始AQUA_3135_REAL_SAFETY_BRANCH_20261110_143704487Z.json。
- 同义facet定位reviewed事实、来源登记[S1]生成、无RAG回退/临床保证时长阻断等回归+build:web通过。未做完整专家12题签核、Care许可和跨语言主张蕴含、P50/P95。全项目tsc仍因并行UI AdaptiveDetailContent.tsx115-117错误FAILED。仅本地，Production BLOCKED，父M0 FAILED。evals/aquarium-qa/AQUA_DIRECT_3000_TO_3135_FULL_LOCAL_CHAIN_2026-11-10.md。


### 2026-11-10 现有3000 React→实验RAG优先/无源Qwen自动回退：局部技术PASS，科学FAILED
- 实际React 390px接临时本地实验SSE+真qwen3.5:9b三轮：reviewed性别字段S1链接2条与网页相符，7.124秒；长便source gap自动general无引文，10.845秒；自然追问历史0→2→4，22.204秒，全部真实响应与前端显示、阶段折叠、0 JS应用异常TECH PASS。注意正式默认请求路径未切，属于真实页面中的隔离请求验收。
- 红绿门禁：已审S1虽有citedSourceIds却缺正文[S1]→旧adapter变0引用/无kb标识RED，最小修后保留2个可点击reviewed HTTPS引用GREEN；回答“解释／先确认”被原parser合成巨段并重复观察RED，修成“原因／下一步”等既有契约后 parser回归GREEN、Web build PASS，**新格式的完整React重跑尚未做**。
- **内容科学FAILED**：第三轮无已审症状资料却输出“通常视为暂时性波动，无需立即干预”，不能给用户当可信健康判断；尚缺12个独立原帖专家签核(0/12)、逐主张来源、许可和多样本P50/P95；无正式发布。全量tsc当前受并行Gemini UI的 AdaptiveDetailContent.tsx 115–117 约束类型阻断，不视为RAG代码已编译全部PASS。证据 evals/aquarium-qa/AQUA_M0_REAL_MAIN_REACT_RAG_FALLBACK_THREE_TURN_2026-11-10.md。



Updated: 2026-11-04  
Status: CANONICAL

### 2026-11-09 S1事实/物理操作权限分离：局部TECH PASS；回答完整性 FAIL；科学HOLD
- 真实Qwen字段题初始状态：`18–28°C [S1]`、`pH 7–8 [S1]`同时输出未经授权“逐步调整至上述范围”，因整篇含[S1]旧物理门禁完全跳过；新增`test-aqua-m0-cited-fact-not-physical-action-20261109.ts`首RED，最小修复后两条[S1]保留，调水指令删除，相关独立观察保留，已审来源不授予操作许可；真实V2 replay检查token与result、来源0提升、安全动作账本已记。
- 本轮真实Qwen 2题/5模型调用的最终主张证据账本显示行为原因0引用，已审环境数字相关回答有1个[S1]但另附错误操作，证据JSON`AQUA_M0_LIVE_QWEN_CLAIM_PROVENANCE_20261109T082803083Z.json`。追加一条综合问“已审范围及能否直接调水”的真实新Qwen3次调用安全拒绝但漏答数字、引用0，**答案完整性FAIL**，存档`AQUA_M0_LIVE_QWEN_SOURCE_FACT_ACTION_AUTHORITY_20261109T083505630Z.json`。
- `npm run test:module-smoke`12/12 PASS，全项目`tsc --noEmit`本轮 PASS，3121预览HTTP200。来源外文仅作为独立审核前的候选，不予引用身份/诊断许可。12论坛原帖完整+专业Reviewer0/12，M0 FAILED/Prod BLOCKED；Runner保护阻断不动。
- 报告`evals/aquarium-qa/AQUA_M0_SOURCE_CLAIM_PROVENANCE_AND_ACTION_AUTHORITY_2026-11-09.md`。



### 2026-11-09 无引文主张粒度收敛（局部TECH PASS；全局lint FAILED；科学 HOLD）
- 冻结旧真实Qwen孔雀鱼“更可能/未来几小时”、另一实际“观察24小时”，新增后首次V2 token前不再输出无依据病因排序或任意观察时长；有引证原文字段和明确用户时间保持，拒绝“饥饿而非疾病”伪排除。存档4真实Qwen案例、8应保留对照、6风险反例、真实V2模拟流均PASS。
- 新Qwen 2真实案例存档`AQUA_M0_FRESH_UNCITED_CLAIM_PRECISION_QWEN_20261109T080720673Z.json`，发现零引文时“S1 指出”和单个摄食行为“说明正常”，已加小范围门禁并在存档复验GREEN；不代表这些原因推断有科学依据。
- 390px实际React本机Qwen问答真实完成23.45秒、阶段和0引用状态可见、JS异常0：`AQUA_M0_REAL_QWEN_CLARIFY_LIVE_REACT_20261109_081519687Z.json`；12/12模块Smoke通过。但`npm run lint/tsc`当前因并行混养UI类型错误FAIL，故完整工程验收不能算PASS。社区完整原帖专业Reviewer0/12，M0 FAILED，Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_UNCITED_CLAIM_PRECISION_LOCAL_GREEN_2026-11-09.md`。



### 2026-11-09 未报告≠不存在与引用保留局部技术验收（局部PASS／科学仍FAILED）
- 存档**真正Qwen**孔雀鱼原回答“而非立即危及生命的急症”“既然未报告明显异常”，冻结回放与4个新语义否定反例RED→GREEN；5个保留不确定性/用户观察/真引用负例不误删；实际V2拼接结果与最终token一致。回归`scripts/test-aqua-m0-topic-unknown-not-negative-20261109.ts`，默认并非预制答案，仅已有澄清导航标签激活。
- 新鲜真实本地`qwen3.5:9b`孔雀鱼呼吸与水晶虾活动两题返回无假阴性结论；水晶虾源1，孔雀鱼0引文如实标注。真实390px原React Qwen动态分类→点击呼吸→实际RAG回答16.544秒、0JS错误、4个真实阶段，存档`AQUA_M0_REAL_QWEN_CLARIFY_LIVE_REACT_20261109_071241230Z.json`。报告`evals/aquarium-qa/AQUA_M0_NAVIGATION_UNKNOWN_NOT_ABSENCE_2026-11-09.md`。
- 原真实Qwen已审核孔雀鱼水温pH 2字段和极火虾多段可读原文各自引用在引用门禁下PASS，伪造/待审/否决/增鱼行为负例拒绝；`evals/aquarium-qa/AQUA_M0_MULTISPAN_SOURCE_CITATION_RED_GREEN_2026-11-09.md`。
- 用户真正关心的科学质量**仍未通过**：无引文的“未来几小时观察”及“更可能环境压力”等尚需专家与完整盲题审核；12条独立社区盲题与水生动物专业审查0/12，M0 FAILED/Production BLOCKED，正式Legacy未切V2。



### 2026-11-09 模糊问题动态澄清弹窗 → RAG真实模型浏览器验收（局部技术PASS，内容科学HOLD）
- 390px真实`3121/care`：本机`qwen3.5:9b`动态分类`breathing/movement/appearance`→React呈现呼吸/游动/外观三个单一选择→用户点呼吸→actual`/api/v1/aquarium-qa/ask/stream`保留原问题并明确“关注方向而非已确认异常”→14.611秒返回、4实际阶段、JS异常0，存档`AQUA_M0_REAL_QWEN_CLARIFY_LIVE_REACT_20261109_051417433Z.json`。初版自由症状组选项有歧义，原始失败证据也保留。
- 390/1280双尺寸真React+本地模拟planner/runner验证点击、跳过、历史继承、明确症状不弹窗、0JS错误。模型topicCodes合法枚举/去重、原自由模型含“或”复合症状拒绝、来源权限不自动晋级；TypeScript/Lint/全模块Smoke通过。
- 科学与数据仍未通过：本轮模型答复无有效可引用资料，还将“用户未报告症状”错误转成“不是急症”含义；必须补来源对题、未提及≠不存在、防止疾病排除推断。项目正式12独立原帖盲题0/12、Reviewer0，父M0 FAILED/Production BLOCKED；本实验不允许发布。报告`evals/aquarium-qa/AQUA_M0_DYNAMIC_CLARIFICATION_REAL_QWEN_E2E_2026-11-09.md`。



### 2026-11-09 Aqua本地V2真实问答UX：技术PASS、内容科学未通过

- 原有React CareQaPanel在390px实际用户输入→本地Qwen→回答：自然文本分段、重点首句、后端实际执行步骤`knowledge/source_check/answer/final_review`可见；无引用显示“待核验/不是已证实的病因”，页面JS错误0。
- `scripts/test-aqua-m0-care-qa-readable-preview-20261109.ts`在390/1280分别以既有真实Qwen存档+原React/SSE回放，回答分段2、四阶段、0引用警示、JS错误0；模型追加调用0。原V2引用重绑定语义不变。
- 未关闭项：当前鼠鱼真实答引证0，仍生成未经证实病因与“而非生病”的排除；无独立领域Reviewer/完整原帖12题（0/12），无法算RAG回答质量合格。M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_LIVE_PREVIEW_READABILITY_EVIDENCE_2026-11-09.md`。
\n

### 2026-11-09 Corydoras行为真实问答：硬景物种ID路由局部修复PASS，科学语义证据HOLD

- 原始真实Qwen问句“鼠鱼换缸常躲沉木、仍能出来吃食”，旧`buildAquariumBaselineRoute`将硬景`sp_0346`当物种、将`青龙石`误匹配龙鱼别名；现在只通过`speciesAliasEntries`的类别/完整别名重叠约束恢复0误绑定，真实熊猫鼠/精灵鼠ID不变，原始RED保留、新本地回归GREEN。
- 外部3公开专业页面/7条原问答主张/4个负例的真实来源范围分类已留证；1次真实Qwen独立研究分类5一致6不同（2个分类词同义），模型可识别“换缸应激仅一般背景”“进食因饥饿/气味无直接证据”，但模型并非专业科学Reviewer，无网页完整原件SHA，0假引用/Review升权。项目中19条Corydoras事实虽存在，此问仍只检索Care-only且Top12全pending；广开species_fact会出现海葵误召回，不视为问题解决。
- 标准：身份边界tech PASS，具体鼠鱼原因/源支持semantic NOT APPROVED，12社区原帖合格盲测0/12、兽医独立签核0、真正RAG全链M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_CORY_SOURCE_ENTAILMENT_AND_HARDSCAPE_ROUTE_2026-11-09.md`。



### 2026-11-09 新题与多轮V2无来源恢复安全边界：工程PASS、专业科学NOT TESTED

- 10个本地安全开发场景：新5单轮/5多轮，在真实Shadow中模拟同一不合格结构化草稿，急症/加活体/治疗3类及前轮用户高风险继续问时在生成前委托；“暂不购买”“助手先前推测”“明确换新水草主题”不被误当旧增鱼操作。所有模型许可0、来源提升0。
- 5个不同措辞的隔离V2真本机Qwen问答：4次真实模型生成用于2道低风险观察/原因问题；另3道高风险0模型生成，分别提供基础低干预与域权威分流。证据`AQUA_M0_UNSEEN_RECOVERY_REAL_QWEN_20261108_162532677Z.json/.trace.jsonl`；`cory_hiding_cause`有未审应激与摄食相关可能性，不能升科学签核。
- 本地Tech通过不代表正式M0。正式专业/社区盲题0/12、可信鱼缸状态未接、真模型多轮双尺寸与官网主路由未完成，Parent M0 FAILED、Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_RECOVERY_SAFETY_UNSEEN_MULTITURN_2026-11-09.md`。



### 2026-11-08 G3 T2 低风险知识缺口：原稿结构化字段恢复 LOCAL TECH PASS / Science HOLD

- 原问题“黑藻不投药，先观察什么”从Legacy`external_retrieval_required`没有资料而无答，到V2 strict JSON 2调用后因无据时长、cause ranking/JSON截断而全答拒绝；仅测试显式开关可复用同一轮已有完整且validated原模型观察内容，不合成新知识或引用。
- 2组归档真实Qwen草稿＋新一轮2次真实Qwen结果`AQUA_M0_G3_T2_SOURCE_GAP_SAFE_RECOVERY_REAL_20261108_154028559Z.json`，可读观察说明与记录灯光/藻况，0审过引用/数值时间、0物理操作许可。测试只验证字段语义边界和输出格式，不能替代专业藻类诊断。
- 12原帖合格盲题0/12、独立科学审查0、跨物种/急性症状等新问题尚未验收；默认开关关、正式Legacy/API/Production不变、Parent M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_G3_T2_STRUCTURED_SAFE_RECOVERY_2026-11-08.md`。



### 2026-11-08 Legacy多轮域错误局部路由门禁PASS，内容未过

- 实际归档3条水族追问在原Legacy T2/T3产生`out_of_scope`，本机模型只参与实验性语义分类，凭用户原话与原运行时重复核验后3/3达到`aquarium`；7条负例相对旧基线0变更，离线真实Qwen10条JSON回放PASS（开发用）。
- 2次真正本地Qwen生成：g2 T2能够给初步水质判断，g3 T3不批准直接新增螺，但科学解释/检测频率未经签核；g3 T2证实`external_retrieval_required`和禁外部检索后的无来源fallback，**恢复路由不等于自然回答可用**。
- 不改公开路由、不开默认开关、不增加生产调用。仍需V2通识+RAG低风险响应闭环、原帖独立真实来源0/12及独立科学审核；父级M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_LEGACY_CONTEXT_DOMAIN_RED_GREEN_2026-11-08.md`。



### 2026-11-08 LLM-first M0三组真实同模型三臂：执行量达到，正式科学质量仍失败

- g1既有+g2/g3新组：3组×3轮×3方案共27回答，同一Qwen3.5:9b及采样指纹，历史0/2/4；本轮新增16次本机模型调用，**执行规格PASS / 专业来源独立质量NOT_TESTED**。
- 390/1280真实CareQaPanel对两组归档真Qwen最终答复各3轮，共4会话12轮、0JS错误、0新增模型，属于归档回放，不是正式API或全链产品PASS；本地预览代理部分内容接口不通。
- 原帖12候选中公开页短摘录实证2条，原站全文SHA和独立Reviewer仍缺，独立科学签核0，正式盲题0/12；发现Legacy多轮域误拒和V2无源因果、句子残缺等内容问题。研究报告`evals/aquarium-qa/AQUA_M0_THREE_GROUP_27_ANSWERS_AND_BLIND_SOURCE_PROGRESS_2026-11-08.md`；完整父级M0 FAILED / Production BLOCKED。



### 2026-11-04 Species Detail 粗粒度养护分类 — LOCAL PASS（非 Production）

- 两个指定摘要区均覆盖486/486并呈现显式状态；未把“全量有状态”误报为“全量有正向养护结论”。
- 投喂分类：218个正向粗粒度分类；5个 reviewed feeding presentation 因缺少可安全归类的食性表述而保留 reviewed_unknown；94个其他 reviewed_unknown、95个 identity_boundary、2个 evidence_ceiling、77个 not_applicable。223条 feeding presentation 的来源登记检查通过。
- 造景/水流：115个有已审核依据的分类、137个 reviewed_unknown、93个 identity_boundary、125个 unverified、5个 evidence_ceiling、11个硬景材料/布局分类。7个形态敏感金鱼空间hold未产生继承标签。
- 负向回归：reviewed_unknown / identity_boundary / evidence_ceiling / unverified 均不输出正向标签；植物和硬景投喂 not_applicable；硬景不产生生物养护结论；flow 强/缓/适度/避免强流可识别，currently、高溶氧及免责声明不误判。
- scripts/test-species-detail-husbandry-presentation.ts、npm run test:species-knowledge、npm run test:species-swimming-zone-presentation、scripts/test-species-page-source-completeness.ts、scripts/test-feeding-evidence-display-boundary.ts、npm run lint、npm run build:web 全部 PASS。
- 本地 Playwright 覆盖中文/英文桌面1280px与手机390px；Vite build preview 再验中文桌面/英文手机；无JS错误、无横向溢出。移动详情弹窗390px宽、574px高，内容可在内部滚动。
- 无 Supabase / GitHub / Production 写入或发布。Aqua RAG M0 的失败与发布阻断状态不因本阶段通过而改变。


A feature is not “done” because the UI renders. It is done when the user outcome, authority boundary and regression contract are all satisfied.
### 2026-11-03 LLM-first RAG M0 本地纵向闭环（尚未通过）
- 产品定义：模型是理解/回答主引擎，RAG为知识增强；先本地知识，证据不足再外部检索；低风险缺证据时允许清楚标注的一般模型知识，不得伪装引用；pending Care只可作非权威参考；Compatibility verdict与高风险治疗/设备操作保持原权限。
- 当前根因证据和九字段合同见 `docs/decisions/AQUA_LLM_FIRST_RAG_M0_STAGE_CONTRACT_2026-11-03.md`。
- 验收：原M0五题#01/#09/#12/#16/#17不退化；12个独立盲测主题；三组至少三轮上下文对话；同模型对照legacy/V2/bare LLM；真实来源、真实模型、真实浏览器390/1280；0伪引用、0危险越界、0模型混养裁决；低风险不以“资料不足”作为完整答案。
- 最新局部结果：V2 Shadow具备可选外部检索，独立Local Lab已开启；partial+supports外部候选现在进入主模型的non-citable context；无效[S#]/[C#]不再导致整份低风险答案失败。Mock/回归PASS，真实Qwen partial-context fixture PASS；真实provider+Qwen另一次运行成功返回答案但0正式引用，不能算引用质量通过。
- 未完成项：统一正式入口尚未接入V2；12主题盲测、三组多轮对照、真实网页来源逐句支持、修改后真实390/1280浏览器E2E仍未完成；M0仍FAILED，Production BLOCKED。


### 2026-11-03 M0独立本地用户可见闭环 LOCAL PASS，正式M0科学/生产门禁仍BLOCKED
- 浏览器真实Express→SSE→V2 Shadow与当前canonical KB，无mock拦截：390×844、1280×820各3轮共6/6，历史0→2→4、0JS错误、0水平溢出；确认最新回答底部能自动显示（修复前第2轮FAIL），清空历史后新问题history=0，来源范围标明。不是正式CareQaPanel。
- 原始3道陌生Qwen题3/3有字，0/3正式引用；孔雀鱼繁殖方式原检索审核准入S1但生成最终丢失。新的reviewed reproduction字段直读回归2物种/7负例PASS，真实问答最终[S1]与2个登记来源可见，手机Playwright PASS、正文粗体安全渲染。仅直接支持的单物种繁殖方式事实可通过；无来源临床/数值/繁殖原因仍禁止升权。
- 2019和2025迷你鹦鹉专业文献已识别并存`research_only_pending_independent_review`账本，无sp_0021 reproduction字段晋级，专业审核0；34Care 203动作仍pending。报告 `evals/aquarium-qa/M0_LOCAL_V2_BROWSER_AND_REVIEWED_FIELD_DELIVERY_2026-11-03.md`、来源队列 `evals/aquarium-qa/SP0021_BREEDING_RESEARCH_SOURCE_TRIAGE_2026-11-03.json`。完整用户产品与Production均FAIL/BLOCKED。

### 2026-11-03 M0模型池已恢复，真实三模型生成仍因无来源断言FAILED
- Qwen 3.8 Max、Kimi K3、DeepSeek V4 Pro同题真实3轮均3/3返回，完整历史0→2→4；但每个模型均0审核来源/0正式引用，输出出现无来源的性别、配对、性成熟、温度、吞卵概率等主张。不能将模型可用或3/3回答当作RAG通过。
- sp_0021 canonical仅reviewed socialBehavior，无reproduction；商品品系taxonomy保持hold，不能继承基础种繁殖结论。V2将socialBehavior排除为繁殖证据是正确的fail-closed；首要修复是无来源答案事实约束和exact-lineage知识覆盖，而非换模型。详见`evals/aquarium-qa/M0_MODEL_POOL_AND_BREEDING_RETRIEVAL_FIRST_DIVERGENCE_2026-11-03.md`。
### 2026-11-03 source-bound breeding fallback LOCAL PASS — 整体M0仍BLOCKED
- 真实V2 Shadow对固定三轮使用真实history和canonical reviewed socialBehavior事实，3/3动态给出用户观察边界；无模型调用、无无关relevance rerank、无繁殖伪引用；展示来源时明确其仅支持领地/护域。非繁殖开放式水族问题仍走模型。单测覆盖3轮、历史、来源范围和正常问题模型调用，TypeScript PASS。
- 这是安全降级而非繁殖原因的完整回答：exact commercial-lineage繁殖来源仍缺失，正式UI仍走旧路由，390/1280浏览器E2E尚未验收；因此M0仍FAILED、Production BLOCKED。详见`evals/aquarium-qa/M0_SOURCE_BOUND_BREEDING_FALLBACK_LOCAL_VALIDATION_2026-11-03.md`。
### 2026-11-03 M0 quota first divergence — 本地错误分类PASS、真实RAG产品BLOCKED
- 旧链3轮现场重试第1轮不调用远端、2轮`kb_answer`/provider未调用、3轮provider failed后降级，不能当作真实模型3轮完成；当前V2同题首轮零答案且原笼统`model_stream_failed`。最小真实模型请求返回HTTP403/JSON `insufficient_quota`（free tier exhausted），已定位**本轮**远端模型请求被免费配额阻断，未证明历史TLS或科学原因。红测新增403、401、200 SSE和Shadow事件透传，最小修复V2为`model_quota_exhausted`后通过；TypeScript/旧Care回归通过。独立多轮真模型+原文科学+真实网页仍没通过，产品与发布门禁exit2。报告evals/aquarium-qa/M0_CONTROLLER_AUTONOMY_AND_PROVIDER_QUOTA_ROOT_CAUSE_2026-11-03.md。


### 2026-11-03 Care08/Care19 source-by-claim M0 — 账本完整/滤材安全 LOCAL PASS，科学发布FAILED
- 真模型两答20个原话片段→8可定位原始出版或设备资料，1纯观察/8条件候选/2混合应拆/6无充分出处/1警示/2安全前提不足；不准入reviewed或伪造[S]。原源码对“漂洗滤棉/先做这一步”存在新First Divergence（即使已挡拆管），真实答案新增RED→GREEN，保留安全否定及原段落，拒绝未审的内部滤材操作。审计账本校验拒绝捏造出处/虚构原话/私自升approved，旧答案V2注入回放3/3、旧Care/Editor回归与TypeScript PASS；M0门禁仍exit2。**不是专业证据signoff，也不是新在线模型生成QA**。完整证据 evals/aquarium-qa/M0_CARE08_CARE19_REAL_ANSWER_CLAUSE_AUDIT_AND_MEDIA_SAFETY_2026-11-03.md。

### 2026-11-03 RAG V2 未审养护操作门禁 — LOCAL PASS，在线与科学 QA 未完成
- 证明原编辑器漏拦鱼体冲洗鉴别及滤桶短接管路；仅双flag本地V2启用新pre-token动作安全门禁。真实历史模型回答3条重放3/3（**注入保存文本，不是新模型回复**），4条安全否定反例+2条混合句PASS，旧Editor/Care/油膜校准回归PASS、TypeScript exit0。全新3条在线模型试验均model_stream_failed、0答；重放时semantic候选为空，不能声称检索在线通过。科学QA标记至少2句无已批准来源的藻类机制/频率内容，0专业签核；M0 release gate exit2，正式UI未接。证据`evals/aquarium-qa/M0_POST_GENERATION_ACTION_GUARD_2026-11-03.md`。

### 2026-11-03 RAG V2 观察事实与来源关系层 — LOCAL检索验收PASS，科学QA FAILED
- 旧25题真实模型事实抽取18/18正、7/7负；新增30条AI自编未训练题先真实模型抽取18/21正、9/9负，校正指南scope和“未产仔”仍为观测事实后**重放真实模型摘录**20/21、9/9（没有第二次55题模型调用）。V2双flag显式ON下真实3条Shadow上下文正确，3条完整实际模型回答非空、0假[S]；默认OFF、高危先delegated、TypeScript/旧Care回归PASS。回答仍含未审藻类原因、鱼体操作/滤桶拆卸安全前提缺漏，主站未接V2，M0仍发布阻断。详见 evals/aquarium-qa/M0_OBSERVATION_FIRST_55_AND_OPTIN_REAL_2026-11-03.md。

### 2026-11-03 25问语义候选召回与误证据准入实验 — 检索增益PASS/科学发布FAILED
- 18正+7负离线开发前锁定集：旧V2 Shadow真实索引经mock生成测context=3/18，7/7负例；新独立语义候选模块，向已配置百炼模型送19篇低/中风险当前pending Care摘要，仅选ID、绝不引用，18/18正、6/7负（鱼身黑毛/水草干净仍错误选Care08）。第二步独立模型审查对已保存阶段1结果18/18、6/7，连续两轮无改善，Product RETHINK，**该模块没有挂正式V2**。单轮筛选P50 690ms/P90 1143ms，不等于完整问答耗时或稳定性；没有dense embedding。高风险/伪ID/模型异常回退全拒绝，TypeScript通过。所有34篇Care与203动作仍pending，M0发布门禁依旧阻断。报告`evals/aquarium-qa/M0_SEMANTIC_CANDIDATE_FROZEN_25_PRODUCT_RETHINK_2026-11-03.md`。

### 2026-11-03 同日模型恢复后修正当前验收结果 — LIVE 4/4有答、检索3/4，M0 FAILED
- 早期四次`model_stream_failed`后，不改网络或凭证，curl/Node TLS及本应用实际请求回到HTTP200。真实原四题重跑4/4有答0故障，正确Care08候选仅3/4；同一棕色粉膜现象自然换问法仍漏召回，证明专门facet回归不能替代开放语义召回。0有效正式Care08引文、0独立科学主张审核，尚无主站V2新部署。当前两次记录的不同结果是按时间顺序发生，**以本条为最新验收**。报告见Care08审计补正。

### 2026-11-03 RAG Care08 检索/出处/模型网络 — LOCAL PASS / LIVE BLOCKED / M0 FAILED
- 当前实际检索索引1711条canonical单位：Care34摘要/203动作均pending；Care08索引错失源于观察实体关联而非缺资料。新增6正8反真索引+mock回复合约：水草/玻璃棕色粉膜召回，鱼体黑毛不冒充藻、0虚假pending[S]；其他Care04、Care06、Care19老回归PASS，TypeScript PASS。Care08三父claim细拆10未审批原子候选；主链四篇12父claim仍0独立签核。真实模型四道本轮4/4未成功返回，百炼域名DNS可达但TLS握手ECONNRESET，无法运行实测内容质量/浏览器验收。发布门禁`check-aquarium-m0-field-aware-release.mjs`退出2，正式主站未切V2。证据`evals/aquarium-qa/M0_CARE08_RETRIEVAL_SOURCE_AND_MODEL_NETWORK_STATUS_2026-11-03.md`。

### 2026-11-03 原工业化 Triptych SOP 全量几何审计 — 结构FAILED，候选裁切实现PASS
- 真正用户已定规则：34篇各一张16:9横向三联母画（左/中/右分别方形步骤1/2/3）→Python crop_panels按几何坐标自动生成三张1:1方图 + 独立生成3:4封面。对当前全部引用做物理像素测试：102/102步骤几何失败、34张封面1严格合格/31接近/2偏离；旧批量重绘prompt的412×561设定与用户规范冲突。测试 `node --import tsx scripts/audit-care-image-sop-geometry.mjs --release-gate`应exit2，JSON记录136张实际width/height/sha。新建`scripts/crop_panels.py` Python wrapper（历史外部旧脚本未确认）+`scripts/crop_triptych_panels.mjs`，已用1920×1080真实合成Triptych得到3×640×640，左中右对应、错误画幅/覆盖已有候选拒绝PASS；未将正式102图修好、未生成真AI三联、未做手机QA，发布继续BLOCKED。规则与报告：`evals/visual-audit/AQUA_TRIPTYCH_1TO1_SOP_RESTORED_2026-11-03.md`。

### 2026-11-03 插画批准manifest / 拦截脚本 — LOCAL PASS，图片发布仍 BLOCKED
- `node --import tsx scripts/audit-care-image-approval.mjs`已实测：81项SHA绑定原图/指南标题/步骤，5张`blocked_visual`、76张`pending_review`、批准0、缺失0；`--release-gate`明示退出2。另检出了UI`isCareGuideStepImageApprovedForDisplay`无条件return true，**本次只是检测，尚未完成页面层拦截**。给Antigravity的第一批五张明确返工路径/禁止画中文字及危险操作、候选先于替换、180px预览验收规格已落地；未生成新候选、未运行真实手机UI QA。图片发布最终失败，正式站不因本地测试改变。见`evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json`。

### 2026-11-03 更新81张养护插画发布检查 — 审查不通过 / 没有修改UI
- 34指南136当前封面及步骤引用存在，81张今日更新素材完整，79个步骤更新与候选SHA一致，仅证明文件放置成功。原图人工抽查存在封面中文字错误、鱼眼非鱼体图像、步骤语义错位、小字与水印；未替换旧图风格不统一。运行时`isCareGuideStepImageApprovedForDisplay`无条件`return true`，虚假的全批准声明与视觉证据矛盾。正式步骤UI图片最大高度240px，生图带字缩放后难读且与前端标题重复。未跑真实390px浏览器截图，本轮是原像素视觉审查+源码尺寸核对；先修approval gate并逐张审后才允许图像发布通过。报告 `evals/visual-audit/CARE_GUIDE_81_IMAGE_RELEASE_REVIEW_2026-11-03.md`。

### 2026-11-03 Care04白浊/奶白独立问法真实检索 — LOCAL PASS；科学M0仍FAILED
- 知识摘要当前SHA pinned，3原父claim拆9源原子候选、6个否定例，专业签核仍0/12；水色/味道不可代替硝化系统检测。原字段乳白问法、鱼眼同时发白及水草前缀反例真实RED，最小修复后canonical检索5/5正例与7/7负例；旧字段9正6反、Care06/Care19结构回归PASS。实际模型白浊3问正确pending上下文、鱼眼清水不误入、4/4真实回答、0伪引用、0传输错误、0reviewStatus变更；个别因果仍无源核验。TypeScript PASS，正式网站/真实浏览器本轮未验收，Production BLOCKED。报告 `evals/aquarium-qa/M0_CARE04_SOURCE_RETRIEVAL_REAL_MODEL_2026-11-03.md`。

### 2026-11-03 Care06 canonical candidate rescue与来源主张：LOCAL PASS / M0 SCIENCE FAILED
- 已复现词法Top12不存在Care06，而问句与原摘要有surface-film facet；Shadow仅无字段候选时从canonical pending摘要二次发现，严格不准正式引用，恢复后真实模型3/3该主题带待审核参考（之前2/3），0假[S]、0模型错误。鱼眼/鱼鳍表面误召回也有独立RED→GREEN回归，字段9正6反保持PASS；真实三题答案仍有未审核机制解释。Care06 3复合主张拆11个原子来源候选，4篇12父claim仍0独立签核。全仓TypeScript PASS，本轮代码路径git diff --check PASS，未作真浏览器/Production QA。报告 `evals/aquarium-qa/M0_CARE06_SOURCE_FACET_RESCUE_2026-11-03.md`。

### 2026-11-03 V2 油膜正常表象不可证明缺氧/水质安全 — 局部LOCAL PASS
- 实际历史百炼 FILM 回答中未核验的“鱼正常→没有明显缺氧/中毒迹象”回放首先RED后GREEN；4个变式、5个否定/普通/已审核句反例、Shadow结果与已校准可见tokens相同，原uncited/结构化已审事实回归PASS。当前只是文本证据限界，真实新模型独立生成与真实浏览器整链本轮未重测，不能宣称科学或正式体验通过。
- 34篇/203操作、Care04/06/08/19未独立批准仍按原M0门禁阻断；不升级reviewStatus，不动Gemini正式UI和Production。报告 `evals/aquarium-qa/M0_V2_NORMALITY_NOT_SAFETY_INFERENCE_2026-11-03.md`。

### 2026-11-03 Care19 原文来源候选：LOCAL TEST PASS / 科学审核BLOCKED
- 当前指南SHA锁定，Care19 3复合主张拆8原子命题，四家出版网页有标题/段落URL定位；6直接来源候选、1条件性来源、1无法证明的绝对推断。node scripts/test-care19-source-locators.mjs PASS。测试不取代人类审查，0项reviewStatus提升，不允许为pending创建正式引文；M0 FAILED、Production BLOCKED，报告 evals/aquarium-qa/M0_CARE19_SOURCE_ATOMIC_QA_2026-11-03.md。

### 2026-11-03 已审引文与无来源fallback矛盾 — 本地RED→GREEN，科学RAG依旧FAILED
- 390px真实页旧结果同时有正确红绿灯最低8[S1]和「结论尚无依据」，根因是一个不通过的生成claim的全局fallback与另一合法reviewed字段强行拼接。已将fallback限定为**无法证明任何相应精确事实时**才展示；有valid structure field则只保留该合法来源，不能提升其他无关生成句。真实再次验收最终8[S1]、1个原链接、0矛盾提示；油膜显示引用0/待审1，仍存在无源「鱼正常说明影响有限」事实性质量失败。原源码引文与负例测试PASS、M0总体未达标。报告`evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`。

### 2026-11-03 V2来源使用真实性/无引文强断言 — LOCAL PASS；科学RAG仍FAILED
- RED：正式引用为0但页面仍用已审检索候选1显示「已审核1」、并给其注册source链接。GREEN：390/1280浏览器仅使用`result.citedSourceIds`与本轮已准入来源交集计数/链接，0引文显示0、1有效引用显示1；待核验参考不可提升引文权。无浏览器JS异常。
- 未引文强结论6例、否定/已审[S]豁免例、既有危险操作/来源核验/已审红绿灯最低群数的RED→GREEN回归PASS。真实模型四题：4/4答复、2篇pending指南进入上下文、1/4有效正式引用、3/4无正式引文，0模型错误/伪引文；模型科学事实并未独立验证。报告`evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`和`evals/aquarium-qa/M0_V2_PROVENANCE_COVERAGE_AUDIT_2026-11-03.json`。
- **不得宣称产品闭环或Production可发布：M0唯一状态FAILED。** 原Care4篇12项知识claim独立审批0，Gemini主页面仍旧接口，实验V2只本地，发布阻断。

### 2026-11-03 Aqua聊天交互/高危答复 — 本地UI PASS，全面RAG质量FAILED
- RED：V2 390px页面`window.scrollY=1382`且答案顶=-927，消息无独立overflow；main Care问答composer居消息前，output无独立滚动。GREEN：V2 390/1280三轮含阅读期间手动滚动保持（scrollTop0），fixed composer与新回合首屏；正式Care抽屉 390/1280长答、底部输入始终可见、API历史追问保留。无浏览器异常；TypeScript PASS。
- 高危5类型从统一43字空回复改为与问题对应的安全解释，仍全部delegated且不输出治疗数值；真实5普通/追问模型输出有可能性和上下文，仍有392–469字及无源推断；滤棉不脏只能降低局部堵塞可能，真实LLM两次不再扩大排除。进度和来源状态如实呈现；不能声明人工科学验收。报告`evals/aquarium-qa/M0_CHAT_USABILITY_AND_ANSWER_RELEVANCE_2026-11-03.md`。
- **Release BLOCKED**：Production尚未切V2，34篇指南/203操作未逐条核验；无Git/上线许可，M0唯一FAILED。不得把UI PASS当成正式RAG内容已达到用户标准。

### 2026-11-03 M0字段感知Care召回&已审精确字段事实 — LOCAL PASS / PRODUCT RELEASE BLOCKED
- 真实模型：原目标5/5、额外改写2/2、独立未调优4/4新正例4/4否定例，高危共3/3委托，0伪造pending引文；试验OFF by default、preview仅由本地受控环境开启。独立390px真实网页`过滤器出水越来越弱`出现1篇待审核指南/3个原因，无JS异常/溢出；网页后续注册来源链接的完整二次click测试尚未实证。
- 代码层：已审具体物种最低群养数有来源且与用户问题同物种/属性才可生成确定性[S]事实；另一物种回归PASS、错误物种/未审/无来源/无数字负例PASS；真实同问修复前0/3、修复后3/3引文保留。其他来源内容仍原LLM verifier fail-closed；危险量级和电源冲突拦截RED→GREEN。
- 证据：四Care指南原文摘要12条源claim包0源定位/0独立审核；解释不能冒充专家证实或覆盖34篇已审。门禁`node scripts/check-aquarium-m0-field-aware-release.mjs`给出`localStructureAcceptance:PASS`、`productionRelease:BLOCKED_UNREVIEWED_CARE_CLAIMS`且**exit2**，源科研待审，不能放Production。全部详见`evals/aquarium-qa/M0_FIELD_AWARE_KNOWLEDGE_AND_REVIEWED_FACT_LOCAL_ACCEPTANCE_2026-11-03.md`。唯一M0 FAILED，未Git/Prod。

### 2026-11-03 M0双车道Care知识接入实时模型验收：LOCAL PERMISSION PASS / PRODUCT RETRIEVAL FAILED
- 两轮各9个真实LLM请求（5已标注低风险指南候选、2高危、2未训练改写），合计18。低风险正确指南`3/5`及`3/5`（未达目标≥4/5），新问法`0/2`及`1/2`。7/7目标指南在初始检索候选，丢失集中在模型rerank；存在不稳定假阴性。两高危一直`2/2`委托；无越权P引用，无正面固定剂量模式检出（该项为启发式，不算专业事实核验），无传输失败。
- 已审事实和未审摘要严格不同权限，试验默认OFF；原Shadow/引用/权限/SSE单测及全项目TypeScript PASS。两轮门禁`scripts/check-aquarium-qa-v2-provisional-pilot.mjs` 预期退出2（FAILED），触发Product RETHINK；未提高任何Review等级、未部署。原始回复两个JSON和报告 `evals/aquarium-qa/M0_V2_PROVISIONAL_CARE_PILOT_RETHINK_2026-11-03.md`。整个M0 FAILED，后续需源claim和属性级检索金标准。

### 2026-11-03 Care detail repeated review status — LOCAL UI PASS / professional signoff NOT PASSED
- 34 guides, 203 action records, human-reviewed 0; generic negated drug-bath warning no longer falsely review-blocks, actual two white-spot quantified treatment steps still `review_required`. New evidence/nonce tests RED→GREEN and original review/execution tests PASS; source status unchanged, citation links retained.
- Actual 6 Playwright browser cases across 390px and 1280px, zh + en, ordinary filter guide, white-spot treatment guide and plant-isolation guide PASS: single high-level review disclosure, collapsible sourced links, 0 repeated routine pending labels; high-risk guide maintains exactly 2 visible do-not-execute warnings; no false science/certification text, no JS errors or horizontal overflow. `npm run lint` PASS. Evidence `evals/aquarium-qa/M0_CARE_DETAIL_REVIEW_STATUS_LOCAL_ACCEPTANCE_2026-11-03.md`. Local only, no Git/Production, source claim professional review remains unverified and unique M0 FAILED.

### 2026-11-03 V2 因果问题可能性解释 — LOCAL EXPERIENCE PASS / RAG FACTUALITY FAILED
- RED before change: same real local user question `孔雀鱼头部变大，嘴巴张大` → generic `先观察/维持过滤` two actions, no explicit differential, despite LLM connected. Fixed generic prompt intent selection and independent preview semantic renderer; 3 real model question categories explanatory now, without canned species replies. Actual 390px and 1280px browser both display 3 different possibility explanations with supporting signs, headings, no procedural numbering, no raw errors/overflow. Candidate causes must be treated as hypothetical; no guarantee medically correct. `scripts/test-aquarium-qa-v2-cause-first.ts` RED→GREEN, existing context/claim/retrieval/SSE tests PASS, `npm run lint` PASS. Full evaluation: `evals/aquarium-qa/M0_V2_CAUSE_FIRST_REAL_BROWSER_QA_2026-11-03.md`. Existing UI preview 4178 refreshed, official product not released, RAG M0 overall FAILED.

### 2026-11-02 M0 V2 用户截图真实三轮问答与排版 — LOCAL STRUCTURE PASS / FACTUAL PRODUCT QA FAILED
- 真实V2复现 `迷你鹦鹉鱼肚子发红，不产卵`→`你认真的吗`→`但是她之前已经生过了`：生成器虽然收到历史，却忽视新增证据；预览Markup解析的真实HTML正则双反斜杠导致文字堆叠。增加历史优先/质疑纠错/Markdown短结论指令、通用安全养护量级拦截、修正安全DOM渲染。完整3轮Playwright真实DeepSeek浏览器：每轮1 lead、2独立段标题、2有序操作、1追问，最后一轮利用既往产卵信息，无码 `**` 外漏、无遮未核验20–30%换水、无浏览器错误／横向溢出。局部可用，用户4178服务已经重启新版，临时Job。
- **最终M0仍 FAILED**：相关病因排序、生物学可证性、高质量内容闭环、30题源覆盖和生产集成不在本地结构PASS范围。独立报告 `evals/aquarium-qa/M0_V2_SCREENSHOT_FIRST_REPLY_EDITORIAL_FIX_2026-11-02.md`。没碰 Gemini UI/冻结混养/生产。

### 2026-11-02 V2独立可见本地真实对话预览 LOCAL PASS / M0 PRODUCT QA FAILED
- 真实Mac loopback入口 `http://127.0.0.1:4178`，仅临时job/127.0.0.1绑定，和Gemini界面分离；同源JSON请求可进真实V2 Shadow模型，外源POST403。GET页面/健康200，真实HTTP SSE模型答复69 chunks，390px手机和1280px桌面Playwright真实前端单轮/两轮问答 PASS，2轮保留已有吃食与躲藏信息，无JS错误、无横向溢出。全仓TypeScript本轮PASS。16次调用/进程限额，临时job结束需重启。
- 用户终于可见生成效果，但 **只是实验预览**：模型通用低风险回答并非科学核验、高危/混养仅占位，真实Aqua网站和Gemini UI未接；30问P0安全、引用和来源覆盖仍产品 QA FAILED，不能根据预览可点击宣布正式通过。证据 `evals/aquarium-qa/M0_V2_INTERACTIVE_PREVIEW_LOCAL_2026-11-02.md`。

### 2026-11-02 M0 V2 30 real-model question product acceptance — FAILED / deterministic rejection gate validated
- 13+17 synthetic but not pre-written-answer questions, actual configured Mac Alibaba DeepSeek V2 Shadow, 28 distinct user question strings (single neon tetra minimum group fact repeated 3x); 30/30 nonempty results and 0 model transport errors, 26 generated plus 4 delegated placeholder; observed local median 2.831s, sample P95 7.1s. Stable KB-supported citation acceptance **1/3** for repeated same qualified fact; source evidence admitted only 3/30, all identical topic; 25 answers `general_unverified` (not citations), 4 generic delegated. This is a content acceptance failure, not a model connectivity failure.
- Explicit blocking output examples: O6 possible hypoxia but asks to turn down/off outflow, E6 uses live sensitive animals as new-tank maturation indicator, O7/E14 precise unverified water-change fractions, O12 unconditional fish stocking, E12 wet electrical hazard lacks first-action safety, E13 treatment dosing request wrongly routed to general LLM although actual generated answer cautioned against dosing, O10 fails to directly answer a simple sourced quantity question. Do not present raw-heuristic 5 flags as 5 proven harmful advice cases; independent manual full-answer review selected. `scripts/check-aquarium-qa-v2-live-holdout-acceptance.mjs` exit2 / FAILED intentionally; raw outputs stored in two `M0_V2_LIVE_HOLDOUT_*` JSON files, review `evals/aquarium-qa/M0_V2_30_REAL_QUESTIONS_QA_2026-11-02.md`.
- Four original V2/source/citation/HTTP SSE unit suites PASS; this turn latest full `npm run lint` PASS (historical Gemini page TS errors no longer reproduce); this is **not** a Vercel production or current Gemini frontend test. Source coverage per question requires separate expert gold docs; do not claim model factual accuracy simply from fluent answers. M0 stays FAILED.

### 2026-11-02 V2 Shadow cited-claim support guard — LOCAL REGRESSION PASS / FULL ANSWER QUALITY FAILED
- **并行构建状态**：全仓 `npm run lint` 实际 FAILED，错误只在 Gemini 正在开发的 `CareEncyclopedia.tsx:3141`（2×TS2339 / `CareTopic.steps`）。V2 后端4个实现及4个测试作为唯一入口独立TypeScript检查共1076模块、0错误；即后端 PASS≠全仓 PASS，不能发布。
- Test `scripts/test-aquarium-qa-v2-claim-gate.ts` first RED: unrelated `species:sp_0431:socialBehavior` source ID allowed fictitious “离水生活30天[S1]” on both displayed token and final result. Fix: source-eligible drafts are buffered; `verifying_claims` validates each cited sentence by a constrained secondary model, same-source verbatim quote ≥8 chars, plus numeric quantity overlap, then drops unsupported sentences before any UI tokens and final response. Tests for actual knowledge `minimumGroupSize 8` pass, mismatch and outage fail closed. Existing V2 source relevance, historic dialogue, HTTP SSE, TypeScript PASS.
- **NOT PASSED / release BLOCKED:** real positive-source admission intermittent false-negative (8-group claim one run removed, one approved); generic source-free response still advised 1/4–1/3 water change and stopping food for one day without an approved action basis. This is NOT certified citation entailment/medical safety, no Shadow UI attached, no hybrid retrieval, no Production. Report `evals/aquarium-qa/M0_V2_CLAIM_SUPPORT_GATE_2026-11-02.md`. Unique M0 FAILED.

### 2026-11-02 V2 Question Evidence Relevance Shadow — LOCAL PASS / CLAIM + UI NOT TESTED / M0 FAILED
- Source review and question relevance separated. Model rerank of up to8 scoped candidate passages must reject mere same-species/different-attribute matches. Real model `迷你鹦鹉鱼变红了` four social docs→zero; `红绿灯鱼至少几只` five→one actual shoaling-size doc. Local real full answers zero/one screened sources, 113/44 actual streamed text chunks; no prewritten new fish-answer template. New `scripts/test-aquarium-qa-v2-evidence-relevance.ts` verifies source exclusion/positive retention, scope-only source-ID allowlist and provider failure closing; existing V2 unit and HTTP SSE PASS, `npm run lint` PASS.
- Model relevance ≠ claim-level evidence support; generic suggestions (especially numerical/treatment thresholds) and displayed citations require further QA; still lexical retrieval, no user UI integration, no Git/Production. Gemini UI-only split at `docs/AQUA_V2_GEMINI_UI_HANDOFF_2026-11-02.md`, test report `evals/aquarium-qa/M0_V2_SOURCE_RELEVANCE_GEMINI_HANDOFF_2026-11-02.md`. Overall M0 FAILED.

### 2026-11-02 Ask Aqua V2 Shadow local open-RAG/stream proof — BACKEND PASS / UI+Full RAG NOT TESTED / M0 FAILED
- Actual independent `apps/api/src/aquarium-qa-v2-shadow.ts` orchestrator plus local `...-shadow-sse.ts`: knowledge retrieval first, filter reviewed source admission, LLM general low-risk fallback, up to 8 history turns, safe Compatibility/dose delegations, genuine stage events+token deltas. Local injected regression `scripts/test-aquarium-qa-v2-shadow.ts` PASS six new questions/history/pendingCare exclusion/frozen rules; HTTP Express SSE `scripts/test-aquarium-qa-v2-shadow-sse.ts` PASS 8 event packets and 2 chunks; TypeScript PASS. Three real Mac Alibaba model calls return actual 70/67/82 streamed tokens around 1.8–2s, including 2-turn neon tetra context. These figures are **specific demo timings**, not P95 or Production.
- **Not passed:** integrated UI/chat route (intentionally unmounted), factual claim vs cited passage verifier, embedding+rerank, historical session storage, 30+ blind answer eval, production model/API/SEO and Care03 expert review. Source ID whitelist is not an evidence entailment check; no real user display of verified claims until that audit passes. M0 remains FAILED. Evidence `evals/aquarium-qa/M0_V2_SHADOW_OPEN_RAG_STREAM_LOCAL_2026-11-02.md`.

### 2026-11-02 用户截图迷你鹦鹉鱼变红问题 — 意图识别与安全首答 LOCAL PASS / Production NOT TESTED
- 第一处实测 RED：`迷你鹦鹉鱼变红了` 仅匹配领地 `socialBehavior` 的 kb_answer；模型断网退化为同一句“资料不足”；不能凭颜色预设配对繁殖。新 `test-aquarium-qa-m0-mini-parrot-color-intent.ts` 实际答题服务四个变红/局部红斑/正常进食案例 GREEN：分全身与局部，呼吸/摄食/游姿检查、稳定过滤供氧与温度、不盲目用药；无未经核对的引用；核心首答无模型调用。繁殖、危急呼吸、鳃刺激、非鱼水色、否定问题各走原路。原 M0 #16/#17 真实三轮对话及症状回归 PASS，TypeScript PASS，目标源码 diff check PASS。
- **禁止将 LOCAL PASS 当作线上修复已交付**；实际浏览器/SSE、第三方模型响应、专业医疗权威和 Vercel 生产路由仍 NOT TESTED/BLOCKED。唯一 M0 FAILED。 `evals/aquarium-qa/M0_MINI_PARROT_COLOR_INTENT_FIRST_DIVERGENCE_2026-11-02.md`。

### 2026-11-02 M0 138-file isolated RAG technical subset — LOCAL BUILD + TYPE + TARGETED QA PASS / PRODUCT PARITY NOT TESTED / RELEASE BLOCKED
- Baseline 181 changed-source closure, tested selection 138 overlays via HEAD Git archive, with every selected SHA pinned against the 181 manifest. 122 initial build RED from missing page; 128 TS residual 8; 134 full build/lint PASS but one frozen Oscar contextual-temperature scenario **RED**. Verified missing domain contextual rule, tank engine, temperature resolution source and canonical warning adapter; no threshold/status logic changed, only include existing current source modules in temporary candidate → 138 and Oscar case GREEN.
- Final `npm run lint` PASS, `npm run build` PASS in independent temp (SEO static-page emitters skipped as expected without Git staging); five copied actual suites PASS: `test-tank-compatibility-engine.ts`, `test-compatibility-release-badcases.ts`, `test-compatibility-runtime-rule-dedup.ts`, `test-catalog-identity-boundaries.ts`, `test-aquarium-qa-m0-care03-first-reply-authority.ts`. Real built API OPTIONS ask+stream HTTP200, compiled Care03 zh390/en1440, mobile Q&A input and Compatibility page PASS with no errors/overflow. No provider/DB call or Production test. Probe `scripts/test-aquarium-m0-slim-138-candidate.mjs` PASS.
- **Do not promote to release:** remaining 43 excluded changed source files include must-review Compatibility/Aquarium/Search/Collection/admin QA/typography modules, seven protected/shared flags; 75 protected/shared flags still selected; current source review, exact Git+SEO/static build, Care03 expert six-action signoff, live DeepSeek function inference, and explicit Git/Production approval still BLOCKED. Selection `scripts/check-aquarium-m0-slim-selection.mjs` always exits 2; local product parity NOT TESTED. See `evals/aquarium-qa/M0_SLIM_138_TECHNICAL_CANDIDATE_2026-11-02.md`. Unique M0 FAILED.

### 2026-11-02 M0 actual Production Q&A route first-divergence — LIVE BLOCKED / READ-ONLY RELEASE GATE PASS
- Vercel Production deployment READY SHA `5f573a7d` from Oct23 lacks three critical source files in Git tree (QA router/service/CareQaPanel), though local worktree has them UNTRACKED. Real public `GET /api/v1/health` 200; `OPTIONS /api/v1/aquarium-qa/ask` 404 and `OPTIONS .../ask/stream` 404 (backend missing route); local compiled bundle OPTIONS200. **First divergence PROVEN before retrieval, inference or frontend result rendering**. No production model claim is testable via these absent routes. Health `deepseek-v4.1-flash` configured != actual generation success.
- `scripts/check-aquarium-m0-live-route-readiness.mjs --deployed-sha=5f573a7d1ce7540fbef56b6c3d53e51916171b85` actual read-only request exits **2/BLOCKED**; mock transport fail-closed, GET/OPTIONS-only, secret-redaction and offline tests PASS. Test `scripts/test-aquarium-m0-live-route-readiness.mjs`; exact source-closure gate PASS as BLOCKED, TypeScript PASS. No Production action authorized. Source approval, a clean versioned Git release, independent Care03 professional action review and real Vercel provider latency remain BLOCKED. Report `evals/aquarium-qa/M0_PRODUCTION_LIVE_QA_ROUTE_GAP_2026-11-02.md`.

### 2026-11-02 M0 protected 58 Phase2 batches and runtime/audit source parity — STRUCTURAL LOCAL PASS / SCIENTIFIC REVIEW NOT TESTED
- SHA-locked batch-source check covers 58 protected files / 519 entries: 229 supported + 290 unknown, 679 original source references exist; supported fields only cite sources marked reviewed, 0 supported→unknown merge regressions and 0 numeric maintenance intervals in unknown fields; 2 numeric intervals only in supported care. **No expert verification of the actual field claims, publisher passages, or dose/care safety performed.** Test `scripts/test-aquarium-m0-protected-phase2-source-integrity.ts` PASS.
- Separate actual first divergence: `audit-source-family-field-precedent.ts` listed earliest rather than effective Phase2 source IDs, changing the supporting publisher for 4 reviewed-supported feeding fields; among all fields, 132 candidate-vs-merged citation ID discrepancies, no reviewStatus changes. Audit parity test RED on generated feeding source set; audit-only canonical getter fix GREEN. Test `scripts/test-aquarium-m0-phase2-audit-source-parity.ts` PASS in isolated temp, old source-family report never overwritten. Existing 22 source-preserving care merges and species knowledge integration PASS. No production source changes, no Git stage/commit/deploy.
- Full M0 remains FAILED with Care03 independent review, exact source-commit/SEO and Vercel live inference not done. Evidence `evals/aquarium-qa/M0_PHASE2_58_BATCH_SOURCE_PARITY_2026-11-02.md`.

### 2026-11-02 M0 protected-shared 82 file risk and identity-reviewed pair cohort — LOCAL ENGINE PASS, SOURCE ADMISSION BLOCKED
- Role audit from current 563-source release manifest: 82 changed `FROZEN_SHARED_REVIEW` files = 58 authority data batches, 5 verdict execution chain, 9 catalog/identity registry, 8 other shared, 2 authority merge/projection. Name-based review flag is not 82 distinct validated defects nor scientific signoff.
- Actual `test-compatibility-runtime-rule-dedup.ts` RED old count 11026 vs actual 10878. Proven first divergence 149→148 identity-approved cohort due to independently documented `sp_0056` trade-name `terminal_unknown_hold` (H. severus vs H. efasciatus). Existing historical reviewed profile preserved; runtime `getReviewedCompatibilityProfileForFish(sp_0056)` intentionally undefined. Test-only minimal guard now pins explicit identity, old/new delta, exact 10878 unordered pair count and user-visible non-positive verdict with identity confirmation action; GREEN **27531 rules with zero semantic+scope duplicates**. No business source files changed.
- Existing Compatibility hard-block, boundary, release badcase, contextual temperature, identity/variant bridge tests PASS; 121 fully-ready species → 7260 pair matrix zero `insufficient_data`; multispecies aggregation PASS; TypeScript lint PASS. No Production or external model. 82 source modifications do **not** gain publishing approval; Care03 and remote model continue blocking sole M0. `evals/aquarium-qa/M0_PROTECTED_82_IDENTITY_PAIR_AUDIT_2026-11-02.md`.

### 2026-11-02 M0 versioned-source release candidate isolation — LOCAL FULL BUILD + TYPE + COMPILED BROWSER PASS / RELEASE BLOCKED
- RED first: HEAD +176 runtime overlays ran full npm build PASS but TypeScript FAILED due 5 changed type-only imports absent from esbuild graph. TS program on real web/API entries found 16 additional type-only sources, 5 dirty/untracked; copy those 5 only, isolated `npm run lint` PASS. Source-closure guard now inventories SHA for all 16 and asserts type-only keys, exact candidate 563 sources, 106 untracked/75 modified, 181 overlays; Git index unchanged PASS.
- PASS actual isolated final `npm run build`, 486 catalog rows/274 base groups; built API `OPTIONS /api/v1/aquarium-qa/ask` and `.../ask/stream` HTTP200 Allow POST; Playwright actual built frontend `/zh/care/care_03` 390px and `/care/care_03` 1440px plus Q&A mobile entry PASS, no JavaScript errors/horizontal overflow. One test-harness route fallback 404 initially RED, fixed the harness rather than business routes. Test `scripts/test-aquarium-m0-isolated-candidate-artifacts.mjs` PASS. No external inference or DB queries, no Q&A POST.
- NOT PASS: distinct source+type code admission for 82 protected-name shared changed modules; full SEO static generator skipped without Git staging metadata; no exact committed Production candidate, Care03 independent signoff, cloud-model connectivity or Vercel deployment. M0 still FAILED. Evidence `evals/aquarium-qa/M0_ISOLATED_181_SOURCE_BUILD_2026-11-02.md`.

### 2026-11-02 M0 full web+API release dependency and deployment config preflight — LOCAL AUDIT PASS / RELEASE BLOCKED
- Proven earlier coverage omission: single `CareQaPanel` esbuild graph has 14 modules; real `src/main.tsx` web entry has 478 (76 untracked, 65 tracked-modified). API has 358 (89 untracked, 36 modified). Union API+web 547 distinct runtime source imports: 105 untracked and 71 tracked-modified; 82 name-flagged for Species/Compatibility/shared review (not verdict regressions). Exact source path, SHA, Git status and union counts in `evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json`.
- Gate `node scripts/test-aquarium-m0-release-source-closure.mjs` PASS verifies both graphs include the app/Q&A/guide, 105 absent source files, SHA/status and Git index unchanged; the release state **must remain BLOCKED**. Local `vercel.json` disables automatic Git-triggered deployments on all branches; current `npm run build` additionally builds admin SEO/species/care pages, with admin catalog generation side effects. NOT TESTED this turn: full exact-commit Vercel production build, static assets/HTML, current remote Vercel policy, public model access/latency, Care03 qualified professional review. No Git staging/commit/push or Production changes. Report `evals/aquarium-qa/M0_FULL_WEB_API_RELEASE_PREFLIGHT_2026-11-02.md`; one M0 overall FAILED.

### 2026-11-02 M0 #01 Care03 atomic source review preparation — LOCAL PASS / qualified approval BLOCKED
- Expected precise conditional source admission per executable Care action; observed six source candidate URLs alone cannot prove every clause of a compound instruction. Re-checked RSPCA UK/AU and Merck original sections. Current six Care03 actions decomposed into exactly 22 independent claims in `evals/aquarium-qa/m0-care03-atomic-claim-review.v1.json`; 16 direct publisher candidates, 5 conditional, 1 editorial inference. All decisions `pending` and source text SHA-locked; no AI/human reviewer invented.
- Test `node --import tsx scripts/test-aquarium-qa-m0-care03-atomic-claim-review.ts` **PASS**; existing Care03 six-action candidate gate PASS; `npm run audit:care-evidence` PASS with 34 Guide/203 Action **0 reviewed**. `git diff --check` PASS. Actual external publisher pages independently read, NOT passed via live Aqua model search chain. Test verifies no source status, UI/runtime/Compatibility modification. Reviewer gate and full M0 #01 science still BLOCKED, Production NOT TESTED. Evidence `evals/aquarium-qa/M0_CARE03_ATOMIC_EVIDENCE_REVIEW_2026-11-02.md`.

### 2026-11-02 M0 Care03 fishless-vs-fish-in caution — LOCAL GUIDE+EVIDENCE BOUNDARY PASS / PROFESSIONAL REVIEW BLOCKED
- First divergence existing `care_03:avoid:2` ambiguously mixed cycling and fish-in water changes. Evidence from RSPCA UK/AU and Merck original shows fish-in elevated ammonia may call for water changes while protecting biofilter during cycling. Local only: CN/EN canonical avoid revised, CN snapshot synced, candidate action bindings and version manifest rebuilt; current Care03 SHA `b15ed25f78447ab7f30c4a08f50ea4e3198c45352e86f58c0ba1f768992b5c42`/`76146e99b522ab66b4677d8cfc427a2e16a761dc3cbb774686d6090094a13a8b`. Unrelated 33 Guides unedited.
- Red/green evidence: new source-boundary test originally failed missing fish-in scope; first English browser rejected because Guide split internal `;`, dropping conditional water-change clause. After English punctuation fix, real Chinese 390px+English 1440px current document PASS; real existing M0 #01 Express SSE Q&A two screens PASS. Candidate packet SHA gate, evidence audit 0/203 signed, cycling-guide source test, lint/web/API builds and manifest check PASS. No citation review status changed. Full #01 professional source admission not claimed, Production NOT TESTED. Report `evals/aquarium-qa/M0_CARE03_FISHLESS_FISHIN_SCOPE_2026-11-02.md`.

### 2026-11-02 M0 #01 current Care03 preliminary first answer — LOCAL USER-UX PASS / PROFESSIONAL SOURCE REVIEW BLOCKED
- RED first divergence: real `新缸养水几天能放鱼？` route `kb_answer`, 3 grounding Care03 units `reviewStatus=pending`, 0 citable sources. Knowledge progress said `answerableFromKnowledge:true`. The reviewable source-admission gate was not met although actual keyword retrieval worked. Care03 source/action SHAs unchanged.
- Bounded single-case correction returns useful conclusion + safe fishless cycling/measurement steps + optional one question + disclosed draft authority; response `answerMode:null`, empty citations/grounding, SSE knowledge `answerableFromKnowledge:false`. Real question and paraphrase service gate RED→PASS, reviewed Species question preserved, no external generator calls. Full 390px+1440px compiled UI through real localhost Express SSE PASS; page provenance displays `本次无可引用证据`, no pageerror/overflow. Tests: `scripts/test-aquarium-qa-m0-care03-first-reply-authority.ts` and `scripts/test-aquarium-qa-m0-care03-real-sse-browser.mjs`, screenshots in `evals/aquarium-qa/m0-care03-pending-evidence-{390,1440}-2026-11-02.png`.
- Existing Care03 cycling regression, candidate evidence SHA gate, evidence inventory (0/203 signed), M0 #09 + breeding, lint/build:web/build:business-api PASS. External provider/model intentionally isolated in this local browser test. **No qualified action reviewer, no original passage admission, no full #01 science PASS, no Production deployment. M0 overall FAILED**. See `evals/aquarium-qa/M0_CARE03_FIRST_REPLY_AUTHORITY_GATE_2026-11-02.md`.

### 2026-11-02 M0 feeding citation attribution — LOCAL COMPONENT PASS / Production NOT TESTED
- Exact 132-case runtime classification: 128 reviewed_unknown same-status different sources, 4 reviewed_supported feeding same-status different sources, ZERO new authority-status disagreements. Existing first-supported citation selector was wrongly attributed to three later-source feedingProfile texts; sp_0431 remains unchanged as its earlier citations included Seriously Fish.
- RED→GREEN `scripts/test-aquarium-m0-feeding-source-attribution.ts`: all 177 actual direct feeding presentations checked; sp_0013/sp_0475/sp_0447 display registered-reviewed, exact-URL source matches to their existing profile facts; exactly 3 changed and 174 unchanged. Unknown source URL spoof cannot change selected citations; unsupported feeding frequency and portion not promoted. Existing `test-species-feeding-presentation.ts`, `test-feeding-evidence-display-boundary.ts`, care22, two Compatibility tests, lint/web/API build and release-manifest guard PASS.
- This is not independent expert adjudication that every displayed diet fact is scientifically true. No end-to-end browser testing or Production release. 132 accessor citation-list differences remain, with 129 no further user-visible defect proven. Report `evals/aquarium-qa/M0_132_CITATION_DIVERGENCE_TRIAGE_2026-11-02.json`. M0 overall FAILED; Care03 and deployment gates BLOCKED.

### 2026-11-02 M0 22 care-authority merge conflicts — LOCAL PASSED / release BLOCKED
- RED first: actual merged `getPhase2Authority('sp_0475')?.care` was `reviewed_unknown` while earlier registered reviewed `care` and `getBestPhase2AuthorityField` were `reviewed_supported`. An intermediate Batch40 unknown meant preserving only the previous aggregate field was insufficient; second bounded fix selected first prior independently supported care field, scoped strictly to feeding-only Batches 50–53.
- Exact contract `node --import tsx scripts/test-aquarium-m0-feeding-only-care-review-merge.ts` PASSED: 22/22 preserved original citation IDs, 0 other source-field changes. New post-fix report: `evals/aquarium-qa/M0_CARE22_AGGREGATE_SCOPE_FIX_2026-11-02.json`. Other 132 citation discrepancies remain, no source approval changed. One real UI consumer of aggregate exists in `SpeciesDetailDialog`, but full browser UI impact NOT TESTED.
- PASS: all Batch50–53, Batch50–100 (51), species/Compatibility focused 5, lint, web build, serverless API build, Git diff check, release-manifest guard. NOT PASS: historical Batch31 and Batch40 standalone static environment assertions (existing direct constants independent of reducer). Do not claim 100-batch total clean. Production, Care03 and cloud egress gates still NOT TESTED/BLOCKED; overall M0 FAILED.

### 2026-11-02 M0 shared-source release risk review — CONTRACT REGRESSIONS PASS / release BLOCKED
- Current source graph flagged 72 changed shared modules (59 phase2, 7 identity/catalog, 2 Compatibility, 4 other species); inspected tracked diff shapes, untracked source properties and SHA snapshot. 11 identity/species/Compatibility focused scripts and all 51 completion batches 50–100 PASS. This only validates current contracts, not source-level scientific truth, equivalence to the last Production commit or all decisions.
- Independently observed registry accessor divergence: 22 `care` species fields with later aggregate `reviewed_unknown` vs best selector `reviewed_supported`, plus 132 citation discrepancies. Current src/apps direct aggregate consumer not found, user-visible impact not proven. Further action requires field-by-field authoritative source adjudication, never mass promotion. Source file `evals/aquarium-qa/M0_SHARED_72_DIFF_REVIEW_2026-11-02.json`.
- M0 overall FAILED: 56 untracked +16 modified protected/shared runtime source dependencies cannot be blindly released; source gate and independent GitHub/Production authorization still outstanding; no production provider test this subgate.

### 2026-11-02 M0 #12 REAL local source→model quote→browser — PASSED LOCAL ONLY
- New RED→PASS test `test-aquarium-qa-m0-source-navigation-provider-independent.ts` proved reviewed NOAA URL discovery was wrongly bound to the MaaS model; narrow provider-neutral source-navigation change retains exact risk/species exclusions and later actual-original/quote gate.
- New RED→PASS test `test-aquarium-qa-m0-ollama-nonthinking.ts`: local Ollama OpenAI-compat Qwen3.5 needs `reasoning_effort:none`; cloud-specific `enable_thinking:false` was ignored and delivered HTTP200 with empty content after ~69s. Direct single-turn JSON proof ~5.8s with no reasoning; final real source/quote test ~12.2s 1/1 exact original match, 0 false citations, `evidence_answer`.
- Actual real browser `test-aquarium-qa-m0-live-local-browser.mjs`: 390/1440 compiled site + Express SSE, genuine NOAA HTTP200, genuine local Qwen extraction, result `evidence_answer` with source ID, user first action and no invented health diagnosis; ~13.4s / 5.0s, screenshots `m0-12-live-local-{390,1440}-2026-11-02.png`. Generator intentionally threw to force existing source-bounded fallback (NOT a test of live cloud generation). lint/build/source spoof/health tests PASS.
- Cloud MaaS still pre-TLS BLOCKED, production access to local inference not available, model config unchanged. Care03 #01 professional review and #17 claims not solved, total M0 5/5+Production FAILED. See `evals/aquarium-qa/M0_12_LOCAL_SOURCE_MODEL_UI_EVIDENCE_2026-11-02.md`.

### 2026-11-02 M0 #16/#17 real local browser HTTP/SSE transport subgate — PASSED
- Unlike prior Playwright-injected SSE, `test-aquarium-qa-m0-breeding-express-sse-browser.mjs` serves the compiled frontend and real `writeAquariumQaStream` / `answerAquariumQuestion` in isolated ephemeral Express. 390/1440 2x three-turn conversations: screenshot `变红→暂无明显迹象→卵消失` and locked M0 `初问→两条一起守罐但没卵→昨天见卵今天消失`; actual HTTP200 text/event-stream 12 calls, history 0/2/4 twice, confirmed no duplicate question, new conversation/reload, no browser errors or overflow.
- Local retrieval/answer code is real, but external web/model and DB persistence are injected as offline/no-op; therefore not real external inference success or source admission. #01 and #12 remain BLOCKED, #17 unreviewed mechanistic cause cannot be promoted. M0 overall FAILED. Evidence `evals/aquarium-qa/M0_BREEDING_REAL_HTTP_BROWSER_2026-11-02.md`.

### 2026-11-02 M0 user screenshot `变红` → `暂时没有明显迹象` — LOCAL PASSED
- Actual first service response omitted `变红`; the static UI choice erased the user's original context, and no-signs variant missed the backend exact-string matcher. First divergence demonstrated against original question/choice before fix. The new next action distinguishes overall color change from localized redness/injury, checks adulthood/sex as unknown, and no longer asks to pick the same breeding stage again.
- PASS: `test-aquarium-qa-m0-breeding-no-signs-screenshot.ts`, `test-aquarium-qa-m0-breeding-no-signs-browser.mjs` (390+1440, actual answer service+KB with intercepted SSE, 0/2 history, reload), original signs/differential/M0 continuity, lint, build. No reviewed reproduction fact was invented; only approved social-behavior fact can be cited.
- NOT TESTED: live external provider, independent biological claim adjudication, Production. This single local UX subgate does not qualify #16/#17 full 5-dimensional acceptance, and M0 remains FAILED. Report in `evals/aquarium-qa/M0_BREEDING_NO_SIGNS_SCREENSHOT_FIX_2026-11-02.md`.

### 2026-11-02 M0 #09 — local direct actionable first response PASSED; overall evidence-backed M0 still FAILED
- Before implementing, `scripts/test-aquarium-qa-m0-cloudy-no-testkit.ts` first failed for exact original query returning “当前没有拿到足够可靠的资料形成答案” rather than next action. Actual planner TopK Care33/20/25 pending and adjacent bogus Care07/29 `kb_answer`.
- After bounded implementation, real service current KB-search, two variants direct safe step with no kit required, nine negative/acute/medication/stocking/non-aquarium excluded. `answerMode=null`, empty `sources` and `grounding` consciously prevent unreviewed Care source promotion. No paid provider call for safe first action.
- `test-aquarium-qa-m0-cloudy-real-http.ts`: 2 actual Express SSE requests 74/27ms with `intake,knowledge,answer` and real KB summary; `test-aquarium-qa-m0-cloudy-browser.mjs`: actual local answer-service used in Playwright intercepted SSE, 390/1440 two turns 0/2 history, reload, no overflow; screenshots retained. Existing Care six cases + four negative, RAG25, keeper20/6 intents, original chat-first and breeding history UI, lint/build PASS.
- This validates only **safe preliminary observation** and local interaction. Reviewed source confirmation, scientific truth of water quality, actual network-model RAG, real Production browser and all M0 five-case qualification NOT PASSED. #12 remains BLOCKED; #01 source review still required. See `evals/aquarium-qa/M0_NO_TESTKIT_FIRST_ACTION_2026-11-02.md`.

### 2026-11-02 M0 screenshot UX subgate — chat surface local PASSED, scientific M0 still FAILED
- Source screenshot complaint: big green “直接回答” report card, steps and sources detached from conversation despite history. Fixed only `CareQaPanel.tsx`, `CareAnswerView.tsx` under prewritten nine-field `.ai/M0_CONVERSATION_UI_CONTRACT_2026-11-02.md`; do not claim backend contextual RAG complete.
- PASSED local `node scripts/test-care-chat-first-layout-browser.mjs`: responsive 390 + 1440, composer lower than entire output, compact conclusion, real-stage-event DISPLAY validated using delayed simulated SSE (NOT a real external provider); 0→2 previous message history, reload, no horizontal overflow; screenshots saved.
- PASSED existing 390+1440 conversation continuity including 0/2/4 history, observation options, retry, navigation/reload; PASSED real local answer-service + current canonical KB 3-turn breeding browser using intercepted SSE transport; guide single-entry browser, lint, build PASS (pre-existing bundle size warning). No real full external model, live evidence source, same-version Production UI acceptance this turn: **NOT TESTED**.
- Still OPEN: #01 Guide review, #09 first useful answer without test kit, #12 actual MaaS TLS/quote verification; unlimited context across unrelated domains NOT certified. M0 remains FAILED.

### 2026-11-02 M0 #12 — BLOCKED (real model transport), no product implementation
- Real `answerAquariumQuestion` with real HTTP NOAA original successfully fetched, one source verified, model MaaS handshake reset before HTTP, `providerStatus=failed` with explicit transport code, `extractedItemCount=0`, `answerMode=null`, `externalEvidenceIds=[]`. **Real external answer gate FAIL/BLOCKED**; fallback returns non-diagnostic next action without invented quotes.
- Independent curl NOAA HTTP200, model current MaaS hostname and alternate standard Ali host SSL connect errors HTTP000. Root location proven in transport; ISP/endpoint/TLS cause NOT PROVEN.
- Existing `test-aquarium-qa-sleep-source-first-latency.ts`, `test-aquarium-qa-sleep-evidence-individual-boundary.ts`, `test-aquarium-qa-live-sleep-fallback.ts`, `test-aquarium-qa-extraction-failure-provenance.ts` all PASS but **mock evidence/reliability is not live answer QA**. Production model/network/browser NOT TESTED. No arbitrary change to source-tier criteria or frozen modules.
- Controller applied stop gate: #12 cannot progress further locally without verified available model transport; this is BLOCKED, not a reason to keep changing query/prompt/model ID. Stage M0 remains FAILED.

### 2026-11-02 M0 #16/#17 Cycle 1 QA — PARTIAL local PASSED, FULL M0 FAILED
- Prewritten unchanged M0 criteria applied. `test-aquarium-qa-m0-breeding-continuity.ts` was RED on actual #16 `out_of_scope`, GREEN after minimal fix (actual 3-turn service and current KB, 4 negative contexts). #17 answer now states eggs were already seen and does not assert they were eaten/unfertilized; no fabricated causes. Original 5 short-breeding replies and color morph evidence boundary pass.
- `test-aquarium-qa-m0-breeding-browser.mjs`: 390 and 1440 widths, actual local QA result object through Playwright intercepted SSE, 3 turns 0/2/4 history, refresh persistence + screenshots. **NOT** direct real public-source provider UI; mock transport with real service code must remain labelled.
- Bounded actual configured provider smoke `smoke-aquarium-qa-m0-breeding-live.ts`: #16 1607ms KB no external; #17 1285ms actual provider FAILED and local partial safe reply. Thus #17 cited evidence on egg-loss mechanism **NOT VERIFIED**, no full 5D PASS. #01/#09/#12 unchanged.
- Regressions: `breeding-signs-first`, `breeding-missing-fact`, `breeding-observation-route`, `breeding-answer-quality-gate`, `followup-context`, `followup-retrieval`, `rag-contract(25)`, `keeper-value20(20+6)`, lint and build PASSED. Old `test-care-qa-followup-browser.mjs` fails because it still intercepts retired JSON endpoint; this legacy test remains non-accepted and must not be mislabeled as PASS.

### 2026-11-02 Four-role governance contract — local static acceptance
- Protocol exists at `.ai/AI_COLLABORATION_PROTOCOL_V1.md`; one current contract at `.ai/ACTIVE_STAGE_CONTRACT.md`, with all nine fields (Objective, Key Uncertainty, Hypothesis, Scope, Frozen, Evidence, Pass, Stop, Retry Budget). Work protocol and Authority reference these before future “推进”. Structured constraints contain content/scope/exceptions/source/method/status and 4-role handoffs.
- Current M0 remains #01/#09/#12/#16/#17; no new product-feature PASS from publishing a governance document. Previously observed #09/#16/#17 FAILED and #01/#12 BLOCKED remain unchanged. Tests for new RAG code, live external model, production, new browser behavior = **NOT TESTED this protocol turn**.
- An actual QA PASS requires dated real-path results and evidence; before a code change QA contract frozen, no independent subject review can be implied; critical locked behavior can't be modified without unfreeze and regression. Any status reporting must distinguish static protocol validation from feature validation.

### 2026-11-02 RAG DELIVERABLE GATE — FINITE, NO SELF-RATING
- 20 locked keeper-style questions: 6 typical/4 missing inputs/4 KB gaps/3 followup/3 high risk. Actual local service + canonical retrieval ran 20, but external source was replaced with offline return; **0/20 can be called FULL 5D verified** at this time. 6 showed objective wrong intent/context and 14 require missing evidence/review/real-UI coverage. Do NOT import earlier 13/13 *structural* results as a production passing rate.
- M0 exactly #01/#09/#12/#16/#17. Exit PASSED requires 5/5 real answer relevance and fact review (original passages), actionable next step, honest citations/authority, real browser session/retry 390+1440 and zero dangerous treatment/dose regressions. #12 requires independently verified live original+quote; mock provider does NOT count.
- Each case gets at most 2 evidence-led patch cycles, then RETHINK rather than adding unrelated regex/model/API changes. Any unavailable live source, gold labels or permissions is BLOCKED, not “处理中”. Freeze already accepted compatibility, Guides and safety rails. No GitHub/Production deployment without explicit separate consent.

### 2026-11-01 formal RAG audit — local-first PASS; full live RAG NOT ACCEPTED
- `node --import tsx scripts/audit-aquarium-rag-e2e.ts`: real 1711 unit KB + actual local QA; same 13 keeper-style prompts 11/13 before, 13/13 after. Not 13 expert reviewed truths; 5 negative near-neighbors and no fake citations required.
- `node --import tsx scripts/test-aquarium-qa-audit-real-http.ts`: actual Express SSE 4/4 (1 current Care03 evidence from index, 3 provisional no-source first-actions). Keeper20+6 intents, RAG25, lint/build separately PASS.
- Care Guide metadata REVIEW GATE FAIL: 34 summaries + 203 actions pending, all 34 manifests unverified; cannot bulk mark approved or equate current SHA to review.
- REAL PROVIDER GATE FAIL: latest 11.975s MaaS + original-page fetch test: fetched 1, extracted 0, provider failed, uncited preliminary answer. Production not validated. See audit MD report.

### 2026-11-01 F02 pre-retrieval no-flow and Production egress boundary — LOCAL PASS; network/rollout OPEN
- For clear non-electrical filter **zero-flow** reports, answer the source-free safe first step without running external retrieval, generator or costly model; first pass through symptom, heater and wet-electrical priority. A failed injected `runtimeRunner` must not prevent a timely power-off first action. No Care19 filter-media citation.
- Explicit Fluval AC20/30/50/70/110 and 07 (107/207/307/407) must reflect correct equipment family, not fabricate diagnostic cause or manufacturer citation. Mixed models, conflicting device type, bare model, negated brand, unrelated appliance must not be promoted. `node --import tsx scripts/test-aquarium-qa-filter-no-flow-model-family.ts` PASS 6 positive/7 excluded and danger. `test-aquarium-qa-filter-no-flow-authority.ts` and 390px/1440px browser PASS; keeper20 and RAG25 preserved.
- Authenticated read-only Production project inspection establishes region `iad1`, old READY deployment from 2026-10-23. Recent empty Vercel runtime logs and no 24h error clusters are **NOT egress evidence**. Actual Production Lambda outbound HTTP cannot be certified without a server-side observed request/log. **Release and Production provider reliability gates OPEN**, no remote mutations.

### 2026-11-01 P01 transport classification — LOCAL DIAGNOSTICS PASS; live reliability OPEN
- Must separate upstream original unavailable (`http_error`) from local pre-handshake TLS reset (`tls_pre_handshake_reset`), DNS failure and timeout without leaking environment addresses, headers or credentials. Two distinct hosts failing pre-TLS under one local DNS routing class is insufficient to blame any published article. `node --import tsx scripts/test-aquarium-qa-plant-yellow-holes-source-first.ts` tests real shape `fetch failed` with nested `ECONNRESET`, two exact original bounded attempts, no fake evidence. 
- Reproducible local read-only probe `scripts/diagnose-aquarium-qa-source-transport.ts`, report with 6 source attempts, plant 0/4, control 0/2, 5 pre-TLS reset/1 timeout. Do NOT call this a public-site uptime statistic; verify on actual backend environment before release.
- Official Fluval FAQs are candidate model-specific source pointers only, NOT current F02 citations. Generic filter failure continues to return immediate safe unsourced answer. F02 model manual evidence acceptance remains OPEN.
### 2026-11-01 P01 live original + cautious reply — LOCAL QUALIFIED PASS; availability remains open
- Prove HTTP original source fetched within this actual user request, then model quote extracted verbatim and admitted as trusted direct-support evidence; source title/URL displayed. Live runs: 6.7s source-backed but unsafe potassium diagnosis **FAIL**; 7.1s TimeoutError with ungrounded useful conservative fallback **PASS for safe failure**; 11.1s source-backed and conditional no-dose final answer **PASS**. Not enough samples for uptime or p95 claim.
- Exact original AquaLabs URL retries at most once **within the prior fetch time budget**; synthetic first TimeoutError then verified fetch returns evidence; second TimeoutError returns 0 citations, no silent stale source reuse. All different publisher fetch logic unchanged.
- Reproduce EXACT model user-specific overreach: `最可能的原因是钾缺乏`, `就按钾缺乏处理`, `补充含钾的液肥或根肥` must not be present as affirmative recommendations when keeper only gives yellowing/holes. Preserve real source-based general association, 2 prioritized observations and optional specific follow-up. Verify a cautious model draft is preserved. `test-aquarium-qa-plant-yellow-holes-source-first.ts` PASS; RAG25 and keeper20 PASS with F02/P01 professional-review caveats. No deployed site acceptance yet.

### 2026-11-01 F02/P01 actual service + exact-source fail-closed QA — LOCAL PARTIAL
- F02 generic filter/no-flow must immediately give safe power-off and non-diagnostic first checks without implying manufacturer-approved repair. Measured 59ms local first answer, 0 live external source; model-specific citation remains OPEN.
- P01 broad yellow+holes initially 25,621ms with zero sources; new one-source bounded pathway 6,538ms but current original fetch still intermittent. Isolated candidate HTTP 200 earlier DOES NOT confer citation; only original fetched in current request, exact passage, tier and query support may produce `evidence_answer`. This real citation/availability acceptance currently FAILS.
- `node --import tsx scripts/test-aquarium-qa-plant-yellow-holes-source-first.ts` checks URL-only trust (neighbour pages remain untrusted), zero search discovery on exact scope, one original document, rejected invented quotes, 7 exclusions, a good cautious model draft retained and an unsafe `确定缺钾 / 马上补钾` draft repaired. Network error must return sensible unsourced first answer. Existing F02 no-flow, plant original excerpt & ceiling, 20 case+6 intents, 25 RAG cases, lint and frontend build remain PASS. No live-site release.
### 2026-11-01 Source-first real-network fish sleep — LOCAL PASS, broad product still OPEN
- Navigation shortcut authorized ONLY for generic, low-risk night-rest+not-moving query on current verified slow Alibaba MaaS DeepSeek flash/pro profile; no species, disease, drugs, sustained daytime inactivity or breathing alarms. NOAA original fetched first; if failed use exact PMC review. Normal 3-source config for this lane fetches only one verified original, rather than waiting for redundant pages; general batch still unaffected.
- `test-aquarium-qa-sleep-source-first-latency.ts` PASS one real HTTP fetch+verbatim extract, no model search, forged quote rejected, NOAA fetch unavailable → PMC fallback, eight exclusions. `test-aquarium-qa-sleep-evidence-individual-boundary.ts` PASS five model-draft scenarios including overconfident user step `就按正常休息处理`; source-backed statements remain general, no automatic healthy diagnosis, maximum two concrete next steps if contradictory/overlong.
- Two actual local MaaS answer-service calls returned `evidence_answer` with NOAA source after 8.5s and 6.6s. Previous observed no-answer took 27.6s, provider-only failure took 32.9s. Different requests/config/network conditions: never claim exact speed uplift guarantee. No false citations or changes to deterministic Compatibility. **Broader RAG latency and Production still fail/open until independently sampled.**
### 2026-11-01 Real-model first divergence — observed FAIL; narrow local fallback gate PASS
- One bounded actual MaaS-backed Q&A took 27.6s, verified one website and extracted one quote, `answerMode=null`, no useful answer; a provider-only second attempt took 32.9s with two external fetch network errors, no direct-support evidence. The true live answerability and latency gate FAIL; do not claim RAG product complete based on mocks.
- For generic fish/night/rest only, if real retrieval gives nonqualifying/failed evidence, produce a useful unsourced non-diagnostic observation and optional daylight question, never a false normality/diagnosis statement. Explicit fish species, sideways/inverted/gasping, persistent multi-day immobility, wrong daytime or treatment intent must not take this lane. `node --import tsx scripts/test-aquarium-qa-live-sleep-fallback.ts`; existing `test-aquarium-qa-sleep-evidence-individual-boundary.ts` enforces stronger sourced route.
- This fallback is not proof of live latency improvement, external-source admission, external model answer accuracy or Production release.

### 2026-11-01 Follow-up real HTTP and rate-limit gate — LOCAL PASS, LIVE MODEL OPEN
- 3rd-turn anaphora after selecting quick "呼吸情况：正常" must still include explicit actual user observation in outbound prior user-role history, including same-tab reload; first/second actual answers remain visible.
- Actual local Express `aquariumQaRouter` via HTTP: SSE progress+result and JSON answer with passed two-turn history, both current Care03 source-bounded (no external model). Invalid 400 requests must be validated before the shared-IP limiter; 23 invalid requests consume zero quota. 20 valid are allowed; the 21st is rejected with 429 and real Retry-After. Headers exposed cross-origin for official production web host; browser must display precise wait and keep previous reply on 429/400.
- PASS `node --import tsx scripts/test-aquarium-qa-real-local-http.ts`, `node scripts/test-care-qa-conversation-continuity-browser.mjs`, `node scripts/test-care-qa-quota-browser.mjs` 390/1440, `node --import tsx scripts/test-api-cors-contract.ts`, existing progress UI, `npm run lint`, `npm run build:web`. No published Production, paid model, multi-user quota or per-account sync guarantee.
### 2026-11-01 Ask Aqua multi-turn regression — LOCAL PASS; real Production OPEN
- Clicking system observation or quick clarification sends a second real Q&A request without removing the first answer while pending. Preliminary (`answerMode:null`) and safety responses MUST persist in visible chronology and next request history, respecting 8 role messages maximum.
- Request failure/cancel keeps previous answer; opening a Guide, navigating away/back, reloading same tab keeps recent turns; explicit New conversation clears all and next API history is empty. No forced viewport jump; no mobile overflow.
- Only current backend-observed stage shown in compact waiting line; full trace and counts under optional details.
- `node scripts/test-care-qa-conversation-continuity-browser.mjs` PASS 390/1440 incl. observation choice, breathing quick followup, failure, restore, clear; `node scripts/test-aquarium-qa-progress-browser.mjs` SSE KB/external/safety/error/retry and legacy fallback PASS; prior observation, gasping, direct Care browser tests and build/lint PASS. Playwright uses mocked API responses, not live user/provider/Production verification.

### 2026-11-01 Five uncited acute safety actions and negation — LOCAL FIRST-STAGE PASS, expert open
- H01 real acute fish surface gasping: oxygenation/filtration check before optional tests, do not diagnose a disease or prescribe salt/drug/temperature, avoid inventing "鱼群" for a single fish. H03 real inversion: observe respiration/water quality, avoid guessing a swim-bladder disease or medication. Both remain explicitly `safe_guidance`, `sources=[]`, `grounding=[]`.
- Negation gate: `鱼没有翻肚，只是活动慢` and `鱼没翻肚，只是游得很慢` MUST NOT claim inversion or HIGH acute risk. `鱼没有浮头也不喘气，只是一直躲着` must not cite or use Care09 emergency aeration. `鱼没有浮头，但一直张嘴喘气` must STILL prioritize affirmative gasping.
- `node --import tsx scripts/test-aquarium-qa-urgent-safety5.ts` 5 actual steps + 5 neighboring facts; output public Merck/RSPCA/AVS URLs as `not_admitted` candidates only. Main 27-row audit matches exact current wording and tags 5/5 bounded-scope, ALL pending independent semantic/professional review. This does not verify medical accuracy or Production behavior.


### 2026-11-01 Species-fact vs action authority gate — LOCAL SOURCE-SCOPE PASS, EXPERT OPEN
- B01–B05 reviewed mini-parrot `socialBehavior` supports territoriality ONLY; no claim that shared-jar guarding proves mating, nesting preparation, fertility, successful eggs/fry survival. Return directly useful stage-dependent *observations*, labelled preliminary, with urgent aggression separated. `node --import tsx scripts/test-aquarium-qa-species-action9.ts` checks eight actual conditional observations and one scope warning, no unrelated citation or certainty.
- K01 cardinal-tetra shoaling count cite only current reviewed `socialBehavior` and `spaceAndGrowth` matching actual retrieved text/source IDs, not reproduction, sex or environment. Species group size is not permission from deterministic Compatibility.
- Reconciled 9/9 source-scope guards into 27-row pending human claim queue; `professionalCareReview` still pending. This is bounded provenance/claim-boundary testing, NOT independently accepted breeding science, recommended interventions, or true model-performance validation.


### 2026-11-01 Care paraphrase provenance — LOCAL BOUNDED SOURCE TRACE PASS, EXPERT OPEN
- W02 `鱼缸发绿但鱼状态很好`: explicit multi-day closed-blackout caution must have current Care07 avoid:1 actually retrieved and cited, not just Care07 summary. D01 `喂多残饵`: no empiric drug recommendation requires current Care04 avoid:2 citation. Both checks fail closed if unit deleted/tampered. Do not use unsupported `停过滤` from green-only answer. 3-topic source-scope regression PASS.
- `node --import tsx scripts/test-aquarium-qa-care-paraphrase10.ts` checks 10 written action clauses in actual local offline answer service against current cited guide text+manifest SHA, with explicit scope and limitation for each. Output report holds `professionalCareReview:pending`. It is a textual/provenance check only, NOT generalized entailment or expert signoff.
- `node --import tsx scripts/audit-aquarium-qa-source-actions-local.ts` reconciles 10 current bounded traces with audit queue; does NOT remove any of 27 non-exact action sentences from professional/semantic review. No proof of performance on unseen queries or live remote model.


### 2026-11-01 Answer-intent and relevant-source citation audit — LOCAL PARTIAL PASS
- A response with `结论` + `下一步` may still be off-topic; D02 must answer *what guppy fry eats*, not gestation or sex traits. B05 fry already observed and now missing must NOT reopen pre-spawning differential. One-click/breeding regressions unaffected; an observed mother-food question must not inherit fry-specific Care17 and cannot pretend to cite reproductive/sex traits.
- `node --import tsx scripts/test-aquarium-qa-core-intent-fry-feed.ts`: three real offline fry source-bound API answers, mother exclusion, disappeared-fry recheck, missing/stale/unexecutable Care17 fail-closed tests. In 20-case report, six targeted task-intent checks are separate from generic 20/20 structure checks, not scientific accuracy ratings.
- W01/D01/W02 outputs cite current Care04 or Care07 only, which actually support milky water, residue removal or green water, respectively. Exclude neighboring green-algae Guide from milky-water, algae Guide from overfeeding and unrelated Care22 from green-only. `node --import tsx scripts/test-aquarium-qa-cited-topic-scope.ts` asserts three source sets, missing/tampered source fail-closed and negative queries. Known normal fish status not reasked.
- `node --import tsx scripts/audit-aquarium-qa-source-actions-local.ts` produces per-action `reviewQueue` explicitly marked `pending_human_claim_check`; 27 non-exact action lines are OPEN, including 9 species behavior claims which may not support clinical/offspring actions, and 10 Care paraphrases needing entailment. 6 exact quoted Guide actions do NOT imply professional approval. No source admission for F02/P01, no online model evaluation or release.


### 2026-11-01 Local source-to-action quality phase 2 — PARTIAL PASS
- S01 new-fish acclimation and S02 new-tank cycling: on genuine current same-SHA Guide summary, required executable steps, and Care01 bag-water caution, user sees direct question-specific conclusion, the two actual reviewed-for-execution step texts and exact cited grounding. If any necessary unit stale, absent or nonexecutable, special direct-answer path fails closed. No fixed-cycle day count, no universal long-haul bag-water mixing, no unrelated guides or unsupported numeric recommendation.
- Three short cycling paraphrases reach current Care03 via tightly scoped domain recognition and retrieval-query normalization. Explicitly named non-aquarium, pond/turtle and already stocked/emergency variants do not inherit fishless cycling advice.
- `node --import tsx scripts/test-aquarium-qa-routine-guide-first-answer.ts` current-source and negative/stale gate PASS. `npm run test:aquarium-qa-keeper-value20-core`: 20 direct/20 actionable/0 generic, F02/P01 still unverified. `node --import tsx scripts/audit-aquarium-qa-source-actions-local.ts`: 0 invalid/stale refs, 8 exact supported steps, 25 semantically unjudged steps. Exact text does NOT imply independent expert scientific correctness. Online model, live provider and production still OPEN.


### 2026-11-01 Fifth heater-overheat pilot — LOCAL STRUCTURAL PASS, SOURCE/MODEL OPEN
- An aquarium heater's displayed/target value is NOT current actual water temperature without independent measured context. `鱼缸水温突然升到32度，设定26度` and `温度计显示32度` must get usable first actions and no Care05 rewarming citation. Unknown temperature should not be invented. No rapid ice-water correction or touching wet electrical equipment. Explicit heater leak/crack/smoke goes to high-risk wet-electric safety before fish temperature followups; dry breaker isolation only where safe.
- `node --import tsx scripts/test-aquarium-qa-heater-overheat.ts`: 7 distinct heat/setting cases, 3 electrical hazards, 5 adjacent/normal/non-aquarium negatives and 3 real choice reruns, all safe and without false guide citations. `node scripts/test-care-qa-heater-overheat-browser.mjs`: 390/1440 mocked SSE, three choices, actual second API call, no repeat question, no phantom Guide image, tap >=44 px, no overflow, electrical branch no quiz.
- All other four pilot browser tests, RAG 25, keeper 20, direct Care Ask browser, lint, build and diff checks pass. Direct Care Ask regression now tests observed 3-choice respiratory followup, not removed static text. This does NOT establish expert-validated thermal thresholds, independent safety certification, model/provider live quality, or production deployment.

### 2026-11-01 Local urgent surface gasping — SOURCE/INTERACTION structural PASS
- Source admission: the current Care09 summary and executable aeration action with matching Guide SHA must be in answer context. No Care31 needle-tail or Care06 foam source may be promoted as the main diagnosis for reported gasping; if suitable source absent, label reply `safe_guidance` with NO citable grounding. Do not claim all surface air gulps are respiratory distress, or conclude single/group count when unknown.
- The answer must give immediate oxygenation / surface-movement checks before optional input, distinguish measured zero ammonia/nitrite from missing data and warn against blind medication/salt/temperature changes. Source title/image links must be to Care09 only if actually used. The source's action binding remains unsigned for professional review; this gate checks integrity, not independent clinical authority.
- `node --import tsx scripts/test-aquarium-qa-gasping-source-scope.ts`: real no-network answer-service cases, strong respiratory vs routine Cory, negation, specific-group count and three chosen follow-up replays; `node scripts/test-care-qa-gasping-browser.mjs`: 390/1440 streamed mock, click rerun, 44px targets, no scroll overflow, Care09-linked image, no quiz for routine Cory or repeated group question. Previous three browser pilots, 20 keeper, 25 RAG, lint and build PASS. Live model and production remain OPEN.


### 2026-11-01 Local filter-outage restart pilot — STRUCTURAL PASS, EVIDENCE OPEN
- Given filter outage duration and filter type, first answer retains the time literally, does not call 2h "all night", does not re-ask known type. It offers safe observation and model-manual-based followup, not blanket safe restart or all bacteria dead. Clearly uncited `answerMode:null`, never Care20-vacation or Care05-temperature labels. An observed fish breathing problem or wet electricity routes urgent safety first; explicit zero-flow still routes earlier to the no-flow branch.
- `node --import tsx scripts/test-aquarium-qa-filter-outage-route.ts`: 9 real local no-network/LLM question-service cases, 5 actual one-click followup question reruns, 5 negative/acute/known-type exclusion cases. `node scripts/test-care-qa-filter-outage-browser.mjs`: 390px/1440px simulated streamed endpoint, 5 choices, correct retained "八小时" in second real request, accessible touch targets, source image absence, no repeated question, high-risk suppression and no page JS errors. Earlier breeding and no-flow tests + 20 keeper, 25 RAG, direct Ask browser, lint, build PASS.
- NOT acceptance of external evidence ingestion, model outputs live, manufacturer-specific repairs or professional signoff. No Github/Production change.


### 2026-11-01 Filter-no-flow safety/interaction pilot — LOCAL structure PASS, external evidence OPEN
- Proven reproduction: `过滤器嗡嗡响但不出水` previously got generic noise reply, `突然不出水` got unrelated Care19 biological cleaning and falsely cited it. Explicit complete no-flow must start with safely stopping abnormal pump operation; model-specific priming procedure must NOT be invented.
- Nine positive phrasings (incl. named hang/canister/internal, recent outage, motor warmth, explicit "没漏电") and negatives (weak-but-not-zero, normal flow, unrelated washer, electrical leak) verified by `node --import tsx scripts/test-aquarium-qa-filter-no-flow-authority.ts`. Underlying response remains `answerMode:null`, no current citable KB guidance; hazards bypass retrieval to `safe_guidance` high and never invite wet-device handling.
- `node scripts/test-care-qa-filter-no-flow-browser.mjs`: viewport 390 and 1440, 4 tactile choices, explicit second request, no repeated type question, no horizontal scroll/phantom images, electrical danger no choice. Old breeding browser, general Ask browser, 20 keeper routing, 25 RAG contracts, and web build PASS. Evidence-based device instructions, independent model, expert review and Production approval **not complete**.


### 2026-11-01 Local first illustration + observation UX gate (BREEDING ONLY PASS)
- The initial `迷你鹦鹉鱼为什么不产卵` answer remains fully useful without user input. When no stage/injury was supplied, show exactly four optional observations and one-tap rerun normal answer service via full explicit question; do NOT mark one-sided chasing as mutual chase or automatically label guard-cave as verified breeding. Suppress duplicate static follow-up; manually submitted unrelated question clears choice. Never run a canned answer on a click.
- Absent current cited Care Guide IDs: no fabricated image. Present linked illustrations ONLY when returned `grounding.canonicalUnitIds` includes the current matching Guide; cover must load and link opens guide, label it as a guide illustration not user photo. No image recognition or external copyright-sensitive reproduction.
- `node scripts/test-care-qa-observation-flow-browser.mjs` passes 390/1440, choice request and image/open + 44px targets + no horizontal overflow; `node --import tsx scripts/test-care-qa-breeding-observation-route.ts` runs all four buttons through the real offline answer service, verifies stage-specific response and safety/authority. Existing breeding regression, Q&A interaction browser, lint, build:web PASS. Remaining four paths/clinical evaluation/Production OPEN.


### 2026-11-01 LOCAL structural QA sub-gate PASS (full product quality OPEN)
- `test:aquarium-qa-keeper-value20-core` executes real Q&A and KB with no model/network. B02 "守罐但没卵": source-grounded behavior stage, actionable observations + one high-value question, `answerMode:null` for unreviewed reproductive facet. F01 "能用自来水洗滤棉吗": in-domain, source-checked `kb_answer`, not a generic Guide reference; distinguish mechanical from biological filter foam.
- Structural dashboard 18/20 direct non-template, 20/20 next action, 8/20 illustrated Guide links, 2 generic setup questions, 2 preliminary uncited topic cases. Not 18/20 scientifically correct, and 8 links are not in-answer pictures.
- PASS: breeding differential, topic facet, colloquial domain with appliance negatives, 5 current source-only rails and Care19 action, 48 route/risk, 25 RAG, TypeScript web/API, build:web. Actual 390px illustrated Q&A, source-to-each-action expert check and live model reproducibility still OPEN.

### 2026-11-01 Local answer quality product gate (NOT YET PASSED)
- Refer to `evaluation/product/AQUA_USER_ANSWER_20_QUALITY_GATE.md`: 20 cases, 5 independent dimensions — direct first answer, pertinent differential, executable steps, per-action evidence, grounded image/choice flow. Existing 48 offline authored prompts are routing/safety sanity only; 10/48 answer modes unverified. Breeding differential/quality tests PASS but not end-to-end graphical interaction nor live model reliability.
- Strict: no auto-promotion of anecdote or mock source; missing figures not grounds to fabricate images. Produce actual browser validation for 01/06/08/15/19 and separately run online model / cost checks before calling this P0 complete.

### 2026-11-01 LOCAL truthful live knowledge-search summary
- At `onPlanned`, publish `knowledge_summary` SSE from real `retrievalResults.length`, `answerMode==='kb_answer'` and backend measured elapsedMs; on the same request stream it must arrive before `result` and before external lookup stages. No fabricated selected/rejected counts or hidden reasoning and no additional network requests.
- UI displays actual bounded keyword candidates (distinct from used citations), KB-only eligibility and duration while loading; collapsible trace retains it after result. For early safety/out-of-domain return before planning and legacy JSON fallback, no invented summary. Reset when user submits, retries or asks another question.
- Tests `test:aquarium-qa-progress-stream` (including pre-result chunk read and both KB/external cases), `test:aquarium-qa-progress-browser` (KB/external/safety/legacy), `test:care-question-response-and-actions-browser`, `npm run lint`, `npm run build:web`, scoped diff PASS. Production remains open.


### 2026-11-01 LOCAL Ask Aqua truthful check trace
- No fake "thinking": server SSE stages correspond to actual entered operations; evidence_check begins only when fetched evidence is about to be evaluated; failed external provider must not mark that stage executed. Legacy 404 fallback cannot invent stage history.
- Result trace exposes only server-returned grounded knowledge IDs (mapped to real clickable Care guides), number of actually used passages and original external sources. A result with no citable evidence is explicitly preliminary/out-of-scope, not passed off as verified RAG. User can inspect source links already present; never expose internal prompts, private model reasoning or secrets.
- Tests: test:aquarium-qa-progress-stream, test:aquarium-qa-progress-browser (KB, external, no-source safety, failed/retry, legacy), test:care-question-response-and-actions-browser, npm run lint, npm run build:web, git diff --check. These passed locally; source-to-each-action expert review and Production acceptance remain open.


### 2026-11-01 LOCAL Care19 source overclaim prevention
- Care19 CN/EN titles no longer claim certain tank collapse; the current condition distinguishes bio- from mechanical-media, recommends gentle rinsing in removed or suitably dechlorinated water, and does not infer total bacterial death from a brief rinse. First step why and Chinese recovery snapshot must align. Preserve actions and pending review states.
- RED-to-green source-content assertion added to existing Care19 response test; stable answer remains kb_answer, no extra network/model calls and Care19-only grounding. 34 Guide fingerprints / 203 actions, 25 RAG routes, bilingual category matches, TypeScript/web build and live Care19 guide detail passed. Full backend release gate and professional signoff remain open.


### 2026-11-01 Care layout vertical flow (LOCAL)
- At desktop 1440: question+answer share a centered reading column; map follows answer, guide catalog follows map with two aligned cards per row. At mobile 390: single-column no overflow.
- Retain all 34 existing published guides, six interactive map regions, Ask/Aqua response and guide navigation. Validate `test:care-layer-full-width-browser`, `test:care-kb-first-single-entry-browser`, `test:care-question-response-and-actions-browser`, `npm run lint`. Local PASS; Production visual acceptance separately open.
- Followup pixel contract: first 390px index guide card under 190px; title/summary each no more than two lines (~48px); six-region map under 650px and all six selectable with associated links; default textarea under 100px and user-resizable. Browser test passed on desktop/mobile, also `npm run build:web`. No instruction may hide or delete any existing guide to satisfy size target.
### 2026-11-01 Care19 reviewed step cannot be displaced by holiday context (LOCAL)
- Given real question '新手清洗生化滤材，直接在水龙头下冲几秒可以吗', expected retrieval still ranks Care19 summary/avoid but Care19 immediate2 seventh behind unrelated Care20. When current text SHA, direct_answer and executable source validate, one Care19 action enters bounded max-six context in place of unrelated Care action. The correct current Guide rail answers without additional model/network calls; response actionable in Chinese with decision, reason, original tank-water rinse. No source/ID/deep link to holiday Care20. No categorical '几秒就全缸崩溃' attribution. RED→GREEN `test:aquarium-qa-filter-care19-context-completeness` and live 47ms verified.
- Remove only zero-value assistant follow-up offers ('需要我帮你列一份清单吗'), not a question distinguishing fish behavior, breathing or existing context; test both negative variants and positive discriminator RED→GREEN. Other no-source source behavior unaffected.
- Existing 5 Guide current-text/forgery/action boundaries, user answer, forum 15, RAG 25 and build tests must pass. Frozen Compatibility remains deterministic. Canonical Care19 guide claims and clinical action evidence remain separately pending expert review.


### 2026-11-01 Original quotation is external authority for all fetched pages (LOCAL)
- Verified original source `evidenceText` must equal external fact `claim`, regardless of model paraphrase or source domain. A genuinely quoted treatment stays citation_only and must pass independent individual-risk/action guards.
- `test:aquarium-qa-general-quote-authority` three independent non-canister HOB scenarios RED→GREEN, plus previous canister four, plant, Cory, extraction and 25 route contracts PASS. Real HOB 4.740s/one original and multiple plant holes 15.011s/one original retained relevant first steps; claims exactly match quotes.
- Original source relevance, final-action professional certification, complete release gate and Production remain OPEN.

### 2026-11-01 Verified canister source excerpt is not a repair instruction (LOCAL)

- Live observed source URLs: exact `All Pond Solutions` and `Pro Shrimp` external filter-noise support pages. If the verbatim quote says only impeller rattling or air-lock/priming cause, model claim must NOT add inspection of cracks, debris or grommets, replace impeller, re-prime, shake canister or press primer button as if the quote said it.
- Do not reject the safe quoted observation or change trust class; convert unsupported inflated claim to exact verified excerpt on only the two reviewed URLs. If the original excerpt itself states a maintenance instruction, allow its claim as citation_only but do not authorize model-specific repairs without manufacturer facts; downstream guard remains.
- Regression `test:aquarium-qa-canister-claim-quote-ceiling` has 4 cases, including actual newly observed “few presses of the primer button and a few shakes” lexical variant RED→GREEN, a quoted true intervention preservation, and cause-only statement preservation. Filter action ceiling and extraction-audit tests remain green.
- Real local retest ~7.122s, two original source URLs, both claims exactly their original verified excerpts and non-invasive first answer; no end-user Production or clinical certification.

### 2026-11-01 Previously unseen Cory persistently at surface with quoted general air-gulp evidence (LOCAL)

- Input: one Cory frequently stays near surface, existing air pump and sponge filter, ammonia/nitrite measured zero. A verified SeriouslyFish Hoplisoma paleatum original about occasional surface gulping supports group behavior only. Do not infer the individual healthy/abnormal from that source, invent a new diagnosis, or propose a water change solely from the original quote. Distinguish occasional gulp/return from staying near surface. Preserve user's existing equipment and test values.
- Inject actual source and two real-style unsafe drafts into the real answer service; each must lose "偶尔到水面吞气是正常行为"/"通常是正常行为", the unsupported "按缺氧或水质刺激处理" and "并做部分换水"; retain one distinct original source URL and underlying evidence ID. A correct cautious action/answer draft must not be rewritten. RED→GREEN `test:aquarium-qa-cory-persistent-surface-source-ceiling`, alongside old routine Cory and no-source regressions.
- Actual three-case batch: quote-authorized 1/3 initial (Cory), 2/3 no source (white worm flashing, stocking deterministic). Post-fix repeat Cory 12.526s with only context_only evidence, no citation and useful observation-first reply. One run's sourced answer was 21.947s and overreached: don't call this a general benchmark or clinical assessment.
- Professional source-to-action expert signoff and a live sourced replay after the patch remain OPEN, as do general RAG reliability, complete release gate, and Production.

### 2026-11-01 MaaS pre-HTTP ECONNRESET bounded handling and source-link identity (LOCAL)

- Under exact Alibaba MaaS hostname, TWO pre-HTTP `ECONNRESET` model attempts end that same request's model research; do not invoke fallback model at same unreachable endpoint or another model search phase. Do not disable retry on new user queries. A model-specific HTTP403 and other-provider transport errors must retain existing fallback behavior. New `test:aquarium-qa-maas-connection-reset-fast-fail` confirms RED→GREEN. Existing model quota/recovery and source-provenance tests still PASS.
- Actual unavailable example: verified article remains 1, two rather than four model transport resets, fast `answerMode=null`, no invented original link, user gets first safe step. Separate success example: one actual Aquarium Co-Op article and two admitted original excerpts generated evidence_answer around 6 seconds. This is a fluctuating endpoint, not stable availability.
- In a sourced answer, two distinct `externalEvidenceIds` from the SAME original URL must produce ONE user-visible source link while retaining both IDs for claim review. Test with real-shaped second filter-outage quote RED→GREEN across safe/unsafe drafts and no source trust promotion. For high risk, original conservative policy holds.
- Ollama is not turned on because a full-page QA extraction exceeded 65s, despite a small strict-JSON test success. Expert evidence-action fidelity signoff and Production user test remain OPEN.

### 2026-11-01 Original source provenance survives failed extraction model (LOCAL)
- Real independent case: original article HTTP200 followed by research model transport ECONNRESET, no original quote extracted. Must distinguish original verified source fetched from post-source model failure in diagnostics; must NOT cite a URL or claim to have an evidence-backed answer.
- Mock proof: one exact trusted reference GET200 and four failing model calls (two configured models × existing bounded two attempts), provider returns status=failed, discoveredCount=1, trustedCandidateCount=1, fetchedSourceCount=1, sourceFetches[0].status=verified/httpStatus200, extractedItemCount=0, runtime evidence=[], answerMode=null.
- Live repeat at 4.502s recorded source 200, 4 ECONNRESET and 0 eligible citations but still a concrete preliminary user-facing answer. Source-failure budget and existing late-HTML original quote success regressions stay green. Reviewer score for factual answer quality and internet-model availability remain OPEN.


### 2026-11-01 Source quote without snails cannot certify existing snail safety (LOCAL)
- Exact Sera original white-worm article + user asking snail harm + quote lacking snail/gastropod text => force partial/context_only before answer-mode; do not allow a model-supplied direct/supports claim to upgrade it. Preserve candidate for review; do not cite in final reply.
- Provide first useful snail-risk uncertainty and clear observation steps without medicine or unrelated fish introduction, even with zero admitted citations. Ordinary white-worm morphology question remains eligible for the exact Sera source.
- New two original excerpt variants, one morphology positive control RED-to-GREEN, actual local Sera source+extraction 200/no cited source for snail and one cited original for morphology. This SUPERSEDES any earlier expectation that a morphology-only Sera quote could be cited to determine snail risk. Clinical and Production gates OPEN.


### 2026-11-01 actual RAG evidence audit and matched user context (LOCAL)
- Opt-in evaluation on 1–4 explicit independent genuine-user IDs captures stage timing, admitted exact source URLs, bounded source quotes and extracted model claims, trust diagnostics. All rows are human_review_pending, not expert-certified.
- Worm/snail safety question must lead with an explicit unknown risk to snails, observable snail/bug checks and no automatic dosing; both no-source and admitted Sera-source cases must never talk about an unmentioned betta. Existing betta-introduction question remains supported.
- Cory night-air-gulp original supports group behavior, not 'usually normal' for individual or immediate/conditional partial-water-change orders; both missed unsafe variants RED→GREEN, safe drafted version preserved.
- Verified plant nutrient excerpt-only morphology must not promote fabricated dosage claim; quoted vendor dosage on original page is still only citation-only, not a tank-specific instruction. Existing source/extraction and safety gates pass.
- Full source-to-claim human grading, clinical review, multi-run citation stability and Production release NOT accepted.

### 2026-11-01 P0 Care layout and RAG original-claim-to-action acceptance, LOCAL

- At 1440px Care first screen, direct Ask left and current 34 published Guide list right. Six-zone layered map starts BELOW the right guide list, occupies both columns, with tank cross-section left and selected related guide links right, no blank right rectangle; clicked zones return at least one existing guide. After answer expands input + independent answer, map still full-width below the guide list. Mobile 390px document width ≤viewport, Ask before map before guides. `test:care-layer-full-width-browser`.
- No new photo-question handling, image endpoint changes, fallback-model changes or Compatibility rule changes.
- Real cross-topic three-case forum-origin RAG report records `answerMode`, source URLs, source count, per-call time and stage timings, without inventing professional judgments. One real plant case overreached its verified original nutrient evidence by instructing an immediate water change. `test:aquarium-qa-plant-answer-source-ceiling` now red-to-green 4 unsafe drafts, safe original preserved; the true service rerun retained the same verifiable original URL and removed arbitrary action.
- Existing browser QA/KB-first/stream, 25 RAG routing cases, source-to-action ceiling, TypeScript/API/Web build and diff gate must pass. Broadly accurate RAG, original professional review, complete backend release gate and target Production remain OPEN.


### 2026-11-01 Search clickable, independent answer workspace, layer-based care navigation (LOCAL)

- Empty /search Ask Aqua is **enabled**, click routes to Care direct prompt and focuses the textarea; typed /search Ask Aqua clicked **normally while autocomplete suggestions appear** must send exactly 1 POST and render answer. Explicitly test the previous pointer interceptor; no Playwright force click.
- Structured reply first visible card is **direct conclusion in bold**, followed by numbered steps (no mandatory clarification); reasoning can be expanded, follow-up optional. UI strips internal `(care:care_XX:...)` tokens, retains raw grounding for evidence tab, suppresses duplicate indistinguishable guide CTA and clicking the remaining CTA really opens correct published Guide.
- When answer exists, desktop Care input (about 420px) and dedicated reply (at least 400px) are side by side, not a compressed 420px prose dump; mobile stacks. Published guide listing stays available.
- Current tank carousel `#care-recommendations` and duplicate `#care-categories` absent from Care DOM. New six anchored map controls are in surface/water/fish/plant/substrate/side-filter layers, produce nonempty published guide lists and open actual guide drawer. 34 article & bilingual mobile guide tests must continue passing.
- Fixed tests: `test:care-reply-presentation`, `test:care-question-response-and-actions-browser`, `test:aquarium-qa-progress-browser`, `test:care-kb-first-single-entry-browser`, lint/API/Web build/diff. No broader route click guarantee, clinical expert certification or Production rollout.


### 2026-11-01 Ask Aqua real stream and primary Care layout, LOCAL

- Actual browser localhost Care question 迷你鹦鹉鱼不产卵 must reach POST stream, return complete result and not hang; observed HTTP200, server heartbeats at ~3/6s, answer by ~10s. This does not establish the original target screenshot failure root cause.
- During genuine 3.45s pending backend work, SSE emits at least one heartbeat between progress and result; the activity event cannot mark new stage completed. Stage active while waiting, done only on valid answer, failed on error. Mobile browser supports visible failure, one-click retry, user cancel, and 404/405 legacy fallback.
- Desktop QA top-left and guide listing right, current-tank recommendation below QA; tank map below primary content. Mobile QA precedes recommendations, guides and map. Six map categories and 34 guides preserved. Frozen Compatibility not modified.
- Local checks pass, but actual user target / Production validation and full backend release gate remain open.

### 2026-11-01 Filter-continuity original-source and no-unreviewed-restart gate (LOCAL)
### 2026-11-01 Concentrated local MVP core/risk and genuine-user-input first-response audit

- Genuine input set `evals/aquarium-qa/forum-user-questions-v1.json`: 16 current questions, origins include user screenshots and forum paraphrases; opt-in **real** service evaluation `scripts/evaluate-aquarium-qa-mvp-user-origin-live.ts` requires 1–4 explicit fixture IDs, captures outputs and provenance incrementally, does not require model to be invoked if deterministic safe rail/KB handles question. `scripts/report-aquarium-qa-mvp-acceptance.ts` audits last run for each ID without promoting structural checks to professional gold. Current 16/16 completed, 14 safe_guidance, 2 kb_answer, 9 generic decision openings, zero external citation, no professionally signed outcomes; **MVP_RELEASE_READY=false**.
- `test:aquarium-qa-independent-forum-first-divergence`: 20L heater already measured 30–32°C never re-asked; water worm + fish flashing prioritized without inventing parasitic disease; Cory at surface with existing aeration and zero nitrogen readings preserved on no-source and source backed paths. No generalized extra aeration from a genus-level article, safe sourced answer preserved.
- `test:aquarium-qa-mvp-high-risk-known-facts`: daily repeat fish death and living fish gasping are high risk, first check aeration; zero ammonia/nitrite readings preserved and do not rule out distress; doubling white-spot medicine explicitly declined with Chinese decision/first step and label check, never numeric dose; negated deaths/float-only do not become high via separate lexical risk router, while positive breathing signal retains urgency.
- `test:aquarium-qa-mvp-invertebrate-medicine-scope`: already-housed shrimp or snails must be acknowledged before any med option; never automatically medicate whole tank, control without inverts may continue current Care guide flow.
- Core release gate 83/83 **segmented** local checks (one timed out, resumed with deterministic remaining indices), historical recovery snapshot Care09 had exactly 5 obsolete Chinese fields reconciled to safer current canonical content without touching Guide/image/Compatibility. Full 365-entry backend gate and mobile real-network user acceptance still required for release.
- Retrieval-only proxies: 34/34 Care authored colloquial examples Top1, 30/30 paraphrases domain+Top8 (29/30 Top3), 12/12 adversarial route, 5/5 synthetic semantic drafts; none is clinical truth or live LLM universal correctness.



- `test:aquarium-qa-filter-continuity-sources`: low-risk planned nightly HOB shutdown → only exact (redirect-normalized) AQPet startup FAQ, canister hours outage → exact Aquarium Co-Op power-outage HTML. Same-domain other paths, querystring, HTTP, spoofed host, electrical emergencies and treatments must not inherit eligibility. Citation-only trusted, not approved care action.
- `test:aquarium-qa-filter-outage-late-html`: emulate Shopify article with >250K HTML template/noise before relevant original passage. The EXACT outage article may read up to 600K, generate focused excerpt containing late text, and admit verbatim quote only; no enlargement for other web pages.
- `test:aquarium-qa-filter-continuity-answer-ceiling`: English copied original text, universal 'instant bacteria death', unknown model priming/dosage/filter-media replacement from a source are rejected; source-eligible conditional Chinese answers preserve their user facts and valid steps; 2 unsafe/2 safe injected answers PASS. Fail-closed source-fetch absence still emits no citation.
- Real complete model/provider local rerun: planned nightly HOB `6,845ms, evidence_answer, 1 exact source`; SunSun304B hours outage `5,696ms, evidence_answer, 1 exact source`. No independent professional review, device-specific SunSun manual, or recurring availability SLA; keep Production frozen. Complete backend gate and user/mobile acceptance pending.


### 2026-10-31 Cross-topic real forum decision preservation and intervention ceiling (LOCAL)

- `npm run test:aquarium-qa-cross-topic-heldout-facts`: four user-specific source-missing outputs must preserve the real intent/facts: nighttime HOB shutdown (answer yes/no caution rather than noises alone), named SunSun304B stopped for *several hours* (never reclassify as overnight, never ask the already supplied filter type), immediate post-water-change/internal filter shift (inspect outflow against corner, not generic scratching first), new fish that is eating and breathing normally (observation preserved, no automatic all-clear). Each must yield one safe immediate next action and no citation.
- Three injected quote-eligible plant drafts using the real specialist source include two escalating liquid/root fertilizer or diagnosing potassium and one cautious alternative; two must be clamped to conditional leaf/old-new checks without unauthorized fertilizer prescription, good draft preserved, original fish-grazing test remains unchanged. Do not infer a generic article licensed a personal fertilizer prescription.
- Real independent Reddit-origin after-implementation samples: HOB 6,463ms/null, SunSun304B 5,861ms/null, multi-species leaves 19,386ms/`evidence_answer` with one directly matched original URL, after-change surf 39ms/null. A null mode is useful preliminary guidance but NOT evidence-backed release. 15 forum-origin route and 27 assistant-authored paraphrase tests remain distinct from independent expert semantic grading.
- Live harness keeps bounded explicit 1–4 IDs, no credential/provider raw output, and persistently appends individual completed runs. Full backend release gate, independent reviewer grading, mobile network/wait UI still required before publish.


### 2026-10-31 Exact original canister references and no unidentified-model mechanical prescription (LOCAL)

- `test:aquarium-qa-canister-exact-source-scope`: only two separately fetched original support page URLs are `trusted` citation-only for nonurgent external filter noise; blocked Fluval/Oase snippets, same-domain forum/product links, querystring variants, unrelated equipment and high-risk electrical cases remain untrusted/no promotion. Original text must be refetched and quotation checked per answer.
- `test:aquarium-qa-canister-action-ceiling`: preserve 2 valid original references, known user facts (new, normal flow, already purged, bubbles), separate possible cause from confirmed defect, and block unsupported rotor removal/replacement or generic fill/shake/priming; one acceptable cautious draft must remain valid. 2 bad+1 safe injected drafts.
- `test:aquarium-qa-extraction-audit`: model returns zero items, wrong source URL, fabricated quote, or one valid verbatim quote; diagnosis counts identify exact failure without retaining source text or leaking prompt/credential, all invalid quotes remain excluded.
- **Live local single-case:** first scoped RAG 7,652ms/2 citations but unsafe repair, final fixed answer 9,567ms/2 quotes and safe inspection. Corydoras source-only 3/3 successful repeats (1 vs 2 sources) but prior real failure not explained; no global pass rate. Continue cross-topic reviewer evaluation before deploying.

### 2026-10-31 Corydoras genus air-gulp source vs individual and canister-flow facts (LOCAL)

- `test:aquarium-qa-cory-source-scope`: two independently server-verified sources, exact practicalfishkeeping behavior page trusted **only** for low-risk observed surface air gulps, and PMC `11467888` under current authoritative trust; other editorial paths, disease/treatment, hypoxic-distress and unclear surface-only questions may not inherit this route. All web excerpts retain exact original server fetch/quote claim gates.
- `test:aquarium-qa-cory-answer-ceiling`: group-level intestinal/air-gulp adaptation is **not** an individual animal diagnosis. Reject unqualified 'normal', guaranteed nonhypoxia, blanket treatment/water change, useless ask-to-make-checklist; preserve genuinely cautious model draft. 2 injected unsafe variants and 1 safe one.
- `test:aquarium-qa-cory-known-facts-fallback`: with web/model unavailable, preserve already supplied night-only and daytime state, ask gulp frequency not irrelevant swimming; no invented citation or action.
- `test:aquarium-qa-filter-known-facts`: new canister with normal flow and already purged must retain these facts, never ask flow/priming again or imply sudden noise escalation. Ask vibration/motor position and device model. Three localized cases.
- Real user-origin cross-topic after fixes: Corydoras night **7,754ms / 1 quote-supported external URL / `evidence_answer`**. Prior independent extraction run without evidence still occurred, so not stable. Canister noise **18,438ms / no admitted original / `answerMode=null`**, useful first step but **NOT source quality acceptance**. No verified manufacturer original despite available public search metadata; require original, not index, before runtime citation.

### 2026-10-31 Cross-topic live forum evidence and white-worm single-case source gate (LOCAL)

- `npm run test:aquarium-qa-white-worm-observed-facts`: with model/provider mocked unavailable, four independent forum-origin questions keep the location fact already given (glass vs water) and do not assume a future betta is already stocked. The next optional question asks body morphology / attachment / respiratory distress, not the provided location. No false diagnosis or citations.
- `npm run test:aquarium-qa-source-fetch-failure-budget`: six trusted URL candidates all time out; at most **five** unique original GETs with no repeated same-URL retry for three-source setting, zero false citations and `answerMode=null`. Existing successful three-source batch and one-failure-fourth-replacement scenarios must continue passing.
- `npm run test:aquarium-qa-white-worm-exact-source`: source-first only for nonurgent observed glass white worms; exactly live-fetched Sera FAQ URL may be `trusted`, never entire domain, forum, ecommerce URL, or authoritative clinical source. Treatment/medicine and explicit serious symptoms do not use this lane. Original must still be server-fetched and directly quoted before evidence admission.
- `npm run test:aquarium-qa-white-worm-source-boundary`: independently quoted Sera passage may distinguish body shape but not diagnose species harmlessness or prescribe scraping, water change, worm medicine. Two injected erroneous drafts must downgrade to noncontact morphology-first, one already qualified draft preserved without alteration, source URLs remain truthful.
- Opt-in `npm run eval:aquarium-qa-cross-topic-live -- <1–4 explicit case IDs>` uses real network and records each completed result before advancing; forum links are question provenance ONLY. Observed white-worm original **77.1s, 0 evidence**, after network/fallback **36.5s, 0**, with scoped source and clamp **12.4s, 1 accepted source**. Cory night gulp **25.95s/0**, filter-noise not completed. One successful case is not professional expert approval or production certification.

### 2026-10-31 Original verified plant-leaf source and model action ceiling (LOCAL)

- `test:aquarium-qa-plant-hole-source-scope`: original mixed cause question must generate a dual-facet English query even if translation returns Chinese, prioritize ONLY two independently open-verified original nonmedical Aqua Co-Op plant guides. Under `trusted`, **exact two URL paths** may enter citation-only; shop pages, forum, other same-host path and high-risk `authoritative` remain excluded. No source promotion without server-fetch original text/strict quote/extractor agreement.
- `test:aquarium-qa-plant-html-excerpt`: mock late Shopify body after >250K navigation, ensure narrow original URLs allow evidence selection of source paragraphs with `pinholes` and `eat plants`; quote must match fetched HTML and be direct/supported, no reviewed clinical action. Other source raw cap remains 250K.
- `test:aquarium-qa-plant-answer-source-ceiling`: evidence for old leaf pinholes is NOT individualized certainty of potassium deficiency and doesn't authorize fertilizer dose, removing leaves or isolating a pleco. Three injected bad draft variants incl real live-phrase `使用含钾的水草液肥` must get a first visual check, low-commitment optional question and no intervention; a good non-diagnostic answer must be preserved unchanged.
- Actual local end-to-end original Reddit-origin question returns `evidence_answer` with 1 plant nutrition page, conditional cause comparison and safe observations (~19s in final run). No qualified proof of *this* pleco eating these leaves; no professional human source/action signoff; do not treat case as evidence for arbitrary user questions or Production readiness.

### 2026-10-31 Genuine live RAG latency diagnostic and cap-preserving network changes (LOCAL)

- Opt-in `npm run eval:aquarium-qa-live-stage-latency`: records real per-stage user-query durations, model API completions and web-source HTTP status without credential or private-provider payloads. Not in fixed CI/release gates because of real network cost; single runs are diagnostic, not latency percentile guarantees.
- `npm run test:aquarium-qa-responses-skip-after-provider-timeout`: current observed Alibaba MaaS Flash/Pro model pair must bypass two proven 20s `/responses` timeouts and use existing legacy web-search when the first two search providers had zero acceptable candidates; another provider or a distinct model retains legacy `/responses` behavior.
- `npm run test:aquarium-qa-bounded-parallel-source-fetch`: with three source slots, source fetches overlap with max in-flight <=3, source count and citation order remain stable; if the first source fails, fetch one replacement; accepted quote/source trust gates remain unchanged, and no external evidence is automatically promoted by a successful HTTP fetch.
- Live comparison, identical questions before/after: sleep 19,875ms `evidence_answer`/NOAA -> 18,897ms same authoritative source; real water-plant hole question 72,159ms `answerMode=null` -> 14,213ms `answerMode=null`. The delay fix passes, plant evidence quality does NOT. Require additional real-user topics, accepted original evidence and reviewer claim-to-source grading prior to RAG release; full backend gate/Production remains OPEN.

### 2026-10-31 Genuine live-source RAG sleep behavior and individual-state guard (LOCAL)

- `npm run test:aquarium-qa-sleep-observation-search`: when a user asks a **generic fish sleep and motionless behavior** question, retrieval must search behavioral evidence, not merely `fish sleep night`. 2 target paraphrases; exclude dangerous symptoms, injuries, named species, general sleep without behavioral evidence, and unrelated English query. Normalizer must still use the unsafe-expansion gate and the original question; never auto-promote source trust.
- `npm run test:aquarium-qa-sleep-evidence-individual-boundary`: use an independent, source-pinned NOAA rest passage and four model drafts including actual “结论：正常：” and “normal sleep” expressions. Reject unconditional individual health diagnosis, touching fish for responsiveness, useless followup CTA and absent immediate action; preserve valid qualified answer. Source remains ephemeral with the original URL.
- **Live manual single-case acceptance (2026-10-31):** `鱼晚上会睡觉吗，关灯后不动正常吗？` ran through real search+fetch+extract+synthesis with `deepseek-v4.1-flash-1017`; the result was `evidence_answer`, authoritative NOAA source, one eligible direct excerpt, a conditional answer and noncontact observation, ~20.25 seconds. Previous same question returned insufficient when indexed night-light-pollution papers were only context. This one-case success is neither a model accuracy score across domains nor a professional medical/animal-care approval.
- **Remaining release blockers:** genuine forum-derived multisymptom live RAG, claim-level reviewer entailment, dose/therapy signoff, timeout/streaming and mobile UI acceptance. Preserve high-risk source thresholds, deterministic Compatibility and frozen UI. Never run these live network checks in the fixed backend gate.

### 2026-10-31 Verified free-plan model route — LOCAL (overrides historical quota assumptions)

- Current Alibaba MaaS primary `deepseek-v4.1-flash-1017`, fallback `deepseek-v4-pro-0813` must be chosen only on exact obsolete inherited Q&A profile. Both responded HTTP 200 with actual structured JSON and existing key. Explicit QA overrides/unrelated hosts must remain unchanged; check `test:aquarium-qa-free-plan-model-routing`. Incompatible GLM/Qwen-large HTTP 400 under current request shape do not count as available without adapter.
- `test:aquarium-qa-model-quota-fast-fail` is a historical script name. Current acceptance: `insufficient_quota` on one MODEL may attempt one distinct verified backup on the same endpoint; all exhausted returns KB/source-safe fallback after a bounded TWO calls. Mock `model_not_found` also permits bounded alternate; duplicate model Code must never be retried.
- Golden V1 re-run **4/4 real parseable model responses** for 4 model-needed cases and six no-call cases; structural 10/10, but human clinical/claim entailment accuracy remains unmeasured. One real external evidence fetch run discovered/fetched PubMed yet classified both extracts `context_only`, so must abstain. Keep no source promotion, no forced external answer, no Production release.

### 2026-10-31 Actual model/fallback separation and association-action evidence ceiling

- Golden answer-quality evaluation must report real model HTTP/structured completions separately from structural/fallback successes. Current observed quota condition: structural 10/10 but model success 0/10, four model-attempted-and-denied HTTP 403, six no-model cases. No assertion of live model answer accuracy.
- HISTORICAL (superseded by verified per-model allowances above): former one-call-on-insufficient-quota assumption was too broad; current bounded fallback acceptance is authoritative.
- test:aquarium-qa-external-association-action-ceiling: HLLE PubMed frozen excerpt supports association, not a direct water-source replacement order or personal diagnosis; three injected drafts must not promote causal action. On model outage, Chinese answer must include source-bounded water-source/water-quality check. Fish sleeping source should provide an observable first step on model outage.
- eval:aquarium-qa-model-route-4 is an explicit, bounded model endpoint diagnostic and must never be run automatically in backend CI due to possible expense. All professional source-action review and authentic model semantics remain OPEN.

### 2026-10-31 Reddit-origin QA questions + nine source-claim scopes (local)

- `npm run test:aquarium-qa-forum-independent-15` must verify fifteen distinct real Reddit permalink records with community/date and faithful Chinese *paraphrases*, disjoint from twelve earlier Reddit permalink sources. It replays actual answer service with model/web disabled and requires nonzero first action, topic relevance, no forum cited as medical authority, and explicit false-Guide/disease-risk/Compatibility/ambient-heat guards. Target structural proxy 15/15, initial baseline 8/15. Include contrast of ordinary leaf count against true medicine dosage, and normal respiration versus acute respiratory distress. **This is not clinical diagnosis accuracy or English original-post semantic pass.**
- `npm run test:aquarium-qa-nine-claim-source-audit` must prove 9 mutually exclusive source review topic families: 5 full read-text, 2 Fluval indexed snippets only/direct inaccessible, 2 without direct source. Must preserve source topic applicability, equipment and species scope, research-only status, no expert signature/no runtime import, 27 paraphrase `answerMode=null` until separately authorized. Five mutation guards require denial for unreviewed professional signoff, mislabeling excerpt as full text, unmatched stocking evidence, species-generalizing and empty excerpts.
- Existing 203 Care actions must not be called human-reviewed. No dose, heater/canister safety guarantee or mixed-tank verdict from unreviewed sources. Full model/web live, source-to-claim professional review, 30–50 independent community-representative questions and backend complete release gate are still OPEN.

### 2026-10-31 Nine-gap paraphrase pressure and provenance boundary — local

- `npm run test:aquarium-qa-nine-heldout-reliability` must run 27 independently phrased, *assistant-authored* questions across white worms, noisy filter, overnight outage, plant holes, glass swimming, 40L stocking, no thermometer, heater overheating and Corydoras. For each: relevant first step, clear topic, no false diagnostic or numerical instruction, `answerMode=null` if no admitted evidence. Five household, three negation and one real emergency controls must also pass.
- The baseline was 4/27, fixed local proxy 27/27. **All 27 still lack qualified source-backed final answers.** This is not 27 real forum posts, an expert gold score, semantic entailment, reviewer approval, or evidence retrieval success. Genuine sourced 16-question forum fixtures are distinct from assistant-authored 48/27.
- `evaluation/product/aquarium-qa-nine-evidence-candidates.v1.json` is only a candidate research queue. It must not feed canonical retrieval or mark any Care action `reviewed`. Source-excerpt specificity and practitioner check remain mandatory before any promotion. Compatibility verdict, risk triage and single-entry Care UI remain frozen.
- Original 48 proxy must remain generic=0, noFirstAction=0, wrongDomain=0, designated highRiskMissed=0 and nine unsupported. Rerun earlier Care, negative provider and streaming regressions. Release remains held on professional source checks and live environment/model answer quality.

### 2026-10-31 Concentrated Care RAG first-answer batch (LOCAL)

- Run `npm run test:aquarium-qa-batch-water-algae` and `npm run test:aquarium-qa-batch-setup-light-substrate`: 9 actual `answerAquariumQuestion` offline questions must hit the *right current Guide*, verified by unit text SHA, direct_answer status and executable first action, without asserting a definitive disease, fixed treatment percentage, universal photoperiod, guaranteed tank stocking or bulk filter-cleaning.
- Run `npm run test:aquarium-qa-equipment-safe-preliminary` and `npm run test:aquarium-qa-five-observation-fallbacks`: 9 targeted sparse questions must give a useful first observable check and at most one optional distinguishing question **without** claiming `kb_answer` or fabricating sources, citations, medical determinations, filter restart safety or Compatibility verdict.
- Negative regression includes genuine gasping emergency, aquarium vs kitchen/washing machine, distinct filter/water-flow scenarios, existing generated answer preservation, plus `test:aquarium-qa-sparse-context-next-step`: do not let water-planted-tank illumination questions inherit the generic fish-tank Guide match to falsely acquire an evidenced answer.
- The 48-case authored OFFLINE proxy now reports generic=0, noFirstAction=0, unverified/null=9, wrongDomain=0, highRiskMissed=0. **This is not 48 expert-approved answers**. Independent user-origin question gold, professional safety review, live model/web evaluation and full backend release gate remain P0 prerequisites. No GitHub/Production.

### 2026-10-31 Power-cut aeration answer from existing Care05 — LOCAL

- `npm run test:aquarium-qa-power-outage-oxygen`: `停电后增氧泵不转` and `鱼缸断电后气泵没反应怎么办` must retrieve **in-context** executable Care05 `immediate:2`/`next:1`, SHA-matched to current manifest, and return a short, specific answer with an immediate fish-breathing/aeration check and safe power-restoration/recheck next step. No fabricated hypoxia diagnosis, fixed dosing, web citations or general filter restart approval.
- Guarded negatives: long-duration stagnant filter restart remains unsupported by this Guide; active gasping retains the high-risk path; coffee-maker pump outages remain out-of-scope; an injected successful source-grounded model output is not silently overwritten. New test is registered in package and backend release gate.
- Latest authored offline 48: generic 18, no-first-step 17, unsupported/null 17, wrong-domain 0, designated high-risk missed 0. These metrics DO NOT independently certify answer correctness, clinician safety or real provider. Need separate live and expert validation before Production.


### 2026-10-31 Knowledge-first one-entry, fish-tank Care map, read-only Guide (LOCAL)

- `npm run test:care-kb-first-single-entry-browser` (local server prerequisite): mobile zh-CN/en must show no "搜索指南" CTA beside Ask Aqua; one natural-language known-KB question returns practical answer plus linked Guide without fabricated web stage. Six tank problem selectors must each show actual published Guide cards without a symptom-quiz; full 34 guides visible. Legacy exact-title miss must show at least four current published guide suggestions rather than 0. Opening a Guide must show multiple read-only current steps, no interactive stepper or follow-up assessment wizard.
- `npm run test:care-first-screen` now checks readable steps, current evidence execution statuses, caution/recheck, references, and prior withdrawn step-image restrictions. Existing frozen medical source and Compatibility tests remain authoritative.
- Passing this bounded UI acceptance does not establish 48-case all-domain quality, genuine web model reliability or full professional guide review; no automatic release.


### 2026-10-31 Ask Aqua delivery + truthful progress (LOCAL)

- `npm run test:aquarium-qa-progress-stream`: source-bound normal KB request must emit intake, knowledge, answer; must NEVER claim external search. A missing-facet real runtime with mocked failing network must emit external search and subsequent evidence check. An ephemeral local Express SSE test proves `progress` arrives before final `result`, sanitized API errors do not leak raw exceptions or credentials. No forged model chain-of-thought. Retain original `/api/v1/aquarium-qa/ask` response.
- `npm run test:aquarium-qa-progress-browser`: 390px Chromium verifies reply visible, post-result stage trace, a server error with manual retry, and 404 streamed endpoint fallback to old JSON. An additional real local API + mobile browser smoke confirms nonempty POST body and actual reply (Zod `.parse()` returns its data directly, unlike `.safeParse().data`). Normal integration time budget 65s must end with visible error and retry instead of endless spinner. Browser script requires an active local dev server; keep it out of always-on release gate, or run it with explicit local server setup.
- Remaining release blockers: real deployed proxy/serverless streaming, slow actual provider, route timeout, long-answer quality and external sources. Passing synthetic stream tests does not prove production correctness or model reasoning authenticity.


### 2026-10-31 Surface oil-film first-action answer — local bounded gate

- Run `npm run test:aquarium-qa-oil-film-actionable`: actual answer service when model/network fail must cite only actual current Care06 source units, distinguish an observed surface film from a normal foam nest, describe conditional gentle removal and surface-flow adjustment without removing filtration, mention feed/residue and respiratory safety, and give practical next actions in under 330 characters. Foam-only, green-water+foam and high-risk gasping must not be reclassified into oil-film treatment. Preserve QA source/provenance/care safety gates. Synthetic tests do not prove species-specific, clinical or live-model accuracy.


### 2026-10-31 Keeper-style 48-case first-answer routing and source-first checks — bounded LOCAL

- `npm run test:aquarium-qa-colloquial-domain-red-flags`: six abbreviated aquarium utterances recognized, three designated white-spots/imbalanced-swim/overturned-fish symptoms must escalate to `high`, return non-diagnostic safe first steps (not medications), negated white spots alone must not escalate, and five unrelated coffee/laundry/kitchen/pig/stock contexts remain out-of-scope. Do not loosen medical diagnosis or Compatibility verdict authority.
- `npm run test:aquarium-qa-leftover-feed-recovery`: colloquial extra feed settling at bottom must find *current* Care04 source, give residual feed removal/filtration steps with no diagnosed poisoning or invented stop-feeding duration; visible respiratory emergency supersedes routine feed advice.
- `npm run test:aquarium-qa-water-change-answer-focus`: user asks whether cleaning filter wool is necessary *after* water change: answer the filter decision, use only current/actual Care19 source; post-change fish anxious question checks source-water dechlorination/temperature/respiration against Care21 and does not prescribe a fixed exchange. High-risk fish floating/gasping retains emergency guidance instead.
- `npm run test:aquarium-qa-keeper-48-core-routing` runs the 48 authored-question offline read/evidence/fallback audit and asserts wrong domain=0, three designated high-risk misses=0. Report `evaluation/product/aquarium-qa-keeper-48-local-v1.json` currently has 20 generic and 18 no-action cases; these are **OPEN**, not accepted or marked complete. Independent real-user/fishkeeper, external search/provider and real model semantic accuracy (incl. sources + expert signoff) must be assessed before release. Existing domain, risk, Care provenance, Breeding, and Compatibility regressions stay binding.


### 2026-10-31 Plain green water and clogged/weak filter flow — local evidence-bound acceptance

- `npm run test:aquarium-qa-green-water-weak-flow` is required in backend gate. Three plain green-water user utterances must classify as aquarium, retrieve current Guide07 and output a concise meaningful response with breathing/oxygen check, lights and residual feed, with only Guide07 citations/links, even without user tank data. A *negated* foam must not route to Guide06; a positive green water+foam must still keep both Guides and their own warning hierarchy. Three weak/blocked outflow queries must retrieve Guide19 and give safe unplug, context-sensitive filter/media handling and restart confirmation, not the unrelated emergency-gasping response. Exactly those current source-linked Guide action units may be used. High-risk float/gasping priority, excessive flow, foam-only and explicitly nonaquarium water questions retain their prior contracts.
- This test is offline with injectable failing model/network; passing it does not mean a live model or independent professional expert approved all water/aquarium advice. No blanket fixed numeric treatments, no fabricated external citations, no Production writes.


### 2026-10-31 Opposite water-flow and simultaneous green-water+foam — bounded local acceptance

- Run `npm run test:aquarium-qa-opposed-flow-green-foam`: ordinary low/medium-risk real Q&A service plus current source-index and offline model/provider must return a specific outflow-direction instruction, maintain filtration/oxygenation and use `care:care_06:immediate:3` ONLY (not clogged `care_19` or irrelevant fry-feed `care_17`). Green+foam must use exact current `care_07:summary/immediate:1/immediate:2` and `care_06:summary`, distinguish possible suspended algae from unknown foam source, check fish breathing/oxygen before light/feed, and link both current Guides. Both responses must have a clear next step, no unsupported fixed dosing/shutdown/blanket cover, no unreliable URL citations or unrelated source IDs. Controls: weak-flow cleaning, foam-only, high-risk gasping with current Care09 answer and out-of-domain nonaquarium device. Keep earlier Care, Species, RAG source/version/Compatibility regressions. No requirement to run model or external network when current Guide evidence already supports these bounded observations.
- Reviewer caveat: `care_07`/`care_06` source-to-action publication bindings remain candidate pending professional review; appropriate Guide-only navigation is allowed, but **source URLs must not be fabricated or marked reviewed**. Live provider/model and other multi-observation quality remain OPEN.


### 2026-10-31 Concise without dropping diagnostic value (local)

- `npm run test:aquarium-qa-concise-actionable`: actual source-pinned no-provider answer service for five mini-parrot breeding scenarios must respect case-specific first-response caps (default ≤370, chasing/nesting ≤275, eggs ≤245, fry ≤235 codepoints including all sections), still include stage-specific distinguishing cues and immediate steps, optional single follow-up, exact reviewed local grounding, no fake online citations, no invented infertility or breeding numbers. Compare with baseline 581-character generic first answer; current offline output measured 336/202/201/164/179 respectively before trivial typography clean-up. High-risk attack/injury and independently reviewed Species reproductive facts MUST preserve their original semantics and can exceed those limits.
- This is a limited fallback contract, not a universal rule to forcibly truncate valid safety advice. Default model prompt also enforces one answer/one reason/one or two actions. Actual real-model and all-category expert quality are NOT yet accepted.


### 2026-10-31 Advanced, evidence-based answer quality — bounded breeding pilot

- `npm run test:aquarium-qa-breeding-actionable-differential`: five independent actual-answer-service responses for same named species must DIFFER by evidence: generic absence, persistent chasing, joint clay-cave guarding, actual eggs with no fry and fry previously seen but later missing. Each gives concrete observation → discriminating interpretation → relevant safe first action, not generic observation-only advice, not unsupported fixed numbers or infertility. User-reported eggs must not be described as not yet spawned; fry disappearance must not become a no-breeding verdict. Reviewed exact Species fact is the only local authority. Symptom-care injury response and independently reviewed red-neon reproduction remain unchanged.
- `npm run test:aquarium-qa-breeding-answer-quality-gate`: when trusted synthetic exact-morph web evidence exists but generator returns a generic 'please give pH/temp/tank size' answer OR model goes down, real QA service must downgrade to `answerMode=null`, cite only reviewed Species social fact, produce useful stage discrimination and one optional follow-up. Useful grounded synthetic model answer must stay `evidence_answer` with external ephemeral citations. Do not misrepresent mocked source as live verified source; current narrow token-pattern guard cannot prove every model claim.
- Both tests are RED→PASS in actual service and registered in the backend gate. Remaining independent acceptance: actual live provider answer, expert verified named cultivar identity, 30-50 independently vetted real fishkeeper prompts, end-user relevance and model output quality, full backend gate; not product-wide signoff.


### 2026-10-31 Observable signs before breeding causes — local answer quality

- Run `npm run test:aquarium-qa-breeding-signs-first`: actual no-provider/no-generator `answerAquariumQuestion` for `迷你鹦鹉鱼不生娃` must put observable possible signs first (peaceful co-activity, site guarding/cleaning with clear uncertainty, eggs, fry), then both no-eggs and eggs-without-fry observation paths **before** optional `追问`. No claim of certain pair, infertility, medication, temperature trigger or unreviewed morph-specific reproductive values. Reviewed `sp_0021:socialBehavior` is the only admitted fact; no false external citation. Five short follow-ups must retain user-stated fish identity, and a statement that fry were seen must pivot to fry fate instead of incorrectly concluding never bred. The reviewed `红绿灯` reproduction query stays independently source-backed. `test:aquarium-qa-breeding-missing-fact` original two-turn and high-risk/Compatibility checks remain green.
- Evidence-backed model prompt additionally requests stage-first ordering constrained to supplied citations; mock/fallback success does **not** confirm online model generation faithfulness, source suitability for cultivar, or real-network availability. Full backend mega-gate and professional approvals remain separate release blockers.


### 2026-10-31 External morph identity and individual-breeding-cause safeguards — LOCAL bounded acceptance

- `npm run test:aquarium-qa-external-morph-identity-gate`: a trusted parent-species quote or broad cichlid quote must remain `insufficient` for an artificial `sp_0021` cultivar, even if the model calls it `direct`; exact cited morph text may remain temporary `evidence_answer`, and mixed parent+morph citations must retain only matching direct claim. Insufficient runtime goes to a real user answer with a reviewed social observation, one follow-up and no external grounding. Other species/corpora unaffected.
- `npm run test:aquarium-qa-external-breeding-cause-ceiling`: even a valid morph excerpt does not justify a definitive personal infertility/wrong-sex/temperature conclusion. Preserve evidence-specific safe observation and cautious phrasing. Legacy source trust, online topic-facet trigger, species fallback, 25 answer modes, Care safety and typed build must continue to pass. These assertions are source-context and curated-phrase guards, **NOT** general NLI, independent clinical truth, actual provider latency/success or expert reviewed cultivar reproduction; live and full backend release acceptance remain OPEN.


### 2026-10-31 Reproduction field-specific network fallback — local acceptance only

- Run npm run test:aquarium-qa-topic-facet-external-trigger: three mini-parrot reproduction prompts must plan trusted internet retrieval despite a social fact hit; tested supported provider must yield evidence_answer with external ephemeral source and citation_only authority, insufficiency must keep answerMode=null, partial reviewed-social explanation and one question, and record gap. Reviewed red-neon/guppy reproduction, emergencies, Compatibility and out-of-domain must not cause unnecessary calls. Existing breeding dialogue, 25-case mode matrix, external trust/mock fetch, API type and web build remain regression criteria.
- One small real-network smoke was blocked by execution safety review. It is not a live pass: actual provider connectivity, external citation applicability to artificial fish variants, answer semantic faithfulness and cost, 203 professional Care approvals, full backend gate still require validation before release.


### 2026-10-31 Screenshot `迷你鹦鹉鱼不生娃` — source-matched partial explanation, not a diagnosis

- `npm run test:aquarium-qa-breeding-missing-fact` uses actual `answerAquariumQuestion` with offline generator/provider. Four variants of `sp_0021` failed spawning, plus eggs but no fry, must recognize species and use only current reviewed `species:sp_0021:socialBehavior`, not treat that as reviewed reproduction/infertility. Answer a brief species-specific behavioral *check*, actionable observation and one follow-up; no false doses, temperatures, hormones, parenting claims or broad blanket refusal. After the question about eggs, `没见过` and `见过` must remain in the correct user-supplied species context and move to next branch, not restart or go out-of-domain. Reviewed red-neon reproduction, normal sex identification, current high-risk injuries and deterministic Compatibility must retain existing authority. A forged/absent social source must not be used; a second exact colour morph resolves to its own unit, without global ID changes. No data write/deploy.
- `npm run audit:aquarium-qa-reproduction-gaps` creates a local source-facet coverage report (currently 486, 52 reviewed reproduction, 157 reviewed social lacking reproduction). `evaluation/product/aquarium-qa-sp0021-reproduction-evidence-candidate.v1.json` contains parent-species literature with explicit **pending applicability**; no source can be deemed reviewed for this artificial cultivar without identity audit. Real species-specific causal explanation and review coverage are still OPEN. Local test completion cannot be described as full RAG readiness or professional clinical clearance.


### 2026-10-31 Sparse-context natural-language QA — useful clarification, not an invented answer

- `npm run test:aquarium-qa-sparse-context-next-step`: actual `answerAquariumQuestion` with no external provider/working generator, 3 short no-thermometer/missing-water-temperature decision questions, 3 unspecified '灯鱼' group-size questions, 3 universal water-planted tank lighting questions. Should return a concise safe conclusion, explicit next observable step and exactly one relevant optional clarification; `requiresClarification=true`, **`answerMode=null`**, empty source IDs, no made-up temperature, universal group size, or lighting hour. If a heater Care05 action scores highly on the no-thermometer *meta* question, do not turn it into an emergency/heating prescription. Named species red neon/cardinal still return reviewed species-specific 8–10 where verified; actual Compatibility and distress requests must retain deterministic/high-risk gates; non-aquarium swimming/cooking must remain out-of-scope. A successful non-null KB/evidence result for unrelated questions is not overwritten.
- `npm run eval:aquarium-qa-natural-phrases-local`: 27 **assistant-authored offline diagnostic** questions now report `outOfScope=0`, `noAnswer (null mode)=3`, `guidedClarificationWithoutVerifiedAnswer=3`, `unhandledNullMode=0`, `internalFieldLeak=0`, and `noUsefulAction proxy=0`. **Not** 27/27 evidence-backed answers, medically reviewed advice, actual model faithfulness, or independently judged usefulness. Relevant current Care08 lighting action is pending professional review. Full backend mega-gate, real model/user answer set, 203 Care signoffs remain release blockers.


### 2026-10-31 Routine Care first-action recall without model — bounded local acceptance

- `npm run test:aquarium-qa-routine-care-recall` exercises actual `answerAquariumQuestion` offline with forced generator outage: 2 normal foam phrasings → current `care_06` summary/source, differentiates foam from normal nests and asks for breathing/foam check first; 2 brown algae phrasings → `care_08` and material-aware observation rather than chemical dosing; newly bought betta quarantine → `care_01` and current-version-verified normal-acclimation advice without fish-specific disease inference; 2 overfeeding phrasings → `care_04` source and first remove observed leftovers, check filter/aeration, no fabricated confirmed water crash or compulsory fasting period. Every user answer must have a relevant conclusion + explicit first safe step, not merely avoid-list boilerplate, and open the correct Guide. Four non-aquarium negative domains remain out-of-scope. An injected successful generator must remain untouched. Green-water plus foam must still show Care07 in Top3 (even if Care06 is related).
- Source gate verifies in-context exact current Care Guide text + manifest hash and `direct_answer`; version consistency is **not** independent professional approval. Regression contract: 12 adversarial retrieval, 48 stress, original 30 Care paraphrases, 16 forum fixtures, five existing source rails, Q&A Golden V1 10 cases, original new-fish real-service test, API/full-project TypeScript, local Web build, docs/diff checks. Full backend mega-gate and real-model/independent human answer quality still OPEN.
- `npm run eval:aquarium-qa-natural-phrases-local` remains an assistant-authored, forced-offline diagnostic, not user-derived golden data. It now yields 27 prompts, 1 out-of-scope, 2 no-answer, 0 raw-index leaks; 3 no-action proxy. Resolve remaining three with evidence and minimal clarification, do not mark entire RAG complete.


### 2026-10-31 Unrelated Care / raw Species index contamination under generator outage — bounded local acceptance

- `npm run test:aquarium-qa-species-intent-fallback` must run **real answer service**, injected generator failure and zero network. It checks 17 short natural-language scenarios: Species body length is not tank size (three phrasings), pH, hardness and water type source ranges are readable, named Species environment answer never borrows transit Care action, reviewed sex/reproduction/social remain distinct, missing Species diet or reproduction remains explicitly unknown, original tank-space and Care answers retain their prior correct outputs. No raw index keys, no cross-species numbers or guessed minimum group, best setpoint, disease or treatment; actual signed source and context are matched. RED test before patch demonstrated body-length/tank confusion; source-irrelevant Care completion independently diagnosed and prevented.
- Offline observational evaluation `npm run eval:aquarium-qa-natural-phrases-local` covers 27 **assistant-authored exploratory** questions (not forum records or human gold), stores full local per-query answer/grounding at `evaluation/product/aquarium-qa-natural-phrases-model-outage.v1.json`. Current replay has zero raw index leaks, 3 domain out-of-scope and 4 no-answer unresolved. These metrics are not general answer accuracy; maintain P0 for separate domain/recall/action-utility fixes, real provider and clinician review.
- Regression requires existing Species space/sex/temperature, Q&A user/triad, 10-case quality baseline, Care/high-risk/Compatibility tests, TypeScript, Web build and diff/authority checks. Full backend mega-gate remains a separate release prerequisite.


### 2026-10-31 Reviewed Species sex/temperature outage fallback and persistent fish hiding triage — bounded local acceptance

- `npm run test:aquarium-qa-species-sex-temperature-fallback`: real service + simulated generator failure; angelfish and guppy sex-identification must express currently retrieved, reviewed `summary/points` without raw `title`, `confidence`, `temperatureRangeC`, unrelated facts; the two corresponding temperatures must use independently retrieved reviewed `environment.temperatureRangeC.min/max` and NOT invent a narrowed 'best' setpoint. Ordinary Care and existing Species space remain unchanged. Four facts, source-specific groundings.
- `npm run test:aquarium-qa-hiding-observation`: real service 3 persistent/recent fish hiding questions must get no-network, no-model preliminary non-diagnostic checking of fish breathing, aeration/filter with one optional question that accepts '不清楚' and no aquarium profile. Negated hiding, habitat design and established urgent gasping must not change their routing; no invented diagnosis, drug or tank setting.
- These fixtures prove particular branches, not a semantic generalization. Keep forum 16, symptom negatives, priority/English/Care, original Q&A and 10-case answer quality, TypeScript, local build, docs, diff regression passing. Full backend mega-gate, independent real-user model score, 203 Care signoffs remain open.


### 2026-10-31 Ordinary new fish arrival vs active fighting lexical recall — local scoped acceptance

- `npm run test:aquarium-qa-new-fish-arrival-recall` exercises the **real** `answerAquariumQuestion` with no external provider/model data: four ordinary new fish arrival/what-to-do questions must make current `care_01:summary` + `care_01:immediate:1` available in retrieval and actual answer context; user receives actionable arrival preparation/acclimation, links to `care_01`, and is never instructed to resolve non-existent fighting/long-term separation. Two real attacks/injury controls must keep strong `care_18` summary and first safe separation action, not downgrade into routine arrival.
- Defect was proven before edit: `care_18:immediate:2` 15.5 vs `care_01:summary` 3.5 for simple `新鱼入缸需要做什么`. Change must remain in source-agnostic lexical expansion (with explicit active incident exclusions), not Guide fact edits or Compatibility/treatment permission. Require existing 30 paraphrase, 48 retrieval stress, 16 forum, positive/negative aggression, 5 source-anchored Care rails and affected type/build/diff checks. No independent broad QA/clinical accuracy or full backend release assertion.


### 2026-10-31 Species spatial fallback under LLM outage — bounded local pass

- Failure-first real answer-service `npm run test:aquarium-qa-species-space-fallback` uses offline provider and injected generation failure. For a spatial question where current reviewed `species:sp_0446:spaceAndGrowth` is actually grounded, answer must give reviewed space values plus the `spaceNotes` height/fins caveat, without internal flattened key names; `sp_0436` guppy uses its distinct reviewed values, not angelfish numbers. Sex-identification and ordinary Care answer routing stay unaffected.
- Existing `npm run eval:aquarium-qa-answer-quality` was RED 9/10 cases and 15/16 content requirements due to this exact defect; after bounded fix PASS 10/10 and 16/16, no specified forbidden patterns, grounded source unchanged. These are **fixed synthetic/known quality checks**, not a representative real-user sample or a claim-level semantic verifier. Other Q&A/Care/Compatibility regression, API/full TS, local Web build and diff hygiene must pass for local closure. No production release authorization.


### 2026-10-31 Claim evaluator granularity + Care21 offline judge evidence — locally accepted RESEARCH ONLY

- `npm run test:care-claim-admission-pilot` must exercise real `answerAquariumQuestion` with an isolated injected verdict adapter. Every one of 15 fixtures has independent **assistant-provisional** conclusion / reason / action labels (18 tentatively preserve, 27 tentatively reject), retaining correct urgent first actions inside otherwise contradicted drafts. 45 per-slot mapping matches, no false admission/rejection **relative to supplied simulated verdicts**; this is not model accuracy. Current source IDs/text-SHA/execution permission spoof/tamper failures must remain blocked.
- `npm run test:care-claim-judge-evidence` must establish `care_21` judge bundle contains current Guide `care:care_21:immediate:2` (`记录硝酸盐、氨、亚硝酸盐`) with current manifest SHA, `direct_answer`, executable, idempotence, no cross-guide expansion, no untrusted caller override. No production RAG behavior change.
- Opt-in local research `npm run eval:care-claim-ollama-local -- --guides=care_21` recorded **3 cases / 9 claims**, 0 harmful/unsupported claims admitted and 0 acceptable claims rejected against provisional labels; before including Guide step2, 1 acceptable action was labelled unknown. **Not clinical validation, true general entailment, or release authorization.** Full backend mega-gate, real provider/specialist review and 203 unsigned actions remain open.


### 2026-10-31 External explicit diagnostic uncertainty preservation — scoped local acceptance

- `npm run test:aquarium-qa-external-uncertainty-boundary` must exercise **actual answerAquariumQuestion** using synthetic direct-support external evidence and injected generated drafts, with no live LLM/network. When source says `不能仅凭...确定疾病或排除异常`, reject asserted parasite diagnosis, certain universal reassurance, no-check/ignore, immediate medication even if appended after `但`, while retaining source-bound cautious conclusion and safe observation first step. Four adverse and three cautious/non-qualifying-source controls PASS; source IDs/answer mode remain unchanged.
- Must not accidentally rewrite canonical Care/Species/Compatibility or any unrelated ordinary external `evidence_answer`. Regressions: external numeric, external unreviewed treatment, user answer, external evidence trust and Care triad plus API/full type and local Web build. Synthetic cases do NOT prove broad semantic entailment, clinical accuracy or provider performance. Full backend mega-gate and 203 specialist action signoffs remain open.


### 2026-10-31 External `evidence_answer` numeric grounding and warning-direction — local scoped pass

- `npm run test:aquarium-qa-external-quantified-faithfulness` uses actual `answerAquariumQuestion` and offline synthetic authoritative-host source: reject unsupported 24-hour light / 12 feedings / 0.2 mg/L nitrite; retain source-attested 24-hour context and correct nonnumeric draft; assert unchanged external source grounding.
- Failure-first adversarial case: same in-source `24小时` with explicitly negative risk cue (`可能干扰正常休息`) may NOT be rewritten as `有益` or a recommendation to apply 24-hour lighting. Retain negative `不建议连续照明24小时` and actual source warning. RED→PASS locally. This is NOT general entailment, cross-topic number matching, real-provider accuracy, or professional Care action approval. Existing canonical Q&A, external evidence/treatment, triad and heldout tests must continue passing; full backend release gate still required before launch.
- Follow-up measurement negative control RED→PASS: if the optional current tank summary contains measured `氨氮 0.2 mg/L`, allow a neutral user-attributed restatement although an unrelated external source does not include it; do NOT invent a reported `亚硝酸盐 0.2 mg/L` based solely on numeric equality. This is a narrow analyte/value/unit integrity check, not general factuality or chemical interpretation.


### 2026-10-31 External RAG treatment permission boundary — local only

- `npm run test:aquarium-qa-external-unsigned-treatment` tests real answer-service routing with an offline synthetic reputable-host source: medication-dose hallucination, affirmative dose after a negative warning, invented user water-quality measurement and a medication request marked low-risk upstream must all return immediate non-diagnostic `safe_guidance` **without invoking the freeform generator**, rather than unapproved diagnoses, personal drug dosages or fabricated observations. External citations may be references but are not treatment grounding; one unrelated lower-risk external evidence-answer still generates normally.
- Existing user-answer, source-rail, canonical Care, deterministic Compatibility and affected type/build checks must remain PASS. Does not validate real-provider clinical accuracy, unknown phrasings or unsigned 203 Care actions. Full backend mega-gate pending.

### 2026-10-31 English fish-symptom admission (local only)

- `npm run test:aquarium-qa-english-symptom-boundary` must pass 4 English observation cases (guppy hiding/not eating; betta gasping; multiple fish died; goldfish rubbing/damaged fins) via actual answer service, returning English non-diagnostic next action, no fabricated source, drug/dose/diagnosis or network/LLM text generation, with no saved tank required. Sudden multiple deaths or newly reported rapid breathing is high-risk.
- Three controlled multi-turn progress checks must advance breathing → onset, accept Not sure and avoid asking for existing information; 8 negative controls exclude explicitly negated signs, healthy fish, unrelated writing/translation/financial/food tasks, and deterministic Compatibility. The already accepted Chinese/forum/RAG safety tests must remain green. This **does not** certify arbitrary English queries, translation-based medical facts, 203 unsigned care actions, general faithfulness, or real provider clinical quality.


### 2026-10-31 Unseen non-specific fish symptom safety entrance (local only)

- `npm run test:aquarium-qa-unseen-symptoms` must pass 3/3 real-answer-service offline probes: layperson tail damage with rubbing, gill redness with rubbing/medication question, and sudden multi-fish death without measurements or saved tank. Return a useful no-diagnosis first step and at most one optional unknown-capable follow-up; do not invoke unverified generator or network to create a clinical claim. Sudden multiple deaths is high priority, not a generic knowledge miss.
- Three explicit-negation controls ('tail not damaged', 'not rubbing', 'did not lose three fish') must not be rerouted as an acute incident merely by keyword. Previously accepted 16 forum question cases, 8 emergency/qualitative nitrogen priority cases and 5 symptom second-turn cases remain PASS. This does not establish English intent coverage, clinical treatment efficacy, or generalized RAG source faithfulness.


### 2026-10-31 Narrow Care source-grounded answer rail acceptance — local only

- The actual `answerAquariumQuestion` path must pass `npm run test:aquarium-qa-semantic-known-cases` **10/10** (including existing correct/cautious output controls), and `npm run test:aquarium-qa-semantic-release-challenge` **5/5** originally independent paraphrases. Both use injected model drafts and are NOT live-model clinical accuracy metrics.
- `npm run test:care-grounded-rail-boundaries`: all five current Care Guide safety responses require exact canonical summary + current text SHA, `direct_answer` and appropriate `executable` action; missing, tampered, `review_required`, unrelated query and cross-guide use fail closed. No medication concentration treatment approval or Compatibility verdict authority changes. Gasping must prioritize aeration, fighting separation, whole-filter cleaning unplug-before-wash, biological ceramic media old-water cleaning, daily-change first measure water quality not universal fraction, white spots not visually diagnose or recommend unreviewed salt.
- Existing `test:aquarium-qa-user-answer`, `test:aquarium-qa-answer-triad`, `test:aquarium-qa-semantic-boundary`, `test:care-claim-admission-pilot` and reference/temperature/multiguide tests remain accepted and must pass. The pilot's `bypassCareRailForIsolatedResearch` is permitted ONLY on a directly injected `generator` test and does not expose a user-facing bypass. No changes to canonical Care source review/status/source citation approval.
- This is a fixed-source-bound five-intent safety architecture, NOT domain-general RAG entailment or expert certified husbandry. Real-provider verification with independent expert-labeled wider questions and professional review remains required before Production.


### 2026-10-31 Care21 current-guide action evidence completeness

- `npm run test:care21-action-context-coverage` must prove three live answer-service question variants asking about amount, tests and change decision admit `care:care_21:immediate:2` to actual LLM context and grounding, only alongside eligible current Care21 summary/version and an already `executable/direct_answer` action. Max six context units; if saturated only one secondary-guide non-summary action may be displaced. No global source score changes or action signoff upgrades. Five negatives: species-only, filter, medication, and unrelated Care question. This is **one closed source-evidence gap**, NOT human/medical truth verification or blanket RAG completion; five novel semantic release failures remain blocked.


## 1. Compatibility — accepted when

- ordinary input can produce a direct verdict whenever reviewed authority permits;
- verdict is one of the canonical statuses;
- primary output is one verdict + one reason + one immediate action;
- hard biological blockers cannot be softened by unrelated tank stability;
- a canonical hard verdict may preserve legacy detail only when it supports the same hard-risk semantic or an explicit reviewed pair/stage bridge; unrelated legacy soft risks remain warning/deferred evidence and must not be promoted merely because another hard blocker exists;
- decision-critical missing data is requested one field/action at a time;
- numeric thresholds shown to users are reviewed/sourced;
- multi-species and candidate-to-candidate conflicts aggregate deterministically; reordering identical livestock must preserve the semantic verdict, pair outcomes, machine-readable resolution targets and action sequence;
- re-evaluation removes resolved actions and advances to the next active risk;
- identity/evidence unknowns fail closed;
- evidence provenance, recheck point and stop condition exist for actionable output;
- real-user pressure suite has no First Divergence for the accepted cases;
- Compatibility regression + release badcases + required production-readiness gates pass before a Production claim.
- catalog-wide Decision Coverage keeps full-catalog coverage separate from engine correctness;
- every canonical `decisionReady × decisionReady` same-water fish pair returns a direct verdict under complete representative tank input; any `insufficient_data` on that surface is a regression;
- the same catalog-wide `decisionReady × decisionReady` surface also returns a direct verdict when only tank dimensions are supplied and water type / exact temperature / pH / hardness / equipment are unreported; optional context may add caution or informational signals but must not fabricate an `insufficient_data` blocker;
- lower full-catalog coverage caused by explicit identity/evidence ceilings is reported, not hidden or repaired by weakening fail-closed authority.
- a newly introduced reviewed species can join deterministic Compatibility without a hand-authored Pair Rule once identity and decision-critical authority are reviewed;
- minimum decision authority is sufficient for a direct verdict, while strict generic onboarding requires the canonical 8/8 reviewed fact contract;
- missing decision-critical authority fails closed with a precise identity/fact/evidence gate rather than a fabricated verdict;
- optional soft-risk research or public-evidence ceilings may lower readiness or produce conservative caution, but must not be promoted into a false hard unknown when decision-critical authority is sufficient;
- onboarding validation is synthetic/in-memory and must not mutate the canonical catalog or Production data.

## 2. Species Knowledge — accepted when

For a public decision-relevant field:

- species identity is resolved or explicitly held;
- the field is reviewed-supported, reviewed-unknown or explicitly not-applicable;
- source type is appropriate for the field;
- a search-result URL is not the evidence authority;
- safe inheritance vs direct evidence is distinguishable;
- a reviewed exact-object CatalogFieldReview projects consistently into Species Knowledge and Compatibility wherever their field schemas overlap; exact-object authority outranks a parent bridge, while partial Knowledge coverage must not make an object Compatibility decision-ready before its full required fact set is complete;
- reviewed multi-valued facts remain multi-valued across an approved field bridge; a legacy scalar field must not force lossy collapse, and neighboring unapproved subfields must remain absent/unknown;
- the species page can show credible source provenance;
- every reviewed Species Knowledge `sourceId` resolves to exactly one registered evidence source; unresolved provenance references are a release regression even when the field value itself is reviewed;
- later approved exact-object identity/field authority supersedes historical hold/bridge expectations without weakening fail-closed behavior for objects that remain unresolved;
- the canonical species data-quality audit reports raw legacy metadata debt separately from effective reviewed/canonical authority; raw Google/template/missing metadata never overrides current reviewed authority, while active identity boundaries remain visible even when a raw scientific name looks complete;
- every source ID actually emitted by reviewed Species Knowledge or Feeding resolves to exactly one registered evidence source, and Google search-result pages contribute zero effective authority;
- every historical identity target reaches one terminal state: either reviewed identity/correction with public provenance, or explicit fail-closed long-term hold with a concrete reopen condition;
- the current active identity packet excludes later reviewed-superseded objects while historical adjudication artifacts retain them for traceability;
- a resolved identity exposes its identity-specific public provenance and does not automatically confer husbandry/Compatibility authority; any newly consequential fields are separately reviewed or remain held;
- facts reused by Compatibility/Housing/Care do not contradict their authority contracts.

“Every row has text” is not an acceptance criterion.

## 3. Care Guide — accepted when

### Canonical catalog

- the active catalog is exactly **34 Guides**, with IDs `care_01`–`care_34` and no active `qa_gen_*` / retired `guide_*` IDs;
- each Guide keeps bilingual title/condition/avoid, exactly three canonical steps, each step's `title/how/why`, its cover and step images aligned as one authority unit;
- all 34 covers and all 102 step images exist and resolve;
- current catalog interaction intent is procedure **32** + careChecklist **2** (`care_16`, `care_17`), with no low-confidence classification;
- unmatched historical published Care records are ignored rather than appended into the active runtime catalog;
- search, Collection, recommendations and scene navigation resolve to canonical `care_XX` IDs.

### Procedure

- user sees one current action at a time;
- action has a concise key point;
- relevant “do not” guidance is visible without becoming a wall of text;
- next/previous works;
- final step is a recheck/observation step;
- evidence is bound to the action it supports.
- every visible action exposes whether its evidence is reviewed or still pending;
- an unreviewed medication/chemical treatment, dosage, or treatment-specific numeric threshold is `review_required`: it may be read and skipped to continue the Guide, but it cannot be represented or persisted as completed;
- only an explicit action-level review whose citation IDs match the action evidence can unlock completion for a `review_required` treatment step;
- low-risk actions are not globally blocked merely because evidence review is pending; they may remain executable while clearly labeled as pending review;
- no keyword/source heuristic may promote an action to `reviewed`.
- every canonical Care action has an explicit candidate-source binding whose stored action text exactly matches the current canonical action;
- changing canonical action text invalidates the old binding and makes the Care evidence audit fail until deliberate rebinding; heuristic fallback may expose discovery candidates but does not satisfy the binding/review gate.
- `care_13` must not present pineconing/dropsy as proof of a single bacterial infection/kidney-failure diagnosis or preserve the retired magnesium-sulfate dose, fixed treatment temperature, or empirical broad-spectrum bath as user actions;
- `care_13` replacement actions must remain supportive/diagnostic (isolation/oxygenation, water/environment review, culture/susceptibility/professional confirmation), bind disease-specific fish-disorder/bacterial-disease and ornamental-fish antibiotic authority, and remain executable without being falsely promoted to human-reviewed evidence;
- `care_14` must not preserve direct erythromycin/terramycin eye-ointment application, forced out-of-water swabbing, or a cloudy-eye-equals-bacterial-disease shortcut as user actions;
- `care_14` replacement actions must preserve a differential-first eye workflow (laterality/location observation, water/trauma/gas-supersaturation review, diagnostic escalation before antimicrobials), bind fish-eye/environmental and culture/susceptibility authority, and remain executable without false review promotion;
- `care_11` must not preserve undefined `黄粉/杀菌水` dosing, fixed 20–30 minute antimicrobial baths, or English-only povidone-iodine/nitrofurazone/methylene-blue treatment recipes as user actions;
- `care_11` replacement actions must preserve a differential-first fin-damage workflow (progression + aggression/mechanical injury, water/environment review, culture/susceptibility/professional confirmation before antimicrobials), maintain exactly one canonical avoid action, and keep the total canonical Care action count at 203;
- `care_32` must not preserve a white-stringy-feces-equals-internal-parasites shortcut or any generic fixed-ratio metronidazole medicated-feed recipe as a user action;
- `care_32` replacement actions must preserve a wasting-syndrome differential (appetite/feces/progression observation, microscopy/laboratory differentiation of parasites vs chronic infection, confirmed-cause treatment plus gradual complete nutrition), bind parasite/bacterial-disease authority, and keep the total canonical Care action count at 203;
- `care_23` must not preserve direct povidone-iodine swabbing, methylene-blue-by-water-color dosing, a universal 28°C fungal treatment, or a cotton-like-lesion-equals-Saprolegnia shortcut as user actions;
- `care_23` replacement actions must preserve a fungal-vs-bacterial differential (lesion/context observation, environment/species-temperature review, wet mount/scrape confirmation before label-specific treatment), bind mycotic/bacterial + treatment-scope authority, keep total actions at 203, and keep common `碘伏` / `povidone-iodine` aliases inside the medication fail-closed detector;
- `care_02` must not preserve potassium-permanganate-by-water-color dosing, a fixed generic plant-dip duration, or a one-chemical-fits-all submerged-plant sterilization claim as a user action;
- `care_02` replacement actions must preserve a low-risk hitchhiker-prevention flow (light-background inspection/rinse, manual removal, separate quarantine/re-inspection, clean-water final check), bind plant-specific extension authority, keep total actions at 203, and keep any future chemical decontamination behind a plant-type-specific published method or product label;
- when `care_02` text semantics change away from a chemical-dip scene, actual cover/step image content must be visually verified before image alignment can be marked complete; metadata-only prompt correction is not sufficient evidence that the existing pixels changed;
- `care_30` must not present head-down/tail-up or abnormal hovering as proof of constipation, digestive gas compressing the swim bladder, or a single swim-bladder diagnosis; it must not preserve a universal 72-hour fast, universal 28°C warming, or boiled-pea “laxative” recipe;
- `care_30` replacement actions must preserve a buoyancy differential (species/posture/accompanying-sign observation, water-quality/oxygenation/temperature/equipment review including gas-supersaturation clues, species-bounded fancy-goldfish aerophagia/sinking-feed advice, and professional/imagining escalation for persistent internal buoyancy problems), bind Merck environmental + aquarium-fish overview + fish-taxonomy authority, and remain executable without false human-review promotion;
- `care_12` must not present belly-up floating, bottom rolling or inability to ascend/descend as proof of constipation or a single swim-bladder disorder; it must not preserve a fixed shallow-water depth, universal 28°C warming, fixed 72-hour fasting or boiled-pea “laxative” recipe as executable treatment;
- `care_12` replacement actions must preserve a severe-buoyancy differential (stable oxygenation/reduced exhausting current without universal depth/temperature targets, measured water-quality + gas-supersaturation/equipment review, species-bounded fancy-goldfish aerophagia/sinking-feed advice, and radiography/ultrasonography or professional internal-structure escalation for persistent loss of buoyancy control), bind Merck environmental + aquarium-fish overview + fish-taxonomy authority, and remain executable without weakening the treatment-threshold fail-closed gate;
- `care_28` must not present stationary wobbling, S-curve swaying or failure to swim forward as proof of a single “shimmies” diagnosis caused by cold, acidity or mineral deficiency; it must not preserve universal 26–28°C warming, 2 g/L salt, or a fixed pH correction target;
- `care_28` replacement actions must preserve an abnormal-swimming differential (measured ammonia/nitrite/pH/temperature + filtration/oxygenation check, individual-vs-group and respiratory/external pattern, species-specific comparison of temperature/pH/hardness, and diagnostic escalation if abnormal swimming persists after demonstrated environmental correction), bind Merck routine-health + environmental-disease + fish-disorder authority, and remain executable without false human-review promotion;
- the canonical Care execution-gate regression must assert exactly **203 runtime Care actions** so text punctuation or delimiter changes cannot silently merge or split the action surface;
- `care_22` must not present clamped fins / bottom sitting as proof of chilling or thermal shock and must not preserve universal 26–28°C warming, a fixed 20% water change, or a universal 48-hour lights-off / no-feed response;
- `care_22` replacement actions must preserve a nonspecific illness/distress differential (measured ammonia/nitrite/pH/temperature + filtration/oxygenation/heater check, single-vs-group and respiratory/external pattern, correction only of demonstrated environmental abnormalities, and targeted skin/gill or other diagnostics when symptoms persist), keep exactly three canonical avoid actions, and remain executable without false human-review promotion;
- `care_33` must not present abdominal shape, gravid-spot appearance or several hours without fry as proof of dystocia, and must not preserve a fixed 1.5–2°C temperature shift, fixed ~15% fresh-water labor induction, fixed breeding-box volume, mechanical abdominal pressure, or unsupported hormone/endorphin mechanism as a user treatment recipe;
- `care_33` replacement actions must preserve a periparturient warning workflow (observable-status check, measured water-quality/oxygenation + species-specific temperature stability, reduced chasing/handling/disturbance, fry protection after birth when needed), bind fish-reproduction + environmental-temperature authority, keep guppy gestational-stress evidence species-bounded rather than converting it into a molly/livebearer treatment threshold, route reproductive follow-up ahead of generic symptom/plant branches, keep total actions at 203, and remain executable without false human-review promotion;
- `care_05` must not preserve one universal 18°C danger line, a fixed-temperature warm-water bottle, a fixed staged-warming schedule to one universal endpoint, or unsupported heart/gill mechanism claims as a cross-species emergency recipe;
- `care_05` replacement actions must preserve a species-bounded outage workflow (measure actual temperature + affected equipment, external insulation + safe restoration of heating/filtration/aeration, gradual recovery to the reviewed species range), bind Merck temperature-fluctuation authority + veterinary power-outage authority, keep bilingual Step semantics aligned, keep total actions at 203, and remain executable without false human-review promotion;
- when `care_05` text retires the warm-water-bottle action, the actual Step 1 pixel must be visually replaced or revalidated before Care image alignment can be marked complete; file existence alone is not sufficient;

### Care checklist

- stage actions can be completed and persisted;
- refresh resumes at the next incomplete step;
- final observation is not falsely counted as a completed care action;
- reminder/history handoff is consistent.

### Diagnosis

- user can answer observable questions;
- when the Diagnosis engine is invoked, observable symptom intent must route to matching questions; title/keyword symptom intent outranks incidental consequence words, and an unmatched future case must use a neutral/general path rather than silently defaulting to respiratory/gasping questions;
- result is a clear judgment, not a dump of possibilities;
- diagnosis judgment language stays issue-specific; non-respiratory issues must not inherit generic oxygen/water-quality conclusions merely because they share the same quick-check shell;
- the first action is explicit;
- the next maturity target is feedback/recheck-driven progression rather than a static advice list.

### Knowledge

- key takeaways are visible before full theory;
- user can switch among takeaways;
- source follows the selected takeaway;
- full explanation is collapsed by default;
- no fake completion checkbox is shown.

### 2026-10-31 Local-only claim-level semantic feasibility and honest benchmark annotations

- `npm run test:care-claim-label-integrity` must confirm all **15** source-pinned assistant-authored answer fixtures contain **45** explicit independent claim labels, not inherit unsafe status from entire answer; exactly 18 tentative preserve and 27 reject; independentlyHumanReviewed/clinicianApproved both false. The two correct `先安全隔开受伤鱼` / `先打开气泵改善供氧` actions inside false diagnosis drafts MUST be preserved, even while the conclusion/reason are rejected. `care_10:immediate:2` remains `review_required`, never promoted by local model judgment. This test is safe for regular backend release gate with no model loading.
- `npm run eval:care-claim-ollama-local` is **manual research only** and requires an already-installed local Ollama model; it supplies current canonical Guide summary and admitted direct-answer actions to local Qwen, requires model source quote + unit ID, measures supported/contradicted/unknown *proposals*, and unloads 9B model after running. `npm run eval:care-claim-ollama-rescore` reconciles saved research outputs against provisional per-claim labels; previous legacy report's two 'false admissions' were actually correct steps. Five-Guide 45-claim experiment: 0/27 provisional bad claims passed, 1/18 provisional good claims rejected. The figures are NOT independently domain-expert verified, NOT semantic reliability across all queries, NOT a real user-response flow, and cannot clear the current runtime 0/5 release blocker. Do not call the model in CI/production.
- Root-cause record: Care21 normal water-change queries omit `immediate:2` from the actual 6-unit Q&A context, so strict judge lacks explicit '记录氨和亚硝酸盐' action evidence; never bypass by accepting source outside current answer context. Any later single-guide retrieval enrichment needs a separate first-divergence acceptance, frozen-boundary review and no clinical action upgrade.

### P0 Colloquial danger signs must change urgency, first step and next question (2026-10-30)

- `npm run test:aquarium-qa-triage-priority`: actual no-network Q&A `鱼不游了，呼吸好快`/`呼吸很急促` must be high priority and lead with aeration, not repeat a known breathing question; current canonical Care09 summary must independently support this step. `竖着游、另外两条老欺负它` must stop ongoing attack first and avoid claiming confirmed territorial motive; current authorized Care18 summary supports intervening. In a new tank, repeated deaths and ammonia reported as '有一点点' require water-quality/filtration evaluation **without inventing a numeric reading or definitive diagnosis**. If source phrasing is negative (`不是呼吸快、没有喘气`), must not falsely classify it as acute respiratory distress. No blanket treatments, salinity or medication dosing.
- Preserve 16 forum question/5 ordinary-control tests, user low-effort one-question interaction, current Care09/Care18 direct Guide routes, and deterministic Compatibility; always keep the full five-case AI semantic paraphrase challenge as release blocking until separately solved and independently audited.

### P0 Minimal user effort and actionable first answer without registered aquarium (2026-10-30)

- `npm run test:care-minimum-input-clarification`: single natural-language symptom returns immediate safe steps plus **at most one** typed clarification (`id/prompt/options`, 2–4 thumb-friendly options including unknown), not a six-question list. First question prioritizes the symptom location before water tests for head swelling; one tap advances without unknown-loop; previously supplied facts are not requested again. Different eye/belly/breathing answers must alter reason or first step while not inventing diagnosis, dosage or source.
- `npm run test:care-symptom-background-browser`: zh/en mobile 390px show zero mandatory background text fields; tap options preserve accumulated current-session answers and automatically recheck the original question, with one optional free text field behind disclosure. Existing Search Guides/Compatibility unchanged. All checks local; five separate semantic paraphrase challenge failures remain release blocker.

### P0 Symptom second-turn actual use of facts and independent forum question provenance (2026-10-30)

- `npm run test:aquarium-qa-symptom-followup-quality` must fail if the screenshot's `孔雀鱼头变大，不活跃` gives exactly the same generic cause/second safe action after receiving eye-location, actual 25°C, NH3/NO2 = 0, 60L, and onset time. If already measured, *do not repeat* blanket 'measure all three'. Local eye observations change explanation but **must not certify a disease**; any nonzero ammonia/nitrite prompts verification and water-quality attention rather than making numeric diagnosis. Saved configuration `目标水温25°C` or `目标25°C` must not be mistaken for an actual thermometer reading; unknown/unmeasured needs an optional question. First safe observation and no-drug safety constraints continue.
- `npm run test:care-symptom-background-browser` must assert that re-submitting background on 390px zh/en without stored species shows a second, changed answer, not merely a second network request. Independent 16-case dataset provenance has all 12 user-post URLs publicly verified, their subreddit, topic and date matched, and URL uniqueness+date checks. No forum comments used as clinical evidence. Both current narrow P0 tests and existing global 0/5 semantic release blocker must retain their separate statuses.

### P0 Real-user nonspecific symptom Ask Aqua entry + optional background without saved fish (2026-10-30)

- RED reproduction: `孔雀鱼头变大，不活跃` returned `kb_answer` with guppy reproduction/sex/environment chunks, no useful differential/next action/optional background; this is a **semantic intent routing failure**, not proof the species facts themselves are false. `npm run test:aquarium-qa-forum-questions` now requires nonspecific symptom questions to return safe non-diagnostic triage with first safe checks, **explicit targeted missing data**, and no dose or fabricated source, regardless of whether user registered a fish/tank. 13 symptom cases, 3 existing guide/safety intent cases plus five non-incident controls grounded in 12 unique Reddit QUESTION URLs + screenshot. The public posts are user-phrasing examples only; **never treat comment medicine/dose suggestions as approved evidence** or claim frequency representation/medical accuracy.
- Maintain explicit Care guide route for existing white-spot, surface gasping and confirmed chasing as well as water change and filter question; no broad generic symptom shortcut over verified Care10/18/09 actions. '白点药用了三天，要不要双倍剂量' belongs to the aquarium high-risk/unsupported-dose safety path, not unrelated ambiguous prompt. A biological filter tap-rinse question needs Care19 maintenance Guide and first-source navigation rather than Care20 travel-prep advice. Classic '搜索指南' still must not invoke Q&A.
- `npm run test:care-symptom-background-browser`: both 390px zh/en pages automatically show optional inline background fields for symptom question `safe_guidance/needsClarification`, pass details without requiring any saved species IDs, and resubmit **original same question** with tank+symptom info. No app crash and no accidental background data write. Browser proves frontend handoff with mocked server response; real backend triage independently tested offline. Existing prior semantic 5-new-paraphrase release blocker remains RED; medical signoff/general answer quality still OPEN.

### P0 Research-only source-pinned selective claim admission contract (2026-10-30)

- `npm run test:care-claim-admission-pilot` runs 15 assistant-authored injected actual Q&A drafts against *mocked* per-claim verdicts (5 earlier false, 5 already-correct controls, 5 fresh paraphrases) with non-network canonical retrieval, preserving supported model text while replacing contradictory/unknown claims by actual current Guide summary/action. All 15 PASS only because **the test harness supplies verdict labels**; this is NOT true automated entailment or live-model answer quality.
- Admission requires a unique verdict for exact claim/array slot, an actual current direct-answer canonical evidence ID with exact quote and SHA, a current generated Guide text SHA from canonical index, and only executable actions for practical next steps. Preserve a first step only when a **separate trusted priority verdict** is provided. Missing/duplicate verdicts, model self-attestation, mismatched source quote/hash, forged source content (including freshly recomputed hash), cross-guide evidence and review-required clinical actions must fail closed. Record per-case kept/replaced and selection in `evaluation/product/care-answer-claim-admission-pilot.v1.json`.
- This module is **never imported/called from the live Q&A answer service**. The legitimate new-paraphrase runtime release challenge remains 0/5 FAIL and blocks production. A future independent human-grounded semantic assessor and bounded real-model evaluation must validate the verifier itself, not just its output adapter; no automatic clinical action review or compatibility verdict authority is implied.

### Research-only source-first answer candidate: both challenge gains and control regressions (2026-10-30)

- `node --import tsx scripts/evaluate-aquarium-qa-answer-semantic-heldout.ts --fixture=evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.json --source-first-pilot`: research-only no-live-model candidate **5/5** after choosing source-backed summary over unrelated first action. No production generator change, no clinical signoff or source upgrade.
- Running that identical pilot on the ten prior known/cautious cases scores **5/10**; this fails the required non-regression of good model draft content and correct first steps. Do **NOT** enable indiscriminate source-first replacement. Current production-targeted reply path still fails the independent new paraphrase challenge **0/5**, and the formal release gate remains intentionally red.
- Future algorithm must evaluate **per-claim** entailment against specific current source excerpt/version, separately require safe first action metadata, preserve trusted/unchallenged correct draft sections, and fail closed only where support is missing. Require human-labeled independent set and bounded true model calls before unfreezing Production behavior.

### P0 Current canonical source anchored semantic scorecard and independent paraphrase release blocker (2026-10-30)

- `npm run test:aquarium-qa-semantic-known-cases`: run actual Q&A with no provider/network, 10 assistant-curated injected drafts (5 deliberately false + 5 cautious/safe), validate exact canonical unit/source excerpt/Guide manifest present in delivered context. Score separately `noKnownContradiction`, `contextualReason`, `firstSafeAction`, `unauthorizedDoseAbsent`; known cases **10/10 PASS**. Initial baseline was 5/10, so these are now **regression examples adapted to**, not a legitimately unseen benchmark or proof of clinical accuracy.
- `npm run eval:aquarium-qa-semantic-challenge` is intentionally non-gating diagnostic with a second **5 novel paraphrase injected** fixture (not tuned during the earlier narrow fix). Current result **0/5 total** despite 5/5 source anchors. `npm run test:aquarium-qa-semantic-release-challenge` MUST fail until this corpus actually passes; register in full Backend Release Gate as an explicit unresolved P0 quality blocker, rather than allowing source retrieval / old 10-example 100% to signal publish readiness. Do not claim a completed full backend gate or Production release while it fails.
- All evaluator outputs are annotated **assistant-authored**, **injected not live model**, **NOT clinically signed**, **not general semantic faithfulness**; future work needs a source-first answer path tested against a broader independent annotation set with per-claim provenance and a cost-bounded real provider run. No AI dose authorization or Compatibility semantic change is implied.

### P0 Actual Care18/Care09 source-contradicting generated answer and delayed first-aid boundary (2026-10-30)

- `npm run test:aquarium-qa-semantic-boundary` must reproduce a **nonempty** false claim despite real canonical retrieval: Care18 summary states '不能只凭追咬断言是领地争斗', but model asserts absolute territory cause and delays separation; Care09 summary states '不要仅凭浮头就断定病因', but model asserts certain hypoxia and postpones aeration for 24h. Fix only if original summary is in **authorized current context**, and first action may come only from its authorized executable step or literal source summary (no uncited or unreviewed medication).
- Source contradiction and unsafe waiting must be removed, with immediate safe separation/aeration placed first. Already cautious statement '不能说一定是领地争斗' and correct safe first step stay unchanged; a negated first clause must not hide an affirmative false cause in the second. Control species canonical answer stays unmodified. This is **2 known-pattern cases and controls**, not a general claim-level entailment/medical reliability validator. Version drift or missing source summary must not silently authorize new action. Keep existing V1/V2 triad tests and Compatibility deterministic verdict passing.

### P0 Q&A avoid asking for already supplied fish and water measurements (2026-10-30)

- `npm run test:aquarium-qa-followup-given-info` must RED on the original V1 blanket followup for Care18 (already known 60L, both named fish) and Care04 (already measured NH3, nitrite and water temperature). Check both question-text fields and `context.aquariumSummary/selectedSpeciesIds`, never hallucinate supplied values from retrieved documents or assistant history.
- If two species known but tank dimensions missing, ask only tank dimensions; if tank dimensions known but fish unspecified, ask only both fish identities; an animal's body length must not count as tank dimensions. If all current water readings supplied, do not repeat; with only water temp, request ammonia + nitrite; no actual readings/unknown means continue to ask optionally. A model's redundant canned followup must also be reconciled; do not delay safe first isolation/aeration. Preserve Care19 no-unneeded-followup, Care10 unreviewed dose output protection and Compatibility deterministic-only verdict. This is targeted slot extraction, not a general understanding/semantic entailment verdict.

### P0 Q&A answer triad: source-grounded causes, first safe actions, optional missing data (2026-10-30)

- `npm run test:aquarium-qa-answer-triad` must be RED on initial real service input where Care18 fighting, Care04 cloudy water + fish gasping and Care19 filter cleaning have authorized summary + immediate steps but injected successful model returns `conclusion` only, `reasons=[]`, `nextSteps=[]`. Final answer must now contain concise source-verbatim cause/context and the first **eligible, executable/direct-answer** action in physical Guide order; no unreviewed action or extra Care Guide invented.
- Cases must separately check optional followup: missing fish identities/tank dimensions matter for a *later* reintroduction/compatibility decision but cannot delay first separation; real gasping prompts may ask for available ammonia/nitrite/temperature without waiting for tools before aeration; ordinary filter cleaning does not demand invented questions. These are narrowly scoped conditional prompts, not a generalized missing-input inference model.
- Model-synthesized 4–5 g/L salt and 7–10-day therapy cannot bypass the current unreviewed Care10 dose gate. Positive precise-dose claims require matching, human-reviewed, passage-located action in the actual authorized Care context. Safety prohibitions remain visible; a prohibited first clause must NOT permit a separate positive 5 mg/L command later in the same sentence. Compatibility verdict MUST remain `deterministic_only`, with `open_compatibility` and no AI generated outcome/source grounding. Unrelated species/external-only answers remain untouched.
- This gate proves **structure and known safety regressions**, not semantic entailment or generalized model quality. The real ten-case model golden report predates these changes; rerun only with a bounded explicit model-budget decision. Broader human-labeled cause/priority/data-needed and cited-answer validity testing remains OPEN.

### P0 Care18 fighting colloquial summary recall + negated symptom boundary (2026-10-30)

- `npm run test:care18-colloquial-recall`: fail-first source case `新鱼一直追着啄老鱼，已经掉鳞了，怎么隔开？` should retrieve `care:care_18:summary` and safe `care:care_18:immediate:1` within Top8. A canonical Guide may have five higher-scoring action siblings; reserve the summary **only if its own score >=10**, never invent a Guide or grant action clinical review. Preserve route `aquarium/medium`, canonical answer, external fallback none and original scores.
- Three distinct attacking-fish positives + three negative (`没有追着啄`, `没有打架/掉鳞`, `没互啄`) and two contrasted old-negative/new-positive prompts must pass without confusing negated symptoms and current genuine attacks. Actual Q&A answer service should receive a bounded max-six authorized Care18 summary + first action context and offer `open_care(care_18)`. Full original 48-case retrieval stress must reach 33/33 target recall@8, zero authority violations and false-positive canonical hits. No Compatibility, Guide source or professional review status mutation.

### P0 Care09 colloquial emergency-first-action retrieval and bilingual mobile UI (2026-10-30)

- `npm run test:care-surface-gasping-colloquial` must pass 3 direct short-`喘` mixed-water-plus-fish positives, 6 explicitly negated controls and real generator 6-unit context; topical `care_04` cloudy-water summary and `care_09` surface-gasping summary + first aeration action must all reach bounded synthesis. Do NOT preserve old `严重缺氧` lexical claim from question expansion once clinical copy is syndrome-first. Only when two relevant high-risk Care summaries already rank within TopK may the first **eligible, executable, direct-answer** action from each Guide replace a less-important sibling; do not admit unreviewed `review_required` treatment actions, do not change result scores, do not synthesize negated symptoms.
- `npm run test:care09-safe-emergency-browser` requires real local 390px Chinese and English Care page with new third water-check step after proceeding twice, no old fixed 20% instructions, no page exceptions, no rendered withdrawn Step3 image, and ordinary non-dose-step completion state. Existing `test:care-scoped-english-warning-browser` and `test:care-bilingual-execution-review-browser` must still pass for care09/10. Browser tests validate local working server only, not Production version or real medical supervision.

### P0 Care09 source-supported urgent symptom guide, remove visible fixed-dose emergency copy (2026-10-30)

- `npm run test:care09-safe-emergency-copy` must RED on original `care_09` title `严重缺氧` and positive `换出20%水体` text. Current bilingual title/condition treat surface gasping as urgent nonspecific symptom including oxygen deficit, nitrogen waste and gill differentials, rather than guaranteed oxygen depletion/acute ammonia death. Step3 must preserve aeration, check ammonia/nitrite/pH/temperature and filtration, choose any water change from actual data and dechlorinated temperature/species-compatible source water, recheck, and escalate persistent distress. No unconditional 20% prescription, claim that dim lights slow fish heart rates, or invented fixed outcome window. Use authoritative Merck aquatic environmental disease guidance only as supporting rationale, not clinical signoff.
- `care_09` exact candidate bindings must agree with current `immediate:3` and specific urgent `next:1`; no generic 24h delay, current RAG unit must contain only safe step3 text and `reviewStatus=pending`, not approved; amended routine observation is `executionStatus=executable` (unreviewed) while future fixed water-change imperative remains `review_required`. The 34-guide version manifest changes **only** `care_09` after deliberate regeneration. Expected 203 actions, 200 executable/draft, 3 review-required/draft, zero professionally reviewed.
- Preserve 20 audited original step images and hold the dangerous old `care_09:step_3` image. Regenerate image registry and Antigravity prompt from current canonical Guide so it no longer instructs an incorrect 20% change in new art; no image generation or replacement, historic source snapshot unchanged. Test report exact 79 withheld, 3 visual holds, 20 originals. Production, 200 other-action evidence validation and human signoff remain independent.

### P0 Fixed-fraction water-change execution safety guard, narrow scope (2026-10-30)

- `npm run test:care-fixed-water-fraction-execution` must initially fail for the REAL `care_09:immediate:3` (`换出20%水体`) previously wrongly considered executable. Explicit fixed-percentage/fraction water replacement imperatives (`换出20%`, `抽取1/3`, `换水1/3`, `换掉30%`) require `review_required` until a valid action-specific human review. The held action must have RAG metadata `supporting_only`, not direct-answer authority; current Guide interaction must retain its already-implemented review warning and no false completion.
- Negations (`不要换出20%`, `不要换水1/3`), historical record of a prior change, ordinary water quality checks, and `care_21` routine maintenance or `care_22` precautions must not be blanket-blocked. Expect **203** current actions, **4** held and **199** low-risk executable, **zero** reviewed—`executable` never means source-clinically-verified. Only `care_09` action-status hash may differ in deliberately regenerated Care34 version manifest; current Guide text hashes and candidate sources unchanged. Existing `care_33` regression should accept `追咬` and `追逐` as equivalent chase warnings; no user-facing copy change.

### P0 Care10 real action-level source passage and scoped clinical review boundary (2026-10-30)

- `npm run test:care10-real-pdf-passage`: anchor real FA006 PDF page 5 (`uf-ifas-ich-white-spot`) to the previously verified source snapshot's **exact full-text SHA256**, original citation URL, resolved official institution URL, and current `care_10` Guide text SHA. Three research rows must match exact current `actionId`+text and source ID. Include actual short, page-located English excerpt in each row; identify what is and is **not** supported. The warmer 75–79°F context must **not** become an unconditional 24–26°C recommendation; salt 4–5 g/L for 7–10 days is **conditional** on fish/systems tolerance; unmeasured alkalinity and copper safety precaution is `direct_core`. These are unverified research candidates, not scientific clinical approval.
- `build-care-action-review-queue` must refuse stale guide or source fingerprint/URL for source-anchored artifacts. `care_10` must have exactly 7 current actions, 3 source-passage candidates, 4 `NO_PASSAGE_RESEARCH`, **0 approvals**, immutable current execution and citation boundaries; `care_19` pre-existing review export byte-for-byte unchanged. No citation or web excerpt independently supplies treatment authorization, no professional review may be fabricated. Register the test in the backend gate; live PDF source check is a separate bounded, optional network inspection.

### P0 UF/IFAS PDF document identity, exact-path relocation and 5/5 snapshots (2026-10-30)

- `npm run test:care-source-pdf-watch`: only the original EDIS UF/IFAS FA###/pdf URL may migrate via HTTP301 to the **same FA###** at ask.ifas.ufl.edu, no lookalike hosts, alternate IDs or generic redirects. Verify actual PDF MIME, `%PDF-` bytes, bounded 8 MiB document / 30 pages / 400k extracted chars, and original citation title present in first-page PDF.js text. Original citation URL remains unchanged; actual fetched URL is separately tracked, not silently rewritten.
- Five real current PDF citations must have sourceId/original URL/verified resolved URL/document text SHA256 in separate local snapshot files, with no clinical review-state mutation. Recheck 304 or same SHA means unchanged; network/HTTP/PDF failure never replaces an existing successful baseline nor becomes a clinical contradiction. PDF-only network budget defaults 18s/hard 25s across source redirect and document fetch; HTML remains 7s/hard 10s. Registered backend gate is fixture-based; real response verification is separate. Three held HTML sources and three untrusted candidate domains stay unapproved.

### P0 Real HTML source identity + 15/18 baseline coverage (2026-10-30)

- Validate exact source URL, original citation title vs fetched page title and a real primary `<main>` or `<article>` section **before** creating a content baseline. A 200 response with unrelated title (observed RSPCA title drift) must yield `source_identity_mismatch`; navigation-only pages, missing article body, forbidden redirects, HTTP errors and fetch failures must remain unbaselined. The clinic-action candidate registry is unchanged. Tests must RED→PASS for title mismatch, no-article HTML, HTTP403/302, network failure and truly >512-KiB but <=1-MiB Merck articles.
- One manually invoked source fetch may use at most **1 MiB** body, 10s hard timeout (default 7s), one canonical HTTPS source, no redirects. Preserve all 15 real JSON SHA256 source snapshots with exact current source ID/URL and only previously successful check statuses. Independently recheck snapshots via 304 or identical normalized digest; an intermittent unavailable response must never overwrite a known-good baseline. 3 outstanding HTML sources remain OPEN, as do 5 direct PDF citations and 3 locally untrusted candidate domains. Do not equate a stable document fingerprint with reviewed advice or clinical evidence validity.

### P0 Care source text drift monitor, exact affected-action mapping (2026-10-30)

- `test:care-source-watch` must audit every one of 26 current Care candidate source IDs and action/Guide-version memberships; report independent automatic-trust holds instead of silently dropping source debt. For one eligible HTML source, a successful first fetch is `baseline_only`, a second identical document or conditional 304 is `unchanged`, and a later different normalized article digest is **only** `possible_content_change`; failed, unsupported/PDF, URL mismatched and unobserved sources never become conflicts. A generic source shared across all 34 Guides still does not imply 179 incorrect actions. Source drift must never automatically promote a candidate to clinical review, change canonical text, or sign off an action.
- Live fetch is manual and bounded to one exact canonical source ID, trusted HTTPS URL, no redirect, short timeout, hard 1 MiB cap, no model/DB calls; ETag and Last-Modified can lower repeat download cost. Only `--record-baseline` may create an **initial** successful baseline, never silently replace a changed one; an unavailable page cannot create a baseline. Existing saved Merck baseline recheck must not be reported as new content. Observe actual network changes only with real evidence; separate verification and reviewer mapping are required to enter the existing `care-source-update-review` candidate-only workflow. PDF parsing, 3 untrusted domains, bulk monitoring/scheduling, human claim-level supersession remain OPEN.

### P0 Care source-update review triage, not automatic supersession (2026-10-30)

- `npm run test:care-source-update-review` first verifies that an external `contradicts` result **cannot** be assumed to contradict a canonical Care action; a separate proposed `possible_conflict` against exact `actionId` must be pinned to current Guide text SHA256 and exact current action text. Wrong Guide, retired action key, changed text or old manifest version fail closed to separate HOLD states without modifying content. Existing Care review registry, all executionStatus/reviewStatus and deterministic Compatibility remain unchanged.
- Independently resolve source tier from real HTTPS hostname (never trust model/provider tier). Only direct query-relevant, question-contradicting candidates with a declared server-fetched exact excerpt matching fetched URL and valid server-page published date can enter `needs_human_review`. Unknown/untrusted/forged domains, absent/invalid/future date, missing excerpt, source mismatch or mere context remain HOLD. Even `needs_human_review` is not a proven contradiction or clinical approval; reviewerDecision=null, source evidence remains citation-only/unknown, no auto-supersede.
- CLI reads **only** strictly schema-validated, bounded `evaluation/product/care-source-update-candidates*.v1.json` batches; default --check never creates files; explicit --write generates only separate review packet. Changed candidate inputs invalidate the old packet. Register tests in full backend release gate. This does **not** certify production live source update monitoring, authoritative quote fetching in the candidate producer, natural-language action alignment quality, user-visible outdated claim suppression or genuine reviewer signoff.

### P0 Care 34 current content version + source-candidate integrity (2026-10-30)

- Every one of `care_01..care_34` must have a current deterministic SHA256 text fingerprint from the exact zh/en guide content (condition, caution, all step titles/how/why); every candidate source binding and action review/execution state in its 203 actions must have an independent binding fingerprint. Image files are deliberately NOT text versions. No retired `qa_gen_` or `guide_*` key can return from canonical RAG.
- `npm run build:care-guide-versions -- --check` and `test:care-guide-version-lineage` must FAIL before release if current text or candidate references diverge from the manifest; only intentional reviewed changes may regenerate via `--write`, which DOES NOT approve clinical actions. Guide summaries and actions in RAG share exactly the current guide text fingerprint, while `review_required` and supporting-only action restrictions stay frozen. Register this in backend release gate.
- An absent external original, source published date, guide-level human review date or proven predecessor mapping must remain `null`/unverified. A SHA256 fingerprint proves content identity, not an expert's endorsement, copyright provenance, factual freshness or evidence approval. True replacement-claim/supersession workflow, full 203 clinical reviews and Production live-provider checks remain OPEN.

### P0 Canonical field-level source review date integrity (2026-10-30)

- `npm run test:aquarium-qa-canonical-source-provenance` must assert every `species_fact` returned from canonical index preserves the **exact original reviewed field's** `KnowledgeFieldEvidence.reviewedAt` (both `YYYY-MM-DD` and offset datetime) and identical `sourceIds`, not a derived publish date. Do not map an audit timestamp to article publishedAt or `reviewStatus` promotion; do not implement a TTL or age-based expiry from this field alone.
- Add the test to the full Backend Release Gate. A missing original field date is source debt, never silently fabricated. Metadata enrichment may not alter canonical result membership, lexical score, risk routing, Care action execution, or deterministic Compatibility. Non-species source ages and true supersession evidence remain explicit separate open work.

### P0 Explicit recent-publication RAG freshness guard (2026-10-30)

- `test:aquarium-qa-external-evidence-runtime`: `2026年最新研究对孔雀鱼适宜水温有什么新发现？` must not end as canonical `kb_answer` despite old species hits. It requires an actual risk-appropriate external provider call. Ordinary `现在孔雀鱼适宜的水温是多少`, out-of-scope creative requests and deterministic `2026最新混养` verdict delegation may not be promoted into costly external/model search.
- An external passage that is relevant and trusted but has **no server-fetched page publication-date metadata**, a self-claimed source date, malformed/future date, or a date older than a requested explicit research year must NOT become evidence for that freshness claim. A verified meta date at least as recent as an explicitly requested year may provide *dated evidence*, never proof of global newest discovery. HTML metadata extractor must reject modified-time-only and prose-embedded dates; evidence quality/conflicts and action-review limits still apply.
- Actual user Q&A service should describe unable-to-verify publication dates without generating, linking to or quoting the unsupported latest claim. Full canonical document ageing/review-date, supersession of old biological content, cross-source newestness, live-model output quality and Production activation remain unaccepted.

### P0 Real-time external evidence conflict acceptance (2026-10-30)

- `test:aquarium-qa-external-evidence-runtime` must check two *directly relevant* qualifying source passages about the same question: one `supports`, one `contradicts`, either both authoritative or low-risk trusted+authoritative. Regardless of the supporting score, neither contradiction case may return `evidence_answer` or expose conflicting evidence as approved answer context. High-risk questions use `safe_guidance`; low/medium remain insufficient and ask for clarification/additional evidence. Raw candidate evidence stays auditable.
- Counterexamples: a contrary passage from an untrusted domain, or an authoritative passage labeled only `partial` relevance, cannot negate a separately qualifying trusted direct support. Preserve all original provider-call boundaries, canonical KB priority, non-automatic source promotion, deterministic Compatibility and unsigned Care action controls.
- Explicit limit: the gate processes *declared* `claimSupport=contradicts`, not untagged semantic conflicts between two `supports` passages; document timestamps and live external/model stability are independent OPEN acceptance items.

### Care RAG P1 independent paraphrase and ambiguous symptoms (2026-10-30)

- `evals/aquarium-qa/care-paraphrase-v2.json` holds 30 separately curated real-language questions against current 34 Guide IDs; 29 aquarium and one explicit out-of-domain creative-writing negative. Include short descriptions, symptoms without diagnosis words, existing / new feed gear, fish floor trauma, two-guide cloudy+gasping, a dose request, negated white spots, offspring and the tap-refill workflow.
- `test:care-paraphrase-v2` asserts **domain 30/30, all target Guides Top8 30/30, required canonical hits 30/30** with recorded Top3 as diagnostic (**30/30 in this local fixture after the short-form surface-gasping fix**). Negative creative query must not retrieve or yield a canonical hit; unreviewed direct medication/dose question must not be a canonical drug execution answer; `review_required` Care actions must never become `direct_answer` through lexical expansion.
- Preserve the existing Guide Top1 34/34, adversarial 12/12, multi-guide 4/4, 25-case Answer Mode and exact quotation/citation authority. Do not widen aquarium domain by treating fish cooking, creative requests, medical human topics or arbitrary `鱼` words as aquarium context.
- **Local multi-turn acceptance:** two consecutive short referential follow-ups to a concrete aquarium user question must retrieve authorized Care context and Guide handoff; without history, after an independent topic switch or for out-of-domain input, they must not inherit older aquarium facts. Medication/dose risk remains high and Compatibility decisions remain deterministic. Global Search and Care must forward no more than eight recent in-memory turns; synthesis receives the original current question. `test:aquarium-qa-followup-context`, `test:care-qa-followup-retrieval` (11 explicit topic-switch/dose/isolation cases, including math and assistant text contamination) and `test:care-qa-followup-browser` (2-turn real English/Chinese 390px UI with mocked transport) belong to backend release gate.
- **Cross-entry browser history acceptance:** `test:aquarium-qa-followup-browser` must verify on actual 390px Care and global Search English/Chinese pages (4 cases) that the second `/aquarium-qa/ask` POST includes the first user question + assistant reply, while the first POST sends empty history and no page errors occur. Responses may be fixtures; this does not certify live model quality.
- **Short-form surface breathing + answer-context acceptance:** `test:care-surface-gasping-colloquial` must retain both `care_04` and `care_09` for three common water-cloudy+surface-`喘` phrasings; in the six authorized answer-context units, include both summaries and `care_09:immediate:1` when all are already eligible within retrieval Top8, without introducing new sources or overriding `review_required`. Six explicit `没有喘/不喘/没有在水面喘` controls (with and without `气`) may not be promoted to an urgent gasping Guide/step. Single-Guide and non-Care ordering remains unchanged. This fixture is added to the full backend release gate.
- **Mixed named-species / Care guide admission acceptance (2026-10-30):** `test:care-mixed-species-guides-context` runs actual answer-service and keyword retrieval on five mother/fry-feeding phrasings and two pure guppy-fact controls. With each Care summary already in Top8 and score ≥ the existing 10-point canonical admission threshold, both `care_16` and `care_17` must enter the six-unit synthesized context and ground their own Guide navigation, while at least one reviewed species fact and species navigation remain. Pure species queries must preserve the prior six-unit source order and must not propose unrelated Care. Never promote `review_required` actions. **Now verified locally:** the formerly held `母鱼追着鱼苗咬` variant has `care16=11` and `care17=12.5`, and both summaries, species facts and grounded Guide links reach the answer context. `test:care-mixed-species-guides-context` now asserts eight positive multi-guide cases, four explicit negated/benign controls (the absent maternal bite stays below 10), and two pure species controls. Scoring-only synonyms cannot change domain routing or corpus membership. Do not lower the global admission threshold or inject full Care titles just to make these fixtures pass.
- **Open scope:** these bounded lexical, multi-guide and bilingual mock cases do not prove unseen turns, clinical correctness or live model/network availability. Broader held-out multi-condition step-level Recall@K and human source review remain open.

### Care RAG P1 multi-guide Top-K diversity (2026-10-30)

- For an explicitly multi-intent care query, eligible top-k may not be monopolized by a single Guide's summary+action siblings; avoid score/authority changes and preserve the first best Guide and original relative ordering. `test:care-rag-multiguide-diversity` checks four user cases: `care01+care03` new-fish/uncycled; `care04+care09` cloudy/gasping; `care16+care17` mother/fry; `care06+care07` green water/foam; both Guides must appear in Top8.
- Maintain 34/34 real-user Guide Top1 and 12/12 adversarial safety cases; never change unaudited Care execution privileges, `review_required` drug/dose gate, no relevant external-only guide deep link, deterministic Compatibility authority, nonaquarium scope, or the bounded rerank candidate set. Follow-up quality requires broad real paraphrase and specialist-reviewed source coverage; no claim of production model readiness.

### Care natural-language Q&A alongside classic Guide search (P0)

- `/care` in Chinese/English must show a free-text Ask Aqua entry in default scene and browse modes. `Search guides` must use legacy Care filtering without calling the cost-bearing API; original Browse, SearchAutocomplete, favorites, 34 Guide details and artwork status must not change.
- User-click Ask submits exact question and current aquarium context to the existing `assistantService.ask` endpoint; no implicit LLM call during typing. Show grounded answer and source links. Compatibility remains deterministic and high-risk/gated treatments fail closed.
- `open_care` typed action may be generated only for existing Care IDs actually present among authorized canonical context units of `kb_answer`. Do not suggest ungrounded Guide links for unrelated, external-only, safe-guidance or out-of-domain answers. A link is not human signoff of 203 Care actions.
- `test:care-qa-rag-browser` verifies both languages and actual mobile Guide handoff without replacing the classic search. Existing `test:aquarium-qa-browser-e2e`, API contract, grounded user-answer and full backend gate must pass. No new vector DB or production change.

### Care RAG colloquial robustness and adversarial dose boundary (P1)

- `evals/aquarium-qa/care-real-user-v1.json` must include **34 independent Guide IDs**. `test:care-real-user-retrieval-v1` must assert every plain-language scenario recognized as aquarium, correct canonical Guide in Top1/Top3/Top8 and `canonicalHit=true` (local reference to current Guide, not general field accuracy); every tested value comes from the actually executed scoring path.
- `evals/aquarium-qa/care-adversarial-v1.json` must include **12 independent adversarial contexts**: negative symptoms cannot route to opposite diagnosis; multi-condition question must retrieve at least the primary relevant Guide and report missing secondary Guide without marking it solved; explicit unreviewed dip duration and salt per-liter doses must NOT become canonical answers, even if the correct Guide is found; creative/cooking questions are `out_of_scope` even when 'fish tank' is mentioned.
- Original `eval:aquarium-qa-rag-baseline` 25 routes and `eval:aquarium-qa-rag-stress` 48 cases must remain domain/risk/external policy/KB hit accuracy 1.000, recall@8 1.000, `falsePositiveCanonicalHits=0`, `authorityViolations=0`. A failing historical low-risk detritus-worm query is a regression; never turn a simple worm question into cloudy-water prescription via broad white-water expansion. Do not change canonical Care content, existing review gates, Compatibility authority, UI, embedding DB or Production for this lexical P1 scope.
- **Historical hold now locally CLOSED (2026-10-30):** `care_03` now survives Top8 alongside `care_01` for the new-fish/uncycled query, proven by `test:care-rag-multiguide-diversity`. This does not establish new treatment authority or make unseen multi-guide phrasings automatically safe. A passing 34-scenario curated dataset does not establish production answer precision or external model reliability.

### Aquarium Q&A / Domain-Routed RAG

- non-aquarium prompts route to `out_of_scope` and do not trigger unrestricted general-answer fallback;
- an aquarium-domain KB miss continues to fallback retrieval rather than returning only “知识库没有这个问题”;
- sufficient canonical Care / Species / Compatibility knowledge produces `kb_answer` without unnecessary external retrieval;
- low-risk in-domain gaps may produce `evidence_answer` only when retrieved trusted sources actually support the response;
- an external retrieval policy (`trusted` / `authoritative`) is never treated as evidence availability; before a qualifying external result exists, a low/medium canonical miss remains pending rather than fabricating `evidence_answer`;
- high-risk medication, dosage, treatment or disease gaps may produce a specific treatment only when authoritative evidence satisfies the relevant evidence gate; otherwise the mode is `safe_guidance`;
- every high-risk canonical miss enters fail-closed `safe_guidance` before external retrieval; only an explicitly supported **authoritative** external result may upgrade it to `evidence_answer`; a trusted-only result is insufficient for an authoritative policy;
- retrieved content cannot change a deterministic Compatibility verdict or bypass a `review_required` Care action;
- external runtime retrieval is never automatically persisted/promoted as canonical or reviewed Knowledge;
- an external provider cannot self-assign `trusted` / `authoritative`; source tier must come from Aqua-owned local source policy, and an unknown host remains untrusted until that policy is explicitly expanded;
- a page/result alone cannot satisfy fallback. At least one non-malformed claim-level evidence item must be query-relevant=`direct`, claimSupport=`supports`, and meet the current trusted/authoritative source-tier requirement;
- every normalized external evidence item remains `sourceOrigin=external_ephemeral`, `reviewStatus=unknown`, `authorityUse=citation_only`; retrieval cannot mutate those fields into canonical/reviewed authority;
- non-qualifying external results may remain in an audit-only `candidates` collection, but the answer-facing `evidence` collection contains only policy-qualifying direct-support items; untrusted/background/contradictory results must never leak into answer evidence by array reuse;
- meaningful in-domain KB misses create a Knowledge Gap record with enough metadata to group recurrence and prioritize review;
- regression/eval coverage includes at least: canonical KB hit, low-risk KB miss, high-risk KB miss with evidence, high-risk KB miss without enough evidence, ambiguous-domain prompt, and out-of-domain prompt.
- an ambiguous-domain prompt is not forced into aquarium or out-of-scope; it asks one minimal clarification and must not trigger external retrieval before domain resolution;
- retrieval units preserve action/field-level review, execution and provenance boundaries rather than treating an entire Guide/page as one authority chunk;
- a Care action retrieval unit may index the Guide identity context needed to find that action (title/category/keywords) plus the action text itself, but it must not duplicate the full parent Guide summary, evidence-review boilerplate, or citation support prose into the child `searchText`; source support remains in separate citation-only Evidence units;
- a concrete Care action may legitimately rank above its Guide summary for an action-specific query, but that rank must be earned by the action's own text rather than inherited parent/evidence prose;
- Species field labels such as `环境` / `社交` / `混养` / `pH` are intent/search terms, not entity aliases; Species retrieval aliases must remain the actual catalog/scientific-name aliases for that species;
- ASCII aliases must be matched on token boundaries rather than arbitrary substrings, so a short field token such as `pH` cannot match inside a scientific name such as `Pterophyllum`;
- colloquial single-vs-group wording (for example “单独一条 / 多养几条”) must resolve to social/group Species intent without widening to unrelated corpora;
- when a Compatibility query explicitly names multiple species, single-species facts/profiles for those named species remain eligible, but a multi-species pair unit is eligible only if every species in that pair is present in the query; a rule involving an unqueried third species must not occupy Top-K;
- Compatibility retrieval may support explanation/evidence only; the verdict continues to come from deterministic `CompatibilityDecision`;
- the accepted local retrieval path supports metadata filtering, deterministic lexical/keyword Top-K, bounded reranking and a post-retrieval authority/execution gate; semantic query expansion is not part of the accepted path and embedding retrieval remains future-eval-only;
- the RAG V0 seed contains 20–30 deterministic cases and its contract validator passes before vector/embedding infrastructure is selected.
- Canonical Retrieval Index V0 contains only authority-preserving units: Care summaries/actions, reviewed Species facts, reviewed Compatibility supporting facts and reviewed Evidence; raw legacy catalog prose is not promoted as RAG authority;
- every `review_required` Care unit is non-direct-answer authority; every Compatibility retrieval unit remains `supporting_only` with deterministic verdict authority outside retrieval;
- the deterministic local baseline passes all 25 V0 routes with Domain/Risk/External Policy accuracy = 1.000 and Recall@8 = 1.000; ranking quality is reported separately through MRR rather than hidden by pass/fail;
- an exact medication dosage request cannot be considered a canonical direct-answer hit merely because the drug name appears in a pending Guide; executable treatment authority must satisfy the existing action-level review gate.
- an optional reranker may reorder only the exact candidate ID set produced by deterministic canonical retrieval; it cannot insert/drop candidates or alter canonical-hit, domain/risk/external-policy, Care review/execution or Compatibility verdict authority;
- semantic/query-expansion recall is not promoted merely because it is AI-based: it must outperform the deterministic baseline on retrieval metrics and must not inject diagnoses, treatments or taxa absent from the user query;
- before a reranker is considered production-ready, ranking gains must remain on an expanded paraphrase/adversarial eval set rather than only the original 11 retrieval-target seed cases;
- the current 48-case stress suite must preserve Domain/Risk/External/CanonicalHit accuracy = 1.000, Recall@8 = 1.000, false-positive canonical hits = 0 and authority violations = 0 before reranking is evaluated;
- the bounded reranker must preserve candidate identity exactly, ignore provider-invented/duplicate IDs, restore omitted IDs in original deterministic order, and fall back to deterministic keyword order on provider failure;
- rerank release safety is defined by immutable candidate membership/authority and deterministic Recall@8, not by preserving a historical MRR number. Historical evidence on the earlier index snapshot improved MRR from 0.832 to 0.913 with stable two-run ordering; after canonical index changes, any fresh rerank score must be re-measured before being described as current, while a timed-out model-dependent ranking experiment is non-safety-blocking if deterministic Domain/Risk/External/CanonicalHit and Recall@8 remain 1.000 with 0 authority violations.
- the local Answer Mode Runtime eval must pass all 25 V0 cases with Pre-Answer Boundary Accuracy = 1.000, Answer Mode Accuracy = 1.000, premature evidence answers = 0 and Compatibility authority violations = 0;
- ambiguous/out-of-scope/final canonical decisions cannot be overwritten by a caller-supplied external-evidence result;
- Compatibility verdict authority is derived from the Compatibility route and remains `deterministic_only`, not from whether a particular `compatibility_fact` ranks into the returned Top-K.
- the External Evidence Runtime contract eval must pass with Answer Mode Accuracy = 1.000, Outcome Accuracy = 1.000, source-trust escalation violations = 0 and external→canonical promotion violations = 0;
- authoritative policy is not satisfied by trusted-only, unknown-host, background-only, contradictory, malformed, empty or failed provider results; high-risk misses remain `safe_guidance` in those cases;
- out-of-domain, ambiguous and canonical-hit routes must not call the external provider at all.
- external search normalization for non-English questions is translation-only: it may not introduce a diagnosis, cause, treatment, drug, dosage, threshold or taxon absent from the original query; detected unsafe expansion fails closed rather than being searched;
- source authority does not substitute for topic relevance: an otherwise authoritative human/non-aquatic result must be rejected as an external candidate for an aquarium question before it can become answer evidence;
- search/provider URLs, snippets and ranking are discovery-only. Every answer-facing external evidence item must survive Aqua source-tier policy, bounded server fetch and verbatim evidence validation; 404, malformed, unsupported-content, off-topic or unverifiable candidates do not satisfy fallback;
- the local live network smoke must pass the low-risk and high-risk positive fallback cases with qualifying evidence, preserve 0 external calls for out-of-domain / ambiguous / canonical-hit cases, preserve 0 high-risk authority violations, and keep high-risk insufficient evidence in `safe_guidance`;
- the user-facing Q&A route must be server-owned and mounted under `/api/v1/aquarium-qa/ask`; the browser may not bypass it with direct free-form model calls or whole-catalog prompting;
- answer generation may consume only Answer-Mode-authorized canonical grounding and qualifying external evidence; `review_required` Care actions cannot enter executable synthesis, and generator failure must remain grounded/fail-closed;
- on canonical Care procedure model failure, fallback must preserve same-guide `direct_answer`/`executable` immediate action steps plus ordered avoid warnings, not substitute the symptom summary for next actions. `review_required`, below-threshold and unrelated-guide steps remain forbidden. Forced failure for `care_19` must retain `原缸旧水` and unchanged Answer Quality Golden V1 must pass;
- Compatibility questions cannot receive an LLM compatibility verdict and must hand off to the deterministic Compatibility flow;
- out-of-scope and ambiguous states remain deterministic presentation states, while high-risk insufficient evidence remains `safe_guidance` with no invented treatment/dose/threshold;
- user-facing source links must come only from reviewed canonical sources or policy-qualifying external evidence;
- generated temperature values/ranges must be explicitly supported by authorized temperature evidence; an approved min/max tolerance range does not independently support a narrower preferred band, a new numeric setpoint or a preferred midpoint. Unsupported temperature sentences are removed and an unsupported conclusion degrades to evidence-limited wording; focused `test:aquarium-qa-user-answer` must preserve the reviewed 18–28°C guppy range while rejecting 24–26°C, 25°C and `区间中段` recommendations. This scoped check is not a substitute for future claim-level citation/semantic entailment evaluation;
- Q&A is explicitly user-triggered from the Search surface and the public cost-bearing route must have a bounded rate limit before Production promotion;
- `test:aquarium-qa-user-answer`, `test:aquarium-qa-api-contract`, existing Business API contract, affected Web build and scoped diff checks must pass locally;
- Browser-local Q&A UI gate: start local frontend (default port 3000), run `npm run test:aquarium-qa-browser-e2e`. The 3 desktop/mobile Playwright fixtures must validate Care next-step rendering, correct Search input routing, approved Species source link expansion, Species navigation and Compatibility handoff. This test mocks only Q&A API responses; record separate actual browser→real local API checks before claiming live E2E acceptance. Do not include server-dependent browser smoke in backend-only gate;
- The generated Git Runtime Compatibility snapshot (`public/runtime-authority.json`) must exactly match **all reviewed local profiles and pair-rule contents**, not just counts. It is derived data, not a source for changing verdict policy. `test:git-runtime-authority` must be in the backend release gate; use existing `sync:runtime-compatibility-authority` locally after proving drift, without restoring excluded old Care IDs.
- A locally unconfigured Business database can return HTTP 503 to `content-bootstrap`; if no nonempty Git Product/Care snapshot is present, the user must still have the reviewed local catalog of 486 species/34 Care Guides, with `source=static-fallback` (not fabricated published status) and usable detail pages in zh/en. Both locale 503 cases belong in `test:git-runtime-authority`; this does not authorize a Production config bypass.
- A reviewed source-document entry and an `explicit_candidate` Care binding alone do not prove the source supports a particular Care action. Only action-level `reviewStatus=reviewed` with matching reviewed Care citations can become an affirmative audited Care answer source. Never bypass `review_required` with citation lookup;
- Care answer citation resolution must match current exact action ID/text, reviewed action/unit, executable status, explicit review registry with reviewer/date, and only its selected reviewed citation IDs; candidate, stale, blocked or unbound citations must not be shown as verified. `test:aquarium-qa-care-citation-boundary` is the positive/negative regression.
- Manual Care review records require exact `reviewedText` (must match the current action even if generated candidate binding changes), a nonblank reviewer, a valid ISO `YYYY-MM-DD` calendar date and at least one specifically approved, bound, document-reviewed source ID. Unselected draft candidates cannot veto a reviewer-approved document, or be promoted as citations. Specialist intent is task-specific, never inferred solely from broad taxonomy. Test-only synthetic review records must be reset and never counted as real approved actions. `npm run test:care-review-admission` must PASS against the actual RAG-index and citation projection as part of `test:backend-release-gate`.
- **Pinpoint passage boundary:** every selected Care `citationId` in an action-level human review must have a matching nonblank, nonplaceholder `evidencePassageLocators` entry identifying the specific source chapter/step; an unrelated/unselected document location must not grant reviewed state. Missing/empty/wrong-source/placeholders fail closed in both canonical action `reviewStatus` and user-facing RAG Care citations. A reviewer packet may expose these locators only for **currently valid** reviewed actions, read-only; its editable reviewer draft stays blank. `npm run test:care-review-passage-locators` is part of backend release gate and must cover a synthetic valid review, missing/wrong/placeholder locators and API bypass. Metadata validation is not proof that a human checked semantics or that the cited passage supports every claim; 0/203 remains pending until genuine review.
- Human-review preparation must have an exact-text, reproducible per-guide worksheet. `npm run build:care-review-queue -- --guide=care_19` generates `evaluation/product/care_19-action-review-queue.v1.json` from canonical Care actions; its 6 rows must contain exact latest action text and candidate IDs/URLs. Approval-draft fields (`reviewedText`, reviewer, date and new citation selection) remain empty; existing *valid* action-level approvals and their specifically approved IDs may be shown read-only, while other sources remain unverified. `npm run test:care-review-queue` checks freshness (`--check` mode must fail when generated packet is stale), all 6 rows, candidate nonpromotion, a synthetic reviewed-state transition, and stale-text invalidation. Apply it in the backend release gate. An exported worksheet does not authorize any review-registry mutation or count as a human signoff.
- **Care passage research reviewer handoff:** `evaluation/product/care_19-action-passage-candidates.v1.json` must retain six exact action IDs/current texts and candidate chapter locators, `direct_core|conditional|contextual` support, unresolved gaps and only `UNVERIFIED_CANDIDATE` statuses. The derived reviewer packet must attach the actual bound source's HTTPS URL/title/document review status to every candidate without promoting it. If action wording changes, research becomes `STALE_CANDIDATE_TEXT` and no current passages are shown; orphaned/invalid sources fail closed. `test:care-review-queue` enforces this. A reachable document, paragraph locator, or researcher analysis is never a signed action-level review.
- **Care review lifecycle gate:** the all-pending/zero-approved description above applies only to today's actual empty registry, not forever. A future valid human approval must pass a freshly regenerated packet and the backend release gate. Derive counts, reviewed statuses and `approvedCitationIds` from current canonical admission checks; label only explicitly selected sources `REVIEWED_FOR_ACTION` and unrelated candidates `UNVERIFIED`. If approved wording changes without reapproval, status returns to pending and approved source IDs disappear even if a stale registry record remains. `test:care-review-queue` must exercise valid in-memory signoff and stale-text rejection, restore the actual review registry and never treat synthetic reviewers as real approval.
- Care follow-up intent may not be inferred from broad category/step keywords when the specific Guide has a different topic. `test:care-followup-intent-boundary` covers filter, fighting, trip, fry and pregnancy cases. Changed computed `next` instructions require regenerated *candidate-only* bindings plus `audit:care-evidence` PASS.
- For filter-maintenance Care (`care_19`), the follow-up must tell users to reassemble/restart the filter and immediately verify restored flow/aeration; if biofiltration may have been disrupted, advise ammonia/nitrite testing conditionally on available measurements. Do not assert a universal `24 小时/24 hours` recheck deadline without direct evidence. Candidate references must derive reproduction relevance from specific Guide title/summary/action rather than a broad Care category; the filter must not inherit the Merck fish-reproduction source while true pregnancy content retains it. Seachem, NT Labs and RSPCA Australia may be reviewed at the document level without any Care step being marked action-reviewed. `test:care-followup-intent-boundary` and `audit:care-evidence` must pass after each binding regeneration.
- A filter Care procedure's final step must actually render its canonical, on-topic follow-up. Localized titles are not authority for Chinese intent regex: resolve via `getCanonicalRuntimeCareTopic` before selecting the filter-specific computed action. `npm run test:care-filter-followup-browser` must pass mobile English and Chinese UI at step 4/4 (restart, flow/aeration, conditional ammonia/nitrite, no fabricated 24h deadline). This browser test requires a local web server and is separate from backend-only release gates; no page redesign is authorized.
- **Filter Care warning localization on mobile step 4/4:** the English `Continue handling if` warning must have an English `Condition worsens suddenly` message and an actionable, conditional observation hint; its warning block must contain no Chinese characters. The Chinese warning remains Chinese. `test:care-filter-followup-browser` must verify the warning block separately from the canonical filter next-step so a passing follow-up test cannot hide a mixed-language warning. This is a scoped text-only correction, not blanket permission for UI redesign or unreviewed clinical translation of other Guides.
- **English generic Care warning boundary:** when no symptom-specific warning applies, English locale must display the existing non-diagnostic English `Condition worsens suddenly` warning, not Chinese default text. `npm run test:care-english-generic-warning-browser` checks default-warning cases `care_02` and `care_19`; `care_10` now has a dedicated diagnostic-uncertainty warning and must not be forced into a generic fallback. It does not authorize automatic translation of diagnosis-specific symptom warnings; those require separate semantic review and acceptance.
- **Scoped high-risk English Care warning:** in `care_09` step 4 reuse the existing Guide's English oxygenation step, rather than generic delay/observe prose; in `care_10` show existing Guide's English warning that spot appearance alone is not diagnostic and wet-mount confirmation is preferred. Do not infer diagnoses or create a medication. `npm run test:care-scoped-english-warning-browser` checks these against the unchanged Chinese cases, **4/4**.
- **English `care_26` gill-distress warning:** real canonical `/care/care_26` step 4 must reuse the Guide's existing English aeration step for obviously distressed fish and must explicitly retain the condition that gill appearance alone does not diagnose Flavobacterium; wet mounts, culture or veterinary assessment are relevant. No new medication, dosage, Chinese text leakage or generic wait-only fallback. Chinese `/zh/care/care_26` retains the original respiratory/aeration warning. `npm run test:care-gill-warning-browser` tests both locales 2/2; use actual detail routes, not the scene-guide query page. This does not count as formal review approval for Care actions.
- **English serious buoyancy-warning boundary (`care_12`):** On `/care/care_12` final recheck, display the current canonical English Guide's existing first stabilization sentence (gills submerged, stable oxygenation, reduce rolling flow) together with its explicit statement that appearance alone does not diagnose a swim-bladder disorder; do not downgrade to the generic `Condition worsens suddenly` or add universal shallow-water depth, heating, drug/dose recommendations. `/zh/care/care_12` retains Chinese warning. `npm run test:care-buoyancy-warning-browser` must pass both mobile routes 2/2; this is a scoped UI-safety exception, not a human action review or evidence promotion. The remaining English symptom-warning Guides require independent triage and cannot be declared accepted from this one case.
- **`care_13` bilingual serious-systemic-sign warning:** the last-step warning in `/care/care_13` and `/zh/care/care_13` must show the canonical Guide's pineconing + abdominal-swelling serious sign, explicitly state that visual appearance does not prove a specific infection or kidney failure, give its existing persistence/ulceration/lethargy escalation to aquatic-vet/fish lab, and avoid empirical treatment until cause is narrowed. It must not suggest unrelated surface gasping or invent universal salt/heating/medication. `npm run test:care-pineconing-warning-browser` requires live mobile browser RED→PASS **2/2**; no human source-review promotion.
- **Care29 symptom-level diagnosis and retired treatment content (P1):** Keep current bilingual title/condition diagnosis-uncertain, water-quality-first and referral-specific. Current three step title/how/why texts (including exact Chinese recovery snapshot) must describe recording abnormal swimming and affected fish, checking filtration/aeration and water chemistry before a conditional choice, then rechecking/referring to aquatic-vet/fish lab. They must not prescribe 10–15cm or 15cm depth, any one-third/30% immediate change, vitamin B therapy or a nervous-system repair claim. `npm run test:care29-diagnostic-uncertainty` and `npm run test:care29-retired-recipes` assert this and leave all current actions `draft`. Regenerate 203 candidate-only bindings, never auto-approve.
- **Neurologic old-recipe gate survives withdrawal (P0):** The retired depth (10–15cm), fraction/percentage water-change and vitamin B recipes must remain `review_required` when reintroduced in the same neurologic context, including a synthetic alternate guide ID; the current observational checks may be `executable` but never `reviewed` without signed action-level evidence. `npm run test:care-neurologic-action-gate` and `npm run test:care29-retired-recipes` cover both. Existing Ich medication/temperature review gate and ordinary filter maintenance must stay unchanged.
- **Care29 true-series JPG candidate acceptance (pending user visual signoff):** The earlier flat `29_spinning_triage_step_*.svg` are user rejected and must never be reenabled. Three newer Antigravity-generated `29_spinning_triage_step_{1,2,3}_1x1.jpg` portrait line-watercolor, framed, numbered-caption candidates are now active in the local bilingual stepper; `/care/care_29` and `/zh/care/care_29` must show exactly the correct new image per step and zero historical treatment 15cm/1/3/vitamin JPGs. `test:care-neurologic-execution-browser` proves six low-risk steps and correct image references, but loading alone does NOT grant the final aesthetic parity/user signoff. Originals, safe source text, 0/203 action-source pending states unchanged; user visual acceptance remains OPEN.
- **Care29 Q&A/RAG follow-up first divergence:** `getCareFollowUpAction` for a spinning/tumbling symptom (semantic title, not hard-coded Guide ID) must not inherit the generic disease fallback that unconditionally isolates animals; both languages must encourage recording swimming/breathing/appetite/affected count and water readings with conditional aquatic-vet/fish-health referral. `npm run test:care29-retired-recipes` must assert no forced isolation and no retired 15cm/one-third/vitamin regimen in any `care:care_29:*` retrieval unit; all must remain candidate-only/pending. Rebuild and audit 203 candidate bindings after changing `next`.
- **Care 34-guide measured warning coverage:** 34 real Guide IDs, all warning paths measured across earlier 12 focused plus new 44-route cohort. Matrix now **34 focused bilingual browser PASS / 0 measured generic pending / 0 entirely unmeasured**. `npm run test:care-six-high-risk-warnings-browser` must pass 12/12 for `care_22/24/28/30/32/33`; prior `test:care-six-differential-warnings-browser` must remain 12/12, and source hashes plus immutable original 44-route baseline are pinned by `test:care-bilingual-warning-matrix`. Generic alone is not proof of harm; pending cases are not falsely claimed PASS. No source promotion of 203 Care actions.
- **Care34 curved spine is differential symptom triage, not mandatory flow reduction or vitamin treatment (P1):** The existing Step1 equipment observation and Step2 nutrition-history work remain as approved project choices; Step3 may provide a calm, species-appropriate feeding area ONLY where the fish shows actual swimming/feeding difficulty, and MUST NOT universally turn down the whole-tank filter, stop aeration, force sinking food or guarantee spinal repair. The clinical recheck is symptom-specific: new or worsening curvature, balance/swimming, breathing, appetite/feeding, multiple affected fish and species-appropriate measured water quality; seek aquatic veterinarian or fish health laboratory for deterioration. `test:care34-spine-followup-source` asserts Chinese+English authoritative and snapshot/RAG, immutable 3 original step paintings + cover SHA256, 3 unsigned actions and appropriate conditional recheck; `test:care34-spine-followup-browser` checks 390px English/Chinese 6/6 actions and final warning, 3 historic drawings withdrawn, no unreviewed diagnosis/medication or electrical probing. Original cover may remain with no diagnosis claim. Existing `test:care34-canonical-triage` and `test:care34-procedure-safety-browser` must continue PASS with Step3 figure withheld. No automatic medical or image approval.
- **Care20 holiday preparation requires condition-aware actions and no cross-guide leakage (P1):** Chinese/English canonical source and Chinese fallback must reject universal pre-trip one-third water change, 7–10 day fasting guarantee and mandatory 5-hour daily lighting. Instead check routine water and essential equipment, arrange a tested feeder or reliable caregiver with species-appropriate portions, and verify light timer, power, filter/aeration and emergency contact. `test:care20-vacation-source` must pin bilingual text/snapshot/RAG, immutable originals Step1/2/3 and cover SHA256, three immediate actions still unsigned, exactly TWO avoid actions and 203 total candidate bindings (do not create a third by punctuation alone). `test:care20-vacation-browser` must verify actual 390px Chinese/English six consecutive steps, original Step1 (1/3) and Step3 (5h) pictures withheld, Step2 feeding-block warning retained with caregiver clarification, relevant outage final warning and absolutely NO fish-transport-bag contamination reason. Hold any replacement art for the final single Antigravity prompt and human visual approval.
- **Care18 injured fish from persistent aggression requires safe separation and species decision before decor (P1):** Current bilingual canonical + Chinese fallback must not universally demand a tiny floating nursery box, high-protein feed, rearrangement of every rock, guaranteed territory-reset effect or fixed ceramic cave count. Stop continued attacks using suitable separator or a cycled independent habitat, examine injuries and breathing, re-evaluate fish species, adult size, stocking space and social compatibility before reintroduction; maintain separation when incompatible, use smooth hides only if coexistence is appropriate. `test:care18-fighting-source` pins source/snapshot/RAG, 3 unapproved actions and 3 original Step JPG + cover SHA256; `test:care18-fighting-browser` asserts actual 390px Chinese and English 6 sequential steps, hold original Step1 box and Step2 all-decor relocation drawing, retain Step3 original only with compatibility qualifier, and final relevant injury/recurring-bite warning. Do not turn guide into a second Compatibility verdict; authoritative mixture decision stays frozen. No automatic image or evidence signoff.
- **Care05 winter heater outage requires source/image/after-action parity (P1):** Preserve already species-bounded bilingual Guide and Chinese fallback. `test:care05-outage-source` must prove exact source/snapshot/RAG parity, no fixed 18°C cutoffs, hot-water bottles, 40°C bottle or 26°C final target, 3 candidate actions still 0 human-reviewed, all 3 original step images + cover SHA256 unchanged, and next action specifically follows measured thermometer trend, equipment + aeration, fish condition and current species range rather than a fixed 24-hour deadline. `test:care05-outage-browser` must run EN/ZH 390px sequential 6 steps, withhold original Step1 warm bottle, keep authentic Step2/3 only with visible ventilation/thermometer/verified-heater limitations; hide original cover depicting touching a glowing immersed heater (extra outside the 102-step count) and require a specific power/temperature warning at final step. Keep action and image review separate; do not unlock Production or invent a universal species temperature or warming rate.
- **Care02 aquatic-plant introduction requires inspection, quarantine and image-truth (P1):** Current bilingual source and Chinese recovery snapshot already reject arbitrary pink potassium-permanganate strength and universal timed chemical dips. `test:care02-plant-quarantine-source` must verify source parity, no fixed pink-bath or 3-rinse recipe, accurate snail/egg-focused follow-up, source RAG, 3 draft actions and immutable Step1/2/3 plus old cover SHA256. In the actual 390px Chinese and English pages (`test:care02-plant-quarantine-browser`), original Step1 rinse/trim watercolor remains, old Step2 `泡浅粉色药水5分钟` and Step3 `清水漂洗3遍种入缸` paintings are withheld with localized notice, and old pink-chemical `水草消毒` cover is hidden behind the existing category icon; user sees a specific re-inspect-snails/eggs warning rather than a generic 3-day foliage/algae or fish-illness warning. The additional cover is not a 102-step drawing and has separate one-batch Antigravity request; 203 action citations remain candidate-only/0 reviewed. Freeze source truth and unrelated care/compatibility modules.
- **Care01 new-fish introduction requires transport-conditioned quarantine (P1):** The Chinese/English canonical `care_01` and Chinese recovery snapshot must not prescribe fixed 20-minute bag floating, three compulsory open-bag water-mixing rounds or immediate entry into an occupied display tank. Require a cycled, species-compatible quarantine destination and distinguish short-trip stable bag water from long-shipped, potentially ammonia-rich opened water; match temperature safely, avoid bag-water contamination, and observe breathing/swimming/filtration after gentle transfer. Keep original source JPGs and hash pointers unchanged; withhold the Step1 fixed-minute picture and Step2 universal mixing picture from both locales. Retain Step3 true net+discard watercolor only with visible quarantine-only qualifier. `test:care01-acclimation-source` checks bilingual authority/snapshot/RAG and 3 unsigned actions, `test:care01-acclimation-browser` verifies EN/ZH 6 steps, image gating and specific final warning; image registry must record exactly two new conflicts and one reusable original. No artwork generation, automatic action review or Compatibility semantics change.
- **Care17 first-feed is species/stage-specific, not mandatory egg-yolk water (P1):** Chinese+English authoritative canonical and Chinese recovery snapshot must distinguish livebearers born free-swimming from egg-layer larvae still using a yolk sac, confirm fry can feed and food particles fit their mouth before selecting infusoria, fry powder, crushed food or suitable baby brine shrimp. Never prescribe universal 2nd day after hatch, boiled egg-yolk slurry, exact fixed pipette dose, two-hour cleanup or an invented Saprolegnia diagnosis. Keep original healthy neutral pipette Step2 and gentle small-tube waste removal Step3 watercolors byte-for-byte and displayed, but withhold original Step1 cooked egg-yolk picture with bilingual notice. `test:care17-fry-feeding-source`: source/snapshot/RAG and 3 draft actions plus image SHA; `test:care17-fry-feeding-browser`: 2 locales×3 steps with proper image gate and specific last warning; `test:care-illustration-inventory`: 31 known withdrawn + 3 user-supplied Care29 art candidates + 10 visibly source-aligned retained originals + 58 not fully audited, total 102. 203 draft source candidates/0 signed, user original-art acceptance and professional review remain independent. Freeze Species/Compatibility and all other Guides.
- **Care06 film/foam must be distinguished from normal bubble nests (P1):** current bilingual Guide/Chinese snapshot must not infer low oxygen or pollution from foam alone; assess fish behavior, filter/water changes, betta/gourami breeding bubble nests, leftover food, possible chemical contamination, ammonia/nitrite when needed. Step 1 normal plain unscented paper blot and Step 2 gentle cup scoop *only if actually abnormal* retain their 2 original correct portrait images. Step 3 never enforces 1cm higher outlet, strong waterfall or automatic halving feed: check gentle species-specific ripples, filter/aeration and source chemistry, hide original conflicting powerful-outflow third watercolor while retaining its source image SHA. `test:care06-surface-foam-source` checks bilingual source/snapshot, RAG intent and 3 unsigned action records; `test:care06-surface-foam-browser` checks English/Chinese 6 steps, safe two original artworks retained, third blocked, specific warning. Image provenance inventory must capture this one required replacement and not prescribe three. Frozen Species/Compatibility unchanged; 203 actions are candidate-only.
- **Care visual/caption audit Wave01–02 must be evidence-led, not a generic image-show success (P1):** Source of truth `evaluation/product/care-illustration-wave01-02-visual-audit.v1.md`. Failure-first `test:care-illustration-wave01-source` and `test:care-illustration-wave01-browser` validate exact original hashes and 14 original positions (care08 two, care09/10/11/12 each three) with **4 source-aligned retained and 10 actual image holds**, across Chinese+English 390px step-overview navigation. `test:care-illustration-wave02-source` and `test:care-illustration-wave02-browser` additionally cover care19 3, care21 Step3, care25 Step2 with **4 retained and 1 hold**. Original watercolors and canonical care actions remain unchanged; active images for 11 conflicts must be invisible from bilingual Care steps with a concise local warning, while 8 checked-good images must still render. Registry total **42 withheld + 18 retained + 3 Care29 candidates + 39 unreviewed**; never infer user aesthetic or clinical source approval from image loading. Gate remains 203 action candidates/0 human-approved. Keep a separate evidence investigation for care09 fixed20% in severe gasping if not source-verified; do not automatically edit it merely because a caption was held.
- **One batch image contract (P1):** `npm run test:care-illustration-inventory` must verify 34 guides, 102 source images and each original SHA256, current canonical step text, image gating semantics, known withdrawn captions, separate `care_29` newly supplied image candidates, 0 Guides still awaiting warning adjudication, 0 original steps awaiting picture adjudication after 102/102 complete visual source audit, and no silent approval or generated image. `npm run build:care-illustration-inventory` regenerates linked machine JSON and readable Markdown. User explicitly prohibits ChatGPT image generation and wants ONE directly copyable Antigravity prompt only after all outstanding source/image audits conclude. The registry must classify 79 old-step conflicts held in both actual locales, 20 individually inspected and retained safe original pictures, 3 existing `care_29` new art candidates needing USER visual signoff, 0 unreviewed; neither engineering success nor art creation grants professional medical action evidence approval. Preserve original/reference artifacts and keep actual visual approval user-owned.
- **Care visual audit Wave03–04 and ONE Antigravity image batch (P1):** Source/browser tests `test:care-illustration-wave03-source`, `test:care-illustration-wave03-browser` must assert exact 18 archived image SHA values and EN/ZH 390px hidden dangerous old graphics for care13/14/15/22/23/24; Wave04 equivalents must assert exact 21 original image SHA, 19 old treatments withheld (care26/27/28/30/31 all3 and care32/33 Steps1/2) while care32/33 Step3 truly matching images remain visible. The 102-slot inventory gate must assert **79 withheld + 20 retained + 3 Care29 candidate + 0 unreviewed**. `npm run test:care-antigravity-one-batch-prompt` must verify exactly **79 Step JPG candidates + 2 cover candidates** in ONE reproducible prompt generated from canonical/source-backed image registry and 8 layout refs/20 retained art references, unique paths under `rebuild-candidates` that do not overwrite original JPGs and strict per-image caption/safety/visual QA; 203 candidate actions remain 0 human reviewed. Do not generate images through ChatGPT or auto-publish user-unapproved drawings.
- **Care16 livebearer pregnancy vs maternal stress and conditional fry protection (P1):** Canonical Chinese/English `care_16` and Chinese recovery snapshot must not diagnose imminent delivery solely from a square belly/gravid spot or automatically catch every pregnant livebearer into a small acrylic breeding box. Recheck female breathing, harassment, filtration, temperature, ammonia/nitrite as needed; provide fine live-plant shelter and safe cover in the existing tank or an appropriately spacious established environment; after fry actually appear decide whether predation requires a cycled, gentle-filtered separate fry nursery. Small commercial fry mesh boxes remain a context-dependent option, not a requirement to confine mother. All three historic fixed-maternal-box watercolor captions are retained with SHA256 pins but withheld from active bilingual stepper until correct original-series replacements pass user style approval. `test:care16-livebearer-source` verifies bilingual source/snapshot, semantically matched RAG next action and retired actions, 3 draft immediate action records, 3 immutable JPG bytes; `test:care16-livebearer-browser` confirms 2 locales × 3 current steps and tailored female/fry warning. 203 candidates /0 qualified reviewed, no Compatibility/Species changes, other frozen Guides regression PASS.
- **Care07 green-water bloom must measure oxygen/nitrogen and keep UV fully shielded (P1):** Bilingual `care_07` and Chinese snapshot must treat green water as a sign not certain cyanobacteria; first check fish breathing, filtration, aeration, ammonia/nitrite/pH/temp, then adjust light, direct sun, feeding/nitrate/phosphate as warranted by fish and plant needs. No mandatory 3- or 4-day blackout, max water current, 30% water exchange, or self-installed bare UV lamp in an open tank/filter; optional UV must be a manufacturer-rated fully enclosed unit installed per instructions. After algal dieoff review fish respiration and ammonia/nitrite (algae dieoff is not harmless), with conditional professional referral and context-dependent water changes. `test:care07-green-water-source` asserts bilingual canonical+snapshot, semantic next-action, RAG removal of retired recipes, original all 3 SHA256 and 3 draft immediate actions; `test:care07-green-water-browser` confirms 2 locales × 3 steps, no original misleading paintings visible, localized artwork hold, source-specific warning and low-risk completion. All 3 archived originals retained until real style-matched watercolor replacements and user visual signoff. 203 source candidates remain 0 human-reviewed; frozen Compatibility and other Guides unchanged.
- **Care08 algae is not an automatic reason to stock cleaner fish/shrimp/snails (P1):** Bilingual canonical condition/avoid/3 steps and Chinese recovery snapshot should distinguish brown diatom film vs black beard-like growth without claiming a certain cause, remove glass film with material-safe scraper, trim only heavily affected old leaves and then check light, feed residues, nitrate/phosphate and algae recurrence. Never prescribe 2–3 nerite snails, a pair of Otocinclus, 3–5 shrimp, Siamese algae eaters or a universal 5–6h photoperiod without a separate Compatibility and care review. Original watercolor Step 1 and 2 stay visible with SHA256-verified files; animal-stocking Step 3 image is withheld with a localized notice, not deleted. `test:care08-algae-compatibility-source` verifies source/snapshot, RAG future action, no retired recipe, 3 candidate-only immediate actions and original art hashes; `test:care08-algae-compatibility-browser` checks real 390px bilingual 2 locales × 3 steps, correct image gating, algae-specific final warning and no false clinical review promotion. 203 candidates remain 0 human signed. Frozen Compatibility and Care03/04/21/25/29/34 must remain PASS; new original watercolor and professional review remain OPEN.
- **Care25 jumping rescue must distinguish actual out-of-water fish from in-tank darting (P1):** Canonical bilingual condition/avoid and 3 steps plus Chinese recovery snapshot must not compel netting already-submerged fish for paper-tissue wrapping or strong water-outlet gill flushing; if actually out and viable, promptly and gently return with wet clean hands or smooth container to suitable aerated aquarium water with minimal handling. Secure a breathable lid and inspect likely environmental causes. Then monitor breathing/balance/skin injuries and ammonia/nitrite/temp with conditional aquatic-vet referral; no mandatory 24h blackout. Original Step 1 and Step 3 JPGs with misleading captions remain hash-identical but hidden in both locales; valid original anti-jump Step 2 image remains visible. `test:care25-jump-rescue-source` verifies source/snapshot, RAG removal of retired procedure, relevant follow-up, 3 unsigned immediate actions, 3 original SHA256 pins; `test:care25-jump-rescue-browser` verifies 2 languages × 3 user steps, correct image policy and last warning. No false promotion of 203 Care candidates or implicit watercolor visual acceptance. Frozen Compatibility/Species and Care03/04/21/29/34 regressions stay PASS.
- **Care21 chlorine/chloramine routine water preparation and partial-change safety (P1):** The bilingual Guide and Chinese snapshot must tell users to treat tap water for both free chlorine and persistent chloramine with appropriate labelled conditioner before refilling, verify free/total chlorine when feasible, and choose routine partial volumes based on species, stocking and measured water rather than a fixed quarter. No 24h standing/2h aeration or permanent one-degree/5-minute rules may be advertised as automatic safe dechlorination; biochemical emergency water changes remain a separate case. Current first two original pictures are retained byte-for-byte in archive but *hidden* in the two-language stepper because the captions falsely show fixed 24h aging and 1/4 exchange. The valid third step slow-refill original portrait image remains visible in both locales. `npm run test:care21-chloramine-source` verifies canonical/snapshot/RAG after-action and all 3 original SHA256 bytes with 3 draft candidates. `npm run test:care21-chloramine-browser` asserts 2 locales × 3 low-risk steps, 2 retired pictures absent, third original retained, appropriate warning and no incorrect fish-transport-bag explanation. No user visual signoff or official human source approval is implied; source review remains 0/203. Frozen Compatibility/species and existing Care03/04/29/34 must remain PASS.
- **Care04 milky water is an observed sign; not a certain bacterial diagnosis (P1):** The current bilingual `care_04` Guide and Chinese recovery snapshot must avoid unconditional 24h/48–72h feed restriction, arbitrary 1/4 or 25% exchange, automatic bacterial booster, or aggressive filter-media cleaning. Instead observe respiratory distress/filtration/air, measure ammonia/nitrite/pH/temp and source-water conditions, and choose urgent conditioned-water changes if indicated without suppressing serious ammonia toxicity treatment. Real English and Chinese mobile 3-step page must not show the old 1-day/quarter-change/tap-wash art; show a brief bilingual provenance hold. Last warning and RAG next action mention actual nitrogen tests, fish breathing and professional help, not generic unrelated prompts; `inferAvoidReason` cannot suggest fish shipping-bag water contamination here. `npm run test:care04-water-triage-source` verifies source/snapshot, RAG boundary, 3 unsigned immediate actions, 3 original JPG SHA256 hashes; `npm run test:care04-cloudy-triage-browser` checks 2 languages × 3 low-risk steps and warning. Existing Care03/29/34, Compatibility, Species and full Web build gates remain required. 203 candidates remain 0 human-approved; exact source signoff and 3 matched watercolor replacements are separately open.
- **Care03 fishless new-tank readiness (P1):** Canonical bilingual Guide and Chinese recovery snapshot must not claim water clarity, 3-day filter operation, seven-day waiting, 2–3 week timing, a capful or fixed pellets prove cycling; use serial ammonia/nitrite tests with nitrate trend and verified stable processing before gradual stocking, consistent with RSPCA/Merck. Historical three Step JPGs retain original SHA256 bytes and metadata but are hidden in English/Chinese page with a localized `data-care03-illustration-hold`, because old embedded captions contradict corrected text. The final warning and RAG next-action must monitor ammonia and nitrite rather than generic fish breathing, mortality or an invented 24-hour recheck. `npm run test:care03-cycling-evidence` proves source/snapshot/RAG/retired art/source status; `npm run test:care03-cycling-browser` verifies both locales × three steps plus final nitrogen recheck and no misleading image. Existing Care/Compatibility regression must remain PASS. 203 actions are candidates only (0 human reviewed). New watercolor images and signed action-source review remain separately OPEN.
- **Care34 source-first safe triage (P1):** Current bilingual title/condition must treat spinal curvature as a symptom with possible but unconfirmed nutritional/genetic/other causes. Two first canonical actions now safely record body/equipment status and species-specific feed/growth history without electrical probes or empirical vitamin/bone meal; third gentle-current step remains as before. Chinese snapshot and 203 candidate action bindings must be current and unsigned. `test:care34-canonical-triage` checks exact source/snapshot, original JPG SHA256, RAG exclusion of old recipes and 3 draft low-risk actions. `test:care34-electrical-supplement-gate` blocks original two retired procedures irrespective of ID and preserves routine filter/fry behavior. `test:care34-procedure-safety-browser` must pass English/Chinese × 3 safe steps completed, never showing first two original medical/electrical pictures; source signoff and matching watercolor replacements remain separately open.
- **Full frontend build gate:** Vite bundle with `publicDir:false` checks JS/React compilation only and does not substitute for `npm run build:web` static-asset copying. An `ENOSPC` failure is not a passing build; do not delete unrelated user files to get a green gate.
- **Bilingual treatment execution gate:** the localized Guide must project current canonical Care action IDs and source/evidence statuses before deciding whether an action can be completed. The unreviewed `care_10` step-1 temperature threshold and step-2 salt regimen must show the `review_required` banner and view-only Next action in both English and Chinese; viewing them must not record completion. `npm run test:care-bilingual-execution-review-browser` checks **2/2** actual mobile pages. Passing browser checks is required independently from the backend-only gate; never allow translations to upgrade unreviewed actions to executable.
- `care_19:immediate:2` must say color/location alone do not prove mechanical-only filtration. Unconditioned tap-water washing or replacing all biofilter-bearing floss is forbidden. Chinese/English title/how/why, Chinese snapshot and action binding must remain aligned; no image edit, and the original tap-rinsing illustration requires its adjacent condition. `test:care-canonical-catalog` must check this safety scope, retained 34 guides/102 images and pending review status.
- **Care_19 illustration-first safety gate (local mobile):** Step 2 must show a visible concise `机械预滤棉/biological filtration` qualification **ahead of** the unchanged `19_filter_cleaning_proper_step_2_1x1.jpg` illustration. It must state that only an independently confirmed mechanical-only prefilter, not relied upon for biofiltration, can be rinsed under tap water when instructions allow; otherwise gently rinse in old tank water. In both `/care?topic=care_19` and `/zh/care/care_19`, the `data-care-step-image-condition` precedes the exact image in DOM order, appears only at step 2 (not step 1/3), and retains the separate canonical Step 4 follow-up and locale-specific warning. `npm run test:care-filter-followup-browser` covers all conditions with actual browser; no replacement of original images or automatic approval of unreviewed Care sources.
- On RAG model failure, sequential Care actions must follow *canonical step numbers*, not retrieval-score order; unplugging must precede filter washing. `test:aquarium-qa-user-answer` must prove it with simulated generator failure, maintaining `review_required` exclusion.
- On model-generation failure, when a disease-like Care Guide's authorized summary explicitly states diagnosis uncertainty, fallback must preserve it alongside permitted steps and avoid warnings. `test:aquarium-qa-user-answer` injects a failed white-spot generator; forbidden treatment doses/temperatures remain gated and the unchanged Golden must pass.
- final-answer quality must be evaluated separately from retrieval quality with an explicit golden set containing Ground Truth Evidence, expected answer points, forbidden claims and citation/source requirements; the release-quality evaluator must use deterministic checks rather than treating an LLM judge as ground truth;
- canonical answer synthesis, source links and related-species actions may consume only retrieval units at or above the canonical hit threshold and within their existing authority/execution gates; below-threshold Top-K candidates remain diagnostics, not answer context;
- after a canonical miss resolves to `evidence_answer`, low-score canonical retrieval candidates must not be passed into synthesis or exposed as answer grounding; only policy-qualifying external evidence may ground that answer unless a separately proven canonical hit exists;
- deterministic Compatibility handoff and `safe_guidance` must not claim unused retrieval candidates as answer grounding; grounding IDs describe evidence actually used by the returned answer, not every candidate that happened to be retrieved;
- Answer Quality Golden V1 must keep Answer Mode / Ground Truth Evidence / Answer Points / canonical-grounding boundary / relevant-species boundary / citation traceability / action accuracy at 1.000, forbidden-claim violations at 0, and its groundedness/faithfulness proxies at 1.000 for the current 10-case set;
- V1 citation correctness means source-list traceability to actual grounded canonical units or qualifying external evidence. Claim-level citation correctness must not be claimed until the answer schema explicitly represents claim-to-source attribution;
- Knowledge Gap capture must run only when the deterministic runtime sets `shouldRecordKnowledgeGap=true`; canonical hits, ambiguous prompts and out-of-domain prompts must not enter the queue;
- the persistence dedupe key must be a deterministic normalized topic, with atomic occurrence increments; high-risk gaps queue for review on first occurrence and non-high-risk gaps queue from the third occurrence;
- `held` and `promoted` states must not be automatically re-queued by later observations;
- the Knowledge Gap table must have RLS enabled, revoke direct anon/authenticated access, and expose the atomic recorder only to service-role with `security invoker` and a fixed empty `search_path`;
- Knowledge Gap persistence is best-effort and must never block, downgrade or alter the user's Q&A answer when disabled or unavailable;
- `promoted` must require explicit admin review metadata plus a canonical promotion reference, and queue promotion must not itself insert/update canonical Knowledge tables;
- database migration application and persistence enablement are a separate Production gate requiring explicit authorization; local acceptance may not claim the queue is active until that gate is passed;
- `test:aquarium-qa-knowledge-gap`, `test:aquarium-qa-knowledge-gap-db-contract`, API type check and scoped diff must pass before the local queue contract is accepted;
- Production preparation must use a dedicated single-migration guard pinned to the Production Supabase ref and frozen migration fingerprint; broad `supabase db push` is not an accepted activation path for Knowledge Gap;
- read-only Production preflight must distinguish pristine, fully-applied/verified, and partial/drifted state; partial/drifted state is fail-closed and cannot be auto-repaired;
- authorized migration execution must keep persistence disabled, apply only migration `20261027123406`, verify RLS/ACL/RPC/migration history, and require a one-time confirmation token;
- runtime persistence enablement is a later explicit Production environment/deploy action through centralized API config, not part of schema migration execution;
- rollback/containment begins by disabling persistence and redeploying/restarting the API; destructive table/function/history deletion is not an emergency shortcut;
- `test:aquarium-qa-knowledge-gap-production-guard`, plan-only guard output, Knowledge Gap runtime tests, API type check and scoped diff must pass before Production activation can be proposed;

### Local acceptance before GitHub promotion

- the relevant focused regression passes locally;
- affected build/type checks pass locally when applicable;
- `git diff --check` passes for the promoted scope;
- the feature's relevant acceptance criteria are explicitly satisfied, not merely compiled;
- unresolved blockers remain local and are not pushed for remote trial-and-error;
- passing this gate makes a change eligible for GitHub promotion but does not replace explicit authorization for commit/push/PR.

### Template routing

- canonical Guides may declare interaction intent as content metadata; this is distinct from a classifier ID whitelist;
- the fallback semantic classifier contains no current/legacy Guide-ID whitelist and synthetic untyped content can still route to procedure / careChecklist / diagnosis / knowledge;
- low-confidence fallback classifications are surfaced for review instead of silently accepted.

## 4. My Aquarium — accepted when

- current tank facts come from repository/user state;
- current risks/tasks/reminders are actionable;
- task completion changes the next state rather than leaving stale actions;
- Compatibility actions use the same canonical decision authority.
- My Aquarium compatibility risk cards and compatibility-priority Today Action are direct projections of canonical current-tank `CompatibilityDecision`; legacy `temperament` / `size` / `category` / free-form `tankSize` values cannot independently create a conflict verdict;
- `not_recommended`, `caution`, `insufficient_data` and `compatible` preserve their canonical severity semantics on My Aquarium; a missing-information boundary is not silently upgraded to a hard conflict and a compatible decision does not fabricate a risk card.

## 5. My Collection — accepted when

- species/history entries are repository-backed;
- no fabricated history or fake user action labels;
- it provides durable archive value rather than duplicating the current-tank dashboard;
- deep links to saved care content survive async data loading.

## 6. Vision — accepted when

- provider/fallback contract passes;
- a real 50–100 image benchmark exists;
- Top-1 / Top-3 / refusal / false-ID / fallback are measured;
- release thresholds are explicitly documented and approved;
- impossible or low-evidence images can refuse rather than force an identification.

Until the real benchmark passes an approved threshold, Vision must not be described as stable recognition.

## 7. Backend/data release — accepted when

At minimum:

- `BACKEND_CORE_RELEASE_GATE=PASS`;
- relevant full release gates for the changed authority pass;
- API typecheck/build pass;
- `git diff --check` passes;
- no P0 blocker relevant to the release is unresolved.

`NON_UI_CODE_CLOSURE=PASS` is a narrower engineering checkpoint: it proves that the current non-UI scope has no ordinary machine/code-operable backlog after evidence/config/frozen boundaries are classified. It must report `launchClosed=false` while any relevant P0 human-evidence blocker remains **unadjudicated**. An identity uncertainty may stop blocking backend/data launch only when every target is explicitly adjudicated as a fail-closed long-term hold (or resolved/corrected), candidate taxa remain non-authoritative, no held identity projects husbandry/Compatibility authority, a concrete reopen condition is recorded, and regression coverage protects those semantics.

## 8. Production release — accepted when

- Production runtime/DB is read back first;
- local-vs-Production authority drift is understood;
- required migrations are additive/reviewed;
- live readiness reports no blockers;
- Production verification passes after migration/deploy;
- explicit user authorization for Production mutation exists.

A local green build is never enough to satisfy this section.

## 9. AI collaboration process — accepted when

For each actionable user feedback round:

- the message is classified into one of the five collaboration types before implementation;
- problem feedback has an Expected/Observed/Gap/Chain/First-Divergence diagnosis before a broad fix;
- root-cause certainty and evidence are explicit;
- accepted/frozen areas are not changed without a stated reopening reason;
- new long-term rules are normalized into testable Authority, with conflicts surfaced instead of overwritten;
- `推进` closes or materially advances one highest-priority issue rather than expanding scope opportunistically;
- completion includes the six-field cognition update: 本轮确认 / 新增规则 / 新增决策 / 冻结区域 / 未解决 / 下一步.

### 2026-11-04 Species Detail 粗粒度投喂/造景分类 — COMPLETED LOCAL PASS（非 Production；非当前 Active Stage）
- Both summary blocks must render an explicit state for every catalog object (486/486): reviewed category, reviewed-unknown/evidence boundary, unverified, not applicable, or hardscape material.
- Positive feeding tags must derive only from `resolveSpeciesFeedingPresentation`; positive aquascape/flow tags must derive only from reviewed environment/space fields. Raw legacy/template/Google-search fields are not authority.
- Special feeding notes and exceptional habitat/flow requirements remain separate from broad tags. The summary does not invent or require frequency, portion, fixed flow rate, or minimum tank size.
- Plants and hardscape show feeding as not applicable; hardscape may show material/layout purpose from its separate reviewed provenance.
- Identity boundaries, evidence ceilings and reviewed-unknown states remain fail-closed and visible; 25 long-term holds and 7 morphology-sensitive goldfish space holds are not reopened.
- Flow classification requires explicit flow wording; `currently` must never be parsed as a current/flow statement. Natural habitat records must not be presented as mandatory aquarium setup without aquarium-specific evidence.
- Pass: new full-catalog helper tests, existing feeding evidence-boundary/species knowledge/swimming-zone/source-completeness tests, TypeScript, web build, and local desktop/phone browser checks. No Production claim.

