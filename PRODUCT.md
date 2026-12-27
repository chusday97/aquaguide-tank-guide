# Aqua Product Authority
## 2026-12-01 · 家庭观赏鱼产品优先（最新方向）
- **目标：** 让家养鱼用户选鱼、理解家庭鱼缸条件、比较两/三种鱼、发现真实混养风险、看懂依据并完成保存；不做野外鱼类生态论文库。
- **下一产品开发顺序：** (1) 以既有Focus60及原审核资料形成实用家庭养护档案差分；(2) 批量匹配可合法商用、字段适用于家庭养护的专业结构化源/养护指南，区分品系、许可证和适用条件；(3) 仅将会改变风险结论的重要字段送原Reviewer/Field Authority；(4) 在真实两鱼三鱼页面验四档条件结论、来源、备选、修改缸条件后的重算与保存刷新；实际入缸资格仍由原科学授权链控制。
- **默认暂停：** 继续按野外胃内容物、TroPhish source 608、剩余16科研字段逐篇找原始研究。保留全部已查证据在私有历史候选，严重安全冲突时才例外审核。
- **衡量指标：** 常见家庭问题可直接回答率、Focus60档案可用覆盖、关键安全风险准确拦截、来源清晰度、两/三鱼实际保存完成率。禁止按论文数/候选数/固定绿灯比例考核。
- **原决策边界：** 不删除原308鱼资料、248暂缓物种、现有已审Field Authority或PairRule；不放宽版权/科学门禁、不自动发布。对应Decision-ID: AQUA-M2-HOME-AQUARIUM-OUTCOME-FIRST-20261201。

