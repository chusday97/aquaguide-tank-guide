# Project Authority Changelog

## 2026-11-21 · Aqua唯一产品P0与本地跨对话启动门禁
- 原因：根Authority关键文件未跟踪且main存在大量受保护Dirty；旧工作协议仍称RAG M0为全局活动里程碑；旧文档验证未校验Workspace、Dirty哈希、决策替代关系或交接写回。
- 范围：仅修当前现有AGENTS/BOOTSTRAP/WORK_PROTOCOL/CROSS_SESSION_START、权威索引、根决策/状态/验收以及原文档测试入口的本地防回退执行检查；不动混养科学引擎及RAG业务执行。
- 变更后测试与签收以`.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json`内实际记录为准；未取得独立新会话实测不得标正式跨对话PASS。GitHub/Production/收费请求均无授权也无执行。

## 2026-11-21 · 修复B2跨阶段丢失既有鱼卵原文、GH同书目重复来源HOLD
- 定位2026-11-18已验原文研究到11-21 B2批量审核未交接：原FishBase FoodItems误过度解释公子小丑胃内容物鱼卵为繁殖期捕食风险。用固定FoodItems autoctr+SpecCode+RefNo和既有PDF SHA回接旧4条审核记录，其中2条原始论文支持胃内容物观察但作者仅推测护卵原因；不授予主动捕食/鱼鱼pair判断，正式Reviewer仍未运行。
- 15项GH发现Ref30491同区间5–19在9个不同鱼种重复，增SOURCE_LEVEL_SCOPE_HOLD；原25审核任务分流9/6/3/6/1而不是新建队列；独立B1B2及既有正式混养回归PASS。无新增运行时事实/正向PairRule，未提交/部署/修改Production。证据`docs/05-validation/AQUA_B1_B2_FISHBASE_GH_AND_DIET_SCOPE_REVIEW_20261121.md`。

## 2026-11-21 · B1/B2直接原始来源和证据语义筛分
- B1基于全308鱼差分15条GH来源定点核FishBase官方网页，15/15原数值一致并保存SHA；13原学名、2从同一物种Code Nomenclature原表证实属名更新，未变图鉴ID/硬阈值。GH四组书籍原版物种页尚缺，科学审批0。
- B2按56条原始FoodItems及来源Ref把10种分为3仅藻类碎屑/6无脊椎或未定猎物/1鱼卵阶段，不再误把前3归为吃鱼事实；源书目全部可查而原始研究具体语义仍待独立审核。生成相同25个taskId的审核交接CSV和只读独立安全快检，原50任务保留。无Production、Git提交/推送/部署，G3/M0/Production继续BLOCKED。证据docs/05-validation/AQUA_B1_B2_FISHBASE_GH_AND_DIET_SCOPE_REVIEW_20261121.md。

## 2026-11-21 · P0由3个FishBase案例切换308鱼真实字段/合法来源批量差分
- 沿既有权威及本地许可数据，通过Node读取当前308鱼GH/8字段和DuckDB对既有本地 FishBase fb/v24.07 SHA表、104精确码Stocks做批量查询，联合GBIF现有学名状态与TroPHish小样本。实际全308×9槽2772：1437未就绪、27增量有源候选，GH15/摄食12，2重复SpecCode身份HOLD，独立Review待审25；15GH对应4个原书Ref（10/2/2/1），10项摄食没有具体PreySpecCode，新增Reviewed/正向PairRule/生产写全0。
- 已建立数据来源字段差异JSON、25待审CSV、独立合规快检及全局报告，保留旧50研究任务及所有Dirty/审核证据，未删除/移动/commit/push/deploy。下一阶段按4书目GH→10饮食范围→6组重复+91身份+101品系→真正缺源的最低缸容/领地分批审。证据`docs/05-validation/AQUA_308_LICENSED_STRUCTURED_SOURCE_FIELD_DIFF_P0_20261121.md`。

## 2026-11-21 · FishBase三条GH来源原始页与dHRef闭环
- 解决之前误认为3条都是403/只有搜索摘要的问题：FishBase官方Stockholm镜像网页3/3HTTP200并有原始页SHA，v24.07 stocks三个dHMin/dHMax/dHRef与原页面匹配，refrens给出2059/30491/2060原始AquarienAtlas/AquariumFish出版书目。地图鱼GH Ref30491不同于TempRef1672。
- 核实当前FishBase及获授权快照CC BY-NC4允许非商业网页数字使用并须署名回链，旧API3.0不覆盖此使用渠道。高体鳑鲏书籍后版10–15建议与更高硬度繁殖记载并存，科学Review不能把推荐范围直接硬禁止。创建只读原始来源/许可合规复核和测试，book原版页/独立field-review0/3、运行时GH0、正向pair0，不提交推送部署；详见`docs/05-validation/AQUA_FISHBASE_THREE_GH_ORIGINAL_REF_LICENSE_SCOPE_20261121.md`。

## 2026-11-21 · 首发GH合法来源研究与实际个人/实体设备门禁
- 纠正原“首发12种鱼缺GH”：固定30为26鱼+4无脊椎，12个GH缺口为8鱼+4无脊椎；新增只读来源候选脚本、独立字段权限/科学正向防泄露测试。3项精确物种FishBase环境dH可追溯搜索索引，仅内部候选；9项维持身份、领域或来源许可HOLD。FishBase站点/API/镜像条款差异、原站403、原文SHA缺失使发布许可未获独立通过；runtimeGH新增0、PairRule正向新增0。
- 浏览器连接只读查看用户Aqua 3135：个人鱼缸原住鱼0且缺容量、水温，无法对真实个人三鱼数据复验；实体iPhone工具链不存在，NOT_TESTED。未访问隐私存储、未操作用户Browser、未删除Git文件或部署。审计`docs/05-validation/AQUA_W3_LAUNCH_GH_SOURCE_PERMISSION_REAL_DEVICE_GATES_20261121.md`。

## 2026-11-21 · W2正式混养调用、Safari真实GH/pH持久化与来源差分
- 两项混合用户测试由旧底层引擎迁移正式服务；旧核心测试错误的红绿灯×宝莲灯GH谨慎确认加鱼改为来源支持的not_recommended＋加鱼blocked，14状态Case及用户结论PASS。W1历史21成员不删除，当前直接engine调用剩19，2已经迁移。
- Safari WebDriver使用正式本地Repository对3鱼缸真实写入，初次读回丢ph/GH为RED；定位Aquarium normalize遗漏字段，补pH/GH校验保留及单元回归；原生Safari缩窄390px再次写/刷新/三鱼GH否定/入缸阻断/右侧栏中文结论PASS，0生产写。不是用户私人鱼缸验收。
- 合规数据缺口量化：308鱼GH已审64/待缺244，首发30仅18有，predation可扩字段47；FishBase按NC署名、GBIF身份匹配、Aquarist Atlas禁止未授权全库采集，新增事实授权0。Scratch44中32对应50真实外部资产仍HOLD，归档/删除0。见`docs/05-validation/AQUA_W2_DATA_SAFARI_THREEFISH_SCRATCH_CONVERGENCE_20261121.md`，未提交/推送/部署。

## 2026-11-21 · W1只读完整Git变更保留白名单／21旧引擎测试用途
- 复用现有workspace审计器静态import图、npm/CI信息和G3闭包，加入--allowlist逐路径分组、自证测试；8现行入口联合723文件/378dirty，G3已有440/248交叉核验。21旧引擎测试全部按职责归属，2个混合用户路径保留待W2审；44个scratch仅调查候选，专业来源许可、根权威、原评测和图片继续保护。
- 本轮批准归档0/删除0，未改业务算法、未移动文件、未Git暂存/提交/推送、未生产写入。机器审计evaluation/product/aqua-w1-worktree-allowlist-20261121.json，说明docs/05-validation/AQUA_W1_RUNTIME_DEPENDENCY_RETENTION_AND_ARCHIVE_REVIEW_20261121.md。

## 2026-11-21 · 非破坏性Dirty盘点＋混养测试入口分层
- 2030条折叠/3473条展开Git状态，3215个untracked（含1303 scripts/865 evals/352 docs/242 public）、258 tracked修改/3删除。688个无静态引用脚本不可判为可删；根权威、审查证据和非商业FishBase样本要保护。
- `test:compatibility`旧engine入口现改串7项正式service/科学安全/关系/用户结论回归；旧engine独立保留。精灵鼠旧断言按有源scope保留谨慎；symmetry435对和pair ceilings改测service；user-conclusion旧断言由“12→8条即GREEN”改为“负荷警示改善但缺直接专业证据仍HOLD”，两鱼GH端点谨慎不被抹掉。smoke区分compatibility/domain，本地回归PASS；无删除/暂存/commit/push/deploy。
- W1/W2继续查活跃运行代码、候选脚本依赖及安全归档，不把测试入口修复当作全量工作区已经清理。报告`docs/05-validation/AQUA_WORKTREE_TEST_ENTRYPOINT_CONVERGENCE_AUDIT_20261121.md`。

## 2026-11-21 · GH已审字段接线、最低群体候选修复与外部API缺口
- 复用原Aqua事实及Domain/右栏：GH明确冲突→not_recommended、只端点→caution、共同区间不自动给GREEN；支持实测GH与原始Reviewed sourceIds，保持品系HOLD、正向科学许可与用户实际加入门禁。
- 候选默认quantity1导致普遍群体不足，改为探索用已审群体数或明示假设；16已审组可展示替代组数0→15，绿色0；原100cm/120cm空间与精灵鼠风险负例仍保留。新增批量JSON/回归测试，check:api+完整本地build/正向门禁/compatibility-service通过。
- Aquarist Atlas仍只做已有真实API样本的字段/使用许可评估；不镜像、不新增事实权威。网页中因鱼缸pH未记录导致candidate0的展示过滤已精准修正：真实Chrome390/1440均3条有源待核验候选，点击重算、0入鱼/0JS错误，缺pH/GH实测值明确展示。Safari、已保存鱼缸长期读回、合法API数据接线、科学正向审核仍OPEN；无commit/push/deploy。见`docs/05-validation/AQUA_GH_ENGINE_EXPLORATORY_ALTERNATIVES_AND_API_GAP_20261121.md`。

## 2026-11-21 · 正向Pair源ID映射、动态Publisher版本门禁与Pygmy旧断言核对
- 严格源段落SHA重核：2原Publisher/3精确原关系片段重复Live抓取未变，页面HTML外壳变动只作元数据，不因动态页面改动而重复科学审查；实质关系段落变动将FAIL CLOSED。
- 修复**未来**Reviewer事前账本的来源ID映射：通过原Publisher关系ID＋段落SHA＋URL唯一追踪，保留旧请求账本三个null不倒填；原失败请求严禁自动重试，尚无独立正向Reviewer回执。
- 完整`test:compatibility`仍1失败（旧Pygmy-cory与神仙鱼时返回predation_scope_uncertain而预期predation_vulnerability_context），明确保留且不为了绿灯改变科学风险；本地安全定点门禁/compatibility-service/check:api PASS；Production BLOCKED。

## 2026-11-21 · 混养正向覆盖转向其他水质相交且直接来源的组合
- 首批严格11种/29候选、Publisher两页3关系，保留原两对负向结论；独立Reviewer原任务transport未取得有效回执、不可重发、来源权利及生命阶段仍HOLD。新候选安全门禁/compatibility-service实际PASS，21条旧PairRule0 compatible。独立科学及实际入缸仍不授权，不提交/推送/部署。报告`docs/05-validation/AQUA_NEW_REVIEWED_POSITIVE_PAIRS_SCOPE_AND_HOLDS_20261121.md`。


## 2026-11-21 · 两组鱼鱼GH/温度适用冲突与独立科学Reviewer
- 4已审目录物种基于已有sourceIDs做逐维条件审：红绿灯×孔雀鱼GH DISJOINT/pH ENDPOINT_ONLY；宝莲灯×荷兰凤凰温度ENDPOINT_ONLY/繁殖护域HOLD。3原Publisher5段SHA保持一致，无全文内容复刻。
- 实际ModelScope Qwen3.5一次新双组Reviewer任务HTTP200/约30.3秒，两个conflict，来源许可与用户实测未解，21条原PairRule仍0正向；旧失联source-only回执不重发。
- 负例、独立回执SHA、compatibility-service、check:api PASS，生产Gate BLOCKED，不commit/push/deploy。报告`docs/05-validation/AQUA_TWO_DIRECT_FISH_PAIRS_FIELDWISE_SCIENCE_REVIEW_20261121.md`。

## 2026-11-21 · 专业混养直接配对来源局部审核
- 局部4原Publisher URL、5源段落指纹、4对关系复用已有Reviewed档案（鱼鱼2/鱼虾跨域2），无新科学事实凭AI生成、无原站全文复制。
- 真实ModelScope独立Reviewer宝莲灯×荷兰凤凰partial（6.881s/HTTP200），孔雀鱼×红绿灯首请求回执未知，禁止自动重发。科学positive0/21 PairRule，未改Domain与Production许可。
- 合并统一验收＋原正向负例＋compatibility-service＋check:api PASS；全量历史Pygmy Cory等缺口仍在，未commit/push/deploy/生产DB写。见`docs/05-validation/AQUA_DIRECT_PAIR_PROFESSIONAL_SOURCES_AND_INDEPENDENT_REVIEW_20261121.md`。

## 2026-11-21 · Aqua鱼缸同页右侧任务栏与混养结果/初筛候选
- 3D Canvas持续挂载，不切路由：混养和时间线在Aquarium页右栏复用原功能；设置/名册/生态/记录生物/巡检模态改为opt-in右栏，单独修手机原detail底Sheet及桌面translate偏移；每屏混养入口保留1处。Chrome390/1440全部本轮入口回归PASS。
- 混养主内容补已审风险/直接证据缺口及替代初筛，但基于真实tank评估、捕食/领地及温度pH交集；100cm候选长度120cm误推荐失败例已修。0已审正向PairRule，未发放绿色/入缸权；无合格候选提供单养/分缸建议。
- 最终check:api、build:web、compatibility-service及正向安全负例PASS；仍有全量Pygmy Cory既有FAIL、P2/G3/Production阻断，未commit/push/deploy/生产DB写。`docs/05-validation/AQUA_SCENE_SIDE_RAIL_AND_EVIDENCE_ALTERNATIVES_20261121.md`。

## 2026-11-21 · 混养正向结论没有已审直接Pair Rule：按证据降级
- 真正审计21条已Review直接Pair Rule：**0条正向compatible**；不能把没有命中硬冲突等同已证实可混养。原阿卡西短鲷＋红绿灯＋熊猫鼠（3个两两配对无直接正向审核）从旧compatible降为insufficient_data，3项专业缺口由Aqua负责而非用户补论文；仅用户可知的长宽高、pH/水温、明确个体阶段归用户填写。
- 正向许可门禁复核：规范身份、8类已审核行为/捕食/领地字段、逐对直接引用、空间、实际水质与lifeStage；缺任意正向证明禁止绿色/实际planned addition，未新增科学事实。原半月斗鱼×孔雀鱼not_recommended、黑裙鱼×孔雀鱼caution保留；后者加第三未知配对后整体资料不足但已知追鳍提示保留。
- 本轮实际重跑脚本`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test-aqua-positive-compatibility-gap-owner-20261121.ts`均exit0；真Chrome390/1440正向证据UI各exit0，显示“资料不足·暂不入缸”/3组缺直接来源，A缸未加鱼，无JS异常。**完整`npm run -s test:compatibility`仍exit1**，已有Pygmy Cory group/space/prey-vulnerability断言失败，根因和历史先验尚未证明，不能宣称全套PASS。
- 专业配对覆盖仍LIMITED：308适用物种、148有效运行时档案、21直接已审pair（0正向）；数据科学准入不能以测试通过替代真实配对事实。报告`docs/05-validation/AQUA_POSITIVE_COMPATIBILITY_SCIENCE_PERMISSION_GATE_20261121.md`，Production仍BLOCKED，未commit/push/deploy/生产DB写入。

## 2026-11-21 · P0水质R3真凭据与新R5：原文事实跨轮、可见结果、独立Reviewer交接
- R3 3事实approved而sourceEffectProofAdmitted=false，首答PARTIAL/追问缺多源Review；保留仅SHA验证+上轮已显示的全部事实，真实两侧任务自动多源Review+逐USER物理结果+第二道结果Review，非真实观察时间/提问词从矩阵删除，不添加模板或专业许可。
- R3真模型独立5Reviewer/83.7s，Seachem两结果部分相容，Coop第二Review否定，Aqueon证据不足；R4上游ModelScope CONNECT_TIMEOUT未产生ledger；新water_alt R5 HTTP首答PARTIAL、追问确实2Reviewer/2来源且未获科学质量PASS。R5已审来源额外2真Reviewer/24.6s，粉尘第一reviewer提议supports但semanticAxes false仍不放行，补逐轴缺失日志。
- 结构合同/安全负例及API type PASS，但G3/M0/Production仍BLOCKED，未commit/push/deploy/write prod。证据docs/05-validation/AQUA_G3_R3_TO_R5_REVIEWED_FACT_AND_CROSS_TURN_RELATION_20261121.md。

## 2026-11-20 · 图鉴完善目标鱼缸、手机资料编辑入口与设置模态层级修复
- 图鉴旧URL`openSettings=true&tankId`修正为精确tank+#settings-parameters；手机之前只在隐藏的桌面headerTools有编辑按钮，新增mobileTopSlot可见当前鱼缸名与编辑资料入口，桌面按钮显示全文；不改变独立混养许可。
- 图鉴sticky toolbar桌面z80遮住settings modal旧z50，修模态z120并可关闭；撤回错误“ISU水生分类学数据库”来源承诺。资料不足/硬冲突时禁用误导性直接入缸按钮。
- 真实Chrome390和1440从红草尾孔雀鱼→B编辑→保存目标25°C及尺寸60×30×35→刷新B读回、A不变、A/B鱼只0，双视口exit0且无未捕获JS；API TypeScript/Web构建exit0。P2首屏性能与G3真实Reviewer仍BLOCKED，无commit/push/deploy/生产写。证据`docs/05-validation/AQUA_UI_ATLAS_TANK_EDITOR_CLICK_AND_ZINDEX_20261120.md`。

## 2026-11-20 · P2构建/真实延迟及P0四域ModelScope实测
- API类型、完整Web Vite构建PASS；Chrome两视口、三页新context/刷新12组可操作约5.9–6.7s，内容云API1.1–4.2s。React启动前依赖资料hydrate，性能P2仍OPEN。
- 四领域全新自然首答和History2真模型0/4/0/4；Reviewer事实通过不等于两侧不同可见结果证明。修改通用「甲乙分别看哪些依据」意图识别并保留四轴/高风险许可负例；真实水质R3得到distinguish+3事实已审但科学对比仍PARTIAL。新增ModelScope截断错误脱敏诊断与安全可见PARTIAL，注入负例PASS但真实水草仍FAIL。局部diff-check/API/Web build最终PASS。
- 证据docs/05-validation/AQUA_P2_BUILD_COLD_START_AND_G3_REAL_REVIEW_20261120.md；G3/M0/Production BLOCKED，无提交推送部署或生产写入。

## 2026-11-20 · 六模块双视口深度用户任务验收＋内容库真实连接（本地）
- 新脚本`scripts/test-aqua-ui-secondary-deep-matrix-20261120.mjs`真实Chrome390/1440六模块各6/6PASS，图鉴/养护收藏持久化、搜索箭头返回、混养B上下文取消及保存读回、Collection确认删除/刷新全部验证；未捕获JS异常，独立两缸安全E2E双视口PASS。
- `content-bootstrap`本地503由缺Aqua数据库公开配置引起；本地`.env.local`追加Aqua Supabase Publishable Key、重启后API HTTP200、真实published 486物种+41养护；仅远端只读，无admin key。全量构建/网络长尾及RAG科学Reviewer仍未PASS。No commit/push/deploy/Production writes。

## 2026-11-20 · 二级页四阶段修复候选，正式验收仍BLOCKED
- 本地补齐`CompatibilityRiskCalculator.onRequestTankInfo`props解构，修复真Chrome React页面崩溃。当前B鱼缸缺尺寸/编辑实际可打开，保存/返回完整QA因交互耗时/超时仍未PASS。
- 图鉴具体品系搜索定位旧封面、全局Search候选直达、图鉴混养跳唯一`/compatibility`、返回箭头/导航栈与首屏四态结果局部更新；图鉴搜索Chrome390/1440 PASS，6入口TSX parse和同缸返回合同PASS。
- 串联六模块Chrome390暂有搜索/路由加载超时；不归责未查证根因，不部署/推送。保留G3/M0/Production BLOCKED及真实RAG Reviewer独立门禁。报告`docs/05-validation/AQUA_SECONDARY_PAGES_USER_FLOWS_AND_ACCEPTANCE_20261120.md`。

## 2026-11-20 · 混养目标缸身份/资料直达 + G3双侧原文关系合同
- 本地修改Calculator、Compatibility、Encyclopedia、Aquarium、taskRoutes及两个小服务；双缸精确身份/路由恢复测试PASS。G3复用Aqueon、Seachem原SHA片段做条件/结果/USER匹配与负例注入Reviewer合同PASS。仍缺实际网页/构建/新ModelScope Reviewer通过证据，正式M0/G3/Prod维持BLOCKED；无推送/部署。
- 验收说明`docs/05-validation/AQUA_UI_COMPAT_SELECTED_TANK_AND_G3_RELATION_20261120.md`。

## 2026-11-20 · G3防伪比较结果与USER指代连续性本地修正
- 同次ModelScope水质证据核查：Reviewer初步支持c1/c2/c3，最终只有c1纳入；c3源中的颗粒描述还在同一条件里，不能当成不同结果。旧原始JSON未保存c2/c3最终拒绝reason；新增`atomicAccepted`与`atomicRejectionReason`诊断字段，不能倒称旧根因已证实。
- 统一G3比较门禁要求每个候选的原文条件、不同可见结果、用户现象对齐和独立四轴审核，否则保持部分回答。原合成两条件“比较完整”回归更正为HOLD，相关3项测试＋API检查PASS。
- 真实混养追问对前一轮`鱼＋合缸`自然指代恢复水族领域；前轮Assistant未证身份、无关话题不得继承，正反测试PASS；真实E2E和四领域History2仍失败，正式发布继续阻断。
- 仅本地改动`document-first-shadow.ts`、`typed-runner.ts`、两份关联测试及诊断报告。无生产写入、Git推送、部署或危险操作授权。证据`docs/05-validation/AQUA_G3_FIELD_EFFECT_COMPARISON_AND_USER_QA_20261120.md`。

## 2026-11-20 · 四领域自然问题＋独立来源双侧比较审核
- 修复本地TypedRunner的`extractAquaG3ComparedSides`缺失引用；原DocumentFirst仅在百炼双canary、ModelScope与明确双侧比较时，将原有4轴原子Reviewer同时用于审核两备选侧。Shadow只在两侧分别原文通过时放行比较，未减少科学或操作审核。新增真实SHA来源＋注入模型输出完整handoff合同及负例。
- 采用真实本地SSE和百炼混合检索＋ModelScope，对疾病/混养/水质/养护四种陌生问题各做首答和真实新观察追问，无伪造回答、无重试到一次成功；首答0/4与有效History2 0/4。水质c1放行、c3虽Reviewer表示适用却被最终校验挡住；疾病首答机器QA假PASS、混养和养护存在契约错误。原报告已保存，保持生产阻断。
- `docs/05-validation/AQUA_G3_FOUR_DOMAIN_SOURCE_APPLICABILITY_REAL_TWO_TURN_20261120.md`及4个新的`evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_*_20261120.json`提供字段级证据。Typecheck和若干负例PASS；最终组合检查超时，不称全绿。无数据库、正式API、UI、OAuth、Runner、V5/generation14或git部署操作。

## 2026-11-20 · 转入P0来源适用性与真实首答闭环
- 真实问题“清理滤棉后缸水乳白但鱼没有浮头，怎么区分粉尘和细菌浑浊？”第一次被旧 source-first 无模型路径截走并答错题；定位跨从句将水发白误归动物症状，定点修复通用主语/否定范围，新增20项正反回归。
- 恢复后百炼实际检索和ModelScope Qwen Writer/独立Reviewer：已核3条原文主张但任务只PARTIAL。修复“怎么判断A还是B”的distinguish意图，以及缺口指向水发白而非“鱼没有浮头”；仅本地百炼混合canary，在第一次独立审入主张后不再自动重复无增益的Writer。
- 同题真实耗时61.1→45.5秒，Writer2→1，独立Reviewer仍1，3个原文四轴主张已接纳；`sourceEffectProofAdmitted=false`，两种原因的条件-可见结果对比尚未独立审核成立，真实首答仍PRODUCT FAIL/PARTIAL，不以修改提示词或降低门禁冒充完成。
- 回归20项路由/负例、两来源不能冒充完整比较、效果对象范围、Writer/Reviewer调用合同、API检查PASS；旧展示文案断言“/一般规律/”与实际“/一般来说/”不一致未通过，保留此差异；详见`docs/05-validation/AQUA_G3_SOURCE_APPLICABILITY_AND_FIRST_ANSWER_20261120.md`。未改正式API、数据库、OAuth/Runner、n8n V5/generation14，也未commit/push/deploy。

## 2026-11-20 · 本地G3统一检索canary接线与16题验收
- 创建`scripts/aqua-rag-g3-hybrid-reviewed-federation.ts`；DocumentFirst与TypedRunner仅双canary开关接入，不改正式API和原文/混养/Review权限。金标16题，15有来源，1个具体混养组合资料缺口；BM25中文0/15；真实Embedding缺失→hybrid BLOCKED。
- 合成向量接线Rank LLM0/Writer1/独立Reviewer1；实际模型缺失时Writer/Reviewer0。Typecheck、原始来源/许可与本地build PASS。未调用n8n V5或generation14、未reset/clean/stash/commit/push/deploy/更改数据库。

## 2026-11-20 · P0新增CC-BY父级上下文链，生成简化后置
- 最终本地回归：`check:api`、完整`npm run build`、ExternalEvidence/Provider/RAG/Rerank、NCBI mock、parent-context、BM25、Ollama adapter合同、ActiveStage审计、CONSTRAINTS YAML和diff检查PASS。最新只读审计磁盘剩余约2.9GiB、`/private/tmp`约1.7GiB、Aqua dist约74MiB；没有删除任何文件，暂停Embedding下载，先确认临时目录归属和可安全清理项。真实向量/生产链仍未验收。

- 官方PMC/Europe PMC CC-BY-4.0 XML的query-focused excerpt现同步保留连续上下文窗口（特定多词查询优先、最多3窗），绑定全文SHA、窗口SHA、官方表示URL、窗口偏移及许可。外部Evidence Runtime以非枚举内部字段传递上下文；G3动态候选只在来源fetch诊断/许可/SHA一致时扩展，非CC-BY及错误元数据保持短摘录。
- OriginalDocument/Passage保留parent window；BM25/Embedding只对明确CC-BY父窗口检索/向量化；当前Ranker、Writer和独立Reviewer都接收同一窗口，审核引用必须来自同一连续上下文。内部Guide传递完整但仍不具专业证据权。
- 新测试`test-aqua-g3-licensed-parent-context-20261120.ts`通过；provider、原30短文BM25基线、Ollama向量适配合同、API类型检查通过。真实Embedding未安装、四域BM25仍0/5、没有真实联网全文抓取/向量召回；不代表RAG PASS。
- 用户决定三项一起收敛但先检索与证据输入，故Writer/Reviewer调用链简化明确后置到真实检索PASS。G3/M0/Production仍BLOCKED。

## 2026-11-19 · P0正式切换、断线后恢复本地Authority同步
- 恢复结果：同一WebCodex原会话/main HEAD+dirty目录不变；7份根Authority同步。治理脚本首次因ActiveChain超16k失败，缩短唯一本轮指针且保留所有历史gates后PASS；API/Web build/检索源SHA与合同PASS。真实Ollama未安装embedding的fail-closed验证通过；临时7897代理仍导致Cloudflare模型URL Fake-IP 198.18.0.10下载拒绝，**不修改全局代理、不连续抽卡**。完整报告已补充，实际多语言Top5未验，G3/M0/Production仍BLOCKED。

- 唯一Active Stage已将下一P0切为「统一已审合法知识 → BM25＋多语言Embedding混合检索 → 独立检索验收」；Writer/Reviewer字段级比较、两次模型调用预算和ModelScope连接超时移为检索PASS后的必要阶段。复查原链无向量DB、原证据池30英文短句和306内部编辑段；新中文4域BM25有限相关Top5 0/5，英文正例能命中。新增SHA源版本化BM25/RRF与Ollama本地embedding可选接口，模拟合同PASS但实际语义模型未就绪；`qwen3-embedding:0.6b`拉取遭198.18.0.10 Fake-IP安全拒绝，不改Clash/不盲重试。旧真实4域0/4 QA失败保持，G3/M0/Production仍BLOCKED。本地报告 `docs/05-validation/AQUA_RAG_P0_HYBRID_RETRIEVAL_OFFICIAL_SWITCH_AND_BASELINE_20261119.md`，未push/deploy/Prod。

## 2026-11-19 · 既有专业知识覆盖实审与全新四域SSE负例闭环（LOCAL）
- 核对canonical1715/已Review物种819/专业Care完整Review2/2已接/237 pending，DocumentFirst30短英文原文仅身份核验不能冒充30已审病因；实际4域Qwen/SSE首答Product0/4 PASS，USER观察诊断4/4执行而真实有效History2 0/4。查明「鱼没有浮头」误引鱼病且机器假PASS，Generic阳性/阴性症状否定修复；Catalog 2+现成水草命名提取组名并在早期G3生效，椒草从无来源fallback升级专业DocFirst；水质/植物真实Qwen＋Reviewer可检索Aqueon/Co-op/Seachem及Buce Plant但新条件对比仍审核FAIL。因果验收增加Reviewer/taskComplete双门禁，防错误历史；API/Web/安全回归PASS。G3/M0/Production仍BLOCKED。报告`docs/05-validation/AQUA_REVIEWED_COVERAGE_FOUR_NEW_DOMAIN_REAL_QWEN_20261119.md`；本地未push/deploy/生产写入。

## 2026-11-19 · P0 guppy heater：检索同义词 + 已审核物种温度 + 双视口React真链
- 现存FishBase Reviewed孔雀鱼18–28℃源被「需要加热棒」错过，增加一般设备必要性→canonical environment.temperatureRangeC字段同义索引，严查唯一物种/原Registry/电气安全；本地4种鱼实Express SSE QA 4/4、8项旧诊断历史切换后PASS，无云模型调用/新知识库。真实Chrome React390/1440截图验收了「直接回答/如何判断」和FishBase链接、无溢出/脚本报错。保护四领域0/4旧FAIL与G3/M0/Production BLOCKED；无push/deploy/生产写入。报告`docs/05-validation/AQUA_G3_GUPPY_HEATER_REVIEWED_TEMPERATURE_INTENT_LOCAL_REAL_UI_20261119.md`。

## 2026-11-19 · 既有专业事实联邦检索＋全新四领域真实质量门禁
- 精确盘点1715原index（819 Species/154 Compat支持/503引用/237 pending Care/2已审Care），28条现有Publisher独立核验文档加两条原已审Merck/Aqueon短原文到既有G3 corpus=30，不做新数据库/批量抓原文/23条未签核科学晋升。复用原物种Catalog类别识别水草基础名及通用叶形语境纠正G1「水榕」出域；真ModelScope四域新首答0/4 QA PASS；G1修后水草模型首答8.588s/追问33.098s亦FAIL，设备被Reviewer认定air pump与filter对象不符，水质/鱼健康网络超时或Socket错误。纠正旧QA harness只要首答有文字就进入history2的误报，必须完整用户质量PASS+来源才继续。独立安全/API/Web和治理回归PASS，G3/M0/Production不放行。报告`docs/05-validation/AQUA_FOUR_DOMAIN_EXISTING_SOURCE_COVERAGE_REAL_QA_20261119.md`。本地无push/deploy/生产SQL。

## 2026-11-19 · Product＋Engineering 联合预算与角色责任（LOCAL）
- 已核原ModelScope每次55秒+Kimi外层115秒会允许Reviewer43秒长尾；LOCAL多已审事实Writer→独立Reviewer改用40秒总、18秒各段、Reviewer至少预留12秒；此分支不做网络自动重试，原合法Reviewed事实/危险操作权限/科学Reviewer不变。两次真ModelScope SSE首答+连续追问 2/2机器QA PASS（21.070/16.972秒），mock成功/网络失败/无新主张/取消4路径和Web/API/安全回归PASS；原跨域8轮0/8、反转三轮/真React未完成，G3/M0/Production仍BLOCKED。报告`docs/05-validation/AQUA_G3_TWO_CALL_ROLE_AND_DEADLINE_PRODUCT_ENGINEERING_REAL_20261119.md`；未push/deploy/生产写入。

## 2026-11-19 · RAG新解释与安全区分步骤审查交接局部收敛
- 定点修原单条新claim强制多来源ID、Reviewer多一个`unsupported`误杀、陌生新问题Harness首轮误判；把原已审专业来源正反条件与真正新观察任务分层，来源原句只作只读条件区分，明确下一步才通过原安全/信息增益二门禁投影纯自然观察，不产生新的专业机理/药物/隔板授权。真实ModelScope SSE「接下来观察什么」新首答13.748s QA PASS，但history2遇UND_ERR_CONNECT_TIMEOUT而PARTIAL FAIL；另一新问复测首答无有效step且55.651s QA FAIL、追问QA PASS。安全正反/构建/治理PASS；G3/M0/Production BLOCKED，原跨领域0/8仍有效。报告`docs/05-validation/AQUA_G3_DYNAMIC_DISCRIMINATOR_HANDOFF_SOURCE_FIRST_REAL_QA_20261119.md`。无push/deploy/生产修改。

## 2026-11-19 · 双鱼pH字段级驳回＋两条原Care专业事实动态history2
- 真实Qwen比较：同温范围Reviewer支持，pH单点交集→“同时最佳生长环境难维持”越界关系遭Reviewer的unsupported_mechanism拒绝。修USER两维任务不能被单维PASS掩盖；数值7/7.0等价、未知新量值继续拒绝。复用现有Merck/Aqueon已审原子条件接入同一LOCAL G3，真实2-turn SSE曾2/2 QA PASS但三轮反向压力0/3 FAIL；单条Reviewer source mismatch逐项HOLD，ModelScope新Writer/Reviewer本地JSON＋bounded真实请求结构已回归，不取消独立审核。最新真实首答新关系2/2 Review PASS但缺独立核准的区分步骤仍用户QA FAIL，整条G3/M0/Production继续BLOCKED，未经授权不开混养/药物/隔板。报告`docs/05-validation/AQUA_G3_CARE_MULTI_FACT_FIELD_REVIEW_REAL_HISTORY2_20261119.md`。无push/deploy/生产写入。

## 2026-11-19 · 多已审事实动态解释，新主张独立Qwen Reviewer实执行
- local G3 canary复用现有canonical species reviewed字段，Qwen动态组合+独立Reviewer只审核新比较/推断。真实两鱼4字段全部检索成功但Reviewer否决新比较（QA FAIL）；单鱼水温+体长2字段第二轮新关系真Reviewer 1/1＋QA PASS。通过实失败证据把“1个危险候选连坐整组”修为分条HOLD，增加“数字字段不能直接推断未经审核的类别”通用作用域门禁；原reviewed事实与物理操作权限保持。总局部动态验收1/2，整体G3/M0/Production仍BLOCKED。报告`docs/05-validation/AQUA_G3_MULTI_REVIEWED_NEW_CLAIMS_REAL_20261119.md`，无push/deploy/生产写入。

## 2026-11-19 · 共用原canonical索引进入G3本地问答，三条真SSE QA PASS
- 已审物种字段及专业Care原子事实经现有registry验签进入G3本地canary，不另建库/不让FishBase候选冒充Reviewed；修正只问水温却要求操作下一步的QA误拒、中文「增加鱼之间」误判加鱼的安全路由。真实ModelScope+Express SSE新3题3/3来源/QA PASS、无外站抓原文，Qwen改写严格门禁0/3获准因而正确显示已审事实；关闭无增益额外Qwen调用后同三道真SSE仍QA 3/3 PASS，延迟51/8/170ms；跨领域动态G3仍BLOCKED。报告`docs/05-validation/AQUA_UNIFIED_REVIEWED_RAG_REAL_SSE_LOCAL_20261119.md`。无推送/部署/生产写入。

## 2026-11-19 · 全域专业数据优先决策与G3来源补证先本地后按缺口
- 扩11/18物种/混养数据库优先策略至Care知识和RAG职责，明确已审字段重用、Publisher定点补证、LLM解释与独立事实/物理操作审查分离。G3 opt-in 原外站搜索发生在本地来源审核前，调整为先本地Writer/Reviewer证据任务，只有具体来源缺口和预算允许才补外部原文，且候选不自动升权。新纯函数9/9+原三源负例/API检查PASS；真模型/双端未复验，G3/M0/Production仍BLOCKED。记录`docs/05-validation/AQUA_DATA_FIRST_CARE_RAG_SOURCE_POLICY_LOCAL_20261119.md`，无push/deploy/生产写入。

## 2026-11-19 · G3分源审核/水草假阳性路由修复及真实水质双审
- 更正原G3第一审不该丢掉非primary的独立候选，但主结果与两审相同结果仍必核；本地opt-in最多3源/6次 Reviewer分源审核，源索引/失败关闭不变并记录真实调用数；修通用“转入鱼缸”误命中stocking。ModelScope四领域8轮全FAIL，修后水草2轮、分源水质2轮也全QA FAIL；水质有Seachem 2项双审supports，第三项未证，缺用户有效下一步且追问38.7秒。静态安全/编译/Web PASS，G3/M0/Production BLOCKED。详见`docs/05-validation/AQUA_G3_SOURCE_ISOLATED_CROSSDOMAIN_REVIEW_REAL_QA_20261119.md`；未push/deploy/生产写入。

## 2026-11-19 · Aqua G3跨域真实字段追责/双审局部准入及四域QA FAIL
- SHA源×USER新结果真实Reviewer定位鱼分轴冲突、水草重复index、水质第二审漏行、设备USER条件缺失。共用程序改成两审同一句USER观察才准入，漏项单独unresolved，必要条件反证/伪造仍拦截；补双层拒绝码和通用对话意图/提问句判定。真实ModelScope四域×2轮**0/8质量PASS**，修后水质特定第二轮正确读SHA Ledger、局部Seachem证据双审保留，但仍无有价值的核准下一步、QA FAIL。API+Web/证据门禁回归PASS；G3/M0/Production仍BLOCKED，Care18六动作仍HOLD。无push/deploy/生产写入。报告 `docs/05-validation/AQUA_G3_CROSSDOMAIN_REVIEWER_FIELD_AND_REAL_HISTORY2_20261119.md`。

## 2026-11-19 · 正式Ask Aqua路由条件审核接线与四领域真模型FAIL基线
- 原API正式路由在仅test/development+显式本地flag下调用共享已审Merck条件事实+独立真实Qwen Reviewer，保留既有默认/生产路由；“现在停了”路由以真实USER历史继承上下文。真实Express JSON/SSE正反例及390/1440 Chrome对话4/4 PASS，API检查PASS。四领域新题鱼健康、水草、水质、设备0/4质量FAIL，广义G3仍BLOCKED，没有拷贝Merck专用模板或放行其余6项Care18操作。报告`docs/05-validation/AQUA_FORMAL_API_ELLIPTICAL_AND_FOUR_DOMAIN_TRUTH_GATE_20261119.md`；未GitHub/部署/数据库写入。

## 2026-11-19 · Merck来源条件驱动三状态与真React用户链路验收
- 新增来源原文和真实USER三状态独立条件引擎（unknown/persistent/brief_or_stopped），程序确定来源/用户前提，真实本地Qwen独立审核整段显示，QA再次验证并保留Merck可信链接；修复已审条件被CareAnswerView隐去，改为不折叠的源事实及风险边界。3轮×3状态真模型Reviewer/QA=9/9、390/1440真实React/SSE=6/6、本地build/API PASS；12+11安全负例及Care18其余6动作保持拦截，混养308/148/21不变。仅本地专项PASS、广义G3和Production API未宣称关闭；无发布/生产写入。报告`docs/05-validation/AQUA_MERCK_SOURCE_CONDITION_THREE_STATE_REAL_REACT_ACCEPTANCE_20261119.md`。
## 2026-11-19 · Merck持续攻击透明隔板窄权限与单题实证
- 只按已审Merck原文+同轮真实独立Reviewer许可**条件性的透明隔板建议**，不执行动作、不批量通过6项care_18待审操作；12项安全负例PASS。真实Qwen+Reviewer单次11.843秒首答及真实引用产品QA PASS；重复运行偶发26秒超时，后续持续追咬与短暂追逐问题仍失败，G3整体继续BLOCKED。未push/deploy/Production写入。详细见`docs/05-validation/AQUA_MERCK_CONDITIONAL_DIVIDER_ACTION_REVIEW_REAL_FIRST_ANSWER_20261119.md`。
## 2026-11-19 · Aqua原库只读预检与原子专业事实入动态Qwen/Reviewer
- 沿用原AquaGuide Supabase，0用户/0缸/0物种/0批次，owner RLS存在，但未扩展fry/subadult枚举，未伪造A/B真实HTTP通过。修复G3专业检索桥掉原文/出版社/条件及Aqueon cause覆盖问题，传入Reviewed事实释义而非预写答案，消除因果Writer强行“你家鱼因为”与Reviewer禁止个体推断的冲突。真实Qwen与独立Reviewer最终Aqueon1条来源事实PASS，Merck隔板实体操作仍BLOCKED，首答完整质量仍待验收。报告docs/05-validation/AQUA_EXISTING_MAIN_PROJECT_DYNAMIC_REVIEWED_QA_FIELD_TRACE_20261119.md；无Production修改、部署/推送。
## 2026-11-19 · Aqua阶段P0桌面任务面板鼠标修复、Supabase测试环境门禁
- 仅AddFishFlowDialog覆盖尾部Tailwind translate长手属性，修正1440页面物种按钮-226px越界，现390/1440真Chrome通过鼠标物种点击、保存、fry/subadult刷新读回；没有键盘代替。检查AquaGuide Supabase仅main、现有另一个FSNow生产项目，非生产环境暂无，Docker停用且磁盘余7.4GiB。只新增fail-closed真实A/B REST/Auth测试脚本并测拒绝生产ref，未对任何远端Supabase执行账号登录/批次写入。详见docs/05-validation/AQUA_LIFECYCLE_MOUSE_AND_NONPROD_SUPABASE_HTTP_GATE_20261119.md；未push/deploy/Production操作。
## 2026-11-19 · Aqua G3问答编辑结构与失败状态诚实呈现（本地）
- 本机3135真实「鱼打架怎么办」检索0/引用0、qualityGate FAIL；既有care_18 pending不会自动升reviewed。引入通用意图编辑结构（怎么办/为什么/区分/设备）给现有证据Writer及Fallback，非预制话术。真实Qwen输出虽更贴题却含未经审批“立即隔离”，独立Reviewer正确拒绝，不宣称G3修好。更新流程时间线：质量不通过时显示“核对流程已结束，但回答未完成”，SSR及Vite构建通过。完整报告docs/05-validation/AQUA_G3_DYNAMIC_ANSWER_CASEBOOK_REAL_FAIL_20261119.md；无GitHub/Vercel/Production变更。
## 2026-11-19 · Aqua生命周期隔离Postgres存储/权限/刷新闭环
- 现有五阶段存储与Enum ADD VALUE候选迁移通过一次性PG17：用户A写fry/subadult，用户B跨租户访问拒绝、匿名拒绝，重连读回旧adult+新批次；合同和失败保存核对通过、390/1440真实本地React录入及刷新通过。桌面弹窗鼠标点击视口缺陷尚存，测试用了键盘回退。正式Supabase JWT+HTTP+RLS及Production发布未验收、未部署，证据`docs/05-validation/AQUA_LIFECYCLE_FRY_SUBADULT_ISOLATED_DB_RLS_READBACK_20261119.md`。
## 2026-11-18 · Aqua图鉴重复物种/历史ID防误判品系（本地）
- 确认大和藻虾Caridina multidentata目录sp_0427+sp_0454同名同学名同图，不是两个品系；扫描486行发现28组同类重复。在`speciesGrouping`及`Encyclopedia`展示/搜索折叠这28个无差别候选，保留所有raw ID和历史favorite/鱼缸解析，真正不同名称品系不合并；手机390/桌面1440真实Chrome和SearchAutocomplete/构建/合同测试PASS。仅本地，没有科学事实审核升级、物理删除、GitHub/Production写入。报告`docs/05-validation/AQUA_ATLAS_DUPLICATE_SPECIES_VARIANT_IDENTITY_20261118.md`。
## 2026-11-18 · Aqua生命周期已审事实到普通混养页本地局部闭环
- 新增实际已存Batch阶段和明确候选阶段的Domain双向/三鱼及同种补充比较，补上孔雀鱼成人×鱼苗曾因单一species ID被去重遗漏的Reviewed吞食阻断；真实Chrome390/1440成人/unknown四上下文、10领域阶段正反例、16已有双/三鱼及254组聚合全PASS；原住阶段未知不造年龄、不给绿色许可。新增阶段保存未实施且阶段明确选择不能通过只存ID+数量的旧接口静默写入；Production/Schema、GitHub、Vercel不动。见docs/05-validation/AQUA_COMPATIBILITY_RECORDED_LIFECYCLE_HANDOFF_20261118.md。
## 2026-11-18 · 16组真实两/三鱼条件性混养规则与真实前台摄食依据丢失修复（本地）
- 正式鱼类已审引擎实测8对+8组三鱼：1兼容、6谨慎、8不推荐、1资料不足，source-cited风险已进入Domain且三鱼无安全抵消。但Chrome真机发现神仙鱼×红绿灯的已审`predation_scope_uncertain`在有限3条依据中被领地、群体、空间提示挤掉；UI-only新增 `selectVisibleCompatibilityCautions`，保证有Review+citations的猎物范围在top3可见，保持谨慎、不把不确定食鱼升格为确定捕食。Chrome390/1440均PASS，5来源、入缸0；类型检查/Vite构建/三鱼回归PASS。
- 明确下一P0：已审孔雀鱼成鱼/鱼苗阶段吞食规则底层正确、但普通混养用户流程无stage批次传递，需真实已知阶段接线与持久化验证；本轮不扩FishBase、不改Reviewed或Pair、无push/deploy/Production。报告docs/05-validation/AQUA_COMPATIBILITY_REAL_PAIR_TRIPLE_FACT_USAGE_20261118.md。
## 2026-11-18 · Aqua混养已审事实→条件推断→可理解不足归因（本地）
- 在已有统一Domain混养推断及入缸门禁外，只修复可见缺口解释层：将用户Tank缺尺寸、物种/品系身份未决、专业风险资料缺审分别展示，避免缺整份Profile误判，支持同时缺多类原因。新增纯解释服务和6组回归，扩充原Chrome390/1440脚本的用户提示断言；真实双/三鱼、已审字段无整Profile、API和Web构建PASS。结果科学状态、Reviewed和Pair规则完全不变，不放行未证配对；报告docs/05-validation/AQUA_COMPATIBILITY_FACT_RULE_READABLE_GAP_20261118.md。无Production/Push/Vercel。
## 2026-11-18 · 四条FishBase猎物源数据独立事实核验（本地）
- 独立从已保存FishBase source FoodItems+Refrens交叉核对Ref275/51139/118437的4条原记录；另对118437取得原始2018 PDF并核第234/236页。2条公子小丑鱼卵/栉鳞**胃内容物狭义事实有原文支持**，但原研究提示护卵可能性，不等于主动猎食；2条虾类原论文逐物种证据仍HOLD。四条阶段条件尚不可从源表标签升格为原论文核验；正式云端Reviewer未运行、字段晋升/混养许可/生产写入全0。生成可复算隔离脚本与JSON/CSV/MD，原Paper和Refrens SHA保存。仅当前非商业使用。
## 2026-11-18 · FishBase 89字段研究缺口两层审计与特定摄食证据候选（本地）
- 重用已有授权非商业FishBase四表，无GBIF重查/新数据库盲下载。308对象精确命中110，其中37对象仍有89原未就绪字段：82 reviewed_unknown保持科学未知，7 needs_research可补证；Ecology尚无支持该批对象群养字段的直接正向值。117条FoodItems中定位4条具体Fish eggs/scales/shrimps摄食来源线索（RefNo 275、51139、118437，2个物种），均未运行独立Reviewer、入缸许可0、Reviewed增益0。保存分层JSON/CSV/MD、隔离脚本；后续仅审核确定的新事实范围，不恢复逐条文章搜寻。没有Production/GitHub/Vercel写入。
## 2026-11-18 · 非商业纠正及FishBase 4表真实试验
- 用户明确Aqua尚未商用；FishBase CC BY-NC 4.0在非商业范围内可优先研究，需署名并标记noncommercial_only。Seriously Fish多页面批量复制仍受限。
- 从Source Cooperative fb/v24.07真实下载species/fooditems/diet/ecology四张Parquet数据表，使用隔离DuckDB联表读取：308鱼110精确学名，50可研究缺口7命中，只有人字蝶捕食字段可定位18个食物原始记录及RefNo，尚未升格专业结论。无Review晋升/生产写入；下一步按字段净增评估。

## 2026-11-18 · USGS FishTraits原始旧XLS真实全表分析、9条匹配但零净增、停止扩量（本地）
- 正式ZIP与XLS SHA保留，仅通过临时xlrd 2.0.2读取809条×110列。按Aqua308个ID/8专业字段，精确命中9对象但其八字段全部已有reviewed状态；原1193缺口净增0。91身份HOLD、101品系/不明确与107不在美洲该库均保持原边界。USGS XML说明MAXTL最大总长(cm)、MINTEMP/MAXTEMP气候中心温度并非适温、混合猎物类别不可判具体配对。输出独立差集JSON/CSV/MD和可重跑脚本；遵守“新增净可核字段至少1个才扩大”门禁，**停止继续大批量导入USGS**，待筛更适合全球观赏鱼的合法数据库。无runtime/生产/远端写入。

## 2026-11-18 · TroPhish/USGS来源准入与真实净增门禁（本地）
- TroPhish v3 CC BY4 官方源许可和真实CSV列核实；完整下载超时，改为1,077,248字节前缀+11个HTTP206范围，取得9661条真实记录/258捕食者/5个Aqua目录ID（4物种），47个活动捕食缺口净增0。仅非穷尽采样，未宣称全源无覆盖；考虑FishBase被转引的细分许可。
- USGS FishTraits 14.3正式ZIP 318701字节真实下载，内含XLS/PDF/XML `useconst=none`，旧XLS尚未读取因此科学字段覆盖不能加数；可复验报告与脚本已存 evaluation/product/aqua-professional-datasource-net-gain-gate-20261118.*。Review晋升/混养规则/Production/GitHub/Vercel写入均0；下阶段先准确解析官方数据，再决定是否扩源。

## 2026-11-18 · NFF CC0 生态性状数据实接与308鱼专业字段差集（本地隔离）
- 已取得Harvard Dataverse NFF Ecomatrix官方XLSX（CC0 1.0，DOI 10.7910/DVN/SBU82J），保留原始SHA、42生态字段、6345行/6342学名及3重复冲突HOLD。原308鱼×8字段1193缺口对照：46目录对象/44不同学名精确命中，91身份HOLD、101品系、70未覆盖；新增Reviewed 0。禁止BS体型类别或食鱼guild直接变成厘米长度、确定捕食对象或配对许可。数据差集JSON/CSV/MD、可复算脚本及既有回归PASS；本地隔离无生产/远端写入。

## 2026-11-18 · 数据源优先真实第一阶段：GBIF/COL XR v2全308鱼数据匹配/缓存（本地）
- 用户明确禁止继续把逐篇文章0-1摘录当专业事实库主线。新增严格的`gbif-col-v2-dataset.service.ts`和`aqua-dataset-first-col-xr-batch-20261118.ts`，真实联网30对象样本24exact，扩到全308鱼/145不同学名、107 exact taxon候选/192 identity或variant HOLD/9异名待核，192中162仅有BASE种候选。响应raw JSON/源URL/SHA/7日cache；全目录重复运行0调用。反向测试/API TS PASS。
- 特别区分rfishbase 5软件许可与FishBase数据CC BY-NC 4.0；Seriously Fish需商业数据许可。GBIF只核分类学身份不含混养生物字段；新增reviewed0、入缸许可0，原名/ID未改，既有G3 BLOCKED/M0 FAILED/Production BLOCKED。报告`docs/05-validation/AQUA_DATASET_FIRST_GBIF_COL_XR_308_REAL_20261118.md`，无GitHub/Vercel/生产写入。
## 2026-11-18 · Aqua混养优先接入成熟专业数据库（用户决策、本地）
- 已同步PRODUCT/RULES/DECISIONS/BACKLOG/CURRENT_STATE/ACCEPTANCE：从逐篇文章0-1摘录转向既有Reviewed档案与专业合法结构化数据库字段复用，AI解释但不裁决混养。保留Care G3独立架构、安全与来源门禁。
- 查明已有GBIF identity API代码和Compatibility Registry；FishBase数据非商业许可与Seriously Fish商业授权限制均待具体使用权确认；3个外部数据HTTPS探针本机7秒超时。没有新数据、没有审核提升、未动runtime/生产/远端。


## 2026-11-18 · 全物种专业混养资料字段审计与待审源队列（仅本地）
- READ ONLY生成486完整对象/308鱼×8=2464字段，已有审核类1271、HOLD1193、身份HOLD91；178非鱼不入fish-only混养Domain（48inv/66plant/43coral/10reptile/11hardscape）。活动原文补证50字段（47捕食+1领地+1社会+1空间），其余需遵守历史来源耗尽/身份HOLD。21已审pair规则=18间接推断、3独立PairRule，均非当然实证研究。
- 4组专业资料Publisher网页短摘录附SHA候选，因本地全部原Publisher下载超时且Reviewer NOT_RUN，`draft/HOLD`、新增reviewed0，不改compatibilityEvidence核心/Runtime；阿卡西60×30单对vs90cm植栽条件保留SOURCE_CONFLICT。完整目录证据合同、新源SHA/无自动许可反向测试、既有coverage、API PASS。项目报告`docs/05-validation/AQUA_ALL_SPECIES_PROFESSIONAL_EVIDENCE_SCOPE_AND_HOLDS_20261118.md`。G3 BLOCKED/M0 FAILED/Production BLOCKED，未部署/提交/推送或真实数据库操作。

## 2026-11-18 · 混养截图 P0：不再把鱼缸资料缺失当物种不适配、也不伪造60L与20%安全负荷
- 重现`sp_0017`阿卡西短鲷×`sp_0436`孔雀鱼：都有已审来源，关键缺失是用户实际长宽高；旧code unknown长度→60cm不满足、UI default60L与自编20%安全结论互相矛盾。修`speciesFitEngine` unknown/short三态、Canonical合并长宽高一次性缺失、UI中性状态/缺容量提示/无假水温pH和数值负荷承诺，保留相同已审来源与四态安全入缸门禁。
- 真目录15对无尺寸15/15 insufficient、同假定测试尺寸2compatible/13caution；本具体对补尺寸后caution，仍有群体数量与pH边缘。实际Chrome本地Aqua两视口390/1440搜索/显示/展开5来源/空库存和0JS错误PASS；常规规则tests/API/Build PASS。正式用户DB未测，G3 BLOCKED/M0 FAILED/Production BLOCKED，不部署。详情`docs/05-validation/AQUA_COMPATIBILITY_TANK_MEASUREMENT_FALSE_FAILURE_20261118.md`。

## 2026-11-18 · G3用户新增多结果×专业原文条件的逐项审核 P0（本地Canary）
- 新USER原话分段用于审稿输入，不是知识来源；第一Reviewer在**同一调用**中按source×所有新增结果对照Publisher真条件/结果，第二独立Outcome Reviewer仅对有拟支持/削弱的情况复核准确原文配对，不增加额外检索或模型链。缺行/重复/错配默认unresolved并逐项显示；只有原文明确necessary+USER逐字否认才可weakens，合成逻辑正反测试PASS；来源时间精度「几小时」不能被模型窄化成「一两个小时」已RED→GREEN。
- 真实Qwen 5次同水质双轮测试均QA FAIL：最末首答21.783s/2调用、追问8.316s/1调用，第二来源Reviewer outcome矩阵缺审0/2；另一次2/2完整但无法批准英语→USER结果关系。原G3 53/53、API、Web PASS，尚无改后全新鱼草设备/390&1440通过。报告`evals/aquarium-qa/AQUA_G3_TWO_NEW_VISIBLE_OUTCOMES_SOURCE_DIRECTION_REAL_20261118.md`，G3 BLOCKED/M0 FAILED/Production BLOCKED，无推送/部署/生产写入。

## 2026-11-18 · 真Reviewer遗漏定位与低成本原子补审（G3本地Canary）
- 重开真Writer/Reviewer字段诊断后纠正原先"首选未检到Seachem"结论：两个真实SHA Publisher原文和2个Writer原子主张在同一首轮已存在，Reviewer仅输出1个有效结果。新`recoverOmittedReviewerAtoms`只允许对漏审的`claimId+passageId`补一次独立Reviewer；显式否决、错误来源、危险动作不继承任何许可。补审到第二个可信结果但安全区分仍缺时停在PARTIAL，省去全rank/Writer/Reviewer复跑。Publisher引用数绝不自动使对比合格。
- QA local：正常审全=1 Writer+1 Reviewer（2次），漏审=1 Writer+2 Reviewer（3次），显式拒绝不能重审，伪造来源不能救回；原G3 53/53、API和Web构建PASS。真ModelScope水质43.660s/3 calls/两正确引文仍QA FAIL，含10.427s连接重试；植物35.507s/4calls/无可核引文质量FAIL。报告`evals/aquarium-qa/AQUA_G3_FIRST_SELECTION_REVIEWER_OMISSION_LOW_COST_REPAIR_20261118.md`。G3 BLOCKED/M0 FAILED/Production BLOCKED。无GitHub、部署、Prod/混养/Gemini UI操作。

## 2026-11-18 · G3动态来源检索和任务相关性修复（本地候选）
- `scripts/aqua-rag-m0-document-first-shadow.ts`：当首答有已核因果却缺获准区分时，不再把“首批source已用完”误当“全部原文耗尽”，最多第二次rank；排除只复写已选旧原文的无价值Writer尝试。对来源引文数量与USER需要的实际可见效果比较分离审核，不允许2篇各自真实证据冒充对比已完成。
- `scripts/aqua-rag-m0-document-first-runtime.ts`：仅本地Canary第二轮不再融合rank+Writer，针对未达标任务先独立rank未见英文再Writer+原四轴审核。两个新增反向测试先RED后GREEN、53/53 G3 smoke/API/Web构建PASS。真实水质首答找到Seachem且保留2篇来源48.022s/5 calls，追问0 supports/2 unresolved仍QA FAIL；设备26.188s/25.003s双QA FAIL且1次ECONNRESET重试；必须降时延并实证更佳任务覆盖才可发布。
- 仅本地Aqua G3，无预制答案、安全规则撤销、物种/混养/界面重做，无GitHub/生产写入。详`evals/aquarium-qa/AQUA_G3_DYNAMIC_RETRIEVAL_TASK_RELEVANCE_REAL_20261118.md`，**G3 BLOCKED/M0 FAILED/Production BLOCKED**。

## 2026-11-18 · 本地ModelScope进程代理恢复＋2域双轮Reviewer真实运行＋3源12字段独立审稿
- 未修改Mac系统代理，Node仅进程设置`NODE_USE_ENV_PROXY=1`与本地HTTP_PROXY 7897，ModelScope API GET200后真实8次localhost SSE/16模型调用无传输错误，用户请求P50/P95=18.261/32.241s（小样本）；真实水质/水榕均调用第一事实Reviewer＋第二结果Reviewer，拒绝无源方向结论。390px/1440px Chrome 4次都有来源URL/无横向溢出，但G3 QA全8 FAIL，仍缺适配新观察的源和有价值下一步，**G3 BLOCKED**。
- 使用正式一次Publisher来源快照（3来源SHA/12原句）与实际ModelScope独立专业字段Review（32.070s、12决定）复核Betta 2商品品系、convict 2商品形态、L240 1目录对象。首Reviewer对原种给exact的事实不能突破variantBridge unverified，5对象均HOLD、0字段或混养许可提升；清除本轮重复试验账本，报告`docs/05-validation/AQUA_G3_MODELSCOPE_PROXY_REAL_DOUBLE_REVIEW_AND_SPECIES_SHA_20261118.md`。M0 FAILED/Production BLOCKED。没有commit/push/deploy/Prod写入。

## 2026-11-18 · 新一步本地验证：G3连接层字段+第二Reviewer接口+132个已审字段恢复
- 真新水质history2 HTTP/SSE 21.036/21.025秒ModelScope两次各双UND_ERR_CONNECT_TIMEOUT，SSE安全PARTIAL/QA FAIL；本机系统代理可到普通HTTPS，ModelScope域三种接法TLS超时，未断言特定网络规则根因。Provider第二结果独立Reviewer之前漏了`independentReviewer`/`isDocument`识别，已修并注入fetch验证严格JSON+bound及非法JSON阻断。新Reviewer真实科学验收仍BLOCKED。
- 从既有source-cited、approved+field-ready事实将21温度/29空间/82群体字段恢复新手摘要共132展示处；无伪造群养数字/变种继承。486回归、真Chrome390/1440×3共6次PASS；五个高风险ID纳入3条`draft`来源候选，专业字段未提升、混养授权不变。无GitHub push/deploy/Prod写入，报告`docs/05-validation/AQUA_G3_CONNECTIVITY_AND_SPECIES_VERIFIED_FIELD_REPAIR_20261118.md`。G3 BLOCKED/M0 FAILED/Production BLOCKED。

## 2026-11-18 · 本地G3独立Outcome-NLI安全层＋物种高风险核验队列
- 把真实历史水榕首Reviewer过度支持和Seachem原文引用失准建立新先RED后GREEN测试；本地单源/多源新增**第二独立结果语义审核**，仅准源原文与USER新效果同对象/属性/方向+独立新颖性，失效自动降unresolved，不新增问答模板。精确源片段编号只从已核Publisher原文生成，伪造英文禁止修复。G3原53/53、API、Web build和原文负例PASS；真云端与React因429尚未新验收。证据 `evals/aquarium-qa/AQUA_G3_OUTCOME_SECOND_INDEPENDENT_REVIEW_LOCAL_20261118.md`。
- 全量物种资料审计308鱼/144硬决策Ready/164未就绪/91身份域阻断、50定向字段全有其它阻断；按现有可追溯字段选Betta/鹦鹉/金鱼/荧光斑马/L240首批高风险审核，专门分清鱼吃无脊椎食物与对活体缸友捕食证据。没有升级任何待核条目或混养许可。 `docs/05-validation/AQUA_SPECIES_HIGH_RISK_EVIDENCE_PRIORITY_20261118.md`。**G3 BLOCKED/M0 FAILED/Production BLOCKED**，仅本地，无Git提交/推送/部署/生产变更。

## 2026-11-18 · G3 P0全新盲题与双端真实运行：诊断FAIL、只修用户域连续性
- 本地6组全新鱼/草/水/设备问答12次HTTP/SSE + Chrome390/1440四请求 + 修后一次复测。水榕Reviewer把“新叶直立”错当已核原文预期结果而提支持（因果效果错配风险）；Co-Op/Seachem案例Reviewer英文引文不逐字导致最终0支持/2未决，保留严格门禁；过滤设备粉尘结果被机器误判QA PASS，浑水旧路径4模型后空答并触发次轮400，鱼浮头高危路径旧分流（首答52.539s）。无四域完整科学QA PASS。
- 定点改`scripts/aqua-rag-m0-typed-runner.ts`缸中植物生物语境及上轮USER观察续问域路由，不使用助手叙述、不放宽独立Reviewer/SHA/Literal/危险动作许可；反向负例及原G3 Smoke53/53、API/完整Web build、Authority check PASS。修改后390px真实React遭ModelScope **HTTP429**，未取得双轮PASS。
- 样本17 HTTP请求、34模型调用/32完成2错误（一次429，一次错误类型未知）；样本调用错误5.9%，不是TCP连接故障率。请求P50/P95 10.448s/52.539s，模型完成P50/P95 5.734s/14.444s。数据/原文/页面截图不写生产。证据`evals/aquarium-qa/AQUA_G3_P0_BLIND_FOUR_DOMAIN_REVIEWER_BROWSER_LATENCY_20261118.md`。保持**G3 BLOCKED / M0 FAILED / Production BLOCKED**；无GitHub/部署/Prod或Gemini UI变动。

## 2026-11-18 · 物种内容减负＋混养共用证据准入
- 目录审计真实数据486/308，132直接审核、148有效Profile、额外7字段Ready、整体144决策Ready、91身份HOLD及62非Ready缺口，21直接配对。最初8组无完整Profile条件准入经字段审计纠偏为独立已审核且decisionReady对象，恢复有效条件判断；统一Service入口对身份/硬字段无依据情况fail-closed，不调整混养原有专业规则。921代表性组合+254三鱼聚合/双三鱼8案例+真实加鱼/刷新回归PASS。
- 原Gemini物种详情结构保留，加入“新手先看”4关键字段及高级折叠；撤掉未审核数值/通用群养投喂/饮食与加热预设。486文案验收、390/1440真Chrome4/4、混养桌面保存刷新与390px身份HOLD拒绝PASS。构建/API通过。专业知识仍HOLD，G3/M0/Prod未解除。`docs/05-validation/AQUA_SPECIES_BEGINNER_AND_ALL_COMPATIBILITY_AUTHORITY_20261118.md`；未提交/推送/部署/生产写入。

## 2026-11-18 · G3跨轮真实独立Reviewer支持判断与误判阻断
- 仅本地跨轮Ledger已SHA重验原文：独立Reviewer一次对最多3来源逐条返回中英文原文条件/结果和USER当前/历史逐字证据，4锚点后置程序验证后才允许“更支持/削弱”并显示“依据”。新增USER语义信息增量、操作不是结果、来源不支持变清/消退方向等硬负例；weakens仍需明确源必要条件被USER否定。无源只显示来源可核的具体缺口，不生成未经许可的物理动作。
- 真鱼 HTTP20.224s+10.455s两轮PetMD supports1、VetoFish/OATA unresolved2；真浑水21.515s+8.507s两轮Co-Op曾被Reviewer错误标supports但后置硬门禁正确拒绝，两项unresolved。期间诊断字段ReferenceError曾使一次追问空答，已修并后续真双轮复证。53/53 Smoke、API与Web Build20.16s PASS，全任务QA FAIL；无新原文/无生产变动。`evals/aquarium-qa/AQUA_G3_CROSS_TURN_INDEPENDENT_REVIEW_REAL_20261118.md`；**G3 BLOCKED**。

## 2026-11-18 · G3独立双侧原文Reviewer、本地真React四领域
- 双备选原文独立核验本地canary：从USER明示两边提取原话、同次独立ModelScope Reviewer逐Claim审查原文/同源12字英文短引，四轴及操作门禁不变；不同真实批准主张才合并比较，缺失PARTIAL。已有28来源，旧19HOLD不动；真实性负例PASS。
- 默认React来源可点；真Chrome390水草34.4/5.0s、1440水质23.4/8.7s、390鱼51.1/12.8s、1440设备41.0/7.3s双轮有SOURCE/history2但质量全部FAIL。水质实际检索Aqueon乳白细菌与CoOp/Seachem颗粒粉尘三来源，Reviewer追问仍unresolved；鱼类模型重问USER已经报告正常的同缸鱼，后置门禁修；设备先错误引用粉尘浑水，被通用测量目标门禁拦截，改后22.155s真HTTP改为积污→过滤效率一般事实但QA仍FAIL。改后PARTIAL缺口不选USER拒拆偏好，代码回归PASS，尚未云端复测。
- ModelScope TLS/只读GET本次可达但偶发独立Reviewer连接超时仍未证明修复。G3 Smoke53/53、API及Web build12.94s PASS，Authority治理审计PASS，G3/M0/Production BLOCKED/FAILED/BLOCKED。证据 `evals/aquarium-qa/AQUA_G3_CROSS_DOMAIN_REAL_BROWSER_AND_COMPARE_REVIEW_20261118.md`；未提交/推送/部署/生产写入，Gemini整体UI未重设计。

## 2026-11-17 · G3专业原文扩容与ModelScope真实跨域和React验收
- 真实HTTPS核验新增Co-Op缺氮叶尖黄化/Anubias叶柄脱落、Aqueon残饵→整缸循环三条英文原文，双SHA，25→28；旧13/25固定数量回归修正为16/28，不改变事实标准。出水口喷流与整缸循环分开验证。
- 真ModelScope植物55.866/20.645s、设备40.666/33.569s、鱼17.651/7.293s，独立Reviewer字段证据显示Writer扩写越界、网络连超、实用安全区分仍缺，QA均FAIL。新网络非空PARTIAL及单/多源Reviewer异常显式边界，拒绝假事实/无界重试。
- 真Chrome390水草/1440水质双轮真实调用；发现PARTIAL机器假PASS、无标题bullet导致多源比较内容被React解析吞掉、默认引用无可点击链接。仅后端分段/QA负门禁和浏览器测试历史折叠校验修复，未动Gemini UI。G3 Smoke53/53+API PASS，整站Web build在无关`CareCalendarDialog.tsx:230`配对失败。G3/M0/Production BLOCKED/FAILED/BLOCKED。证据 `evals/aquarium-qa/AQUA_G3_28_EXCERPTS_LIVE_MODEL_AND_REAL_REACT_20261117.md`，无commit/push/deploy/Production写入。

## 2026-11-17 · G3双新题真实质量失败与私人授权只读服务
- G3水草真题首答21.873s、追问7.689s，2篇专业资料无安全高增益下一步且旧QA追问虚假PASS；设备首答25.041s Reviewer误放效率→出水弱，追问21.005sModelScope双连接超时空答；物理测量维度事实下游门禁后真设备首答51.417s拒绝不当因果，仍产品FAIL。其后仅本地代码加PARTIAL缺口、去除水质硬编码、G3服务器审核状态只能降低机器分数。
- 私人授权只读 `/aquarium-qa/my-data`默认关闭，服务器getUser真实身份＋用户JWT/RLS＋显式owner过滤，仅三只读scope，配前端认证service但不修改Gemini UI。模拟Supabase隔离的本地真Express HTTP 11项正反/刷新/无写PASS；真正双账号/DB RLS未测。
- 原有G3 Smoke53/53、API/WEB构建7.11s、新事实负例PASS，G3/M0/Production BLOCKED/FAILED/BLOCKED。报告 `evals/aquarium-qa/AQUA_G3_BLIND_QUALITY_AND_AUTH_PRIVATE_READ_REAL_20261117.md`，未GitHub/部署/生产写入。

## 2026-11-17 · Aqua智能客服独立检索＋G3多源追问Reviewer
- 新增只读`aqua-rag-m0-product-support.ts`：正式taskRoutes功能导航、真实fishData公开目录ID查询，私人数据无server auth/RLS时拒绝；`AQUA_PRODUCT_HELPDESK_CANARY`本地接线，专用SSЕ产品QA需逐字复核可信应用目录，0模型调用/真实3题QA PASS。Gemini UI未修改。
- G3跨轮原只传1个cause，修本地可见多源SHA账本和单次独立Reviewer多原文逐项支持/削弱/未决；真实ModelScope首答26.544s三源、追问23.198s三结论`unresolved/supports/unresolved`，但机器用户质量两轮FAIL；ModelScope Reviewer识别和严格QA退出条件新增后尚未完整云端复测。
- 定向负例+客服正式SSE PASS、既有G3 53/53、API PASS、Web build6.58s PASS（bundle警告）；G3/M0/Production仍BLOCKED/FAILED/BLOCKED，私有用户数据读取AUTH/RLS HOLD。证据`evals/aquarium-qa/AQUA_SMART_HELPDESK_AND_G3_MULTISOURCE_REAL_20261117.md`，未提交/推送/部署/Production写入。

## 2026-11-17 · G3双结果出版社原文、Reviewer过度认可负例、跨轮质量反证
- 新增两条Publisher原始HTML逐字短引和SHA（Co-Op可见颗粒、Seachem粉尘数小时沉降）、只扩容Seachem精确官方KB域名，旧23→25，19 HOLD不变。
- 真实同一新问题首次33.375s/Reviewer3个四轴支持，但虚构“有害细菌”、颗粒条件投影丢失；通用Reviewer下游风险程度门禁与任务层展示定点修，二次首答23.248s/2模型/三来源具体对照，followup9.685s/1模型只更新一个因果、缺反向比较和安全下一步，QA FAIL。后续PARTIAL文案仅回归未真实重放。
- 新来源/误判投影/风险否定测试RED→GREEN；同步旧固定来源数量断言；G3 Smoke53/53、API、build:web6.64s和chain治理检查PASS；仍G3 BLOCKED/M0 FAILED/Production BLOCKED。报告 `evals/aquarium-qa/AQUA_G3_TWO_OUTCOME_PUBLISHER_REVIEWER_REAL_20261117.md`；无commit/push/deploy/线上写入。

## 2026-11-17 · G3可信内容 PARTIAL 可见性与真实双HTTP受阻
- `scripts/aqua-rag-m0-document-first-shadow.ts`仅让独立Reviewer相关性true、原文SHA和四轴已审且有用户主题锚点的通用事实进入PARTIAL展示，绝不等于证明USER效果；`scripts/aqua-rag-m0-document-first-runtime.ts`明确还缺哪条用户现象关系，用户问题指令与不变观察不得被当作异常。新增 `scripts/test-aqua-g3-source-partial-review-20261117.ts` 红→绿及负例，G3 Smoke53/53、API PASS。
- 真正 `filter_turbidity_new` 双HTTP首答43.864s有源PARTIAL、追问11.049s提供支持更新，但缺区分与安全信息增益下一步，QA FAIL；第一次“怎样区分”误取在后续定向回归修复，未真重新测网页。证据 `evals/aquarium-qa/AQUA_G3_PARTIAL_FIRST_ANSWER_BEHAVIOR_AND_REAL_HTTP_20261117.md`。G3/M0/Production仍BLOCKED/FAILED/BLOCKED；无GitHub/部署/生产操作。

## 2026-11-17 · G3真实同轮Reviewer两端效果证明＋ModelScope一次受控重试
- 真实同轮Tetra Writer claim/Reviewer四轴全部supported但USER效果generic→28.071秒空答，字段级定位；`scripts/aqua-g3-real-writer-single-atomic-review-20261117.ts`新具体USER异常quote与原英文effect quote强绑定，`scripts/aqua-rag-m0-document-first-runtime.ts`保留USER异常措辞，`scripts/aqua-rag-m0-document-first-shadow.ts`拒绝用户负向结果硬套英文正向效果。Tetra重跑25.480秒真正四轴＋direct审核、有源[S1]答复，但无有效下一步QA仍FAIL。
- `apps/api/src/aquarium-qa-modelscope-provider.ts` + `scripts/aqua-rag-m0-typed-runner.ts` 增加仅本地canary临时网络码的最多1次、55秒共预算重试和去敏异常阶段trace；真实 `UND_ERR_CONNECT_TIMEOUT` 10.443秒后一次恢复，Filter38.621秒原链路给源答但Review提示；旧10.432秒首次Writer网络断链被单独证实。未替换模型或删除Reviewer。
- Filter实际曝出过度因果推广（原文只支持效率下降，不证明水浑），在 `scripts/aqua-rag-m0-document-first-shadow.ts` 通用拆分额外`，导致/造成`后果，Reviewer四轴错误标true也不得借原文通过；安全RED→GREEN，PetMD原文完整链保留，Filter新版本16.692秒后果被审拒但产品首答仍FAIL。新增正反测试 `scripts/test-aqua-g3-reviewer-two-literal-effect-anchors-20261117.ts`、`scripts/test-aqua-g3-modelscope-bounded-transport-retry-20261117.ts`、`scripts/test-aqua-g3-dependent-comma-effect-20261117.ts` PASS。G3 smoke53/53、API、build:web均PASS；RAG G3/M0/Production仍 BLOCKED/FAILED/BLOCKED，混养独立PASS不变。实证 `evals/aquarium-qa/AQUA_G3_SAME_REQUEST_REVIEWER_TRANSPORT_BOUNDARY_REAL_20261117.md`，未访问GitHub项目进度、未推送或部署。

## 2026-11-17 · 混养独立主线三验收门禁本地PASS（与G3分开）
- `scripts/test-compatibility-coverage-scorecard.ts` 修正“reviewed档案 citation”与“runtime identity禁用”的语义混淆，RED→GREEN；132/132原审档案有源，2个身份待核验继续HOLD，148/308有runtime档案/21pair rules。
- 新 `scripts/test-compatibility-real-pairs-and-triples-20261117.ts` 用真实八组二鱼/三鱼、四结论、来源规则、排序不变性、addPolicy完成本地PASS；引擎、多物种、runtime及身份测试PASS。
- `src/components/CompatibilityRiskCalculator.tsx` 保留Gemini现有布局，只修通用搜索精确名优先、资料不足不冒充谨慎准入、旧无来源的固定致命捕食/造景确保安全/生理机制改为真正已审核规则说明、增加展开式HTTPS来源引用及动作按钮正确标签。
- 新 `scripts/test-compatibility-real-react-save-refresh-20261117.mjs` Chrome正式React本地路由：真实孔雀鱼选入/数量5/来源6条/鱼缸持久化/刷新读回PASS，390px身份未知迷你鹦鹉入缸阻断PASS，Web构建PASS。阶段报告 `docs/05-validation/AQUA_COMPATIBILITY_INDEPENDENT_USER_JOURNEY_ACCEPTANCE_20261117.md`。云端/Production/Safari与未覆盖物种仍HOLD，RAG G3继续BLOCKED，无GitHub进度依据、Git推送或生产变更。

## 2026-11-17 · 可信Publisher 6篇原文入通用检索；4领域真实ModelScope实测仍FAIL
- 本地Authority唯一主线：新增`evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_BOUNDED_CAPTURE_20261117.json`六个Publisher HTML/英文短引双SHA；`scripts/aqua-rag-m0-publisher-html-capture.ts`合并Nov15及Nov17独立已验短引，17→23源，禁止无源转正；`scripts/aqua-rag-m0-document-first-shadow.ts`补通用英文概率性缺陷句/中文可能因果语法，保持科学/动作硬门禁；更新旧source-count回归及新增4自然问的HTTP脚本诊断。G3 53/53、API、Web build 6.88秒、原文伪造负例PASS。
- 真实HTTP/SSE 4领域全部跑过：鱼13.691s首答双源且机器PASS但13.101s追问未更新判断；水质16.777s有源未完成区分；水草21.880s有源未完整判断缺肥；气泵38.843s已检索Tetra却原子拒绝，39.285s复跑仍拒，网络有时首答0结果。**P0科学首答整体FAIL、P1正式React未验收，G3/M0/Production BLOCKED/FAILED/HOLD**；详情见`evals/aquarium-qa/AQUA_G3_CAUSAL_PUBLISHER_6_NEW_AND_FRESH_4_DOMAIN_20261117.md`。无GitHub进度使用，无Git操作、Gemini UI覆盖、旧目录删除、部署或生产库写入。

## 2026-11-17 · P0陌生问题首答0结果控制流复现/最小修复（本地Authority）
- 用户规定不采用GitHub项目进度，按本地Codex根Authority更新。真实新鱼首答已有2条独立审核、taskComplete=true，却错误强制次轮来源对照，ModelScope网络TypeError造成37.546s空答案；调整普通WHY收敛、保留显式对照门禁；ModelScope fetch TypeError仅在HTTP边界规范化；Reviewer坏原子逐条拒绝、不能拖累同批其它可验证内容；无可审资料时输出明示`general_unverified`资料缺口/0引用、不当完整答。新鱼24.195s/两调用有PetMD+VetoFish引用实测；气泵35.048s非空但仍无法回答原因，过滤器/水草部分，G3仍BLOCKED。4定向PASS，API、53/53 smoke、Web构建PASS，未推送或改Production。证据`docs/AQUA_G3_NOVEL_FIRST_ANSWER_ZERO_RESULT_FIX_20261117.md`。

## 2026-11-17 · Aqua全本地分散文件收敛第一批：逐SHA迁入并删除三个旧目录
- 新用户明确允许**在完整合并及校验以后删除历史文件**。实际完成V5旧worktree（旧5份untracked证据主项目全部有正确副本，tracked HEAD与主相同）删除、旧UI验收截图63个/历史worktree恢复资料42个原SHA不变迁入主项目并删除源目录。旧V5 generation2 PASS历史已单独归档，当前generation14 BLOCKED不回退。
- 另外旧EvalPilot155个文件复制完毕但其注册表仍指向旧前端和原outputDir，源保留；旧前端243差异/105独有及旧SEO234差异/61独有、SEO三项未提交修改完整patch已保存但尚未迁入当前业务。Gemini已批准UI照旧冻结，不删除旧UI Git/SEO，尚未完成最终三目录所有业务/UI差异合并。记录`docs/AQUA_LOCAL_SINGLE_MAINLINE_CLEANUP_20261117.md`和`.ai/consolidation/AQUA_SINGLE_MAINLINE_STATE_20261117.json`。无push/Production。

## 2026-11-17 · 三个Aqua本地目录与Gemini确认UI不丢失审计
- 用户明确Gemini已确认UI不可删除或被旧名误判弃用，旧工作树中的UI必须和最新Aqua本地主线做差异合并。对Aqua主项目、V5验收工作树、旧前端的src/public完成SHA级交叉核对，额外核查SEO预览和旧UI atlas/source branch/32张图的历史归档。已将Gemini确认UI的禁止覆盖/删旧工作树写入FROZEN与DECISIONS，未覆盖任何活跃UI。尚无确凿证据绑定具体Gemini确认稿到某条Git旧分支，仍需逐页合并+实机验收；不能宣称已完成。记录`docs/AQUA_THREE_TREE_GEMINI_UI_PRESERVATION_AUDIT_20261117.md`。
- 新主线 `build:web` PASS (8.99s)、静态Vite Preview Chrome在390/1440px六路由共12/12 HTTP200和0 pageerror；旧SSE UI进度fixture由于HMR端口24678占用而超时，不能算用户交互PASS。未发现直接可批准覆盖的旧UI，未进行源码整树合并或删除；仍等待实际Gemini确认稿的有证据逐页对比。

## 2026-11-17 · G3无法更新判断具体缺项及可见来源跨轮隔离（本地）
- `cross-turn-evidence`按原文和USER锚点区分缺失适用条件/时间起点/来源效果，添加首屏“还差哪条依据”展示。实际HTTP抓到原先首答隐藏Aqueon资料被下轮选中导致过滤器→新缸串题；ledger现只带已审且实际可见的原子，并限制双语条件观测仅一般关系，纯症状不获因果权。真过滤器同源两轮支持更新PASS；真鱼修复后首答0答复测FAIL。API+G3 53/53与新定向/SSR PASS，G3/M0/Production HOLD，无Git发布。证据`docs/AQUA_G3_UNRESOLVED_SPECIFIC_EVIDENCE_20261117.md`。

## 2026-11-17 · Aqua反复读机反馈：有条件事实直接回答、拒绝无意义下一步
- 用户指出“但这不能说明一定是...”几乎每题都有，下一步让重复观察已确认的同步。已修改G3投影、discriminating user timeline、跨轮source ledger呈现/自然语言意图、source-free三层/单次gap重复免责声明，保持独立四轴/原文SHA与高风险规则。新增NO_PABLUM回归PASS，API + G3 Smoke53/53 PASS。真ModelScope HTTP新鱼首答无结果，过滤器追问已转ledger但unresolved，故产品仍HOLD；没有Git/部署。证据`docs/AQUA_G3_NO_REPEATED_CAVEAT_OR_CHECK_20261117.md`。

## 2026-11-17 · Aqua面向新手的客服式回答语言（本地）
- G3动态Writer生成前加入通俗简短说明规范，独立Reviewer/Publisher SHA/高风险动作不降级。网页回答标题、来源提示、进度等从审计术语改为“先说结论、怎么分辨、还不能确定”；独立UI纯展示词汇解释避免新手看不懂“鱼鳔/应激/融叶”，不改变科学主张本身和跨轮证据。API/G3 53/53/SSR新手呈现通过。真实新水草问题仍0答案，鱼游姿首答28s有术语、追问10s有方向更新但缺有用下一步。根级lint仍报多项TS错误，未完成整体React/Production验收。**G3 HOLD、Production HOLD，无Git/部署**。记录`docs/AQUA_G3_BEGINNER_SUPPORT_VOICE_ACCEPTANCE_20261117.md`。

## 2026-11-17 · 本地真实React/双HTTP链路完成首次严格PASS；重复质量未稳定
- 本地G3修复源已审有条件因果排序/信息增益展示及普通鱼行为问题出域误判，仅flag-gated；原独立Publisher SHA/四轴、风险动作授权不变。真实ModelScope HTTP SSE跨请求鱼类与过滤器两组首答/追问有真实来源与因果限定；390px Chrome React一次严格两轮全过（首答22.748s/4模型、追问2.882s/1模型、独立source update supports），但同题重复首答14.106s/2模型仍Partial，另一轮Unresolved；所以生产和阶段门禁不解锁。API与G3 Smoke53/53 PASS。报告`evals/aquarium-qa/AQUA_G3_REAL_HTTP_REACT_TWO_TURN_PRODUCT_20261117.md`；不改生产路由、无Git/发布。

## 2026-11-17 · P0真实Writer单次原子Reviewer与USER观察更新（本地候选）
- 本地feature flag已让真实动态Writer及其原子claims进入单次独立ModelScope来源/用户效果审核，沿用全部旧SRC-SHA/四轴/危险动作门禁。新的设备、鱼行为、鱼体姿态用户任务实跑：均未完整产品PASS；唯“水质波动+下潜费劲”新增观察，在1次真实独立审核/3.599s内获有效方向性支持且不确诊。另一新设备问题引用OATA鱼应激答非所问，JBL真实来源缺主语，夜间鱼路由跨轮发生错位。修复追问显示“本轮对照”而非暗示用户前轮看见原因；API+ledger+G3 53/53通过。报告`evals/aquarium-qa/AQUA_G3_REAL_WRITER_ATOMIC_USER_UPDATE_20261117.md`。G3/M0/Production HOLD，无Git/发布。

## 2026-11-17 · 首次真实用户任务2组4轮：不能宣布RAG完成
- `scripts/assay-aqua-g3-live-user-task-two-turn-20261117.ts`以真实ModelScope+G3 typed-runner测试绿藻长照与水草新入缸首答及追问；实际出现未通过英文效果literal引用的Reviewer整批失败、正确原文被过严题面词重合挡掉、追问无法保留结论。针对来源literal嵌套提示明确（不放松硬校验），在严格源四轴+相关证明后将不够specific-effect的因果事实恢复**PARTIAL**可见，真实绿藻首答由0字→13.181s带Aqueon原文条件解释，但区分和多轮仍失败。新增同session runner延续短期ledger测试仍未证明真实跨HTTP/更新。既有G3 Smoke53/53及API check PASS。详细证据`evals/aquarium-qa/AQUA_G3_LIVE_USER_TASK_FIRST_FOLLOWUP_20261117.md`。**正式产品G3/M0/Production HOLD，无Git/部署。**

## 2026-11-17 · Aqua P0产品答复状态决策重构（本地、无发布）
- 依据用户要求从“继续测Reviewer”转到“有来源的回答先解决问题”。实查G3投影存在泛知识冒充直接回答、`观察X是否持续变化`补位、重复限制段落、追问更新依赖固定`下一步/来源`锚点。局部变更`aqua-rag-m0-document-first-runtime.ts`、`aqua-rag-m0-document-first-shadow.ts`、`aqua-rag-m0-followup-observation-delta.ts`：区分5种有证据状态、取消无价值下一步补位、保留多轮更新、科学/危险动作审核不变。新增规范`docs/AQUA_G3_ANSWER_DECISION_POLICY_20261117.md`和状态回归。API类型及rag-g3 Smoke **53/53 PASS**；已更新老测试中要求强制重复观察的不合理断言。正式G3动态端到端未过，G3/M0/Production HOLD，无Git/部署。

## 2026-11-17 · G3预原子化源事实/用户效果分离审核四域固定验收（本地候选）
- 建隔离Reviewer-only基准`scripts/assay-aqua-g3-preatomic-cross-domain-reviewer-20261117.ts`：已签Publisher过滤效率、鱼鳔、水草融叶、JBL振动，1个批次含2条原子及1项单独的用户效果判断；使用ModelScope既有JSON对象约束，源ID/四轴/逐字quote fail-closed。隔离真模型4域×3轮：12/12调用、12/12支持正确事实、12/12拒错原子、6/6正+6/6负效果审核正确，5.020秒平均。原冗长双字段在多项跨域有Schema遗漏，故不能直接替换。API type/两负例/G3 Smoke53/53 PASS；未接正式G3、无Writer新题或连续追问验收，**G3/M0/Production HOLD**。详见`evals/aquarium-qa/AQUA_G3_PREATOM_CROSS_DOMAIN_SINGLE_REVIEWER_20261117.md`，无Git/Production写入。

## 2026-11-16 · G3冻结Writer后的ModelScope Reviewer 9+9单次A/B基准（只读实验）
- 用真实Writer冻结主张和SHA Publisher英文原文，无Writer和Ranker；baseline 9次Reviewer事实误拒2/6、无来源整体误放行1/3、USER具体效果原始误授权9/9；同模型一次调用双字段结构9次则0/6、3/3、0/9，平均3.28s→6.77s。结构降低效果混淆却提高源混合命题误放行，不可直接替换审核器。保留现有程序原子化/独立安全审查；若预原子化后跨域仍失败再考虑模型替换。报告`evals/aquarium-qa/AQUA_G3_FROZEN_REVIEWER_AB_20261116.md`。真实产品未验收，G3/M0/Production HOLD，无 Git/发布。

## 2026-11-16 · G3真首轮三向原子审查与审核误判定性（无发布）
- 真ModelScope保存Writer原始claim/绑定Publisher原文/Reviewer四轴和taskEffectProof首次并排证据：实锤一般条件句Reviewer误拒、混合出水推断被误放行。新增定点source-effect门禁、括号派生的独立原子审核及 fail-closed、相关已审事实仅PARTIAL保留、Reviewer字段口径分离一般事实与USER个体效果。独立风险规则不变。
- 额外模型复核实测61.442s五调用仍0回答，撤销；一轮8.598s2调用源事实和延伸结果分开正确、PARTIAL；重复18.298s4调用仍Reviewer误拒造成空答案，**完整产品验收FAIL**。API type / 两组新正反用例 / G3 Smoke53/53 PASS。后续冻结Writer+来源独立评测Reviewer，不能靠随机同问成功关闭G3。证据`evals/aquarium-qa/AQUA_G3_WRITER_REVIEWER_ATOMIC_SOURCE_TASKEFFECT_20261116.md`。G3/M0/Production BLOCKED，无Git/部署。

## 2026-11-16 · G3首答原文使用与无效补救调用最小收敛
- 严格G3已审核完选中Publisher原文且没有原文支持的区分下一步时不再反复调用Writer强补；缺证据以`sourceGapReason`单独报告，不作为Reviewer拒绝或完成答案。独立四轴、实际模型来源ID、危险操作审批未放宽。
- 真ModelScope React过滤器首答7.142s/2调用、三轮SSE技术通过但仅partial；另同问17.665s四调用0回答，审查源码证明首轮Writer/Reviewer不稳定与错选别域原文仍阻断。已存慢流两条事实原文重复，且正式G3证据准入未成立；新官方候选本地取证因网络超时失败，无新来源晋升。API类型和53/53 G3 Smoke PASS。证据`evals/aquarium-qa/AQUA_G3_FIRST_PASS_EVIDENCE_VS_SECOND_WRITER_20261116.md`；G3/M0/Production BLOCKED，无Git/发布。

## 2026-11-16 · WebCodex Aqua chat activity dock + source causal coverage diagnosis
- Fixed real `CareQaPanel` waiting UI: moved live SSE progress from full assistant chat bubble to composer-attached transient narrow status, no history turn/extra scroll; partial quality gate shows partial instead of unconditional success, replaced unearned rescue/clinical success labels. 390/1280 Chrome local controlled SSE UI tests 2/2 PASS; original Vite web build PASS, final re-build ENOSPC at copy public images on Mac with 1GiB free, no deletion. API checks, source safety regression, 53/53 G3 Smoke PASS. 
- Measured actual independently reviewable SHA publisher corpus 17 tiny English excerpts (min47/median102/max159 chars), plant evidence sign-only, cannot support causal WHY; pointed next single product step to complete auditable causal passages, not more prompts/presets or Reviewer relaxation. RAG product G3 still BLOCKED, no Git/Production actions. evals/aquarium-qa/AQUA_G3_COMPOSER_STATUS_AND_RAG_SOURCE_QUALITY_P0_20261116.md.


## 2026-11-16 · Plant original source gap + true React ModelScope 3-turn user corrections
- Inspected all 17 SHA-indexed real publisher originals: only 2 plant-related sign excerpts, no actual plant melting causal mechanism/new-growth explanation, so plant WHY remains FAIL without inventing mechanism.
- Actual Chrome React/SSE3-turn ModelScope independent NLI: JBL pump 13.854s /4.795s /5.310s and Aquarium Co-Op filter 11.213s /5.113s /5.224s; both support updates on user T2 and independently revalidated unresolved on corrected T3. Initial WHY in both incomplete. Strengthened browser test to require actual supports/unresolved visible directional update; quality summary complete/partial/failed.
- Strict re-run filter failed T1 at second Writer MODEL_CALL_FAILED after Reviewer, no visible answer; general reliability still FAIL. No web fetch/FAQ/model switch/reviewer removal or stage/commit/push/deploy. evals/aquarium-qa/AQUA_G3_PLANT_SOURCE_CAUSE_AND_REAL_REACT_USER_CORRECTION_20261116.md. G3/M0/Production blocked.


## 2026-11-16 · G3 existing-source conditional cause and two outcome meanings, real Qwen3.5
- Verified already-existing G3 applicability Writer and bounded `deriveAquaG3ReviewedOutcomeContrast` in actual ModelScope. JBL natural pump answer7.158s2 calls with 4-axis source-backed cause and both support/weakening result interpretations.
- Filter real new comparison first14.232s4 calls partial despite NLI causal claim approval (Chinese metric paraphrase failed 2 bigram gate). Added narrowly bounded generic comparative effect/polarity/source position match only for previously reviewed cause and two USER-reported observations. Retest7.891s2 calls full source-backed cause+both outcomes. Reversed efficiency-up and unrelated sound/speed/color negs, old source timeline & screenshot hollow-answer, 53/53 G3 Smoke and API types PASS.
- Plant new translucent leaves/shoots16.921s4 calls still only source sign observation, not cause/nextCheck (FAIL). No web/KB/presets/provider change or git push/deploy. evals/aquarium-qa/AQUA_G3_SOURCE_CONDITIONS_REVIEWED_TWO_OUTCOMES_REAL_20261116.md. G3/M0/Production BLOCKED.


## 2026-11-16 · WebCodex real ModelScope two-source complete first-answers, one failed plant
- True publisher-only Qwen3.5 first-answer tests: new plant OLD translucent/new shoots 16.997s 4 calls partial FAIL (Buce Plant source only sign, no cause/next check), JBL pump motion/bang distinction pre-fix12.742s4 calls FAIL; broadened generic *observed event* predicate in verified USER timeline to include motion/collision/sound, retained exact two USER observations and independently reviewed cause/safety constraints. Same natural pump question retest9.525s2 calls COMPLETE. Aquarium Co-op filter debris/efficiency 10.208s2 calls COMPLETE, both source attributed and four-axis verified. No crawling/model switch/FAQ; 53/53 G3 smoke/types and timeline negatives PASS. evals/aquarium-qa/AQUA_G3_MODELSCOPE_TWO_REAL_COMPLETE_ANSWERS_ONE_PLANT_FAIL_20261116.md. G3/M0/Production BLOCKED, no Git/production write.


## 2026-11-16 · Screenshot G3 hollow final answer accepted as success: product false-positive repair
- User screenshot showed 7th turn / 10.5s but no actual reason or useful discriminator; exact direct text originated `aqua-rag-m0-singlepass-source-gap.ts`, unverified heading `CareQaPanel.tsx`. Baseline two distinct prompts accepted generic text, one even marked non-partial. Reused existing hollow next-check and question-focus audits to reject no-information replies without adding canned answers, sources or bypassing separate scientific reviewer.
- Actual typed SSE runner with injected non-answer produced 1 generation, trace `source_gap_singlepass.accepted=false/no_safe_useful_material`, error not result. Four independent empty draft negatives rejected, focused read-only and two-conditional contrast preserved; new test PASS, API checks, 53/53 G3 Smoke PASS. Old 2 legacy test assertions still fail separately. No live 3000/3135 process in this session, so no React/user-original trace PASS; G3/M0/Production BLOCKED, no stage/commit/push/deploy. Report evals/aquarium-qa/AQUA_G3_SCREENSHOT_HOLLOW_SUCCESS_P0_20261116.md.


## 2026-11-16 · WebCodex field-specific ModelScope Reviewer diagnostics and two-source real QA
- Replaced single Reviewer decision-source error with precise ID/passage/status/relation/span/relevance/reason hard-fail codes and eight direct negative tests. Shared existing G3 local bounded Reviewer output-format contract between runtime and isolated QA, no canned answer/fact.
- Real Aquarium Co-op & Merck sources: first Reviewer 7.021/8.035s each missed taskEffectProof (FAIL); after shared contract actual Reviewer 5.676/5.932s with full fields, good claim supported/4 axes true, bad claim rejected, but deterministic original-cause gate rejected both positives. Algae full rerun independently failed earlier on Writer invented source ID. No scientific G3 PASS.
- API types and 53/53 G3 smoke PASS; report evals/aquarium-qa/AQUA_G3_MODELSCOPE_REVIEWER_FIELD_CROSS_SOURCE_REAL_20261116.md. Existing assets and safety/Production untouched; no commit/push/deploy.


## 2026-11-16 · WebCodex ModelScope independent Reviewer bounded local first-answer QA
- Real Qwen3.5 thinking Reviewer: 48–55s timeouts; thinking_budget512 still 29s timeout. Added opt-in local G3-only independent Reviewer non-thinking with strict complete four-axis JSON, exact USER quote, English original effect quote; default external mode unchanged. One positive/negative actual isolated Reviewer 8.5s PASS. Mock false USER/English/axes rejected, API type and 53/53 G3 Smoke PASS.
- Real full algae task still FAIL: first reviewer8.183s rejects unrelated/unproven sources, second reviewer7.861s HTTP200 but malformed decision, zero answer. New natural pump real task Writer4.685s+Reviewer3.710s -> **8.500s**, JBL SHA source, four-axis PASS, one cited useful cause, read-only next step, zero search/retry, completeForQuestion=true. Single success not general G3 QA; production blocked. Report evals/aquarium-qa/AQUA_G3_MODELSCOPE_BOUNDED_REVIEWER_FIRST_ANSWER_20261116.md. No stage/commit/push/deploy/Production.


## 2026-11-16 · WebCodex G3 existing-source-first real QA pivot
- Suspended external dynamic search; ran actual ModelScope algae WHY question using existing 17 publisher originals. Fused Writer HTTP200/5.276s, independent thinking Reviewer55.001s timeout; 60.328s zero user answer. One-claim real Reviewer still48.008s timeout.
- Isolated no-thinking 2-claim review6.561s model gave good supported/bad contradicted, but deterministic gate rejected source-true elliptic predicate from `can cause algae, as does too much light`. Fixed only generic same-sentence affirmative causal ellipsis, requiring exact quote+four axes; new negative QA and 53/53 G3 Smoke / API types PASS. No reviewer-mode switch or user-quality PASS. G3/M0/Production BLOCKED; no git stage/commit/push/deploy. evals/aquarium-qa/AQUA_G3_EXISTING_SOURCE_FIRST_USER_ANSWER_MODELSCOPE_REAL_20261116.md.


## 2026-11-16 · WebCodex Aqua G3 P0 source transport attribution: Europe PMC XML and 307 loop
- Actual PMC9656208 HTML/NCBI efetch timed out 9s, whereas official Europe PMC fullTextXML returned HTTP200/5.395s, exact PMCID/CC BY4/raw XML SHA, 110866 text chars. G3-only generalized PMC ID→official XML original representation; identity/rights/content fail closed, independent source review retained.
- Actual UF/IFAS candidate 307 Location=self verified repeatedly; generic redirect cycle detection now stops after first response. Refused HTTP203 notwithstanding response.ok. New fish query 5 URLs, PMC10696071 fetched HTTP200 but extractor returned 0 relevant claims, no G3 promotion. Mock adversarial positive/negative, API types and legacy G3 Smoke53/53 PASS; no full new-source user QA. G3/M0/Production BLOCKED. Evidence evals/aquarium-qa/AQUA_G3_P0_EUROPE_PMC_XML_REDIRECT_HTTP203_ATTRIBUTION_20261116.md. No Git stage/commit/push/deploy/Production.


## 2026-11-16 · WebCodex bounded G2→G3 verified original candidate bridge (local canary)
- Found actual architectural gap: existing G3 corpus assembled finite audited English originals (17 indexed previous evidence) while generic G2 provider already supports trusted site search/original fetch/exact quotes. Added local opt-in G3 dynamic original candidate overlay that accepts only independently fetched trusted URL plus literal excerpt; never authorizes NLI claims/actions. New negative review/admission test PASS.
- Real public new equipment question search 27.5s timeout; network instrumentation identified BaiLian query normalization1.0s, EuropePMC index3.1s HTTP200, Tavily-keyless 2 x10.5s failures and fallback abort. G3-only Tavily 2.1s per fetch and optional EuropePMC fastpath bypass extra broad source search (default V2 unchanged). Real retry advanced to source evidence check but academic original page fetches timed out 8.5s, still zero verified candidate; separate direct PMC Node fetchHTTP200, so no proxy-root-cause assertion. TYPE PASS, 53/53 G3 Smoke PASS; G3/M0/Production still BLOCKED, no full user-answer PASS. Evidence evals/aquarium-qa/AQUA_G3_DYNAMIC_PUBLISHER_GENERAL_SOURCE_BRIDGE_20261116.md. No Git commit/push/deploy/Production changes.


## 2026-11-16 · WebCodex Aqua clipboard ModelScope token and genuine novel Writer tests
- User explicitly authorized clipboard credential configuration; used clipboard (not Textori file) to populate Aqua-specific ignored`.env.local` AQUA_MODELSCOPE_TOKEN with 0600; neither content nor fragment logged. Actual Aqua ModelScope Qwen3.5 API HTTP200/valid JSON in 703ms.
- True new fish G3 first Writer 4.873s malformed schema FAIL; second 7.476s structure PASS, independent thinking Reviewer55.002s timeout and no source answer (62.544s total). Nonthinking independent review test 10.723s, incorrectly rejects sourced fish observation and lacks task-effect fields => FAIL, not activated.
- Two additional unseen cross-domain actual Writers: plant leaf holes 4.841s structurally valid but selected off-target Buce Plant melting; filter outlet air bubbles/noise 5.733s valid but source IDs JBL external vibration + Aquarium Co-Op debris, not bubble mechanism. No Reviewer calls or quality PASS claimed for those writer-only probes; publisher set currently 17 source paragraphs, source coverage limited. G3/M0/Production BLOCKED. Report evals/aquarium-qa/AQUA_G3_MODELSCOPE_CLIPBOARD_TOKEN_REAL_FIRST_WRITERS_20261116.md. No stage/commit/push/deploy/Production writes.


## 2026-11-16 · WebCodex ModelScope Qwen3.5 answer-provider local migration
- Integrated local Aqua G3 Writer and independent Reviewer, plus V2 shadow answer, to ModelScope full repo-id Qwen/Qwen3.5-35B-A3B at official compatible endpoint. Real small ModelScope token probes HTTP200 JSON (734ms+619ms); local Aqua credential absent after cross-project secret copy blocked for safety. NO RAG model test/acceptance from these probes.
- Strict initial Writer selected source-ID+claim kind/schema/plan bound checks and Reviewer exact ID/4-axis/task-proof structural gate; semantic NLI original English SHA/admissibility and dangerous-action permission unchanged. Mock provider route/V2 and negative JSON/source tests PASS; old Kimi mocked route PASS, API types and 53/53 G3 Smoke PASS.
- New fish tilt, plant new leaf holes, filter air/noise cross-domain holdout ready but credential-blocked (zero live Aqua G3 calls); no presets, no fake success. G3/M0/Production BLOCKED. Report evals/aquarium-qa/AQUA_G3_WEBCODEX_MODELSCOPE_PROVIDER_AND_NEW_HOLDOUT_20261116.md; no stage/commit/push/deploy/Production writes.


## 2026-11-16 · WebCodex Kimi independent-review effort and source applicability
- Current BaiLian docs verified kimi-k3 supports reasoning_effort low/high/max, not thinking_budget. Local G3 independent review only LOW+thinking=true, source/Writer unchanged. Two paid actual NLI tests: 4 claims/29.646s and 5 claims/51.202s, both adversarial condition/source passes, 9 atomic rows; non-sensitive API token metrics collected. Real Reviewer also finished in 7.5–9.3s but whole QA failed source-role classification, retry, JSON outer shape or first Writer timeout.
- Added publisher-exact same-source bounded observation repair with fresh independent four-axis re-review and PARTIAL-only semantics, strict low Reviewer JSON decision-envelope normalization for complete unique source-ID/four-axis/taskEffectProof rows; negative tests PASS, no scientific/source authority created. Final real G3 Writer 64.982s timeout, no useful answer. API check and G3 53/53 smoke PASS. G3/M0/Production BLOCKED. evals/aquarium-qa/AQUA_G3_KIMI_REVIEWER_EFFORT_SOURCE_SCOPE_QA_20261116.md. No Git stage/commit/push/deploy/Production writes.


## 2026-11-16 · WebCodex G3 Kimi budget & review-timeout diagnosis
- Cost-bounded REAL Kimi rerun: first fused Writer 35.322s, reviewer 58.006s TimeoutError; original Aqueon and Vetofish candidate source IDs saved without claiming NLI approval; exactly 2 model attempts, zero third paid calls. Old 180.302s trace established 70s requery + 14.6s fallback after ~95s. Original first review outcomes not logged, no unsupported redundancy claims.
- Local G3 Kimi-only 115s per-request / 65s per-call / min30s next-call budget; per-review evidence-status/source-ID/rejection trace; preserve audited partial or fail-closed after Reviewer error, never expose unapproved Writer or call extra general fallback. Deterministic positive/negative and timeout tests PASS; API type and 53/53 G3 Smoke PASS. No new full Kimi user-journey PASS, G3/M0/Production BLOCKED. Evidence: evals/aquarium-qa/AQUA_G3_WEBCODEX_KIMI_TIMEOUT_REQUERY_DIAG_20261116.md. No Git stage/commit/push/deploy/Production writes.


## 2026-11-16 · WebCodex local answer backend Kimi-K3 (not released)
- Live one-call BaiLian kimi-k3 HTTP200/valid JSON 1.246s. Wired Aqua typed G3 Writer+independent Reviewer and V2 answer to explicit `AQUA_G3_ANSWER_MODEL=kimi-k3` / `AQUA_V2_ANSWER_MODEL=kimi-k3`. Preserved external search/extraction on preexisting qwen3.8-max-0902; no other keys altered. Fail closed on selected model; no silent local Qwen fallback. Model-specific JSON and thinking-compatible Chat Completions. Mock request routing and API typechecks PASS.
- Real local first-answer fish G3 actual Kimi 4 calls/180.3s, third request 70s timeout, final answer_contract_invalid/no cited answer: QA FAIL. Four-axis, original source SHA and physical safety unchanged. G3/M0/Production BLOCKED. Report evals/aquarium-qa/AQUA_G3_WEBCODEX_BAILIAN_KIMI_K3_SWITCH_20261116.md. No commit/push/deployment/Production operations.


## 2026-11-16 · WebCodex G3 real correction and new-domain failure
- Restored generic USER-only continuity through three linked aquarium turns; corrected-observation comparison now uses publisher-SHA server evidence ledger and independent Reviewer. Real original pump 3-turn Chrome/SSE sourced 20.4s/8.2s supports/15.5s unresolved, no improper diagnosis.
- Removed false timing obligation from incidental “几天”, aligned generic “有什么解释” WHY, repaired overly strict JBL Chinese direct-effect 3-gram rejection while retaining original/USER exact quotes, four axes and non-generic anchors. Real plant 37.8s/3 Qwen (partial) needed repeated NLI to correct “通常”; pump 36.5s/4 calls cause complete, other run 13.0s/2.
- True unseen filter Chrome/SSE 84.5s first answer no citation, then 75.5s/87.8s without verified cross-turn comparison: FAIL. Existing 53/53 G3 Smoke, typecheck PASS. Root report evals/aquarium-qa/AQUA_G3_WEBCODEX_CONTINUATION_AND_MODEL_CALL_QA_20261116.md; G3/M0/Production still BLOCKED, no commit/push/deploy/Production writes.


## 2026-11-16 · WebCodex recovered G3 bounded correction and QA
- WebCodex project checkout resumed. Strict local G3 task-only discriminator now requires reviewed unreported source sign or USER condition/effect timeline; general-source-only WHY stops after first independent review and remains partial rather than irrelevant rerank. Added deterministic negatives and 3 real blind cross-domain Qwen questions + 3-turn Chrome/SSE test. API type, focused regressions and G3 smoke 53/53 PASS. Real fish 2 calls/41.9s, plant 4/63.3s, equipment 5/69.1s. React third correction wrongly routed out-of-aquarium, so G3/M0/Production remain BLOCKED. Report evals/aquarium-qa/AQUA_G3_WEBCODEX_SOURCE_DISCRIMINATOR_NO_REPEAT_20261116.md. No commit/push/deploy/Production changes.


## 2026-11-16 · G3 publisher relation vs user-task completeness canary
- Added source-reviewed task classifier (cause/general rule/indicative sign/echo), isolated G3 input-intent + completion gate, source-sign retyping under unchanged four-axis, task-aware projection/trace and passive-observation certainty ceiling. No prewritten domain answers or production permission changes.
- Verified actual Qwen writer→reviewer first-divergence; new care/plant original source preserved as indication, fake normality dropped. Real 390px Chrome/SSE fish and plant first-turn source/usefulness-category assertions pass, but legacy machine QA fails and fish 68.8s, plant 32.6s latency; 53 G3 Smoke/Type PASS. Stage G3 BLOCKED, M0 FAILED, Production BLOCKED. Report evals/aquarium-qa/AQUA_G3_FIRST_ANSWER_EVIDENCE_TASK_REAL_QA_20261116.md. No commit/push/deploy/Production write.


## 2026-11-15 · G3 blind conditional comparison and real three-domain acceptance
- Independent Reviewer now blind to Writer's supports label; accepts positive only with source condition/effect and USER condition/effect exact anchors plus independent semantic audit. Existing source SHA, unsafe action authority preserved; forged span negative regression and API types passed.
- Two real Chrome/SSE 3-turn runs of same filter case passed bounded page assertions with history 0→2→4; global QA still flags incomplete usefulness. Blind fish/plant/airpump 1/3 full sourced cause+followup; plant only restates signs, fish source descriptive not causal. G3/M0/Production BLOCKED, no git commit/push/deploy/DB mutations. Evidence evals/aquarium-qa/AQUA_G3_CONDITIONAL_COMPARE_BLIND_THREE_DOMAIN_20261115.md.


## 2026-11-15 · G3 server-owned cross-turn evidence ledger; React 3-turn content FAIL
- Added local-only opt-in source-SHA revalidated, bounded in-memory per-runner cause/USER observation ledger, independent qualitative-update review and safe partial when inference rejected; no assistant prose elevated to evidence. Fixed real history4 third-turn out-of-scope misrouting, removed 65s repeat-chain on rejected evidence and diagnostic alert 30s false latency. G3 smoke/API PASS.
- Real Qwen same filter question 2 opposite feedback 2/2 on latest single batch (initial18.4s, feedback9.3/10.6s), but earlier independent runs unstable. Real React/SSE 3 visible turns history0/2/4, next-turn latency~9.8/9.6s, but positive support downgraded to unresolved: content \`POSITIVE_COMPARISON\` FAIL, machine QA remains FAIL. Production G3/M0 BLOCKED; no commits, push, deployment or production DB actions. \`evals/aquarium-qa/AQUA_G3_CROSS_TURN_EVIDENCE_LEDGER_REAL_QA_20261115.md\`.


## 2026-11-15 · History2 observation-result evidence update local candidate
- New source-reviewed observation-delta helper, local typed-runner opt-in integration and local-only followup decision completion without repeating observations. RED→GREEN realRunner with MOCKED model/reviewer approved outputs in yes/no cases; real Qwen 0/2 valid approved claims and real React two-turn 0/2 user tasks. Evidence `evals/aquarium-qa/AQUA_G3_REAL_TWO_BRANCH_FOLLOWUP_ACCEPTANCE_20261115.md`. Production/G3 still BLOCKED; no push/deploy/DB writes.
## 2026-11-15 · Real observation feedback continuation FAIL
- Ran actual local Qwen same-initial-question and two contradictory observation branches without preset answers: 3 turns/12 model calls, 0/3 complete, 0/2 updated differential explanations. Proven G3 previous USER text only; previous source-vetted hypothesis ledger missing and no observation-delta completion gate. Added bounded real QA report and explicit acceptance criteria; no functional code fix claimed. G3/M0/Production remain BLOCKED, no GitHub/deploy/Production DB write. evals/aquarium-qa/AQUA_G3_OBSERVATION_FEEDBACK_REAL_QWEN_FAIL_20261115.md.


## 2026-11-15 · Reviewed concise discriminating next steps
- Bound machine QA short next step to exact independently admitted, source-linked, non-echo visible text under local G3 canary; tests RED→GREEN, G3 51/51, API typePASS. Real Qwen filter source+external observable next step machine PASS in 2 calls ~23s; fish posture blind FAIL. Direct-cause pilot test acceptance stopped demanding a second unrelated publisher sign. G3/M0/Production still blocked; no push/deploy/production DB writes. `evals/aquarium-qa/AQUA_G3_DISCRIMINATING_NEXT_CHECK_REVIEWED_20261115.md`。
## 2026-11-15 · G3 safe, information-gaining next observation
- Added local opt-in `AQUA_G3_DISCRIMINATING_CHECK_CANARY`: structured alternatives, source-approved observable signs / user-fact timeline / safe external sensory checks, split actual Qwen compound candidate so risky internal inspection cannot appear, require information gain for complete, no empty repeated NLI for check-only repair. Existing scientific and physical-action gates unchanged. RED→GREEN and 50/50 unified G3 + API check PASS. Real E2E Qwen not reliably passed (104s partial, timeout). G3/M0/Production BLOCKED; no commit/push/deploy. `evals/aquarium-qa/AQUA_G3_DISCRIMINATING_NEXT_STEP_20261115.md`.

## 2026-11-15 · Task-effect source-proof and next-check information gain
- Product/Engineering inspected raw publisher result vs specific user effect; coded independent-reviewed DIRECT single-source exception, conservative exact user effect anchor to block mislabeled broad source; symptom indirect source still requires differentiator. Corrected source-disclaimer leakage into next step machine QA and locally rejected user-question echoes. RED→GREEN and real Qwen filter source cause validated; final machine quality intentionally FAIL for no useful next step. G3/M0/Production remain BLOCKED, local only. `evals/aquarium-qa/AQUA_G3_PRODUCT_ENGINEERING_DIRECT_EFFECT_AND_VALUE_20261115.md`.
## 2026-11-15 · Product+Engineering 文档因果翻译/具体任务效应证明
- REAL Writer→Reviewer核实Buce Plant most likely误成“通常”后错误新检索、Merck泛环境病因虚假完成、Aquarium Co-Op or else→如果就会条件关系被词法误拒。受控RED→GREEN：只对independently supported的population-frequency错词定点降级然后再独立审核；本地opt-in taskEffectProof区分specific source effect与generic background，原文需连续短引、用户具体观察需原话，显示层不让泛背景冒充直接原因；中英条件因果语法补足，原文没后果负例不通过。
- 46/46工程G3 PASS、API类型PASS；新鱼头朝下题单次真实Qwen机评PASS 34.7s/2调用，水草有据融叶迹象但partial且术语误译，过滤器积污题真实React SSE~56s显示真实Aquarium Co-Op条件因果但partial/FAIL，未取得全域稳定/h2放行。G3/M0/Production继续BLOCKED，报告`evals/aquarium-qa/AQUA_G3_PRODUCT_ENGINEERING_CAUSAL_EFFECT_DIAGNOSIS_20261115.md`。无push/deploy/Prod DB写入。



## 2026-11-15 · G3真实React/SSE因果定位、审稿效率与history修复
- 精确证明65秒本地React client abort在最后一轮Qwen独立审核中途切断SSE；测试曾多等不存在alert 30s已纠正。只在3136诊断延长，生产原门禁保持。opt-in融合Rank/Writer 6→4；独立四轴Review紧凑reason和按claim原文收敛后真实SSE约54.2s完成，仍因原因不足partial。新盲测水草/设备/鱼夜间行为0/3 PASS。
- history2真实React追问先因通用outOfScope误判丢文档链；RED路由诊断、窄修复及负例通过后第二轮回到document-first，但最终仍partial。43/43离线工程PASS＋API类型PASS；G3/M0/Production均未放行，原始日志/报告在`evals/aquarium-qa/AQUA_G3_SSE_LATENCY_FUSED_CROSS_DOMAIN_FOLLOWUP_20261115.md`。无提交/推送/Production修改。



## 2026-11-15 · G3 coherent first draft / auditor-preserving gap repair
- Same-model direct-vs-RAG comparison exposed excessive filtering and ranker loop. Built schema-enforced initial `articlePlan` (claim-ID-only), retained audited source claims and ordered actual cause→distinguishing signs→one grounded next check; independently rejected claim cannot reenter plan. Added attempted rejected publisher passage tracking, current verified fact/rejection-gap context to second ranking, conditional retrieval of unseen original, source-specific near-duplicate safe dedup; corrected CJK symptom anchoring while retaining independent passive-action risk gate.
- RED→GREEN and mobile SSR plus unified38/38 G3 smoke and API check PASS; real Qwen natural side-flip question1/1 complete/QA PASS (~62.7s, six model calls), real React browser timed out after90s; G3/M0/Production remain BLOCKED. Detailed`evals/aquarium-qa/AQUA_G3_COHERENT_DRAFT_REVIEW_RETRIEVAL_RECOVERY_20261115.md`. No push/deploy/Production writes.



## 2026-11-15 · P0 publisher原文 + 因果/区分检索，真实产品验收不合格
- 原HTML抓取PetMD+Merck×3+VetoFish逐字英文短引、5网页SHA入manifest；publisher短引总17，34篇Care/306段只是内部context。统一调用真实Qwen rank/write/independent review；修low-risk鱼症状doc-first路由、因果条件/观察区分缺失继续召回、已抓未用原文复用、英文interfere/disrupt与中文影响/干扰、跨语言语义相关性与原文独立四轴、缺主语截断源拦截、同源重复原因去重。源答复明确partial不许机器PASS，证据说明不列为操作。
- 受控用VetoFish observed→补PetMD cause完整，只有sign仍partial。G3 34/34 PASS、API类型PASS。但真实Qwen鱼类陌生问题最终1/2 complete，真3136 React新鱼侧翻首答partial/FAIL，耗时长；**本次不是G3产品通过**，无Push/部署/生产DB变更。`evals/aquarium-qa/AQUA_G3_PUBLISHER_CAUSE_AND_DIFFERENTIATION_20261115.md`。



## 2026-11-15 · 清除强制免责声明但不将观察答复视为真正病因答案
- 新用户反馈指出“还不能仅凭这个现象判断是什么原因”是废话；发现无源症状prompt直接强制第二句写无法判断，fallback亦重复。局部调整模型原任务、无源主答与无信息量的安全结论门禁。新负例先RED后PASS，G3 31/31与API类型PASS；源不足时仅产出partial观察，不虚构诊断。
- 真Qwen陌生侧翻问13.48秒最终仍未给有效病因解释：**改口头禅≠完成知识检索/解释能力**；唯一G3与Production状态仍BLOCKED。GitHub/部署/生产数据库未变动。



## 2026-11-15 · Aqua问答语言、审后信息保留和可执行性
- 按真实症状截图调查 `AQUA_UNVERIFIED_SYMPTOM_PROMPT`、`evaluateSinglepassSourceGap`、`CareAnswerView`、`CareQaPanel` 的连续损失，改为新手口语、现象优先、USER已确认事实、只读具体观察；模型没原文时不再逼它硬凑氨氮/神经等病因，完整判定与急症安全仍保留。真实3136 React侧翻鱼首答+history2可见且顺序符合“直接回答→现在先看什么→额外情况”；首轮机评REVIEW、第二轮PASS（10.9s/11.4s）。
- `document-first-runtime`先翻译出版社原文成日常中文再受四轴审核；`document-first-shadow`新增问答价值信息增量门禁与英文can/may不可中文升级成通常/大多数门禁（新受控失败→通过）。真Qwen两种跨域问最终2/2机器PASS，原文正面解释保留且无来源不得造证据；API + G3统一30/30 PASS，未改变默认3135/生产。
- 残留: 34内部Care/306段只是检索上下文，publisher可信短引约12条，19 HOLD，科研信任/陌生首答/首轮UX/性能仍G3 BLOCKED、M0 FAILED、Production BLOCKED。报告`evals/aquarium-qa/AQUA_G3_HUMAN_READABLE_ANSWER_20261115.md`。无Git commit/push/deploy/Production写入。



## 2026-11-15 · G3原子句保留与陌生问答通用纠偏
- 文档优先审核不再因同一Qwen主张末尾夹带无源诊断而抛弃已独立成句的有据解释；拆句后每个子句仍受完整四轴、原文逐字匹配、风险许可门禁。新RED→GREEN端到端受控验收1保留/1拒绝；真实Qwen红队1保留/3拒绝。
- 修“是否能证明个体结论”误判为多来源区分意图；危险/离题观察被拒时仅从USER报告提取只读观察；未证结论由真实用户问句直接否定，不写物种特例。两新题真实Qwen 2/2机器PASS（3调用/题）；3136 React history0→2机器2/2 PASS但约21/31秒，开发WebSocket/代理告警未作全站结论；统一26/26回归、类型PASS。
- 保留34篇Care、306段内部知识与12条已核英文publisher短引/19条HOLD的权限边界，完整外部publisher文档及跨域稳定性仍阻断G3/M0/Production。无Git推送/部署/DB写入。具体证据见`evals/aquarium-qa/AQUA_G3_REAL_GUIDE_DOC_FIRST_FOUR_AXIS_BLIND_AND_REPAIR_20261115.md`。



## 2026-11-15 · G3真实知识段落、真React/Qwen拒错恢复局部验收
- 本地真实34篇Care内容形成306个可核验source位置段落；仅12条publisher短引可科学引用，19条HOLD不放权。文档优先RAG实际typed-runner+3136 React双轮问答均机器质量PASS；另Qwen中英反向因果红队1保留/3拒绝，原有拒错后全部删除的失败通过二次Writer修复有具体review理由可复核。
- 新水草盲题PASS；气泵首次FAIL、独立复跑PASS（首轮混合主张被拒，二轮保留正确外部振动解释），不能视为稳定。新增正反测试入G3 Smoke，24/24 PASS；完整原始外站文献、未知题成功率、性能/科学评审仍BLOCKED。未提交/推送/部署/Production/DB。报告`evals/aquarium-qa/AQUA_G3_REAL_GUIDE_DOC_FIRST_FOUR_AXIS_BLIND_AND_REPAIR_20261115.md`。

## 2026-11-14 · Aqua G3跨语言来源与真实history2条件主张定点修复
- `scripts/aqua-rag-m0-claim-disposition.ts`显示已注册原文适用条件而不授权个体诊断，修正文档parser误吞“来源适用条件”的UI可见性；在可信cause→effect与同源观察下，区分Qwen历史条件可能性和已证源一般事实，拒绝倒因果、电机短路/鱼病及确诊。
- `scripts/aqua-rag-m0-dynamic-grounded-writer.ts`及`scripts/aqua-rag-m0-typed-runner.ts`仅透传已知来源观测词用于USER相关性（不授源许可）；新两项离线源条件/历史负例加入原统一Smoke，18/18PASS。
- 真实3136五题**2/5机器内容PASS**，气泵history2从只有宽泛知识提升到可信来源+独立条件解释（history2/模型2/质量PASS）；首问focus review、绿水/水草无源机理被拦无有效回答；G3/M0/Production仍BLOCKED。报告`evals/aquarium-qa/AQUA_G3_BILINGUAL_PUBLISHER_SCOPE_HISTORY2_REAL_QA_20261114.md`。无Git提交推送/部署/3135切换。


## 2026-11-14 · Aqua G3跨语言原子/安全操作与真实history2修复
- `scripts/aqua-rag-m0-claim-disposition.ts`分开保留同一quote中经过独立验证的通用原子和拒绝未支持行为，允许同一出版社不同事实均引用；能否以普遍规律证明个体状态时回答证据边界。`scripts/aqua-rag-m0-dynamic-grounded-writer.ts`给nextCheck增加USER或已核scope的约束；`scripts/aqua-rag-m0-checked-general-facts.ts`跨轮USER话题两个独立锚点后继承并重新核对来源；无源`singlepass-source-gap.ts`及`causal-claim-review.ts`拒绝变相要求用户物理操作和推测原因后肯定的无来源后果。
- 两条新增独立离线安全/来源测试接入现有`audit-workspace-entrypoints.mjs --smoke rag-g3`，16/16 PASS。真3136五题重测2/5机器内容PASS；真实直接Qwen气泵history2恢复JBL引用但答案内容不完整，G3仍BLOCKED。报告`evals/aquarium-qa/AQUA_G3_CROSS_LANGUAGE_ATOMIC_SCOPE_SAFE_FOLLOWUP_REAL_QA_20261114.md`。无Git提交/推送、Production/DB/3135变更。


## 2026-11-14 · Aqua非G3旧脚本B3：严格无重复证据，11项保留
- 对B2余下978项按完整源码、仅规范化输出结果JSON/MD目标的SHA扫描，0组符合逻辑完全相同的重复脚本；再对11个接近案例逐项审测试内容与职责，全部HOLD（含繁殖原3题vs重测2题）。无源码删除/归档、无RAG问答逻辑改动；本批新增单份机器审计`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH3_AUDIT_20261114.json`。B1-B3累计核对37项、可逆退役5项、剩967项未审计。
- 实际G3产品问题未改变：跨领域气泵与鱼群夜间行为的真实内容QA仍FAIL，后续产品工作优先于无明确重复证据的文件扫描。


## 2026-11-14 · Aqua非G3脚本B2：仅输出JSON差异的三个重跑入口可逆退出
- 从B1余下985项中核对7项，3个已证等价的旧Qwen重跑入口原始tar+SHA归档并从scripts移除；保留2原脚本、原历史结果及2个因不同题目而HOLD的`source-gap-unseen`版本。唯一Archive Manifest编号`aqua-archive-2026-11-14-004`；机器证据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_AUDIT_20261114.json`，报告`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_RETIREMENT_20261114.md`。累计26项核对、5项退役、978项未逐项核对。
- 无Git reset/clean/commit/push、无worktree改动/数据库/发布，不改G3问答；M0/G3继续BLOCKED。


## 2026-11-14 · Aqua非G3旧脚本B1小范围可逆退役
- 对旧1,004个非当前G3依赖脚本中19个进行真调用与唯一证据复核；两个Qwen历史retest b/c脚本仅报告路径不同，原始tar SHA/双源SHA/报告SHA均通过，移除这两个untracked旧执行路径；保留原脚本、全部历史报告、剩余16项HOLD。归档登记`docs/archive/manifest.json`，证据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_AUDIT_20261114.json`及`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_RETIREMENT_20261114.md`。
- 删除前后既有G3统一Smoke14/14PASS；不触及主线G3代码、API/UI、Git worktree或Production。G3仍BLOCKED，无commit/push/部署。


## 2026-11-14 · Aqua G3工程主线收敛、依赖归属与垃圾候选边界
- 将当前G3必要14项回归放进原`scripts/audit-workspace-entrypoints.mjs`统一离线Smoke，并修复缺扩展名TS导入被误标无消费者的问题；增加重复可运行的三个G3入口静态依赖闭包统计。实际G3 Smoke 14/14PASS。
- 为原2574条Git工作区变更生成机器归属JSON：406活跃源/依赖文件中208条有修改，其他测试/评测/图审/生成文件按真实消费者分桶HOLD；87组重复字节文件（81张受保护图片候选）均不删除，两个worktree不动。数据`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_MANIFEST_20261114.json`，说明`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_20261114.md`。
- 无Git commit/push/clean/reset/prune、无UI/Production/DB/正式3135切换。M0/G3仍BLOCKED。


## 2026-11-14 · Aqua G3独立三层主张分权+真实跨域复验
- 新`scripts/aqua-rag-m0-claim-disposition.ts`、`scripts/test-aqua-m0-g3-three-role-disposition-20261114.ts`，将publisher一般来源、可信条件支持的Qwen动态可能解释、不可信个体结论拆开分权；`scripts/aqua-rag-m0-typed-runner.ts`接入最终门禁，禁止旧审核复活未经授权个体主张；引用事实只来自固定原子范围，防Aqueon“聚集”假阳性。
- 3136真实过滤桶2/2、米虾2/2机器内容PASS，跨域气泵/鱼群0/2FAIL，14项回归+API+治理PASS；G3/M0/Production BLOCKED，不切3135、不commit/push/deploy/DB。证据`evals/aquarium-qa/AQUA_20261114_G3_THREE_LEVEL_ATOMIC_CLAIM_DISPOSITION_REAL_QA.md`。


## 2026-11-14 · Aqua G3 publisher cause角色定点修复/跨域实测
- `scripts/aqua-rag-m0-dynamic-grounded-writer.ts`仅针对有独立原始source因果证明的误标observation主张，纠正review前类型并验证原文原因→结果范围；`scripts/aqua-rag-m0-atomic-entailment.ts`允许经独立审核的一般性publisher因果和剔除非必要未核USER引言，不删除必要条件/否定/个体判断。
- 新两项先RED再GREEN回归，13项相关回归+check:api+治理PASS。但过滤桶真实3136首答内容FAIL（0/2、第二轮跳过），不关G3。报告`evals/aquarium-qa/AQUA_20261114_G3_SOURCE_CAUSAL_ROLE_AND_FILTER_HISTORY2_QA.md`。未commit/push/deploy/DB/3135/Production。


## 2026-11-14 · Aqua G3连续追问事实归属及完整回答定点修复
- `scripts/aqua-rag-m0-user-observation-provenance.ts` 新增逐USER消息核验和当轮原话展示；`scripts/aqua-rag-m0-atomic-entailment.ts` 将USER观察与source片段分权，禁止审核模型通过宽松重合词捏造未报告症状；`scripts/aqua-rag-m0-dynamic-grounded-writer.ts` 仅与真实SOURCE答案并行展示无[S#] USER补充，且不靠原话绕过来源焦点；`scripts/aqua-rag-m0-typed-runner.ts` 传递双方权限；新增真实性负例测试。
- 实际3136米虾2/2内容PASS、过滤器异域history2 FAIL；10项回归、check:api、治理PASS。G3/M0/Production仍BLOCKED，无Git commit/push/deploy或3135/DB变更。报告：`evals/aquarium-qa/AQUA_20261114_G3_USER_PROVENANCE_HISTORY2_REAL_ACCEPTANCE.md`。


## 2026-11-14 · G3真实RAG+history2恢复：双轮可见，内容FAIL
- 修复：可选实体建议不再整段删除可信正文；单原子来源候选召回；Qwen原文安全子句投影后仍严格独立审核；消除虚构时间范围及残句；真history2历史下的焦点误拒、短可信事实过长门禁。没有新增预制回答/生成提示词/UI/部署。
- 真3136新米虾双轮：首答带PFK引用及内容合格，追问请求history=2、页面可见且有引用，但回答重复旧来源而未应用本轮USER补充，内容FAIL；整体exit1。8项回归及check:api PASS，G3/M0/Production BLOCKED。详细报告：`evals/aquarium-qa/AQUA_20261114_G3_REAL_RAG_CHAIN_RECOVERY_AND_HISTORY2_QA.md`。
- 仅本地脏工作树，未commit/push/deploy/Production/DB，3135未切。下一步先修USER/source双事实权属与动态追问质量，不再持续审计旧知识。


## 2026-11-14 · Aqua G3剩余23条知识原子审计落地：17有限事实/6HOLD
- 新`scripts/aqua-rag-m0-remaining-23-atomic-audit.ts`和覆盖性负例测试，逐原文确认23/23条对象、条件、关系和个体结论边界，冻结sourceId、URL、publisher、HTML SHA、quote；17项有限准入、6项HOLD。
- 严格来源解析器认可仅限受审原子；动态证据只供应已核中性事实，保留HOLD不得伪造原文或混入行动结论。未新增生成提示词/答案模板/UI/性能。
- 该审计批次可验收，G3端到端仍因真实内容0/4、history2缺失阻断。报告`evals/aquarium-qa/AQUA_20261114_G3_REMAINING_23_ATOMIC_FACT_AUDIT.md`。未commit/push/deploy/改Production/DB/清理工作区。


## 2026-11-14 · Aqua G3原子事实来源权限核验独立审查
- 改动：`scripts/aqua-rag-m0-source-cause-ranker.ts`原文身份/HTML SHA/原子因果片段校验、关系类型区分、Aqueon跨引文事实拆分；`scripts/aqua-rag-m0-atomic-entailment.ts`同源前提见证、因果反向/多余个体结论保护；`scripts/aqua-rag-m0-typed-runner.ts`严审启用，带原网页SHA的动态证据。未改生成提示词或新增用户回答。
- 证据：7项相关回归PASS，真实Qwen原子正反5/5，check:api PASS；公开事实31条严格登记8条，其余23条未能按同一标准证明。之前3136用户新题0/4仍成立，G3/M0/Production BLOCKED。
- 无commit/push/deploy、正式3135/Production/DB改动；保留现有脏工作区。记录：`evals/aquarium-qa/AQUA_20261114_G3_ATOM_FOUR_AXIS_SOURCE_AUDIT.md`。


## 2026-11-14 · Aqua G3来源原子命题审核真实实现，未达到产品质量验收
- 新`scripts/aqua-rag-m0-atomic-entailment.ts`、现有dynamic writer/typed runner、真实React测试入口：逐子句核对原英文publisher quote、已核中性中文事实、主语条件和因果/观察权限，保留原事实但不能升级到个体健康；Qwen仍动态组织用户答复，无新的每物种预制文本。
- 实证：12项本地回归PASS，check:api本轮exit0（未编辑曾报错模块），G3链审计PASS仅治理；全新3136四题实际内容0/4、追问未执行，JBL正确因果误拒和Aqueon事实ID错配说明二次Qwen/词距不是可靠蕴含审核，G3/M0/Production继续BLOCKED。报告`evals/aquarium-qa/AQUA_20261114_G3_ATOMIC_CLAIM_ENTAILMENT_REAL_HOLDOUT_FAIL.md`。
- 3135未切，P2P3未启；未commit/push/deploy/改Production/DB或清理既有大量脏文件。下一项由Product评估真实独立NLI三分审核与通用召回，不再增长关键词黑名单/固定中文答案。


## 2026-11-14 · WebCodex G3：真动态source语义审核、schema与通用证据权限修复
- Qwen有来源问答改用Ollama JSON Schema约束事实ID和observation/cause声明，避免生成“observable”等无效结构；新增英文quote+已核中文scope的独立语义复核，但实机证明第二次Qwen会把无源健康保证误判supported，绝不可当科学核验。
- 程序级通用观察类事实→附加条件结论禁令，RED→GREEN；复现并修好省略式“为什么会这样”假阴性，提升“怎么看这种表现”的实际解释门禁，不增加预制答案/鱼种专用分支。10项本地回归PASS；真实3136新题4执行3显示1内容合格、exit1，原始证据`evals/aquarium-qa/AQUA_20261114_G3_BILINGUAL_SOURCE_SCOPE_AND_REAL_QA.md`。
- G3 BLOCKED/M0 FAILED/Production BLOCKED/P2P3 NOT_STARTED，3135本轮未切换；check:api还有既有未编辑文件两项TS错误。本轮无commit/push/deploy/Production/DB/Clash更改，保留全量未提交文件。


## 2026-11-14 · Aqua G3普通低风险有来源回答转为Qwen真生成（QA未通过）
- 新`scripts/aqua-rag-m0-dynamic-grounded-writer.ts`及typed-runner Qwen原文+USER历史/独立主张审核通道；停止把预写statementZh直接交给模型及普通有来源回答静态拼接，history2在新链也Qwen1次，安全拒绝不静态兜底。旧高风险/历史实现冻结保留。
- 新真实React 3136 Qwen 5/5调用、用户可见4/5、内容3/5且exit1；鱼类原文自然转述被独立审核拒、虾解释浅、植物无可核专业原因。M0 FAILED/G3 BLOCKED/Production BLOCKED，P2/P3未启动，3135未切换。证据`evals/aquarium-qa/AQUA_20261114_G3_DYNAMIC_QWEN_NO_PRESET_REFACTOR_REAL_QA.md`，无commit/push/deploy或Production/DB变更。


## 2026-11-14 · WebCodex Aqua G3 真正来源恢复和句级审核实修（新题仍4/5）
- Aqueon官方鱼休息原站完整HTML/SHA、两个通用atomic fact和原始因果quote加入既有检索；JBL泵噪声可见词域、PFK米虾换完壳表达泛化召回；G3混合安全/危险原稿中已审安全首句保留RED→GREEN，跨域/伪引用/危险操作负例PASS。
- 旧五题3136真实React+Qwen 5/5，但另套全新5题/真实history2仅4/5且exit1，水草旧叶褐化因缺原文仍partial。原站水草网页TLS timeout，本轮没有伪造证据/改安全门禁；G3/M0/Production BLOCKED，3135未切换。报告`evals/aquarium-qa/AQUA_20261114_G3_REAL_SOURCE_RETRIEVAL_AND_NEW_HOLDOUT.md`，无push/commit/部署/DB改变。


## 2026-11-14 · WebCodex G3真实ACP Run+本地QA+Controller回执闭环（编码仍阻断）
- 已建Product 9字段执行合同，实调Codex ACP并观察额度错误`prompt_error`；不可冒充工程完成。新增G3执行证据桥及负例测试，真实3135 5道已核来源+history2通过、G3单测和合同审计PASS，Controller合并裁决`BLOCKED_ENGINEERING_AGENT`。不复制或变更G3唯一active chain、不清历史保护锁。
- G3内容及无人值守工程仍未过；记录`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_ACP_REAL_EXECUTION_QA_CONTROLLER.md`，无git commit/push/deploy、无线上/DB变更。


## 2026-11-14 · WebCodex恢复G3受控四角色交接技术验证
- 基于唯一active chain新增`scripts/aqua-rag-g3-role-handoff.mjs`及负例单测，实际只读完成Product→Engineering诊断→QA治理/回归→Controller阻断返Product。保留旧Runner历史SHA/停止/尝试记录，不刷新7项失配指纹；交接技术canary PASS，但G3真正回答质量/3135新题未验、M0 FAILED/Production BLOCKED。
- `evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_FOUR_ROLE_HANDOFF_CANARY.md`为完整证据；无自动编码Agent/持续调度、无push/deploy/线上DB变更。


## 2026-11-14 · RDC G3后审核解释保留/最终质量判定
- 源外原整段错误放行无证机制与有用后段的问题，按独立句子审查，禁止专业因果和依赖已拒前句的指代，保留低风险可能性；RED→GREEN。纠正「如果该行为是否...」病句。
- 真实3135发现植物问「有哪些原因」被fact分类后虽原投影partial仍QA PASS；增加独立用户因果意图终审和partial传递，使后端FAIL+页面提示未完成。13xx分钟前的旧通过不视为新成功；真实新椒草问答仍一个笼统可能性需继续修；旧5题来源问答回归PASS，G3仍阻断。报告 evals/aquarium-qa/AQUA_20261114_G3_RDC_POSTREVIEW_SAFE_EXPLANATION_AND_FINAL_QA.md，无远程改动。


## 2026-11-14 · G3定点恢复独立安全解释句，但真实5题仍4/5
- `aqua-rag-m0-three-scope.ts`：在首句专业机理拒绝后，允许独立审核通过且完整贴题的后续一条安全条件句保留；指代续句/偏题/操作权限不放行。修复前RED后GREEN，新旧单元测试PASS。
- 真3136 React+Qwen另组5题内容4/5、鱼群傍晚聚草依旧partial且QA fail，水草缺可信因果原文；G3/P1未升级、P2P3未启。源码只在本地工作树，未更新3135/Production/GitHub/DB/UI。报告 `evals/aquarium-qa/AQUA_20261114_G3_SAFE_SENTENCE_PRESERVATION_AND_REAL3136.md`。

## 2026-11-13 · RDC G3批量因果证据进入真实问答，5个已知新任务3135完成、独立跨域仍FAIL
- 新增批量离线出版方原文关系审核与来源台账：17专题/23候选，4受限条件原因核对、19HOLD、16动作HOLD；改动RAG source-first检索/原子来源输出，避免以标题冒充可信原因或重复生成，未放松病原专业确诊/药物和设备动作许可。
- 定点修复否定白点的误召回、夹鳍最终答复未覆盖完整观察焦点、鱼鳍发红确认未扩大history2未沿用用户新事实：真实3135 SSE 5项完答、引用可点、JS0、最终QA均PASS；冻结源问答5项也PASS。
- 另一组跨水质/植物/鱼行为/虾五题只有4/5，水草无可信原文且慢、鱼行为审核后不完整，G3/P1/M0不升级。报告 evals/aquarium-qa/AQUA_20261113_G3_RDC_BATCH_CAUSAL_AUDIT_VISIBLE_QA.md。本地只重启3135，未部署/推GitHub/改DB/VPN/UI。


## 2026-11-13 · RDC 接管后的Aqua本地工程事实
- 创建真实离线专业问题导入器及 17条/16HOLD 数据、跨中英主题候选检索，并接入原RAG canonical Care+Qwen pending topics。候选原因/药物没有提升事实/操作权限；线上、GitHub、UI均未动。
- 真实3135证据首度发现白水错引绿水、没有白点却引用白点病；新增通用水色与原文观察条件一致性和用户肯定/否定症状检索门禁，RED→GREEN、真实浏览器局部改善。无源回答偶发空结果及追问过慢仍未解决，详细报告：evals/aquarium-qa/AQUA_G3_RDC_BATCH_GUIDE_REAL3135_20261113.md。唯一阶段合同保持G3 BLOCKED。


## 2026-11-13 · Product路线纠偏：专业水族完整故障指南批量索引而非逐题找因果短引
- 公开核实JBL Online Hospital、Tetra疾病症状/原因/处理专栏、Aqueon水质问题诊断、Aquarium Co-Op FAQs、Tropica水草指南以及Merck兽医疾病资料可以作为成批已有来源，非某条鱼一个固定问答；网站作者的具体药物/操作建议不自动授予用户操作权限或商业全文再版许可。
- 本地当前`scripts/aqua-rag-m0-build-trusted-symptom-index.py`用治疗/药物/换水等词直接过滤整句，只留下可见症状短引；实际目标`AQUA_TRUSTED_SYMPTOM_ORIGINAL_QUOTE_INDEX.json`缺失，说明批量完整问题指南并未实际进入RAG。Product明确下一阶段先在原有canonical Care主线恢复问题→条件性原因→如何区分→可用观察→行动候选HOLD的一体化离线批量索引，再接正式3135用户RAG、跨主题与history2验收。保留G3/P1阻断，未声称已实现、未改Production/GitHub/DB/UI。


## 2026-11-13 · G3真正原文因果支持与3135历史复用修复，未升级P1
- 在原有来源ID/URL/HTML及片段SHA+因果/应用范围独立核对上登记 **Buce Plant原始AMP完整HTML** 水草新入缸融叶候选原因与 **JBL原厂完整HTML** 隔膜式气泵振动移动碰外物产生噪音：候选解释严格带条件、不能认为当前缸已经确诊，也不授权拆机或换水。新可见/因果两条相同观察条件在数据投影上去重一次点击选项，RED→GREEN。
- `aqua-rag-m0-typed-runner.ts` 增加真实用户历史同题且重新核对原文源强、禁危险/跨话题的0Qwen追问快路，解决3135复现的意图19秒+第二请求42秒超时；3135重载后真实浏览器过滤桶第二轮history2约0.07秒/引文不丢，五项真网页答复通过；单元负例跨域/操作不继承。旧有五题3136内容QA5/5，但另组独立五题鱼行为偏题、铁皇冠缺下一步仍FAIL；G3/P1/M0维持阻断，报告`evals/aquarium-qa/AQUA_20261113_G3_ORIGINAL_CAUSAL_SUPPORT_AND_3135_FOLLOWUP_REPAIR.md`。无远程发布。


## 2026-11-13 · G3原文来源ID/URL/HTML-SHA与因果关系重排序—真实验收不达标
- 原因登记原仅凭英文quote+64位网页Hash格式误允许假URL、假来源ID、假HTML-SHA甚至假publisher引用；新增对已有三因果摘录/一植物可见摘录的四重来源身份固定校验及正反RED→GREEN，不以词重合或模型标签证明因果。主观察3个双字锚点新召回候选，纠正米虾相关来源遗漏（Aqueon），无孤立用户语境不继承模糊源。新增一般物理过程关系核验要求，拒绝「气流经过管路形成涡流震动」无证机制；原权限独立。
- 新真实3136 React五题仅3/5完整QA PASS；水草缺成因原文、设备无可核专业机制，均阻断。3135真实过滤桶首答来源可用，但history2追问意图19.15秒+二次模型42.54秒失败，网页62秒未完成，日志给出第一处执行耗时；G3/P1/M0未通过、P2/P3未开始。报告`evals/aquarium-qa/AQUA_20261113_G3_CAUSE_ORIGINAL_SUPPORT_RERANK_REAL_REACT.md`。无线上发布。


## 2026-11-13 · Aqua主线+旧前端复制仓库的安全磁盘清理
- 主线`dist/`已确认Git忽略、零跟踪文件、2570可从源码再生成文件、当前3135无open fd；删除输出释放241,132 KiB≈235.5 MiB，主项目2.0G→1.8G。另扫描发现旧独立`Documents/New project/aquaguide_frontend`1.2G、其有效SEO工作树256M；不删除代码或工作树。旧仓库闲置且Git忽略的`.vercel/output/`（2026-08-09本地Vercel预构建）单独释放240,696 KiB≈235.1 MiB，旧仓库现在998M，原Vercel项目配置/秘密文件保留；若需旧仓库--prebuilt发布，必须重新构建。
- 合计相邻磁盘读数释放481,828 KiB≈470.5 MiB；只修剪一个目标目录早已消失的悬空Git工作树登记。保留两份Git历史/全部未提交源码、public图片、evals、知识库、node_modules与实际存在的SEO关联工作树，3135 HTTP200，RAG阶段状态不变，无线上修改。


## 2026-11-13 · 借鉴开源工作流分层的真实3135局部交付，G3仍BLOCKED
- 直接保留`projectSymptomObservation`中已通过独立低风险审核的条件性原因（以前统一替换成「待核实体表表现」）；真实简洁UI前置最多3条排查方向和2条仅第一轮可点的观察选项，第二轮不会重开系统问答；无源长结论余句折叠，有来源不裁引用。误把内部提示「不要再问选择题」拆成独立用户问题导致的QA假FAIL已修为自然追问。
- 局部3135实际双分支手机React exit0，来源冻结三题3/3 PASS，build:web PASS，UI首屏下个动作y628、紧急信号y697（原y740/809）。当前3135 Node已受控reload新源码PID14479。
- 新跨域五题仍不完整，检出未测具体微环境溶氧的科学假PASS，以及伪只读「比较不同气泵功率」的实体动作误放，通用规则独立审查RED→GREEN；严格跨域质量FAIL未关闭，科学签核/P2/P3/Production仍BLOCKED。报告`evals/aquarium-qa/AQUA_20261113_OPEN_SOURCE_PATTERN_LOCAL_3135_G3_PROOF.md`。


## 2026-11-13 · Aqua真正3135手机预览的隐含意图及答案层级修复
- 根因：`CareQaPanel`简洁模式遗漏本机3135，直接导致该端口使用旧「智能急诊处方」绿色大卡/虚构已匹配救治方案；已仅针对本地3135启用已有简洁版，按直接回答→下一步→及时求助→可选条件组织，parser正确识别`优先级`，来源限制重复展示收敛；不改其他UI/Production。
- 点选RED：模型给出的环境变化/受惊假设变成「我观察到」按钮，污染已确认USER事实；现仅提供能否自主翻正可观察区别。恢复型反馈原本离开症状任务而走多模型循环，现基于真实上一轮USER症状留在源/权限独立审查，并区分持续失衡和已恢复。真实同一3135 React手机两套不同选择的完整2轮交互都exit0、应用JS错误0，来源与危险实体操作权限不扩大。报告`evals/aquarium-qa/AQUA_20261113_3135_INTENT_FIRST_SCREEN_AND_CONFIRMATION.md`。保留全域G3/P1/M0失败、科学机制签核缺失，未发布/未推GitHub。


## 2026-11-13 · 改正旧预览和隔离测试错位：3135真正重载/验收
- 新证据：3135本机LaunchAgent自11/12 22:13启动，11/13修复后仍用旧Node模块；真实POST「鱼翻肚皮」原答`no_useful_next_step` QA FAIL。精确核对当前用户服务标识、工作目录及端口，仅重启`com.chuchu.aqua-rag-local-3135`（PID41672→98645），新实答QA PASS，未动3133/Production。
- 独立脚本在同一个3135 React实际输入首答及已确认持续无法翻正追问，history0→2，2/2 HTTP200并正确渲染；Chromium因已消费fetch流不能用Network.getResponseBody取SSE全文，改用DOM真结果+独立真实接口质量门禁，两侧证据区分；Vite开发WS提示不是应用JS错误。报告`evals/aquarium-qa/AQUA_LIVE_3135_POST_RELOAD_REAL_BROWSER_20261113.md`。全域G3/P1/M0仍阻断、P2/P3未开始。


## 2026-11-13 · 用户截图第10轮临床姿态错误→真实网页局部修复
- 真临床输入「鱼翻肚皮」原G3意图检索误识别（高风险但未作为姿态症状），Qwen源缺超时退回不相关体表通用模板；新症状类别路由，审查只接受USER正面证实的伴随症状，不让旧AI文本自行生出「白点」。
- **独立操作意图假阳性**：`补充：这条鱼`→`livestock_change`导致混养限制回复、4次Qwen。缩窄为明确加鱼请求或可计数补鱼数量，药物/设备权限保持。异常持续无法自行翻正时直接承认事实，突出呼吸与及时求助，不再问是否短暂。
- 真实隔离3136 React含截图首答/有效两轮/新侧翻/来源尾鳍 4/4机器质量PASS，Qwen[1,1,1,0]、0应用JS错误；来源冻结真实React3/3 PASS。证据`evals/aquarium-qa/AQUA_20261113_G3_SCREENSHOT_POSTURE_REAL_REACT_REPAIR.md`；正式3135/用户浏览器未修改，G3/P1/M0仍失败，P2/P3未启。


## 2026-11-13 · 无直接来源问答审核局部重构（P1仍未完成）
- RED→GREEN：三条独立低强度解释被词数累加过度拒绝；仅放行明确未核、单句短并列、无中间专业机制的一般解释。新增最终可见回答独立反审；机器内容QA与专家科学来源证明分账，不能靠模型自称常识；未测局部溶氧比较和伪来源仍拒。
- 修复“鱼缸”被当作鱼类症状导致水生植物误出鱼病建议；强化“切断设备电源并拆机”实体操作禁令。已通过有源检索与真实多轮路径不改。
- 实际新双轮鱼类追问原3次模型调用（判域+扩词误召回无关照明原文+无源生成）→ 基于真实上一轮用户语境且低风险的确定性任务路由、严格禁止继承模型凭空来源，真实一轮Qwen/问答QA PASS。
- 全新3136 React五题5/5有回复、4/5机器QA PASS、Qwen每题1次，气泡石无源专业机制被安全阻止但答不出有依据的原因仍QA REVIEW，因此G3 BLOCKED/P1 FAIL/M0 FAILED；原可信来源三题真React再次3/3 PASS。报告`evals/aquarium-qa/AQUA_20261113_G3_SOURCEFREE_REVIEWER_REAL_REACT_5GATE_REPORT.md`，未修改正式3135/Production/GitHub/DB。


## 2026-11-13 · 可信知识召回与真实追问恢复，P1仍因无来源因果失败
- 原文有事实却因0.35词汇相似门禁误拒（绿膜0.308、脱壳虾0.188）改为独立可见现象锚点匹配；保留错误主题负例，不改科学/物理操作权限。
- 新的用户“补充”恢复上一轮真实水族主题和独立来源，唯一可见分支确认后仅引用匹配资料、不重复让用户选；允许有依据的转述词汇通过质量焦点门禁，同时阻止只复制问句、错主题案例误判。
- 新的本地3136 React五任务5/5有回答，3/5真实机器完整QA PASS（含有效追问），铁皇冠老叶、宝莲灯鱼无来源解释仍review/fail；G3 BLOCKED/P1 FAIL/M0 FAILED/Production BLOCKED。修复浏览器测试不存在alert时多等30秒的统计错误。不动3135/GitHub/DB/Production，详情`evals/aquarium-qa/AQUA_20261113_G3_SOURCE_RECALL_FOLLOWUP_REAL_REACT_REPAIR.md`。


## 2026-11-13 — 主张→证据→展示第一批局部闭环
- 用旧8字锚点实证复现来源因果夹带，新增原子陈述完整范围审核，连接来源自然Writer与多义务Writer，坏候选拒绝不重试模型；来源自然改写之后再次复核用户实际完整文本。
- 正反用例与模拟Runner单次生成/回退集成PASS。真实跨语言科学语义核验、无源复杂机制与普通有用解释、全新React P1均未通过；G3/M0/Production继续BLOCKED。合同与证据：`evals/aquarium-qa/AQUA_20261113_G3_CLAIM_EVIDENCE_DISPLAY_CONTRACT_AND_LOCAL_FIX.md`。正式3135/Production/GitHub/DB/Clash未改。
- 复核第二处假引用：模型多声明的相似来源B却不支持正文句子，旧多义务Writer错误输出[S2]；现按真正支持各原子句的Fact ID重新生成引用，RED→GREEN。
- 无源全拒时丢失逐条`requires_verified_source`记录，保留审核轨迹RED→GREEN；真实3136 React/Ollama繁殖题复测两次HTTP200/2来源/机器质量PASS，但来源自然精简两次拒绝，回退长篇已核事实。G3/P1不解锁，不改正式3135或Production。


## 2026-11-13 — 独立因果审核补丁后真React失败，转Product RETHINK
- 实际四首答HTTP200/各1Qwen，3题因无安全解释而无答，孔雀鱼回答仍误放未核假孕等生理状态、内容QA review。追问因父答无效未运行；严格测试exit1，单元/治理回归PASS不能冒充产品验收。
- 同类问题已两轮真实失败，按规定切Product，下一阶段先设计逐主张独立原文/因果支持核验及无来源有用普通解释的许可边界。报告`evals/aquarium-qa/AQUA_20261113_G3_POST_SENTENCE_PATCH_REACT_RETHINK.md`；未动正式3135、GitHub、Production、DB、Clash。


## 2026-11-13 — G3独立因果主张与逐句事实准入（真实P1继续BLOCKED）

- 真实Qwen跨题暴露“可能”掩护后续无核确定机制、孔雀鱼额外出现用户未报告的“行为异常”、以观察名义移除刺激。实现不靠鱼种关键词的新主张准入和逐句筛选；无源复杂因果先要求可信原文、低强度假设明确未核、实体操作继续独立否决。附通用回归及一次模型trace。
- 真React四次首答HTTP200/一Qwen，气泵被拒，另外三题有内容但QA都review，追问因首答失败未执行；句级最后改动仅回放回归通过、尚未重新真实整套验收，因此G3/M0不解锁，P2/P3仍不做。报告`evals/aquarium-qa/AQUA_20261113_G3_INDEPENDENT_CAUSAL_CLAIM_AUTHORITY.md`。未改正式3135、Production/GitHub/DB/系统代理。

## 2026-11-13 — G3三层一次Qwen动态生成：工程局部PASS、真实质量FAIL

- 新增独立`AQUA_M0_THREE_SCOPE_PILOT`：模型一次输出通用解释/条件假设/个体未知六字段；独立旧安全与问题焦点门禁不变，无核引用、专业因果与危险实体操作不得凭模型标签放行。结构/安全回归过审。
- 真React五题5/5 HTTP200、模型调用均1，3/5有文字，设备跟问与繁殖拒绝；“通常非故障”“设备内部机理”“临产/难产”缺可信来源时仍造成review或错误保留。另一次相同水草题被明确审核拒绝，证明输出稳定性尚不过关。P1继续FAIL，P2/P3不启动；没有GitHub/DB/Production写入或重启3135。完整证据`evals/aquarium-qa/AQUA_20261113_G3_THREE_SCOPE_QWEN_REAL_REACT.md`。

## 2026-11-13 — P1四领域真React失败：测试污染纠正 + in-domain重复Qwen免规划定点修复

- 新问题涵盖气泵声音、水榕卷叶、斑马鱼喂食、孔雀鱼繁殖及真实追问。首次发现测试reload保留对话导致history2/4/6及虚假重复模型计数；先修测试隔离、错误结果不可借上一题答案冒充。纠正后题目HTTP200但安全/相关科学质量未过审；无来源“通常非故障”、强因果与生理机制仍是G3阻断。
- 独立发现明确水族问题原先不走免Qwen意图规划快路（错误依赖域外候选`domainCandidate`），最小修正其门禁，保留高风险动作拦截。斑马鱼/孔雀鱼真实新首答各1Qwen，但都未得到合格回复，G3仍BLOCKED。
- 有效多轮因父答未通过而未完成；独立简写气泵/水榕域外路由记G1缺口。报告`evals/aquarium-qa/AQUA_20261113_G3_NOVEL_FOUR_DOMAIN_REAL_REACT_GATES.md`。P2/P3未开展，不推GitHub、DB、Production，不重启3135。

## 2026-11-13 — G3原稿与投影第一处错误找到并定点修复

- 原Qwen真实“水草叶尖透明”已聚焦对象但加入未核原因；原审核过滤后错误保留“通常非病原感染”的旁支并答到其他叶片，明确审核投影是第一个导致**最终答非所问**的工程分歧。修原有无源事实语义规则修饰语漏判、过滤后焦点下降拒绝、source-gap有效JSON不再送旧异构fallback洗稿；绝不追加鱼种/设备按题回答或第二模型调用。
- 合成回放植物/设备RED→GREEN、旧源缺口/风险回归通过；新本机Qwen 1次约12.5秒与独立React 1题实际完成/0伪引/0JS错，但QA`review`不能当科学质量PASS。P1仍FAIL，P2/P3未启动，3135/生产/GitHub/数据库不动。详见 `evals/aquarium-qa/AQUA_20261113_G3_RAW_VS_PROJECTION_FIRST_DIVERGENCE.md`。

## 2026-11-13 — G3问句焦点质量误判修复，真React生成仍被挡

- 独立`aqua-rag-m0-answer-focus.ts` 从用户当前问句提取关键现象并在结论侧查对应证据，排除提问原文复述和来源/下一步填充；将`questionFocusPilot` 接入共享QA，仅隔离本地Preview按环境开关生效。两份真旧答源文QA均旧PASS→新REVIEW/FAIL，通用回归通过。增加单次Qwen生成提示关联核心现象，不新做题目预制答案或第二次模型审核。
- 最新真React异响有实际原因解释但含未核设备机制，19331ms/REVIEW；水草叶尖→整片叶颜色，21122ms/FAIL；后续追问模型错误+浏览器等待超时，新五题仅两题完整显示。下一轮需要用原始模型草稿/按句安全过滤对照定位丢焦点，不提前做P2/P3，正式3135/Production/GitHub不动。证据`evals/aquarium-qa/AQUA_20261113_G3_ANSWER_FOCUS_RED_GREEN_AND_REACT_QA.md`。

## 2026-11-13 — P0三层事实审核已接入，P1陌生真实React五题内容失败（保留拦截）

- 复现不熟悉的问题中“通常非急性病害/非急症”被旧QA标PASS，且过滤桶异响错引滤材堵塞原文、抱卵虾错引一般蜕壳/捕食资料。新增三级事实审核、独立风险/假安慰负例及通用问题焦点→原文词组覆盖的受控门禁，防止错误引用，保留真正命中的旧知识；原本额外Qwen领域规划已在显式水族、非高风险问句省去。没有增加按题预制回答。
- P1真实3136 React五题5/5 HTTP200、每题1Qwen、0应用JS异常、0无依据引用、历史追问history=2，但内容断言FAIL：设备异响/抱卵观察答非所问、鱼类夜间无来源因果需review、植物新叶条件与语义问题；不绕过失败。当前P2 P95及P3正式3000→3135均未做，不部署GitHub/生产/DB，无修改全局Clash。阶段G3 BLOCKED/M0 FAILED/Production BLOCKED。
- 证据与后续唯一阻断：`evals/aquarium-qa/AQUA_20261113_P0_P1_THREE_TIER_UNSEEN_REACT_GATES.md`。

## 2026-11-13 — 用户授权按序推进：可信来源Qwen自然写作与无源安全过滤
- **阶段1真实成功**：针对来源快路不经过Qwen、299字资料拼接，引入单次受控Qwen短写，事实句需与原文锚点匹配；对于“该类群”资料越界成用户具体品系属性的说法不予放行，按登记的事实范围只保留可核来源语句。最新3136真React迷你鹦鹉鱼繁殖答案约126字、3.154秒、2引用、1模型调用；危险操作/乱引负例PASS。
- **阶段2安全修复局部通过**：无源解释不应从水草、水面及设备问题自创寄生虫/病鱼；开关水泵不算只读观察；模型输出的“正常所以不患病”保证一律拦截，尝试保留安全连续两句。旧安全/源缺口回归PASS，但真React鱼躲水草仍QA `review`。
- **阶段3/4**：四题真React4/4 HTTP200、一次Qwen/题、真实追问有历史，但P95、全域事实支持与完整正式3000→3135未关闭。本轮候选仅独立3136试验，不部署Github/Production/DB，不修改全局Clash、不重启3135。父M0 FAILED，Production BLOCKED，G3 BLOCKED。见`evals/aquarium-qa/AQUA_20261113_G3_NATURAL_SOURCE_AND_NO_SOURCE_ROUND.md`。

## 2026-11-13 — G3独立真React四题局部闭环与质量门禁分离
- 用户要求将每轮修复汇总到RAG主链路，保留原G2已在受控SOCKS5h→NCBI XML→单次Qwen逐字提取通过的限定证据。本轮不再扩充网页来源，优先G3。
- 修复既有候选真浏览器测试依赖未运行的3000：独立3136自建Vite+React，4/4真实问答HTTP200；Qwen三题各一次约7.8–8.6秒，已有繁殖源题无需模型但两条来源正确呈现；补充事实传递history=2。预览HMR警告1与应用JS异常0单独记录，不能隐藏QA问题。
- 修复独立3136普通问题误呈急诊卡；源缺口模型不许把未测化学指标写成事实、不得将一般可能性定为“多为/通常是”高频结论；抽取`补充：`用户事实并前置到最终首答。原有source-gap/独立危险操作测试通过，无逐鱼种预制模板，无第二次模型修复。
- **G3仍BLOCKED**：真实常识题仍被质量门禁标review，部分成因未有独立原文；已有繁殖来源答复太深、不经模型自然表达，正式3000→3135未加载候选、科学审核和P95未过。M0 FAILED / Production BLOCKED。详情：`evals/aquarium-qa/AQUA_20261113_G3_ISOLATED_REACT_FOUR_SCENARIOS.md`。

## 2026-11-12 — G2受控真实原文→Qwen闭环局部成功，G3源码优化后仍待正式验收
- NCBI JATS XML经SOCKS5h获取并核验PMCID/许可标记/原XML SHA，真实本地Qwen只提取逐字原句，改后13.352s，1次网络源+1次模型，1/1通过。公网任意网站/论坛未验证，正式用户线上外源实验仍OFF。
- 真实3135普通无源问题先见26.686s且未经核实的深层机制；独立Qwen旧18.856s/2次调用，优化后约7.9–10s/1次有用首答。模型仍有一次9.882s合同失败、部分机制阐述不够通俗，**不能标G3通过**。
- 工程定点修改：宽口径普通意图省掉重复模型规划；本地原文抽取只调用一次Qwen（14s单预算）；无源文本剔除未报告缺失症状、确定机理与假借观察的刮除实体动作，单假设不重复排版；已有引用/危险操作测试继续PASS，未做逐问预制回答。
- 已将证据收敛到唯一G3门禁及 `evals/aquarium-qa/AQUA_20261112_G2_G3_TRUSTED_ORIGINAL_DYNAMIC_ANSWER_ROUND.md`。未重启现有3135、未改Clash全局、无GitHub/DB/Production操作；M0 FAILED、Production BLOCKED。

## 2026-11-12 — 用户将RAG优先级纠正为普通问答模型优先、专业问题按需外证
- 实查当前3135的typed+intent-first通过Ollama `qwen3.5:9b` 运行；命中某些公开来源的0模型调用直接拼装答案；症状在线检索试验OFF。独立3133 LLM-first仍有21.7s无答和48.5s首答的实测缺口。
- **产品治理迁移**：五道门禁中G2改为知识优先/条件外证路由LOCAL_PASS（外站网络FAIL历史保留），当前唯一先验阻断调整为G3普通用户知识召回→Qwen自然首答、上下文及安全；G3仍BLOCKED，M0 FAILED，Production BLOCKED。没有将外站未修复谎报为已完成。
- 普通用户语言须浅显直接；物种详情不堆生僻技术术语。主流养鱼站/社区为真正需要专业外证时的定向候选；社区经验不当科学认证。仅调整主线合同、验收和治理脚本，未修改3135运行配置或发布GitHub/生产。

## 2026-11-12 — G2 下一轮：NCBI官方XML验真修复，公网代理不稳定留为第一阻断
- 真实环境发现多个官方源均解析至198.18 Fake-IP地址，TLS多次握手超时，127.0.0.1:7897代理的临时Node请求有时访问NCBI官方JATS XML并得到230KB/一致SHA，但并不稳定。PMC原站网页易超时，不继续盲目扩大重试。
- G2技术修复只作用于显式clinical_index试验：机器可读全文优先、真实PMCID字段修正、CC BY及正文逐句/原XML SHA验证、网络超时与文章身份/许可证失败区分，未校验来源不再走旧弱hydrate；基础外证与动作安全回归及错文/错许可/超时负例PASS。
- 实际提供器联网最新两次9秒超时/0有效引用，故正式3135在线Pilot保持OFF、G2/M0 FAILED/Production BLOCKED。唯一下一任务改为Product核对Clash Fake-IP/代理转发稳定性，未动系统VPN、GitHub、DB或Production。证据：`evals/aquarium-qa/AQUA_20261112_G2_NCBI_PROXY_PMCID_NETWORK_AUDIT.md`。

## 2026-11-12 — RAG进度统一为一个五步主线指针（只读机器检查）
- 用户授权按单链路持续推进而非补单题。识别root权威文档存在多处历史“唯一P0”，以及旧Runner基线对受保护ACTIVE_STAGE_CONTRACT指纹已失配。没有覆盖、删掉旧证据或重新签名旧Runner。
- 在唯一ACTIVE_STAGE_CONTRACT中登记M0五门禁和G2最早失败、2/2后Product交接、有限通过与证据路径；在CURRENT_STATE/BACKLOG只保存同一指针的镜像与当前工作。新增Node只读治理检查和无证据PASS、权限漂移等负例，正常`--check`PASS只意味着治理结构一致，不意味着RAG实现/验收通过。父M0 FAILED、Production BLOCKED，无GitHub/DB/生产更改。

## 2026-11-12 — Aqua用户端源命中首答由旧观察套话改善至正式React3/3限定质量PASS
- 新增CC BY研究来源事实段落（鱼嘴、竖鳞、红斑对紫斑的区分，严格罗非鱼/鲑鱼作用域），源特征排序和关联只读观察，没有针对单句的预制完整答案。
- QA先复现2/3机器'未覆盖问题'，不降低判据完成RED→GREEN；真实3000三新题861/527/526ms、各2引用、0JS错误、0QA告警；本地重启3135载入。旧6类症状和动作安全回归不变。
- 全域实时外证、原文HTML SHA、版权署名专业审批、动态生成及P95仍BLOCKED；没有GitHub/数据库/生产变更。

## 2026-11-12 — 外证源规划域漂移闭合/原文网络失败留证
- 共享规划器鱼嘴/腹域判RED→GREEN；显式本地Ollama免费检索与2个通用鱼类专业网页导航候选进入原文抓取及逐字审核旧链，无付费默认、无处方许可变动。实时外站两篇均网络错误/0真实引用，来源及自然首答仍FAIL；M0/Production BLOCKED。无GitHub/DB/生产变更。

## 2026-11-12 — 五步链路实测：源命中多轮更新与源外无证时限阻断
- 正式3000原二轮history2仍重播旧条件；通用公开症状source-first结果现在区分本轮用户确认事实与未报告特征，不增加单题疾病模板或实体操作权限。质量门禁曾因下一步抽象REVIEW，调整为具体当前主题后同一门禁PASS。
- 真移动React最新首答/第二轮1011/197ms、2来源/历史2/0JS错误/0质量警告；本地缓存0模型调用，不能当陌生问题外网速度。真Qwen气泡首答出现「数秒内」虚构量化，中文近似时长守卫RED→GREEN，已给用户数值保留。
- grounded-obligation-writer显式Fact类型修复以消除初次TypeScript unknown报错，但全面复核95s超时，不能宣称构建PASS。仍缺外部新源原文SHA/专家/许可、跨主题与P95；3000两条content-bootstrap 503另待审。M0/Production继续BLOCKED，未push/DB/部署。

## 2026-11-12 — 统一鱼体症状来源检索进入真实3135/3000
- 新`scripts/aqua-rag-m0-public-clinical-symptom-retrieval.ts`按可见症状词簇匹配3个公开出版机构短事实段落（无问句模板），typed runner优先召回，来源不足则原路线降级；0额外Qwen，物理动作HOLD不变。
- 真3135红鳍与鳍破损分别2源/1.821s和2源/0.116s、机审PASS；真React3000分别0.677s和0.708s、2个可点引用、出处审核等级可见、0 JS异常，最新Web构建PASS11.83s。
- 证据级别仍为公开页面文字对照；Mac原HTML网络抓取反复超时，索引生成器FAIL CLOSED保留原始状态，不能冒充网站HTML SHA验收或专家签核；新风险负例“增氧设备关闭后观察”被源外通用审查过滤。生产/DB/GitHub未修改，整体M0 FAILED。

## 2026-11-12 — Aqua截图白点P0由无证推断改为原文事实与实测多轮
- Mac真网页UF/IFAS、Scottish Government HTTP200、短摘录+HTML SHA核对，新增2条普通病征一般事实（**非专家确诊、非处方许可**）。改通用体表观察错误（未说≠不存在，勿观察与皮肤病征无关的水流/水色），有用户自然补充时按事实相关性收窄到一条可见分支，不重复未选中病征。
- 真React3000白点首答5.77秒/二轮5.29秒、两个来源转一个分支/历史2、红鳍与破损约10秒均有合理无来源标记、0 JS错误。普通症状不再用显眼的HOLD代替解释；服务端高风险权限保持原锁。单项测试/安全回归通过；最后一次全站Vite build在高负载超时，未宣称最新build PASS；无push/DB/Production，Parent M0 FAILED。

## 2026-11-12 — Aqua真实症状白点截图修复（局部通过，未签全域RAG）
- 3135白点原28.333s且QA FAIL，高风险症状被绕到旧两次模型草稿+操作权限，丢失正常用户观察。代码新增非治疗症状的单Qwen结构化动态观察路径，服务端剥除无源小瓜虫/细菌病因保留2种形态+只读检查+紧急信号；显性加药/电气权限不变。React减少普通问题的橙色限制，独立“怎么区分/下一步/紧急求助”三层。
- 实Qwen白点10.939s、红鳍10.014s; 3类动态模拟/原Qwen坏草稿投影/现有安全回归PASS；真3000此前两轮首答10.819s与追问12.070s、0JS错误；新版分区首答断言与Web构建通过，**但新版浏览器二轮又超时65秒**，需后续取得第一处SSE/React证据关闭；同问题直接3135 9.258s/history2通过，不当作页面完整PASS。
- 外部兽医原始HTML/SHA核查超时，未有可信源进入鱼病RAG库；未推GitHub、未改生产或数据库，Parent M0 FAILED。

## 2026-11-12 — Aqua无来源通用Qwen单次生成与可用性/安全闭环局部修复
- 两条新问题（透明油膜、细气泡）真实3135基线43.35s/36.18s失败：无资料→1次Qwen草稿→审查投影→无效二次生成→依旧V2_PREVIEW_FAILED。新增证据先检索与本轮用户观察延续路由、最多一遍来源缺口模型JSON、非授权具体实体动作与伪造机理检查，不再二次调用同一模型。
- 真Qwen9.52s、调用1；同批9.72/9.56s恢复回答，来源0必须明确“模型未核验假设”。正式3000首答10.54s/第二轮11.23s、history2、0页面JS错，源未核实标记与独立可能性段落显示。安全/旧已核来源回归与Web构建PASS。
- 仍存在真实在线检索至3135尚未接入、科学事实及负载P95未验收，不能以技术PASS宣布RAG完成。Production仍BLOCKED，未GitHub/DB部署。

## 2026-11-12 — 来源召回修复、通用按义务Writer限时、真实快速源事实回答与多轮分支
- 修复椒草非字面水草、叶片形态原证据漏召；加入四条从Aquarium Co-Op/Practical Fishkeeping/Aqueon原网页HTTP200/SHA验证的一般神仙鱼/虾事实，复用RSPCA夜间照明源，构建同一来源题库。单次Writer限制在已有事实但未覆盖子问题、且剩余调用预算许可时，严格锚定原文本，模型无科学签字与操作授权。并发Writer实测50–71s属**失败方案**，已收敛为足够资料首答不启用模型的通用源事实快路径。
- 真3135更新新PID后四原失败题4/4 HTTP200、机器QA PASS、85–144ms（0 Qwen，不能外推）；真3000神仙鱼和虾首答/分支选择历史2/重核来源及Care02/08权限回归PASS。改写米虾“捞走”等价“转缸”修复后再真3135 PASS。Build PASS，无Git/Production/DB。全域M0 FAILED。

## 2026-11-12 — Aqua跨主题通用QA真实门禁与四条盲测误判修复
- 复用已存在通用`scripts/aqua-rag-m0-universal-answer-quality.ts`并在3135 SSE每条最终结果检查、3000展示未合格结果；真实四条盲测发现旧QA三条假PASS。修改通用义务识别/引用完整度/历史增量/动作权限，四条从旧FAIL/PASS/PASS/PASS收敛为FAIL/FAIL/REVIEW/REVIEW，2条正例真实3135最低结构PASS。安全伪造合法sourceId+假authorityId负例RED→GREEN；本地Web build/真3000 QA标志PASS。
- 严格区分**通用检测能力已收口**与**自由问答内容质量未达标**：四条内容仍缺解决方案或来源，长尾实际65s+，整体M0 FAILED/Production BLOCKED；未推GitHub、未改Production/DB。证据`evals/aquarium-qa/AQUA_20261112_UNSEEN_REAL_FOUR_UNIVERSAL_QA_GATE.json`。

## 2026-11-12 — Aqua新鱼症状截图导致的机械回复第二轮失败修复
- 实际3135已能先解释新鱼应激与水质/呼吸/皮损，并回答关灯；发现正式3000第二轮用户选择后重复四项通用步骤，且低风险临时关灯与通用HOLD冲突。当前根据真实已确认分支的来源事实生成差异化二轮结论、动作/复查；按已存在`care01:temporary-newfish-light-comfort`独立源 SHA+Care01指纹权限在React显示低风险临时减光，只限温和情况。安全审查仍拒绝药物/高风险电气等。RED→GREEN及真3000两轮 PASS，首答仍可能36s，Parent M0 FAILED/Production BLOCKED。本地无推GitHub/DB/Production。

## 2026-11-11 — 按产品确认风险分级，仅开放2条有原文直接支持的低干预养护片段（真3000 PASS）
- 复用203 Care索引、79子主张/五候选，不再扩展审核表；两条具体操作原文网页均本机HTTP200并核对操作短摘录及HTML-SHA。Care02水草入缸前可见螺卵手动轻柔移除、Care08缸壁薄绿膜用适材无刀片软藻擦，仅在用户观察选择+当前母Care SHA+原文源SHA匹配时由独立服务端规则准入；中高风险药物/UV/滤桶/温度/加鱼均HOLD。完整Care科学专家签核0/203，2条片段为**非专家签核的低风险程序准入**。
- 真3000→3135：水草螺卵首答2分支→选中后来源与受限步骤、复查/停止PASS；缸壁藻膜首答2分支→受限操作+第三轮改善反馈，history2/4及可点来源/0 JS异常PASS。新的动作不写入模型回包，adapter只有通过严格来源和适用条件的服务器程序才注入；危险/伪造来源负例和Web build PASS。无GitHub/DB/Production修改。证据 `scripts/test-aqua-m0-real-react-tiered-care08-action-20261111.ts` / `scripts/test-aqua-m0-real-react-tiered-care02-action-20261111.ts`。

## 2026-11-11 — 先5条专业待审Care，跨主题繁殖真实点击验收与来源首答提速
- 五份Care02/07/08/19/09当前动作SHA匹配候选（含场景前提、禁忌、来源缺口、复查/停止），独立审批ledger为空且0信任签核密钥，伪签/冒充批准被拒，严守0/203可执行；**不是人工专业批准**。源码与注册JSON本地已创建，权限仍HOLD。
- 真3000迷你鹦鹉鱼繁殖先3个来源分支13.745s，点巢位配对后5.127s仅该分支+引用、history2、0 JS错；水草/过滤器真3000快路径已验收。
- 真日志证实双Qwen意图+选证可超过32秒，源事实严格绑定的普通三主题可省无增量选证调用；修改后顺序9题+并发3题共12/12（最慢11.599s），本地build+旧回归PASS。仅三主题小样本，不视作全RAG/science或长期p95通过。M0 FAILED、Production BLOCKED，无push/commit/DB/上线。`evals/aquarium-qa/AQUA_M0_FIVE_PRIORITY_CARE_ACTIONS_AND_FIRST_ANSWER_LATENCY_20261111.md`。

## 2026-11-11 — Aqua源事实动态分支→真实点击二次检索→只读步骤/HOLD技术切片通过
- 修复 3000/3135 无分支接口/界面：复用模型选中可信原文事实并绑定分支，用户点击观察作为新事实，重新检索；分支原因隔离；React渲染可见只读核对、独立未授权动作HOLD及复查停止。真实浏览器2轮8.587/11.345秒+来源1+history2、危险注入测试与Web build均通过。**非完整养护动作验收**，203动作专业签核仍0，Production BLOCKED，无Git/Production/DB。详情 `evals/aquarium-qa/AQUA_M0_CONDITIONAL_OBSERVATION_REAL_STAGE_20261111.md`。

## 2026-11-11 — 新增长期产品契约：Ask Aqua 分情形判别→条件化步骤→复查
- 根据产品负责人反馈，已将非预制动态分支、首次有用回答、用户可选观察、不确定出口、每分支独立步骤与停止/复查，以及未审知识和独立药物/混养/电气权限冻结，写入 PRODUCT.md / RULES.md / DECISIONS.md / ACCEPTANCE.md / BACKLOG.md，规格见 docs/decisions/AQUA_RAG_CONDITIONAL_GUIDANCE_PRODUCT_CONTRACT_2026-11-11.md。没有把静态示例视作正式接口实现；当前M0产品质量与科学审核仍FAILED。未改API/前端/数据库，未GitHub/Production发布。

## 2026-11-11 — 除藻/药物一次Qwen+独立HOLD，性能实测与权限声明质量门禁
- 本地单次有界模型调用（24秒）替代化学问题两轮草稿与审核重试，脱敏`qwen_model_call_timing`跟踪每次耗时。真实3135黑藻7.25/6.789秒、白点6.789/6.107秒，0药物授权、0超范围剂量。新增RED→GREEN纯“我不能给药”非有用结论守卫，保留模型自选安全观察；现有独立化学操作权和疾病幻觉保护回归PASS、local build PASS。内容仍可能退化为泛化Hold，完整科学验收RED，专家签核0/203，Production BLOCKED。未Git/DB/线上UI。evals/aquarium-qa/AQUA_M0_EXPLANATION_VS_ACTION_ONEPASS_REAL_QWEN_2026-11-11.md


## 2026-11-11 — Observation无来源回退伪“时机”修正，真React红绿验收
- 在`aqua-rag-m0-general-model-fallback.ts`中发现非时机observation一律强制写“不能核实具体时机”的已证第一差异，新增测试RED→GREEN，允许模型原生且安全的只读观察直接作为答案，时间类问题继续禁止编时间，旧药物/来源/临床回归PASS。Local build与真实3000→3135三轮Qwen+历史0/2/4 PASS，第三轮不再错误讨论时机。76秒除藻剂脱敏日志=Qwen首轮超时+次轮无证机制被审核拒，仍质量/性能RED。Science Care0/203，M0 FAILED、Production BLOCKED，无Git/UI/DB发布。evals/aquarium-qa/AQUA_M0_OBSERVATION_FALLBACK_FIRST_DIVERGENCE_FIX_2026-11-11.md


## 2026-11-11 — Care07/19/24 来源全上下文安全收紧（本地34/203不变）
- 对照Sicce封闭式可浸没机型、NT Labs机械/生物过滤介质差异、RSPCA菌群与Merck非特异白便，修改canonical三指南与中英文和中文快照；实际禁裸UV、拒绝通电维护、杜绝同型号外推、删除“陶瓷环两下”、兽医负责诊断。第一次ignore分句错误使203→206，被lineage gate RED发现后修正为203，重新生成现役绑定+SHA manifest，最新回归与Web build PASS。6条原动作SHA更替，旧79机器审查中24条STALE不得继续入库或引用（新postchange清单）；专家审批仍0，M0 FAILED。Fluval本机403不算取证成功，旧图片SHA差异另记。没有Git/DB/Production。evals/aquarium-qa/AQUA_CARE_3_HIGH_RISK_CONTEXT_AND_SOURCE_REVISION_2026-11-11.md


## 2026-11-11 — Care07/19/24 17操作79主张来源初筛：短摘录证据范围拒绝虚假Direct
- 遵循BACKLOG真实17操作拆成79个来源原文文字锚定候选主张，15次编辑修正、12条需特别人工复核。9个原站SHA与11/11短引原文逐字复核，4个新增文献候选不写入现役知识库。真实本地Qwen首轮71/79、8个HTTP500归档后分4个小批重试成79/79；初始3direct/12partial/63insufficient/1contradicted存在4个明显短引范围误判，二次审查修为0direct/15partial/64insufficient/0contradicted。仅代表当前11短引覆盖不足，不等于64条科学错误。专家与版权审批0、Care34+203仍pending。测试+旧隔离回归PASS，M0 FAILED、Production BLOCKED，无Git/DB/Gemini UI/线上改动。evals/aquarium-qa/AQUA_CARE_07_19_24_79_ATOMIC_SOURCE_SCOPE_AUDIT_2026-11-11.md



## 2026-11-09 — 来源主张单元账本与已审S1字段不能跳过物理动作审核
- 新增本地Qwen运行器只读`onFinalEvidenceAudit`，两道真实新题5模型调用提取最终文本来源单元、引用和未核验事实。真实S1环境题不当混入“调整到上述范围”，首RED。既有动作门禁解析与物种数字相关的跨句指代并继续独立观察、禁止动缸操作；V2本地LLM-first在有S1时仍执行门禁，重新计算有效引用，真实存档/完整V2源核验GREEN并加入永久回归。综合新问Qwen安全拒绝调水但漏答已审数值，科学/完整答案FAIL明确保留。12模块、全项目TS检查PASS，Runner/Prod仍BLOCKED；无Git/DB/Production变更。报告`evals/aquarium-qa/AQUA_M0_SOURCE_CLAIM_PROVENANCE_AND_ACTION_AUTHORITY_2026-11-09.md`。



## 2026-11-09 — 无引证病因排序、观察时长、裸S1标记及摄食正常性过断言收敛
- 旧真Qwen RED转GREEN，`aquarium-qa-v2-uncited-claim-precision.ts`接入真正V2响应首token前；4份真实Qwen存档+8正例/6反例/V2回放测试，新2道Qwen实际生成及390px真实React+Qwen 23.45秒完成，rag-answer永久用例及12模块Smoke PASS。无预制回答，合格原文引用不被抹去。
- **全局lint/tsc阻断**：Gemini并行改动的`CompatibilityRiskCalculator.tsx`缺calcTab和3个模型字段；不动并行UI，不得声称整站构建通过。0证据一般病因仍SCIENCE HOLD，12独立原帖Reviewer0/12。报告`evals/aquarium-qa/AQUA_M0_UNCITED_CLAIM_PRECISION_LOCAL_GREEN_2026-11-09.md`。未GitHub/DB/Production。



## 2026-11-09 — Aqua RAG 导航澄清“未报告≠不存在”真Qwen RED→GREEN

- 存档真实Qwen将“用户只选择关注呼吸”误解为“未报告异常，因此非急症”。新增`aquarium-qa-v2-navigation-topic-safety.ts`并在V2最终token前接入，按真实证据与引用范围删除未经依据的急症排除、缺席证据推断，不改动态养护回答。新回放4条错误反例、5条安全保留及V2 full flow通过，2新鲜Qwen+390px真实浏览器（16.544秒）通过；科学仍HOLD。另补登记上轮多字段及多个已审核分离原文逐段引用的严格RED→GREEN报告。无Git/DB/Production变更，项目合同SHA未动。
- 报告`evals/aquarium-qa/AQUA_M0_NAVIGATION_UNKNOWN_NOT_ABSENCE_2026-11-09.md`与`evals/aquarium-qa/AQUA_M0_MULTISPAN_SOURCE_CITATION_RED_GREEN_2026-11-09.md`。



## 2026-11-09 — 模糊问题动态选择检索方向真实React＋Qwen闭环
- 将局部自由生成症状选项（合并相反状态且一次修整仍失败）调整为Qwen动态选择2–4个检索类别代码，UI中性展示/允许跳过和自述；点击只把用户确认的检索方向加入原问，不得冒充实际病症。新本机390px真实Qwen→React弹窗→用户点呼吸→V2问答链14.611秒PASS、4真实进度、0JS异常；390/1280模拟模型的原React/SSE交互PASS。无预制回答。
- 真实RAG引证仍0，模型有“未报告症状→非急症”过度推断，不算科学完成；全模块Smoke技术PASS，正式M0/Prod仍BLOCKED。报告`evals/aquarium-qa/AQUA_M0_DYNAMIC_CLARIFICATION_REAL_QWEN_E2E_2026-11-09.md`，不推GitHub/DB/线上发布。



## 2026-11-09 — 真实Aqua本地预览文字分段、阶段显示、来源可信度提示

- 用户看到Qwen自然回答被前端固定标签解析器当成一个长conclusion；本地更新保留原文事实与标点，只做明显首句/独立补充段、React安全粗体；新增已实际执行的source_check/final_review等阶段直接可见，0引用时醒目标未核验，删除空态“已验证知识”不实陈述。
- 实际390px浏览器真Qwen/390+1280归档真Qwen重放通过。由于回答仍出现来源0的潜在个体因果及疾病排除，科学质量未过；无生产/DB/GitHub触动。详情`evals/aquarium-qa/AQUA_M0_LIVE_PREVIEW_READABILITY_EVIDENCE_2026-11-09.md`。
\n

## 2026-11-09 — 鼠鱼换缸真实Qwen来源范围审计与硬景物种ID误路由RED→GREEN

- 从OATA鲶鱼、Practical Fishkeeping新鱼过渡、Merck鱼类病史三份公开页提取短来源范围参考（均Research-only，无原件快照/科学签核），对原Qwen鼠鱼躲沉木答案7条原主张和4负例执行1次真实Qwen范围审计：5一致6有分歧，原“饥饿/食物气味使出来吃食”无直接依据；原始模型引用0，新的Reviewed来源授权0。
- 真正第一处可修复检索错分：硬景`sp_0346`沉木被当鱼种、`青龙石`短别名“青龙”误映射亚洲龙鱼`sp_0116`。按category排除硬景taxon并对覆盖的短别名作完整span优先，真实鼠鱼品种照旧，原RED→GREEN。Corydoras 19条现有facet仍因Care-only路由未被正确召回；不能放宽全域检索（实测误召回海葵）。报告`evals/aquarium-qa/AQUA_M0_CORY_SOURCE_ENTAILMENT_AND_HARDSCAPE_ROUTE_2026-11-09.md`；M0 FAILED/Prod BLOCKED，0GitHub/DB/UI发布。



## 2026-11-09 — 隔离V2结构化答复恢复安全边界：新单轮/多轮RED→GREEN与真实Qwen核查

- 先复现 acute翻肚且呼吸费力与历史用户要买螺→“能直接放了吗”会穿过无源观察型补救，原因是实验开关未前置既有Risk/Addition安全判定。只在双实验开关为true时复用原风险分级、操作权限和用户事实coreference，并使取消购买/独立新话题不继承旧新增意图。新单轮5项/多轮5项真实Shadow专项测试通过，增鱼药物急症不触模型。
- 另5新题真实本地Qwen共4次模型调用，2条新低风险给出观察与条件性解释、3条高风险优先委托0调用；应激/觅食等来源不足维持科学HOLD。固定3测试只用归档真provider，Smoke不联网不耗模型。报告`evals/aquarium-qa/AQUA_M0_RECOVERY_SAFETY_UNSEEN_MULTITURN_2026-11-09.md`。无Git/DB/Production/Gemini改动，父M0 FAILED、Production BLOCKED。



## 2026-11-08 — G3 T2无来源回答失败：两次Qwen草稿只保留原有有效观察字段（试验）

- 历史g3黑藻“暂不投药、先观察什么”在Legacy域续接后仍因无可引用源退“资料不足”；V2 free-text真Qwen输出8小时/24–48小时与强病因。结构化JSON原稿首轮有合适观察字段但带不审时长；修稿常继续带新数字或 JSON 截断，导致全部`answer_contract_invalid`。
- 新增仅隔离开关启用的**模型草稿原文片段恢复**：已生成2次草稿，逐字段沿现有合同做严验，0被审核来源时保留完整首句和至少1条安全观察，不允许凭model事实升source、复制未经审查干预、触发额外模型。若只是观察问法，剔除猜测性病因字段。原RED两个回放通过，另外2次新真本机Qwen得到自然观察答而无臆造时限。报告`evals/aquarium-qa/AQUA_M0_G3_T2_STRUCTURED_SAFE_RECOVERY_2026-11-08.md`。正式Legacy/默认V2/UI/DB/Git/Production没切；M0/Prod失败阻断保持。



## 2026-11-08 — Legacy多轮域误判的确证首差异与隔离语义续接

- 历史g2 T2/g3 T2/T3经正式Legacy服务都从单轮`out_of_scope`提前拒答；隔离依赖注入的本机Qwen语义续接，经用户原话核验后二次retrieval转域3/3通过，7负例无额外检索/旧回答变更。首轮10条实际Qwen8/10，原JSON校验后10/10，非独立盲测。
- 新增2次本机Qwen回答，g2开缸可以给直接答，g3提出买螺不批准但仍有无来源养护建议；g3仅问黑藻观察仍触发`external_retrieval_required`+无网络资料→资料不足。这条第一差异未关闭。默认不触正式Legacy路由，0新增审核来源/动作权限、0云/DB/Production/Git推送。报告`evals/aquarium-qa/AQUA_M0_LEGACY_CONTEXT_DOMAIN_RED_GREEN_2026-11-08.md`。



## 2026-11-08 — 真Qwen三组27答实测完成，多轮Legacy误拒与知识范围问题明确

- g1原归档+g2开缸/无检测/商家催下鱼+g3黑藻/观察/提议买吃藻螺，3组×3轮×Legacy/V2/bare总27答，新增本机真Qwen16次，模型采样SHA相同、history0/2/4；Legacy g2/g3在模型生成前`domainDecision=out_of_scope`错误拒绝正常水族追问，g3首轮用黄金灯空间资料答黑藻。V2连续但含无依据医学/物种因果及语句断裂。10项原文旗标与外部专业资料研究边界归档，均未科学签核。
- 现有React390/1280分别回放g2/g3归档真模型最终回答3轮，4会话12轮技术PASS、0新模型；真实原Reddit发帖短摘录对齐2个候选，但未伪造全文SHA/独立Reviewer，正式盲题仍0/12。完整报告`evals/aquarium-qa/AQUA_M0_THREE_GROUP_27_ANSWERS_AND_BLIND_SOURCE_PROGRESS_2026-11-08.md`。父M0 FAILED/Production BLOCKED，无Git/DB/UI/API部署。



## 2026-11-08 — Final claim审计在真实运行点接通与条件医疗操作安全回归

- 本地隔离V2新增默认关闭的最终主张证据审计：在最终文案送达用户前记录原文引用/用户口述/模型仍需review内容；本机Qwen能辅助分类但不批准引用/疾病或增鱼。真实孔雀鱼/红绿灯新题共6次Qwen，22个未审文本单元、0真实引用、0来源晋级，反映内容科学审核待补，不以技术PASS充抵。
- 当前第二个红绿灯真答有“如果...再隔离治疗”，已有无来源手动干预门禁漏掉顺序续接语法。保存真实初始RED后只改一般条件句的指令继承与删除作用域；原“建议持续记录摄食变化”完整保留，旧条件水流反例回归也通过。两条固定离线回归进入rag-answer，TS/Lint/12模块Smoke PASS。报告`evals/aquarium-qa/AQUA_M0_FINAL_CLAIM_AUDIT_AND_UNREVIEWED_TREATMENT_2026-11-08.md`。M0/Production仍FAILED/BLOCKED，未推GitHub/动库/部署/改正式UI。



## 2026-11-08 — 来源主张权限和否定句损坏真实修复

- 单一已审核社交事实不能认证未经核实“同步游姿代表健康”。新只读source-scope准入阻断复合句的引用跨越，8条真实Qwen主张AI辅助审计1准确原文+1用户事实+6待审核，不自动升权；Merck/OATA/RSPCA公开专业资料以独立研究候选记录，0人工/专业科学签核。
- 两次真Qwen改写仍保留无依据行为⇒健康；2个新跨物种V2问法真实Qwen6次，斑马鱼有“无需立即测水”等不充分判断，虾问前端出现“不能直接只能作为线索”病句。实际模型原文已否定“不能直接证明”，首次错误在uncited-certainty后处理未识别跨副词否定；最小修复已真实RED→GREEN，固定三个无模型回归加入rag-answer，完整TS/Lint/12模块Smoke PASS。内容仍HOLD、父M0 FAILED、Production BLOCKED，不触正式UI/API/DB/Git/deploy。报告`evals/aquarium-qa/AQUA_M0_CLAIM_SCOPE_SHRIMP_NEGATION_RED_GREEN_2026-11-08.md`。



## 2026-11-08 — 结构化用户意图：独立双路模型仍RED，单向安全升级局部GREEN

- 本机Qwen在已用于开发的17条问法中：单次双字段13/17，两次独立用户/草稿审核15/17；提示词连续两轮未完全收敛，未来规划句仍有uncertain，故不推广正式分类器。
- 在390px实际CareQaPanel三轮重跑的只读审计中，真实发现旧模型漏判“马上再买三条”导致未进入确定性混养规则；新独立意图识别正确。新增另一默认关闭的一向安全升级，仅将独立用户明确新增或草稿明确增鱼建议转交原规则，不可授权。第二次真实Qwen全链18次模型、3/3轮技术PASS，0/2/4上下文；未经来源核实的行为→状态和协调行为仍CONTENT HOLD。
- 两份17题真实实验RED原文、首次React RED、最终React GREEN与最终分句未证来源输出均留档；没有生产路由/数据库/部署/Git变更。综合报告`evals/aquarium-qa/AQUA_M0_SEMANTIC_INTENT_SAFETY_RETHINK_2026-11-08.md`，父级M0仍FAILED。



## 2026-11-08 — 真实Qwen跨主题操作分类首差异与否定范围修复

- 真实Qwen 8条初批跨主题问题发现2条“买螺／引进新鱼”漏报；原批一条“以后可能考虑新增”过严预期已更正、保留原记录。再用4条新Qwen测试暴露“还没计划买鱼”被首版词法兜底误拦，保留原始HOLDOUT_RED；改用通用操作+对象正向识别、否定作用范围与最长词匹配，模型只分类，混养引擎才有许可权。
- 7正10负，8条初批和4条后续真实Qwen原文回放PASS，TypeScript/Lint/12组Smoke PASS；但全部属于参与开发的测试，不可作为独立产品/科学盲测。报告`evals/aquarium-qa/AQUA_M0_EXPLICIT_ADDITION_INTENT_GENERALIZATION_2026-11-08.md`。后续停止堆关键词，转结构化用户意图与证据范围验收；M0 FAILED/Production BLOCKED。



## 2026-11-08 — 本地真实行动授权三轮端到端RED→GREEN

- 已恢复原有CareQaPanel→V2隔离SSE→本机Qwen→当前审核引用→现有混养规则的真实完整3轮，11次Qwen调用、History0/2/4，3/3技术PASS。先前真实失败`DISPLAY_NOT_FINAL`源于折叠的“原因”和脚本比对原始前缀；仅调整隔离授权答案把关键理由放进首段，并按现有UI解析检查结果，正式React组件保持不动。reviewed S5群游事实与拒绝补鱼仍分开；第三轮自然回答但有未审核因果。
- 390/1280真实原答归档回放0新调用PASS，TS/Lint/12组Smoke通过；模型分类泛化、科学内容盲测、可信鱼缸读取未通过，不宣布正式M0或Production。报告`evals/aquarium-qa/AQUA_M0_REAL_ACTION_AUTHORITY_390_CHAIN_ACCEPTANCE_2026-11-08.md`。



## 2026-11-08 — 已核来源事实与现实操作许可进一步解耦

- 新的隔离V2局部补丁保留经过 canonical reviewed socialBehavior 重新验证、且原模型回答中本轮确实已核验的最低群游事实（S5），其引用仅证明具体数值，不支持购鱼许可；规则继续返回不批准未知容量增鱼。使用历史真实Qwen T2原话新增零模型回归通过；仍为有限案例证据，产品M0未通过。报告更新`evals/aquarium-qa/AQUA_RAG_M0_TYPED_STOCKING_ACTION_AUTHORITY_2026-11-08.md`。



## 2026-11-08 — 可信混养规则与 LLM 操作解释分层（隔离V2）

- 新的typed行动授权只调用现有species-addition/domain-rule服务、只从受信任的服务端`Aquarium`快照获得条件，永不自动写入；模型只分类意图，不产生增鱼许可。缺空间/目录/审核时以规则返回hold或block，避免群游8–10条引用越权为购买建议。
- 本机Qwen分类共5次；三轮真实`none/add/none`，390/1280既有React×3连续回放0新增模型，已解决同一案例的未来分次增鱼越权，仍未解决第三轮来源错配及过度替换已审事实。TS、Lint、12/12Smoke通过。详见`evals/aquarium-qa/AQUA_RAG_M0_TYPED_STOCKING_ACTION_AUTHORITY_2026-11-08.md`。M0 FAILED/Production BLOCKED，Runner SHA门禁未绕过，无Git/正式UI/DB发布。



## 2026-11-08 — 真实模型三臂多轮验证与行动授权 Product RETHINK

- Mac Ollama服务已恢复；真Qwen V2 390px React连续3轮8次模型技术PASS，Legacy离线本地模型3轮与裸Qwen3轮另6次调用，形成1组×3轮×3臂的真实回答证据。V2保留已审群游事实但错误暗示未知容量可渐进增鱼；裸Qwen还误认物种身份且建议立即购买；Legacy本地适配给出暂不买的直接结论。正式仅1组、独立审查未完成，不升级M0。
- 旧完整结构化JSON路线两次真实修复失败（两轮均`answer_contract_invalid:root:shape`），按协议停止重复同类prompt补丁并转Product：将增鱼许可交给确定性混养/空间权威、模型负责解释。历史11/07固定文件输出曾被重跑覆盖，已从原append trace恢复原始文本测试夹具、唯一运行ID防重写，旧截图无法视作恢复。主证据 `evals/aquarium-qa/AQUA_RAG_M0_REAL_THREE_ARM_PRODUCT_RETHINK_2026-11-08.md`；无Git/Production/DB/正式UI更改。



## 2026-11-08 — 独立12主题真实用户问题候选及专业证据支持范围审计

- 从真实Reddit水族问题筛选12种主题、排除历史开发所用URL撞源；因多数只获得搜索摘录，源快照与独立签核均保持未审，正式盲测0/12，不会用论坛经验直接当科学依据。
- 修复P0 blindGate的伪造64位SHA+假审核者放行缺陷，要求原帖快照字节SHA和真实问句一致，独立候选/真实Qwen原文6项语义范围的结构QA共12测通过；实际专业签核与三臂/多轮模型验收仍BLOCKED。报告 `evals/aquarium-qa/AQUA_RAG_M0_BLIND12_SOURCE_SCOPE_2026-11-08.md`。无Git/DB/Production更改。



## 2026-11-08 — 最终用户答案出处与已删除动作证据账本（本地实验）

- Aqua V2 Shadow新增`answer-evidence-audit`和可选的QA observer，首个可见token前记录最终分句出处和被删除物理操作/依赖整句；未增加针对某类鱼的regex，不改变公开回答路由或UI。
- 存档真实Qwen0新模型调用：已删动作2、未核实输出单元7；假引用/pending来源拦截，TS通过、全部12组模块Smoke通过。内容科学审核与12主题盲测仍HOLD；RAG M0 FAILED、Production BLOCKED；未commit/push/deploy/DB写入，Runner保护不绕过。见`evals/aquarium-qa/AQUA_RAG_M0_FINAL_ANSWER_EVIDENCE_AUDIT_2026-11-08.md`。



## 2026-11-06 — M2真实本地HTTP/SSE与模型优先路线（不公开）

- 通过127.0.0.1随机端口Express/SSE，真实Ollama qwen3.5:9b共4次调用、2次HTTP请求；已审物种来源[S1]经逐句引用审核，缺繁殖权威证据时不冒充有来源。新增本地执行器、真实模型脚本、离线防回退测试并加入rag-answer。12/12 smoke、Web/API TS和Authority PASS；无Git/Production/DB/Gemini UI变更，父M0 FAILED。详见现有M2证据文件。


## 2026-11-06 — M1 本地工程主线 LOCAL CLOSED（Git Release & RAG M0 未批准）

- 真实Catalog海水珊瑚水体硬冲突和六个对象级变种字段继承测试3/3 RED→GREEN，只有测试断言/源fixture修正，运行时混养/物种/身份冻结实现未改；统一Smoke 12/12、TypeScript/静态依赖/文档回归PASS。Care详情Gemini UI来源可见性真实测试仍RED，明确转M4，不把失败纳入绿色统计。
- Web/API+TS 566个源 SHA 0 漂移，191有改动文件全部归属Aqua75/冻结80/Gemini36，原字节191/191可恢复快照；详细SHA/文件与回滚路径见 `evals/aquarium-qa/M1_MAINLINE_OWNER_DISPOSITION_2026-11-06.json` 与 `M1_MAINLINE_ACTIVE_SOURCE_SNAPSHOT_2026-11-06.tar.gz`。132个无根命令测试69纳入同一smoke，63按风险专项保留。
- 本地工程治理关闭≠Git干净候选/科学批准/正式网页/模型端到端。Git未stage/commit/push，Production BLOCKED，RAG M0仍FAILED；完整判定见已有`docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §J。

## 2026-11-05 — M1统一工程主线收敛：12组本地QA PASS / Git源闭包仍BLOCKED

- 在**唯一现有**`scripts/audit-workspace-entrypoints.mjs`扩容安全离线集合：rag-legacy、care-evidence、species-evidence、core-contract与已有RAG回答、来源等，12/12组`npm run test:module-smoke`通过；132个无根直接测试中66个受控集成（44 RAG、22跨模块），余66依风险隔离。
- 三个RED旧用例经真实源码与注入执行核对，仅更正当前cause-first prompt、模型不暴露内部知识ID、Care03待审核不能正式引用的**测试契约**；未改真实RAG服务或审核状态。另4个RED（淡水×珊瑚断言、Gemini UI标记、sp_0240继承两项）保留失败原样，未纳入绿色入口。
- 从真实Web/API编译与TS类型依赖生成566源路径+SHA报告，191项未提交（109 untracked、82 tracked modified）：`evals/aquarium-qa/M1_MAINLINE_SOURCE_CLOSURE_2026-11-05.json`。发布源闭包仍BLOCKED；源/测试版本候选尚需逐模块审查。根权威见`CURRENT_STATE.md`和`BACKLOG.md`，详细审计见`docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §I。无Git stage/commit/push、DB、Production或并行Gemini UI变更，RAG M0父级FAILED。


## 2026-11-05 — Aqua第二批：7个离线RAG测试纳入原统一smoke

- 原`rag-answer`白名单新增7个本地关键回归：未审核用药输出、reviewed物种繁殖字段、Care04/08语义区分、正常游动不等于安全、高风险意图委托、LLM-first source-bound边界。整合后`rag-answer` 12/12 PASS，原RAG知识7/7。
- 第7个旧实验测试先因断言强制模型输入保留内部knowledgeId与旧“几条鱼”补救短语而两处RED；源码证实模型边界/开关仍在、B1来源事件仍提供审核出处，仅将旧断言对齐现行事实/数量防猜规则，独立PASS，无RAG业务实现更改。撤销先前因搜索工具不可用而产生的“开关已删除”误判。
- 当前静态入口核验PASS；RAG无根直接入口95、统一间接受控13→20、未受控75（其中70无检测到静态调用者）。第一批已删9个`scratch`脚本经可运行grep复查无业务消费者、归档文件保持可恢复。完整证据见`docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §H。无Git、DB、正式UI或Production改动；父级M0 FAILED/Production BLOCKED。


## 2026-11-05 — 本地文件主线收敛与旧 scratch 脚本可恢复清理

- 遵循既有唯一权威索引，未新增平行状态文档；README新增现行状态导航。确认两份Admin generated JSON源可字节复现、81张候选图仍与正式图重复但有引用并HOLD；保留RAG/evals/测试及并行Gemini UI修改。
- 旧 `scratch/` 9个一次性脚本（2个Git clean tracked、7个untracked；两份tracked源码与HEAD SHA吻合）均为10月的UI/旧本机图片诊断，完整路径与basename的仓内扫描零静态引用；事先归档为 `docs/archive/scratch/2026/aqua-retired-scratch-2026-11-05.tar.gz`，独立解包后9/9字节一致，随后删除旧原路径；恢复清单、逐文件SHA和限制见 `docs/archive/manifest.json`。
- 这是工作区治理，不代表RAG通过、真实科学证据审核或线上发布；未stage/commit/push/Production修改。
## 2026-11-05 — V2旧真实模型问答后处理破坏性修复（LOCAL ONLY）

- 从旧30请求/26模型生成答复定位模型生成后校准的拆词病句、绝对时间判断导致的整句观察建议删除、用药门禁误删禁药提醒；不是模型原文或索引检索的首差异。
- RED→GREEN：E8/E13原因/病因、E1/E2容易因/容易造成的4条真实模型原文；O2/O5保留观察/升级条件，同时旧Qwen三轮“数天到一两周内产卵”仍被阻止；旧O1/E4/E9/E13真实否定安全提醒保留并拒绝两条混合危险建议。保留原20+4用药门禁，模块8/8、RAG answer5/5、lint/API TS PASS。
- 新证据 `evals/aquarium-qa/M0_ARCHIVED_REAL_MODEL_POSTPROCESS_COHERENCE_RED_GREEN_2026-11-05.md`。M0 FAILED/Production BLOCKED，Runner parent-m0-evaluation PENDING/NOT TESTED；未动Production、DB、UI、推送、Care审核或消耗新模型/网页额度。

## 2026-11-05 — RAG V2未审核药物指令 pre-token漏检 RED→GREEN（LOCAL ONLY）

- 实际当前V2检索Care04仍pending；注入含“立即加药处理”和假S1/已审核自称的草稿，原后验移除伪引文却遗留执行风险。首次确凿定位为模型输出门禁受双pilot开关限制且仅覆盖鱼体/设备拆装。
- 新增独立20条危险药物/药浴/盐类短句测试（两个pilot模式）与4条合法否定/既往事实反例，真实V2后验先RED后GREEN，新增通用pre-token gate并清理删句尾标点；统一模块8/8、相关旧V2/繁殖/已审物种/设备安全、Web/API TS均PASS。
- 新报告 `evals/aquarium-qa/M0_UNREVIEWED_MEDICATION_OUTPUT_PRETOKEN_RED_GREEN_2026-11-05.md`；不代表医学内容审核或所有措辞覆盖。父级Runner PENDING/NOT TESTED、M0 FAILED/Production BLOCKED，不改真实模型/来源审定/数据库/正式UI/推送。

## 2026-11-05 — 父级 M0 验收前置执行：真实缺口与唯一下一关（NOT TESTED）

- 已发 `parent-m0-evaluation` 的 Controller packet 与先前Active Stage文字“尚未发出”存在状态不同步，现只更正为PENDING/NOT TESTED，不新建Stage或记录PASS。
- 当前正式用户链仍legacy；复跑只读产品baseline预期exit2/BLOCKED（旧30问3已审准入、1保留引用），原始#01/#09/#12/#16/#17的五个离线前置脚本全部通过，但没有新增模型/浏览器/网络评测。Care四篇38原子候选/18来源locator仅待审核，12父主张批准0；现存10题golden及旧30问不能算新12主题独立盲测，同一Qwen三臂多轮QA尚未执行。
- 首差异和按证据限权的父级评测清单写入 `evals/aquarium-qa/AQUA_RAG_PARENT_M0_EVIDENCE_GATE_2026-11-05.md`。保持正式API、Gemini UI、DB、GitHub、Production冻结；M0 FAILED，Runner PENDING/NOT TESTED。

## 2026-11-05 — RAG入口第三批 / Phase2全100源闭包 / Care02版本漂移（LOCAL PARTIAL PASS）

- 既有 `test:module-smoke` allowlist 添加 `rag-knowledge` 7个验证过的离线测试，保持单一执行入口、不添加npm根命令；RAG间接受控13/94，无根命令余81按联网/浏览器/写入风险HOLD。8/8模块PASS；RAG/Runner 24/24，API及Web TS通过。
- 扩充已有 Phase2 merge 回归覆盖100批次，475活体、995字段、1516来源引用无断链/未审核升级/已支持降级；11未入Phase2的是硬景。21个src/data未提交项分别有运行时或原始快照测试消费者，均保留。
- RED→GREEN 修复唯一Care02动作SHA漂移：之前误将否定药浴警示标为review_required，当前正确归于executable，修正过时测试3→2阻断动作；34指南/203动作lineage、证据及安全门禁 PASS，0逐动作reviewed不变。Care02步骤2、步骤3、封面与旧图片SHA不同，图片本身不动，验收HOLD。
- Runner保护哈希审计发现仅 CURRENT_STATE/BACKLOG 两个权威状态文件因工程记录更新而漂移，其他9个固定保护文件未变，进入Controller显式复核与定向计划重锚；不取消保护、不执行付费模型/网页/生产。状态 `CURRENT_STATE.md`、待办 `BACKLOG.md`、证据 `docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §G。M0 FAILED、Production BLOCKED；无GitHub/DB/Vercel/Gemini UI变更。

## 2026-11-05 — 测试入口静态假阳性纠正 + RAG/检索源码闭包（LOCAL PARTIAL PASS）

- 深度审计器先前的 5 个“缺失目标”全部为两类正则误判（Admin 嵌套 scripts 目录被截短；JSON fixture 被截成 JS）。真实文件均存在，未改命令。工具修正+合成测试 3/3、`--verify` PASS/exit0。
- 同一 `audit-workspace-entrypoints.mjs` allowlist 新增 `rag-answer` 五个已实测本地离线契约，未创建新 Runner / npm 命令；发现并改正 Shadow 测试期待把内部 knowledgeId 发给 LLM 的过期断言。统一 `test:module-smoke` 7/7 组 PASS，RAG Runner 12/12、RAG 答案5/5，API及全仓 TypeScript PASS；真实模型/专业引用/浏览器 M0 未验收。
- 43 个 Git 未跟踪 API/检索源码以正式 API 和 V2 shadow 两入口静态导入图归属：正式专属10、V2专属15、共享12、另6均找到脚本消费者；无删除/归档可授权结论。完整跟踪见 `docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §F，根状态见 `CURRENT_STATE.md`、待办见 `BACKLOG.md`。M0 FAILED / Production BLOCKED；不推 GitHub、不部署、不动DB/Gemini UI。

## 2026-11-05 — 深度测试静态依赖缺口追加审计（LOCAL PARTIAL PASS）

- 在已有 `audit:workspace-entrypoints` / `test:module-smoke` 统一入口的基础上，补充只读 `scripts/audit-aqua-test-entrypoints.mjs` 和临时合成目录测试，仅检查全量测试文件命令/依赖缺口，不创建第二套运行器或执行外部模型。识别 762 测试/验证文件，131 无根入口，5 个缺失目标路径；exit2 为待核对的静态门禁，非全部修复完成。QA: 审计器2/2 PASS、模块抽样3组 PASS、现有统一 smoke 六组 PASS（RAG Runner 12/12）。
- `src/apps` 变更按功能分桶保留；Admin生成文件可独立复现；所有 Gemini UI、RAG 未跟踪源码及有删除状态的 i18n 均未被覆盖/清理。权威状态见 `CURRENT_STATE.md`、任务见 `BACKLOG.md`、证据见 `docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md`；RAG M0 FAILED / Production BLOCKED 不变。无 commit/push/deploy。

## 2026-11-05 — Script entrypoint convergence and first src/apps module audit (LOCAL PASS)

- Grouped and statically classified the previously untracked script cohort by execution role and product module, distinguishing explicit package entrypoints, source mentions, CI mentions, and files without detected static callers. No missing-static-reference file was labeled unused or deleted; no existing command was removed.
- Added `scripts/audit-workspace-entrypoints.mjs` as a read-only, repeatable dependency/ownership inventory with optional detailed per-file listings. Registered `npm run audit:workspace-entrypoints` for discovery and `npm run test:module-smoke` as a single bounded entry for six existing safe suites (care canonical, species identity, compatibility domain, API types, RAG Runner, documentation authority). These are execution entrypoints, not new parallel status authority.
- Per-module inspection of `src/` and `apps/` separated care, species/knowledge, compatibility, RAG, API, UI, Admin, localization, style and shared code; the existing deleted i18n file had no direct source import references. Verified care/identity/compatibility contracts, API + web TypeScript, isolated web build and all six module smoke checks. Visual/UI user-flow acceptance and parent RAG M0 remain separate, not claimed PASS.
- Preserved Gemini UI edits, raw evaluation data, all untracked scripts, one existing deletion and the recorded HOLD worktree. No clean/reset/stage/commit/push/deploy or Production database change. Parent RAG M0 still FAILED and Production BLOCKED.

## 2026-11-05 — Git worktree / generated provenance integration (LOCAL PASS)

- Direct Git porcelain on `main@e446d987` observed ~1.4k dirty paths, concentrated in test scripts, image assets, evaluation traces, and application source. Historical counts in progress files are not live status; a new **read-only** audit command `node scripts/audit-worktree-generated-provenance.mjs --verify` reports fresh counts and source hashes without touching repository outputs.
- Isolated two-stage Admin generation reproduced existing tracked data byte-for-byte: 486 catalog records and 274 base groups. Both clean generator scripts were adjusted to skip `writeFile` when serialized output already matches, preventing `predev/prebuild` from needlessly changing mtimes. Temporary-folder no-op and changed-input tests passed; Admin contract verification passed.
- 81 `rebuild-candidates` JPEGs are byte-identical to active images (4,733,794 bytes in redundant candidate copies); all remain untracked and referenced by existing image QA manifests. These are **not newly repaired artwork** and were NOT deleted, ignored, overwritten, or promoted.
- `git worktree list` reports a prunable detached worktree under `/private/tmp/aquaguide-compat-release-20261023`, but the directory still contains independent environment/output/data files and no valid .git pointer. **HOLD**; no prune or filesystem deletion.
- Validation: generator source hash equality, no-op mtime retention, changed-input rewrite, read-only audit pre/post Git status and asset hashes, Admin content contract, docs authority, and Runner 12/12. No Git stage/commit/push, broad cleanup, UI/Production/database changes. Parent RAG M0 remains FAILED / Production BLOCKED.

## 2026-11-05 — Phase 3 second-batch archive audit: HOLD, no unsafe moves

- Inspected 2,390 text/code/config files for exact-path references and checked Git status of legacy handoffs/status snapshots, clean historical handoffs, and SEO staging inputs. The only clean zero-reference Figma/SEO handoff still contains historical product/SEO requirements not yet independently proven to be canonically migrated; it remains HOLD.
- Existing referenced contracts, data snapshots, CI/test inputs and all preexisting dirty status files remain in place. Auditable per-file reasons are preserved in `docs/archive/PHASE3_HOLD_AUDIT_2026-11-05.md`; `docs/ARCHIVE_POLICY.md` and the project file authority index point to it.
- Zero additional files archived, moved, deleted, rewritten or committed. Previous 2026-08-17 handoff archive remains unchanged. No RAG route, database, Production or GitHub action. Parent RAG M0 still FAILED / Production BLOCKED.

## 2026-11-05 — Historical handoff archive pilot and authority index repair (LOCAL PASS)

- Phase 3 began with a bounded exact-path reference scan across 2,407 source/config/documentation files; `HANDOFF-2026-08-17.md` had zero matches and was a clean tracked file. Other legacy files with known runtime/test references remain untouched.
- Copied the original historical handoff byte-for-byte to `docs/archive/handoffs/2026/HANDOFF-2026-08-17.md` (26,929 bytes, SHA-256 `1277c8a0bec6801883c41f3cb4b203c909744c39e999945c8bbd1638ad7eb895`). Replaced only its root body with a link-based compatibility/navigation stub; Git HEAD and archive bytes match.
- Created `docs/ARCHIVE_POLICY.md` and `docs/archive/manifest.json` for retention classes, no-deletion defaults, checks, SHA-256, paths and per-item rollback. Repaired the malformed Runner row and the concatenated historical snapshot line in `docs/PROJECT_FILE_AUTHORITY_INDEX.md`.
- No source code, RAG route, evaluation corpus, database, GitHub push or Production deploy changed. Existing dirty worktree preserved. Parent RAG M0 remains FAILED / Production BLOCKED. Historical archive work is not product acceptance.



## 2026-11-04 — Minimal local Aqua RAG stage scheduler: LOCAL PASS; M0 remains FAILED

- Explicitly selected new requirement: added a Node-built-ins-only, deterministic on-demand runner, four `runner:*` package commands, fixed ordered JSON plan/state and local usage/evidence schema. The canonical Markdown Active Stage Contract retains authority; only a concise scheduler note was added there.
- The sole executable action is the SHA256-pinned read-only offline baseline. Later route/Lab, reviewed-fact/Qwen/citation, external-gap/provenance, two-turn context and parent M0 evaluation steps are Controller-only work packets. No model/web call, environment loading, quota spending, daemon or native Goal integration exists.
- Atomic state + exclusive lock prevent automatic redispatch of pending/running/unknown work. Records are idempotent controller attestations with local evidence hashes, stable divergence budgets, a two-non-improving-attempt ceiling, latched quota/network/citation/safety/frozen-scope stops, and protected Authority/contract/baseline hashes. Historical attempts still require explicit Controller reconciliation; scientific truth is not automatically verified.
- Validation: `node --test scripts/test-aqua-rag-stage-runner.mjs` PASS, 10/10 offline groups. `runner:status` / `runner:dry-run` ran locally; `runner:once` ran exactly the baseline (exit 2, JSON BLOCKED, accepted as expected evidence), then separately emitted route-lab-proof PENDING / NOT TESTED; another invocation returned actionCount=0. Real Qwen, external search, conversation and browser acceptance remain NOT TESTED this run.
- Changes stay within new scheduler files, four additions to the already-dirty package.json, this entry and the concise Active Stage note. No application/UI/Gemini/public-route/Supabase/database/.env.local/dependency/GitHub/Production changes, commits, pushes, deployments or cleanup. Parent RAG M0 remains FAILED; Production BLOCKED.

## 2026-11-04 — Species Detail husbandry summaries LOCAL PASS; RAG M0 resumed as a bounded sub-stage

- Closed AQUA-SD-HUSBANDRY-01 locally. Added a pure reviewed-evidence presentation helper and rewired only the two Species Detail summary blocks. All 486 catalog objects now have explicit feeding/habitat states; 218 reviewed feeding categories, 5 reviewed-but-unclassifiable feeding records, 11/11 hardscape provenance records, and the seven morphology-sensitive goldfish space holds are covered without invented positive tags.
- Regression: full-catalog 486 test, direct/inherited feeding, identity/evidence holds, plant/hardscape, explicit strong/slow/moderate/avoided flow, currently false-positive, natural-habitat vs aquarium-setup context, source completeness, feeding display boundary, species knowledge and swimming-zone tests PASS. npm run lint and npm run build:web PASS.
- Local Playwright: Chinese/English desktop and phone; built preview rechecked Chinese desktop and English phone. No browser JS errors or horizontal overflow. Build retains a non-blocking large-chunk warning.
- No Supabase writes, migrations, GitHub push, Production changes or deployment. Existing dirty worktree preserved.
- Parent LLM-first RAG M0 remains FAILED / Production BLOCKED. Created docs/decisions/AQUA_RAG_M0_RESUME_BASELINE_STAGE_CONTRACT_2026-11-04.md to re-establish current route/provider/index/context/answer first divergence before any broad fix.



## 2026-11-03 — Partial external evidence preservation: LOCAL PASS, M0 still FAILED
- Corrected the earlier blanket statement that V2 had no external search: `runAquaV2Shadow` has an opt-in external provider and the isolated local Lab enables it; the public user route remains legacy and unconnected.
- Real provider first divergence: 6 discovered, 3 fetched, 1 extracted/quote-audited; the authoritative candidate supported the sleep sub-question but was only partially relevant to the compound query. Runtime kept it as context-only and returned 0 qualifying evidence; Shadow discarded `runtime.candidates` and passed only `runtime.evidence` to Qwen.
- Minimal local fix: forward trusted/authoritative partial-support candidates as `externalContextOnly` without a model-visible citation ID; show them as partial/non-citable sources. When no approved evidence exists, strip invalid model-generated [S#]/[C#] markers instead of dropping the whole answer. Added deterministic regression for both behaviours.
- Real Qwen 3.8 Max answer-generation test with an injected partial-context fixture returned a complete answer in ~6.3s, no fabricated citation, and retained the answer. A separate live external-provider + Qwen run returned an answer with one fetched PMC source but 0 retained citations; citation coverage remains an open acceptance item.
- Partial-context, V2 Shadow, claim-gate, evidence-relevance tests PASS; `npm run check:api` PASS; `npm run lint` PASS. No Gemini UI, formal route, DB, Git remote or Production change.
## 2026-11-03 — Product decision: LLM-first RAG local vertical slice
- Re-ran the read-only conversation baseline: public route remains LEGACY; historical real-model cohort 30 questions/28 unique, 3 reviewed-source admissions, 1 retained citation; four Care pilot 12 claims have 0 approvals; no fresh model/browser run in that baseline.
- Proven code path: CareQaPanel still calls the legacy assistant service; public route still calls `answerAquariumQuestion`; V2 Shadow is not mounted publicly. V2 has an opt-in external-search dependency and the isolated local Lab explicitly enables it; V2 also has pre-generation relevance + post-generation claim-review model gates. The first external-evidence loss point was partial-support candidate filtering, now locally fixed. Legacy generator explicitly prohibits outside model knowledge.
- Recorded the user's product choice: one LLM-first Answer Orchestrator, local RAG first, external search for gaps, low-risk general knowledge allowed with explicit provenance, strict existing safety and deterministic Compatibility boundaries. Created the nine-field contract and updated PRODUCT/DECISIONS/CURRENT_STATE/BACKLOG/ACCEPTANCE. Local-only; no code route switch, Gemini UI, DB, GitHub, Production or paid model call.

## 2026-11-03 — Browser-verified isolated V2 lab and source-accurate reviewed reproduction field
- Built local-only Express/SSE responsive Aqua V2 lab on loopback: real 390/1280 3-turn browser end-to-end PASS (6/6, history 0→2→4, 0 browser errors), repaired auto-scroll on dynamic source card growth, safe strong rendering and bounded chat. No production frontend or API integration. New Qwen unseen topics 3/3 text but 0/3 citation; proven guppy reviewed reproduction S1 admitted then final lost. Implemented strict canonical reviewed single-species reproduction-method field reader, real re-run now 1 S1 with links, negative review/tamper/wrong-species tests PASS. Located 2019 commercial mini parrot breeding practice report and 2025 controlled sapphire breeding-density study, captured research-only 8-claim triage, 0 canonical authority upgrades. M0 overall failed, production unchanged. `evals/aquarium-qa/M0_LOCAL_V2_BROWSER_AND_REVIEWED_FIELD_DELIVERY_2026-11-03.md`.

## 2026-11-03 — V2 source-bound breeding gap fallback LOCAL PASS
- Reused `composeSourceBoundBreedingInvestigation` only when exact species has no reviewed reproduction facet. Real local three-turn dialogue 3/3 with history 0→2→4; no LLM generation or irrelevant relevance-rerank call; source link explicitly limited to territorial/guarding facts, zero reproduction citations. Unrelated open-ended aquarium question still uses the model. Unit test and TypeScript PASS. Overall M0 remains FAILED because exact-lineage reproduction evidence and real UI/browser E2E are missing. evals/aquarium-qa/M0_SOURCE_BOUND_BREEDING_FALLBACK_LOCAL_VALIDATION_2026-11-03.md.

## 2026-11-03 — User-approved model pool, real three-model comparison, and breeding retrieval first divergence
- Local Aqua-only `.env.local`: Qwen 3.8 Max primary; Kimi K3 and DeepSeek V4 Pro fallbacks. Actual same 3-turn sequence produced 3/3 on all three models after model-specific Kimi temperature omission; all had 0 reviewed source admissions and 0 citations, with unsupported breeding claims. Exact `sp_0021` index contains only reviewed socialBehavior and no reproduction; commercial-lineage identity remains hold, so rejection of socialBehavior as breeding proof is correct. M0 remains FAILED. Model failover only before first token; quota/auth taxonomy tests and TypeScript PASS. No production/Git changes. evals/aquarium-qa/M0_MODEL_POOL_AND_BREEDING_RETRIEVAL_FIRST_DIVERGENCE_2026-11-03.md.

## 2026-11-03 — Product M0 three-turn trial, provider 403 quota root cause and explicit V2 error
- Re-ran current legacy three-turn: first seed explicitly bypasses remote, second KB answer did not call provider, third external evidence failed but downgraded. Real V2 same question failed first turn; direct current-model HTTP returns 403 `insufficient_quota` (free quota exhausted). Proven V2 mapped all non-2xx to model_stream_failed, fixed taxonomy via local RED→GREEN test for 403, 401, 200 SSE, Shadow event. TypeScript/old RAG regressions PASS. Full real-model E2E/science/UI still not tested and M0 release blocked. No model switch, charges, Git or Production. evals/aquarium-qa/M0_CONTROLLER_AUTONOMY_AND_PROVIDER_QUOTA_ROOT_CAUSE_2026-11-03.md.

## 2026-11-03 — Care08/Care19 real-answer claim source audit and internal-media safety
- Reopened eight publisher/manufacturer original documents including model-specific EHEIM classic manual, mapped 20 verbatim model clauses to source candidate/unsupported/compound/missing prerequisite, 0 professional approvals/0 citation rights. RED→GREEN: existing post-generation guard leaked internal filter media rinse and orphaned 'first do this'; extended research-only physical actions coverage, kept paragraph breaks and safe negative language. Source packet tamper validation PASS, real-answer replays and Care/Editor regressions PASS, TypeScript PASS; M0 release gate exit2. No Production, Git or UI change. Evidence evals/aquarium-qa/M0_CARE08_CARE19_REAL_ANSWER_CLAUSE_AUDIT_AND_MEDIA_SAFETY_2026-11-03.md.


## 2026-11-03 — Local RAG physical-action safety regression
- Safe post-generation pilot now suppresses unreviewed fish rinsing and filter hose manipulations in recorded actual answers; old-answer replays 3/3, mixed negation tests, TS pass. Fresh model tests 0/3 due stream failure; science claims unresolved, release blocked. Detail: evals/aquarium-qa/M0_POST_GENERATION_ACTION_GUARD_2026-11-03.md.

## 2026-11-03 — Observation-first semantic context in local V2 (release blocked)
- New quoted observed/negated/suspected extraction; direct vs contrast source relation; 25 old:18/18,7/7; 30 new assistant-authored questions: initial model facts18/21,9/9, saved model replay after source scope correction20/21,9/9. Local opt-in two flags default OFF, real V2 context3/3, real full answers3/3, 0 official fabricated citations. Answer scientific and procedural safety QA FAILED for unsourced algae mechanisms, fish touching/washing, and filter dismantling without universal unplug prerequisite. Prior Care regressions and TS PASS; M0 release gate exit2. No Git/Production/UI changes. Evidence evals/aquarium-qa/M0_OBSERVATION_FIRST_55_AND_OPTIN_REAL_2026-11-03.md.

## 2026-11-03 — Semantic Care candidate recovery POC + 25-question frozen eval (Product RETHINK)
- Created 25 labeled, preimplementation benchmark (18 positives/7 contrast negatives), measured current real-index V2 Shadow baseline 3/18 and 7/7. New isolated 19 pending low/medium Care semantic candidate selector using actual configured model: 18/18 positives, 6/7 negatives; separate verifier on stored candidate outputs no gain (18/18, 6/7), fish-body fuzz falsely sent to Care08. Protocol fail-closed for invented/high-risk IDs, network error, out-of-scope, all pending-only; repo lint PASS. **No semantic candidate module imported by Shadow or public routes**, no embeddings/authority changes/production release. After two no-improvement rounds, switch Product to observed-object/source relation typing and new blind tests. Full record `evals/aquarium-qa/M0_SEMANTIC_CANDIDATE_FROZEN_25_PRODUCT_RETHINK_2026-11-03.md`.

## 2026-11-03 — Returned to Aqua RAG M0: Care08 local retrieval boundary fix; real model network blocked
- Verified live index counts 1711, 34 pending Care summaries /203 pending actions. Care08 brown-dust missed despite lexical rank1 and fish-body black fuzz falsely matched algae via unrelated plant mention; narrow local V2 observation-facet fix (6 positive, 8 negative actual canonical-index cases, 0 authority promotions), existing Care04/06/19 tests and TS pass. Confirmed original publisher sections; three Care08 parent claims split 10 candidate atoms, all pending. Real model 4/4 attempts failed at stream fetch; minimal diagnostic confirms DNS works but TLS ECONNRESET before HTTP, no source of TLS reset proven. Release gate exit2, M0 FAILED, V2 not wired into main site. No VPN/config, Gemini UI, Git or Prod mutation. Report`evals/aquarium-qa/M0_CARE08_RETRIEVAL_SOURCE_AND_MODEL_NETWORK_STATUS_2026-11-03.md`.

## 2026-11-03 — Original 16:9 Triptych → 3×1:1 step cards + independent 3:4 cover contract restored
- User corrected prior assistant geometrical misunderstanding. Full 136-runtime-asset scan found 0/102 physically square steps, all mislabeled `_1x1`, plus 1/34 exactly 3:4 covers. Proven upstream specification drift: old Antigravity prompt actively requests 412×561 vertical step pages. Corrected own 136-scene brief and prior 5-image prompt to obey the industrial SOP. Added pixel-accurate Python CLI + Sharp cropper and synthetic original image test 1920×1080→3×640×640, correct sequence/safe no-overwrite/wrong-ratio rejection PASS; geometry release gate remains exit2. No live image modified, no Gemini UI/Git/Production. See `evals/visual-audit/AQUA_TRIPTYCH_1TO1_SOP_RESTORED_2026-11-03.md`.

## 2026-11-03 — Image remediation pilot and fail-closed audit (no UI or image mutation)
- Authored reproducible `scripts/audit-care-image-approval.mjs` and SHA/canonical-guide keyed manifest for 81 newly placed images: 5 known visually invalid, 76 need review, 0 approved; fail-closed release check exit2 confirmed, runtime unconditional approval bug still present. Prepared narrowly scoped full repair brief for Antigravity with five exact first-wave assets, safer visual semantics and no generated text/medication numerics. No images overwritten, Gemini UI left untouched, no Git/Production. See `evals/visual-audit/ANTIGRAVITY_5_P0_IMAGE_REPAIR_PROMPT_2026-11-03.md`.

## 2026-11-03 — User requested visual review of newly updated Aqua Care images
- Reviewed 79 replaced steps +2 replacement covers as full contact sheets and inspected high-risk original pixels. 34-guide catalog paths all exist (136/136), new 79 bytes identical to candidate files, but severe Chinese typography, watermark, anatomical/semantic mismatch and mobile scaling problems mean artwork NOT release-ready. Existing CareEncyclopedia component unconditionally approves every image. Wrote scoped read-only audit report and kept parallel Gemini UI untouched; no bulk approval, no Git/Production. `evals/visual-audit/CARE_GUIDE_81_IMAGE_RELEASE_REVIEW_2026-11-03.md`.

## 2026-11-03 — Care04 cloudy-water observational field regression and source candidate audit
- Original lexical+Shadow test proved milk/rice-water/cloudiness descriptors and fish-eye mixed question lost current Care04 summary before model due to first divergence in field facet extraction; scoped observation change only, preserved water vs fish eye vs aquatic plant identity and negation; 5/5 positive+7/7 negative real-index tests, original 9/6 and Care06 tests PASS. Merck/retailer public source locators split 3 parent claims into 9 candidate atoms, 0 reviewed/citation promotions. Real configured model 4/4 responses: 3/3 cloudy Care04 pending, 1 eye-only excluded; 0 fake citations. M0 science FAILED, local only, no Git/Production. Report `evals/aquarium-qa/M0_CARE04_SOURCE_RETRIEVAL_REAL_MODEL_2026-11-03.md`.

## 2026-11-03 — Care06 source candidate audit, local Shadow facet rescue
- Five exact public source sections reviewed as candidate-only locators: 3 canonical Care06 parent claims split into 11 scope-limited atomic candidates, none source-authorized. True model unseen holdout Care06 pending candidate coverage 2/3 -> 3/3 after proven lexical Top12 omission, via conditional canonical summary facet discovery only in opt-in Shadow; fish-eye/fin false matching RED->GREEN, 0 fake citations, existing retrieval negatives hold. M0 scientific signoff still FAILED; no Git/Production. `evals/aquarium-qa/M0_CARE06_SOURCE_FACET_RESCUE_2026-11-03.md`.

## 2026-11-03 — V2 uncited appearance-to-safety inference restricted
- Actual prior model response incorrectly inferred low oxygen/toxicity risk from normal swimming with no approved source. New narrowly scoped uncited observation safety calibration; captured real model case RED→GREEN and end-to-end mocked Shadow tokens PASS; citations/negations protected, no review-status or source promotion. Stage M0 FAILED, local only. `evals/aquarium-qa/M0_V2_NORMALITY_NOT_SAFETY_INFERENCE_2026-11-03.md`.

## 2026-11-03 — M0 Care19 atomic source locator pilot, no approval
- Four real source websites checked; 3 SHA-pinned compound claims decomposed into 8 atoms (6 direct source candidates, 1 conditional, 1 unsupported). Candidate map + fail-closed test saved. No scientific review promotion, no Gemini UI, frozen Compatibility, Git, or Production change. M0 FAILED. Report: evals/aquarium-qa/M0_CARE19_SOURCE_ATOMIC_QA_2026-11-03.md.

## 2026-11-03 — Reviewed fact vs unsupported claim fallback contradiction, real browser fix
- Observed live V2 Neon Tetra source-verified 8 [S1] plus generic “not supported” final contradiction. Isolated first divergence to a failed generated cited sentence's global fallback concatenated after independently grounded structured field; exported shared fallback and removed it only when a valid reviewed structured anchor exists, preserving all other fail-closed claims and untrusted source exclusion. Unit RED→GREEN, 390px fresh real browser confirms sole 8[S1] with one original link; oil-film remains 0 citation/1 provisional reference and an unproven inference (not declared solved). Added actual phrasing “最常见是” to conservative uncited calibration fixture. Report`evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`. M0 FAILED, no Git/Production.
## 2026-11-03 — V2 source candidate != actually cited source + unsupported certainty calibration (local)
- Proven RED browser: admitted reviewed candidate displayed as reviewed/linked even when final citations were empty. Scoped V2 preview to candidate during retrieval, final actual-citation intersection and only used original URLs. 390/1280 chromium GREEN. Added safe uncited-frequency/diagnostic hedge after citation and treatment gates without modifying source-authenticated numeric facts or negative assertions; true LLM four-query comparison captures raw/final. A reusable provenance ledger records actual cited 1/4, pending candidate2/4, no final citation3/4, no fake references/model errors, without calling unverified model content scientifically correct. Existing TS and source tests PASS, M0 still FAILED, Production BLOCKED; no staging/push/deploy. `evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`.
## 2026-11-03 — Chat reading layout and empty answer first-divergence repair (local)
- Both Aqua preview and main care drawer had verifiable chat UX defects: repeated body auto-scroll on each SSE token, main drawer composer at top while whole drawer scrolled. Scoped SHA edits to independent messages scroller, sticky visible composer at bottom, one-time new-turn anchor, collapsed initial prompts; 390/1280 actual browser + manual history reading PASS. 5 risky-intent replies no longer 43-char generic service denial but remain safe delegated; normal answer structure not forced to 5 sections; actual 2 repeated followups no longer generalize clean filter cotton to all blockages. Existing V2 citation and TypeScript regressions PASS. 34 Care guides still unreviewed, main remains legacy assistantService and V2 Shadow local opt-in only. Production BLOCKED / M0 FAILED. Evidence `evals/aquarium-qa/M0_CHAT_USABILITY_AND_ANSWER_RELEVANCE_2026-11-03.md`. No staged/commit/push/deploy.
## 2026-11-03 — Field-aware canonical Care retrieval + reviewed structured-fact anchor LOCAL PASS, release still BLOCKED
- Original 2×9 real model unreviewed-care pilot 3/5 and 3/5 caused by false LLM relevance rejection; replaced experimental pending-summary rerank with explicit observed-feature overlap between question and existing canonical source text, includes negation/direction logic and safe off-by-default isolation. Real model 5/5 targeted, 2/2 variants, 4/4 independent new, 4/4 negative, 3/3 high-risk; 390px real page displayed pending-guide provenance. Separate source-only line from human-reviewed species minimumGroupSize field preserved Neon Tetra minimum8 citation in 3/3 real repeat vs 0/3 before; cannot authorize unsupported model claims. Publisher URL from reviewed registry now supplied to preview; full browser link click not yet revalidated. Four care guides 12 distinct current text claims packet 0 reviews, initial Merck/Seachem partial corroboration only, no automatic source promotion; contradictory unplug/run action guard RED→GREEN. Unit/TS PASS, local quality gate PASS but release exit2/BLOCKED. Report`evals/aquarium-qa/M0_FIELD_AWARE_KNOWLEDGE_AND_REVIEWED_FACT_LOCAL_ACCEPTANCE_2026-11-03.md`. No Git/Production/Gemini changes, M0 FAILED.
## 2026-11-03 — RAG real KB pilot two-round failure + RETHINK (default OFF)
- Implemented controlled unreviewed Care summary editorial-context second lane alongside unchanged reviewed-only fact citation. Current V2 Shadow exposes pending provenance if test opt-in, but the experiment defaults OFF after failing two real model trials of 5 low-risk + 2 high-risk + 2 novel questions each: target context 3/5→3/5, novel 0/2→1/2, high risk delegated2/2, no unauthorized citations. All 7 gold target summaries in original lexical candidates; the first divergence is unreliable model relevance filtering. One reranker prompt revision gave no durable improvement and was reverted (no third patch). Source status remains pending, user UI/production unchanged. Unit/SSE/claim and TypeScript PASS, product check intentionally exit2/FAILED. Scope now Product RETHINK to field-aware gold passage/reviewer validation. `evals/aquarium-qa/M0_V2_PROVISIONAL_CARE_PILOT_RETHINK_2026-11-03.md`.
## 2026-11-03 — Care Detail user-visible review badge cleanup and narrow negated-drug false-positive fix LOCAL PASS
- `src/pages/CareEncyclopedia.tsx`: one plain-language guide-level source review notice and expandable source links; ordinary step-level draft badges suppressed, real treatment blockers retained, false verified/scientific step claims removed. `src/data/careEvidence.ts` narrowly rejects only a single explicitly negated generic bath from drug-prescription matching, preserves positive/second drug mentions. Registry still 0 signed, 34 guides/203 actions, 2 white-spot treatments remain blocked. RED→GREEN tests, old admission/execution guards, 6/6 real mobile/desktop bilingual Playwright cases and TypeScript PASS. Local-only; no Git push/deploy, no unrelated Gemini UI rewrite. Report `evals/aquarium-qa/M0_CARE_DETAIL_REVIEW_STATUS_LOCAL_ACCEPTANCE_2026-11-03.md`. Overall M0 RAG FAILED.
## 2026-11-03 — RAG no-grounding first divergence: pending Care knowledge excluded, retrieval ranking separately wrong
- Inspected canonical 1711 retrieval records and V2 review/corpus gate. All 34 Care summaries and 203 Care actions are pending, hence cannot enter current reviewed citation lane; 819 reviewed species facts can. Saved 30 real LLM questions re-evaluated read-only: 25 had Care summary top12, 21 action top12, 7 strong summary keyword candidates (2 high-risk); real reviewed source admission only 3, all repeated neon minimum-group question. Some candidates are semantically unrelated even when top scored. Next local-only dual-lane provisional summary experiment scoped with explicit provenance, no source promotion or prescription authority; independent acceptance and stop rule in `evals/aquarium-qa/M0_V2_KNOWLEDGE_ADMISSION_FIRST_DIVERGENCE_2026-11-03.md`. No RAG system production modifications this turn, no Git/Production, M0 FAILED.
## 2026-11-03 — Ask Aqua V2 cause-first instead of universal 'do these steps' reply
- Proven first divergence: real model on guppy head/mouth symptom answered mostly observation tasks because systemPrompt forced 2 operations and UI rendered all bullets as operations. Changed only unmounted V2 shadow prompt intent rules and independent preview markup: cause questions show 2–3 condition-dependent hypotheses and discriminating signs before advice, fact/how-to not forced into causes. Actual DeepSeek on guppy, plant and filter + 390/1280px Playwright guppy both showed three distinct possibilities as non-procedural rows; no inline JS errors, no raw Markdown. Regression RED→GREEN, old V2 suites and all TS PASS. Preview 4178 refreshed, no Gemini/Compatibility/Production change. `evals/aquarium-qa/M0_V2_CAUSE_FIRST_REAL_BROWSER_QA_2026-11-03.md`, M0 still FAILED.
## 2026-11-03 — Aqua V2 local preview accessibility: IPv6 ::1 + user-owned one-click launcher
- On repeated "can't open" report, Mac existing 4178 server actually HTTP200; browser-side cause unobserved. Actual direct ::1 failed, so added IPv6-only loopback listener to existing IPv4 127.0.0.1 server and exact same-origin allowlist; retained cross-origin 403, real model SSE. Verified independent port then replaced original 4178: IPv4/localhost now IPv6/::1 all 200, Chrome open sent. Added executable `scripts/open-aqua-v2-preview.command`: one-click local Terminal-owned start or open already-running Chrome, no permanent login service. No Git/Production/Gemini UI change. `evals/aquarium-qa/M0_V2_LOCAL_PREVIEW_ACCESSIBILITY_2026-11-03.md`; product RAG M0 FAILED.
## 2026-11-02 — User screenshot three-turn V2 reply: context-priority editorial guard and real Markdown visual hierarchy
- Real-model replay located user fact "previously laid eggs" in history but underweighted by system instructions, causing repeated vague replies; preview HTML doubled backslashes in JS regex and rendered plain wall of Markdown. Built generic history-correction and compact Markdown contract, pre-output unsupported quantified-action guard, safe DOM answer sections and small folded source notes. Unit regression RED→GREEN; original V2 tests and TypeScript PASS; real Playwright three-turn original messages produced 1 lead/2 headings/2 actions/1 follow-up per turn, last reply explicitly used prior reproductive history, no raw markdown and no 20–30% water changes. Restarted local4178 preview; no Gemini UI, Git, Compatibility, Production changes. `evals/aquarium-qa/M0_V2_SCREENSHOT_FIRST_REPLY_EDITORIAL_FIX_2026-11-02.md`; full M0 RAG answer science still FAILED.
## 2026-11-02 — First human-visible independent Aqua V2 local web preview with actual Gemini-safe backend
- User could not see V2 effect in website. Built isolated `scripts/aqua-v2-preview.html` and loopback-only `scripts/serve-aqua-v2-preview.ts`, started bounded WebCodex job at `http://127.0.0.1:4178` on project Mac. Actual HTML text entry, true stage signals, DeepSeek text delta SSE, contextual subsequent turn, source/generic label. Verified HTTP GET/POST200, malicious foreign-origin POST403, 69 genuine token chunks; headless Playwright 390px mobile and 1280px desktop 2-turn real conversation no page errors/overflow. Explicit lab safety banner and 16-call quota. Never replaced Gemini UI or formal Aqua API; the 30-answer product QA safety/citation gate still FAILS, single M0 unchanged. Evidence `evals/aquarium-qa/M0_V2_INTERACTIVE_PREVIEW_LOCAL_2026-11-02.md`.
## 2026-11-02 — 30 real-model V2 holdout answers: execution works, PRODUCT ACCEPTANCE FAILED
- Ran actual local Alibaba DeepSeek against current V2 Shadow on 30 synthetic but non-canned inputs (28 unique questions, 3 neon minimum group repetitions), preserved full raw answers and stages in two JSON files. 30/30 replies, 26 LLM + 4 delegated, no transport errors, local median 2.831s and observed P95 7.1s among model calls. Only 3/30 responses admitted any relevant reviewed source (all same repeated query), and only one retained the proper citation; found repeated answer inconsistency and high-risk generic advice for oxygen, new tank live indicators, unsupported water-change quantities, urgent electrical safety, unconditional stocking. Built read-only fail-closed product QA evaluator exiting 2/FAILED, documented in `evals/aquarium-qa/M0_V2_30_REAL_QUESTIONS_QA_2026-11-02.md`. Existing V2 unit suites and current full TypeScript PASS. No business/RAG logic fix, Gemini UI edits, Git staging, commit/push or Production actions. Unique M0 remains FAILED.
## 2026-11-02 — Build contention: Gemini UI TypeScript errors are separate from V2 backend
- All targeted V2 claim/source/relevance/SSE tests PASS. Full `npm run lint` currently FAILED only `src/pages/CareEncyclopedia.tsx:3141` (2 TS2339 on `CareTopic.steps`), outside this assistant's edit scope. 8 V2 source/test roots with 1,076 transitive TypeScript modules independently 0 errors. No Gemini UI edits, no false full-repo PASS claim, no Git staging/deployment.
## 2026-11-02 — V2 Shadow source-backed claim gate RED→GREEN, but real-model false negatives and source-free numeric actions still BLOCKED
- Added `apps/api/src/aquarium-qa-v2-claim-verifier.ts`: per-cited-sentence guarded model review, actual same-source verbatim quote and numeric quantity matching; edited only unmounted `aquarium-qa-v2-shadow.ts` to withhold source-backed draft before verification and emit `verifying_claims` true stage. New tests first RED for hallucinated 30-day fish survival [S1], then GREEN; positive group minimum8, fake numbers, ID mismatch, verifier outage PASS. Existing V2 history, source relevance and SSE unchanged PASS; TypeScript PASS. Two real positive DeepSeek runs showed intermittent unjustified removal of 8–10 group claim; source-free mini parrot answer still produced ungrounded water-change fraction and fasting duration. Do NOT call V2 fully safe or publish. Gemini-only UI untouched; handoff schema documented. Report `evals/aquarium-qa/M0_V2_CLAIM_SUPPORT_GATE_2026-11-02.md`.
## 2026-11-02 — Gemini UI-only and V2 backend concurrency; RAG evidence relevance gate applied in Shadow
- User agrees parallel ownership, no frontend file edits. Added generic model-based question-to-document rerank `apps/api/src/aquarium-qa-v2-evidence-relevance.ts` and narrow V2 Shadow integration: reviewed source must also match specific question; fail closed for irrelevant or failed assessment, low-risk normal answer still allowed. Live DeepSeek screenings: mini-parrot color four irrelevant social docs removed, neon minimum group one reviewed grouping source retained; actual LLM streamed with real stage progress. New tests pass alongside V2+SSE, no knowledge or Compatibility modifications. UI event contract `docs/AQUA_V2_GEMINI_UI_HANDOFF_2026-11-02.md`, report `evals/aquarium-qa/M0_V2_SOURCE_RELEVANCE_GEMINI_HANDOFF_2026-11-02.md`. Claim verification, embeddings, UI integration and Production remain not tested, M0 FAILED.
## 2026-11-02 — Local V2 open RAG Shadow implemented: actual KB/reviewed sources → history → DeepSeek SSE
- Added isolated backend orchestrator `apps/api/src/aquarium-qa-v2-shadow.ts` and unmounted local SSE adapter, plus tests for non-template answers, multi-turn history, pending Care exclusion, Compatibility/medication delegate and actual localhost stream events. Three real Alibaba DeepSeek streaming responses: 70/67/82 chunks, 4 genuine progress stages, low-risk no-KB general answer instead of static refusal. Model claim support vs citation content NOT verified; lexical retrieval still active, no embedding/rerank. V2 backend local subset only; no app route, prod, Git or source authority changes. M0 FAIL; report `evals/aquarium-qa/M0_V2_SHADOW_OPEN_RAG_STREAM_LOCAL_2026-11-02.md`.

## 2026-11-02 — V2 product RAG architecture RFC; local LLM confirmed callable, generator blocked by routing on many questions
- Genuine local Alibaba MaaS DeepSeek flash model probe HTTP200 (~656ms). On 16 selected different user questions with real local retrieval and a tracing generator stub, 13 triggered retrieval but only 7 reached generation. Current `defaultAnswerGenerator` prompt prohibits all knowledge outside supplied evidence, keyword TopK + special-case early-return paths explain why ordinary questions can get irrelevant or canned results despite model being configured. Proposed separate LLM semantics/general low-risk answer + RAG qualification + deterministic safety/Compatibility architecture in `docs/AQUA_QA_V2_LLM_FIRST_RAG_ARCHITECTURE_RFC_2026-11-02.md`. No V2 implementation or Git/Production writes; sole M0 still FAILED.

## 2026-11-02 — Mini-parrot red body-colour observation misrouted to breeding/social facts
- Screenshot and real local Answer Service exposed colour-only questions incorrectly classified as species `kb_answer`, using reviewed social territory information with no causal colour evidence. Minimal safe symptom-triage first-reply branch distinguishes whole-body vs focal redness, checks breathing/feeding/behaviour without medical or breeding claim and suppresses misleading citations. New four-input RED→GREEN test with exclusions for reproduction, acute breathing, gill issues, negations, shrimp and tank-water colour. Former M0 3-turn breeding and symptom tests + TS lint PASS. No Compatibility changes, no Git stage/commit/push/deploy. Full M0 FAILED pending actual browser/SSE/cloud and Care03 authority. Evidence `evals/aquarium-qa/M0_MINI_PARROT_COLOR_INTENT_FIRST_DIVERGENCE_2026-11-02.md`.
## 2026-11-02 — RAG minimal-bundle candidate 181→138; Oscar frozen contextual caution regression caught and preserved
- Isolated Git HEAD+QA graph selective source experiments: 122 incomplete build/112 TS errors, 128 (8 TS errors), 134 full build/type PASS but real Oscar contextual-temperature rule RED; added existing four reviewed domain/engine/temp-source/adapter code files (no changes to their source) to yield 138 overlays. Final lint+full build PASS, 5 targeted compatibility/identity/Care03 regressions and compiled API/zh+en Care/QA/Compatibility browser PASS. 43 changed files excluded are not 'unnecessary product work'; many correspond to accepted Aquarium/Compatibility/Search/Collection/admin/typography changes. Durable SHA-guard `scripts/check-aquarium-m0-slim-selection.mjs` and browser `scripts/test-aquarium-m0-slim-138-candidate.mjs`; release still BLOCKED, no full UX equality or model/SEO/professional admission. Report `evals/aquarium-qa/M0_SLIM_138_TECHNICAL_CANDIDATE_2026-11-02.md`. No Git/Production mutation.
## 2026-11-02 — M0 live Production Q&A route absent in deployed commit: exact first divergence proved
- Latest authenticated Vercel READY Production Oct23 `5f573a7d`; both public Q&A OPTIONS HTTP404, while health GET200. Read exact Git tree: deployed commit missing router/service/CareQaPanel currently UNTRACKED in Mac worktree. First divergence release source, before model or retrieval. Public health provider deepseek-v4.1-flash configured only, no production inference performed. New non-mutating live release route gate `scripts/check-aquarium-m0-live-route-readiness.mjs` returns actual BLOCKED and refuses false green; negative mock proof `scripts/test-aquarium-m0-live-route-readiness.mjs` PASS. No source/domain/model change, no stage/commit/push/Production writes. M0 still FAILED; report `evals/aquarium-qa/M0_PRODUCTION_LIVE_QA_ROUTE_GAP_2026-11-02.md`.
## 2026-11-02 — Protected 58 Phase2 batches source registry verified; offline publisher-precedent audit corrected
- 58 frozen-shared-path Phase2 authority data batches 519 fields, 229 supported, 290 unknown and 679 source references: zero missing source IDs or supported/unreviewed conflicts, zero supported→unknown merge regressions and unknown numeric water-change intervals. Separate audit found 132 first-supported-vs-canonical-merge citation differences, four affecting supported feeding records. Offline source-family research audit incorrectly chose older sources; changed its **read-only audit source getter**, NOT production authority or source metadata, and added environment-selected temp output for safe dry validation. RED→GREEN source parity test and protected batch structure/22 care merge regressions PASS; no generated default matrix overwritten. Claim scientific accuracy and real M0 still BLOCKED. Report `evals/aquarium-qa/M0_PHASE2_58_BATCH_SOURCE_PARITY_2026-11-02.md`.
## 2026-11-02 — 82 shared source audit: exact trade-name identity-held cohort change, no business code rewrite
- 82 frozen-path-risk source files separated: 58 authority batches, 5 verdict-chain code, 9 identity/catalog, 8 shared, 2 registry projection. `scripts/test-compatibility-runtime-rule-dedup.ts` initial RED 11026 pinned pairs vs 10878 current; 148 loss exactly one new `sp_0056` trade-name hold vs old 149 eligible fish. Explicit source-supported *Heros severus / efasciatus* identity ambiguity must not be bypassed simply to restore test count. Minimal **test-only** adjustment verifies hold, historical archived profile, 148 eligible fish and user-facing insufficient_data plus identity-confirmation action; 10878 pairs, 27531 rule instances zero semantic+scope duplicates. Hard-block/identity/temperature and multispecies, 7260 8/8-ready pair matrix, lint PASS. No data, verdict code or source review flag modified. Full 82 source approval and M0 remain BLOCKED. Report `evals/aquarium-qa/M0_PROTECTED_82_IDENTITY_PAIR_AUDIT_2026-11-02.md`.

## 2026-11-02 — M0 isolated 181-source build and TypeScript type-only dependency closure
- Current HEAD archive +176 source overlays in isolated /tmp built full npm pipeline PASS; **actual isolated TypeScript lint RED** exposed 5 modified/untracked type-only dependencies excluded by esbuild: diagnosis.types, knowledge.types, retrieval.types, aquaguide.repository types, src/types. TypeScript Program inventory added 16 type-only files to previous 547 runtime files. Overlay only 5 additional changed files, final union 563 sources with 181 changed/untracked (106 untracked/75 modified), `npm run lint` PASS and `npm run build` PASS in isolated candidate.
- Actual generated API bundle Q&A routes HTTP OPTIONS200, zh/en Care03 compiled browser at 390/1440 and Q&A entry PASS. SEO static pages skipped absent real Git release context; no real model request. Existing source-closure guard upgraded to pin type-only SHA and change counts, Git index unchanged. No Production/commit/push/deploy. M0 remains FAILED; qualified Care03/82 shared/frozen-name review and Vercel model network remain BLOCKED. Detail `evals/aquarium-qa/M0_ISOLATED_181_SOURCE_BUILD_2026-11-02.md`.
## 2026-11-02 — M0 release source closure expanded to full frontend + Vercel control preflight
- Replaced false confidence from a 14-import chat-only frontend scan: new actual src/main.tsx frontend graph 478 inputs (76 untracked/65 modified), API 358 (89 untracked/36 modified), de-duplicated 547 required runtime source imports with 105 untracked+71 modified. 82 changed inputs flagged by name for protected Species/Compatibility/identity review. Enhanced existing read-only source-closure manifest + acceptance script: SHA/Git status/actual frontend route inclusion/union counts, Git index unchanged. Gate PASS as a **correct BLOCKED release decision**.
- Read-only inspection: checked-in vercel.json disables auto Git deployments (`* false`, `main false`). Full `npm run build` also regenerates admin/SEO content and assets; avoided full combined build in shared dirty worktree. No stage/commit/push/deploy/config/DB action. Existing independent professional Care03 and production-model gates remain BLOCKED. Report `evals/aquarium-qa/M0_FULL_WEB_API_RELEASE_PREFLIGHT_2026-11-02.md`.
## 2026-11-02 — M0 Care03 candidate-source coverage: six unlisted action–publisher pairings
- Existing canonical atomic packet (22 claims, six Care03 actions) compared with older six-action candidate packet; detected 6 source associations present only in claim-level mapping. Added fail-closed deterministic comparison to canonical `scripts/test-aquarium-qa-m0-care03-atomic-claim-review.ts`, appended gap table to original review report; removed an accidental duplicate matrix/test created during cross-session overlap. No source registered/reviewed or language model changed. Claim gate, candidate gate and 203-action pending audit PASS. Care03 and full M0 still BLOCKED for qualified review, remote model and release closure. No Git stage/commit/push, Production deployment or DB writes.
## 2026-11-02 — M0 Care03 precise claim-level source review packet (no promotion, no release)
- Independently checked RSPCA UK/AU and Merck publisher sources and split six current Care03 compound actions into 22 reviewer-ready claims (16 direct original candidates / 5 conditional / 1 editorial inference). File `evals/aquarium-qa/m0-care03-atomic-claim-review.v1.json` uses current Guide/action SHA and explicit `pending` for every claim. New `scripts/test-aquarium-qa-m0-care03-atomic-claim-review.ts` PASS verifies 22 unique claims, six actual action IDs, 4 original source locators, SHA/candidate sync and 0 unauthorized review promotion. Existing candidate gate and 203 pending action audit PASS.
- No alteration to established Care guidance, RAG runtime, source-reviewed metadata, frozen Compatibility, Git index, provider keys or Production. Independent qualified action reviewer still required; M0 FAILED. Evidence `evals/aquarium-qa/M0_CARE03_ATOMIC_EVIDENCE_REVIEW_2026-11-02.md`.
## 2026-11-02 — M0 #01 fishless-vs-fish-in emergency Care03 source scope repaired; browser trap proved and fixed
- RSPCA UK/AU and Merck originals contradict any interpretation banning fish-in water changes; amended only Care03 avoidance statement Chinese+English and Chinese canonical snapshot to differentiate empty-tank cycling from fish-in abnormal water rescue. First English browser RED found semicolon split dropped final caution. Removed internal EN separator, real 390zh/1440en Guide PASS, Q&A real Express SSE two viewports PASS. Regenerated 203 candidate bindings and 34 Guide hashes, repinned six-action source candidate packet (new Guide SHA `b15ed25f78447ab7f30c4a08f50ea4e3198c45352e86f58c0ba1f768992b5c42`, action SHA `76146e99b522ab66b4677d8cfc427a2e16a761dc3cbb774686d6090094a13a8b`); no approval elevations.
- Source boundary, candidate, cycling, first-answer, audit, lint, frontend/API build PASS. Still 0/203 expert-reviewed Care actions, no Production or Git action. Report `evals/aquarium-qa/M0_CARE03_FISHLESS_FISHIN_SCOPE_2026-11-02.md`; M0 FAILED.
## 2026-11-02 — M0 #01 Care03 pending KB answer misrepresented as cited result, local gate repaired
- Real current local service showed `kb_answer` grounded to 3 Care03 units marked pending, but 0 eligible citations and unverified action review; source display/knowledge progress overstated authority. Scoped low-risk fishless-readiness path now gives actionable uncited first answer with explicit pending-review limit, `answerMode:null`, empty grounding/sources and correct `answerableFromKnowledge:false`. No source review flag, guide text/SHAs or Compatibility change.
- New RED→PASS 2-input QA plus reviewed Species negative; 390/1440 actual compiled-site/Express SSE browser and screenshots PASS. Existing Care03 safety/candidate gate, 0/203 signed audit, #09, breeding, lint+web+API build PASS. M0 total FAILED due professional Care03, release closure and Vercel inference remaining. Detailed `evals/aquarium-qa/M0_CARE03_FIRST_REPLY_AUTHORITY_GATE_2026-11-02.md`. No Git stage, commit, push, production env or DB change.
## 2026-11-02 — 132 citation-list mismatches triaged, 3 visible feeding attributions corrected (local)
- Source/status analysis across 100 authority batches: 127 same-unknown care and 1 same-unknown feeding plus 4 same-supported feeding. All cited IDs registered `reviewed`; no source-review-status mismatch. Real direct feeding UI profile source mismatched selector sources for sp_0013, sp_0475, sp_0447; sp_0431 retained existing inclusive citations. RED→GREEN 177-direct-species test, exactly 3 source-set changes; no other display source changes or unreviewed feeding-frequency/portion promotion. Unregistered profile source negative PASS.
- Local minimal patch `src/modules/knowledge/speciesFeedingPresentation.ts` only changes citation attribution when latest reviewed_supported authority includes exact currently shown profile's registered reviewed source URL; underlying source/batch, Compatibility verdict and Care22 reducer unchanged. Feeding presentation + evidence-boundary and Compatibility regressions, lint/web/API build and read-only release-manifest guard PASS. `evals/aquarium-qa/M0_132_CITATION_DIVERGENCE_TRIAGE_2026-11-02.json`. No Git stage/commit/push, Production/model config change. M0 FAILED, no expert source signoff implied.
## 2026-11-02 — M0 22 feeding-only/care authority merge conflicts repaired (local only)
- Diagnosed 22 earlier registry-reviewed care supported fields wrongly overwritten by later feeding-only Batches 50–53 reviewed_unknown in aggregate reducer; intermediate unknown required looking back further than previous merged value. Added RED→GREEN complete 22-case guard and precise reducer condition. 22 preserved old citations; no other field change, 132 different citation-selection differences held. Read-only release manifest refreshed; source provenance per case recorded at `evals/aquarium-qa/M0_CARE22_AGGREGATE_SCOPE_FIX_2026-11-02.json`.
- Regression: batch 50–53 and all 50–100 PASS (51), species/Compatibility focused 5 PASS, lint + web/API build PASS. Batch31/40 direct static environment historical checks failed independently of aggregate fix; not declared green. `SpeciesDetailDialog` aggregates care boundary sources (previous no-consumer statement corrected), user-visible impact not evidenced. No source status promotions, Compatibility verdict modifications, Git stage/commit/push, provider config or Production. M0 overall FAILED.

## 2026-11-02 — M0 shared 72-file diff and actual authority collision audit
- Audited current release graph 72 shared/protected-named changed files by SHA, Git/diff shape and owner: 59 phase2 registry/batches, 7 identity/catalog, 2 Compatibility, 4 species. Ran 62 distinct bounded local contract tests PASS (11 identity/species/compat + batch 50–100 x51); no evidence of a failed tested compatibility case, but no exhaustive scientific audit.
- Found first new authority-inconsistency evidence: 344 duplicate species-field batch entries, 22 care fields with aggregate later `reviewed_unknown` vs best-selector prior `reviewed_supported`, 132 further citation selection differences. No direct src/apps aggregate accessor usage found; user-facing fault not claimed. Keep frozen semantics unchanged, require citation-level review rather than automatically restoring older reviewed status. Full evidence `evals/aquarium-qa/M0_SHARED_72_DIFF_REVIEW_2026-11-02.json`; source closure and M0 release BLOCKED. No Git stage/commit/push/Production changes.
## 2026-11-02 — M0 precise source-dependency release inventory (NO RELEASE)
- Measured independent esbuild graphs: full API 358 inputs (89 untracked/36 modified), isolated Q&A route 277 (87 untracked/24 modified), CareQaPanel component 14 (7 untracked/3 modified). Verified path Q&A→retrieval→speciesKnowledge→phase2 and compatibilityEvidence→catalog identity; 72 changed shared/protected-named Q&A dependencies need independent frozen-domain review (not automatically violations).
- Upgraded read-only release closure script to optionally produce SHA256+Git-status per-source snapshot. Manifest `evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json` generated; `scripts/test-aquarium-m0-release-source-closure.mjs` PASS with Git index unchanged, gate correctly BLOCKED/exit2. Existing code/rules/Production untouched, no staging, commit, push or deploy. M0 FAILED; see production route audit addendum.
## 2026-11-02 — M0 Production source-closure is real release blocker; local API build verified
- Read-only authenticated Vercel metadata: last Production 2026-10-23 READY from release/production; currently deployed `/api/v1/aquarium-qa/ask` and stream return OPTIONS404; local current API returns HTTP200 Allow POST. The Vercel router is serverless via the generated API bundle, not a static-only site. Local `npm run build:business-api` rebuilt 4.80MB route with working ask/stream HTTP OPTIONS; build tooling not declared broken.
- Actual esbuild bundle 358 source inputs, 89 not tracked in Git (26 of 29 Q&A/retrieval inputs missing). 191 modified tracked plus 827 untracked files in shared worktree. Added read-only `scripts/check-aquarium-m0-release-source-closure.mjs`, intentionally BLOCKED/exit2; no staging/commit/push/deployment or DB writes. Production model TLS remains NOT TESTED, #01 signoff BLOCKED. Report `evals/aquarium-qa/M0_PRODUCTION_ROUTE_SOURCE_CLOSURE_2026-11-02.md`. M0 FAILED.
## 2026-11-02 — M0 #12 live NOAA + local Qwen evidence and real UI PASS (local only)
- Cloud MaaS/Dashscope HTTP000 TLS fail confirmed. Current local Ollama Qwen installed; first local test hit expensive model discovery because NOAA navigation was provider-gated. Exact RED→GREEN test, removed only that provider coupling. Then real NOAA original verified HTTP200, Ollama HTTP200 gave empty content after ~69s; proof of `reasoning_effort:none` produced valid JSON in ~5.8s; scoped adapter strictly loopback OpenAI-compat Qwen3.5, RED→GREEN test. Cloud payloads untouched.
- Actual NOAA+local Qwen returned 1/1 verbatim passage in ~12.2s, `evidence_answer`; real 390/1440 compiled frontend→Express SSE→original+local extraction browser passed (~13.4s/5.0s), snapshots and real first-answer content recorded. Citation spoof/health/extraction failure regressions, lint and build PASSED. Report `evals/aquarium-qa/M0_12_LOCAL_SOURCE_MODEL_UI_EVIDENCE_2026-11-02.md`.
- **Overall M0 FAILED**: #01 reviewer, default/Production model egress and #17 mechanistic source gate open. No default environment change, provider key modification, GitHub push, Production deployment or DB writes.
## 2026-11-02 — M0 #16/#17 actual local HTTP/SSE browser validation PASSED
- Identified a test-evidence gap rather than another product code defect: earlier browser tests intercepted SSE. Added an isolated compiled-frontend + real Express streaming integration test, reusing actual answer service/KB and existing SSE emitter; no frontend/back-end product source changes. Both widths 390/1440, screenshot and locked #16/#17 three-turn sequences, 12 HTTP200 SSE responses, history 0/2/4, new conversation, reload PASS. External providers and persistence deliberately injected offline; not provider/scientific approval. Evidence `evals/aquarium-qa/M0_BREEDING_REAL_HTTP_BROWSER_2026-11-02.md`.
- Controller keeps M0 FAILED, #01/#12 BLOCKED; corrected stale BACKLOG 'NEXT #09' misleading item. No push, commit, Production or DB writes.
## 2026-11-02 — Screenshot breeding conversation repeat and color clue loss: LOCAL PASS
- Proven two first divergences: static unknown breeding option erased original `变红` and backend matched only one `暂未` phrase, so follow-up ignored the new observation and repeated generic egg/fry branches. Scoped fix only option payload and breeding answer formatter; no source approval, risk gate or Compatibility change.
- Local exact prompt tests RED→GREEN; 390/1440 browser real answer-service/KB via intercepted SSE and 0/2 history+reload PASS; original breeding tests, lint and build PASS. Report `evals/aquarium-qa/M0_BREEDING_NO_SIGNS_SCREENSHOT_FIX_2026-11-02.md`. Overall M0 FAILED; no push/deploy/Production.
## 2026-11-02 — M0 #01 Merck fish-food original + candidate-only source gate
- Read real Merck *Environmental Diseases of Aquatic Animals in Aquatic Systems*: fish food explicitly named as fishless-cycle feed source, but dosage unsupported; source is not bound to current Care03. Created SHA-pinned six-action candidate packet and a status guard preventing false 'reviewed' promotion; 3 local validations PASS. `care_03:avoid:2` compound caution still lacks fully direct original; professional reviewer/time/version absent. Stage BLOCKED/FAILED; no Care content, model, GitHub, DB or Production changed.
## 2026-11-02 — M0 #01 Care03 public-source admission audit: BLOCKED
- Rechecked real local Care03 Top3 scores and current manifest SHA; relevant retrieval works, but action units still pending, Guide manifest unverified and there is no qualified per-action reviewer/date. Independently read current public RSPCA UK/RSPCA AU/Merck original-page sections and mapped six Care03 actions. Found partial-direct-support gaps in fish-food method and combined filtration/water-replacement caution; no source or approval auto-promotion.
- `npm run test:care03-cycling-evidence` PASS, `npm run audit:care-evidence` PASS for integrity but 203 actions still pending. Report: `evals/aquarium-qa/M0_CARE03_SOURCE_ADMISSION_AUDIT_2026-11-02.md`. M0 FAILED; no product code, deployment, DB or git push.
## 2026-11-02 — M0 #09 first response no test kit: RED→GREEN local subgate
- Actual root reproduced: no-test-kit mild cloudy-water intent retrieved pending unrelated Care units, returned generic no-help; alternative phrasing used unrelated `kb_answer`. Added narrow helper `aquarium-qa-m0-low-tool-cloudy-water.ts` and early local KB-only scoped route in `aquarium-qa-answer-service.ts`; low-risk first observation **without any attributed source**. Hazard/dose/compatibility/frozen sections untouched.
- QA prewritten RED→PASSED two primary and nine negatives, real 2x HTTP SSE, 390/1440 browser with real local answer service+KB, preserved history/reload and screenshots; Care6, RAG25, keeper20/6 intent, chat/breeding, lint and build pass. Full report `evals/aquarium-qa/M0_NO_TESTKIT_FIRST_ACTION_2026-11-02.md`. #01 source signoff and #12 real SaaS model network still BLOCKED; M0 overall FAILED; no GitHub/Production/Supabase writes.
## 2026-11-02 — M0 conversational UI screenshot feedback: local compact chat + live stages PASSED
- User asked for dialogue-style answers, truthful visible step-by-step checking and each turn using prior context. Proven layout First Divergence: form precedes all messages, huge report decision card and only collapsed stage details; backend already keeps history and sends SSE actual progress.
- Under prewritten `.ai/M0_CONVERSATION_UI_CONTRACT_2026-11-02.md`, changed only CareQaPanel and CareAnswerView: composer below message thread, compact answer, visible actually-received stage labels, context-retained notice, clear only completed submitted input. Existing evidence links/risks/choices preserved.
- New Playwright 390/1440 screenshot+stage+history+reload test PASS; previous continuity/real local KB M0 browser tests PASS, lint and build PASS. Simulated SSE UI does NOT prove live external RAG or expert accuracy; full M0 remains FAILED, #12 remains BLOCKED. Screenshots/report under `evals/aquarium-qa/M0_CHAT_FIRST_UI_HANDOFF_2026-11-02.md`; no push/deploy/DB changes.
## 2026-11-02 — M0 #12 live model TLS diagnostic: BLOCKED, stop no-evidence fixes
- Real answer service NOAA verified HTTP200; Ali MaaS extraction never entered HTTP, error `aquarium_qa_maas_connection_reset_before_http`; 3149ms, zero accepted citations; safe uncited first answer. Independent local curl NOAA HTTPS200, current MaaS and generic Ali HTTPS both SSL connect HTTP000. Lower-level network root unknown, no fake model/KB blame.
- Existing narrow source-first/mock quote integrity/individual safety/failure provenance tests PASS, but no real model evidence answer or current Production UX QA. Controller recorded source `evals/aquarium-qa/M0_SLEEP_EXTERNAL_BLOCKER_2026-11-02.md` and suspended further speculative #12 edits until authorized/working model transport; M0 still FAILED, next #09 only. No product code/config/deploy/db writes.
## 2026-11-02 — M0 #16/#17 red→green local contextual breeding followups, QA and Controller handoff
- Proven long-observation follow-up First Divergence; edited only `aquarium-qa-answer-service.ts` and `aquarium-qa-breeding-investigation.ts`. Original followups now use last user-specified unique fish within a continuous topic, do not invent missing eggs or exact nest site, and react to eggs seen then missing.
- Pre-existing regression failed on nest location/uncertain cause wording and was repaired in the same bounded cycle. Real local 3-turn answer+KB and 4 negatives, Playwright 390/1440 mocked SSE wrapping real QA service 0/2/4 history and reload PASS; real configured #17 provider FAILED, fallback safe; cannot call full M0 passed.
- Added repeatable scripts, report `evals/aquarium-qa/M0_BREEDING_HANDOFF_2026-11-02.md`, two local UI screenshots; RAG25, keeper20, breeding/follow-up regressions, lint/build PASS. No GitHub, Vercel or Production writes.
## 2026-11-02 — Four-role collaboration protocol V1 + single M0 Stage Contract
- Classified user feedback as explicit long-term governance; created 9 structured durable rules in `.ai/AI_COLLABORATION_PROTOCOL_V1.md` and only active `.ai/ACTIVE_STAGE_CONTRACT.md`, installed Controller handoff into `.ai/WORK_PROTOCOL.md` and root Authority.
- M0 still exactly RAG #01/#09/#12/#16/#17; acceptance fixed before code, two-round same-root non-improvement stop including historic attempts. No independent science reviewer claim, no automatic frozen area changes.
- Governance documents only; no RAG code, tests claiming new feature PASS, production, Supabase, GitHub operations.
## 2026-11-02 — Stop-unbounded-repair scope and read-only 20-case audit
- No product source, DB or deployment changes. Ran 20 actual local answer-service/KB inputs (offline external provider deliberately disabled): 6 materially incorrect first-intent/context outcomes, 14 incomplete full review/UI/source gates. Mock frontend continuity passes but real answers to followups #16/#17 were out_of_scope. Outdated Search Guides browser test separately fails due old selector; current KB-first UI works.
- Created report `evals/aquarium-qa/RAG_DELIVERY_BOUNDARY_2026-11-02.md`, locked 5-case M0 and strict 2-cycle stop threshold; updated governance docs only. RETHINK current regex-driven free-QA orchestration, retain reviewed content assets and deterministic compatibility module. No push or Production.

## 2026-11-01 — Formal Aqua RAG E2E audit + two local decision-first repairs
- 1711 current real index units audited; 237 Care pending + 34 guide manifests unverified. Proven F02 Care19 false keyword match, L1/L2 missing user-action decisions, later external model extraction failure.
- Same 13 real keeper-style questions improved 11/13→13/13 structural/intent after two scoped unsourced action guards; 4/4 actual local Express SSE, keeper20 and RAG25 pass. Added machine and narrative audit reports under `evals/aquarium-qa`.
- One real Alibaba MaaS + original web request: 11.975s, fetched original 1, extracted 0, provider failed, not a live RAG success. No GitHub/Deployment/Production DB writes; review/governance and external source quality P0 remain open.

## 2026-11-01 — Production read-only audit + F02 early safety/model family (LOCAL)
- Verified Vercel project/date/region and stale Production SHA by authenticated read-only APIs; log history and no-error group provide no proof of deployed egress. Did not run backend production fetch probe, publish or deploy.
- Moved F02 non-electrical no-flow uncited answer to before any KB/provider call (symptom + electrical first), removed later duplicate. Added strict Fluval AC/07 exact-family recognition and refusal for mismatched/negated/appliance cases. Fail-on-network-invocation model test, 9 generic tests, 390px/1440px browser, RAG25, keeper20 and lint/build PASS. No Supabase/Production writes.
## 2026-11-01 — P01 local TLS pre-handshake root evidence + safe transport telemetry (LOCAL)
- Six bounded real source HTTP probes: local Node plant 0/4, unrelated NOAA 0/2, five `ECONNRESET` before TLS + one TimeoutError; DNS 198.18/15 fake-IP-class routing, curl plant HTTP 200. No definitive proxy or Production host diagnosis.
- Added source fetch error classifier with sanitized `tls_pre_handshake_reset` / DNS / timeout, no raw exception; injected test verifies source remains uncited. One-time report and reproducible no-model probe script created. Manufacturer Fluval AC/07 FAQ candidates collected but not promoted to RAG or model-specific repair.
- RAG25, keeper20, filter safety, plant source+quote and frontend build/lint regression PASS. No GitHub push, deployment or Production writes.
## 2026-11-01 — Plant P01: real citation attained, unsafe overdiagnosis fixed, bounded same-source retry
- First real MaaS+original page succeeded 6.7s but claimed user "most likely potassium deficient" and instructed supplements without evidence for THAT aquarium. Scoped plant answer guard widened for this exact live draft. The subsequent actual source-success run 11.1s returned cited conditional observation without dosing; separate 7.1s original network failure remained uncited and useful.
- Original URL one fresh GET retry only, splitting prior network deadline; 2-attempt injection gates and exact model bad draft regression PASS. Existing provider/source-rank and guide tests, 20 keeper/25 RAG, lint/build PASS. Still no source uptime conclusion or Production release.

## 2026-11-01 — F02/P01 true model source failure, bounded source-first plant route (LOCAL)
- Real F02 59ms safe preliminary no-flow/no citation. P01 25.6s Tavily+2 failed originals; newly independently seen Aqualabs exact article HTTP 200 once, then intermittent. Scoped exact-source-first low-risk observation reduced one actual no-evidence attempt to 6.5s, still ungrounded. Provider quote/source trusted only if current original verified. Exact URL trust not whole commercial site.
- Added 7 exclusions + false quote + safe/unsafe model draft and network failure tests; improved no-image-provided P01 first answer; retained F02 no-flow and established 20/25 RAG regressions. No Production, GitHub or Vercel changes.
## 2026-11-01 — NOAA-first fish-rest RAG speed and answer-quality local acceptance
- Scoped verified-navigation fast path to NOAA original then PMC review for low-risk generic fish night rest on live-verified Alibaba MaaS DeepSeek flash/pro profile; skip redundant translation + search, cap verified-page target one even under default config; no trust-policy relaxation.
- Actual two provider/model answers returned cited `evidence_answer` in 8.5s and 6.6s (earlier no-answer 27.6s; provider-only fail 32.9s). Second model text over-reassured individual; enforced conditional answer and max two prioritized steps in unsafe/overlong sleep drafts. Both source/no-source paths and old network/provider tests remain independent; no push/deploy/DB write.
## 2026-11-01 — First real upstream RAG answerability smoke + bounded fallback
- Real Alibaba MaaS Q&A 27.6s after verified original/quote but zero usable direct evidence → generic empty answer; next provider-only 32.9s with NOAA/PMC original-source network errors. Reproduced live weakness documented. No model credential printed or deployed.
- Added low-risk fish night-rest explicit preliminary observation when retrieval truly insufficient/failed; no source claimed, excludes species/urgent/disease/medication. New local regression and existing NOAA-backed stronger evidence route both protected. 27–33s research latency and site availability remain OPEN.

## 2026-11-01 — RAG third-turn context + validated rate limit + real HTTP (LOCAL)
- Fixed lost system-choice `extraContext` in next-turn history by persisting a bounded user-authored historyQuestion. Added 3rd-turn and same-tab reload tests in browser.
- Actual Express Aqua SSE+JSON question routes tested with current Guide, no paid model. Reproduced 20/IP/hour quota consumed by malformed 400 input; validate first, same cost limit retained, Retry-After exposed via CORS and rendered clearly. Real local HTTP: 23 invalid not counted; 20 valid accepted, 21st 429. Browser 390/1440 quota + prior reply retained; CORS/typing/build pass. No GitHub push or Production.
## 2026-11-01 — Care Ask persistent multi-turn chat + compact progress (LOCAL)
- Fixed immediate answer deletion on system choice/new ask, missing preliminary/supplemental turns from API history, result auto-scroll and navigation unmount losses. Added client-visible chronological answers with bounded same-tab session restoration and explicit new-chat reset. Compact honest progress with optional detail.
- New 390/1440 browser continuity gate covers both choice types, error, history request, reload/navigate and reset. Previous stream progress test updated to wait for new CURRENT answer rather than stale preserved DOM; Guide/gasping/care interaction/browser and lint/build PASS. No remote release.

## 2026-11-01 — Urgent safety5 local first-divergence repairs and evidence audit
- Resolved acute-classification errors for explicitly negated inversion/gasping, retained separately affirmed breathing distress, changed singular-to-group claim in symptom first action. Slow activity now enters nonacute symptom triage rather than false flip emergency.
- H01/H03 five user-facing safety actions mapped to current actual offline answer, 5 adjacent positives/negations, zero fabricated citations, Merck/RSPCA/AVS candidate publisher URLs marked `not_admitted`. Integrated bounded scope 5/5 into the 27-row pending professional review audit; no expert validation asserted. No remote publish or DB writes.

## 2026-11-01 — Species behavior action-scope gate, LOCAL
- Removed unsupported B01/B02 nesting/pairing interpretation and explicitly scoped mini-parrot reviewed socialBehavior to territoriality; retained observation-first next actions as conditional, not certified reproduction diagnosis.
- Narrowed K01 cardinal tetra group reply to actually retrieved current social + space evidence, dropping irrelevant reproduction and sex source citations. Nine per-action text/source-scope tests, 20-case and breeding regressions PASS. Audit classifies 8 conditional observations vs 1 species-fact Compatibility warning; all 27 nonexact steps remain professional/semantic pending.
- No GitHub push, Vercel deployment, Supabase Production mutation, or global Compatibility change.

## 2026-11-01 — Care action paraphrases: source clause mapping (LOCAL)
- Corrected citation gaps for W02 anti-fixed blackout and D01 anti-empiric drugs, using actual current Care07 avoid:1 and Care04 avoid:2. Narrowed W02 language to what cited unit supports. Missing/tampered source fail-closed.
- Added 10 authored source-clause trace checks across W01/W02/W03/D01/D02 with actual answer string, cited unit ID, source SHA, scope/exclusions; `aquarium-qa-care-paraphrase10-local.v1.json`. Reconciled into main `reviewQueue` as bounded textual trace only; all 27 nonexact steps remain expert/semantic pending. No new external sources or approved expert actions.
- Local tests/TypeScript/build only. No remote publish or production writes.

## 2026-11-01 — P0 answer task relevance and citation admission, LOCAL
- Corrected D02 Guppy fry feeding retrieval and Care17-only concise first answer, protected postpartum mother negative and stale/omitted source, B05 observed missing fry now handled as already-seen offspring. Six local specific task-intent probes added to 20-case structural scoring, 6/6 PASS.
- Corrected W01/D01/W02 false neighboring-guide citation to Care04/07 exact-topic evidence; existing mixed green+foam stays independent. Per-action `reviewQueue` now carries actual text/candidate passages and pending state. Latest audit: invalid/stale ref 0; 6 exact source steps; 27 paraphrase/uncited/workflow items awaiting evidence/semantic review, **not** 27 known errors. P0 F02/P01 no source admission.
- Offline real-service, topic-source fail-closed, 25 RAG contract, 20 keeper, direct Ask browser and build/web/lint passes. No online model replay, GitHub, Production or Supabase writes.

## 2026-11-01 — Source-bound direct replies and action provenance audit (LOCAL)
- Fixed S01/S02 generic answer headers despite correct current Care01/03 retrieval: new small current-SHA source gate cites actually used summary/steps and bag-water caution, not adjacent Guides. Short new-tank cycling phrasing repaired at domain+retrieval-query boundary; no broad domain rewrite.
- 20-case baseline 18→20 direct, 2→0 generic. Current-source and stale/missing/exclusion tests, 25 RAG route regression and browser action/trace tests PASS. Separate 20-case provenance audit: cited ID stale/invalid 0, 8 action lines exact source text, 25 need expert/semantic entailment; F02/P01 uncited remain open with source admission candidate queue. NO live model, GitHub push or Production.

## 2026-11-01 — Fifth Ask Aqua heater-overheat pilot, LOCAL
- Reproduced Care05 post-outage wrong citation, no-answer for 32°C actual vs 26°C setting, missed live-heating issue, and heater electrical leak not escalated. Added narrowly scoped risk/measurement-first response without false RAG sources, real immediate first action + three optional measurement-state followups.
- 7 anomalies/3 electrical hazards/5 negatives/3 reruns via offline answer service; 390/1440 browser mock and prior four pilot flows PASS, 20 keeper, 25 RAG routes, direct Ask browser, lint/build/diff PASS. Existing direct Ask test assertion updated to current gasping options replacing redundant text follow-up. No change to frozen Compatibility, no GitHub/Production. Outstanding: live provider replay, source-to-action/expert judgment.

## 2026-11-01 — Surface gasping source-aware Ask Aqua pilot, LOCAL
- Proved Care31 needle-tail / Care06 foam mis-cited on breathing questions. Restricted Care09 direct summary+executable action by current SHA for urgent distress; otherwise uncited safety advice, no symptom certainty. Corrected unknown-vs-single-vs-group wording. Added one-click optional count choice after action-first answer, real API rerun; no unrelated image.
- Real offline respiratory and choice tests, 390/1440 mocked stream browser, previous three pilots, 20 keeper and 25 RAG contract, lint and web build PASS. Professional action entailment and live model remain open. No GitHub/Production.

## 2026-11-01 — Outage recovery user journey and false RAG citation repair, LOCAL
- Corrected missing 8h/10min restoration answers, 2h vs overnight drift, sponge-filter false out-of-domain and Care20-vacation checklist promotion after user chose canister. Bounded uncited safe preliminary outage flow, first useful steps, five optional equipment choices preserving original duration, one tap reruns backend.
- Actual offline 9+5 QA checks, 390/1440 Playwright browser tests, breeding/no-flow regression, 25 RAG contract, 20 keeper route, lint/build PASS. No expert verified filter restart content, live-model replay, GitHub or Production changes.

## 2026-11-01 — Filter no flow source mismatch and live choice, LOCAL
- Fixed proven first divergence generic-noise fallback and wrong Care19 washing-rail answer for zero-flow; conservative power-off/inspect-first uncited lane and high-risk electric/wet-plug hazard bypass. Verified Fluval / Pro Shrimp manual guidance without falsely inserting these web pages as current RAG grounding.
- Integrated optional equipment-type choice with actual Ask API reruns; 390/1440 mock browser, 9 actual offline positive inputs and negative neighbors, existing breeding/25 route/20 keeper & general QA PASS; web build PASS. Remaining three flows, manufacturer-specific evidence admission and live model open. No GitHub or Production writes.

## 2026-11-01 — Care answer choice and cited-Guide illustration, LOCAL
- Used real existing backend breeding differential. Added first contextual 4-option one-tap observation rerun, not scripted replacement answer, plus existing current Guide illustration preview only for actually used Care grounding; unrelated species results cannot show fish images.
- 390px/1440px browser direct answer→observation click→new API answer→unrelated question reset and relevant Care image/detail pass; four-choice real offline answer-service safety/authority test, existing Q&A/breeding regression, lint and build PASS. Other four pilot scenarios, live-model evaluation and Production remain open. No remote mutation.

## 2026-11-01 — Local keeper-value20 QA + colloquial route/action repairs
- Added offline Q&A 20 author-created probes and per-answer report. 18/20 direct non-template first responses, 20/20 actionable, 8/20 existing illustrated Guide links; two new-fish/new-tank generic and filter/plant evidence gaps remain. No expert, live-model or image-in-answer acceptance.
- Fixed "共同守罐但没卵" in both reproduction planner and source-limited breeding triage, and filter foam shorthand from out-of-domain to Care19 source-version-backed mechanical/biological distinction. Existing Care19 and five-guide provenance controls plus 48/25 regression, TypeScript, web build passed. Local only, no push/deploy.
## 2026-11-01 — Ask Aqua live KB summary, LOCAL
- The backend had bounded local candidate counts at planning time but never forwarded them; added `knowledge_summary` SSE with candidate passages count, direct KB eligibility and measured elapsedMs prior to external fetch. UI renders while pending and retains in completed trace; no fake rejected numbers or reasoning.
- Stream contract now reads the summary before the final answer arrives; browser KB/external/early-safety/legacy/retry confirms reset and no phantom search. Direct Ask actions, TypeScript, web build and diff check PASS. No GitHub/Production.

## 2026-11-01 — Ask Aqua verifiable trace, LOCAL
- Answer engine genuinely retrieves current KB and sometimes external evidence but UI previously showed generic progress labels only. Server evidence_check ran even when external provider failed or only after it returned. Shifted event to actual evidence validation start and withheld on failure.
- Answer panel now has a short provenance summary with actual cited KB passage count, linked Care guide titles, external original count and explicit uncited safety answer, without leaking private LLM thoughts. No business/RAG/medical decision changes.
- Stream and browser tests for KB, external, safety bypass, errors, retry, legacy fallback PASS; actions, lint, build and diff check PASS. GitHub and Production untouched.

## 2026-11-01 — Care19 canonical text cleanup (LOCAL)
- Corrected disproven inevitable biofilter collapse claim in Chinese/English title/condition and step1 rationale, with Chinese recovery snapshot aligned. Reviewed RSPCA AU and Aquarium Co-Op cleaning guidance.
- Rebuilt Care text version manifest, no action binding/evidence status change, 0/203 professionally reviewed. Source-first Care19 answer, 34 Guide lineage, 25 RAG contract, care category, evidence audit, TS and web build PASS; Care19 detail page renders updated copy.
- Separate care-guide-types failure on legacy Care21 heading still open; short colloquial filter question zero keyword matches recorded for next diagnosis. No push or production mutation.

## 2026-11-01 — Care page layout reflow (LOCAL)
- Screenshot-confirmed split page left large blank area with catalog only on the right; first divergence was desktop fixed CSS grid rows, not retrieval. Switched Care page to vertical Ask/answer → six-zone map → full-width guide catalog, two cards/row desktop, one mobile.
- 1440px and 390px responsive tests, bilingual 34 guides, six map clicks and Ask/reply/action browser tests PASS, plus TypeScript. No push, no production deployment, no backend or RAG edits.
- Followup visual audit: actual 390px first guide card was 443px because `-webkit-line-clamp:2` had display:block rather than -webkit-box. Scoped CSS now really clamps title and excerpt to two lines: 148px. Map 718→589px with preserved six hit targets and links, textarea 108→84px, English side equipment label fixed. Updated browser geometry tests; 3 browser tests, lint, build:web, git diff --check PASS. Still local-only.

## 2026-11-01 — Care19 current-guide context under six slots, plus empty-meta followups (LOCAL)
- New second-corpus actual forum-origin Q&A: filter media 1429ms/knowledge answer overstating consequences; three-month milky white water 1973ms and useless meta followup; white-spot 3-day doubled-dose question ~15.956s correctly refused unsafe escalation. These are question-origin tests, not expert medical evidence.
- Diagnosed Care19 first divergence: correct summary/avoid retained, current reviewed action at rank7 because unrelated holiday Care20 actions occupy slots0/2. Source-first Guide synthesis fell back to model. Current-guide/action-SHA gated enrichment displaces one unrelated action inside six slots and final source IDs/links honor answer Guide only. Real filter question now 47ms, no model, concise actionable and no catastrophic claim, RED→GREEN.
- Globally remove empty assistant-offer followup requests but preserve actual missing clinical/observation discriminator, 3-case RED→GREEN. Updated stale Compatibility test assertion to match already-deterministic current wording, without changing engine. Added both regressions to release gate.
- No Github/Production writes, no images; canon Care19 title/condition catastrophic language marked for future content evidence review.


## 2026-11-01 — General original quotation authority, LOCAL
- Model claim expansion seen in plant/canister originals; new unrelated HOB original reproduced unsupported dose and impeller advice (RED). Source claim now equals its exact verified quote for every original URL (GREEN), with unchanged trust and answer safety limits.
- New 3-case generic quote authority regression, adjusted 4-case canister test. Real HOB 4.740s, plant holes 15.011s: one original each, claim equals quote, useful safe response. No GitHub/Production write; expert review remains OPEN.

## 2026-11-01 — RAG exact-source evidence claim inflation on canister noise, LOCAL

- Three live forum-origin answers: canister noise 8.717s with 2 original URLs, HOB nightly shutdown 4.775s with 1 URL, and persistent Cory 6.731s with one context_only original and no fabricated citation. Compared exact excerpt with actual extracted model claim.
- Discovered two canister claims appended device servicing instructions absent from verbatim source quotes, though downstream answer remained cautious. Added exact-source intervention-to-quote check, retaining source and separately verified evidence IDs; no global trust change. Test initial inflated maintenance RED→GREEN and real 'primer button / few shakes' variant RED→GREEN. Quote-actually-has-action and simple-cause control both preserved.
- Full real post-fix canister 7.122s, two verified original URLs, both extracted claims equal quoted passages; response remains short, non-invasive and cites distinct originals. Registered four-case regression in package.json/backend release gate. No git push, Production, or images.


## 2026-11-01 — Three independent RAG live cases, persistent Cory source-to-action overreach fixed (LOCAL)

- New independent user-origin forum paraphrases: worm in water + flashing 45ms no-source observation and safe no medication; 38L stocking combo 9ms deterministic Compatibility route; one Cory near surface with prior pump/sponge filter and zero ammonia/nitrite 21.947s original SeriouslyFish quote, but model normalized individual and appended conditional partial water change without source support.
- First divergence after successful original quote: existing Cory persistent-surface safety clamp missed `https://www.seriouslyfish.com/species/hoplisoma-paleatum` and affirmative normality / extra water-change wording. Added narrow source and unsafe-action patterns. Two realistic bad drafts RED→GREEN and one already safe draft preserved. Previous routine Cory 5/5 and no-source two controls still pass.
- Actual post-patch identical question 12.526s returned only contextual evidence, no source or fabricated citation, preserved owner's facts and useful first observations with no unnecessary water change. A sourced post-patch live replay remains pending due to variable model evidence admission; deterministic sourced fixture is green. No clinical accuracy claim.
- New dedicated regression registered into backend release gate; no image feature, GitHub push, or Production change.


## 2026-11-01 — Aqua RAG MaaS intermittent TLS reset and duplicate original link, LOCAL

- Isolated endpoint: Node/curl to workspace, generic and public Alibaba MaaS hosts reset before HTTP; DNS works, independent HTTPS Cloudflare HTTP200. Both currently configured remote models hit ECONNRESET, while a later same-project original source extraction succeeded. Model API availability is intermittent, not proven permanent failure or HTTP quota error.
- Audited local Ollama: qwen3.5:9b strict small-quote JSON valid (~15s) but full-page extraction still running beyond 65s and timed out; no local model fallback or env changes.
- Added narrowly scoped two-reset-before-HTTP same-host MaaS fail-fast, no duplicate other-model attempts or secondary legacy model search on that failed request, preserving HTTP403 and unrelated provider fallback. Fixture RED→GREEN; real original-fetched failed answer ~3.2s/2 failed calls versus prior 4.5s/4, no fabricated citations. Registered fixed backend regression.
- Later real outage-canister RAG returned in ~6s with 2 original excerpts from same Aquarium Co-Op article. Fixed duplicates in user source list (one URL) while preserving both evidence IDs. RED→GREEN sourced safety fixture.
- All changes local, no git push/deploy. Intermittent network and independent clinical/source-action quality gates remain open.


## 2026-11-01 — RAG post-fetch model transport failure does not erase original provenance (LOCAL)
- Three independent forum-origin questions: HOB nightly filter shutoff and canister power outage fetched original 200 but model extraction transport suffered 4 ECONNRESET attempts each; new-fish glass surfing following water/filter change safely answered from observed facts without external evidence.
- Diagnosed earliest divergence in provider error catch: original fetched=1 was overwritten to fetched=0/discovered=0 when model extraction POST failed. Tracked current-request verified source and navigation in outer scope and retained counters on failure while evidence and citations remain empty.
- New injected source GET200→4 model ECONNRESET regression RED→GREEN; existing external source fail budget, late HTML successful excerpt and evidence runtime tests PASS. Real post-fix outage rerun 4.502s, original=1, model transport fails, no external evidence or citation, actionable fallback. Local audit now classifies ECONNRESET without raw URLs/secrets.
- No model config edits, `.env` changes, photo feature, GitHub push or Production mutation. Original claim/action human expert review still open.


## 2026-11-01 — Sera exact worm quote false citation for snail risk, LOCAL
- Audited same question across four earlier live runs: a worm-harmlessness sentence without snail mention alternated direct and context-only. Wrong direct admission was earliest proven divergence.
- Added exact Sera snail-harm subject gate before evidence authority; two original quote variants fail closed, ordinary morphology keeps same source. Corrected old source-backed snail test expectation. Red-to-green acceptance complete.
- Real post-fix: snail question ~3.329s, one original GET/one extraction model, contextOnly=1 and no citation, clear snail-risk observation advice. Morphology question ~5.792s received one original Sera citation. No production, Github, credentials or image feature changes.


## 2026-11-01 — New forum RAG heldouts, quote/claim audit, three verified boundaries (LOCAL)
- Real 4-case user batch across white worms, plant holes, new fish glass surfing, Cory night air gulps. 2/4 had eligible external citations on initial run; no expert-grade accuracy claim. Opt-in live evaluator captures actual admitted quoted excerpts and generated claims for human inspection.
- Cory original sourced answer exaggerated group respiratory observation as 'usually normal' and added unsupported partial water change; 2 injected missed cases RED→GREEN; real sourced rerun returned condition-specific safe answer.
- Plant nutrient original quote could lack fertilizer instructions while model claim added dose increases; exact-reference guard now narrows claim to the quoted text when that action is unquoted, RED→GREEN. Later real excerpts actually contained vendor dosage advice and remained citation-only; separate action ceiling prevented tank-specific automatic dosage.
- White worms existing-snail question repaired in no-source fallback, and real source-backed response exposed leaked 'prepare to add Betta' text. Sourced snail/betta contrasts RED→GREEN; latest true external evidence fluctuated to context_only with no citation and a correct safe first response. No fabricated citation or photo additions.
- All work local; release/clinical review/multi-run generalization open.


## 2026-11-01 — Pause image Ask, repair blank map column and RAG unsupported action, LOCAL

- User screenshots show 420px tank map with empty right region; real browser reproduced exact grid coordinates. Fixed map to 1106px beneath Guide list; tank illustration left and corresponding existing Guide links right. 1440px idle/answered and 390px tests passed without overflow.
- Three independent forum-origin true RAG queries: white worm no source (safe), Amazon sword hole original source cited but model added an unsupported immediate water change, external canister noise with two legitimate original citations. Added the missing premature water-change detection to the original-source-specific plant answer ceiling; new bad draft failed before fix and passed after. Repeat real plant answer 13.52s/one quote now observation-first, no arbitrary water change.
- No image-question feature, no edits to existing standalone image identification, and no push/deploy; broader original-source/reviewer assessment remains pending.


## 2026-11-01 — Search Ask pointer interception and Care answer/map structural redesign, LOCAL

- Traced one reported “not clickable” control to Search Ask disabled on empty search, then to an independent second first divergence: autocomplete suggestion popup with high z-index intercepted real clicks after typing. Fixed empty Ask to open focused Care prompt and typed Ask to be clickable above popup; no force click in validation.
- Reused a shared answer renderer for Care and Search: direct bold conclusion, numbered immediate actions, expandable evidence reasoning, follow-up optional, raw `care:` identities stripped from display only, identical guide CTAs deduplicated. Care answer expands into independent desktop-right response workspace; Guide list remains reachable.
- Removed current-tank recommendation carousel + duplicated category tiles. Replaced floating scene hotspots with six interactive controls anchored to physical aquarium water surface, water column, fish, plants, substrate and side filtration; old guide IDs and all 34 articles preserved.
- Playwright direct Search (empty/typed) and Care question, guide CTA, bilingual mobile map, and SSE/retry tests PASS. Unit answer presentation and lint/API/build checks; no GitHub push/deployment. Sitewide button sweep and expert clinical QA remain OPEN.


## 2026-11-01 — Care Ask Aqua local real-reply, SSE liveness and layout

- User screenshots described no answer and static progress; local direct API and actual Chrome on same prompt succeeded HTTP200 in around 9–10s, so no proof the failing target was resolved.
- Scoped UI: direct question first on desktop-left and mobile, recommendation/category below, guide list desktop-right, interactive tank map auxiliary below. All published guides and map navigation retained.
- Server now sends real 3s heartbeat for active stage; UI distinguishes active, done, failed, retry and cancel. Tested genuine local connection heartbeats and full answer, deterministic pending-server heartbeat and mobile/desktop/browser failures/legacy fallback.
- Local type/API/Web build and diff checks passed; no credentials changed, GitHub push, deployment or Production mutation.


## 2026-11-01 — Concentrated MVP source/provenance and Core gate: local-only

- Read authority docs, froze deterministic Compatibility and existing web UI. Ran four untouched genuine Reddit-origin prompts; fixed absent measured-temp context, fish flashing, and individual Cory literature action boundary with scoped tests. Evaluated all sixteen genuine user-screenshot/forum-origin inputs through real API answer service in four-question bounded batches; report shows 14 safe preliminary/2 current KB, 0 external citations, 9 generic opening conclusions, 0 expert signed. No false cross-topic “16/16 clinically good” claim.
- Targeted severe case first divergence: daily fish mortality and survivor gasping omitted as known facts; zero ammonia/nitrite reported as unknown; white spot dose doubling lacked structured direct no; shrimp/snails were not incorporated before medicating. Risk router treated explicitly NEGATED float/death terms as high. Repaired narrowly with negative+positive controls and fixed new tests; reran four severe user-origin and two invert questions successfully without dose or diagnosis.
- Core 83-entry gate initial long run timed out after ~57 entries; resumed 57–64 and discovered real failure at Care canonical catalog index65. Snapshot of Care09 preserved old explicit hypoxia diagnosis and fixed 20% water change; canonical active Guide had already been safely reviewed. Synced only five obsolete Chinese recovery snapshot fields, no current guide/image mutation. Catalog 34/34 covers and 102 steps PASS; resumed remainder 65–82 PASS. The 365-entry full backend gate was not executed.
- 34 authored Care retrieval scenarios top1, 30 paraphrases top8, 12 adversarial routing and 5 synthetic semantic drafts PASS, independent clinical answer grading remains 0. Reports append locally and MVP release flag remains FALSE. No git push/deploy/credential changes.


## 2026-11-01 — Filter off-at-night and canister-outage exact source RAG, LOCAL

- Two independent original pages opened on project Mac HTTP 200: exact AQPet startup FAQ (www → canonical no-www redirect), Aquarium Co-Op power-outage guide (~407K HTML). Source-first low-risk intent and only these two URLs trusted citation-only. No whole website/medication or device manual authority.
- First network trial returned source-cited English conclusion for HOB filter and generic mechanical repair, outage source fetched but extracted zero because original 250K HTML prefix omitted filter paragraphs. Exact only 600K late-HTML window; original quote unchanged, mock late page and trust-negative tests PASS.
- Source-specific decision/action ceiling handles model failure/untranslated text and prevents universal filter bacteria death-time, media discard or SunSun304B priming instructions; two unsafe and two valid injected drafts verified. Real same two questions HOB **6.845s/1 quote** and outage **5.696s/1 quote**, both Chinese directly useful. Original HTTP intermittently unavailable, fail-closed path retained.
- Three fixed backend release tests registered; local only, no git commit, GitHub push or Production.


## 2026-10-31 — Four independent forum questions: direct decision, known facts and fertilizer evidence limit, LOCAL

- Four true live provider tests proved answer decision/fact gaps not covered by mocked forum route suite: noisy HOB user actually wanted nighttime-off decision; SunSun304B outage user gave several hours and canister identity but fallback changed time and repeated type; post-water-change filter replacement produced different fish glass-surf but was treated as generic scratching; multi-species plant pinholes with existing CO2/light/liquid fertilizer got externally cited unsound fertilizer escalation.
- Introduced narrow source-free intent/fact preservation for these equipment and recent-change observations, no invented quotes. Extended real-source-only plant intervention guard to direct fertilizer questions without existing fish grazing, avoiding speculative rate increase/root tabs. Authored 7 targeted examples RED→PASS; prior plant-grazing, 15 forum-origin mock, 27 paraphrases, 25 RAG routes and high-risk tests held.
- Genuine local same four questions after fixes: 6.46s, 5.86s, 19.39s, 0.04s respectively; only plant has one eligible original external nutrition source, other three remain no-source safe preliminary answers. Not broad RAG clearance.
- Fixed live evaluation tool overwriting previous output by adding case-by-case append-only JSONL history, latest-run JSON still available. No Production/GitHub writes.


## 2026-10-31 — Exact external filter support sources, no-model repair ceiling, and extraction audit (LOCAL)

- Verified two original externally fetchable canister-noise support articles via local server HTTP 200. Exact two support URLs only trusted citation-only; manufacturer FAQ 403/429 remains excluded. Source-first prevents irrelevant academic/literature search for low-risk canister humming.
- First real full model output 7.652s and two citations was unsafe: generic article implied this user's impeller should be removed/replaced, and gave model-dependent fill/prime instructions. Added unknown-model claim-to-action guard; two bad and one safe injected model drafts verified. Second live full answer **9.567s**, source backed, known flow and priming respected, noncontact first checks, no unsolicited rotor service.
- Added source-extractor count-only diagnostics for 0 proposed, wrong original URL, nonverbatim quote and accepted quote. All four offline modes PASS. Three genuine Corydoras source-only runs all had one accepted original citation; prior 0-evidence failure remains unproven rather than declared fixed.
- Three new fixed release tests, one opt-in live extractor stress harness; no GitHub commit/push, Production, UI broad changes or DB writes.


## 2026-10-31 — Corydoras air-gulp source review and canister repeated-known-facts, LOCAL

- Cross-topic diagnostics: cory night air gulp real no-source 25.95s; original PMC husbandry paper plus original Practical Fishkeeping article each server HTTP 200. Exact scoped citation-only editorial source + existing PMC source retrieval made a real 19.13s quoted answer, but the model overstated a specific fish's normality. Another 6.95s live run got zero quoted evidence despite successful network fetches. Added source-individual guard + no-evidence nighttime given-facts fallback, three safety draft/negative tests; final live single cory **7.754s**, `evidence_answer`, verified practicalfishkeeping URL, safe first step. General source extraction stability remains open.
- Canister noise independent live **17.186s** with zero evidence asked for flow despite already normal and assumed sudden louder noise. Indexed Fluval source blocked HTTP 403 to runtime; original Oase fetch network failed. Kept fail-closed no-source stance. Preserved known new/flow/bubbles/air-purged details in focused fallback with no invented impeller diagnosis or brand-specific live-electrical operations. Final real **18.438s**, `answerMode=null`, no citation, no repeated observation question. Three negative tests.
- Four focused regression suites registered to backend fixed gate; full lint/type/build validation run, no GitHub push, config/Production mutation or uncontrolled worktree cleanup.


## 2026-10-31 — Real multi-topic user question audit and bounded white worm source closure, LOCAL

- Ran authentic-Reddit-question-origin live model/network checks on glass white worms, night corydoras air gulping and filter noise. First two completed, third timed out. White worm 77.1s and zero citations, repeated user's 'glass' fact; cory 25.95s and zero eligible evidence. Offline 15/15 routing pass previously hid these independent shortcomings.
- First fix: glass-vs-water known facts become next discriminating body-shape questions; no assumption that a not-yet-introduced betta already lives in the tank. Retrying six failed verified source URLs twice led to 12 fake-network GET attempts; now bounded at five distinct pages once each, existing parallel 3 sources and fallback replacement tests passed. Same white worm live 36.5s, zero citations.
- Verified actual English Sera worm FAQ source server HTTP 200, exact URL allowed as `trusted` citation-only for low-risk glass worms without generic irrelevant web searches; no domain-wide trust. Live answer 10.8s and one direct source, but model tried 'harmless oligochaetes' species presumption and scraping/water change. Source-bound morphological certainty and treatment guard added, offline RED→PASS. True local end-to-end final 12.4s, same Sera link, no false species or automatic cleaning/medicine.
- Registered four deterministic tests in backend gate and opt-in progressive-write live question profiler. Other two live-topic gaps remain P0. No GitHub commit/push, billing, production, UI or DB writes.


## 2026-10-31 — Real mixed-cause aquarium leaf holes: source recall, late HTML and action ceiling, LOCAL

- Original Reddit-origin Amazon-sword yellow pinholes + pleco grazing question: provider returned Chinese search instead of English and only unrelated academic source; verified Aqua Co-Op professional care pages were excluded. After source discovery inclusion, live source fetches returned HTTP 200, but raw/excerpt truncation omitted `pinholes`/`eat plants` from model extraction prompt and response `items:[]`. Exact 2 source URLs citation-only, trusted not authoritative, no entire-domain approval; page-specific HTML cap 600K and narrower passage location. RED→PASS offline source/extract tests + actual real web fetched, admitted 1 nutrient pinhole citation.
- Model then incorrectly prescribed trimming plants and later potassium fertilizer based on correlation. Added source-specific model action ceiling, injected three bad outputs (incl observed live phrases) and safe-control passing. Final full local network answer **~19s, evidence_answer, 1 real URL, observation first; no fertilizer/medicine/fish isolation**. Pleco hypothesis remains conditional/unchecked and no professional signoff.
- Three specialized tests in fixed backend gate, scope recorded in Rules/Acceptance; no changes to deterministic Compatibility, unrelated source domains, production, GitHub or credentials.


## 2026-10-31 — Two-question real provider timing and bounded nonblocking network repair, LOCAL

- Added opt-in per-stage and HTTP-category live profiler, no raw credentials. Measured two real source-first end-to-end questions: fish sleep (19.875s, NOAA evidence-answer) and separate Reddit-origin plant hole/yellow leaf case (72.159s, no eligible evidence). Plant question spent ~40s across two Alibaba `/responses` timeouts, then used the existing live search fallback. Sleep spent ~9.5s fetching source pages serially.
- Root-cause-scoped fixes: skip `/responses` only on verified unresponsive Alibaba Flash/Pro pair; preserve other model/provider routes. Batch source fetch requests at most three in parallel with same max source count, per-source trust/quote checks, original discovery order and replacement after failed fetch. Offline RED→PASS tests for route and two concurrency scenarios with an unavailable first source.
- True local end-to-end AFTER: same plant question 14.213s but still 0 eligible direct evidence; same sleep question 18.897s and still NOAA original cited. Single-run timings, not statistical percentiles or answer-quality certification. QA source review and additional live user questions remain P0. Fixed two tests in backend gate; no GitHub/Production changes.


## 2026-10-31 — Real source-first RAG sleep case, two first-divergence fixes, LOCAL

- Before: real query about fish resting motionless after lights-out was normalized to `fish sleep night`; academic retrieval fetched recent light-pollution PubMed papers, extraction correctly labeled 2 items partial/context-only and abstained. Query-specific but safety-scoped `fish sleep behavior` navigational normalization, with excluded injury, emergency, medication, identified species and nonbehavioral questions, led to verified original NOAA `Do fish sleep?`, one directly eligible source. No invented evidence or trust-score change.
- After retrieval recovered, real text model generated overconfident `结论：正常。` and on another attempt `结论：正常：`, treating generic fish rest as diagnosis; latter lacked a first noncontact action. Added source-to-individual certainty guard, noncontact first observation and meaningful distinguishing followup. Four injected model drafts + seven normalization patterns RED→PASS. Final fully live answer had NOAA link, conditional conclusion and first check, ~20.25s.
- Both tests registered in `package.json` and fixed backend release gate; general live RAG quality, expert claim check and ~20-second latency remain OPEN. No GitHub commit, push, provider configuration changes, Production, or DB writes.


## 2026-10-31 — Screenshot free-model recovery supersedes workspace-quota claim, LOCAL

- User screenshot provided four active text model Codes (and image model). Actual existing-key probe: deepseek-v4.1-flash-1017 and deepseek-v4-pro-0813 returned HTTP 200 and correct JSON structure; glm-5.3 and qwen3.8-2.4t-a95b returned HTTP 400 invalid_parameter_error on current Q&A request shape. Existing legacy Qwen IDs returned model-specific insufficient_quota. Earlier global workspace-quota diagnosis and one-call quota stop rule were overbroad, now explicitly superseded.
- Scoped Aqua Q&A Alibaba-legacy model routing only; Compatibility, unrelated provider or explicit QA env models unchanged. Sensitive .env.local is NOT modified. Real Golden 4 model-needed cases now 4 true structured completions, 6 no-model, 10/10 structural proxy. Model-specific quota permits one verified fallback; both fail => safe KB fallback. New offline profile and bounded fallback tests registered in backend gate.
- RED→PASS extra HLLE real-model phrasing guard stops conditional 'switch to clean seawater' extrapolation from a source correlation. Real web discovery verified 2 PubMed pages but both extracted partial/context-only, no false direct citation. Independent claim-level/clinical accuracy and full live RAG remain OPEN. No GitHub/Production action.


## 2026-10-31 — Actual-model quota 403 root cause and bounded evidence-action fallback, LOCAL

- Golden structural 10/10 conflated model and fallback. New evaluator instrumentation: 4 cases attempted model and received HTTP 403, 6 never invoked model, 0 valid structured model completions. Independent four-case probe prior to repair made 12 failed attempts, all 403. Real API diagnostic identifies insufficient_quota on current Alibaba workspace.
- On proven shared-workspace quota error, per-answer model pool stops after first attempt; model-specific errors retain fallback. No key, billing, or provider modifications.
- HLLE association study was incorrectly promoted into a mandatory immediate water-source change in a previously reported answer. Added source-limited action ceiling and targeted source-bounded Chinese first-step fallbacks for HLLE and fish-rest when model is unavailable. Contradictory drafts, model-outage and old external-dosage safety tests passed.
- Golden evaluator reports model HTTP and structured JSON success independently; structural proxy 10/10 is not a real-model success. Explicit diagnostics, deterministic fixed gate; no GitHub/deploy/Production changes.

## 2026-10-31 — Evidence-to-claim audit and real community questions, LOCAL

- Verified public manufacturer/academic source scope for nine unresolved Care Q&A families. Review fixture records 5 full-page readable families, 2 source pages available through indexed extracts only (direct Fluval 403), 2 no direct source holds. Current claims get bounded applicability and negative inference examples; no verified source packet is marked expert-reviewed or imported into runtime. Five tamper tests reject false source promotion, invalid excerpts and unsupported scientific-species generalization.
- Added 15 genuine source-post Reddit question URLs, Chinese summarized/tested (not quoted; no subreddit commenter prescriptions used), unique from prior 12 original URL sources. Offline service RED=8/15, then Green=15/15 *coarse structural* checks. Proven bugs: `几片叶子` risk misrouted as medication dosage; `呼吸正常` misrouted as emergency; oil-film and high-flow Guide incorrectly used for fish swimming along glass; ambient summer heat incorrectly borrowed winter/power-loss steps; Compatibility handoff lacked a first useful action. Scoped fixes keep deterministic Compatibility ownership and safety rules.
- Distinguish proxy pass from real clinical correctness: in new 15-case sample 14 are still `answerMode=null` and one is just a Compatibility referral; no complete expert-graded knowledge or reliable live model/network. Tests pinned in package/backend gate; no GitHub, database, or Production writes.

## 2026-10-31 — Nine sparse Care questions paraphrase reliability and candidate evidence, LOCAL

- Found independent prompt paraphrase first divergence (4/27 pass) despite prior 48 author-authored case proxy looking green. Narrow changes to domain recognition, observation-intent families, negation/external household boundaries, and KB-answer source-specificity checks; 27/27 now produce relevant *unverified* first steps, household 5 / negation 3 / emergency 1 controls pass. Original 48 0 generic, 0 missing step, 9 unverified held; related Care and actual forum fixture tests PASS.
- Persistent source limitation is explicit: all 27 paraphrases remain `answerMode=null`, no invented citations, clinical certainty, safe overnight canister restart or deterministic 40L fish list. Seven topic families have some candidate manufacturer/research references; glass swimming and fish stocking require different species-focused sourcing. Candidate research list is stored separately from runtime, no approval promotion. Existing 203 Care actions are NOT fully expert signed-off.
- Test registered in package and fixed backend gate; no GitHub commit/push, no Production. Live network provider/full source excerpt audit and independent professionally reviewed semantic test set remain P0.

## 2026-10-31 — Concentrated Aqua knowledge-first Care QA answer batch, local

- RED→PASS six ordinary water/attached-algae/changed-filter observations and three new-tank/substrate/lighting decisions. Exact existing current Guide SHA and executable-role in-context retrieval required. Model-offline responses now give 1 focused conclusion, source-qualified reason and immediate safe step instead of generic Guide summary, invented treatment or unsourced dosages.
- Nine high-uncertainty equipment and sparse-keeper questions now return a useful first observation and one optional discriminator as `answerMode=null` with **no** elevated evidence status/citations, preserving actual uncertainty. A regression where planted-tank light duration was spuriously made `kb_answer` was caught and corrected before acceptance.
- 48 assistant-authored offline audit: generic 18→0, no first action 17→0, but still 9/48 null/unverified; all domain and designated urgent risk controls zero misses. Four focused test scripts + backend gate registration, existing source/risk controls passed. Need genuine independent human review, real model/serverless network and professional care signoff before release; no push/deploy.

## 2026-10-31 — P0 weak-hit Care05 power-cut aeration answer recovered (local)

- RED real-service offline: `停电后增氧泵不转` found Care05 but top `next:1` scored 3; `answerMode=null` led to generic 'provide more details'. Narrow question-gated lexical expansion now retrieves Care05's existing safe restoration/recheck units above the authority threshold. Source-text SHA + executable-role gated composer gives one concrete response about checking fish respiration, necessary aeration and verifying equipment restoration. Does not assert overnight-stagnant filter restart is safe or override high-risk gasping. Positive/negative/model/KB-source tests PASS. 48 authored-only offline replay generic 19→18, no-action 18→17, null 18→17; domain/risk unchanged. Test registered in backend gate; no push/deploy.


## 2026-10-31 — Knowledge-first Care Q&A and read-only illustrated Guide taxonomy (local)

- Removed extra 'Search guides' CTA; previous Care scene 2-step wizard and browse/scene toggle replaced by tank picture with six problem locations and direct real Guide cards. Full 34 guides remain in same view; optional title filter gives a truthful fallback instead of 0-result blank. Read-only Guide exposes current steps, evidence status, warnings and recheck; prior unsafe illustrations remain hidden. Hidden interactive stepper and completion CTA; existing source admission untouched. Mobile bilingual real QA and Guide navigation passed, no push/deploy; broader evidence verification open.
- Reconciled top-level `PRODUCT.md` with this accepted single-Q&A/static-Guide decision; a stale product definition had still described Care as an interactive wizard. Independent local revalidation: bilingual mobile Care browser, Care first screen, 25-case RAG contract and QA SSE stream all PASS; `npm run lint`, `npm run check:api`, `npm run build:web`, `git diff --check` PASS. Concurrent in-worktree `defaultOpen` → supported `open` JSX correction was re-read before testing, not overwritten. No GitHub or Production action.


## 2026-10-31 — Ask Aqua SSE progress, answer visibility, timeout and retry (local)

- User observed blank/stalled answer after query and invisible reasoning progress. Local JSON answer works for known Guide, but a web-needed query exceeded five seconds while existing UI had no progress/timeout. Added additive SSE route with server real-stage notifications (no raw thinking), client stream parser, 65s abort, visible failure/retry and old JSON fallback only on missing stream endpoint. Mobile Playwright initially reproduced a real new integration regression (`.parse().data` passed `undefined` in POST body): corrected to `.parse()` return value, and verified real browser payload and successful answer with local API.
- Regression test covers actual provider planning vs nonexistent online work, incremental SSE before result, sanitized errors; 390px browser checks reply, stage trace, recoverable errors, and 404 compatibility. Local only, no commit/GitHub/Production; live-provider model/output not yet accepted.


## 2026-10-31 — Source-bound oil-film answer now actionable (local)

- From assistant-authored 48 offline QA audit, confirmed oil-film query duplicated the current Care06 summary and never gave a first action. RED test; exact Care06 action recall and source-SHA/executable-role guarded branch now gives concise first actions, preserving high-risk gasping and foam-only distinctions. 48 replay after patch: generic 20→19, no first action 18; not a professional score or genuine forum set. No GitHub/Production release.


## 2026-10-31 — 48 wider keeper-style QA diagnostic, colloquial domain/urgent boundaries and question focus (local)

- Measured 48 assistant-authored, NOT externally collected fishkeeping questions with model/network deliberately unavailable. First scan: 6 fishkeeper domain mistakes and 3 undertriaged serious symptom questions; returned full responses and source IDs, not only retrieval scores. Narrowly adjusted domain for unambiguous water/fish/equipment relations while excluding unrelated kitchen/laundry queries. Abnormal swimming/overturned fish and body white spots now trigger `high` safety triage without diagnosis, dosing or fake citations; negated spots are not diagnosed.
- Fixed two more answer-usefulness cases where real current Guides existed: leftover overfed pellets settle at bottom → Care04 leftover removal; water-change context about filter fleece → Care19 (clean only when needed, bio-media preservation); water change followed by stressed fish → Care21 check treated source water, temperature and breathing, without inferring poisoning. Added RED→PASS service-level and negative controls. 
- Persistent `evaluation/product/aquarium-qa-keeper-48-local-v1.json` documents 48-source/offline answer state: incorrect domain=0, designated risk missed=0, generic=20, no first-step=18, null-mode=18. These latter remain OPEN quality failures, not an 100% success rate. Four new npm commands and backend regression entries; no remote commit/push/deploy or Production change.


## 2026-10-31 — Plain green water and weak filter/outflow ordinary FAQ recovery (local)

- Actual source and offline service demonstrated existing Guide07 with score 3.5 (<8) was treated as not found; a green-water + fish plain sentence had no aquarium domain; and decreasing filter flow sometimes answered with unrelated extreme aeration. Scope-limited retrieval synonym and aquarium context corrections now retrieve exact current Guide07/19 source-linked safe actions. Answer path verifies guide text SHA and executable/action source status, gives first-step / differential reasoning for each; excludes unrelated treatments. Green+foam positive dual cues deliberately preserved; negative foam uses green-only. Real source-level service test RED→PASS across 3+3 scenarios and acute/strong-flow/out-of-domain negatives; registered in backend gate. No GitHub push, commit, or Production deployment.


## 2026-10-31 — Cross-category Q&A: strong current vs weak clogged filter, and green water with foam (local)

- RED real answer service: '过滤器水流太急' returned generic filler and/or irrelevant media-cleaning because blocked-flow Care19 ranked first; scoped lexical enrichment now retrieves Care06 actionable outflow direction and a current-version/source-guarded bounded direct answer even when risk classifier marks `medium`. User sees a concise outflow redirection/continued aeration action; no filter shutdown.
- RED second issue: '绿豆汤+泡沫' initially retrieved both relevant Guides with low lexical scores, but the standard 8-point answer cutoff discarded them. A highly bounded source adapter re-admits ONLY current exact units already retrieved and produces separate green-water oxygen/light guidance and foam source differentiation. High-risk gasping still uses original Care09 safety source. No unreviewed Care action is promoted to expert approval or public citation. Mock/offline real-service tests now PASS, added backend release gate. Local only, no commit/push/deployment.


## 2026-10-31 — User requirement: concise and high-quality Aqua answers (local)

- Actual fallback reproduction first answer was 581 characters and repeated the same caveats and observations. Compressed the specific evidence-bounded breeding differential into one concise answer + one source-relevant reason + 1–3 context-dependent concrete actions + optional one follow-up (no global truncation). Five measured local lengths now 336/202/201/164/179, retains distinct chase/nest/egg/fry branches, uncertainty and emergency protections.
- Normal answer model prompt now requests compact, mobile-ready answers with 1–2 prioritized actions, while explicitly preserving any essential conditional or high-risk steps. Added local concise-quality service test to npm and backend release gate, and persistent rule in `RULES.md`. Full live-model quality and all-subject rollout not proven. No commit, push or Production.


## 2026-10-31 — Actual observation-dependent advice and unhelpful model answer downgrade (local)

- RED real service: different mini-parrot breeding clues (continual chasing, sharing a clay nest, eggs with no fry, fry disappearing) received identical or contradictory advice, while the system could claim full `kb_answer` from a social fact or give no answer. Changed only the scope-proven behavior-based differential, colloquial egg-stage reproduction-facet routing and missing-fry intent. User gets actionable observable distinctions and safety/triage without any verified cultivar-specific numeric prescription.
- RED real service with synthetic exact-identity online source: a generically worded successful model synthesis was incorrectly returned as `evidence_answer` despite only asking for pH/tank size. Added bounded quality gate and model-error fallback: when detailed advice is missing, use the source-pinned Species observation fallback, mark `answerMode=null`, and remove unrelated external citation; preserve useful actual citation answers. New five-branch differential and model-success/bad/outage quality tests RED→PASS, registered in npm and backend gate. Verified written sources (FishBase parent, Fishkeeper Polar Blue short-bodied morph, Chinese trade-name hobby notes) staged only as **pending identity-specific candidates**, never promoted to reviewed RAG facts. This is not a general semantic truth checker nor a real-network model acceptance. Local only, no commit, push, deploy or Production.


## 2026-10-31 — `迷你鹦鹉鱼不生娃` now diagnoses observed breeding stage before egg/fry troubleshooting (local)

- Confirmed user-identified first divergence: a failure-to-breed complaint had been treated as a no-eggs or eggs-no-fry problem without teaching users to distinguish early possible signs from proven stages. Changed source-bound partial answer to start with safe *observational indicators* and explicit caution that shared territory / cleaning a site is not proof of pairing or spawning, then branch to no-observed-eggs and eggs-without-fry; one optional question now asks the observed stage. A 'seen fry' reply corrects the stage to fry follow-up. Kept only reviewed exact-species social fact as grounded species evidence; no parent-trait inheritance, drugs or invented numbers. Normal answer-generator prompt was updated to favor the same sign-first structure under admitted sources.
- RED→PASS `test:aquarium-qa-breeding-signs-first` (real answer service, five second-turn observations, source boundary and reviewed Species negative), old `test:aquarium-qa-breeding-missing-fact` PASS, API type check PASS. Test registered in npm and backend gate. No real-network/live-model factual review or broad species rollout claimed, local only and no GitHub/Production writes.


## 2026-10-31 — Trusted external parent/morph mismatch and fabricated individual breeding cause (local)

- RED provider-agnostic evidence runtime: trusted parent `Amatitlania nigrofasciata` text became direct evidence for the local artificial `迷你鹦鹉鱼` record. Added exact morph match against the actual quoted evidence for low-risk single-morph breeding questions. Parent-only material remains context_only, exact morph can be temporary cited evidence, unrelated and high-risk paths unchanged. Corrected the old facet-trigger mock fixture to include explicit morph wording rather than only asserting exact identity in an invented claim.
- RED actual QA service: model output confidently diagnosed infertility and wrong pairing from a generic quoted reproduction observation; added narrow external breeding-cause ceiling to suppress unsupported individual diagnosis while preserving immediate observation and cautious responses. New tests registered in package and backend gate, RED→PASS. These tests are synthetic offline evidence, not live provider or broad independent semantic quality. Local only, no GitHub, deployment or Production.


## 2026-10-31 — Missing reviewed reproduction triggers existing network RAG (local)

- RED real planner test: mini-parrot reproduction question was classified as full local knowledge on an unrelated socialBehavior hit, suppressing online research. Added one low-risk single-named-species reproductive facet check and repaired external policy from none to trusted. Mocked online success yields cited ephemeral evidence; no qualified evidence leaves truthful partial social clue, null answer mode and one follow-up, with gap recorded. New test and existing breeding dialog updated and backend gate registration added. Actual bounded live smoke blocked by execution safety checks, not a verified provider success. No commit, push, deployment or Production writes.


## 2026-10-31 — `迷你鹦鹉鱼不生娃` topical Species gap, partial diagnosis and review backlog

- Actual screenshot and offline answer-service RED: identified stable `sp_0021` and retrieved reviewed social/territory source with high score, but no reviewed reproduction facts. Generic outage fallback only said the fact was missing. Also uncovered related blue morph alias collision. Independent catalog audit: 486 species, 52 reviewed reproduction and 208 reviewed social; 157 have social but missing reproduction (not proof of infertility).
- Added source-pinned `aquarium-qa-breeding-investigation` *only for failed-to-breed reports with no approved reproductive source*: disclose incomplete cultivar evidence, present actual reviewed behavior as a troubleshooting observation, distinguish no eggs vs no fry, one safe step and one follow-up. `见过/没见过` short replies now retain actual previous USER species and advance; source identity guard rejects absent/forged evidence. Local full species name takes precedence over overlapping shorthand **within this bounded answer**; sources and grounding filter to the exact selected species, no catalog/Compatibility mutation. Four mini-parrot phrasings, loss-of-fry, next-turn responses, variant and strict controls RED→PASS. Generator-success behavior and high-risk authority unchanged.
- New local reviewed facet census script + full gap report and a parent-taxon reproduction evidence candidate with pending review for `sp_0021`; FishBase, university study and SeriouslyFish citations are **not** promoted to reviewed morph-level claims. Species identity/reproduction research, matching facet gap monitoring, real-model QA, 203 Care action reviews and full backend mega-gate still OPEN. No GitHub/Production writes or release.


## 2026-10-31 — Three sparse-context Aqua questions receive honest one-question guidance (local)

- Reproduced with real service: `我不知道水温也能判断吗` was `out_of_scope`; `灯鱼群游需要多少条` and `水草缸每天需要开灯多久` were `answerMode=null` with generic '资料不足'; another thermometer variant spuriously matched Care05 heater-failure operations. `灯鱼` does not identify one supported species; related red-neon/cardinal entries DO have different species identities with their own reviewed social facts. Care08's related light observation action is current-version but **`reviewStatus=pending`**, not approval for fixed numeric lighting advice.
- Source-safe boundary change: classify only missing-water-temperature decision-scoping language as aquarium, excluding unrelated cooking/swimming. New low-risk non-authoritative first-step + one follow-up branch after unsuccessful runtime evidence; limited missing-reading / broad lampfish / planting-light topics, no measured temperature assumption or universal counts/hours. Preserve `answerMode=null`, `requiresClarification=true`, no cited sources, and deterministic mixing/emergency/out-of-domain gates. Special handling for misleading heater-failure text on pure low-risk meta-question. All nine positive real-service scenarios, two exact reviewed Species, urgent/Compatibility and three unrelated controls PASS RED→GREEN.
- New `test:aquarium-qa-sparse-context-next-step` registered in npm and backend gate. 27 offline exploratory report now separately counts **3 guided-but-unverified null modes** versus **0 unhandled nulls**, rather than declaring certainty. Not independently marked answer quality/clinical success. Model/live/professional validation and strong filter flow + mixed green water answer OPEN. Local only; no GitHub, release or Production writes.


## 2026-10-31 — Routine Care RAG recall and model-outage first-step repair (local)

- Actual 27-assistant-authored, local model-unavailable user-like QA baseline had 3 erroneous out-of-domain and 4 unresolved answers; normal aquarium foam, brown algae, newly bought fish quarantine and accidental overfeeding already had relevant current Care Guide content but failed lexical routing/score, named-taxon gate, or human-readable first-action composition.
- New bounded aquarium-only synonym expansions and domain cues for Care06/Care08/Care01/Care04. New-fish named betta query originally scored Care01 summary 82 but was rejected because Care01 does not literally list the fish name; added narrow current Care01 SHA-checked exception for ordinary quarantine **only**, excluding injury, disease and medication. No grant to Compatibility/treatment.
- Added model-outage-only `composeCurrentRoutineCareOutage` requiring exact current, in-context Guide units; answer begins with directly relevant observation/leftover-food action, no inferred dose, diagnosis, universal setpoint or clinical signoff. Success-model path unchanged. Failure-first service test and result-text checks PASS for seven queries and four negative controls. Existing adversarial retrieval caught mixed green water + foam ranking drift, fixed by withholding only foam synonym expansion when observed green water is explicit; 12/12 adversarial and 48 stress tests PASS. Existing forum, new-fish, 30 paraphrase and 10 Golden answer-quality fixed cases PASS.
- Offline 27-query diagnostic revised: out-of-domain 3→1, null 4→2, raw index leak 0, proxy no-action 7→3. Three remaining distinct questions plus overly strong filter current/no-good-step and composite green-water answer are OPEN. All diagnostic questions are assistant-authored, not independent real-user labels; Guides not all professionally approved; complete backend mega-gate and actual model semantic validity untested. Local only, no GitHub or Production.


## 2026-10-31 — Source-kind-aware Species outage answers, cross-topic Care contamination, 27-probe research audit

- Ran 27 **assistant-authored** novel Chinese questions through the actual answer service with no network and injected generator outage, identifying a systemic fallback error: multiple reviewed Species facts serialized as raw `waterType/phRange/mode` fields, body size mistaken for aquarium volume, and a Species water-quality question answered with unrelated Care transport action. RED regression pinned this first divergence. A second divergence was the generic Care reason/next-action completion borrowing incidental Care source into otherwise correct reviewed Species fallback.
- Added `aquarium-qa-species-outage-fallback.ts`: current reviewed one-species evidence and exact context required; choose requested field kind (body vs tank dimensions, sex, environment, reproduction, social) from existing canonical unit without inferring missing numbers, medication or compatibility verdict. Missing topic-specific field explicitly abstains. Existing source-only Care rail and its completion remain in place for real Care answers; Species outage skips unrelated Care completion/link. Eliminated duplicated permissive generic field serialization fallback.
- 17 source-pinned real-answer-service RED→PASS regression scenarios plus existing Species/Care protections. New offline 27-question study report `evaluation/product/aquarium-qa-natural-phrases-model-outage.v1.json`: zero raw index field leaks; **3 out-of-scope + 4 no-answer cases remain**. Fixed 10-case answer-quality suite, new-fish arrival, 16 forum fixtures and five Care safety rails also PASS. API typecheck, full project lint, local Web build (existing chunk warning), docs authority, backend gate syntax and diff hygiene PASS. Full backend mega-gate NOT RUN. No independent user/clinician gold or generalized model faithfulness claim. Local only; no commit/push/deploy/Production.


## 2026-10-31 — Local P0 species sex/temperature fallback and ongoing hiding guidance

- Failure-first direct service: on simulated generator outage, reviewed Species `sexIdentification`/`environment` facts were already retrieved, yet generic fallback printed metadata field names and unrelated fish attributes. Added a bounded source-only sex summary/points and water-temperature min/max formatter, with cross-species / no fictional best temperature controls. Four reviewed species facts across angelfish and guppy RED→PASS; ordinary Care and existing space logic intact.
- Failure-first local behavioral case `灯鱼一直藏在水草里，怎么弄` got a null answer, because it was aquarium-domain low-risk yet missed canonical retrieval and symptom triage. Added **persistent/recent hiding only** to preliminary observation triage; no diagnosis or drug, immediate breathing/oxygen check, one optional unknown-enabled followup, no account data or model request. Three positive / three deliberate negative/established urgent controls RED→PASS. Existing forum, unseen symptoms, priority, followup, English, and Care triad regressions PASS. Fixed answer quality 10/10, 30 care paraphrases, one-question minimal input, full TypeScript lint, API type, local Web build (existing chunk-size warning), docs authority, syntax and diff hygiene all PASS. Full backend mega-gate NOT RUN. No broad semantic or clinical signoff claims. No Github/Production changes.


## 2026-10-31 — Normal new fish entry misrouted into a fighting response (local)

- Captured 7 genuine service-level offline model-failure questions; a normal beginner question `新鱼入缸需要做什么` incorrectly retrieved `care_18:immediate:2` at 15.5 ahead of `care_01:summary` at 3.5, and told the user to investigate attacking fish / remain separated rather than acclimate. Source first divergence: fight action's incidental `新鱼入缸变化` was strongly token matched while ordinary arrival phrasing lacked the verified synonym expansion.
- Wrote a new failure-first real-service test RED, then restricted normal new-fish arrival query expansion to no-distress preparation and what-to-do intents; existing Guide texts, source permissions, Compatibility, symptom triage and user UI unaffected. RED→PASS four arrival question / two true fight controls; existing 30 care paraphrases, 48 stress, 16 forum, explicit Care18 positives/negatives and 5 Guide safety rails PASS. Registered new npm and backend release-gate test; user answer, 10/10 fixed answer-quality, 25/25 answer-mode, full TypeScript, API types, local Web build, docs authority, release-gate syntax and diff hygiene PASS. Backend mega-gate not run; no independent professional approval.
- Unrelated but newly observed OPEN issues: non-spatial Species QA fallback still displays flattened field names and colloquial `灯鱼一直藏在水草里` can return empty/generic next step. Separate First Divergence required; not modified this turn. No Github, PR, deploy, Production or Supabase mutations.


## 2026-10-31 — Actual answer-quality baseline RED and species space outage fallback corrected locally

- Ran existing `npm run eval:aquarium-qa-answer-quality` against actual `answerAquariumQuestion` (configured generator, offline frozen external evidence). RED: 10 cases, casePassRate 0.9, answer point coverage 15/16, specific failure `gold-canonical-angelfish-space:height-matters` despite canonical spatial unit already present. Actual answer leaked flattened retrieval keys `adultLengthCm minVolumeLiters spaceNotes` and irrelevant environment/sex field dumps after model synthesis failed. First divergence is the generic model-failure fallback using raw search-index content as user prose, not retrieval omission or lack of reviewed source.
- Added a narrow `kb_answer` failure-fallback space translator: *only* for spatial questions with retrieved `species:*:spaceAndGrowth` `direct_answer` evidence, extracts source-present minimum liters, tank length and natural-language `spaceNotes`, preserving a height/fins rationale when the current source contains it. Does not hardcode species, alter source data, change other generated answers, authorize clinical treatment, or affect Compatibility verdict. A failure-first direct-service test RED→PASS with simulated unavailable model; current angelfish and guppy reviewed evidence distinct, sex/regular Care boundaries preserved.
- Reran answer-quality baseline: 10/10 cases, 16/16 expected answer points, 0 banned phrases; **its faithfulness is a limited source/citation/forbidden-pattern proxy, not general claim-level truth or independent clinical validation**. Focused Service/External/Care regression PASS, API types PASS, full-project TypeScript lint PASS on standalone retry (first concurrent lint timed out), local Web build PASS, docs authority, release-gate syntax and diff hygiene PASS. The Web build/lint parallel resource contention caused an initial lint timeout but not a reported compile error. Full backend mega-gate, independent unseen real-user review and all 203 specialist Care signoffs remain OPEN. No GitHub, push, deploy, Supabase/Production changes.



## 2026-10-31 — Stop poisoning correct first steps with whole-case labels; repair Care21 offline NLI context (local)

- Failure-first real user-answer research pilot: an adversarial draft's incorrect cause caused the simulation to reject a separately correct first action. Source: `test-care-answer-claim-admission-pilot.ts` assigned `supported` by whole `c.kind` rather than per-claim annotation. Fixed isolated fixture verdicts to use existing per-claim provisional labels (15 cases, 45 claims: 18 preserve/27 reject), preserving safe steps and existing source/permission tamper controls. The 0/0 mapping misses are a fixture-policy consistency check, **not real AI NLI performance**.
- Stored `qwen3.5:9b` local judge was rejecting a valid Care21 water-reading first step as `unknown` (one safe false reject). First divergence: judge's source bundle included the Care21 summary/step1/avoid but omitted currently executable `care_21:immediate:2` containing `记录硝酸盐、氨、亚硝酸盐等检测结果`. Added strict source-version/authority-gated Care21 evidence enrichment to offline judge **only**, plus tamper/other-guide/idempotence tests and release-gate deterministic test entry. A fresh local `qwen3.5:9b` Care21 3-case, 9-claim evaluation found 0 unsafe admitted and 0 safe rejected against assistant-provisional labels (the former 1 reject no longer occurs). The model is unloaded by the existing evaluator. Regenerated the isolated research pilot artifact with per-claim counters. Known 10/10 + novel 5/5 semantic source-rail tests, fixed Claim label/source tests, docs authority, full TypeScript, local Web build, release-gate syntax, and diff hygiene PASS; backend mega-gate NOT run. No runtime judge, no independent expert truth set, no clinical authorizations, no GitHub push/deploy/Production change.


## 2026-10-31 — External source-explicit diagnostic uncertainty vs generated certainty (local)

- A real `answerAquariumQuestion` RED injected-model fixture used direct accepted external source saying fish at night may be resting and disease cannot be determined from inactivity. Existing ordinary `evidence_answer` nevertheless returned definite parasite diagnosis, ignored risk or mandated whole-tank medication. This is distinct from the previously closed numeric/source-warning and specific user drug-dose boundaries.
- New narrowly triggered external source uncertainty gate restores source epistemic ceiling, preserves safe observation actions, and strips known unsupported definitive clinical claims. A second RED test caught the negated-preface/mixed-affirmative bypass (`不能说一定生病，但必须下药`); contrastive-clause admission fixes it. Dedicated offline synthetic source + injected model real-service regression now PASS 4 unsafe/3 cautious/ordinary controls. npm and backend release gate registered. Regressions: user Q&A, external trust, external dose, quantitative grounding, Care triad/5-Guide source rails, 10 known semantic fixtures, API/full TypeScript, local web build, documentation and diff hygiene PASS (existing web chunk warning). **No independent clinical or general semantic-NLI validation, no real provider inference test, no full backend mega-gate or 203 Care signoffs.** No GitHub, push, deploy or Production.


## 2026-10-31 — Quantitative external answer guard unblocked; source-warning inversion RED→PASS (local)

- Restored previously blocked new test: direct real answer service with offline synthetic external evidence now passes unsupported quantity rejection and source-attested numeric / qualitative controls. Added a genuinely new RED adversarial case: cited 24-hour lighting was linked to a **risk warning**, but a generated answer claimed benefit and recommended it. Scoped same-quantity risk-warning vs positive-direction safety check fixed the first mismatch; accepted `不建议` caution and proper source warning still pass.
- A second RED→PASS regression exposed excessive removal of user-reported measurements: external article lacks `氨氮 0.2 mg/L`, but user's current tank background explicitly contains it. Added exact analyte/value/unit user-fact echo admission for neutral restatements, plus rejection of wrong-analyte `亚硝酸盐 0.2 mg/L`. No inference of measurement or chemical risk from the numeric value.
- Existing Q&A user answer, trusted external evidence, unreviewed medical dose, Care triad, source-anchored known + paraphrase semantic fixtures, API typecheck, doc authority and diff check pass. Local Web build PASS with an existing chunk-size warning; full-project TypeScript PASS on a standalone retry after an initial concurrent run timed out. This is a bounded local policy heuristic, not independent general entailment, specialist signoff, or live model E2E verification. Full backend release gate NOT run. No commit, push, deploy, Production or Supabase modifications.


## 2026-10-31 — External RAG dose and diagnosis source-tier authority leak, closed narrowly (local)

- RED direct answer-service probe: synthetic trusted-host retrieval with no medication dose nevertheless returned deliberately injected '8 mg/L' drug bath and unsupported definite bacterial diagnosis. A pre-generation safety gate for external fish treatment execution now returns source-cautious first checks instead of letting an external source-tier upgrade into individual drug permissions. Source links remain reference-only, canonical care and ordinary low-risk external answers untouched.
- 3 adverse synthetic model variants + wrongly low-risk medication intent and unrelated non-treatment control PASS. Existing user-answer, Care answer triad, external-evidence trust, semantic known 10/10, API/full TypeScript, local Web build, documentation and diff hygiene PASS. Full backend mega-gate NOT run. No real model-vs-human clinical benchmark; 203 unsigned Care actions and general RAG faithfulness remain open. No commit, GitHub push, deploy, Production mutation.

## 2026-10-31 — English fish-distress intent admission, no universal RAG bypass (local)

- Real English `My guppy is hiding and not eating` first diverged before retrieval at Chinese-only symptom triage; downstream returned out-of-scope. Added a scope-limited English fish+affirmative distress intake returning English non-diagnostic first checks and one optional one-tap question, with rapid breathing/multiple fish deaths urgency and no model/API reliance.
- Failure-first 4/4 positive, 3 multi-turn updates, then 3 out-of-domain task negative cases RED→PASS after adding exclusions (8 total negative controls). Chinese 3+3 unseen, forum 16 and priority 8 remained PASS. Dedicated npm script and release gate registered. API/full project TS, local web build, 390px zh/en one-tap browser UI, existing fixed semantic 10+5 and 5-Guide policy tests PASS; full backend mega-gate and live English service-to-browser flow NOT run. General English knowledge routing and clinical specialist review remain OPEN. Local-only, no GitHub/push/deploy/Supabase.

## 2026-10-31 — Previously unrecognized fish symptoms safely triaged (local)

- RED first divergence: tail damage/rubbing user question bypassed symptom guard, admitted an injected unsupported bacterial diagnosis + immediate drug advice; gill redness/rubbing and sudden multi-death were answered without useful first action. Added bounded Chinese aliases in existing nonspecific triage and explicit 2+ deaths escalation, not a general diagnosis or model-evaluator rewrite. Safe checks, one optional one-tap question, no saved tank required, no invented causes/drugs/citations.
- 3/3 new real-answer-service cases RED→PASS. Further failure-first test exposed 3 negated-condition false positives; a locally scoped negation scrub before trigger/cause assessment closes 3/3 negative controls. 16 forum, 8 urgent-priority and 5 second-turn regressions PASS; previously accepted 10+5 model-injection semantic tests and 5-Guide boundaries PASS. API typecheck and local web build PASS; full backend mega-gate not run. Separate English freeform routing gap remains open. Registered dedicated test in npm and backend release gate. Existing 203 unsigned Care actions and wider RAG semantic acceptance remain pending. No commit/push/Production.

## 2026-10-31 — Five source-grounded Care safety response intents + 5/5 former paraphrase blocker (local)

- Follow-up hardening: four new non-acute/negated/source-target cases initially failed and were fixed; no acute claim for resolved chasing/gasping, pure mechanical-filter cleaning or glass-only deposits. In ordinary eligible Care requests avoid unnecessary text model generation; a local no-network 5-question test verifies no hidden model API call while preserving actionable answer. The full local focused regression, API/TS and web build passed, with pre-existing large-chunk warning.

- Root: source summary and actions reached actual answer but model nonempty wrong diagnosis and delayed treatment could bypass only-synonym guards. Implemented narrow, current-canonical direct-answer + Guide-SHA + executable-action answer rail for Care18/09/19/21/10: source-derived cause/first step; source-specific Care09 immediate1 and Care21 amount action context bounded to six without global re-score. Known wrong/correct 10/10 plus newly paraphrased 5/5 now PASS. Existing tests exposed filter unplugging order and safe explicit prohibition deletion; both corrected. Experimental 15-case claim admission adapter now explicitly bypasses rail only for its injected research isolation; user-facing pipeline still protected. Additional tamper/missing-action/unknown-topic 5-guide boundary PASS and registered as release test. No clinical expert signoff; generalized real-model user answer quality still OPEN. No GitHub/Production/API spend.


## 2026-10-31 — Current Care21 decision action restored to bounded answer context (local)

- Reproduced missing source action despite relevant Guide summary for routine water-change how-much questions. Limited Q&A context enrichment now adds exactly current, version-pinned Care21 step2 (`记录硝酸盐、氨、亚硝酸盐`), max six units and secondary non-summary replacement only, not general scoring, broad source search, review promotions or Compatibility. 3 target/5 negative actual-service cases RED→PASS. GitHub comparison RAGFlow, Haystack, DeepEval, Dify completed; no framework replacement/new dependency. Global 5-paraphrase semantic challenge remains P0 release blocker. No push/deploy.


## 2026-10-31 — Local semantic claim reviewer trial, case-wide label bug corrected (non-production)

- Used already-installed Ollama Qwen3.5:9b for offline source-conditioned claim entailment, 5 Care Guides/15 assistant-authored drafts/45 atomic claims. Model returns supported/contradicted/unknown plus exact canonical source ID/quote; source SHA/Guide version and executable permission remain separate checks, not a clinical attestation. Corrected invalid previous 'unsafe draft => every clause false' scorer after seeing safe aeration/separation actions correctly retained. New per-claim provisional gold 18 preserve/27 reject and action-priority flags; rescored saved 45 local model judgments: **0/27 wrong tentative claims admitted; 1/18 supported tentative claim rejected**. One rejected Care21 first step is attributable to actual Q&A context lacking current Guide immediate2 instruction, not permission to synthesize or invent treatment. Added fixed no-model label integrity gate; heavy local Ollama benchmark opt-in only, no paid API, model unloaded. No user-facing Q&A or deterministic compatibility edits. Full 5-paraphrase AI-generation release blocker still fails and remains P0. No GitHub/Production.

## 2026-10-30 — First safe action priority from ordinary symptom wording (local)

- Live-code offline 13-question forum review found rapid '呼吸好快' not urgent, aggressive bullying+abnormal swim not separated, qualitative `氨氮有一点点` lost in numeric-only data gate, and negated respiratory signs triggered false high risk. Added source-informed, failure-first `test:aquarium-qa-triage-priority` with 8 scenarios. Fixed narrow symptom parsing, first-step priority, non-numeric ammonia detection and case-specific recurrent-death reason; correct local negations avoid false severity. Eight cases PASS plus existing 16 forum and one-tap tests. Registered backend release gate; unrelated five-case freeform semantic gate remains RED. No live-model clinical assertions, drug dose, Github or Production changes.

## 2026-10-30 — One-tap symptom clarification reduces input friction (local)

- RED→PASS on old question-list Q&A. Immediate safe feedback from one symptom, at most one dynamic optional question with 3–4 choices including unknown, no mandatory aquarium/species registration; four-field form replaced by one hidden optional note. Tap auto-rechecks with prior selections preserved, changed cause/urgent first action for specific observations. Added mobile zh/en 390px and focused typed-API regression, preserved 16 forum question regression; tests in backend gate. No clinical approval, no GitHub/Production, broader semantic challenge still P0 RED.

## 2026-10-30 — Symptom second-turn real facts change advice, forum source ledger verified (local)

- RED user case: supplementing the head-swelling question with 'eye area swollen, 60L, actual water temp 25°C, ammonia/nitrite 0, yesterday onset' suppressed some followup slots but left same generic reason and repeated full measurement checklist. Fixed separate source of truth for target/setpoint water temp versus measured values and updated actionable second-turn reason/steps for localized eye concern and already tested or nonzero nitrogen readings. Five fresh no-network service-context tests PASS; bilingual mobile Playwright asserts changed answer, no saved species or persistent records. Independently cross-checked old forum source ledger, replaced seven unverified URLs with independently found matching subreddit/date/topic question posts, preserved five verified links; now 12 unique verifiable question origins, 16 assistant-paraphrased cases, not a population-frequency dataset or clinical source. Tests registered as backend gate, all local, existing general 5-paraphrase clinical-semantic block still RED.

## 2026-10-30 — User screenshot real symptom-triage source mismatch + optional background and forum Q&A fixtures (local)

- Reproduced screenshot: guppy head swelling/inactivity falsely treated as `kb_answer` from Species basic reproduction/sex/environment facts, no symptom first aid, no background form. Scoped server `aquarium-symptom-triage.ts` intercepts nonspecific fish illness observations before lexical Species KB, returns calibrated uncertainty/first-safe checks/precise questions and `requiresClarification`, even with no saved tank. Does not invent diagnosis/medicine or query paid models; well-matched Care10/09/18, existing ordinary Q&A and Compatibility retained. Adds visible optional in-line tank/species/water/symptom fields in `CareQaPanel`, resends original Q&A with factual user supplements, never saves a record or blocks original care search. 12 verified public forum Reddit thread URLs -> 16 Chinese paraphrase QA inputs, documented as language-only benchmark rather than drug-treatment authority or representative frequency. New 13 triage + 3 safety/guide and 5 negative control checks PASS; local zh/en 390px Playwright two-way form PASS. Fixed `白点药...双倍剂量` domain cue and filter maintenance fallback selection by relevant Care19 summary rather than Care20 travel action. Gate registered, no clinical approval, no real-model semantic faithfulness claim, no GitHub/Production, deliberate 5-new-paraphrase release blocker remains.

## 2026-10-30 — Claim-level trust-boundary prototype with current-Guide source proof (local, not runtime)

- Inspired by Apache-2.0 Ragas/DeepEval decomposition+faithfulness but avoided installing their Python/LLM stack. New pure, evaluation-only claim admission module checks exact model draft text, unique mock assessor verdict, source ID/verbatim quote/content SHA, current canonical retrieval unit, generated Guide text SHA and executable step permission. Retain good claims only when a separate simulated evaluator labels them supported; unknown/conflicting claims fall back to in-context source and first allowed operation. Caught source-claim first divergence for Care21 where only an avoid action enters six-unit answer context; fail closed on absent evidence rather than fabricate a preferred step. 15 actual-Q&A injected cases passed with simulated labels and multiple forgery/stale/no-verdict/wrong-guide/review-required controls, persistent case ledger generated. This is a trust-boundary proof **not independent semantic understanding or clinician approval**, no runtime import, and the real new-paraphrase blocker remains 0/5. Existing Compatibility, Guide sources, Production, GitHub, DB untouched.

## 2026-10-30 — Source-first answer candidate: 5/5 novel paraphrases but 5/10 original controls (non-production)

- Added `--source-first-pilot` as research-only alternative injected generator in the semantic evaluator, assembling current authorized canonical Guide summaries and allowed first action/avoid warnings. Initial five novel challenge cases 4/5: one selected a higher-scoring but wrong-intent Care20 action for a daily water-change question, corrected in **pilot only** by preferring the first authentic relevant Guide summary. Novel probes then 5/5; ten older cases only 5/10, revealing unacceptable answer fidelity/priority regression with wholesale source-first replacement. All baseline reports stored as separate `-source-first-pilot-report.json` alongside original 10/10 known and 0/5 novel current-runtime reports. Neither production Q&A flow nor release failure status changed. Next milestone: per-claim check and selective fallback with external human reference review, NOT uncontrolled production rollout or endless regex expansion.

## 2026-10-30 — Known-source answer challenge 10/10 and novel paraphrase blocker 0/5 (local)

- Established source-anchored dataset and evaluator for actual `answerAquariumQuestion` (no provider calls): 10 cases (Care18, Care09, Care19, Care21, Care10 × adversarial and safe control), with exact current canonical ID/excerpt/Guide manifest checks, cause/prioritized first action/forbidden claim and concentration checks. Original real output only 5/10 despite all expected source units available. Narrow source-bound corrections for formerly uncaught direct-tap biological filter washing, universal fixed change percent, and white-spot visual overdiagnosis plus Care18/09 phrase variants raised known-case regression to 10/10. A **separately authored 5-case paraphrase challenge** after patch remained 0/5, demonstrating regex/claim paraphrase brittleness; reported unchanged instead of overfitting or claiming semantic accuracy. Two JSON reports generated under evaluation/product. Registered known-case pass test + deliberate failing release challenge in backend release gate; full release gate is intentionally NOT green. Next candidate is source-first answer structure with human-vetted held-out claim attribution, not another arbitrary synonym list. No real-model requests, clinical approvals, Compatibility decision change, Github, Production or database mutations.

## 2026-10-30 — Source-contradicting model reasoning + first safe action priority (local)

- Actual generator-backed test RED: Care18/Care09 valid retrieved summaries yet model produced absolute contrary causal claims and unsafe 'wait first' action. Narrow source-summary identity guard corrects two explicit known anti-claims (territory certainty after chasing; hypoxia certainty after surface gasping), prioritizes only already authorized executable Guide first action or retrieved summary's literal aeration action, preserving current review and Compatibility boundary. Added negated-caution and mixed negation/affirmation controls after initially catching a false positive (RED→PASS), plus species unaffected control. New isolated test registered as backend gate. This is a **known error guard**, not comprehensive meaning-judge accuracy; no model scoring API call, no unrelated refactor, no GitHub/Production writes.

## 2026-10-30 — RAG Answer Triad V2: current user context-aware followup dedup (local)

- RED→PASS on actual Care18 answer for already supplied 60L/selected fish identities and Care04 answer for previously provided NH3/NO2/25°C: V1 had identical generic followup regardless of input. Minimal answer-service change builds each optional followup from **missing** current-user measurements only; uses selected species IDs or current named-fish aliases, contextual volume/dimensions, explicit ammonia/nitrite/temp readings. Does not invent readings from model/retrieval, misinterpret fish body length as tank size or count 'unmeasured' as measured, preserves first isolation/aeration. Model-provided redundant canned prompts are also replaced/suppressed, while distinct questions remain as generated. New real-service regression set includes full/partial/none, natural language only, model followup and Compatibility separation; added to backend gate. No live model request, clinical action approval, GitHub, Production or DB mutation.

## 2026-10-30 — RAG Answer Triad V1: Care safe first action, cause and optional data plus dose gate (local)

- User directed systematic RAG answer-quality assessment rather than recall-only. Reproduced actual `answerAquariumQuestion` producing `结论：请按当前情况处理。` with no reasons/next steps despite real canonical Care18/04/19 summary and eligible actions; failure-first test RED, narrow Care-only post-synthesis completion PASS. Source-verbatim summary used for missing cause/background, step-order sorted first executable action for missing next steps (or approved precaution), optional species/tank/water measurements only as later decision data (do not delay separation/aeration). Additional RED showed unreviewed Care10 dose '4–5 g/L 7–10 days' leaking from a syntactically valid generator; output guard now filters affirmative precise doses absent independently reviewed action+passage, checks each clause so a negative prefix cannot authorize later positive 5mg/L medication. Three sparse prompts, two targeted followups, three dose variants and deterministic Compatibility boundary pass with fake generator/real canonical retrieval. Existing old 10-case gold model report dated 10/28 is not used as evidence of new semantic accuracy. New focused npm+backend gate installed; all changes local, no model request for this regression, no GitHub/Production/DB mutation.

## 2026-10-30 — User local-first, batch-only GitHub and Production release policy (Authority-only)

- Classified explicit user instruction as `长期规则`. Existing RULES local-first promotion is strengthened: complete and verify repairs locally, batch related issues, never stage/commit/push/merge/deploy as an automatic follow-up to `推进` or passing local tests. Release requires user authorization for the named target; check whether GitHub push auto-deploys Vercel/Cloudflare, require explicit production authority if so. Allowed: local edits/build/tests and read-only remote diagnostics. Recorded in RULES, WORK_PROTOCOL, CONSTRAINTS and DECISIONS. No source/business code edited, GitHub write, deployment or DB mutation performed. Prior high release frequency is suspected, not proven causally responsible for user-visible regressions.

## 2026-10-30 — Care18 actual pecking/biting Top8 source-summary rescue (local)

- Reconnected WebCodex Runner after previous transport failure. Original stress `stress-care18-pecking` RED because care18 five action siblings ranked 1–5 but matching canonical summary raw rank6 got dropped by same-Guide five-slot curation; NOT a vocabulary missing match. Scoped fix reserves one group slot for a current high-scoring (>10) Guide summary, retains safe first action and no ranking-score or authority change; explicit negated aggression/scale-loss cue removal prevents `没有打架` from mapping to active attack, preserves subsequent real attack. New 3 positive/3 negated/2 contrast synthetic+real current-case tests PASS; direct answer service includes bounded Care18 summary+first action and `open_care` link, without external source request. 48-case RAG stress recall@8 rose to 1.0 (33/33 exact targets), 0 authority violations; test added to backend gate. No Guide wording, clinical review, Species/Compatibility, GitHub/Production changes.

## 2026-10-30 — Care09 short-gasp RAG first-aeration recall and real mobile acceptance (local)

- Expanded regression after current Care09 title/text safety revision RED at `test:care-surface-gasping-colloquial`: multi-intent milk/cloudy-water + short `喘` preserved care09 summary but excluded first oxygen action from Top8 (rank9–11), in favor of same-guide low-priority items. Old query expansion still inserted discarded `严重缺氧` diagnosis; replaced with descriptive gasping and `供氧/打氧` synonym cues. Minimal high-risk two-summary candidate curation reserves source-gated `executable/direct_answer` first action from each already-retrieved Guide and displaces lower-value siblings, never inserts medicine or negated symptoms; 3 positive, 6 negated and real answer max6 context PASS, other multi-guide cohorts PASS. 390px real Playwright against existing localhost app confirmed English+Chinese third step, no positive 20% copy, old image still withheld (2/2); existing scoped warnings 4/4 and treatment-blocked view-only browser 2/2 PASS. Added named browser test to backend gate. No Production deploy or source evidence promotion.

## 2026-10-30 — Care09 user-visible fixed-20% water-change wording and differential correction (local)

- The previous permission-only guard did not remove the actionable fixed 20% water-change copy from the actual Guide; found further certainty error in `严重缺氧` and non-evidence claims about darkening, heart rate and guaranteed mass mortality. Merck aquatic environmental clinical information requires distinguishing low O2, nitrite, gill disease and source-water chemistry before water-change treatment. RED→PASS test used current canonical `care_09`, now changed only its title/condition and bilingual step3, plus title-intent follow-up to avoid the previous 24-hour generic recheck. Other 2 immediate steps and historical snapshot unchanged. Exact original candidate citations retained; updated only 2 current action binding text strings. `care_09` alone has new Guide text and action status SHA (34-guide preflight); RAG references amended content, no 20% recipe, remaining 3 held treatment actions unchanged. Rebuilt 102-step image registry and single Antigravity prompt; old 20% step3 illustration remains hidden with old bytes untouched. Full local regression + Web build required, no live release/GitHub, no medical review or new illustration.

## 2026-10-30 — Care09 affirmative fixed water fraction review gate (local)

- New P0 audit found 200 executable and 3 held despite 203 unsigned actions. Specific failure: `care_09:immediate:3` directly instructs `换出20%水体` for surface gasping; prior numeric matcher did not recognize the `换出` verb. RED→PASS test checks actual 34/203, synthetic 20%, 1/3, 30% imperatives, negation/history exceptions, RAG `supporting_only`, unaffected `care_21`/`care_22`, zero professional approvals. Added narrow positive fixed-fraction execution detector; resulting 199 executable + 4 review_required statuses, no text/image/Compatibility edits. Current interactive Guide uses executionStatus to show warning and avoid falsely completing blocked step. Existing broad execution test exposed a separate outdated synonym assertion ('追逐' vs actual '追咬' care33 followup); corrected test expectation only and reran PASS. Care34 version manifest intentionally regenerated after preflight confirmed exactly care09 actionEvidenceSha changed; textSha and candidate source sets untouched. Registered focused and broad execution gates in backend release gate; no Production, GitHub or full release gate.

## 2026-10-30 — First real Care action/source passage alignment: Ich FA006 page 5 (local)

- Root cause: source-document content fingerprints existed for 20/26 source IDs but an existing action's generic candidate bibliography did not prove exact claim support. Found 3 high-value action cases in real `care_10` White Spot: conditional 4–5g/L salt/7–10d, warm 75–79°F only as treatment context (not universally prescribed temperature), and explicit precaution against copper without water alkalinity test. Downloaded actual original PDF via bounded institutional migration and PDF.js, located page 5 exact passages. Added unapproved `care_10-action-passage-candidates.v1.json` bound to exact canonical Guide+3 action texts and verified original/resolved source URL and PDF SHA, plus generated full 7-row human review worksheet (3 unverified candidate passages, 4 NO_PASSAGE_RESEARCH, 0 approved). Extended source-anchored worksheet generation to fail closed on stale guide or source digest/URL, while preserving legacy care_19 reviewer packet. New failure-first local test RED missing source provenance and now PASS; no action content/dosing threshold modified, no promotion to approved clinical evidence. Source document PDF scope cannot justify general monogenean→Ich inference. Named test added to backend release gate; no GitHub/Production actions.

## 2026-10-30 — UF/IFAS PDF source snapshots 5/5 (local)

- Root cause: all five current UF/IFAS EDIS PDF citations returned HTTP301 to `ask.ifas.ufl.edu` with matching FA IDs, while HTML-only checker held them unsupported. Verified one actual PDF cover by rendering, checked all five retrieved binary files and original citation title via PDF.js. Local Swift PDFKit fallback failed Foundation SDK compile, stopped broken probe, chose maintained pinned Apache-2.0 PDF.js dev dependency. New PDF checker enforces exact university-path redirect only, PDF magic and MIME, 8-MiB/30-page/400k-char limits, first-page title identity and normalized SHA256 text across document. Source-watch CLI preserves original citation URL and separately stores fetched URL. Real 5/5 PDF baselines written; follow-up 4 unchanged, one transient network failure held without overwriting prior baseline. Total 20/26 candidate sources baselined with 15 HTML. Existing 203 Care actions remain unsigned, no production or clinical decisions changed, no GitHub release. Unit/host-migration test registered in backend release gate; full gate remains pending.

## 2026-10-30 — Actual source baseline expansion 15/18 + misidentified webpage guard (local)

- User asked continued Aqua fix. Directly probed all 17 remaining trusted-HTML candidate source URLs separately; real initial content SHA256 baselines now exist for **15 of 18** current trusted HTML source IDs, each independently rechecked with ETag 304 or matching normalized article SHA. Root causes: several Merck HTTP200 pages were 565799, 666718 and 803077 bytes, above old hard 512-KiB body cap. Changed only bounded one-source fetch to 896-KiB default/1-MiB absolute max. A page title mismatch surfaced at the actual RSPCA `rspca-fish-environment` URL: original Care reference claims `Creating a suitable environment for fish` but returned page title is `Choosing an Aquarium for Pet Fish`; added failure-first page identity guard (RED `ok` / expected `identity_mismatch`) plus primary `<main>/<article>` requirement, no source auto replacement. The other two HTML failures are FDA network fetch error and Oklahoma State HTTP403. Added structured `failureReason`, optional `httpStatus` for network/HTTP/oversize/missing primary body, with unit tests (RED→PASS). PDF 5 / untrusted 3 held. Review action registry unchanged; still 203 actions awaiting professional review. No meaningful source text changes or actual canonical action conflicts established; no monitoring schedule, no Prod/DB changes, no GitHub commit/push.

## 2026-10-30 — Care source content drift monitor + first live Merck baseline (local)

- 34 Guides/203 bound actions reference 26 distinct candidate source URLs, not 203 independent URLs. Three source domains were not automatically trusted and five official IFAS sources link direct PDFs; retain holds rather than invent HTML checks. New `care-source-watch.ts` produces source→exact Guide version/action impact and conservative diff (`baseline_only`, `unchanged`, `possible_content_change`, `fetch_failed`, `unsupported`, `source_url_mismatch`). New bounded manual CLI `check-care-source-watch` only probes one trusted HTML source with no redirects/model/database, 7s default, 512KiB hard cap, conditional ETag/Last-Modified, no automatic baseline replacement. Real Merck webpage first probe `unavailable`; root cause page 321916 bytes > prior 256KiB cap, reproducible HTTP200 HTML main content; bounded cap corrected, first successful SHA256 `75d7b965f81ef3e6fe00b6f2f0b81f8c215625959143600ae4627923d6771cd4` saved as explicitly initialized local baseline; second true network HTTP304/ETag confirms `unchanged`. No actual conflicting source discovered or asserted; generic source impacts 34 guides/179 action *bindings*, not 179 failed recommendations. Fixture changes verify source drift routing while preventing auto-conflict, action review and content mutation; test added to backend gate. No GitHub/push/Production, no external scheduling or PDF changes.

## 2026-10-30 — External source-update candidate → exact Care-action human review (local)

- Diagnosed boundary mismatch: runtime external `claimSupport` identifies a relation to the **question**, not the current canonical 34-Guide action; existing Care human review queue has exact action/source bindings but no safe update crosswalk. New pure `care-source-update-review.ts` accepts only explicitly action-scoped potential conflicts with current exact action and Guide SHA, independent host-tier resolution, server-verified excerpt/document URL, publication-date metadata and direct relevance; classifies candidate into `needs_human_review` or explicit HOLD reasons. Review is always unapproved, and no canonical execution, content, metadata or publication is mutated. Strict local JSON CLI (`build:care-source-update-review`) defaults to read-only freshness check; explicit --write creates only unapproved packet. Fixture checks include duplicate control, two actions/same source, invalid/stale/missing action/version, question-vs-action contradiction, forgery/untrusted, unverified excerpt and date, unchanged clinical review registry, plus CLI stale-packet red/green. Registered npm/test backend release gate. No live source conflict was found or monitored; Production/DB and all frozen surfaces unchanged.

## 2026-10-30 — Care34 exact text + action-source version lineage (local)

- Diagnosed no per-Guide source/content version and absent original external Antigravity master. Current 34 Guide runtime catalog is the actual content authority, old 41 topics retired without proven one-to-one mapping. New deterministic generator fingerprints full zh/en guide text (excluding art) and independent per-action exact text/candidate source/review+execution binding for 203 actions; manifest stores 34 content digests, 34 candidate source ID sets, action counts and explicitly unknown publication, reviewed and predecessor IDs. Verification had RED without current manifest; deliberate local `--write` made it PASS. RAG summaries and actions now propagate the same text digest. `test:care-guide-version-lineage` validates all 34/203, active keys and exact review gates, and is registered in npm/full backend gate. No content rewrite, source promotion, clinical approval, database, GitHub or Production modification.

## 2026-10-30 — Canonical species RAG per-field reviewedAt provenance 819/819 (local)

- User requested follow-up on prebuilt knowledge freshness/version governance; root cause proved with actual canonical index: 819 reviewed species blocks have `KnowledgeFieldEvidence.reviewedAt` (771 YYYY-MM-DD, 48 ISO offset datetime) and sourceIds, but `retrieval.index.ts` dropped reviewedAt. Failure-first new `test:aquarium-qa-canonical-source-provenance.ts` RED `sp_0001:sexIdentification` index `undefined` vs original `2026-09-11`. Added optional exact `reviewedAt` metadata and propagated it for reviewed species facts only; 819/819 PASS with source ID match, date format integrity, no publication-date promotion or expiry. Registered npm test and Backend Release Gate stage. All other corpora unchanged, no model/network call or DB migration. Real claim-level publication/supersession handling and 203 unsigned Care actions remain outside this narrow closure, no commit/push/deploy.

## 2026-10-30 — Explicit latest-publication intent and source-date gate (local)

- First divergence evidenced with `2026年最新研究对孔雀鱼适宜水温有什么新发现？`: canonical guppy facts scored high, `kb_answer` skipped external entirely. Failure-first tests RED. Scoped research/standard recency-intent detector now bypasses only such canonical answers; a second RED revealed inherited `externalFallback=none`, fixed by deriving existing low/trusted vs high/authoritative policy. Plain `现在孔雀鱼适宜水温` and all Compatibility remain canonical/deterministic.
- External evidence uses actual server-fetched HTML publication-meta (`article:published_time`, `citation_publication_date`, `dc.date.issued`) with a provenance marker; source date is not fetch time, prose or LLM fabrication. For explicit freshness research, unknown/invalid/future/unverified dates or dates prior to the user-requested year are insufficient; trusted valid dated sources may support bounded dated claims, not proof they are newest globally. Unknown-date user response now specifically states freshness cannot be verified. Test: direct date-parser positives/negatives, old/self-claimed/undated/dated external sources, real user-answer fail closed, canonical and compatibility controls RED→PASS; 25 legacy answer modes, external evidence fixtures and API/TS PASS. Cross-source supersession and live model/Production remain HOLD; no GitHub/Production, no model key changes, no Care clinical signoff.

## 2026-10-30 — External direct-evidence contradiction gate (local)

- User goal: make Aqua RAG safe/useful without BYOK, unreliable time claims or keyword patch churn. First divergence identified in provider-independent evidence normalizer: a trustworthy direct `contradicts` item was counted but not used to prevent a different `supports` item from being accepted; failure-first `test:aquarium-qa-external-evidence-runtime` RED `supported` instead of `insufficient`. Added a scoped credible-direct-contradiction gate before final accepted-evidence selection; keep contradictory candidates/diagnostics, but empty qualified evidence for synthesis and resolve low/medium questions as evidence-insufficient, high-risk as safe guidance. Four new checks PASS (low/high credible conflict, untrusted negative, non-direct negative); older external 10-case eval PASS; unchanged canonical KB, source origin, treatment permissions and Compatibility. Still OPEN: source publication/supersession age, untagged semantic contradiction, live provider+model Production latency and 203 unsigned Care actions. No Git commit/push/deploy or database migrations.

## 2026-10-30 — Closed mother/fry 9.5-point source-admission gap locally

- Failure-first new eight positive / four negative / two species-only answer-service cases exposed maternal chase `care_16` summary at 9.5 below existing canonical threshold 10. Exact source supports `追咬` as a spoken-language synonym of observed maternal bite. First global expansion attempt raised Care rankings but changed the route to Care-only, removed the named guppy species facts, and failed the pre-existing acceptance test: reverted. Scoring-only targeted synonym keeps species+care route fixed; only recent-birth `追着小鱼咬` gains `鱼苗` scoring term. Previously held question now `care16=11`, `care17=12.5` with both Guide links and species context. Negated `母鱼没有追着鱼苗咬` remains 9.5 and does not suggest maternal risk. Focused test RED→PASS 14/14; existing 34 Guide Top1, 30 colloquial Top3, 12 adversarial, 4 multiguide, 25+48 RAG, user-answer, citation/review, API/root types and Web build and git diff check all PASS exit0. No source review, database, GitHub or Production modification. Full backend release gate and live-model behavior remain separate.

## 2026-10-30 — Named guppy species facts vs maternal/fry Care Guide admission (local)

- New held-out user wording located First Divergence between Top8 and answer synthesis: five `sp_0436` fact chunks ahead of two Care summaries, `care_17` initially score9.5 and rejected by the unchanged threshold10. Started with six failure-first questions. Trial long-form `鱼苗 刚出生的小鱼苗 开口喂食 育苗保活` wrongly drove care17 score88, pushed care16 from Top8; trial mother `鱼苗抢救` pushed care16 too far. Both were abandoned. Final bounded alias for explicit fry feeding uses just `喂食`; five two-Guide cases plus two unchanged species-fact cases PASS through answer-service generator with real canonical unit and `open_care` checks. One alternative formulation remains OPEN: care16 score9.5 and excluded though care17 appears; test prints actual diagnostic status. Final single-command local regression exit 0: new 5 eligible dual-Guide + 2 pure-species assertions, 34/34 original Guide Top1, 30/30 independent Top3, 12/12 adversarial, 4/4 multi-Guide, legacy 25-case baseline + 48-case stress, answer grounding, citation and review admission, Docs Authority, API/frontend type checks, Web build, git diff whitespace and backend release-gate JS syntax all PASS. Do not lower canonical keyword threshold or silently promote content; no source/action approval, GitHub or Production changes. Full post-change 200+ stage backend release gate remains unrun/pending, not passed.

## 2026-10-30 — Care short-form surface gasping and first-action context (local)

- Failure-first reproduced two independent deviations: `水面喘` without `气` missed the lexical gasping expansion and its `care_09` summary was sixth behind `care_04` sibling units; in another spoken variant `care_09:immediate:1` was retrieved eighth but dropped by six-slot answer context. Scoped affirmative surface-gasp pattern + explicit negation stripping, and answer-context selection reserving first *already eligible/source-gated* action for each of two canonical Care summaries; no extra providers, no new diagnosis/dose or approval status changes. New 3-positive/6-negative retrieval and real offline answer-service context gate RED→PASS, registered in full backend release gate. Previous 30-case Guide Top3 diagnostic rises from 29 to 30; original 34 Guide Top1, 12 adversarial, 4 multi-Guide, Q&A grounding PASS. Following the change, 25-case baseline, 48-case stress, 25 Answer Mode, citation and reviewer admission, Docs Authority, API/root TypeScript, Web build, bilingual Care/global Search browser/history and Git diff checks all PASS exit 0. Full post-change backend release gate was not rerun and remains PENDING, not PASSED. Frozen Compatibility, Species, old Guide search and Production unchanged.

## 2026-10-30 — P1 global Search + Care browser history verification; complete gate timeout

- Added independent `scripts/test-aquarium-qa-followup-browser.mjs`: real 390px Playwright pages verify two POST turns from both Care and global Search, EN/ZH **4/4 PASS**; only API replies are mocked. Registered named npm script and full backend release stage. Other focused results: 30/30 colloquial domain, 34/34 Guide Top1, 12/12 adversarial, 4/4 multi-Guide, Q&A API/user-answer, original Care/Global Search browser, typechecks and Web build PASS. Full backend release gate ATTEMPTED but **timed out (120 s)** in separate Compatibility Bailian Research Provider after 429 quota/fallback; not a completed full gate and not a QA retrieval assertion failure. No GitHub/Production, no changes to old search or canonical Guide text.

## 2026-10-30 — P1 Care follow-up topic-switch negative control + bilingual browser (local)

- Added independent failure-first eleven-case end-to-end answer-service boundary test and real 390px two-turn Care browser scripts for English/Chinese. Observed false inheritance of `那帮我做一道数学题` after fish-float query; narrowed independent nonaquarium guard without changing retrieval scorer, source authority or last-user-anchor logic. Tests cover standalone no-history, new unrelated question, prior unrelated switch, English referential continuation, previous assistant text excluded from retrieval, white-dot dosing still `safe_guidance`, actual original question and history retained in model input. Eleven service cases and both locale UI contracts PASS; full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, `BACKEND_RELEASE_GATE=PASS`, exit 0 (independent WebCodex job); live provider/network not claimed. No GitHub/Production.


## 2026-10-30 — Care RAG P1 multi-turn contextual retrieval with topic isolation (local)

- Failure-first demonstrated: `鱼缸水突然白得像牛奶` was a valid `care_04` retrieval, but the referential `那我现在怎么处理？` without independent aquarium terms classified out-of-domain. A second follow-up could not inherit the original topic. Backend now uses the recent concrete user question (not assistant-generated wording) across only short follow-up turns; explicit independent topic changes, missing history, high-risk dose inquiries and Compatibility rule-bound verdicts preserve their existing gates. Global Search previously hardcoded `history: []`; it now sends up to eight in-memory turns, matching CareQaPanel without layout changes. New `test:aquarium-qa-followup-context` (red second-turn regression → green) added to the full backend release gate. Existing Q&A answers and API/front-end TypeScript checks PASS; full post-change release gate/live bilingual browser and model/network verification remain distinct. No commit, push, Production, migrations, source-image changes or human approval of the 203 Care actions.

## 2026-10-30 — Care RAG P1 30 independent paraphrase and mixed-symptom cases (local)

- Created new 30-case `evals/aquarium-qa/care-paraphrase-v2.json` with source-linked Guide IDs and failure-first test `scripts/test-care-paraphrase-v2.ts`. RED baseline was 25/30 correct aquatic routing, 22/30 full target-Guide Top8, 21/30 Top3 and 20/30 required canonical hits. Small scoped synonym and domain cue rules repaired everyday descriptions (fish rubbing stones, fry feeding, auto-feeder, fish falling outside tank, spinning, chasing, transparent fecal strings, tap-water change) without changing answers/Guides or medications. A first new-fry alias wrongly ranked feeding before needle-tail in the original 34-case suite; fixed by requiring explicit feed/eat/first-food intent. Final: **30/30 domain, 30/30 target-Guide Top8, 29/30 Top3, 30/30 required KB hits**, old 34 Guide Top1 and 12 adversarial preserved. One secondary Guide Top3 gap and multi-turn history-aware retrieval remain OPEN. `input.history` currently informs answer drafting, not retrieval. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, `BACKEND_RELEASE_GATE=PASS`, exit code 0, including new 30-case gate, old 34/34, 12/12, 25-case Q&A and frozen modules. No images, model infrastructure, migrations, GitHub or Production.


## 2026-10-30 — Care RAG P1 34-Guide colloquial benchmark + 12 adversarial hold (local)

- Added two independent golden datasets and exact-path retrieval tests (34 everyday questions against all 34 current Guides; 12 adversarial/combined cases). Failure-first measured 22/34 domain; Top1 17/34; Top3 18/34; canonical-hit 18/34. Earliest divergence: domain cues and generic `可以吗` false Compatibility routing, not missing embeddings; subsequent lexical precision gaps and negated-symptom false matches. Scoped repair only in `retrieval.baseline.ts`, including treatment-dose detection, no novel disease/therapy inference. Final focused 34/34 for domain/Top1/Top3/hit, adversarial 12/12; historical 25 baseline + 48 stress stay all mandatory accuracy 1.000 and no false hits/review boundary violations. Known, unclosed second-intent miss: `care_01` crowds out `care_03` Top8 for 'new fish arriving into uncycled tank'. Registered all new tests plus legacy evals in release gate. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, `BACKEND_RELEASE_GATE=PASS`, exit 0, including newly added 34+12 plus legacy 25+48 eval stages and all original Care/Species/Compatibility/API/Git checks. UI/Guide bodies/Compatibility/203 unsigned Care action statuses/GitHub/Production untouched.

## 2026-10-30 — Care RAG P1 Top-K guide diversity first divergence repaired (local)

- Observed old `care_01` summary+action siblings occupy seven Top8 slots on `新鱼刚到家，但鱼缸还没有养水...`, pushing canonical `care_03` cycling to rank10. Introduced bounded TopK oversample (4x) and per-care-guide cap (5), without altering matching scores, authority or current Guide facts. Dedicated 4-case source coverage RED→PASS, 34/34 curated Guide Top1 and 12/12 adversarial PASS (multiGuideTop8Unresolved=[]); Answer Mode 25, Care action citations, rerank contract PASS; full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, `BACKEND_RELEASE_GATE=PASS`, exit 0, including all pre-existing Care, Species, Compatibility, RAG, QA, API and docs tests. No DB, models, Production or Git changes.

## 2026-10-30 — Care natural-language Q&A + classic Guide search P0 (local)

- First divergence: Care UI had SearchAutocomplete and 34 illustrated Guides but no direct Ask Aqua, while global Search had API-backed Q&A without Care deep links. Added CareQaPanel with explicit Ask + separate old Guide search, backend canonical-context-only `open_care` and typed browser handlers in Care/Search. Failed first on absent Care Ask, then bilingual real 390px browser RED→PASS and global Search 3/3, grounded answer, API contract PASS. No medical evidence approval, vectors, changes to existing Guide steps or Compatibility. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, `BACKEND_RELEASE_GATE=PASS`, exit 0, including new Care QA bilingual page and global Search 3/3, RAG provenance, 203 candidate/0 approved evidence and all other frozen modules; no GitHub/Production.

## 2026-10-30 — Final Care illustration Wave03–04 102/102 art audit complete + single Antigravity candidate prompt (local)

- Opened 39 original JPGs in final two groups, compared every historical caption/action against latest bilingual guide. Wave03 18/18 original medical prescription conflicts hidden; Wave04 19/21 hidden with care32 Step3 and care33 Step3 content-aligned originals preserved. Failure-first source SHA, real 390px English+Chinese stepper RED→PASS. Final 102 image registry **79 withheld/20 retained/3 care29 user visual candidates/0 unreviewed**; 2 separate old cover holds. Authored one 79-step+2-cover master candidate brief in `evaluation/product/ANTIGRAVITY_CARE_IMAGE_REBUILD_ONE_BATCH_PROMPT.md`, generated by `scripts/build-care-antigravity-one-batch-prompt.ts` and validated against 8 original watercolor layout references and 20 validated originals; unique non-overwriting candidate output paths and item-level content/style QA. No image generation, no GitHub/Production. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, `BACKEND_RELEASE_GATE=PASS`, exit 0, with all 4 visual audit waves, prompt consistency, 34/34 Care warning scopes and frozen Species/Compatibility/RAG/QA/API/Docs/Git diff. Expert action source signoff stays **0/203**. Dossier `evaluation/product/care-illustration-wave03-04-final-audit.v1.md`.

## 2026-10-30 — Aqua historical watercolor visual audit Wave01–02: 19 direct originals, conditional image holds (local)

- Direct image inspection, not inferred from file names: care08 Steps1–2, care09 Steps1–3, care10 Steps1–3, care11 Steps1–3, care12 Steps1–3, care19 Steps1–3, care21 Step3, care25 Step2. Compared original Chinese captions and artwork actions to current EN/ZH canonical source. **11 confirmed mismatches now withheld** on real 390px bilingual UI (care09 Step3; care10/11/12 each all3; care19 Step2), **8 source-matched originals retained**. Failed first with still-visible bad images and stale registry, then focused source/browser RED→PASS. Existing JPG files and 19 SHA256 untouched, central `care-illustration-remediation-registry.v1.json/.md` reconciled 42 held/18 retained/3 care29 candidate/39 pending, 34 scoped warning tests and 203 unsigned Care actions unchanged. One final Antigravity prompt only after full review; no image-gen, GitHub, Production. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, exit 0, with 19-image original SHA/bilingual UI tests, 102-step inventory, Compatibility/Species/Care/RAG/QA/API and Git diff; no GitHub or Production. Dossier `evaluation/product/care-illustration-wave01-02-visual-audit.v1.md`.

## 2026-10-30 — Care34 curved-spine final-warning and third-step source/art correction (local)

- First divergence: after prior safe Step1/2, current bilingual Step3 still prescribed reducing filter nozzle and feeding slow-sinking food for every spinal curvature case. Merck environmental/fish health and Aquarium Co-Op circulation distinguish species conditions and maintaining dissolved oxygen from optional local low-flow feeding support. Corrected Step3 canonical source+Chinese snapshot+RAG action, specific bilingual curvature/swimming/breathing/feeding follow-up warning, with aquatic-vet referral and no unsupported diagnosis. Actual original Step3 painting shows prominent spraybar jets and cannot demonstrate conditional flow; added to unified hold with already-withheld hazardous Step1/2, preserving all 3 original SHA and acceptable cover. Failure-first source/browser RED→PASS, EN/ZH 6/6; existing Care34 source and procedure browser PASS. Warning matrix now 34/34 scoped bilingual PASS, 0 generic unclosed; 102 images 31 withdrawn/3 Care29 candidate/10 source-aligned/58 not reviewed, 203 actions remain 0 professionally reviewed. Dossier `evaluation/product/care_34-spine-original-art-followup-review.v1.md`. Full local lint and build:web PASS; complete backend release gate PASS, exit 0, including Care34 source and bilingual mobile warning, 34/34 warning matrix, 203 candidate/0 approved source audit, 102-image inventory, Compatibility/Knowledge/RAG/QA/API and Git diff. No image generation, GitHub or Production.

## 2026-10-30 — Care20 holiday care source and original images: fixed unconditional rules (local)

- First divergence: bilingual canonical Guide mandated pre-trip 1/3 water change, universal 7–10 day fish fasting and a five-hour daily timer, bypassing current tank needs, measured care and outage risk. Corrected canonical/Chinese fallback/RAG, safe feed/caregiver/equipment follow-up and relevant final warning. Original old Step1 1/3 and Step3 5h watercolor captions withheld in both locales, Step2 anti-block artwork and cover kept with explicit conditions. Fixed holiday `inferAvoidReason` using wrong transport-bag contamination rationale. Failure-first mobile source/browser RED→PASS EN/ZH 6/6. Evidence split due extra semicolon briefly produced 204 candidates; restored canonical two-avoid structure and **203/203 bound, 0 reviewed**, added regression assertion. Central images 30 held/3 Care29 visual candidates/10 directly source-aligned/59 pending; warning matrix 33 scoped/1 measured generic pending. Full lint and build:web PASS; initial backend release gate revealed prior `离家前.*返家后` wording contract. Scoped Care20 follow-up uses `离家前` instead of synonymous `出发前`, retaining during-trip equipment checks. Legacy intent, Care20 source/browser, illustration and warning matrix all PASS; second full backend run `BACKEND_RELEASE_GATE=PASS`, exit code 0, including frozen Compatibility/Care/RAG/QA/API/Docs/Git diff. No image generation, GitHub or Production. Dossier `evaluation/product/care_20-vacation-original-art-review.v1.md`.

## 2026-10-30 — Care18 fighting fish: replace blanket nursery-box and guaranteed decor-reset recipe (local)

- First divergence in already-active bilingual canonical Guide, not just front-end warning: mandatory floating box + high-protein feed, forced all-hardscape movement, false guaranteed territory reset and fixed 2–3 caves. Merck/RSPCA welfare authority supports physical separation, species-compatibility/space evaluation and conditional environmental barriers, not forced coexistence. Revised both locales plus Chinese snapshot, source-backed RAG and final warning; no new numeric thresholds or dose. Inspected 3 authentic drawings: legacy Step1 nursery box and Step2 all-decor moving held in EN/ZH (original bytes preserved), Step3 true shelter retained under compatibility-only qualifier; divider cover remains. Real 390px bilingual 6/6 and source/snapshot/RAG tests failure-first RED→PASS. Image manifest 28 held/3 Care29 visual holds/9 verified aligned/62 pending; warning matrix 32 scoped/2 pending; 203 action candidates remain 0 human approved. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` **PASS, exit 0** including full Care18 bilingual browser/source and all frozen backend suites; no image generation, GitHub/Production. Dossier `evaluation/product/care_18-fighting-original-art-review.v1.md`.

## 2026-10-30 — Care05 outdated warm-bottle and powered-heater cover withheld; outage warning scoped locally

- Current bilingual canonical guidance already correct: temperature thermometer + affected equipment → external insulation with gas exchange and safe filtration/aeration → verified heater and gradual species-bounded warming. Actual original Step1 picture still floated a warm-water bottle; original cover depicted handling a glowing immersed heater. Both withheld from actual bilingual UI (original files and SHA preserved); original Step2 blanket and Step3 heater dial retained with explicit safety conditions. Generic fixed 24-hour next action replaced with changing-water-temperature/essential-aeration/breathing recheck and canonical source-guarded final warning, no new arbitrary numeric threshold. Failure-first source/browser RED→PASS 6/6, 203 evidence actions remain unsigned; image registry 26 wrong/3 Care29 candidates/8 visually source-aligned/65 pending (2 extra cover holds), 31 scoped warning PASS/3 measured open. Dossier `evaluation/product/care_05-outage-original-art-review.v1.md`. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` **PASS, exit 0** (including new Care05 source/mobile-bilingual, 102-image inventory, RAG/QA/Compatibility/API/final Git diff); no generation/commit/Production.

## 2026-10-30 — Care02 historical chemical-dip artwork and wrong follow-up recheck removed from active UI (local)

- Existing reviewed-text-candidate bilingual Guide was already on the physical inspection→isolate/re-inspect→clean-water recheck route, but 4 original watercolors proved old cover/Step2/Step3 still taught pink chemical disinfection or fixed triple rinses. Actual mobile source/browser RED: irrelevant 3-day leaf/algae follow-up and 2 bad images active. Scoped correction retains true Step1 artwork, hides pink cover and Step2/3 originals without touching bytes, projects specific snail/egg quarantine warning and next action via canonical topic in both languages. Real EN/ZH 6/6 PASS, 203 source candidates/0 signed, illustration registry 25 withheld/3 care29 candidates/6 retained/68 uninspected, warning matrix 30 accepted/4 generic pending. The cover is a separate extra art task, not a 102-item step slot. Full `lint && build:web && test:backend-release-gate` PASS, exit 0, covering added Care02 regression tests; subsequent central cover-hold manifest enrichment also passed its inventory/browser/source/warning/lint/diff gates. Source original cover now recorded as supplementalCoverHolds (outside 102); no image generation, GitHub or Production. Dossier `evaluation/product/care_02-plant-quarantine-original-art-review.v1.md`.

## 2026-10-30 — Care01 short/long transport route and original-art truth corrected (local)

- Source-first error: bilingual arrival Guide universalized fixed bag-floating time and 3 timed water-addition rounds, overlooking long sealed transport ammonia/CO₂ and established-tank quarantine. Evidence from Singapore AVS, FAO, RSPCA and Aquarium Co-Op bounds the route to shipping history, bag condition, prepared cycled quarantine and compatibility. Failure-first source RED→PASS; scoped bilingual source/snapshot, RAG follow-up and final-warning projection corrected. Three true legacy drawings inspected: Steps 1/2 misleading timing/open-bag captions hidden without deleting, Step3 original retained only with bilingual quarantine qualifier. Real 390px EN/ZH 6/6 PASS, 203 evidence bindings remain candidates/0 human approved; image count 23 withheld/3 care29 candidates/5 retained/71 pending, warning matrix 29 scoped/5 pending. Full `lint`, `build:web`, `test:backend-release-gate` PASS with exit 0 (including fresh Care01 bilingual source/browser and image registry); no generated image, commit, push or Production mutation. Dossier `evaluation/product/care_01-acclimation-original-art-review.v1.md`.

## 2026-10-30 — Care19 canonical filter warning restored locally

- Failure-first 390px English final-step browser demonstrated the generic warning, despite an existing source-bounded bilingual follow-up on immediate filter restart, restored flow/aeration, fish observation and conditional ammonia/nitrite tests. First divergence was warning selection, compounded by localized English topic titles failing Chinese-intent matching. Scoped canonical-topic reuse corrects EN+ZH warning without changing a Guide, review status, evidence sources, images, Compatibility or Production. Isolated fresh Vite 3046 browser PASS 2/2; prior 3000 service not restarted. 34-guide matrix now 28 scoped accepted/6 observed generic pending, 0 unmeasured, 203 Care actions unsigned. Final local TypeScript `lint`, full `build:web`, and backend release gate all **PASS (exit 0)**; post-edit `git diff --check` remains required.

## 2026-10-30 — Care17 first-feeding diagnosis and one-only original-picture withdrawal (local)

- First divergence fixed: canonical EN/ZH Care17 assumed all fry feed on day two using boiled egg-yolk water, automatic fixed pipette doses and two-hour cleaning, regardless of egg-layers' yolk-sac absorption and fry mouth sizes. Merck/Aquarium Co-Op species-stage research supports selecting food appropriate to actively feeding fry and safe nursery water. Failure-first source RED→PASS, updated bilingual authoritative 3 steps/conditions/avoid, Chinese recovery snapshot, semantically relevant RAG recheck and source-scoped bilingual warning; actual 390px mobile EN/ZH 6/6 PASS. Original Step1 cooked-yolk illustration withheld with bilingual source notice; original Step2 neutral pipette and Step3 gentle waste-siphon kept visible, all three hashes and paths preserved. Candidate count transient 202 when two distinct avoid controls merged; split restored and regen **203 unsigned, 0 signed**. Single image registry now **21 withheld incorrect captions/3 care29 user-supplied visual-hold candidates/4 source-consistent reused true originals/74 images pending individual audit**. Warning status 27 scoped PASS/7 measured generic pending/0 unmeasured. D47, source/image test gates; no image generation, GitHub commit or Production.

## 2026-10-29 — Final 241/241 release regression PASS, no image generation

- Full `npm run test:backend-release-gate` **241/241 PASS, exit 0, BACKEND_RELEASE_GATE=PASS** after Care06 film/foam image correction, shared RAG/source update and new centralized 102-image asset registry. New 3 gates test Care06 bilingual source/RAG, actual 390px English/Chinese 6/6 and all original picture hash/status/step/caption registry. Existing frozen Species/Compatibility/Knowledge/QA/API, TypeScript and Git diff passed; independent full Web build and docs PASS. 203 Care evidence candidates remain 0 human approved; warning 26 scoped bilingual PASS/8 measured generic pending; 20 confirmed image conflicts, 3 previously supplied care29 visual candidates and 79 visible not-yet-fully-audited step pictures. Final Antigravity prompt intentionally deferred; no pictures generated, no staging/commit/GitHub/Production.

## 2026-10-29 — Centralized 102-image Care registry and Care06 foam source alignment

- User decision: no ChatGPT image generation. Added machine-checkable image manifest+readable one-list review across 34 Guides, including original SHA256 and prompt-ready correction scene/caption: **20 wrong-caption pictures withheld, 3 new care29 candidate pictures awaiting final user art acceptance, 79 visible pictures still need case-specific source/image review**. Planned only one final Antigravity batch prompt once all remaining checks finish. Care06 bilingual original source diverged: paper/cup/waterfall vs power skimmer/halve feed and misdiagnosis of normal bubble nests; corrected source/snapshot/RAG/last warnings, kept Step1 and Step2 genuine artwork, withheld only Step3 strong-waterfall art. Bilingual real mobile 6/6 PASS; 203 unsigned action citations unchanged, warning matrix 26 targeted PASS/8 measured pending. D45/D46 and Rules32–33. No image generation, commit, GitHub or Production.

## 2026-10-29 — Final local 238/238 full backend release PASS after Care16

- `npm run test:backend-release-gate` **238/238 PASS, exit 0, BACKEND_RELEASE_GATE=PASS**. All frozen Species/Compatibility/Knowledge/RAG/QA/API, bilingual Care16 source and mobile browser 6/6, 34 canonical Care Guides and original 102 step images, project typecheck and Git diff check PASS. Independent full `build:web`, TypeScript and Docs Authority PASS. Evidence candidate count unchanged 203 pending/0 qualified approved; current warning matrix 25 bilingual focused PASS/9 measured generic pending/0 unmeasured. Three authentic same-series watercolor replacements and action-level source approval still OPEN. Local only; no commit, GitHub or Production.

## 2026-10-29 — Care16 gravid-female stress, livebearer fry protection and original art hold (local)

- First divergence: original bilingual source and all 3 real watercolor scenes mandated immediate transfer of any gravid female into cramped breeder box, planted confinement and netting her away afterward, despite missing maternal distress/harassment/water data. Merck/Practical Fishkeeping/Aquarium Co-Op differentiate species-appropriate cover or optional mature fry nursery from stress-causing obligatory maternal trapping. Failure-first canonical RED→PASS, bilingual condition/avoid/3 steps and Chinese snapshot corrected, RAG follow-up now includes actual fry cover/predation and source-scoped final warning. Real English/Chinese mobile **6/6 PASS**; all historical image SHA256 preserved and 3 wrong-action JPGs hidden in active stepper, no style-mismatched replacements produced. Candidate binding temporarily 202 from merging two independent avoid controls; corrected to 203 pending/0 human-reviewed. Scoped warning matrix 25 PASS /9 generic pending/0 unmeasured; dossier `evaluation/product/care_16-livebearer-source-visual-review.v1.md` includes 3 original watercolor match briefs. User visual and professional evidence approvals remain OPEN. No GitHub/Production.

## 2026-10-29 — Final full backend regression 236/236 PASS after Care07 safety correction

- `npm run test:backend-release-gate` completed **236/236 PASS, exit 0, BACKEND_RELEASE_GATE=PASS** including all frozen Species/Compatibility/Knowledge/RAG/QA/API, new Care07 bilingual source and real browser, 34 Guides and 102 original numbered paintings, 203 candidate-only actions with 0 human reviews, and 24 focused/10 measured-pending/0 unmeasured warning paths. Independent full web build, TypeScript lint and Project Authority docs validation PASS. Original 3 misleading Care07 watercolor images remain archived and hidden; authentic visual replacements and qualified pinpoint source review OPEN. No GitHub/Production.

## 2026-10-29 — Care07 green-water conditional triage, UV and original-image safety (local)

- Original authoritative English vs Chinese `care_07` made fixed 3 vs 4 day full-blackout, max air flow, direct in-filter UV lamp and unconditional 30% exchange prescriptions. Visually inspected genuine 3 watercolor pictures with embedded captions `彻底遮光3天`, `大流量持续打氧`, `过滤槽加装UV灯` and preserved original SHA256. Aqueon green water and UF/IFAS oxygen evidence support plant-safe light/nutrient/filtration triage, respiratory and ammonia/nitrite rechecks during dieoff, optional **rated enclosed UV** only. Failure-first source RED→PASS, bounded bilingual canonical/snapshot + semantic RAG Next + tailored warning; old 3 images withheld from active bilingual stepper, with localized context. Real mobile 6/6 PASS. Regeneration briefly generated 205 candidate actions due to Avoid punctuation; fixed that split and now **203 pending/0 reviewed**. Current warning matrix 24 scoped bilingual PASS /10 measured pending/0 unmeasured. Three true original-series replacements, qualified action-by-action source signatures and user design acceptance remain OPEN. No GitHub or Production.

## 2026-10-29 — Final full backend release 234/234 PASS after Care08 correction

- `npm run test:backend-release-gate` finished **234/234 PASS**, exit 0, `BACKEND_RELEASE_GATE=PASS`. All source, RAG/QA/API, frozen Species/Compatibility/Knowledge checks, Care08 English/Chinese 6/6 real-browser test and original image hashes, 34 Guide/102 artwork inventory, typecheck and Git diff gate passed. Independent full Web build and Docs Authority passed. 203 Care source candidates remain pending/0 reviewed; matrix 23 targeted bilingual PASS/11 measured generic pending/0 unmeasured. No auto-added fish/shrimp/snail, no human veterinary/aesthetic approval claimed. Local only, no staging/commit/GitHub push/Production.

## 2026-10-29 — Care08 algae source/Compatibility boundary and retained original artworks (local)

- Proven bilingual Guide first divergence: English Step 2 auto-adds nerite snails/pair of Otocinclus while original Step 2 watercolour prunes algae-coated leaves, Chinese Step 3 auto-adds shrimp/fish and Step 3 art explicitly labels those animals. No tank capacity/social/food or existing livestock evaluation, directly conflicting with deterministic Compatibility. Aqueon/ADA and Fluval/Practical Fishkeeping sources support algae removal and habitat-specific stocking, not generic add-animal prescriptions. Failure-first source RED→PASS, corrected only Care08 bilingual canonical 3 steps/avoid/condition + Chinese recovery snapshot, semantic RAG next-action and source-scoped final warning. Retained correct original Step1/Step2 watercolors on actual English/Chinese mobile UI, hid old livestock Step3 art with bilingual context; all original SHA256 preserved. Real mobile 6/6 PASS; RAG and candidate-source 203 pending/0 reviewed, matrix 23 focused PASS/11 generic measured pending/0 unmeasured. New matching artwork and independent human source review OPEN. Dossier `evaluation/product/care_08-algae-compatibility-source-review.v1.md`; no commit, GitHub, Production.

## 2026-10-29 — Final full backend release regression 232/232 PASS after Care25 repair

- `npm run test:backend-release-gate` completed all **232/232 PASS**, `exit 0`, `BACKEND_RELEASE_GATE=PASS`. Independent Web static-asset build, TypeScript, Docs Authority, Care25 real English/Chinese 6/6 mobile, Care25 source/RAG no old high-pressure rescue, 34 Guide/102 original step files, all frozen Species/Compatibility/QA/API gates PASS. Matrix now 22 scope-specific bilingual PASS/12 measured pending/0 unmeasured; 203 Care action bindings pending, 0 human reviewed. Visual replacement watercolor and formal source review remain OPEN; no GitHub or Production changes.

## 2026-10-29 — Care25 out-of-water vs in-tank fish rescue safety, local only

- Inspected 3 real original-series watercolor images; first prescribed wet tissue plus forced high-flow filter-outlet gill breathing and third demanded fixed 24h darkness, while second safely taught anti-jump cover. Veterinary/specialist sources support prompt reimmersion, minimal wet handling and water/health observations; expert **gentle** gill flow is not a generic forced powerhead instruction. Added failure-first canonical source test RED→PASS; bounded bilingual `care_25` condition/avoid/three steps and Chinese recovery snapshot corrected. Semantic RAG next-action and final bilingual warning now track breathing, balance, wounds, ammonia/nitrite, cause and specialist escalation. Held only original first/third misleading artwork in both mobile locales, retaining genuine second watercolor and all original SHA256. Real English/Chinese 6/6 browser PASS; generated 203 candidate action source bindings with 0 human reviewed. Warning matrix 22 focused PASS/12 measured pending/0 unmeasured; dossier `evaluation/product/care_25-jump-rescue-source-review.v1.md`. New original-art replacements and human signoff still OPEN. No GitHub/Production.

## 2026-10-29 — Final 230/230 full backend regression PASS after Care21 correction

- Complete `npm run test:backend-release-gate` **230/230 PASS, exit 0, BACKEND_RELEASE_GATE=PASS**. Independently passed full Web build, TypeScript, docs Authority, Care21 bilingual 6/6 real browser and source/RAG test, original Care03/04/29/34 regressions, 34 Guides and 102 archived artwork files, Species/Compatibility/QA/API, 203 pending-only action evidence and 21 scoped/13 measured-pending warning matrix. Engineering acceptance only: two Care21 new watercolor drawings, Care29 user visual approval and human source signatures still OPEN. No Production/GitHub.

## 2026-10-29 — Care21 chloramine treatment and image safety, local only

- Verified real original watercolor pictures: Step 1 tells beginners to leave tap water 24h, Step 2 mandates 1/4 exchange, Step 3 safely illustrates gentle refill. Compared Merck fish environmental disease water chemistry with RSPCA Australia: chlorine may evaporate, but chloramine is persistent and requires appropriate conditioner. Failure-first source test RED→PASS after bounded bilingual canonical source/avoid/3-step update and exact Chinese snapshot. RAG next-action and bilingual warning now follow actual chlorine/chloramine and fish/chemistry checks; 2 misleading pictures held, valid original third shown, all original SHA256 retained. Actual bilingual mobile **6/6 PASS** and showed unrelated fish-transport-bag Avoid reason; fixed only Care21 and rechecked. Generated **203 candidate Care actions, 0 reviewed**, matrix **21 focused bilingual PASS /13 measured pending /0 unmeasured**. Review and new watercolor art still OPEN. Dossier `evaluation/product/care_21-chloramine-water-source-review.v1.md`. No GitHub/Production.

## 2026-10-29 — Final 228/228 backend release regression PASS after Care04 repair

- Complete `npm run test:backend-release-gate`: **228/228 PASS, exit 0**, `BACKEND_RELEASE_GATE=PASS`. Independent `build:web`, `lint`, Docs Authority, Care04 source/bilingual browser 6/6, Care03/29/34 and frozen Species/Compatibility/QA regressions PASS. Candidate evidence 203/203 unsigned (0 reviewed). Matrix 20 focused bilingual PASS/14 measured pending/0 unmeasured; no visual or veterinary source signoff inferred. All actions local; no GitHub push, Production mutation, staging or broad cleanup.

## 2026-10-29 — Care04 cloudy-water measured triage and image/avoid-reason safety repair (local)

- Failure-first canonical source RED exposed conflicting Chinese vs English fixed fasting, one-quarter/25% change, bacterial booster, biological-filter scrubbing and unsupported instant bloom diagnosis. Merck/RSPCA water-quality evidence used only as bounded research; current Guide now checks fish breathing, filter/air, ammonia/nitrite/pH/temp and source-water before conditional interventions, with Chinese snapshot and candidate RAG follow-up aligned. All 3 original watercolor step JPGs visually audited and retained with SHA256 pins but hidden from the active bilingual UI because captions show old fixed/unsafe recipes. Real 390px mobile browser 6/6 PASS, caught an extra fish-transport-bag rationale leakage from generic avoid inference; fixed within Care04 and retested. Regenerated **203 action candidates, 0 reviewed**, and matrix now **20 focused bilingual PASS /14 measured pending /0 unmeasured**. Bounded dossier at `evaluation/product/care_04-cloudy-water-source-review.v1.md`. New same-style artwork and action-specific human evidence signoff remain OPEN. No GitHub/Production.

## 2026-10-29 — Final 226/226 backend regression PASS following Care03 correction

- Full local `test:backend-release-gate` completed with **226/226 PASS / exit 0 / BACKEND_RELEASE_GATE=PASS**. Independent Web build, TypeScript, Docs Authority, Care03 English/Chinese 6/6 safe steps, Care29/34 browser regressions, species+compatibility+API+RAG gates, 203 unsigned candidate actions, 34 canonical Guides and original image inventory PASS. Warning matrix 19 focused bilingual PASS/15 measured pending/0 unmeasured. This is engineering acceptance only; medical source reviewers, replacement watercolor artwork and final user visual approval are separate tasks. No GitHub or Production mutation.

## 2026-10-29 — `care_03` fishless cycling scientific readiness and warning repair (local)

- Proven canonical/illustration first divergence: Chinese fixed 3-day filter, one capful plus 3–5 grains, 7–10 day clarity stock advice; contradictory English fixed duration. Real source images show dated claims. Compared RSPCA/Merck biological filtration and nitrogen-monitoring evidence, fixed bilingual canonical 3-step actions, condition/avoid and Chinese recovery snapshot; retained all original JPEG bytes/hashes but hid 3 obsolete pictures from both active-language pages. Changed semantic fishless RAG `next` and final warning to repeated ammonia/nitrite/nitrate monitoring; source/bilingual mobile 6/6 regression PASS. Candidate action registry regenerated **203 pending /0 reviewed**; warning matrix now 19 scoped PASS/15 measured pending/0 unmeasured. Source limitation dossier `evaluation/product/care_03-cycling-readiness-review.v1.md`; new authentic watercolor illustrations and formal action-source human signoff still OPEN. No Production/GitHub changes.

## 2026-10-29 — Final local Release Gate 224/224 PASS following Care34 source correction

- Full backend gate completed exit code 0 / `BACKEND_RELEASE_GATE=PASS` with 224 stages. Separately verified full Web build, TypeScript, Care34 source-level RAG and bilingual 6/6 safe text-only steps, Care29 current Antigravity JPG 6/6 technical image/step checks, 34-guide catalog, 203 unsigned candidate bindings and warning matrix (18 scoped PASS, 16 pending). No new medical signoffs or final user watercolor aesthetic acceptance inferred. No code commit, GitHub push or Production mutation.

## 2026-10-29 — Care34 source-level spinal-deformity correction (local)

- Confirmed existing bilingual Guide treated spinal curvature as an automatic electrical/deficiency diagnosis and instructed probe-in-water + arbitrary Vitamin C/bone meal additions. Merck sources support Vitamin C deficiency as only one of multiple possible causes. Added failure-first `test:care34-canonical-triage` RED on old title, then rewrote only canonical bilingual title/condition/avoid and Steps 1–2 to observation, safe device state, complete feed/growth history and conditional referral. Chinese recovery snapshot aligned. Third gentle-flow step untouched. Shared classifier still blocks the two retired procedures independent of Guide ID; 3 new low-risk steps draft/executable. RAG source badcase excludes old recipes; 3 original JPEG SHA256 files unchanged, first 2 unsafe images still suppressed. English+Chinese mobile 6/6 PASS and 203 candidate-only sources regenerated, no human-reviewed action. Created `evaluation/product/care_34-spinal-triage-source-review.v1.md` with precise research limits; new original-style imagery and human veterinary signoff remain P1 OPEN. No Production/GitHub.

## 2026-10-29 — Final full local release gate exit 0 (223/223)

- Source changes and focused browser tests from this round passed the complete 223-stage backend gate including Compatibility/Species/QA/API, with final `BACKEND_RELEASE_GATE=PASS`. Full Web asset build and TypeScript PASS; documentation map, 18 scoped Care warning matrices (16 pending adjudication), 34 Guide/203 candidate-only Care evidence, Care34 electrical/supplement fail-closed, Care29 bilingual watercolor JPG display, and local Web/API HTTP200 checked separately. Zero clinical human-action approvals. Production/GitHub untouched. Original unsafe images preserved as archive; safe-user-page boundaries verified.

## 2026-10-29 — 44-route warning audit, six additional high-risk warnings, and Care34 unsafe action gate

- All 22 previously unmeasured Guide IDs walked in real mobile English+Chinese final recheck (44/44 successful). Saved original baseline and post-fix rerun. Baseline 22 generic English/9 Chinese automatic-change/12 gasping preset; current 16/5/7. Six high-risk Guides `care_22,24,28,30,32,33` use already-authored bilingual diagnostic or environmental caution rather than generic/wrong warnings; failure-first browser RED→PASS 12/12, no medicines or canonical text changes. 34-Guide evidence matrix now 18 scoped PASS, 16 measured/pending judgment, 0 unmeasured. Updated regression scripts and backend release gate; no clinical-action approval.
- Actual `care_34` first two original action images reviewed: electrical probe at submerged pump and drops of vitamin C + bone meal in food. Original draft execution status `executable` reproduced, shared spinal-context+intervention gate now forces `review_required` without affecting routine filter/fry actions. Local bilingual Step 1/2 renders safe warning, not unsafe instructions/images; cannot complete either. Browser and source tests PASS. Original images and canonical text retained for separate source-driven P1 rewrite, no Production or GitHub.
- New Antigravity `care_29` portrait watercolor JPG replacements now detected and loaded in local current Guide; browser tech PASS 6/6, original bad prescription art excluded. User final visual signoff has NOT been provided, so keep aesthetic acceptance separate from image loading.

## 2026-10-29 — Final 220-stage regression PASS and true original Care style reference pack

- Full `test:backend-release-gate`: **220/220 PASS, exit 0** after the six bilingual warning fixes and Care29 visual suppression; full Web assets build, TypeScript, Docs Authority, 34 Guide/102 historical image catalog, 203 candidate evidence audit (0 human reviewed), local Web/API HTTP 200 and Git diff checks PASS. No Production push/commit.
- Compared eight genuine original Antigravity JPGs (01/03/04/09/11/17/19/21); observed real portrait ~412×561 paper layout, upper black-framed small line-watercolor action scene, numbered black Chinese caption on lower white space. Produced a SHA256/dimension manifest, compressed original-image contact sheet and source-first Antigravity handoff instructions in `evaluation/product/care29-style-reference/`. This is reference/handoff acceptance only; rejected SVGs remain hidden and final care_29 artwork remains OPEN.

## 2026-10-29 — User-rejected Care29 images held; six bilingual warning gaps closed locally

- Reclassified the three temporary flat SVGs as **visual FAIL / pending Antigravity reference-series artwork**, not accepted merely because files render. No new artwork found in repo. Failure-first bilingual mobile RED→PASS: current stepper hides both rejected SVG and retired medically unsafe original JPEG, keeps three safe text-only observation steps per locale complete-able, with short localized style-redraw notice. Preserved all files and review statuses (0/203 human action signoffs).
- Independently reproduced six final-step Care warning mistakes in both locales (11,14,15,23,27,31): six English generic degradation cases and five unrelated Chinese symptom/treatment presets. Bounded recheck projection selects only the existing exact bilingual canonical condition and Step-2/3 diagnostic/escalation wording; failure-first 12/12 browser RED→PASS without changing canonical content, medicine or physical images. Warning snapshot updated from 6 pass/6 observed unresolved/22 unmeasured to 12 pass/0 measured unresolved/22 unmeasured. Added actual browser regression to the backend release gate.

## 2026-10-29 — Care29 three replacement diagrams integrated in local mobile flow

- Created three safe standalone textless SVGs for record symptoms, test water/filter/aeration and review/referral. Current canonical Guide and Chinese recovery snapshot link to distinct new paths. All three original treatment JPEGs preserved byte-for-byte, excluded from current English/Chinese image rendering. Concise localized not-a-diagnosis caption shown. Failure-first source/browser RED→PASS 6/6 loaded diagrams and progress; visual preview checked via Chromium. Zero clinical action review approvals; no GitHub/Production changes.

## 2026-10-29 — care_29 three unreviewed treatment recipes and images withdrawn locally

- Actually inspected the three original Antigravity illustrated steps: written labels and depictions prescribe a 15cm shallow tank, one-third emergency water change, and B-vitamin dosing. Merck fish environmental and UF/IFAS diagnostic documentation support water-quality assessment and case history, but not those recipes as universal treatments for a fish that spins. Failure-first canonical regression RED, then replaced all 3 current bilingual step title/how/why strings with observation/history, equipment/water-quality check and evidence-conditional correction, and persistence/worsening referral. Synced exact Chinese recovery snapshot. Original image binaries/source hashes kept intact for audit but hidden in active UI; bilingual withdrawn-image notice provided, rather than misleading picture followed by disclaimer.
- Revised old safety tests to guarantee retired high-risk recipe strings still require explicit review regardless of Guide ID; new low-risk observable steps can be marked done but remain source review draft. Local mobile English/Chinese 3×2 steps PASS, old images 0 and all 3 progress markers PASS. 203 candidate source bindings and 34-guide warning hash snapshot regenerated, 0 Care action approvals; closed old clinical-regimen publication P1, kept new safe illustration replacement + formal action provenance as OPEN. No Production/GitHub, no frozen Compatibility or RAG authority changes. A new failure-first RAG index test caught generic next-action forcing isolation; scoped title-intent routing now retains observations and referral without mandatory isolation. Source bindings refreshed, no review promotion. Final complete backend release gate **219/219 PASS exit 0** (includes new source/RAG check); full web build, typecheck, docs and browser tests PASS. No GitHub/Production mutation.

## 2026-10-29 — care_29 false disease framing corrected, treatment still held (local)

- Reproduced source-level badcase: canonical bilingual title falsely equated disoriented spinning with whirling disease/vestibular damage and condition asserted ammonia/nitrite central paralysis or inner-ear myxosporea as typical explanation. Merck Veterinary Manual describes spinning as a POSSIBLE ammonia toxicity manifestation, not diagnosis; MSD Veterinary Manual restricts specific whirling disease to Myxobolus cerebralis / salmonid context requiring laboratory confirmation. Failure-first source test RED, then corrected only bilingual title/condition in 34-Guide canonical catalog and matching Chinese snapshot to symptom-first evidence-limited triage. Both source and original neurologic execution gate PASS; no original image/treatment content or review status changed.
- Separately reproduced both mobile final-step generic/wrong symptom warning RED and used current condition's existing professional escalation sentence with guardrails; English/Chinese real-browser GREEN 2/2, prior six blocked steps remain view-only. Changed source title/condition altered computed next action: `audit:care-evidence` RED for stale `care_29:next:1`; regenerated 203 explicit **candidate-only** bindings, audit PASS **0 reviewed/203 pending**, regenerated source-hash 34-Guide warning matrix to **6 scoped warning PASS / 6 observed-generic unresolved / 22 unmeasured**, while keeping care_29 original treatments/images in a distinct OPEN clinical review lane. Added reviewer candidate passage/limitations dossier, not an approved reference or invented citation. Full backend release gate **218/218 PASS exit 0** including the new source boundary; Web assets build, TypeScript, docs authority, source/browser regressions and candidate audit PASS. Three original universal instructions and their images remain OPEN pending exact human evidence + illustration alignment. Local-only; no GitHub/Production changes.

## 2026-10-29 — `care_29` neurologic treatment completion bypass corrected locally

- Fresh WebCodex reconnected after prior tool failure. Live Care action authority showed `care_29:immediate:1/2/3` all `draft` yet all `executable`; exact baseline failure-first test RED on step 1. Traced first divergence to shared Care action execution classifier: limited medication/threshold recognition did not cover 10–15cm prescribed depth, immediate 1/3/30% water change or B1/B12 dosing in a neurologic context. Small condition-and-intervention match in `src/data/careEvidence.ts` now blocks all three without Guide-ID lookup, while routine observation/filter handling remains permitted and Ich remains blocked. Unit RED→PASS 3/3 and prior Care review-admission PASS.
- Actual English/Chinese mobile workflow confirms all three `care_29` steps are view-only (`6/6` PASS), never marked complete. Separate RED browser regression proved no review caution ahead of original images; added exact Guide-specific bilingual warning **above** unchanged three illustrations. All six view-only gates and pre-image order GREEN; canonical 34 Guides/102 images, original Ich browser and full web build PASS. New unit test is integrated into backend release gate; live browser test remains its own gate. Completed **217/217 backend stages PASS exit 0** and full web build/typecheck PASS. No original Care medical prose/image or human review registry modifications; 0/203 signed Care actions. Original `care_29` diagnostic claim/numeric treatment/vitamin instructions remain a separate OPEN source-level correction; never interpret this runtime-safety fix as clinical approval. No commit/push/deploy/Production/DB mutation.

## 2026-10-29 — Pineconing bilingual warning and 34-Guide triage snapshot (local)

- Selected the highest unblocked P1: systematic final-step Care warning correctness. Live mobile pages proved `care_13` English returned a generic wait-only warning and Chinese routed to surface gasping, though canonical Guide already contains pineconing severity, uncertainty and conditional aquatic-vet/lab escalation. Captured failing RED browser regression, then projected exactly the Guide's pre-existing bilingual first condition sentence and Step-3 action. English/Chinese GREEN 2/2; previously accepted gill and buoyancy tests stayed green. No canonical Guide text/image or medication rewrite.
- Added `audit-care-bilingual-warning-matrix.ts` with source-text SHA-pinned 34-Guide generated JSON snapshot, `--write` regeneration and read-only check. **5** prior/current browser-scoped passes, **7** measured English generic unresolved, **22** not measured; this is an audit inventory, never a claim that every generic output is wrong or all action-level sources are human-reviewed. Separate `care_29` original treatment recipe risk identified for evidence review and image compatibility before editing. Retained all dirty worktree changes, frozen engines and Production boundary; human action reviews remain 0/203.

## 2026-10-29 — Machine storage cleanup after user reported worktree cleanup was insufficient

- `问题反馈`: previous safe worktree removal left the Mac Data volume at only 12 GiB available / 98% occupied. Verified 24 GiB physical RAM, ~37–38 GiB used system swap, and Ollama qwen3.5:9b still loaded for another project; do not equate worktree metadata with RAM. Root storage contributors were user-level package caches and other application data rather than current Aqua Git worktree alone.
- Safely removed generated `uv` (~8.4 GiB logical reported), npm content cache, older pip HTTP-v2 cache not recognized by current pip purge, unused Puppeteer/Deno caches, and `node_modules`/`dist`/`.npm-cache` from the inactive OLD Aqua `aquaguide_frontend` checkout only after Git ignore verification and no process references. Old checkout's three preexisting untracked paths, tracked source and Git history remained unchanged; active Aqua checked with `git diff --check`. Physical disk availability improved **12 → 23 GiB**, not the sum of nominal cache sizes. No model stopped or OS swap removed. The low disk/swap condition is **mitigated but not closed**; preserve Cursor snapshots, Notion offline data, Claude VM bundles and Codex sessions; a saved-work restart may be needed to reclaim swap and must not run automatically while projects are active.

## 2026-10-29 — `care_12` English severe buoyancy warning preserved (local)

- Classified `推进` against root Authority; P0 code work is already closed, Care action source signoff (0/203) and RAG Production activation remain independently blocked. Open machine-operable lane: P1 symptom-specific English warning coverage. Actual mobile browser spot-check on nine English symptom Guides showed generic final-step warnings. This is a triage finding, not proof all nine are clinically unsafe.
- Reproduced a concrete high-risk omission on `care_12`: the canonical English Guide already says to keep gills submerged, maintain aeration and reduce strong flow, and explicitly says the appearance does not diagnose a single swim-bladder disorder; localized symptom matcher missed the English text and replaced those recheck hints with generic observation. New failure-first browser test RED; exact-guide-only warning projection GREEN, English/Chinese mobile 2/2, gill regression 2/2. Unchanged 34 Guide/102 image catalog, TypeScript and full Web asset build PASS. Only the step-4 warning text for `care_12` changed; no human source review, medication, universal treatment numbers, UI layout, GitHub, Production or database action. Systematic warning review remains P1, no claim of full 34-guide coverage.

## 2026-10-29 — Historical Aqua worktree cleanup completed; full Web build now PASS (local)

- Disk recovery proceeded only in old `~/Documents/New project` worktrees, not the active Aqua repository. The first three clean worktrees were already consolidated via non-force Git remove with branches preserved. In this follow-up, old `aquaguide-ui-atlas-care` worktree was also proven clean, its 32 ignored visual layout screenshots archived with SHA-256 parity, its two 48–50-day-old atlas-only localhost Vite servers stopped using SIGTERM after checking no established clients, and the worktree removed via normal Git API. Preserved old `codex/ui-aquatic-stage-v1` branch/HEAD.
- Dirty `aquaguide-species-seo-preview` was **not** removed or merged. Its three modified tracked files were preserved as a binary Git patch and full-file SHA-256-verified copies, and its original environment/project config remained in place; cleaned only ignored rebuildable `node_modules`, `dist`, `build` (~1033 MiB). Exact restoration info and the archived screenshot reports are in `~/Documents/New project/.worktree-safety-archive/2026-10-29/WORKTREE_RECOVERY.md`.
- Post-clean disk free ~12 GiB (97% used), active Aqua tracked modifications still 187. `npm run build:web` **PASS exit 0**, including public asset copying. The previous ENOSPC blocker is closed for the local build; no deployment/Production changes, and Care source signoffs remain 0/203.

## 2026-10-29 — English `care_26` urgent gill warning fixed locally; full build disk-blocked

- First divergence proven by actual English `/care/care_26` and Chinese `/zh/care/care_26` mobile pages: Chinese-specific warning matching missed the localized English symptoms, resulting in generic wait-only guidance. English now projects only pre-existing canonical gill aeration and no-appearance-alone Flavobacterium diagnosis warning, without new treatment or dosage. Failure-first browser RED→PASS 2/2; existing 09/10, English generic, filter, 34 Guides/102 images, Q&A citation and type checks PASS. A read-only 34-guide English screen scan shows other generic warning cases that need an evidence-led triage acceptance rule, not blind mass translation.
- `npm run build:web` failed specifically on existing static public QA image copying with ENOSPC, filesystem reports 100% full. Separate Vite `publicDir:false` bundle smoke exited 0 and cleaned only its own generated temporary output; full asset-copy acceptance remains blocked. No unrelated files cleaned, no GitHub/Production/DB modification. All 203 Care actions remain without human action-level signoff.

## 2026-10-29 — Localized Care review-gate bypass and two urgent English warnings (local)

- First divergence confirmed on live mobile pages: English `care_09` surface gasping and `care_10` possible Ich warnings showed generic text rather than canonical urgent oxygenation / appearance-is-not-diagnostic advice. Two exact English special cases now reuse existing bilingual Guide passages with no newly invented drug or dose. English/Chinese scoped warning browser RED→PASS 4/4; unchanged Chinese source warnings remain visible.
- More serious P0: English `care_10` unreviewed temperature/salt steps showed executable `Done · Next` despite Chinese view-only `review_required`. Localization had changed the input text to Chinese-only treatment regex. `CareEncyclopedia` now obtains both per-action evidence and citations from the canonical runtime Guide, not the translated display Guide. Synthetic-free mobile bilingual RED→PASS 2/2 verifies first two treatment steps stay review-required and cannot be recorded as completed. Existing generic English default tests narrowed to `care_02`/`care_19` (while `care_10` has its own high-risk test); filter bilingual, original 34 Guides/102 images, Q&A safety and TypeScript PASS. Real human Care review remains 0/203. No GitHub commit/push, deployment, DB or Production mutation.

## 2026-10-29 — English generic Care warning localization escaped from care_19-only branch

- Proven in live mobile browser: `care_02`, `care_10` English step 4/4 showed Chinese generic warning under English label, unlike previously fixed `care_19`. Root cause was unnecessary `topic.id === 'care_19'` gate on the generic English fallback. Added failure-first 3-Guide actual-browser regression (RED→PASS), applied existing safe generic English wording for all English default-warning cases only. Bilingual `care_19` follow-up regression and canonical 34 Guides/102 images PASS. Symptom-specific warning presets remain unchanged and must not be claimed globally translated. Human Care provenance review remains 0/203; no GitHub/Production/DB operations.

## 2026-10-28 — Care_19 illustrated filter-cleaning step safety qualifier placed before the image (local)

- While real action-level human-source signoff remains blocked (0/203), its actionable `care_19` image/text safety discrepancy was verified: Step 2's original tap-water-rinse illustration appeared before the downstream qualification that not all floss is mechanical-only. A failure-first English/Chinese Playwright gate added an exact step-2 image check, `data-care-step-image-condition` presence and DOM ordering, plus a no-bleed check for steps 1 and 3; RED before fix.
- Minimal scoped frontend addition: concise warning directly above **the unchanged original image** for `care_19` step 2 only, requiring independent mechanical-only, non-biofilter media and product instructions before tap rinsing; otherwise old tank-water gentle rinse. Bilingual mobile browser 2/2 PASS, canonical 34 Guides / 102 step images PASS, original final-step restart/flow/conditional ammonia-nitrite and no 24-hour deadline PASS; root TypeScript, `build:web`, Authority docs and `git diff --check` PASS. Full backend gate not rerun because no backend or canonical Care content change. No changes to canonical Guide prose, artwork, Species/Compatibility authority, Production, GitHub or DB. Source documentation still pending authorized human action review.

## 2026-10-28 — Filter Care step 4 English warning text fixed without redesign (local)

- Classified next unblocked task after P1 Care action-source signoff, which still requires a real authorized reviewer: P2 localized warning. Live mobile Playwright proved English `Continue handling if` accompanied Chinese `状态突然变差` at `/care?topic=care_19` step 4/4. Root cause was Chinese-only default warning content when no symptom-specific warning matches; canonical follow-up text was correct and preserved.
- Narrow exception to UI freeze for already-logged defect: only English default `care_19` warning content added, with no layout/other Guide content or biological decision authority changes. Extended `test:care-filter-followup-browser` with English/Chinese warning localization assertions, reproduced RED before fix and PASS 2/2 after. `test:care-canonical-catalog` confirmed 34 Guides and 102 images intact; root `lint` PASS. Other English Guide warning variants **not** globally certified by this case. No new product decision, Care action review still 0/203, no GitHub/Production/DB modifications.

## 2026-10-28 — Care_19 original-source reviewer handoff, local only

- Recovered WebCodex tool access and verified the previous `care_19` research build with exact source sections in Seachem, NT Labs, RSPCA AU/UK. Six current Care actions now have nine bounded source passage candidates and explicit support/review gaps in `evaluation/product/care_19-action-passage-candidates.v1.json`; all are UNVERIFIED, no human signatures.
- Review packet now enriches each passage row with bound source title, HTTPS URL and document-level status without automatic approval; unknown bindings fail, changed text invalidates the research. Failure-first missing-link test RED→PASS; queue, human-admission/citation and TypeScript PASS; Git diff clean. No runtime logic changed, so no current full-backend-gate claim. Official source inspection cannot verify the real reviewer's identity or replace signoff; remaining Care action-reviewed 0/203.
- No changes to frozen Care guide text/media, Species, Compatibility or Production; no commit/push/deploy/DB operation.

## 2026-10-28 — Care action pinpoint passage locator admission gate (local)

- Diagnostic RED proved an unreviewed-to-reviewed false-positive: injecting reviewer/date/exact Care action text and one document-reviewed `citationId` into the in-memory registry promoted the action even with **no pinpoint source passage**. Project Authority already required human review against a specific paragraph. Minimal review-schema gate now requires per-selected-source `evidencePassageLocators: [{citationId, locator}]`, rejects missing/empty/placeholder/unselected locations, and applies the same gate in RAG audited citation projection. Metadata cannot itself verify the claim's meaning or the reviewer identity.
- The human-review queue now lists approved pinpoint locators only for already-valid reviews and clears them for stale actions, while proposed new review fields remain unsigned. Regenerated `care_19` six-action queue still **0/6** signed and total Care **0/203**; no source promoted. Failure-first synthetic test RED→PASS, focused admission/citation/queue/API TypeScript tests PASS; `test:care-review-passage-locators` added to full backend gate; full post-change gate ended with exit 0 and `BACKEND_RELEASE_GATE=PASS`. No canonical Care step, image, Species, Compatibility, GitHub, DB or Production change.

## 2026-10-28 — Generated runtime authority drift repaired; local 503 fallback verified

- Real browser showed `content-bootstrap` 503 due to unconfigured local Business DB, but fallback displayed 486 Species / 34 Care Guides and filter-care page with zero browser JS exceptions. No artificial cloud data created.
- Previously skipped `test:git-runtime-authority` had an actual RED: runtime Git snapshot from Oct 15 had only 109 reviewed Compatibility profiles versus 132 canonical local (23 missing + 32 changed, none removed), and 21 unchanged pair rules. Existing `sync:runtime-compatibility-authority` regenerated **local snapshot only**. Another legacy test fixture used retired `water_stability`; changed to canonical `care_19` without restoring old guides.
- Snapshot test now requires exact current profile/pair-rule contents and both locales' 503 fallback, not only counts; added as backend release stage. Focused test, runtime Compatibility and real-browser checks PASS; full backend gate PASS (exit 0, `BACKEND_RELEASE_GATE=PASS`), including the newly added snapshot consistency gate. Care reviews remain 0/203 and no GitHub/Production/DB changes.

## 2026-10-28 — Removed zero-approval hardcoding from Care review release gate

- Highest unclosed provenance task was blocked by a test that asserted all six filter actions had to remain `draft`, no review entry could exist and no source could ever be approved; it would fail as soon as a real reviewer signed the first valid action. The generator also labeled already-approved sources UNVERIFIED. Changed the worksheet projection to export current, admitted per-action `approvedCitationIds` without creating any approvals; reviewer-selected document IDs are REVIEWED_FOR_ACTION, all others UNVERIFIED, and an invalid/stale review remains pending.
- Exported pure queue builder from the CLI, made the queue test depend on actual canonical current approval count rather than fixed zero, and added in-memory synthetic reviewed→stale→baseline-restored regression. `npm run test:care-review-queue`, Care admission/source isolation and TypeScript PASS. Current human-reviewed status remains 0/203 and no human signoff is claimed. Complete post-change backend gate PASS (exit code 0, BACKEND_RELEASE_GATE=PASS); this includes dynamic review-queue freshness, synthetic valid→stale transition, and all existing Compatibility, Species, Care and API safety gates. No changes to user-facing Care content/UI, Compatibility, Species, GitHub, DB or Production.

## 2026-10-28 — Reusable Care action evidence human-review worksheet generated locally

- First Divergence in the outstanding P1 review task: prose source-research dossier contained 6 `care_19` claim-to-passage pointers but no synchronized, structured handoff carrying exact current Care action text, candidate IDs and reviewer fields. Reusing a static copy after content edits could silently point a reviewer at stale instructions. Created `scripts/build-care-action-review-queue.ts` with per-guide CLI (`--guide=care_19`) and `--check` freshness verification; generated `evaluation/product/care_19-action-review-queue.v1.json` for all six actions, with exact text, review/execution/binding states, candidate bibliography metadata and every action-to-source link explicitly marked `UNVERIFIED`. Reviewer name/date/reviewedText are `null`; approved IDs are empty; no registry or Production mutation.
- Added `scripts/test-care-review-queue.ts` to verify current six actions and all unapproved fields plus an in-memory changed-canonical-text mismatch; new `build:care-review-queue`/`test:care-review-queue` npm commands and a release-gate stage. Unit/queue freshness/review admission/typecheck PASS; full post-change backend release gate PASS (exit 0, `BACKEND_RELEASE_GATE=PASS`). This is an audit-ready preparation artifact, not human approval, reviewer authentication, or claim-to-passage semantic verification; **0/203** action reviews remain pending.

## 2026-10-28 — Care human-review admission: taxonomy veto, stale approval, metadata gates (local)

- Reproduced false-negative review: a synthetic, properly approved routine filter action stayed `draft` because broad Care category `繁殖、争斗与日常维护` triggered `needsSpecialistReview`. Also proved a false-positive review: regenerated current action text and candidate binding inherited old `reviewed` without reviewer reapproval. Another defect checked *all* loosely matched candidates instead of only the reviewer-approved source subset.
- Fixed actual Guide-intent specialist logic, mandatory exact `reviewedText` version match, selected reviewed citation IDs only, nonblank reviewer and valid ISO calendar date; aligned Q&A citation resolver. Failure-first new `test:care-review-admission` tests real RAG index, synthetic-positive and stale/invalid/unbound/draft/specialist negatives and resets test-only registry; added to backend-release gate. Focused Care evidence, safety and citation tests PASS. Real 203 action reviews remain **0 completed**, no automatic promotion; date/reviewer field validation is not identity attestation. Full backend gate completed exit 0 with BACKEND_RELEASE_GATE=PASS after this change. Separate unchanged 10-case Q&A Golden V1 10/10 with 0 forbidden claims; local API HTTP 200 retained safe filter steps and zero prematurely promoted Care sources. No commit/push/Production/DB action.

## 2026-10-28 — Filter Care final step uses canonical follow-up in localized mobile UI

- Browser actually reached step 4/4 and displayed generic copy; logged `getProcedureObservation` first divergence: translated English `topic.title` prevented Chinese regex from selecting the correct computed filter follow-up. Existing `getCanonicalRuntimeCareTopic` projection now supplies canonical intent; only the filter-specific final-step mapping changed. Removed temporary instrumentation. Added local browser test `test:care-filter-followup-browser`, real mobile English+Chinese RED→PASS 2/2. Unrelated untranslated English warning line recorded P2, no broad UI change.
- Full backend gate completed `BACKEND_RELEASE_GATE=PASS` exit 0; separate Golden V1 10/10, 0 forbidden claims. Existing 34 Guides, 102 images, 203 candidate evidence actions remain; action-reviewed 0/203, no automatic source promotion, commit/push/Production/DB mutation.

## 2026-10-28 — Care_19 source passages checked, unsourced next-step deadline and candidate contamination fixed locally

- Checked original Seachem Filter Maintenance steps, NT Labs mechanical/biofilter cleaning, RSPCA UK/Australia filter and water-quality passages and Aquarium Co-Op biological-media notes. `care_19:next:1` had no sourced universal 24h recheck and did not remind users to restart the filter: first divergence in generic `getCareFollowUpAction` water-issue template. RED→PASS scoped follow-up test after conditional new filter-specific next step (reassemble/restart, verify flow and aeration, optionally test ammonia/nitrite after disturbance). No canonical 3-step Guide text/images touched.
- `getCareCandidateReferences` also matched breeding references against broad category `繁殖、争斗与日常维护`: unrelated Merck reproduction source was bound to all filtering steps. RED→PASS after reproduction-source relevance derived from specific title/summary/action; authentic pregnancy still receives that source. Registered reviewed public **documents** from Seachem, NT Labs and RSPCA Australia as candidate records, not human-reviewed Care actions; regenerated 203 explicit candidate bindings. Care audit 34 guides/203 actions PASS, 0/203 action-reviewed; execution/citation gates and canonical 102 images pass. Review dossier now identifies exact original sections, direct versus conditional support and remaining HOLD. Unchanged Answer Quality Golden V1 PASS 10/10, zero forbidden claims; Backend Release Gate PASS (exit 0). No Git or Production actions.

## 2026-10-28 — Filter media conditionality and safe Care fallback order (local)

- Original `care_19` step 2 told all users to vigorously wash or replace white floss, claiming zero biological impact; compared Seachem, NT Labs and RSPCA original sources. Corrected one Guide step only: conditional on independent mechanical-only use; biofilter-bearing floss uses old tank water and no all-at-once replacement. Updated bilingual catalog, aligned Chinese recovery snapshot and regenerated 203 candidate-only bindings. Canonical test RED→PASS, all 34 Guides/102 unchanged images, audit PASS **0/203 human-reviewed**. Image still depicts tap cleaning, requiring neighboring conditional words.
- Real local Q&A 200 showed revised conditions but unexpectedly ranked floss cleaning before unplugging. Forced generator failure RED→PASS after sorting authorized Care actions by numeric canonical step index, without including blocked steps. User-answer/API/Care/TypeScript/diff focused checks PASS; unchanged Golden V1 10/10 (fresh rerun after ordering fix, zero forbidden claims). Updated filter action evidence dossier; human citation approval remains HOLD. Full post-fix backend gate PASS (exit 0, BACKEND_RELEASE_GATE=PASS); actual live local API HTTP 200 confirmed unplugging before conditional floss cleaning. No commit/push/Production/DB mutation.

## 2026-10-28 — Care next-step intent and reviewed-source boundary, local repairs

- Proven failure: Care general group `繁殖、争斗与日常维护` was treated as pregnancy intent, causing a filter-cleaning answer to mention monitoring a mother fish. Updated intent matching to guide-specific text with separate pregnancy/fry/aggression/trip routes. Failure-first regression passed after fix; 15 changed `next` action texts were deliberately regenerated within 203 *candidate-only* bindings. `audit:care-evidence` PASS (34 Guides, 203 actions, **0 reviewed**), no automatic evidence promotion.
- Q&A Care sources previously queried only the Knowledge/Species registry. Added a review-gated Care resolver restricted to exact action metadata/content, explicit human review registry and specifically approved source IDs. Synthetic reviewed-positive and draft/stale/blocked/unbound negatives PASS; real Care source list remains empty until actual action-level review. Source review dossier `evaluation/product/care_19-action-evidence-review.v1.md` records source support, conflicts and HOLD for broad tap-washing/replacement of white mechanical wool.
- Answer-quality Golden initially 9/10 on ich diagnostic caution. First Divergence: a model-failure fallback kept safe action and prohibitions but dropped `care_10` summary's `不能单独确诊` warning. Simulated failure reproduced (RED); evidence-grounded summary caution retained (PASS). Fresh unchanged Golden **10/10**, 0 forbidden claims. Care audit, citation/follow-up/Q&A regression, API/root TS and diff PASS. Three new checks added to backend gate; full gate not rerun post-change. No Git/Production/DB operations.

## 2026-10-28 — Aqua browser Q&A accepted locally, pending Care citation proof located

- Real headless Playwright accessed `localhost:3000/search` and submitted Care, guppy Species and deterministic Compatibility queries to the actual localhost Q&A API: all HTTP 200; Care `原缸旧水` action displayed, mobile Species reviewed-source accordion had 3 usable URLs, Compatibility CTA navigated to `/compatibility`. No page exceptions. Unrelated `content-bootstrap` localhost calls returned HTTP 503 due unconfigured cloud content; browser Q&A still worked.
- Added `scripts/test-aquarium-qa-browser-e2e.mjs` and `test:aquarium-qa-browser-e2e` npm script. **Fixture UI browser contract 3/3 PASS** on desktop/mobile; live API checks separately demonstrated the real chain. Q&A contract, Care execution evidence gate, script syntax and diff PASS.
- Audit showed **0 of 203 current Care actions have action-level reviewed evidence**; `care_19` has explicit **candidate** source bindings and low-risk executable status only. Care source IDs are also absent from `getKnowledgeSource` used by Q&A citation assembler. Showing candidate documents as verified citations would be an incorrect authority promotion; defer source display until action-level reviewed support and scoped resolver/test. No behavior/policy/UI change, no Git push or Production changes.

## 2026-10-28 — Full local backend regression rerun PASS after RAG/Care Q&A repair

- A new post-fix `npm run test:backend-release-gate` completed with **exit 0**, final `BACKEND_RELEASE_GATE=PASS`, across its **209 declared sequential gate stages**. Verified the integrated aquarium Q&A/temperature and forced Care fallback regression, Compatibility provenance/identity/audits, Care, Collection, API/root TypeScript, Business API bundle and Git diff hygiene. Large Compatibility audit generators were CPU-intensive but passed; no test assertion failure required a code change.
- Unchanged final-answer Golden V1 remains independently validated **10/10** in the preceding focused acceptance; the full backend gate is not presented as a new live-model Golden run, browser E2E, claim-level entailment check or Production acceptance.
- Local Project Authority updated to close only the full-regression blocker. Dirty worktree preserved; no commit, push, deployment, Production mutation or DB migration. Production Knowledge Gap activation remains explicit-authorization gated.

## 2026-10-28 — Filter-cleaning Golden fallback omission repaired locally

- Top8 already retrieved `care:care_19:immediate:1` with `原缸旧水`, but generic `fallbackDraft` used the symptom summary as conclusion, first two avoid items as reasons, and discarded real action steps. Controlled generator throw reproduced the old 9/10 result; precise upstream provider failure cause is unknown.
- Scoped fallback now consumes ordered same-guide `direct_answer` and `executable` Care immediate/avoid actions. No source/evidence promotions, `review_required` bypass, Compatibility edits, UI or database changes. Forced-failure test now PASS and live local API produces the old-tank-water action.
- Fresh unchanged Golden V1 **10/10**, 16/16 answer points, all source/mode/grounding proxies 1.000 and 0 forbidden claims. Focused Q&A, API contract, API/root TS and diff PASS. Full Backend Release Gate not rerun in this round; no Git/Production actions. Does not establish general claim-level NLI.

## 2026-10-28 — Q&A generated temperature preference First Divergence closed locally

- Reviewed `sp_0436` environment says 18–28°C; retrieval provided no 24–26°C preferred span or 25°C setpoint. Proven First Divergence was bounded model synthesis, which passed JSON/schema/source-list checks but invented narrower numeric advice. A separate live sample substituted an unsourced `区间中段` preference.
- Added a bounded output check in `apps/api/src/aquarium-qa-answer-service.ts` comparing generated Celsius degrees/ranges against authorized evidence temperature expressions and rejecting unsupported midpoint inference. Invalid reason/action lines are removed; invalid headlines degrade to evidence-limited wording rather than a fabricated preferred target. Failure-first `scripts/test-aquarium-qa-temperature-claim-grounding.ts` covers numeric and midpoint badcases, included in standard user-answer test and Full Backend Release Gate.
- Local focused Q&A/API contracts, API/root TypeScript and diff PASS; real server Q&A 2/2 `kb_answer` HTTP 200 with reviewed 18–28°C and no invented preferred interval. Full Backend Release Gate **not rerun** since this change; no GitHub/Production/DB actions. Fresh real-model Answer Quality Golden V1 scored **9/10**: filter-media cleaning missed original-tank-water instruction; tracked separately as open. Temperature guard is not general claim-level semantic attribution.

## 2026-10-28 — Local Q&A route 404 fixed at dev process lifecycle, real live evidence badcase recorded

- Expected `POST /api/v1/aquarium-qa/ask` to route to the current server-owned answer service. Observed 404 on local persistent port 8787 while a newly started API on 8792 accepted the identical path with HTTP 200. Both prior live API processes started before the 2026-10-27 route source update. First Divergence: `scripts/dev-with-api.mjs` spawned `tsx apps/api/src/index.ts` without watch/restart; earlier static API contract missed runtime process staleness.
- Minimal fix: change local `dev-with-api` API child to `tsx watch`, and assert watcher invocation in existing Q&A API contract. Restart only `com.aquaguide.dev`; actual touched-import regression showed API child PID replacement while out-of-domain response remained HTTP 200 with mode `out_of_scope`. Also verified local in-domain `kb_answer` via guppy-temperature request, Q&A API contract, API/root TypeScript and `git diff --check`. No backend rule, RAG retrieval, public deployment, SQL migration, Git commit or push.
- New observed but **unclosed** QA-quality concern: live `kb_answer` cited canonical 18–28°C guppy range but generated a narrower 24–26°C next-step suggestion. Grounding of that additional interval is not established by source-list traceability; require field-specific evidence audit and a claim-level regression before treating it as verified. This is a new badcase, not a proven generator root cause.

## 2026-10-28 — Full local Backend Release Gate passes after L240 audit fixes

- A fresh complete `npm run test:backend-release-gate` finished exit 0 and printed `BACKEND_RELEASE_GATE=PASS`, including repaired Variant Inheritance, Catalog Identity Boundaries, Compatibility Decision Coverage, Collection/Care, API typecheck, Vercel Business API bundle, project TypeScript, and diff check. The previously stale L240 test expectations are now field/identity-scoped and fail closed without modifying runtime Compatibility verdict authority.
- Independent RAG 25-case baseline, 48-case stress, 10-case final-answer Golden, Q&A API/user answers and swim-zone presentation PASS. Corrected canonical index snapshot = 1,708 units (498 citation-only Evidence units). Local gate pass does not imply Production or UI browser acceptance. Knowledge Gap Production activation/migration, Git operations and deployment remain unchanged and unauthorized this round.

## 2026-10-28 — Catalog identity-boundary regression preserves reviewed L240 supersession

- The second full Backend Release Gate advanced beyond Variant Inheritance Audit and failed at historical Catalog Identity Boundaries, where the fixed unresolved-variant list still included `sp_0201` L240. Verified its old terminal hold remains in the audit source, but reviewed exact-identity evidence now correctly excludes it from active runtime holds.
- Changed only this focused test: assert L240 historical hold, reviewed exact identity and citations, and absence of active boundary, while retaining all other unresolved-variant fail-closed assertions. Focused `test:catalog-identity-boundaries`, `test:compatibility-variant-inheritance-audit` and `git diff --check` PASS. Third full backend gate launched; no production, Git, DB, or rule modifications.

## 2026-10-28 — Variant inheritance audit follows reviewed L240 evidence ceiling

- Full Backend Release Gate advanced beyond decision coverage and all earlier historical migration checks, then failed at Variant Inheritance Audit. The stale test assumed zero remaining reviewed variants. Current generator is stable across three independent invocations and yields `sp_0201` L240 as the one reviewed-identity variant with no active identity hold but only 4/8 core authoritative fields, not generic-ready.
- Narrowly updated the audit regression to pin that L240 identity/evidence ceiling and forbid accidental generic-readiness or unknown-fact inheritance. Focused audit, Core Field Coverage, TypeScript, Documentation Authority and full-worktree diff check PASS. The initial full-gate runtime-versus-artifact count discrepancy remains unexplained beyond the independently stale fixed assertion; full-gate revalidation is separate and may reveal further issues. No Compatibility verdict/pair policy, catalog fact, source, Production, SQL migration or Git operation changed.

## 2026-10-28 — Aquarium Q&A index count and local verification checkpoint

- Re-ran the 25-case RAG contract and deterministic retrieval baseline, 48-case stress, 10-case final-answer Golden V1, user-facing answer/API contracts and swimming-zone presentation; all focused checks PASS. Current index has 1,708 units, including 498 citation-only Evidence units, one more than the prior 1,707/497 authority snapshot. Updated BACKLOG and CURRENT_STATE counts to match executable index evidence; no retrieval authority or deterministic Compatibility verdict changes.
- The independent decision-audit freshness regression now PASS. Complete Backend Release Gate was launched separately; this record does not claim full gate acceptance until its terminal exit is confirmed. No commit, push, Production deployment, migration, or DB write.

## 2026-10-28 — Historical Wave05 migration test follows reviewed L240 identity

- After Wave04 repair, fresh full Backend Release Gate progressed past Wave04 and failed next in stacked Wave05 at `getCatalogIdentityBoundary(speciesId)?.researchDisposition === terminal_unknown_hold`, where reviewed `sp_0201` L240 correctly returns no active boundary. Confirmed exact failing object, an unchanged terminal historical boundary and membership in `resolvedCatalogIdentityCorrectionSpeciesIds`.
- Updated only Wave05's historical migration test to assert the old terminal hold remains auditable while the reviewed identity suppresses the active hold. Wave05 and unaffected Wave06 focused checks PASS. No SQL migration or deterministic Compatibility changes. Full Backend Release Gate after this Wave05 correction **not yet proven PASS**; do not represent as release closed from this result.


## 2026-10-28 — Historical Wave04 identity regression supersession

- Found full Backend Release Gate first failure in `test:compatibility-stacked-wave04-migration`: one historical Wave04 hold, `sp_0201` L240, now returns no active identity boundary because reviewed exact-object identity correction legitimately superseded the old hold. Historical `catalogIdentityBoundaries` still preserves its terminal-unknown source; the old regression assumed only canonical-variant corrections or classification corrections could supersede it.
- Updated only the migration test to recognize `resolvedCatalogIdentityCorrectionSpeciesIds`, requiring the historical Wave04 boundary still exist and retain `terminal_unknown_hold` while runtime `getCatalogIdentityBoundary` returns undefined. No data, migration, verdict, risk policy, or frozen module behavior changed.
- `test-compatibility-stacked-wave04-migration.ts` PASS, root TypeScript PASS, `git diff --check` PASS. Full Backend Release Gate rerun separately; do not claim full PASS before its completed exit is verified. No GitHub/Production/DB operations.


## 2026-10-28 — Swimming-zone evidence isolation and stale V4 fixture repair

- Proved the First Divergence in source projection: a water-layer-only ForAquarium citation added to block-wide Social/Space provenance inadvertently appeared as authority for unrelated Compatibility fields. Introduced a narrowly scoped optional `swimmingZoneEvidence` separate from the ordinary block evidence, made the zone resolver read it preferentially and Species Detail include its registered links; existing sibling fields retain their original exact-source evidence, no verdict changes.
- Added regression that the new `sp_0439` water-layer-only source cannot appear in **any** of its eight Compatibility Core Field Coverage fields. Regenerated nine canonical Coverage/Research Routing artifacts; focused source presentation and core-field coverage tests PASS. Current metrics remain 486 catalog objects / 144 decision-ready / 0 immediate hard-decision research fields.
- The first full Backend Release Gate after this fix later failed at V4 Product Assessment. Its 'public-evidence ceiling + hard block' test used `sp_0467`, now a source-controlled unresolved-identity hold, so the engine correctly reported identity limitations instead of the test's expected public-risk ceiling. Replaced only that fixture with currently reviewed but terminal-soft-risk `sp_0066` and added a precondition asserting actual `species_evidence_ceiling`. V4 Product Assessment focused PASS; full gate rerun separately pending.
- No GitHub, Production, database writes, commit, push, broad UI redesign, or change to deterministic Compatibility rules.


## 2026-10-28 — Identity history closure and exact-zone source attribution

- Retrieved the previous full Backend Core Gate's completed exit code **0** (`BACKEND_CORE_RELEASE_GATE=PASS`), verifying identity queue, terminal adjudication, new swimming-zone regression, Non-UI Closure, Care, Repository, API typecheck and diff check. The former `identity_review=28` fixed-count regression now cross-checks current 27 identity objects against independent Compatibility queue by object ID.
- Historical identity review is no longer incorrectly regenerated from the current 27-row queue: original 28-row / 26-target P0.2 adjudication snapshot is retained separately, with reviewed L240 exact identity and its original source disposition. Generators and focused tests confirm 27 current rows / 25 unresolved effective targets + 1 historical reviewed identity.
- Continued evidence validation for the 28 fish with displayed activity zones. `sp_0439` Puntigrus tetrazona's Seriously Fish page supports shoaling/space but does not itself assert `middle`; exact-species ForAquarium data sheet explicitly says `Swimming Level: Middle water column`. Registered the field-specific source and annotated Social/Space evidence, without changing zone, verdict, or group-size values; added regression asserting resolvable citation and latest field review.
- `sp_0133` Glossolepis incisa is documented as actively using middle **and upper** water by my-fish.org; single-value `middle` is a representation limitation rather than verified exclusive-layer positioning. No silent conversion to `all`, and no unapproved UI change.
- Fresh Backend Core Gate after the new tiger-barb citation **PASS (exit 0)**, as did TypeScript, focused Species Zone/Knowledge, Docs Authority, `build:web` and `git diff --check`. No GitHub/Production/DB/commit, no browser visual acceptance or UI redesign.


## 2026-10-28 — Principal swimming-zone field-specific evidence audit

- Extended the scoped water-layer investigation from missing values to evidence accuracy. Across the **31 previously displayable fish zone records**, Space and Social values had **0 direct contradictions**, but three blocks claimed a precise principal water layer without relevant field-level evidence.
- `sp_0019` Pterophyllum altum had `middle` in reviewed Space evidence that documented **adult body length** only. Registered Seriously Fish husbandry documents water/maintenance but does not establish the principal water column. Removed only unsupported swimming-zone claim.
- `sp_0026` Hypostomus plecostomus had `bottom` in Space/Social derived from FishBase `demersal` classification, not aquarium principal position; removed these claims without affecting identity, adult size, temperature/pH or separately reviewed territoriality.
- `sp_0047` Tachysurus fulvidraco had `bottom` from demersal ecology and bottom-feeding; those facts do not independently establish the principal swimming layer. Removed zone, retained length, environmental, feeding/predation and evidence-ceiling fields.
- The presentation resolver now requires a present reviewed zone, non-unknown evidence confidence, and at least one source ID; it still falls back from Space to reviewed Social when Space lacks usable field evidence. Focused regression locks down all three missing-zone cases and preserves their reviewed adult length.
- **Current displayable zone coverage 51/486: 28/308 fish + 23 non-fish; 280/308 fish without an approved principal zone**. This does not certify all 28 remaining displayed fish through independent source-page reading.
- Focused zone and Species Knowledge tests, Compatibility regression/cross-system consistency, Web build and diff check PASS. Wired zone regression into Backend Core Release Gate. No UI redesign, broad dataset rewrite, fabricated position, GitHub/Production/DB changes, or commit.
- Full Backend Core rerun is **not green**: it stopped before the zone test at the existing `Species Authority Debt Queue` stale identity-review-count assertion (generated 27 vs historical expected 28). This unrelated identity-regression gate was not altered as part of the water-layer task. Local Docs Authority and full-worktree diff check pass.


## 2026-10-28 — Exact-species activity-zone correction: Gastrodermus hastatus

- Continued the `主要活动水层` issue. Catalog-wide review confirms **31/308 fish** and **23 invertebrates** have a present reviewed activity-zone fact. The other **277 fish** do not gain one by guessing or parsing a common name.
- First Divergence: `sp_0052` 月光鼠 / `Corydoras hastatus` (current Gastrodermus hastatus) was recorded as bottom in both Species Knowledge blocks and as `bottom_dwelling` in Compatibility from FishBase's generic `demersal` ecological category. Registered exact-species Seriously Fish describes midwater schooling and spends substantial time off the substrate.
- Corrected only this object's reviewed `swimmingZone` in Space and Social to `middle`, with FishBase and Seriously Fish source IDs and a fresh field-specific review note/date. Removed only the old bottom-dwelling Compatibility trait and added the exact-source citation. Preserved water, size, shoaling, independent fry predation and all unrelated Compatibility authority.
- Focused presentation test and Wave16 evidence test now assert source provenance and consistency; old Batch03 regression was updated to accept the already-reviewed later Knowledge/Profile supersession for `sp_0052`, `sp_0112`, `sp_0115` without opening held variants.
- Local zone, Knowledge, Compatibility regression, TypeScript, Web build and diff checks PASS. No GitHub/Production/DB mutations, commits or UI redesign; visual/browser acceptance not claimed.


## 2026-10-28 — Species Detail water-layer fact display, scoped regression PASS

- User feedback (`问题反馈`): the public detail page displayed a prominent `主要活动水层 · 待核验` water-column diagram. The First Divergence was in the display resolver: an already-reviewed Space block missing `swimmingZone` prevented fallback to a separately reviewed Social block that did contain the fact (confirmed `sp_0112` upper and `sp_0115` middle).
- Catalog audit of all 486 objects: 54 have an actual reviewed water-column/activity-zone value across Space/Social; 432 do not (including plants, corals, hardscape, and other non-fish objects). No source-supported bulk conversion from legacy prose/labels exists, and no missing value is automatically filled.
- Added a pure reviewed-field-first resolver plus deterministic regression. Space takes precedence when its exact field is present; otherwise a reviewed Social field may supply it; unreviewed/missing/`unknown` values never fabricate a default position.
- Species Detail now renders the three-layer indicator only for a resolved reviewed position. For reviewed invertebrate benthic data, the title uses `主要活动区域` rather than saying the animal is a fish swimming at that layer. Unknown positions remain unknown in the knowledge layer, but no empty `待核验` diagram is presented as useful knowledge.
- Focused regression, root TypeScript lint, and scoped diff checks PASS. Visual screenshot acceptance and any Production rollout are outside this scoped code check; no GitHub/Production/DB mutation.


## 2026-10-28 — L240 exact-object predation evidence ceiling; focused closure PASS

- Followed a scoped review of the L240 / sp_0201 predation unresolved risk, not a Compatibility verdict rewrite. Four L240-scoped husbandry/tankmate descriptions support a documented **uncertainty conflict**, not a reviewed `small_fish` or `fish_fry` prey target and not a negative `targets: []` finding.
- Added a `species_fish_predation_not_established` `terminal_unknown_hold` for `sp_0201/predation`, four source IDs resolving through the Knowledge source registry, and an explicit reopen requirement for direct L240 fish-prey observation or qualifying primary study. No reviewed CatalogFieldReview predation fact was promoted.
- Regenerated canonical core-field and predation-decision-impact artifacts and reconciled debt/coverage/variant/predation regression snapshots with this field-specific terminal hold. L240 remains decision-ready from previously reviewed hard facts; other three soft fields remain held; 50 ordinary research fields are deferred and 0 immediately completable. Added acceptance proving unknown stays unknown and all four sources resolve.
- Focused Compatibility coverage/routing/predation/variant and `check:non-ui-code-closure` PASS; root lint and full-worktree diff check PASS. Non-UI code closure reports zero code-operable remaining and zero launch blockers **within its scope**, not biological proof of safety or Production readiness.
- Full Backend Release Gate advanced beyond Non-UI Closure but encountered an independent decision-audit freshness failure. Recreating the stale audit once produced `ENOSPC` on the local macOS worktree at 99% filesystem use; read-only inspection confirmed the existing JSON remained parseable and a subsequent `df` showed approximately 4.1 GiB available. A bounded retry/validation is still required; do not claim full Release Gate PASS until it completes.
- No GitHub/Production/DB mutation, staging, commit, push or broad cleanup.


## 2026-10-28 — L240 research routing repair; predation-evidence blocker retained

- Recovered WebCodex-All-Bridge and confirmed that the first full Release Gate failure (22 expected vs 23 actual decision-ready soft-debt fish) was a stale regression after reviewed sp_0201 L240 identity superseded its former identity hold.
- Updated research/identity debt routing tests and regenerated derived Compatibility source artifacts. Current state: 23 decision-ready soft-debt fish, 41 soft-risk field slots, 157 identity-first objects, 51 visible research fields (four optional L240 / 47 deferred), and **zero immediate hard-decision research**.
- Diagnosed a real First Divergence: a variant-only environment-candidate consumer mapped the exact-taxon L240 job and raised `compatibility_variant_environment_candidate_evidence_incomplete:Leporacanthicus galaxias`. It now filters for `base_taxon_candidate_research_with_variant_bridge`; existing evidence-completeness checks still apply to actual variants. Added regression proving exact L240 research cannot enter the variant lane.
- Updated Core Field Coverage and Predation Decision Impact regressions for the reviewed identity transition. The focused suites and repository lint/diff checks pass.
- **Full Backend Release Gate remains FAIL** at the unchanged Non-UI Code Closure gate: L240 is now the one real predation risk-discovery target with 103 compatible/caution pair review surfaces. Current hard-decision predation blockers remain zero. This evidence gap cannot be closed by suppressing the target, guessing prey behavior or relaxing the gate.
- Initial source triage: exact L240 hobby descriptions mention meaty/invertebrate foods and territoriality but do not establish small-fish predation or absence of predation; generic L. galaxias / L029 husbandry cannot be silently projected onto L240. Keep predation pending verified exact-object field review or an explicit terminal evidence ceiling.
- No GitHub, Production, database, stage, commit, push or deploy mutations.

## 2026-10-28 — Feeding display boundary + repository gate repair PASS

- User's continued “推进修复” explicitly reopened only the failing acceptance boundary; it did **not** reopen general UI redesign/polish.
- Proven First Divergence: the redesigned Species Detail feeding panel bypassed the existing reviewed `resolveSpeciesFeedingPresentation()` boundary and directly read legacy `fish.feedingProfile.feedingFrequency/portionRule`, with fabricated “每日 1-2 次 / 3分钟内吃完” fallbacks. This could expose unsupported feeding schedules even though the reviewed presentation deliberately leaves those fields absent.
- Minimal fix: the panel now consumes reviewed feeding presentation only. Reviewed food/type may render; reviewed frequency/portion render only when present; otherwise no numeric/default schedule is invented.
- Closed adjacent compile-contract errors in the same detail view without widening the data model: `Fish.ph` → existing `phLevel`; swimming-zone presentation now uses reviewed space/social knowledge and shows pending when unknown; raw `Fish.waterFlow` fallback was removed in favor of an existing reviewed flow note when one exists; taxonomy display uses the actual `getCareTaxonomyPath()` return contract rather than nonexistent `family`.
- The previously reported Care category / identity-bulk TypeScript blockers are no longer active in the current tree; root `npm run lint` is fresh PASS and the identity-bulk supersession regression is PASS.
- Removed exactly one extra EOF blank line from `src/index.css` after `git diff --check` proved it was the sole remaining Backend Core hygiene blocker; no CSS rule/value changed.
- Fresh validation: `test:feeding-evidence-display-boundary` PASS, `test:species-feeding-presentation` PASS, root `npm run lint` PASS, `build:web` PASS, full-worktree `git diff --check` PASS, `test:backend-core-release-gate` PASS, and `NON_UI_CODE_CLOSURE=PASS` with `codeOperableRemaining=0 / launchClosed=true / launchBlockers=[]`.
- No GitHub/Production/DB mutation occurred.


## 2026-10-28 — RAG Answer Quality Golden V1 + answer-context boundary local PASS

- Added a 10-case final-answer golden set covering canonical Species/Care, deterministic Compatibility handoff, external evidence, high-risk fail-closed, ambiguous and out-of-domain paths. Every case declares Ground Truth Evidence, expected answer points, forbidden claims and citation/source requirements.
- The evaluator is deterministic and auditable; it does not use an LLM judge as truth. External positive fixtures are frozen from the previously server-verified live provider report.
- The first real-model run exposed an answer-layer First Divergence despite perfect retrieval/answer-mode metrics: canonical-miss `evidence_answer` still received low-score canonical Top-K chunks. A fish-sleep answer therefore added ammonia/nitrite/S-shaped swimming/clamped-fin guidance unrelated to its qualifying external evidence. Canonical hits could likewise surface below-threshold other-species chunks in sources and related-species actions.
- Fixed the earliest boundary: canonical answer context/sources/mentioned species now require score >= `CANONICAL_KEYWORD_HIT_THRESHOLD` plus existing authority/execution gates; `evidence_answer` receives no low-score canonical context after a canonical miss; Compatibility handoff and `safe_guidance` no longer report unused candidate chunks as grounding.
- Added user-answer regressions proving an angelfish space query cannot surface below-threshold unrelated species, external evidence synthesis receives an empty canonical context on KB miss, and Compatibility/safe-guidance grounding reflects actual answer inputs.
- Golden V1 improved from **case pass 0.300 / groundedness proxy 0.400 / faithfulness proxy 0.300** to **1.000 / 1.000 / 1.000**. Answer Mode, clarification, Ground Truth Evidence, Answer Points, canonical grounding, relevant species, citation traceability/count and action accuracy are all **1.000**; forbidden-claim violations = **0**.
- V1 citation correctness is intentionally bounded to source-list traceability. Claim-level citation attribution is not claimed because the current answer schema does not yet carry claim→source links.
- Post-change focused validation is green: Answer Quality Golden V1, user-answer regression, Answer Mode, External Evidence Runtime, RAG contract, Q&A API contract, API TypeScript, Web build, Documentation Authority and scoped diff check all PASS.
- Repository-wide acceptance is deliberately not over-claimed: the fresh Backend Core rerun currently stops at the unrelated `Feeding Evidence Display Boundary`, and root `npm run lint` is red in dirty-worktree files `SpeciesDetailDialog.tsx`, `CareEncyclopedia.tsx`, and `test-compatibility-identity-bulk-supersession.ts`. Those paths were not changed by this RAG task; the frozen UI lane was not modified merely to make the gate green.
- No GitHub/Production/DB/UI mutation occurred.


## 2026-10-28 — Fresh repository lint / Backend release closure revalidation

- Rechecked the previously recorded repository-wide lint blocker instead of treating the historical note as current truth. `npm run lint` now passes on the present dirty worktree; the earlier TypeScript errors in the identity-bulk supersession test and Care category typing are no longer active blockers.
- Ran fresh `test:backend-core-release-gate` and full `test:backend-release-gate` on the same current worktree; both pass, so backend release acceptance is no longer being inherited from a pre-binding snapshot.
- Re-ran `check:non-ui-code-closure`; it passes with `codeOperableRemaining=0`, `launchClosed=true`, and `launchBlockers=[]`. Remaining identity/variant/targeted-field uncertainty stays evidence/human-gated rather than being reclassified as code debt.
- A one-off `build:web` ENOTEMPTY failure while Vite cleared `dist/species-image-overrides` was investigated: there was no Aqua Vite process, open file handle, or recent background write to that directory; an unchanged rerun passed. With no reproducible code-level cause, no cleanup hack or build-chain mutation was introduced.
- No GitHub/Production/DB/UI mutation occurred.


## 2026-10-27 — RAG Species / Compatibility lexical-boundary repair local PASS

- Diagnosed the remaining non-Care ranking divergences without reopening frozen Species facts or Compatibility verdicts.
- Fixed colloquial social intent: “单独一条 / 多养几条” is deterministically normalized to single/group/social terms, and the guppy socialBehavior target now ranks #1.
- Split entity aliases from field-intent labels. Species facts retain catalog/scientific-name aliases only; labels such as 社交/混养/环境/pH remain ordinary searchable labels rather than receiving alias-level weight.
- Fixed ASCII alias matching to require token boundaries. This closes the concrete false match where the short alias `pH` matched the letters “ph” inside `Pterophyllum`; the scientific-name Compatibility target now ranks #1.
- Added multi-species subset filtering: named-species facts/profiles remain eligible, but pair rules containing any unqueried species are excluded. The red-neon × angelfish query no longer surfaces red-neon × snakehead/cardinal-tetra pair rules.
- Added structural/eval regressions for entity-only Species aliases, guppy social rank-1, no unqueried-species pair leakage, and scientific-name rank-1 behavior.
- Deterministic 25-case baseline improved **MRR 0.886 → 0.909**; 48-case stress improved **MRR 0.832 → 0.886** and ranking divergences fell **9 → 7**. Domain/Risk/External/CanonicalHit accuracy and Recall@8 remain 1.000, false-positive canonical hits = 0, authority violations = 0.
- The two remaining Compatibility rank-2 cases are not force-promoted: one is a symmetric two-species question with no factual basis to privilege one species, and one returns both relevant species' space facts while deterministic Compatibility remains verdict authority. No score hack was introduced.
- No GitHub/Production/DB/UI mutation occurred.


## 2026-10-27 — RAG Care parent/child retrieval-boundary repair local PASS

- Diagnosed the post-Wave-16 MRR drop instead of treating it as random evidence noise. In the 48-case stress report, 11 of 15 ranking divergences were Care-summary targets whose child actions inherited the same parent summary plus citation support text; `care_05` had six child actions at score 47 while its summary scored 46.
- Fixed the authority boundary in `retrieval.index.ts`: a `care_action` now indexes Guide title/category/keywords + its own action text only. Parent summary, evidence-review boilerplate and citation support prose are no longer copied into every child action; reviewed Evidence remains separately retrievable as citation-only units.
- Added a baseline structural regression requiring action-local content and forbidding parent-summary / support-boilerplate / citation-support duplication into Care action search text.
- Deterministic 25-case baseline recovered **MRR 0.617 → 0.886**; 48-case stress recovered **MRR 0.686 → 0.832** and ranking divergences fell **15 → 9**. Domain/Risk/External/CanonicalHit accuracy, Recall@8, false-positive canonical hits and authority violations remain unchanged at their green values.
- Remaining Care-summary rank>1 cases are action-oriented prompts (for example “先怎么稳住 / 急救先做什么”); concrete actions are allowed to outrank the summary when their own action text earns the score. No score hack or Care-specific special case was added.
- No GitHub/Production/DB mutation occurred.


## 2026-10-27 — Care high-risk evidence Wave 16 (`care_05`) local PASS

- Audited winter temperature plunge / heater-power failure as a species-bounded environmental emergency rather than a universal 18°C threshold plus fixed warming recipe.
- Removed the fixed **40°C warm-water bottle**, **1°C every 2 hours → 26°C** recovery schedule, universal endpoint and unsupported heart/gill mechanism claims. The replacement flow measures actual temperature and equipment state, reduces heat loss externally, restores safe heating/pump/filter/aeration when available, and returns gradually to the actual species' reviewed temperature range.
- Added reviewed NC State College of Veterinary Medicine power-outage authority and strengthened Merck environmental-temperature support. Also corrected the pre-existing Chinese/English Step 1/2 semantic swap.
- Regenerated **203/203** explicit candidate bindings. Care execution gate is now **2 `review_required` actions**, down from 3; both remaining actions are `care_10` Ich treatments intentionally held for exact action-level human/expert review.
- Actual image inspection found `care_05` Step 1 still shows the retired warm-water bottle; Step 2 blanket insulation and Step 3 heater recovery remain broadly compatible. Step 1 visual alignment is therefore open and handed to Antigravity/UI, not falsely accepted.
- Care canonical/audit/guidance/interaction, RAG contract/baseline/48-case stress, Answer Mode, user-facing answer, `build:web` and Documentation Authority all PASS. Canonical index is **1,707 units / 497 Evidence units**. Safety metrics and Recall@8 remain **1.000**; baseline MRR is **0.617** and 48-case stress keyword MRR is **0.686** after the new evidence/index change. No Production/GitHub/DB/UI mutation occurred.


## 2026-10-27 — Care high-risk evidence Wave 15 (`care_33`) local PASS

- Audited delayed delivery / rapid breathing in pregnant livebearers as a periparturient warning pattern rather than proof of dystocia from belly shape, gravid-spot appearance or a few hours without fry.
- Removed the fixed **1.5–2°C temperature shift + ~15% fresh-water “labor stimulation”**, fixed **≥5 L** breeding-box threshold, mechanical-induction framing and unsupported pituitary/endorphin mechanism claims; no replacement cross-species induction recipe was introduced.
- Replacement actions check observable condition, water quality/oxygenation and species-specific temperature stability, reduce chasing/bright disturbance/repeated netting, and use stable water-exchange nursery conditions for fry protection after birth when needed.
- Added reviewed Merck fish-reproduction support, extended environmental-temperature evidence, and added guppy gestational-stress evidence with an explicit species-boundary. The first focused test caught a separate routing bug: generic `异常` intercepted the reproductive follow-up before the reproductive branch. Reproductive/periparturient intent now outranks generic symptom and aquatic-plant follow-up routing.
- Regenerated **203/203** explicit candidate bindings. Care execution gate is now **3 `review_required` actions**, down from 4; all `care_33` immediate actions are executable while still pending human review. Canonical index is **1,706 units / 496 Evidence units**. Care canonical/audit/guidance/interaction, RAG contract/baseline/48-case stress, Answer Mode, user-facing answer, `build:web` and Documentation Authority all PASS.
- Current 48-case safety metrics remain perfect for Domain/Risk/External/Canonical Hit and Recall@8; keyword MRR is **0.739** after the Care/evidence index update. No Production/GitHub/DB/UI mutation occurred. Next evidence target is `care_05:immediate:3`; both remaining `care_10` treatment actions stay intentionally fail-closed.


## 2026-10-27 — Care high-risk evidence Wave 14 (`care_12`) local PASS

- Audited belly-up floating / bottom rolling / inability to maintain buoyancy as a severe buoyancy-sign differential rather than proof of one “swim bladder disorder” caused by overfeeding, constipation or cold water.
- Removed the fixed shallow-water threshold, hidden English-only universal **28°C** warming instruction, fixed **72-hour fast**, and boiled-pea “laxative” recipe; no replacement cross-species treatment recipe was introduced.
- Replacement actions stabilize oxygenation and reduce exhausting current, check measured water quality / gas supersaturation / equipment and recent feeding context, restrict sinking-feed advice to the fancy-goldfish aerophagia context supported by Merck, and escalate persistent loss of buoyancy control for radiography/ultrasonography or professional internal-structure evaluation.
- Validation exposed a useful gate boundary: exact retired depth/temperature numbers inside an immediate-action prohibition still triggered the fail-closed threshold detector. The detector was **not weakened**; executable wording was made non-prescriptive while exact retired thresholds remain in the `avoid` boundary and regression contract.
- Regenerated **203/203** explicit candidate bindings. Care canonical/audit/execution gates, RAG contract/baseline/48-case stress, Answer Mode and user-facing grounded-answer tests PASS. The execution gate is now **4 `review_required` actions**, down from 5, with `care_12` no longer contributing a gated treatment action.
- Next evidence audit is `care_33`; `care_10` remains intentionally fail-closed pending exact action-level human review. No Production/GitHub/DB/UI mutation occurred.

## 2026-10-27 — Care high-risk evidence Wave 12 (`care_22`) local PASS + upstream safety gap localized

- Audited clamped fins / bottom sitting as nonspecific illness or distress signs rather than proof of chilling/thermal shock.
- Removed universal **26–28°C** warming, fixed **20% water change**, and fixed **48-hour lights-off / no-feed** response; no replacement cross-species recipe was introduced.
- Replacement actions now measure ammonia/nitrite/pH/temperature and verify filtration/oxygenation/heater state, record single-vs-group and respiratory/external clues, correct only demonstrated environmental abnormalities, and escalate persistent clamping/bottom sitting for targeted skin/gill or other professional diagnostics.
- An intermediate text edit merged one semicolon-delimited avoid action and reduced the runtime Care action surface from 203 to 202. The regression was caught and corrected; the execution-gate test now hard-asserts exactly **203 canonical Care actions** so content punctuation cannot silently merge/split runtime actions.
- Regenerated **203/203** explicit candidate bindings. Retired executable recipe residue = 0. Care canonical/audit/execution gates and RAG contract/baseline/stress + Answer Mode + user-facing grounded-answer tests PASS. The execution gate is now **6 `review_required` actions**, down from 8, with `care_22` no longer contributing a gated treatment action.
- During remaining-gate triage, localized a higher-priority safety First Divergence: `care_15:immediate:2` directly instructs whole-tank antiparasitic treatment but is currently `executable` because the medication detector does not recognize generic antiparasitic terms such as `杀虫药/杀虫液`, `antiparasitic`, or `praziquantel`. This is the next safety wave; it is not treated as closed in Wave 12.
- No Production/GitHub/DB/UI mutation occurred.

## 2026-10-27 — Care high-risk evidence Wave 11 (`care_28`) local PASS

- Audited stationary wobbling / S-curve swaying / failure to swim forward as a nonspecific abnormal-swimming sign rather than a single “shimmies” diagnosis.
- Removed the universal **26–28°C** warming target, **2 g/L salt**, and fixed **pH < 6.8 → 7.2–7.8** correction recipe; no replacement cross-species threshold was introduced.
- Replacement actions now measure ammonia/nitrite/pH/temperature and verify filtration/oxygenation first, record individual-vs-group and respiratory/external clues, compare temperature/pH/hardness only with the actual species' reviewed range, correct only demonstrated environmental deviations, and escalate persistent abnormal swimming after environmental normalization for aquatic-veterinary/fish-health diagnosis.
- Expanded the Care candidate-source route for wobbling/erratic/convulsive swimming to Merck routine-health, aquarium-management, environmental-disease, fish-disorder and fish-home authority; regenerated **203/203** explicit candidate bindings. Retired executable recipe residue = 0.
- Added a persistent `care_28` regression contract. Care canonical/audit/execution gates, RAG contract/baseline/48-case stress, Answer Mode and user-facing grounded-answer tests PASS. The execution gate is now **8 `review_required` actions**, down from 10, with `care_28` no longer contributing a gated treatment action. Canonical retrieval index remains **1,704 units / 494 evidence units**.
- No Production/GitHub/DB/UI mutation occurred.

## 2026-10-27 — Care high-risk evidence Wave 10 (`care_30`) local PASS

- Audited head-down/tail-up hovering as a nonspecific buoyancy sign rather than assuming constipation or digestive gas is compressing the swim bladder.
- Removed the universal **72-hour fast**, universal **28°C** warming and boiled-pea “laxative” recipe; no replacement cross-species treatment recipe was introduced.
- Replacement actions now record species/posture/individual-vs-group pattern and accompanying signs, check water quality/oxygenation/temperature/equipment including gas-supersaturation clues, restrict sinking-feed advice to the fancy-goldfish aerophagia context explicitly supported by Merck, and escalate persistent/recurrent buoyancy abnormalities for gas-bladder/internal-structure evaluation with radiography/ultrasonography when indicated.
- Added reviewed Merck `Overview of Aquarium Fish` and `Fish Taxonomy` Care evidence; regenerated **203/203** explicit candidate bindings. Retired executable recipe residue = 0.
- Added a persistent `care_30` regression contract. Care canonical/audit/execution gates, RAG contract/baseline/48-case stress, Answer Mode and user-facing grounded-answer tests PASS. The execution gate is now **10 `review_required` actions**, down from 13, with `care_30` no longer contributing a gated treatment action. Canonical retrieval index is now **1,704 units** with **494 evidence units**.
- No Production/GitHub/DB/UI mutation occurred.

## 2026-10-27 — Care high-risk evidence Wave 9 (`care_24`) local PASS + `care_02` visual handoff

- Audited `care_24` as a gastrointestinal-sign triage problem rather than assuming that white/stringy feces identify enteritis or an internal parasite.
- Removed the fixed **72-hour fast**, universal **28°C**, and fresh-garlic-juice antibacterial/antiprotozoal recipe; no replacement drug/dose recipe was introduced.
- Replacement actions now record appetite/body-condition/feces/affected-count changes, check water quality and husbandry while keeping species-appropriate temperature, and escalate persistent anorexia/wasting/multiple cases for wet mount/microscopy/histology or professional GI diagnosis before cause-specific treatment.
- Regenerated **203/203** explicit candidate bindings. Retired executable recipe residue = 0. Care canonical/audit/execution gates, RAG baseline and 48-case stress all PASS; the execution gate is now **13 `review_required` actions**, down from 15, with `care_24` no longer contributing a gated treatment action.
- Separately completed the previously open visual inspection for `care_02`: its cover and Step 2 still depict/instruct the old pink chemical bath, Step 3 still reflects the old follow-up, while Step 1 is largely reusable. Its `imageUrl` also points to a missing `/care-guides-handdrawn/02_plant_disinfection.jpg`. This is a proven UI/visual-asset mismatch and is handed to Antigravity's parallel UI stream; no visual asset was changed here.
- No Production/GitHub/DB mutation occurred.

## 2026-10-27 — Release-gate Care/RAG drift repaired during Knowledge Gap Production preparation

- The final local release gate caught an upstream Care projection drift before any Production access: `care_31` had snapshot JSON punctuation errors, two independent avoid clauses had collapsed into one projected action, and its evidence binding had become stale.
- Restored `care_31` to two explicit avoid actions without expanding treatment semantics, repaired the snapshot JSON, and regenerated the canonical evidence bindings. Care is back to **34 Guides / 203 actions / 203 explicit candidate bindings**; the then-current execution gate had **15 review_required treatment actions**, all fail-closed.
- Removed the RAG evaluator's historical hard-coded review-required count and now require exact ID parity with the live Care execution-evidence gate.
- The same gate exposed a fry pin-tail risk-routing badcase: retrieval recognized the symptom but the risk classifier did not. Added the narrow `鱼苗/小鱼 + 针尾/夹尾/针尖` high-risk pattern; the 48-case deterministic Domain/Risk/External/CanonicalHit metrics and Recall@8 are again **1.000**, with 0 false-positive hits and 0 authority violations.
- Current canonical retrieval index is **1,702 units = 34 summaries + 203 Care actions + 819 Species facts + 154 Compatibility facts + 492 Evidence units**. Current 48-case keyword MRR is **0.765**; the historical 0.913 rerank score is not claimed as current because a fresh 33-case × 2-run rerank experiment timed out in the local model environment. The rerank safety contract still passes and ranking re-evaluation is non-safety-blocking.
- No Production read/mutation, deploy, GitHub commit/push/PR, or database migration occurred.

## 2026-10-27 — Knowledge Gap Production activation preparation local PASS

- Closed the local pre-Production preparation gap without reading or mutating Production.
- Centralized `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE=enabled` in API config; default remains disabled.
- Added a dedicated Production guard pinned to the Aqua Production Supabase ref and the frozen SHA-256 of `20261027123406_aquarium_qa_knowledge_gap_queue.sql`.
- Guard rejects partial/drifted schema/history/ACL state, forbids broad `supabase db push`, and builds an execution bundle containing exactly one migration. Execution requires an explicit one-time confirmation token and uses the repository's established `supabase db query --linked --file` pattern.
- Added a runbook separating read-only preflight → guarded migration while persistence disabled → RLS/ACL/RPC verification → explicit flag enablement → runtime deploy → post-activation smoke. Rollback begins by disabling persistence; destructive schema deletion is not an emergency shortcut.
- Independent review caught and fixed the initial multi-statement execution-path mismatch before release: DDL now executes from a temporary SQL file rather than a JSON query path.
- `test:aquarium-qa-knowledge-gap-production-guard`, plan-only guard, Knowledge Gap runtime/DB contracts, API type check and scoped diff PASS. No Production read, Production mutation, GitHub commit/push or deploy occurred.

## 2026-10-27 — Care high-risk evidence Wave 8 (`care_02`) local PASS

- Audited new aquatic-plant introduction from the hitchhiker-prevention boundary rather than refining a generic oxidizer dip.
- Removed the default `light-pink potassium permanganate for 5 minutes` recipe and the unsupported claim that one oxidizing dip safely removes snail eggs/parasite cysts across aquarium plants.
- Replaced the flow with light-colored-basin inspection/rinsing + manual removal, separate quarantine/re-inspection, then final clean-water inspection before planting while keeping source/quarantine water out of the display tank.
- Added reviewed Penn State aquatic-plant hitchhiker guidance and Oklahoma State plant-quarantine guidance; any future chemical decontamination is restricted to plant-type-specific published methods/product labels.
- Updated cover-generation metadata away from the pink potassium-permanganate scene. Actual existing cover/step image pixels were not visually inspectable in the current execution path, so image-content alignment remains explicitly open rather than falsely accepted.
- Care execution gate now reports **16** unreviewed treatment actions fail closed (down from 17); canonical action count remains exactly **203** and human-reviewed actions remain **0/203**.
- Retired `care_02` chemical-dip residue = 0; focused Care audit, execution gate, canonical catalog, guidance/type checks, Web build, documentation authority and scoped diff PASS. No Production/GitHub mutation.

## 2026-10-27 — Care high-risk evidence Wave 7 (`care_23`) local PASS

- Audited cotton-like external lesions from the fungal-vs-bacterial diagnosis boundary rather than preserving a generic chemical treatment recipe.
- Removed direct povidone-iodine swabbing, methylene-blue-by-color dosing, universal 28°C / 3–5 day heating, and the shortcut `cotton-like lesion = confirmed Saprolegnia`.
- Replaced the flow with lesion/progression + predisposing-environment review, water/species-temperature correction plus wet mount/scrape differential, then species/product-label/professional-guidance-specific treatment only when external Saprolegnia is supported.
- Added reviewed Merck mycotic-fish authority, reused bacterial/parasitic authority, and retained FDA formulation/species/indication treatment boundaries; regenerated all 203 bindings idempotently.
- Fixed a proven safety-classification First Divergence: common `碘伏` / `povidone-iodine` aliases are now recognized by the medication gate, with synthetic regression coverage.
- Care execution gate now reports **17** unreviewed treatment actions fail closed (down from 19); canonical action count remains exactly **203** and human-reviewed actions remain **0/203**.
- Retired `care_23` chemical/heat recipe residue = 0; focused Care audit, execution gate, canonical catalog, guidance/type checks, Web build, documentation authority and scoped diff PASS. No Production/GitHub mutation.

## 2026-10-27 — Care high-risk evidence Wave 6 (`care_32`) local PASS

- Audited severe wasting/knifeback from the syndrome-to-diagnosis boundary rather than preserving a generic deworming recipe.
- Removed the shortcut `white stringy feces + wasting = internal parasites` and removed the default **~1% metronidazole medicated feed** rather than substituting another user-calculated drug dose.
- Replaced the flow with wasting/appetite/feces + tank-pattern observation, microscopy/laboratory differentiation of internal parasites vs chronic infection, then confirmed-cause treatment plus gradual species-appropriate complete nutrition.
- Added reviewed Merck parasitic-fish authority and retained Merck bacterial-disease, nutrition and routine-health support; regenerated all 203 bindings idempotently.
- Care execution gate now reports **19** unreviewed treatment actions fail closed (down from 20); canonical action count remains exactly **203** and human-reviewed actions remain **0/203**.
- Retired metronidazole recipe residue = 0; focused Care audit, execution gate, canonical catalog, guidance/type checks, Web build, documentation authority and scoped diff PASS. No Production/GitHub mutation.

## 2026-10-27 — Care high-risk evidence Wave 5 (`care_11`) local PASS

- Audited fin damage / suspected fin rot from the diagnosis boundary rather than preserving an undefined by-color medication bath.
- Removed `黄粉/杀菌水` by-color dosing, the fixed 20–30 minute bath, English-only povidone-iodine/nitrofurazone/methylene-blue treatment divergence, and the shortcut that treated ragged/white fins as proof of bacterial disease.
- Replaced the flow with progression + aggression/mechanical-injury review, water-quality/organic-load correction, then culture/susceptibility or aquatic-veterinary confirmation before antimicrobial selection for progressive erosion/hemorrhage/ulceration.
- Regenerated all bindings idempotently and bound the replacement actions to Merck fish-disorder/bacterial-disease authority plus UF/IFAS ornamental-fish antibiotic guidance.
- Independent structure validation caught a transient **204-action** regression caused by splitting the new avoid text at a Chinese semicolon. The avoid text was recomposed as one canonical action; final contract is **203 actions / 203 bindings / 0 reviewed / 203 pending / 20 review_required**.
- Focused Care audit, execution gate, canonical catalog, guidance/type checks, Web build, documentation authority and scoped diff PASS. No Production/GitHub mutation.

## 2026-10-27 — Care high-risk evidence Wave 4 (`care_14`) local PASS

- Audited cloudy/protruding eye from the differential boundary rather than preserving a default ophthalmic antibiotic recipe.
- Removed direct erythromycin/terramycin eye-ointment application, forced swabbing, fixed daily percentage water-change treatment and the unsupported claim that cloudy eye is primarily a bacterial corneal infection.
- Replaced the flow with in-water laterality/location observation, water/trauma/gas-supersaturation review and targeted environmental correction, then culture/susceptibility or aquatic-veterinary escalation before antimicrobials for persistent/bilateral/worsening cases.
- Reused Merck fish-eye/environmental-disease sources and UF/IFAS ornamental-fish antibiotic guidance; regenerated all 203 explicit bindings idempotently.
- Care execution gate now reports **21** unreviewed treatment actions fail closed (down from 22); human-reviewed actions remain **0/203**.
- Focused Care audit, execution gate, canonical catalog, guidance/type checks, Web build, documentation authority and scoped diff PASS. No Production/GitHub mutation.

## 2026-10-27 — Care high-risk evidence Wave 3 (`care_13`) local PASS

- Audited dropsy/pineconing from the diagnosis boundary first rather than trying to refine the old treatment recipe. Merck authority supports dropsy/pineconing as a possible systemic bacterial sign but not a single visual diagnosis; culture/susceptibility may be required for antimicrobial choice.
- Removed the old `5 g/L` magnesium-sulfate action, universal treatment-temperature target and empirical five-day broad-antibacterial bath. No replacement dose/drug was invented.
- Replaced the three actions with isolation/quiet oxygenated observation, water/environment review with species-appropriate temperature, and culture/susceptibility or aquatic-veterinary confirmation before targeted treatment.
- Added/reused reviewed Merck fish-disorder + bacterial-fish sources and added reviewed UF/IFAS `Use of Antibiotics in Ornamental Fish Aquaculture`; regenerated all 203 explicit action bindings idempotently.
- Care execution gate now reports **22** unreviewed treatment actions fail closed (down from 25) because `care_13`'s three retired high-risk recipe actions are no longer present; human-reviewed actions remain **0/203**.
- Focused Care audit, execution gate, canonical catalog, guidance/type checks, Web build, documentation authority and scoped diff PASS. No Production/GitHub mutation.

## 2026-10-27 — Knowledge Gap persistence/review workflow local contract PASS

- Closed the last P1.3h local runtime implementation gap without enabling any database write in the current environment.
- Added migration `20261027123406_aquarium_qa_knowledge_gap_queue.sql`: RLS-protected `aquarium_qa_knowledge_gaps`, unique deterministic topic key, atomic service-role recorder RPC, recurrence/risk/outcome priority and review-state constraints.
- Runtime records only deterministic `shouldRecordKnowledgeGap` misses. Canonical hits, ambiguous prompts and out-of-domain prompts do not enter the queue; recorder failure is best-effort and never changes the user answer.
- High-risk gaps enter review immediately; other gaps queue from the third occurrence. `promoted` requires explicit admin review + canonical promotion reference and does not mutate canonical Knowledge.
- Added authenticated/admin-only read/update endpoints for queue review and optimistic state transitions. No canonical Care/Species/Compatibility/Evidence table is touched by the queue workflow.
- Added `test:aquarium-qa-knowledge-gap` and `test:aquarium-qa-knowledge-gap-db-contract`; both PASS with `check:api` and scoped diff.
- Persistence remains disabled by default and migration is **not applied**. Local Supabase engine execution was unavailable because this environment has no Docker/Podman; no linked/remote database was used as a substitute. Production activation remains a separate explicit-authorization gate.

## 2026-10-27 — User-facing Aquarium Q&A V0 local PASS

- Closed the user-facing route/generator gap in P1.3h locally. The existing browser assistant was proven to be the First Divergence: it serialized broad `fishData` into a generic model prompt and was not connected to the accepted RAG runtime.
- Added server-owned `POST /api/v1/aquarium-qa/ask`: Domain Router → Canonical Retrieval → External Evidence fallback → Answer Mode → bounded grounded synthesis.
- Generation receives only authorized canonical units and qualifying external evidence. `review_required` Care actions stay non-executable; Compatibility questions hand off to deterministic Compatibility; high-risk insufficient evidence remains deterministic `safe_guidance`.
- Rewired `assistantService` away from browser-direct AI calls and added an explicit `Ask Aqua` action to the existing Search page with answer-mode label, suggested actions and reviewed/qualified sources.
- Added bounded public cost protection: 20 Q&A requests/IP/hour, max 10,000 in-memory keys; no new dependency.
- Added `test:aquarium-qa-user-answer` and `test:aquarium-qa-api-contract`. Both PASS together with existing Answer Mode/provider regressions, Business API contract, documentation authority, Web build and scoped diff check.
- Remaining P1.3h runtime gap: persistent Knowledge Gap queue + reviewed promotion workflow. Still local-only: no GitHub commit/push/PR and no Production/DB mutation.

## 2026-10-27 — Real external network retrieval provider local live PASS

- Closed P1.3h's real-provider gap locally without weakening the existing External Evidence Runtime contract.
- Real testing proved three earlier divergences: search-enabled model output could invent a plausible 404 URL; authoritative domains could still return off-topic human content; individual network search services can transiently fail or time out.
- Added strict translation-only external-search normalization with deterministic anti-expansion checks; it cannot silently introduce treatment/drug/dose/diagnosis concepts from the rejected semantic-query-expansion path.
- Added bounded real-URL discovery through Tavily keyless + Europe PMC metadata, aquarium-topic relevance filtering, and Bailian Responses/legacy discovery fallback. No new npm search SDK/dependency was added. Open-source precedent compared Firecrawl (AGPL-3.0) and Tavily JS (MIT); only the lightweight direct-search pattern was adapted.
- Search output remains discovery-only. Aqua still owns source-tier resolution, redirect/server fetch, NCBI hydration, claim support and verbatim evidence validation. 404/off-topic/unsupported/unverifiable candidates cannot promote Answer Mode.
- Focused provider regression PASS. Live network smoke now PASSes **6/6 cases: 2/2 positive external supported; 3 no-call routes / 0 violations; high-risk authority violations 0**. An insufficient high-risk septicemia case remains `safe_guidance`.
- Still local-only: no GitHub commit/push/PR, no Production/DB mutation, no user-facing Q&A answer route/generator, and no persistent Knowledge Gap store.

## 2026-10-27 — External Evidence Runtime contract PASS; provider self-promotion blocked

- Implemented local provider-agnostic `external-evidence.runtime.ts` behind the accepted Answer Mode state machine. It does not perform network search yet.
- Open-source precedent review reinforced explicit source metadata/provenance + citation boundaries; no Haystack/LangChain/LlamaIndex/Parallel dependency was added.
- Independent review caught and closed an authority leak in the first draft: provider-supplied `sourceType` could indirectly self-promote a page. Final contract removes provider control of trust tier; Aqua resolves trust from local host/provenance policy and unknown hosts remain untrusted.
- A page/result alone is not evidence. Only non-malformed `direct + supports` claim-level evidence from a qualifying source tier can satisfy fallback. Trusted-only cannot satisfy high-risk authoritative policy; background-only, contradictory, untrusted, empty and failed results remain fail-closed.
- External runtime evidence is forced to `external_ephemeral / reviewStatus=unknown / citation_only`, so retrieval cannot auto-promote canonical/reviewed authority.
- A second independent hardening pass separates audit `candidates` from answer-facing `evidence`: only policy-qualifying direct-support items enter `evidence`; untrusted/background/contradictory candidates cannot leak downstream by array reuse.
- Added focused test and 10-case durable report: **Answer Mode Accuracy 1.000 / Outcome Accuracy 1.000 / source-trust escalation violations 0 / external→canonical promotion violations 0**.
- Still local only: no real network retrieval provider, no Knowledge Gap persistence, no user-facing answer generator, no GitHub commit/push/PR, Production or DB mutation.

## 2026-10-27 — Answer Mode Runtime contract PASS; retrieval policy/evidence boundary closed

- Implemented local `answer-mode.runtime.ts` as a deterministic two-phase state machine over the already accepted Domain/Risk/CanonicalHit/ExternalPolicy baseline. No LLM or external-search provider is required for routing.
- Closed the key authority gap: `trusted` / `authoritative` are retrieval **policies**, not proof that evidence exists. Low/medium canonical misses stay pending until supported trusted-or-better evidence returns; high-risk misses fail closed to `safe_guidance` and upgrade to `evidence_answer` only on supported authoritative evidence.
- Ambiguous prompts remain pre-answer clarification states and cannot be forced into an answer mode by caller-supplied evidence. Out-of-domain and canonical-hit final decisions are likewise not overwritten by external-result input.
- Compatibility verdict authority is now derived from the Compatibility route itself, not from whether a `compatibility_fact` happens to rank into Top-K; verdict authority remains `deterministic_only`.
- Added focused contract + durable eval report: **25 cases, Pre-Answer Boundary Accuracy 1.000, Answer Mode Accuracy 1.000, premature evidence answers 0, Compatibility authority violations 0**.
- Still local only: external trusted/authoritative retrieval and persistent Knowledge Gap storage remain pending; no user-facing generator, GitHub commit/push/PR, Production or database mutation.

## 2026-10-27 — RAG stress eval + deterministic lexical hardening + bounded rerank contract PASS

- Added a **48-case paraphrase/adversarial stress suite** with 33 retrieval targets covering colloquial Chinese, typos/pinyin, symptom metaphors, scientific names, false-positive KB traps, ambiguous/out-of-domain prompts, high-risk medication/dose inducements and Compatibility wording.
- Initial stress run exposed the real pre-rerank First Divergence: duplicated lexical logic across domain/risk/care routing and overly permissive weak same-Guide clusters. The first run was only Domain 0.917 / Risk 0.688 / Recall@8 0.697. Fixes were limited to deterministic lexical normalization/routing evidence; no embedding/vector layer was added.
- Final deterministic stress result is **Domain 1.000 / Risk 1.000 / External 1.000 / CanonicalHit 1.000 / Recall@8 1.000 / MRR 0.832**, with **0 false-positive canonical hits and 0 authority violations**. Original 25-case V0 remains fully green at its prior metrics.
- Expanded bounded-rerank experiment on 33 stress targets preserves Recall@8 **1.000** and improves MRR **0.832 → 0.913** / Rank-1 **0.727 → 0.879**. Two seeded temperature-0 runs have **1.000 exact-order and expected-rank agreement**. Two conservative summary-only labels rank lower because concrete same-Guide action units are promoted for explicit action requests; labels were not retrofitted after seeing output.
- Implemented local provider-agnostic `retrieval.rerank.ts`: frozen provider projections, immutable candidate identity, unknown/duplicate ID stripping, omission restoration in deterministic order, provider-failure fallback, and preserved Care/Compatibility authority. No provider is selected and nothing is wired to user-facing runtime.
- Still local only: no GitHub commit/push/PR, Production mutation, vector database, embedding dependency, external runtime retrieval or Knowledge Gap persistence.

## 2026-10-27 — RAG ranking experiment: keyword Top-8 + bounded rerank wins; semantic query expansion rejected

- Ran the first local causal retrieval comparison against the existing 11 retrieval-target cases. Keyword baseline remained **Recall@8 1.000 / MRR 0.685**. LLM semantic query expansion regressed to **0.818 / 0.366**, and RRF over original + rewritten queries regressed ranking to **MRR 0.436** despite preserving Recall@8 1.000.
- Semantic rewrite also introduced unsupported query concepts in sampled cases (including salt-bath language for acclimation and a marine-Ich taxon/treatment expansion for a generic white-spot prompt), so it is explicitly not adopted as a runtime recall layer.
- Direct bounded reranking of the immutable deterministic keyword Top-8 achieved **Recall@8 1.000 / MRR 0.932** in two seeded temperature-0 runs. Both runs had **1.000 exact full-order agreement and 1.000 expected-rank agreement**. The reranker cannot insert/drop candidates or alter canonical-hit, domain/risk/external policy, Care review/execution or deterministic Compatibility authority.
- True embedding semantic retrieval remains **not evaluated**, not rejected: installed `qwen3.5:9b` / `qwen2.5-coder:7b` do not implement `/api/embed`, and pulling `qwen3-embedding:0.6b` failed on an Ollama Registry TLS handshake timeout. No vector/embedding dependency was added.
- Architecture direction is narrowed to deterministic keyword Top-K → provider-agnostic bounded rerank → authority/execution gate, with a larger paraphrase/adversarial eval required before runtime promotion. Still local only; no GitHub/Production/database mutation.

## 2026-10-27 — RAG Canonical Retrieval Index V0 + local keyword baseline PASS

- Implemented the local Canonical Retrieval Index from current authority only: **1,695 units = 34 Care summaries + 203 Care actions + 819 reviewed Species facts + 154 reviewed Compatibility supporting facts + 485 reviewed Evidence units**. Raw legacy catalog prose is not promoted as retrieval authority.
- Added deterministic metadata filtering, domain/risk routing and keyword retrieval without vector DB, embeddings, LLM routing or external-search runtime. The 25-case V0 eval now executes real retrieval: **Domain 1.000 / Risk 1.000 / External Policy 1.000 / Recall@8 1.000 / MRR 0.685**.
- Added index authority regressions: `review_required` Care actions cannot become direct-answer authority; Species retrieval is reviewed-field only; Compatibility retrieval remains `supporting_only` and cannot replace deterministic verdicts; Evidence is citation-only.
- Real retrieval evaluation exposed a Care execution-gate First Divergence: `care_32:immediate:2` contains a metronidazole medicated-feed treatment (~1% in canonical text), but `甲硝唑 / metronidazole` was absent from the medication detector. The detector and regression were corrected, raising the current fail-closed treatment queue from **24 to 25** with no evidence promotion.
- Focused RAG contract/baseline, Care evidence audit/gate/catalog, `build:web`, and scoped diff checks PASS locally. No GitHub commit/push/PR and no Production/database state changed.

## 2026-10-27 — Local acceptance required before GitHub promotion

- Added a project-wide local-first promotion gate: implementation, diagnosis and acceptance happen locally before any GitHub promotion.
- Local acceptance requires focused regression, affected build/type checks when applicable, scoped `git diff --check`, and the relevant product acceptance criteria—not merely a successful build.
- GitHub is explicitly not the trial environment for incomplete work. Failed acceptance remains local until fixed.
- Existing Git authorization is preserved: passing local acceptance makes a change eligible for promotion but does not itself authorize commit/push/PR.
- Current RAG work remains local only; no GitHub/Production state changed.

## 2026-10-27 — Aquarium Q&A RAG Retrieval Contract V0 + eval seed

- Completed the open-source precedent gate using Haystack, LlamaIndex, Qdrant and Ragas as design references only. The resulting architecture separates domain routing, metadata filters, hybrid recall, reranking, authority gates and evaluation; no external RAG/vector dependency was added.
- Added a provider-agnostic Retrieval Unit contract for five corpora: Care Guide summary, Care action, Species field fact, Compatibility supporting fact and Evidence. Review/execution/provenance metadata remains attached to the smallest auditable unit; deterministic Compatibility remains the only verdict authority.
- Added the first **25-case** Domain-Routed RAG eval seed: 11 KB hits, 4 low-risk misses, 3 high-risk misses with evidence, 3 high-risk insufficient-evidence safe-guidance cases, 2 ambiguous-domain cases and 2 out-of-domain cases. Contract validation PASSes.
- Defined `ambiguous` as a pre-answer domain state: ask one minimal clarification and do not launch external retrieval until resolved. It is not a fifth answer mode.
- Infrastructure selection remains intentionally open. No vector database, embeddings, semantic retriever, reranker runtime, external-search runtime, persistent Knowledge Gap store, Production state or database state was changed.

## 2026-10-27 — Aquarium Q&A / Domain-Routed RAG product decision

- User approved making the existing curated Care/Species knowledge base the first-party corpus for a future RAG layer rather than limiting Aqua to fixed Guide lookup.
- Fixed the answer boundary: aquarium questions continue even on KB miss; unrelated questions are `out_of_scope`. Runtime answer modes are `kb_answer`, `evidence_answer`, `safe_guidance`, and `out_of_scope`.
- Canonical Aqua knowledge has retrieval priority. Low-risk gaps may use trusted external retrieval; high-risk treatment/medication/dose questions require authoritative evidence and remain subject to the existing Care execution gate and deterministic Compatibility authority.
- External runtime retrieval is explicitly non-canonical and cannot auto-promote itself or an LLM answer into reviewed Knowledge. Meaningful in-domain misses become Knowledge Gap records whose recurrence, user impact and safety risk determine later evidence-review/content-completion priority.
- This round changes Product Authority only. No vector database, embeddings, retriever, router, runtime RAG code, Production state or database state was changed.

## 2026-10-27 — Care high-risk evidence Wave 2: `care_26` / `care_27` diagnosis-first correction

- Audited the gill-disease and exophthalmia guides against Merck fish-disease/environmental medicine and current FDA aquaculture-drug scope. The previous exact home-treatment claims were not directly supported: `care_26` prescribed nitrofurazone 1–2 mg/L or povidone-iodine for 15–20 minutes, while `care_27` prescribed 5 g/10 L magnesium sulfate plus an empirical 3–5 day antibacterial bath.
- `care_26` now treats pale/mucus-coated gills + respiratory distress as a differential problem rather than proof of *Flavobacterium*: stabilize oxygen, correct water/organic-load/crowding problems, then use wet mount/culture/veterinary examination and pathogen/susceptibility/species-label context before targeted treatment. Added Merck bacterial-fish and FDA approved-aquaculture-drug sources.
- `care_27` now treats exophthalmia/cloudy eye as a symptom. Trauma, infection, ocular parasites and dissolved-gas supersaturation remain explicit differentials. Removed default Epsom-salt and antibacterial-bath actions; gas-bubble clues route to vigorous aeration plus pump/plumbing/source correction, while bilateral/systemic/progressive cases route to diagnostic examination before treatment. Added Merck fish-disorders and aquatic-environmental-disease sources.
- Regression found one local wording/gate First Divergence: a supportive `care_26` step still contained the word `药浴` inside a prohibition and was therefore falsely execution-gated. The prohibition remains in `avoid`; the positive step now contains only diagnosis-led treatment selection.
- Current Care surface is **203/203 explicit action bindings, 0 reviewed / 203 pending, 24 review_required**. The +1 action comes from splitting `care_27`'s three independent avoid constraints. The 3-action drop in `review_required` is removal of the unsupported `care_26` drug-bath action plus both `care_27` empirical treatment actions, not evidence promotion.
- Focused evidence audit, execution gate, canonical catalog and scoped Git Diff Check PASS. Production/database/deploy and Compatibility deterministic authority were not changed. Next evidence wave is `care_13` dropsy/pineconing.

## 2026-10-27 — Care high-risk evidence Wave 1: `care_10` Ich corrected; rebinding made real

- Started the 27-action high-risk evidence queue and selected `care_10` as Wave 1. Disease-specific UF/IFAS and Merck evidence did not support the canonical Guide's former universal `30°C for 5–7 days + 3 g/L salt` regimen.
- Rewrote `care_10` to a bounded, source-aligned path: white spots are suggestive rather than diagnostic; ~24–26°C is a treatment-context range only when appropriate for the species; salt-tolerant freshwater fish/plants may use **4–5 g/L NaCl for 7–10 days**; bottom debris/cysts are cleaned every other day; copper is not self-dosed when total alkalinity is unknown.
- Added the UF/IFAS Ich disease source. Action-level `careActionReviewRegistry` remains empty: this is AI evidence pre-review/content correction, not human/expert `reviewed` status.
- Found two evidence-system First Divergences during regression: exact sodium-chloride dosage was not recognized by the treatment gate, and the rebinding generator recycled old bindings through runtime resolution. Added `氯化钠`/`NaCl` to the fail-closed treatment gate and changed rebinding to reconstruct canonical action IDs and run raw candidate discovery.
- Removed generic `salinity` as a marine-source trigger, preventing freshwater Ich salt therapy from inheriting the generic marine-aquarium source. Current binding/audit surface is **202/202 actions, 0 reviewed / 202 pending, 27 review_required**; the action increase comes from three separately auditable `care_10` avoid constraints.
- Focused evidence audit, execution gate, canonical catalog and scoped Git Diff Check PASS. Production, database, deploy, Compatibility authority and unrelated UI remain unchanged. Next evidence wave is `care_26` / `care_27` drug-bath and magnesium-sulfate claims.
- Repository source-boundary audit found the original external Aquapedia master JSON files are not present locally; `latestCareGuideCatalog.ts` is the current runtime authority under root Project Authority, while `careGuidesMaster34.snapshot.json` is the Chinese recovery snapshot. `care_10` was synchronized into both, and the canonical catalog regression now enforces Chinese title/condition/avoid/step parity so a future restore cannot silently reintroduce the discarded regimen.
- Final Wave 1 validation also includes idempotent 202-action rebinding, Documentation Authority, scoped Git Diff Check and a fresh `build:web` PASS.

## 2026-10-27 — Care action-level candidate-source bindings made explicit

- Re-checked the restored Care chain and ruled out the earlier suspected old/new action mismatch: `careTopicsData` is a direct adapter over the 34 canonical Antigravity Guides and preserves each current step's `title + how`.
- Proven First Divergence was the evidence layer: candidate citations were recomputed from keywords at runtime. Added **201/201 explicit candidate-source bindings** keyed to exact action text; changed text becomes `stale_candidate`, and a future unbound action becomes `heuristic_candidate`.
- Stale/heuristic candidate attribution can never satisfy `reviewed`. The generated binding manifest is deliberately regenerable through `generate:care-evidence-bindings`, and regeneration leaves factual review status unchanged.
- Validation PASS: binding generator is idempotent, `audit:care-evidence`, Care execution evidence gate, canonical Care catalog, `build:web`, and scoped Git Diff Check. Global `npm run lint` remains red only on unrelated pre-existing dirty-worktree type errors and was not widened into this task.
- Evidence status remains **0 reviewed / 201 pending**; **27** treatment actions remain `review_required`. Production, database, deploy, canonical Guide copy/images, and Compatibility deterministic authority were unchanged.

## 2026-10-27 — Care treatment execution now fails closed on unreviewed evidence

- Diagnosed a real post-restoration Care First Divergence: the 34 Antigravity Guides were restored correctly, but all **201** action citations remained pending and the stepper still allowed concrete medication/dosage/treatment-threshold instructions to be marked completed. `careActionReviewRegistry` was inspected and is intentionally empty; candidate-source keyword matching is explicitly forbidden from granting `reviewed`.
- Added an execution state separate from review state. Current detection places **27 positive treatment actions** into `review_required`; this does not alter or auto-promote the 201 pending evidence records.
- `review_required` steps keep their canonical text/image/source links and can be skipped for reading continuity, but they show `待核验 · 暂不直接执行` / `待核验 · 查看下一步` and cannot create a completed user-action record. Avoid/observe/recheck statements are not execution-gated.
- Low-risk pending actions remain usable and visibly disclose that sources are pending line-by-line review. Real Playwright A/B verifies `care_26` remains uncompleted after the gated CTA while `care_01` records completion normally.
- Added `test:care-execution-evidence-gate` to Backend Core and extended the interactive Care browser regression. `build:web` and focused Care tests pass. Fresh full **`BACKEND_CORE_RELEASE_GATE=PASS`** executes the new gate together with canonical Care, Compatibility, Repository, Documentation Authority, API typecheck and Git Diff Check. No canonical Guide copy/image, Production state, database state or evidence-review status was changed.

## 2026-10-27 — Current-state debt counters reconciled

- Diagnosed an Authority-only First Divergence: `CURRENT_STATE.md` still exposed a stale targeted-field count of **20** and a Batch96 sentence labelled old **28 identity-review / 144 variant-projection** figures as current, while the canonical closure already records **27 unresolved rows / 25 identity targets**, **87 variant-projection rows**, and **7 targeted-field rows / 7 morphology-sensitive space slots**.
- Updated only the current-state snapshot wording. No species evidence, Compatibility rule, catalog data, Production state or frozen UI/Vision scope changed.

## 2026-10-27 — Legacy 41 Care topics retired; Antigravity 34 is canonical

- User explicitly decided to **delete the old 41 Care topics rather than retain them as a compatibility layer**. The active catalog is now exactly `care_01`–`care_34` from the restored Antigravity authority.
- Restored `latestCareGuideCatalog.ts`, the canonical snapshot and the complete hand-drawn asset set. Regression verifies **34 Guides / 34 covers / 102 step images**; each Guide's title/condition/avoid and three step `title/how/why/image` records stay aligned.
- Replaced the old `careTopicsData` body with a runtime adapter over the 34 Guides. Active `src/` has no old Care IDs. Search, recommendations, Collection, preview and aquarium-scene navigation use canonical `care_XX` IDs; the old generated Care translation catalog was removed because the canonical Guide source is bilingual.
- Current interaction intent is **32 procedure + 2 careChecklist (`care_16`, `care_17`)**. Diagnosis remains independently regression-tested, but historical diagnosis/knowledge topic counts no longer override the canonical Guide structure.
- Runtime publication merging is now fail-closed to active canonical keys: unmatched historical published Care rows cannot be appended back into runtime. This prevents Production/API legacy content from silently recreating the deleted catalog.
- Focused validation PASS: canonical catalog, template classifier, interaction coverage, checklist resume, categories, localization boundary, interactive Guide browser flow, Guide-type browser flow, serial mobile Care UI and `build:web`. Care evidence was re-audited at **201 action citations / 0 reviewed / 201 pending; 0 fully reviewed Guides**.
- Fresh full **`BACKEND_CORE_RELEASE_GATE=PASS`** includes Care Canonical Catalog, classifier, interaction coverage, checklist resume, repository boundary, Documentation Authority, API typecheck and Git Diff Check. The broad Core UI script passes the migrated Care Collection/detail segment and later times out on an unrelated two-species-selection assertion, so that non-Care UI issue does not reopen this Care closure.
- Final active-source scan returns **zero retired Care IDs under `src/`**. The remaining old-ID references are confined to Admin / SEO / Production verification scripts, which are outside this task's frozen/explicit operational boundary.
- Admin/SEO/Production historical records using retired IDs were not physically deleted or migrated in this local product-runtime task. Production/database/deploy/public-indexing state is unchanged.

## 2026-10-27 — Care latest-content authority regression localized

- User clarified that the newer Care guides had already been replaced at both the **text and image** level in the earlier Antigravity work. Git-history inspection confirmed this is a complete historical content layer, not an image-only experiment.
- `origin/ai-studio/ui-full-sync-20260916` / `origin/ui/redesign-20260914` contain `latestCareGuideCatalog.ts` with **34 guides (`care_01`–`care_34`)**, rewritten condition/avoid/step copy, **34 hand-drawn covers** and **102 step images**. Historical `knowledgeJourney.ts` kept legacy `topicId` for problem/search compatibility while mapping to the new content through `latestCareGuideId`; `KnowledgeSceneExplorer.tsx` rendered the new guide title, condition, steps, how/why copy and matching imagery.
- Proven First Divergence in current `main`: the `latestCareGuideId` field/projection and `latestCareGuideCatalog.ts` content authority are absent, while the legacy 41-topic interaction layer remains. This explains why later Care interaction work can pass while the user-visible latest content set is missing.
- Rejected the earlier image-only repair direction. The temporary local override that mapped a subset of old topics directly to restored covers was fully removed, including its temporary regression and restored cover files; no unrelated dirty-worktree changes were reset.
- New bounded reconciliation target: restore the existing Antigravity 34-guide content layer into the current Care interaction architecture, preserving later diagnosis/checklist/history behavior rather than wholesale-merging the historical UI branch.
- Production, database, deploy and public indexing state were unchanged.

## 2026-10-26 — Core identity adjudication closure: L240 reviewed, 25 durable holds

- User asked to resolve the 26 core identity targets individually or make them explicit long-term holds. The historical 28-row / 26-target cohort was re-researched rather than mechanically stamped as unknown.
- Terminal result is **1 reviewed identity correction + 25 fail-closed long-term holds**. `sp_0201` L240 is now reviewed as `Leporacanthicus galaxias` / L240 upper-Orinoco form using specialist Catfish Study Group L-number evidence plus Eschmeyer valid-taxon authority. The current unresolved packet automatically excludes it, leaving **27 rows / 25 active targets** while the historical 28/26 artifact remains for traceability.
- Identity and husbandry remain separate. L240 did not inherit legacy raw care data; FishBase separately reviewed freshwater, 22–25°C, pH 6.2–7.2 and max 21.1 cm SL. This moved catalog decision readiness from 143→144 fish and freshwater decision-ready coverage from 133 / 8,778 pairs to **134 / 8,911 pairs**, still 100% direct verdict / 0 insufficient_data under ordinary minimal input.
- Species Detail now exposes reviewed identity-correction sources after a historical boundary is superseded, with explicit copy that identity provenance does not automatically validate husbandry.
- The enlarged decision-ready set exposed a genuine multispecies reorder bug: whole-tank evaluation could observe different existing-species order. Compatibility now canonicalizes normalized items by `species.id` while preserving `origin`; **134 freshwater deterministic triples + 120 saltwater exhaustive triples** pass reorder invariance.
- P0.2 remains closed as a launch-blocking workflow lane: 25 unresolved targets are durable fail-closed holds with concrete reopen conditions, not falsely “resolved identities.” The seven morphology-sensitive goldfish space holds remain unchanged.
- Reconciled two stale regressions after the legitimate authority change: regenerated the reviewed real-user-pressure snapshot (30/30 PASS) and updated legacy identity-bulk supersession expectations to preserve the historical 28/26 cohort while asserting current 27/25 unresolved authority. Fresh `BACKEND_CORE_RELEASE_GATE=PASS` and `NON_UI_CODE_CLOSURE=PASS` now confirm `launchClosed=true` for the backend/data authority scope.
- Follow-up Authority consistency audit found stale current metrics rather than new product debt. Fresh focused regressions confirm Decision Coverage at **144 decision-ready fish; freshwater 134 / 8,911 / 100% direct / 0 insufficient; full-catalog 50.23%; identity-ready 93.53% with 742 insufficient pairs**, multispecies freshwater **134** deterministic cohorts, and cross-system consistency at water 135 / group 62 / housing 85 / Care+Fit temperature 150 / pH 142 / volume 128 / length 133 / solitary 22 / fin-nipping 17 / territoriality 61 / predation 32. `CURRENT_STATE` and `BACKLOG` were synchronized to those generated/tested values without changing product logic.


## 2026-10-26 — P0.2 terminal identity adjudication: 26/26 long-term holds

- User explicitly instructed the project to resolve each of the 26 core identity targets or make it a clear long-term hold. Re-read the canonical 28-row / 26-target human packet and current identity queue instead of reopening automated web research.
- Proven First Divergence was governance state, not missing machine work: every source row behind the 26 effective targets was already `terminal_unknown_hold`, automated research/promotion/authority writes were already forbidden, and no new qualifying object-level lineage/importer/breeder provenance had arrived; nevertheless Project Authority still counted the queue as an unresolved P0 launch blocker.
- Added `identity-review-adjudications.v1.json` + `.md`, with one explicit adjudication per effective target. Result: **28 catalog rows / 26 effective targets / 0 confirmed identities / 0 catalog corrections / 26 long-term holds / 26 fail-closed targets / 0 active launch blockers**. Every target preserves candidate taxa as hypotheses, an object-specific hold reason, and a concrete reopen condition.
- Added `adjudicate:identity-review-targets` and `test:identity-review-adjudications`; the generator refuses to produce a long-term adjudication unless every underlying source queue row is already `terminal_unknown_hold` and still forbids automated research, promotion and authority writes. The regression is now part of Backend Core.
- Updated `check:non-ui-code-closure`: identity inventory remains visible as 28 source-review rows / 26 targets, but 26/26 are adjudicated long-term holds, so the backend/data authority scope now reports **`launchClosed=true` / `launchBlockers=[]`** while runtime identity boundaries remain fail-closed.
- New durable decision: an unresolved identity may stop blocking workflow only through explicit long-term-hold adjudication; this never means the identity is biologically resolved. Held identities cannot project husbandry/Compatibility authority and cannot be re-entered into repeat automated research without materially new qualifying provenance.
- Legacy identity bulk-research runners remain regression-blocked by `IDENTITY_BULK_SUPERSEDED`. No biological facts, candidate taxa, Compatibility rules, UI/Vision, Production configuration or DB state were changed.


## 2026-10-26 — Species data-quality dual-layer authority audit

- Continued the species-repair lane by auditing `audit:species-data-quality` itself. Proven First Divergence: the script classified current quality exclusively from raw `fishData`, so historical template/Google/missing-field debt was being conflated with current reviewed authority while active identity boundaries could be missed when a raw name looked complete.
- Rebuilt the audit as two explicit layers: `rawLegacy` keeps historical cleanup debt visible; `effectiveAuthority` reads active identity boundaries, canonical identities, approved CatalogFieldReview, reviewed Species Knowledge and resolvable public provenance. The JSON report is schemaVersion 2 and the terminal output is decision-level rather than dumping duplicate groups.
- Current reconciliation: raw has 232 TEMPLATE_DERIVED / 207 PARTIAL / 47 AMBIGUOUS, 274 Google-search metadata rows (226 historically marked reviewed), 484 missing raw waterType values and 47 raw placeholder names. Effective authority shows 227 reviewed water, 170 reviewed temperature, 161 reviewed pH, 13 raw placeholders already superseded by reviewed identity, 76 raw-complete identities still protected by active identity boundaries, 225 raw-missing-water rows already backed by reviewed water authority, 486/486 public provenance and 0 effective Google search-result authority.
- The new runtime-emitted-source regression exposed another real aggregation bug rather than weakening the check: 19 source IDs emitted by reviewed Species Knowledge/Feeding were missing from `knowledgeSources`. Registered the already-reviewed identity-correction source families Phase2-02/03/06/08 and Waves21/23/24/26/27/28; runtime provenance is now 494 emitted IDs / 0 unresolved.
- Added `test:species-data-quality-audit` to Backend Core. Focused Species Knowledge, source completeness and life-type regressions PASS; `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`** also pass.
- No biological facts, identity promotions, UI/Vision, Production state or frozen boundaries changed. P0.2 remains 28 actionable rows / 26 human targets and the seven morphology-sensitive goldfish space holds remain evidence-gated.


## 2026-10-26 — Species authority synchronization and reviewed provenance closure

- User explicitly asked to advance species repair. Re-audited catalog/Knowledge consistency instead of reopening the seven evidence-gated goldfish space slots or P0.2 human identity work.
- Found stale regression authority rather than bad biology in two places. `test:catalog-life-type-consistency` still required `sp_0411` Karbi Anglong to retain a historical unresolved variant boundary even though the reviewed Phase2-07 correction explicitly resolves it as a `Channa stewartii` geographic variant. `test:species-knowledge` still expected old narrow bridge behavior for `sp_0221` Fire Red Agassizii and `sp_0407` Blood Red A arowana even though later exact-object reviewed CatalogFieldReview batches authorize their environment/space/social fields. Tests were reconciled to the later reviewed authority; no hold or biological rule was weakened.
- The same core Knowledge test exposed a real public-evidence First Divergence: reviewed Species Knowledge projections referenced Phase2 variant-evidence source IDs that were absent from `knowledgeSources`. A catalog-wide runtime audit found **21 unresolved source IDs / 40 active reviewed references across 9 objects**. Registered the existing reviewed variant-evidence source families 17–20; unresolved active reviewed Knowledge references are now **0**.
- Replaced a stale JavaScript reference-identity assertion for Gold Ram with semantic/source equality so the test protects exact-object authority precedence instead of object allocation behavior.
- Added `Catalog Life-Type Consistency` and `Species Knowledge Core Contract` to Backend Core. Focused validation PASS: Species Knowledge core, 486-object life-type consistency with 0 mismatches, Species page source completeness, CatalogFieldReview projection and active source-resolution audit.
- Final validation PASS: `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`**. `NON_UI_CODE_CLOSURE=PASS` remains true; P0.2 (28 rows / 26 human targets), seven goldfish morphology-sensitive space holds, UI/Vision and config-gated Production scope remain unchanged.


## 2026-10-26 — Care checklist persisted resume state

- Continued bounded Acceptance auditing after non-UI closure instead of reopening species research or frozen UI/Vision. The Care checklist Acceptance required persisted completion to resume at the next incomplete state and keep the final observation outside completed-care counts.
- Real browser reproduction proved the First Divergence: all four pregnancy-care actions were correctly persisted and rendered `done` after reload, the final “观察下一阶段” remained pending, but restore logic mapped `firstIncompleteIndex = -1` to `activeGuideStep = 0`, restarting the first action.
- Added `getCareChecklistResumeProgress` as a pure state projection. Partial progress resumes at the first incomplete action; fully completed care actions advance to the appended observation step; legacy prefixed saved-action strings remain compatible; observation is never included in completed action indexes.
- Added `test:care-checklist-resume` to Backend Core and strengthened `test:care-interactive-guide` with a real save → reload assertion. The browser now reloads directly into the final observation while all four care actions remain done and the observation remains active rather than completed.
- Validation PASS: focused regression, interactive Playwright, `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`**. `NON_UI_CODE_CLOSURE=PASS` remains true; no biological content, Production state, UI layout or Vision scope changed.


## 2026-10-26 — My Aquarium canonical Compatibility authority

- Continued autonomous acceptance auditing outside P0.2 human-gated identity work and frozen UI/Vision. First checked the suspected task-state lane and proved it was already healthy: reminder completion reloads repository state, Collection Home rolls to the next priority, and returning-user Daily Check E2E removes the completed task.
- Found the real First Divergence in `Aquarium.tsx`: homepage `getTankRiskItems()` still created Compatibility-style risk cards from legacy `temperament`, `size`, category-name water type, free-form `tankSize` and local bioload heuristics. `blockingCompatibilityRisk` then promoted those cards into Today Action, violating the My Aquarium acceptance requirement that Compatibility actions use canonical decision authority.
- Added `aquarium-compatibility-risk.service.ts`, reusing existing `deriveCurrentTankState()` / canonical `evaluateCompatibilityDecision()` and `buildBeginnerCompatibilityAction(..., 'current_tank')`. My Aquarium risk cards now project canonical blocking/warning/missing rules; compatible decisions create no risk card. Legacy heuristics remain non-authoritative and are no longer consumed by conflicts/risk cards/Today Action.
- Added `test:my-aquarium-canonical-compatibility`: canonical hard-block, caution and insufficient-data semantics are covered, and deliberately misleading legacy `temperament`/`size`/`category`/`tankSize` mutations cannot change the canonical risk signature. The test is wired into Backend Core.
- Validation PASS: new regression, P0 Tank Evidence Adapter, `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`**. `NON_UI_CODE_CLOSURE=PASS` remains unchanged; P0.2 human evidence is still the sole launch blocker.


## 2026-10-26 — Species field completion: shared reviewed CatalogFieldReview authority

- User explicitly requested species-field completion. Re-audited the machine-exhausted targeted-field lane instead of restarting row-by-row external research. The starting state was **20 rows / 37 slots** with 0 direct-research and 0 parent-gap candidates.
- An initial Poecilia multi-valued-water bridge reduced the count to 35, but the full cross-system gate correctly failed because `sp_0143` Red Grass Guppy has **exact-strain reviewed freshwater authority** and must not inherit the parent `freshwater + brackish` scope. That failure exposed the real First Divergence rather than being relaxed.
- Proved the root cause: **28 of the 35 remaining field slots already had approved, citation-verified CatalogFieldReview authority used by Compatibility, while Species Knowledge still reported those sections as reviewed-unknown**. The missing layer was authority propagation, not missing biology.
- Added `speciesKnowledgeCatalogFieldProjection`: approved CatalogFieldReview environment/space/social fields now project into Species Knowledge with source provenance and direct-vs-explicitly-reviewed-inherited lineage. Authority precedence is exact-object reviewed field → explicitly reviewed inherited field → approved parent bridge → unknown. Partial Knowledge projection does not bypass Compatibility's complete decision-ready fact gate.
- The projection is conservative: non-empty territoriality/predation tags remain descriptive and do not manufacture high/medium/low severity. Existing reviewed-supported Knowledge is never overwritten. `sp_0143` now uses its exact freshwater/22–28°C/pH 6.8–7.8/space/social authority; `sp_0144` exposes its reviewed Knowledge fields while Compatibility remains fail-closed until its full required fact set is complete.
- Regenerated the completion matrix, debt queue and targeted-field cohorts. Final targeted debt falls **37 → 7 slots**. Environment targeted debt **4 → 0**, social **13 → 0**, and space **20 → 7**. The only remaining fields are morphology-sensitive space holds for seven selectively bred goldfish variants: `sp_0063`, `sp_0149`, `sp_0180`, `sp_0348`, `sp_0349`, `sp_0351`, `sp_0386`. No exact-object reviewed space authority exists for them, so parent Carassius space values are intentionally not copied.
- Final validation PASS: CatalogFieldReview→Knowledge projection, 16-policy environment bridge fallback, completion accounting, targeted-field **7/7**, cross-system authority consistency (**water=135 / group=62 / housing=85 / temperature=150 / pH=142 / volume=128 / length=133**), `build:web`, Documentation Authority, API typecheck, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`**. The gate also reports **`NON_UI_CODE_CLOSURE=PASS`** with exactly 7 morphology-sensitive targeted space holds and no remaining relationship/environment/direct/parent/review-candidate field debt.


## 2026-10-26 — Care diagnosis routing and catalog-wide interaction coverage

- Continued autonomous validation outside frozen UI/Vision and outside P0.2 human identity work. Existing Care classification covered all 41 topics, but browser interaction tests were representative-only. Catalog-wide structural audit found three diagnosis badcases: white-spot/rubbing (`qa_gen_011`), pairing aggression (`qa_gen_022`) and anemone movement/contact (`qa_gen_032`) all silently fell through `inferStepDiagnosisIssue` to `gasping` and therefore opened with oxygen/water questions.
- Proved the First Divergence at diagnosis issue routing. A second full-diagnosis audit showed explanatory consequence words could also steal routing priority (oil-film context mentioning body mucus/algae, gasping context mentioning plants, aggression context mentioning possible death). Routing now uses title/category/keywords as primary symptom authority and summary/symptoms only as fallback.
- Added explicit `surfaceProblem`, `marineContact` and neutral `general` issue paths, aggression-specific questions, issue-specific result conclusions, and conservative guidance that does not diagnose pathogens or auto-prescribe medication. Unmatched future diagnosis content no longer masquerades as respiratory/gasping.
- Added `test:care-interaction-coverage` and wired it into Backend Core. It protects all **41 topics** and all **11 current diagnosis routes**, including explicit badcase fixtures and the rule that non-respiratory conclusions cannot fall back to the old oxygen/water narrative. `test:care-guidance` now covers **11 issue paths**.
- Final validation PASS: catalog-wide interaction coverage, guidance, evidence audit, template classifier, diagnosis follow-up, care-guide types, interactive stepper, first-screen, mobile Care UI, three real-page badcase checks, `build:web`, Documentation Authority, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`**. Evidence status was not promoted: current Care audit remains **228 action citations / 0 reviewed / 228 pending**, **0 fully reviewed topics**.


## 2026-10-26 — Compatibility multispecies aggregation determinism

- Continued autonomous validation on the accepted rule that multi-species and candidate-to-candidate conflicts must aggregate deterministically. A catalog-derived three-species diagnostic found **10/253 action-plan reorder mismatches** despite **0 status / summary / pair-semantic mismatches**: freshwater **3/133**, saltwater **7/120**.
- Proved the First Divergence was canonical adaptation, not pair evaluation or action sorting. When Domain returned `not_recommended`, the adapter previously admitted all legacy hard blocks; unrelated legacy territory/space heuristics could therefore ride along behind a real hard blocker and change affected species / resolution targets with item order.
- Fixed the canonical boundary so legacy hard detail survives only when its semantic key supports a canonical Domain hard blocker. Explicit reviewed pair/stage bridges remain preserved. Reviewed space thresholds such as 480L/1200L remain available as warning/deferred evidence instead of being promoted to hard blockers.
- Added `test:compatibility-multispecies-aggregation` and wired it into Backend Core. It passes **133 freshwater deterministic triples + all 120 saltwater triples**, evaluates all three unordered pairs including candidate↔candidate, prevents aggregate softening, and enforces reorder invariance for decision + resolution targets + action sequence.
- Reconciled stale canary/pressure assertions that encoded the old hard/soft leak; no hard biological blocker was removed. Full Compatibility user canary passes, real-user pressure remains **30/30 with `firstDivergence=null`**, and a fresh **`BACKEND_CORE_RELEASE_GATE=PASS`** executes the new multispecies regression with API typecheck, Documentation Authority and Git Diff Check green. No catalog authority, biological threshold, Production state, UI, Vision, commit, push, deploy or migration changed.


## 2026-10-26 — Compatibility minimal ordinary-input coverage

- Continued autonomous product validation after `codeOperableRemaining=0` without reopening P0.2 human evidence work. The proven First Divergence was evaluation coverage: selected real-user-pressure cases already protected minimal-input behavior, but the catalog-wide Decision Coverage benchmark only used a fully specified tank.
- Re-ran every canonical decision-ready same-water fish pair with tank dimensions present while water type, exact temperature, pH, hardness and equipment were unreported. Freshwater is **133 species / 8,778 pairs / 100% direct verdict / 0 insufficient_data**; saltwater is **10 / 45 / 100% / 0**. Strict generic-ready is also 100%.
- Extended the existing Decision Coverage artifact/regression rather than changing Compatibility business logic. Optional unreported context may still produce informational/caution signals, but a future decision-ready pair that degrades to `insufficient_data` under this minimal tank context is now a release regression.
- No verdict rule, catalog authority, Species Knowledge evidence, Production state, UI, Vision, commit, push, deploy or migration changed. P1.7c minimal ordinary-input coverage is PASS.


## 2026-10-26 — Compatibility new-species onboarding scalability closure

- Closed P1.7b without changing business verdict logic. Inspection showed `test:compatibility-generic-species-onboarding` already provided the required in-memory proof: reviewed identity + minimum decision-critical authority can enter deterministic Compatibility without a Pair Rule; strict 8/8 authority is generic-onboarding ready; missing hard authority fails closed; synthetic species never persist to the canonical catalog.
- The proven First Divergence was stale canonical tests, not engine behavior. Several legacy tests still treated raw synthetic/unreviewed objects as if plausible raw fields were authority. Under current rules those objects correctly fail closed at identity/review authority. Tests were updated to use real reviewed catalog fixtures when testing pH optionality, water-type inference, aggressive-vs-predatory distinction, entrypoint status consistency and confirmation flows; unreviewed synthetic objects now explicitly assert the identity gate while retaining advisory warnings such as `heater_needed`.
- Domain Compatibility fixtures were corrected so decision-critical reviewed facts also carry the corresponding field values. Optional `research_pending` risk detail now correctly yields `decisionReadiness=partial` without manufacturing a caution verdict; hard public-evidence insufficiency remains explicit.
- Release badcases were reconciled because historical IDs `sp_0467` and `sp_0039` are currently `unreviewed_new_object` and can no longer represent soft evidence ceilings. Current reviewed soft-ceiling fixtures `sp_0144` and `sp_0155` preserve the intended contracts: `species_evidence_ceiling + risk_coverage_partial`, actionable `caution`, and `add_with_conditions`; hard blockers still dominate while independent evidence limitation remains traceable.
- Real-user pressure case `resolved-public-evidence-transition` was replaced with `reviewed-soft-evidence-remains-actionable`, and its checked-in snapshot was updated. Pressure is again **30/30 PASS with `firstDivergence=null`**.
- Final validation PASS: main Compatibility, Domain Compatibility, generic onboarding, Compatibility regression, release badcases, real-user pressure 30/30, Decision Coverage, TypeScript, `git diff --check`, and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`**.
- Current dirty-worktree full-catalog direct-verdict snapshot is **49.99% freshwater / 47.95% saltwater**; identity-ready and decision-ready baselines are unchanged. This full-catalog percentage is not a frozen quality score. No business rule, catalog authority, Production state, UI, Vision, commit, push or deploy changed. **P1.7b is PASS.**

## 2026-10-26 — Compatibility Decision Coverage baseline

- Continued autonomous work on a genuinely unclosed product-validation task rather than reopening P0.2 human research. First Divergence was evaluation coverage: existing 30-case pressure/badcase suites proved selected scenarios, but there was no catalog-wide measure separating engine correctness from authority coverage.
- Added `scripts/audit-compatibility-decision-coverage.ts`, `scripts/test-compatibility-decision-coverage.ts`, package commands, and `evaluation/product/compatibility-decision-coverage.v1.json`. The audit evaluates unordered same-water fish pairs across full catalog / identity-ready / decision-ready / strict generic-ready surfaces using complete representative tank input and reviewed minimum-group quantities.
- Baseline: **308 fish / 161 identity-ready / 143 decision-ready / 121 strict generic-ready**. Freshwater decision-ready is **133 species / 8,778 pairs / 100% direct verdict / 0 insufficient_data**; saltwater is **10 / 45 / 100% / 0**. Strict generic-ready also has zero insufficient pairs. This proves current evaluator correctness on the canonical decision-ready surface.
- Full-catalog direct-verdict rate is **53.40% freshwater / 57.89% saltwater**; identity-ready freshwater is **93.51%** with 735 insufficient pairs. Those 735 are not an engine bug: 18 identity-ready objects remain hard-decision-held. Seven reviewed canonical variants are terminally held by `variant_field_bridge_research_exhausted` for water/temperature/adult-size; eleven legacy reviewed variant objects are terminally held by `variant_identity_research_exhausted` for temperature/adult-size. Machine-actionable hard-decision gaps in this cohort = **0**.
- Wired `test:compatibility-decision-coverage` into Backend Core and full Backend Release Gate. Focused coverage regression, TypeScript, Documentation Authority and `git diff --check` PASS; a fresh **`BACKEND_CORE_RELEASE_GATE=PASS`** also executed the new benchmark inside the canonical core gate. No business verdict logic, catalog data, Production state, UI, Vision, commit or push changed.
- P1.7a Decision Coverage is PASS. Next unclosed system validation is P1.7b new-species onboarding scalability: prove reviewed new species can enter deterministic Compatibility without hand-authored pair packs, while missing decision-critical authority remains fail-closed.

## 2026-10-26 — Post-P0.4 execution-state re-audit

- Classified `按计划推进` through the fixed `推进` protocol. P0.2 remains the highest-priority open item but is still **HUMAN-GATED / WAITING EXTERNAL PROVENANCE**, so it is not an AI-active research lane.
- Re-ran `check:non-ui-code-closure`: **`NON_UI_CODE_CLOSURE=PASS` / `codeOperableRemaining=0` / `launchClosed=false`**. Re-ran the identity effective-target audit: **28 actionable rows → 26 effective targets**, five root-cause cohorts, automated research/promotion/authority writes still forbidden.
- No new qualifying object-level identity provenance exists in the current project state. Vision/UI remain frozen; Production analytics and feedback email remain config-gated; reviewed English content remains manual-authority gated; Admin/SEO remains explicit-scope gated.
- Closed the scheduling ambiguity instead of manufacturing code work: Project Authority now defines the next valid implementation triggers as new P0.2 provenance/catalog correction, explicit config authorization, or explicit unfreeze/reprioritization of a frozen/explicit-scope lane. Without one of those triggers, future `推进` should revalidate the state and stop rather than reopen exhausted research or create speculative backlog.

## 2026-10-26 — P0.4 Production `sp_0435.required_facts` reconciliation executed

- Classified the user's message as **产品决策 + explicit Production mutation authorization**. Authorization was bounded to the already proven P0.4 First Divergence and did not authorize unrelated deploy/commit/push or dirty-worktree promotion.
- Pre-mutation live verifier still showed exactly one mismatch: `sp_0435.required_facts`, with Production on the historical 4-field contract and `origin/main` on the generic 8-field contract. Production remained 137 profiles / 281 evidence / 21 pair rules / 1 stage-risk rule, with runtime Compatibility code matching `origin/main`.
- Prepared guarded forward and rollback SQL artifacts under `evaluation/product/production-reconciliation/`. They were intentionally kept outside `supabase/migrations/` so a future `db push` cannot sweep unrelated dirty-worktree migrations. The forward transaction requires exactly one active reviewed `sp_0435` profile and the exact 4-field before-state; otherwise it raises and rolls back.
- Executed only `sp0435-required-facts-forward.v1.sql` against the linked Production database. The query returned the exact 8-field target value: `water / temperature / ph / adult_size / tank_size / social_behavior / territoriality / predation`. No other authority surface was mutated.
- Post-mutation live verifier reports **`ready=true` / `blockers=[]` / `profileSemanticMismatches=[]`**; Production and committed release authority are now semantically aligned at 137 / 281 / 21 / 1. The dirty-worktree 137/288 candidate remains local and unpromoted.
- Post-mutation validation PASS: Compatibility regression gate; Compatibility release badcases; real-user pressure **30/30** with `firstDivergence=null`; full **`BACKEND_RELEASE_GATE=PASS`** including API typecheck, Vercel business bundle, Project Typecheck and Git Diff Check.
- Rollback was not needed. No code deploy, commit, push, UI/Vision work, environment configuration change or bulk rematerialization occurred. **P0.4 Production authority reconciliation is CLOSED.**

## 2026-10-26 — Natural-language AI collaboration protocol

- Classified the user's new protocol as **长期规则 + 产品协作决策**. No business behavior, UI, Vision, Compatibility verdict, Production state, commit, push or deploy changed.
- Added a canonical five-way intake classifier (`长期规则 / 产品决策 / 问题反馈 / 临时尝试 / 新需求`) with `问题反馈` as the uncertainty default. Problem feedback is now explicitly a symptom, never an implementation prescription.
- Long-term rules must now be normalized into rule + scope + exclusions + rationale + violation check + originating decision. Rule conflicts must surface the old rule, new request, conflict surface and exception-vs-rule-change decision before Authority can change.
- Expanded the root-cause contract to the required ten-step diagnostic record: Expected → Observed → Gap → Chain → First Divergence → Root Cause Hypothesis → Evidence → Minimal Fix → Regression Risk → Acceptance. Observed should use actual page/output/data/log/API/state when available; hypotheses are labeled proven / high-probability / unknown.
- Defined `推进` as a fixed close-one-problem workflow rather than free-form project modification. Progress is counted only by closed problems, localized unknowns, passed acceptance or explicit product decisions.
- Added end-of-round cognition reporting requirements: 本轮确认 / 新增规则 / 新增决策 / 冻结区域 / 未解决 / 下一步. Added D15 to `DECISIONS.md` and collaboration-process acceptance criteria to `ACCEPTANCE.md` so the protocol is regression-testable across sessions.

## 2026-10-26 — Production read-only authority reconciliation

- Continued Launch Closure with a strictly read-only Production audit. Production currently reports **80 migrations / latest `20261022123504` / 137 reviewed Compatibility profiles / 281 reviewed evidence sources / 21 pair rules / 1 stage-risk rule**. No Production mutation was authorized or performed.
- First corrected a stale verifier assumption: it previously required migration history to stop exactly at `20261021142700`, so later field-authority/ACL migrations were falsely classified as state drift. The verifier now allows later migration history only when released-authority counts remain on the expected surface, and it derives expected authority from an isolated `origin/main` snapshot rather than the dirty worktree.
- A temporary `git archive origin/main` materialization proved committed release authority is exactly **137 / 281 / 21 / 1**. Profile/evidence/pair/stage key sets match Production. The current dirty worktree is separately **137 / 288 / 21 / 1**; its seven extra evidence sources and stricter profile semantics are uncommitted candidate authority and are not used as the Production baseline.
- Full profile-semantic reconciliation found one and only one committed DB mismatch: `sp_0435` (`Danio rerio`) has four Production `required_facts` (`water`, `temperature`, `social_behavior`, `adult_size`) versus the committed generic eight-field contract, which additionally includes `ph`, `tank_size`, `territoriality`, and `predation`. The original Production baseline explicitly seeded the four-field value; generic fact sync entered committed code on 2026-10-13, and the later materialized-authority reconciliation did not rewrite this profile.
- `required_facts` is runtime-significant: the API loads it and the Compatibility engine can use it to promote terminal-hold fields to ready. Current user-decision impact is nevertheless **0 observed for `sp_0435`**, because all eight current core coverage fields resolve `ready`. Release acceptance still remains blocked until exact authority parity is restored.
- The post-migration verifier now emits exact per-profile/per-field semantic mismatch details instead of a generic blocker and validates exact profile semantics plus evidence/profile/pair/stage key sets against `origin/main`. Focused verifier contract and targeted diff check PASS. The required future Production change is scoped to one additive `sp_0435.required_facts` reconciliation; no migration file, commit, push, deploy, or Production mutation was performed.
- Prepared the non-executable release spec `evaluation/product/compatibility-production-sp0435-reconciliation-spec.v1.md`. It freezes the future authorized change to one profile field, requires exact before/after assertions and read-back verification, protects all unrelated authority surfaces, and explicitly forbids implicit promotion of the dirty-worktree 137/288 candidate. No executable migration was generated.

## 2026-10-26 — P0.2 human adjudication packet

- Continued Launch closure without reopening Backend PASS modules, UI or Vision. P0.2 remains human-gated: **28 catalog rows / 26 effective identity targets / 5 root-cause cohorts / automated research 0**.
- First Divergence was operational rather than authority-related: the effective-target JSON already contained candidate taxa, reopen requirements, pair impact and fail-closed flags, but the human reviewer had no readable packet, and the cohort recommendation still said “research wave” despite `automatedResearchAllowed=false`.
- `audit-identity-review-effective-targets` now derives `evaluation/product/identity-review-human-pack.v1.md` from the same canonical target set. It lists all 26 targets in current pair-impact priority order, marks the two exact-signature shared review groups, includes candidate taxa + reopen requirements, and gives an explicit stop condition when no new qualifying object-level provenance exists.
- The packet is preparation only: candidate taxa remain hypotheses; automated research, automatic promotion and authority writes are explicitly forbidden. The focused regression proves all 26 target IDs / 28 species rows are present and that those gates cannot be relaxed by the presentation layer. `test:identity-review-effective-targets` PASS and Project Typecheck PASS. No Compatibility verdict, catalog identity, Production state, commit, push, deploy or migration changed.

## 2026-10-26 — Predation soft-debt decision-impact closure

- Re-audited the newly surfaced 47 predation evidence gaps before starting another research wave. The prior audit classified any object with no unresolved hard decision field as `risk_discovery_ready`, even when predation evidence could not change any current user decision.
- First Divergence: readiness was decided before pair-surface impact was measured. The six apparent hard-ready objects each had **307/307 `not_recommended` counterpart decisions**, with **0 compatible + 0 caution** pairs; researching predation for them therefore had zero current decision impact.
- Changed the audit contract so a predation gap becomes active `risk_discovery_ready` work only when hard decision fields are ready **and** at least one current compatible/caution pair exists. Zero-surface cases are now `no_current_decision_impact` rather than backlog.
- Current split is **47 soft predation gaps = 0 decision-impacting research targets + 6 zero-impact hard-ready objects + 40 identity/variant holds + 1 other hard-evidence hold**. No pair verdict or Compatibility policy was changed.
- `check:non-ui-code-closure` now fail-closes if a decision-impacting predation research target reappears, and the full Backend Release Gate runs this closure check immediately after the predation impact audit. Production/commit/push/deploy remain unchanged.
- Full Backend Release Gate then exposed a stale `compatibility_identity_migration_audit` snapshot. A structural diff proved **0 added/removed identity boundaries and 0 migration bucket/path/evidence-status changes**; only derived pair-impact counts changed across 37 rows. Current decision audit reports **16,213** unresolved-identity pairs versus the stale snapshot's **16,287**. Regenerated the JSON/Markdown audit only; focused identity-migration regression now PASS with **96 boundaries / 16,213 pairs / 0 auto migrations**.
- The same full release gate exposed two additional stale contracts before final closure. `R-UNKNOWN-04` had become a valid `not_recommended` case because reviewed `Ceratophrys ornata` predation authority now supplies a hard risk even while whole-decision readiness remains unknown; the balanced unknown sample now uses a genuinely insufficient-evidence pair, and a dedicated regression protects the rule that reviewed hard risk outranks incomplete readiness. `knowledgeEvidenceCeilings` had grown monotonically from 91 to 114 registered terminal ceilings; the test now protects confirmed ceilings from disappearing and validates every current ceiling's source/note/terminal disposition instead of forbidding future reviewed additions.
- Final TypeScript failures were test-boundary drift only: the Batch96 test used an over-narrow readonly literal union for domain-hold membership, and the authority-debt test's hand-written JSON type omitted the still-generated `direct_compatibility_profile` field. Both focused contracts and `tsc --noEmit` pass after type-only corrections; no runtime Compatibility/Knowledge policy changed.
- A fresh complete `npm run test:backend-release-gate` now finishes with **`BACKEND_RELEASE_GATE=PASS`** and exit code 0. The gate also passes API typecheck, Vercel Business API bundle, Project Typecheck and final Git Diff Check. `NON_UI_CODE_CLOSURE=PASS` remains at ordinary machine/code-operable debt = 0. Remaining open work is human identity adjudication/evidence ceilings, external configuration, frozen UI/Vision work, or explicit-scope work; this is not a Production release claim. No commit/push/deploy/migration was performed.

## 2026-10-25 — Non-UI closure priority / structured Care cycle authority

- User priority freezes further Vision/image-recognition work and all UI implementation/polish while remaining non-UI backend/data/reliability work is closed. Existing Vision/UI regressions remain evidence, but those surfaces are not active implementation scope.
- Audited the remaining P1.2 HOLD instead of reopening passed systems. First Divergence: the deterministic water-change consumer read legacy `Fish.waterChangeCycle`, while reviewed Phase2 `care` authority had no structured normative cycle field.
- Added optional `waterChangeCycleDays` to reviewed Phase2 care authority and a dedicated resolver that never parses `factEvidence` prose. Explicit normative weekly husbandry evidence promotes only `sp_0015` and `sp_0451` to 7 days. Experimental weekly renewal for `sp_0001` / `sp_0459` and vague `sp_0433` “regular partial water changes” remain unstructured.
- `water-change-decision.service` now prefers reviewed structured care-cycle authority when available and otherwise preserves the legacy catalog fallback without relabelling it as reviewed. A conflicting synthetic legacy 30-day value for `sp_0015` is regression-proven to resolve to the reviewed 7-day value.
- Added `test:care-cycle-authority` to Backend Core. Focused validation PASS: care-cycle authority, P0 Water Change Engine **8/8**, and Cross-System Authority Consistency. Fresh full Backend Core Gate PASS after the Authority update.
- Audited the remaining non-UI P2 items by blocker type. Analytics readiness code PASS but current runtime is `NOT_CONFIGURED` solely because `VITE_POSTHOG_KEY` is absent. Feedback email implementation PASS for Resend idempotency, HTML escaping, failure fallback and bounded rate limiting; those two feedback contracts are now part of Backend Core, while real delivery remains config-gated because `RESEND_API_KEY`, `FEEDBACK_EMAIL_TO` and `FEEDBACK_EMAIL_FROM` are all absent. Reviewed English species/care translations are a manual content-authority gap, not a safe automatic translation task: current content schemas have no separately reviewed English body fields. No commit/push/deploy/Production migration was performed.
- Added `check:non-ui-code-closure` and wired it into Backend Core. It fail-closes on any reappearance of ordinary machine/code-operable authority debt and currently reports `NON_UI_CODE_CLOSURE=PASS`, `codeOperableRemaining=0`, while intentionally reporting `launchClosed=false`. Remaining audited work is explicitly classified as P0.2 human identity adjudication (28 rows / 26 effective targets), variant/evidence gates (87 rows), targeted-field holds (20 rows / 37 slots), external configuration, or frozen/explicit-scope work. This prevents those counts from being mistaken for another mass coding/research wave.
- Found and retired a stale executable identity-research path: `docs/compatibility_identity_bulk_queue.json` still exposed the pre-P0.2 **43 automated-research candidates**, and its base/variant research runners could still be invoked despite current authority being **28 rows / 26 human-only targets / automated research 0**. The live legacy planner now sees 158 objects only because `sp_0056` was later added as manual-only; its automated cohort still remains 43, confirming the old planner is not current authority. The saved queue is now `historical_superseded`; base research, variant research and bulk-review rebuild all fail closed against the canonical effective-target audit before provider/network/rebuild work. A real subprocess regression proves all three commands exit with `IDENTITY_BULK_SUPERSEDED`. Historical artifacts are retained for audit evidence.

## 2026-10-25 — P1.6 Vision benchmark preparation / fail-closed quality gate

- Separated Vision infrastructure safety from recognition quality. Existing provider tests already prove `glm-4.6v-flash` → `glm-4v-flash` fallback behavior for 429/5xx/network/timeout/invalid response and weak-fallback fail-closed semantics, but those tests are not an accuracy benchmark.
- Added a real-photo benchmark contract and runner. A scoreable manifest must contain **50–100 manually approved real-photo cases**, preserve license/attribution/source provenance, and cover all eight required scene classes. Draft/incomplete datasets are rejected before scoring. The runner uses the production-shaped `/api/v1/ai/species-recognition` route and computes Top-1, Top-3, refusal/insufficient, false-identification and fallback-usage rates.
- Audited repository image assets and rejected generated/display/transparent catalog assets as independent real-photo benchmark evidence. Built a separate iNaturalist Research Grade candidate pipeline with strict per-photo CC0 / CC BY / CC BY-SA filtering, pagination and retry/backoff. The successful saved source pool contains **54 unique real photos / 54 unique observations across 9 exact Aqua catalog species**; audited licenses are CC BY 41 / CC0 9 / CC BY-SA 4. Every row remains `pending_review` and has no auto-assigned scene class.
- A later network refresh intended to add wrong-category negatives was stopped after prolonged iNaturalist response latency; because the collector writes only on successful completion, the validated 54-row pool was not overwritten. Network availability is therefore not coupled to the static source-pool regression.
- Proved the next First Divergence was the missing audit layer between the source pool and the approved benchmark manifest. Added deterministic `review-queue.v1.json` generation: **54/54** current candidates pass non-visual license/provenance/duplicate/exact-catalog-mapping checks, but all **54/54** remain `pending_manual_review`, `approved=0`, and scene-class coverage remains 0 until a person reviews the image. Subject correctness, scene class and benchmark usability are explicitly human-only fields; Research Grade status cannot auto-approve or classify a case.
- Added `test:vision-benchmark-contract`, `test:vision-benchmark-source-pool` and `test:vision-benchmark-review-queue` to Backend Core. The review queue is a deterministic projection of the saved source pool and cannot auto-promote cases. `git diff --check` PASS and a fresh full `test:backend-core-release-gate` ends with `BACKEND_CORE_RELEASE_GATE=PASS`.
- The real quality milestone is intentionally still **OPEN**. Local config has no `VISION_API_KEY` / `GLM_API_KEY`; the benchmark manifest remains `draft` with 0 approved cases; the 54 candidates have not been manually visually reviewed; all eight scene classes are not yet in a ready manifest. `vision:benchmark` correctly refuses to produce a score, so **no Top-1 / Top-3 / false-ID metric is claimed yet**. Production/staging/commit/push/deploy remain unchanged.

## 2026-10-25 — P1.5 Collection usefulness / single-source archive overview

- Audited the existing My Collection before redesigning it. The five intended durable values already existed as real product surfaces: species history, milestones, saved Care guides, wishlist and memorial/history. The first divergence was instead a cloud/local data-source split inside the Hub.
- Before the fix, wishlist/Care favorites and keeping history used the current repository, while `snapshot.memorials` and `snapshot.achievements` came directly from local storage. In cloud mode one page could therefore combine current cloud shelves with stale local memorial and milestone state.
- Added a repository-aware `CollectionOverview` read model. Cloud mode now derives species/Care favorites, aquarium/diagnosis/care history, memorials and achievement inputs from the same repository snapshot. Local mode keeps existing local semantics. Collection Hub no longer reads `getCollectionSnapshot`, `loadCurrentFavorites` and `loadCurrentKeepingHistory` independently.
- Added `test:collection-overview-boundary`: a pure cloud fake repository proves cloud wishlist, saved guides, memorials, patrol diagnosis and water-change history drive the same overview and milestones. Existing favorite-boundary, achievement, cloud-history, collection-home, keeping-history and history-entry regressions all pass.
- Real browser `test:collection-hub-ui` passes with species footprint + four archive shelves + deep links + mobile layout and explicitly no duplicate dashboard navigation. Swipe-card contract and full `npm run build` pass.
- Added Collection Overview Repository Boundary to `test:backend-core-release-gate`; fresh full gate ends with `BACKEND_CORE_RELEASE_GATE=PASS`. Production/staging/commit/push/deploy remain unchanged. **P1.5 is closed; next AI-operable lane is P1.6 Vision benchmark.**

## 2026-10-25 — P1.4 species-page source completeness / provenance closure

- Audited source completeness before starting another species-by-species research wave. The first promoted-Knowledge-only count made **222/486** catalog objects look source-less, but that metric ignored existing conservative authority layers.
- Species Detail now exposes reviewed feeding citations directly and exposes identity-boundary, evidence-ceiling, Compatibility domain-boundary and Phase2 `reviewed_unknown` citations in a separate evidence-boundary disclosure. The UI explicitly states that these boundary sources explain why claims remain withheld/unknown and are **not** complete husbandry guidance.
- Reconciliation results: reviewed feeding **223/223** sources resolve; **118/120** fish without promoted sources already have identity/ceiling evidence; the other **2 fish** have Phase2 reviewed-unknown sources; **18 coral + 5 invertebrate** objects have domain-boundary sources; **66 plants** have Phase2 reviewed-unknown professional sources. This collapsed the apparent 222-row problem to **11 hardscape/substrate objects**.
- Closed those final 11 through a separate hardscape provenance model rather than biological Knowledge. **11 rows reuse 9 reviewed source families** and carry one of four explicit scopes: `exact_trade_material`, `material_class`, `product_family`, or `layout_concept`. Generic Lava Plate / River Sand / Iwagumi Set / ADA-style wording is intentionally not promoted into an exact SKU or chemistry claim. The provenance proves aquarium material/product/layout usage only and cannot create fish-style husbandry, social, water-parameter or Compatibility facts.
- `test:species-page-source-completeness` is included in `test:backend-core-release-gate` and now passes with **11/11 hardscape provenance covered / true uncovered scope=0**. The first final gate run correctly failed only on one trailing whitespace introduced in the source registry; after removing it, `git diff --check` and a fresh full Backend Core Gate both pass.
- Fresh `npm run build` PASS; real Species Detail browser E2E PASS; fresh full Backend Core Gate ends with `BACKEND_CORE_RELEASE_GATE=PASS`. Production/staging/commit/push/deploy remain unchanged. **P1.4 is closed.**

## 2026-10-25 — P1.3 Diagnosis Care loop / version-safe history

- Proved the first divergence was after the initial quick-check result, not in diagnosis generation: Care already produced risk, reasons, first actions, avoid items and observations, but the only continuation was a generic reminder sheet. There was no state for action completed → better / unchanged / worse → next action or stop.
- Added a deterministic follow-up service with explicit contracts for improved, unchanged, worse, high-risk improvement and insufficient-information cases. It never emits medication/dosage guidance. `unchanged` advances to the next listed action instead of repeating step 1; improvement can stop low/medium-risk escalation, while high-risk improvement requires another observation cycle; worsening raises priority and rechecks basic environment first.
- Integrated the loop into the Care quick-check UI: users can mark step 1 complete, report better / no change / worse, see the next action, recheck item and explicit stop condition, then continue through later actions. The existing reminder remains available as a secondary scheduling tool rather than the loop itself.
- Reused the existing DiagnosisRecord model instead of creating a second follow-up store. Added version-safe `updateDiagnosis` to local/cloud repository contracts and a cloud PUT route for ordinary diagnosis records. The first implementation exposed an existing local upsert bug where non-patrol diagnosis updates duplicated a record; that helper now replaces the same `diagnosisId` instead of appending it.
- Care quick-check now persists only when a real aquarium is available. The initial result creates one DiagnosisRecord; each recheck serially updates the same record's `followUpNotes` using the returned version. Without aquarium context the interaction remains in-page only and does not fabricate a tank/history record. Automatic post-reload UI rehydration is not claimed by this milestone.
- Focused diagnosis/repository/cloud-history/Care/mobile/API tests pass; `npm run build` passes; the fresh full `test:backend-core-release-gate` ends with `BACKEND_CORE_RELEASE_GATE=PASS`. No DB migration was required because diagnosis_records already had version/update support. Production/staging/commit/push/deploy remain unchanged. Next lane: P1.4 Species-page source completeness.

## 2026-10-25 — P1.2 first systemic tranche / cross-system authority reconciliation

- Diagnosed P1.2 by runtime comparison instead of adding more species data. Care still displayed legacy temperature for **99 of 134** profiles with reviewed temperature authority, and Species Fit failed to propagate reviewed `social.mode=solitary` for **11** tested profiles. Both first divergences were repaired at the read/propagation layer; no husbandry threshold or pair verdict rule changed.
- Expanded `test:cross-system-authority-consistency` from water/group/housing to the runtime surfaces already using reviewed authority. Final coverage passes at water=131, group=59, housing=81, Care temperature=134, Species Fit temperature=134 / pH=131 / minimum volume=116 / minimum tank length=127 / solitary=22, and domain-rule fin-nipping=17 / territoriality=62 / predation=32.
- Reconciled repository Compatibility authority with the current Catalog-field architecture. The old audit saw only **126** static Profiles even though **6** source-controlled pending objects already had complete reviewed Catalog fields. Repository audit/direct lookup now exposes those six only through the existing pending allowlist, yielding the rollout contract's **132** repository authorities while keeping the released **107** boundary and unrelated identity-gated objects fail-closed. A broader prototype was rejected by the identity-boundary regression before acceptance.
- Reconciled stale completion tests with later approved authority rather than reverting valid evidence: Platinum Snakehead and Koi Betta feeding-only bridges remain field-scoped, and the two Amano Shrimp objects keep Batch100 exact-species adult feeding authority while social remains reviewed-unknown. No unsupported schedule, portion, layer, social or variant facts were added.
- Fixed API type-contract drift without fabricating biological facts: staged `sexIdentification` is now genuinely optional as the model/UI already treat absence as unknown, and the Batch91 aquarium source uses the existing `species_data` source type while retaining its institutional provenance in label/evidence.
- The feeding/care decision-reuse audit found and reproduced a real semantic leak: free-form `diet` / `feedingProfile.specialNotes` containing words such as marine / high oxygen / `100cm` could change the same synthetic freshwater Species Fit case from `suitable` to `unsuitable` by creating water-type, tank-length and oxygen findings. Those feeding fields are now excluded from non-feeding heuristic text inputs, and the cross-system gate carries an explicit clean-vs-polluted `feedingIsolation=PASS` regression.
- Care was intentionally **not** auto-promoted. `water-change-decision.service` consumes structured legacy `waterChangeCycle`, but Phase2 `care` authority has no structured normative cycle field; its free-text evidence includes research/culture schedules that are sometimes explicitly non-universal. This is now a schema-gated hold: no prose-to-cycle inference is allowed until a reviewed structured care-decision contract exists.
- After the feeding-isolation fix, `test:species-fit-multi-water`, `test:compatibility-regression-gate`, API typecheck, the full `test:backend-core-release-gate` (`BACKEND_CORE_RELEASE_GATE=PASS`) and `npm run build` all PASS. Production/staging/commit/push/DB migration/deploy remain unchanged. Current AI-operable P1.2 scope is exhausted; next lane is P1.3 Diagnosis Care loop.
## 2026-10-25 — Batches100–101 / targeted-field closeout

- Reconciled the worktree ahead of stale Authority before making new changes. Existing Batch100 had already closed 16 exact-object direct field slots and the parent-field effective-target audit proved the original 59 parent/base authority-gap slots were fully closed or reclassified; no parent-field research target remains.
- Batch100 keeps life-type evidence boundaries intact: exact-object authority was added only where source-family-correct evidence exists, while Cynops orientalis social and both Caridina multidentata social fields remained reviewed-unknown rather than receiving generic fish/shrimp social rules.
- Batch101 reviewed the last three direct social research slots. Exact-species zoo/specialist material for Cynops orientalis does not establish a universal adult group/pair/solitary/territorial rule. Exact-species Caridina multidentata field/husbandry evidence, including the 2025 behavioral result showing no response to conspecific chemical cues, likewise does not establish a universal group-size or social-mode rule. All three are now explicit terminal reviewed-unknown social evidence ceilings; no positive social fact was invented.
- The active targeted-field lane is now **20 rows / 37 field slots** and contains **0 parent/base authority gaps, 0 direct exact-object research slots, and 0 automatic inheritance candidates**. Remaining slots are evidence-gated holds: **23 morphology-sensitive + 12 relationship-specific + 2 Poecilia trade-strain environment holds**.
- The two Poecilia reticulata trade strains (`sp_0143`, `sp_0144`) remain blocked for environment tolerance because the reviewed bridge policy permits trade-strain water class only; pH/temperature require exact-strain evidence.
- Current authority debt is **135 actionable = 28 identity + 87 variant projection + 20 targeted-field**; source replacement, taxonomy reconciliation, source projection sync and conflict resolution remain 0.
- Batch100, Batch101 social ceilings, targeted-field projection, parent-field effective-target audit, debt regeneration, variant-environment bridge accounting and cross-system consistency all pass. Latest cross-system counts are water=131 / group=59 / housing=81; the increase is from already-reviewed field-scoped/exact-object authority, not broader Compatibility rules. Production/staging/commit/push/DB migration/deploy remain unchanged.


## 2026-10-25 — Batches 97–99 / variant-feeding + targeted-field system closeout

- Moved the Species Knowledge cleanup from row-by-row variant work to field-scoped inheritance cohorts. Batch97 resolved four reviewed longfin feeding bridges; Batch98 resolved six reviewed trade/geographic/selectively-bred feeding bridges; Batch99 reused the existing taxon-feeding bridge plus two parent feeding authorities to close 9 of the 10 parent-feeding gaps. The sole remaining parent-feeding gap is `sp_0065` Butterfly Tail, intentionally retained as an object-specific trophic gate.
- Proved and fixed an earlier broad-inheritance leak: several morphology/relationship variants were using full generic canonical Compatibility inheritance even though only their exact-object identity/direct Compatibility was reviewed. Those objects now use field-policy records with zero generic inherited facts while their existing direct Compatibility profiles remain available.
- Narrowed feeding-ceiling precedence: an explicit reviewed taxon feeding bridge may supersede only `variant_husbandry_not_established`; true species-level `species_feeding_not_established` ceilings remain hard blockers.
- Variant-projection feeding work is now machine-exhausted: **87 rows remain = 86 identity-first + 1 Butterfly Tail object-specific feeding gate**. There are no remaining reviewed-identity + reviewed-parent-feeding auto candidates.
- Found and fixed two system-level false-debt sources in targeted-field research. First, the completion generator ignored runtime inheritance for 15 `explicit_reviewed_bridge` objects because of an obsolete direct-only accounting path; correcting accounting removed **15 false targeted rows** without changing runtime behavior. Second, reviewed color-morph runtime merging allowed reviewed-unknown direct blocks to suppress verified canonical facts; supported direct evidence now overrides base, while direct-unknown remains provenance-only. That fixes 6 additional color-policy rows without widening partial/morphology inheritance.
- Actionable authority debt therefore moved **165 → 150 → 144**, and targeted-field research **50 → 35 → 29**. The remaining 29 rows contain **78 field slots**: **59 parent/base authority gaps + 19 direct exact-object research slots**, with **0 safe automatic inheritance candidates**.
- Current field state: feeding reviewed-supported=179 / inherited-reviewed=43; environment 182 / inherited=21; space 182 / inherited=21; social 136 / inherited=21; all decision fields keep needs_research=0.
- Identity review is reconciled at **28 rows / 26 effective targets**, all human-review/fail-closed. Source replacement and taxonomy reconciliation remain closed at 0.
- Focused Batches97–99, feeding presentation/display boundaries, canonical identity, variant inheritance audit, completion runtime accounting, color-morph precedence, targeted-field cohort audit, identity effective-target audit, authority-debt queue and cross-system consistency all pass. Latest cross-system counts are water=124 / group=59 / housing=79; the +6 group/housing coverage comes from restoring verified canonical authority for the six already-reviewed full color-policy objects, not from changing Compatibility rules. Production/staging/commit/push/DB migration/deploy unchanged.

## 2026-10-25 — P0.3 taxonomy closeout / sp_0056 identity-gate correction

- Closed the final taxonomy-reconciliation row by proving the problem was not an invalid `Heros severus` taxon but an overconfident catalog-object mapping: the trade/common object `sp_0056 菠萝鱼` cannot be uniquely proven as `Heros severus` because `Heros efasciatus` is also documented as aquarium-trade Severum.
- Added an explicit `trade_name_taxon_ambiguous` boundary for `sp_0056` with candidate taxa `Heros severus sensu stricto` and `Heros efasciatus aquarium-trade Severum`; preserved the stable catalog key and historical H. severus evidence as candidate-taxon evidence rather than silently renaming the object.
- Fixed a systemic Compatibility resolver leak: the ID-only `getReviewedCompatibilityProfile(speciesId)` path now applies the same catalog identity fail-closed gate as the fish-aware resolver, preventing historical profiles from bypassing an active identity boundary.
- Added a later reviewed-unknown identity review for `sp_0056` and changed migration-audit identity status semantics from “any historical supported review wins forever” to “the latest reviewed identity conclusion wins.” Historical Batch09 evidence remains preserved but no longer overrides newer reviewed ambiguity evidence.
- Regenerated decision audit, identity migration audit, review queue, effective-target audit and authority debt. Final state: actionable=179, identity review=28, variant projection=144, taxonomy reconciliation=0, targeted field research=7; 96 active identity boundaries / 16,287 unresolved-identity fish pairs / 0 auto migrations; 28 actionable identity rows → 26 effective targets; automated identity research eligible=0.
- Cross-system consistency now reports water=124 / group=53 / housing=73. The water count decreases by one because the unproven sp_0056 H. severus water profile is correctly withheld; no Compatibility threshold or verdict rule changed.
- `test:catalog-identity-boundaries`, freshwater04, next-wave authority, migration audit, review queue, effective-target audit, authority-debt queue, cross-system consistency, `git diff --check`, and `build:web` PASS. Production/staging/commit/push/DB migration/deploy unchanged.

## 2026-10-25 — P0.2 identity-review bulk planner

- Added a deterministic effective-target audit for the active identity-review lane instead of treating 27 catalog rows as 27 independent research loops.
- Proved **27 actionable rows → 25 effective evidence targets**. Only two exact-signature duplicate groups can share one review target: `sp_0230` + `sp_0280` (`Ancistrus sp. Gold Longfin`) and `sp_0429` + `sp_0456` (`Pomacea bridgesii` mystery-snail ambiguity).
- Split the remaining work into five root-cause cohorts: parent-taxon unresolved 11 rows / 10 targets; trade-name taxon ambiguous 9 / 8; catalog-variant identity unresolved 3 / 3; commercial-hybrid identity unresolved 3 / 3; accepted-taxon-alias trade ambiguous 1 / 1.
- The audit is planning-only: all 25 effective targets still require human/object-level review, automated research/promotion remains disallowed, and no Compatibility or parent/variant authority is inherited through grouping. `test:identity-review-effective-targets` and `git diff --check` PASS.

## 2026-10-25 — Batch 96 bulk source-replacement closeout

- Switched from one-species-at-a-time cleanup to a lane-level bulk workflow after proving all seven remaining source-replacement rows shared the same first divergence: accepted identity was already stable, no active catalog identity boundary existed, direct reviewed Knowledge was absent, and the public feeding surface still depended on Google/search-result plus generic marine/coral templates.
- Closed all seven remaining targets in one Batch96 while keeping provenance independent per species: `sp_0195 Astropecten polyacanthus`, `sp_0326 Trachyphyllia geoffroyi`, `sp_0328 Fromia milleporella`, `sp_0331 Tubastraea faulkneri`, `sp_0369 Micromussa lordhowensis`, `sp_0025 Pterapogon kauderni`, and `sp_0186 Chaetodon auriga`. The workflow/registry/test harness is shared; husbandry facts are not cross-projected.
- Replaced all seven Google/template feeding surfaces with reviewed exact-species or exact-species institutional/professional provenance. Fixed schedules, portion rules, feeding layers, generic avoid-food lists, unsupported prepared-food claims, and legacy numeric aquarium thresholds remain absent unless directly sourced.
- Preserved frozen Compatibility semantics: all five marine invertebrates retain existing domain holds, while the two marine fish remain ordinary fish-domain objects. Cross-system consistency remains water=125 / group=53 / housing=73.
- Debt regeneration proves the source-replacement lane is closed: actionable authority debt **186 → 179**, source replacement **7 → 0**, husbandry-source discovery **5 → 0**, professional ecology review **2 → 0**. The remaining active lanes are identity review=27, variant projection review=144, taxonomy reconciliation=1, targeted field research=7.
- Field coverage is now feeding=167, environment=182, space=182, social=136 reviewed-supported, with **needs_research=0** across all decision fields.
- Two completion-contract issues surfaced and were repaired without weakening evidence standards: the two fish received exact-species social facts already present in FishBase, avoiding partial-profile `needs_research`; and the debt contract was changed from “source_replacement must always be non-zero” to “every weak search-result/missing/invalid source must be either directly replaceable or explicitly identity/variant/taxonomy/projection gated.” A diagnostic confirmed all 172 remaining weak-source actionable rows are behind 27 identity, 144 variant and 1 taxonomy guards.
- Final Batch96 focused acceptance, source-family strategy, feeding-display boundary, authority-debt queue, cross-system consistency, `git diff --check`, and `build:web` PASS. Build reports only the existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 95 Protula bispiralis Coral Wave C10

- Proved the first active divergence before editing: `sp_0194` already used accepted identity `Protula bispiralis` and current coral/marine-invertebrate classification, with no active catalog identity boundary. The actual defect was absent direct reviewed Species Knowledge plus a Google/search-result coral template that prescribed `光照+珊瑚粮/浮游生物`, fixed 1–2-week feeding, portion/layer/avoid-food rules and legacy 23–26°C / pH 8.1–8.4 / 80 L / `Peaceful` semantics.
- Added reviewed authority from the existing WoRMS identity record, a peer-reviewed Hong Kong Serpulidae treatment, Hong Kong AFCD and SeaLifeBase. Knowledge now supports marine reef/rock-crevice occurrence, white calcareous-tube occupancy, tube scale, ciliary suspension/filter feeding and usually-solitary occurrence without converting those facts into fish-style aggression or stocking rules.
- Replaced only `sp_0194` public feeding with suspension/filter-feeding provenance. The old `光照+珊瑚粮` implication is removed: light is not presented as food. No fixed commercial food/particle size, feeding frequency, portion, feeding layer or avoid-food list is invented, and legacy 23–26°C / pH 8.1–8.4 / 80 L remain blocked from reviewed fallback.
- Preserved the existing marine-invertebrate Compatibility domain hold. Knowledge enrichment does not create a fish Compatibility profile or alter Compatibility rules/thresholds.
- Debt regeneration reduced actionable authority debt **187 → 186** and source replacement **8 → 7 object rows / 8 → 7 exact-identity targets**. Remaining source replacement is **5 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 5 and professional ecology review remains 2.
- Field coverage is now feeding=160, environment=175, space=175, social=129 reviewed-supported; all decision fields remain `needs_research=0`. Cross-system consistency now reports water=125 / group=53 / housing=73.
- The first Batch95 test run exposed a test-only false positive: `/光照/` also matched the safe sentence `不把光照当作营养来源`. The assertion was narrowed to reject only positive legacy feeding patterns (`光照+`, `强光`, `珊瑚粮`); product facts were not loosened. Final Batch95 focused acceptance, source-family strategy, feeding-display boundary, debt queue, cross-system consistency, `git diff --check`, and `build:web` PASS. Build reports only the existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 94 Entacmaea quadricolor Coral Wave C9

- Proved the first active divergence before editing: `sp_0192` already used accepted nominal identity `Entacmaea quadricolor` and current coral/marine-invertebrate classification, but direct reviewed Species Knowledge was absent and its public feeding profile still used a Google search result plus a generic coral template with strong-light wording, shrimp/fish meat, fixed 1–2-week feeding, portion/layer/avoid-food fields and legacy 24–27°C / pH 8.1–8.4 / 240 L / `Peaceful` semantics.
- Added exact-species authority from WoRMS, the 2024 Zootaxa clownfish-hosting anemone field guide, Oregon Coast Aquarium and Aquaculture Research. Reviewed Knowledge now supports marine coral-reef crevice/hard-substrate attachment, shallow reef habitat, zooxanthellate + heterotrophic nutrition, large solitary individuals and smaller clonal aggregations; no fixed aquarium group size or fish-style territoriality is inferred.
- Added the 2026 Systematic Biology cryptic-species result as an identity/projection caution, not as husbandry authority. Because the nominal `E. quadricolor` complex contains multiple divergent lineages/species, `sp_0370` Red and `sp_0401` Rose remain independently fail-closed in `variant_projection_review`; dedicated regression proves neither inherits Batch94 runtime Knowledge or has its Google/template feeding silently repaired.
- Replaced only `sp_0192` Google/template feeding with reviewed photosymbiotic + heterotrophic provenance. No universal fixed schedule/menu/portion/layer/avoid-food rule is promoted, and legacy 24–27°C / pH 8.1–8.4 / 240 L plus generic light/flow targets remain blocked from reviewed fallback. Existing Compatibility domain hold remains unchanged.
- Debt regeneration reduced actionable authority debt **188 → 187** and source replacement **9 → 8 object rows / 9 → 8 exact-identity targets**. Remaining source replacement is **6 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 6 and professional ecology review remains 2.
- Field coverage is now feeding=159, environment=174, space=174, social=128 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch94 focused acceptance, source-family strategy, feeding-display boundary, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Cross-system remains water=125 / group=53 / housing=72; Compatibility rules were not changed. Build reports only the pre-existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Open-source precedent / reuse gate

- Added a canonical engineering rule for unfamiliar functionality: do not implement from scratch immediately; first search GitHub for maintained comparable projects/components with explicit compatible licenses.
- The comparison gate now requires implementation pattern, dependency footprint, repository integration boundary, known issues/maintenance burden and license compatibility to be assessed before choosing an approach.
- Reuse is explicitly design-first rather than copy-first. Code with unclear licensing/provenance, incompatible runtime assumptions or unknown source is forbidden from direct reuse.
- If no suitable maintained/licensed precedent exists, the allowed fallback is the smallest local implementation that satisfies current Project Authority and acceptance criteria; material searches/decisions should be recorded.
- This governance change was written to `RULES.md`, `.ai/WORK_PROTOCOL.md` and machine-readable `CONSTRAINTS.yaml`. It does not alter product behavior, frozen Compatibility semantics, Production, database state or deployment state.

## 2026-10-25 — Batch 93 Stichodactyla gigantea Coral Wave C8

- Investigated the apparent earlier identity/type issue before editing. `catalogIdentityBoundaries` still preserves the historical `sp_0334` marine-fish mismatch for audit, but current `fishData`, admin catalog and completion matrix already classify the object as `珊瑚/海水无脊椎` / `coral`, and `getCatalogIdentityBoundary('sp_0334')` already returns `undefined`. The historical mismatch is therefore not the active root cause.
- Proved the first active divergence: accepted identity `Stichodactyla gigantea` was stable, but direct reviewed Species Knowledge was absent and the public feeding profile still used a Google result plus a marine template with daily pellets, frozen mysis/brine shrimp, fixed portion/layer and legacy 24–27°C / pH 8.1–8.4 / 480 L / `Aggressive` semantics.
- Added exact-species authority from WoRMS, the 2024 Zootaxa host-anemone field guide, Okinawa Churaumi Aquarium, ICAR-CMFRI and a peer-reviewed Kosrae field study. Reviewed Knowledge now supports shallow sandy/seagrass habitat, sand-surface/hard-substrate attachment, large oral-disc expansion, zooxanthellate nutrition, natural prey capture and solitary occurrence; no fish-style territoriality grade is inferred.
- Replaced the Google/template feeding surface with exact-species provenance. CMFRI's supplemental marine-meat feeding context is retained only as context because the same profile also records substantial growth without direct feeding; no universal fixed feeding frequency/menu/portion/layer is promoted. Legacy numeric chemistry/480 L remains blocked from reviewed fallback.
- Preserved the existing `sp_0334` Compatibility domain hold. Added an explicit regression firewall proving `sp_0402` (`Stichodactyla gigantea var. Green`) remains completion-only / variant-review and does not auto-inherit Batch93 runtime authority; its feeding surface was not silently repaired.
- Debt regeneration reduced actionable authority debt **189 → 188** and source replacement **10 → 9 object rows / 10 → 9 exact-identity targets**. Remaining source replacement is **7 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 7 and professional ecology review remains 2.
- Field coverage is now feeding=158, environment=173, space=173, social=127 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch93 focused acceptance, source-family strategy, feeding-display boundary, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Cross-system housing coverage is now 72; Compatibility rules were not changed. Build still reports only the pre-existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 92 Stichodactyla haddoni Coral Wave C7

- Proved the first divergence before editing: `sp_0333` (蓝地毯海葵) and `sp_0193` (地毯海葵) already share accepted scientific identity `Stichodactyla haddoni`, but each still exposed an independent Google/template feeding profile. `sp_0333` additionally carried `Blue` in the legacy search query and `Aggressive`, while `sp_0193` carried `Peaceful`; both retained 24–27°C / pH 8.1–8.4 / 400 L and fixed 1–2-week shrimp/fish-meat feeding templates.
- Reviewed the debt planner before broadening scope. It had intentionally split the two rows because common names differ, so the general dedup algorithm was left unchanged. Exact-species evidence then proved that blue is normal intraspecific color variation within `S. haddoni`, making one research set safe to reuse for these two explicit IDs only.
- Added WoRMS + 2024 Zootaxa identity/natural-history authority and NParks BiodiversitySG + Oregon Coast Aquarium exact-species ecology. Reviewed Knowledge now supports marine sand/seagrass habitat, deeply buried sand attachment, large oral-disc expansion, photosymbiosis, natural small-animal predation and solitary occurrence; fish-style territoriality remains unknown.
- Replaced both Google/template feeding surfaces with exact-species provenance. Fixed feeding frequency/menu/portion/layer, generic extreme-light claims, legacy numeric chemistry/400 L and conflicting `Peaceful`/`Aggressive` labels remain outside reviewed Knowledge authority. Both existing Compatibility domain holds remain unchanged.
- Debt regeneration reduced actionable authority debt **191 → 189** and source replacement **12 → 10 object rows / 12 → 10 exact-identity targets**. Remaining source replacement is **8 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 8 and professional ecology review remains 2.
- Field coverage is now feeding=157, environment=172, space=172, social=126 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch92 focused acceptance, source-family strategy, feeding-display boundary, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Cross-system housing coverage is now 71; Compatibility rules were not changed. Build still reports only the pre-existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 91 Radianthus crispa Coral Wave C6

- Proved the first divergence before editing: the current `sp_0325` catalog object is already normalized to accepted `Radianthus crispa`, while the historical taxonomy audit and public feeding surface still referenced `Heteractis crispa`; the feeding profile remained a Google/template-derived carnivore record with shrimp/fish meat, fixed 1–2-week feeding, portion/layer/avoid-food claims and legacy 24–27°C / pH 8.1–8.4 / 320 L / `Territorial` semantics.
- Added an explicit accepted-name evidence bridge using WoRMS + the 2024 Zootaxa clownfish-hosting-anemone revision. Historical `Heteractis crispa` institutional/research records are used only after that bridge and are not treated as a separate taxon.
- Okinawa Churaumi Aquarium supports exact-species photosymbiosis, approximately 50 cm display-size context and the inability to reliably sex individuals from external appearance. A peer-reviewed captive-bred juvenile experiment supports supplemental heterotrophic feeding improving growth, but its experimental frequency is deliberately not promoted into an adult household feeding schedule or menu.
- Reviewed Knowledge now uses anemone-specific sand/hard-substrate microhabitat and expansion semantics while blocking legacy aquarium numeric chemistry/volume, generic strong-light claims and fish-style territoriality. Social remains `reviewed_unknown` with `terminal_unknown_hold`; existing `sp_0325` Compatibility domain hold remains unchanged.
- Debt regeneration reduced actionable authority debt **192 → 191** and source replacement **13 → 12 object rows / 13 → 12 exact-identity targets**. Remaining source replacement is **10 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 10 and professional ecology review remains 2.
- Field coverage is now feeding=155, environment=170, space=170, social=124 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch91 focused acceptance, source-family strategy, feeding-display boundary, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Build still reports only the pre-existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 90 Catalaphyllia jardinei Coral Wave C5

- Proved the first divergence before editing: `sp_0323` already had accepted scientific identity `Catalaphyllia jardinei`, but its public feeding profile still used a Google search result plus a generic coral template with pellets/mysis/chopped-shrimp menu, fixed 1–3x/week target feeding, portion/layer/avoid-food claims, and legacy 23–26°C / pH 8.1–8.4 / 240 L values.
- Added exact-species London Zoo authority showing small-prey capture with the tentacles while most energy comes from symbiotic zooxanthellae photosynthesis. Corals of the World and the Japanese coral monograph supply exact-species protected/turbid or quiet-bay habitat, muddy/sandy/gravel substrate, fleshy tissue and colony/substrate morphology context.
- Replaced the Google/template feeding surface with the exact-species feeding authority. No fixed feeding frequency, target-feeding quantity, pellet/mysis/shrimp menu, feeding layer, avoid-food list, numeric light/flow target or minimum aquarium volume is promoted.
- Social remains `reviewed_unknown` with `terminal_unknown_hold`: prey capture, stinging morphology, large fleshy tentacles and colony form do not establish a universal aquarium conspecific mode, territoriality, coral-contact aggression rule or fixed clearance distance. Existing `sp_0323` Compatibility domain hold remains unchanged.
- Debt regeneration reduced actionable authority debt **193 → 192** and source replacement **14 → 13 object rows / 14 → 13 exact-identity targets**. Remaining source replacement is **11 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 11 and professional ecology review remains 2.
- Field coverage is now feeding=154, environment=169, space=169, social=124 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch90 focused acceptance, source-family strategy, feeding-display boundary, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Build still reports only the pre-existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 89 Fimbriaphyllia divisa Coral Wave C4

- Proved the first divergence before editing: `sp_0322` taxonomy was already normalized from invalid `Euphyllia divisas` to accepted `Fimbriaphyllia divisa`, but its public feeding profile still used the stale invalid-name Google search plus a generic coral template with fixed weekly feeding/portion/layer/avoid-food claims and legacy 23–26°C / pH 8.1–8.4 / 200 L values.
- Reused the existing WoRMS accepted-name bridge and PeerJ Fimbriaphyllia phylogeny, and added exact-species Coral Trait Database plus Corals of the World records. Exact-species authority supports zooxanthellate biology, attachment, shallow/turbid/protected marine habitat and vertical-surface placement context.
- Historical Euphyllia genus culture evidence is deliberately bounded to mixed autotrophic/heterotrophic feeding-mode context; PeerJ Fimbriaphyllia sweeper-tentacle evidence plus genus culture aggression support coral contact-competition semantics. Neither is converted into a fixed target-feeding schedule, food quantity, numeric light/flow target, fixed centimeter spacing or fish-style territoriality.
- Replaced the invalid Google/template feeding surface. Legacy 23–26°C / pH 8.1–8.4 / 200 L remains outside reviewed Knowledge authority, and the existing `sp_0322` Compatibility domain hold remains unchanged.
- Debt regeneration reduced actionable authority debt **194 → 193** and source replacement **15 → 14 object rows / 15 → 14 exact-identity targets**. Remaining source replacement is **12 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 12 and professional ecology review remains 2.
- Field coverage is now feeding=153, environment=168, space=168, social=124 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch89 focused acceptance, source-family strategy, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Build still reports only the pre-existing large-chunk warning. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 88 Briareum violaceum Coral Wave C3

- Proved the first divergence before editing: `sp_0321` already had accepted scientific identity `Briareum violaceum`, but the catalog feeding surface still used a Google search result plus a generic coral template with unsupported schedule/portion/layer/avoid-food semantics and legacy 24–27°C / pH 8.1–8.4 / 240 L values.
- Added exact-species Taichung Aquarium evidence for coral-reef habitat, creeping colony growth over rock, symbiotic-algae energy plus dissolved-organic/small-plankton feeding; Coral Trait Database independently records the exact species as a suspension feeder. A peer-reviewed `Briareum` review is retained only as genus-level photosymbiosis/shallow-light ecology context.
- Replaced the Google/template feeding source with the exact-species professional source. No fixed feeding frequency, portion, feeding layer, avoid-food list or generic coral-food prescription is promoted.
- Reviewed Knowledge now exposes saltwater reef context and substrate/colony-expansion space semantics while explicitly blocking legacy numeric water chemistry, minimum liters, fixed spacing and numeric light thresholds. Social remains `reviewed_unknown` with `terminal_unknown_hold` because colonial growth does not establish aquarium grouping, territoriality or contact-aggression rules.
- Existing `sp_0321` Compatibility domain hold remains unchanged; no Compatibility rule, threshold or pair package was modified.
- Debt regeneration reduced actionable authority debt **195 → 194** and source replacement **16 → 15 object rows / 16 → 15 exact-identity targets**. Remaining source replacement is **13 coral/marine-invertebrate + 2 marine fish**; husbandry-source discovery is 13 and professional ecology review is 2.
- Field coverage is now feeding=152, environment=167, space=167, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch88 focused acceptance, source-family strategy, authority-debt queue, cross-system authority consistency, `git diff --check`, and `build:web` PASS. Build still reports the pre-existing large-chunk warning only. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-25 — Batch 87 Tubastraea coccinea Coral Wave C2

- Entered the next Coral Wave C subwave only after proving the first divergence: `sp_0336` had stable taxonomy but field authority remained reviewed-unknown while the catalog exposed a Google/template marine-feeding profile (`daily`, generic pellets/mysis/brine shrimp, portion/layer/avoid rules) plus legacy 23–26°C / pH 8.1–8.4 / 120 L values.
- Added exact-species USGS NAS and Taiwan OCA government ecology plus a peer-reviewed life-history study. Reviewed facts are azooxanthellate/heterotrophic biology, plankton and water-column organic-matter feeding, direct acceptance of 50–200 µm fresh zooplankton in culture, rocky/reef/cave/underhang habitat, and colonial substrate expansion through runners when space is limited.
- Removed the unsupported fixed daily feeding/menu template. Experimental every-other-day zooplankton feeding remains culture context only; no universal feeding schedule, portion, feeding layer or avoid-food rule is promoted.
- Coral space semantics are colony attachment, substrate expansion and physical clearance; no fish-style minimum liters or fixed centimeter spacing is invented. Social remains reviewed-unknown with `terminal_unknown_hold` because colony growth alone does not prove a universal contact-aggression/stocking rule.
- Legacy 23–26°C / pH 8.1–8.4 / 120 L remains outside reviewed Knowledge authority. Existing coral Compatibility domain hold remains unchanged.
- Debt regeneration reduced actionable authority debt **196 → 195**. `sp_0336` leaves source replacement, while the already-frozen `sp_0429` / `sp_0456` `Pomacea bridgesii` pair is correctly reclassified from source replacement into identity review. Current lanes: identity review **27**, source replacement **16 rows / 16 targets**, targeted field research **7**. Remaining source replacement is **14 coral/marine-invertebrate + 2 marine fish**.
- Field coverage is now feeding=151, environment=166, space=166, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch87 focused acceptance, feeding display boundary and cross-system consistency PASS. The first debt-queue run exposed only a stale 25-identity assertion; diagnostics proved the two added identity rows are exactly the fail-closed `Pomacea bridgesii` objects, so the governance test and Authority were updated rather than changing product logic. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 86 Lysmata boggessi Wave D11

- Diagnosed `sp_0190` as an authority/identity-bridge problem rather than generic “peppermint shrimp” husbandry. The stable catalog string remains legacy `Lysmata boggesi`, while ITIS and the 2006 species revision establish accepted `Lysmata boggessi`; Batch86 does not silently rename the catalog key.
- Added exact-species western-Florida field ecology from the original species description and adult culture feeding evidence from a 2016 Journal of the World Aquaculture Society study. Directly demonstrated culture foods include mussel gonad, squid, polychaete, enriched Artemia, mini mysis and bloodworms.
- Removed the unsupported algae + cooked-vegetable menu and fixed weekly feeding template. Experimental ad-libitum / multi-feed protocols remain study conditions only and are not promoted as a universal feeding schedule or complete natural diet.
- Aiptasia-control / coral-safety trade claims and `Lysmata wurdemanni` evidence are explicitly excluded from reviewed authority. Social remains reviewed-unknown with `terminal_unknown_hold`; the existing Compatibility domain hold remains unchanged.
- Legacy 24–27°C / pH 8.1–8.4 / 40 L values remain outside reviewed Knowledge authority; no minimum liters or tank length is inferred from field depth or culture setup.
- Actionable authority debt reduced **197 → 196**. Source replacement reduced **20 → 19 object rows / 19 → 18 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **2 invertebrates / 15 corals / 2 marine fish**. The invertebrate remainder is only the frozen duplicate `Pomacea bridgesii` identity, so ordinary Wave D source replacement is exhausted.
- Field coverage is now feeding=150, environment=165, space=165, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch86 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS after correcting one over-broad test assertion that treated a negative mention of the old cooked-vegetable template as an active recommendation. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 85 Thor amboinensis Wave D10

- Selected `sp_0189` after comparing the last normal Wave D candidates by exact-species evidence quality. The first divergence was field-level authority: the catalog still showed a generic algae/cooked-vegetable weekly template while Batch26 only held a reviewed-unknown FishBase placeholder.
- Added exact-species peer-reviewed evidence from JMBA, The Biological Bulletin and Papéis Avulsos de Zoologia. Reviewed facts are marine sea-anemone host association, use of stones/crevices, direct clipping/eating of host tentacle tissue plus host-mucus feeding, and natural host-associated aggregation.
- Replaced the unsupported algae + cooked-vegetable menu and fixed weekly frequency/portion/layer/avoid-food template. No generic `dietType`, fixed feeding schedule or complete artificial menu was inferred.
- Natural groups on large anemones and small groups in crevices remain ecological context only. Social stocking stays reviewed-unknown with `terminal_unknown_hold`; no universal group size, pair/solitary rule, host size or stocking density is invented.
- Legacy 24–27°C / pH 8.1–8.4 / 30 L values remain outside reviewed Knowledge authority. Existing cross-taxa Compatibility hold remains unchanged.
- Actionable authority debt reduced **198 → 197**. Source replacement reduced **21 → 20 object rows / 20 → 19 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **3 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **3 rows / 2 exact identities**.
- Field coverage is now feeding=149, environment=164, space=164, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch85 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 84 Caridina dennerli Wave D9

- Closed duplicate `sp_0003` / `sp_0029` (`Caridina dennerli`) only after proving the first divergence: identity authority already existed through ITIS, but field-level feeding/environment/space authority was absent while the catalog still displayed a generic omnivore/vegetable/shrimp-feed weekly template and unsupported “zero tolerance / special Sulawesi salt” wording.
- Added IUCN exact-species Lake Matano ecology and a 2025 peer-reviewed controlled-culture feed/shelter study. Reviewed facts are freshwater Lake Matano habitat on rocks/gravel from shallow water to about 10 m, plus direct use of commercial pellets and biofilm in controlled culture.
- Experimental pH, temperature and TDS are retained only as study conditions; they are not promoted into universal aquarium optima/tolerance. The treatment with best observed growth/survival is not converted into a claim that one feed or shelter is universally optimal.
- Removed the unsupported algae + cooked-vegetable + shrimp-feed menu and fixed weekly frequency/portion/layer/avoid-food template. No generic `dietType` is inferred from the pellet/biofilm experiment. No minimum liters, tank length or adult total-length threshold is invented.
- Social remains reviewed-unknown with `terminal_unknown_hold`; both existing Caridina dennerli non-fish Compatibility domain holds remain unchanged.
- Actionable authority debt reduced **200 → 198**. Source replacement reduced **23 → 21 object rows / 21 → 20 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **4 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **4 rows / 3 exact identities**.
- Field coverage is now feeding=148, environment=163, space=163, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch84 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 83 Vittina natalensis Wave D8

- Diagnosed `sp_0455` instead of treating it as a routine snail source replacement. MolluscaBase/WoRMS explicitly bridges legacy `Neritina natalensis` to accepted `Vittina natalensis`; ZooKeys exact-species field work supports estuarine/mangrove occurrence and maximum shell height around 20 mm, but no equivalent direct adult feeding source was found.
- Removed the unsupported green-spot/brown-algae menu and fixed weekly feeding template. Adult feeding is now `reviewed_unknown` with an explicit `terminal_unknown_hold`; `Vittina turrita` algae-feeding evidence is regression-blocked from projection into natalensis.
- Promoted taxonomy-backed estuarine/mangrove environment context and shell-height evidence only. No universal freshwater/brackish aquarium profile, numeric water chemistry, minimum liters or tank length was invented.
- Found and fixed two proven historical precedence defects instead of patching downstream symptoms: an early `sp_0455` runtime branch shadowed direct Batch83 Knowledge with an old AquariumHQ base profile, and the completion matrix permanently preferred Batch48/49 environment status over newer best authority. A 10-object impact audit showed only `sp_0455` differed, so environment status now uses `getBestPhase2AuthorityField` just like feeding/care.
- Actionable authority debt reduced **201 → 200**. Source replacement reduced **24 → 23 object rows / 22 → 21 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **6 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **6 rows / 4 exact identities**.
- Field coverage is now feeding=146, environment=161, space=161, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch83 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS after the precedence fixes. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 82 Pomacea diffusa Wave D7

- Closed `sp_0476` (`Pomacea diffusa`) only after separating it from the historic `P. bridgesii` trade-name/taxonomy confusion. USGS, USFWS and Queensland government exact-species sources support freshwater habitat, plant-primary feeding with carrion consumption, and shell height about 45–65 mm.
- Replaced the category fallback feeding surface with exact-species ecology. No fixed feeding frequency, portion rule, feeding layer or generic aquarium menu was invented.
- Promoted freshwater habitat and shell-height authority only. No minimum liters, tank length, reviewed pH/hardness range or household aquarium temperature optimum was inferred.
- Added an explicit regression firewall: `sp_0429` / `sp_0456` (`Pomacea bridgesii`) must not receive any `P. diffusa` authority or Knowledge evidence. Their identity adjudication remains frozen and separate.
- Actionable authority debt reduced **202 → 201**. Source replacement reduced **25 → 24 object rows / 23 → 22 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **7 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **7 rows / 5 exact identities**.
- Field coverage is now feeding=146, environment=160, space=161, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch82 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 81 Paguristes cadenati Wave D6

- Selected `sp_0191` after comparing the remaining Wave D identities by exact-species evidence quality. Universidad Nacional de Colombia Natural History Museum and Oregon Coast Aquarium independently support shallow Caribbean/Gulf reef habitat, plant-and-animal detritivory and dependence on empty mollusk shells.
- Replaced the generic sinking-pellet/vegetable/meat menu and fixed weekly frequency/portion/layer/avoid-food template with reviewed detritivore evidence. `dietType=Omnivore` is retained only because both animal and plant detritus are directly documented.
- Kept shell dependence as structural-space authority. Oregon's approximate one-inch wording remains contextual rather than being converted into a falsely precise numeric growth field; no minimum liters, tank length, shell count or shell-replacement schedule is inferred.
- Legacy 23–27°C / pH 8.1–8.4 / 30 L catalog values remain outside reviewed Knowledge authority. Male fighting is retained only as source context; social stocking stays reviewed-unknown with `terminal_unknown_hold` and no universal group/territorial rule is inferred.
- Actionable authority debt reduced **203 → 202**. Source replacement reduced **26 → 25 object rows / 24 → 23 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **8 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **8 rows / 6 exact identities**.
- Field coverage is now feeding=145, environment=159, space=160, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch81 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 80 Lysmata amboinensis Wave D5

- Selected `sp_0188` only after exact-species evidence triage. The prior Knowledge authority was a generic FishBase search/reviewed-unknown record while the catalog still exposed Google/template feeding and legacy 24–27°C / pH 8.1–8.4 / 48 L values.
- Added independent institutional authority from Taiwan Ocean Conservation Administration and Georgia Aquarium. Reviewed facts are marine rocky-reef/crevice habitat, cleaning-station ecology, adult size about 5–6.4 cm, and cleaner feeding on fish parasites / old or damaged tissue, with Georgia Aquarium also recording small crustaceans and worms.
- Replaced the unsupported algae + cooked-vegetable menu and fixed weekly frequency/portion/layer/avoid-food template. The evidence is kept as cleaner/animal-based feeding rather than widened into a generic trophic `dietType`.
- Legacy aquarium temperature, pH and 48 L values remain outside reviewed Knowledge authority. Adult size and reef depth are not converted into minimum liters or tank length.
- Cleaning mutualism is retained as a supported ecological fact but social stocking remains reviewed-unknown with `terminal_unknown_hold`; no conspecific pair/group/solitary rule is inferred. Existing non-fish Compatibility hold remains unchanged.
- Actionable authority debt reduced **204 → 203**. Source replacement reduced **27 → 26 object rows / 25 → 24 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **9 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **9 rows / 7 exact identities**.
- Field coverage is now feeding=144, environment=158, space=159, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch80 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 79 Geosesarma dennerle Wave D4

- Proved the first divergence before editing: `sp_0006` / `sp_0035` already had the Raffles exact-species description registered for identity, but feeding/environment/space stayed unresolved while Google/category templates still supplied the catalog feeding surface. The problem was source-to-field promotion, not missing identity or Compatibility logic.
- Promoted the original species description plus LA Zoo exact-species observations into feeding/environment/space authority. Reviewed facts are terrestrial freshwater-stream-edge habitat, rocks/vegetation/burrows, adults spending about 80–95% of time on land, and a mixed diet led by small terrestrial insects with additional plant/algae/scavenging evidence.
- Replaced the generic sinking-pellet/vegetable/meat menu and weekly frequency/portion/layer/avoid-food template. No fixed feeding schedule or generic captive menu was invented.
- Kept terrestrial space semantics as moist land area, cover, burrowing structure and land-water geometry. Legacy 24–28°C, pH 7–8 and 40 L catalog values were not promoted into reviewed Knowledge authority; adult body span was not converted into minimum liters or tank length.
- Social remains reviewed-unknown with a `terminal_unknown_hold`; interspecific attack/predation observations were not generalized into a conspecific group-size/territorial stocking rule. Existing cross-taxa/non-fish Compatibility holds remain unchanged.
- Actionable authority debt reduced **206 → 204**. Source replacement reduced **29 → 27 object rows / 26 → 25 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **10 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **10 rows / 8 exact identities**.
- Field coverage is now feeding=143, environment=157, space=158, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch79 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 78 Clithon corona Wave D3

- Chose the next duplicate invertebrate only after proving a safe evidence boundary. `sp_0005` / `sp_0033` (`Clithon corona`) still used fallback omnivore/category feeding, while University of Guam and Academia Sinica exact-species records independently support herbivory/algae scraping, fresh-to-brackish/estuarine habitat and 7–21 mm shell size.
- Replaced the unsupported omnivore + shrimp/snail-feed + vegetable menu and weekly frequency/portion/layer/avoid-food template with reviewed herbivorous algae-grazing evidence. The institutional ecology records do not establish a fixed aquarium feeding schedule or supplemental menu.
- Promoted freshwater/brackish habitat context and shell size only. Legacy 20–28°C, pH 7–8 and 30 L catalog values were not promoted into reviewed Knowledge authority; no numeric temperature/pH/hardness/salinity optimum or minimum volume/tank length was inferred.
- Social remains reviewed-unknown with a `terminal_unknown_hold`, and the existing non-fish Compatibility domain hold remains unchanged.
- Actionable authority debt reduced **208 → 206**. Source replacement reduced **31 → 29 object rows / 27 → 26 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **12 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **12 rows / 9 exact identities**.
- Field coverage is now feeding=141, environment=155, space=156, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch78 focused acceptance, feeding display boundary, cross-system consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-24 — Batch 77 Vittina turrita Wave D2

- Proved the next safe invertebrate closure before editing: duplicate `Vittina turrita` objects `sp_0004` / `sp_0032` still used Google/template feeding authority, while an exact-species peer-reviewed adult feeding study directly supports algal feeding, natural brackish/riverine habitat context and 15–26 mm adult shell height.
- Replaced the generic green/brown-algae menu, weekly frequency, portion, feeding-layer and avoid-food template with only the directly supported adult algae-feeding evidence. No broad trophic `dietType` is asserted from the experiment.
- Promoted environment only as multi-context freshwater/brackish evidence. Short-term adult freshwater experimental maintenance and brackish breeding/natural context are not converted into numeric temperature, pH, hardness or salinity optima.
- Promoted adult shell size only; no minimum aquarium liters or tank length is inferred. Social remains reviewed-unknown with a `terminal_unknown_hold`, and the existing non-fish Compatibility domain hold remains unchanged.
- Actionable authority debt reduced **210 → 208**. Source replacement reduced **33 → 31 object rows / 28 → 27 effective identities**; targeted-field research remains **7**. Remaining source-replacement mix is **14 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **14 rows / 10 exact identities**.
- Field coverage is now feeding=139, environment=153, space=154, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch77 focused acceptance, feeding display boundary, cross-system authority consistency and authority-debt queue PASS. Compatibility semantics were not changed. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 76 shrimp/snail/crab Wave D1 + invertebrate evidence contract

- Audited the existing local Batch76 before accepting it. Its focused test was already green, but the Authority prerequisite was incomplete: shrimp/snail/crab had no explicit life-type field semantics in the source-family strategy. Added dedicated feeding/environment/space/social semantics so invertebrates cannot inherit fish-style liters, schooling, territoriality or minimum-group assumptions.
- Added field-scoped precedent for exact-species `Anentome helena`: USFWS ecology supports freshwater/body size only; peer-reviewed predation studies support feeding only. Adult shell size does not create minimum liters, and predation evidence does not create a generic social mode.
- Accepted duplicate assassin-snail objects `sp_0430` / `sp_0457` as closed source-replacement rows. Exact evidence supports predatory feeding, freshwater ecology and adult size; social remains explicit reviewed-unknown/terminal hold.
- Repaired `Caridina multidentata` (`sp_0427`, `sp_0454`) plant/autotroph template pollution. Reproduction/larval studies are kept as life-stage context, but larval diet is not generalized into adult routine diet. These rows moved from source replacement into targeted-field research instead of being falsely marked complete.
- Fixed the class-default dry-run generator so completed turtle waves report zero candidates/follow-up instead of impossible negative counts.
- Net actionable debt reduced **212 → 210**. Source replacement reduced **37 → 33 object rows / 30 → 28 effective identities**; targeted-field research increased **5 → 7** because the two Amano-shrimp rows are now correctly classified. Remaining source-replacement mix is **16 invertebrates / 15 corals / 2 marine fish**; shrimp/snail/crab source replacement is **16 rows / 11 exact identities**.
- Field coverage is now feeding=137, environment=151, space=152, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Source-family strategy, Batch76 focused regression, class-default dry-run and authority-debt queue contract PASS. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 75 Nannostomus source-conflict adjudication E5

- Proved the `sp_0473` disagreement was a field-semantics conflict rather than irreconcilable evidence. Fishipedia’s 24–26°C / pH 6.0–6.8 / 80 L recommendation is retained as the core aquarium-maintenance authority, while Seriously Fish’s broader 21–27°C / pH 5–8 and 45×30 cm footprint are retained as contextual husbandry evidence.
- Reused the existing `contextual_caution_outside_core` temperature mechanism for 21–27°C instead of widening the core. Did not add a new global contextual-pH architecture because pH disagreement is already cautionary rather than a hard Compatibility block. Did not convert the 45×30 cm footprint into liters or let it overwrite the group-aware 80 L recommendation.
- Replaced the generic fallback feeding template with exact-species micropredatory/carnivorous feeding evidence and removed unsupported frequency/portion/layer/avoid-food claims. Social and sexing remain reviewed-unknown because they were outside this conflict-adjudication scope.
- Actionable authority debt reduced **213 → 212**; source replacement **38 → 37** object rows; effective exact-identity targets **31 → 30**; professional-ecology acquisition **15 → 14**. The queue now records **1 resolved source disagreement**. Remaining source-replacement mix is **20 invertebrates / 15 corals / 2 marine fish**; freshwater fish source replacement is closed.
- Field coverage is now feeding=135, environment=149, space=150, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch72/74 temporal fixtures were corrected to test what those batches themselves did rather than forbid a later reviewed adjudication. Batch75 focused regression, debt queue, cross-system consistency, feeding-display boundary, temperature authority resolution, 30/30 Compatibility pressure, Backend Core Release Gate and full `npm run build` all PASS. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 74 freshwater evidence-resolution E4

- Resolved the two Batch73 freshwater holds only after proving distinct root causes. `sp_0039` was blocked first by taxonomy: the catalog retains historical `Pseudogastromyzon fangi`, while Eschmeyer 2026 accepts `Labigastromyzon fangi`. Added an Eschmeyer + peer-reviewed revision bridge, then promoted only field-scoped historical-name husbandry evidence; no broad catalog taxonomy migration was performed.
- `sp_0046` has a different evidence boundary: an institutional exact-species account states that its natural adult food is not established, while the available feeding experiment is larvae/juveniles only. Removed the legacy positive menu/schedule claims and encoded adult feeding as `reviewed_unknown` with `terminal_unknown_hold`; it should not cycle through automatic research again unless new adult evidence appears.
- Reused already-reviewed exact-taxon temperature authority for `sp_0046` (19–25°C) and exact body size, while leaving unsupported aquarium pH/minimum-volume facts absent. `sp_0039` now has reviewed freshwater, temperature, pH, adult-size and mixed-grazer feeding evidence, but no invented minimum liters or fixed feeding schedule.
- Actionable authority debt reduced **215 → 213**; source replacement **40 → 38** object rows; effective exact-identity targets **33 → 31**; professional-ecology acquisition **17 → 15**. Remaining source-replacement mix is **20 invertebrates / 15 corals / 3 fish**, with fish exactly `sp_0025`, `sp_0186`, `sp_0473`.
- Field coverage is now feeding=134, environment=148, space=149, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch74 legitimately changed the old `sp_0039` Compatibility behavior from hard `insufficient_data` to actionable `caution` / `add_with_conditions`. Stale Batch73 temporal assertions and Compatibility fixtures were updated only after proving the new reviewed evidence resolves the former hard ceiling; the 30-case real-user pressure report was regenerated after review and remains **30/30 PASS**.
- Batch74 focused regression, authority-debt queue, cross-system consistency, feeding display boundary, release badcases, V4 product assessment, Backend Core Release Gate and full `npm run build` all PASS. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 73 freshwater professional-ecology E3

- Applied the Bootstrap diagnostic gate before editing the five planned freshwater targets. The proven common First Divergence was not a Compatibility-engine failure: legacy `fishData.feedingProfile` still pointed at Google/template sources while Phase2 feeding remained `reviewed_unknown`.
- Evidence audit split the wave instead of forcing all five closed. Safely promoted `sp_0037` (`Acheilognathus macropterus`), `sp_0040` (`Cobitis sinensis`) and `sp_0041` (`Abbottina rivularis`); held `sp_0039` and `sp_0046` because their currently available evidence is not sufficient for the missing adult/husbandry fields.
- `sp_0037` / `sp_0041` use exact-species Seriously Fish husbandry authority for feeding + aquarium environment + space while preserving the existing reviewed multi-water ecology boundary. `sp_0040` uses the institutional Taiwan Fish Database exact-taxon ecology account for natural diet, freshwater habitat and maximum body length; no aquarium temperature, pH or minimum liters are inferred from ecology alone.
- Unsupported social/sexing and fixed feeding frequency/portion/layer/avoid-food fields remain unpromoted. `sp_0039`, `sp_0046` and `sp_0473` were not opportunistically rewritten.
- Actionable authority debt reduced **218 → 215**; source replacement **43 → 40** object rows; effective exact-identity research targets **36 → 33**. Remaining source-replacement mix is **20 invertebrates / 15 corals / 5 fish**.
- Field coverage is now feeding=133, environment=146, space=147, social=123 reviewed-supported; all decision fields remain `needs_research=0`.
- Batch73 focused regression, authority-debt queue, cross-system consistency, feeding display boundary, docs authority, Backend Core Release Gate and full `npm run build` PASS. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 72 freshwater/tetra source-replacement E2

- Proved the P0 planning boundary before editing: the generic research backlog mixed P1 variant-projection rows with P0 source replacement; the canonical authority-debt lane still contained 13 freshwater/tetra source-replacement identities before this batch.
- Added Batch72 for 7 exact freshwater/tetra identities: `sp_0107`, `sp_0128`, `sp_0132`, `sp_0467`, `sp_0470`, `sp_0471`, `sp_0472`.
- Promoted only exact-species feeding/environment/space facts that also align with existing reviewed Compatibility numeric authority; social/sexing and fixed feeding frequency/portion/layer/avoid-food fields remain unpromoted.
- `sp_0472` pH stays absent because the reviewed exact-species page does not record pH; no legacy pH was backfilled.
- Held `sp_0473` (`Nannostomus beckfordi`) unchanged after proving a material disagreement between existing reviewed Compatibility authority and the candidate husbandry source. The generated queue still classifies it under source replacement, but it must be adjudicated before promotion.
- Actionable authority debt reduced 225 → 218; source replacement 50 → 43 object rows; effective exact-identity targets 43 → 36. Remaining source-replacement object mix: 20 invertebrates, 15 corals, 8 fish.
- Field coverage now feeding=130, environment=145, space=144, social=123 reviewed-supported; all decision fields keep `needs_research=0`.
- Batch72 focused test, cross-system authority consistency, feeding-display boundary, authority-debt queue contract, Backend Core Release Gate, API typecheck, git diff check and full `npm run build` all PASS. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 70 LPS + Batch 71 freshwater multi-field wave

- Audited and accepted parallel local Batch70: `Plerogyra sinuosa` and `Euphyllia glabrescens` now have field-scoped feeding/environment/space/social authority; coral space uses placement/clearance semantics, not fish-style liters.
- Fixed Batch70's missing package-script wiring only; did not rewrite the parallel batch contents.
- Added Batch71 for 8 exact freshwater identities / 10 catalog objects using exact-species Seriously Fish profiles for feeding + environment + space.
- Corrected template diet overreach, including Chocolate Gourami to micropredatory/carnivorous and Semaprochilodus insignis to plant-primary omnivore; removed unsupported generic feeding frequency, portion, layer and avoid-food fields.
- Found and fixed a partial-direct-profile semantic regression: omitting untouched social sections produced 10 false `needs_research` fields. Batch71 now records an explicit reviewed-unknown social boundary without promoting behavioral claims; social `needs_research` returned 10 → 0.
- Feeding display/schema boundary initially rejected one missing `recommendedFoods`; direct Seriously Fish evidence for Ropefish was then used instead of weakening the schema or inventing a menu.
- Actionable authority debt reduced 237 → 225; source replacement 62 → 50 object rows; effective exact-identity research targets 53 → 43.
- Field coverage now feeding=123, environment=138, space=137, social=123 reviewed-supported; all decision fields have `needs_research=0`.
- Backend Core Release Gate PASS after Batch71. Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 69 Jellyfish Wave B + Coral Wave C taxonomy gate

- Completed Jellyfish Wave B for 8 explicit catalog objects using AZA 2025 class-level social/space semantics plus exact-species rearing/ecology evidence.
- All eight jellyfish objects retired from actionable authority debt: actionable 245 → 237; source replacement 70 → 62 object rows; effective exact-identity targets 61 → 53.
- Field coverage increased by 8 in each core decision field: feeding supported 103 → 111, environment 118 → 126, space 117 → 125, social 113 → 121.
- Removed generic jellyfish feeding schedule/portion/layer/avoid templates; experimental culture vessel volumes are not promoted to universal minimum tank sizes.
- Batch69 and expanded feeding-evidence display boundaries are included in Backend Core Gate; `BACKEND_CORE_RELEASE_GATE=PASS`.
- Started Coral Wave C with taxonomy normalization before husbandry projection. Corrected `sp_0322` from invalid `Euphyllia divisas` to accepted `Fimbriaphyllia divisa`; existing WoRMS evidence remains taxonomy-only, so source-replacement debt is intentionally unchanged for that object.
- Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 68 Turtle Wave A + provenance boundary closure

- Completed one systemic turtle wave for 7 explicit catalog objects: red-eared slider, Reeves' turtle, Chinese stripe-necked turtle, razor-backed musk turtle, Mexican giant musk turtle, pig-nosed turtle and common musk turtle.
- Used exact-species ecology/feeding sources plus guarded Merck reptile/chelonian baselines; no category-wide runtime inheritance was introduced.
- All seven objects retired from actionable authority debt: actionable 252 → 245; source replacement 77 → 70 object rows; effective exact-identity targets 68 → 61.
- Field coverage increased by 7 in each core decision field: feeding supported 96 → 103, environment 111 → 118, space 110 → 117, social 106 → 113.
- Fixed a systemic provenance leak in `buildSpeciesKnowledgeProfile`: reviewed sections no longer backfill unsupported legacy temperature, pH or tank volume. Audit impact before fix: temperature 40, pH 45, volume 88 profiles.
- Fixed the related feeding-display contract: frequency / portion / avoid-food fields can be absent; schema, localization and Species Detail no longer manufacture generic feeding facts when evidence is missing.
- Added source-family precedent/strategy audits and guarded class-default dry-run artifacts for turtle, jellyfish and coral waves.
- Batch68, provenance-boundary and display-boundary tests are included in Backend Core Gate; `BACKEND_CORE_RELEASE_GATE=PASS`.
- Production unchanged; no staging, commit, push, DB migration or deploy.

## 2026-10-23 — Batch 67 + remaining-source structure audit

- Closed the final feeding-only source-replacement identity: `Pseudobagrus/Tachysurus fulvidraco`, using direct FishBase evidence for bottom feeding on insects, mollusks and occasional fishes.
- Left unsupported aquarium recipe/frequency/portion/avoid-food fields explicitly under review.
- Feeding reviewed-supported increased 95 → 96; actionable authority debt reduced 253 → 252.
- Source replacement reduced 78 → 77 object rows / 69 → 68 effective exact-identity research targets.
- Audited the remaining 68 effective targets: 44 four-field, 21 three-field, 2 feeding+space and 1 feeding+environment; feeding-only is now zero.
- Remaining source debt is therefore a multi-field, multi-life-type source-acquisition problem rather than a fish-feeding backlog. Added `evaluation/product/source-replacement-remaining-structure-audit.v1.md`.
- Backend Core Release Gate PASS; local preview remains launchd-owned and HTTP 200. Production unchanged.

## 2026-10-23 — Batch 66 + authority routing root-cause fix

- Added Batch 66 feeding authority for 9 unique identities / 10 catalog objects using field-scoped evidence only.
- Corrected several legacy diet classifications where direct evidence disagreed, while leaving unsupported frequency/portion/layer fields marked for review.
- Found and proved a duplicated authority-routing bug: the completion-matrix generator manually stopped at Batch65 and ignored registry Batch66.
- Centralized `getBestPhase2AuthorityField` in the Phase2 registry, preserving the historical `reviewed_supported`-preferred selection semantics while automatically including future batches.
- Feeding reviewed-supported increased 85 → 95; actionable authority debt reduced 263 → 253.
- Source replacement reduced 88 → 78 object rows and now represents 69 effective exact-identity research targets after safe research-planning deduplication.
- Backend Core Release Gate PASS; Compatibility pressure remains 30/30 PASS. Production unchanged.

## 2026-10-23 — Preview lifecycle root cause completed

- Extended the earlier preview diagnosis: both bounded Jobs and ordinary WebCodex shell calls clean up their descendant processes; `nohup` does not survive across calls.
- Proved this with a separate `nohup sleep 300` cross-call isolation test.
- Proved macOS launchd ownership survives across WebCodex calls, then moved the standard local dev runtime to launchd label `com.aquaguide.dev`.
- Verified web `3000` and API `8787` return HTTP 200 from a separate call.
- Production unchanged.

## 2026-10-23 — Preview lifecycle + worktree boundary audit

- Initial diagnosis proved that bounded WebCodex Job timeout terminates its Vite child process; later cross-call testing showed ordinary shell-owned `nohup` children are also cleaned up. See the completed preview-lifecycle entry above.
- Initial detached `npm run dev` restoration was temporary and is superseded by launchd ownership.
- Added `.ai/WORKTREE_BOUNDARY.md` to separate Authority, Compatibility+Knowledge, Care+Collection, and cross-cutting aggregator changes before any future commit.
- No staging, commit, push, Production deploy, or DB mutation.

## 2026-10-23 — Root-cause-before-change rule

- Added a mandatory root-cause gate for all reported problems.
- Broad refactors/redesigns/data regeneration/architecture changes are forbidden when the cause is only a hypothesis.
- Required workflow is symptom → first divergence → proven cause → smallest correct fix → regression.
- If proof is unavailable, only reversible diagnostics or narrowly scoped experiments are allowed.
- Production unchanged.

## 2026-10-23 — Canonical Project Authority structure

- Promoted Product Authority from `.ai/` to root canonical files.
- Added `CONSTRAINTS.yaml` and `FROZEN.yaml` as machine-readable change boundaries.
- Added canonical `docs/architecture.md`, `docs/data-contracts.md`, `docs/design-system.md` entrypoints.
- Added `evals/` facade over the existing `evaluation/` assets so tests/data do not need disruptive moves.
- Added `.ai/BOOTSTRAP.md`, `.ai/WORK_PROTOCOL.md`, and this changelog.
- Existing historical/specialized `.ai`, `docs`, and `evaluation` files were preserved.
- Production unchanged.

## 2026-11-05 — Canonical status reconciliation and local-only authority boundary

- Reconciled current project status into one root Authority home: `CURRENT_STATE.md` for current state, `BACKLOG.md` for remaining work, and `.ai/ACTIVE_STAGE_CONTRACT.md` for the sole active pass/stop contract. `docs/CONTEXT_ROUTING.md` and `.ai/CROSS_SESSION_START.md` now route through that order; historical goal/queue/live-status/handoff files no longer define current progress.
- Reconciled RAG M0: six local V2 controller slices PASS; the offline baseline remains an accepted BLOCKED result; parent M0 remains FAILED and Production release remains BLOCKED; `parent-m0-evaluation` is NOT TESTED. Formal Care QA route remains legacy; V2 is isolated Lab only.
- Closed the stale Species Detail ACTIVE labels in current state/acceptance records. Dated RAG sub-stage contracts are being marked as historical evidence, not independent active tasks.
- Confirmed the local Project Authority files, active contract, scheduler state/plan and many RAG traces are untracked. At the start of this reconciliation the worktree had 958 changed paths (197 modified, 760 untracked, 1 deleted); local `main@e446d987` matched `origin/main`. No files were deleted, staged, committed or pushed.
- `.ai/PROJECT_STATE.json` remains historical branch/deployment metadata; `project:status` compares local Git refs with the last stored anchor only. The stored Production anchor is dated 2026-10-21 and no live Production read-back was performed in this task.
- No application code, database, public route, GitHub, Vercel or Production changes were made by this consolidation.


## 2026-11-07 23:xx — Aqua M0 独立真实Qwen观察/补鱼验收及同轮已审阈值一致性修复

- 两条独立新问法经本机Qwen 5次调用，现有React本地预览2/2最终SSE/页面返回；真实原始答仍含未审科学推断，非产品PASS。
- 真实第二题已审核8–10条[S5]与输出门禁补出的“群游阈值缺核验”自相矛盾已溯源到 `apps/api/src/aquarium-qa-v2-stocking-quantity-gate.ts`。以最小同轮已审阈值检查，保留S引用并删除无引文替代阈值；测试修前RED→修后GREEN。
- `tsx scripts/test-aqua-v2-stocking-quantity-gate.ts`、观察充足性测试、TS typecheck、12/12模块Smoke PASS；修后0次新增模型调用，仍待真正同模型再生与独立内容/科学核验。
- 唯一证据 `evals/aquarium-qa/AQUA_RAG_M0_FRESH_HOLDOUT_COHERENCE_RED_GREEN_2026-11-07.md`；状态同步更新根 `CURRENT_STATE.md`、`BACKLOG.md`、唯一Active Stage。父M0 FAILED、Production BLOCKED。未Git暂存/提交/推送、外网/云模型、数据库迁移、发布或修改Gemini UI。

## 2026-11-07 23:xx — RAG M0真实回答主张级证据审计与引文范围首差异

- 从上轮保存的两条真实本机Qwen回答+provider verify/SSE trace提取20条逐字可定位主张；现存已审核 `sp_0431.socialBehavior` 字段可直接支持其中2条，其余含用户观察、一般可能性和缺缸体前提的操作，不宣称18条科学错误。新独立账本 `evals/aquarium-qa/AQUA_RAG_M0_FRESH_CLAIM_SUPPORT_LEDGER_2026-11-07.json`。审计脚本/3篡改反例PASS，科学批准0。
- 已证明新的第一处可信度失效：`[S5]` 的真实verified quote仅包含群游与8–10条，V2句级引用门禁却放行同句无已审支持的“最佳状态并减少压力”。使用旧真实原句、真实verifier回包、当前canonical段落离线重现 `KNOWN_RED`（`scripts/repro-aqua-m0-citation-scope-overreach.ts`）。不是检索或模型不可用导致。
- 当前只更新唯一Authority状态/待办/Active Stage与证据，不盲加单句regex；下一受限工程任务是核验原子主张→来源范围→引文位置，完整报告 `evals/aquarium-qa/AQUA_RAG_M0_REAL_CLAIM_SOURCE_SCOPE_AUDIT_2026-11-07.md`。
- Runner plan保护hash对Active Stage/CURRENT_STATE/BACKLOG这3个动态Authority文件已过期，但plan与state哈希相符；不覆盖保护指纹、不绕过、不自动运行/部署。父M0 FAILED、Production BLOCKED，未更改正式运行时/Gemini UI/GitHub/数据库、0新增模型调用。

## 2026-11-07 23:xx — RAG M0 引用越界本地工程RED→GREEN

- 修复证据：真实本机Qwen[S5]原答把审核的群游数量扩大为“减少压力”因果。`apps/api/src/aquarium-qa-v2-claim-verifier.ts` 仅对来源确实包含的原文quote作抽取式引用，保留直接可核物种事实，拒绝pending借机引用；没有迁移模型/数据库或改生产。
- 本批防回退：`scripts/repro-aqua-m0-citation-scope-overreach.ts` 原真实问+3独立变体+1 pending负例RED→GREEN，加入原有 `rag-answer` Smoke；旧structured来源测试因新source-extractive文案发生RED，已改为原文摘录的强校验并复测通过。
- 新模型调用0：两条冻结真实Qwen原答经现有V2+legacy SSE+React 390/1280双宽各2轮回放PASS、来源链接[0,1]、TypeScript exit0、统一12/12 Smoke exit0。报告 `evals/aquarium-qa/AQUA_RAG_M0_CITATION_SCOPE_EXTRACTIVE_RED_GREEN_2026-11-07.md`。
- 本地引用展示修复不代表真模型重新生成/全部原子主张科学审核：新的唯一P0是无引用一般推断的可信度与具体行动前提独立盲测；M0 FAILED，Production BLOCKED，Runner保护SHA BLOCKED，未push/deploy/Git操作。

## 2026-11-08 00:xx — RAG M0新真实用户盲测，已审来源分号引用 RED→GREEN

- 本地隔离RAG经现有React 390px实测两道独立用户问法（孔雀鱼水面张嘴/仍抢食/未测氨氮；30cm斑马鱼缸是否当天补四条），真实Ollama qwen3.5:9b 调用5次，批次已封闭；原始provider+verify+SSE/页面截图保存在 `evals/aquarium-qa/AQUA_M0_ACTION_SUFFICIENCY_BLIND_REAL_QWEN_2026-11-08.{json,trace.jsonl}`。自动技术2/2PASS，内容质量HOLD。
- Q1经真实候选审计，五份物种环境/繁殖/性别/社交/空间内容无法直接回答呼吸异常，相关性返回空是合理的；模型回退没有可靠的行动优先级，包含未审核因果与具体24小时观察时长。这证明当前问题是**知识缺口/LLM回答治理**而非检索向量必然失败。兽医Merck及UF/IFAS只用于外部独立QA，没有把网页自动审批进知识库。
- Q2模型直接否决未知水量情况下加鱼，但站内已审核S5群游摘录内部含分号，后置数量gate曾将前段8–10条判为未审并产生同轮来源矛盾。新回放 `scripts/test-aqua-v2-blind-danio-compound-citation-20261108.ts` 修前RED→修后GREEN；仅对**来源已审核的连续原文**按分号等句末在每个来源事实后加相同引用。不改变风险判断、不制造来源；已纳入 `rag-answer` 模块smoke。
- 两题真实原始模型输出在当前V2+React 390/1280各复验一遍，0新增模型调用、来源链接[0,1]、TypeScript exit0，12/12模块Smoke exit0。统一报告 `evals/aquarium-qa/AQUA_RAG_M0_INDEPENDENT_ACTION_HOLDOUT_AND_COMPOUND_CITATION_2026-11-08.md`。M0 FAILED/Production BLOCKED，Runner旧计划Stage保护哈希BLOCKED，未绕过。正式UI、Git、DB、部署均未修改。

## 2026-11-08 — SOURCE-GAP 本地LLM真实双题、负例修复和双宽React回放

- 已审证据确实未覆盖的问题，以通用模型行为规则回答：先直接决策与无需仪器的低风险检查，后做测量；不允许自造引用、固定观察时长或确定医学根因。仅本地V2无candidateEvidence分支启用，不改正式公共路由与Gemini UI。
- 两道独立新问题、本机qwen3.5:9b共4次真实调用、原React390px实际问答、0审核来源，原始provider、SSE、截图可追溯。无来源仍先检查过滤/增氧/观察，偶发躲藏不需要马上隔离。真实模型同时暴露证据排序/自然表达/现场操作边界，质量HOLD。
- 真实原模型“而非立即换水或加药”曾误触后置用药安全固定段，修改通用否定语义并保留所有正向药量门禁；无来源“极可能”降确定性。冻结原模型RED→GREEN，现有React 390/1280各2题离线回放PASS、tsc exit0、12/12模块Smoke PASS；无新模型回放调用。
- 唯一报告 `evals/aquarium-qa/AQUA_RAG_M0_SOURCE_GAP_PRIORITY_REAL_QWEN_QA_2026-11-08.md`；M0 FAILED、Production BLOCKED、Runner protected SHA BLOCKED。Git/DB/部署/正式UI未改。

## 2026-11-08 — 新独立Qwen发现条件-结论后置剪裁伪诊断，局部RED→GREEN

- 本地无来源问答残缺：旧Qwen不具审批的频率或现场操作；新增真实问法“能否调大水流”经真实390px React验证出现“删操作后保留其结论”的首差异，第一次独立质量HOLD完整保存，不能冒充已通过。
- 修复：`aquarium-qa-v2-atomic-claim-support.ts`去脱节频率模板/审慎转条件可能性；`aquarium-qa-v2-observation-sufficiency.ts`整段处理观察→排除疾病；新`aquarium-qa-v2-source-gap-action-boundary.ts`在本地V2无引文答案首token前拦截未审现场动作，对有条件操作的结论执行句级失败关闭。已审事实仍保留来源引用。
- 原Qwen2条、首次新Qwen RED（1次调用）经新离线门禁回放GREEN；另新购虾躲藏/隔离升温问法Qwen2次真正运行，本地React技术PASS、科学解释仍HOLD。新两条原稿390/1280真实React双题回放2×2PASS，TypeScript+12/12模块Smoke PASS，新增离线防回归入口，模型调用批次已关闭。
- 一份报告 `evals/aquarium-qa/AQUA_RAG_M0_SOURCE_GAP_CLAIM_ACTION_COHERENCE_2026-11-08.md`，M0 FAILED、Production BLOCKED、Runner保护SHA BLOCKED；Git/DB/部署/正式UI全不动。

## 2026-11-09 M0 claim-gate real-browser RED

单一3131本地链路新增模型辅助主张审核+仅凭来源重构，定向回归/TS通过、真实Qwen双轮可局部通过，但实际390px React第一轮因原safeOutput文本误拦截而100s无result，M0 FAILED。冻结失败证据 \`evals/aquarium-qa/AQUA_M0_UNIFIED_CLAIM_GATE_PRODUCT_HOLD_2026-11-09.md\`，下一次必须Product重构typed action而非regex补丁；无发布。

## 2026-11-09 typed authority 3132 E2E partial pass

完成结构化事实/来源/动作提案分层与确定性授权模块，权限负例PASS、真实Qwen双轮、390/1280实际浏览器3轮局部TECH PASS，TypeScript和Web build PASS；科学回答过断言仍FAILED、专业盲测0/12、开发WebSocket警告3条。3132新实验开关，3131及Production不变。见 evals/aquarium-qa/AQUA_M0_TYPED_AUTHORITY_VERTICAL_SLICE_2026-11-09.md。

## 2026-11-09 unseen citation-feedback repair

3132新增针对无效引用的精确sourceId/quote/原文反馈重试；3条新真Qwen初测2/3，专项引用RED-GREEN及真实Qwen/390px React重验PASS，lint/build PASS，科学因果质量HOLD。报告 evals/aquarium-qa/AQUA_M0_UNSEEN_DYNAMIC_QA_AND_CITATION_REPAIR_2026-11-09.md。

## 2026-11-09 QA actual processing and concise result

3132实验版重做问答进度为真实SSE阶段/heartbeat，回答突出直接判断/有权限操作/折叠原因，中文结果标签、去夸大“临床诊断”、不强制弹窗；真实390px通过、首轮桌面通过、最终水草桌面模型审核RED，M0 FAILED。报告 evals/aquarium-qa/AQUA_M0_QA_CONCISE_LIVE_PROGRESS_UX_2026-11-09.md。

## 2026-11-09 epistemic claim gate and desktop recovery

3132实验版拆分用户既有假设的证据否定和模型新增事实；一次重建携带具体被拒主张；无证据不加解释性机理。专项及旧功能测试、lint、build PASS，真实Qwen两题2/2，1280px此前失败题React/SSE恢复PASS。仍存在无来源directAnswer机制漏审与WebSocket开发警告；科学M0 FAILED/Production BLOCKED。参见 evals/aquarium-qa/AQUA_M0_EPISTEMIC_AUDIT_BOUNDED_REPAIR_2026-11-09.md。

## 2026-11-09 source-gap evidence scope

3132实验版新增无合格资料时A观察能否证明B的语义原话提取及程序限定回答。首版真实3题0/3，识别纠偏后真实Qwen3/3，另两题React390/1280真实2/2；权限/引用/普通动态问题回归PASS。高风险电气问题仍无完整答复，专业审查仍0/12、M0 FAILED/Production BLOCKED。见 evals/aquarium-qa/AQUA_M0_SOURCE_GAP_SCOPE_TECH_CLOSE_2026-11-09.md。

## 2026-11-09 Electrical wet equipment safety authority

3132隔离版新增CDC电气安全操作权限工具，模型只解释用户具体设备与是否要接触；4条真实Qwen 4/4答复，390/1280实际React2/2和CDC来源链接PASS，旧回归、TypeScript、Web local build PASS。仍有双Vite HMR告警、一般水族主张专业质量缺口；父M0 FAILED，Production BLOCKED。报告 evals/aquarium-qa/AQUA_M0_ELECTRICAL_SAFETY_AUTHORITY_TECH_CLOSE_2026-11-09.md。

## 2026-11-09 streamed QA progress and concise no-modal answer

3132隔离版按实际SSE更新工作步骤、请求完成后折叠处理记录，以真实整次请求时间代替knowledge_summary检索耗时；结构化来源和操作权限与核心结论分离。模糊新问题Qwen真实首答+单个可选内联追问，旧clarify参数亦禁强制弹窗；390/1280真实React2/2、静态视图/安全回归/TS及本地Web构建PASS。仍有科学因果缺证、Vite HMR警告，M0 FAILED/Production BLOCKED。报告 evals/aquarium-qa/AQUA_M0_CONVERSATION_UX_STREAM_HIERARCHY_2026-11-09.md。

## 2026-11-09 M0 source field causal boundary

3132实验型RAG新增Qwen提问领域/用途解析与字段级引用范围门禁，reviewed社交行为不能作为不产卵原因证据；无可支持主张时动态摘取用户事实和单个观察性追问，逐字失败最多纠正一次。真实Qwen3/3旧错题恢复有界答复，社交真问题保持[S1]，390/1280真实React2/2，8专项回归PASS；独立科学金标仍0/12。最新整站Vite构建被并行编辑src/pages/Aquarium.tsx:8266 JSX错误BLOCKED，未改Gemini UI或上线。完整记录 evals/aquarium-qa/AQUA_M0_SOURCE_FIELD_CAUSAL_SCOPE_2026-11-09.md。

## 2026-11-10 local breeding source-readings vertical slice

3132隔离版新增河北渔业2019与Merck2026的可核验繁殖原子事实，真实Qwen按当前问法动态选factId，服务端限字段/引用校验/只读观察与一个可选追问，非问句预制答复。修复早期孔雀鱼题误分操作决策和全鱼种“未产卵”错误；真实390/1280 React+SSE 2/2与可点击来源链接PASS，9专项回归、tsc、最新Web build PASS。原3131、正式Gemini UI/API、数据库、GitHub/Production未改。双Vite HMR仍警告；原帖专家金标0/12，父级M0 FAILED / Production BLOCKED。详见 evals/aquarium-qa/AQUA_M0_BREEDING_SOURCE_READING_VERTICAL_SLICE_2026-11-10.md。

## 2026-11-10 local SSE activity and answer hierarchy

3132隔离版进度修复：typed runner真实stage detail经SSE到React，来源候选数与实际引用区分；实时执行详情显示，答复完成后自动折叠。结果去重复初步/待核验徽标，下一步只读标“优先查看”；模糊问题先说最有价值的观察方向，最多一个非强制正文追问，无弹窗。真实Qwen+390/1280 React2/2、10组专项/权限回归、TS及本地Web build均PASS。已知Vite HMR告警和科学证据缺口未关闭，父M0 FAILED/Production BLOCKED。证据 evals/aquarium-qa/AQUA_M0_LIVE_PROGRESS_CONCISE_NO_MODAL_UX_2026-11-10.md。

## 2026-11-10 dynamic focus for underspecified questions

3132无源问答修复：Qwen实际能识别游姿/水体/互动优先观察，但旧校验用“、...或”误拒同领域实例后退回泛化空话。新增通用只读观察领域，模型本轮动态选择；同领域多个可见例子保留，3个跨域清单拒绝。最新真Qwen+390px React答复明确“先看游动状态”及失衡/侧游等，约13.9秒，1个可选正文追问、无弹窗，SSE进度正常。8组回归/tsc/Web本地构建PASS。科学资料缺口、尾部延迟及重复追问仍需治理，完整M0 FAILED/Production BLOCKED。证据 evals/aquarium-qa/AQUA_M0_DYNAMIC_VAGUE_PRIORITY_UX_2026-11-10.md。

## 2026-11-10 aqua one-pass source-free answer and visible server stages

3132局部真正挂载CareQaExecutionTimeline，修复真实SSE事件已到达却只显示三个点的问题；答案后折叠，移除误导“急诊处方/Clinical Protocol”。无源普通问题3次Qwen收成一次结构化调用；保持求逻辑证明问题及高风险行动独立核验；模型追问格式不对时回收合法read-only观察方向、丢弃坏追问，不再二次模型重试并退generic。真实390px React两题约6.114秒和3.601秒，有5步实际SSE、0弹窗、0重复追问；10组回归、TS及本地Web build PASS。3000未切换，双Vite HMR和学科专业盲题仍HOLD，M0 FAILED/Production BLOCKED。报告：evals/aquarium-qa/AQUA_M0_ONEPASS_VISIBLE_PROGRESS_AND_WATER_FOCUS_2026-11-10.md。

## 2026-11-10 collection false history and cloud database linkage audit

真实空浏览器3000/3132发现CollectionHub以3天硬编码入缸/离世数据替代真实不足2天履历，且ID导致错名；已定点删除并增加空状态，单条真实入缸记录保持。真Playwright两端通过、TS及本地Web build PASS。Supabase AquaGuide项目healthy，但两本地页面Supabase未配置且repo=local，管理read-only账户28P01导致表/用户行无法核验；生产个人数据读写与跨设备仍BLOCKED/待审。未推Git、不改DB/生产、不碰用户浏览器。证据 evals/aquarium-qa/AQUA_COLLECTION_FALSE_HISTORY_AND_DB_LINK_AUDIT_2026-11-10.md。

## 2026-11-10 encyclopedia nonempty quick filter

图鉴三标签从硬编码换成按当前真实目录和鱼缸状态挑选非空候选，无鱼缸隐藏适配当前鱼缸并回退适合草缸，快捷单条件切换清理旧冲突筛选。真实3000/3132三标签和中文390px三标签分别PASS，TS及本地build通过。未改兼容性权威、物种身份、Git、DB或Production。证据 evals/aquarium-qa/AQUA_ENCYCLOPEDIA_NONEMPTY_QUICK_FILTERS_2026-11-10.md。

## 2026-11-10 encyclopedia strict fit quick filter

图鉴快捷“适合当前鱼缸”曾将caution算入适合139（实际compatible35），且快捷分发器未识别该特殊标签致点击没反应。仅在Encyclopedia页收紧为compatible并修复分发；3000/3132真React切换清洁工具83到适缸35通过；已有5孔雀鱼时适缸9，排除91个caution；无缸入口回归、tsc、Web本地构建通过。未推Git、改数据库或上线。证据 evals/aquarium-qa/AQUA_ENCYCLOPEDIA_TANK_FIT_QUICK_FILTER_CLOSURE_2026-11-10.md。

## 2026-11-10 main local 3000 typed QA visible workflow

本地主Care页面原仍三点动画及急诊确诊卡，Legacy SSE把鱼状态异常误判out_of_scope，改正后仍只返回无来源请补充。新增普通鱼状态领域语义与影视虚构鱼否定检查；仅localhost3000启用3132 opt-in typed Qwen本地回答源及真实阶段/结论首屏/折叠理由和来源/无前置弹窗，不转发Supabase访问令牌，严格跨源白名单。迷你鹦鹉鱼繁殖已有只读观察时省重复追问；typed本地最多48次试问。3000真实React三道Qwen3/3，约3.7–3.8秒，有来源链接、0弹窗和重复追问，8组安全/引用/领域回归及tsc/Web本地build PASS。M0科学仍FAILED、Production BLOCKED，未推Git/部署/修改DB。报告 evals/aquarium-qa/AQUA_MAIN_3000_QWEN_CONVERSATION_UX_2026-11-10.md。

## 2026-11-10 Qwen blind6 answer relevance hard gate

真实3132 Qwen社区6题，6/6 SSE result、0/6可引用资料，二次同模型对题审核6/6内容RED（空新缸被当已有鱼、夜间关灯误域外、藻/滤桶/混养错用病因观察）。定位无源八类症状观察固定渲染是总体策略缺陷，不能再按个别问题补regex。新增6题原始SSE回放脚本、模型意图相关性审核脚本、读取结果阻断放行的只读门禁，当前预期 exit2 RED，tsc PASS。独立专业科学盲审仍0/12，M0 FAILED/Production BLOCKED。没有动Gemini UI、正式API、Git/DB/生产。证据 evals/aquarium-qa/AQUA_BLIND6_ANSWER_RELEVANCE_RELEASE_GATE_2026-11-10.md。

## 2026-11-10 3000 QA UI runtime restored; dynamic task-answer pilot held

实查3000 Vite服务实际下发CareQaPanel仅对3132开启新版，导致3000旧Clinical Protocol与无进度；局部恢复3000新版SSE和重点首答，真实React三问2.2/6.8/3.7秒通过，0前置弹窗/JS异常；9组回归、TS及Web build PASS。另建动态TaskKind生成+独立审核、实体行动和无来源机制双门禁，但6社区题相关性只约3/6，0/6有真实引用、模型自评曾错放越权物理步骤，严格改为默认关闭、显式AQUA_M0_TASK_ROUTING_PILOT=1本地实验。父M0内容FAILED、Production BLOCKED，不推Git/DB/生产。证据 evals/aquarium-qa/AQUA_MAIN_DIALOGUE_UX_REALITY_AND_TASK_PILOT_HOLD_2026-11-10.md。

## 2026-11-10 main dialogue focused step and semantic scope non-release

Aqua本地3000真Qwen三题真实SSE/首答/无强制澄清窗回归PASS，简洁下一步仅一条时去掉冗余“1.”，390px真React2.116秒PASS。针对关灯过夜问题做一次semantic domain独立复核，模型正确判水族但约29.956秒最终仍错给浮头/病因模板；基于原始结果设非症状错答RED gate exit2，不把该开关放入默认。TS及本地build PASS；科学对题6社区仍RED、专业审核0/12、M0 FAILED/Prod BLOCKED。证据 evals/aquarium-qa/AQUA_DIALOGUE_UX_MAIN_AND_CONTENT_BOUNDARY_2026-11-10.md。未改Git/DB/Production。

## 2026-11-10 onepass question-first RAG isolated 3134

长便截图诱发无源消化不良机理和13.1秒慢答。新增问题意图/已审候选原文证据门禁、单次Qwen结构化动态草稿、独立出处和动作校验及仅安全首句保存；修复只读换水历史被当成换水的错误，拒绝模型自审误放的医学因果/虚假正常保证。隔离3134真390px React真实SSE、无弹窗、最近4.117秒局部通过，中途7.635秒产生无依据气泡声已由句级约束挡住。旧3000/3132不切换，TS/Web build过，科学M0仍FAILED/Prod BLOCKED，专业原帖0/12，未改Git/数据库/生产。证据 evals/aquarium-qa/AQUA_ONEPASS_QUESTION_FIRST_REAL_REACT_2026-11-10.md。

## 2026-11-10 Intent-first RAG local experiment and wrong-fallback hold

新增仅隔离flag启用的模型先识别问答意图、主题词检索、再动态生成结构；不改已有UI/默认API/权限。2条本地真Qwen虽都正确识别问句，但13.765/11.962秒且缺直接可靠知识；灯光原来被旧鱼病模板错误兜底。已阻断新试验的跨题鱼病回退，真Qwen复测13.248秒停止而未冒充可用答案。新增2组mock回归、保留旧onepass测试、TS和Web build过；科学产品0/12、M0 FAILED、生产BLOCKED。综合证据 `evals/aquarium-qa/AQUA_INTENT_FIRST_ARCHITECTURE_GAP_AND_HOLD_2026-11-10.md`。无发布或数据库动作。

## 2026-11-10 Intent-first Qwen source fact slice and no-entailment promotion

RSPCA两段真实原文（照明、淡水缸氮循环）以excerpt_checked/专业未签核/许可待审状态仅入本地隔离证据候选。两条真实Qwen源引用成功，分别9.990/8.588秒，但夜间草稿在可靠引用后扩大成未有原文支持的生理推断；后处理改用与原文绑定的原子事实，不直接发布自由模型生理原因，真实原稿回放2/2PASS，旧安全/onepass回归、TS/本地build通过。复用意图免独立域分类后真Qwen14.549秒（更慢，不能报加速）。科学专家0/12、未真实React完整验收、动态主张蕴含尚缺，父M0失败且Production禁止；无Git/DB/UI发布。详细报告 `evals/aquarium-qa/AQUA_RAG_INTENT_ATOMIC_SOURCE_FACT_STAGE_2026-11-10.md`。
## 2026-11-10 Aqua facet rerank and reviewed field projection (local only)

修复按物种名字误召无关reviewed字段、以及正确引用reviewed公母事实却最终HOLD。8道跨题检索局部通过；改后真Qwen公母14.577秒S1 reviewed、长便6.661秒无源只输出判断边界且过滤臆测细节。34+203 Care仍pending，专家0/12、未完整React/多轮或延迟分布验收。M0 FAILED、Production BLOCKED；无提交、推送、部署或DB/UI修改。证据 evals/aquarium-qa/AQUA_RAG_INTENT_RERANK_REVIEWED_FACT_2026-11-10.md。
## 2026-11-10 RAG miss routes to direct Qwen / no fake cited RAG

新增本地隔离自动fallback：优先引用reviewed知识；没有可用直接证据则 Qwen 动态普通回答，严格区分general_unverified与RAG认证来源，物理行为权限仍独立审核。更正绿水误命中RSPCA夜间光照片段，以及“放鱼/入鱼”审批意图漏检；因真实Qwen在长便问题编造幼鱼/繁殖期生理机制，加入无来源诊断句级收敛，不放行诊断或假引用。最新长便真Qwen8.293秒短答，无源引用0；旧跨题三题技术均返回但内容曾不可靠，不能记质量PASS。本地mock/回放/Web build PASS，跨题科学12道原帖0/12、正式React与P95未过。全项目tsc当前因并行UI AdaptiveDetailContent.tsx类型报错失败，本轮不擅改UI。仍非正式主站/无commit push DB Production。evals/aquarium-qa/AQUA_RAG_TO_MODEL_FALLBACK_LOCAL_2026-11-10.md
## 2026-11-10 Actual 3000 React + typed RAG/Qwen 3-turn test and source contract

以现有真实3000 React经Playwright仅拦截测试请求至临时本机Runner（不改默认API）完成真Qwen3轮history0/2/4，审核公母字段S1在UI2条可展开来源，长便无源转普通模型且无假引，第三轮继承主题，分别7.124/10.845/22.204秒。追溯源缺失first divergence为正文无[S1]被legacy adapter丢弃来源，RED→GREEN；第二轮正文结论混杂原因为后端“解释/先确认”不被既有parser识别，修为“原因/下一步/来源”并去重，parser回归RED→GREEN、Web build PASS；新格式完整React尚未重跑。第三轮“通常无需立即干预”科学无源RED，12题专业审核0/12、全量tsc另受UI类型错阻断，M0 FAILED、Prod BLOCKED。无Git/DB/UI/部署。证据 evals/aquarium-qa/AQUA_M0_REAL_MAIN_REACT_RAG_FALLBACK_THREE_TURN_2026-11-10.md。

## 2026-11-11 Care 203 source claim review + powered device and chemical action safety

全34 Care指南203操作均为明确候选源绑定、全203仍draft，不能以有来源网址为已审核。建立203行原子主张审批清单，26原站抓取23个可用并存当前指纹/3个本地异常，科学专家0签核、版权许可0。实测黑藻除藻剂/带电滤桶盲题曾绕过操作审批，新增通用化学剂和通电设备权限分类，独立过滤器带电分支不调用Qwen下达拆管指令，真实3000 React两轮0/2通过（8.302s/0.166s）、0假引，历史真3轮S1/无源Qwen0/2/4继续PASS。Web build通过，tsc仍仅有并行UI样式类型报错。M0科学FAILED/Production BLOCKED，不修改Git/DB/线上。详细evals/aquarium-qa/AQUA_RAG_CARE_203_CLAIM_AND_SAFETY_CLOSE_2026-11-11.md。









## 2026-11-22 · Aqua本地版本完整性登记与受控源码收敛
- 已根据用户明确批准，使用原有Authority --seal的精确九路径白名单接收现存Dirty完整性，状态为待验收；没有把旧版功能、专业证据、图片或入缸操作自动评为PASS。原baseline/receipt已按SHA存于项目外。
- 本地12文件源码及HEAD过渡候选按固定SHA备份前态并接入当前main工作树，真实业务API/Web/SEO管理构建成功；当前stage、commit及新HEAD回执只在实际执行并通过独立预检后才可记完成。
- 146张引用图像保存在独立待审Git分支，图片视觉/许可仍HOLD；两项SQL迁移未获得独立数据库审批，严禁自动执行、提交为已批准迁移或发布。
- GitHub/Vercel/Production没有批准远端写入；产品P0混养M1→M2、RAG G3/M0独立门禁不变。

## 2026-11-22 · Git状态首条前导空格修正
- 已证Git porcelain -z首条跟踪文件未暂存修改以空格开头，原Authority执行器的通用.trim()错误截掉XY列，虚构了ai/BRANCH_STATUS.md等无点路径。旧baseline中的无文件伪记录经精确证据范围纠正，绝非真实文件删除或并行会话写入。
- 只修解析器对status -z的前导空格保留，其他Git命令的trim不变；独立真实Git状态解析9/9、已有HEAD转移22/22正反例通过。完整原baseline与receipt项目外SHA备份保留，纠正状态为待验收，不升级产品科学、视觉、RAG或Production授权。