## 2026-11-30 · 最近一次核心开发交付：P0-2 混养结果页操作闭环
- **原全局混养 M1→M2 P0 不变，仅调整下一产品执行优先级。** 本地已完成“理由与建议独立展示→操作区有真实按钮→调整选鱼/鱼缸参数后重算→备选保存不入缸”，Chrome1280/390、隔离预览缸温度保存返回和完整构建PASS。详见 `evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。
- **唯一最近下一验收：** 最新受保护Preview真实Safari完整交互与版本接纳，之后需单独审批Production。论文逐篇审核、追加混养规则和M2数据缺口不再作为当前产品交付阻断；原科学/入缸安全门禁保留。


## 2026-11-30 · 混养物种初筛可用化（不替代正式入缸证据）
- 用户目标：选择物种后立即看到四档判断、实际风险与满足条件；物种级初筛与正式入缸审核明确分开。先使用目录水温/pH/体型/性情与现有已审高风险规则；明确硬冲突保留不推荐、具体风险保留谨慎。关键决定性专业字段尚未审核时，仅标**谨慎初筛待核验**，不得显示无条件绿色。
- 即使物种级初筛返回compatible，也不自动形成正向PairRule、Field Authority批准或真实鱼缸放养许可；目标缸温度/pH/GH/空间/数量/生命阶段和直接证据继续由原入缸权限链核验。温和替代鱼只供待审核候选，必须解释水质交集、体型/行为筛查和实际条件。


## 2026-11-29 · 混养 M1→M2：正式缩小到60种常规家养鱼（仅替代308全量新增审核优先级）
- **用户新产品决策：** 下一阶段只对60个互不重复的生物学物种进行新混养专业资料、来源审核、Reviewer/Field Authority与真实页面验收；其余248个Catalog鱼ID暂缓**新**M2开发，不删除308种鱼目录、已审证据、收藏、历史鱼缸、既有混养安全判断，也不回滚旧研究成果。60种为产品首批常见家养鱼**策划名单**，不是实测市场销量排名或“60种全部安全可混养”的科学声明。
- 唯一正式名单/ID/分组：`src/data/aquaM2Focus60.ts`，由`npm run -s research:compatibility:m2-active`生成可追溯的`evaluation/product/aqua-m2-focus60-review-scope-20261129.json`和CSV；`npm run -s test:compatibility:m2-active`覆盖60 ID唯一、60生物学物种、248暂缓、旧308/95底座不可变和8个越权负例。原`research:compatibility:m2-full-catalog`仅保留为**历史全量差分/诊断**入口，不再是新科学审核派工的默认优先工作包。
- 源字段现况：**45种核心资料已满足原通用建档条件**，仅代表可优先做两/三鱼真实页面验收，正向PairRule及加鱼资格仍需原规则；**15种身份或科学资料待补**。原95项直接专业缺口中，**本批26项**继续通过同一原Reviewer/Field Authority，余**69项暂缓**。60项内海水鱼5种与淡水物种严格按既有水体冲突规则处理，不存在跨水体默认可混养。
- 当前前台混养候选搜索、推荐与种草导入只优先展示这60种；已保存的其他物种仍留在图鉴及现有鱼缸，老的链接和既有判断继续受原安全门禁约束，不做无依据的新正向允许。本地1280/390真实Chrome搜索与60范围提示已验收，**未发布到Production**。此决策只改变执行范围，不修改审核质量、使用许可、RAG、图片、付费调用和生产审批。

## 2026-11-28 · 混养M2从逐鱼研究切到308鱼全量批次
- 用户最新明确指示：**全物种批量数据工程是默认模式；个别物种深度研究只是异常复核路径**。唯一目录仍486条图鉴，鱼类308种；对308×8=2464现有核心槽一次完整差分，1271 reviewed/1193未就绪；未就绪先拆728身份、370品系、95直接科学缺口（涉及39鱼）。95原审核缺口61无记录／25unknown／9draft以原Reviewer批次分流；按开放合法来源真实字段净增，而不是按文献或单鱼次数统计。原管理端同一审核区域可切换95整体/61/25/9/优先20，不创建第二套Reviewer。审核仍严格要求精确学名、来源原始SHA、字段实际用途、商用权利与独立科学审核；只有原Field Authority可发布规则，批准后再做真实两鱼/三鱼页面验收。

## 2026-11-28 · 混养 M1→M2 数据获取策略：仅合法开放商用，不申请批量书面授权
- 用户已取消专业数据库商业数据批量授权的申请/谈判前置：优先利用CC0、CC BY等确实允许商用且自有资料权利清楚的结构化养护数据，对308鱼现有95直接专业缺口逐条净增。FishBase CC BY-NC、Seriously Fish等受限资料仍只可独立核对，**不得批量复制、改写整理入商用正式库**。许可合格≠科学可靠；编辑性家庭养护建议先draft，再由独立Reviewer核验适用条件及最终Field Authority；绝不自动加入正向PairRule或允许入缸。

## 2026-11-21 · 当前产品优先级：混养 M1→M2，不再按文献编号重定义 P0
- 用户明确选择优先完成 **唯一工程主线收敛→已有专业字段正式读取与用户判断→下一批独立审核增量**。专业来源研究、GH Ref30491和摄食文献继续存为有明确Review权限的证据队列，不再自动升级为整项目P0；本轮不启动第二套知识库、数据仓或科学Reviewer。
- 当前Product PASS只限：首次使用3个真实、已有8/8审核字段物种（麦穗鱼/精灵鼠/越南爬岩鳅），正式`reviewSpeciesAdditions`同一缸25°C判`not_recommended`，22°C判`insufficient_data`（缺直接配对科学文献）；已审温度冲突的来源和确认入缸拒绝保持有效。**无新增批准字段、无新增可混养正例，M2增量仍OPEN**。RAG G3/M0门禁仍独立BLOCKED。统一验收入口`npm run -s test:compatibility`。

## 2026-11-21 · B1/B2原始审核证据复用防回退（首处偏差已修）
- 在FishBase B2批量审核中找到第一处真实偏差：已有2026-11-18独立源证审计（原2018科学论文PDF SHA和文献上下文）已验证公子小丑鱼卵/鳞片只是胃内容物观察、原作者猜测护卵行为，但后续B2仅按FoodItems分类丢失这一限定，导致鱼卵被过度解释为繁殖期捕食风险。现基于原审核`autoctr+SpecCode+FoodsRefNo+Foodname`及PDF SHA复用4个已有记录（其中2有原文内容），科学结论改为观察/可能解释/无法证明主动捕食；未增另一个回答/知识库。
- GH十五来源中9条来自同一dHRef=30491且同为5–19°dH，属于待核的数据重复模式，不得当作九次独立物种硬阈值。新的同集合25项审核交接精确分为B1重复来源9/普通范围6，B2营养3/其他猎物6/原论文鱼卵胃内容物1；正式Reviewer与绿许可未开放。验收`npm run -s test:compatibility-b1b2-source-scope`；依据`docs/05-validation/AQUA_B1_B2_FISHBASE_GH_AND_DIET_SCOPE_REVIEW_20261121.md`。

## 2026-11-21 · B1/B2科研证据语义：GH来源确认≠硬阈值，饮食≠鱼鱼捕食
- 全308鱼差分后，15个GH字段FishBase出版社原始页面数值15/15与版本化STOCKS一致；13学名直接吻合、2个旧属名经同一SpecCode的FishBase异名原文核对；稳定Aqua物种ID/用户收藏/鱼缸身份不能自动重写。
- 10种鱼56条FoodItems来源：3仅藻类/碎屑营养、6无脊椎或未确定猎物、1鱼卵等早期生命阶段；前3不再继续作为“吃鱼”候选，后7也不能推断捕食成鱼或具体两鱼关系。按原25个taskId精确转交独立Reviewer，不添加新模板或平行科学授权器。新增已审GH0、已审捕食0、正向配对0。详见docs/05-validation/AQUA_B1_B2_FISHBASE_GH_AND_DIET_SCOPE_REVIEW_20261121.md。

## 2026-11-21 · 正式 P0 转为308鱼×9字段全量合法结构化来源差分（批量审计PASS，科学许可仍HOLD）
- Aqua已存在308鱼×8核心字段的Reviewed审核与FishBase/GBIF专业数据样本，不再围绕小精灵/地图鱼/高体鳑鲏单独做三套新知识。真实当前状态交叉校验：2464核心字段中1271有审核状态、1193尚未就绪；GH另308项中64已审、244待核，总计2772槽/1437未就绪。
- 复用本地FishBase fb/v24.07、只按104个精确SpecCode查询stocks、已存GBIF学名审计、TroPHish v3许可样本：110个Aqua精确目录条目只有104个独立来源物种码，其余91身份HOLD、101品系HOLD、6无精确匹配。新增27项结构化来源线索=GH15+摄食12，2项重复源物种先身份HOLD，剩25项仅进入独立科学scope-review；没有新增reviewed事实或正向PairRule。
- 按4个GH文献Ref组批审15项（10+2+2+1）；10项待审核摄食记录没有具体PreySpecCode，不能当直接鱼鱼配对依据。新增事实与入缸授权仍由既有独立Reviewer及PairRule门禁控制，不靠“数据可查/同GH区间”自动允许。Source授权：FishBase仅CC BY-NC4非商业署名回链、GBIF与TroPHish CC BY4、Dataverse Ecomatrix CC0只核许可未用、USGS打包许可未明不导入。报告`docs/05-validation/AQUA_308_LICENSED_STRUCTURED_SOURCE_FIELD_DIFF_P0_20261121.md`。

## 2026-11-21 · 三个FishBase精确GH的原始出处与数值许可已核实，科学范围另审
- 继续复用Aqua已审SpeciesKnowledge和原混养Domain，不造第二套物种规则。小精灵/地图鱼/高体鳑鲏3项的FishBase官网2026网页HTTP200+HTML SHA、版本化v24.07 stocks.dHMin/dHMax/dHRef及对应水族参考书已逐字段对齐；FishBase现行CC BY-NC4.0允许**非商业**网站引用数字（明确署名及原页回链），不包含书籍全文、图片或商业再利用；旧API 3.0文档不覆盖新数据来源。
- 字段语义必须区分“文献报道的水体/水族推荐GH区间”与“可作为硬性排除条件的生理耐受界限”，不能把15dGH以上机械判高体鳑鲏绝对不安全。原版参考书具体页文及独立科学Reviewer未验，三条尚不得写入会触发硬冲突的正式hardnessDgh；新增已审0/正向许可0。证据`docs/05-validation/AQUA_FISHBASE_THREE_GH_ORIGINAL_REF_LICENSE_SCOPE_20261121.md`。

## 2026-11-21 · 首发GH合法数据差分与“可研究≠获准入缸”
- 混养首发固定30对象包含26鱼、4无脊椎；现缺已审GH共12对象（8鱼、4无脊椎），不是12种鱼。来源研究应复用现有SpeciesKnowledge字段并优先合法结构化专业源，不建平行知识库。
- 可见物种GH数值必须以精确学名/品系、来源原文与版本、原单位、野外环境或人工长期饲养适用条件、再分发许可和独立字段审核为门禁；GBIF仅辅助学名身份；Aquarist Atlas Facts API不承诺GH且禁止未经许可整库镜像。FishBase首页/接口/镜像间的许可版本与发表限制存在差异，未核定时只能保留内部引用候选。
- 新增 GH 字段审核通过也不能自动升级正向混养PairRule或入缸授权；真正用户鱼缸和实体iPhone须实际保存读回并独立验收，桌面Safari缩窄或当前页面无原住鱼均不能代替。现有正向许可及G3/M0/Production门禁继续BLOCKED，证据`docs/05-validation/AQUA_W3_LAUNCH_GH_SOURCE_PERMISSION_REAL_DEVICE_GATES_20261121.md`。

## 2026-11-20 · P0三项问题合并收敛，先检索与证据输入
- 三个问题作为同一闭环处理：**语义召回不足、专业原文上下文被截短、Writer/Reviewer关系验证链过复杂**。执行顺序固定为：先修真实语义检索和证据上下文，再简化生成链，不能倒序。
- 第一阶段：BM25＋真实多语言Embedding/RRF，先做四领域Top-5独立检索验收；不把Qwen改写关键词当语义向量。第二阶段：仅对来源许可明确为CC-BY-4.0的PMC全文，保留同一来源的连续父级上下文窗口、原文SHA、表示URL和窗口偏移，并把同一窗口传给Ranker/Writer/Reviewer；其它来源仍仅用已核短摘录。第三阶段：检索与证据输入通过后，再收敛为一次Writer＋一次独立Reviewer，仅审核新主张，旧已审事实不重复全文审批。
- 当前：CC-BY上下文传递已在本地代码和合同测试通过；真实Embedding尚未安装，四域中文BM25有限相关候选仍0/5；生成链简化尚未开始。G3/M0/Production继续阻断。

## 2026-11-19 · 最新正式 P0：统一知识接线 → 多语言混合检索 → 独立检索验收
- 先复用已有 Reviewed 物种结构化字段、已审养护关系和具备来源身份的专业短原文；不为每个问题建立人工事实库，不提升 pending 或未审核许可。
- 开放文档须建立原文 ID、SHA、URL、版本、对象/条件和审核权限的统一检索合同，采用 BM25＋真实多语言 Embedding 检索后再做对象/条件/结果一致性重排；物种数值继续精确字段查询。无真实 Embedding 时要标未就绪，不能拿模拟向量报告成功。
- **独立检索验收优先于模型回答**：陌生四领域查询只测 Top-5 来源有效召回（目标≥90%须有足够有效来源分母）、错对象、条件覆盖、速度。检索通过后，Writer→独立 Reviewer 仅审核新 subject/condition/relation/outcome/polarity 和有增益下一步，控制模型次数及网络超时，危险操作仍须单独授权。
- 当前只是正式路线及本地原型，未接通真实向量模型/生产 RAG；G3、M0 与 Production 不放行。证据 `docs/05-validation/AQUA_RAG_P0_HYBRID_RETRIEVAL_OFFICIAL_SWITCH_AND_BASELINE_20261119.md`。

## 2026-11-19 · 全域知识获取与回答职责四原则（用户正式决策）
- **物种与混养事实**：先复用当前已审核结构化事实，再从许可允许、可版本化的专业数据库/数据表/API按对象、品系、生命阶段和字段进行差分接入；网页逐篇摘录不得作为默认批量生产流程。新库学名匹配和未审核摄食事实不自动给入缸许可。
- **养护知识**：先复用既有34指南及已审专业事实、合规结构化养护数据；指南draft只能作为检索提示，不能自动提升为出版社科学事实或操作许可。仅存在具体原因、条件、结果、阶段或高风险操作的证据缺口时，定点补可信出版社原文。
- **Ask Aqua**：保持LLM-first动态问答与历史理解，依据已有事实解释「可能原因→条件区分→有信息增益的安全下一步」；不得为每道题重新制作事实库或按预制题目输出。结构化事实、Publisher原文、用户本轮观察三者保持不同来源身份。
- **审核职责**：已审且版本/对象/条件一致的字段可复用，不因每次调用都重新走多轮全文科学签核；模型新生成的专业因果、外源新增事实及跨用户观察的支持/削弱结论仍需独立依据审核。药物、实际加鱼、涉水电气、任何物理操作单独由许可门禁决定，不能因「有出处」直接放行。
- **发布与性能**：只有证明本地数据无法覆盖用户关心的具体关系才触发有限外部原文补证，普通质量失败、Reviewer拒绝、主题相似都不是搜网页许可。当前这四项是架构方向与本地规则，不代表现有数据已全部接入或G3已达标。

## 2026-11-18 · Aqua当前没有商业化（用户直接确认）
- 当前是非商业研发与验证阶段，不再将商业授权作为所有数据源的统一前置门槛。FishBase的CC BY-NC 4.0可用于符合许可条件的非商业使用；每条来源记录必须保留原许可、署名、版本、引用和非商业限定。未来转收费、广告、赞助等商业用途之前必须重新审计与迁移/取得相应授权。
- Seriously Fish允许个人阅读和有限署名引用，但其官方政策仍要求批量复制多个物种档案前取得许可，非商业也不例外。数据集复用权与专业混养事实审核仍然是两个独立门槛。
## 2026-11-18 · 混养/物种以专业数据库为主、AI补充（用户明确决策）
- Scope：Species Knowledge和Compatibility。优先复用现有Reviewed资料，再接入取得合法授权且版本化的专业结构化数据，按字段与身份映射；仅对结构化来源未覆盖的高危关键缺口，开展定点专业原文调查。禁止逐篇AI搜索与0-1摘录作为默认全物种补证流程。
- 物种字段由有源数据负责，独立确定性引擎负责四态混养和入缸许可，AI只解释依据与条件，不生成安全结论。Care开放问答已有LLM-first原则不受此混养决策改变。
- GBIF及Catalogue of Life主要用于学名身份，FishBase是鱼类学/生态候选，Seriously Fish补充观赏鱼养护，AqAdvisor仅参考方法；取得数据的权限、覆盖字段和配对适用性必须分别验证。用户实时查询优先走本地已审缓存，不为每次提问重新联网找资料。


## 2026-11-18 · 全物种混养专业证据是字段级×对象/阶段×配对范围的科学工作，不是批量打reviewed
- Aqua当前目录486对象：现有fish-only混养域308，其余178包含虾螺等无脊椎48、水草66、珊瑚43、爬行类10、造景11；鱼虾、鱼苗等跨域混养不得假装已由fish-only引擎覆盖。每鱼的8核心字段（水体/温度/pH/成体体型/空间/社会行为/领地/捕食）必须有确切物种或已批准品系身份、适用条件和专业依据；没有特定捕食对象记录不等于不会捕食。
- 本次覆盖审计对308×8=2,464个字段逐项留状态：1,271原Authority已有reviewed类标记，1,193缺失/身份限制；121鱼8字段全有已审标记，不代表全都科学再审核。直接配对规则与「单物种事实推断的配对建议」严格分开，21条pair专属规则中18为`rule_inference`，3为`pair_rule`，并非21份实证研究。优先高危对象，不生成批量“可以混养”名单。研究报告`docs/05-validation/AQUA_ALL_SPECIES_PROFESSIONAL_EVIDENCE_SCOPE_AND_HOLDS_20261118.md`。

## 2026-11-18 · 混养“资料不足”先区分用户缺测与系统缺证，不使用伪模拟安全分数
- 对真实用户展示`insufficient_data`时，优先判断当前鱼缸长宽高是否缺失，不能将`unknown`直接标成「缸长不足」，不能凭默认60L、24°C、pH6.8和任意体长/容积公式生成「安全充裕20%」或「物种资料都不足」之类判断。真实已审核物种核心档案应继续用作有条件的说明，不能因鱼缸一项未填而说没有任何物种知识。
- **用户只需要补自己能获取的实际数据**（一次提供长×宽×高和确实测到的参数），原文SHA/独立Reviewer/变种身份、捕食阶段、真实配对风险由产品系统负责；缺失字段不能要求新手自行「补专家结论」。允许有证据的`caution`，不等于发放入缸许可。局部更正和真实Chrome390/1440证据`docs/05-validation/AQUA_COMPATIBILITY_TANK_MEASUREMENT_FALSE_FAILURE_20261118.md`。

## 2026-11-18 · 物种图鉴默认新手可读，混养四态由独立依据决定
- 物种详情第一层先答“适温、最小空间、同类数量、混养依据是否具备”；专业水质与食物细项保留可展开，不要求新手先理解pH/水体量纲和专业英语。未经逐字段核验的物种信息应显示明确缺口，不用通用食物、群体规模、水温等假数据填空。已认可 Gemini UI 结构保持，优先调整内容层级。
- 混养是独立可判定产品主线：可以混养、谨慎混养、不推荐、资料不足四态；真实已审核完整档案或经审核的关键字段组可参与有条件推断。身份待核、关键条件缺失不能因为模型/目录推断被升级为添加许可；不能为了“覆盖全物种”伪造专业资料。相关本地基线与真实验收 `docs/05-validation/AQUA_SPECIES_BEGINNER_AND_ALL_COMPATIBILITY_AUTHORITY_20261118.md`。

## 2026-11-16 · Aqua G3 首答按提问意图和已审原文关系判断完成度（本地试验）
- Aqua 的首答不是“找到相似资料就算答完”：对 WHY/解释相关性，已审出版社原文必须被区分为有依据的一般可能原因、可解释现象的一般规律、提示性迹象、仅复述症状。一般规律有价值但不假装生理机制；迹象不等于个体病因；纯症状复述即使引用真实也不能判完成。源事实与任务完成度分别验证，涉及药物/混养/涉水电气仍独立审批。
- 本地源关系分型已获真实 React/SSE 鱼/水草首答证据，专业内容总体/性能仍FAIL，正式环境未开启。证据 evals/aquarium-qa/AQUA_G3_FIRST_ANSWER_EVIDENCE_TASK_REAL_QA_20261116.md。

## 2026-11-11 低风险常规养护分级准入（产品负责人已确认）
- Aqua 不再将203条待审Care中的每一个日常处理动作一律阻塞到专家全量签名后。继续维持**事实引用≠动作许可**，但允许**狭义、低风险、原文直接支持、适用条件明确、当前Care源码SHA一致、程序化独立规则核对通过**的常规人工养护建议。
- 首批已本地真实3000验收的低风险操作片段：`care02:manual-hitchhiker-removal`（新水草尚未入缸、可见小螺卵团的轻柔手工移除）和 `care08:soft-pad-film`（仅缸壁附着绿膜、材质兼容、无夹砂时的柔软藻擦）。每条均提示前提、禁忌、复查/停止，且明确**程序准入不是专家签核**。两篇完整Care02/08仍pending/HOLD。
- 调光调温、换水比例、药物、混养、UV、滤桶拆卸和湿电气等中高风险操作不得被上述许可覆盖；继续由独立安全规则/专业审批。源码参考 `scripts/aqua-rag-m0-low-risk-care-authority.ts`，实际状态以CURRENT_STATE/ACCEPTANCE为准。

## 2026-11-11 Ask Aqua 条件式养护指导（产品目标）
- 首答解释问题，再由用户按鱼缸的可见现象选择分支；选中后给该分支有依据、有权限的分步措施以及复查/停止条件。不强制前置弹窗或专业填表，不混合不同情况的处理步骤。
- 待审材料不能成为实际操作许可；药物、混养、涉水电气等继续由独立规则审批。详细契约：docs/decisions/AQUA_RAG_CONDITIONAL_GUIDANCE_PRODUCT_CONTRACT_2026-11-11.md。


## 2026-11-03 Ask Aqua RAG 产品纠偏（新反馈优先级）

用户最重要的未达成体验是**正常 AI 式连续水族问答**：输入任意普通问题，先关联已有知识和对话事实，再直接解释原因、必要时提供安全下一步；不能依赖预制问题，也不能以“请补资料/观察”代替低风险问题答案。局部Schema/Mock/检索PASS不能当产品完成。现有V2 Shadow尚未接正式问答路径，M0发布仍FAILED。下一次Product应先提出真实多轮端到端对照的唯一有界阶段，而不是继续追逐最新一条局部prompt或规则缺陷。纠偏全文与现有证据：docs/decisions/AQUA_RAG_CONVERSATION_PRODUCT_RESET_2026-11-03.md。此传达不授权付费调用、重构、Production/GitHub发布。

Updated: 2026-10-23  
Status: CANONICAL

## Product promise

Aqua should know the user's current aquarium context and help the user make the next safe, useful decision.

The primary product value is not “more aquarium information”. It is:

1. **Can I add this species to my current tank?**
2. **Why is it safe, conditional, or not recommended?**
3. **What should I do next?**
4. **How do I carry out common care tasks step by step?**
5. **What should I observe after the action?**

## Primary users

Aqua is designed first for ordinary aquarium keepers, including beginners who may know only:

- tank size;
- room temperature rather than exact water temperature;
- current livestock;
- the species they want to add;
- visible symptoms rather than professional measurements.

Professional measurements may improve a decision, but they must not be required by default when reviewed authority already supports a useful conclusion.

## Core product surfaces

### 1. Compatibility

Turn simple tank + livestock context into a deterministic decision:

- 可以混养 / 条件混养 / 不建议混养 / 需要关键信息;
- one primary reason;
- one immediate action;
- ordered secondary actions only when needed;
- reviewed evidence and recheck/stop conditions in the detail layer.

### 2. Species Knowledge

Provide species facts that are useful for real decisions, with source provenance. Identity, environment, social/group, space, feeding, behavior and care facts must remain distinguishable from guesses or template-derived placeholders.

### 3. Care Q&A and Guide**Answer-engine principle — LLM-first, RAG-augmented.** The language model is the primary conversation and answer engine; retrieval supplies better aquarium-specific information rather than acting as a whitelist of questions the model is allowed to answer. Aqua searches its own knowledge first, supplements with trustworthy external sources when needed, then asks the main model to synthesize a direct answer using the current conversation. For ordinary low-risk questions, if no adequate source is found, the model may still provide conditional general knowledge clearly labelled as unverified for this exact fish/tank; it must not fabricate citations. Pending Care material may be shown as unreviewed context, never as approved treatment/action authority. Compatibility verdicts remain deterministic; high-risk diagnosis, medication, dosage, electrical danger and equipment interventions keep their existing strict evidence/safety boundaries.



**One natural-language Q&A entry, one simple illustrated Guide hierarchy.** Users should not need to click a separate “搜索指南” button or complete an extra interaction flow to reach useful information.

- **Ask Aqua:** answer the entered aquarium question directly through one LLM-first orchestration path: understand the question and history, retrieve relevant local Care/Species knowledge, search trusted external material when local evidence is insufficient, then synthesize a useful response. A knowledge gap is not a refusal condition for ordinary low-risk questions; clearly labelled general model knowledge is allowed, but cannot masquerade as verified evidence. Never equate a missing exact-title match with an absence of relevant knowledge.
- **Illustrated Guide navigation:** mark six ordinary problem areas on the aquarium diagram; one tap shows the relevant existing published guides. The map is a category index, not an automated diagnosis of the user's fish. Keep the complete published guide catalog accessible; preserve manual title filtering only as a lower-prominence optional tool with a nonempty navigation fallback.
- **Guide detail:** show available current illustrated procedures, care stages, observation criteria, cautions, evidence-review status and source references directly as a readable document. Do not require an additional symptom questionnaire, step-completion wizard or “next step” interaction to read it.
- **Personal context:** use the actual current aquarium where available, never infer an illness or fabricated fish/tank history from the illustration. These UI choices do not expand permission for unsigned treatment or change deterministic Compatibility decisions.

### 4. My Aquarium

“My Aquarium” represents **now**:

- current livestock and tank context;
- current risk/state;
- today's tasks;
- reminders/rechecks;
- add-fish / Compatibility actions.

### 5. My Collection

“My Collection” represents **accumulation over time**:

- species keeping history;
- wishlist;
- saved care guides;
- memorial/history records;
- milestones and long-term personal archive.

It must not duplicate the current-tank action center.

### 6. Aquarium Q&A / Knowledge Retrieval

Aqua should answer aquarium-domain questions beyond the fixed Care Guide catalog without becoming a general-purpose chatbot.

- in-domain questions use the structured Aqua knowledge base first;
- a knowledge-base miss does **not** mean refusal when the question is still about aquarium keeping;
- low-risk knowledge gaps may use trusted external retrieval;
- high-risk care/treatment gaps require authoritative evidence retrieval plus the existing evidence/execution gate;
- out-of-domain questions are cut off rather than routed to unrestricted general chat;
- recurring knowledge gaps become inputs to a reviewed knowledge-completion queue, but runtime retrieval never auto-promotes content into canonical knowledge.

## What Aqua is not

Aqua is not:

- a generic aquarium encyclopedia with no decision layer;
- a manually maintained pair-by-pair compatibility table;
- a free-form LLM opinion system;
- a medical/veterinary diagnosis substitute;
- a social/community product;
- an SEO system whose copy can override Product Truth;
- a product that requires users to own professional test equipment before it can help;
- a product that hides uncertainty by inventing facts.

## Product success principle

A user should be able to arrive with a real aquarium question and leave with:

**a clear decision → the main reason → the next action → a concrete recheck point.**

Technical details, confidence/provenance and secondary evidence belong behind progressive disclosure unless they are required to prevent a dangerous misunderstanding.
