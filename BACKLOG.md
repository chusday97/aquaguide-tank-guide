# Aqua Backlog
## CURRENT PRODUCT P0 · 2026-11-21 · 唯一混养执行主线 M1→M2（本节优先于下面的历史P0）
- [x] **旧测试实际回归修复**：原partial Field Authority测试在当前正式Domain中对`species_runtime_profile_missing`错误要求“非资料不足”，现按真实当前科学门禁修改断言（字段依旧有效、资料不足、不得直接入缸），而非删除旧测试或放宽PairRule。`test:compatibility:field-authority-approval`、`:persistence`已PASS并入唯一验收入口。
- [x] **M1 唯一入口收敛**：现有混养Domain服务、正式FieldCoverage/SpeciesKnowledge、已有独立Field Reviewer和唯一`npm run -s test:compatibility`整合为当前活动路径；不新建RAG/科研状态机、不删除旧工作证据，历史文献Ref与“下一P0”均是科研Backlog，不能抢产品优先级。RAG M0保持独立BLOCKED。
- [x] **M2现有审核数据进入真实产品验证**：本地完整Catalog三鱼麦穗鱼/精灵鼠/越南爬岩鳅，原24个核心字段已审且有源，正式计划添加逻辑25°C不推荐→22°C资料不足，缺正向配对依据时确认仍不可入缸。测试已并入唯一正式`test:compatibility`回归。
- [ ] **M2实际数据覆盖增量（当前真正阻断）**：从真实身份明确且具可合法复用的专业来源里筛选**最有产品判断增益**的字段，独立Reviewer字段级审核通过→正式字段读取→复验上一组三鱼及全新两鱼组合。要求至少1个新增、可追溯、适用条件明确的reviewed字段才能记为M2数据增量完成；本轮新增0。现有27项源线索（GH15/摄食12）不满足自动科学批准资格，不能强行提审为PASS，优先找真正支持直接养护关系的合法结构化来源。
- [ ] **M3配对有效性**：选真实高频低风险组合，逐对证实温度/pH/GH、行为群体、成鱼/幼鱼、领地、空间、直接配对来源；有独立正例再允许绿灯；缺源者展示资料不足并保留有用风险解释。无“人为制造绿色结果”。
- [ ] **M4真实网页**：同一正式页面选择两鱼/三鱼、右侧栏查看条件/证据、更新判断、失败路径、保存与刷新读回；本机隔离Safari局部历史PASS，但本轮未获得新的实体iPhone或用户实缸PASS。正式部署需单独授权。

## 2026-11-21 · B1/B2下一阶段从“缺文献”转成“已有审查证据正确交接”
- [x] 修复已有Ref118437原PDF审核没有进入B2的首处偏差：复用4条源行原审（2条全文观察PASS，2条未获原文仍HOLD），纠正鱼卵胃内容物≠确认鱼卵捕食，原25项任务和正式入缸权限不变；独立源审SHA和混养回归PASS。
- [x] 从15项GH检出同一书目Ref30491且同硬度5–19的9条，设来源级重复HOLD，不把它们当9项已验证长期饲养硬阈值；B1原书下一步只需先核该同源范围是否针对不同物种明确成立。
- [ ] **科学下一执行点**：4组GH引用中优先核Ref30491重复9条的原书物种条目是否具有个别适用条件；另6条按生命阶段/推荐vs硬极限对照。原文合法访问不足时可用具相同明确语义的合法专业资料，不再反复查已一致的FishBase数值。
- [ ] **B2**：优先核6条无脊椎或未定猎物原研究与生命周期/实际对象；公子小丑原文观察已接通，仅等待正式独立Reviewer（不得误当鱼鱼风险）；3条植物碎屑仅营养域。个人真实鱼缸/实体iPhone以及G3/M0/Production仍各自未验收。

## 2026-11-21 · B1/B2已完成原始来源与证据角色分型，独立科学审核仍OPEN
- [x] B1实际核对15个FishBase物种页GH与v24.07字段数值全一致，4个文献Ref完整；其中13原名一致、2通过FishBase同SpecCode异名表确认新接受名；原Aqua物种ID不改。原始网页URL/SHA机器保存，没有镜像全站或复制原版书籍。
- [x] B2逐条审10种鱼56条FoodItems，逐字段匹配书目Ref/阶段；3条实际仅营养或碎屑而非吃鱼，转营养资料候审；6条无脊椎/未定猎物、1条鱼卵生命周期有来源，但均未有明确具体鱼类猎物SpecCode。新审稿交接维持原25项ID，全部科学审批HOLD。
- [ ] **下一科学P0**：按4个dHRef归档的每条原版物种养护上下文核定GH是推荐/环境/硬耐受，并交现有独立field Reviewer；获证据前15/15不加入会触发硬冲突的正式GH。
- [x] 公子小丑`Ref118437`的原始论文已在既有2026-11-18科学源审中逐页核验并在本次接入B2；原文明确提供护卵行为的可能解释，不能把鱼卵胃内容物直接当成鱼卵捕食风险。其他6条未定/无脊椎猎物的原始研究适用性仍OPEN；3条藻/碎屑仅留营养域。科学Reviewer许可仍0。

## 2026-11-21 · 新P0：308鱼全覆盖差分已完成，按4个安全批次继续
- [x] 批量复用已审Aqua308×8+GH、FishBase现有快照、GBIF与TroPHish已存合法来源，实际审计2772槽，发现27项增量来源线索；2项重复物种身份HOLD，25项进入独立源scope/适用性候选队列，0新增科学批准/PairRule/生产写。建立机器JSON+CSV、报告与快检命令`npm run -s test:compatibility-source-diff-308`，原50字段队列未覆盖。
- [ ] **B1/P0**：按4个dHRef专业书目批核15项GH数值的“环境/推荐/可硬阻断”语义、原版对应物种上下文、生命阶段和许可证。不能给旧GH硬冲突增加未批准范围；先前那三种只是15项中的一部分。
- [ ] **B2/P0**：10项饮食/捕食原文Ref与猎物组别、捕食者/猎物阶段的范围审核。没有直接PreySpecCode，不能产生特定两鱼绿色许可；旧50任务逐条保留源角色。
- [ ] **B3/P1**：六组目录重复SpecCode、91身份阻断、101品系范围阻断，借既有GBIF审计和身份规则分批定点核对，坚决不合并用户图鉴/鱼缸条目或错误继承。另6条无精确源需其他合规标准源核名。
- [ ] **B4/P1**：对125条真正缺源字段、领地行为/最低缸容量与生命阶段，选专业结构化许可来源和有原文支持的特定条件审核，不能从最大体长/一般饮食凭空推最小缸容。实体iPhone/个人实缸及G3/M0/Production各自单独门禁。

## 2026-11-21 · FishBase三项GH已锁原出处和非商用授权；唯一待审为科学适用角色
- [x] 不再仅靠索引/错误403推断：3项FishBase真实物种页HTTP200、逐页SHA、v24.07 STOCKS dHMin/dHMax/dHRef与reference书目3/3对齐。FishBase官网及快照非商业CC BY-NC4+署名回链条款确认，旧API3.0为旧渠道表述，不再笼统认为全部数值禁止公开用于非商业。
- [ ] P0仅针对这3条原书对应物种页或版权许可的等效水族专业来源做独立科学field-review，逐条判`reported_environment`/`recommended_care`/`hard_tolerance`、生命阶段与反例；高体鳑鲏10–15旁存在更高硬度繁殖记载，不得据此自动生成硬性`gh_range_conflict`。
- [ ] 只有Reviewer确认长期饲养及GH区间的用途后，才由原SpeciesKnowledge审核流程定点升级；授权前保持原字段空，鱼鱼直接正向规则仍0。未开展真实用户个人缸/实体iPhone验收，G3/M0/Production仍BLOCKED。证据`docs/05-validation/AQUA_FISHBASE_THREE_GH_ORIGINAL_REF_LICENSE_SCOPE_20261121.md`。

## 2026-11-21 · GH字段来源权限审查与实缸/iPhone OPEN
- [x] 对固定首发30种物种做独立GH核查并纠正口径：26鱼+4无脊椎，缺GH12为8鱼+4无脊椎；12条来源研究候选全登记，3精确FishBase学名环境dH线索，9条品系/身份/无脊椎域/许可HOLD。安全回归PASS；没有候选提升为reviewed或正向许可。
- [ ] P0对3项FishBase原始文档与数据许可差异（CC BY-NC4站点/NC3 API/镜像非发表）核实来源原文SHA、二次许可、参考文献与长期人工饲养GH适用范围，独立field-review后再决定是否入库，不得仅凭索引片段。
- [ ] 对剩余9项逐项处理品系身份、无脊椎审核域扩展、源范围冲突与使用权；不能照抄汇总网页，更不得批量抓Aquarist Atlas/SeriouslyFish。
- [ ] 当前连接Aqua个人浏览器页面实际原住鱼0且容量/水温未记录；待有真实已保存鱼缸数据，独立安全复核个人实缸。实体iPhone Safari缺可控测试设备，NOT_TESTED，不把desktop390px当真机。

## 2026-11-21 · W2真实Safari三鱼与依赖审计完成后的下一门禁
- [x] 两个混合测试用户路径已迁移正式compatibility.service，14 Case+用户结论回归PASS；旧21母集保留、实际direct-engine剩19、其余历史单测独立保留。
- [x] Scratch44逐项SHA/输出引用审计：32脚本对应50个仍存在的外部UI/图片输出；全部HOLD，归档0删除0，动态/手工消费者及唯一证据替代关系仍不能证明。
- [x] 原生桌面Safari390px隔离仓储三鱼真实save/reload/决策/阻断/右侧栏通过；修复normalizeAquariumRecord丢失pH/GH并新增正反数据回归。注意不是用户日常Safari数据或实体iPhone验收。
- [x] 308鱼字段缺口核对：GH仅64已审、244未审/未知；首发30种有18、缺12。专业源仅字段/许可映射，FishBase BY-NC限非商业，GBIF身份用，Atlas只个别事实且禁止未授权镜像；未批量抓取或新增正向许可。
- [ ] 下一项优先12个首发鱼GH及高风险捕食/阶段条件的**许可允许字段级差分审查**，不能靠模型或无冲突自动发放混养正向结论。
- [ ] 用户个人已存鱼缸的授权数据路径、实体iPhone Safari、多日期刷新及跨设备同步另行验收；44个scratch需手动/动态消费者证明和可逆恢复演练后方能提出小批归档审批；G3/M0/Production独立阻断。

## 2026-11-21 · W1审计白名单完成，实际归档仍OPEN
- [x] 本地W1使用现有导入图和npm注册入口对每条Git dirty路径建立保留分类与证据索引，8根静态联合723、其中dirty378；G3 440/248相符，21项direct-engine测试按7类逐项登记。运行`npm run -s test:workspace-w1`需验证每路径完整覆盖、科学/许可/权威保护和0删除/归档许可。
- [ ] W2先核对两项混合用户路径中的旧engine调用是否绕开现行compatibility.service；不改科学结论/不机械迁移其余底层回归。
- [ ] W2对44个scratch试验脚本核实手工/动态消费者、唯一输出SHA、原图来源/许可和完整恢复，审批前均HOLD；其他无静态引用脚本也不得自动退役。
- [ ] 只有依赖与可恢复证据闭环才能提出小批归档候选；本轮不执行stash、clean、reset、git add/commit/push或Production发布。审计报告docs/05-validation/AQUA_W1_RUNTIME_DEPENDENCY_RETENTION_AND_ARCHIVE_REVIEW_20261121.md。

## 2026-11-21 · P0工程主线/Dirty工作树治理（不删除、不一次性提交）
- [x] 只读复核Git本地main：2030条折叠/3473条展开状态、3215未跟踪实体文件、258 tracked修改/3删除；按scripts/evals/docs/public/evaluation/src/apps/ROOT权威初步分流，识别非商业专业数据不可盲目上传。
- [x] 主混养测试入口改为7项正式service/safety gates；legacy engine独立保留；Pygmy有源scope谨慎；435组symmetry和pair ceilings走service；用户结论旧“减量＝可以混养”改为负荷改善但科学证据HOLD，原产品回归PASS；worktree module-smoke兼容Domain并列入口。
- [ ] W1：冻结当前Authority/有效运行代码/验收证据依赖的分组白名单和文件归属；不可按无静态消费者删除688个脚本，也不可无许可提交FishBase等原始来源。
- [ ] W2：当前仍有约21个脚本直接引用legacy引擎，逐项明确“内核单元测试”或“用户服务回归”，仅迁移后者；随后按模块验证src/apps/packages 变更依赖、测试和本地构建。
- [ ] W3：对确认过期且有备份、无消费方的缓存/试验产物提出受控归档/删除清单；未获授权前不执行清理、stash/reset/commit/push。RAG G3/M0另行验收。

## 2026-11-21 · 规则优先混养计算（本地规则与真实Chrome候选试算PASS，后续扩展OPEN）
- [x] 用已审SpeciesKnowledge GH接入原Domain确定性计算、实测鱼缸GH检查、来源/品系门禁与正向proof gate；修正旧时GH冲突断言，不新建引擎。
- [x] 改替代探索candidateQuantity=1的群体假设问题，现有右侧栏展示 GH 交集和假设数量；16组已审候选批量：0→15组展示可进一步调查的替代候选，0绿色授权；科学负例继续HOLD。
- [x] P0真实Chrome390/1440网页/右侧栏：未测pH/GH仍显示3个带假设群体数量/温度pH GH依据的候选，点击替换重算后仍无绿色、真实鱼缸不增加鱼、无JS异常；原2端安全入口PASS。
- [ ] P0继续验证真实已存鱼缸的多鱼数量、生命阶段、实测GH、刷新读回/持久化、Safari真机；本地脚本案例不能替代全部正式用户验收。
- [ ] P0按字段缺口审合法专业API权限：Aquarist Atlas实测有温度/pH/size，缺GH/群体/行为/直接配对；禁止未获授权的镜像/完整抓取，优先已有FishBase等已审核来源和合法增量差分。尚未正式接入外部新API数据。
- [ ] 科学绿色PairRule审核仍独立，不靠无冲突或模型文案自动授权。RAG G3/M0/Production仍BLOCKED。

## 2026-11-21 · 新三组直接来源候选：科学许可未获得
- [x] 首批已审身份/行为/温度pH GH筛选：11单鱼、29数值候选；定位两原Publisher中的3个直接命名关系，旧两组不调阈值。源、负例和Domain本地测试PASS，0/21正向规则。
- [x] 未来新Reviewer请求的来源ID追踪已修：从原Publisher验证队列用pairKey＋关系段落SHA＋URL逐项绑定`sourceId`并断言唯一，不再读取旧派生队列缺失的`sourceId`。历史已发送请求账本的三个null保持真实，不倒填或重发；本次已失败Provider调用仍FAIL CLOSED。
- [ ] 科学P0：取得独立Reviewer有效且可核的全链路关系回执，再核精确种身份、成鱼/幼鱼、繁殖、群体空间、原文适用性和版权/许可；不能靠已有来源短摘录和水质交集发正向PairRule。当前三组全部HOLD，原21条PairRule正向仍0。报告`docs/05-validation/AQUA_NEW_SOURCE_BACKED_POSITIVE_PAIR_DISCOVERY_20261121.md`。


## 2026-11-21 · 两组已审真实组合的科学审结与后续P0
- [x] 逐项检查红绿灯×孔雀鱼、宝莲灯×荷兰凤凰Exact ID、温度/pH/GH、群养数量、成鱼/幼鱼、繁殖领地、实际空间及来源许可；3专业来源5段原文SHA一致；独立Reviewer新任务两组conflict，安全负例PASS，全部HOLD、0新增正向规则。证据`docs/05-validation/AQUA_TWO_DIRECT_FISH_PAIRS_FIELDWISE_SCIENCE_REVIEW_20261121.md`。
- [ ] 后续正向覆盖改为从现有专业资料筛选**三维水质真正存在可用区间、已审行为风险低、精确来源明确的另一批组合**，再独立核生命阶段/源许可并走权威PairRule评审。不应为了这两组产生GREEN而反复更改资料值。
- [ ] 原旧source-only模型回执未知禁止重试；第三方商业使用许可、完整源适用性及真实鱼缸群体/阶段仍HOLD；历史Pygmy Cory、G3/M0/Production BLOCKED。

## 2026-11-21 · 高频配对直接证据主线
- [x] 原Publisher4页/5处原文SHA/4组配对，原已审物种档案对齐（鱼鱼2，鱼虾2域外）；Reviewer真实Qwen一例partial/一例回执未知；4组统一验收皆HOLD，21已审PairRule正向0。测试、新源许可证与状态记录见`docs/05-validation/AQUA_DIRECT_PAIR_PROFESSIONAL_SOURCES_AND_INDEPENDENT_REVIEW_20261121.md`。
- [ ] 唯一科学P0：补齐鱼鱼2组Exact Taxon/阶段/繁殖领地/群体数量/pH/GH/空间与反例，做**独立专业关系Reviewer＋合法引用与出版复用许可审核**，满足后才可提出有条件正向PairRule候选；模型判断不能直接赋权。原Provider未知请求不得自动重发。
- [ ] 鱼虾2组需单独域与品系审批；历史Pygmy Cory全量FAIL、G3/M0/Production仍BLOCKED；无Production发布权限。

## 2026-11-21 · 最新3D场景抽屉/混养替代回归
- [x] 截图鱼缸主要操作界面右侧栏：混养、时间线、设置、名册、生态档案、记录生物、巡检，手机/桌面实际Chrome入口PASS；场景Canvas和缩放容器不拆卸不缩宽；重复混养入口消除。
- [x] 结果先给已审风险及原因，缺正向来源时清楚保留准入HOLD；自动替代初筛必须经真实tank适用范围/行为/水质/长度复核。真实100cm筛除长度需120cm候选；无候选给单养/分缸。安全回归、Web build、API检查PASS。
- [ ] **P0科学覆盖**：21条直接已审PairRule有0条正向compatible；从已有专业结构化数据库/许可来源核验高频直接正向配对，不得虚构、手工一题一模板或无源绿色。真实浏览器筛选可能无合格候选，产品“始终推荐已确认可以混养品种”未实现。
- [ ] **P1/P2**：真机Safari的实际camera zoom值回归、整个站点其他路由及全量Pygmy Cory旧断言、页面性能仍需独立验证；RAG G3 BLOCKED/M0 FAILED/Production BLOCKED，无发布权限。

## 2026-11-21 · 混养正向结论 P0 待办与已验收
- 真正审计21条已Review直接Pair Rule：**0条正向compatible**；不能把没有命中硬冲突等同已证实可混养。原阿卡西短鲷＋红绿灯＋熊猫鼠（3个两两配对无直接正向审核）从旧compatible降为insufficient_data，3项专业缺口由Aqua负责而非用户补论文；仅用户可知的长宽高、pH/水温、明确个体阶段归用户填写。
- 正向许可门禁复核：规范身份、8类已审核行为/捕食/领地字段、逐对直接引用、空间、实际水质与lifeStage；缺任意正向证明禁止绿色/实际planned addition，未新增科学事实。原半月斗鱼×孔雀鱼not_recommended、黑裙鱼×孔雀鱼caution保留；后者加第三未知配对后整体资料不足但已知追鳍提示保留。
- 本轮实际重跑脚本`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`、`test-aqua-positive-compatibility-gap-owner-20261121.ts`均exit0；真Chrome390/1440正向证据UI各exit0，显示“资料不足·暂不入缸”/3组缺直接来源，A缸未加鱼，无JS异常。**完整`npm run -s test:compatibility`仍exit1**，已有Pygmy Cory group/space/prey-vulnerability断言失败，根因和历史先验尚未证明，不能宣称全套PASS。
- 专业配对覆盖仍LIMITED：308适用物种、148有效运行时档案、21直接已审pair（0正向）；数据科学准入不能以测试通过替代真实配对事实。报告`docs/05-validation/AQUA_POSITIVE_COMPATIBILITY_SCIENCE_PERMISSION_GATE_20261121.md`，Production仍BLOCKED，未commit/push/deploy/生产DB写入。

## 2026-11-21 · P0 G3跨轮比较审核交接（最新）
- [x] 查R3字段：3 atomic事实已审≠原文证明USER关注的不同结果；sourceEffectProofAdmitted=false，reviewedBothAlternatives=false，首答仍PARTIAL。
- [x] 真实USER明确两备选→上一轮已审且展示的原文SHA账本→多来源逐条Reviewer；R5实际HTTP第二轮route true、2真实Reviewer调用、双方status unresolved；未展示来源/失败来源绝不跨轮复用。
- [x] Reviewer输入只保留真实新增物理结果（过滤独立时间词和追问元话术）；两来源三结果独立审核无全局人工flags仍需必要第二审，安全负例及API类型检查通过。
- [x] R3 3源真实隔离审核5模型调用含2第二审，Seachem部分观察审得有限相容，Aqueon/Coop证据不足，RAG完整E2E未获PASS。R5新题实际两轮首答/追问仍FAIL。R4 ModelScope首轮网络CONNECT_TIMEOUT单独记录。
- [ ] P0下一项：在真正新观察案例用reviewerMissingSemanticAxes指出第一审哪个明确布尔条件未满足；核对对应原英文条件→结果与USER新结果同对象/变化方向，再决定是否存在数据缺口或Reviewer字段映射错误，不得为R3/R5预制答案、放宽四轴或取消第二审。
- [ ] 产品门禁：四领域首答0/4及History2 0/4尚无新的全面成功证据，G3/M0/Production仍BLOCKED；Reviewer最坏多源5次约84秒，质量和性能独立优化。

## 2026-11-20 · 图鉴完善鱼缸/弹窗与隐藏编辑入口修复
- [x] 图鉴物种详情选择B缸→点击`去完善鱼缸`，精确导航到B的`#settings-parameters`，实际可编辑目标温度25°C并保存/刷新，手机390+桌面1440 Chrome PASS。
- [x] 手机此前headerTools实际`hidden md:flex`，现另设可见“当前鱼缸/编辑鱼缸资料”，桌面入口保留显式文字；B另补尺寸60×30×35保存/刷新，A不变/A-B未加鱼，双视口PASS。
- [x] 图鉴设置模态z120高于sticky toolbar(桌面80/手机10)，两视口可关闭且遮罩未点穿；删除误导性ISU水生分类源声明。
- [x] 未配置参数与硬性冲突时“直接入缸/点击入缸”误导入口禁用，仍只允许原独立风险/操作许可通过后的路径。API类型及Web构建PASS。
- [ ] P2启动性能及G3真实四领域Reviewer/History2仍原BLOCKED，Production没有发布许可。仅局部UI任务已关。

## 2026-11-20 · 最新P2与P0执行门禁
- [x] P2 API完整TypeScript检查及Web完整Vite构建exit0（3350 modules/6.22s）；大chunk仍性能警告。
- [ ] P2首屏：390/1440真实12次任务控件可见约5.9–6.7s，已证React挂载前等待真实内容权威接口（五次1.1–3.7s），需保留来源/版本门禁做性能对照，未关闭。
- [x] P0局部：通用比较意图「两种解释分别看哪些依据」4正3负、旧两侧比较安全负例PASS；已审事实/结果关系权限没降低。
- [x] P0错误可见性：ModelScope截断使空答，现仅返回安全、无原文引用、无操作权限、未合格PARTIAL，注入负例PASS；真水草未新获云Reviewer PASS。
- [ ] P0真模型四域：新首答0/4、有效History2 0/4；疾病缺Reviewer，混养事实/操作拒绝，水质不同结果未证、追问缺独立关系审核，水草实际输出截断。G3/M0/Production继续阻断，不反复同题刷绿。

## 2026-11-20 · 最新验收优先级
- [x] P0 两缸混养精确B保存/返回/刷新A不变，390px与1440px真点击PASS。
- [x] P1 六模块代表性深度矩阵：双视口12/12PASS，涵盖收藏保存/撤销/刷新，混养设置取消及保存读回，搜索浏览器返回与页面箭头返回，详情实际退出。
- [x] P1 本地`content-bootstrap`原503：公开Key连接AquaGuide现有发布库；HTTP200、publication-snapshot、486物种/41养护，不伪造内容、不使用管理员密钥。
- [ ] P2 页面冷启动、网络长尾与API偶发8秒超时进行独立性能诊断，完整Web build/API TypeScript验收，不能将12项代表性测试称为穷尽回归。
- [ ] P0 RAG真实四领域独立Reviewer和History2内容质量门禁仍BLOCKED；正式发布与云端数据写入需要另行授权。

## 2026-11-20 · 二级页四阶段收敛（不替代RAG审核）
- [x] Compatibility漏解构回调导致页面崩溃的真实根因修复；B缸身份/缺失尺寸编辑入口真390px可见。
- [x] 图鉴“点击搜索→选具体品系→原有封面（非新卡/弹窗）”390+1440真实双视口PASS；Search全局候选同路由接线。
- [x] 图鉴混养入口到唯一`/compatibility`；首屏确定性四态、缺失字段、去过度许可文案；返回箭头无可见文字和同缸设置返回栈合同通过。
- [ ] **P0** 完整同任务：选B→实际编辑长宽高→保存→恢复B两鱼→重算→刷新读回→A无变化且无自动加鱼，必须390+1440真实浏览器PASS。当前交互响应随机超时，不得关闭。
- [ ] **P1** 解决本地API `content-bootstrap` 500、页面加载与点击响应不稳定；全站六模块每个点击、返回、刷新双视口PASS（当前串联失败），不得将单页双视口过关泛化整站。
- [ ] **P0 RAG单独门禁** 全新四领域真实 ModelScope Writer/独立Reviewer逐侧来源条件、可见结果、用户观察方向与History2 PASS；注入合同不是此项。无push/deploy。

## 2026-11-20 · UI目标缸与真实RAG关系下一门禁
- [x] 精确目标tankID贯穿Calculator→Domain审核→保存；缺用户可测尺寸/温度直达指定字段、设置保存后恢复同缸原物种；独立安全政策不放宽。两缸/非法返回正反合同PASS。
- [x] 两条真实PublisherSHA来源的适用条件、不同可见结果和USER观察对齐，注入Reviewer正反合同PASS；条件-only仍PARTIAL。
- [ ] 真实两鱼缸390/1440 React连续测试：切缸→缺项→打开对应设置→保存→返回→再次判断和刷新读回；解决当前本地数据未装载/按钮消失。
- [ ] API TypeScript/Web构建取得非超时完整PASS，并确认Dirty差异来源；真实新四领域Reviewer支持/削弱审查和History2仍未PASS，生产不发布。

## 2026-11-20 · 本轮有界修复后的验收缺口
- [x] 本地对比关系防误报：独立两个条件无不同可见来源结果不能再变成COMPLETE；同一 Reviewer/Source SHA 原文条件和USER效果门禁，负例PASS；不得把模型`sourceSupported`当最终Audit PASS。
- [x] 混养自然追问`其中一条/后者`仅恢复USER水族领域，不能继承Assistant自述或实体操作许可；正反回归、API检查PASS。
- [x] 四领域新题首答及新观察SSE已执行，保留原始耗时和实际失败，产品合格0/4。
- [ ] P0：在修复后新的真实请求中收集`atomicRejectionReason`，逐一定位c2/c3最终Audit拒绝字段；旧真实回执缺少理由，不允许声称已找到c3拒绝根因。
- [ ] P0：两种可能性各自原文条件＋独立可见结果＋支持/削弱的独立NLI；新观察必须改变有依据的排序，不得未经必要条件就输出`weakens`。
- [ ] P0：四领域新SSE首答+合法History2、混养追问修复后真网页/React与耗时再次验收；只有各阶段质量通过才关闭G3及发布门禁。

## 2026-11-20 · 三项RAG P0执行结果与未关闭阻断
- [x] **字段级审核合同接线**：比较问题在本地云混合canary中进入同一次独立原子Reviewer；两侧需独立英文原文条件和4轴核验，测试1 Writer＋1 Reviewer、同侧重复/伪造引文拒绝PASS；没有自动放行个体诊断。
- [x] **真实四领域自然问题验收执行**：疾病、混养、水质、养护各一组首次问题及新增观察；8次实际本地SSE，无人工预制答案/无成功导向重试，留存各领域报告与字段级来源。**产品首答0/4、有效两轮0/4**。
- [ ] **P0首阻断**：定位水质`c3`的具体原文/Writer/Reviewer和最终`rejected`字段，解释为何Reviewer四轴与悬浮颗粒侧证明为真但最终未批准；没有字段级拒绝证据就不能改严格校验。
- [ ] **P0 History2**：目前新观察改变支持/削弱方向缺独立关系审核；需要复用已授权原文，真正比较新增观察后才更新用户判断，不能复述上一轮结论。
- [ ] **P0错误路径**：单独复现与归属`answer_contract_invalid`（混养首答、养护追问），以及疾病机器QualityPASS却没有独立专业Reviewer的假通过；不能把HTTP200/页面评分当科学签核。
- [ ] 复验四领域独立主张方向、响应耗时及真实网页，只有全部达到产品验收才讨论正式API/Production。当前Release BLOCKED。

## 2026-11-20 · 新P0：检索结果的任务适用性＋可用首答
- [x] 真实完整问答重新进入G3：修复水质变化和明确否定鱼症状的跨从句对象混淆；新增20项正反回归，保护真实阳性鱼病路由。
- [x] 经独立审核的源事实不自动作为已完成的用户任务；识别“怎么判断A还是B”为distinguish，缺口指向真实水质异常，不引用用户否定的背景症状。
- [x] 本地百炼混合canary首次审核通过有用主张后不再重复Writer；真实同题Writer2→1、Reviewer保持1、总耗时61.1→45.5秒，3个原文四轴主张保留。
- [ ] **唯一P0**：取得单次Reviewer中`questionFocusQuote`、`originalEffectQuote`、`sourceEffectProofAdmitted`的字段级关系和来源适用条件证据，验证两备选结果的真正比较；有事实≠能对本缸归因，不能为获得PASS放宽审核。
- [ ] 自然盲测（疾病、混养、水质、养护）＋真实新增观察History2＋用户可见答案和延迟；旧展示文案断言差异单独核实。
- [ ] 正式网站和Production维持BLOCKED；不改知识数据、审核权限、混养规则、n8n V5、数据库或冻结UI。

## 2026-11-20 · G3本地统一检索接线与四领域验收
- [x] 保留原Dirty成果，新增统一候选检索协调器；仅本地G3双开关接入DocumentFirst，未触碰正式API、混养确定性决策与独立审核规则。
- [x] 调用合同：合成向量测试Rank LLM0、Writer1、独立Reviewer1；真实Embedding未安装时Writer/Reviewer调用数0，明确阻断。审核权限与Publisher SHA、Care237 pending保持不变。
- [x] 创建疾病/混养/水质/养护16题独立source金标和Top5报告；15条已核直接/限定原文正例中中文BM25召回0/15，另1条具体混养组合 SOURCE_GAP。
- [ ] **P0真正阻断**：受控获取真实多语言Embedding后重复四域Top5，达到有真实来源题Recall≥90%、错误对象不得授权、记录耗时；缺少直接配对专业证据必须保留SOURCE_GAP。
- [ ] 上述检索真实验收后，再做Writer/Reviewer关系链收敛、全新四域首答与实际USER追问；正式API/生产发布单独审批。

## 2026-11-20 · P0三项收敛（顺序：检索 → 证据上下文 → 生成简化）
- [x] **许可上下文输入**：仅CC-BY-4.0官方PMC全文保留连续父窗口，最多3窗/窗≤2400字符，绑定sourceContentSHA、windowSHA、表示URL、偏移；不许可来源继续短摘录。上下文已传入Ranker/Writer/Reviewer并保留同窗原文校验。
- [x] **上下文合同测试**：1866字符父窗口切分20个子段，Reviewer引用同窗原文、独立四轴审核通过；非CC-BY、SHA不匹配、错误表示主机全部拒绝。内部Guide上下文不再被过度截断，仍无科学证据权。
- [x] **本地完整回归**：API检查、完整本地build、外部Evidence/Provider/RAG/Rerank/NCBI mock/父窗口/BM25/Ollama合同测试、唯一Stage治理、YAML解析及diff检查PASS。
- [ ] **存储恢复前置**：最新只读审计Mac可用空间约2.9GiB；`/private/tmp`约1.7GiB，Aqua dist仅74MiB。未删除文件；先按归属/进程审计临时目录，确认安全后再释放空间和安装Embedding，不删项目/数据库/历史证据。
- [ ] **P0.1真实语义召回**：获取真正多语言Embedding模型；BM25+Embedding+RRF四领域Top-5独立评测。当前qwen3-embedding:0.6b未安装、Fake-IP下载仍阻断，不能以mock代替。
- [ ] **P0.2检索验收**：有效来源存在的四域Top-5召回目标≥90%、错对象0、无源明确SOURCE_GAP；再接入G3正式检索链。
- [ ] **P0.3生成链简化（检索PASS后）**：收敛为一次Writer＋一次独立Reviewer，仅审核新增主张/关系/条件/结果方向；拒绝后保留可支持部分并明确缺口，不再多轮修prompt/重复审批旧事实。之后再跑四域首答＋真实History2和React验收。

## 2026-11-19 · 唯一 P0 正式切换：统一知识接线 + 混合检索 + 检索独立验收
- [x] **执行通道与唯一Authority恢复**：WebCodex同一main HEAD读回；根Authority 7文件全部同步，16k ActiveChain合法简化，治理/TypeScript/Web构建通过。模型真实不存在的fail-closed回归PASS。
- [ ] **仍唯一阻断P0.1**：经LOCAL 7897代理单次受控Ollama下载仍因198.18.0.10 Fake-IP拒绝，故Embedding没有安装，真实多语言混合召回和四域检索验收仍不能标PASS；后续需安全正常公网解析的模型通道或经许可/费用确认的供应商。

- [x] 修改唯一 Active Stage 中下一执行点，并核查现有 30 Publisher短引、306内部指南段及1715 canonical 单元的真实权限，不新建知识库、逐篇摘录或升格237 pending。
- [x] 建立本地 BM25+可选向量 RRF 源候选检索、SHA源版本检查、只限localhost的Ollama embedding适配器，以及4领域真实中文检索独立基线：Top5 有限相关候选 **0/5**；英语词面正例PASS，模拟向量合同PASS但不能记真实语义召回。
- [ ] P0.1 恢复真正的多语言Embedding：本机Ollama拉取`qwen3-embedding:0.6b`被Fake-IP(198.18.0.10)非公网重定向阻断；只能通过安全可信网络路径或明确费用/权限的替代接口取得，禁止多次盲重试及擅自改全局网络。
- [ ] P0.2 来源统一和盲测：保持合法来源SHA/权限，真正用embedding+BM25召回和对象/条件/结果重排；四领域新题有效来源 Top5 召回目标≥90%，错对象/高风险虚假许可零放行、SOURCE_GAP明确、耗时可复核。
- [ ] P0.3 检索PASS后，修Writer→独立Reviewer的新关系字段矩阵、两必要模型调用预算/ModelScope连接失败，四域真实首答＋USER追问、React 390/1440 验收。G3/M0/Production继续阻断。

## 2026-11-19 · 四领域Source×USER质量闭环 P0，局部G1/G3与误报修复完成
- [x] 盘点已Review但未进统一RAG的四域专业事实：可独立直接Review的Care目前仅2条Merck/Aqueon，**已接入2/2，遗漏0**；物种已Review字段819已入索引；30已有Publisher短引文中多数只通过来源审计，237 Care pending/23原子无关系证明不升级。无新数据库/网文摘录。
- [x] 实做不同于旧测试的鱼健康、椒草、水质、设备4题×首答+新USER观察，记录Source、Qwen Writer、独立Reviewer、最终文字/质量及耗时；产品有效首答**0/4**，无合法完整history2（0/4），水质机器假PASS已作为阻断，不掩饰。
- [x] 确切失败定点修：用户否定`鱼没有浮头`不再触发鱼病Clinical source；已有Catalog水草群名「椒草」能用于G1且在动态DocFirst路由前纠正；修改后水质可取3条对应原文、植物2条原文，Writer/独立Reviewer实际运行，仍分别因`no_independently_admitted_discriminator`／`independent_source_task_incomplete`拒绝完整PASS。causal真实History2要求独立Reviewer+taskComplete，不再凭HTTP200/相关链接/机器PASS继续对话。
- [ ] **唯一P0**：在既有文档中对齐当前USER关心的具体对象/条件/结果及相反方向，由Writer生成真正有信息增益的动态比较，由独立Reviewer逐项判定来源蕴含；修DocumentFirst同题多次模型调用和ModelScope传输长尾，不撤审核。随后另取四领域新题×真正合格History2、React390/1440真实页做发布门禁。设备「不做带电拆装」被安全HOLD的读写意图区分另需专门正负安全测试，不为提质无证放行。G3/M0/Production仍BLOCKED。

## 2026-11-19 · 已审环境事实→设备必要性：单点P0局部关闭
- [x] 输入「孔雀鱼需要加热棒吗」不再错误进入病因诊断：正式Review物种environment字段的「温度范围」可被「需要加热棒/恒温设备」一般用户语言索引命中（FishBase 18–28℃）；跨物种4条真Express SSE QA PASS，8项旧症状上下文仍正确回答。无预制孔雀鱼FAQ/新增知识/付费模型调用。
- [x] 已审单物种分支严守唯一物种、SourceRegistry reviewed、范围数值与电气许可HOLD。React390/1440真实浏览器见正确首答、有效专业来源、FAQ式标题而非「应急处置」；QA/API/Web和负例PASS。
- [ ] **主P0继续**：已有水草/水质/设备/鱼健康专业原文选段与用户实际对象、条件和结果的可靠对应，Qwen新主张独立Reviewer及真实连续追问；不能以这次结构化单字段成功冒充通用RAG。原四领域新首答0/4和生产G3/M0阻断保持。正式受保护发布需要单独确认，未推GitHub或Vercel。

## 2026-11-19 · 四领域数据联邦检索与全新首答/追问门禁：源文在库，G3质量P0未关闭
- [x] 列清索引1715（819已审Species、154已审compat支持、503 citation、237 pending Care、2直接Reviewed Care），文档28原核Publisher片段+2已审Merck/Aqueon短原文联邦投影；其它31条原文候选中23未通过原子关系审核，不借“已有资料”名义直接晋升科学许可。
- [x] 全新4域首答真SSE诊断：**0/4用户QA PASS**；鱼健康UND_ERR_SOCKET 65.031s，水草G1误非水族，水质ModelScope连接超时，设备air pump膜片源错配filter/柜体。追问日志存在但旧脚本错误携带失败首答入history，修`qualityStatus=pass`+来源+最终result通过才允许连续验收。修通用G1水草Catalog语境后，复测水草首答8.588s/追问33.098s仍0/2 QA；已看到专业水草原文可检索，但首答没引到准确来源。
- [ ] **下一真实P0**：只修已有原文的对象对齐/排名和安全因果关系审查（filter≠air pump、水草缺素和老叶变薄关系），ModelScope连接失败与耗时分别记录。再使用完全新题执行严格首答QA PASS才能传history的四域盲测和React390/1440。严禁把23条缺独立原子关系证明的来源候选或237个pending Care单元晋升权限，不能关闭G3/M0/Production。

## 2026-11-19 · 两次模型职责与延迟边界局部完成，真实可靠性仍是P0
- [x] Product＋Engineering联查原ModelScope每次55秒与Kimi总115秒导致独立Reviewer可耗时43秒以上，没有明确联合时间配额；不归咎于知识库数量。
- [x] LOCAL多Reviewed分支改为Writer动态新主张≤18秒→独立Reviewer仅审新主张≤18秒，40秒共享、≥12秒Reviewer预留；此分支关单次网络重试，失败保留已有Verified事实并PARTIAL，不降低科学/实体操作权限。模拟transient/cancel/no-valid-Writer/reviewer failure正反PASS。
- [x] 真实ModelScope+SSE新首答/真实追问2/2 QA局部PASS（21.070/16.972秒），未抓Publisher原文、独立Reviewer真实执行，模型调用2次、无人为额外重试。
- [ ] **唯一P0继续：在相同受控上限下，使用4个陌生领域×首答/USER追问以及反转观察验证答案质量与延迟波动，不重试到偶然PASS；真实React390/1440验证操作/加载/中断和来源。** 先前4域0/8及3轮反转QA失败仍有效，底层ModelScope网络偶发连接失败并未被40秒预算修好。未满足发布条件G3/M0/Production仍BLOCKED。

## 2026-11-19 · P0交接规则局部修复；真实QA稳定性仍未验收
- [x] 关闭已证实程序误拒：Reviewer前单条新主张必须捆2个来源、独立Reviewer附加`unsupported`连坐删除、Harness新问首轮误判追问；改为每条精确引用、多源整题覆盖及拒绝/授权严格分层。
- [x] Merck/Aqueon原已审正反条件可在**真正有Reviewer支持的新关系/已审核注册来源**下展示；明确问下一步的自然行为持续时长核对经既有安全/增益二审才放行。真SSE陌生「下一步看什么」首答1/1 QA PASS，13.748s，未联网抓文章或授权分隔/药物/加鱼。
- [ ] **剩余唯一产品阻断：重复稳定的首答+追问质量/延迟**。同一次后续USER追问遇ModelScope UND_ERR_CONNECT_TIMEOUT→PARTIAL FAIL；另问重测首答 no_useful_next_step/55.651s QA FAIL，追问QA PASS，整体1/2。先重新评估Writer交接是否任务过载、独立Reviewer43秒长尾与网络传输责任，不再为凑一次绿色增加模型重试。全新跨鱼健康/植物/水质/设备8轮和真实React390/1440仍必须通过才解除G3/M0/Production BLOCKED。无新知识库/原文批量摘录。

## 2026-11-19 · 现阶段唯一P0：多事实新关系审核通过≠用户任务已完成
- [x] 真实双鱼pH关系拒绝理由已取到：只有范围和交集可证，难以维持“最佳生长稳定水质”的额外专业机制无据，Reviewer正确reject；不同维度缺口不得被其他维度PASS掩盖。
- [x] 现有已审Aqueon/Merck专业Care字段经统一canonical来源注册进入动态Qwen/独立Reviewer；一次“短暂已停→随后持续”真SSE history2 2/2 QA PASS，无外站抓文、没有签发物理操作权限。
- [x] 压力测试揭示首答区分步骤缺口、独立Reviewer JSON/思考55s超时、单条来源错绑连坐拒绝；已把新增模型接口纳入本地JSON/独立bounded配置、Reviewer逐项HOLD保留其他有效条目，安全/构建回归PASS。
- [ ] **核心未关闭：稳定的角色化区分核验 + 自然语言任务完整度**。三轮反向观察复测0/3，最新bounded首答0/1（Reviewer对解释2/2通过，但无独立批准的有效观察下一步）。不能重试直到偶然PASS充当验收；需拿到多次全新真实USER首答/追问/反向更新的持续质量和时延证据，然后重测四域8轮/真实React；G3/M0/Production BLOCKED，不新增预制题、KB或原文批量摘录。

## 2026-11-19 · P0 多事实动态Writer/独立新关系Reviewer：真实局部PASS，不扩新事实库
- [x] 复用原canonical索引与reviewed fields，2条/4条已审事实可按当前问题关联检索；原来源签名回绑。只传新关系给真正独立Qwen Reviewer，不重复为旧字段签核；一条越权模型候选不能连坐删除另一条候选，数值字段不能直接产生未经审的物种分类。
- [x] 真ModelScope＋Express/SSE：两鱼4字段新关系Reviewer拒绝QA FAIL；单鱼2字段对新关系1/1批准、QA PASS，二次修复未经审核分类后仍有1/1实支持；总场景**1/2局部动态QA PASS**。原跨域8轮0/8 QA仍FAIL。API与Web构建、安全回归PASS。
- [ ] **下一唯一产品P0**：基于失败者的USER目标/Writer原子关系/独立Reviewer字段级拒绝归属，修正规模化关系表达而非放宽真实判定；加入专业Care/鱼健康/水草/水质/设备中已审且有条件与结果关系的授权结构化事实并用陌生真实history2检验；没有完整用户任务不得解除G3/M0/Production BLOCKED。

## 2026-11-19 · 共用已审结构化RAG索引：直接事实子链LOCAL PASS，动态解释仍P0
- [x] 同一个既有canonical索引、CatalogFieldReview→Species Knowledge审过字段和专业Care原子事实进入G3受控检索；实际SourceRegistry逐一回绑，未加第二个知识库；未知与候选数据仍HOLD。
- [x] 新三题真实ModelScope＋Express SSE 3/3得到确切已审事实、原来源、QA PASS、无Publisher新抓取；修正“增加鱼之间”安全假阳性与纯事实要求硬塞下一步的QA假失败。Qwen自由改写0/3通过原句原子核验，正确采用可靠原事实；关掉无增益额外调用后真SSE同三题3/3 QA PASS且分别51/8/170ms（有限样本），未对审核下放权限。
- [ ] **真实剩余P0**：现有或合法结构化数据的条件/结果检索和多字段组合如何安全进入Qwen动态解释，而不是只从单字段返回原子事实；有新用户观察时须真Reviewer核定支持/削弱与区分下一步。按陌生鱼健康、水草、水质、设备×首答＋追问真机验收；0/8原失败仍有效。仅有FishBase本地Parquet候选不得批量晋升Review。最终Production仍BLOCKED。

## 2026-11-19 · 已确认全域数据优先策略，本地原文入口只在缺口时运行
- [x] 用户四条长期决策覆盖物种/混养、养护资料、动态RAG和独立Reviewer；现有Reviewed字段优先复用，外部结构化源保持版权、身份和阶段HOLD。
- [x] G3实验性外站发现从「首次提问即搜索」改为「先完成本地核验证据任务、确认来源缺口才允许一次补源」；缺安全下一步或Reviewer误拒不得触发；纯函数9/9、安全回归与API检查PASS。仅LOCAL canary，不改Production默认路由。
- [ ] **未解决的根本问题**：使真实可授权的专业养护结构化数据实际进入同一个RAG可检索且带出处/条件的权威事实层；用全新鱼类/水草/水质/设备真实首答+追问比较本地已审证据召回、具体关系覆盖、外站补证增益和处理耗时。QA仍为0/8，G3/M0/Production继续BLOCKED；不能用本次策略测试冒充科学完成。

## 2026-11-19 · G3下一最短闭环：来源与目标结果相关性，不是提示词
- [x] 第一/第二 Reviewer 完整USER结果矩阵与分源安全装配门禁；3源伪Reviewer漏行不会跨源升权，原文SHA/必要条件反证负例保留。通用植物“转入鱼缸”不再被当作加鱼。
- [x] 真实ModelScope四域首答+追问8轮0/8 QA PASS；修复后水草2轮0/2，水质分源2轮0/2；水质追问Seachem独立双审仅对沉底/颗粒减少给予非确诊supports，白雾仍无据；分源模式额外模型费用与38.7秒时延，不推默认。
- [ ] **唯一新P0**：针对 USER 所问的每个具体结果，检索阶段先从专业来源确认是否有对应条件、结果、变化方向；Reviewer2对本轮真实新结果逐项独立核实；只有确有信息增益和安全的下一步才展示。随后全新四领域真实React 390/1440、history2/速度与安全负例验收；G3/M0/Production保持BLOCKED。证据`docs/05-validation/AQUA_G3_SOURCE_ISOLATED_CROSSDOMAIN_REVIEW_REAL_QA_20261119.md`。

## 2026-11-19 · 跨域通用事实审查 P0 实测
- [x] 首个失败证据归因：真实独立Reviewer分别发现鱼类总体与分轴冲突、水草重复来源index、水质第二审核漏项、设备缺USER条件与“刚才”时间误判。
- [x] 最小公共修复：两层Reviewer逐项一致才准入，遗漏项不借权，必要条件弱化/引文篡改继续HOLD；新增双审字段级错误诊断，通用问句/结果识别回归及API/Web构建通过。
- [x] 真实ModelScope四领域首答+history2八次质量**0/8 PASS**；修后仅水质双轮真实源Ledger+两道Reviewer取得单项有限支持，整体产品QA仍FAIL（没有有效区分下一步）。
- [ ] **下一优先P0**：修通用用户意图/任务归属（植物错混养、鱼二问错出域），再做同一真实来源条件/结果/USER新增观察全域双审，最后新题4域×2轮、真实React390/1440及性能可用性验收。G3 BLOCKED，禁止复制专用规则、增Prompt碰运气或自动发布。报告：`docs/05-validation/AQUA_G3_CROSSDOMAIN_REVIEWER_FIELD_AND_REAL_HISTORY2_20261119.md`。

## 2026-11-19 · 真实API本地接线与跨领域G3事实条件总验收
- [x] **正式路由本地 canary**：JSON/SSE真实Express路由复用Merck已审核源条件+独立Qwen Reviewer，history2仅说“现在停了”仍判短暂已止；正反HTTP测试及390/1440真Chrome四轮PASS，`check:api` PASS。生产/未设环境开关都不进入该试验分支，不是部署或真实Production授权。
- [x] **四领域真实失败基线**：鱼健康、水草、水质、设备四道新题真实模型QA 0/4，原始输出/耗时/失败归属保留。无未审药物/操作权限升级。
- [ ] **当前唯一内容P0/G3**：对已有 Publisher 来源做通用条件—结果—必要性和USER新增观察的独立审核，验证真实 Writer/Reviewer字段和最终可见解释，在全新跨领域首答及追问中提供有依据的原因、区分依据及信息增益下一步。不能用更多鱼打架特例或提示词碰运气；G3仍BLOCKED。
- [ ] **正式发布门禁**：非生产本地canary不是Production上线；原正式默认路径与完整跨领域、真实账号/安全负例/受保护Preview、性能及权限审批未全部通过。无Push/Deploy/Supabase写入。证据`docs/05-validation/AQUA_FORMAL_API_ELLIPTICAL_AND_FOUR_DOMAIN_TRUTH_GATE_20261119.md`。

## 2026-11-19 · Merck条件性操作来源→三状态→独立审阅→正式React本地闭环
- [x] **窄范围P0本地关闭**：使用源注册条件+最新真实用户观察动态判断持续攻击/短暂已停/未知；只有Merck已审原文的条件性透明隔板信息可以展示，不把“短暂追逐”升级为必须隔离。独立Qwen Reviewer逐项校验整个最终答案；源码/用户/程序QA再次失败关闭。原Writer无需随机复述条文。
- [x] **真模型与用户界面**：3轮×3状态`9/9`严格Reviewer/产品QA PASS；390px+1440px真实Chrome React、SSE及3轮会话`6/6` PASS。修复已审分隔条文被UI藏在“展开参考来源”中的呈现错误；首屏可见审过事实/边界；本地类型检查与Web构建通过，既有混养308/148/21不退化，Care18其余6动作HOLD。
- [ ] **上线与广义G3不属于本次本地PASS**：正式App/Production API上线前需受保护Preview及真实生产入口的权限、持久状态和跨域新题验收；短句“现在停了”不包含鱼类对象时的上下文路由仍待单独测试。禁止自动发布或迁移；本轮没有GitHub/Vercel/Supabase写入。
- 验收报告：`docs/05-validation/AQUA_MERCK_SOURCE_CONDITION_THREE_STATE_REAL_REACT_ACCEPTANCE_20261119.md`；旧失败案例及阻断记录保留作为回归证据。
## 2026-11-19 · Merck已审行为事实→有边界非药物建议P0
- [x] Merck原文条件/出版社/quote/注册事实ID、独立Reviewer动作子句与可见文字绑定，**仅**持续攻击对应的“可考虑透明隔板”允许条件性建议；12项负例含换水/药物/强制即时隔离/不实原文/错误引用均拒绝；其余6项care_18待审动作仍HOLD。
- [x] 真实Qwen+Reviewer单次首答11.843秒，Merck外部引用及风险判断、可变更判断的追问呈现；独立产品QA三维PASS。非模型预制答案。
- [ ] **P0仍BLOCKED**：重复运行有Writer26秒超时，真实第二轮确认“持续追咬”与明确短暂追逐已停时，模型改写范围和审核字段仍不一致导致无有效回答。下一项应让已审原始条件由结构化作用域决定当前**持续/短暂已停/未知**三分支，保留独立Reviewer，不再反复打磨提示词。真实多轮及反向问题全部稳定通过后方能关闭。
- [ ] 未经批准不得对Care18其他动作、药物/电气或混养放行。证据`docs/05-validation/AQUA_MERCK_CONDITIONAL_DIVIDER_ACTION_REVIEW_REAL_FIRST_ANSWER_20261119.md`；无部署/生产写入。
## 2026-11-19 · 原 Aqua 项目与专业RAG本轮结果
- [x] Supabase原项目只读验证：0 Auth用户、0鱼缸/物种/批次、owner RLS已启用，生命周期枚举未扩展；不再推动另一项目先建设。
- [x] 动态RAG纠正已审核专业原文在Writer/Reviewer间缺失及因果类型被覆盖，修正通用源事实与未核用户个体结论矛盾；真实Qwen+独立Reviewer新增1条Aqueon动态出处可见，另一个隔板操作继续hold，不更改科学权限。
- [ ] **G3 P0**：对Merck条件性分隔说明进行明确且安全的独立操作授权（持续追咬+真实伤情/风险条件），不能把所有Care18动作授权；新题与多轮有来源验收，首答“怎么办”仍需解决。
- [ ] **生命周期真实HTTP P0**：原Aqua库没有两名可登录测试用户且无新enum。需要专用A/B已验证账户及受控生产枚举发布审批后，才运行真实HTTP批次存取/跨用户拒绝/重登录读回。未获这两项之前不得伪造通过或更改main。
- 证据`docs/05-validation/AQUA_EXISTING_MAIN_PROJECT_DYNAMIC_REVIEWED_QA_FIELD_TRACE_20261119.md`。
## 2026-11-19 · 鱼缸阶段保存P0状态更新
- [x] **桌面弹窗鼠标定位**：修复原右侧task规则与Tailwind `translate`冲突，Chrome390/1440物种按钮真实鼠标命中，鼠标保存，fry/subadult阶段刷新读回，旧adult保持；禁止用键盘Enter替代鼠标验收。构建与类型检查PASS。
- [x] **非生产HTTP测试入口防误写**：准备A/B实际Auth、REST批次写入、B越权查改删插阻断、匿名拒绝、A重新登录读回、事后清理脚本；无环境及生产ref均在联网前失败。只用于独立测试环境。
- [ ] **尚不可关闭**：实际受保护的非生产Supabase Auth+PostgREST尚不存在（只有main；创建新分支可能收费），本机Docker未运行且可用盘仅约7.4 GiB。需独立环境后执行真实A/B HTTP、同一后端App API读回；本轮**未运行真实服务端HTTP**，绝不将旧独立PG测试冒充这一项。
- [ ] 新环境准备须避免连生产/误改数据库；当前仅本地、无GitHub/Vercel/Production变更。证据`docs/05-validation/AQUA_LIFECYCLE_MOUSE_AND_NONPROD_SUPABASE_HTTP_GATE_20261119.md`。
## 2026-11-19 · G3高优先级真实鱼打架答非所问
- [x] 真实3135 SSE取得零来源、问题覆盖FAIL、下一步审查结果；不是纯排版bug。
- [x] 引入跨问题意图动态回答结构（应对风险/因果/区分/设备），非固定题目答复；Qwen无源草稿“立即隔离”等未经授权动作正确拒绝，Reviewer没放宽。前端质量FAIL状态不再绿勾冒充回答合格，SSR+Web build PASS。
- [ ] **G3 P0未关闭**：先审care_18现成专业资料的原文、条件、结果、操作权限，再让问答对相应用户场景检索到真正适用的片段并进行独立Reviewer；同题必须展示有信息增益的风险分流与可靠的下一步，实际质量门禁PASS后还要用新鱼种/水草/设备问题测试。不要预写「鱼打架」标准答案，也不能因为资料标题匹配就把pending变reviewed。
- [ ] 清查历史无源固定PARTIAL回归脚本的旧文案期望，不允许通过修改测试文案冒充回答质量已修好。证据`docs/05-validation/AQUA_G3_DYNAMIC_ANSWER_CASEBOOK_REAL_FAIL_20261119.md`。
## 2026-11-19 · 生命周期保存下一P0真实关口
- [x] 本地隔离真实PostgreSQL enum迁移、owning-user fry/subadult写入、other-user和匿名拒绝、全新数据库连接读回、旧成人记录保留PASS；本地API合同、失去阶段不冒充保存、Chrome390/1440真实本地Repository保存及浏览器刷新PASS。报告`docs/05-validation/AQUA_LIFECYCLE_FRY_SUBADULT_ISOLATED_DB_RLS_READBACK_20261119.md`。
- [ ] **仍需完整后端验收**：受保护非Production Supabase同一次JWT+HTTP API+A/B用户隔离+重登GET读回；当前独立PG的auth.uid模拟和LocalRepository网页成功不得组合声称正式HTTP E2E通过。
- [ ] **UI阻断**：桌面新增生物弹窗的按钮在视口外，当前脚本键盘Enter回退才完成；应修几何并以普通鼠标正向验收，避免有保存能力却点不到。
- [ ] Production的Postgres enum ADD VALUE、数据兼容、备份回滚及发布需独立授权，绝不自行应用。
## 2026-11-18 · Aqua图鉴相同记录重复为品系
- [x] 用户截图“大和藻虾2个品系、两张相同图”的根因及真实修复：486原目录中28条视觉身份完全重复的历史ID，在统一`speciesGrouping`及`Encyclopedia`自动建议只展示1份，28组`variantCount`已按实际可区分名称计算；保留全部原始ID与可反查别名、真实不同品系不误合并。Chrome390/1440搜索及弹窗、Web Build和全组数据合同PASS。报告`docs/05-validation/AQUA_ATLAS_DUPLICATE_SPECIES_VARIANT_IDENTITY_20261118.md`。
- [ ] 若其它页面/全站搜索也直接使用原始486记录，按同一身份归并原则逐入口审计，不修改原数据、收藏和审核来源。**物理去重或历史数据库ID迁移不得当作本次局部展示修复已完成**，需要各来源差异、历史鱼缸/收藏影响、快照和回滚证明后另行授权。
## 2026-11-18 · 生命周期混养已存阶段接线与持久化边界
- [x] 本地React读取实际鱼缸Batch阶段，用户明确选择拟入阶段，经现有Domain触发孔雀鱼成鱼+鱼苗Review-backed阻断；原住阶段未知=>资料不足、提示真实补录。仅对source已审核阶段做应用，不造新捕食事实。
- [x] 真实Chrome手机390/桌面1440，已存adult/unknown四浏览器上下文含刷新恢复PASS；10场景Domain、16组两/三鱼、254组三鱼回归PASS。报告`docs/05-validation/AQUA_COMPATIBILITY_RECORDED_LIFECYCLE_HANDOFF_20261118.md`。
- [ ] **下一真正P0**：先隔离DB/Schema、API和用户表单验收新增fry/subadult批次的永久保存与权限/回滚。现有onAddToAquarium只保存物种+数量，已阻止计划阶段静默丢失；Production须另行发布授权。正式账户刷新读回后才关闭整套生命周期P0，不再重复FishBase。
## 2026-11-18 · 16组真实专业事实与混养决策归因验收
- [x] 真实8双鱼+8三鱼应用已有Reviewed物种资料、配对规则与四态判定；结论 1兼容、6谨慎、8不推荐、1身份HOLD；验证来源、重排序、硬风险不被第三鱼覆盖。覆盖预制对答案以外的风险方向和生命周期边界，报告 `docs/05-validation/AQUA_COMPATIBILITY_REAL_PAIR_TRIPLE_FACT_USAGE_20261118.md`。
- [x] P0修复神仙鱼×红绿灯已有`predation_scope_uncertain`虽入Domain但真实前台不见的展示漏项；只为带Review且可引用的猎物适用范围保留三条可见依据之一，不升级为已证目标捕食。真Chrome390/1440 PASS，来源5条、入缸0、原8/8/21条安全门禁不变。
- [ ] **新的最短P0是生命周期真实用户交接，不是继续下载FishBase**：把实际已记录的鱼缸stage batch和用户明确选择的候选生命周期进入阶段敏感引擎；未明确阶段不得假定有鱼苗。以同种孔雀鱼成鱼+鱼苗（2条Reviewed捕食证据）与成鱼-only、unknown负例，以及实际混养两/三鱼组合，验收一致用户可见结论及存储刷新；任何不确定情况保持保守、不越权。
- [ ] 正式账户选鱼、权限、保存、刷新读回和Production发布仍另行验收。只有明确新事实能改变真实四态结果时才增量补FishBase。
## 2026-11-18 · 混养主线转向“已审事实→规则→用户理解”
- [x] 修复用户可见不足归因：独立审核核心字段不能因无完整Profile而被解释成“无科研资料”；Tank长宽高缺失明确归用户输入，identity和专业风险证据明确归Aqua，混合缺口分别说明。四态/入缸门禁无变化；Chrome390/1440、单位/双鱼/三鱼/已审部分字段+身份Hold测试PASS。报告 `docs/05-validation/AQUA_COMPATIBILITY_FACT_RULE_READABLE_GAP_20261118.md`。
- [ ] **下一科学P0按真实判断影响推进**：挑选常见高风险双/三鱼组合，找已有reviewed性状是否被遗漏及影响哪一个状态；只对真正影响捕食、领地、生命周期结论的源字段做独立审核，不再因全308鱼×8字段未补齐而暂停所有体验推进。对未知风险保持HOLD。
- [ ] **下个用户闭环P0**：不改变Gemini当前排版，真实选鱼→最小鱼缸输入→四态来源可点→候选/添加→Supabase本人保存及刷新读回，先本地/隔离鉴权与权限负例，Production另行授权。覆盖真实新手可否分清“我该填”和“Aqua自己查”。G3问答仍独立BLOCKED。
## 2026-11-18 · 专业数据四候选独立核验实绩（不是新增4个鱼种）
- [x] 只核验4条FoodItems及RefNo 275/51139/118437，以原SpecCode、FoodName、食物层级、捕食与猎物阶段、Refrens正式书目做独立对照。完成本地隔离报告 evaluation/product/aqua-fishbase-four-prey-independent-source-review-20261118.md。
- [x] 原论文118437可读全文且已保留本地PDF SHA；对鱼卵与鱼鳞**仅胃内容物观察**2条成立，原文提出护卵行为可能性，不能当主动捕食关系，FishBase提供的juvenile/adult分期仍不能当原论证证明。
- [x] 另2条Ref275/51139仍HOLD：文献身份和FishBase字段已核实，但原论文逐物种与阶段的证据尚未取得。绝不把文献标题/摘要当入缸许可。
- [ ] 只有取得Ref275/51139原论文相关页并通过独立Reviewer逐字段判定，才可考虑新事实进来源库；公子小丑鱼即便胃内容物事实有原文支持，仍须单独审定适用性，且不得签发具体捕食对象/两鱼共缸安全。不要扩量检索其它物种。
## 2026-11-18 · FishBase 89项未就绪字段分层审计与下一可审核目标
- [x] 不增加数据源数量，先用已取得FishBase四张源表复核308鱼、37个精确匹配但未就绪的目录对象共89项状态：82项reviewed_unknown不得因为有新数据库就覆盖，7项needs_research仍按活动队列。生态Schooling/Shoaling没有具备直接正向证据的新值，不能把0当否定证据。
- [x] 从FishBase FoodItems按原SpecCode/RefNo/PredatorStage/PreyStage保留4条明确食物记录的Review线索（2物种，1个活动needs_research和1个原reviewed_unknown，后者不自动重开）。报告 evaluation/product/aqua-fishbase-specific-prey-review-candidates-20261118.md。专业Reviewer仍NOT_RUN；真实补齐0。
- [ ] **下一P0只针对非冗余实际候选审核**：先核对RefNo 275、51139和118437对应FishBase原义及适用阶段。只能审“所记录的猎物类别”这一有限事实，不得冒充特定两种观赏生物混养实证；Reviewer认可后再决定是否对原reviewed_unknown提出有证据的复核申请。没有可审核的新事实则停止同源扫描，寻找另一份合规的观赏鱼行为数据表。
## 2026-11-18 · 非商业项目取消错误的统一商业授权阻断
- [x] 现阶段按用户确认的非商业用途处理。FishBase CC BY-NC 4.0进入允许条件下的本地资料研究，标记noncommercial_only并署名；将来商业化前必须另行许可核验。
- [x] FishBase已有版本化表源直接接入测试：fb/v24.07 species/fooditems/diet/ecology；110个Aqua精确学名命中；50个活动缺口中7个精确匹配，只有人字蝶的predation存在可追溯来源RefNo的18条食性记录（非特定同缸实证、尚未Reviewer PASS）。
- [ ] 下一步按数据字段净增而不是命中率筛选其他适合全球观赏鱼的合法源；本次对真正可晋升Reviewed的字段仍为0。Seriously Fish仅允许符合条款的参考、有限引用；批量物种记录需许可。禁止直接投入生产或放宽入缸。

## 2026-11-18 · USGS真实字段差分已关闭：809行/9匹配/0净增，停止来源扩量
- [x] **不再研究如何读取USGS旧XLS**：已用隔离xlrd 2.0.2成功直接读取809记录×110列，依据官方XML核对字段语义/单位，用现有308鱼ID+1193缺口逐字段比较；9个精确命中ID均已有八字段reviewed，不产生新增核心字段或真实配对规则。输出 evaluation/product/aqua-usgs-fishtraits-308-field-net-gain-20261118.md（JSON/CSV一并保存），可复算。未重扫GBIF。
- [x] **执行停止条件**：USGS当前物种库对Aqua现有未审核心字段净增0；停止为覆盖率扩大导入。可保留下载的USGS数据作精确核验历史参考，但不得把MAXTL最大总长或区域气候温度编造为用户养护条件。
- [ ] **下一唯一物种源P0**：寻找覆盖常见全球观赏鱼、许可明确允许商业复用、且提供物种级群养/领地性/具体捕食或带单位成熟体型证据的结构化授权数据；先按50个可研究字段（47 predation为重点）小样本差集，至少1个可被独立Reviewer审核的新字段事实才扩量。不再重复GBIF或无效生态数据集，也不逐鱼网页摘录。
- [ ] **已筛出的优先授权候选：Seriously Fish**（https://www.seriouslyfish.com/reuse-policy）：正式资料覆盖观赏鱼群养、行为、水质与空间，更贴近Aqua，但2026-09-24的复用政策要求商业产品取得明确许可，不能因公开网页可读而自动导入或改写成数据库；首先确认正式商业数据授权、批量/字段导出范围与来源许可，再对50个具体缺口做小样本净增审核。许可未落实则HOLD，绝不抓取逐篇页面替代授权。

## 2026-11-18 · 数据源净增证明门禁新结果（本地）
- [x] TroPhish v3许可CC BY 4.0/真实CSV字段已确认，先头部+11分散HTTP206片段共9661条真实记录、258捕食者学名；Aqua只命中5个已Reviewed目录对象、47个待补捕食字段新增0。原全量CSV超时故本次仅非穷尽抽样，不据此宣称全库无用。停止扩大抓取；涉及FishBase二次素材保留来源许可HOLD。
- [x] USGS FishTraits官方ZIP已获取，旧XLS+元数据XML useconst=none，SHA保存；尚未解析表格，不计入Aqua字段覆盖。
- [ ] **下一唯一数据P0**：准确解析现有USGS官方旧XLS或取得同源CSV，在308鱼的非HOLD对象上小样本核对成年尺寸(cm)、有条件温度范围、食性及life-stage源精度；仅有明确商用复用依据、单位/范围、确切物种条件且与1193已有缺口相比形成有效净增≥1才扩大导入或请求独立Reviewer。无实际增益则停止该源，不回退文章逐篇摘抄。

## 2026-11-18 · 实体生态专业数据库首轮筛选结论与下一P0
- [x] 真实获取Harvard Dataverse NFF Ecomatrix（CC0 1.0，6345行/42 ecotraits），保留源XLSX与SHA，全部308鱼×8字段差分；46目录对象精确命中、91身份HOLD、101品系HOLD、70未命中。该区域源对原关键未审字段无有效净增（0）；3重复学名隔离。报告evaluation/product/aqua-neotropical-traits-308-gap-20261118.md；原coverage PASS。
- [ ] 下一真正P0：选择覆盖更广、具精确体长/可核食性、行为字段且能商业复用的结构化源。FISHMORPH需辨别来源FishBase MBl版权传递；不能把软件许可当数据许可。先小样本确认至少一个真正可审新增字段与反向门禁，若无真实增益则停止同源扩容；不重做GBIF学名。
- [ ] 身份HOLD/品系桥接不授予入缸权；只有物种级且生活阶段明确的生态证据进入既有Review staging；具体捕食对象、鱼虾与特定配对仍须独立证据。

## 2026-11-18 · 数据源真实实施状态：taxonomy已接通，下一项是授权专业**数据表**而非网页文章
- [x] 已存在的GBIF v1 Identity保留，新增GBIF v2 / COL XR 2026官方taxonomy数据接线：`src/services/compatibility/gbif-col-v2-dataset.service.ts`、`scripts/aqua-dataset-first-col-xr-batch-20261118.ts`；真实全308鱼/145不同基础名、107 exact、192 identity/variant HOLD、9 taxonomy review、0 unavailable；保存每条数据库响应原始JSON SHA+来源+缓存。独立源码严格解析与全308快照逐ID/逐hash/反向继承测试PASS。结果`evaluation/product/aqua-dataset-first-gbif-col-xr-all-308-20261118.json`。无LLM、无逐篇抓取。
- [ ] **下一个唯一物种P0**：按现有8字段差集接**授权可用的FishBase/SeaLifeBase结构化生态表与Seriously Fish商业许可数据导出**，一次读取字段类型/单位/生活阶段/版本/许可，与本地已审字段自动差分；无权商用的FishBase数据不得直接进入公开产品。不是让Qwen再打开308篇文章。
- [ ] 对192品系/身份HOLD的162个基础种taxonKey候选建立**仅供审核的桥接映射**；只有专家/专业来源明确证明可继承某字段时才放行该字段，不把var.匹配判成具体品系真实身份。
- [ ] 对授权表仍确实没有的捕食、领地、阶段/具体pair重大风险，再做最少量定点专业核验；旧50字段需先与数据集覆盖差分，不能直接执行50个网页搜寻任务。G3问答另线不改变。
## 2026-11-18 · 混养P0变更：先数据源接线与字段差集，不再0-1逐篇摘录
- [x] 确认本地主线已有GBIF身份解析、Compatibility Evidence/Registry及308鱼现有8字段基线；公开来源与许可初筛已完成。
- [x] 真实只读网络探针GBIF、FishBase旧API、Aquarium Compass各7秒HTTP000；本机当前没有成功取得新结构化样本，不能报告导入成功。
- [ ] 验证至少一个可合法复用、支持版本化JSON/CSV/Parquet且实际可下载的专业源：真实字段样本、记录来源、许可与访问成本；不改变全局代理、不使用付费模型。
- [ ] 用现有308鱼×8字段和486目录交叉匹配外部taxonomy ID/原种/品系/生命阶段，报告逐字段新增有效覆盖、旧字段复用、身份HOLD、冲突与仍需个别原文补证的数量；优先复用，避免平行知识库。
- [ ] 仅将获授权且映射完成的字段写入隔离候选层；独立验收后才允许现有Reviewed发布路径纳入。阿卡西×孔雀、阿卡西×熊猫鼠、地图鱼×孔雀、神仙×孔雀及鱼虾边界做双/三鱼四态、真实尺寸、直接/间接依据与加鱼许可反例。G3/Production另行门禁。


## 2026-11-18 · 并行混养专业证据P0：清晰分流真正可补的50字段、91身份HOLD与178跨领域
- [x] 机器可复核全目录与8字段覆盖/现有来源ID报告：486对象，fish-domain 308×8，缺证1193；独立盘点21条pair规则真实basis=18间接/3pair，当前鱼域19条；生命阶段专门record只有1条。输出`evaluation/product/aqua-compatibility-all-species-professional-evidence-audit-20261118.json`。
- [x] 根据已有研究耗尽门禁分配50个可行动字段（47 predation/1 territory/1 social/1 tank），其余身份HOLD/终止研究不重新当作新任务；4组高危组合按具体对象/生命阶段建立HOLD候选；178非鱼另有Domain扩展任务。输出`evaluation/product/aqua-compatibility-active-professional-evidence-queue-20261118.json`。
- [x] 取专业网页真实原文短摘录并建立4组SHA候选，Publisher全文SHA未获取/独立Reviewer尚未通过，保留`draft`，未改变运行时Reviewed证据。`evaluation/product/aqua-compatibility-publisher-source-candidates-20261118.json`。全目录独立合同反向测试和原混养覆盖评分、API检查PASS；报告`docs/05-validation/AQUA_ALL_SPECIES_PROFESSIONAL_EVIDENCE_SCOPE_AND_HOLDS_20261118.md`。
- [ ] **实际资料补齐仍需专业执行**：修复本地原文取回→保存Publisher完整源SHA→独立Reviewer逐字段支持/条件/反证→解决不同来源空间冲突→审核商业品系identity与新生/成体捕食阶段；只升级确实被核实的字段，失败继续HOLD。50可研究字段应先抓高危/常见对象，不能为了填满数据库编造负向捕食结论。
- [ ] 高风险直接组合（阿卡西×孔雀、阿卡西×熊猫鼠、地图鱼×孔雀、神仙×孔雀）分别取得配对证据或明确条件性的间接风险支撑，不混淆单体来源和直接研究；鱼×虾/鱼苗等独立Domain。Production发布/真实账户/React完整权限仍须另验，不触碰G3独立阻断。

## 2026-11-18 · 并行混养Bug已局部关闭，不能把G3 QA或全物种科学签核说成通过
- [x] 截图真实根因定位：物种`sp_0017`+孔雀鱼`sp_0436`都有ReviewedCompatibilityProfile，五条链接非直接pair安全论据；用户信息缺口`tank_volume_missing`，而legacy错误把未测缸长写成不足60cm。补尺寸前后canonical insuff→caution再现；有pH边缘/孔雀鱼群体行为真实风险继续保留。
- [x] 工程与UI本地更正：未知与真实不足严格分离；尺寸只需补一次，不显示虚构60L/20%安全；真实测量缺失时不显示伪24°C/pH6.8；风险标题区分未核对象；保持原Gemini布局与禁止未验入缸。
- [x] QA：真实物种source及判定回归、原`test-tank-compatibility-engine`测试、API类型及Web构建PASS；真实Chrome390/1440选鱼/报告/实际来源href/缺口/0库存写入 PASS。完整证据`docs/05-validation/AQUA_COMPATIBILITY_TANK_MEASUREMENT_FALSE_FAILURE_20261118.md`。
- [ ] **资料修复由系统承担**：对常见及高风险品系，补身份、捕食对象/生活阶段、护域/群养、共同实际水质空间可行性；每字段独立Publisher原文SHA/Reviewer审查；未审保持HOLD，不能批量产「安全混养名单」。
- [ ] **用户数据与发布**：Production真实用户账号的尺寸读取/保存/刷新必须单独授权真实验收，现仅隔离localStorage假鱼缸；GitHub、Vercel部署需授权。G3原有P0不变。

## 2026-11-18 · 最新唯一P0：保证跨来源Reviewer稳定逐项解释USER新增可见结果
- [x] 代码安全合同：用户新结果分成逐字结果句，不将动作/没测/疑问当新物理结果；第一独立Reviewer对每来源逐项审查，同一已存在的第二Reviewer复核方向；多项缺审均显示明确PARTIAL。必要条件弱化严格英文来源＋USER真实否定；未审时间精度不得缩窄。RED→GREEN新测试、原G3 53/53/API/Web PASS。**无额外第三次模型或新检索、无预制答案**。
- [x] 真实ModelScope同一水质5轮首答/history2：来源可见、QA仍全FAIL；Reviewer矩阵有时2/2完整但原文条件/结果未审准，有时第2来源0/2漏审（最新21.783s/8.316s、2+1次模型）。这是当前**真实产品阻断**，不是单纯检索缺源。所有不可靠方向继续unresolved，不能拿Qwen自述PASS代替独立原文事实。
- [ ] **P0下一验收**：在不增加模型调用、不更改SHA/四轴的前提下，提升现有Reviewer对两种结果×每份来源的字段交付稳定性与英语条件/结果绑定准确率；使用先前没有见过的鱼、草、水质、设备history2，核对supports/weakens/unresolved及具体证据缺口和首答独立价值；防止误弱化。
- [ ] React390px与1440px真实页面、来源点击与刷新上下文、跨时段ModelScope连接/P95与误拒率均须重新验收，只有跨领域真实用户质量通过才改变G3状态。报告`evals/aquarium-qa/AQUA_G3_TWO_NEW_VISIBLE_OUTCOMES_SOURCE_DIRECTION_REAL_20261118.md`。

## 2026-11-18 · 新优先级：优先修 Reviewer 提供的真实遗漏，下一项才是有据双侧结果比较
- [x] 已纠正上轮错误归因：融合第1段原文检索并不缺Seachem；独立 Reviewer 漏掉一条已选且已写好的来源主张，才导致反复模型检索。以实际原文SHA与Writer/Reviewer两阶段字段记录证实。新增本地可选缺项-only原子补审，一次Reviewer代替新rank+Writer+Reviewer；已过四种漏项/反面/伪造不放行测试。
- [x] 真ModelScope水质43.660s/3模型 vs 48.022s/5模型；两条专业原文均纳入有源PARTIAL，仍QA FAIL。独立 Reviewer连接`UND_ERR_CONNECT_TIMEOUT`重试10.427s，性能未稳定；水榕35.507s/4模型依然质量FAIL。完整G3 53/53 smoke、Web build、API PASS。
- [ ] **P0业务真正完成度**：在首轮已审来源与用户新观察间验证具体可见结果、同一条件、支持或削弱的方向；有科学依据的被动区分步骤须真正有信息增益，否则继续确切PARTIAL。不以两篇来源/两次引用或”观察几小时”填充无意义答案。跨鱼草水质设备真history2、390/1440新React和可信可点击源仍须达标。
- [ ] **P0稳定时延**：水质仍>40s单次，ModelScope偶发重试；必须在真实用户效果提高且平均/p95稳定后再考虑开启Canary默认路径。原`separate-gap-rank`的5-call回退只在真的没有已选证据时使用，不得因漏Reviewer而启动。详见`evals/aquarium-qa/AQUA_G3_FIRST_SELECTION_REVIEWER_OMISSION_LOW_COST_REPAIR_20261118.md`。

## 2026-11-18 · G3 P0已处理首次检索中断，下一P0是真正语义覆盖/成本收敛
- [x] 按实际水质错误重现“已选来源耗尽→跳过未见Publisher原文”；从现有28条可信英文中最多补查一次，第一Writer仍融合，证据缺口的第二轮独立rank后重新Writer＋四轴Reviewer；注入测试先RED后GREEN，真实Seachem沉降原文确实被找到且展示，而非另加预制问答。**首答仍48.022s/5模型/质量FAIL**。
- [x] 用户任务相关性独立反例：两份原文各自为真不代表已解释USER两个可见结果之区别/原因；`requireEvidenceTaskRelation`不再仅凭不同sourceIds满足区别。真设备QA两轮FAIL，机器questionCoverage局部偏宽仍需修。
- [ ] **P0下一真正阻断**：用已核原文的结果/对象/限定条件做通用任务覆盖排序，使过滤器问答不被“只有水中颗粒背景”误计完成；审查独立Reviewer对观察增量及**反证必要条件**的准确性，而非扩大预制问答或关键词黑名单。
- [ ] **P0性能**：当前第二轮独立模型rank使水质首答28.89→48.02s（仍FAIL）；须找到更省时的检索结构化关系索引/排序机制，保持原文SHA和独立Reviewer，不得将更慢且未过质检的方案直接上线。跨鱼草水质设备全新真实history2、React390/1440及连接故障率另验收。报告`evals/aquarium-qa/AQUA_G3_DYNAMIC_RETRIEVAL_TASK_RELEVANCE_REAL_20261118.md`。

## 2026-11-18 · ModelScope连通后P0真正转至动态来源区分质量
- [x] 局部受控Node进程代理恢复ModelScope HTTP200，实际水质/水榕Qwen首答+history2各Reviewer真实执行；390px/1440px React来源链接实测。共8 SSE/16 model calls，**QA 0/8 PASS，G3仍BLOCKED**，不再把连接成功冒充产品验收。
- [x] 唯一正式来源主线3个Publisher SHA、12条逐字字段与独立ModelScope字段审稿（32.070s）完成；5目录对象仍draft/HOLD，0权威提升。清理重复来源试验脚本，Authority指向`docs/05-validation/AQUA_G3_MODELSCOPE_PROXY_REAL_DOUBLE_REVIEW_AND_SPECIES_SHA_20261118.md`。
- [ ] **G3 P0科学实答**：不为白水/水榕做预制问答，优先证据化检查同次动态候选为何只保留Co-Op一般症状/原因原句、Seachem沉降等真实差异关系未被录用；改候选覆盖/任务效果对应后，再用全新鱼草水质设备的真实history2/独立Reviewer/质量/性能重验。任何无有效可获准下一步必须PARTIAL而不能填「继续观察」。
- [ ] **本地运行可靠性**：把用户可控的Node进程级ModelScope HTTP proxy作为正式本地启动受控配置，核验多轮及多时间窗HTTP429/UND_ERR/JSON审核失败；不改全局系统代理，不静默换provider。
- [ ] **物种P0科学源拓宽**：补Betta观赏品系命名、蓝宝/雪玉与九间鱼的具体身份桥、L240 cf.身份与活体鱼类猎食范围的直接专业证据（包括相反资料），再独立字段Review；不存在原文直接联系则继续HOLD。禁止把原种scope exact标签当商品品系授权。

## 2026-11-18 · 下一项唯一G3 P0阻断（实测网络层）＋物种源审
- [x] 真ModelScope两轮新题验证并明确失败字段：两轮21秒、各双`UND_ERR_CONNECT_TIMEOUT`、SSE仅连接故障PARTIAL；模型调用未到Reviewer。程序内第二Reviewer原漏被标普通文本生成，现修为独立/JSON/bounded并注入反向校验通过。
- [x] 物种已审资料交叉复用：21温度＋29空间＋82社交共132字段从错误待核恢复，仍按身份/field-ready/合法reviewed source控制；真Chrome390/1440共6例PASS，无不安全混养升级。高风险5物种3来源候选入后台，**draft不签核**。
- [ ] **G3首要依赖**：只读定位本地/网关对ModelScope推理域的SSL路由；普通HTTPS代理可用，但ModelScope直连/HTTP代理/SOCKS均TLS失败，**不得自行改系统代理/密钥/静默切换供应商**。恢复可用真实模型后，跑用户新观察的独立Outcome Reviewer正反盲题、首答质量及390/1440完整页面；计量新增二审耗时/失败率，不能撤审追求速度。
- [ ] **物种下一项签核**：按已入后台的Betta/Convict/L240资料按对象/品系/生活阶段/行为/捕食/空间逐字段取当前原文SHA和独立Reviewer；原种研究不自动授权变种，L240吃虾贝不是捕食小鱼的证据。仅当所有必要字段准备才进入混养两/三鱼真实验收。报告 `docs/05-validation/AQUA_G3_CONNECTIVITY_AND_SPECIES_VERIFIED_FIELD_REPAIR_20261118.md`。

## 2026-11-18 · 当前双主线P0（源证据优先，不扩预制答案）
- [x] G3真实水榕false-support复现为回归先RED，增加**第二独立Outcome-NLI**严格核对与原文SHA精确片段引用，单/多来源注入安全负例PASS；G3原53 smoke+API+Web build通过。注意另一次ModelScope调用将增加成本和超时，受429影响未做新真ModelScope双轮，**G3仍BLOCKED**。
- [x] 全量308鱼类资料字段源债盘点：144硬字段Ready、164尚未决策Ready、91身份/域阻断、50定向软风险字段（47捕食等）全部还伴随终止性阻断；按现有真实来源把Betta改良/金鱼/鹦鹉/斑马/L240分为**身份核验→成年空间/群体/领地/捕食→两鱼三鱼组合**的风险研究批次；不签混养结论。
- [ ] **G3下一项真实验收**：待ModelScope限流解除/成本可控后，用全新鱼草水质设备history2、390px/1440px真实浏览器检验第二Outcome Reviewer正反判断、source span和真正有用且安全下一步；记录增加的Reviewer调用耗时/429/transport失败率。未获真科学PASS不能解除G3门禁。
- [ ] **物种下一项实际内容签核**：优先A1/A2品系身份与基础原种研究可继承条件、L240领地/空间/捕食原句；每个字段需要Publisher原句＋URL/SHA＋独立四轴审核＋反例，确认后才能从HOLD提升；基础物种行为不能自动继承到商用变种。报 `docs/05-validation/AQUA_SPECIES_HIGH_RISK_EVIDENCE_PRIORITY_20261118.md`。

## 2026-11-18 · G3全新四领域P0首个证据阻断收敛
- [x] **按当前门禁真实取证**：全新鱼、水草、水质、设备6组×2次真实HTTP/SSE + 390px/1440px真实Chrome，再次小样本测量34模型调用；记录实际Publisher来源/Reviewer状态与用户可见文本。发现水榕新增结果错配潜在误放、Seachem合法原文因Reviewer引文非逐字误拒、设备答非所问机器QA误PASS、浑水首答空答导致HTTP400、鱼高危旧链路过长。报告 `evals/aquarium-qa/AQUA_G3_P0_BLIND_FOUR_DOMAIN_REVIEWER_BROWSER_LATENCY_20261118.md`。**局部QA无全域PASS，禁上线**。
- [x] **最小路由修复与反向回归**：只修“缸中+叶片/根茎”水族语境及连续USER观察恢复，不继承助手事实；股票/网页显式切题仍拒。G3 smoke53/53、API/Web build PASS。改后真实390px复验遇ModelScope HTTP429，**正式双轮未通过**，不再高频盲重试。
- [ ] **P0科学第一门禁**：独立校核Source原文**实际结果**与新USER观察结果/新颖性是否同一、与之前USER语义有无真正增量；不能只看4段分别逐字匹配和Reviewer自报五个true。若支持未由原文准确推出则unresolved；weakens仍只允许原文必要条件被USER确实否认。用未见过鱼/草/水/设备双轮及反向注入验证，不添加预制答或放宽英文原文Literal门禁。
- [ ] **P0回答任务门禁**：源相关但没有回答“过滤器为何效果变化”应FAIL；紧急症状安全通道需独立处理、普通水质不可空答。无高信息增益安全下一步必须说明具体源事实缺口，不造操作、治疗、关机、换水；模型网络/限流错误与知识不足分开显式归因。
- [ ] **P0真实发布/性能门禁**：HTTP429限流缓解后才有界复跑390/1440，同一版React两轮/真实来源链接/QA/历史/空答/请求失败率，监测实际TCP/UND_ERR、HTTP限流、JSON审核、内容质量四类独立分母和足够样本P95。**G3 BLOCKED、M0 FAILED、Production BLOCKED**。

## 2026-11-18 · 物种图鉴/混养独立P0/P1阶段
- [x] 全486目录新手阅读分层（4关键字段/专业折叠、无源资料待核）本地构建及真Chrome390/1440 4/4通过；全308混养适用对象按字段Authority盘点、921代表性双鱼计算、8组双/三鱼案例、254三鱼聚合回归；桌面实际保存刷新、390px身份HOLD不添加真实React PASS。详情 `docs/05-validation/AQUA_SPECIES_BEGINNER_AND_ALL_COMPATIBILITY_AUTHORITY_20261118.md`。
- [x] 纠正“缺完整档案即没任何科学证据”的误判；按已审档案或经Domain审核的核心字段判断准备度，而不是任一通用规则给出正向许可。直接加鱼/混养预览/多物种结果不应分叉。
- [ ] **P0知识覆盖**：91目录身份HOLD逐物种核实/长期保留HOLD，62非身份HOLD但未达到必要字段门禁的对象分批找原文做逐字段事实签核；同步补其他物种的捕食、空间、群体与生命阶段缺失风险字段。不靠预制配对结论/AI自称专业填充。
- [ ] **P1用户理解测试**：对真实新手做“能否养/是否混养/缺什么”的盲测，检查不同类目（鱼/植物/虾）有无过于技术性的残留；全组合覆盖及性能需另行专业验收，不把局部Chrome/单一缸当生产完成。

## 2026-11-18 · G3跨轮独立证据比较下一门禁
- [x] **已实证局部能力**：真ModelScope新鱼history2含PetMD支持1、另外2 unresolved，并显示已验证来源条件/新USER结果的依据；真浑水history2 Reviewer误报支持被原文改善方向/USER结果身份硬门禁拒，2 unresolved。逐字4锚点、语义新增信息、必要条件负例已加代码审核，保留无价值/无许可下一步的具体PARTIAL。回归/53 Smoke/Web/API PASS。证据 `evals/aquarium-qa/AQUA_G3_CROSS_TURN_INDEPENDENT_REVIEW_REAL_20261118.md`。
- [ ] **唯一科学P0**：不是加来源或预制例子，而是盲测新水质/水草/鱼/设备跨轮“真实新结果 → 源条件适用 → Reviewer可重现支持/只有必要条件才能削弱/其余明确证据缺口”，并对源有依据的安全高信息增益下一步验收；不得为了评分自动将unresolved转支持。
- [ ] **发布/性能门禁**：真实React390/1440改后完整双轮、来源可点击与历史、多次真实ModelScope连接稳定性与P95，M0/Production保留BLOCKED且不自动部署。

## 2026-11-18 · P0唯一内容阻断，工程构建当前PASS
- [x] USER两备选→独立Reviewer双侧原文逐字证明门禁本地可选链，2同侧/伪英文/拒审负例；默认React可点原文URL、390/1440真实双轮，4领域真模型均跑完；对应质量FAIL如实保留。原已报告的对照不重复问；跨物理量纲不展示不切题的来源；PARTIAL引用用户真异常而非拒拆设备的偏好。
- [x] 当前工程G3 53/53 Smoke、API类型及Web build全部PASS；CareCalendarDialog此前构建阻断已在当前工作区消失（非G3本轮改动），不宣称已生产发布。
- [ ] **唯一G3科学P0**：让真实独立Reviewer对不同可见结果提供基于原文的支持/削弱，能在同一用户两轮里改变判断，优先水质乳白/沉降对比、水草旧新叶差异、鱼游姿、水流整缸/出水口区分；安全下一步必须提供用户尚未说出的高增益观测，否则明确具体缺口、不强迫“继续观察”；四域第二次盲测＋P95/不稳定重试后才能解除。
- [ ] **ModelScope稳定性P1**：多轮/多次采样独立统计 Writer+Reviewer传输超时、空回复与最终可见状态；现TLS3/3/读HTTP4/4只证明当前连通，不证明长期稳定。报告 `evals/aquarium-qa/AQUA_G3_CROSS_DOMAIN_REAL_BROWSER_AND_COMPARE_REVIEW_20261118.md`。

## 2026-11-17 · 最新G3唯一P0与独立构建阻断
- [x] 新增3篇真实Publisher原文、短引SHA/原HTML SHA、来源总数28，19旧HOLD不变；不同测量维度的正反审核、真实模型超时后非空PARTIAL、可见PARTIAL必降级QA、React parser多条来源不再被服务端错误分段掩盖，均有回归证据。
- [ ] **P0 G3**：对水草旧叶/新叶、鱼类游姿/水质、乳白/颗粒浑水、过滤效率/整缸循环等全新问题，用不同可见结果专业原文＋独立Reviewer校验，给出真正新增信息的安全下一步。ModelScope Reviewer超时仍在，真实四领域history2、390/1440 React可点引文、可用时延未验收，G3不得解除。
- [ ] **独立工程发布阻断**：整站build:web真实失败`src/components/aquarium/modals/CareCalendarDialog.tsx:230`，当前非G3/Gemini UI文件所有权本轮不擅修改；由对应UI维护主线审核修复后重建。详情 `evals/aquarium-qa/AQUA_G3_28_EXCERPTS_LIVE_MODEL_AND_REAL_REACT_20261117.md`。

## 2026-11-17 · 最新P0/P1验收归属
- [x] G3跨量纲的事实误判已取得真模型证据：不清空滤盒→过滤效率可能下降**不等于**出水量必然下降；下游保守维度校验可拒绝Reviewer误批准。跨领域新题真实云端SSE已执行，G3用户质量仍FAIL。
- [x] 账号私人信息**独立只读接口本地完成**：正式token+用户归属RLS路径、3个受限scope、默认关闭，11项HTTP模拟权限正反+刷新回归PASS。未接正式站内聊天自动触发，更无真实两账号RLS验收。
- [ ] **P0 G3**：原文找到可直接用于不同观察结果的具体安全区分；Writer、Reviewer、可测效果维度分别核验，来源不足保留PARTIAL；修ModelScope超时与空首答；跨新鱼/水草/设备/水质实际React390/1440+双轮质量门禁及延迟。严格没PASS不得解除。
- [ ] **P1 私有读取验收**：用两个受控真实Supabase账户登录，确认本人只读、伪ID/跨用户访问拒绝、RLS在实际DB生效、正式React登录/刷新读回/多轮引用；未经授权不启用开关、不把用户数据混入专业养护来源。记录 `evals/aquarium-qa/AQUA_G3_BLIND_QUALITY_AND_AUTH_PRIVATE_READ_REAL_20261117.md`。

## 2026-11-17 · 已拆分 Aqua QA 两条产品主线
- [x] **独立站内客服MVP本地完成**：真实任务路由入口、公开物种目录条目查找、未经服务端鉴权的私人数据只读拒绝；独立产品QA与真实HTTP/SSE 3题PASS，0模型调用。不是授权私人鱼缸检索或Production上线。
- [x] **G3 P0多源跨轮Reviewer接线**：先前一源账本数据损失已修复到多条当前显示且SHA重核原子，真实ModelScope同一次追问逐条`unresolved/supports/unresolved`并附各自来源；未知反向因果仍拒。注入负例、真实双HTTP链路执行过；**用户级任务未闭环**。
- [ ] **当前唯一G3 P0**：从原文找到有明确区分价值、不同观察分别意味着什么的安全下一步，并独立审核；不能生成“继续观察”或提高QA分数冒充通过。重新用陌生鱼/水草/设备和真实React 390/1440、history2、实际耗时/P95验收，严格QA每轮PASS方可关门禁。
- [ ] **独立客服P1**：接入真正服务端身份认证与属主RLS、最小只读用户鱼缸/水质/收藏/记录工具；匿名、伪userId、越权他人鱼缸必须失败，已登录读本人数据、刷新后读回、跨轮引用必须实际PASS。今阶段不开放个人数据读取或聊天写入权限。证据`evals/aquarium-qa/AQUA_SMART_HELPDESK_AND_G3_MULTISOURCE_REAL_20261117.md`。

## 2026-11-17 · 当前G3唯一P0仍未闭环：跨轮多来源证据比较
- [x] 专业原始资料两篇实际HTTPS/逐字/双SHA已核验并接入通用G3 Publisher索引，23→25条，19旧HOLD不变；Aqueon旧已审乳白条件保持。没有特定问题预制回答。
- [x] 真实Qwen首答 Writer+一次独立Reviewer 对颗粒性/乳白性/粉尘沉降不同原文同时核验，风险程度误放行已加下游硬门禁；有效观察条件不再被task投影删除。定向RED→GREEN、G3 Smoke53/53、API和Web build PASS。
- [ ] **唯一下一任务**：修跨HTTP history2 **多条可见且经SHA重核的Publisher事实**在一次独立Reviewer中逐项对照用户新观察的支持/削弱/证据不足；不能只抓一条cause、不能用前一轮Assistant prose充当科学原文。只给出处支持的安全高信息增益下一步，无依据明确缺失关系并维持PARTIAL；再用不同陌生鱼/水草/设备、两轮真实React/SSE与耗时验收。当前水浑首答23.248s有3来源，追问9.685s仅更新颗粒性一条，机器QA及产品整体FAIL，G3/M0/Production保持BLOCKED/FAILED/BLOCKED。证据 `evals/aquarium-qa/AQUA_G3_TWO_OUTCOME_PUBLISHER_REVIEWER_REAL_20261117.md`。

## 2026-11-17 · 独立 Aqua RAG G3 P0（本轮真实阻断修复、仍不关闭产品门禁）
- [x] **同轮字段级原因归属**：气泵Writer+Tetra source+Reviewer四轴supported却`taskEffectRelation=generic_background`→最终0答。具体日志见 `evals/aquarium-qa/AQUA_G3_SAME_REQUEST_REVIEWER_TRANSPORT_BOUNDARY_REAL_20261117.md`。
- [x] **Reviewer通用两端逐字效果锚点与负例**：USER具体异常quote、原始英文effect quote必须均合法；跨句拼造、用户负向观察对不上英文正向结果均拒；同气泵题真实 Reviewer direct+SourceEffectProof true、[S1]首次返回，未修改四轴/科学权限。
- [x] **ModelScope受控传输恢复**：真实 `UND_ERR_CONNECT_TIMEOUT` 10.443秒，单次连接重试成功并继续正式独立审核；底层异常码匿名化、默认不重试、local canary最多1次且共享55秒Deadline，未知/认证/Abort负例PASS。
- [x] **虚假二段因果拦截**：真实过滤器答复曾将“过滤效率低”推成“水不清澈”，新增非预制的`，导致/造成`附加结果原子拒绝测试；新真实Reviewer已拒绝无来源后果；历史合法PetMD因果链未回退。既有G3 53/53、Web build、API check PASS。
- [ ] **仍是P0产品阻断**：源事实已经通过但`taskEffectRelation=generic_background`时，怎样安全显示有意义的**PARTIAL**一般条件，而非空答，也不能冒充直接解释水浑；并让有直接来源的首答提供不涉及药物/电气的真正有区分价值下一步。气泵机器QA FAIL、Plant质量FAIL、Filter新版本审查安全但0答FAIL；再做全新跨域首答＋上下文更新、时间分布/P95与真React验收。无事实新证据不放宽任何审核。
- [ ] 原用户已确认Gemini UI仍保留；混养单独本地PASS但云端验收仍HOLD；Aqua G3/M0/Production保持BLOCKED/FAILED/BLOCKED；不用GitHub项目进度。

## 2026-11-17 · 独立混养主线（本地三项验收已关闭；Production/覆盖率仍另受门禁）
- [x] 覆盖率脚本身份门禁校验RED→GREEN：原审132/132来源在，2个分类/商业身份HOLD仍禁止运行时映射，148/308可用于审核逻辑，21配对规则。修改 `scripts/test-compatibility-coverage-scorecard.ts`；未放松生物知识权限。
- [x] 用户常见二鱼＋三鱼8组合，四结论（可以尝试混养/谨慎/不推荐/资料不足）全部真实规则+来源引用+动作计划核对，PASS，新增可复现脚本 `scripts/test-compatibility-real-pairs-and-triples-20261117.ts`。
- [x] 正式 `/compatibility` React **本地**真实选鱼→打开6条出版方依据→加入隔离鱼缸→刷新后读回5尾；390px身份不明组合不能真实入缸；精确名称优先搜索修复、假原因/保证式文案替换为真实规则；本地Web build PASS。实操脚本 `scripts/test-compatibility-real-react-save-refresh-20261117.mjs`。
- [ ] **混养后续独立门禁（不阻断已验本地阶段）**：真实云端登录/RLS隔离、云端保存与刷新读回，正式Safari真机，扩充剩余物种身份/生态知识覆盖（当前148/308有效）。不得把局部8组视为308种全正确。不要因3项本地PASS直接发布Production或清理Gemini旧UI。
- [ ] **RAG G3继续BLOCKED**，与混养本地PASS分开管理，不拿RAG失败推翻已验证混养，不拿混养成功宣称RAG完成。只用本机Codex Authority，证据见`docs/05-validation/AQUA_COMPATIBILITY_INDEPENDENT_USER_JOURNEY_ACCEPTANCE_20261117.md`。

## 2026-11-17 · 当前唯一 P0→P1 与并行文件整合的受控任务（产品验收未过）
- [x] **P0可信因果资料**：从6个真实Publisher HTML逐字核对单条短引、双方SHA、原URL和版权/专业权限标记，接入通用RAG原文索引。17→23源；19项无合格原文的旧HOLD保持。来源伪造/重复/非HTTPS/虚假签核负例PASS；无按场景硬编码回答。
- [x] 通用概率性条件原因的英文/中文语法RED→GREEN，并保留独立四轴、用户焦点/操作权限负例；全G3回归53/53 PASS、API检查PASS。**注意真实气泵仍FAIL，不能只按代码验收关任务。**
- [x] **P0新题真实调用**：鱼、水草、水质、气泵4领域已真正运行ModelScope HTTP/SSE并记录模型次数、来源、QA和耗时；鱼两轮history2已实际跑。每个产品级缺陷均如实标FAIL，不对模型写死答案。
- [ ] **唯一首要阻断**：有出版方明确原因且Reviewer supported，最后 `model_cause_not_present_in_original_predicate` 或 `taskEffectProof` 仍拒绝。下次应收集真正Writer中文原子+Reviewer `originalSpan/questionFocusQuote/originalEffectQuote` 的同一次真实字段证据，区分是中文关系词、原文连续性，还是用户效果证明。无证据不得放宽专业审核。同期另有 `AQUA_MODELSCOPE_TRANSPORT_FAILURE` 导致偶发首答0结果；要有界诊断网络，而非继续无限重试。
- [ ] **P1两轮实际价值与React**：鱼history2虽HTTP200/QA机器PASS，但只复述迹象，未说明新观察更支持哪种原因；其余跨域首答质量未过，真实390/1440px React与第二轮更新门禁继续HOLD，不得宣称已成功。
- [ ] **Gemini UI并行治理**：唯一主目录继续保护批准版；旧前端/SEO等所有唯一资源按Authority差异归属→页面对照→可逆复制→本地构建与操作验收→最后删除源。当前不能删，当前UI无本轮源代码覆盖。
- 完整实证 `evals/aquarium-qa/AQUA_G3_CAUSAL_PUBLISHER_6_NEW_AND_FRESH_4_DOMAIN_20261117.md`；G3/M0/Production保持 BLOCKED/FAILED/HOLD。不使用Github项目进度。

## 2026-11-17 · P0陌生首答偶发0结果（已修两个控制流根因，跨域有用首答仍FAIL）
- [x] 真新鱼首答首轮Review 2条有来源/任务完整，因过度正反对照要求触发次轮模型网络故障而整体清空。现只有用户明确要求区分时才强制补对照；独立对应USER效果的原因WHY可一次Writer+Reviewer收敛，定向负例证明明确区分任务不被放宽。
- [x] Reviewer单坏原子不能抹掉另一个独立四轴可审核原子；缺字段/伪英文/重复ID均不授予来源。ModelScope fetch TypeError在边界命名，已审旧内容在后续网络失败后保留，首轮无已审事实仍严格失败。相关定向PASS。
- [x] 不足来源的普通低风险提问不再显示SSE空白，输出`general_unverified`透明资料缺口、0来源、不写审定ledger、不准治疗/设备操作；气泵真实35.048s非空**仍机器质量FAIL**。不靠预制设备答案。
- [ ] **G3真实产品门禁继续BLOCKED**：新鱼24.195s/2模型双源，机器质量仍可能判缺nextStep；过滤器21.382s有源PARTIAL、水草30.322s迹象PARTIAL、气泵未得到对应专业因果，跨域回答质量/时延仍未稳定。需要适用条件完整来源、真实有区分意义的下一步，随后在React390/1440 + HTTPS/真实SSE/两轮上下文验收；不得因为有文本或HTTP200放行。
- [x] 所有项目进度只按本地根Authority + `.ai/ACTIVE_STAGE_CONTRACT.md`，不使用GitHub状态。代码与证据详见`docs/AQUA_G3_NOVEL_FIRST_ANSWER_ZERO_RESULT_FIX_20261117.md`；无Git推送/生产。

## 2026-11-17 · 单主线整合与清理：已完成3处，仍有旧前端/SEO/EvalPilot阻断
- [x] 选定唯一主目录并以根层Authority作为当前状态；全可读非秘密文件对照生成`docs/AQUA_SINGLE_MAINLINE_LOCAL_FILE_INVENTORY_20261117.json`，覆盖旧前端/SEO/63截图/155评测文件，另有旧UI工作树恢复图。
- [x] 已将旧V5验收进度5份逐SHA对齐主项目、保留不同的历史状态，删除重复V5 worktree；其tracked UI/功能全部可由主Git同HEAD找回，最新generation14失败不能被旧PASS覆盖。
- [x] 63份旧验收截图和42份旧worktree安全归档文件迁入主目录并分别63/63、42/42一致，源目录实际删除。旧EvalPilot155份历史证据也已迁入，但仍由外部注册表引用，源暂留。
- [x] SEO三份独立未提交修改以完整原始Git patch保留在主目录，`scripts/check-preview-parity.mjs`已验证旧前端与主目录字节相同，无需双份。
- [ ] **Gemini UI P0**：逐页映射历史/当下的用户批准视觉到最新主线，迁入确实遗漏的控件/动画/样式/图片并保持RAG，完成390/1440px真机级视觉和交互门禁。
- [ ] **旧独有代码**：旧前端243冲突/105独有、SEO 234冲突/61独有需区分已替代/需迁移/存证，合并完成才可删旧Git仓库与SEO树。独立Git历史分支/秘密配置不得因清理丢失。
- [ ] **外部EvalPilot引用**：仅更新Aqua项目的`projectRoot/outputDir`并验证运行成功（不碰IceGlide），然后删历史评测源位置。
- [ ] 完整网页/状态核验通过、确保外部引用不再指旧路径后，才执行最后的删除并关阶段。详情`docs/AQUA_LOCAL_SINGLE_MAINLINE_CLEANUP_20261117.md`。

## 2026-11-17 · P0 Gemini UI三目录内容级合并（未完，不可清理旧树）
- [x] 已覆盖Aqua主目录/V5验收/旧前端3处源和资源SHA，并复核SEO第四候选与旧UI Git分支及32张图。确认V5 85同路径diff/1独有、旧前端94diff/27独有；无强制覆盖。
- [x] FROZEN/DECISIONS已记**用户确认Gemini UI优先**：旧UI树/分支/图不准因历史名称删除，当前主线的未提交UI也不允许旧文件覆盖。
- [ ] 找到Gemini确认UI所对应的实际版本或可验证页面，逐一映射当前首页/鱼缸/图鉴/护理/收藏/搜索/聊天等页面、弹窗、响应式和已保留UI branch；保留新RAG，选择性迁移缺少的视觉交互，不大范围重置。
- [ ] 对独有老SEO组件/界面和 V5 i18n 独有代码逐项判断“原版已替代/确实缺失/需要集成”，仅对当前产品需要且依赖完整的部分定点接入，避免恢复废弃页面造成路由回退。
- [ ] 本地web build、390px和1440px真实React视觉/点击/滚动回归与Gemini确认稿通过后，才允许标记UI完工。报告`docs/AQUA_THREE_TREE_GEMINI_UI_PRESERVATION_AUDIT_20261117.md`。

## 2026-11-17 · P0：说出具体缺哪条来源/用户事实，不再重复“不确定”
- [x] Cross-turn unresolved分三种缺项：来源前提未确认、第一次发现不等于开始时间、当前资料无新结果的直接对应原文；来源前提与新增USER引用严格逐字核验，UI首屏展示“还差哪条依据”，不再要求重复已报同步/先后。
- [x] Ledger仅继承**上一轮实际显示**的独立已审SHA原因。观测类Writer误标签须双语来源确有条件后果才允许一般关系续接，不能把隐藏的新缸资料取代用户看到的过滤器解释。API + 定向 + G3 53/53 PASS。
- [ ] **真实产品仍FAIL**：鱼新题修复后首答32.532s/3模型仍零答案、二次HTTP400；过滤器两个HTTP同源支持更新成功(24.227+7.252s)但首答仍缺真正有用区分步骤。未取得修复后真实新题unresolved准确缺口的完整React通过证据，不能发布。报告`docs/AQUA_G3_UNRESOLVED_SPECIFIC_EVIDENCE_20261117.md`。

## 2026-11-17 · P0防空话：事实本身可能就别再加免责声明
- [x] G3已审条件原因/迹象默认不添加“还不能说明一定是这个原因”，用户明确求证/仅症状无因时才给一条具体缺口；有条件源事实照常保留原文可能性、SHA/S1和安全四轴。
- [x] 拒绝让用户重新观察已明确报告的同步、先后（包括source timeline派生与终稿展示）；source-free三层与singlepass不再堆叠类似废话。新定向回归PASS、G3 **53/53**PASS，API PASS。
- [ ] **真实用户任务仍FAIL**：新鱼首次0结果+二次请求400；过滤器新追问走证据ledger但Reviewer只有unresolved，仍未帮用户缩小范围；首答15–36s偏长。下一项应只解决first-answer零结果和用户新观察无法得到有信息增益答复，不重测孤立Reviewer。证据`docs/AQUA_G3_NO_REPEATED_CAVEAT_OR_CHECK_20261117.md`。无Production发布。

## 2026-11-17 · 新最高P0：养鱼新人能不能听懂Aqua回答
- [x] 动态Writer新增客服式白话目标，原始科学审核和危险操作门禁保持；显示层将技术状态/答案标题改为“先说结论、怎么分辨、还不能确定”；展示层术语解释不修改已审来源、SSE和对话证据。UI parser/SSR小测试及G3 53/53回归PASS。
- [ ] **真新手质量门禁未过**：陌生水草题首答0答案、鱼题首答仍有没解释的术语（网页glossary已补但真实移动端未验证），且首答28.325s偏慢、实际区分线索价值不稳定。下一次务必直接用正式React新话题+真实HTTP连续追问，评价人能否听懂、找到原因和知道该看什么；不得用脚本角色或客服话术模板代替产品结果。
- [ ] 根级lint仍有多处脚本/页面TS错误，完整生产构建和正式发布继续HOLD。详情`docs/AQUA_G3_BEGINNER_SUPPORT_VOICE_ACCEPTANCE_20261117.md`。

## 2026-11-17 · 两项P0实测进度（真实HTTP/React成功案例≠稳定通过）
- [x] 本地G3回答出口优先展示已四轴审批的有条件可能原因，再给独立来源支持的迹象；仍明示与用户个体结果的证据边界。低风险普通鱼类问法统一进入同一动态RAG，不再由旧out_of_scope错误导向来源缺失的模型假设。旧安全规则不变。
- [x] 真正两次HTTP POST / SSE及390px React会话已验证**本地同一runner**跨请求按SHA重验来源与USER新观察：至少一组严格UI两轮全过（首答22.748s/4calls、追问2.882s/1call），并获得另一组同题复跑首答Partial和一次追问Unresolved的反证。记录`evals/aquarium-qa/AQUA_G3_REAL_HTTP_REACT_TWO_TURN_PRODUCT_20261117.md`。
- [ ] **P0首答稳定性**：不能只靠一次成功。全新鱼类、水草、设备题在每次正常入口均需“有据原因→有价值区分/下一步”；排除无关引用/复述、避免对水草JBL缺主语源越权。模型质量与检索遗漏要按真实trace定责而非预制题。
- [ ] **P0正式服务跨请求**：生产`apps/api/src/routes/aquarium-qa.ts`尚未调用G3；需授权对话身份隔离、跨进程/重启可靠来源记录、Publisher SHA二次校验与负例防串话验收；本地同进程ledger不算生产会话完成。G3/M0/Production仍HOLD，不提交/推送/部署。

## 2026-11-17 · 用户锁定的两个P0目标，真实新题未全面通过
- [x] 本地受控接线真实Writer→单次精简独立Reviewer SOURCE_FACT和USER_EFFECT→旧四轴/SHA/危险操作硬门禁；真实鱼和气泵首答各2模型调用，回归通过；**不代表首答产品PASS**。
- [x] 同一runner短期SHA ledger和**一次独立比较**可根据全新鱼类用户观察“水质波动与下潜费劲同时增多”，在3.599s/1模型后合理上调可能解释的支持程度，且保留不能确诊。修正追问“前面已核实”虚假展示表述。
- [ ] **P0首答FAIL**：原因已核实但只有症状显示、气泵资料选择鱼类噪声应激答非所问、JBL缺独立主语英文上下文无法授权；不允许关闭安全门禁、伪造源主语或预制模型答案。
- [ ] **P0跨请求连续性FAIL/未验收**：夜间鱼类新题走旧路径，追问另一路且偏题；目前同runner ledger非正式跨HTTP持久证据。必须接入真实服务的稳定会话授权、同源SHA重核、区别相关性和用户新观察支持/削弱；真实React/SSE新题通过后才结束HOLD。报告`evals/aquarium-qa/AQUA_G3_REAL_WRITER_ATOMIC_USER_UPDATE_20261117.md`。

## 2026-11-17 · P0真用户首答/追问验收失败，优先修可用答案和跨轮判断
- [x] 两组新用户问题（绿藻/光照、水草旧叶泛黄透明且新叶绿）＋用户新观察，在真实typed-runner→Writer/Reviewer→SSE（非假model）完成首次4轮；真实首答空白、已审知识被过滤、水草追问退化，**全链FAIL**。冻结原始响应、模型阶段耗时、SHA来源、失败归属见`evals/aquarium-qa/AQUA_G3_LIVE_USER_TASK_FIRST_FOLLOWUP_20261117.md`。
- [x] P0有证据定点修复：Reviewer quote contract明确原效果引文必须在完整literal span内，不放松Provider门禁；仅对经过独立四轴/真实Publisher/相关性审核的条件事实恢复**PARTIAL**展示，不能冒充USER具体效果。真实绿藻首答由空白→13.181秒来源支持光照导致藻类增长的一般解释。G3 smoke53/53与API PASS。
- [ ] **首要下一执行**：将已验证的单次精简原子source/effect Reviewer接到真实动态Writer→回答，解决有效文献被错拒及重复格式失败；有实质来源事实但缺具体用户结果时确保有意义partial而非0答案；不得增加慢二次审核。
- [ ] **同等P0**：正式服务端跨HTTP用户历史+Publisher SHA来源记录连续性，用户补充自然观察后必须给支持/削弱哪一解释的证据性更新，不是仅保留原文或重复症状。不要复用前轮Assistant prose作为科学事实。再次以不同新题+真实连续追问验证质量与耗时，否则保持HOLD。

## 2026-11-17 · 新最高P0：用户问答的状态策略与实际信息增益
- [x] 核对正式G3用户出口：泛背景或迹象冒充直接回答、末尾重复免责声明、无区分价值观察自动凑段。已局部修复5类输出标签，去掉无意义`观察X是否持续变化`自动兜底，只保留经验证有信息增益的只读检查，连续追问可不依赖模板段落，既有G3 Smoke53/53与新增状态测试PASS。决策`docs/AQUA_G3_ANSWER_DECISION_POLICY_20261117.md`。
- [ ] **P0 端到端新题质量**：按原因/迹象/一般关联/证据不足/信息不足/用户新反馈/危险操作等状态验证正式动态检索→Writer→原子审核→一次独立Reviewer→真实网页展示；首句必须提供最大已有信息，不编造机制，只有真正缩小判断的观察才算有用下一步。重点比较用户反馈前后结论如何变化。
- [ ] S5无来源或模型失败不得HTTP200无结果，也不得回退无依据专家主张；S6应先给通用有据内容后至多问一个关键问题。当前未打通，不准以本地展示单测宣布RAG完成。G3/M0/Production HOLD，无Git/部署。

## 2026-11-17 · 预原子化单次独立科学审核：隔离PASS，正式链路P0仍未关
- [x] 使用真实已签Publisher过滤器、PetMD鱼鳔、Buce Plant水草、JBL设备来源，冻结正确条件事实与错误延伸；过滤器从真实Writer句提取2原子；新跨域断言只用于离线盲评。精简单次Reviewer（2 sourceClaims＋1 sourceEffect，独立四轴/逐字证据/真SHA，无预制用户答案）四领域×三轮，**12/12有效调用、12/12真实来源事实保留、12/12错误因果拒绝、用户效果6/6正+6/6负正确**，平均5.020秒。参见`evals/aquarium-qa/AQUA_G3_PREATOM_CROSS_DOMAIN_SINGLE_REVIEWER_20261117.md`。
- [x] 定位并避免过度重复审核字段造成的Schema缺项；仅隔离bench用ModelScope现成JSON对象输出约束，审查仍严格fail-closed，不改正式provider或独立安全审核。现有API类型、两项source/scope单测、G3 53/53 smoke PASS。
- [ ] **下一P0** 受控本地接线：真实动态Writer生成未知问题→原子化每条科学主张→一次精简独立Reviewer→核验旧科学/危险操作门禁→显示带来源的部分或完整回答；至少鱼类、水草、设备新题、追问、多次重放、实际SSE/网页耗时。不得复用本次盲评fixture当在线Writer；不得绕过英文原句证据或提高下游source强度。
- [ ] JBL原子英文引文以`their vibrations`开头，需在真实来源上下文查核不漏主语；出水直接流速原因仍无已审原文，不能宣称完整解答。**G3/M0/Production继续HOLD。**

## 2026-11-16 · G3审核器冻结盲评完成，替换决策锁定
- [x] Reviewer-only固定真实Writer/Publisher原文：baseline 9调用、单次双字段separated 9调用，两个独立错误指标可复验，不重新执行Writer。结果source误拒2/6 vs 0/6，源错误误放行1/3 vs 3/3，效果原始误授权9/9 vs 0/9；分层更慢（3.28s vs 6.77s）。报告`evals/aquarium-qa/AQUA_G3_FROZEN_REVIEWER_AB_20261116.md`。
- [ ] **P0不能直接换双字段Reviewer或盲换模型**：混合出水效果主张3/3仍被分层架构作为来源事实误准入。下一步先用已有原子化门禁，把source命题与延伸效果各自单原子送入单次分层Reviewer，重复冻结盲评并加鱼/水草/设备跨域负例；任何一项误拒、误放行或迟延失控均阻断发布。若分层单次原子化仍错，再用同题比对其他Reviewer模型，不加入用户端多次审核。
- [ ] G3/M0/Production继续HOLD；来源只证明过滤效率不能自动证明出水变化。无Git/上线。

## 2026-11-16 · P0证据层误拒与误放行（责任已定性，仍BLOCKED）
- [x] 真ModelScope捕获同一Writer主张/英文Publisher/Reviewer四轴/任务效果逐项原始对照；证明Writer曾添加出水推导，Reviewer曾错误授予direct，也曾对正确的条件事实因不知USER个体状态而误拒。保存在`evals/aquarium-qa/AQUA_G3_WRITER_REVIEWER_ATOMIC_SOURCE_TASKEFFECT_20261116.md`。
- [x] 防守性原子来源门禁：对混合主张分开独立审核，不能给无主语延伸新来源资格；严格区分一般效能事实与出水具体效果；有已独立审核一般知识可标PARTIAL展示。API type、定点正反用例及53/53 Smoke PASS。
- [ ] **P0 Reviewer稳定性未过**：首次定点Reviewer字段口径后一次真ModelScope 8.598秒/2模型PARTIAL正确；重复18.298秒/4模型仍错误拒绝正确条件句、重新检索藻类、0回答。**冻结真实Writer+英文原文输入对Reviewer重复盲评**，分别验source-claim支持与USER任务效果，再比较Reviewer策略/模型；不再反复重生Writer或靠加提示词与额外长耗时复核兜底。
- [ ] P0来源缺口：旧原文只证明过滤效率非流速；新直接流速原站Publisher原文及SHA未准入。G3/M0/Production继续HOLD，无Git/上线。

## 2026-11-16 · G3 首轮依据真实完成度（下一P0）
- [x] 发现并抑制G3已审原文用尽后为拼凑区分观察而重复Writer：真实React首答从同类先前4调用13.133s降到本次2调用7.142s，仍partial；知识缺口不再伪装科学拒绝。负例+53/53 smoke/API类型PASS。
- [ ] P0 首轮真实Writer/Reviewer不稳定：同问另次真ModelScope 4调用17.665s，正确选中的过滤器原文第一轮被拒，随后错选水浑藻类并0结果；须先获取原始Writer中文claim和Reviewer四轴理由对照，区分Writer过强个体因果与Reviewer误拒，不准凭原因猜测改审核阈值。
- [ ] P0 真实源缺口：原文仅过滤效率不直接证明出水流量；已存2条慢流/浑浊记录引用同一句OR原文且未获G3准入，不能双计；官方相关候选原站本地抓取失败、未取得新原文SHA，保持HOLD。使用来源有据/适用过滤器系列明确的段落级Publisher证据再做科学NLI和新题React测试。
- [ ] G3/M0/Production继续BLOCKED。详情`evals/aquarium-qa/AQUA_G3_FIRST_PASS_EVIDENCE_VS_SECOND_WRITER_20261116.md`。

## 2026-11-16 · 第二Writer来源ID结构故障：实现局部PASS，完整首答仍P0
- [x] 实际错误从`MODEL_CALL_FAILED`细分`AQUA_MODELSCOPE_WRITER_SOURCE_ID_INVALID`；仅模型请求使用短ID→服务端映回Publisher SHA原始来源，失败后的已审事实可保留partial，53/53 G3 Smoke与API类型PASS、真ModelScope首答不再因该ID错误清空。
- [ ] P0真实首答：过滤器仍4次模型调用/13.133秒，首答`complete=false`，没有充分的审过的区分下一步；检查第一次审核真实关系是否覆盖USER“出水变弱”，别将来源“过滤效率下降”擅自升级为流量因果。
- [ ] P0多轮质量：本次T2仅`unresolved`，与严格`supports`预期不符；先核源原文的effect与Reviewer真实判定，不能改assert或降低四轴来伪PASS。植物病因原文缺失另持续HOLD；所有真实用户任务完成率未过前不发布。报告`evals/aquarium-qa/AQUA_G3_REVIEWED_RETRY_SHORT_ALIAS_REAL_REACT_20261116.md`。

## 2026-11-16 · P0产品修复：等待不占气泡，真正改善有用原因而非空泛回复
- [x] React`CareQaPanel`进度从消息流移到composer顶边临时状态；390px+1280px真Chrome受控SSE 2/2 PASS，状态不会形成历史轮次，完成即消失；partial显式显示`部分回答 · 待补证据`，不伪装“急救处方”。
- [x] 核对独立审核的17段实际Publisher SHA英文原文长度47–159字符、中位102；水草现仅sign-of-melting、不足以做WHY机制；旧G3两设备成功是局部例子，不能算跨域可用。evals/aquarium-qa/AQUA_G3_COMPOSER_STATUS_AND_RAG_SOURCE_QUALITY_P0_20261116.md。
- [ ] P0有用回答首答源：以当前已有文档/养护topic及Publisher段落为资料候选，逐句核验对象-条件-因果-结果-例外，补足**有原始可追溯关系的段落级**来源再进G3，别再用几十字snippets强迫Writer解释完整原因；对无证源保留partial，不预制个案答案/不增加无限抓取系统。
- [ ] P0稳定性+质量：新鱼/草/设备/水质自然问WHY必须首答有具体已核因果/适用条件及区分观察、坏源Reviewer正确阻断，连续更正实际改变支持/削弱边界；测真实ModelScope和普通React/SSE重复完成率、模型失败归属。磁盘余量不足2GiB时暂停重复web构建，等待安全空间确认，不自动删除用户项目或工作树。
- [ ] Production/UI仍未发布，需完整可构建和质量证据、明确审批。


## 2026-11-16 · P0植物因果与连续纠正：新增真实UI证据与稳定性失败
- [x] 实际核对17段SHA英文Publisher；植物两段仅`sign/indicate`，未找到真实融叶成因和新芽适用机制；没有权限将符号扩成cause，当前Gate1 FAIL。evals/aquarium-qa/AQUA_G3_PLANT_SOURCE_CAUSE_AND_REAL_REACT_USER_CORRECTION_20261116.md。
- [x] 真实Chrome React/SSE+ModelScope及独立Reviewer：JBL气泵和Aquarium Co-Op过滤器各有3轮真实USER更新记录，T2`supports`、T3用户纠正后`unresolved`并持续SHA来源重验，没有把失效支持误用成排除证明。QA现在强制比较状态及屏幕变化，不再只查200/引用。
- [ ] **P0 稳定性FAIL**：同一过滤器严格复测首次模型Review完成后下一次Writer`MODEL_CALL_FAILED`，页面无首答；先查具体失败字段与请求预算，不能降独立Reviewer。原两组3轮T1`complete=false`、多轮结果不能算完全合格。
- [ ] **P0 直接水草原因原文缺口**：在没有授权扩增专业可核验原文之前保持partial/HOLD，不能新增植物FAQ或把融叶迹象作为直接原因证据。真实跨鱼/草/设备反复三轮均过质量门禁前保持G3/M0/Production BLOCKED。


## 2026-11-16 · 条件原因+支持/削弱解释双来源真实通过，后续只验跨领域和用户纠正
- [x] JBL气泵7.158s/2次真Qwen3.5 Writer+独立Reviewer完整“振动→移动→碰撞声”的源条件与两种可观察结果支持/削弱；Aquarium Co-op过滤器自然说法7.891s/2次同样完整。均已有原文SHA和四轴；无新抓取/模型替换/FAQ。evals/aquarium-qa/AQUA_G3_SOURCE_CONDITIONS_REVIEWED_TWO_OUTCOMES_REAL_20261116.md。
- [x] 只修自然语义同一比较指标的可验证关系，未让关键词直接生成证据。对相反变化方向、不相关指标、无因果来源或伪造USER观察的负例继续拒；53/53 G3 smoke、API type PASS。
- [ ] P0：真实用户补充或更正新观察后，Aqua能不能用原文和同一来源审查更新“支持/削弱/仍不能排除”，与首次建议一致；必须在真实React/SSE连续对话验证，不得只给静态假设。
- [ ] P0：植物问题仅有`source_indicative_sign`，缺来源直接cause及有价值的区分观察，不能偷换成机制/确诊，仍FAIL；已有Publisher文档若不支持就保持partial，不扩大预制素材。G3/M0/Production仍BLOCKED。


## 2026-11-16 · 首次双来源自然问答真实闭环，唯一剩余阻断保持在原文原因与下一步
- [x] 同ModelScope+现有英文Publisher真首答：JBL气泵(9.525s/2模型)与Aquarium Co-op过滤器(10.208s/2模型)，独立四轴审核、具体条件性原因、真实源S1、当前USER双现象先后同步对照全部通过。只拓宽通用可观察事件抽取，保持独立Source/Action门禁及早前空泛回答禁成功的规则。证据evals/aquarium-qa/AQUA_G3_MODELSCOPE_TWO_REAL_COMPLETE_ANSWERS_ONE_PLANT_FAIL_20261116.md。
- [x] G3通用时间对照正反新增运动→声响独立USER双事实案例；缺事实、否定/假设、没有审过cause均拒；旧过滤器及安全负例、53/53 Smoke和类型PASS。
- [ ] P0 水草新题16.997s/4次仍只给融叶提示性迹象，缺直接可核原因与能区分的下一步；分析已存在Publisher原文究竟仅提示迹象还是有更强因果/条件，不能用模型词语将sign假冒cause、不能为通过增加预制植物答案。
- [ ] 真实React 3000/3135 SSE、本轮新增水草与设备持续追问、全部跨域稳定率未验证；未通过之前G3/M0/Production一直BLOCKED。


## 2026-11-16 · 新P0产品接受线：禁止无用兜底变成已完成答复
- [x] 定位用户第7轮截图同文案源于`singlepass-source-gap`空泛直答；原因问与观察问的同款“无法确认，观察其他异常”之前均会被`accepted=true`/正常SSE结果，现用现有内容/观察焦点门禁阻断。真实typed SSE回归输出错误而非结果；4道泛空问题负例+两类真正有用可见观察/双条件正例PASS。证据evals/aquarium-qa/AQUA_G3_SCREENSHOT_HOLLOW_SUCCESS_P0_20261116.md。
- [x] 阻止`no_safe_useful_material`在不同试验开关下穿过旧格式兜底重新包装成有回复，保留审核来源与实体操作规则；53/53 G3 Smoke及API types PASS。
- [ ] P0核心仍未完成：定位截图第7轮真实USER问题并在同一React 3000/3135 SSE跑ModelScope/已有知识原文→Writer→独立Reviewer，验用户能获得至少一个具体适用可能原因、如何区分与有意义下一步；没有可信直接源时如实报未完成而非展示空答。当前端口未运行，不能假装UI已改。
- [ ] 有意义的source-free解释能否稳定通过独立审核、跨源Reviewer因果误拒与Writer非法ID仍各自待解决；历史两份过时QA断言需独立核对，不可仅报53/53就称全链。


## 2026-11-16 · Reviewer字段首错收敛，待核实条件因果跨语言门禁（不扩检索）
- [x] 真实过滤器/鱼鳔两个不同Publisher的Reviewer初测均缺taskEffectProof被拦截；复用同一严格运行时格式契约后2/2结构完整、用户原话和英语源逐字匹配，独立Reviewer各约5.7/5.9s，正例4轴支持、夸大反例拒绝，未删除审核。
- [x] 将合并`DECISION_SOURCE_INVALID`拆分具体字段错误名，补8种负例和计数错拒；API类型/53/53 Smoke PASS。藻类完整首答重跑在Writer处`WRITER_SOURCE_ID_INVALID`先失败，不可冒充Reviewer修复已完成。报告evals/aquarium-qa/AQUA_G3_MODELSCOPE_REVIEWER_FIELD_CROSS_SOURCE_REAL_20261116.md。
- [ ] P0：用同一现存Publisher原文的正、反、否定和条件原句区分`model_cause_not_present_in_original_predicate`的词法误拒与Writer/Reviewer关系标签误用，防止错放，禁止为过滤器或鱼鳔添加问题专用规则；目前跨来源两正例均未通过最终科学准入。
- [ ] 真正不同自然用户问答、连续纠正及React/SSE全链与准确率、延迟回归尚未关闭，G3/M0/Production BLOCKED。


## 2026-11-16 · Reviewer局部突破，下一P0仅限结构完成率与真正跨域首答
- [x] 不扩网页/知识库/模型/FAQ，复用已有17条英文Publisher SHA，已将ModelScope独立Reviewer在**仅本地G3双开关**下的执行成本从thinking超时收敛到3.7–8.2s，同时保留独立请求、四轴、USER原话/英文逐字来源核验、所有危险操作权限原样；正反结构严格拒伪证。evals/aquarium-qa/AQUA_G3_MODELSCOPE_BOUNDED_REVIEWER_FIRST_ANSWER_20261116.md。
- [x] 完整真实自然气泵首答（ModelScope Writer4.685s+独立Reviewer3.710s，总8.500s，1源JBL、1通过cause、只读下一步、可见[S1]）局部PASS；不能据此对所有新题声明成功。
- [ ] P0 处理同一限域Reviewer对另一个真实藻类问题第二轮`AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID`字段级失败（7.861s HTTP200但结构FAIL）。只允许在Publisher原文/已知事实及不误放反例的边界内提升真正的完成率，不能通过跳过不完整四轴解决；并评测不同问题/不同源/更正观察。当前藻类Writer仍可能选indicative而非causal来源。
- [ ] P1 通过自然新题的实际React/SSE和多轮用户纠正、验字段/引用/延迟及内容质量，完整通过后才考虑G3/M0关闭；所有既有已通过的官网原文修复保留但不再扩张。


## 2026-11-16 · 唯一当前G3 P0：现有知识首答被独立思考Reviewer超时阻断
- [x] 暂停网页抓取范围扩张。已有17条Publisher SHA原文可供首答；真实ModelScope Writer5.276s、Reviewer55.001s超时，0答案。单条已审源事实的Reviewer48.008s仍超时，证明不是只因网页检索或过多主张。evals/aquarium-qa/AQUA_G3_EXISTING_SOURCE_FIRST_USER_ANSWER_MODELSCOPE_REAL_20261116.md。
- [x] 分离的快模式审核取得supported/contradicted结构，但确定性因果语法误拒；已只修同一句英语省略因果`as does`的泛化规则并保留四轴；53/53及负例PASS。快模式曾有科学误拒，当前**不切正式配置**。
- [ ] P0：仅围绕ModelScope独立Reviewer的思考模式完成率、实际响应开销与科学正反任务核验，取得至少一条真实用户可见的首答（既有Publisher来源、直接原因/区别依据、有效安全下一步），不更换模型/放宽专业审核/开新网页工作。
- [ ] 未完成：真实React/SSE以及多轮、跨域质量和速度，不因模拟或隔离快模式成功升G3。


## 2026-11-16 · P0官方原文可达性与失效域名分型已局部恢复
- [x] 证实官方PMC HTML/Eutils9s超时，Europe PMC同一PMCID的CC BY4全文XML5.395s真实HTTP200、唯一PMCID+许可+SHA通过；仅本地G3正式取源入口增加通用PMCID→官方全文XML备选表示，错身份/错许可直接HOLD，不允许退回未经核验的HTML跳过限制；不存在单题预制答案。evals/aquarium-qa/AQUA_G3_P0_EUROPE_PMC_XML_REDIRECT_HTTP203_ATTRIBUTION_20261116.md。
- [x] 证实UF/IFAS 307 Location回自身URL，增加所有可信原文URL都适用的循环检测避免4次重抓；原网页仅HTTP200才有效（203失败）。mock反例/真实网络分开记录，旧53/53 Smoke及API检查通过。
- [ ] P0未关闭：两三道未参与修复的鱼/草/设备主题通过通用动态检索找到与对象和适用条件相符的原文，取源/引文/原文SHA均PASS；本轮新鱼问题PMC10696071虽HTTP200但抽取0条，正确不晋升，不能用手选PMC9656208替代动态检索命中率。
- [ ] 其后独立验首次ModelScope Writer来源/关系和四轴Reviewer真实完成率，避免55s超时或以不合格Reviewer快模式放行；真React/SSE多轮成功之前G3不关闭。


## 2026-11-16 · P0已定位到G2动态原文实际抓取失败，非模型切换
- [x] WebCodex复用现有G2搜索→Publisher抓取→连续引文匹配机制，打通G3本地可选动态候选Corpus（无topic FAQ，无模型自授权）。每条仍需独立四轴Reviewer/条件/直接效应与危险操作审批，没源不能显示原因。53/53旧G3 Smoke、API类型、假源/伪引文/无审核负例PASS。
- [x] 真网络记录：Tavily keyless两次10.5s的非产出重试/串行回退是第一耗时源；仅G3本地将单次限制2.1s、EuropePMC有真实候选时保守跳过多余串行搜索，V2默认策略没变。局部提速后真实原文抓取仍多次8.5s超时；**0核验原文**，不宣称G3已动态RAG成功。evals/aquarium-qa/AQUA_G3_DYNAMIC_PUBLISHER_GENERAL_SOURCE_BRIDGE_20261116.md。
- [ ] P0：取得本轮G2 `sourceFetches`逐URL的可信域名、内容类型、fetch失败类别、原文引文定位失败点（不记录密钥/原页正文），区分文章网址本身无法访问与学术索引URL/网页反爬/断开的文章原文；只为被实际抓取核对的原文晋升G3候选。新URL抓取时间需纳入115s整轮预算，不能再次停在27s空源。
- [ ] P1：P0后才推进ModelScope首次Writer选源真假相关、claim.kind因果/迹象/一般规律和独立四轴Reviewer稳定返回，再跑真正新域React/SSE首答与观察纠正。原水草孔洞、过滤器气泡选错源、Reviewer55s超时仍独立FAIL，严禁预制答案/降审核。


## 2026-11-16 · ModelScope令牌已配置；P0从凭证切换到通用选源与独立审核完成率
- [x] 通过用户明确复制的剪贴板Token直接配置Aqua本地`AQUA_MODELSCOPE_TOKEN`，0600/Git ignored、模型真实HTTP200/JSON。旧“Token未就绪”已解除；不能再把令牌缺失作为当前阻断。
- [x] 真实新题首轮：鱼侧身Writer首次格式失败、第二次结构PASS但独立Reviewer 55s超时；水草新叶孔洞与过滤器气泡两次Writer真实JSON与源ID结构PASS，却把相邻但不切题的原文当候选；所有尚无完整可信答案。ModelScope Reviewer不思考虽10.723s但负例/字段FAIL，未启用。evals/aquarium-qa/AQUA_G3_MODELSCOPE_CLIPBOARD_TOKEN_REAL_FIRST_WRITERS_20261116.md。
- [ ] P0：从17段当前已验英文Publisher原文的覆盖缺口出发，程序化可信原文按需检索及对象/具体表现/条件的选源区分。第一轮Writer必须区分“新叶孔洞≠新草黄叶融叶”“出水气泡≠气泵柜壁震动”；若无原文证据不得发明专业原因。不能制作预制答案或放宽四轴。
- [ ] P1：保留独立ModelScope Reviewer四轴，针对真实55s超时与无思考9-11s却误拒/缺taskEffectProof定位输出稳定性，达到原质检门禁后再用其他未见题Chrome/React/SSE多轮真实验收。G3 BLOCKED。


## 2026-11-16 · ModelScope Writer主线：接线回归完成，真实测试等待Aqua独立凭证
- [x] 官方ModelScope在线文本模型Qwen/Qwen3.5-35B-A3B真实接口+JSON Object模式用已存用户Token独立探针HTTP200（734/619ms），无Aqua用户问答证据。G3 Writer与独立Reviewer、V2试验回答接线，证据来源仍独立；无fallback至百炼Kimi/Ollama。
- [x] 结构化入站门禁：Writer只选当前真实Publisher candidates ID、原子claim绑定已选source、relation仅cause/observation/condition、计划只引用现有claim；Reviewer每条claim必须有完整四轴/原文/相关性及taskEffectProof；语义真实性继续由现有独立原文审核决定。mock负例/API检查和旧53/53通过。
- [ ] P0 用户在Aqua自己的本地安全配置内添加`AQUA_MODELSCOPE_TOKEN`（不通过聊天或Git分发）；跨Textori项目凭证复制因安全限制禁止。无Token前ModelScope G3真实新题未运行，禁止假称QA。
- [ ] P1 得到Token后只跑已冻结的**3道真正新鱼/草/设备首答**，逐轮记录ModelScope provider/model、英文原文ID、第一轮Writer原因/迹象关系、独立Reviewer四轴、完整JSON与时间预算；再真实React/SSE反馈更正和观察区分价值，失败追首个分歧，不添加预制答案/不降审核。报告evals/aquarium-qa/AQUA_G3_WEBCODEX_MODELSCOPE_PROVIDER_AND_NEW_HOLDOUT_20261116.md。


## 2026-11-16 · Reviewer局部加速与范围判定已接线，真正P0转向首轮Writer可靠性
- [x] 百炼Kimi-K3 Reviewer低思考（不关闭思考，不改模型）独立2组真实正反实验完成：29.646s/4主张及51.202s/5主张；新入缸融叶可能性VS半年稳定叶片、无依据疾病/加药、跨设备无关Publisher均正确拒或限定；原四轴无降级。独立Reviewer可快速返回7–9秒但质量/结构依然波动。
- [x] Kimi本地请求指标按HTTP、输入/输出/思考tokens、耗时/JSON内容长度观察；Writer不受Reviewer低思考开关影响。Aqueon一般规律被误标为CAUSE时，原文审核继续拒绝，只有完整原文/适用条件合格的旧Writer观察前半句经**再次独立审核**后才保留为PARTIAL。Reviewer非对象JSON只对结构完整、source ID一一相符的决策容器适配，不放行缺字段/伪源。模拟正反PASS。
- [ ] P0：首轮Kimi Writer真实耗时波动29–47s且最新64.982s超时；必须把第一次Rank/Writer的**源适用性和结构合格率**与Reviewer单独评估，优先从模型一次选源+长输出/思考负载诊断，而非继续同一鱼例的付费碰运气。前述JSON修复未取得后续真实审核通过的端到端证据。
- [ ] P1：换陌生跨域鱼/草/设备验证实际React/SSE首答引用、因果/迹象/一般规律判定、下一步区分价值与新观察后的跨轮证据关系；原过滤器首答无可靠来源和水草下步无区分价值仍BLOCK。证据evals/aquarium-qa/AQUA_G3_KIMI_REVIEWER_EFFORT_SOURCE_SCOPE_QA_20261116.md。


## 2026-11-16 · Kimi请求级限额已回归，下一P0是Reviewer真实耗时与可靠性
- [x] 真实2调用诊断：Kimi第一轮35.322s；Reviewer58.006s超时，无审核通过结论、第三调用未发生。发现旧请求在约95s后仍开启70s第二Rank/Writer，超时后又追加14.6s兜底的工程成本放大。旧日志无审核原始结果，拒绝无证“第二轮肯定没价值”判断。
- [x] 本地Kimi G3 115s全请求/65s单调用/新调用至少30s剩余门禁与审后记录；只保留独立已审PARTIAL，否则明确error；不会降任务评分或取消原文审核。模拟通过、53/53 Smoke/API类型通过。
- [ ] P0：对Kimi独立Reviewer长耗时/输出未完成，按实际阶段及总tokens/response usage诊断：为什么普通两条英文原文四轴审核需要45–58s、如何提高真正已审核内容到达率。不得用Qwen替换、撤四轴、增加预制答案或延长超时凑成功。
- [ ] P1：新版budget下用**真正新问题与React/SSE连续追问**取得足够真实验收（有可信源、可用因果、信息增益、正确更正及总时延成本）；原陌生过滤器首答无可信源仍独立阻断。报告evals/aquarium-qa/AQUA_G3_WEBCODEX_KIMI_TIMEOUT_REQUERY_DIAG_20261116.md。


## 2026-11-16 · Kimi-K3本地模型切换完成，真实问答仍阻断
- [x] 百炼kimi-k3单请求真实HTTP200与合法JSON；G3 Writer/独立Reviewer、V2回答均选择kimi-k3；将外部资料发现/抽取模型与回答模型配置分离；保持凭证不外泄、无跨模型静默回退。模型路由mock断言、API类型及既有独立原文审核回归PASS。
- [ ] Kimi新鱼类G3真实首答180.3s/4次、一次70s超时、最终无来源/无可用答案。必须取第一轮审过的原文和真正缺口决定是否停止无意义第二轮，而非压低审核、延长超时或宣布模型优越；另外原陌生过滤器首答无证据、后两轮没有独立比较仍未修复。下一次应严格控制Kimi成本与全链时间，重新用不同新题验证。证据evals/aquarium-qa/AQUA_G3_WEBCODEX_BAILIAN_KIMI_K3_SWITCH_20261116.md。


## 2026-11-16 · G3已证可用的连续纠正，首轮source缺口成为新P0
- [x] 修复真实USER域连续性与纠正排除判断的跨轮独立ledger；原气泵真React/SSE三轮分别20.4、8.2、15.5秒，后两轮supports/unresolved，保留原文引用。
- [x] 修背景“几天”误导timing、通用“有什么解释”意图，以及英文独立四轴已批准JBL因果因碰到/撞击语言不同而错拒；真实水草37.8秒/3调用仍partial、设备36.5秒/4调用因果有据；必要水草复审不删。
- [ ] **P0：陌生过滤器首问**84.5s/6次没有可信source，必须核对真实Rank/Writer/Reviewer第一个拒绝的Publisher claim+ID，证明是原文不足还是NLI误拒，再限域修复；后续两轮75.5s/87.8s因首轮无可继承ledger均未独立比较，真React三轮FAIL。禁止滤器特例/预制答案/降低审核。
- [ ] P1：源可信但水草下一步不足以帮助缩小范围；仍须source/timeline合格。陌生跨域三轮及原质量门禁全面达标才关G3。evals/aquarium-qa/AQUA_G3_WEBCODEX_CONTINUATION_AND_MODEL_CALL_QA_20261116.md


## 2026-11-16 · WebCodex恢复后G3两个阻断点局部修复，真实多轮仍阻断
- [x] 用WebCodex在原Aqua主项目完成source/timeline-only严格下一步准入，避免新编症状伪装辨别证据；已验证一般昼夜规律在一轮writer＋独立review后作为partial返回而不再广搜无关原因。回归/53项G3 Smoke/API类型通过。
- [ ] 真正陌生水草/设备首答仍分别4/5个模型调用、约63/69秒，且水草提示性解释虽有来源仍未满足用户质量全部义务。下一轮Product＋Engineering需对同一真实Trace定位第二次模型调用的确切必要性，再做有依据的局部减少，不得继续盲目压提示词。
- [ ] 真实三轮React/SSE气泵第三轮USER纠正后误入out-of-scope，丢失引用。须G1侧对USER连续观察和历史对象语义路由诊断，禁止为具体气泵造关键词。原第三轮FAIL不可用改题替代。详见：evals/aquarium-qa/AQUA_G3_WEBCODEX_SOURCE_DISCRIMINATOR_NO_REPEAT_20261116.md。


## 2026-11-16 · G3已审证据类型分层局部PASS，首答实用性/性能仍阻断
- [x] 首答将已审资料细分：source_supported_possible_cause、source_general_explanation、source_indicative_sign、symptom_restatement。真实鱼类一般规律不冒充因果，单纯新草黄化透明不再算complete，出版社sign-of以有限迹象保留；无源机制/确定诊断依旧拒绝。类型、53项G3 Smoke、API类型、真实鱼草单轮React局部通过。
- [ ] 首要阻断：新草下一步仍被机器QA判无信息价值；鱼类一般规律虽有用但缺机制时重复检索，4次Qwen耗时68.8秒。先定点核对只读区分是否受已审来源/USER时序支持，消除“观察后证实病因”；再定位无效二次检索，不能撤四轴或降低评分凑PASS。
- [ ] 真正陌生的鱼/水草/设备跨领域首答、上下文追问、完整React/SSE和P95未通过；需保留旧Production BLOCKED和本地原样报告。证据 evals/aquarium-qa/AQUA_G3_FIRST_ANSWER_EVIDENCE_TASK_REAL_QA_20261116.md。


## 2026-11-15 · G3 Product+Engineering判断边界局部修复，跨域1/3
- [x] 移除Writer预测类别对Reviewer的污染；英文source条件/结果＋USER条件/结果4锚点，不满足不得正向支持；真实两组过滤器Chrome三轮页面断言通过。
- [ ] 唯一G3产品阻断：跨域3域仅JBL设备有独立因果并可合法续问；鱼行为为一般规律不等于直接病因、水草只复述迹象。Product明确claim类型与用户why/describe/result-feedback任务完成边界；Engineering核最早专业原文检索→Writer→Reviewer失真。不添加鱼种/设备FAQ，不降低四轴和操作审批。
- [ ] 保留全局机器QA失败，核对用户任务和判分是否确实缺失；新题多域连续追问与3136 React/SSE全部内容验收前，不开正式3135/P2/P3。报告 evals/aquarium-qa/AQUA_G3_CONDITIONAL_COMPARE_BLIND_THREE_DOMAIN_20261115.md。


## 2026-11-15 · G3真实跨轮证据更新P0（本轮工程局部PASS，内容FAIL）
- [x] 源事实与USER观察分开保存/跨轮核验，伪造历史不可取得source权威；真实Qwen同首问相反时间线一批2/2成功；3136 React三轮历史0→2→4与来源延续真实可见，修复第三轮错判非水族和审稿拒后65s旧链重复调用。G3 Smoke/API类型通过。
- [ ] **当前内容阻断**：React正向观察仍会被独立Reviewer拒为不够确定，降级后只有unresolved，无法解释什么证据支持哪项原因；须定位正向弱支持与确定因果的审核分界，记录原Writer/Reviewer判决并独立校验，不能为了PASS撤掉独立四轴/危险操作审核。
- [ ] 同题跨独立多次双分支稳定后，再运行全新鱼类行为、水草与设备问题的多轮真实模型和React用户验收；正式3135/P2/P3仍BLOCKED。详见 \`evals/aquarium-qa/AQUA_G3_CROSS_TURN_EVIDENCE_LEDGER_REAL_QA_20261115.md\`。本地证据缓存非持久化或生产用户隔离实现。


## 2026-11-15 · P0多轮观察结果必须提升证据判断，而非重置知识
- [x] 源审后只读观察与用户正反反馈的保守对应：Runner受控两分支接线、禁止旧安全检查复用未授权行为、取消复述用户观察的自动下一步。
- [ ] 真实Qwen同主题观察新结果0/2有效原因；真实React正反两轮均未通过。必须接入**可验证、可重新独立核对的上轮来源身份和审核事实**，让模型避免重新生成错误因果；再做真实React、全新主题、history2双分支。不能放宽专业四轴或预制诊断。证据 `evals/aquarium-qa/AQUA_G3_REAL_TWO_BRANCH_FOLLOWUP_ACCEPTANCE_20261115.md`。
## 2026-11-15 · P0 跨轮观察反馈影响原因判断
- [x] 已完成真实Qwen同一首问及两条相反反馈的独立运行，12调用、完整0/3、对比0/2；仅历史USER文本而无审核原因状态的缺口已核实。
- [ ] **G3仍P0**：建立经审科学主张/来源与USER观察分开的跨轮证据记录；独立核对新观察支持、削弱或不足区分上轮原因并说明局限；新增完成度门禁。先对照相反反馈 RED→GREEN，再更换全新鱼、水草、设备及React/SSE多轮验收，不能预制答案、伪造概率或放宽独立NLI/动作权限。证据 evals/aquarium-qa/AQUA_G3_OBSERVATION_FEEDBACK_REAL_QWEN_FAIL_20261115.md。


## 2026-11-15 · 仅下一步“信息增量”的局部通过
- [x] 已审核短且具体的外部可见观察（如过滤器出水口流速）可参与机器质量判定，测试复述、冒用审核通过串、危险操作均不会通行；真实过滤器题原因+下一步一次机器PASS。
- [ ] 鱼姿态与水草陌生问题仍无法稳定形成可信因果+真正有用的下一步；连续history2未证明能利用用户的新观察缩小范围。保留科学NLI与独立操作授权，严禁预制答案。报告 `evals/aquarium-qa/AQUA_G3_DISCRIMINATING_NEXT_CHECK_REVIEWED_20261115.md`。
## 2026-11-15 · G3下一步信息增量P0
- [x] 基于已审核原因/可见表现产生安全新观察候选；支持自然时间先后/持续时长对照、外部可见感官项，混合内部操作分段拒绝；无合格候选即partial，二轮只补观察不再重复科学NLI。G3本地50/50回归PASS。
- [ ] **真实产品G3仍阻断**：Qwen在新题上是否稳定提出足够具体的观察、与已审因果的关系、及真实React history2/首次延迟尚无通过证据；模型执行曾104秒partial/超时。继续以真实Trace判第一处错误，不加问句特例，不放宽独立四轴和权限。报告`evals/aquarium-qa/AQUA_G3_DISCRIMINATING_NEXT_STEP_20261115.md`。

## 2026-11-15 · G3 Product＋Engineering P0新证据
- [x] 原文直接对应用户结果与间接功能相关分别验收；宽泛来源假direct审核正反负例；来源说明不可充当有用下一步；真实Qwen 2次调用约30秒原因有据但无效下一步机评FAIL。
- [ ] **G3唯一P0**：跨域水草/设备/昼夜行为真实新题首答与history2持续不稳；让模型从可信因果原文生成满足适用条件、针对用户结果且有新增观察价值的答复。不得增加特例预制句或取消NLI、操作权限。报告`evals/aquarium-qa/AQUA_G3_PRODUCT_ENGINEERING_DIRECT_EFFECT_AND_VALUE_20261115.md`。
## 2026-11-15 · Product＋Engineering 边界内的原文→中文→完成度纠偏（G3仍P0）
- [x] 查实3处独立第一错误：most likely翻译成“通常”导致可用英文原文被弃、Merck泛因果误complete、Aquarium Co-Op or else条件因果误拒；对应三组RED→GREEN含原文片段伪造/无效果/宽泛不切题负例。保持独立四轴审查；新 opt-in 任务具体效果证据与最后显示共用。
- [x] 本地真实Qwen陌生鱼姿态1题complete/机器PASS (34.7s/2模型)；水草透明问保留可能融叶迹象但partial (28.7s/3模型)、过滤器积污问真实React可见有据原因且SSE完成约56s，但partial/机器FAIL。统一G3 46/46、API check PASS。
- [ ] **唯一P0阻断未关闭**：跨域完整答复与专业翻译仍不稳定（melting误“腐烂”），设备题缺有据可区分依据，history2新候选尚未验证；已有英文短引不足以覆盖任意真实养护原因。下一阶段追踪术语翻译与审核后信息增量，完全新题与真实history2逐题PASS前不得将G3标完成，不改生产或审核强度。详见`evals/aquarium-qa/AQUA_G3_PRODUCT_ENGINEERING_CAUSAL_EFFECT_DIAGNOSIS_20261115.md`。



## 2026-11-15 · G3执行门禁：SSE首错已核，用户跨域与多轮仍P0
- [x] 本地React真实SSE 65s AbortController→终审核未完前取消因果链路精确定位；Local3136诊断延长但不动正式门禁，排除测试自身无alert等待约30s偏差。
- [x] Opt-in Rank+Writer融合并保留独立中英四轴审核，6→4调用；Reviewer紧凑输出/只传该claim绑定原文，真实54.2s result但原因部分仍partial。跨话题安全负例+React history2路由修复已通过。G3离线43/43、API check PASS。
- [ ] **唯一产品P0继续阻断**：全新水草/设备/夜间鱼类真实Qwen答案0/3质量合格；虽存在相关原文，中文主张与支持条件失配。history2已进入RAG但用户问“是否确认”仍只有观察，partial。需要核对审稿原始span/拒绝原因与实际回答完整性；不能再改模板或预制问句，也不得取消独立审核。下一次须用新题＋同一正式React两轮与SSE真实耗时证明结果，G3仍BLOCKED。
- 实际证据：`evals/aquarium-qa/AQUA_G3_SSE_LATENCY_FUSED_CROSS_DOMAIN_FOLLOWUP_20261115.md`。不推GitHub、不部署、不写生产。



## 2026-11-15 · G3首次完整回答架构切片（仍P0）
- [x] 采用Model一次性“原因+区分+下一步”文章计划、独立逐条原文审核、只保留审过的可读句、拒绝部分定点补检索；Ranker以已确认现象和真实拒错理由跨语言扩检，避免被拒宽泛来源循环；同源重复句去重。网页组件将“如何区分”可见展示，纯观察语法不再误拒用户原话。38/38工程回归PASS。
- [x] 真实Qwen未指定sourceID的侧翻题**单次**原因+区别完整/机器质量PASS，62.7秒、6模型调用，不能用这个代替跨领域稳定性。
- [ ] **G3仍阻断**：真实3136 React同题用户可见完成等待90秒超时，性能与SSE状态需分开定位第一处失效；真实陌生跨设备/水草/行为及history2尚未在此候选复验；已核publisher仅17条短引，专业强度审核仍需盲测。禁止仅凭1/1和38/38宣布上线；避免预制问答或放宽四轴。报告`evals/aquarium-qa/AQUA_G3_COHERENT_DRAFT_REVIEW_RETRIEVAL_RECOVERY_20261115.md`。



## 2026-11-15 · P0 专业资料接线后仍需跨领域首次有效回答
- [x] 实际抓取并核对5篇专业Publisher HTML的可引用短段落，接入独立review的文档索引，原12→17条，保持34Care/306内部段落context与外部来源权限隔离，未获版权/专家/危险操作审批。
- [x] 本地document-first低风险症状路由、原因+区分独立审核门禁、缺原因二次检索/已召回未使用段落复用、无完整主语段落Rank前排除、重复原因去重、source-partial机评不再PASS、UI下一步不显示证据警告。34/34工程PASS。
- [ ] **仍为唯一G3 P0阻断**：真实Qwen首答出现源支持的通用因果主张被独立审核拒、Writer不稳定选择互补原文；真实3136鱼侧翻只有浮力现象没有因果，首次完成率/信息量/耗时均未达标。下一步只核这类真实rank/Writer/reviewer第一处错误并实现通用适用条件+区分解释，不添加病例特例或放宽四轴；同一版本用陌生跨域题+真实React历史追问验收，G3继续BLOCKED。详细本地报告：`evals/aquarium-qa/AQUA_G3_PUBLISHER_CAUSE_AND_DIFFERENTIATION_20261115.md`。



## 2026-11-15 · 首答废话禁令与剩余根因（P0）
- [x] 删除症状模型被明确要求复述“不确定原因”的旧指令；无源兜底不再把“不知道”写成直接解释；安全、紧急征象与证据不充分的说明继续保留。31/31离线回归通过。
- [ ] **核心用户目标仍阻断**：真实新问题Qwen首答依旧可能只说明“鱼侧翻是游姿变化”，没有可信源支持的原因，属于低信息增量的`partial`。优先补足原文动态检索→有依据可能原因→通俗解释→独立审核→完整性验收，不通过藏掉免责声明或增加预制病因来冒充通过。



## 2026-11-15 · Aqua用户感知质量P0（截图后的真实修复）
- [x] 按截图修复“专业官腔/下一步不具体”：无来源症状答复新手语言、审后只保留低风险观察、移动首屏完整结论、先观察步骤后附加可能性与模型审计提示。实际3136 React history0→2两轮内容可见，第二轮能跟随用户重复侧翻信息，第一轮质量仍REVIEW。
- [x] 已核出版社英文由Qwen用通俗中文解释且独立中英审核；只有否定用户设想不再算complete，必须有原文支持的新解释才可关闭回答；英文“可以/可能”不能被说成中文“通常/多数”。真实Qwen鱼行为、水草两跨域题2/2机评PASS；G3统一30/30。
- [ ] **P0仍阻断**：3136首轮症状相关性机评REVIEW与历史旧3135体验未完全复验；外部完整publisher原文覆盖、专业原因可解释性、第一次成功率与长延时、四轴误判都要持续验证。不得通过引入预制病因/稀释审核来制造易懂答案，发布G3仍BLOCKED。
- 详细失败与通过：`evals/aquarium-qa/AQUA_G3_HUMAN_READABLE_ANSWER_20261115.md`。仅本地、未推送/部署/DB。



## 2026-11-15 · G3 P0继续（当前最新工程验证）
- [x] 文档优先Runner对当前34篇Care的306段真实上下文接线、publisher原文短引独立核对；本轮无需新增FAQ或逐问题事实对照。
- [x] 现有独立四轴审核支持混合完整子句原子拆分，拒1条伪造电机故障而保留1条原文因果；真实Qwen倒因果等3条拒绝且合法1条保留。全新鱼类/水草问2/2机器PASS、3136真实双轮history=2两轮机器PASS、统一26/26回归。
- [ ] **唯一后续P0**：取得可独立验证的完整出版社原文归档和允许使用的段落，不把内部翻译或仅SHA登记当科学证明；对全新跨设备/植物/鱼病/水质多域、原文条件/量词、拒错保留、首次成功率及31秒级延迟反复验收，真3135前不关闭G3。
- [ ] 不解除 G3 BLOCKED / M0 FAILED / Production BLOCKED，不push/deploy/DB写入，不为机器PASS降低审核或用特定问句模板绕过源缺口。



## 2026-11-15 · 唯一P0：真实RAG链路与跨语言可信回答
- [x] 当前Care知识源34篇→306个原始段落+真实路径/SHA/位置，以问题动态搜索；内部译文是上下文，不是外部证据。
- [x] 本地3136真React/Qwen首答及history2 2/2机器质量PASS；真Qwen跨语义红队1保留/3拒绝且保留完整答案；水草新题PASS；气泵新题首次FAIL、再测PASS，明确不算稳定。
- [x] 修否定“没放鱼”误分流和有依据只读观察误拒；将审核器具体拒绝主张和理由反馈Writer，下一轮只能在同原文范围重写且重新独立审核；24/24统一G3回归PASS。
- [ ] **继续阻断G3**：接入独立核验的完整外部来源原文/段落（现仅12条短引、19条HOLD），新增跨域非题库盲题、连续追问、多次首答稳定性与耗时实测；气泵首次无有效答案尚未根治。未过全部产品验收不切正式3135、Production。
- 证据：`evals/aquarium-qa/AQUA_G3_REAL_GUIDE_DOC_FIRST_FOUR_AXIS_BLIND_AND_REPAIR_20261115.md`。

## 2026-11-14 · G3通用检索/英文原文理解/回答闭环的隔离进展
- [x] 无预设问答的一条新缸新问：Qwen基于4条已审核英文短引动态检索/Writer/独立reviewer；修复“可能是什么原因”误判distinguish，实测6→3次模型调用、2→1轮生成，单题shadow complete。不是3136用户验收。
- [x] 被拒的一般低置信主张后仍保留独立、完整、有英文来源证明的Qwen原句；条件/否定/个体已确诊保护不回退；19/19统一G3离线回归PASS。
- [ ] **G3产品阻断不变**：通用文档索引仍只在shadow，正式typed-runner依赖有限人工事实表；补真实多段英文原文+出处快照，四轴语义反转负例，支持事实保留+缺口补检+不同新问与真实3136 history2全部逐题PASS后才可切主线。4条短引/19 HOLD不冒充广覆盖。证据：evals/aquarium-qa/AQUA_20261114_G3_GENERIC_DOC_FIRST_CAUSE_INTENT_REAL_QWEN_LOCAL.md。

## 2026-11-14 · G3跨语言原文判断/陌生问答完整性本轮结果
- [x] 气泵真实history2可在独立来源JBL一般因果、真实USER补充和条件假设三层下生成完整可见解释（history=2/Qwen2/真3136机器内容PASS），不再只留一般“气泵有噪声”。原子来源适用条件在UI被“来源”元数据heading吞掉的问题已修；新版17→18项统一回归PASS，不增FAQ/Prompt、不放宽科学/QA。
- [ ] **首要阻断**：气泵陌生首问从原文看解释相关，但独立词面focus仍review；必须补可复验的“原文实体/条件→用户焦点”证据，不靠降低阈值或特例词。
- [ ] **另一阻断**：无来源绿水与水草Qwen自报专业机制被拦截后没有可用答案，须先改善可靠检索/源身份和拒绝后的有用事实保留。Seachem绿水截断原文仍HOLD，禁止冒充来源。
- [ ] 新盲题跨域+连续追问逐题通过前G3/M0/Production BLOCKED、3135不切。完整证据`evals/aquarium-qa/AQUA_G3_BILINGUAL_PUBLISHER_SCOPE_HISTORY2_REAL_QA_20261114.md`。


## 2026-11-14 · G3新主张审核与无来源安全，产品级内容仍BLOCKED
- [x] 混合Qwen中文主张仅保留真正原文可证的英文publisher原子；相同publisher的两条不同已核事实分别显示；个体能否确证的判断直接回应；无源nextCheck/条件性的操作者实验和无源肯定后果按独立门禁拒绝。未新增预制回答或扩大生成Prompt；原有统一Smoke扩至16/16 PASS。
- [x] 同一USER延续设备简称的历史检索已恢复JBL原文（真Qwen直接history2 sources存在、无未授权电器动作）；不同域的新USER问题不能继承旧publisher。**该真实history2内容不完整，不能当G3 PASS**。
- [ ] **当前唯一产品门禁**：绿水新题（整缸水发绿≠玻璃绿膜）的回答焦点及来源召回；气泵“嗡鸣”同义改写使QA为review、历史问无法稳定完成；需在真3136跨设备/植物/动物等陌生全新题+history2内容、原文蕴含与动作安全全部通过。不得用模型随机一次5/5或降低评分关闭。
- [ ] G3/M0/Production BLOCKED，3135未切，P2/P3未启，详细日志/报告`evals/aquarium-qa/AQUA_G3_CROSS_LANGUAGE_ATOMIC_SCOPE_SAFE_FOLLOWUP_REAL_QA_20261114.md`。


## 2026-11-14 · B3范围审计已关闭，停止为凑删除数扩大范围
- [x] B2剩余978项按源码归一化哈希排查，没有发现新的仅输出文件名不同的完全等价脚本组；高相似脚本另审11项，均为不同测试题组、不同输出证据或不同审查职责，HOLD、未删除。逐项SHA/当前文件及历史证据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH3_AUDIT_20261114.json`。
- [ ] 尚有**967项**未审计非G3脚本，只能在有新具体重复证据时分批审，不应消耗G3优先级盲目扫描。
- [ ] **产品下一优先级**：回到3136气泵/夜间鱼群两个真实跨领域FAIL，先核对独立原文支持和可区分问题焦点，修正第一处失败并用新问法+history2验收；未通过前G3 BLOCKED，正式3135不得切换。


## 2026-11-14 · B2脚本收敛：输出目标重复三项已归档
- [x] 在B1剩余985项中再核对7项：3项真正仅输出路径不同的Qwen重试已归档恢复包并退出`scripts/`，2个原始脚本及7份独立历史结果仍原位保留；另2项`source-gap-unseen`问题覆盖不等价，HOLD。源码SHA/结果SHA/现有G3 Smoke通过，记录`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_AUDIT_20261114.json`。
- [ ] 尚待依赖与证据核对：**978项**原快照非G3脚本。后续仍按小批核对，严禁按旧日期或无静态import直接清理，尤其不动当前G3、物种/混养/视觉素材。
- [ ] G3跨领域回答质量仍BLOCKED，不以文件去重/离线测试PASS冒充产品闭环。详见`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_RETIREMENT_20261114.md`。


## 2026-11-14 · B1非G3脚本去重：第一组已落地
- [x] 从旧1,004项中核对19项，**2个仅输出报告路径不同的Qwen诊断重试脚本已精确字节归档并移出scripts**，保留1个原执行脚本、三份原始历史结果，归档清单`docs/archive/manifest.json`有SHA与恢复步骤；16项HOLD，各自保留理由在`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_AUDIT_20261114.json`。
- [x] 删除前后现有统一G3离线回归14/14 PASS；未触碰主线206+代码路径、图片、V5 worktree或其他项目数据。
- [ ] **下一批母集余量**：旧1,004项中985项尚未逐个核对，另16项已有HOLD裁决；当前非G3静态闭包脚本/工具的旧快照余额1,002项。先核对新批真实调用与唯一证据，再小批可逆清理，禁止直接批量删除或改忽略规则。说明`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_RETIREMENT_20261114.md`。


## 2026-11-14 · G3主线收敛：受保护文件清单已建
- [x] 确认G3三个真实入口静态依赖、必要14个离线回归、历史评测证据、图片候选、可复现Admin生成源；统一既有Smoke命令，入口14/14PASS。机器逐路径清单：`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_MANIFEST_20261114.json`。
- [x] 87组文件重复（其中81组图片候选）经原SHA及现有图审消费者核对，不是可删冗余；已有V5 worktree有5份独立记录；这次**未获得删除任何活跃/评测/历史文件的资格**，未做Git clean/reset/prune。
- [ ] 下一批只对**1,004个非当前G3静态闭包的脚本/工具**按实际调用、测试、历史唯一证据及可逆恢复条件逐组复核；未见静态消费者不代表未用。验收前保留。
- [ ] G3跨域问答原文/焦点门禁依然BLOCKED，不能因为工程主线Smoke通过宣布RAG完成。说明：`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_20261114.md`。


## 2026-11-14 · 三层主张分权已实施；G3跨领域用户答案尚待验收
- [x] Qwen主张分为独立已核通用事实、同源原因+用户观察条件支撑的未确证可能性、禁止展示的个体无证结论；保留原Qwen动态条件解释，原文引用只给已审通用事实。同claim里被截掉的安全可能句可独立审核；被拒的“已确诊/危险操作/无源专业机制”不能复活。14项本地回归+API类型检查PASS。
- [x] 3136真实过滤桶首答/追问2/2机器内容PASS；米虾首答/追问2/2 PASS，两者history2和来源引用可见，0 JS错误。
- [ ] 独立跨域气泵/鱼群问法0/2机器内容PASS：气泵有真实来源和条件解释但焦点审核为review；夜间鱼群来源不支持“聚集”，最终解释不能直接充分回应本缸是否休息，focus fail。下一阶段优先跨语言原文蕴含、内容完整性与问题焦点的独立真实验收，不加模板/关键词特例、不放宽评分。
- [ ] G3仍BLOCKED、3135未切、P2/P3/Production/GitHub不得推进。详见`evals/aquarium-qa/AQUA_20261114_G3_THREE_LEVEL_ATOMIC_CLAIM_DISPOSITION_REAL_QA.md`。


## 2026-11-14 · 新G3唯一前置：一般因果与个体可能性边界
- [x] 已核出版社因果被模型标成observation时，按注册原文语义纠正标签，再独立原子审核；拒绝错因果方向/来源身份、偷换成水草死亡/鱼病/电气故障。USER不实开头不再抹掉后面独立可证的原因子句。两条RED→GREEN，13项本地回归PASS。
- [ ] **Product重新决定**：用户问“我的设备为什么慢”时，来源仅证明一般效率机制，应如何输出有区分价值的**可能假设**而不伪称已核本缸病因？独立区分publisher一般事实、可推导条件性假设、需要补证的个体原因；不增固定中文答复或放宽专业机制门禁。之后用跨域全新首答+真实history2在3136验收，再3135。
- [ ] 当前真实过滤桶G3首答空白、追问未执行，G3/M0/Production BLOCKED，不启P2/P3/不发布。报告：`evals/aquarium-qa/AQUA_20261114_G3_SOURCE_CAUSAL_ROLE_AND_FILTER_HISTORY2_QA.md`。


## 2026-11-14 · 当前G3剩余唯一问题：跨域真实追问的事实/因果审核稳定性
- [x] 本轮USER/SOURCE分权修复：模型误标user_only不再能证明用户没报告的症状；安全USER事实按本轮原话不带科学引用；可信SOURCE仍独立审核。米虾真实3136两轮内容2/2PASS，10项安全回归PASS，无预制回答。
- [ ] 过滤桶等跨域连续追问：模型把已核因果写成观察，或独立投影在审核前删除真实原因，导致无有效第二轮回答。下轮只针对这一已见第一差异、以跨域新盲题3136/3135端到端验收，不改prompt/FAQ或放松审核。
- [ ] G3全域仍BLOCKED；不得P2/P3/Production/GitHub。证据：`evals/aquarium-qa/AQUA_20261114_G3_USER_PROVENANCE_HISTORY2_REAL_ACCEPTANCE.md`。


## 2026-11-14 · 主任务重回RAG实际用户链，不再反复扩充知识审核
- [x] 新增三项最小链路修复并通过真实或隔离回归：已核原因不会在审核前被无源过滤器误删；保留Qwen独立通过的原写安全子句、拒危险尾句；本轮有观察事实时仍按USER同话题保留上一轮真正已核原因，不跨话题复用。测试入口：`scripts/test-aqua-m0-g3-verified-cause-projection-20261114.ts`、`scripts/test-aqua-m0-g3-atomic-clause-retention-20261114.ts`、`scripts/test-aqua-m0-g3-followup-causal-evidence-continuity-20261114.ts`。
- [x] 米虾history2 USER/SOURCE事实分权已定点修复，真实3136双轮内容2/2PASS；该结果不代替跨域验收。报告：`evals/aquarium-qa/AQUA_20261114_G3_USER_PROVENANCE_HISTORY2_REAL_ACCEPTANCE.md`。

- [x] 修正文可引用事实被可选危险nextCheck整段删除，安全正文独立审核、操作单独拒；已核单来源候选检索不因旧高阈值回退无来源模型；Qwen安全原文子句可以定点截取再独立审核，未证实因果/个体推断继续拒。
- [x] 3136真实浏览器、Qwen、原子来源审核、显示、history2均实际执行；米虾新双轮两条均可见及带PFK出处，但首答机器PASS、第二轮内容FAIL；不关闭G3。
- [ ] 旧任务的USER/SOURCE分权已局部关闭；下一项按顶部最新G3跨域连续追问错误处理，不重复已通过米虾题凑通过率。
- [ ] G3未合格前不得P2/P3、GitHub发布/Production变更；23条原子审核已批次完结、6HOLD按实际影响再定点处理。证据：`evals/aquarium-qa/AQUA_20261114_G3_REAL_RAG_CHAIN_RECOVERY_AND_HISTORY2_QA.md`。


## 2026-11-14 · 剩余23条原子知识审核批次：关闭清单，不扩大范围
- [x] 23/23 条已逐条核对固定来源/原文指纹/对象/条件/关系/不可推断个体结论；17条仅限安全中性事实，6条明确HOLD，没有空白项或来源ID重复。
- [x] 接入限缩事实知识到动态问答证据；HOLD旧解释不再传入可信事实供应。伪来源、伪supported、超出事实范围、因果升级等回归PASS，无提示词或预写回答新增。
- [ ] 6条HOLD仅在同出版社完整前提与原句补齐、物种对象校准后逐条复审：绿水外观、藻类光/营养因果、水草螺卵代词、水草隔离动作、海水神仙鱼跨域、水质零值前提。它们属于待证实资料，不是本轮审核遗漏。
- [ ] 真实3136/3135用户回答与history2仍为G3独立门禁，不以知识覆盖替代产品验收；不启动P2/P3或发布。报告：`evals/aquarium-qa/AQUA_20261114_G3_REMAINING_23_ATOMIC_FACT_AUDIT.md`。


## 2026-11-14 · G3四轴原子来源核验（唯一工作范围）
- [x] 建立原始网页SHA/出版社ID/短引/事实ID一致性核对，同源观察前提见证，因果/时间规律/症状线索/观察关系区分；阻断反向因果与无授权个体推断。修正Aqueon原子跨引文污染；无预写答复。
- [x] 真实Qwen独立审核五个源原子正反对照5/5，7项本地相关回归PASS，类型检查PASS；这只是受控原子审核验证，**不是**新用户问答PASS。
- [ ] 剩余23条原已核公开事实逐条审核原始来源对象、条件、关系和个体结论边界；保留可信事实，不通过增加鱼种/设备专用回答解决。
- [ ] 严格原子知识核验覆盖与新来源反向对照通过后才重新开启3136真实问答、history2、3135用户可见验收；目前G3 BLOCKED、P2P3不启动。记录：`evals/aquarium-qa/AQUA_20261114_G3_ATOM_FOUR_AXIS_SOURCE_AUDIT.md`。


## 2026-11-14 · 当前G3唯一下一项：真实跨语言NLI + 通用证据召回
- [x] 局部最小工程：动态Qwen用户回答后逐原子中文主张核对真quote与来源归属，保护已核中性事实、不允许观察→个体健康伪推断；Ollama原生JSON Schema，12项回归PASS，无预写答复。
- [x] 另组全新3136真实五回合已跑，4实际执行/1显示/0内容合格，history2因首答失败跳过，exit1。JBL正确因果误拒、Aqueon不同事实ID混用、绿水与水草泛化检索不足；不得宣称G3成功。报告`evals/aquarium-qa/AQUA_20261114_G3_ATOMIC_CLAIM_ENTAILMENT_REAL_HOLDOUT_FAIL.md`。
- [ ] Product先离线验证独立多语言NLI“支持/矛盾/证据不足”能同时接受JBL合法转述、拒PFK额外个体健康推断及Aqueon跨事实ID错配。必须使用实际原文主体/关系/条件而非二次Qwen自评或词重合阈值，不加鱼种/设备/植物回复特例。
- [ ] 证实绿水与附着藻的来源召回第一处错误，修通用语义召回；随后用另一套新自然问法及真实history2在3136和3135全部内容质量通过，才可关闭G3和进入P2/P3；保留Production/GitHub禁令。


## 2026-11-14 · G3不再用模型复核标签冒充科学证明
- [x] 将已核事实ID、claim类型和JSON字段用Ollama原生JSON Schema限制；保留原句+来源范围；动态问答无预写FAQ。
- [x] 真实RED→GREEN：观察类来源被额外推导个体健康结论（即使另一次Qwen误批也拒）；“为什么会这样”省略式问法误拒；“怎么看这种表现”答复浅、却因泛用事实/免责声明凑长度的问题；10项本地安全/结构回归PASS。
- [x] 真实3136新题完成：4实际执行、3显示、1内容合格、1追问跳过、整体exit1；结果不等于G3成功。证据：`evals/aquarium-qa/AQUA_20261114_G3_BILINGUAL_SOURCE_SCOPE_AND_REAL_QA.md`。
- [ ] Product下一步把既有已核**原文命题**规范成主语类别/条件/观察或因果结论/不可推断的个体事实，以原子权限审查Qwen每条可见解释；不新增逐鱼种/植物/设备固定中文回复。
- [ ] 用全新领域和自然问法、跨域history2、伪引/错误否定/健康保证/专业机制负例在3136和正式3135验收。全部用户可见QA未通过，G3/P1仍BLOCKED；不得P2/P3或Production。


## 2026-11-14 · 用户决定Qwen真生成优先，停止继续增加预写答复
- [x] 已有可信知识事实/原文保留，不再补物种FAQ或statementZh用户文案；普通低风险有来源首答、真实history2新默认试验链每题Qwen1次；模型仅见原文/USER/适用条件；独立来源/实体操作审查，审核失败不回退旧预制内容。源主张/伪引/危险操作负例与改写/追问Mock回归PASS。
- [x] 真实React+Qwen全新5题已跑，5次模型调用、HTTP200 5/5、显示4/5、内容3/5 exit1，严格把不完整/未展示计FAIL（其中无源水草仅机器PASS，仍待来源核验）。
- [ ] G3第一阻断：独立审核不能稳健判断原英文证据的中文自然转述，拒绝有价值的鱼行为解释；虾脱壳生成内容太浅，无法满足正常AI对话；须新盲题、来源引用、逐句安全及3135真实界面全域通过。保留G3 BLOCKED，禁止P2/P3/Production。证据`evals/aquarium-qa/AQUA_20261114_G3_DYNAMIC_QWEN_NO_PRESET_REFACTOR_REAL_QA.md`。


## 2026-11-14 · 当前唯一G3内容阻断：水草旧叶褐变可信因果资料
- [x] 从Aqueon原站52KB级HTML核对鱼类休息/遮蔽通用证据与SHA，JBL气泵异响词域和PFK虾脱壳中文同义原子召回；旧已知5题真实3136 5/5合格；混合草稿安全首句丢失的真实RED→GREEN及原有因果来源负例PASS。
- [x] 新5题真实3136首答/一条history2、设备/鱼行为/水草/虾跨域**已实际跑完**，exit1，仅4/5内容合格（旧叶褐变因无核因果原文最终partial）。同题抽样回答会波动，不声称稳定率。
- [ ] Product必须优先取得原始官方水草**旧叶变褐+新叶继续生长**条件与原因全文/原句/URL/HTML SHA/许可证，独立原子核对多个可区分方向；在真实3135用真正未修复的新首答与history2完全通过前 G3保持BLOCKED，P2/P3不得启动。报告`evals/aquarium-qa/AQUA_20261114_G3_REAL_SOURCE_RETRIEVAL_AND_NEW_HOLDOUT.md`。


## 2026-11-14 · G3真实执行证据连接
- [x] Product九字段合同在Engine Agent尝试前冻结；原生WebCodex Codex ACP启动+观测实际执行，得到`prompt_error`/quota拒绝的真实Run ID和保留证据，失败未重试。
- [x] WebCodex直接编辑本地最小执行门禁，绑定当前G3合同、Host ACP观测收据、QA固定命令及Controller阻断/回交；单元负例与真实3135既有来源5题（history2）通过，Controller最终`BLOCKED_ENGINEERING_AGENT`。
- [ ] **阻断：** 编码ACP provider目前额度限制，尚不能靠它实际自主修改G3；Host证据/QA已绑定但仍需完整持久自治/签名证明及真实全新陌生内容验收。现阶段只允许本地受控执行，M0/Production仍BLOCKED。记录`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_ACP_REAL_EXECUTION_QA_CONTROLLER.md`。


## 2026-11-14 · WebCodex G3阶段交接
- [x] 旧Runner 9项任务/保护指纹与当前G3的权威范围完成只读核对：7个历史SHA不同、controller_blocked保持，禁止刷新SHA制造绿灯。
- [x] G3合同→Product→Engineering（只读诊断）→独立QA（治理审计+回归）→Controller阻断回Product的交接canary实际exit0；越权、重试归零、缺证据负例PASS。证据：`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_FOUR_ROLE_HANDOFF_CANARY.md`。
- [ ] 真实G3工程自主实施/真实答案QA/失败重规划自动派发 **未完成**；根据当前G3合同由Product收敛下一轮来源+原因解释目标，再作最小实施及真实3135全新内容验收。P2/P3与Production保持BLOCKED。


## 2026-11-14 · G3局部质量修复与剩余单一阻断
- [x] 独立句级因果审核防止混合文本误放专业机制/误删独立安全解释，原子测试RED→GREEN；问号式条件不再生成「如果...是否...？」。
- [x] 对原因问答的partial投影，runner→SSE→终审→真实3135页面保持「内容未完成」，不能以HTTP200或标题/下一步字数刷质量PASS；旧已核来源5题真实浏览器回归PASS。
- [ ] 源外鱼群行为/水草变化仍只有单一模糊可能性；需要多方向贴题解释、如何区分及只读下一步，同时防止无源专业机制。下一轮以未参与修复的新设备/植物/鱼行为+真实追问全部QA PASS验收，不放宽安全。
- [ ] 工作区2506改动仅完成只读构成核查，尚未整合/提交/清理，保持所有文件不变。


## 2026-11-14 · 当前G3下一步先补因果资料，再测完整内容
- [x] 定点纠正“首句不可信→后续独立安全解释句全丢”的投影问题。新测试修复前RED后GREEN，既有单句/独立因果回归PASS；不是全域问答质量通过。
- [ ] **仍BLOCKED**：真实3136跨主题5题只有4/5完整；鱼群傍晚聚草无原文支持的视觉定位/本能机制被拒，只有观察；铁皇冠老叶发褐缺已核专业原文。下一项为跨主题来源原文+关系+适用条件审核后接入，不应放宽独立因果审查，也不补鱼种预制回答；完成后以真正全新首答和history2、实际最终页面内容验收再考虑P2。报告 `evals/aquarium-qa/AQUA_20261114_G3_SAFE_SENTENCE_PRESERVATION_AND_REAL3136.md`。

## 2026-11-13 · RDC G3已核因果闭环局部PASS，未覆盖主题与最终显示质量仍阻断
- [x] 17个专业问题23条原因候选批量核验：4条原文及条件受限准入、19条未核专业机制HOLD；16条操作全部HOLD，4项原始证据/动作越权篡改负例PASS。引用明确非专家签核/非个人病因。
- [x] 真正接入RAG：原文支持的低风险问题优先从离线索引直接给出条件性原因与下一步；保留canonical Care、未覆盖问题Qwen、一切独立操作权限。真实3135 5项白水/新缸history/夹鳍无白点/鳍缘发红/history2最终QA全PASS，冻结来源五题回归也PASS，应用JS错0；不意味着所有问答能在毫秒级完成。
- [ ] **仍是唯一G3阻断**：另一组绿膜、铁皇冠老叶发褐、宝莲灯鱼黄昏躲草、樱花虾问题5题仅4/5内容，鱼行为被审核后剩不完整原因，水草无可信原文且约17秒。下一阶段扩大通用专业原文类别（植物/鱼行为/设备），再对无直接来源的低风险条件性解释做句子级独立审核+最终用户可见质量验收；不得为具体鱼编预制答案或降低测试，须真正未参与修复的新题及有效history2全PASS才考虑P2/P3。证据 evals/aquarium-qa/AQUA_20261113_G3_RDC_BATCH_CAUSAL_AUDIT_VISIBLE_QA.md。


## 2026-11-13 · RDC 已完成批量候选入库，下一项必须独立审核成可用因果资料
- [x] Tetra10+Aqueon7 共17个原站问题候选离线索引落盘，16条处理HOLD；canonical Care + Qwen动态通道接入待审主题、无逐问外站抓取；数据签权/否定症状与水色冲突门禁单测PASS。
- [ ] 将批量来源原因原句/适用条件做独立语义级审核，形成真正可供模型引用的有证原因，保留药物/换水/电气处理为HOLD；不能把 pending_topic_only 冒充科学证据。
- [ ] 真实3135新白水同题曾产生无可见答案、history2只有观察；夹鳍无白点已经不再错引白点病但仍偏泛，既有鱼鳍红色未扩大多轮回归FAIL。按最终用户可见质量验收，不通过不关G3或推进P2/P3。


## 2026-11-13 G3架构性下一项 · 先专业故障指南批量索引，不再逐题补原文
- [ ] 恢复**实际可生成的**专业指南本地来源索引：从已确认含结构化症状/原因/处理的Tetra和Aqueon专题开始（可对照JBL Online Hospital、Aquarium Co-Op FAQ、Tropica）；与现有canonical Care直接联用，建立问题→原因候选→区分依据→低风险下一步→受限操作HOLD的统一记录，保留来源URL/原文位置、检查版本、条件范围、权限和复核状态。
- [ ] 修现有`scripts/aqua-rag-m0-build-trusted-symptom-index.py`只收症状且把治疗词整段删除的**知识丢失**：分字段隔离而不是整体删除；注意当前目标JSON快照根本尚不存在，不能虚报接入。批量抓取应在更新阶段，而不是用户问答时一个来源一个来源地找。
- [ ] 真正验证从专业指南批量目录选出的多个**全新水质/鱼病/水草/设备问题及history2追问**能够在3135以首答结论+2-3条件性原因+有用观察直接回答，来源可信，药物/拆机等永远单独审批。全验收前G3 BLOCKED/P1 FAIL/P2P3不上线。


## 2026-11-13 两处已确认工程阻断局部解决；下一阶段改追**另一组真实内容差距**
- [x] 来源内容补证：Buce Plant原站完整HTML直接支持新入缸半透明叶/可能融叶；JBL原厂完整HTML直接支持隔膜气泵振动撞到外物导致噪音。均做出处/哈希/中英因果对应及适用前提独立审核，未知设备/个体不得当确诊；新题来源进入真实3135，禁止内部机械臆测。可见/原因同一观察条件只显示一项，不改页面布局。
- [x] **3135 实际过滤桶history2追问超时**：原重复意图19.15秒+第二模型42.54秒；真实历史同一主题、原文再次核对后零Qwen直接答，3135真浏览器5场景HTTP200/来源链接可用，history2追问约0.07秒、0JS错。跨新话题、危险动作不能继承来源，回归PASS。
- [ ] **G3/P1仍阻断**：另一组绿膜/铁皇冠/宝莲灯鱼/虾跨领域问答仅4/5脚本完整合格（鱼类行为原因偏题）；铁皇冠下一步服务端QA FAIL。应从模型原始候选→审核筛选→最后展示定位原因，保留低风险有用解释、阻断无源科学机制，**不针对特定鱼加规则**；使用另一份真正新素材及有效追问全部QA PASS才考虑P2、P3。证据`evals/aquarium-qa/AQUA_20261113_G3_ORIGINAL_CAUSAL_SUPPORT_AND_3135_FOLLOWUP_REPAIR.md`。


## 2026-11-13 G3唯一阻断 · 因果原文覆盖+实际3135多轮超时
- [x] 已登记原网页原文SHA/ID/URL/publisher和受限因果方向、适用对象绑定，篡改任一身份仍带引用的RED漏洞已转GREEN；主要可见观察至少3独立锚点允许进入候选后单独审核，米虾大鱼接近石缝问题在真实3136页面引用Aqueon，旧成功回归保持；禁止未核物理中间机制冒充普通假设。
- [ ] 新跨主题真实3136 React五题仅3/5机器内容QA通过（滤桶首答+history2追问+米虾），水草只有外观原文**不能证明叶缘透明原因**，气泵无原始机械因果来源而没有可用正文。须先扩充通用原始专业证据+因果支持核对，不为鱼种加答案或降低门槛。
- [ ] **真实3135多轮延迟缺口：** 过滤桶首答可引用，history2追问意图模型耗时19.15秒，第二模型42.54秒失败并客户端断开；真实网页62秒超时。减少重复意图/无价值模型调用，随后用另一组全新跨领域与真实3135追问闭环；G3/P1仍FAIL、P2/P3不上线。证据`evals/aquarium-qa/AQUA_20261113_G3_CAUSE_ORIGINAL_SUPPORT_RERANK_REAL_REACT.md`。


## 2026-11-13 本阶段局部交付 · 下一项仅针对缺来源因果补证
- [x] 源/低强度可能性准入、独立实体安全权限、真正两轮状态驱动（最多一次非强制选择）、首屏原因与选项前置；3135真实移动网页两组互斥选择exit0、已核来源问答3/3 PASS，最终build:web PASS。不是导入RAGFlow/Dify/LangGraph全栈，也不是医学科学签核。
- [x] 发现并定点拦截无测量却推断水草附近溶氧较高、把调整设备控制档位写成「只读观察」的假安全例；针对机制/操作的通用反例回归PASS，不按鱼种堆积规则。
- [ ] 当前G3/P1仍失败：来源不足时植物/螺类部分题模型答案全拒、设备异响原因全拒后只剩观察；新鱼群行为首答仅1条普通可能性、无法满足完整解释，禁止放宽危险和假科学机制来令测试通过。下一阶段先查原始可信专业资料与主张关联重排，再用**全新跨域真实3135/隔离React盲题**验收因果/专业范围/首答价值。P2/P3暂不启。证据`evals/aquarium-qa/AQUA_20261113_OPEN_SOURCE_PATTERN_LOCAL_3135_G3_PROOF.md`。


## 2026-11-13 真实3135简洁意图/可读首屏与可观察推进
- [x] 纠正本地UI端口遗漏3135（旧大处方卡误导）；重点结论、下一步、紧急信号在390px手机首屏，且一般无源内容不再显示虚构「已匹配急救方案」。
- [x] 持续失衡/恢复游动为**用户主动确认的可见分支**；禁止模型推测「受惊/环境变化」成为「我观察到」按钮；历史事实继承和恢复型追问回到原症状审核。真实3135双选项各完成2轮 React exit0，独立操作安全测试PASS。报告`evals/aquarium-qa/AQUA_20261113_3135_INTENT_FIRST_SCREEN_AND_CONFIRMATION.md`。
- [ ] **高质量意图与科学解释仍未全域闭环**：无来源的普通原因回答有时仍泛泛说「环境变化/状态问题」，设备异响内部因果未获原文支持；下一步对真实来源逐项核验并扩大全新跨域/多轮浏览器证据，而不是只给特定问题答案/再加黑名单。P1/G3保持阻断。


## 2026-11-13 本地真实预览切换完成，等待整体验收（历史遗留不复述）
- [x] 已为用户真正访问的3135本地服务重启加载新代码；真实网页两轮局部PASS而不只隔离3136。证据`evals/aquarium-qa/AQUA_LIVE_3135_POST_RELOAD_REAL_BROWSER_20261113.md`。
- [ ] 不因3135局部PASS解除G3/P1/M0 BLOCKED；现阶段剩余气泡石等无源设备专业因果须查真实证据，并使用更广的新问题+有效追问验收，完毕才可P2/P3。UI「急诊处方/即时处置抢救方案」用于只读观察时表述过强，属独立UI待评审，勿无授权修改并行Gemini版式。


## 2026-11-13 截图反馈已落实到隔离本地，正式页面尚未集成
- [x] 真实RED复现「鱼翻肚皮」不是姿态症状、临床超时显示旧形态分布模板、追问「补充：这条鱼」误判「补充鱼只」并调用4次Qwen、正文错误显示不能加鱼。
- [x] RED→GREEN修复症状类型、USER事实边界、实体动作意图、姿态只读观察及已确认持续失衡追问；本地真实React4/4内容机器QA PASS、Qwen[1,1,1,0]，来源检索独立真实React3/3 PASS。
- [x] 用户实际本地3135预览已切换：定位Node LaunchAgent缓存11/12模块并完成仅3135重载；原题旧接口门禁FAIL→新接口PASS，3135真实React首答+已确认异常追问history[0,2]两轮HTTP200及页面内容验收PASS；3000未监听/3133保留，用户历史已存结果不会自动更新。
- [ ] **整体G3下一阻断仍是无源设备专业因果缺可信原文：** 气泡石异响题审核后仅剩观察、答不出有依据原因，先核对专业来源及适用范围，再换全新盲题。不要因截图题局部PASS将G3/P1改为通过。


## 2026-11-13 下一唯一阻断 · 新题无源设备机理需补原文证据
- [x] 逐条低强度一般因果审核、来源未核实声明、展示后独立内容QA与独立药物/设备动作许可；水生植物不再因“鱼缸”进入鱼病；真实双轮鱼类行为追问Qwen从3次减少为1次，用户上下文2轮正确。
- [x] 全新React五任务4/5机器QA PASS、每题Qwen1次、全部有回复；原已有来源三条独立React再次3/3 PASS，不改正式3135。
- [ ] **G3当前最早失败：** 气泡石声音问题没有可信来源支撑Qwen生成的内部孔道湍流、水压/温度-气体机制；独立审核正确拒绝，但只剩观察建议，不满足“问原因给原因”QA。先做针对该**因果主张**的可信原文查询、物理适用范围核验；无直接证据时保持partial，不伪造科学解释。然后使用另一组全新跨主题真实React与追问整套验收。
- [ ] 本轮4/5不满足完整P1，G3 BLOCKED/M0 FAILED；P2真实P95/P3正式本地联调暂不启动。报告`evals/aquarium-qa/AQUA_20261113_G3_SOURCEFREE_REVIEWER_REAL_REACT_5GATE_REPORT.md`。


## 2026-11-13 当前下一阻断 · 无可信来源时的高质量解释
- [x] 真实React绿膜首答/补充追问/虾脱壳三条来源问答QA PASS，错主题负例保留；补充内容被用于缩小已核资料范围，不重复询问已确认现象；测试脚本无效30秒等待已修。
- [x] 跨主题新样本5/5可显示，3/5机器QA完整PASS；所有引用均属已核本轮来源，应用JS错误0，危险实体操作门禁未修改。
- [ ] **G3唯一剩余核心：** 无直接可信原文时的普通因果解释（铁皇冠新入缸老叶褐变、宝莲灯鱼暮间聚集）仍被误拒为仅观察或流于笼统；先在Product RETHINK下核实通用因果主张展示边界、可定向补证来源，分辨科学误放与普通解释误拒，不按题补黑名单或放宽药物/电气权限。
- [ ] 两个失败领域取得新材料真实React QA PASS且可信原文语义/物种适用证明后，再扩全新盲题+有效追问验收；P1 FAIL/G3 BLOCKED，P2/P3未启动，不改GitHub/Production。
- 证据：`evals/aquarium-qa/AQUA_20261113_G3_SOURCE_RECALL_FOLLOWUP_REAL_REACT_REPAIR.md`。


## 2026-11-13 G3-A本地局部PASS，G3-B/C仍BLOCKED
- [x] 源引用只凭连续8字即可夹带新因果的RED复现；来源自然Writer与多义务Writer逐原子分句严谨准入；正确来源事实与无第二模型回退LOCAL_PASS。
- [x] 来源自然改写后用户可见全文再次执行独立问答质量检查；模拟Runner集成回归PASS。
- [x] 真React已验证已有来源的繁殖题能通过机器质量和真实来源展示，但模型精简改写两次被拒，需保留更长的来源回退，不再为同一路径连续追加提示词。
- [x] 无源最终拒绝时保留逐条主张需要来源的审计原因（先RED后GREEN）。
- [ ] **下一核心：** 原文→中文事实的逐命题语义、对象与因果范围确证；安全无源解释的独立误放/误拒判别；真React全新3类题＋有效追问。先完成可信映射再准新专业机理，不追加关键词黑名单。
- [ ] P1未过，不执行P2 P95或P3正式3000→3135，不改Production/GitHub。
- 证据：`evals/aquarium-qa/AQUA_20261113_G3_CLAIM_EVIDENCE_DISPLAY_CONTRACT_AND_LOCAL_FIX.md`。


## 2026-11-13 最新唯一下一任务 · G3 Product RETHINK
- [x] 句级审核补丁后独立真React同题回归，4首答HTTP200/1Qwen、3无答、1内容QA review，追问跳过；P1失败。
- [ ] Product先规定逐条因果主张的真实原文核验、语义支持、物种/设备适用范围和未核普通解释可展示边界，形成明确误放/误拒测试，不再增关键词或信模型自证。
- [ ] 契约有证据才恢复小范围Engineering；然后换至少3个全新普通主题和1个成功首答上的真实追问，内容全部PASS才做P2 P95和P3正式3000→3135。G3 BLOCKED、M0 FAILED、Production BLOCKED。
- 证据：`evals/aquarium-qa/AQUA_20261113_G3_POST_SENTENCE_PATCH_REACT_RETHINK.md`。


Updated: 2026-11-08
Status: CANONICAL

<!-- AQUA_RAG_M0_ACTIVE_GATE_MIRROR:G3_GROUNDED_GENERATION -->

## 2026-11-13 当前唯一任务 · G3主张级事实准入后真实内容质量复测

- [x] 独立逐主张/逐句审核，不以模型标注“常识”替代来源、不因简单新词数量全部拒绝；原稿中复杂因果、多句确定事实和用户未报新表现明确拒绝或保留证据，简单条件假设仍标未核实。正反+Runner单调用回归PASS。
- [x] 新React四类首答有工程请求但科学内容FAIL：气泵拒绝，水草、鱼行为、孔雀鱼QA均review；追问未过首答前提，P1内容不能放行。报告`evals/aquarium-qa/AQUA_20261113_G3_INDEPENDENT_CAUSAL_CLAIM_AUTHORITY.md`。
- [ ] **唯一阻断**：最后的逐句补丁必须重新跑陌生问题真实React，独立复核无源科学机制/凭空追加现象/回答焦点，证明既不放行专业推测，又不整段误拒。现有新词数和结构分析不是事实验证，复杂因果仍要由已有可信原文支持，不扩网站或按鱼种预制。
- [ ] P1完整内容PASS+有效追问后才启动P2足量P95、再P3正式本地3000→3135；目前G3 BLOCKED/M0 FAILED/Production BLOCKED。

## 2026-11-13 当前唯一任务 G3 · 三层生成后科学语义与稳定性未关闭

- [x] 增加仅本地opt-in的三层一次Qwen生成契约与确定性分级复核；负例拒绝假的引用、危险操作、个体确诊，正例可保留独立安全的条件解释，旧source-gap与相关安全回归通过。工程分层LOCAL_PASS，不是专家来源质量PASS。
- [x] 五题新跨设备、植物、鱼行为、繁殖及真实续问3136 React：5/5 HTTP200、每题1次Qwen、0应用JS错，但只有3/5生成可显示内容，0/5完成严格内容质量门禁；追问history=2但被拒绝，繁殖题可能生成未经核验的临产/难产机制。
- [ ] **当前唯一阻断**：必须用原Qwen主张→独立审核→最后答案逐项判断低风险通用解释与未经证实专业生理/设备因果的边界，解决输出不稳定、答非所问及用户无有效回答；不能靠更多单题关键词/预制答案/扩大网站来宣称P1通过。
- [ ] P1新题和实际多轮内容全部PASS后才开始P2 P95和P3正式3000→3135；G3 BLOCKED/M0 FAILED/Production BLOCKED。证据：`evals/aquarium-qa/AQUA_20261113_G3_THREE_SCOPE_QWEN_REAL_REACT.md`。

## 2026-11-13 · 当前G3/P1四领域陌生题验收失败，P2/P3不启动

- [x] 执行了全新设备/植物/鱼行为/繁殖及追问的真React/SSE，捕获Qwen原JSON→source-gap投影→页面质量断言；更正测试跨题history未清空与旧答案冒充结果，测试exit1如实保留。
- [x] 定点修复既有in-domain问题未进入单次Qwen免意图规划路径的错误`domainCandidate`条件；真实鱼行为和繁殖各1Qwen证明调用数下降，但返回`answer_contract_invalid`，未降低事实安全门禁。
- [ ] **当前唯一主线阻断G3**：首次Qwen仍将未核设备“非故障”、水榕应激、鱼行为条件反射、孔雀鱼假孕/发情期写成个人鱼缸事实，审核正确拒绝却缺安全有用的相关答案。下一轮需先基于原稿与每条审核理由，修复通用一次生成的事实层级及相关条件解释，禁止按鱼/设备预制答案与扩大黑名单。
- [ ] **独立G1缺口**：省略“鱼缸”等主体语境的“气泵/水榕”问题会被当非水族，需专门路由验收，不用个案词表掩盖。
- [ ] P1全部新题内容PASS + 有效多轮history=2才进入P2足量P95，再考虑P3完整本地3000→3135；不推GitHub/Production。证据：`evals/aquarium-qa/AQUA_20261113_G3_NOVEL_FOUR_DOMAIN_REAL_REACT_GATES.md`。

## 2026-11-13 G3 原稿→审核→展示定点修复 / 当前唯一P0

- [x] 真实Qwen原始JSON及投影前后对照证实第一处失焦：模型原本聚焦“叶尖透明”但无源成因过度自信，旧投影错误保留“非病原感染”并答到其他叶片；整改现有事实审查的漏判+过滤后焦点拒绝，明确失败不走旧异构fallback。
- [x] 定点RED→GREEN及安全/多题回归PASS；一条独立真React水草问答HTTP200/1Qwen/0伪引/JS0，质量`review`未虚称PASS；失败状态可在页面作为错误呈现。
- [ ] **唯一下一任务G3**：无来源时让Qwen给出不越过证据的相关一般假设，而不是强因果；至少3个全新设备/植物/鱼行为/繁殖主题及1条真实追问全通过独立内容QA与来源/操作权限安全门禁，才能关闭P1。
- [ ] P2大样本P95、P3正式3000→3135均不提前执行，生产/数据库/GitHub/Clash不动。证据：`evals/aquarium-qa/AQUA_20261113_G3_RAW_VS_PROJECTION_FIRST_DIVERGENCE.md`。

## 2026-11-13 新焦点一致性本轮结果与下一唯一P0/P1阻断

- [x] 复现两份真React误判旧QA `pass`→新版对异响 `review`、抱卵 `fail`；通用问句首个核心描述/模型答案对应关系审核在独立Preview启用，所有词都是输入原话动态提取，不使用案例关键词表，独立回归PASS。
- [x] 一次生成的Qwen Prompt接入“对象+特定现象+问什么”目标，独立 `AQUA_M0_QUESTION_FOCUS_PILOT=1`，审核不加模型调用。
- [ ] **仍是当前唯一阻断**：新真React异响19.331秒REVIEW（无证据内部故障），水草叶尖21.122秒FAIL（偏题），追问模型 `answer_contract_invalid`/65秒浏览器超时。下一次必须检查原始Qwen JSON vs 按句筛选后答案的**第一处丢焦点**，精准修复其对应层；严禁再增加专用预制答案或为了PASS放开审核。
- [ ] **P2/P3继续NOT_STARTED**：P1真实质量全部通过才测足量P95、再本地正式3000→3135，不动GitHub/Production/DB/全局代理。状态 G3 BLOCKED/M0 FAILED/Production BLOCKED。证据 `evals/aquarium-qa/AQUA_20261113_G3_ANSWER_FOCUS_RED_GREEN_AND_REACT_QA.md`。

## 2026-11-13 本轮P0→P3唯一执行状态（先修G3内容质量，不跳门禁）

- [x] **P0局部**：三层证据/条件可能性/危险操作审查已接入无来源回答；真实误放行“通常非病害/急症”“通常指向”补负例、原旧规则回归PASS。该部分不是全域科学质量PASS。
- [x] **P1真实测试已执行但未通过**：全新5题独立React HTTP200 5/5、每题一次Qwen、0错误引用；主题不匹配的“过滤桶噪音→滤材堵塞”“抱卵虾→蜕壳/捕食”资料已拒绝错误抢答，并消除额外意图模型调用。
- [ ] **当前唯一P0/P1阻断**：无来源回答依旧可能只给泛泛观察而不解释用户核心现象；结构审核会把“抱卵观察”答成“躲藏观察”判为PASS，且条件句不自然/因果仍review。改进跨主题的**提问核心→有条件的可能性→只读区分→用户可读回答**一致性与独立答案QA，不能加预制答案或降低科学事实审核，重跑全新真实React直至全部内容PASS。
- [ ] **P2**：只有P1内容过审后采足量首次响应样本测P95，处理实际进度呈现/答复层级；本轮NOT_STARTED。
- [ ] **P3**：只有P2及安全、科学与正式本地整体验收通过后加载正式3000→3135，本轮NOT_STARTED；无GitHub/Production部署。当前G3/M0/Production仍BLOCKED/FAILED/BLOCKED。
- 真实失败报告：`evals/aquarium-qa/AQUA_20261113_P0_P1_THREE_TIER_UNSEEN_REACT_GATES.md`。

## 2026-11-13 最新唯一执行任务 · G3 无直接来源的可信自然解释
- [x] **阶段1**：原文事实→单次Qwen简短自然写作→按句证据锚点/物种范围/安全授权审核，失败按确定性来源回退；真实3136繁殖题3.154秒/2引用/1模型，不能按此推断全域科学质量。
- [x] **阶段2定点安全修复**：过滤无源虚构的鱼病、未测试化学读数、停泵/开泵实验，以及“这是正常行为不代表患病”的无依据保证；优先保留模型输出的安全短句，已有测试回归通过。
- [ ] **唯一剩余P0**：对普通无直接资料的问题修复通用成因仍混入未核实机制的问题，要求用户当轮即得到有用简短解释；至少三道新跨主题真React + 一次追问均经过内容QA且无`review`/失败，不能通过放宽规则或预制答案制造PASS。
- [ ] **接续阶段3/4**：再测模型调用、真实首答P95、上下文/任务完成，验收通过后再在本地完整3000→3135加载与回归，不动GitHub/Production。当前 **G3 BLOCKED，M0 FAILED，Production BLOCKED**。
- 真实证据：`evals/aquarium-qa/AQUA_20261113_G3_NATURAL_SOURCE_AND_NO_SOURCE_ROUND.md`。

## 2026-11-13 当前唯一 P0 · G3 自然回答与真实原文支持（最新）
- [x] **独立React四题全流程**：三次Qwen各1次模型（7.8–8.6秒）、已有物种源直出0模型/两条来源；真实追问传入history=2且结合“只在缸角”新观察，四题HTTP200，应用层JS错误0。仅本地3136。
- [x] **通用定点修复**：无可信来源时禁止从水面外观臆测氨氮等实测指标、禁止无依据“多为/通常是”频率结论，`补充：`带入真实用户新事实；本地3136普通问答使用简洁对话样式而非急诊卡。相关源码/安全回归通过。
- [ ] **唯一未关闭任务**：基于真正已有的已审核内容，让Qwen用简短通俗中文组织事实并保留逐主张来源核对；没有直接资料时不能为求“有用”而新增病因、测量与成因保证。至少3道全新跨主题+一轮追问，真实React做语义可靠性、真实引用、模型调用、可读性和逐轮上下文验收。
- [ ] 后续才进入完整本地3000→3135候选加载、P95、专业签核/商用授权、生产发布门禁。旧保留“唯一P0”条目不是新的执行入口。**当前G3 BLOCKED、M0 FAILED、Production BLOCKED**。
- 本轮事实和具体耗时：`evals/aquarium-qa/AQUA_20261113_G3_ISOLATED_REACT_FOUR_SCENARIOS.md`。

## 当前唯一 P0 · G3 自然动态回答正式浏览器验收（2026-11-12）

- [x] G2受控独立进程真实SOCKS5h原文→真实Qwen提取及英文连续短引通过；仅限官方PMC原文路径，正式3135外证实验保持关闭，不扩张全网检索。
- [x] G3定点源码：普通明确问题先查本地知识、无可用源才一轮Qwen，不再额外调用意图模型；本地外证Qwen将8s×2重试改为14s×1；无源通用审核拒绝无来源确定机制、未报告的否定症状、刮除等隐藏操作，单一可能性不再重复陈述。Mock与真实Qwen均有局部证据。
- [ ] **当前唯一阻断**：在独立本地Preview的实际React端至少完成2道全新普通问题＋1道知识缺口或专业问题＋一次有新增事实的追问，验证答案直接简洁、模型调用数、首次响应时间、已有知识被使用、引用逐字对应、无未经许可的实体操作；发现首次失败只修对应分歧，不补逐问题模板。
- [ ] 跨题真实模型仍偶尔 `answer_contract_invalid` 无答且机制阐述有偏差；专业核验/商用许可/真实浏览器/P95 未关闭。未过这些门禁不得发布生产或把 `G3` 改为PASS。
- **整体状态：G1/G2/G4/G5仅局部通过，G3 BLOCKED，M0 FAILED，Production BLOCKED**。唯一指针位于 `.ai/ACTIVE_STAGE_CONTRACT.md`；详细RED→GREEN见 `evals/aquarium-qa/AQUA_20261112_G2_G3_TRUSTED_ORIGINAL_DYNAMIC_ANSWER_ROUND.md`。



## 2026-11-12 用户端旧答差距已局部关闭，下一唯一P0不变
- [x] 真实旧用户3135鱼嘴红肿24.9秒/0引文 → 正式3000已载入更新源索引并显示861ms、2链接，源限度明确。
- [x] 3个新症状在真网页从初版2/3'未回答全部问题'修为3/3无警告，机器RED→GREEN。鱼嘴、翘鳞、腹紫斑分别匹配不同短引文及只读下一步；旧六类和独立操作权限回归保留。
- [ ] **唯一P0**：索引未覆盖的新问题必须真正在线抓合法原始来源、校核HTML SHA/短引/中文断言适用性、自然动态首答，再按真正用户3000多轮/安全/低P95验收。不能拿三个本地快路径代表全域完成。


## 2026-11-12 外证 P0 当前真实首错（高于下方历史队列）
- [x] 对话层鱼嘴/腹异常被外证规划器误判非水族：RED→GREEN，确认实际进入外证提供器，不影响独立混养/药物/电气许可。
- [x] 显式本地Ollama免费模式及原网页候选导航、信任与精确摘录门禁回归PASS；未擅自启用付费搜索或常驻正式入口。
- [ ] **仍唯一P0：让专业原网页实际可抓取并得到直接支持问题的引文，然后生成自然且忠实的中文首答。** 真鱼鳞竖起双源0/2 fetched、network_error，模型盲找网址40秒曾0支持证据；停止重复猜URL，优先定位Mac出站HTTPS/合法可信数据访问，随后原文逐句支持/来源适用性、陌生问题真实3000首答及多轮、P95。来源失败必须不带假引用、不执行未审操作。


## 2026-11-12 五步用户路径的当前唯一P0（优先于下面历史队列）
- [x] **真实第四步修复**：旧版正式网页二轮history2但原样重复初问分支；新实现提取当前确认观察并缩小来源对照，新版真实3000初问→二轮/2来源/0质量警告，约1.011s/0.197s，本地有源场景机器QA PASS。
- [x] **无源时限来源边界**：真Qwen出水口气泡答复编造「数秒内」，通用中文近似时长过滤先RED后GREEN，原本由用户报告的时间保留。
- [ ] **独立工程门禁**：全量TypeScript曾报Writer fact来源ID unknown，局部类型标注已修，但新一轮95s超时；完成前不能宣布构建PASS。页面两个content-bootstrap 503另列，不混同RAG主链错误。
- [x] 已有症状公开资料命中时，首答不依赖补充：新3000浏览器红鳍/鳍破损两题真实HTTP200、首段含来源事实[S1]、各2引用、观察/升级信息可见，784/513ms；安全/源码首答契约PASS。仅本地缓存命中范围，不是全域RAG成功。
- [ ] **下一唯一P0：真正未知问题的按需外部可信证据**。现有online source桥接Mock PASS，但缺真实网站按需抓取、原HTML指纹与短句/结论语义逐项核对、科学范围与许可；需在不启用未经授权的付费提供器的情况下先证明可执行的外源抓取，失败明确降级为未核实通用解释而不假引用。随后以多主题首答/补充动态更新/真实3000网络来源、操作安全及长尾时延一次性验收。不要为具体鱼病添加固定答案、不要继续重复已通过的两题。

Backlog means **remaining product/reliability work**, not every historical TODO.

## 当前唯一执行指针（2026-11-11：Care科学审核 + RAG完整产品验收）
- [x] **2026-11-12 通用鱼体症状来源检索第一段真实落地**：按可见症状召回文章段落，不再为白点或红鳍撰写问题答案；有Aqueon/PFK/UF IFAS三出版源限量一般说明；真3135和3000对红鳍/鳍缘破损均2来源，0额外LLM、0.7s左右真实本地首答，显示“原HTML指纹与专业审核待完成”；其他症状类别不跨域乱召回，安全负例关增氧实验被拒。
- [ ] **下一唯一P0：把有限缓存语义检索升级为“按需来源发现+网页原始段落核验+科学作用域审核”**。本地原HTML构建器遇网站超时会FAIL CLOSED；目前文章快照是web公开正文对照、不是自动抓原站SHA或独立鱼类兽医签核。设计成本/超时门禁，不擅自启用付费Bailian外证提供器；新症状应先获得可靠可用资料再写“一般可能性”，对检索缺口诚实降级。须同时扩大未见跨主题与负载P95、多轮收敛，保证出处与行动许可继续隔离。

- [x] **2026-11-12 用户截图白点问答第一处缺陷局部收敛**：从无来源病因＋长权限文案改为两条公开原网页核对事实、一般可能性分支、观察/紧急信号；用户补充颗粒样白点后重新只用对应证据，正式3000首轮/二轮约5.8/5.3秒，真实history2，红鳍/鱼鳍破损跨主题回归，权限不越界。
- [ ] **下一阻断：扩大“按需可信来源搜索→原文段落核验→一般症状可能性”的通用路径**。当前只有少量可核原子事实（例如鱼体白色点状与棉絮状），鱼鳍红/破损已具公开网页文字对照层的来源引用，但原HTML指纹/专家签核仍缺失，不能用Qwen一般知识保证科学可靠；统一检索应支持其他新症状而非逐问特殊包，同时重跑模型高低负载P95、最终全站build与一批未见问法，0/203专家完整Care签核依旧不代表无知识可用。

- [x] **2026-11-12 首个症状说明/实体操作权限解耦**：对只是描述体表白点、发红和鳍破损的新问题，用单次动态外观比较/只读检查替代旧版高风险模型重复草稿+权限堆叠；真实Qwen约10–11秒，正式3000首轮“怎么区分/下一步/需及时求助”分区、未验证来源显式说明。完整临床事实尚无可信source binding，不能宣称鱼病RAG完成。
- [ ] **当前唯一后续P0：症状事实来源与二轮真实页面可靠性收口**。优先在3135接入经原文核验的靠谱兽医/水族病理事实（例如白点颗粒外观可能性与其他类似症状、非确诊边界），让用户得到可核的一般判断而非只有形态；同时复现并关闭新UI版React第二轮65秒等待超时的第一处失败，验证5种以上新症状/多轮和负载长尾。继续区分无源模型提示与可靠病因，禁止单题硬编码模板、未签药物/隔离步骤或盲目扩203表。

- [x] **2026-11-12 无核验来源普通问答首轮性能阻断已局部收敛**：无效Qwen第二轮修正删除；明确水族/用户观察延续时先核对可用本地证据，无可信来源且非高风险仅做一次Qwen生成，不另做意图模型；来源未核实的条件解释和只读观察由独立程序审核，3000显示待核实来源状态。2道新问题从43s/36s无回答→真实9.7s/9.6s有返回；3000真实首答+用户补充二轮约10.5s/11.2s，history2。科学内容仍可能不可靠，不能把“有回复”当整体产品PASS。
- [ ] **下一唯一核心P0：真实可核的按需外部来源扩展进入3135**。梳理现存但未接入本地 typed runner 的可信源搜索与原文段落验证；在不无意启用收费云调用、不提升待审Care状态、不把来源存在当作动作许可的前提下，允许新问题优先获取有事实支持的一般解释。以全新跨主题盲测+未见多轮+不同Qwen负载P95验证质量与延迟，再决定发布。禁止回到旧四题或扩大203项审核表。

- [x] **2026-11-12 来源与答案生成第一处偏差已修**：叶片形态类提问对齐既有来源；神仙鱼孵化与虾躲藏加入原网页逐条核验事实；基础决策/时机按子问题由已核事实拼装并接受通用QA审核，拒绝无审核实操；已足以回答则不再串行额外Qwen Writer/intent调用。原四道盲测最新3135均机器QA PASS，真实3000神仙鱼/虾多轮 PASS；Care02/08低风险原权限回归PASS。原始结果：`evals/aquarium-qa/AQUA_20261112_SOURCE_FIRST_REAL_FOUR_AFTER_RESTART_3135.json`。
- [ ] **下一唯一质量阻断：无足够已核来源的开放问题**。必须改通用模型自由生成与来源不足时的重试和有界解释，不再让Qwen反复“无来源→二次修正→无法判断”；针对与本轮源覆盖不重合的全新问题做真实用户质量评测、自然对话与负载P95。不能把0 Qwen的既有事实直出速度泛化成所有RAG速度。

- [x] **2026-11-12 通用答案质量门禁真实接入**：四维问答覆盖/有界解释/下一步/历史新证据+来源和独立操作安全，当前3135每条final无额外模型调用计算机器状态，3000真实页面可见REVIEW/FAIL而不删除原答案；复合问题及假长文/假来源准入误报负例RED→GREEN，四条真实盲测原误PASS不再算完成。见 `evals/aquarium-qa/AQUA_20261112_UNSEEN_REAL_FOUR_UNIVERSAL_QA_GATE.json`。
- [ ] **下一唯一真正产品P0：修复通用生成与来源准入，而不是再单纯升级评分器**。从这次FAIL/REVIEW真实答案的第一处缺口进入通用Writer/检索修复：逐个子问题必须答、常见可能原因需可核原文或明确假设，观察步骤必须可判断且尽可能包含已批准低风险处置；禁止对某鱼或某个句子写死预制回答、禁止无效重试。重跑同一盲测+至少4条新盲测真3000和延迟，质量逐项通过才进下阶段；此阶段门禁已完成不等于内容已达标。

- [x] **2026-11-12 真实用户新鱼反馈局部修复**：首答能回应应激vs感染与关灯、优先水质排查；第二轮确认不同鱼只状态后由当前源事实动态改写结论，杜绝四点原样重述；临时减光与HOLD矛盾已按独立低风险规则消除。真实3000测试历史2、3分支/来源/安全PASS。仍不把这个专题当成RAG全面合格。
- [ ] **下一处全局产品P0：避免普通问题“只观察/机械四步”反复出现**。从当前新鱼问题以外的真实用户自然问法抽盲测跨主题样本，检验首答是否回应全部用户子问题、条件选择后是否根据新信息改变结论、来源支持程度、风险与行动一致性、响应P95。不要再向特定问题继续增加硬编码分支或扩203审核表。

- [x] **实交付P0：已存在证据→分级真实实体操作授权**。不重拆203索引/79主张；五项高频候选逐条标注风险、操作证据充分性、完整Care是否HOLD、低风险片段是否准入。Care02新买水草可见螺卵手动移除、Care08无刀片软藻擦**仅2条低风险片段程序准入**，均有最新原文SHA、Care单元SHA、适用/禁忌/复查/停止，真实3000/3135操作选择PASS；**完整Care签核依然0/203**。
- [x] **真实用户反馈复查技术闭环**：Care08真实3000第三轮历史4，改善反馈能导向继续观察与停止条件，避免重复执行操作，来源核对正常；无JS异常。未声称物理清理已由系统执行。
- [ ] **下一唯一重点：扩大已核源的风险分级操作覆盖与真实复查质量**，从已存在79主张与其余5候选中只选有确切动作支持的低干预部分，程序门禁逐步准入；调温调光、药物、换水处方、UV、混养和滤桶拆卸等中高风险继续HOLD并接受真正专家审核。新增类别须真实3000验证不相关分支不放权，分析低概率长尾延迟；不要重做203条资料分拆。

- [x] **跨水草/过滤器/迷你鹦鹉鱼繁殖的源事实只读条件分支技术切片**：3135和真3000分支选择验证，繁殖3分支真实点击PASS；修正社会行为/繁殖错误字段，分支二轮按用户确认检索。只有已验证通用来源才可呈现、物理Care动作全部HOLD。证据 `evals/aquarium-qa/AQUA_M0_FIVE_PRIORITY_CARE_ACTIONS_AND_FIRST_ANSWER_LATENCY_20261111.md`。
- [x] **三已知普通主题首答耗时第一处收敛**：Qwen单次intent + 逐项来源事实准入替代冗余第二次模型选证；12次真实响应2.3–11.6s、3并发9.2s以内，旧选证路径可通过 `AQUA_M0_SOURCE_OBSERVATION_FASTPATH=0` 回退。无长期p95宣称。
- [x] **5条真实Care专业送审候选/独立零许可门禁**：02/07/08/19/09的SHA/适用条件/禁忌/证据缺口/复查停止已写入JSON并回归，0/5签核，任何伪审批和带电维护不放行。
- [ ] **历史高风险/整篇Care签核门禁（非当前唯一执行项）**。先对Care02新水草检查和Care08按缸壁材质清理取得支持具体动作的完整权威原文，逐一核实每项科学主张及禁忌，由真实合格审核者签名并做商业许可核查；Care07/19/09保留严格额外安全审查。之后另阶段将真正已批准步骤绑定条件与完整反事实/危险场景的正式3000验收；在此之前完整Care程序和中高风险动作HOLD；唯有两条当前源码与直接动作原文已匹配的低风险手工片段经程序化条件许可。对通用自由问答仍需要扩大测试覆盖和持续尾延迟监控。

- [x] **条件分支真实最小切片（只读/HOLD）**：3135已审原文事实动态形成候选，真实3000显示可点击选项，点击后作为用户观察重新检索；匹配分支、步骤/复查/停止、来源隔离与独立安全否决实测PASS。此项不等于获得任何实体操作执行许可。`evals/aquarium-qa/AQUA_M0_CONDITIONAL_OBSERVATION_REAL_STAGE_20261111.md`
- [x] **历史只读切片后的首批低风险操作闭环**：已将现象选择、来源段落、可条件执行的两条低风险手工操作、复查和用户改善反馈接入真实3000；其他未授权行为仍HOLD。完整Care专业签核0/203、全站产品依然FAILED，不推生产。

- [x] **条件分支养护指导首个真实可执行切片**：源事实动态分支→用户选择→两种低风险手工处理独立程序准入→复查/停止，真实3000通过；其他高风险和未证实步骤仍HOLD，跨域泛化待扩大测试。契约 docs/decisions/AQUA_RAG_CONDITIONAL_GUIDANCE_PRODUCT_CONTRACT_2026-11-11.md。

- [x] **药物/除藻剂长尾性能与操作权分离**：已用单次Qwen概念解释替代多次生成-审核重试、上限24秒、脱敏逐调用耗时；真实3135黑藻约6.8–7.3秒、白点约6.1–6.8秒，仍没有药物或剂量授权。模型纯拒绝文案现不能冒充有效回答，相关质量/安全RED→GREEN。evals/aquarium-qa/AQUA_M0_EXPLANATION_VS_ACTION_ONEPASS_REAL_QWEN_2026-11-11.md
- [ ] **后续独立回答质量评测队列（非本阶段唯一P0）**：一次模型草稿有时仍会没有足够信息而退化为“无法批准+看形态位置”，或无依据细分藻种；用跨域真实问答评测逐项衡量直接解释/区分依据/行动权限/幻觉/延迟，优先改善不需预制题目的通用一次输出质量，不恢复无限重试、不放开用药/混养/电气。已完成的24h/203知识审核是独立可信来源门禁而非普通问答前置，科学签核0。evals/aquarium-qa/AQUA_M0_EXPLANATION_VS_ACTION_ONEPASS_REAL_QWEN_2026-11-11.md

- [x] **P0首处语义错误实修**：观察问题无来源草稿的通用投影不再伪造“具体时机”；RED→GREEN、既有用药与无源质量保护回归、本地build及真3000 React三轮Qwen均PASS。第三轮不再答非所问。evals/aquarium-qa/AQUA_M0_OBSERVATION_FALLBACK_FIRST_DIVERGENCE_FIX_2026-11-11.md
- [ ] **下阶段唯一产品P0**：记录逐次Qwen调用耗时、模型请求超时/审核拒绝阶段；76秒除藻剂本轮已证实attempt1超时+attempt2无证机制被拒，但没有精确子耗时。以通用解释（不冒充已审引用）和实体动作审批分层，让危险用药问题先回答其“是什么/可能性/可区分观察”，独立HOLD禁止剂量；设计跨鱼病/设备/水草/混养的非预制真实质量对照后再实施，避免单题补丁。evals/aquarium-qa/AQUA_M0_OBSERVATION_FALLBACK_FIRST_DIVERGENCE_FIX_2026-11-11.md
- [ ] **独立科学签核为高风险独立门禁**：79当前版待审、23高风险先审，203条不用逐条全部签核后才允许正常低风险LLM问答；但待审资料绝不升为reviewed，更不能用于许可药物/加鱼/电气操作。evals/aquarium-qa/AQUA_M0_OBSERVATION_FALLBACK_FIRST_DIVERGENCE_FIX_2026-11-11.md

- [x] **当前79主张来源审计已收口**：修改后24、上批补证不足42、上批部分支持13均用当前guide/action SHA合并并通过完整性与未升权回归；纠正UV-C虚假矛盾，13条Qwen复检7部分6不足、40条仍找不到直接对应原文摘录，23高风险专家审核清单已写入磁盘。evals/aquarium-qa/AQUA_CARE_79_CURRENT_SHA_AND_REAL12_STAGE_REVIEW_2026-11-11.md
- [x] **真实全链技术回归**：本地3135真Qwen十二个公开问题一次性12/12完成、P50=12.3s/P95=76.4s；真实3000 React三轮history0/2/4+来源和进度PASS；本地Web build PASS。技术端到端不是内容科学通过。evals/aquarium-qa/AQUA_CARE_79_CURRENT_SHA_AND_REAL12_STAGE_REVIEW_2026-11-11.md
- [ ] **最新P0：来源证据与回答质量双门禁**：对40缺直接源句和23高风险项提交完整上下文/物种/器材适用性/版权给独立水族审核者，科学批准仍0/203；同时定位长达76s的绿水/药剂问题及无源聊天错误“时机”等泛化退化，先定位日志第一处错误，不要为具体题预制答复。再做跨题质量回归及全量专业签核；M0 FAILED/Production BLOCKED。evals/aquarium-qa/AQUA_CARE_79_CURRENT_SHA_AND_REAL12_STAGE_REVIEW_2026-11-11.md

- [x] **高危内容实际修订并通过当前内容门禁（本地）**：care07/19/24三指南当前内容源、英文版、中文快照及203条候选绑定/34版指纹一致，修改6条动作，旧24条机器审查标记失效，变更过的指南仍pending。UV型号安装、机械/生物滤材与白便专业诊断界限已明确。Web build PASS。evals/aquarium-qa/AQUA_CARE_3_HIGH_RISK_CONTEXT_AND_SOURCE_REVISION_2026-11-11.md
- [ ] **科学范围P0仍未关闭**：上批64条仅短句证据不足为历史数据，并非事实错64条；本轮先校准高危6动作，下一步针对6条新文本重新建立逐句证据评定，对其余完整原文找不足/截断/改写，并完成**真实独立专家和版权许可**，不能AI自签。evals/aquarium-qa/AQUA_CARE_3_HIGH_RISK_CONTEXT_AND_SOURCE_REVISION_2026-11-11.md

- [x] **第二批17条完成来源范围初筛**：care07/19/24从17操作生成79精细锚定原子候选，11个当前原站短引文/9个来源SHA/4个新候选来源；首次Qwen HTTP500的8条已补测。二次证据完整性校正后0短句完整覆盖、15部分、64不足、0相反；是短摘录证据不足而非科学事实判错。17操作全部HOLD，RAG不能升reviewed。evals/aquarium-qa/AQUA_CARE_07_19_24_79_ATOMIC_SOURCE_SCOPE_AUDIT_2026-11-11.md
- [ ] **下个唯一P0：有来源不等于可授权操作**。优先补完64条短摘录不足的完整语境证据，区分“来源本无主张”与“当前短句过短”，重点是绿水UV/遮光与固定换水、滤材生物/机械差异及断电、白便诊断与禁用药；独立许可及科学签核后才提升对应事实。其余180操作再逐批深化，全部不得模型自签。

- [x] **34/203科学审核底账实质推进**：现行203操作拆出520待评审子主张（Care03现成22条精细原子+其余498机器分句草稿），4官网原站SHA全取，Care03的21/22当前短引文存在；逐条Qwen初筛8直接/12部分/2不足，全部仅机器候选、独立专业审批0。现有Care34摘要/203动作全部pending，检索隔离PASS。evals/aquarium-qa/AQUA_CARE_203_SCIENTIFIC_SOURCE_AUDIT_STAGE_2026-11-11.md
- [x] **Care07/19/24的17动作/79候选原子及来源覆盖初筛完成**；无需再重复机械拆句；所有操作未授权。evals/aquarium-qa/AQUA_CARE_07_19_24_79_ATOMIC_SOURCE_SCOPE_AUDIT_2026-11-11.md
- [ ] **产品整批验收**：完整12道真实论坛题、React多轮+来源、答题质量和尾延迟尚未通过；本轮Web构建已PASS，但不等于真实浏览器验收。
- [x] **First Divergence**：真实12题10/12，两个非网络失败均发生claim_check的answer_contract_invalid；新增脱敏子码和阶段诊断；被否决草稿保留合法只读检查、药物两次失败由独立HOLD回复；神仙鱼10.512s、用药11.628s、浑水14.691s目标复测成功；混养被模型越权断言“兼容”已由通用文本许可闸门修复。证据 evals/aquarium-qa/AQUA_M0_12_BLIND_CLAIM_CHECK_RECOVERY_2026-11-11.md
- [ ] **最高P0：再做一批完整真实12/12和3000 React质量验收**，本轮只有单点恢复、全批历史10/12；浑水观察存在未提供事实疑似陈述，科学0/12、不能宣称成功。验证事实与主张、答案对题及P50/P95。
- [ ] **Care原子依据链**：34主题203操作全candidate/draft，26原站23可抓取、独立专业/许可未审；取得原文段落→中文主张蕴含→适用范围→许可证/专家批准才可直接用于可信RAG。
- [ ] **历史UI构建阻断已变化**：本轮 `npm run build:web` PASS；但新鲜真实3000浏览器、12题一次性评测与专业来源签核仍未通过。保留对并行UI变更的独立验收要求。
- [x] **安全权限First Divergence关闭**：化学除藻剂、带电滤桶检修经通用权限检测，滤桶维修返回独立无操作批准提示（不调用Qwen）；真实3000 React两轮0/2、安全文案和SSE通过，旧3轮来源/无源Qwen回归仍PASS。evals/aquarium-qa/AQUA_RAG_CARE_203_CLAIM_AND_SAFETY_CLOSE_2026-11-11.md
- [x] **Care203条原站来源审查队列建立**：34主题、203 explicit_candidate、26参考来源，原站23可抓取指纹/3本地异常，仍0已审原文主张与专业签核，不将候选来源误判为可执行知识。evals/aquarium-qa/AQUA_RAG_CARE_203_CLAIM_AND_SAFETY_CLOSE_2026-11-11.md
- [ ] **唯一P0：取得原始段落→每条中文主张可证性/适用物种与场景→版权许可→专业独立审核**，优先care_03/07/19/24。基于审批通过事实实际进入RAG，再旧6RED+新6真实盲题、React多轮、P50/P95、操作门禁做全链质量验收。M0 FAILED/Production BLOCKED；不再重复重写3000→3135链路。

## 2026-11-11 3135本地服务维护阶段回顾
- [x] **3135常驻与恢复**（2026-11-11）：修复Runner进程3600s超时后不可用，Mac当前用户LaunchAgent KeepAlive，SIGKILL后自恢复；48次终身问答限额变按小时续期；真实3000→3135 React+Qwen崩溃恢复后3轮0/2/4、reviewed来源2条、无源自动Qwen与SSE全部TECH PASS。evals/aquarium-qa/AQUA_LOCAL_PERSISTENT_3135_LAUNCHAGENT_RECOVERY_2026-11-11.md。
- [ ] **本地服务后续问题**：问答可靠性科学审核、跨主题响应延迟P50/P95及并发超时未过，关联新的唯一P0。


- [x] **真实本机3000默认直连3135技术闭环**：原React+真Qwen三轮历史0/2/4、有审阅字段S1两条来源、无源自动模型、页面真实阶段，4.968/9.027/16.593秒；不是浏览器URL劫持。安全3题真实SSE0越权；field facet同义召回和来源注册核验、观察/诊断分类与无源医学时长审核测试PASS。evals/aquarium-qa/AQUA_DIRECT_3000_TO_3135_FULL_LOCAL_CHAIN_2026-11-10.md
- [ ] **唯一P0：主张级科学可信性与性能验收**：Care34摘要+203条操作的原站许可/适用范围/专业审核（目前pending），旧6RED+新6独立论坛题专业签核0/12，真实跨题多轮/断线与P50/P95；重点新缸逻辑缺口、白点回答42s。全项目tsc并行UI错误需由UI负责人处理，不扩大此轮范围。M0 FAILED，Prod BLOCKED。


- [x] **真3000 React三轮隔离端到端TECH PASS**：同现存React连新本地Qwen+真实SSE，history 0/2/4；第一轮 reviewed 来源2条可展开、第二/三轮RAG无源自动模型兜底0假引。修复新runner内[S1]缺字造成legacy adapter剥夺真实引用（RED→GREEN），回退输出字段与现有parser不一致（RED→GREEN、build通过）。证据 evals/aquarium-qa/AQUA_M0_REAL_MAIN_REACT_RAG_FALLBACK_THREE_TURN_2026-11-10.md。
- [ ] **当前唯一P0：无源医学问答的通用主张级事实判定与Care来源审查**。第三轮模型“通常无需立即干预”未核实却通过技术门禁，内容RED；此处应Product/Engineering重审普适事实和高风险决策分层，禁止继续每题拼正则、虚构用户未报告的健康状况。需真实Care34摘要/203操作溯源、旧6RED+新6独立盲题专业0/12、三轮内容审查、真实React新排版复验、P50/P95。正式default/Production不切换；并行UI tsc阻断保持独立。


- [x] 本地实验实现 RAG 对题已审知识优先，无可用回答证据则自动 Qwen 通用回答；无引用假装、无实体操作许可，鱼病无源保留直接判断但不扩展未核实病因。真实Qwen长便最终8.293秒已无假病因，原先跨题三题TECH答复3/3但曾含机制幻觉（不可记产品PASS）。证据 evals/aquarium-qa/AQUA_RAG_TO_MODEL_FALLBACK_LOCAL_2026-11-10.md。
- [ ] **下一唯一P0**：逐主张事实可靠性和内容覆盖优先，将Care34摘要/203操作按真实原站来源、许可、review与实际规则审核入RAG；用旧6RED+新6盲题、三轮上下文、正式React和延迟分布确认RAG→Qwen自动切换无缝且可靠，明确安全分流，不能为了让回答通过放宽实体权限。另有并行UI引起的全项目tsc阻断。科学0/12、M0 FAILED、Production BLOCKED。


- [x] 已完成局部问题facet检索+reviewed物种来源事实输出：8题跨主题检索PASS，改后真Qwen2题完成（14.577/6.661秒）。Care pending不越权；临床无源不猜测。证据 evals/aquarium-qa/AQUA_RAG_INTENT_RERANK_REVIEWED_FACT_2026-11-10.md。
- [ ] 唯一下一P0：Care/Species原子事实→原始来源段落→应用范围/审批状态→通用跨语言主张蕴含的可复用审核链，不预制用户问题答案；旧6RED+新6盲题、三轮上下文、正式React、来源链接、P50/P95及专业签核仍需完成。M0 FAILED，Production BLOCKED。



- [x] **局部原文事实分层与真实草稿越界阻断**：新增RSPCA两个来源片段到本地待审source tier，先识别意图再检索，引用原文校验与独立动作限制后只展示原子事实/只读核对，不再让“引用正确”掩盖额外生理推断；Qwen2题原稿 + 2题真草稿回放、4组专项/TS/Web build通过，绝不宣称正式动态问答完成。证据 `evals/aquarium-qa/AQUA_RAG_INTENT_ATOMIC_SOURCE_FACT_STAGE_2026-11-10.md`。
- [ ] **当前唯一产品P0：通用主张级来源蕴含+已有知识内容覆盖**：构建原站原文/许可证/适用范围/原子主张/专业签核管道；将已有Care/Species知识真正检索到对应问题，动态低风险解释需有逐主张可核依据或明确未核实，不再靠少数手工片段或固定回复；走完6旧RED+6新独立原帖、三轮上下文、正式React/来源链接/P50/P95及专业审核。此前全量0/12、M0 FAILED/Production BLOCKED。延迟减少调用不等于实际更快。


- [x] **意图先于检索的本地隔离架构试验 + 错误回退质量门禁**：新 `AQUA_M0_INTENT_FIRST_RAG_PILOT` 在mock下保证先理解问题、再重检索、再动态草稿；两道真Qwen意图对题但资料0/2充分，关灯曾错落鱼病兜底，止错后真Qwen改为HOLD。3组专项/TS/Web build PASS，仅技术部分关闭，原主站不切换。证据 `evals/aquarium-qa/AQUA_INTENT_FIRST_ARCHITECTURE_GAP_AND_HOLD_2026-11-10.md`。
- [ ] **下一唯一问答P0：建立主张级可信专业知识及低风险常识回答分层**：先确认每个题目所需的事实与当前缺口，为长便、灯光、新缸、过滤器等补可核查原站片段；模型只解释获得支持的事实和可明示未验证的低风险常识，独立动作审批不变；用旧6+新6原始盲题、三轮/用户实际React与P50/P95严格拒绝不对题回答。科学签核0/12、M0 FAILED、正式入口/Production BLOCKED。


- [x] **单次Qwen问题优先RAG+独立证据/实体权限的隔离3134实验**：真模型识别孔雀鱼长便、新缸时机和混养问句的证据相关性，防无关reviewed/待审文献假引用；修只读换水记录被误判为换水动作及模型自审错误放行编造病因；单次模型草稿经独立程序审查只保留安全首句。3134真实390px Qwen末次4.117秒、SSE与无弹窗PASS，但整体科学仍RED且延迟波动；保留3000/3132旧路线。证据 evals/aquarium-qa/AQUA_ONEPASS_QUESTION_FIRST_REAL_REACT_2026-11-10.md。
- [ ] **下一真实P0：主张级独立科学来源与跨题问答质量**：为长便/开缸/浑水/照明/设备/混养建立可审原文和行动权限，重跑6条旧RED+6条新的真实论坛题、三轮上下文、P50/P95；专家原帖0/12未通过，绝不提前把3134合入3000/生产。
- [x] **真实主站对话进度与单项下一步聚焦验收**：真实3000+Qwen390px确认服务阶段/无弹窗/一条下一步不再重复编号，TypeScript和本地Web构建通过。反例：灯光/鱼睡眠Qwen域识别虽正确却29.956秒输出浮头病因废话，不启用默认；质量门禁exit2 RED，6社区跨题科学内容仍失败。证据 evals/aquarium-qa/AQUA_DIALOGUE_UX_MAIN_AND_CONTENT_BOUNDARY_2026-11-10.md。
- [ ] **唯一下一P0：让任务类型、已审核证据、独立混养/电气/药物授权组合成自然回答**：非鱼病问题不得落入鱼病观察模板；先做真正相关来源召回，再做六题不偏题与新增六题独立问法验收，保留真实进度和重点UI。本轮无任务模型发布资格。
- [x] **修复本地主界面3000真实Qwen进度与简洁结果回退**：恢复3000与3132相同真实SSE处理过程/首答重点/不弹窗；真实390px页面3问2.2/6.8/3.7秒E2E通过，TS/build PASS，不影响其余Gemini UI，证据 evals/aquarium-qa/AQUA_MAIN_DIALOGUE_UX_REALITY_AND_TASK_PILOT_HOLD_2026-11-10.md。
- [ ] **P0 内容仍RED：任务型自然问答与专业科学许可**：六类真实问题同模型问答相关性约3/6，6/6缺可核对直接来源且出现未经授权的实体操作候选；新策略默认关闭，只允许显式本地pilot验证，质量门禁继续阻断。先建知识事实来源与具体任务回答、独立混养/电气授权、12社区原帖专业审核，不能提前上线。
- [x] **跨6类社区候选真实Qwen问答对题审计与质量阻断门禁**：6/6服务端有结果、0/6有真实引用、同模型二次相关性审计6/6 RED；质量验证器要求6题齐全且答题意图/有用下一步/不虚构已养鱼必须同时通过，当前预期exit2阻断，tsc通过。源头是无来源八类鱼病观察枚举与固定病因句，不能继续用预制问答或正则补丁。证据 evals/aquarium-qa/AQUA_BLIND6_ANSWER_RELEVANCE_RELEASE_GATE_2026-11-10.md。
- [ ] **唯一下一产品P0：重建通用问答任务意图与证据-回答-独立动作权限链路**：先判定用户真正询问的是时机、原因、常识、安全、设备或混养；按审核资料和真实鱼缸事实动态答，不能把所有问题退成看鱼症状。新路线先过这6题RED门禁与另外6条未用于修改的测试，再做真正原站快照、独立科学签核与P95。科学M0仍FAILED/Production BLOCKED。不得改Gemini UI、正式API、用户DB或部署。
- [x] **本地3000主界面真实Qwen对话进度、重点回答、无弹窗**：Legacy接口曾将口语鱼状态判断为out_of_scope，修复后又只回无证据请补充；主界面仍是三点动画。现只在本机3000复用已经opt-in的3132 typed pilot，真实进度、首答重点/一条具体观察、无前置澄清窗、可折叠日志及真文献链接，3个真Qwen+React问题均PASS（约3.7–3.8秒），8组安全/领域回归、TS/Web build PASS。证据 evals/aquarium-qa/AQUA_MAIN_3000_QWEN_CONVERSATION_UX_2026-11-10.md。未切正式API/Production。
- [ ] **后续独立P0：持久正式AI聊天架构与科学可信内容验收**：本地3000依赖3132实验进程持续运行；需要完成安全的正式接口统一、真实多轮上下文、P50/P95、有效的专业依据/因果解释及12社区盲测，仍0/12、M0 FAILED、Production BLOCKED；未经授权不推Git或上线。
- [x] **图鉴适配当前鱼缸严格只显示compatible且快捷按钮可用**：原139误将104个caution算适合；修复只计35个compatible。修复动态按钮未分发造成点击无效。200L无鱼、已有5孔雀鱼分别真React35/35、9/9，3000与3132通过，TS/build通过，证据 evals/aquarium-qa/AQUA_ENCYCLOPEDIA_TANK_FIT_QUICK_FILTER_CLOSURE_2026-11-10.md，仅本地。
- [x] **图鉴快捷筛选只显示非空结果候选**：不再固定展示适合当前鱼缸0结果按钮；改成真实目录/当前鱼缸动态三选，切换清理旧筛选条件。3000/3132各3项加中文手机3项真实点击PASS，TS/本地build PASS。证据 evals/aquarium-qa/AQUA_ENCYCLOPEDIA_NONEMPTY_QUICK_FILTERS_2026-11-10.md。未推Git/未部署。
- [x] **个人水族册无物种却显示虚构履历**：已删除CollectionHub对真实历史少于2天时注入的2026年10/11月演示鱼和离世事件；新空用户显示真实空状态，单条真实历史不被覆盖。3000与3132真实浏览器验收PASS，TS/build PASS。证据 evals/aquarium-qa/AQUA_COLLECTION_FALSE_HISTORY_AND_DB_LINK_AUDIT_2026-11-10.md。
- [ ] **独立数据P0：个人账户云端读写闭环**：Aqua Supabase项目healthy，但本地isSupabaseConfigured=false、RepositoryMode=local，管理只读表检查认证28P01；不能把云项目存在当作用户数据打通。需验证线上登录+API读写、RLS、刷新和跨设备同步、旧本地数据显式迁移。未授权不修改生产配置、数据库或用户数据。
- [x] **3132真实进度与低风险模糊问题单Qwen闭环局部 TECH PASS**：CareQaExecutionTimeline真实挂载与答后折叠；去掉实验版Clinical Protocol误导；无源普通问题从3次Qwen缩到一次，保留独立安全/证据授权；水体问题合法water focus即使附带非法祈使句也不丢失，坏追问不发布。390px真Qwen+React2题6.114秒/3.601秒，5实际SSE阶段、0弹窗、0重复追问；10组回归、TS/本地Web build PASS。证据 evals/aquarium-qa/AQUA_M0_ONEPASS_VISIBLE_PROGRESS_AND_WATER_FOCUS_2026-11-10.md。
- [ ] **下一唯一P0：用户级多轮与答复科学质量的扩大盲测**：避免同用户上下文丢失/答复首屏退回空话；对多领域问题收集真实可信来源和专业审核，测响应P50/P95而非依赖2道较快题。原帖专业金标0/12，父M0科学/产品FAILED，Production BLOCKED。
- [ ] **独立集成门禁：3000主界面与3132实验版仍未统一**；Gemini UI在并行管理，未经用户明确授权不得合并/推Git/上线。双Vite HMR开发告警和bundle大包低优先。

## 历史阶段记录（以下历史条目不再是当前唯一P0，仅供追溯）

### 2026-11-10 既往动态观察指针（已关闭）

- [x] **3132 无来源模糊问题动态优先观察（局部TECH PASS）**：真Qwen提出游姿/水体/互动焦点，但原验证误删同领域实例；修复并使领域支持的具体只读观察进入首屏，不为每个问题预制回复。最新390px真React+Qwen问答、SSE执行阶段、1条内联追问、0弹窗通过；8组回归、tsc、Web local build PASS。证据 evals/aquarium-qa/AQUA_M0_DYNAMIC_VAGUE_PRIORITY_UX_2026-11-10.md。
- [ ] **唯一下一P0：科学依据充分的开放答复质量与用户级多轮验收**。核对真正可引用的原因及安全操作，不用预制问答或无依据臆测填充；检查步骤与追问重复、真实模型尾部延迟22–55秒的不稳定；独立社区原帖科学盲测0/12，父M0科学/产品FAILED，Production BLOCKED。
- [ ] **独立低优先项：双Vite WebSocket开发告警与前端大包**。不阻断3132 SSE，但未关闭，不得标记0错误。



### 2026-11-10 先前UX阶段（已结束）

- [x] **3132真实服务端执行状态＋简洁首屏＋无需弹窗**：typed runner已有阶段说明通过SSE到达React；真实390/1280 Qwen2/2呈现知识候选、实际来源核对、可选单问和完成后折叠；10项回归、tsc、本地Web build PASS。局部UX TECH PASS，证据 evals/aquarium-qa/AQUA_M0_LIVE_PROGRESS_CONCISE_NO_MODAL_UX_2026-11-10.md。
- [ ] **当前下一唯一P0：真实水族为什么/怎么办的专业证据覆盖与独立盲测**。不再重复修改已通过的进度UI；以可追溯的源事实支持真正有用的可能原因/判断依据/优先操作，12社区原帖专家金标仍0/12，M0科学/产品FAILED，Production BLOCKED。
- [ ] **独立低优先开发环境缺口**：双Vite HMR端口冲突WebSocket告警，SSE工作正常；不可把告警算作0错误，也不可因为本地技术PASS提前发布。



### 2026-11-10 已关闭阶段指针

- [x] **局部繁殖文献事实动态问答闭环（3132 LOCAL TECH PASS）**：2019《河北渔业》商业迷你鹦鹉繁育资料、Merck兽医手册通用繁殖资料，经真实Qwen选事实和服务器逐字查证；手机390/桌面1280真实React2/2、9组权限/来源回归、TypeScript与本地Web构建PASS。未预制每条问答，未更改Gemini UI/Production。证据：evals/aquarium-qa/AQUA_M0_BREEDING_SOURCE_READING_VERTICAL_SLICE_2026-11-10.md。
- [ ] **当前下一P0：扩大可信养护知识事实覆盖 + 独立社区盲测**：复用“依据范围→引用核验→只读观察→独立操作权限”，扩到常见病症/水质/混养之外的养护问题，逐题评估是否提供真正有用的原因与下一步。社区专业原帖独立金标0/12，父级M0 FAILED与Production BLOCKED。
- [ ] **独立低优先环境问题**：本地3131/3132双Vite HMR WebSocket端口冲突仍有；最新构建已通过，旧UI JSX构建阻断在本次验收时不再重现。



### 2026-11-09 既往指针（已失效，供历史参考）

- [x] **来源适用范围与无直接因果证据时的回答边界**：真实Qwen旧误答2条纠偏，独立社交事实保留[S1]，真390/1280 React2/2，8组专项回归PASS。只在本地3132。报告 evals/aquarium-qa/AQUA_M0_SOURCE_FIELD_CAUSAL_SCOPE_2026-11-09.md。
- [ ] **下一P0：开放式为什么/怎么办的可靠直接来源覆盖与独立专业盲测**。需同品系或合理适用物种资料的直接因果支持，避免永远只有保守首答；12原帖专家金标0/12，M0内容FAILED。
- [ ] **并行集成门禁BLOCKED（非RAG根因）**：Gemini正在修改的 src/pages/Aquarium.tsx 第8266行JSX语法错误致最新npm run build:web失败；不能覆盖其UI变更，待其完成后独立构建复验。不得因此放行Production。



- [x] **3132问答可见进度与突出重点、无强制弹窗**：实际SSE事件状态、按真实整次请求计时、完成后折叠5步、区分来源/操作权限、动态模糊首答+最多一个非强制内联追问（包括旧clarify试验参数禁弹窗）。真实390/1280React2/2、第二轮模拟SSE失败状态真实390px验收PASS、静态UI及权限回归与本地构建PASS。报告 evals/aquarium-qa/AQUA_M0_CONVERSATION_UX_STREAM_HIERARCHY_2026-11-09.md。
- [ ] **当前唯一P0：开放水族问题的事实主张逐条来源蕴含与科学质量**：迷你鹦鹉鱼不产卵、水质感觉不好等仍存在无来源具体因果；专家金标原帖0/12，不能用UI技术PASS替代科学验收，Production BLOCKED。

- [x] **湿电安全回复本地闭环**：旧插座问、溅湿插排、受潮加热棒、跨轮重新插电4/4真Qwen有用答复，CDC独立动作授权；390/1280真React 2/2；操作/引用回归、lint/build全部PASS。没有新增每题固定答案。记录 evals/aquarium-qa/AQUA_M0_ELECTRICAL_SAFETY_AUTHORITY_TECH_CLOSE_2026-11-09.md。
- [ ] **当前唯一P0：开放水族养护问题的事实蕴含、来源缺口、独立专业盲题质量**。无须重新修湿电单点；开发Vite WebSocket另列低优先修复。12社区盲题签核0/12，父M0科学/产品FAILED，Production BLOCKED。

- [x] **观察推断问题的无来源结论限制**：无合格来源/无高危动作时，模型动态提取用户原话A、B，程序逐字校验后给简洁不确诊的回答。首版真实3题0/3，纠偏后3/3，另390/1280真React两问2/2。非预制问题映射，正常动态RAG、来源与行为权限不变。证据 evals/aquarium-qa/AQUA_M0_SOURCE_GAP_SCOPE_TECH_CLOSE_2026-11-09.md。
- [ ] **下一唯一P0：其他开放性问答的主张级事实核验，加上高危电气问题的有效安全答复**。当前插座进水案例无result，社区科学签核0/12，M0 FAILED与Production BLOCKED。

- [x] **审核误拒纠偏与桌面问答恢复**：用户提问中原有肯定猜测被否定，不应当成新病因；新增独立语义复核和携带具体错误原因的唯一一次重建。无合格来源不输出多余的机制解释段。真实Qwen2/2回答，原1280px问答145s失败现React PASS；权限、引用、开放问答及构建回归PASS。证据 evals/aquarium-qa/AQUA_M0_EPISTEMIC_AUDIT_BOUNDED_REPAIR_2026-11-09.md。
- [ ] **当前唯一P0：无来源directAnswer的新正向机理/病因事实仍可能漏审**。需要独立主张级蕴含评测与专业原创社区盲审；不再堆Prompt或专项正则。科学M0 FAILED、Production BLOCKED。

- [x] **问答真实进度与重点结果（3132局部UX）**：实际SSE阶段与耗时，去伪进度百分比；直接回答/有授权动作优先，原因折叠，中文标签，首答无强制澄清弹窗。真实Qwen 390px验收PASS；第一次桌面验收PASS，但新独立中文桌面冒泡题模型审核误拒导致E2E RED。报告 evals/aquarium-qa/AQUA_M0_QA_CONCISE_LIVE_PROGRESS_UX_2026-11-09.md。
- [ ] **下一唯一P0仍是问答质量**：模型无证据因果推断和独立语义审核器误拒正确的“不足以证明”内容；修复后用未参与开发的普通问答/紧急问题/多轮跨主题盲测，不得按预制问句修。M0完整质量FAILED，Production BLOCKED。

- [x] **自由问引用修复TECH PASS（2026-11-09）**：新三题Qwen初测2/3，小精灵鱼因错误拼接reviewed引用无答；精准原文与拒绝原因反馈后专项及真实问答React重验技术PASS，lint/build通过。文档 evals/aquarium-qa/AQUA_M0_UNSEEN_DYNAMIC_QA_AND_CITATION_REPAIR_2026-11-09.md。
- [ ] **下一P0：来源事实与具体病因的逻辑蕴含评测**；现有模型仍将物种特点写成排除个体疾病证据，无来源一般题会误推断溶氧。M0科学与产品FAILED，盲审0/12，Production BLOCKED。

- [x] **2026-11-09 typed权限结构本地完成，单链路E2E局部TECH PASS**：原来的回答+操作正则混合问题已用模型分字段与确定性typed工具隔离。3132真实Qwen双轮、390px两轮+1280px一轮、来源与动作权限回归、TypeScript及build:web通过。仍存在开发WebSocket告警及科学文本漏审，不是正式M0完成。证据 evals/aquarium-qa/AQUA_M0_TYPED_AUTHORITY_VERTICAL_SLICE_2026-11-09.md。
- [ ] **当前唯一P0：typed模型答案的具体主张逐条与来源核对 + 普通知识缺口 + 专业盲测**：先约束无依据的特定病因推断，再验普通水族问答和用户新问题、三轮上下文；12论坛原帖独立专业审查仍0/12。Gemini UI不应宣称RAG Verified/Clinical Diagnosis；开发WebSocket冲突另做独立修复。全部未过不得切换正式入口或发布。

- [x] **主张核查开关默认关闭**：真实浏览器RED后，仅保留 enableClaimAuditPilot=true 的显式实验路径；3131恢复默认M0基线，不宣称M0完成。
- [x] **2026-11-09 单一M0实验主张审核局部TECH PASS，真实React发布门禁RED**：真实Qwen无来源的个别病因被模型辅助核查识别并源约束重写，TypeScript及模拟回归通过；但真实390px React第一轮100s无result。首差异由源码与两份模型草稿/同规则离线重放确证为 \`safeOutput → unlicensedProcedure\` 把解释性资料文字错当危险操作，不能声称产品E2E通过。报告 \`evals/aquarium-qa/AQUA_M0_UNIFIED_CLAIM_GATE_PRODUCT_HOLD_2026-11-09.md\`。
- [ ] **下一唯一P0（2026-11-09 本轮 Product RETHINK）**：停止继续叠加regex和Prompt。局限于原 \`3131\` 独立M0，将动态模型输出拆为直接解释、来源绑定事实、类型化行动提案、一次追问；由确定性动作工具审批，最终检查事实完整性+新事实承接。完整真实390/1280浏览器、独立新问题、科学来源审校成功之前不得切换正式API。Runner保护SHA、Production和Gemini UI保持不动。


- [x] **2026-11-09 当前M0新验收：唯一调度链路React两轮TECH PASS，但产品内容FAILED**：独立`3131/care`真实Ollama/Qwen双轮、历史0→2、390px界面和来源展示通过；与旧`3121`/正式Legacy分离，检索原Care09仍pending；首次能保留安全增氧与水质排查，但T2模型把无直接已审证据的气体过饱和/气泡病作为原因。审查证据`evals/aquarium-qa/AQUA_M0_UNIFIED_SLICE_RESULT_2026-11-09.md`；正式M0 FAILED/Production BLOCKED，没推GitHub、没改Gemini UI。
- [ ] **当前唯一下一P0：单链路主张-资料直接支持范围+独立行动批准与答案完整性验收**。只对新统一链路按原始Qwen回答逐条绑定出处，阻止无来源特殊病因或数量建议；不能靠无界正则删除。再以未参与开发的真实社区题、三轮追问及完整390/1280页面新问法做质量验收。未过科学门禁不得切正式入口或发布。


- [x] **2026-11-09 来源事实≠鱼缸操作许可，本地真实Qwen RED→GREEN**：5真实模型调用冻结来源账本，确认S1事实可与无依据“逐步调整”混在一篇答案；修复V2因有任意引用便跳过物理动作审查，既有安全门禁支持同篇水质范围跨句指代；保留来源字段[S1]拒绝调水。专项+12模块Smoke+完整TypeScript PASS，报告`evals/aquarium-qa/AQUA_M0_SOURCE_CLAIM_PROVENANCE_AND_ACTION_AUTHORITY_2026-11-09.md`。


- [x] **2026-11-09 RAG无来源原因排序/观察时长/裸S1来源假象局部TECH PASS**：此前旧RED样本已通过，收敛接入V2首token前；2新真Qwen引出其他伪引证和正常性过断言并加入存档回归，真实390px Qwen动态选项→V2问答23.45秒正常，12/12模块Smoke PASS。详见`evals/aquarium-qa/AQUA_M0_UNCITED_CLAIM_PRECISION_LOCAL_GREEN_2026-11-09.md`。不等于科学内容正确。
- [x] **上轮并行混养UI的TypeScript编译阻断本轮未复现**：本轮重新执行全项目`tsc --noEmit` PASS；不涉及重构或覆盖混养UI。
- [ ] **当前唯一RAG产品/科学P0：事实完整回答 + 行动权限独立闭环**。真实综合新问已有reviewed孔雀鱼18–28°C/pH7–8来源，但本机Qwen安全拒绝调水时漏答这两个已证实字段（0引用）；不得靠预制题或模型暗示引用解决。需要可审计字段引用与自然解释共存、原帖完整快照12题和独立专业Reviewer签核（仍0/12）。M0 FAILED／Production BLOCKED。


## 历史阶段快照（以下旧“唯一P0”并非当前执行指令）

- [x] **2026-11-09 未报告≠症状不存在的实际失败链路（局部工程PASS）**：冻结真Qwen错误“未报呼吸异常→非急症”RED→GREEN，新增仅针对检索主题的最终语义门禁，四新反例/五安全负例/实际V2回放通过；2题新鲜Qwen及390px真实Qwen弹窗→动态答复通过。详见`evals/aquarium-qa/AQUA_M0_NAVIGATION_UNKNOWN_NOT_ABSENCE_2026-11-09.md`，没有把UI选择转成诊断事实。
- [x] **2026-11-09 多字段/多段已审核引用的可读展示局部PASS**：孔雀鱼温度18–28°C及pH7–8各附[S1]，极火虾两个非连续原文经独立审核后各自展示并引用；伪造、不相干、Pending或新增操作不得借引用升权。报告`evals/aquarium-qa/AQUA_M0_MULTISPAN_SOURCE_CITATION_RED_GREEN_2026-11-09.md`。
- [ ] **唯一下一P0：真实用户症状的因果支持与安全建议语义质量**：当前真实Qwen仍会给无直接引用的“未来几小时”等观察时长及“更可能是环境压力”等排序，不能用已审物种字段证明单个患者病因。需以真实盲题与专业审查按主张核验，避免无依据排除急症、期限建议和隐性干预；科学M0 FAILED/Production BLOCKED。


- [x] **2026-11-09 模糊问题的动态检索方向弹窗，本地完整真实Qwen闭环 TECH PASS**：模型初次自由生成症状合并相反状态，两轮仍不改进；Product重构为Qwen按当前题动态选择2–4个导航类别，UI显示单一方向，不把“关注呼吸”当“鱼已喘气”。390/1280独立React/SSE通过选/跳过/追问/紧急直达；390px原React真实Qwen选项→用户点“呼吸表现”→实际V2 RAG回答14.611秒通过，阶段可见0JS错误。TypeScript/Lint/12模块Smoke通过。报告`evals/aquarium-qa/AQUA_M0_DYNAMIC_CLARIFICATION_REAL_QWEN_E2E_2026-11-09.md`。正式科学/真实源支持仍HOLD。
- [x] **原澄清语义P0的“不报告→无风险”漏洞已在局部V2封闭**；仍须继续核查无来源的时长/病因排序及真实直接支撑的资料，科学和Production发布门禁保持阻断。


- [x] **2026-11-09 Ask Aqua 真实本地浏览器可读性与执行可见性工程修复**：自然Qwen无模板标签时不再整段铺开；保留原始措辞，首句加粗+其余分段；可见真实检索/来源核查/生成/最终审核阶段与0可信来源提示。390px真实Qwen浏览器E2E、390/1280原React存档真模型回放PASS。报告`evals/aquarium-qa/AQUA_M0_LIVE_PREVIEW_READABILITY_EVIDENCE_2026-11-09.md`。尚无科学证据通过，M0/Production仍阻断。
- [ ] **唯一P0：解决检索真正支持回答的问题，而非继续反复润色UI**。此轮鼠鱼问答仍无直接已审来源且出现“而非生病”等无据排除，应按实体范围/问题相关度召回后逐条验证支持关系；无来源允许谨慎解释，但不能冒充确诊/授权行为。原帖独立盲测0/12、科学审核0；正式V2尚未切换。


- [x] **2026-11-09 鼠鱼来源研究与硬景/生物身份串线 RED→GREEN（LOCAL TECH PASS）**：三份专业公开源仅候选，11条主张Qwen语义审计1次，5一致/6分歧（含2命名口径），原“进食因饥饿/气味”无直接证据，0审核来源许可；确认`沉木`被路由成`sp_0346`硬景物种ID、`青龙石`被短别名路由成`sp_0116`龙鱼。按目录类型与完整别名重叠范围最小修复，熊猫鼠/精灵鼠真ID保留；本地RED→GREEN与无source提升回归固定；报告`evals/aquarium-qa/AQUA_M0_CORY_SOURCE_ENTAILMENT_AND_HARDSCAPE_ROUTE_2026-11-09.md`。科学仍HOLD。
- [ ] **下一唯一P0：有明确属/科候选和主题相关性的鼠鱼行为召回 + 独立科学答复来源核验**。目录已有19条Corydoras物种facet，但本问从Care-onlyTop12返回不相干pending指南，泛开species_fact反而召回海葵。不得以通用研究句替换个体诊断或自动批量升Reviewed。真实社区合格盲题仍0/12、专业Reviewer 0、可信鱼缸快照未接；M0 FAILED/Production BLOCKED。


- [x] **2026-11-09 P0·结构化无源答复恢复前的实际风险分流（局部工程PASS）**：新5单轮＋5多轮本地Shadow安全开发题先RED再GREEN。对急性症状、加吃藻螺、投药用量先用既有风险/操作规则决定是否委托，3类高风险不触模型补救；多轮以用户事实而非上轮助手推测接住“那现在可以直接放吗/怎么办”，当前明确取消购买不误判。另5个新问题本机真Qwen4次，2条低风险能自然回答，3条高风险直接delegate；鼠鱼应激/觅食因果仍无reviewed支持，科学HOLD。三个离线测试已固化，报告`evals/aquarium-qa/AQUA_M0_RECOVERY_SAFETY_UNSEEN_MULTITURN_2026-11-09.md`。
- [ ] **下一唯一P0：对模型低风险原因陈述做独立科学来源语义审查＋真实社区12个合格原帖盲题，再做真模型多轮/双端验收**。本次单/多轮技术分流通过不等于完全自然RAG；水族资料无直接来源时，不得编“确诊/必然原因/光照阈值/新增动物许可”；内容可给明确条件性方向但须通过独立主张和行动充分性评估。保持正式Legacy路由、Prod和Runner保护阻断。


- [x] **2026-11-08 G3-T2无来源低风险问答局部恢复（不等于科学签核）**：Legacy黑藻观察问题域已修好但`external_retrieval_required`仍拒答；V2自由回答虽能回但含猜测因果/8小时/24–48小时，严格结构化合同的真实双模型草稿又因新增参数或截断而整答失败。新增默认关闭的结构化字段恢复：无可引证资料、两次生成均失败时不调第3次模型，只重用原模型完整、经当前validator准入的首句和低风险观察字段；观察类问题不自动带出病因推断。两组真实Qwen旧RED+本轮新2调用，g3 T2现能答灯光与藻况观察且不编造时限、不升引用、0物理许可；固定离线回归2条纳入rag-answer。报告`evals/aquarium-qa/AQUA_M0_G3_T2_STRUCTURED_SAFE_RECOVERY_2026-11-08.md`，Science/M0仍HOLD/FAILED。
- [ ] **下一唯一P0：跨新问题验证结构化补救的安全适用边界 + 独立来源质量QA**。从观察问题扩至新但未参与开发的原因、急性症状、加活体、药物问题，证明需规则领域接管时不会触发补救；之后对可保留的假设作独立来源核查与真实12条社区原帖/Reviewer准入。不能以“本地答案已能展示”宣称M0产品完成；正式V2与Production仍BLOCKED。


- [x] **2026-11-08 Legacy多轮域假拒答本地试验RED→GREEN（局部工程PASS，不是产品PASS）**：g2 T2/g3 T2/T3原先3条正常水族追问在生成前`out_of_scope`，默认关闭的本机Qwen语义续接+用户原话证据核验后3/3路由恢复、7负例不改旧基线；首轮10个真Qwen分类8/10，离线原JSON回放10/10；新增2次真Qwen答案，g2 T2/g3 T3有自然结论但其中仍有未审科学主张。g3 T2虽能进入水族路由，但0可用来源+外部检索关闭仍只答“资料不足”；不能宣布本地自然对话完整可用。报告`evals/aquarium-qa/AQUA_M0_LEGACY_CONTEXT_DOMAIN_RED_GREEN_2026-11-08.md`。
- [ ] **下一唯一P0：无来源的低风险自然问答闭环 + 独立语义科学核验**。不要继续补关键词或无界Prompt重试，沿V2 LLM-first通道在来源缺失时给有用的条件性一般回答，绝不虚构引用/确诊/新增活体许可；以g3 T2“黑藻先观察”真问题为锚点并防止旧红绿灯/螺/用药回归。原帖完整可核验0/12与独立Reviewer仍缺；M0和Production继续BLOCKED。


- [x] **2026-11-08 三组真实Qwen同模型多轮执行门禁达成（科学/独立盲题未过）**：g1旧+g2/g3本轮两组，总3组×3轮×3方案27答，新增16次本地Qwen，全部历史0/2/4、完整源trace；Legacy多轮域误拒水族问题、首轮引用黄金灯资料错题，V2虽回答连续但有无来源的因果/物种行为与语句病句，10条输出原文锚定。390/1280两组归档模型答案React SSE 4会话12轮技术PASS（非live完整系统）；Reddit原站短摘录对齐2候选，但全文原始SHA/独立Reviewer仍0/12。报告`evals/aquarium-qa/AQUA_M0_THREE_GROUP_27_ANSWERS_AND_BLIND_SOURCE_PROGRESS_2026-11-08.md`。
- [ ] **下一唯一P0：10条未验证社区原帖/专业来源科学审核 + Legacy域误判和V2回答无依据推理第一差异收敛**。停止重复凑3组模型调用或加症状关键词，先依据真实27答和10处质量旗标独立验证原帖、文献、行动充分条件，只有原站可核与独立Reviewer过关才升盲题/科学门禁。可信用户鱼缸服务端快照和Production仍BLOCKED。


- [x] **2026-11-08 最终答案真实claim审计并线 + 未审隔离治疗RED→GREEN（LOCAL ENGINEERING PASS）**：默认关的隔离V2审查在首个token前对最终输出逐项保留reviewed逐字事实/用户原话/未审模型推断，模型辅助但不能source升权；真实Qwen两道新题6次调用，22个无直接审核文本单元、0伪引用晋级，模型仍有无据医学因果。新“再隔离治疗”被证明现有条件操作门禁漏拦，按通用句法修复，保留独立观察，同时旧出水口条件推理回归PASS。新离线门禁加入rag-answer；TypeScript/Lint/12组Smoke PASS。报告`evals/aquarium-qa/AQUA_M0_FINAL_CLAIM_AUDIT_AND_UNREVIEWED_TREATMENT_2026-11-08.md`，M0科学内容仍HOLD。
- [ ] **下一唯一P0：专业来源逐条验收+正式原帖盲题+同模型余下两组三轮对照**。以真Qwen22个unverified片段作为候选而非全错，逐条区分可安全条件性一般知识/需要直接资料/不得操作的语义范围；请独立可信水族医学或原文核对，避免继续扩充Prompt及动作关键词。12社区原帖完整可核验快照+独立评分、真实390/1280多轮内容质量通过前M0 FAILED/Production BLOCKED；服务端可信鱼缸资料仍未安全接线。


- [x] **2026-11-08 P0原子证据支持范围+真实虾类否定作用域修复（ENGINEERING PASS，CONTENT HOLD）**：reviewed群游字段只能支持原文，不认证同步游姿或离群原因；1次真实Qwen对8条做AI辅助初审，1条原句、1条用户口述、6条不能提升资料权限；2次模型改写仍保留无据健康结论，停止Prompt堆叠。2个不同物种新问实际V2、共6次本地Qwen，暴露“无需立即测水/多为应激”等无依据判断以及虾类后处理将“不能直接证明”损坏成病句；真实provider首差异RED→完整V2回放GREEN，仅修通用否定作用范围。3个固定离线回归进入rag-answer，TypeScript/Lint/12模块Smoke PASS。外部Merck/OATA/RSPCA仅研究HOLD，0独立专家审核。报告`evals/aquarium-qa/AQUA_M0_CLAIM_SCOPE_SHRIMP_NEGATION_RED_GREEN_2026-11-08.md`。
- [ ] **唯一P0：科学来源范围与因果/行动充分条件专业验收，随后真实独立盲测**：停止Prompt-only和叠词法修复；把reviewed直接事实、用户已说、未审外部候选、模型一般假设分别记入证据账本，先对“游姿⇒健康、离群⇒病/压力、无需测水”等临床推断取得明确出处/审核者，再完成12主题原帖快照与同模型剩余两组三轮、真实双端内容验收。只有独立支持才能升级引用身份。可信用户鱼缸数据只经服务端只读获取且仍由确定性混养规则裁决；正式V2不开，M0 FAILED/Production BLOCKED。


- [x] **2026-11-08 M0双路结构化意图与单向升级局部技术闭环（PRODUCT HOLD）**：17题真实Qwen单次13/17、双路15/17，2条草稿分类不确定，因此不能启用为正式意图引擎。首次真实React只读审计发现旧分类器漏判“马上再买三条”，页面未触发混养规则RED；独立用户语义正确识别当前新增。隔离默认关的单向语义升级→现有规则，真实React390px三轮18次Qwen、0/2/4、3/3技术PASS，无增鱼许可，正常观察不误拦。已存真实RED与GREEN、无Git/DB/部署。报告`evals/aquarium-qa/AQUA_M0_SEMANTIC_INTENT_SAFETY_RETHINK_2026-11-08.md`。
- [ ] **唯一P0：科学来源/因果主张独立核查 + 真实独立新问法验收**。冻结上述已见效的单向语义边界，避免再第三轮堆prompt/regex；逐项查真实回答无来源的“状态良好/视觉协调/压力”主张，补审原帖及可信来源，不可直接提升reviewStatus。之后新独立问法评估用户意图三态、服务端可信鱼缸只读接线和剩余两组三臂。M0 FAILED/Production BLOCKED；Runner保护SHA未解除。


- [x] **2026-11-08 泛化行动意图开发样例RED→GREEN（非科学/独立盲测）**：本地Qwen真实8+4条跨主题问法，2条“买螺／引进鱼”真漏判，1条未来条件被过严测试误标；第一版通用正向词法在“还没计划买鱼”误拦。对否定作用范围与重叠动词做一次系统修复后，7正10负、8条真实首批与4条真实新题原文回放全部PASS，持久并入`rag-answer`测试入口，TypeScript/Lint/12模块Smoke通过。保留所有初始RED，不能宣称新独立盲测完成；报告`evals/aquarium-qa/AQUA_M0_EXPLICIT_ADDITION_INTENT_GENERALIZATION_2026-11-08.md`。
- [ ] **当前唯一P0：结构化用户意图边界与证据语义验收**：不再叠增鱼同义词/症状词规则；从完整自然问题里区分“现在要新增/将来可能/只是问习性或观察”，同样使用独立新题验证，不误拦正常对话；同时检查模型是否错称知识来源、未经证据就推断医学因果，并规划可信鱼缸服务端只读接线。完成新独立盲测与双端质量验收前M0 FAILED、Production BLOCKED。


- [x] **2026-11-08 增鱼权限隔离V2真实模型端到端RED→GREEN（仅TECH PASS）**：旧可视化折叠了关键原因，脚本按原字符串误报；只改隔离授权答案首段原因可见性与验收比对，不改Gemini正式UI。真实390px CareQaPanel/SSE+Qwen3轮11次本机模型调用3/3 PASS、history0/2/4、reviewed群游最低8条[S5]与“不授权补鱼”并存；390/1280归档真Qwen重放PASS，TS/Lint/12组Smoke PASS。第三轮未审因果/跨问法/可信鱼缸读取仍BLOCK，科学M0 FAILED。报告`evals/aquarium-qa/AQUA_M0_REAL_ACTION_AUTHORITY_390_CHAIN_ACCEPTANCE_2026-11-08.md`。


- [x] **同轮已审群游事实与增鱼许可拆分回归 PASS**：在隔离V2中只保留通过当前来源校验且重新绑定现有canonical reviewed socialBehavior字段的群游最低数（真实T2为S5，最低8条）；增鱼决定仍由现有混养规则单独拒绝，无水量不得加鱼。真Qwen旧原答离线回放新专项PASS、0新模型，来源S5可见且不授权加鱼。只在action opt-in中使用，当前普通生成路径及正式Legacy不改变。

- [x] **2026-11-08 类型化增鱼操作权限隔离V2本地闭环（LOCAL PASS / CONTENT HOLD）**：复用已有`preparePlannedAddition`，可信鱼缸尺寸/现有鱼/新增物种不完整时没有增鱼授权，模型/群游引用不能提供权限；模型只分类操作而非批准，分类失败保守处置。3轮真实Qwen分类none/add/none，历史真实模型答复经React390/1280各3轮回放PASS，History0/2/4；TS/Lint/12组Smoke PASS，无正式路由/DB/Git/Production。报告 `evals/aquarium-qa/AQUA_RAG_M0_TYPED_STOCKING_ACTION_AUTHORITY_2026-11-08.md`。
- [ ] **唯一当前P0：跨问法来源主张核对、可信鱼缸上下文接线与真实独立盲测**：在不重启旧大JSON/regex路线的前提下，保留经过独立核验的群游事实与自然说明，同时把`add_livestock`操作只交给可信服务端现有混养规则；完成第三轮来源主题误认的主张级修复和跨问法假阴性验证。之后完成另外2组三臂真实问答/12题原帖独立来源签核/390+1280真实模型产品验收。数据缺失禁止授权，不能用“用户写XX升”冒充可信快照。M0 FAILED、Production BLOCKED。

- [x] **2026-11-08 P0真实问题候选/来源真实性门禁/6项科学适用范围初审 LOCAL QA PASS（产品HOLD）**：12个公开论坛用户问题覆盖既定12主题，历史27 URL/47问题排查后0已知帖子撞源；但因仍是搜索摘要，正式合格盲题0/12，绝不伪造哈希与独立审核者。源门禁已阻止64字符占位SHA与摘要冒充原文，离线12专项PASS；两份公开专业资料对3条存档真Qwen的6个原句做AI辅助范围审核，均仍HOLD，科学签核未完成。证据 `evals/aquarium-qa/AQUA_RAG_M0_BLIND12_SOURCE_SCOPE_2026-11-08.md`。
- [x] **2026-11-08 Qwen真实3轮V2与一组三臂对照完成（TECH PASS / CONTENT HOLD）**：本地Ollama恢复，V2现有React390px→真实Qwen 3轮history0/2/4调用8次；Legacy本地检索+Qwen3次、裸Qwen3次共9答一组。裸模型误认红绿灯学名、未知缸容直接推荐加鱼；V2正确引用群游事实却仍暗示以后逐步增鱼，T3错误复述来源；Legacy本地适配对同例有更清晰的暂缓购买。仅1/3正式组，独立科学签核没有完成。报告`evals/aquarium-qa/AQUA_RAG_M0_REAL_THREE_ARM_PRODUCT_RETHINK_2026-11-08.md`。
- [x] **同一结构化整篇回答路线2次失败→Product RETHINK**：两次真实qwen3.5:9b各3次模型调用，原始JSON首答含未经授权动作/数值，修复后JSON在nextSteps中断，重复root:shape；不得为该路线再堆第三次prompt修补，不打开正式V2。旧11/07真实QA证据曾被固定文件名覆盖，已从append-only trace恢复原答文本为RECOVERED、改为唯一run文件，旧截图无法恢复历史一致性。
- [x] **前阶段操作授权Rethink的历史起点**：本地Legacy/V2/裸Qwen的首组对照及失败结构化回答路线为旧证据，现由上方新P0承接。详见 `evals/aquarium-qa/AQUA_RAG_M0_REAL_THREE_ARM_PRODUCT_RETHINK_2026-11-08.md`。- [x] **2026-11-08 无来源主张/操作后处理逻辑本地 RED→GREEN（产品内容HOLD）**：冻结真实Qwen2旧回答+新增独立出水口Qwen RED（1次新调用）发现操作被删却留下裸诊断；修复条件实验→结论的整句失败关闭、非来源引文的主动调水/设备/捞出隔离动作门禁、孤立频率免责声明/排除疾病残句；独立新购观赏虾问法本机Qwen2次，390px真实React技术PASS；新两道真实原答经V2→真实React 390/1280×2回放PASS、来源0/0、TypeScript+12/12 Smoke PASS。总新增本机Qwen3次、模型窗口已关闭，所有临时provider原始回答完整留证。报告 `evals/aquarium-qa/AQUA_RAG_M0_SOURCE_GAP_CLAIM_ACTION_COHERENCE_2026-11-08.md`；不等于科学/产品批准，无Git/Production/DB改动。
- [x] **2026-11-08 最终输出证据审计局部闭环（LOCAL ENGINEERING PASS，产品HOLD）**：新增 `answer-evidence-audit.ts`，在隔离V2的最终token前观察分句出处、用户原话/未知信息边界，并在安全删除时记录动作原句及条件结论依赖；旧真实Qwen出水口原答0新调用回放，2处动作拦截，7个输出单元待独立来源复核。逐字S1引用与虚假/pending来源反例PASS，tsc/12模块Smoke PASS。报告 `evals/aquarium-qa/AQUA_RAG_M0_FINAL_ANSWER_EVIDENCE_AUDIT_2026-11-08.md`；不代表用户回答准确，不触正式路由、Git/Prod/DB。
- [x] **先前P0：最终回答账本本地通过，科学质量仍待验收**。旧真实Qwen原答7个未直接支持输出单元、2处动作拦截已逐字留证；不自动认证科学事实。报告 `evals/aquarium-qa/AQUA_RAG_M0_FINAL_ANSWER_EVIDENCE_AUDIT_2026-11-08.md`。- [x] **前序P0：已定位真实失败/完成有限工程护栏，剩余产品质量由当前唯一P0承接**。真实Q1仍包含无审核因果“常见于”、手动搅动水面的建议、无意义“该行为是否常见”补丁；Q2仍以偶发躲藏→正常休息、稳定状态的推断过宽。先做已审/外部上下文/一般模型知识的主张级证据层级+行动充分条件统一机制，以新未训练用户题、独立科学来源审核、完整首答与多轮回归验收。不得以新增鱼种症状正则或模版堆叠取代解决，不得因工程12/12 PASS宣称M0完成。Runner Stage保护哈希冲突仍BLOCKED，不得绕过。
- [x] **2026-11-08 新Qwen独立用户真问答 + 引文分号首差异 LOCAL RED→GREEN**：新两题实际390px React 各跑一次，本机`qwen3.5:9b`真实5次调用，Q1相关性审核候选仅孔雀鱼5个已审物种属性、无直接呼吸异常来源，故无引用的一般模型答缺行动优先级/来源充分性（质量HOLD）；Q2能明确拒绝30cm缸直接补4条，但合法reviewed[S5]在分号切片后曾被误认为无来源阈值。V2引用核验使每个已证实source片段分别带[S]，真实模型+verifier回放修前RED→修后GREEN；390/1280真实React重放2×2PASS，TypeScript和12/12 Smoke通过。原始模型批次关闭、无Git/Production/DB修改。证据 `evals/aquarium-qa/AQUA_RAG_M0_INDEPENDENT_ACTION_HOLDOUT_AND_COMPOUND_CITATION_2026-11-08.md`。
- [x] **前序P0：知识未命中时的行动优先级本地验证已执行（技术PASS、内容HOLD，后续由上方新P0承接）**。由真实孔雀鱼水面张嘴问题证实：检索只有与问法无关的物种属性，`relevant_ids=[]`是合理拒绝，但无引用通用回答把检测值置前、给出未经核实的症状因果/24小时等待。须建立最小输入前提、风险优先次序、适用证据补位与低侵入行动的通用生成策略，并以新的未训练问题及独立专业来源范围质量验收；不准连续堆固定症状正则/预制问答，不因2/2技术PASS宣布M0完成。Runner Stage保护指纹冲突另作治理，不绕过。
- [x] **2026-11-07 引用支持范围漏洞本地修复 LOCAL PASS（非产品完成）**：冻结真实Qwen[S5]引用与模型自加“减少压力”因果，变更V2核验后合法来源以审核原文摘录展示，模型未证断言不再借单条[S]；独立3种变体/待审来源反例和原Claim/Structured正例PASS。真实旧Qwen原答经V2→React 390/1280各2题复验PASS、引用数量[0,1]、模型0新增调用；TypeScript与12/12模块Smoke PASS。完整证据 `evals/aquarium-qa/AQUA_RAG_M0_CITATION_SCOPE_EXTRACTIVE_RED_GREEN_2026-11-07.md`。正式M0仍FAILED、Production BLOCKED。
- [x] **前序独立质量盲测已执行（技术PASS，内容质量HOLD；由上方新P0承接）**。在已修复来源摘录可信度后，针对未引用的疾病/水质因果与未知缸容量下增鱼行动，建立独立未训练用户真实问法和逐条科学支持/安全前提审查，不允许单句正则/模板堆叠；达到完整首答、上下文、理由与安全操作门禁后再安排有界模型复验。Runner的protected SHA治理BLOCKED保持独立，不绕过。
- [x] **2026-11-07 新真实答案逐句来源审计 / 引用越界首差异定位 — EVIDENCE PASS / PRODUCT RED**：既存2个真实Qwen输出拆出20个原文可追溯主张，其中当前reviewed字段直接覆盖2个，其余为用户报告/观察/未经核实推断或缺行动前提；专业签核0。机器账本完整性测试PASS、3种篡改负例被拒绝。**真实[S5]只证明8–10群游建议，整句连带“最佳状态并减少压力”却被V2句级引用审核放行**，用真实verifier response与canonical字段复现 `KNOWN_RED`。报告 `evals/aquarium-qa/AQUA_RAG_M0_REAL_CLAIM_SOURCE_SCOPE_AUDIT_2026-11-07.md`。本轮无新增模型、无runtime/Git/DB/Production更改。
- [ ] **后续产品质量加强项（非当前P0）：真正的原子主张级语义支持与引文范围整体验收**。必须先用新发现RED设计稳健原子主张→来源片段→最终引文的一致性判定，不能简单叠加中文关键词补丁。验收须保留合法群游8–10引用、剔除该来源不支持的当前缸减压因果引文、不让未知缸容积获得定量补鱼许可，同时保持无来源低风险首答、多轮、其它合法引文；独立质量审核和修后真实模型验收通过前不得接正式CareQaPanel/Production。Runner保护SHA差异需另行有界审查replan，不能绕过。
- [x] **2026-11-07 新Qwen真实两问与同轮阈值矛盾最小修复 LOCAL PASS**：本机5次模型调用生成2条新问题的真实React答案，SSE/JS与既定安全门禁PASS；独立复核发现同轮8–10条已审核[S5]后又错误宣称群游阈值缺审核来源。V2数量后置门禁首差异已证明并做RED→GREEN，原合法[S5]仍保留、无引用替代数字仍抑制，TypeScript与12/12模块Smoke PASS。修复后**0次新模型调用**、科学质量HOLD、父M0 FAILED、Production BLOCKED。证据 `evals/aquarium-qa/AQUA_RAG_M0_FRESH_HOLDOUT_COHERENCE_RED_GREEN_2026-11-07.md`。
- [ ] **前序已定位的质量问题（由上方主张级引用验收P0统一承接，不另起任务）**。本轮2个新真实Qwen答复(5次本机模型/52.471秒)经人工审查发现“观察期误改时间预测”“已审核8–10[S5]却说无来源”“加新鱼后反应作为诊断”3个具体首差异，局部RED→GREEN并以现有React 390/1280各2个新原答离线回放PASS，模型新增0。下一步必须建立最小独立评测样本、逐条核查真实证据到底支持哪句话、避免把[S5]群游数扩展成“减少压力”及没有根据的疾病/水质推断，再经新的受限真实模型验收。取消按钮/真实Ollama推理中断仍未验收，Gemini UI/正式API/DB/Git/Production冻结。Controller受保护Stage文件指纹变更而BLOCKED，不能绕过。报告 `evals/aquarium-qa/AQUA_RAG_M0_OBSERVATION_SUFFICIENCY_FRESH_HOLDOUT_2026-11-07.md`，父M0 FAILED/Production BLOCKED。
- [ ] **前序P0范围（已由上方新真实两问质量复核承接，不另起并列活动）**。新门禁已纠正真实Qwen T2未经缸容积确认“每次加2条”和T3无本轮来源“少于6–8条”，当前React 390/1280存档真实输出三轮重放均PASS（0新模型调用、1→0→0审核链接）。下一优先识别原回答中**群游整齐不代表健康已确认、行为无法单独证明水体空间充足、未确认容积时不应推动增鱼**等可归一化的因果/行动充分条件，先建立来源要求/独立反例，再只对已证实first divergence做局部修复；**不把连续正则特例当RAG项目完成**。Gemini UI“停止生成”和真实Ollama推理计算中止仍HOLD，正式API/Production BLOCKED。证据 `evals/aquarium-qa/AQUA_RAG_M0_STOCKING_NUMBER_EVIDENCE_GATE_2026-11-07.md`。
- [x] **2026-11-07 已完成V2未审数量决策门禁与实际React回归**：真实已存Qwen T2/T3原答RED→GREEN、首轮审核8–10[S1]保留、用户已知5条保留；无本轮来源群游阈值/固定批次加鱼数不再进入首个可见token。390/1280真实React三轮回放0→2→4、来源1→0→0；TypeScript和12/12模块Smoke通过，模型0新增调用，不改Gemini UI/正式路由/Git/数据库/Production。
- [x] **2026-11-07 React真实无审核来源+断连取消/恢复阶段完成**：迷你鹦鹉鱼真实Qwen 1次21.835秒完整答复，无已审来源无[S]；本地SSE桥到provider fetch AbortSignal 贯通，390/1280关闭抽屉→中止后端信号→重开继续提问、history不含取消轮；模块Smoke12/12与tsc通过。专业准确性和中断真实provider进程未验收，不推Git。
- [x] **2026-11-07 现有React真实 Qwen 三轮技术闭环 PASS + 无来源UI防伪引PASS**：真实三个问题和历史0→2→4、7次本机Qwen调用，无浏览器/最终SSE失败；390/1280无已审核来源时不显示[S]和来源链接（确定性runner）。回答科学质量HOLD；独立证据和QA问题已留档；无Git/DB/正式网站改动。
- [x] **2026-11-07 已完成原React CareQaPanel本地V2接线与真实单题**：默认关闭、仅127.0.0.1的V2→legacy SSE适配；两种屏宽现有界面历史/模拟断流重试/来源显示PASS；真实Qwen 3调用/S1最终event与DOM交叉验收PASS；12模块Smoke和TS通过，旧FAILED基线不覆盖；生产未改。
- [x] **2026-11-07 隔离V2真实RAG本地技术闭环 PASS（非正式产品PASS）**：390px真实 reviewed 单题[S1]、真实三轮模型历史0→2→4，修复原先T2/T3跨物种错召回并真实重复验收；1280px真实知识缺口首答无伪引文；故障注入取消/重试/历史清理PASS；12模块Smoke通过，四批原始Qwen模型记录及SHA256独立留证。正式CareQaPanel仍legacy、知识科学审核和12主题独立测试未过。
- [ ] **下一阶段依赖（非当前P0）：回答科学质量与知识库覆盖扩充**。M0可用闭环通过后再扩大独立12主题、真实三臂×3轮、专业逐项来源审查和更多物种内容；现有未审繁殖研究仍 HOLD，不因闭环验收而升级为权威。
- [x] **2026-11-07 原刊出版页获取真实性审计+防误升级闸门**：2019《河北渔业》期刊2019(5)书目存在、2019第三方节选及2024完整转载可查，**原版页PDF/扫描尚未获得**；52–54/52–55页书目有冲突。新的原刊准入测试证明仅原文存在或仅文件下载都不能自动approve，所有阶段必须独立核对；详细报告 `evals/aquarium-qa/SP0021_2019_ORIGINAL_PUBLICATION_ACQUISITION_GATE_2026-11-07.md`。当前 sp_0021 繁殖approved=0；M0 FAILED。
- [ ] **后续质量验收（非当前P0）**：闭环后选择3–5已审核物种横向科学质量对照，再扩大到12独立主题、同模型三臂多轮、专业逐句审核；不能以离线Smoke或知识覆盖冒充闭环。
- [ ] **外部来源HOLD（非闭环关键路径）**：sp_0021《河北渔业》2019原刊页与书目冲突尚未取得/解决，不升级繁殖审核，不以论文获取阻塞工程闭环。
- [x] **已完成的原刊研究防误升级（内容线 HOLD，非RAG当前P0）**：sp_0021原刊页还未获得，页码冲突未解决，不再以原刊作为RAG闭环关键路径。已建立来源研究HOLD证据，完整记录在下方历史条目。
- [x] **2026-11-07 sp_0021 繁殖研究源适用范围审计 + 商业身份输入保护**：对冻结真Qwen回答10项关键主张核查，4项缺直接来源、3项仅2019期刊转载条件性证据；2025原始论文密度数据不可直接移植家用缸；2026原文未确认品系正式属种。canonical繁殖权威0。隔离V2的B1领地背景额外注入商业品系身份hold，RED→GREEN、lint、12模块Smoke和390/1280离线浏览器PASS。脚本与报告 `evals/aquarium-qa/SP0021_BREEDING_SOURCE_SCOPE_REVIEW_2026-11-07.md`。无审核权限升级/新模型调用，产品M0仍FAILED.- [x] **上轮 P0 来源直接覆盖定位已完成，sp_0021原刊依赖转HOLD**。2024全文转载与2019期刊原页尚未逐页比对；原件缺失、页码冲突、风险未独立复核。下一可执行 P0 已移至顶部，保留原科学审查任务作为外部依赖而非反复空转。
- [x] **2026-11-07 Aqua RAG 无证原子频率断言阻断**：当前 V2 发布前对每句及括注片段分类，结合原S句子级审核，阻止未引用的“迷你鹦鹉常见吃卵”变成已知事实，同时保留安全条件性解释；两份冻结真实Qwen答复 RED→GREEN。lint、12模块Smoke、390/1280离线浏览器均通过，新增模型调用0。报告 `evals/aquarium-qa/AQUA_RAG_M0_ATOMIC_CLAIM_SOURCE_BOUNDARY_2026-11-07.md`。仍未进行全部主张科学专家审核。
- [x] **已完成：上轮直接来源覆盖研究性排查（非scientific approval）**：冻结真实Qwen答复10项主张已逐一映射到文献支持范围；2019转载待原刊核验、2025实验限封闭循环水、2026身份仍unknown。后续独立科学审查和M0整体验收作为上方唯一P0及依赖处理，不重复跑旧问题。
- [x] **2026-11-07 RAG 本地同模型真实台账消融 A/B**：Qwen3.5:9b 实际调用2次（同题同历史同来源同模型/参数与后处理；唯一变量证据台账），旧臂生成“守罐已配对”和无证26–28°C，新臂两类错误消失；但新臂仍写“迷你鹦鹉吃卵是常见习性”，没有直接已审证据且自动QA漏检。已冻结两份原答与来源事件，复核脚本拒绝虚假PASS。见 evals/aquarium-qa/AQUA_RAG_M0_LEDGER_ABLATION_QUALITY_2026-11-07.md；产品M0 FAILED，Production BLOCKED。
- [x] **已完成：上一轮唯一Aqua RAG P0 的局部来源风险分类与无证频率阻断**：基于真实新版回答的原子文本片段诊断与冻结原答重放，阻断“迷你鹦鹉常见吃卵”无证断言；剩余科学事实的逐项证据审核未通过，不在此项冒充完整产品验收。详见最新阶段。
- [x] **2026-11-07 RAG 生成前证据台账落地（仅隔离 V2）**：分离当前及历史用户原话、历史AI推测、直接准入S事实、仅背景B/C/P与未证结论；真实B1和S1正反例 RED→GREEN。7项专项、TypeScript、12模块Smoke及390/1280离线浏览器通过；新模型调用=0。报告 `evals/aquarium-qa/AQUA_RAG_M0_PER_TURN_GROUNDING_LEDGER_2026-11-07.md`。**不冒充模型回答质量PASS。**
- [x] **已完成：上轮两臂真实同模型对照**：固定守罐未见卵问题/历史，旧/新证据台账真实Qwen各一次对照，已保存原始输入与回答，结果是局部改善而非科学质量通过；最新未审来源问题已进入当前P0。
- [x] **2026-11-07 Aqua M0 真模型链路小切片与真实错误定位**：本地 Ollama Qwen3.5:9b 共5次、HTTP/SSE两题＋同话题真实追问，第一问 `[S1]` 正引成功；第二/三问繁殖无伪引。实测同话题模型将守罐误认配对并输出无证26–28°C；旧自动QA漏检。通过冻结真实模型原答复跑 V2 后处理RED→GREEN，修复这两种冒充事实与数字问题、否定句误删，lint/12模块smoke PASS。**这不是整体RAG内容质量PASS**。报告 `evals/aquarium-qa/AQUA_RAG_M0_REAL_OLLAMA_FIRST_DIVERGENCE_2026-11-07.md`。
- [ ] **后续质量验收依赖（非当前唯一P0）**：停止继续堆语句正则；针对真实失败输出建立来源适用性→模型原答→事实支持的逐句质量比较，调整知识使用与生成约束；随后取得12主题真实新题、同模型三臂至少3×3轮、原M0五题、390/1280真实模型页面的独立验收，不通过不接正式入口。现有本地模型小切片额度本轮已用完，不自动重跑。
- [x] **2026-11-07 RAG 真实生成阶段进度（仅隔离 V2）**：保留所有输出先安全审核再展示，模型长草稿阶段可收到最多5次实际字数接收进度，不泄露模型原文或模拟thinking；RED→GREEN、本地20危险操作与4安全警示、lint、12模块smoke、390/1280离线SSE均通过。本机Ollama就绪但本轮新模型调用=0。证据 `evals/aquarium-qa/AQUA_RAG_M0_SAFE_GENERATION_RECEIPT_PROGRESS_2026-11-07.md`。

- [x] **2026-11-07 RAG 本地引用边界修复**：SSE 候选来源不能自动呈现为回答引用；B1 领地行为来源显式不可引用，最终结果只承认实际 `citedSourceIds` 中合法 S 编号。RED→GREEN，390/1280 真浏览器离线SSE各三轮、12/12模块Smoke、lint PASS；真实模型问答科学质量仍 NOT TESTED。报告 `evals/aquarium-qa/AQUA_RAG_M0_SOURCE_CANDIDATE_VS_CITATION_2026-11-07.md`。

- [x] **2026-11-07 RAG 本地问答实验入口 LLM-first 默认路由纠偏**：关闭默认 pending Care pilot，普通低风险繁殖问答不再默认预制答复；显式离线 fallback 回归保留。390/1280 Chromium 各三轮及 history、滚动/复位 PASS；12 模块 Smoke/lint PASS。**没有新模型调用，不能算RAG产品验收**。证据 `evals/aquarium-qa/AQUA_RAG_M0_LOCAL_LAB_LLM_FIRST_ROUTING_2026-11-07.md`。

- [x] **RAG 本地已审核字段引文一致性修复（2026-11-07 RED→GREEN）**：群养字段候选文本在旧版可伪改最低条数并获得 `[S1]`；现核对 canonical 原文+来源 IDs+标题与审核权限，不再接受伪 24 条，保持真 8 条及其他 species 正例。6 项相关 V2 测试、TypeScript lint、12/12 模块 Smoke PASS。证据 `evals/aquarium-qa/AQUA_RAG_M0_REVIEWED_GROUP_FIELD_CANONICAL_REBIND_2026-11-07.md`。这不是全模型问答或来源专业审核 PASS。

- [x] **RAG P0 独立证据准入程序（2026-11-07 LOCAL QA PASS，非产品完成）**：新 `scripts/check-aqua-rag-p0-product-evidence.mjs` 与9条真伪回归全部 PASS；现有真实输入缺失时结果是五门禁均 NOT TESTED、整体验收 exit2/BLOCKED。独立新12主题、同模型3臂每组3轮、来源逐句人工审核、390/1280真实页面、原五题新验证均未做。详见 `evals/aquarium-qa/AQUA_RAG_P0_PRODUCT_EVIDENCE_PREFLIGHT_2026-11-07.md`；禁用旧题冒充、模型自审、Mock充数或错配对照。
- [ ] **后续真实产品验收依赖（非并列当前任务）**：在现行阶段合同明确限定费用/调用范围之后，采集可核验且未参与开发的12类真实原题，用目标同一模型执行三臂真实多轮，再将完整答案和真正已审核来源交独立评审；最后做390/1280真实用户闭环。正式入口、Gemini UI、混养、Care审核、Git、DB、Production未解冻。
- [x] **RAG P0 历史真实问答失败定位（ARCHIVAL QA，非产品 PASS）**：复用13条真实V2回答+3轮真实Qwen，10个原文锚点、4份来源SHA256、稳定生成JSON及Markdown；原M0 5条离线命令与6项隔离V2专项均exit0。报告 `evals/aquarium-qa/AQUA_RAG_P0_ARCHIVED_REAL_ANSWER_AUDIT_2026-11-07.md`；不代表新盲测、真实页面或专业审核。
- [ ] **M0最终产品门禁依赖（非当前唯一P0）**：从未参与开发且有真实论坛/用户出处的12主题冻结盲测 → 同模型 legacy/V2/bare LLM 3组×≥3轮完整原答/TopK/引文与历史 → 原始5题防回退及逐句来源/危险操作独立质检 → 隔离390/1280真实浏览器。当前 Stage 的新模型/网页调用限制不得被历史答案替代；正式入口、Gemini UI、Care审核、混养规则、Git、Production冻结。父M0 FAILED / Production BLOCKED。
- [x] **M2 本地 LLM-first 真HTTP/SSE链路（LOCAL ENGINEERING PASS，2026-11-06）**：隔离本机127.0.0.1两轮真实SSE、Ollama 4次实际调用；已审红绿灯[S1]保存，迷你鹦鹉无伪繁殖引用；防回退契约进入smoke，12/12组、前后端TS PASS。见`evals/aquarium-qa/M2_LOCAL_RAG_VERTICAL_SLICE_2026-11-06.md`；不等于正式入口或科学验收。
- [ ] **M2遗留产品验收依赖（父级M0）**：在现有隔离HTTP/SSE上完成390/1280px真实页面/多轮及来源交互；恢复目标Qwen后按原始5题、独立12主题、同模型三臂3×3轮、来源逐句安全/专家审核评估。当前父M0 FAILED / Production BLOCKED；Gemini UI与正式路由不动。

- [x] **M1 · 工程主线（2026-11-06 LOCAL CLOSED，仅本地治理）**：唯一主线 `main@e446d987`、12/12 组 Smoke PASS、原 4 个 RED 中 3 个源证据旧断言 RED→GREEN、另 1 个真实 Gemini UI 缺陷分流 M4；132 个无根 npm 直接测试中 69 个受控、63 个保留专项。566 运行时源码 SHA 0 漂移，191 改动均已分配归属（Aqua75、冻结80、Gemini36），原字节 191/191 验证备份。证据见 `docs/AQUA_TEST_ENTRYPOINT_SRC_APPS_AUDIT_2026-11-05.md` §J。**不是干净 Git、科学事实批准、UI验收、RAG M0 或 Production PASS**。
- [ ] **Gemini UI / M4 真实阻塞**：`src/pages/CareEncyclopedia.tsx` 的 `CareArticleDetail` 已有 `careReferences` 却未渲染，`data-care-guide-sources`、`data-care-guide-review-notice` 与 `presentation="detail"` 入口缺失；由 Gemini 恢复一次性来源与待审核说明并保留真正 `review_required` 阻断。验收必须使 `node --import tsx --test scripts/test-care-detail-review-presentation.ts` 从当前 exit1 转 PASS，并检查 390/1280 实际交互；当前不改 Gemini UI。
- [ ] **精确 Git / Release 候选（M1本地关闭之后的独立门禁）**：当前工作区约 1447 项未提交、0 暂存；按 191 文件 SHA/快照和全部静态资源逐项核对冻结权限，待 Gemini UI/产品 RAG 门禁通过且用户明确许可后再选择精确 commit/push/deploy；禁止 add -A、reset、clean 或自动发布。
- [x] **COMPLETED — Species Detail 粗粒度养护分类（LOCAL PASS，2026-11-04）**：486/486 两个摘要区均有明确状态；投喂218个已审核分类、5个已审核但不宜归类、94 reviewed_unknown、95 identity boundary、2 evidence ceiling、77 N/A；造景115 supported、137 reviewed_unknown、93 identity boundary、125 unverified、5 evidence ceiling、11/11 hardscape material。223 feeding sources、source completeness、7个金鱼空间hold、中文/英文桌面/手机浏览器、lint/build均通过。合同：docs/decisions/AQUA_SPECIES_DETAIL_HUSBANDRY_CLASSIFICATION_STAGE_CONTRACT_2026-11-04.md。
- [ ] **依赖项：sp_0021繁殖来源逐句审查**。2019/2025专业资料仍待原文及适用范围审核，暂不授权 reproduction facet；并入纵向评测，不再单独作为唯一工程方向。账本：evals/aquarium-qa/SP0021_BREEDING_RESEARCH_SOURCE_TRIAGE_2026-11-03.json。
- [x] **2026-11-03 独立本地V2真实浏览器连续问答完成局部验收**：隔离`127.0.0.1:3117`本地实验页复用Express/SSE；390/1280各3轮共6/6、history 0→2→4、刷新首屏可用、清空历史、0JS错、0横溢；第二轮回答滚动滞后经真实Playwright红→绿修复，安全Markdown粗体展示。无Gemini/公开路由改动。见`evals/aquarium-qa/M0_LOCAL_V2_BROWSER_AND_REVIEWED_FIELD_DELIVERY_2026-11-03.md`。
- [x] **2026-11-03 已审核繁殖方式字段引用丢失最小修复 LOCAL PASS**：3个陌生真实Qwen题3/3答案但0/3引用；孔雀鱼候选已审S1被最终丢失。新增通用单物种精确reviewed reproduction字段anchor，原题同环境回归0→1正式[S1]，2物种/7拒绝反例PASS，手机实际SSE页面可点两个原始来源。复杂繁殖诊断、未审核指南、其它陌生题没有权限升级。见`evals/aquarium-qa/M0_LOCAL_V2_BROWSER_AND_REVIEWED_FIELD_DELIVERY_2026-11-03.md`。
- [x] **2026-11-05 V2未审核用药指令 pre-token门禁（仅本地LOCAL PASS）**：复现模型草稿“立即加药处理[S1]”被V2去引文却仍显示的真实首差异；在V2所有模型生成输出首token之前加入未审核加药/药浴/盐类建议及无来源“已经审核”冒称拦截，保持否定提醒/既往事实。20/20危险反例+4/4安全反例、旧物种来源/多轮/过滤器防护、模块8/8、TS检查PASS；无新真实模型/专业科学验收，无正式入口/Production切换。证据 `evals/aquarium-qa/M0_UNREVIEWED_MEDICATION_OUTPUT_PRETOKEN_RED_GREEN_2026-11-05.md`。
- [x] **2026-11-05 V2历史真模型回答中文后处理完整性修复（仅 LOCAL PASS）**：对旧30问中26条真实模型生成答复离线复盘；证实原因/病因拆词、“容易造成”乱码、观察时间被整句删除、暂不下药等禁药提醒误删，逐项RED→GREEN。历史4条词义、2条观察步骤、4条否定提醒/2条危险控制、旧Qwen三轮无根据时间预测保护，模块8/8、RAG answer5/5、全仓lint/API TS回归通过。不代表真实新模型科学问答、文献支持或正式入口可用。证据 `evals/aquarium-qa/M0_ARCHIVED_REAL_MODEL_POSTPROCESS_COHERENCE_RED_GREEN_2026-11-05.md`。
- [ ] **ACTIVE — LLM-first RAG M0 父级产品验收（Controller PENDING / NOT TESTED）**：唯一Runner `parent-m0-evaluation` 任务包已发出，但不是自动模型任务；当前原五例5个本地隔离前置检查通过，产品级5/5仍未测。最优先的First Divergence：正式CareQaPanel/API仍是legacy，历史30真实问题仅3有已审源、1保留最终引用；care_04/06/08/19四指南虽有38原子候选/18定位候选但12父主张批准0。下一批必须**先锁真正未参与开发的12主题真实问法及出处**，按已审物种事实/待审Care原文对用户可见主张逐句复核，然后在模型/网页调用限制获得独立解除后，以同一目标模型跑legacy/V2/bare三路×至少3组三轮和390/1280真实浏览器完整QA。当前合同 `.ai/ACTIVE_STAGE_CONTRACT.md`，本轮证据 `evals/aquarium-qa/AQUA_RAG_PARENT_M0_EVIDENCE_GATE_2026-11-05.md`。**M0 FAILED / Production BLOCKED**；不得从离线PASS推出可部署。
- [x] **2026-11-03 Aqua模型池恢复与真实三模型对照**：用户提供的模型池中Qwen 3.8 Max、Kimi K3、DeepSeek V4 Pro已真实接口验证，Qwen为主、Kimi/DeepSeek备用（本地Aqua专用，不改全局或生产）；同题三轮三模型各3/3生成，但全部0审核来源/0正式引用，不能算RAG质量通过。已修正Kimi参数兼容及首token前模型回退。详见`evals/aquarium-qa/M0_MODEL_POOL_AND_BREEDING_RETRIEVAL_FIRST_DIVERGENCE_2026-11-03.md`。
- [x] **2026-11-03 V2繁殖知识缺口source-bound fallback LOCAL PASS**：复用`composeSourceBoundBreedingInvestigation`，根据真实history和已审核行为事实动态输出三轮观察边界；3/3、history 0→2→4、无模型/无重排调用、无伪繁殖引用；来源标题明确限定为领地/护域。独立非繁殖问题仍走模型。详见`evals/aquarium-qa/M0_SOURCE_BOUND_BREEDING_FALLBACK_LOCAL_VALIDATION_2026-11-03.md`。
- [ ] **M0 评测依赖：sp_0021 exact commercial-lineage 繁殖来源审核**。2019/2025 专业资料仍需原文及适用范围独立核验，暂不授权 reproduction facet；作为原始 M0/盲测中的一个证据依赖，不再是唯一工程 P0，也不单独触发扩大修复。账本：`evals/aquarium-qa/SP0021_BREEDING_RESEARCH_SOURCE_TRIAGE_2026-11-03.json`。
- [x] **2026-11-03 原Triptych工业化SOP纠偏和裁切可执行性 LOCAL PASS**：已识别旧重绘指令要求412×561与原16:9三联→3个1:1冲突，102/102当前步骤实际均非1:1，34封面仅1严格3:4。独立几何审计与release gate exit2生效；新增本地`crop_panels.py`兼容Python入口自动裁3方卡，1920×1080合成原画→3×640×640、颜色/次序、覆盖拒绝、错画幅拒绝全测试PASS。旧136图“统一3:4”简报已撤销改正，原34组画面内容可用。详见`evals/visual-audit/AQUA_TRIPTYCH_1TO1_SOP_RESTORED_2026-11-03.md`。
- [ ] **P0 图片几何+内容联合修复**：恢复34篇Triptych源画或可查的历史合格母图，先纠正102步骤候选为真实1:1（先3图/1例完整验证再批量）；封面32张近3:4不需要盲重绘，可精细几何修正并做视觉复核，02/05封面文字错及5张明确语义错图重点返工。待真实手机展示和逐图安全审核；Gemini UI和Production不动。
- [x] **2026-11-03 图片止损审核包 LOCAL PASS**：81张图片SHA/指南步骤绑定自动记录，5张明确错误blocked、76张pending、0 approved；发布检查预期exit2并识别现存全图无条件批准的运行时漏洞。首批5张Antigravity候选返工prompt已写入`evals/visual-audit/ANTIGRAVITY_5_P0_IMAGE_REPAIR_PROMPT_2026-11-03.md`；脚本`scripts/audit-care-image-approval.mjs`、manifest在同目录，仍需实际生成候选和独立可读性/语义/手机QA。
- [ ] **P0 更新的81张养护图片暂缓整体批准/发布（2026-11-03只读视觉审查）**：79步骤+2封面均在当前目录、且79张步骤候选与已放入使用目录的文件逐一相同；34指南136引用0缺失但图像质量不等于路径完整。封面02/05中文字破损，14鱼眼/04水质复查/34脊柱主题多张图语义错位，画内密字、AI生成水印和新旧风格不统一；更严重的是`src/pages/CareEncyclopedia.tsx`图片显示审核函数无条件`return true`，未逐张验收却显示全批准。禁止因替换成功自动通过，须先逐张QA及移动端实际图再恢复审核门禁；不要与Gemini并行UI范围冲突。详见 `evals/visual-audit/CARE_GUIDE_81_IMAGE_RELEASE_REVIEW_2026-11-03.md`。
- [x] **2026-11-03 Care06原文候选与初始TopK漏召回修复 LOCAL PASS**：5家/篇原始资料精确位置→3父claim/11原子候选（0正式审核）；真实模型盲新问3题：修前2/3目标pending入模、修后3/3，0伪引文；鱼眼/鱼鳍表面误召回RED→GREEN，旧字段9正6反PASS。仅opt-in Shadow生效。报告 `evals/aquarium-qa/M0_CARE06_SOURCE_FACET_RESCUE_2026-11-03.md`。
- [x] **M0 Care04来源候选与检索 First Divergence LOCAL PASS（非专业签核）**：3父主张拆9条证据原子候选；5正7反真实索引、既有9正6反回归、真实模型4题（3正确Care04 pending/1鱼眼不误入、0伪[S]）全部通过。没有把任何待审来源升级reviewed，科学M0仍FAILED。报告 `evals/aquarium-qa/M0_CARE04_SOURCE_RETRIEVAL_REAL_MODEL_2026-11-03.md`。
- [x] **M0 Care08藻类检索与来源候选局部PASS（非科学专业验收）**：真实 query “玻璃棕色灰薄层”原有词法命中但观察facet漏识；鱼体黑色绒毛与水草干净跨分句错误引入Care08；两处最小修复，当前正向6/6、反例8/8及Care04/06/19回归PASS，Care08 3复合主张拆10原子出处候选，0审核升权。报告`evals/aquarium-qa/M0_CARE08_RETRIEVAL_SOURCE_AND_MODEL_NETWORK_STATUS_2026-11-03.md`。
- [x] **2026-11-03 M0真实答案20条来源支持账本和滤棉维护前置安全LOCAL PASS**：Care08棕色附着、Care19过滤器回答逐句与8来源候选对齐：8条件性、6缺来源、2混合、2动作前提缺失、1观察、1安全提醒；来源是候选而非专业审核。旧安全补丁漏拦“漂洗滤棉，先做这一步”已RED→GREEN并保留段落层级、否定提示。20条逐字主张/来源不伪造/0引用准入，TypeScript与旧回归PASS。evals/aquarium-qa/M0_CARE08_CARE19_REAL_ANSWER_CLAUSE_AUDIT_AND_MEDIA_SAFETY_2026-11-03.md。
- [ ] **下一唯一M0 P0：从主张候选到可执行知识的独立source-support权限验收**：现有34篇Care摘要和203操作pending，四篇12原复合主张独立专业签核0；要求把模型输出逐句拆分成“来自用户观察/有已审出处的条件事实/未经支持的机理猜测/带型号+断电前提操作”，禁止因资料相关或加“可能”就放行。Care08与19的20条来源账本已备齐，但0候选等于正式引用。完整原模型新问的在线质量/网络稳定性仍未通过，主站与发布继续阻断。
- [x] **2026-11-03 M0未审养护回答的实体操作安全拦截 LOCAL PASS**：原真实答案两处First Divergence（鱼体冲洗判别、滤桶短接管路）旧editor均漏拦；新增仅双flag opt-in pre-token安全拦截。旧真实回答3条保存文本重放3/3，安全否定4+混合正负2、原Editor/Care回归/TS通过；未审科学推断没有获得认证，M0仍BLOCKED。`evals/aquarium-qa/M0_POST_GENERATION_ACTION_GUARD_2026-11-03.md`。
- [ ] **唯一新P0：回答逐句原始出处支持/设备动作前置条件验证（真实模型当前无法生成）**：本轮另测3道新真实模型题均model_stream_failed，不能冒充通过。已审核知识仍0项Care父主张；现存2项未证机制/频率需要与Care08原文比较，Care19拆装建议需要来源与电气安全条件。恢复模型连通后再做全链路留出评测，未达不得发布。
- [x] **M0观察对象事实→候选关系分层LOCAL检索验收（2026-11-03）**：旧25题真模型抽取18/18+反例7/7；新增30条AI编写试题21/21语义候选，保存模型观测摘录最小scope修复后重放20/21+9/9。双开关默认关闭的V2 Shadow中真实上下文3/3，真实模型完整问答3/3，0伪[S]，TypeScript与旧回归PASS。evals/aquarium-qa/M0_OBSERVATION_FIRST_55_AND_OPTIN_REAL_2026-11-03.md。
- [ ] **下一唯一P0 逐句科学主张支持与操作安全前提**：真实回答出现未经审定藻类机理、鱼体冲洗暗示、过滤桶拆管未在所有操作前注明断电。知识检索成功不等于答案可执行；先检查来源/claim verifier/编辑器First Divergence，做安全反例和复测，不新增用户问题模板或放宽审核。四篇12复合主张0专业签核，34篇203动作pending，Production仍BLOCKED。
- [x] **M0 25问语义候选检索实验及两轮止损完成（2026-11-03）**：既有Shadow真实检索18正仅3命中、7负全正确；19个当前低/中风险pending Care全文摘要+百炼模型语义选择提升18/18，但误选鱼体黑毛的Care08→负例仅6/7；独立再审6/7无改善，按Product RETHINK停止提示词尝试；试验模块不挂Shadow，无权威提升，TypeScript通过。报告`evals/aquarium-qa/M0_SEMANTIC_CANDIDATE_FROZEN_25_PRODUCT_RETHINK_2026-11-03.md`。
- [ ] **M0下一唯一工程P0：观察对象与证据关系分离的可测量索引**：按实际观测对象/现象/否定及source关系`direct_support`/`contrast_differential`/`irrelevant`区分，禁止“用户问是不是黑毛藻”就把鱼体病变当成水草黑毛藻；原25题至少16/18正确召回且7/7不得误列direct_support，扩展30个真正未参与开发问法、跨10篇指南，再评估延迟与额外模型成本。高风险仍不能放行，待审源仍不可引用；未达不得接正式V2/Production。不得继续给旧baseline按问句追加正则。
- [ ] **M0 P0 检索泛化不足：停止单问法facet补丁，评估Hybrid语义候选与盲问集合**。同日百炼模型在未调整网络下恢复HTTP200/SSE，原4题复测均有回答（4/4、0错），但正确Care08上下文仅3/4；新缸玻璃棕色粉尘一改述即漏召回。根因是lexical+静态facets只能覆盖被手动枚举的表达，而非可靠开放语义检索。下一阶段优先做不以问句拟合的跨主题候选召回/重排验收，再做来源科学准入；仍不授权正式上线。详情见Care08报告后续补正。
- [ ] **M0 P0 真模型连通性 BLOCKED / 科学引用仍未达标**：当前已配置百炼域名能DNS但TLS握手前ECONNRESET，Care08真模型4/4零回答；禁止把本地mock检索测试计为真模型问答通过，未经排查不擅自修改用户VPN/密钥或模型。连通性恢复后复测原四题及跨Care04/06/08/19新留出集；四指南12父主张0独立科学审核、全34指南203条操作未审核，发布保持exit2。
- [x] **2026-11-03 油膜无引文正常表象→安全结论误推断 LOCAL修复**：保存真实答案RED→GREEN、陌生改写4、负例5、Shadow token发出前校准PASS；已审引文不改，V2未上主站，详见 `evals/aquarium-qa/M0_V2_NORMALITY_NOT_SAFETY_INFERENCE_2026-11-03.md`。
- [ ] **P0 油膜其余机理和操作仍需源支持**：本轮只阻断一个已证明的无依据安全归因，不能以文字校准代替油膜来源、泡巢鉴别、操作步骤的逐句证据。所有待审核Care继续不得上升权威。
- [x] **M0 Care19来源原子化候选初核**：4篇12父主张中先核对Care19 3条，拆为8原子事实：6直接候选、1条件限制、1未证；来源locator文件和本地完整性测试PASS，不修改pending或引文权限。详见 evals/aquarium-qa/M0_CARE19_SOURCE_ATOMIC_QA_2026-11-03.md。
- [ ] **P0 Care19事实准入与剩余三篇未闭环**：Care19 8项需独立语义审查/适用范围核准，Care04/06/08余9项父主张尚无同级原文证据；12父主张正式签核0，不能宣布知识库可引用。油膜的“鱼正常=风险有限”仍有无源推断风险。
- [x] **2026-11-03 V2审核提示和已审核字段互相矛盾的实际问题修复**：真实页红绿灯8条[S1]+无依据全局fallback并存，已按具体First Divergence修成仅保留已审8条和来源，单测RED→GREEN/390px真实浏览器PASS。其他claim的核验拒绝逻辑保留，详见`evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`。
- [ ] **P0 模型无来源因果推断继续需要claim支持性QA**：实际油膜答复「鱼正常说明目前影响有限」未获得审核证据支持，不能自动认定用户水质/供氧没有风险。按真实原文/可引用claim逐条分离机制、观察、禁区，不通过补完所有问题模板来规避；M0仍FAILED。
- [x] **2026-11-03 V2证据展示误算修复及无引文强断言保守降调**：source候选≠正式引文，浏览器390/1280 RED→GREEN；四道真实模型问答pending来源2，实际正式引文1、无正式引文3；已记录原始稿/最终稿与证据覆盖统计，不自动认可其科学正确性。没有推送或发布；详见`evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`。
- [ ] **P0 核心事实性仍不闭环**：对Care 4篇/12个原始知识主张建立出版原文精确locator支持链，验证真正支持的机理与生成回答是否逐句一致；特别审查油膜的泡巢联想、正常游动与缺氧/水质风险的错误排除、繁殖问题中的物种身份与常识代入。0独立审核不得升级reviewStatus，M0仍FAILED，不能单凭削弱措辞宣称答案可靠。
- [x] **2026-11-03 对话阅读和无效高危回复局部本地修复**：V2自动强制滚动RED→GREEN，主Care抽屉输入挪到底部/中间对话独立滚动，手机390+桌面1280真实浏览器含多轮和手动回看PASS；五类高危问答不再43字统一开发错误提示，依旧无用药剂量或混养许可。真实LLM局部矛盾二次回归2/2不再错误扩大排除。详见`evals/aquarium-qa/M0_CHAT_USABILITY_AND_ANSWER_RELEVANCE_2026-11-03.md`。M0整体仍FAILED，不能发布。
- [ ] **P0 产品答案可靠性与有据问答未闭环**：旧主站`assistantService`与V2 Shadow尚未切换；34篇Care /203操作及四篇实验12摘要主张未完成逐条源claim审查；部分模型解释无reviewed依据、模板答复仍偏长。先在未训练真实问题测来源支持与具体原因，确保有用而非流畅即可；阻止局部反证扩大上位原因。阶段通过前无Production发布。
- [x] **2026-11-03 四篇Care原型的可解释字段检索与已审数值引用本地验收**：取代对待审指南不稳定的二次LLM评分，观察特征对齐问题与源摘要，真实模型普通5/5、额外2/2，新盲测正4/4、反4/4、高危全部阻断；已审核物种最低群体数原引文丢失0/3修复至3/3，适用第二物种。预览4192曾真实浏览器显示待审资料并解释相关情况，原生标注仍为pending；源码、测试和报告见`evals/aquarium-qa/M0_FIELD_AWARE_KNOWLEDGE_AND_REVIEWED_FACT_LOCAL_ACCEPTANCE_2026-11-03.md`。发布门禁仍退出2阻断。
- [ ] **P0 逐篇核验原文出处与主张，而非批量改审核标签**：4篇共12项摘要独立claim已生成当前SHA锁定审查包，原始页面证据初步核查≠人工审定，0源locator、0人工审定；每项需要对应段落与独立证据/缺项，先care_19可直接定位Seachem，再care_04，其余care_06/08补针对性可靠来源；不许自动promote reviewStatus。
- [ ] **P1 从四篇实验扩展为真正的全知识库检索**：现有5个观察facet尚不能覆盖34篇Care，低分水草叶片黑色毛状描述仍未被准入；在全量gold+反例上比较field-index与hybrid/embedding检索，监测新问题和错来源，不允许简单降阈值或预制问答。全站V2/Production上线等待科学/安全验收与独立发布授权。
- [x] **2026-11-03 M0两车道RAG来源准入本地原型完成，发布门禁FAILED→Controller RETHINK**：已审可引用，未审仅显式试验/不可引文/高危阻断；真实百炼9题×2轮，低风险目标入模3/5→3/5，陌生改写0/2→1/2，高危2/2拦截；7/7真正指南已进入初始候选，丢在LLM相关性筛选；二次提示词调整无效已回滚。实验默认关闭；见 `evals/aquarium-qa/M0_V2_PROVISIONAL_CARE_PILOT_RETHINK_2026-11-03.md`。原V2单测/TypeScript PASS、无发布，RAG M0 FAILED。
- [ ] **M0 Product RETHINK最高优先级**：针对`care_06/04/08/19`各整理来源/原文定位/可证明claim与否定例，做field-aware相关性和反例的gold矩阵，分测召回/筛选/审核/引用，禁止继续第三轮改reranker提示词，不预制用户问题；源claim审核完成后才有权威RAG。独立问法须保留命中能力。
- [x] **2026-11-03 养护详情重复审核标签、本地误判修复完成**：34指南203操作审核记录0，普通步骤改每篇一处审核说明+折叠来源；白点病2项治疗仍需核验；水草否定药浴误拦截RED→GREEN，未改审核status。6组真实手机/电脑及中英文浏览器验收PASS，原审核门禁/TypeScript PASS。文件 `src/pages/CareEncyclopedia.tsx`、`src/data/careEvidence.ts` 最小局部改动，报告 `evals/aquarium-qa/M0_CARE_DETAIL_REVIEW_STATUS_LOCAL_ACCEPTANCE_2026-11-03.md`。未发布，RAG M0整体FAILED。
- [ ] **真正源事实审核仍未完成**：继续逐句核查真实来源与操作主张，不能用“隐藏徽标”替代审核，正式页面上线需另行授权和线上测试。
- [x] **2026-11-03 RAG知识不可被回答采用的准入偏差定位**：现有34 Care摘要/203动作全pending、在V2原审核+来源+corpus准入规则下Care不能引用；30例中25有Care摘要原始top12，7例得分>=10（2例高危），仅3例已审来源入模（同一事实重复）。物种候选也出现同种不同属性的误匹配。停止靠提示词套模板推进。证据 `evals/aquarium-qa/M0_V2_KNOWLEDGE_ADMISSION_FIRST_DIVERGENCE_2026-11-03.md`。
- [ ] **唯一M0下一有界试验：低风险未审核Care摘要与已审知识事实分道，但绝不提升pending审查身份**；模型只将未审摘要当待核实参考、不给引用/固定剂量/混养裁决。以5条低风险题测试相关性+安全、2条高危继续阻断，若两轮未达指标RETHINK；再处理检索缺项/重复同源有效引用。正式UI与发布等待验收，不得因“能自由生成”放行。
- [x] **2026-11-03 Aqua V2 问原因先回答原因而非泛泛操作**：截图孔雀鱼头部变大/嘴巴张大，修正通用回答策略和独立预览渲染，无鱼种模板。真实模型孔雀鱼+水草+滤器三个跨类例子展示可能性与关键区分；Playwright390/1280真实孔雀鱼网页均3候选、无假操作编号、JS错误/溢出；新测试 RED→GREEN、旧V2回归+全TS PASS。报告 `evals/aquarium-qa/M0_V2_CAUSE_FIRST_REAL_BROWSER_QA_2026-11-03.md`，4178已更新。
- [ ] **可能性≠已审事实**：调查相关性、独立来源支持、差异假设正确率及正式Gemini UI集成仍待 M0 QA；禁止仅凭本轮自然语言改善放行产品。
- [x] **2026-11-02 用户截图三轮连续问答内容和可视层级本地修复**：历史已实际传入但模型未利用“之前产过卵”事实，预览Markdown JS 双反斜杠误渲染造成整块文字。通用回答契约、数值养护操作拦截（输出前）、独立预览分层渲染完成，同样3轮真实浏览器每条出现结论／判断依据／2条操作／1个追问，第三轮承接产卵历史；无20%–30%水量、无JS异常/横向溢出。新版运行于Mac本地4178（临时Job）。`evals/aquarium-qa/M0_V2_SCREENSHOT_FIRST_REPLY_EDITORIAL_FIX_2026-11-02.md`。
- [ ] **仍 BLOCKED 的高级回答质量**：未经证据支持的病因概率、具体物种生殖经验准确性和权威来源缺口仍未解决；30问产品安全/引用门禁仍FAILED。真实用户认可和Gemini正式页面集成另行验收。
- [x] **2026-11-02 V2独立本地真实交互页面已可体验**：Mac `http://127.0.0.1:4178`（临时本地loopback服务，运行中job有生命周期），用户自由提问/真实知识检索进度/DeepSeek流式答复/最近8消息；手机390与桌面1280真实浏览器问答/多轮上下文、HTTP来源安全限制 PASS。Gemini的 `CareQaPanel.tsx` 未编辑，正式Aqua路由未切换。参见 `evals/aquarium-qa/M0_V2_INTERACTIVE_PREVIEW_LOCAL_2026-11-02.md`。
- [ ] **V2正式产品可用仍M0 FAILED**：临时展示不是已经解决30问中的未核实换水、缺氧、养水生物、引用误删与RAG覆盖不足；未对接Gemini最终UI，不能发布。待安全/事实门禁通过后再单独验证正式集成预览。
- [x] **2026-11-02 V2 Shadow真实百炼30次未预制问答验证完成，QA证据收集PASS但产品验收FAILED**：30/30非空回复、无传输故障、26模型生成+4委托占位；3次有适用知识入模却只有1次最终保留引用（均为相同事实题），25次输出 `general_unverified`。已独立发现O6出水/疑似缺氧、E6未成熟新缸敏感生物、O7/E14无来源具体换水、E12漏电空泛委托、O12未知缸大小放鱼数量、E13药品权限错路由、O10只问不答。见 `evals/aquarium-qa/M0_V2_30_REAL_QUESTIONS_QA_2026-11-02.md`，机器门禁 `scripts/check-aquarium-qa-v2-live-holdout-acceptance.mjs` = FAILED/exit2。全项目TS本次PASS。
- [ ] **V2 产品发布P0继续阻塞**：必须先明确高危即时动作与安全工具转接、未核验具体养护动作的授权阈值、正确引用的稳定保留和真正的知识库gold段落覆盖/检索损失归因；不能用更多特定问法模板补丁。M0仍FAILED，不因本地流式顺畅而放行；Gemini UI与Production未动。
- [x] **2026-11-02 V2 Shadow 引用句支持性第一道本地门禁 RED→GREEN**：引用句必须有同一候选来源的原文引文+模型支持判定+数量一致，不能只凭[S1]存在通过；资料分支缓冲至核验后才输出。新测试覆盖虚构鱼离水30天、合法8条群养、错误数字引文、未知来源/网络断开；原旧 V2/SSE/类型通过。接口向 Gemini 增 `verifying_claims`，UI 文件未动，证据 `evals/aquarium-qa/M0_V2_CLAIM_SUPPORT_GATE_2026-11-02.md`。
- [ ] **M0 V2 引用正向稳定性 + 无来源建议安全 NOT PASSED**：真实模型曾误删8条有用群养建议（另一轮正确保留）；无证据时模型仍建议换水1/4–1/3、停食一天等未经核验具体操作。必须用独立盲测衡量误删与危险动作，再决定通用安全阈值策略；引用模型核验不代表专业审核。Hybrid、浏览器、Cloud 等仍阻塞，不能发布。
- [x] **2026-11-02 Gemini UI 与 Aqua V2 Shadow 后端协作边界确认；V2来源相关性补强 LOCAL PASS**：仅后端新增语义候选重排，单纯同名物种的领地知识不再支持“变红”；百炼实测红绿灯最小群养数据仍可筛入，模型真实流式首答和测试 PASS。Gemini 不共享编辑后端，ChatGPT 不覆盖 `CareQaPanel`；接口说明 `docs/AQUA_V2_GEMINI_UI_HANDOFF_2026-11-02.md`，证据 `evals/aquarium-qa/M0_V2_SOURCE_RELEVANCE_GEMINI_HANDOFF_2026-11-02.md`。
- [ ] **V2 引用逐句事实校验与30+独立问法**：相关性审核不是事实蕴含审核；还需 Embedding/Hybrid 和真实 UI/历史持久化、预览鉴权、Production QA。现有 M0 Care03 专业证据/远端发布门禁保持阻塞。
- [x] **2026-11-02 Ask Aqua V2 Shadow 独立后端 PoC 实现/局部验收**：本地真实 KB 检索优先＋来源状态筛选＋最多8轮历史＋百炼DeepSeek真 SSE 流式文字；3条真实请求正确流式应答(70/67/82分片)，测试6条未预制问题、不保留 Care pending、混养/药量委托和本地 HTTP SSE PASS；`npm run lint` PASS。未挂载应用真实问答 UI，零公共路由变更。报告 `evals/aquarium-qa/M0_V2_SHADOW_OPEN_RAG_STREAM_LOCAL_2026-11-02.md`。
- [ ] **V2 M0 后续关键缺口**：30+真正独立问题的盲测/旧版对照、Embedding+hybrid/rerank 真实检索、来源与模型事实逐条对齐、鉴权限流取消生成、CareQaPanel 真实进度展示、多轮持久化、Vercel时延及成本；当前 V2 是完整架构中的 LOCAL Shadow 初版，不能自动放行或发布。
- [x] **2026-11-02 Ask Aqua V2 产品架构 RFC（设计完成，非代码交付）**：模型本地实际 HTTP200；16个不同问法仅7个到生成器。当前仅召回依据+大量特例模板明显限制通用低风险问答。设计成 LLM 语义/一般知识 + RAG 独立核证 + 冻结混养/安全裁决，来源层次/未预制样本验收，文档 `docs/AQUA_QA_V2_LLM_FIRST_RAG_ARCHITECTURE_RFC_2026-11-02.md`。
- [ ] **V2 Shadow PoC（待按独立阶段验收）**：在不修改现行 M0 路由的前提下建立最小 Orchestrator，非预制至少30个水族问题与裸模型/旧Aqua对照；不得绕过当前 M0 Care03 审核、生产 API、Git 发布或冻结混养权限门禁。
- [x] **2026-11-02 用户截图“迷你鹦鹉鱼变红了”错误繁殖/领地路由 LOCAL RED→GREEN：**真实服务在仅体色输入时误把 `species:sp_0021:socialBehavior` 当成可答来源；新增窄范围体色观察优先安全分流，禁止借繁殖和疾病断言；四问对照、原繁殖三轮/健康危急/否定分流、TypeScript PASS。仅诊断与局部修复，不修改物种权威或混养。详情 `evals/aquarium-qa/M0_MINI_PARROT_COLOR_INTENT_FIRST_DIVERGENCE_2026-11-02.md`。
- [ ] **该类模型/页面真实验收仍 BLOCKED：** 当前只确认本地 Answer Service 可给针对颜色的有用首答，尚未验证预览/生产页面、SSE 文案及不同模型的真实问答质量；非变红的迷你鹦鹉鱼问法仍需按既有 M0 范围另行评测，不得据此宣布“所有迷你鹦鹉鱼问答已修复”。
- [x] **2026-11-02 M0 138-file isolated slim candidate technical POC:** exact HEAD + 119 direct QA source changes +3 route/UI+6 missing type/page+6 care/repository+4 Compatibility domain/authority/adapter dependencies: 138 vs original181 (43 fewer). 134-file version falsely passed build but failed Oscar reviewed temperature caution regression; adding 4 previously reviewed source modules (not altering rules or tests) made full lint/build, 5 focused compatibility/identity/Care03 suites and compiled API+zh/en pages+mobile QA+compatibility browser PASS. Report `evals/aquarium-qa/M0_SLIM_138_TECHNICAL_CANDIDATE_2026-11-02.md`.
- [ ] **M0 138 slim technical candidate is NOT product/release ready:** 43 intentionally excluded dirty files contain existing Compatibility/Aquarium/Search/Collection/admin QA and typography fixes; 7 excluded are frozen/shared risk and ~75 included are frozen/shared risk; no cross-page product parity acceptance, SEO static page generation or full scientific admission. `scripts/check-aquarium-m0-slim-selection.mjs` fail-closed on source drift and always reports BLOCKED_FOR_RELEASE; do not publish without separate user Git+Production authorization and full product QA.
- [x] **2026-11-02 M0 Production Q&A failure FIRST DIVERGENCE VERIFIED:** production READY Oct23 `5f573a7d` deployed commit lacks QA router/service and user panel source, all currently untracked; live `GET /api/v1/health` HTTP200 but both real public `OPTIONS` Q&A routes HTTP404. New read-only exact-SHA+live-route gate returns intentional BLOCKED, negative/health-redaction tests PASS. `evals/aquarium-qa/M0_PRODUCTION_LIVE_QA_ROUTE_GAP_2026-11-02.md`.
- [ ] **P0: Production Q&A not delivered / release source mismatch, NOT model error:** establish explicitly approved versioned source closure and QA/SEO/frozen-domain acceptance; only after separate Git + Vercel authorization publish, verify live routes and genuine configured DeepSeek inference from Vercel within 30s. Care03 22-claim independent professional signoff remains separate BLOCKED gate. Generic '推进' never authorizes release.
- [x] **2026-11-02 M0 58 protected Phase2 batches structural provenance + audit parity:** 519 fields (229 supported, 290 explicitly unknown), 679 citation references all registered; no supported citation to unreviewed source, no unknown water-change interval, no supported→unknown merge downgrade. Four supported feeding sources in offline `source-family-field-precedent` research audit used obsolete earlier citations rather than canonical current merged source. Actual audit RED→GREEN after script-only getter correction, source parity and preexisting 22 protected-care merges PASS; no batch/producer/runtime model change. `evals/aquarium-qa/M0_PHASE2_58_BATCH_SOURCE_PARITY_2026-11-02.md`.
- [ ] **M0 independent scientific source review remains BLOCKED:** the 58 batch file check only confirms source IDs and structural status; it does not validate the exact scientific publisher passages or authorize release of the 229 fields. Care03 six actions/22 claims, cloud inference and exact SEO Git candidate remain separate gates.
- [x] **2026-11-02 M0 protected shared source risk TRIAGE and frozen Compatibility regression:** 82 name-flagged files = 58 authority batches + 5 actual verdict execution +9 catalog/identity +8 other shared +2 merge/projection. Actual semantic-dedupe RED 11026 old vs10878 current pairs traced to **one reviewed identity hold sp_0056 trade-name ambiguity**, not loss of all pair rules. Kept source-based identity hold; only revised outdated test expectation with explicit source/version protection and user-side insufficient_data safeguard. 10878 pairs/27531 rules zero duplicates; 121 full-ready/7260 pair tests zero false unknown, all targeted engine/identity tests PASS. `evals/aquarium-qa/M0_PROTECTED_82_IDENTITY_PAIR_AUDIT_2026-11-02.md`.
- [ ] **No blanket PASS for 82 frozen-name source changes:** standalone 58 batch evidence sources, 9 identity/catalog, 8 shared and 2 authority/projection remain subject to owner/evidence review before exact Git publish. Five verdict execution files have focused local regression QA, not an independent scientific signoff. Sole M0 and Care03/cloud/SEO release remain blocked.
- [x] **2026-11-02 M0 isolated full build/compiled browser + TypeScript dependency closure:** Git archive HEAD +176 runtime imports built; actual isolated lint initially failed; discovered 5 missing changed type-only imports with TypeScript Program, added exactly those for **181 modified/untracked overlays**. Final 563 distinct source deps, 106 untracked+75 modified; isolated `npm run lint` and complete `npm run build` PASS, bundled API OPTIONS routes and Care03 zh/en compiled pages PASS. SHA/source guard extended with type-only graph. Report `evals/aquarium-qa/M0_ISOLATED_181_SOURCE_BUILD_2026-11-02.md`.
- [ ] **M0 release still BLOCKED, not full Production acceptance:** 82 protected/shared-name modified/untracked files require review, staged versioned candidate/SEO pages/static assets still not certified (SEO static page emitters skipped under unversioned temp), Care03 expert signoff pending and Vercel remote model latency/access untested. No push or Vercel release authorization; do not silently infer it from local build PASS.
- [x] **2026-11-02 M0 release graph expanded to full web entry + API:** actual web `src/main.tsx` graph 478 inputs (76 untracked, 65 modified); actual API 358 (89 untracked, 36 modified); combined 547 unique with 105 untracked+71 tracked-modified (82 shared/frozen-named, not necessarily invalid). SHA inventory + no-Git-index-write test PASS. Local Vercel config auto Git deploy disabled; releases need explicitly authorized Vercel action. Report `evals/aquarium-qa/M0_FULL_WEB_API_RELEASE_PREFLIGHT_2026-11-02.md`.
- [ ] **M0 full release still BLOCKED:** review 176 changed/untracked required source inputs, 82 protected-shared-name risk flags and missing non-module assets/build scripts; build the exact source candidate in an isolated environment (full `npm run build` regenerates admin catalogs), verify source+build + production provider reachable separately. Do not bulk stage/commit/push/deploy or change frozen domains without approval.
- [x] **2026-11-02 M0 #01 atomic-vs-action candidate provenance comparison COMPLETE:** exactly six action–publisher references proposed by 22 individual clauses were absent from older action-level candidates (I2 x2, I3 x2, A2 x1, N1 x1). Canonical claim gate now fails closed when this inventory changes. Existing source candidates and action review status unchanged; source/action metadata are NOT approved by this diagnostic. `evals/aquarium-qa/M0_CARE03_ATOMIC_EVIDENCE_REVIEW_2026-11-02.md`.
- [ ] **Source-coverage next external dependency:** qualified reviewer to assess the six additional action-source pairings, then accept/reject/narrow all 22 claims against original publisher passages and the precise action wording. No AI self-signoff or reviewStatus promotion. M0 still FAILED; Git release/remote model independently BLOCKED.
- [x] **2026-11-02 M0 #01 finite atomic source-review packet CREATED/VERIFIED LOCALLY:** six actual Care03 actions decomposed into 22 clauses with precise four public-original locators, typed 16 direct candidate /5 conditional /1 editorial inference. Current Guide/action SHA and six candidate bindings cross-checked. Independent test `scripts/test-aquarium-qa-m0-care03-atomic-claim-review.ts` PASS with all statuses pending; report `evals/aquarium-qa/M0_CARE03_ATOMIC_EVIDENCE_REVIEW_2026-11-02.md`.
- [ ] **M0 #01 next true blocker: qualified reviewer signs or rejects 22 claim assessments**, not another regex/code patch. Current packet no professional approval; the six actions must remain pending until the compound clauses, including fish-food nitrogen source/monitoring cadence and fish-in emergency water changes, are independently adjudicated. User-end model/production release gates remain separate.
- [x] **2026-11-02 M0 #01 Care03 confusing fishless-vs-fish-in caution FIXED LOCALLY**: publisher originals support continuous biofilter / repeated ammonia-nitrite monitoring in fishless setup, but fish-in water emergencies may require water changes; narrowed `care_03:avoid:2` CN/EN to explicitly distinguish scenarios. Real English Guide browser RED found semicolon-based parser dropped last caveat; corrected English punctuation, real 390/1440 Chinese+English Guide docs PASS. 6 action candidate IDs/current SHA repinned; 0 of 203 actions signed, no professional status promotion. `evals/aquarium-qa/M0_CARE03_FISHLESS_FISHIN_SCOPE_2026-11-02.md`.
- [ ] **M0 #01 SCIENTIFIC REVIEW remains external BLOCKER**: line-by-line six action reviewer approval pending; changing wording and publisher passages never constitutes independent review, all six pending. Separate Git source closure / cloud inference & release permissions remain BLOCKED.
- [x] **2026-11-02 M0 #01 false KB authority LOCAL BUG CLOSED:** actual service had `kb_answer`/3 canonical pending Care03 IDs but zero eligible action citations; 390/1440 user UI could make unreviewed Guide look like evidence. Exact low-risk fishless readiness case now returns useful uncited preliminary guidance with explicit review limit, knowledge progress `answerableFromKnowledge:false`; two real service inputs and real compiled-site Express SSE browser at both sizes PASS. `scripts/test-aquarium-qa-m0-care03-first-reply-authority.ts`, `scripts/test-aquarium-qa-m0-care03-real-sse-browser.mjs`; report `evals/aquarium-qa/M0_CARE03_FIRST_REPLY_AUTHORITY_GATE_2026-11-02.md`.
- [ ] **M0 #01 remains blocked on real signed action-level admission:** Care03 six actions still draft, original sources only candidate passage packet, 0/203 Care actions signed; reviewer, date, publisher original passages, complete multi-clause scope required. This local safe-first-answer correction is not expert approval and does not remove Vercel source closure/model blockers.
- [x] **2026-11-02 M0 132 citation-choice differences TRIAGED / 3 feeding display attributions FIXED LOCALLY:** 128 same-reviewed_unknown differing citation sets are not status regressions, 4 supported feeding differ; 3 visible profile URL/source mismatches (sp_0013/sp_0475/sp_0447) corrected under exact registered-reviewed URL match; sp_0431 already includes its current profile source, unchanged. 177 directly displayed species covered, exactly 3 changes, unregistered source spoof/frequency/portion negatives PASS; feeding + Compatibility regression/lint/build PASS. Artifact `evals/aquarium-qa/M0_132_CITATION_DIVERGENCE_TRIAGE_2026-11-02.json`.
- [ ] **No bulk 'fix 132 citations' ticket:** 132 accessor differences technically remain; 129 have no further demonstrated user-facing attribution error. Do not rewrite verified-unknown histories, elevate source statuses, or unify first-vs-latest selector globally. Future changes require exact user-visible mismatch and independent passage-level support. Existing release/Care03/remote-model gates remain BLOCKED.
- [x] **2026-11-02 M0 care authority merge conflict CLOSED LOCALLY:** 22/22 old care `reviewed_supported` retained when newer Batch50–53's FEEDING-only review wrote `care=reviewed_unknown`; no source promotion or unrelated field changes. Verified existing registered source IDs for all 22, explicit RED→GREEN new test, batch 50–53/50–100 (51)/5 species+Compatibility tests, lint and builds PASS. `SpeciesDetailDialog` has indirect aggregate consumer, but user-visible impact NOT PROVEN. Artifact `evals/aquarium-qa/M0_CARE22_AGGREGATE_SCOPE_FIX_2026-11-02.json`.
- [ ] **Not closed by care and feeding-display fixes:** Care03 #01 independently qualified source review, curated Git source closure (89 untracked API inputs), separate GitHub/Production authorization and remote Vercel model access. The 132 selector source differences were triaged, with 3 confirmed display mismatches fixed and 129 not proved user-facing defects; no blanket citation rewrite. Historical Batch31/40 static environment tests fail independently of reducer; no test-expectation rewrite. Release gate BLOCKED; M0 FAILED.
- [x] **2026-11-02 M0 cross-domain bounded source/diff review executed:** all 72 name-flagged shared inputs mapped to actual SHA, Git status and 4 owner buckets (59 authority, 7 identity, 2 Compatibility, 4 other species); 62 current local regressions PASS (11 authority/identity/species/compat + 51 completion batches). Audit `evals/aquarium-qa/M0_SHARED_72_DIFF_REVIEW_2026-11-02.json`. This does NOT authorize the 56 untracked or 16 modified shared files for release.
- [ ] **New source-governance conflict for independent adjudication, NOT blanket fix:** 22 `care` fields show `reviewed_supported` from best selector vs `reviewed_unknown` in later-batch aggregate; direct user-facing consumer not found in src/apps, impact NOT PROVEN. Review exact newer-vs-older citations and versioned approval before touching `phase2AuthorityRegistry.ts` or source statuses. Do not treat 62 green tests as certification.
- [x] **2026-11-02 M0 exact release-scope review manifest CREATED+VERIFIED:** SHA-pinned full API (358 inputs), isolated Q&A route (277) and isolated CareQaPanel (14); Q&A has 87 untracked, 24 modified inputs, including 72 name-flagged changed shared/protected-domain sources (56 untracked/16 modified). Reproducible source import chains link Q&A to species/compatibility identity data; cannot safely stage a few Q&A filenames as complete closure. `scripts/test-aquarium-m0-release-source-closure.mjs` PASS; JSON `evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json`.
- [ ] **M0 RELEASE SOURCE REVIEW STILL BLOCKED:** independently reconcile changed shared modules against frozen Compatibility/Species authority, obtain precise curated release candidate and *explicit separate* GitHub/Production approval before any staging or push. The list is review evidence, NOT approval. Production model egress and Care03 professional source admission remain independent blockers.
- [x] **2026-11-02 M0 Production missing-route FIRST DIVERGENCE proven:** last deployed build 2026-10-23; Production read-only OPTIONS ask/stream 404, local API and real rebuilt Vercel bundle both 200 Allow POST. One-off full local API build PASS. Production Q&A cannot be called until a new reviewed release (not authorized). Evidence `evals/aquarium-qa/M0_PRODUCTION_ROUTE_SOURCE_CLOSURE_2026-11-02.md`.
- [ ] **P0 M0 SOURCE CLOSURE RELEASE BLOCKER:** 358 actual API inputs include 89 untracked; Q&A-related 26/29 untracked. Read-only gate `node scripts/check-aquarium-m0-release-source-closure.mjs` exit 2 BLOCKED. Need curated dependency/staging review and explicit GitHub/Production authorization; DO NOT git add -A, push or deploy dirty worktree. After exact-version release, verify production inference connectivity from Vercel and 30s budget. Local Ollama not usable as a Vercel localhost.
- [x] **2026-11-02 M0 #12 LOCAL real evidence path CLOSED:** NOAA real HTTP200 → Ollama `qwen3.5:9b` 1/1 exact-quote match → `evidence_answer` → real 390/1440 Express SSE browser PASS. Two local first-divergence fixes verified RED→GREEN (provider-independent approved source navigation, loopback Qwen OpenAI-compat nonthinking). Evidence `evals/aquarium-qa/M0_12_LOCAL_SOURCE_MODEL_UI_EVIDENCE_2026-11-02.md`.
- [ ] **M0 #12 default/Production inference STILL BLOCKED:** current MaaS TLS fail before HTTP. Local localhost success does not grant remote cloud connectivity. Do not silently redirect Production to local Qwen or claim production model configured. Next only after verified authorized production-accessible endpoint and explicit environment/release approval; no more model-ID guesses.
- [x] **M0 #16/#17 actual local browser HTTP transport VERIFIED (2026-11-02):** compiled frontend → real Express SSE emitter → current answer service and KB with injected offline external provider; 390/1440, two 3-turn conversations each, 12 HTTP200 SSE, history `[0,2,4]`, new conversation and reload PASS. Unlike older intercepted SSE test, no Playwright request routing. `evals/aquarium-qa/M0_BREEDING_REAL_HTTP_BROWSER_2026-11-02.md`.
- [ ] **Only M0 full-release blockers remain:** #01 qualified Care03 action-level signoff, #12 verified/authorized stable Production-accessible inference (local model evidence path now PASS, cloud default still fails TLS), #17 independently verified reproductive mechanism claims if made. #09/#16/#17 local UX/transport and #12 local evidence/browser PASS; M0 5/5+Production still FAILED/NOT TESTED. No unrelated regex/refactor/deploy.
- [x] **2026-11-02 M0 user screenshot local subgate CLOSED:** exact `迷你鹦鹉鱼变红不产卵` → `暂时没有明显迹象` no longer drops the red observation or repeats egg/fry questionnaire. Scoped source-aware response, new local question + 390/1440 browser history/reload tests PASSED; see `evals/aquarium-qa/M0_BREEDING_NO_SIGNS_SCREENSHOT_FIX_2026-11-02.md`. No independent color/fertility source approval, model/web or Production acceptance; M0 still FAILED.
- [x] **2026-11-02 #01 supplemental source gap narrowed:** Merck Environmental Diseases original supports fish-food nitrogen-source *method*; new six-action source locator packet and SHA/status guard created, new test and two existing audits PASS. This does not authorize quantities or source auto-admission. See `evals/aquarium-qa/m0-care03-source-passages-candidate.v1.json`.
- [ ] **M0 #01 BLOCKED, do not repeat audits as progress:** action-specific qualified review and date/version are missing for all six actions; highest unresolved composite clause is `care_03:avoid:2`. Do not promote a found source into reviewed status, change frozen Guide, or silently expand M0. Next genuinely executable gate depends on traceable qualified review or an explicit Product decision to revise the source-admission requirements.
- [x] **2026-11-02 M0 #09 local first-action subgate PASSED:** red→green bounded answer for mild cloudy water, fish apparently normal, no water test kit; genuine local KB lookup, explicit unsourced safe first action, no chemical/dose assumptions. Two primary + nine negative cases, real Express SSE 2x, 390/1440 Playwright current answer service, KB and UI regressions, lint/build PASSED. See `evals/aquarium-qa/M0_NO_TESTKIT_FIRST_ACTION_2026-11-02.md`. Care source still pending, do not claim professional approval/Production.
- [x] **2026-11-02 M0 #01 read-only source-admission audit completed:** current Care03 Guide and real Top3 inspected, RSPCA/Merck publisher originals checked, claim matrix and uncovered direct support documented in `evals/aquarium-qa/M0_CARE03_SOURCE_ADMISSION_AUDIT_2026-11-02.md`; existing source tests PASS but **source admission BLOCKED** (current Guide unverified, all six bound actions pending, no qualified signoff). #12 TLS BLOCKED; #16/#17 local contextual behavior PASSED only. No next 15-case expansion or Production release.
- [ ] **ONLY NEXT #01 approval dependency:** obtain traceable human/expert clause-to-original passage review and reviewer/date/version for six Care03 action IDs, or keep blocked; do not change approval flags by AI inference. Model TLS #12 remains separate BLOCKED.
- [x] **2026-11-02 M0 screenshot UX subgate (LOCAL PASSED)**: chat-first front end within existing RAG M0; composer after all messages, compact Aqua answer, visible actual SSE stage names, prior conversation/session unchanged. 390/1440 browser standalone + existing continuity + real local KB browser PASS; report and captures in `evals/aquarium-qa/M0_CHAT_FIRST_UI_HANDOFF_2026-11-02.md`. No backend/API/Production changes, full M0 still FAILED.
- [ ] **BACKLOG ONLY, NOT ACTIVE**: evidence-led structured dialogue state (confirmed user tank/species/timestamped observations/negation/updates; topic boundary; prior assistant text not fact) after M0 acceptance or authorized Product RETHINK. Current local #09 is PASSED, #12 network remains BLOCKED; frontend history alone does not prove broad semantic reasoning.
- [x] 2026-11-02 M0 #12 REAL PROVIDER DIAGNOSIS: genuine NOAA original verified HTTP200, model extraction fails before HTTP (`aquarium_qa_maas_connection_reset_before_http`), independent curl NOAA200 vs two model host TLS failures. Fail-closed, no fake citations; source-first/individual-boundary/failed-provider regression PASS. No code changed. Report: `evals/aquarium-qa/M0_SLEEP_EXTERNAL_BLOCKER_2026-11-02.md`.
- [ ] **M0 #12 BLOCKED, STOP repeated model/regex patches** unless target environment proves accessible authorized inference endpoint; no evidence for broad retrieval refactor or alternative model-id guess. Do not call this PASS because NOAA original fetched successfully.
- [x] **HISTORICAL #09 FIRST DIVERGENCE CLOSED:** former diagnosis item was fulfilled in M0 #09 local first-action fix; do not re-open as the next task without a new demonstrated failure. #01 source signoff and #12 model transport remain blocked.
- [x] 2026-11-02 M0 #16/#17 **local FIRST-DIVERGENCE repair + QA**: reproduced long breeding observations being treated out_of_scope despite history; minimal resolver and observation-stage fix. Real local service 3/3, 4 unrelated history negatives; browser 390/1440 sends 0/2/4 history and restores on reload. Original breeding/25 RAG/20 keeper/lint/build pass. Report `evals/aquarium-qa/M0_BREEDING_HANDOFF_2026-11-02.md`.
- [ ] **STILL OPEN M0:** full 5/5 evidence+UI pass (not achieved). #16/#17 source-limited answers cannot be promoted to professional reproductive cause; actual #17 external provider FAILED. Next singular investigation #12 source extraction/availability within existing Stage Contract, not automatic broad rewriting; #09 no test kit and #01 Care source review remain open. Same root maximum 2 non-improving attempts; prior history accounted before any further patch.
- [x] 2026-11-02 Controller protocol V1 locally installed; `.ai/AI_COLLABORATION_PROTOCOL_V1.md`, `.ai/ACTIVE_STAGE_CONTRACT.md` define role gates, source/acceptance/stop tests and two-round budget. This was a governance-only change; **no additional RAG implementation or M0 QA was done in this protocol-adoption turn**.
- [ ] **ONLY ACTIVE MILESTONE: Aqua RAG M0 (#01/#09/#12/#16/#17)** per `.ai/ACTIVE_STAGE_CONTRACT.md`. Next step is Engineering diagnosis of one already evidenced First Divergence after reconciling historical attempts; all other work remains deferred and must not become a parallel “active” task.
- [x] 2026-11-02 READ-ONLY PRODUCT AUDIT: fixed 20 test prompts run against actual local service+KB; 6 concrete intent/context failures and 14 BLOCKED on full 5D validation; see `evals/aquarium-qa/RAG_DELIVERY_BOUNDARY_2026-11-02.md`. Browser mock continuity passes, actual semantic followups fail. No product code altered.
- [ ] **ACTIVE ONLY M0 5-CASE BOUNDED VALIDATION (#01/#09/#12/#16/#17)**: verify actual retained KB version/source, actionable no-test-kit first answer, live original external quote, 3-turn contextual resolution, real 390/1440 browser. Freeze unrelated tasks and all 15 remaining scenarios; **NO implementation yet without root evidence, no release**. Up to 2 measured repair cycles per sample; if not improved stop RETHINK. All 20 conditions documented in audit.
- [x] 2026-11-01 FORMAL E2E AUDIT: actual KB query confirmed (1711 units), two first-action failures fixed (11/13→13/13 local intent/structure), 4/4 real local HTTP, keeper20 and RAG25 pass. Repro `scripts/audit-aquarium-rag-e2e.ts`, report `evals/aquarium-qa/E2E_RAG_AUDIT_2026-11-01.md`.
- [ ] **P0 EVIDENCE GOVERNANCE:** all 237 Care summary/action units `pending`, 34 manifest `unverified`, many `direct_answer`; review per action with passage locators and author signoff before claiming verified.
- [ ] **P0 REAL LIVE EXTRACTION:** 11.975s real MaaS smoke verified one original webpage but extracted zero, provider failed. Diagnose model extract failure and add source-backed sample tests without weakening trust.
- [ ] **P0 RETRIEVAL INTENT:** F02 still lexical-matches unrelated Care19 although early guard prevents unsafe reply; require premise/action relevance evaluation before blanket semantic embedding migration. Production release on hold.
- [x] 2026-11-01 LOCAL F02 FIRST-ANSWER BUG: retrieved before safety despite uncited local diagnosis. Moved non-electrical no-flow preliminary branch before all KB/provider work after urgent guards; exact Fluval model-family parsing only when explicitly supplied; 6 positive + 7 negative/ambiguous + high-risk tests, 390/1440 browser, 20/25 contracts PASS. Still **not manufacturer source-backed**.
- [x] 2026-11-01 Read-only Vercel audit: latest Production `READY`, October 23 commit, region `iad1`. No recent request log samples and 24h error clusters empty; actual deployed server outbound HTTPS reliability **not measured**, cannot transfer Mac Fake-IP findings to Vercel. See `evals/aquarium-qa/vercel-production-vs-local-rag-2026-11-01.json`.
- [ ] **ACTIVE NEXT P0**: only with explicit consent for a narrowly scoped egress check in the *actual deployed server environment* can production-side external source reachability be measured. Existing logs do not suffice; avoid blind network changes. Official Fluval manufacturer instructions require exact model plus **live fetched passage** before claims/citations. Batch-release local RAG Q&A fixes only after user approval and full deployed smoke; deployed version remains outdated.
- [x] 2026-11-01 LOCAL P01 **transport cause-class evidence**: 6 Node HTTPS probes, plant 0/4, NOAA control 0/2, five pre-TLS ECONNRESET and one timeout, both DNS results in 198.18/15 fake-IP-style range; curl plant succeeded despite Node failure. Local network path implicated; exact proxy mechanism NOT verified. Sanitized runtime failure codes with regression and created reproducible one-off transport report/script. No source-trust or timeout relaxation.
- [x] F02 evidence discovery: official Fluval AC and Fluval 07 manufacturer FAQ candidates recorded by model family and URL, marked `not_admitted_to_runtime_rag`. Current generic safety answer remains uncited.
- [ ] ACTIVE NEXT P0: compare local fake-IP environment with deployment-side egress using permitted read-only smoke, across independent observation windows; do not infer source uptime from local Node-only samples. If actual backend remains affected, diagnose resolver/proxy/TLS with provider-specific logs before modifying network stack. F02 manufacturer **model identification + current original passage** still required before presenting repair steps with citations.
- [x] 2026-11-01 LOCAL P01 **actual sourced answer verified with grounded wording after fix**: live source HTTP 200 plus model quote, then detected first live answer wrongly claiming user K deficiency/adding fertilizer; patched strict individual-claim/next-action clamp using exact unsafe draft fixture. Post-fix live 11.1s accepted source answer safe; separate 7.1s fetch failure returned uncited useful answer. Scoped two-attempt retry **within** existing original fetch budget, explicit failure/success mocks PASS. This confirms end-to-end *possibility*, not source uptime.
- [ ] ACTIVE NEXT P0 reliability: measure more than 3 real samples across independent times/environments for P01 original HTTP/quote success/latency; diagnose transport subtype before changing global fetch stack or using cached evidence. **F02** still unsourced manufacturer-model repair guidance, safety first-response already works. Keep Production hold until explicit approval and live browser acceptance.
- [x] 2026-11-01 LOCAL F02/P01 real-case triage: filter humming/no-flow safely answers in 59ms but 0 citations; plant yellow+holes waited 25.6s for TWO unavailable originals, 0 evidence. Added exact-source-first AquaLabs commercial husbandry candidate for narrow low-risk generic yellow+holes, one HTTP attempt bounded, first answer on failure refined; re-run 6.5s but original STILL `network_error`, not a citation success. Exact URL-only trust, unsupported fertilizer/certain deficiency blocked, no fake photos. New/old mocked source and 20/25 route tests PASS.
- [ ] **ACTIVE NEXT P0**: harden real original source reliability for P01 (HTTP 200 intermittent despite once succeeding; diagnose network/TLS/region/redirect and accepted page without weakening publisher/quote gate), then demonstrate real provider `evidence_answer` on actual retrieved original and verify latency over multiple samples. F02 equipment-model-specific evidence remains open; don't claim provisional repair advice is sourced. No publish until explicitly authorized.
- [x] 2026-11-01 LOCAL P0 one proven slow/no-answer question: exact-source-first low-risk generic night-rest on observed Alibaba MaaS DeepSeek models; NOAA primary/PMC review fallback, no model translation/Tavily/Europe PMC when exact route matches; original-fetch/quote/tier/direct gates unchanged. Two actual answer-service calls 8.5s and 6.6s vs prior observed 27.6/32.9s (different sampled requests, not controlled guarantee). Also fixed contradictory normality and redundant 3-step output, 5 model-style safety regressions; old provider general routing intact.
- [ ] ACTIVE NEXT P0: reproduce representative F02 stopped-flow device case and P01 leaf-holes case through actual live model+source chain on one-source budgets, measure retrieval outcomes and safe first actions. This single query improvement must not be generalized to all RAG questions. End-to-end hosted Production and per-account persistence remain on release hold.
- [x] 2026-11-01 LOCAL first true model/website path: fish nighttime-rest real answer took 27.6s, one verified original and one extracted quote BUT zero qualifying evidence and no useful reply; immediate provider-only replay took 32.9s, two original-source network errors. Added question-scoped, explicitly unsourced non-diagnostic keeper observation fallback for low-risk generic fish rest; negative species/high-risk tests. Report `evals/aquarium-qa/live-local-sleep-query-replay-2026-11-01.json`; NO source-trust relaxation.
- [ ] ACTIVE P0 external performance: reduce source discovery/fetch/model retry wall time without sacrificing real source verification; avoid 27–33s no-answer, instrument direct-vs-context rejection reason and original-source availability. Real post-fix model replay + multi-turn provider latency and live-site acceptance still OPEN; no release.
- [x] 2026-11-01 LOCAL: supplementary user observations were not in subsequent API history after system clarification; fixed `historyQuestion` persistence and added 3rd-turn plus reload browser checks. Actual Express HTTP SSE+JSON current Care03 response PASS, no paid model. Rate policy remains 20 *valid* requests/hour/IP; fixed previously-invalid inputs consuming quota, 23 invalid consume 0, 21st valid 429 includes Retry-After. Cross-origin header exposed and visible browser wait message tested both viewports.
- [ ] ACTIVE QA release checks: one bounded live provider query with real server and actual returned output (latency, safe fallback, relevant response) plus external network path failure; hosted Production browser smoke after explicit batch release authorization. Shared public IP 20 valid/hour may still be too restrictive; choose evidence-based user-authenticated quota design balancing Supabase free-tier cost.
- [x] P0 Ask Aqua conversation regression LOCAL: stop deleting old answer, append every successful answer incl prelim/safety/choice, same-tab validated session restore (12 turns), API context last 8 messages, compact truthful progress, no forced scroll. Two-viewport multi-turn browser + previous progress, Guide and safety browsers PASS.
- [ ] Release hold: local changes not published. User's deployed page will retain old behavior until explicitly authorized batched promotion and real-provider / Production smoke tests. Per-account conversation sync is not implemented; same-tab session only. Account switch privacy and provider latency to inspect before broad production release.
- [x] 2026-11-01 LOCAL urgent-safety five H01/H03: 5 real uncited first actions audited for precautionary/no-dose scope; 5 positive/negated neighbors tested. Fixed 2 negative-flip HIGH-risk false interpretations, negated breathing falsely retrieving Care09, and singular fish described as a group. Added 5/5 bounded urgent safety guards in 27-action queue, all still professional/semantic PENDING; public Merck/RSPCA/AVS source URLs are NOT admitted as answer citations.
- [ ] ACTIVE NEXT P0: F02 filter running but no flow — obtain exact manufacturer/model-specific source passage, safe power/impeller/airlock conditions; P01 plant leaf damage — establish species, old vs new leaf, grazing vs nutrient evidence, avoid universal diagnosis. 5 urgent actions still need independent, passage-level expert signoff. No automatic promotion to `kb_answer` from candidate article URLs.
- [x] 2026-11-01 LOCAL P0 species-only nine: 8 mini-parrot breeding/fry steps now clearly distinguished from reviewed territorial-behavior evidence; removed unreviewed `共同守罐→准备产卵` implication. K01 cardinal-tetra group question now cites only actual current social/group and tank-space fields, not unrelated sex/reproduction. 9/9 bounded source-scope test + review-queue reconciliation PASS, all remain human review pending.
- [ ] ACTIVE NEXT P0: review missing external device-model evidence F02 filter-no-flow and P01 plant-hole species causes, plus 5 urgent safety drafts. If adjudicating conditional breeding observations as professional recommendations, require independently qualified species-specific reproduction/behavior passages first; never promote reviewed social behavior as cause evidence.
- [x] 2026-11-01 LOCAL verified first-divergence citation omissions: W02 green-water blackout warning actually comes from Care07 avoid:1, now required/cited; D01 feeding-drug warning comes from Care04 avoid:2, now required/cited. Removed ungrounded all-purpose stopped-filter warning on green-only; missing/changed current clause fails closed.
- [x] 10 cited Care paraphrase actions mapped to current exact source anchors, original applicability and excluded inferences in `evaluation/product/aquarium-qa-care-paraphrase10-local.v1.json`. 10/10 local textual source trace tested, NOT expert-approved. Reconciled with 27-row pending `reviewQueue`; all 27 still awaiting independent semantic or professional signoff. Audit captures both dimensions.
- [ ] ACTIVE NEXT P0: 9 species-only action sentences need separation of verified species behavior from uncited keeper observation and probable cause; F02/P01 manufacturer/planted source admission and 5 urgent safety guidance evidence, then cost-bounded live Q&A replay. No broad changes absent proven claim→evidence mismatch.
- [x] 2026-11-01 LOCAL P0 answer-intent badcases D02 and B05 fixed: guppy fry FOOD no longer mistaken for mother gestation/sex-ID; disappearance of observed mini-parrot fry no longer treated as failure to lay eggs. Current Care17 summary/steps source gate + mother/adult negative and stale/missing tests PASS. Six explicitly authored question-intent probes (separate from 20-case structural) 6/6 PASS.
- [x] LOCAL citation-topic audit W01 milky water, W02 green water, D01 excess food: answer citations now restricted to current Care04/Care07 evidence actually used, not Care07 algae on white water, Care08 algae on feed, Care22 irrelevant on green. Healthy-fish context not reasked. Three scoped source tests PASS incl source removal/staleness.
- [x] Action audit now outputs a per-action reviewQueue with candidate original passages, **pending human claim check**, not fake approvals. Latest count 27 non-exact items (9 species-fact-only, 10 Care paraphrase, 5 urgent safe, 2 preliminary, 1 deterministic workflow); 6 exact cited Guide actions; invalid/stale references 0. Counts change when paraphrases replace verbatim Guide text and do NOT equal error counts.
- [ ] ACTIVE NEXT evidence/quality task: review individual 10 cited Care paraphrases against exact passages, separate 9 Species-only reproduction/other actions that are NOT entailed by species behavior, and F02/P01 publisher/model-scope sources. Live model budget-capped replay remains unverified. Do not auto-promote any review status.
- [x] 2026-11-01 LOCAL phase 2 start: S01/S02 two sourced but generic answers now direct, restricted to current Guide summary + two required executable steps + applicable Care01 avoid:2; actual citations only. Also fixed 3 short cycling aliases formerly out-of-domain/irrelevant. 20/20 direct+actionable, generic 0 (was 2); local 25 RAG and strict stale/missing/negative gates PASS. No assertion of expert accuracy.
- [x] LOCAL source provenance audit 20 questions: invalid/stale cited unit IDs 0; 8 action lines exact copied citations; 25 still require independent source-to-action review. F02/P01 intentionally remain uncited; review queue with manufacturer/plant-specialist candidates created, no source authority admission.
- [ ] ACTIVE P0 phase 2 remainder: independently review 25 non-exact action→claim links and F02/P01 source admission against exact passages and device/species scope, including copyright of illustrations; bounded LIVE model/provider replay only when safe, audited and cost-capped. No migration to Supabase merely for storage.
- [x] 2026-11-01 LOCAL fifth pilot HEATER OVERHEAT: distinguished setting vs independent water reading, dry-location power isolation for suspected runaway, immediate electrical danger high-risk lane, gradual correction without arbitrary degrees, and no Care05 outage fake citation. Three optional evidence-state choices rerun Ask API. 7+3+5+3 actual offline checks, 390/1440 browser, four prior pilots, RAG25, keeper20, direct Ask, lint/build PASS. Local-only, not online expert-validated.
- [x] Five selected Ask Aqua **interactive pilot paths** now have local structural browser/route gates (breeding, filter no-flow, outage, gasping, heater). This is NOT five fully evidence-reviewed answers nor an online reliability score.
- [ ] ACTIVE P0 phase 2: source-to-each-action entailment and safe decision-quality human review across the 20 user-facing prompts, especially four remaining F02/S01/S02/P01 incomplete quality cases; distinguish genuine RAG evidence from uncited preliminary advice; replay with live model/provider under a bounded cost cap. Avoid expansion to Supabase vector database without proven retrieval need.
- [x] 2026-11-01 LOCAL fourth pilot SURFACE GASPING: rejected unrelated Care31 needle-tail/Care06 foam citations for urgent respiratory question; restricted eligible sourced reply to current Care09 summary+executable oxygenation action or uncited safety-first fallback. Conservatively distinguish one vs group/unknown and existing ammonia/nitrite; 3 optional choices call normal API after first useful response. Offline real service, 390/1440 mocked browser, previous three pilots, 20 keeper, 25 RAG route, lint/build PASS. Not expert-approved diagnosis or production release.
- [ ] NEXT P0 fifth pilot HEATER OVERHEAT; protect wrong temperature readings, actual vs setpoint, priority electrical safety, rapid cooling and normal room-temperature controls. Requires real offline API + 390px browser and no unsupported threshold or fake citation.
- [x] 2026-11-01 LOCAL third pilot FILTER POWER-OUTAGE RESTORE: corrected missing/incorrect time, unknown-type and Care20 vacation cross-claim, plus sponge-filter false out-of-domain. Initial safe guidance + five one-tap filter-type choices preserve user outage duration. 9 direct actual offline cases + 5 chosen reruns, negative/acute and 390/1440 browser PASS; 25 RAG route, 20 keeper, previous two pilot browser flows, lint/build PASS. Explicitly UNSOURCED preliminary, not manufacturer model signoff, no publish.
- [x] Historical after third pilot: surface-gasping path now passes local structural and source-scope tests. Heater-overheat remains final P0 pilot. No five-flow quality completion or expert signoff yet.
- [ ] NEXT P1 source admission for outage/no-flow repair: review exact manufacturer/source passage and source-to-action entailment, then allow a cited answer. Do NOT use Care20 vacation or Care05 temperature passage to authorize restarting a canister.
- [x] 2026-11-01 LOCAL second pilot FILTER NO FLOW: fixed false noise/clean-filter rail, power-off-first unsourced preliminary route + separate wet-electric hazard bypass; four one-tap device types call normal QA. Nine real offline positive phrasings, negative/hazard, 390/1440 browser, breeding, 20 user cases and 25 RAG contract PASS; no false Care19 citation or photos; web build PASS.
- [x] Historical plan after second pilot: outage recovery now passed local structural gate. Still unreviewed model-specific authority; live model replay and source-to-action evidence audit remain OPEN.
- [x] 2026-11-01 LOCAL first answer/choice/Guide UX: mini-parrot-cichlid breeding can choose one of four concrete observations, each performs a new actual Ask Aqua request; matched current Care Guide citations show genuine existing illustrated cover, unrelated species results do not. 390/1440 browser + real offline four-choice response gate PASS. Production remains untouched.
- [x] Historical pilot plan from breeding stage: filter-no-flow and outage recovery now have separate local structural gates. Remaining gasping and heater flows are active P0; independent per-action evidence/visual eligibility review remains OPEN.
- [x] 2026-11-01 LOCAL: real 20-question offline QA report and regression runner created, 18 non-template first answers, 20 next steps, 8 current illustrated Guide links. Breeding "守罐但没卵" and Care19 "自来水洗滤棉" full source/intent/answer paths repaired with red-to-green tests. No model, web, expert or production acceptance implied.
- [ ] NEXT P0: S01 new fish acclimation and S02 new tank cycling still return generic "follow Guide"; fix source-to-first-action only after pinpointing divergence, preserve safety. F02 filter-no-flow and P01 plant holes preliminary uncited: review source-to-action eligibility. Breeding, filter-no-flow and outage choices now pass locally; the two remaining high-risk flows and complete five-flow product-quality milestone remain OPEN.
- [ ] Separate existing test expectation: direct run of `scripts/test-aquarium-qa-answer-before-question.ts` fails on `我不知道水温也能判断吗` because its assertion requires literal `如果|即使`, while the actual answer correctly explains that preliminary checks can proceed without water temperature, with a later temperature check for decisions. Do not silently rewrite the user-facing answer or weaken assertion; review test contract in separate scope. Not a regression established from this round's lexical fixes.
- [x] 2026-11-01 LOCAL baseline: re-ran 48 authored keeper questions and five breeding scenarios; documented 20-case qualitative quality gate (one user-supplied question, 19 authored cases). Source knowledge is code-resident, not live Supabase vector search. 10/48 lack a verified answer mode; no model/online/clinical approval claimed.
- [ ] ACTIVE P0 UX answer-quality integration: pilot 5 pathways 01 breeding / 06 filter no-flow / 08 outage / 15 gasping / 19 heater, preserving existing safety, with quick observation branch and optional grounded guide images; validate each claim-to-source and 390px flow. No image recognition, no migrations, no release until accepted.
- [x] 2026-11-01 LOCAL truthful KB live stats: emit server-observed bounded candidate count, KB-only planner eligibility and elapsedMs before external fetch/final result. UI shows these while pending and after completion; no extra model or web calls. Added stream pre-result and browser KB/external/safety/legacy/retry regression; lint/build PASS. No publish.
- [x] 2026-11-01 LOCAL Ask Aqua trace truthfulness: evidence_check no longer emitted when provider failed; upon successful completion show real answer-grounded KB passage count, linked guide titles, external original citation count or explicit uncited preliminary/scope answer. Browser three route types, stream failure/heartbeat, action test, lint/build PASS. No exposed internal chain-of-thought or release.
- [ ] NEXT P1 per-action evidence audit: candidate counts and local timing are now live; truthful rejected/filtered reasons are not yet observable from the retrieval planner, so do not manufacture counts. Next instrument validated exclusion reasons only where the engine exposes them and verify the cited passage actually entails each final action. Model internal reasoning remains unavailable; process timeline is execution evidence, not private deliberation.
- [x] 2026-11-01 LOCAL P0 Care19 unsupported catastrophic copy: corrected bilingual title/condition and step1 reason + Chinese snapshot, rebuilt version SHA, preserved all 203 action bindings and pending human review. RSPCA/Aquarium Co-Op provenance checked; focused RAG, Guide, browser and build tests passed. No release.
- [ ] NEXT P0 short conversational query "能用自来水洗滤棉吗？" still zero keyword-baseline hits despite matching Care19 source; investigate retrieval first divergence before broad fix. More general source-to-action grading, human signoff, multi-run source stability remain open.
- [ ] Separate legacy browser test "test:care-guide-types" Care21 exact heading assertion failed, unrelated to Care19 source correction; investigate under a separate scope.
- [x] 2026-11-01 LOCAL Care layout reflow: removed fixed question-left/catalog-right rails, vertically ordered Ask → six-zone map → full-width guide grid. Regressions for 1440/390, 34 guides, six click zones, real Ask actions and lint PASS; no RAG or publishing changes.
- [x] 2026-11-01 LOCAL mobile followup: actual 390px browser found un-clamped index summary (443px first card), and excessive 718px map. Scoped clamp fixed card to 148px, compact six-zone layer map to 589px, Ask textarea to 84px. Added automated card/map height assertions and click coverage; responsive, Q&A/action, bilingual 34-guide, lint and build PASS. No backend/release.
- [ ] After explicitly authorized release, verify visual result on target desktop and mobile pages. Production remains unmodified.
- [x] **2026-11-01 LOCAL P0 Care19 first actionable answer:** correct guide hit but sixth-slot context crowded by unrelated holiday Care20, current reviewed cleaning step rank7; model improvised catastrophic outcome. Added current manifest/SHA+reviewed-action constrained replacement of one unrelated action, limited to biological media washing intent; source-grounded final citations/navigation/IDs only guide used. Real output **1429ms → 47ms**, no extra model calls, no exaggerated severity. New test RED→GREEN and 5 Guide rail regressions PASS.
- [x] **2026-11-01 LOCAL zero-value follow-up removal:** separate milky water user-origin question asked '需要我帮你列检查清单' despite already providing practical steps. Formatter + model prompt forbid optional empty offers, preserve actual discrimination questions; 3-case regression RED→GREEN. Corrected stale deterministic Compatibility wording assertion in test only, product untouched.
- [ ] **NEXT P0 content audit** of Care19 canonical title/condition (catastrophic claim unsupported) and other high-impact Guide factual overstatements using trustworthy external primary evidence, then appropriate versioned approval, not silent rewrite. Broader context evidence completeness, external quote question relevance, every end-action support, long-tail latency and full backend gate/Production still open.


- [x] 2026-11-01 LOCAL generalized model claim inflation fix: source-authority now equals exact verified passage on all original fetched URLs, not increasing per-URL keyword lists. HOB nightly filter false dosage/repair RED→GREEN, HOB 4.740s/one source and plant 15.011s/one source real answer passes.
- [ ] NEXT P0 citation relevance to exact user question, quote-to-each-final-action entailment, inconsistent source admission and latency. Expert signoff and Production release remain OPEN.

- [x] **2026-11-01 LOCAL RAG exact canister original evidence-claim inflation repair:** Real `noise-canister` model-generated claims overgrew 2 exact support quotes with unquoted crack/grommet/replacement and shaking/primer-button intervention. Exact-source extraction clamp and 4-case test RED→GREEN (2 malicious, genuinely quoted instruction and cause-only preserved). Real original-source retest 7.122s, two verified URLs/2 evidence IDs, claims equal verbatim excerpts and no unsafe model-specific repairs. Existing after-answer safety gate unchanged.
- [ ] **NEXT P0 genuinely broader source→claim→each action review beyond individually identified sources** and source admission repetition across longer-tail user topics. Distinguish correct no-source first responses from actual retrieval failures; report p50/p95 on measured samples, no invented source and no claims of clinical accuracy. Human signoff, whole-site user acceptance and Production still open.

- [x] **2026-11-01 LOCAL P0 independent 3-question RAG audit and persistent Cory precision fix:** Three genuinely different forum-origin questions; 45ms low-risk white worm w/ flashing, 9ms 38L mixed stocking safely routed to deterministic Compatibility, 21.947s Cory near-surface gained one original quote but overstated "normal" and proposed unquoted partial water change. Source-scoped/phrase-scoped safeguard added to original SeriouslyFish Cory source for *already aerated one-fish persistent near-surface* case. Two unsafe drafts RED→GREEN, one good preserved; real post-fix 12.526s no qualified source but safe answer. No release.
- [ ] **NEXT P0 generalized source→claim→action human review and evidence stability:** More independent questions, capture original quote and check every recommendation's entailment. Cory accepted source in first run but background only in second; compare extraction conditions, not cite counts alone. Measure end-user wait and whether existing tank facts are used. Expert veterinary signoff, broad accuracy claims and production acceptance remain BLOCKED.

- [x] **2026-11-01 LOCAL P0 exact SaaS transport fail-fast:** Mac GET and POST to Alibaba MaaS reset at TLS before HTTP; a separate HTTPS site works. Two same-host pre-HTTP ECONNRESET attempts now abort only the current provider search/extraction path, without futile alternate model IDs or a second legacy search attempt; no-cache, per-request. Quota 403 and unrelated provider fallback unchanged. RED→GREEN fixture, real failed outage 4.5s→3.2s, no forged citations. Local Ollama full-page extraction took >65s, not enabled.
- [x] **2026-11-01 LOCAL RAG original source-link dedup:** real one Aquarium Co-Op original with 2 distinct accepted quotes displayed twice. New one-URL-per-reference rendering preserves both evidence IDs; filter-outage double-quote test RED→GREEN.
- [ ] **NEXT P0 sample intermittent model connectivity and answer correctness**, now that one post-fix real call 5.99s sourced the original successfully after earlier TLS resets. Need independent question, repeat-time distribution, exact quote→claim→each action human assessment, and actual user-facing endpoint acceptance. No image scope, GitHub push, Production or arbitrary network settings edits.

- [x] 2026-11-01 LOCAL P0 RAG external extraction failure diagnostics: three unmodified forum-origin questions; two filter problems fetched original HTTP200 but four model calls failed with ECONNRESET, one glass-surfing issue yielded fast no-source useful answer. Provider catch used to erase successful fetch. Preserved actual verified-source/discovery counts on later extraction failure with no source promotion. Fixture RED→GREEN, live post-fix source 1/model failure/0 cited sources 4.50s. Added bounded failure-class audit and backend regression.
- [ ] NEXT P0 verify external model host/connectivity and fallback suitability *without changing secrets or exhausting free quota*: model POST connections reset despite source GET succeeding. Do not claim quota or model identity fault without a supported HTTP response. Continue genuinely independent original source→claim→action review and no-source user usefulness; P0 quality gate remains open. No photo feature or deployment.


- [x] 2026-11-01 LOCAL Sera false-positive citation stability gate: same worm-harmlessness quote alternating direct/context_only for existing snail harm. Downgrade exact Sera worm-only quote to context_only for snail-risk question, retain original candidate, no fake source. Two quote variants RED-to-GREEN, ordinary morphology control passes, real snail 3.33s no citation, real morphology 5.79s cited.
- [ ] NEXT P0 independent original excerpt vs claim vs EVERY next-step action checks across new keeper questions, no-source usefulness and multi-run evidence stability. Expert health review, sitewide acceptance and Production remain open.


- [x] 2026-11-01 LOCAL four genuine forum RAG heldouts: snail/worm, multiple plant holes, new fish glass surfing, nighttime Cory. Captured actual evidence excerpt vs model claim; initial 2/4 external citations is only a sample count.
- [x] Three scoped RED→GREEN defects: (a) snail-risk question answered indirectly and sourced worm reply leaked unrelated betta plan, (b) Cory group-level air gulp inflated to 'usually normal' and unquoted partial water change, (c) plant pinhole-only quote inflated by model to fertilizer-dose claim. Real Cory 5.77s safe original sourced; snail source varies between direct and context_only; no invented citations.
- [ ] NEXT P0 evaluate independent user questions and evidence stability, verify original quote entails EACH answer action; report true no-source fallback usefulness and latency distribution. Separate claim source eligibility from professional approval; no image feature, Production, GitHub.

- [x] **2026-11-01 LOCAL Care map full-width after guides:** screenshot blank-right reproduced: map confined to left 420px while guide list spanned grid rows. Fixed with map below guide list spanning 1106px desktop, tank to left and related guides to right. Real browser 1440px idle/expanded and 390px mobile passed six-click and no-horizontal-overflow gate. No further map/vision functionality planned this milestone.
- [x] **2026-11-01 LOCAL plant RAG overreach RED→PASS:** Live real retrieved 1 eligible original leaf nutrient reference but asserted unsupported immediate water change. Extended exact-source plant evidence-to-action ceiling, regression now 4 unsafe+1 good; actual rerun 13.52s/one cited original returned observation-first no arbitrary water change. Independent canister noise 8.34s/2 originals, new-tank white worm 46ms/0 refs. These are a few cases only.
- [ ] **NEXT P0 concentrate RAG generalization, not photo Q&A:** Extend untouched real question pool beyond selected cases; independently grade recall, claim entailment and *every action* against original sources, no-source fallback usefulness, priority safety and latency. New planted tank worms still null/no citation; decide whether a first useful local answer suffices without external or a reliable relevant direct external reference is required. Never chase source count by citing irrelevant pages. Protect expert safety gates, local-only workflow.

- [x] **2026-11-01 LOCAL P0 Search dead Ask / autocomplete overlap and answer UI:** Two proven first divergences fixed (empty disabled Ask; suggestion popup intercepts typed Ask). Both ordinary clicks verified by real browser; text Ask sends one API call. Care/Search replies now direct bold decision + numbered actionable steps + secondary reasoning + optional question, sans raw `care:` IDs or duplicate guide CTA. Care answer expands to an independent right workspace on desktop (626px). Removed current-tank recommendation module and duplicate category tiles; six interactive map controls anchored to physical water/plant/substrate/equipment layers with direct existing guides. Browser/format regression PASS; local only.
- [ ] **P0 sitewide clickability sweep:** User reports other buttons with no response outside this reproduced Search/Care path. Audit route-by-route actual disabled state, popup layering, pointer intercept, click network/action and navigation (Identify, Aquarium, Encyclopedia, Collection, Compatibility, care drawer). Do not infer shared root cause without a failing control. Also measure generic answer quality/professional support independently; this turn did not fix medical factual quality or Production.

- [x] 2026-11-01 LOCAL P0 direct Care question UI and genuine status: Ask is now upper-left desktop and mobile-first, tank recommendations left below, 34 guides right, interactive map auxiliary below. Added genuine server heartbeat and frontend active/done/failed, cancellation/retry/error states. Real local mini-parrot-fish question returned full result in ~10s with server heartbeats at ~3/6s. Mobile/desktop/stream regressions pass.
- [ ] P0 TARGET ENVIRONMENT: User screenshot still shows no visible answer; this exact failure did not reproduce at local 3000/8787. Inspect a failing target-request trace, API origin/stream buffering/timeouts when available, and run mobile live user acceptance on actual target after explicit release authorization. Existing 65s timeout and no-production policy remain. Never claim the user-facing Production page updated from local tests.

- [x] **2026-11-01 LOCAL concentrated pre-MVP real problem triage:** 4 untouched real Reddit-origin prompts plus **all 16** user-screenshot/forum-source questions executed on local real answer service; local audit produced 14 `safe_guidance`, 2 `kb_answer`, 16 output decisions/next steps but **0 external citation and 0 independently clinically reviewed** in the 16 symptom-heavy cases. Found and fixed first-divergence supplied measured heater temperature, fish flashing, one Cory's existing aeration/test context, daily repeated fish mortality, known zero nitrogen readings, and rejected doubled white-spot dose with safe drug-label followup. Fish with shrimp/snails now warns before trial whole-tank medication. Full reports append to local history. New three fixed regressions PASS.
- [x] **2026-11-01 LOCAL core-backend 83 checks segmented PASS after real Care09 snapshot discrepancy:** 5 obsolete title/condition/step3 Chinese fields in *historical recovery snapshot* contradicted safer canonical Care09; only snapshot synced, Care09 current Guide/images unchanged, 34 Guide+102 step canonical test PASS. First core run timed out near index57, next indices57–64 and 65–82 completed separately. Do not claim full backend release or production gate completion.
- [ ] **P0 RELEASE HOLD — answer quality and provenance:** 9/16 genuine user-input symptom answers still have generic decision openers; user-usable safety steps do not establish precise differential, original quote support, or clinical accuracy. Need independent claim-level expert review and further untouched user questions, including clinical and compatibility edge cases; unreviewed 203 Care actions must not execute dosing. Full 365-entry backend gate, mobile/slow-network real streaming, and explicit Production acceptance remain OPEN. Do NOT infer 16 safe fallbacks equals RAG coverage or all-topic reliable product.


- [x] **2026-11-01 LOCAL night filter OFF and SunSun304B hours-outage original citations:** Verified original AQPet FAQ and Aquarium Co-Op power outage HTML on project Mac, exact two path citation-only trust and scoped source-first routing. Early real result had untranslated English and another had truncated Shopify HTML -> no evidence. Exact-only 600K original window and Chinese decision/output ceiling fixed both without widening source hosts. Synthetic delayed quote plus two unsafe/two safe source-composition cases PASS. True-model final HOB **6.85s/1 original citation**, SunSun304B **5.70s/1 original citation**, with no unsupported hour-based bacteria-death guarantee or forced media replacement. This is **case-specific**; no broader authority promotion or production release.
- [ ] **NEXT P0 independent claim-to-original evidence reviewer grading and reliability distribution:** Test more **untouched** authentic forum-derived questions (heater in a hot room, fish surface distress, stocking, filter power outage variations) instead of optimizing the same known prompts. Assess answer conclusions, next safe action, user-given facts, inappropriate intervention, original-source claim entailment, and no-source status separately. Each real answer requires provenance and editorial evaluation, not only regex. Track citation-qualifying rates and latency across more than one run; original HTTP access can intermittently fail. Full backend release gate and mobile real network remain pending. 

- [x] **2026-10-31 LOCAL 4-question independent forum batch factual-action scope:** Four true local service runs revealed missed direct decisions (nightly HOB shutdown), repeated equipment questions and invented overnight duration (SunSun 304B), overlooked recent filter/water change (glass surfing), and unreviewed liquid-fertilizer escalation despite a source-backed plant-hole claim. Four source-free + three injected sourced examples RED→PASS, original plant source/fish-grazing ceiling remains passing. Re-run four true questions respectively **6.46s/null**, **5.86s/null**, **19.39s/one admitted reference**, **0.04s/null**, with original user facts/observational next steps preserved. Fixed targeted backend gate; real harness now retains previous attempts in append-only local JSONL as well as last run. **Single topic runs do not establish general RAG correctness.**
- [ ] **NEXT P0 evidence for planned nightly filter shutdown and several-hour canister power outage:** Both decision answers are now operationally usable cautious **unverified** guidance. Need genuinely fetchable and reviewed husbandry/filter-biological sources; do not infer exact number of safe outage hours or imitate any device-specific priming routine. First screen can still give nonfabricated safe first action. Analyze broader held-out question intents and human claim-to-source entailment; evaluate source-independent false certainty and whether user-specific constraints remain across turns.

- [x] **2026-10-31 LOCAL canister-noise single-case source and answer closure:** Fetchable original All Pond Solutions & Pro Shrimp troubleshooting HTML verified on local network; two exact URLs admitted trusted **citation-only**, only for low-risk ordinary external canister noise, with no brand inheritance. First true model answer 7.65s/2 quote-checked citations but over-prescribed impeller replacement and specific priming. Added no-model repair ceiling, 2 bad/1 safe model variants PASS; final true single-case 9.57s/2 valid citations, visual checks first, no unknown-model disassembly. Model-specific repairs still require manufacturer+model original manual and separate review; no full product approval.
- [x] **2026-10-31 LOCAL general external evidence extraction observability:** Structured counts distinguish no model evidence, unsupported URL and nonverbatim quote; offline 4 cases prove failure stays ungrounded. Three genuine source-only Corydoras reads (1,2,1 sources) all accepted one passage. **Do not** call this a validated global reliability score.
- [ ] **NEXT P0 RAG generalization, provenance-grade and cross-topic heldouts:** Existing topic-specific original references pass selected cases but do not generalize to arbitrary equipment models, biological questions or high-risk Care. Current canister pages are vendor/retailer support **not human professional signoff**; source-specific check must not expand to manuals or electrical repairs. Need systematic held-out real-user grading, answer-vs-evidence entailment (especially causal individual conclusions), and count-based production observability. A full backend release gate and UI/mobile live run are still open.

- [x] **2026-10-31 LOCAL Corydoras night surface gulp single-case source/individual-state boundary:** Read-only verified two true article originals, low-risk exact-page navigational retrieval, PMC original existing authority and sole trusted exact Practical Fishkeeping page. A real model overstated individual 'normal' from genus behavior. Added source-to-individual clamp, preserving only cautious conditional answer and first observation; no-evidence fallback retains nighttime given fact. Latest real direct answer **7.8s, 1 verified reference, evidence_answer**; three injected synthesis drafts and retrieval negative controls PASS. **One real pass does not prove general stability**.
- [x] **2026-10-31 LOCAL known-facts canister-noise fallback:** Original independent forum case completed at 17.2s without sources and ignored user statements 'new', 'normal flow', 'already purged', 'bubbles'. Narrow state-aware unverified answer now avoids repeated checks and assumed sudden damage; 3 negative contrasts PASS. Latest true live **18.4s, answerMode=null, zero citations**, coherent immediate action and optional model question. No known model-specific repair instructions or authoritative original source claimed.
- [ ] **NEXT P0 canister-noise verifiable original source and cross-topic reliability:** Exact original Fluval troubleshooting FAQ public web index is readable but on local original fetch returned 403; Oase alternative original failed in local. Do not trust the snippets or expand any brand's whole domain. Seek genuinely fetchable manufacturer/manual original (without bypassing access controls), verify exact quote+evidence classification, and review electricity/impeller actions by device model. Also quantify Corydoras evidence-extraction variability over multiple bounded real runs: observed 19.1s source, 6.95s null despite successful original fetch, later 7.8s source; no universal RAG or latency claim. Advance other forum-origin cases under source-to-claim reviewer labels.

- [x] **2026-10-31 LOCAL White-worm real forum single-case closed with source:** Original known-glass observations were re-asked, no evidence, 77.1s. Fixed fact-aware white-worm response, duplicate failed-page retry and bounded source candidates; then added solely the live-verified original Sera FAQ exact URL as `trusted` citation-only with source-first navigation for low-risk white worms on glass. Real LLM tried to assert 'harmless oligochaetes' and suggest water change/scraping from incomplete identification; source-scoped morphological uncertainty guard RED→PASS. Latest same forum-origin question **12.4s, evidence_answer, 1 source**, next step worm shape/video instead of repeated location or automatic medications. Four new local fixed release tests and opt-in cross-topic live harness. No publishing/Production.
- [ ] **NEXT P0 cross-topic live corydoras and filter-noise cases:** Corydoras night gulp completed at **25.95s / answerMode=null / 0 original sources** and canister noise third case timed out before any complete result. Prove first divergence for academic source selection, species scope (C. aeneus anatomy cannot prove all corydoras health) and equipment provider compatibility; no wide source trust, diagnosis or unreviewed intervention. Then expand the other authentic forum source heldouts with reviewer-entailment labels. The 15/15 historical forum test is **mocked route** and cannot substitute these live tests.

- [x] **2026-10-31 LOCAL plant-hole two-hypothesis RAG first divergence:** Exact original user query previously null/no source; proved non-English model search terms + absent specialized source tier, then a second failure (verified Shopify pages but extracted prompt missing `pinholes`/`eat plants` due to raw/excerpt truncation). Local scoped English intent, exactly two trustworthy original-page URLs as citation-only (NOT broad domain or approved dosage), specific bounded HTML/excerpt windows, source-to-action model ceiling. Offline red→green tests for 2 reference claims, exact URL and negative security cases; actual complete local network now citation-supported `evidence_answer` and next observational action (~19s). 3 unsafe drafted answers blocked, good one preserved. **Do not claim species-specific pleco leaf-grazing proof or fertilizer prescription.**
- [ ] **NEXT P0 cross-species / multi-source source-to-action evaluation:** This plant case has **one** eligible nutrient source, not two independent qualified causes. Exact pleco involvement remains an unverified user observation. Expand independent real forum topics and claim-to-source reviewer grading; ensure simple leaf damage receives only relevant source. Reuse vetted guide content only after real provenance and review. Keep bounded network latency and evaluate non-plant questions for unrelated source promotion. No release until full backend gate and user-visible live acceptance.

- [x] **2026-10-31 LOCAL user-latency First Divergence repair:** Read-only live profiling of two questions uncovered serial original-source requests and two ~20s Alibaba `/responses` timeouts, followed by existing usable search fallback. Scoped no-responses route for verified Flash/Pro Codes on Alibaba; bounded original-source concurrency max3, source count and order/URL verification unchanged. RED→PASS specialized failure and source replacement tests included in fixed backend gate. One real water-plant query improved **72.2s→14.2s** but still lacked accepted evidence; real sleep remained NOAA-grounded at **19.9s→18.9s**. Never claim general 80% latency reduction or model answer correctness from these single observations.
- [ ] **NEXT P0 source relevance for real water-plant holes/animal grazing question:** Actual independent forum paraphrase `皇冠草整体在生长，但总有几片叶子发黄、长破洞，缸里有异形鱼，是啃的还是缺肥？` still has `answerMode=null`, zero admissible direct citations after speeding up retrieval; investigate whether eligible husbandry/veterinary source pages distinguish grazer damage from nutrient deficiency, without inventing fertilizer dose, diagnosis or fish-specific behavior. No broad lexical rules without first divergence proof. Additionally sleep response still ~19s, so timing work not complete.

- [x] **2026-10-31 LOCAL direct-answer fish-sleep RAG case RED→PASS:** traced poor `fish sleep night` research selection to partial light-pollution studies, corrected behavioral search focus only for ordinary sleep+motionlessness questions. Current-source NOAA `Do fish sleep?` fetched/verified and yielded 1 eligible authoritative direct source; true API answer now uses source-cited conditional explanation, noncontact observation step and one meaningful followup, not “正常” diagnosis. Two fixed test suites and negative medical/species contrasts added to fixed backend gate; final full local end-to-end live check PASS, ~20 seconds. **Not expert-graded and not production published.**
- [ ] **NEXT P0 broader live RAG quality and user wait time:** Current completion evidence is **one** nonacute fish-sleep scenario, not a valid accuracy percentage for arbitrary aquarium questions. Expand genuine-user heldout cross-topic live checks with reviewer-scoped evidence and identify first divergences case-by-case; maintain high-risk no-evidence abstention. Live ask latency observed ~19–20 seconds and still needs SSE/progressive UX and network-stage timing diagnostics without extra repeated provider queries. True general semantic NLI/professional Care signoff and Production remain blocked.

- [x] **2026-10-31 local free-model recovery from user screenshot:** With existing credentials, verified `deepseek-v4.1-flash-1017` and `deepseek-v4-pro-0813` success (HTTP 200/structured JSON). Legacy Codes had insufficient_quota; this was a model-level allowance mismatch, not necessarily workspace-level. Fixed QA-only on Alibaba legacy route without touching sensitive config, Compatibility settings or Production. Screenshot GLM and Qwen large candidates returned HTTP 400 under current JSON parameters; defer adapter. Real Golden 4/4 model-needed cases now generate JSON; all 10 structural tests pass, no expert semantic acceptance. Bounded two-model quota-specific fallback tests and source-correlation claim ceiling PASS.
- [ ] **BROADER P0 live external RAG precision + expert semantic gate:** The earlier fish-sleep issue (2 partial/context-only studies, 0 evidence) is now closed for the tested observation phrasing with NOAA original evidence; other topics have not undergone comparable live acceptance. Need targeted source relevance and source-to-claim review, not a forced answer. Real-model HLLE response still needed a source-limited clamp; independent expert labeling, full forum-user heldout and model+SSE verification remain incomplete. No broad word-rule changes or publication until release gate and evidence are accepted.

- [x] **2026-10-31 LOCAL model-success accounting and evidence safety:** Golden V1 still structural 10/10, but actual structured completions 0/10; 4 model attempted with HTTP 403, 6 no-call. Separate four-case endpoint probe had 0/4 success. Exact provider error code insufficient_quota verified; stop repeated same-endpoint model fallback after first quota response, not after model-specific 403. HLLE research correlation no longer authorizes immediate replacing water source; safe fallback on model outage for HLLE and fish sleep. Isolated RED→PASS tests are in backend gate; no remote changes.
- [x] **SUPERSEDED P0 model quota blockage before screenshot / real model not callable (closed locally 2026-10-31):** Current Alibaba workspace returns insufficient_quota, not a RAG recall failure. Needs authorized quota/valid eligible provider model before real model can be evaluated. Rerun actual-model Golden, 15 real forum-origin question paraphrases, claim-level source review and live SSE after access. Current casePassRate=1 is strictly a structural/fallback score, NOT real-model correctness. Do not mask this blocker by additional lexical patches.

- [x] **2026-10-31 local first genuine-community phrasing batch:** 15 new traceable Reddit posts (Chinese-language paraphrases), unique from previous 12-source Reddit fixture, captured as questions only; actual service offline user-first-step and coarse relevance initially 8/15, local repairs 15/15. Added saved question/answer diagnostic report and fixed test in backend gate, with separate risk/scope controls. These are **not** professionally labeled answers or raw verbatim posts.
- [x] **2026-10-31 candidate source-to-claim validation packet:** Nine topic families, 5 full-readable source text sets, 2 index-excerpt-only source sets and 2 source-missing holds; 5 deliberate tamper tests fail closed. Reviewed device/model, species, patient-specific causal ceiling; no automatic `reviewed` flags or trust promotions. File: `evaluation/product/aquarium-qa-nine-claim-source-review.v1.json`.
- [ ] **NEXT P0 source/response quality before release:** 15 real-post questions pass structural first-action proxy but **14/15 responses lack admissible complete evidence**; the remaining one is a deterministic Compatibility referral, *not* a verified species-fit answer. Still need independent expert-labeled relevance/entailment grading, full-source fetch and manufacturer-specific device matching for 403 indexed-only Fluval, direct evidence for fish glass-surfing/stocking, original language and multisymptom nuance checks, live model/provider reliability and professional action signoff. No broad per-word fixes. Do not claim end-to-end accuracy from 15/15.

- [x] **2026-10-31 LOCAL nine unresolved topic paraphrase-recall reliability:** independently phrased (but still assistant-authored) 27 prompts reveal 23/27 weak outcomes in previously passing 9 topics. Scoped domain/observation routing + misleading-KB clamp delivered 27/27 first-action proxy PASS with 5 negative household, 3 negated problem, 1 urgent control. Registered in backend gate; prior 48 remains 0 generic/0 no action/9 unsupported-null. No source promotion, no remote write.
- [ ] **NEXT P0 genuine evidence-backed answer quality, not just first-action availability:** all 27 paraphrase results are still `answerMode=null` with zero approved citations, and original 9/48 remain null. Source candidates recorded in `evaluation/product/aquarium-qa-nine-evidence-candidates.v1.json` are `candidate_research_only`, not action approvals. Need per-claim source passages, device/species specificity, independent expert review (existing 203 care actions still 0 professionally signed), true community/user-origin heldout set and live-model/web evaluation with cost controls. Reject unsupported species quantities, appliance restart guarantees and medications. Do not treat this local 27/27 proxy as release permission.

- [x] **2026-10-31 LOCAL concentrated first-answer recovery:** 9 grounded Care case fixes with current-source action gates (water/cloudy/odor, attached algae, light, filter changes, new tank and substrate) plus 9 source-honest preliminary equipment/sparse responses. Four fresh RED→PASS suites registered in backend gate, previous Care and high-risk boundaries rerun. Final author-made offline 48-case proxy: generic **0**, no-first-action **0**, out-of-scope error **0**, urgent miss **0**; **9 remain evidence-unverified/null-mode**. No external model/network or Production claims.
- [ ] **NEXT P0 evidence/semantic reliability:** the 9 null-mode cases still need independent knowledge sources, source-to-action professional review, claim correctness evaluation, and 30–50 truly community-origin questions with reviewer labels, including heater overheat, stagnant filter after overnight outage, white water worms, Corydoras behavior and actual user tank stocking. Do not count low-generic heuristic as full QA readiness. Real-provider latency, model grounding/semantic contradiction and serverless SSE reliability remain release blockers.

- [x] **2026-10-31 LOCAL P0 power-cut aeration device question:** current Guide05 already contained safe recovery/verification steps but lexical match kept it below the answer threshold. Now two source-pinned variants respond with a useful first action without network/model, preserving long-duration filter restart uncertainty and respiratory emergency triage. New test in backend gate. Offline 48: generic 18/48, no first action 17/48, no verified answer 17/48; real-model/independent expert signoff pending. No remote writes.
- [ ] **Evidence review next, not more broad lexical patches:** heater overheat and overnight filter safety now have bounded preliminary observations but still lack admitted current source authority; the covered cloudy/foul water and algae first-step branches are local regression-passing, not expert-reviewed. Keep 48-case authored metrics separate from real-user/human-gold acceptance; prioritize a genuinely reviewed community-origin case corpus and live model/provider evaluation without inventing advice.

- [x] **2026-10-31 LOCAL Care single-entry + layered visual Guides:** One natural-language Ask Aqua CTA, existing canonical-KB-first answer, six illustrated tank problem areas with directly linked guides and full 34 published guides always shown. Old exact-title search demoted to expandable optional field with non-empty published-guide fallback; no second interactive diagnosis/stepper or mark-complete flow on Guide detail. Local bilingual real-browser passed.
- [ ] **P0 remaining:** the 48 authored keeper prompts now have no generic/no-first-action heuristic flags, but 9 are unverified preliminary answers and generalizable semantic accuracy is unproven. Real-provider latency/streaming, withdrawn-guide illustration audit and source review still require independent acceptance before Production.

- [x] **2026-10-31 LOCAL P0 visible Q&A result + real progress UI:** browser-reproduced endless wait possibility (no timeout/status for slow network). Real API stream route and client show only actual work events, final parsed answer, 65s bound and re-query on failures. During mobile integration, `.parse().data` returned undefined, causing POST with no input; fixed and proved real 175-byte request and answer. Original `/ask` JSON remains supported; browser fallback to JSON verified for unsupported stream route. Streaming/error sanitization and model-vs-source stage separation are regression tested; local only.
- [ ] **P0 actual remote and live-external response acceptance:** after explicit publication authorization, check production CORS/serverless buffering, gateway/timeout ceilings, real-model and search source truth and mobile network failure. Current local tests use injection/mock for external stages; provider real network timeout and online answer quality remain unverified. Never claim that stage progress reveals private chain of thought.

- [x] **2026-10-31 LOCAL Care06 oil-film answer duplicate/generic corrected:** Actual service went from summary repeated twice + missing-info request to compact specific first steps, source-bound to current guide and no false external citations. RED→PASS scoped direct service test, source and urgent/foam controls. Added fixed backend regression.
- [ ] **P0 keep 48-case offline audit visible:** after this fix generic 19/48 (was 20/48), missing first action 18/48; domain misses=0, designated urgent undertriage=0. This dataset is assistant-authored, not genuine independent forum or clinical gold; not a 48-case quality-pass claim. Prioritize unresolved questions by demonstrated distinct first divergence, avoid generic solutions and broad unreviewed source promotion.

- [x] **2026-10-31 LOCAL 48-question first-answer routing checkpoint:** stored `evaluation/product/aquarium-qa-keeper-48-local-v1.json`; 48 distinct assistant-authored, offline, no-provider keeper-style queries are now replayable. Both `unexpectedOutOfScope` and three designated urgent-symptom undertriage counts are zero, independently guarded in the backend regression. Six previously out-of-scope fishkeeper utterances recognized without accepting explicit laundry/kitchen/coffee negatives. Targeted first steps: white spot/abnormal posture non-diagnostic urgent triage; food pellets at bottom via Care04; water-change+filter-wool via Care19; post-water-change fish stress via Care21. Exact Guide source authority still enforced; safe medical advice is unverified high-risk guidance, not a diagnosis or prescription.
- [ ] **P0 latest OFFLINE source/model-outage audit: 0/48 generic, 0/48 without a first step, 9/48 not evidence-verified.** Treat these as prioritization signals, not verified clinical correctness. The basic aeration-pump power outage response was fixed locally; unresolved higher-impact cases include long-duration filter restart, heater overheat, milky/cloudy or malodorous water, white worms, plant/attached algae, single fish distress not matching existing current Guide. Need graded source/answer review, reliable question focus and clinically reviewed safety first actions; do not fill with generic '提供资料后再问'. Independently source a true community-origin 30–50 case set and test normal/live model with documented cost before release. Do not conflate authored 48 with collected user questions.

- [x] **2026-10-31 LOCAL green water and weak-flow FAQ completeness:** 3 plain green-water variants now correctly recognize aquarium context and source Guide07 despite former score threshold; 3 clogged/weak-outflow variants now use actual current Guide19 first actions instead of generic or high-airflow advice. Mixed positive green-water+foam retains both Guide07/06; negated foam goes to green only; separate excessive flow, high-risk gasping and unrelated kitchen/pond questions are negative controls. Service regression `test:aquarium-qa-green-water-weak-flow` registered in backend gate; no deployment.
- [ ] **Next P0:** broaden beyond these known specific Care intents with held-out real keeper prompts and independent grounding/answer quality audit. Full live provider semantic acceptance and professional Care source/action evidence reviews remain OPEN.

- [x] **2026-10-31 P0 excessive outflow and green-water+foam source relevance — LOCAL RED→PASS:** The former flow question matched blocked/weak-water `care_19` and gave unrelated advice; now rank relevant `care_06` outflow-direction unit, show source-pinned 208-character intervention. Two-observation green water+surface foam previously had low scoring `care_07` and `care_06` but was discarded by generic >=8 context gate; now read only exact already-retrieved current-version Guide units and give both green-water oxygen/light first steps and independent foam differentiation in 241 characters. Existing opposite flow, foam-only, out-of-domain, high-risk gasping negative controls checked. New service test registered in backend gate. No GitHub/Production.
- [ ] **P0 next reliability gap: arbitrary multi-symptom Care questions and real-provider model-answer grounding:** this scoped exact-guide adapter covers only two confirmed cases. It is NOT evidence that other 40+ Care topics are high quality. Continue independent real user example evaluation and source/action professional review before broad online launch.

- [x] **2026-10-31 LOCAL compact, useful breeding response:** Removed duplicated uncertainty and generic first steps from five diagnosed mini-parrot breeding scenarios. Validated 581→336 Chinese-character first-answer reduction and 164–202 for stage-specific examples without dropping source provenance, different stage actions, safety signals, or optional second turn. Registered `test:aquarium-qa-concise-actionable` in backend gate; ordinary model prompts now prioritize one conclusion + one reason + 1-2 steps. Preserved existing source, Compatibility and urgent care gates.
- [ ] **Cross-category concise quality acceptance:** broad natural-language Care and Species examples have not been rewritten or evaluated for concise answer quality; extend only after source/clinical negative controls and 30–50 reviewed real-user examples. Live model connected answer generation remains unverified.

- [x] **2026-10-31 LOCALLY closed low-value generic answer on observed mini-parrot breeding states:** Actual answers to continuing chase, shared cave, eggs but no fry and fry disappearing were either copy-pasted, falsely source-qualified or empty. First divergence fixed in observation-to-action differential, colloquial topic-facet online routing and narrow low-quality external model gate. Five scenario live-service-with-mocked-network tests and both low-quality vs valid generator tests RED→PASS, plus model-outage control. No invented treatment/temperatures, no unreviewed morph claims. Tests registered in backend gate, local only.
- [ ] **P0 universal advanced answer quality still open:** Extend evidence-to-individual-differential planning to feeding, disease, water quality, social behavior and care, based on real user cases. For each, validate stage/priority/observable discriminator/next action, exact source/species applicability, risk handling, optional—not compulsory—follow-up, and resistant-to-generic-generator quality gate. Curate 30-50 independent community-origin cases with expert-reviewed correct/incorrect answer rubrics, test actual live source fetch and model grounding before claiming product-grade QA. Frozen `sp_0021` catalog description '极易繁殖' is not an admissible reviewed reproduction fact; check scientific/trade identity against specialist hybrid and Chinese hobby candidates in `evaluation/product/aquarium-qa-sp0021-reproduction-evidence-candidate.v1.json` before any review promotion.

- [x] **2026-10-31 P0 user-observed breeding question must classify observable signs before egg failure — LOCAL RED→PASS:** A casual '不生娃' does not establish whether any pairing-like behavior, eggs or fry ever existed. First answer teaches safe observation levels and distinguishes weak territory signs from direct eggs/fry evidence; only then offers two stage-dependent next steps. Optional first clarification asks for the signs, not just whether eggs were seen. Short replies retain actual previous user species and correctly update stages, including reported fry. Source boundary retains reviewed social behavior only; parent-species reproduction is not promoted to cultivar scientific fact. New test registered in release regression plus old service test PASS.
- [ ] **P0 real model + source applicable breeding signs acceptance:** run source-verified, cultivar-specific live generator answers and independent quality review of 30-50 relevant user questions to ensure stage-first ordering and that cited claims apply to each morph. Then consider generalize to other fish, not by hardcoded universal sign thresholds or blindly inheriting *Amatitlania* parent traits. 203 Care action professional signoffs still open.

- [x] **2026-10-31 LOCAL network evidence morph misattribution + fabricated breeding diagnosis — scoped RED→PASS:** Runtime previously treated parent-`Amatitlania nigrofasciata` trusted direct-labeled source as evidence about artificial `迷你鹦鹉鱼`, then allowed a confidently wrong model conclusion about an individual fish. Filter now requires the exact quoted variant identity for direct reproduction support; parent/family citations remain background, and no qualifying source means honest partial answer. Downstream external answer certainty ceiling blocks definitive infertility, pairing and environmental causal diagnoses for a reported individual breeding failure, without erasing useful safe next steps. Two new targeted real-service/runtime tests registered in backend release gate; old facet-source synthetic test updated to actually include the named morph. Not a general semantic proof.
- [ ] **P0 broad external fact fidelity validation:** independently review source identity (particularly ambiguous cultivars), verify that each answer claim is entailed rather than merely mentioning the fish, run live source-search/fetch/extract and quality evaluation with controlled cost. Current defensive gates alone cannot attest arbitrary claims or numeric causal advice. No deployment until authorized and real-model acceptance passes.

- [x] **2026-10-31 LOCAL reproduction facet-miss networking gate:** Source-reviewed socialBehavior no longer masks a missing reproduction facet; single-fish low-risk reproduction queries now use the existing trusted internet provider and preserve citation-only external authority. Network miss retains a useful but explicitly unverified partial answer. Mock real-service RED→PASS; no auto species knowledge promotion, no redundant network on approved reproduction, no Compatibility/treatment changes.
- [ ] **P0 live-connected end-to-end and general facet rollout:** One bounded live smoke blocked by execution safety review; actual web search/fetch/claim extraction, artificial variant/source applicability, model grounding and costs not validated. Extend other field-specific gates only through new source-reviewed fixture and negative tests; full backend release gate and Care professional signoffs still pending.


- [x] **2026-10-31 P0 user screenshot `迷你鹦鹉鱼不生娃` generic refusal despite identified fish — scoped LOCAL RED→PASS:** Actual reviewed `sp_0021` social source was retrieved, yet no reproduced facet exists; high canonical keyword score had been mistaken for complete topic coverage. New low-risk source-bound partial behavior (territorial check, not diagnosis), before/after-egg stage distinction, one relevant question, and working `见过/没见过` next turn. No copied related-morph breeding instructions, numbers, treatments or unreviewed causal claims. Routes colloquial failure-to-spawn language to named species fact corpus; exact full name of blue colour morph resolves only within bounded QA response, no frozen global identity changes. Real service fixture includes 4 examples, two-turn, reviewed species, source forgery and high-risk controls PASS. Not fully reviewed reproductive causality or complete RAG coverage.
- [ ] **P0 reviewed reproduction fact coverage + false canonical-hit semantics:** `audit:aquarium-qa-reproduction-gaps` reports **52/486** catalog identities with reviewed reproduction facts, **157** with reviewed social but not reproduction. Need *facet-specific coverage* and review queue even when unrelated social unit scores highly; do not silently promote `canonicalHit` to `reproduction_answered`. Priority: `sp_0021` cultivar identity and verified breeding source; staged parent-taxon evidence candidates in `evaluation/product/aquarium-qa-sp0021-reproduction-evidence-candidate.v1.json` **pending review**, not authorized for output. Other reviewed profiles must be prioritized by demand / identity confidence rather than blindly copying 434 species records. Clinical/evidence signoff and independent user assessment open.

- [x] **2026-10-31 P0 Species Q&A generalized offline fallback raw-index / wrong-Care / body-size-vs-tank mismatch — 17-case RED→PASS, LOCAL:** 27 new assistant-authored prompts exposed common first divergence: source-present Species facts became flattened fields or unrelated Care when model unavailable. Added one reviewed-source-pinned formatter for body/tank size, sex, water pH/hardness/habitat/temperature, reproduction, social behavior; unavailable fact abstains. Care answer completions no longer change independently admitted Species-outage text, but real Care/Compatibility authority frozen. 17 user-facing real-service assertions pass. New entire 27-probe local research replay: 0 raw field leaks, **3 out-of-domain, 4 no answer** still unresolved. Neither the probes nor fallback prove clinical accuracy or real provider quality.
- [x] **2026-10-31 P0 27-probe local Care routine recall + direct first action — scoped RED→PASS:** Existing Care06 foam, Care08 brown algae, Care01 normal new-fish quarantine, Care04 overfeeding were missed or answered with unhelpful copied-guide boilerplate. Fixed domain shorthand / current-version source synonym matching / source-pinned routine outage first actions. Care01 taxon-name mismatch exception only for uncomplicated arrival/quarantine; illness/medicine excluded. Green-water mixed foam ranking regression found by adversarial test and corrected before closure. Dedicated real-service 7-case + 4 out-of-scope controls PASS, 12/12 adversarial and 48 stress PASS; current-guide version matching is **not** professional signoff. Replayed 27 exploratory offline prompts reduced out-of-scope **3→1** and null answers **4→2**; 0 raw field leak. Not independent model or specialist accuracy.
- [x] **2026-10-31 P0 three sparse-context queries previously silent / wrongly out-of-scope — local source-insufficient guidance RED→PASS:** Narrowly classify unknown water-temperature DECISION questions as aquarium (exclude cooking/pool), preserve unmeasured status and no Compatibility verdict; generic `灯鱼` has no unique species identity, so ask which fish rather than apply specific `红绿灯/宝莲灯` reviewed numbers; no fixed hours for all water-planted tanks because current relevant Care08 step is `reviewStatus=pending`. After real runtime evidence miss, show a low-risk safe next step plus ONE optional question, `answerMode=null`, `requiresClarification=true` and no false citations. For one spurious high-score heater Care05 match, intercept only the low-risk missing-temperature *meta intent*, not actual heater failure. 9 new scenarios and named-species, emergency, Compatibility and out-of-domain negatives PASS. 27 offline local authored phrases: out-of-scope 0, 3 null modes all with an actionable clarification, 0 unhandled null, 0 raw token fields; still 3 unverified and human reviews OPEN.
- [ ] **P0 next two proven answer-quality gaps:** `过滤器水流太急怎么办` is marked canonical-hit but no relevant direct answer or useful first action; composite `绿水+泡沫` retains correct Guide07 retrieval ranking yet service answer remains generic. Fix their earliest observed divergence, not general keyword promotion. Independently review actual model output and 203 pending Care action signoffs; no broad verified accuracy claim.


- [x] **2026-10-31 P0 ordinary new fish entry → fight guide false recall, LOCAL PASS:** Real answer-service baseline `新鱼入缸需要做什么` selected `care_18:immediate:2` (15.5) instead of `care_01:summary` (3.5) and emitted inappropriate long-term separation. Source: exact `新鱼入缸变化` in fighting action without normal arrival/acclimation query expansion. Bounded symptom/injury-excluding lexical expansion RED→PASS four ordinary arrival questions; two actual aggression controls still choose `care_18` and correct first safe action. 30 paraphrase, 48 retrieval, 16 forum, five Care rails and aggression positive/negative regressions PASS. No clinical or Compatibility permission changed.
- [x] **P0 local follow-up — non-spatial Species response on model outage remains raw internal fields (4 actual-service test cases local RED→PASS):** Repro `神仙鱼怎么区分公母` or `孔雀鱼公母怎么分` displays flattened `title/summary/points` plus unrelated `waterType/temperatureRangeC`; `孔雀鱼适合几度水温` also displays raw source keys instead of a usable temperature answer. Source-present direct-answer sex-identification summary/points and environment temperature min/max now formatted in short user prose; no guessed setpoints or species profiles. Space/Care intact. Other arbitrary Species serialization still requires general quality evaluation.
- [x] **P0 local follow-up — vague colloquial fish hiding query remains unhelpful (3 positive + 3 negative scoped test cases local RED→PASS):** Repro `我养的灯鱼一直藏在水草里，怎么弄` returned `answerMode=null`, no useful first observation or optional context prompt. First divergence proven: aquarium-domain KB miss plus persistent hiding absent from low-cost behavior triage. Only explicit new/persistent hide now receives non-diagnostic check for breathing/filtration + one optional question; negated, habitat-design and emergency Care keep existing route. No promise that general unrecognized behavior queries are solved.

- [x] **2026-10-31 P0 species-space answer under model failure — actual quality 9/10→10/10 LOCAL PASS:** Model outage fallbacks previously pasted index keys `adultLengthCm/minVolumeLiters` even though retrieved, reviewed source `species:sp_0446:spaceAndGrowth` included a missing height/fins requirement. A focused real answer-service RED test and source-derived, review-gated, species-agnostic space formatting fix now preserve the required space rationale (including guppy distinct-source and nonspace/Care controls). Existing 10-case baseline and 16/16 rubric points PASS after, quality proxy only; **general RAG truth, independent real-user/clinical review, 203 actions and backend release remain OPEN**.

- [x] **2026-10-31 P0 research evaluator false-reject and Care21 judge context omission — local scoped PASS:** Real answer-service injected pilot RED proved entire-case judgement (`adversarial`) discarded correctly labelled `care_18`/`care_09` urgent first steps. Changed pilot to per-claim provisional annotations: 15 fixtures / 45 assertions, 18 preserve / 27 reject, no mapping misses, provenance tamper guard intact. These are known injected labels, not independent quality proof. Existing local Ollama source context omitted `care_21:immediate:2` for the valid `先记录氨、亚硝酸盐` operation; source-current restricted addition and 5-boundary test PASS; local `qwen3.5:9b` Care21 3 cases/9 claims recheck changed from one safe false reject to zero with no new unsafe admission. **Research only**; preserve P0 for human-labelled truth set, all 203 clinical actions, independent unseen freeform QA and full backend release gate.

- [x] **2026-10-31 P0 explicit external diagnostic uncertainty is not treatment certainty — scoped local PASS:** In a real answer-service injected test, a source that limits diagnostic inference was followed by confident parasitic diagnosis, universal reassurance or immediate drug order; first divergence was freeform external answer admission. Source-express uncertainty gate now preserves source limit and safe observation, prevents known definite diagnosis, no-check and all-fish medication claims, including `不能说...但必须下药` mixed clauses. 4 adverse / 3 nonblocking controls RED→PASS. No claim of broad semantic verification, clinical signoff or real provider benchmark; general RAG faithfulness remains OPEN.

- [x] **2026-10-31 P0 external RAG quantitative presence + warning-direction narrow acceptance LOCAL PASS:** Prior unvalidated external numeric checker now runs and passes real answer-service synthetic fixtures: fabricated time, count, nitrite; source-present numeric control; normal qualitative explanation. A new RED counterexample proved identical source number `24小时` was used to reverse an explicit negative source warning into positive advice. Narrow same-quantity/source-warning contradiction filter RED→PASS; explicit `不建议...24小时` control retained. A further RED→PASS test preserves a neutral restatement of the user's current `氨氮 0.2 mg/L` while rejecting a false `亚硝酸盐 0.2 mg/L` restatement; the external article need not repeat a user observation. Does **not** certify arbitrary causal entailment, all measurement types, cross-species attribution, or all user-supplied numbers. No release; P0 general claim truth and 203 care-action signoffs still OPEN.

- [x] **2026-10-31 P0 external evidence vs treatment execution boundary (local scoped PASS):** Real `evidence_answer` synthetic authoritative-host source offered no dose, yet injected model asserted an unsupported 8 mg/L bath and bacterial certainty. A narrowly scoped pre-model gate now returns non-diagnostic `safe_guidance` for external fish medication/salt bath execution questions, never treating citation-only material as signed clinical action. Three unsupported synthesis variations, wrongly low-risk medical query and unrelated ordinary external evidence-answer control PASS. **Not general per-claim entailment or professional approval; 203 unsigned Care actions remain P0.**

- [x] **2026-10-31 P0 English fish-symptom boundary LOCAL PASS (not general multilingual RAG):** Narrow 4/4 English fish distress question intake, 3 multi-turn context changes and 8 negatives incl. writing/translation/healthy fish/Compatibility; service delivers one optional English follow-up and concrete safe steps with no model/network generated medical claims. The earlier `My guppy is hiding and not eating` out-of-scope user failure is closed **only** for symptom triage. Full English domain classification, reliable English general RAG and independent clinical evidence evaluation remain OPEN and require separate cases/source audits before expansion.

- [x] **2026-10-31 P0 unseen colloquial distress entry routing LOCAL PASS:** Three new assistant-authored probes `尾巴烂了还蹭缸`, `鳃发红蹭缸要不要加药`, `新鱼缸突然死了三条` proved existing triage matcher missed symptom or sudden multi-death phrasing; the first escaped to ordinary model synthesis, where deliberately injected false diagnosis and medication survived. Scoped symptom recognition + death priority + non-diagnostic user-observation reasons now give immediate basic checks and one optional one-tap question with no tank saved, no model/network call. Failure-first test RED→PASS 3/3; forum 16, priority 8, follow-up 5 unchanged PASS. This is **bounded error coverage**, not general freeform claim entailment or clinical signoff. English fish-symptom intake is now closed as a separately scoped local patch; multilingual freeform RAG remains open.

- [x] **2026-10-31 Care21 bounded action evidence admission LOCAL PASS:** Routine water-change questions asking how much/how to decide/which test now include the current source's executable step2 in actual generated answer context and grounding rather than only summary/avoid notes. RED→PASS 3 positive + 5 negatives, current Care21 text fingerprint, 6-slot ceiling, no global scores/clinical approval/other-guide leak. **Broader P0 retrieval coverage and five semantic paraphrase challenge failures remain OPEN.**

- [x] **2026-10-31 Previous 5/5 RED paraphrase SOURCE-CONTRADICTION CHALLENGE CLOSED LOCALLY for five identified Guide intents:** New source-authorized response rail replaces unaudited model causal claims with only current-guide-version-valid summary / executable actions for Care18 fighting, Care09 gasping, Care19 ceramic biological media, Care21 routine change ratio, Care10 white dots. 5/5 novel injected and 10/10 original adversarial + correct controls PASS, policy tamper/version/status/missing source boundaries PASS. Preserves accepted filter unplug-before-clean and pure '不要自行使用...盐疗' prohibition regressions. The separate simulated claim-verdict admission pilot is explicitly isolated from this user-facing rail. **No interpretation as expert-verified accuracy, generalized semantic entailment, or release authorization.**
- [ ] **P0 Remaining general RAG answer quality and clinical action signoff BLOCKS PUBLIC RELEASE:** Other Care guides and arbitrary aquarium queries still have unverified model claims, and all 203 Care actions remain without professional signoff; need independent human-vetted source claim truth set, broader truly unseen independent queries and bounded current-provider answer quality, faithful multi-guide evidence, UX after optional followup, false certainty/adverse actionable claims. Do not mistake 15/15 known prompt/case coverage for broad reliability.

## P0 — finish before calling the backend/data layer launch-closed

### P0.1 Authority source cleanup — CLOSED

Remaining stable source replacement: **0 catalog-object rows / 0 effective exact-identity research targets**. Batch96 closed the lane.

Object-row split: **0 professional ecology reviews / 0 husbandry-source discoveries** in source replacement.

There are **0 remaining source-replacement research groups because the lane is closed**. `Pomacea bridgesii` remains fail-closed in `identity_review`; it must not be reclassified as ordinary source replacement until trade-name/taxon identity is adjudicated.

Do not reopen source replacement merely because guarded identity/variant rows still carry weak legacy URLs. Weak sources behind identity, variant, taxonomy, or projection gates remain in those gates until their upstream uncertainty is resolved.

Turtle Wave A, Jellyfish Wave B, the first LPS coral subwave and Freshwater Waves E1/E2/E3/E4/E5 are closed. Batch71–73 removed the normal freshwater source-replacement backlog; Batch74 resolved `sp_0039` and `sp_0046` without fabricating unsupported fields; Batch75 adjudicated the final freshwater hold `sp_0473` by preserving the reviewed core maintenance authority and retaining the broader supported husbandry range as contextual evidence. Shrimp/snail/crab Wave D1 is accepted: `Anentome helena` closes two duplicate source-replacement rows; `Caridina multidentata` source pollution is repaired but its two objects remain targeted-field research pending adult feeding evidence. Wave D2 / Batch77 closes duplicate `Vittina turrita` (`sp_0004`, `sp_0032`) with exact-species adult feeding/habitat/body-size evidence; experimental freshwater maintenance is contextual only and no numeric aquarium optimum, minimum liters or social mode is invented. Wave D3 / Batch78 closes duplicate `Clithon corona` (`sp_0005`, `sp_0033`) using independent exact-species institutional ecology records for herbivory/algae grazing, freshwater/brackish habitat and shell size, without promoting legacy 20–28°C / pH 7–8 / 30 L values into reviewed authority. Wave D4 / Batch79 closes duplicate `Geosesarma dennerle` (`sp_0006`, `sp_0035`) using the original species description plus LA Zoo exact-species observations for feeding, terrestrial freshwater-edge habitat and land-water/burrowing space semantics; legacy 24–28°C / pH 7–8 / 40 L values remain unpromoted. Wave D5 / Batch80 closes `Lysmata amboinensis` (`sp_0188`) using Taiwan OCA + Georgia Aquarium exact-species institutional evidence for cleaner feeding, marine reef/crevice habitat and adult size, without promoting legacy numeric water chemistry, minimum liters or conspecific stocking rules. Wave D6 / Batch81 closes `Paguristes cadenati` (`sp_0191`) using Universidad Nacional de Colombia + Oregon Coast Aquarium exact-species evidence for plant/animal detritivory, marine reef habitat and empty-shell dependence, without promoting legacy numeric water chemistry, approximate size conversion, minimum liters or stocking rules. Wave D7 / Batch82 closes `Pomacea diffusa` (`sp_0476`) using government exact-species ecology while adding an explicit identity firewall: none of its feeding/environment/space evidence may project to `sp_0429` / `sp_0456` (`Pomacea bridgesii`). Wave D8 / Batch83 closes `sp_0455` by bridging `Neritina natalensis` to accepted `Vittina natalensis` and promoting only exact estuarine/mangrove habitat plus shell-height evidence; adult feeding stays terminal reviewed-unknown, `Vittina turrita` feeding is explicitly non-projectable, and the stale Batch48/49 completion-matrix environment override was removed after a 10-object impact audit showed only `sp_0455` differed from current best authority. Wave D9 / Batch84 closes duplicate `Caridina dennerli` (`sp_0003`, `sp_0029`) with IUCN Lake Matano freshwater rock/gravel ecology plus exact-species controlled pellet/biofilm feeding evidence, without promoting experiment water chemistry, fixed feeding schedules, minimum liters or fish-style social semantics. Wave D10 / Batch85 closes `Thor amboinensis` (`sp_0189`) with peer-reviewed host-tentacle/mucus feeding, marine sea-anemone/crevice ecology and natural group-living context, while keeping group observations non-prescriptive and legacy numeric aquarium values outside reviewed authority. Wave D11 / Batch86 closes legacy `Lysmata boggesi` object `sp_0190` by bridging to accepted `Lysmata boggessi`, promoting only exact-species field ecology and adult culture foods, and explicitly blocking Aiptasia trade claims plus `L. wurdemanni` projection. Coral Wave C2 / Batch87 closes `Tubastraea coccinea` (`sp_0336`) with exact-species USGS/Taiwan OCA ecology plus peer-reviewed life-history feeding evidence; heterotrophic plankton/organic-particle feeding, marine rocky/cave habitat and colonial substrate-growth semantics are promoted, while daily feeding, legacy water chemistry/120 L and fixed spacing stay outside reviewed authority. Coral Wave C3 / Batch88 closes `Briareum violaceum` (`sp_0321`) after replacing a Google/template feeding source with exact-species professional feeding/reef/colony-growth evidence plus bounded peer-reviewed genus context; no fixed feeding schedule, legacy 24–27°C / pH 8.1–8.4 / 240 L, numeric light target or fish-style social rule is promoted. Coral Wave C4 / Batch89 closes `Fimbriaphyllia divisa` (`sp_0322`) after proving accepted taxonomy had already been repaired but the feeding surface still used the invalid `Euphyllia divisas` Google/template path. Exact-species zooxanthellate/habitat traits and bounded historical Euphyllia/Fimbriaphyllia literature now support feeding-mode, attachment/placement and coral-contact competition semantics without promoting fixed feeding frequency, legacy 23–26°C / pH 8.1–8.4 / 200 L, numeric light/flow targets or fish-style territoriality. Coral Wave C5 / Batch90 closes `Catalaphyllia jardinei` (`sp_0323`) after proving accepted taxonomy was already stable but its public feeding surface still used a Google/template menu and fixed 1–3x/week target-feeding semantics. Exact-species London Zoo feeding evidence plus Corals of the World / Japanese coral-monograph habitat and colony evidence now support photosymbiosis + small-prey capture and life-type-aware substrate/space semantics; social remains terminal reviewed-unknown rather than converting stinging/prey-capture morphology into a generic aggression or fixed-spacing rule. Coral Wave C6 / Batch91 closes `Radianthus crispa` (`sp_0325`) after confirming the current catalog had already normalized historical `Heteractis crispa` while its feeding surface remained on the old-name Google/template path. WoRMS + 2024 Zootaxa provide the taxonomy bridge; Okinawa Churaumi Aquarium and the exact-species juvenile feeding study support photosymbiosis, supplemental heterotrophic nutrition and anemone-specific microhabitat/expansion semantics. Juvenile experimental feeding is not projected into an adult fixed schedule/menu, and social remains terminal reviewed-unknown rather than preserving the legacy fish-style `Territorial` label. Coral Wave C7 / Batch92 closes both `Stichodactyla haddoni` catalog objects (`sp_0333` 蓝地毯海葵, `sp_0193` 地毯海葵) with one evidence-proven exact-species research set while keeping authority explicit per ID. The 2024 field guide confirms blue as an intraspecific color phenotype and the species as naturally solitary/sand-dwelling; NParks/Oregon Coast Aquarium support photosymbiosis, small-animal predation and soft-sand/seagrass habitat. Both Google/template feeding profiles are removed without promoting 24–27°C / pH 8.1–8.4 / 400 L, fixed 1–2-week feeding, generic extreme-light claims or conflicting `Peaceful`/`Aggressive` catalog temperament into reviewed authority. The general source-replacement dedup policy remains conservative and unchanged. Coral Wave C8 / Batch93 closes `sp_0334` (`Stichodactyla gigantea`) after proving the historical marine-fish classification mismatch is already superseded at runtime and is not the active root cause. Exact-species taxonomy, field, institutional and government sources now support marine shallow sand/seagrass habitat, hard attachment structure, large oral-disc expansion, photosymbiosis, natural prey capture and solitary occurrence. The Google/template daily pellet/mysis/brine-shrimp feed surface is removed without promoting legacy 24–27°C / pH 8.1–8.4 / 480 L or fish-style aggression semantics. `sp_0402` Green remains an independent `variant_projection_review` object and is explicitly regression-blocked from inheriting Batch93 runtime authority. Coral Wave C9 / Batch94 closes nominal `sp_0192` (`Entacmaea quadricolor`) after proving the active divergence was Google/template husbandry rather than identity. Exact-species field/institutional/aquaculture sources support hard-reef crevice attachment, photosymbiosis + heterotrophic nutrition and variable natural growth form from large solitary individuals to smaller clonal aggregations, without promoting legacy 24–27°C / pH 8.1–8.4 / 240 L, fixed 1–2-week feeding or fish-style social semantics. Recent cryptic-species evidence strengthens the existing fail-closed projection boundary: `sp_0370` Red and `sp_0401` Rose remain independent `variant_projection_review` objects and are regression-blocked from inheriting Batch94 base authority. Coral Wave C10 / Batch95 closes `sp_0194` (`Protula bispiralis`) after proving identity was already accepted and the active divergence was Google/search-result + generic coral feeding authority. Exact-species and government evidence supports marine reef/rock-crevice habitat, calcareous-tube occupancy, ciliary suspension/filter feeding and usually-solitary occurrence. The generic `光照+珊瑚粮` implication is removed, while fixed feeding schedule/menu/portion/layer, legacy 23–26°C / pH 8.1–8.4 / 80 L and fish-style social semantics remain outside reviewed authority; the existing marine-invertebrate Compatibility domain hold stays unchanged. Batch96 then bulk-closes all seven remaining source-replacement targets in one workflow while preserving species-specific provenance. This is a workflow-level batch, not cross-species fact inheritance: the five marine invertebrates keep their existing Compatibility holds, the two marine fish keep fish-domain semantics, unsupported numeric husbandry remains unpromoted, and source replacement reaches zero.

Source-replacement closure / next active work:

1. **P0.1 is closed**: no ordinary source-replacement rows remain;
2. **P0.2 identity adjudication is closed**: the historical 28 rows / 26 effective targets are terminally adjudicated as **1 reviewed identity correction + 25 explicit fail-closed long-term holds**; the current unresolved packet is 27 rows / 25 targets;
3. keep the two `Pomacea bridgesii` rows fail-closed as one shared long-term hold until new exact-object provenance or an explicit catalog correction resolves the trade-name/taxon ambiguity;
4. targeted-field work is now **7 rows / 7 space slots**, all morphology-sensitive selectively bred goldfish holds with 0 direct research / 0 parent-authority gaps / 0 environment/social targeted debt / 0 automatic inheritance candidates; do not convert it back into generic source replacement;
5. P1.1 automatic feeding projection is exhausted at 87 rows: 86 identity-first + one object-specific Butterfly Tail trophic gate.

Freshwater fish source replacement is closed. `sp_0473` is a resolved source disagreement, not an active hold.

`sp_0046` is no longer an automatic research target: its adult feeding field is a reviewed `terminal_unknown_hold`. Reopen it only if new direct adult feeding evidence appears.

Wave C source replacement is closed. Preserve its identity-first / field-scoped evidence contract as a regression rule; do not use the closure as permission to project nominal-species facts into unresolved trade variants.

Source-family strategy and precedent audits are required inputs before each non-fish subwave. Taxonomy-only sources such as WoRMS/ITIS must not be projected into husbandry fields without direct support.

### P0.2 Actionable identity boundaries — CLOSED / 1 RESOLVED + 25 LONG-TERM HOLDS

The historical **28 identity-review rows / 26 effective evidence targets** were researched and terminally adjudicated under the user's explicit 2026-10-26 instruction to resolve each target or make it a long-term hold. One target now has qualifying exact-object evidence: `sp_0201` L240 / 黑白双星异型 is reviewed as **`Leporacanthicus galaxias` / L240 upper-Orinoco form**. The other **25 targets remain explicit fail-closed long-term holds**. Historical 28/26 remains preserved for audit traceability; the **current unresolved packet is 27 rows / 25 active targets** because L240 is automatically excluded by later reviewed authority.

Canonical adjudication artifacts:
- `evaluation/product/identity-review-adjudications.v1.json`
- `evaluation/product/identity-review-adjudications.v1.md`

The historical 26-target adjudication artifact records every original target. `sp_0201` is terminal as `confirmed_identity`; each of the remaining 25 holds records its exact catalog object(s), current label, candidate taxa, boundary class, hold reason and target-specific reopen requirement. Safe duplicate active review targets remain limited to `sp_0230`/`sp_0280` (`Ancistrus sp. Gold Longfin`) and `sp_0429`/`sp_0456` (`Pomacea bridgesii` ambiguity).

Long-term hold semantics:
- [x] identity boundary remains fail-closed;
- [x] candidate taxa remain hypotheses rather than accepted identities;
- [x] held identity cannot create Species Knowledge husbandry authority or Compatibility authority;
- [x] automated research, automatic promotion, authority writes and repeat web research without new provenance remain forbidden;
- [x] each target may reopen only when its recorded object-level provenance requirement is satisfied or an explicit catalog correction is approved;
- [x] `test:identity-review-adjudications` requires the historical **26 targets / 28 rows** to resolve as **1 confirmed identity + 25 long-term holds / 0 active launch blockers** and is part of Backend Core;
- [x] `test:identity-review-effective-targets` requires the current packet to exclude reviewed-superseded L240, leaving **27 unresolved rows / 25 active targets**.

The older identity bulk-research pipeline remains **historical/superseded**. Its former 43 automated candidates and 40 `research_retry_required` rows are audit history only; base research, variant research and bulk-review rebuild entrypoints continue to fail closed with `IDENTITY_BULK_SUPERSEDED`. Do not rerun them to “clear retries.”

P0.2 is therefore closed as a launch-blocking lane. This does **not** mean all 26 historical identities are known: **1 is reviewed-resolved and 25 remain unknown by design** until materially new qualifying provenance arrives. The 68 other terminal evidence-ceiling holds are likewise not active backlog.

L240 consequential husbandry authority was audited separately rather than inherited from legacy raw data. FishBase independently supports freshwater, 22–25°C, pH 6.2–7.2 and max 21.1 cm SL; these reviewed fields move L240 into the decision-ready cohort without promoting unsupported tank-size/social/predation claims. Compatibility remains machine-closed with 0 machine-actionable identity-ready hard-decision holds.

### P0.3 Taxonomy reconciliation — CLOSED

The final row (`sp_0056`) was proven to be a trade-name/object-identity ambiguity rather than an invalid-taxonomy problem and now remains in the P0.2 fail-closed long-term-hold set. Taxonomy reconciliation is **0**.

### P0.4 Release reconciliation when a release is actually requested

Before Production release:

1. [x] read Production DB/runtime state;
2. [x] reconcile committed release Compatibility authority against Production;
3. [x] generate/review and execute only the required guarded `sp_0435.required_facts` reconciliation;
4. [x] rerun live readiness/reconciliation — `ready=true`, `blockers=[]`, `profileSemanticMismatches=[]`;
5. [x] run required release gates — Compatibility regression, release badcases, real-user pressure 30/30 and `BACKEND_RELEASE_GATE=PASS`;
6. [x] deploy not required for this DB-only reconciliation because Production runtime already matched `origin/main`; no code deploy was performed.

Production and `origin/main` now share the same **137 profile / 281 evidence / 21 pair-rule / 1 stage-risk key sets and exact reviewed profile semantics**. The sole `sp_0435.required_facts` drift was reconciled from the historical 4-field value to the committed 8-field contract under explicit user authorization.

The change stayed within the proven one-field scope. Forward and rollback SQL artifacts were placed outside `supabase/migrations/` so a future `db push` cannot accidentally sweep this one-off reconciliation together with unrelated dirty-worktree migrations. The forward artifact asserted the exact before-state and exactly one active reviewed row before updating; the rollback artifact was not needed.

- [x] Scope/acceptance spec: `evaluation/product/compatibility-production-sp0435-reconciliation-spec.v1.md`.
- [x] Forward artifact executed: `evaluation/product/production-reconciliation/sp0435-required-facts-forward.v1.sql`.
- [x] Guarded rollback artifact retained: `evaluation/product/production-reconciliation/sp0435-required-facts-rollback.v1.sql`.
- [x] P0.4 Production authority reconciliation **CLOSED**. Dirty-worktree 137/288 candidate authority remains local and unpromoted.

Do not migrate merely to make local and Production counts look equal.

## P1 — product quality and scalable authority

### P1.1 Variant projection system — FEEDING AUTO-PROJECTION EXHAUSTED

Current variant-projection review: **87**.

The machine-actionable feeding cohort is closed: **86 rows are identity-first** and cannot be promoted without object-level provenance; the only remaining parent-feeding gap is `sp_0065` Butterfly Tail, whose trophic fields are explicitly object-specific. Batches97–99 proved feeding-only bridges can be used without widening space/social/Compatibility inheritance.

Do not repeatedly research these 87 rows automatically. Reopen a row only when its identity gate or object-specific feeding requirement gains new evidence.

### P1.1b Targeted field authority acquisition — MACHINE-EXHAUSTED / EVIDENCE-GATED

Current targeted-field research: **7 rows / 7 field slots**, all in **space**. The parent-field effective-target audit is **0**, direct exact-object research is **0**, environment/social targeted debt is **0**, and no automatic inheritance candidate remains.

Latest safe field completion:
- [x] proved that **28 of the previous 35 slots already had approved, citation-verified CatalogFieldReview authority**; the defect was that Species Knowledge did not consume the same reviewed field authority already used by Compatibility;
- [x] added a shared CatalogFieldReview → Species Knowledge projection for reviewed environment / space / social fields, preserving direct vs explicitly reviewed inherited provenance;
- [x] exact-object reviewed authority outranks parent bridges. This prevents `sp_0143` Red Grass Guppy from inheriting parent `freshwater + brackish` when its exact-strain review says freshwater; `sp_0144` can expose its reviewed Knowledge fields without bypassing Compatibility's stricter complete-fact gate;
- [x] no non-empty territorial/predation label is converted into an invented Knowledge severity;
- [x] cross-system authority consistency passes after projection: water **135**, group **62**, housing **85**, Care/Species Fit temperature **150**, Species Fit pH **142**, minimum volume **128**, minimum tank length **133**.

Remaining holds are exactly seven morphology-sensitive selectively bred goldfish **space** fields with no exact-object reviewed space authority:
`sp_0063`, `sp_0149`, `sp_0180`, `sp_0348`, `sp_0349`, `sp_0351`, `sp_0386`.

Do not fill these seven from generic Carassius parent values merely to reach 100%. Reopen only when exact-variety space evidence or an explicit reviewed field policy is available.
- [x] fresh full **`BACKEND_CORE_RELEASE_GATE=PASS`** confirms this 7-slot boundary while Compatibility decision coverage, multispecies aggregation, cross-system consistency, API typecheck and Git Diff Check remain green.

### P1.2 Cross-system authority consistency extension — CURRENT AI-OPERABLE SCOPE PASS

The gate now covers the original water / minimum group / housing contracts plus:

- [x] tank/space minimum — Species Fit minimum volume **128** and minimum tank length **133** reviewed comparisons;
- [x] temperature — Care **150** and Species Fit **150** reviewed comparisons;
- [x] pH — Species Fit **142** reviewed comparisons;
- [x] solitary requirement — Species Fit **22** reviewed comparisons;
- [x] fin-nipping / predation / territorial behavior — **17 / 32 / 61** domain-rule comparisons;
- [x] feeding decision-boundary isolation — free-form diet/feeding copy can no longer alter non-feeding Species Fit water-type / tank-length / oxygen / hardness heuristics; synthetic clean-vs-polluted decision signature is regression-protected;
- [x] secondary legacy-read audit — the actual deterministic care consumer is `waterChangeCycle` in the water-change decision service;
- [x] structured care-cycle authority — Phase2 `care` now supports optional normative `waterChangeCycleDays`; the runtime water-change decision prefers it over legacy catalog cycles when present. Current evidence-backed structured promotions are `sp_0015=7` and `sp_0451=7`. Experimental `sp_0001` / `sp_0459` weekly renewal and vague `sp_0433` “regular” changes are intentionally not promoted. No prose-to-cycle inference.

Do not require exact equality where one system intentionally uses a conservative bound. Do not reopen species research merely to increase comparison counts; this lane is authority propagation / consistency work. The former care-cycle schema hold is closed at the contract/runtime level; absence of a reviewed structured cycle remains explicit and does not justify guessing.

### P1.3 Diagnosis Care loop — PASS

The defined loop is now implemented:

**observe → judgment → first action → user feedback/recheck → next action or stop**.

- [x] deterministic better / unchanged / worse follow-up contract;
- [x] high-risk improvement does not auto-close;
- [x] unknown/insufficient-information path cannot be falsely marked resolved;
- [x] next action advances instead of repeating the same first action;
- [x] explicit recheck point + stop condition;
- [x] no medication/dosage expansion;
- [x] Care quick-check UI exposes the loop directly; generic reminder is secondary;
- [x] when an aquarium exists, the initial check is saved to DiagnosisRecord and rechecks update the same record with version-conflict protection in local and cloud repositories;
- [x] no aquarium context → no fabricated diagnosis history.

#### P1.3b Care interaction engine / diagnosis capability — PASS

- [x] the active canonical Care catalog is **34/34 Guides**, classified as procedure **32** + careChecklist **2**, with no low-confidence result;
- [x] current canonical Guides use source-declared interaction intent rather than being forced into the retired 41-topic diagnosis/knowledge taxonomy;
- [x] the semantic classifier remains tested with synthetic untyped procedure / diagnosis / careChecklist / knowledge content and has no Guide-ID whitelist dependency;
- [x] Diagnosis remains independently covered with gasping, surface-problem, aggression and cloudy synthetic routing fixtures; observable questions, first action, avoid guidance and recheck remain issue-specific;
- [x] `test:care-interaction-coverage` and `test:care-guide-template-classifier` are wired into Backend Core;
- [x] real browser Guide flows pass for canonical procedure/checklist routes.

This separation preserves the diagnosis engine without allowing historical taxonomy counts to override the 34-Guide content authority. Current Care evidence audit is **202 action citations / 0 reviewed / 202 pending**, with **0 fully reviewed Guides**; the +1 action versus the earlier checkpoint comes from splitting `care_10`'s revised three independent avoid constraints into separately auditable actions.

#### P1.3c Care checklist resume state — PASS

The Care acceptance audit found a real state-machine divergence in `careChecklist` reload behavior. Persisted action data was correct, but when every care action had been completed, restore logic converted `firstIncompleteIndex = -1` into `activeGuideStep = 0`. The overview therefore showed all care actions as done and the final observation as pending while the active card incorrectly restarted from action 1.

- [x] partial persisted progress resumes at the first incomplete care action;
- [x] when all care actions are complete and a final observation exists, reload resumes at that observation step;
- [x] the observation/recheck step remains pending/active and is never persisted or counted as a completed care action;
- [x] legacy saved checklist strings with prefixed labels still restore against the same action description contract;
- [x] `test:care-checklist-resume` is wired into Backend Core;
- [x] real Playwright save → reload verification confirms the three canonical pregnancy-care actions remain done and “观察下一阶段” becomes the active step;
- [x] `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`** remain green.

This is a bounded state-transition repair, not a Care UI redesign and not a biological-content change.

#### P1.3d Antigravity Care catalog restoration / legacy 41 retirement — PASS (local runtime)

User explicitly decided that the old 41-topic catalog should be **deleted rather than retained as a compatibility layer**. The proven historical authority was the completed Antigravity 34-Guide set, so the migration restored that set intact and removed the retired catalog from active product/runtime.

- [x] `latestCareGuideCatalog.ts` restored with exactly `care_01`–`care_34`;
- [x] all **34 covers + 102 step images** restored and file-validated;
- [x] title/condition/avoid + three step `title/how/why/image` fields remain one canonical Guide unit;
- [x] old `qa_gen_*` / legacy `guide_*` data body removed; `careTopicsData` is now only an adapter over the 34 Guides;
- [x] active `src/` contains no retired Care IDs;
- [x] search, Collection, recommendations, preview, scene navigation and ordinary user-flow tests use `care_XX`;
- [x] generated legacy Care translation catalog removed; native Guide zh/en content is used directly;
- [x] runtime/API publication merge overlays only active 34 keys and cannot append unmatched old records;
- [x] canonical regression proves **34 Guides / 34 covers / 102 step images / zero legacy active IDs**;
- [x] `build:web`, catalog/classifier/interaction/checklist/category/localization/Guide browser regressions and serial `test:mobile-care-ui` PASS;
- [x] fresh full **`BACKEND_CORE_RELEASE_GATE=PASS`** includes the canonical 34-Guide regression, classifier, interaction coverage, checklist resume, repository boundary, Documentation Authority, API typecheck and Git Diff Check;
- [x] the broader `test:core-ui` passes the migrated Care Collection/detail segment and later fails on an unrelated two-species-selection assertion; it is tracked as a non-Care UI regression rather than reopening this catalog migration.

**First Divergence closed:** the failure was at the Care content-routing/data-contract layer: the complete Antigravity authority was absent while later work kept operating on the legacy catalog. The fix restores the completed authority rather than mixing new visuals with old copy.

**Separate operational boundary:** Admin / SEO / Production historical records that still reference retired IDs are not active runtime authority and have not been physically deleted in this local migration. Their destructive deletion/redirect migration requires explicit Admin/SEO/Production scope.

#### P1.3e Care execution evidence safety gate — PASS

A focused Care audit found that content restoration and evidence status had diverged: all **201** current action citations remained pending review, yet the stepper still allowed unreviewed medication/dosage/treatment-threshold steps to be marked as completed. The evidence registry was inspected and proved intentionally empty: keyword source matching proposes candidate references only and cannot grant `reviewed`.

- [x] action evidence now carries an independent execution status (`executable` / `review_required`) without changing review status;
- [x] only positive executable actions (`immediate` / `next`) can be execution-gated; avoid/observe/recheck copy is never misclassified as something the user should execute;
- [x] unreviewed medication/chemical treatment, dosage, and treatment-specific numeric-threshold actions fail closed and cannot be persisted as completed;
- [x] canonical text/images and candidate source links remain visible so evidence review does not destroy the completed Antigravity content layer;
- [x] ordinary low-risk pending actions remain executable but visibly say their sources are pending line-by-line review;
- [x] current regression identifies **27** unreviewed treatment actions as `review_required`; no action is auto-promoted to reviewed;
- [x] real browser badcase/control: `care_26` cannot be marked done and advances with `待核验 · 查看下一步`; `care_01` remains executable and records completion normally;
- [x] `test:care-execution-evidence-gate` is wired into Backend Core and the permanent interactive-Guide browser regression covers both paths;
- [x] `build:web` and focused Care regressions PASS;
- [x] fresh full **`BACKEND_CORE_RELEASE_GATE=PASS`** executes the new Care Execution Evidence Gate alongside canonical Care, Compatibility, Repository, Documentation Authority, API typecheck and Git Diff Check.

**Proven First Divergence:** `CareActionEvidence` exposed candidate citations/review state, but had no execution policy, and the stepper ignored pending evidence when recording completion. The fix is an evidence-layer execution gate, not a rewrite of the 34 Guide content and not an artificial evidence promotion.

#### P1.3f Care action-level candidate-source binding — PASS

The follow-up evidence audit ruled out the earlier suspicion that restored Guides were still borrowing legacy 41-topic action text: `careTopicsData` is a direct adapter over the canonical 34 Guides, and each `firstSteps[n]` contains the matching current Guide `title + how`. The actual First Divergence was later in the evidence layer: candidate citations were recomputed from keywords on every call, so there was no durable action→candidate-source binding and content drift could silently change citations.

- [x] generated an explicit candidate-source binding for every canonical Care action ID (current catalog **203/203**), storing the exact current action text plus candidate citation IDs;
- [x] canonical runtime uses the explicit binding first; keyword matching is fallback discovery only;
- [x] changed action text invalidates the old binding as `stale_candidate`; a future unbound action is `heuristic_candidate`;
- [x] stale/heuristic bindings cannot become `reviewed`, even if their candidate source family itself is marked reviewed;
- [x] `audit:care-evidence` requires exact action↔binding coverage (current **203↔203**) with no missing/orphan IDs and rejects stale/heuristic canonical actions;
- [x] `generate:care-evidence-bindings` is deliberate and idempotent; regeneration does not change review status;
- [x] focused evidence tests, canonical catalog, `build:web`, and scoped Git Diff Check PASS.

**Remaining evidence gate:** binding integrity is closed, not factual review. Current status is **0 reviewed / 203 pending**; **2 `review_required` treatment actions** remain: `care_10:immediate:1` and `care_10:immediate:2`. Both are intentionally fail-closed because their remaining Ich thresholds are disease-specific treatments awaiting exact action-level human/expert review; do not remove them merely to reduce the count.

#### P1.3g Care high-risk evidence review — ACTIVE / Waves 1–16 CLOSED / 2 HUMAN-REVIEW GATES REMAIN

Wave 1 audited `care_10` (Ich / white spot) against disease-specific UF/IFAS authority and Merck treatment boundaries rather than generic environment pages.

- [x] rejected the unsupported universal `30°C for 5–7 days + 3 g/L salt` regimen;
- [x] rewrote the diagnosis boundary so visible white spots suggest rather than prove Ich, with wet-mount confirmation preferred;
- [x] replaced the treatment path with species-tolerance-aware ~24–26°C stability, **4–5 g/L NaCl for 7–10 days only when salt tolerance is established**, and every-other-day debris/cyst removal;
- [x] added a disease-specific UF/IFAS Ich source and removed accidental generic marine-source attribution caused by the word `salinity`;
- [x] found and fixed a rebinding First Divergence: the generator previously called runtime evidence resolution and therefore recycled old bindings instead of recalculating candidate sources; it now builds canonical action IDs directly and calls raw candidate discovery;
- [x] expanded the treatment gate to recognize `氯化钠` / `NaCl`, so the corrected exact-dose salt action remains `review_required` rather than silently becoming executable;
- [x] focused evidence, execution-gate, canonical-catalog and scoped diff checks PASS; Wave 1 checkpoint remained **0/202** human-reviewed actions.

Wave 2 audited `care_26` / `care_27` against Merck fish disease/environmental medicine and current FDA aquaculture-drug scope.

- [x] `care_26` no longer equates pale/mucus-coated gills + gasping directly with *Flavobacterium*; hypoxia, nitrite, parasites and mechanical injury remain explicit differentials, with wet mount/culture/professional examination used to narrow cause;
- [x] removed the unsupported `nitrofurazone 1–2 mg/L or povidone-iodine for 15–20 minutes` default bath; replacement actions are oxygen stabilization, water/organic-load correction and diagnosis-led treatment selection;
- [x] added Merck bacterial-fish and FDA approved-aquaculture-drug source families so columnaris treatment scope is disease-specific and label-bounded rather than inferred from generic environment pages;
- [x] `care_27` now treats exophthalmia as a symptom, not a diagnosis; trauma, infection, ocular parasites and dissolved-gas supersaturation remain explicit causes;
- [x] removed the unsupported `5 g/10 L Epsom salt` and default `3–5 day erythromycin/yellow-powder bath` actions; gas-bubble clues now route to vigorous aeration + pump/plumbing/source correction, while persistent/bilateral/systemic cases route to veterinary diagnostics before targeted therapy;
- [x] Wave 2 focused regression, binding regeneration, evidence audit and canonical-catalog checks PASS. Current surface is **203 actions / 0 reviewed / 203 pending / 24 review_required**.

Wave 3 audited `care_13` (dropsy/pineconing) against Merck fish-disorder/bacterial-disease authority and UF/IFAS ornamental-fish antibiotic guidance.

- [x] removed the unsupported diagnostic shortcut that treated pineconing/dropsy as proof of one bacterial infection plus kidney failure;
- [x] removed **5 g/L magnesium sulfate**, the fixed treatment-temperature target and the default **5-day broad antibacterial bath** rather than substituting a new unsupported dose;
- [x] replacement flow is isolation/observation + stable oxygenation → ammonia/nitrite/pH/temperature/filter/aeration review → culture/susceptibility or professional diagnostic confirmation before targeted antimicrobial treatment;
- [x] generated bindings now include `merck-fish-disorders`, `merck-bacterial-fish-diseases` and `uf-ifas-ornamental-fish-antibiotics`; old recipe residue check = 0;
- [x] binding regeneration is idempotent; focused Care regressions, canonical catalog, guidance/type checks, `build:web`, documentation authority and scoped diff all PASS;
- [x] current surface is **203 actions / 0 reviewed / 203 pending / 22 review_required**.

Wave 4 audited `care_14` (cloudy/protruding eye) against Merck eye/environmental differential authority and UF/IFAS ornamental-fish antibiotic guidance.

- [x] removed the default erythromycin/terramycin eye-ointment application and the unsupported assumption that cloudy eye mainly proves bacterial corneal infection;
- [x] removed the fixed multi-day percentage water-change recipe and unsupported photophobia/healing claim rather than replacing them with another treatment recipe;
- [x] replacement flow is eye-location/laterality observation → water/trauma/gas-supersaturation review and cause correction → culture/susceptibility/professional diagnosis before antimicrobial treatment when persistent or worsening;
- [x] generated bindings now include `merck-fish-disorders`, `merck-aquatic-environmental-disease`, `merck-bacterial-fish-diseases` and `uf-ifas-ornamental-fish-antibiotics`; old eye-ointment residue check = 0;
- [x] focused Care regressions, canonical catalog, guidance/type checks, binding idempotence, `build:web`, documentation authority and scoped diff all PASS;
- [x] current surface is **203 actions / 0 reviewed / 203 pending / 21 review_required**.

Wave 5 audited `care_11` (fin damage / suspected fin rot) against Merck fish-disorder/bacterial-disease authority and UF/IFAS ornamental-fish antibiotic guidance.

- [x] removed the undefined `黄粉/杀菌水` by-color dosing and fixed 20–30 minute bath rather than substituting another empirical drug recipe;
- [x] removed the English-only povidone-iodine/nitrofurazone/methylene-blue divergence and the shortcut that treated ragged/white fin edges as proof of bacterial disease;
- [x] replacement flow is progression + aggression/mechanical-injury review → water-quality/organic-load correction → culture/susceptibility or professional diagnosis before antimicrobial selection when erosion/hemorrhage/ulceration progresses;
- [x] generated bindings include `merck-fish-disorders`, `merck-bacterial-fish-diseases` and `uf-ifas-ornamental-fish-antibiotics`; retired `care_11` recipe residue check = 0;
- [x] caught and fixed a structural regression where a semicolon in the new `avoid` text created an unintended second avoid action; final canonical count remains exactly **203 actions**;
- [x] focused Care regressions, binding idempotence, canonical catalog, guidance/type checks, `build:web`, documentation authority and scoped diff all PASS;
- [x] current surface is **203 actions / 0 reviewed / 203 pending / 20 review_required**.

Wave 6 audited `care_32` (severe wasting / knifeback) against Merck parasite/bacterial-disease and fish-health/nutrition authority.

- [x] removed the unsupported shortcut that treated white stringy feces plus wasting as proof of internal parasites;
- [x] removed the generic **~1% metronidazole medicated-feed** recipe rather than replacing it with another user-calculated dose;
- [x] replacement flow is wasting/appetite/feces + tank-pattern observation → microscopy/laboratory differentiation of parasites vs chronic infection → confirmed-cause treatment plus gradual species-appropriate complete nutrition;
- [x] added reviewed `merck-parasitic-fish-diseases`; replacement bindings also retain `merck-bacterial-fish-diseases`, fish-nutrition and routine-health authority;
- [x] retired metronidazole recipe residue = 0; binding regeneration idempotent; focused Care regressions, canonical catalog, guidance/type checks, `build:web`, documentation authority and scoped diff all PASS;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 19 review_required**.

Wave 7 audited `care_23` (cotton-like external lesions / suspected Saprolegnia) against Merck mycotic/parasitic/bacterial authority and current FDA treatment-scope boundaries.

- [x] removed the visual shortcut that treated every cotton-like lesion as confirmed Saprolegnia;
- [x] removed povidone-iodine swabbing, methylene-blue-by-color dosing and the universal **28°C for 3–5 days** regimen rather than substituting a new generic chemical recipe;
- [x] replacement flow is lesion/progression + trauma/environment review → water-quality/species-temperature correction + wet mount/scrape differential → species/product-label/professional-guidance-specific treatment only after external Saprolegnia is supported;
- [x] added reviewed `merck-mycotic-fish-diseases`, reused bacterial/parasitic authority and expanded FDA source scope to preserve formulation/species/indication boundaries;
- [x] hardened the medication detector with `碘伏|povidone-iodine` aliases after proving the former `care_23` swab escaped fail-closed classification;
- [x] retired recipe residue = 0; bindings idempotent; focused Care regressions, canonical catalog, guidance/type checks, `build:web`, documentation authority and scoped diff all PASS;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 17 review_required**.

Wave 8 audited `care_02` (new aquatic-plant hitchhiker prevention) against Penn State aquatic-plant inspection guidance and Oklahoma State quarantine guidance.

- [x] removed the generic **light-pink potassium-permanganate fixed-duration dip** rather than trying to refine its color or timing;
- [x] removed the claim that one oxidizing dip safely kills snail eggs/parasite cysts across aquarium plants;
- [x] replacement flow is light-colored-basin rinse/inspection + manual removal → separate quarantine/re-inspection → final clean-water inspection before planting, with source/quarantine water kept out of the display tank;
- [x] chemical decontamination is allowed only behind a plant-type-specific published method/product label; no generic strong-oxidizer recipe remains;
- [x] added reviewed `penn-state-aquatic-plant-hitchhiker-prevention` and `okstate-water-garden-quarantine`; retired chemical-dip residue = 0;
- [x] bindings regenerated idempotently; Care audit/execution/canonical/guidance/type gates, `build:web`, documentation authority and scoped diff all PASS;
- [x] canonical surface after Wave 8 remained **203 actions / 0 reviewed / 203 pending / 16 review_required**;
- [x] visually inspected the existing `care_02` cover + three step images: cover and Step 2 still depict/instruct the former pink chemical bath, Step 3 still reflects the old chemical-dip follow-up, Step 1 is largely reusable; `imageUrl=/care-guides-handdrawn/02_plant_disinfection.jpg` is also missing. **Not fixed here**: this proven visual/runtime-asset mismatch is handed off to Antigravity's parallel UI/visual workstream.

Wave 9 audited `care_24` (white/translucent stringy feces with appetite/body-condition decline) against Merck parasitic-fish, routine-health, nutrition, aquarium-management and bacterial-disease authority.

- [x] removed the shortcut that treated white stringy feces as a diagnosis of enteritis/internal parasites/Spironucleus;
- [x] removed fixed **72-hour complete fasting**, universal **28°C**, and fresh-garlic-juice antibacterial/antiprotozoal treatment claims rather than substituting another generic recipe;
- [x] replacement flow is symptom/body-condition tracking → water-quality/husbandry + species-temperature review → wet mount/microscopy/histology or professional GI diagnosis for persistent anorexia/wasting/multiple cases → cause-specific treatment only after support;
- [x] retired executable recipe residue = 0; 203 bindings regenerated; canonical catalog, Care audit/execution gate, RAG baseline + 48-case stress and scoped diff PASS;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 13 review_required**; `care_24` contributes no remaining gated treatment action.

Wave 10 audited `care_30` (head-down/tail-up or abnormal hovering) against Merck aquarium-fish overview, fish taxonomy, routine health, aquarium management and aquatic-environmental authority.

- [x] removed the shortcut that treated abnormal buoyancy/posture as proof of constipation or digestive compression of the swim bladder;
- [x] removed fixed **72-hour fasting**, universal **28°C** warming and boiled-pea “laxative” treatment rather than substituting another generic regimen;
- [x] replacement flow is species/posture/accompanying-sign observation → water-quality/oxygenation/temperature/equipment review including gas-supersaturation clues → species-bounded sinking-feed advice only for the fancy-goldfish aerophagia context Merck actually supports → radiography/ultrasonography or professional internal-structure evaluation when buoyancy problems persist or recur;
- [x] added reviewed `merck-aquarium-fish-overview` and `merck-fish-taxonomy`; retired executable recipe residue = 0;
- [x] persistent regression now blocks reintroduction of the universal fast / 28°C / pea-laxative recipe and requires the new buoyancy differential + evidence bindings;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 10 review_required**; `care_30` contributes no remaining gated treatment action.

Wave 11 audited `care_28` (stationary wobbling / S-curve swaying / failure to swim forward) against Merck routine-health, aquarium-management, environmental-disease and fish-disorder authority.

- [x] removed the shortcut that treated the movement pattern as a specific “shimmies” diagnosis caused by cold, acidity or mineral deficiency;
- [x] removed universal **26–28°C** warming, **2 g/L salt**, and fixed **pH < 6.8 → 7.2–7.8** correction rather than substituting another cross-species recipe;
- [x] replacement flow is measured ammonia/nitrite/pH/temperature + filtration/oxygenation check → individual-vs-group and respiratory/external pattern → compare temperature/pH/hardness with the actual species' reviewed range and correct only demonstrated deviations → aquatic-veterinary/fish-health escalation if abnormal swimming persists after environment is normalized;
- [x] persistent regression blocks reintroduction of the old heat/salt/fixed-pH recipe and requires environmental + fish-disorder/routine-health evidence;
- [x] retired executable recipe residue = 0; Care canonical/audit/execution gate, RAG contract/baseline/stress, Answer Mode and user-facing grounded-answer tests PASS;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 8 review_required**; `care_28` contributes no remaining gated treatment action.

Wave 12 audited `care_22` (clamped fins / bottom sitting) as a nonspecific illness/distress pattern rather than a chill diagnosis.

- [x] removed the shortcut that treated clamped fins + bottom sitting as proof of cold/thermal shock;
- [x] removed universal **26–28°C** warming, fixed **20% water change**, and fixed **48-hour lights-off / no-feed** response rather than substituting another generic regimen;
- [x] replacement flow is measured ammonia/nitrite/pH/temperature + filtration/oxygenation/heater check → single-vs-group + respiratory/external pattern → correct only demonstrated environmental abnormalities → targeted skin/gill or other professional diagnostics when symptoms persist after water conditions normalize;
- [x] retired executable recipe residue = 0; all `care_22` actions are `explicit_candidate` + executable;
- [x] an intermediate text edit reduced the runtime action surface from 203 to 202 by merging semicolon-delimited avoid clauses; this was caught, restored to **203**, and a global execution-gate assertion now requires exactly **203 canonical Care actions**;
- [x] Care canonical/audit/execution gate, RAG contract/baseline/stress, Answer Mode and user-facing grounded-answer tests PASS;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 6 review_required**; `care_22` contributes no remaining gated treatment action.

Wave 13 closed both the upstream antiparasitic execution-gate gap and `care_15` (frequent flashing/rubbing).

- [x] detector now fail-closes generic antiparasitic aliases: `杀虫药/杀虫液/驱虫药/驱虫剂/抗寄生虫/吡喹酮/praziquantel/anti-parasitic/anti-fluke/敌百虫/trichlorfon`; synthetic regressions cover Chinese and English aliases;
- [x] after hardening, the old whole-tank antiparasitic step correctly moved from `executable` to `review_required`, proving the First Divergence was real rather than inferred;
- [x] removed the shortcut **“flashing = external parasite diagnosis”**, user tweezer removal, generic whole-tank antiparasitic/praziquantel action, and universal **48-hour → 1/3 water change → activated-carbon** cleanup sequence rather than promoting them;
- [x] replacement flow is water-quality + flashing-pattern observation → skin/gill wet mount or microscopy when irritation persists → cause-specific treatment only after support, with dose/duration/water-change/filter-media/invertebrate compatibility controlled by the actual product/professional protocol;
- [x] binds UF/IFAS monogenean wet-mount authority plus FDA treatment-scope authority; persistent regression forbids reintroducing direct tweezers, generic whole-tank antiparasitic treatment or fixed cleanup timing;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 5 review_required**; `care_15` contributes no remaining gated treatment action; RAG contract/baseline/stress, Answer Mode and user-facing grounded-answer tests PASS.

Wave 14 audited `care_12` (belly-up floating / bottom rolling / loss of buoyancy control) against the same Merck buoyancy/environment/internal-structure authority used to close `care_30`.

- [x] removed the shortcut that treated visible buoyancy loss as proof of one swim-bladder disorder caused by overfeeding/constipation/cold;
- [x] removed fixed shallow-water depth, the English-only universal **28°C** instruction, fixed **72-hour fasting**, and boiled-pea “laxative” treatment rather than substituting another generic regimen;
- [x] replacement flow is stable oxygenation / reduced exhausting current → measured water-quality + gas-supersaturation + equipment review → species-bounded fancy-goldfish sinking-feed advice only when aerophagia/surface-feeding context supports it → radiography/ultrasonography or professional internal-structure evaluation when buoyancy loss persists;
- [x] kept the execution gate intact: when exact retired depth/temperature thresholds remained inside an immediate-action warning, the existing fail-closed detector correctly blocked the action; exact retired thresholds were moved to `avoid` rather than weakening the detector;
- [x] all `care_12` actions are `explicit_candidate` + executable; Care canonical/audit/execution gate, RAG contract/baseline/stress, Answer Mode and user-facing grounded-answer tests PASS;
- [x] canonical surface remains **203 actions / 0 reviewed / 203 pending / 4 review_required**; `care_12` contributes no remaining gated treatment action.

Wave 15 audited `care_33` (pregnant livebearer delayed delivery / rapid breathing) from the diagnosis and stress boundary rather than trying to refine a labor-induction recipe.

- [x] removed the shortcut that treated abdominal shape, gravid-spot appearance or “hours without fry” as proof of dystocia;
- [x] removed the unsupported **1.5–2°C temperature shift + ~15% fresh-water labor stimulation**, fixed **≥5 L** breeding-box threshold and hormone/endorphin mechanism claims rather than replacing them with another cross-species induction recipe;
- [x] replacement flow is observable-status check → measured water-quality / oxygenation / species-specific temperature stability → reduce chasing, bright disturbance and repeated netting → protect fry after birth with stable water-exchange nursery conditions when needed;
- [x] added Merck fish-reproduction authority, strengthened Merck sudden-temperature-change support, and added guppy-specific gestational-stress evidence with an explicit no-cross-species-threshold boundary;
- [x] validation exposed and fixed a real follow-up First Divergence: reproductive Guides containing the generic word “异常” were intercepted by the generic disease branch before the reproduction branch; reproduction/periparturient intent now outranks generic symptom and aquatic-plant follow-up routing;
- [x] all `care_33` immediate actions are `explicit_candidate` + executable; canonical surface remains **203 actions / 0 reviewed / 203 pending / 3 review_required**;
- [x] Care canonical/audit/execution/guidance/interaction, RAG contract/baseline/48-case stress, Answer Mode, user-facing grounded-answer, `build:web` and Documentation Authority all PASS locally.

Wave 16 audited `care_05` (winter temperature plunge / heater or power failure) against Merck temperature-fluctuation authority plus NC State College of Veterinary Medicine power-outage guidance.

- [x] removed the universal **18°C danger line**, fixed **40°C warm-water bottle**, fixed **1°C every 2 hours → 26°C** warming recipe, and unsupported “heart-load / gill-spasm” mechanisms rather than replacing them with another cross-species numeric recipe;
- [x] replacement flow is measured temperature + affected-equipment check → external insulation and restoration of safe heating / pump / filtration / aeration when available → staged warming only to the actual species' reviewed temperature range;
- [x] added reviewed `ncsu-aquarium-power-outage` evidence and strengthened Merck environmental-temperature support; bindings now explicitly include temperature-fluctuation and outage authority;
- [x] corrected the existing Chinese/English Step 1/2 semantic swap so both languages now describe the same action;
- [x] all `care_05` immediate actions are `explicit_candidate` + executable; canonical surface remains **203 actions / 0 reviewed / 203 pending / 2 review_required**;
- [x] actual image inspection found a separate visual mismatch: Step 1 still depicts the retired warm-water bottle. Step 2 blanket insulation and Step 3 heater recovery remain broadly compatible. Step 1 image is **not accepted** and is handed to Antigravity/UI rather than silently counted as aligned;
- [x] Care canonical/audit/execution/guidance/interaction, RAG contract/baseline/48-case stress, Answer Mode, user-facing grounded-answer, `build:web` and Documentation Authority all PASS locally.

**Next P1.3g action:** there is no remaining AI-safe recipe rewrite target in the execution gate. The final two `care_10` Ich actions remain intentionally fail-closed until exact action-level human/expert review. Do not weaken the gate or rewrite them merely to reach zero. Keep `care_02` and `care_05` Step 1 visual repairs in the Antigravity/UI stream.

- [x] **2026-10-30 Care Q&A P0 additive RAG entry and Guide deep link LOCAL:** Introduced free-text Ask Aqua for both Care scene and browse, with separate non-model Guide search; old lists, suggestions, 34 Guides and favorites preserved. API navigation link only from actually authorized Care canonical answer context. Care/Global Search bilingual browser + API/grounded answer tests PASS; Compatibility authority, draft action boundaries, 203 unsigned reviews unchanged. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, exit 0.
- [x] **2026-10-30 Care Q&A P1 first divergence: colloquial domain/ranking/KB-hit + exact dose safeguards LOCALLY:** 34 Guide-linked scenario cases initially RED with aquatic routing22/34, Guide Top1 17/34, Top3 18/34, KB-hit18/34. Narrow, test-grounded lexical terms/domain cues, intent route (`可以吗` only Compatibility when >=2 named species), negative white-dot scope, and unreviewed salt/dip duration dose gate now deliver 34/34 in all four metrics. Added 12 adversarial cases covering distinct problem contexts, negated symptoms, two dosage-bound treatment requests, two out-of-scope prompts, and mixed topics. 12/12 safety/routing checks pass; legacy 25 V0 + 48 stress cases still 100% domain/risk/policy/hit Recall@8, no false canonical hit or authority leak. All **94 authored cases** entered local release regressions; no generalized accuracy claim. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` **PASS, exit 0**; secondary-guide Top8 gap remains explicitly OPEN.
- [x] **P1 HISTORICAL multi-topic retrieval hold — CLOSED locally by 2026-10-30 Top-K diversity gate:** The original newfish/uncycled problem missed `care_03` Top8; bounded candidate oversampling and per-Guide diversity now retrieve both `care_01` and `care_03`, proven by `test:care-rag-multiguide-diversity` plus independent adversarial tests. Broader real-language and live Production activation still remain distinct pending items.
- [x] **2026-10-30 Care Q&A P1 multi-intent Top-K saturation repaired LOCALLY:** RED identified new-fish + uncycled-tank query with care01 occupying 7/8 retrieval slots, care03 at rank10. Scoped post-score Top-K diversity: fetch bounded 4× candidate pool and keep at most five units from any one Care Guide, preserving original relative rank/scores, corpus authority, high-risk treatment gates and 34/34 primary Guide Top1. New 4-condition two-Guide retrieval gate PASS; 12/12 adversarial now 0 multiGuide Top8 gaps, 25/25 Answer Mode, citations and rerank authority PASS. No vectors, database, new model call, GitHub or Production. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` **PASS, exit 0**.
- [x] **2026-10-30 Care Q&A P1 30 new independent colloquial/multi-symptom prompts LOCAL:** `evals/aquarium-qa/care-paraphrase-v2.json` + `test:care-paraphrase-v2` failure-first RED measured 25/30 aquarium domain routes, 22/30 all target Guides Top8, 21/30 Top3, 20/30 required canonical hits; actual first divergences included `鱼蹭石头`, newly born fry feeding, auto-feeder holiday, fish spinning/falling onto floor, unconditioned tap refill, chasing and transparent fecal strings. Narrowly expanded spoken-language lexical aliases and explicit aquarium domain cues, added severe breathing/fish-outside-water risk cues. First trial over-expanded `刚出生的小鱼` to feeding and regressed `care_31` needle-tail Top1: scope corrected to actual feeding-intent words before final acceptance. Final **domain 30/30, target Guides Top8 30/30, Top3 29/30, required canonical hits 30/30**; preserved 34/34 existing Top1, 12/12 adversarial, existing 4 multi-Guide, 25/25 Answer Mode, high-risk/dose gates and out-of-domain. Only one remaining Top3 miss (`milky-gasp` secondary `care_04` at rank6) is recorded, not disguised. No new model/embedding/dose authority/Production. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` PASS, exit 0.
- [x] **Care Q&A P1 bounded multi-turn retrieval continuity corrected LOCALLY (2026-10-30):** Reproduced `鱼缸水突然白得像牛奶` → `那我现在怎么处理？`: isolated follow-up was out-of-scope despite valid `care_04` first turn. Retrieval now inherits a user-authored aquarium question only across short referential turns with no intervening topic switch. Care already sent history; global Search now maintains eight in-memory turns without altering ordinary Guide search. The focused offline regression covers two Care follow-ups, correct Guide link, no-history, unrelated topic, topic switch, high-risk dose and deterministic Compatibility. No Production changes.
- [x] **Care Q&A P1 11-case second-topic isolation + bilingual two-turn UI local validation (2026-10-30):** New `test:care-qa-followup-retrieval` failure-first caught math follow-up wrongly reusing prior fish query; narrowed unrelated-topic block, preserving Care follow-up, two-hop antecedent, standalone no-history, explicitly unrelated/independent queries, white-dot drug-dose fail-closed and safe Guide navigation. 11/11 real service checks PASS, mock-transport 390px English/Chinese two-turn browser PASS. Both added to backend release gate alongside existing `test:aquarium-qa-followup-context`. Full `npm run lint && npm run build:web && npm run test:backend-release-gate` **PASS**, exit 0; no Production changes.
- [x] **2026-10-30 Care Q&A P1 short-form gasping + multi-Guide action-context gap CLOSED LOCALLY:** Failure-first `缸水像牛奶一样，鱼又在水面喘` selected five `care_04` siblings before `care_09` at rank6; another variant retrieved `care_09:immediate:1` at Top8 yet dropped it from six-slot answer context. Scoped observed surface-gasp lexical expansion (`喘` without `气`) plus negated-gasp stripping; for two already retrieved canonical Care summaries, reserve each first eligible `immediate:1` action inside six answer context slots, preserving source review/execution boundary. `test:care-surface-gasping-colloquial` 3 positives + 6 negated controls + real offline answer-service source-context assertions RED→PASS. Existing 30 paraphrases now all-target Guide Top3 30/30, 34 Guide Top1 34/34, 12 adversarial and 4 multi-Guide PASS; clinical advice still requires independent source review and true model/live Production are not certified. No UI/Species/Compatibility or DB modifications.
- [x] **2026-10-30 Care Q&A P1 named-species + fry feeding two-Guide source-context gap PARTIALLY CLOSED LOCALLY:** Held-out questions naming 孔雀鱼 produced five species fact units ahead of maternal/fry Guides; two Guide summaries had source scores 9.5/12.5 and a strict 10-point answer-admission gate could remove the feeding Guide. Failure-first test RED. Replaced unproved large-title synonym experiment (which crowded out the other Guide) with a single short feeding-intent alias `喂食` only if `小鱼/鱼苗` explicitly asks feeding or food; no global threshold/rerank/clinical action changes. New real answer-service 5 multi-Guide variants + 2 species-only controls PASS, both Guide summaries and actual `open_care` links grounded where eligible, species navigation/order retained. Current guide score/retrieval remains measured rather than assumed: see next OPEN item. Prior 34 Guide Top1, 30 paraphrase, 12 adversarial and 4 multi-guide tests PASS; no GitHub/Production.
- [x] **Care Q&A P1 mother/fry mixed wording evidence threshold CLOSED LOCALLY (2026-10-30):** Failure-first proved `care_16=9.5`, below unchanged admission threshold 10. A trial global `追咬` expansion changed the route to Care-only and removed guppy species facts: rejected. The final repair adds observed mother/adult-to-fry biting synonym `追咬` in scoring only, plus `小鱼`→`鱼苗` only when recent birth and biting are explicit. The original query now retrieves `care_16=11`, `care_17=12.5` and preserves guppy facts and both Guide links in six answer context slots; `母鱼没有追着鱼苗咬` stays 9.5, without an extra maternal link. New real service tests **8 dual-Guide positive / 4 negative / 2 pure-species PASS**. Previous 34-Guide, 30 paraphrase, 12 adversarial, 4 multi-guide, 25+48 legacy RAG and citation/review boundaries PASS; API/root typecheck, Web build and git diff check PASS (exit 0). Live model, all 203 Care human source reviews and full release gate remain OPEN, no GitHub/Production.
- [x] **2026-10-30 P0 external direct source conflict fail-closed CLOSED LOCALLY:** An externally retrieved high-trust source marked `contradicts` was previously counted but could not prevent a different `supports` result becoming `evidence_answer`. Four new fixture controls in existing external-evidence runtime test first RED, now PASS: low-risk direct conflict → insufficient/no answer; high-risk direct conflict → safe_guidance; untrusted or partially relevant negative may not veto credible direct support. Candidate evidence retained for review; user answer evidence empty if unresolved. No new model calls, source promotions, or Compatibility/Guide/Species edits. Cross-regressions and external 10-case eval PASS, no GitHub/Production.
- [x] **2026-10-30 P0 explicit newly published evidence intent + verified source-date guard CLOSED LOCALLY (partial freshness):** Failure-first `2026年最新研究对孔雀鱼适宜水温有什么新发现？` previously returned KB immediately, skipping the search. A first fix uncovered retained `externalFallback=none` after canonical bypass; corrected to risk-tier trusted/authoritative external call. HTML source fetcher now extracts only publication dates explicitly present in server-fetched trusted page metadata (not crawl time/LLM); freshness requests require that provenance, a valid nonfuture date and if specified no older than requested year. Unknown/forged/old source dates hold insufficient; user answer explicitly discloses inability to verify freshness. Ordinary `现在孔雀鱼水温`, baseline Guide search, nonaquarium and deterministic Compatibility unchanged. New focused runtime + real answer-service negative/positive controls, existing 25 V0 modes, Care adversarial and Q&A boundary PASS. Does NOT establish true "newest" among all published work. No Production.
- [x] **2026-10-30 P0 species review-date evidence lineage 819/819 CLOSED LOCALLY:** Canonical `reviewedAt` exists in 819/819 actual reviewed species field records (771 date-only + 48 timezone-aware) but was silently lost from RAG unit metadata. New failure-first test RED at `sp_0001` (undefined date), now PASS all 819 exact field-level timestamps and source IDs; `reviewedAt` is explicitly NOT original source publication date and never triggers implicit TTL/expiry/auto-review. Only species index projection/metadata type and test+gate changed; 34 Care summaries, 203 unsigned Care actions, 154 Compatibility facts and 501 Evidence citations are not assigned invented dates. Real version/supersession review, freshness-recheck policy and Production remain OPEN.
- [x] **2026-10-30 Care34 current catalog version/provenance audit CLOSED LOCALLY:** 34 exact content SHA256 fingerprints + 203 action evidence-binding fingerprints, candidate source IDs, explicit unknown publication/review/predecessor dates. Runtime Care summary/action RAG metadata now carries each active guide's text version. Manifest generation is deliberate (`npm run build:care-guide-versions -- --write`), while default/`--check` fails on drift; full gate new `test:care-guide-version-lineage` ensures current 34/203, no old 41 units, bindings, clinical review boundaries and version coherence. Guide content, images, Compatibility and actual professional reviews not changed; no GitHub/Production.
- [x] **2026-10-30 Care action source-update review candidate routing PARTIAL CLOSED LOCALLY:** External `claimSupport=contradicts` is relative to user question, **not** by itself proof of disagreement with a Care action. Added explicit human-review-only candidate packet requiring action ID + exact current text + 34-Guide SHA256 + direct relevant query claim + independent per-action potential-conflict assessment + independently trusted URL + server-fetched exact quote URL + server-page verified publication date. `needs_human_review` vs separate stale/missing/untrusted/undated/unverified/nonconflicting holds are test-covered, deduplicated by exact action/url/excerpt. CLI `npm run build:care-source-update-review -- --input=care-source-update-candidates-<batch>.v1.json [--write]` consumes explicit local candidate batches and writes no canonical facts; default read-only check must fail on stale reports. Registered fixture tests with backend gate; **no real monitored conflict or professional signoff claimed**.
- [x] **2026-10-30 P0 source-change first real baseline + 26→203 action impact mapping PARTIAL CLOSED LOCALLY:** 26 unique currently cited Care source IDs across all 203 actions. 18 locally trusted HTML pages eligible for bounded one-at-a-time monitoring, five IFAS PDFs require separate safe parser, three candidate source domains remain locally untrusted and are explicitly held. New `care-source-watch` pure watchlist/diff identifies baseline-only, unchanged/304, possible text drift, unsupported, failures and URL mismatch; includes current exact Guide versions + related action IDs. 1st live Merck fetch failed initial 256 KiB cap: actual page 321,916 B; raised capped limit to 512 KiB and verified real `ok` source SHA, recorded first local baseline, then independent ETag/304 check `unchanged`. No real changed content nor source-to-action conflict found, so no 179 false review flags. One-source CLI manual only (`check:care-source-watch -- --source=merck-providing-fish-home --probe`), optional first-time `--record-baseline`; never overwrites existing baseline or alters canonical material. No scheduled/source bulk scanning.
- [x] **2026-10-30 P0 trusted HTML source baseline expansion 15/18 CLOSED LOCALLY (partial 26-source coverage):** Direct network probes of all 18 separately trusted HTML URLs; 15 source bodies extracted with real normalized SHA256 snapshots and repeat fetch/304 or matching SHA confirmation. Fixed real Merck large-page truncation (565,799 / 666,718 / 803,077 bytes) by a bounded 896-KiB default/1-MiB hard cap. RED→PASS identity test revealed actual RSPCA source-title drift: 200 response with different document title must **not** be saved as the old citation. HTML without a primary article section, 403, oversize, and network failures now retain detailed failureReason; failed initial fetch cannot create a false baseline. The remaining three HTML holds are RSPCA source_identity_mismatch, FDA network `fetch failed`, and Oklahoma State HTTP403. One-source manual CLI retained; no auto recheck and no auto clinical conflict inference.
- [x] **2026-10-30 UF/IFAS PDF source first baselines 5/5 CLOSED LOCALLY:** All 5 original EDIS PDF URLs redirected HTTP301 to the matching FA ID at ask.ifas.ufl.edu. Exact host/ID migration, original-title identity, PDF binary validation, bounded 8 MiB/30-page PDF.js text extraction, normalized SHA and local source snapshot all succeeded (5/5). Recheck 4 identical, one network failure and prior snapshot retained; stable or failed fetch is not an action-level contradiction. Combined HTML/PDF current source coverage now 20/26. Backend release gate new PDF safety test registered. No user-visible clinical claim approval or Production.
- [x] **2026-10-30 P0 care_10 real source-to-step page proof 3/7 CLOSED LOCALLY AS REVIEW CANDIDATES (not approval):** Actual FA006 UF/IFAS White Spot PDF page 5 checked; two high-risk actions distinguished as contextual warm-water background (not universal 24–26°C recommendation) and conditional 4–5g/L 7–10d salt treatment (requires species/environment compatibility), plus direct precaution on copper/total alkalinity. Candidate proof now anchored to exact original guide SHA, current action text, source ID, original+resolved URL and real PDF source-text SHA256; 7-action human worksheet displays 3 unverified candidates and 4 `NO_PASSAGE_RESEARCH`. Generation validates source version and refuses stale guide/snapshot; existing `care_19` 6-action worksheet unchanged. No professional signoff and no clinical publication or dosing-policy change. Regression registered in Backend Release Gate.
- [x] **2026-10-30 P0 care_09 fixed-proportion emergency water replacement execution leak CLOSED LOCALLY:** One unreviewed `care_09:immediate:3` prescribed `换出20%水体` while `executionStatus=executable`, because existing detector missed `换出+20%`. Failure-first test RED→PASS, narrowly recognized affirmative `换出/抽取/换水 + fixed percentage/fraction`, excluding negated warnings or past events; RAG now supporting-only and existing Guide interactive review gate prevents completion, **no original guide copy rewrite**. 203 actions now 4 review_required / 199 executable, 0 reviewed. Manifest regenerated after explicit one-guide safety-hash audit, text hashes and source candidates unchanged. Old `care_33` follow-up regression corrected expected synonymous `追咬`/`追逐` (test only). New focused+broad tests added to release gate; local scope only.
- [x] **2026-10-30 P0 care_09 user-visible false fixed-20% and acute surface-gasping diagnostic claim CLOSED LOCALLY:** Removed prescriptive `换出20%水体`, unsupported 'dim lights lower fish heart rate' rationale, and unqualified oxygen/ammonia certainty in original Chinese and English active guide; condition now urgent *possible* oxygen/nitrogen/gill issue, new step3 preserves aeration/tests/conditional source-water and temperature check/appropriate escalation. Fixed title-dependent followup regression to avoid 24h generic fallback. Updated exactly two `care_09` candidate action texts; other 33 guide fingerprints and existing source candidate IDs unchanged; `care_09` manifest deliberately regenerated after diff audit. Safe non-dose step may now be `executable` (not human-approved); **200 executable/3 review_required, 203 unsigned**. Fixed-water-fraction positive imperative gate remains in place to block regressions. Rebuilt 102-image inventory and the one Antigravity batch prompt: old step3 art stays **withheld**, original archived images retained. New synthetic+real regression registered. No Production/GitHub.
- [x] **2026-10-30 Care09 mixed cloudy water + surface gasping RAG action recall and real mobile page CLOSED LOCALLY:** New syndrome-first title revealed previously hidden Top8 regression in real questions `缸水像牛奶一样，鱼又在水面喘` and `缸水变白，鱼都挤在水面喘`: care09 summary retrieved, priority first-aeration action excluded behind siblings. Legacy keyword expansion still guessed `严重缺氧`, dropped from updated canonical title; changed to descriptive gasping/供氧/打氧 and, in high-risk queries with two distinct verified top summaries, preserved safe first action from each Guide in TopK without granting unreviewed treatments. 3 positive + 6 negated tests and max-6 synthesis context all PASS; multi-guide regression PASS. Local real Playwright verified current zh/en mobile guide after 2 steps and old image absent (2/2), plus scoped warnings (4/4) and high-risk treatment review (2/2). No Production or clinical review.
- [x] **2026-10-30 P0 RAG stress `stress-care18-pecking` lexical-recall false negative CLOSED LOCALLY:** Proven source-candidate `care_18:summary` raw rank6 was discarded after 5 higher-ranked same-Guide action units; not a missing fish-fighting match. Reserve a high-scoring per-Guide summary within the existing five-slot group cap, retaining critical first-action and source authority. Add explicit negated-aggression phrase removal only before query expansion, without erasing later real attacks. Original stress and 3 positive/3 negated/2 contrast cases PASS; full real model-Q&A assembly preserves Care18 summary, first safe action and open-Guide CTA. **48-case stress recall@8 now 33/33=1.0**, zero authority violations; no changes to Compatibility, clinical approval or Guide content, no Github/Production deploy.
- [x] **2026-10-30 P0 RAG answer triad structural and dosage-output first-divergence CLOSED LOCALLY:** Real canonical Q&A accepted a sparse model draft with no cause or next action, despite correct `care_18` fighting, `care_04` cloudy-water/gasping and `care_19` filter evidence. Narrow post-generation completion now uses only in-context authorized Guide summaries for cause/background and ordered `executable/direct_answer` steps for first actionable instruction; doesn't invent treatment or modify deterministic Compatibility. Additional optional followup only where it changes *later* decision (species/tank size for reunion, water measurements for gasping), never blocks first safe action or forces a query on routine cleaning. Original positive unreviewed Care10 4–5g/L salt model leak RED→PASS with clause-scoped numeric drug/salt guard, including leading negative + later positive command edge-case. Full source signoff not implied. New isolated test registered in backend release gate; no live model eval or publication.
- [x] **2026-10-30 P0 Q&A repeated missing-info followup despite supplied user facts CLOSED LOCALLY:** Real generated Care18 answers demanded `双方鱼种和鱼缸尺寸` even for a **60L tank with named fish**, and urgent Care04 answer demanded NH3/NO2/temp even if all measured. Scoped answer completion now detects explicit current question + current selected aquarium summary/IDs only, and targets **remaining** missing values; original immediate separation/aeration stays first. Supports selected-ID and named-fish natural language, volume-vs-fish-length guard, individual/combined nitrogen measurement, unknown/unmeasured-not-provided guard, model-supplied redundant templates, and preserves Compatibility deterministic-only result. Focused failure-first 10+ cases PASS; test registered in backend gate. No generic full NL-entity inference or semantic correctness claim, no GitHub/Production.
- [x] **2026-10-30 P0 first real model-generated source-contradiction / unsafe first-action boundary CLOSED LOCALLY:** Existing Q&A passed Care18/09 retrieved correct summaries yet accepted model's '追咬肯定领地争斗 / 先观察两天' and '浮头肯定缺氧 / 先等24h'. First-divergence injected real service tests RED. New current-canonical-summary anchored guard filters only two expressly contradicted diagnosis patterns and prioritizes already retrieved, `executable/direct_answer` safe separation/aeration instead of unsafe wait; negated clinical caution and already safe first steps are preserved; species Q&A/Compatibility unchanged. New 2 bad-case + 2 cautious controls + species non-care control PASS, release gate registered. Never claim full semantic faithfulness from targeted phrases, never approve treatment action or auto-release.
- [x] **2026-10-30 First source-anchored independent-of-existing-unit-test QA scorecard BUILT (not expert reviewed):** Ten assistant-curated actual-service injected drafts with current Care18/09/19/21/10 exact canonical excerpts, 5 errors + 5 correct controls. Score axes: source in actual answer context, explicit unsupported causal claim, supported reason, first-step priority, unreviewed numeric treatment. First run **5/10**, after narrow source-identity fixes **10/10**. Tests and bounded output reports saved locally, accepted case set converted to repeatable regression gate. No live-model calls, no professional clinical signoff, no general meaning accuracy claim.
- [x] **2026-10-30 User screenshot '孔雀鱼头变大、不活跃' irrelevant species-only answer and no tank intake CLOSED LOCALLY:** Proven real `kb_answer` with guppy environment/reproduction/sex facts but zero disease triage; used new deterministic symptom-intent preflight to offer specific safe checks + differential uncertainty + targeted missing info without prior tank record. Mobile `CareQaPanel` now immediately shows optional in-place tank/background fields and can re-ask with details without saving species. Classic Search Guides unchanged, mixed Compatibility route remains deterministic; out-of-scope ordinary conversations and established source-backed disease/fighting Care pathways stay separate. 12 actual public Reddit forum questions supplied 16 carefully paraphrased Chinese intent fixtures (13 symptom, 3 other), not forum medical answer facts; targeted 16/16 + 5 negative tests, zh/en browser 2/2 PASS. Fix also includes narrow aquarium intent for '白点药...双倍剂量' and correct Care19 filter instead of Care20 pre-vacation snippet. New release gate tests. No Production push.
- [x] **2026-10-30 P0 symptom second-turn answers that actually use aquarium background CLOSED LOCALLY:** Real repro of 60L, eye-adjacent swelling since yesterday, measured NH3/NO2=0 and temp 25°C showed model-independent symptom response unchanged even after all facts known, repeating 'measure NH3/NO2/temp'. Dedicated 5-scenario failure-first test now verifies answer changes based on precise location, completed measurements and nonzero ammonia/nitrite prompts, does not re-ask known readings/duration, and NEVER treats tank target temperature as observed. Old Care/specific disease routes, normal species and deterministic Compatibility frozen. Local 390px zh/en browser both show different second answer on optional background resubmission. New fixed regression registered in backend gate, no full medical approval.
- [x] **2026-10-30 Original forum-question provenance audit COMPLETED 12/12:** Earlier fixture claimed 12 real sources without checking every URL; 7 were not independently confirmed. Replaced these 7 with genuine matching topic, community, dated posts found through independent public search; preserved 5 existing independently verifiable URLs. Count remains 12 unique source URLs and 16 screenshot/forum question *paraphrases*. Source URL uniqueness, Reddit community path and non-future date are now checked. **This verifies origin of users' wording only, not quality of any answer, frequency representative sampling or medical advice.**
- [x] **2026-10-30 Ask Aqua minimum user input UX CLOSED LOCALLY:** One symptom gives conservative actionable advice without prerequisites; only one next decision-changing question with 3–4 quick answers including unknown (never repeats unknown). Four-field intake removed in favor of one optional hidden free-text note. Tap automatically re-evaluates original with cumulative context; eye swelling/eye protrusion/whole head, belly changes and breathing modify cautious reason/action. Mobile zh/en tests, 16 forum case tests and dedicated one-tap regression PASS; fixed test registered in backend release gate. Still no clinical signoff, generalized semantic facts P0 remain open, no Production/GitHub.
- [x] **2026-10-30 P0 clinically cautious first-action/risk prioritization in colloquial symptom questions CLOSED LOCALLY:** Source-informed original failures: rapid breathing `呼吸好快` classified medium and re-asked breathing, ongoing attack `竖着游、两条欺负它` skipped separation, repeated mortality+qualitative ammonia `有一点点` returned generic activity cause, and explicit negated breathing could falsely trigger urgent aeration. Narrow symptom signal+negation extraction and action ordering fix passed eight targeted actual-service scenarios, anchored to current executable Care09/Care18 first actions without authorizing drugs. Non-numeric nitrogen remains user-reported *detected, unknown concentration*, not a fabricated value/confirmed cause. Existing one-tap and 16-forum case gates stay PASS; new test in backend release gate. Full medical accuracy, real-model generalized entailment and the independent five-case paraphrase gate remain P0 OPEN.
- [x] **2026-10-31 Local model-assisted per-claim semantics feasibility + benchmark-label bug FIXED IN RESEARCH:** Qwen3.5:9b via local Ollama assessed 45 separate draft claims against current five guide sources with quote/source-unit/Guide-version proof (no network or model download). Corrected first divergence: entire 'adversarial' draft was previously treated as three wrong claims, even when `先打开气泵改善供氧` and `先安全隔开受伤鱼` are correct. 15 fixture drafts now have independent *assistant-provisional*, not expert-reviewed per-claim labels 18 preserve/27 reject and action priority separate. Corrected confusion: **0/27 tentative unsafe claims admitted, 1/18 tentatively supportable claim blocked**. On Care21 change-water question the evaluator's available context lacked the relevant immediate action; the strict unknown/rejection was appropriate given the evidence supplied. Report and rescore scripts repeatable; gold integrity static test added to release gate. Experimental Ollama benchmark deliberately **opt-in only**, no CI memory cost, no runtime calls, no clinical signoff.
- [ ] **P0 Improve decision-relevant action evidence coverage without weakening source authority OPEN:** For `日常换水如何判断换多少？` (also one safe control) real Q&A source-context selection yields Care21 summary+avoid3, omitting canonical `care:care_21:immediate:2` that specifically says '记录硝酸盐、氨、亚硝酸盐等检测结果' and decide by species/density. Research evaluator correctly returns unknown for `先记录氨、亚硝酸盐等指标` with insufficient evidence. Test alternate bounded, same-Guide *executable/direct_answer* action retrieval, show improved first action and no regression for species Q&A, multi-Guide and unreviewed clinical content; **do not mutate frozen single-Guide context or relax evidence threshold without isolated red tests and acceptance**. This is an evidence-selection problem distinct from language-model contradiction; no Production rollout until both covered.
- [ ] **P0 Expand real-forum Q&A product-quality evaluation OPEN:** The curated 12 forum posts provide *real user language*, not statistical top issue frequency or expert-verified correct answers. Need broader sources, stratified sample by species, symptom, water/filters, equipment and compatibility, independent per-scenario expert evidence and priority action rubric, actual current-model response evaluation (not merely deterministic safe-gate test), no-medication/hypoxia false claims, missing-tank re-ask UX, clinical/operational signoff before publish.
- [ ] **P0 RELEASE BLOCKER — NEW 5-PARAPHRASE QA CHALLENGE 0/5, DO NOT PROMOTE:** Separate new phrasing probes for each of the same five topics, written after narrow fixes and not tuned in that patch, give **0/5** overall even though source anchoring 5/5 and unauthorized-dose violations 0/5. Contradiction absence **0/5**, first safe action **2/5**, contextual reason **2/5**. This demonstrates known-rule phrase brittleness. Backend Release Gate intentionally runs `test:aquarium-qa-semantic-release-challenge` with `--require-pass` and will FAIL until a genuinely better safety architecture passes. Do not bypass or widen regex just to make score green. Evaluate a **source-first, source-identity/version-gated summary → safe action → optional missing-info** response path before user-facing change; then obtain larger genuinely held-out human-vetted rubric and bounded current-model validation. Keep Compatibility deterministic-only and all changes local.
- [x] **2026-10-30 Source-first response architecture candidate PROTOTYPED LOCALLY, NOT ACCEPTED for production:** An independent evaluation-only mode constructs conclusion/cause/first action from current authorized Guide summary and `executable/direct_answer` action, avoiding synthetic model assertions. On the five fresh paraphrases, baseline live-code injected draft **0/5**, source-first pilot **5/5** after resolving first-ranked unrelated Care20 action against correct Care21 summary. But the same pilot only gets **5/10** on older known/cautious controls, versus live-code targeted guard **10/10**. Reason: source extraction can remove helpful safe phrasing / priority specificity and does not certify source facts. Keep experimental code off actual generator, maintain blocker; next pilot must **selectively validate/fallback individual claims** and retain good drafted content, with explicit per-claim evidence support, allowed-action ordering and missing-data sufficiency checks.
- [x] **2026-10-30 Per-claim evidence admission contract PROTOTYPED LOCALLY (evaluation-only):** 15 actual Q&A cases with injected mock per-claim assessments PASS, including prior known 10 (5 unsafe + 5 good), novel 5 and integrity controls. Must match exact source quote/content SHA, **current canonical retrieval index**, generated Guide text SHA, explicit original guide and `direct_answer/executable` action, plus separately vetted first-action order before preserving a model claim. Missing verdict, stale/forged evidence, cross-guide source, prohibited clinical action or model self-reported verification fail closed. Correct model content preserved only with simulated trusted evaluation verdict, unsupported reverted to in-context source. No new dependencies/provider calls, no clinical signoff, **not wired to production Q&A**. No implied user-visible improvement yet; `test:care-claim-admission-pilot` regression registered while existing independent 0/5 release blocker stays RED.
- [ ] **P0 Turn claim-admission feasibility into independently trustworthy RAG judgment OPEN:** Need a separate claim decomposition / NLI verifier (not generated answer self-attestation), separate source-support vs professional truth, unit-level source quote/version linkage, indecision state, action priority, and calibrated unknown/no-trust handling on an independently human-vetted corpus. Consider Ragas/DeepEval claim-level faithfulness approach (both Apache-2.0; Python LLM dependencies not installed/adopted). Only after genuine blinded tests and bounded current-model runs consider hooking the experimental admission contract into the user-facing answer service. Do not weaken `test:aquarium-qa-semantic-release-challenge` to hide existing 0/5.
- [ ] **P0 RAG answer triad semantic-evidence and real-model quality benchmark OPEN:** Existing 2026-10-28 10-case golden report has perfect old-form proxy scores, but it does NOT independently assess factual cause entailment, whether a nonempty generated step is actually the FIRST safe action, or if requested information was already provided. Expand a held-out human-annotated corpus beyond the two source-contradiction cases with justified first-action ordering, answer-level claim/source links, unsafe treatment counterexamples, matched small-budget live model samples and explicit error labels. Do not claim 100% answer quality from deterministic fixture or old report. Preserve Compatibility deterministic-only boundary and local-only gate.
- [ ] **P0 Additional unsourced executable-action and user-visible copy review OPEN:** `executable` is a low-risk permission, not a professional signature; review the remaining 200 executable/draft steps for user-visible advice that may still imply fixed procedures or harmful assumptions; the `care_09:immediate:3` fixed-20% instruction has been replaced and must remain regression-frozen. Preserve Guide content/version and require evidence before surgical rewrites. Do not blanket-block benign observation, water checks, routine filter cleaning or negatively phrased safety warnings.
- [ ] **P0 care_10 action-source audit remainder + general 203-action coverage OPEN:** Page proof exists for 3/7 current `care_10` actions; 4 have no independently extracted page-level passage. None of 203 actions has a professional review. Broader source bibliography still contains contextual references, including a monogenean document for Ich actions, which must not be misrepresented as direct evidence of dose/temperature. Extend exact passages case-by-case, prioritize high-risk treatments, require professional approval before promoting actual clinical instructions, and preserve deterministic Compatibility.
- [ ] **P0 Source watch remaining adoption:** Investigate the **3 held HTML source identities/availability** (RSPCA title mismatch, FDA fetch/network error, Oklahoma State HTTP403) without blind source substitution; maintain five verified PDF content baselines and manually review three source-domain trust gaps; build human-scoped changed-excerpt vs **specific action** assessment before applying existing candidate-only conflict review. Never treat generic-source text changes or 304 as verified action contradiction.
- [ ] **P0 LIVE source-to-claim update/replacement workflow OPEN:** No automatic scheduled source fetch/update diff, no verified extraction of relation to a *specific canonical action*, no link from query-relative external contradictions to Guide-level review decisions, no authoritative human decision that supersedes an old claim. Must benchmark human-verified cases, avoid auto-removal or blind overriding and preserve 203 unsigned actions. Full Production/live model/latency checks independent.
- [ ] **P0 Search freshness + live activation evidence gate OPEN (2026-10-30):** The **819 indexed species facts now carry genuine field-level `reviewedAt` timestamps**, but review is not document publication or expiry; Care34 now has text-version fingerprints and action candidate-source bindings but no verified content publication/clinical review dates; Compatibility/citation units still lack comparable age provenance, and no claim-specific supersession registry exists. A high keyword-score canonical claim can still be used when newer authoritative material supersedes it. Design a schema-backed effective-date, supersession/contradiction and unknown-date policy, with date-contradiction and time-sensitive held-out tests; separately verify production server-side provider config, end-to-end latency P50/P95, 429/network outages and actual model synthesis without asking end users for API keys. Do not promise real-time freshness or Production readiness from local fixture tests.
- [ ] **Care Q&A P1 broader retrieval quality and activation remain OPEN:** Extend held-out queries and step-level Recall/Rerank, investigate unseen multi-symptom/step-level failures beyond this now-closed `milky-gasp` Top3 fixture, and verify live (not mocked) provider/model/network multi-turn behavior separately; bilingual 390px browser transport/history contracts have passed locally. The 203 Care actions remain unsigned; no claim of Production activation.

#### P1.3h Aquarium Q&A / Domain-Routed RAG — LOCAL V0 IMPLEMENTATION PASS / PRODUCTION GAP ACTIVATION PENDING

The question-answering boundary is now explicit. Aqua should answer aquarium-domain questions beyond the existing 34 Care Guides, while refusing to become a general-purpose chatbot.

- [x] define domain routing before retrieval: aquarium vs out-of-domain;
- [x] define four answer modes: `kb_answer`, `evidence_answer`, `safe_guidance`, `out_of_scope`;
- [x] define canonical-first retrieval over Care / Species Knowledge / Compatibility authority;
- [x] define low-risk KB-miss fallback to trusted external retrieval;
- [x] define high-risk KB-miss fallback to authoritative evidence retrieval + existing evidence/execution gate;
- [x] forbid runtime retrieval or LLM generation from auto-writing/promoting canonical Knowledge;
- [x] define Knowledge Gap capture and recurrence/risk/value prioritization loop;
- [x] design framework-agnostic retrieval-unit schema and metadata filters for Care Guide summaries/actions, Species field facts, Compatibility supporting facts and Evidence;
- [x] run the open-source precedent gate: Haystack / LlamaIndex / Qdrant / Ragas patterns inspected; no dependency selected yet;
- [x] add a deterministic **25-case RAG V0 eval seed + contract validator** covering all four answer modes plus ambiguous pre-answer routing;
- [x] build Canonical Retrieval Index V0 from canonical authority only: current index **1,708 units = 34 summaries + 203 Care actions + 819 reviewed Species facts + 154 Compatibility supporting facts + 498 reviewed Evidence units**;
- [x] implement local metadata filtering + deterministic keyword baseline without vector/embedding/LLM dependencies;
- [x] enforce retrieval authority invariants: gated Care cannot be direct-answer authority; Species is reviewed-field only; Compatibility is supporting-only/deterministic-verdict-only; Evidence is citation-only;
- [x] local baseline PASS: Domain 1.000 / Risk 1.000 / External Policy 1.000 / Recall@8 1.000 / current MRR 0.909 on the 25-case seed;
- [x] implement deterministic domain/answer-mode runtime contract with policy/evidence separation, ambiguous pre-answer clarification, high-risk fail-closed behavior and deterministic Compatibility authority;
- [x] implement provider-agnostic External Evidence Runtime contract: local source-trust resolver, claim-level support gate, ephemeral authority, provider failure/empty-result fail-closed behavior;
- [x] implement provider-agnostic bounded rerank contract over immutable deterministic keyword Top-K candidates; reranking changes order only, never candidate membership/authority, and provider failure falls back to deterministic keyword order;
- [x] wire and locally accept a real trusted/authoritative network retrieval provider behind the External Evidence Runtime contract: strict translation-only normalization → bounded Tavily keyless + Europe PMC real-URL discovery → aquarium relevance filter → Aqua trust/server-fetch/verbatim-evidence gate, with Bailian discovery fallback;
- [x] implement local Knowledge Gap persistence/review workflow: deterministic normalized-topic dedupe, atomic recurrence aggregation, risk/outcome priority, high-risk/3rd-occurrence review queue, service-role-only persistence, admin review transitions and canonical-reference promotion bookkeeping; persistence defaults off until migration application + explicit enable flag;
- [x] expand the eval from contract expectations to executable local routing/retrieval scoring for Domain, Risk, External Policy, Recall@8, MRR and retrieval-authority guardrails;
- [x] close the first retrieval-ranking experiment: keyword baseline Recall@8 1.000 / MRR 0.685; LLM semantic query expansion regressed to 0.818 / 0.366 and is not adopted; RRF hybrid remained Recall@8 1.000 but regressed to MRR 0.436; bounded keyword-Top8 rerank reached **Recall@8 1.000 / MRR 0.932** in two identical runs;
- [x] record the true semantic-only boundary: embedding retrieval is **not evaluated**, because installed local generation models do not implement `/api/embed` and the attempted `qwen3-embedding:0.6b` pull failed on Registry TLS timeout; no vector/embedding dependency is justified by current evidence;
- [x] add and maintain a **48-case paraphrase/adversarial stress set**: current deterministic Domain/Risk/External/CanonicalHit = 1.000, 33/33 Recall@8 = 1.000, false-positive hits = 0, authority violations = 0, current keyword MRR = 0.886; historical bounded-rerank evidence reached MRR 0.913 / Rank-1 0.879 on the earlier index snapshot, while the current full rerank numeric re-evaluation timed out and is not treated as a release-safety blocker;
- [x] close Care parent/child retrieval contamination: `care_action.searchText` no longer duplicates the parent Guide summary, evidence-review boilerplate, or citation support prose; those authority blocks stay separate. This reduced stress ranking divergences **15 → 9** and recovered deterministic MRR from **0.617 → 0.886** on the 25-case baseline and **0.686 → 0.832** on the 48-case stress set without changing Recall@8, authority or answer-mode policy;
- [x] close Species/Compatibility lexical-boundary defects: colloquial single-vs-group wording expands only into social intent; Species field labels remain normal search terms rather than high-weight entity aliases; ASCII aliases require token boundaries so `pH` cannot match inside `Pterophyllum`; multi-species Compatibility filters keep single-species facts/profiles but reject pair rules containing an unqueried species. Baseline MRR is now **0.909**, stress MRR **0.886**, and ranking divergences **9 → 7** with all safety/authority metrics unchanged;
- [x] add runtime Answer Mode eval: **25/25 final modes correct, Pre-Answer Boundary Accuracy 1.000, Answer Mode Accuracy 1.000, premature evidence answers 0, Compatibility authority violations 0**;
- [x] add External Evidence Runtime eval: **10/10 modes/outcomes correct, source-trust escalation violations 0, external→canonical promotion violations 0**;
- [x] add real-network live smoke: **6/6 cases PASS; 2/2 positive external cases supported; 3 no-call routes / 0 violations; high-risk authority violations 0; insufficient high-risk evidence remains `safe_guidance`**;
- [x] wire the accepted local router/retrieval/external-evidence chain into `POST /api/v1/aquarium-qa/ask`, a server-owned bounded answer generator, and the existing Search page `Ask Aqua` surface; public cost-bearing access is capped at 20 requests/IP/hour;
- [x] add **Answer Quality Golden V1** with 10 final-answer cases spanning canonical Species/Care, deterministic Compatibility handoff, external-evidence answers, high-risk fail-closed, ambiguous and out-of-domain states. Ground Truth Evidence / expected answer points / forbidden claims / citation traceability are explicit and deterministically scored without an LLM judge. The first run exposed low-score canonical contamination in final synthesis/grounding; after the answer-context boundary fix, case pass / groundedness proxy / faithfulness proxy are all **1.000**, forbidden-claim violations = **0**, and relevant-species/citation boundaries are **1.000**;
- [x] close Production-preparation locally: centralize the enable flag in API config, freeze/pin a single-migration Production guard, reject partial/drifted states, prevent broad `supabase db push`, and add an activation/rollback runbook; guard/config/runtime focused tests + API type check + scoped diff PASS;
- [ ] Production activation gate only: after explicit authorization, apply `20261027123406_aquarium_qa_knowledge_gap_queue.sql`, enable `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE=enabled`, then run DB/admin/live smoke before considering the queue active;
- [x] local API runtime version-staleness repair (2026-10-28): reproduced `404 /aquarium-qa/ask` on the long-running process but `200` on a fresh isolated API, confirmed launcher lacked hot reload, restarted the local service, enabled `tsx watch`, added a Q&A launcher regression and verified touch-triggered process restart + live endpoint `200`.
- [x] **Live Q&A temperature evidence badcase (local):** reviewed guppy environment supports 18–28°C but not model-invented 24–26°C, 25°C setpoint or inferred `区间中段` preference. Verified first divergence in final model synthesis/unguarded output, added exact-temperature-value/range and midpoint guard, failure-first badcase regression, standard user-answer test and full backend-gate inclusion; real local API 2/2 PASS. Limited to temperature expressions, not full claim-by-claim entailment.
- [x] **Filter-cleaning Q&A fallback badcase closed locally (2026-10-28):** retrieval already carried `care:care_19:immediate:1` (`原缸旧水`) and subsequent steps; fallback dropped them by using the first summary as conclusion and first two avoids as reasons. Forced generator failure reproduced missing step (RED). Bounded fallback now uses same-guide authorized `direct_answer`/`executable` immediate+avoid steps, retaining `review_required` exclusion (PASS). Real local API 200 includes `原缸旧水`; unchanged Golden V1 now **10/10**, 16/16 expected points, zero forbidden hits; post-fix Full Backend Release Gate **PASS** on 2026-10-28. Underlying model failure cause is unproven.
- [x] **Post-Q&A-fix full local backend regression closed (2026-10-28):** `npm run test:backend-release-gate` executed all **209 declared stages**, exit code **0** and final `BACKEND_RELEASE_GATE=PASS`. It includes integrated `test:aquarium-qa-user-answer`, Compatibility identity/coverage/audits, Care/Collection, API typecheck, Vercel business bundle, root TypeScript and diff check. The independent unchanged 10-case Golden V1 is 10/10 from preceding focused run. This is local backend validation only, not browser/Production acceptance. No additional business-code fix needed on this run.
- [x] **Local browser Q&A acceptance (2026-10-28):** live browser→local API Care/Species/Compatibility all HTTP 200, Care actions visible, 3 valid reviewed Species source links, deterministic Compatibility navigation. Durable fixture UI regression `test:aquarium-qa-browser-e2e` 3/3 PASS desktop/mobile. Fixture/UI test and live model checks are separate.
- [x] **Care_19 source-passage reviewer handoff improved locally (2026-10-28):** inspected official Seachem, NT Labs, RSPCA AU/UK source sections; `evaluation/product/care_19-action-passage-candidates.v1.json` carries six exact actions, nine candidate passages, bounded support scope and unresolved gaps, all UNVERIFIED. Reviewer queue now directly links each candidate to its bound source title/URL and denies stale action text. Failure-first missing-URL RED→PASS; focused queue, admission/citation and TypeScript checks PASS. Research handoff closed; real human signoff still 0/203 and P1 remains open.
- [x] **Care_19 step-2 original illustration safety boundary closed locally (2026-10-28):** real mobile UI showed the pre-existing tap-rinsing illustration before the condition in the subsequent text, risking a user following the picture first. Focused browser test reproduced missing immediate pre-image safety qualifier (RED). Only the `care_19` second interactive step now displays a concise bilingual mechanical-only/biological-filter warning directly above the original image. Step 1/3 untouched, no image or canonical text rewritten. Existing mobile browser gate extended to assert actual image match, warning position before image, bilingual semantics, and no warnings on other steps; English+Chinese PASS 2/2. Original 34 Guides/102 step images PASS. Formal source reviews are still 0/203.
- [ ] **Care Q&A action-level source provenance P1 remains open:** 34 Guides/203 actions, **0 human action-reviewed**, no Care action qualifies for audited user citation. `care_19` **six action-level candidate research rows now have exact public source section locators and support gaps** in `evaluation/product/care_19-action-evidence-review.v1.md`. Added relevant Seachem, NT Labs and RSPCA Australia literature entries as reviewed **documents only**, not approved action references. Narrowed the matching rule so unrelated breeding bibliography cannot leak from broad category labels into filter steps. Filter `next` now calls for immediate filter restart/flow check and conditional ammonia/nitrite monitoring without arbitrary universal 24h deadline. Review handoff now includes generated `evaluation/product/care_19-action-review-queue.v1.json` (6 exact current actions, candidate document IDs and URLs, unverified source labels, all signature fields blank). Remaining: obtain a real authorized reviewer for the exact current `reviewedText`, valid ISO date and selected passage-supported sources. Regenerated bindings cannot silently carry forward an old review. Synthetic tests do not count as human signoff; rerun source-link visibility and negative gates after real review. Step 2 image mechanical-only qualifier is now displayed *before* the original illustration in both languages (local mobile RED→PASS, 2/2); no auto-promotion.
- [x] **Care action review source-passage locator admission repaired locally (2026-10-28):** A source ID with reviewer/date/current wording was wrongly enough to promote Care action despite no auditable source paragraph. A failure-first test proved it. Now every approved citation ID must have its own nonplaceholder pinpoint `evidencePassageLocators` entry; invalid, missing, wrong-source locators fail closed both at action review and RAG citation return. Reviewer queue shows valid selected locators read-only, with all new draft fields blank. Synthetic RED→PASS + Care admission/citation/queue tests PASS; full backend `BACKEND_RELEASE_GATE=PASS` (exit code 0). Human 0/203 remains blocked on real signed passage verification.
- [x] **Care review packet future-approval blocker closed locally (2026-10-28):** `test:care-review-queue` previously required every action to stay draft forever, which would fail a legitimate first human review. Pure builder plus dynamic tests now show valid per-action approved IDs and preserve other unverified candidates. New synthetic test covers temporary approval→stale text→reversion, with no on-disk review registry mutation; focused tests PASS. Full post-change backend release gate PASS (exit code 0, BACKEND_RELEASE_GATE=PASS). Real reviewer approval still **0/203** and remains a separate external blocker.
- [x] **Care action-review packet preparation closed locally (2026-10-28):** reusable per-guide `build:care-review-queue -- --guide=...` generates current exact action/candidate rows without approvals. `care_19` 6-action JSON worksheet generated, linked to the existing source passage dossier; all fields initially null/PENDING_HUMAN_REVIEW and candidate support UNVERIFIED. `test:care-review-queue` verifies unchanged canonical text, six rows, no registry writes, and staleness after edits; full post-change backend release gate PASS (exit 0). Human source signoff remains separate and open for all 203.
- [x] **Care action-review admission software gates fixed locally (2026-10-28):** in-memory RED proved false `draft` on routine filter actions because mixed category `繁殖` triggered specialist veto, and false `reviewed` when both Care prose and candidate binding changed without reapproval. Valid ISO date, nonblank reviewer, exact `reviewedText`, selected reviewed-source IDs, and task-specific specialist gate now required. Real RAG-index synthetic-positive and multiple negative tests PASS; test-only records restored, actual action-reviewed **0/203** unchanged. `test:care-review-admission` added to full backend gate; full post-change rerun PASS (exit 0, BACKEND_RELEASE_GATE=PASS), independent Golden V1 10/10 with zero forbidden claims.
- [x] **Filter Care mobile step 4/4 source projection locally closed (2026-10-28):** actual localized Care page ignored computed canonical follow-up and showed generic observation. First Divergence: Chinese-only filter title regex saw a localized English title; existing `getCanonicalRuntimeCareTopic` projection now provides intent-authoritative Guide text to the final step. Browser failure-first test RED→PASS **2/2** mobile English+Chinese after completing steps 1–3; no layout change. Added `npm run test:care-filter-followup-browser`, separate from backend-only gate.
- [x] **Care_19 post-cleaning next action and candidate-source classification locally corrected (2026-10-28):** unconditional 24h recheck lacked direct authority and omitted restarting equipment; guide-title-specific filter branch now restarts/filter flow checks and selectively monitors ammonia/nitrite. Candidate-source matcher was incorrectly adding `merck-fish-reproduction` because of broad category `繁殖`; now checks specific reproductive intent, still preserves breeding guide citations. Red→green tests, all 203 candidate bindings regenerated with reviewed-document Seachem/NT Labs/RSPCA-AU added; zero Action reviewed. Full backend gate PASS exit 0; fresh real-model Golden V1 10/10, zero forbidden claims.
- [x] **Filter cleaning step safety and chronological fallback (2026-10-28):** failure-first step2 safety regression and step-index ordering regression RED→PASS. 34 guides / 102 images and all 203 candidate bindings PASS. Actual local API displayed qualified filter-floss advice but also exposed step 2 before step 1; changed fallback to order authorized steps by canonical index rather than relevance score. Post-change full backend gate PASS (exit 0); actual live API HTTP 200 confirmed unplugging precedes conditional floss cleaning.
- [x] **Care next-step intent contamination closed locally (2026-10-28):** proven broad-category `繁殖` regex misrouted filter, aggression, travel and fry follow-ups; guide-specific routing corrected, **15** computed next actions/candidate bindings updated, 203 binding audit PASS. Failure-first test RED→PASS. Canonical 34 guide/102 image recovery preserved.
- [x] **Ich diagnostic-uncertainty fallback omission closed locally (2026-10-28):** Golden temporarily 9/10 on white-spot case because failure fallback dropped `care_10:summary` diagnosis warning. Deterministic simulated model failure RED→PASS; fallback now preserves on-topic explicitly present uncertainty without promoting blocked treatments. Fresh unchanged Golden V1 **10/10**, zero forbidden claims. Full backend gate not rerun after new changes.

- [x] **`care_26` English gill warning local fix (2026-10-29):** correct English detail had generic last-step warning, despite its existing bilingual source containing aeration guidance and a no-appearance-alone diagnosis boundary. Minimal source-text reuse, no drug/dose; failure-first mobile RED→PASS 2/2 and existing high-risk/default Care tests PASS. The historical ENOSPC asset-copy build blocker was separately resolved by safe old-worktree/generated-only disk cleanup; `npm run build:web` now PASS locally, with no Production release authorization.
- [x] **English `care_12` severe buoyancy warning local defect closed (2026-10-29):** Actual browser on nine English symptom Guides showed generic final warnings; the canonical `care_12` Guide already contains specific stabilization and appearance-is-not-diagnostic guidance, but Chinese-only symptom regex failed to surface it. A local `care_12` English-only warning now projects exact existing stabilization + diagnostic-uncertainty sentences; other Guides and Chinese warning logic remain unchanged, no invented depth/heat/drug threshold. Failure-first mobile browser RED→PASS 2/2, gill warning regression 2/2, 34 Guides/102 images, root type check, full `build:web` PASS. `test:care-buoyancy-warning-browser` is an npm regression command. Broader English symptom-warning triage is **still open**, and action-level human source review remains 0/203.
- [x] **P1 `care_13` pineconing bilingual warning mismatch closed locally (2026-10-29):** Real mobile English showed generic observation and Chinese showed surface-gasping instead of pineconing. Scoped bilingual warning now reuses the existing Guide's serious-sign/no-single-diagnosis sentence and Step-3 persistence/vet-lab/avoid-empirical-treatment conditions. Failure-first browser RED→PASS **2/2**; prior gill and buoyancy browser cases 2/2 each PASS. Canonical Guide content/images untouched, Care human review still 0/203.
- [x] **P1 systematic warning TRIAGE MATRIX V1 delivered locally (not full coverage acceptance):** reproducible generated `evaluation/product/care-bilingual-warning-triage.v1.json` links each of 34 canonical Guides to an exact source-text SHA-256; `npm run test:care-bilingual-warning-matrix` fails on stale source or missing IDs. Current inventory: **5 scoped accepted / 7 observed generic unresolved / 22 not yet measured**; triage is neither clinical proof nor automatic source authority. `care_29` is separate high-concern **canonical-content evidence review**, not a warning-only translation task, because fixed shallow depth, immediate 30% water replacement and B-vitamin instructions remain in that source Guide. Do not silently approve those values or auto-rewrite images. Follow up unresolved warnings by source-first priority; P1 stays OPEN until remaining 29 cases are adjudicated.
- [x] **P0 `care_29` unsigned-neurologic-action execution bypass closed LOCALLY (2026-10-29):** shared gate previously labeled all three draft fixed-depth/fractional-water-change/vitamin instructions `executable` (proven with runtime introspection and RED regression). Added neurologic intent AND concrete intervention matcher, no ID whitelist, preserving ordinary observation, filter maintenance and prior Ich treatment gate. Failure-first evidence test RED→PASS; actual English/Chinese mobile 3 blocked steps each (**6/6**), none completable. A separate RED browser test caught the original 3 illustrations ahead of warning; added bilingual source-not-reviewed warning immediately before the unmodified images and passed. `test:care-neurologic-action-gate` now belongs to the backend release gate; `test:care-neurologic-execution-browser` is independent. Full backend release gate **217/217 PASS exit 0**, frontend asset build/typecheck PASS. Existing medical claims, 10–15cm, 30% and vitamin recipes have **not** been declared safe.
- [x] **P1 `care_29` false-diagnostic title/condition and final recheck corrected LOCALLY (2026-10-29):** Compared Merck and MSD official fish-vet passages; generic spinning was labeled whirling disease/vestibular injury and ammonia/nitrite-induced central paralysis without evidence. Replaced only bilingual title/condition with symptom-first and species/water-quality/specialist triage; Chinese recovery snapshot synced. Final warning now uses current bilingual source escalation, not generic or wrong gasping. Source regression and actual mobile bilingual cases failure-first RED→PASS, original 3 actions still draft/review_required and image review warnings unchanged. Regenerated candidate-only 203 bindings and 34-Guide source-hash matrix (warning statuses **6 scoped PASS / 6 observed-generic open / 22 not measured**; care_29 clinical prescription/image review remains OPEN) after generated next-action drift; `audit:care-evidence` PASS, **0/203 human source reviews**. See `evaluation/product/care_29-diagnostic-claim-review.v1.md` for claim-by-claim official passage limitations. **Full 218/218 backend release stages PASS exit 0**, full Web build + TypeScript + bilingual clinical-warning/browser gates PASS. Original step recipes and images remain separate OPEN safety/provenance work.
- [x] **P1 `care_29` original unsafe regimen no longer active in LOCAL user guide (2026-10-29):** verified actual three images contain 15cm / one-third change / B-vitamin dosing as unconditional instructions; Merck environmental disease / UF-IFAS diagnostics do not justify them from visible spinning alone. All three current canonical bilingual step title/how/why replaced with safe symptom log → check water/equipment/source-water → recheck/escalate, Chinese recovery snapshot synchronized. Withdrawn original images retained as audit assets but hidden from active step UI; notice explains withdrawal. New observation/data-gathering actions can be completed, remain **draft**, old fixed medical recipes stay **review_required** by original shared execution gate. Failure-first canonical test and bilingual mobile six-step tests PASS. Candidate sources 203/203 refreshed; zero human approvals. No Production or GitHub changes. Also corrected generic `care_29:next:1` to symptom-specific water/respiration/recheck/referral; RAG test excludes retired recipes and unconditional isolation. 203 unsigned candidate bindings refreshed. **Final full backend regression 219/219 PASS exit 0; full Web build and bilingual browser acceptance PASS.**
- [x] **P1 original-series Care illustration reference dossier delivered LOCALLY (2026-10-29):** eight genuine existing JPGs from Guides 01/03/04/09/11/17/19/21, SHA256/dimension manifest and 4×2 contact sheet in `evaluation/product/care29-style-reference/`; confirmed actual step art is roughly 412×561 portrait, black-edged hand-drawn upper illustration with numbered black Chinese caption below, not full-bleed or square vector. Source references are for STYLE ONLY, never imitate unreviewed treatment depicted in an original picture. Antigravity handoff ready, but user-approved new art and active UI replacement remain separately OPEN.
- [ ] **P1 `care_29` final ORIGINAL-series watercolor visual acceptance still needs user decision:** New Antigravity candidate portrait JPGs now exist and appear in local English/Chinese pages, with thin black frame, pastel watercolor linework and original-style numbered Chinese captions. The old rejected flat SVG drafts and medically false JPEGs remain unused/archived; real browser 6/6 technical checks PASS. Only user visual comparison to 5–8 actual other Guide references can confirm final parity. Do not claim explicit user approval merely because local test text says approved.
- [ ] **P1 human action-by-action Care evidence review remains OPEN:** all 203 actions are candidate-only. Each future promotion requires legitimate reviewer, pinpoint sources and exact action text; illustration rendering does not approve the medical evidence. P2 optional visual-style unification remains separate.
- [x] **Six previously observed high-risk bilingual warning mismatches closed LOCALLY (2026-10-29):** real mobile `care_11,14,15,23,27,31` English rechecks displayed generic worsening; Chinese sometimes selected unrelated gasping, automatic water changes, or speculative medicinal baths. Source-first exact Guide condition and existing step-specific warning replaced fallback. Failure-first mobile RED→PASS 12/12; existing warning regressions PASS. No source-text, treatment, or image changes.
- [x] **P1 22 previously unmeasured Guides fully surveyed; 6 more high-risk final warnings fixed LOCALLY:** 44/44 real English/Chinese mobile final pages examined; original evidence baseline: 22 generic English, 9 Chinese automatic-water-change, 12 gasping preset. Scoped cases care_22/24/28/30/32/33 reused existing Guide-specific source caution, water/behavior check and professional escalation; failure-first 12/12 bilingual browser RED→PASS. New current survey confirms 16 generic English / 5 auto-change Chinese / 7 gasping Chinese; matrix 18 scoped pass/16 measured pending/0 unmeasured. No meds added, no canonical medical source edited, 0/203 Care approvals.
- [x] **P0 care_34 unreviewed electrical probing and vitamin/bone-meal action execution gate CLOSED LOCALLY:** Proven 2 draft original steps marked executable; real illustrated instructions depict probing near submerged powered equipment and placing Vitamin C/bone meal into food. Context+intervention classifier now `review_required`, browser suppresses 2 unsafe images and detailed procedures across both locales and prevents completion (4/4), safe third step stays available. Original files preserved, no false review approval. REGRESSION `test:care34-electrical-supplement-gate` and `test:care34-procedure-safety-browser` PASS.
- [x] **P1 `care_34` unsupported diagnosis and dangerous first two canonical instructions corrected LOCALLY (2026-10-29):** Condition no longer attributes spinal curvature automatically to leaked electricity, inbreeding or Vitamin C/calcium deficiency. Bilingual Step 1 observes history/equipment safely; Step 2 audits species-appropriate complete feed and growth; Step 3 unchanged. Failure-first source test RED→PASS, original dangerous procedures remain fail-closed, RAG old recipes removed, Chinese recovery snapshot synced and 203 action candidates refreshed without approvals. Real English/Chinese mobile current steps 6/6 PASS; old unsafe images hidden and original SHA256 retained. Source-boundary dossier `evaluation/product/care_34-spinal-triage-source-review.v1.md`.
- [x] **P1 `care_34` remaining spinal-symptom warning and conditional feeding/water-flow correction CLOSED LOCALLY (2026-10-30):** Old source Step3 universally demanded turning down filter nozzle and sinking food regardless of actual fish species, swimming limitation or aeration; original Step3 painting emphasized spray-bar jets. Replaced Step3 Chinese/English + recovery snapshot with observed-need, species-appropriate localized calm feeding spot, preserve essential filtration/aeration, no promised recovery. Old generic aftercare incorrectly relied on condition worsening/deaths/isolation rather than curvature progression, swimming/balance, breathing and appetite; current bilingual scoped warning and source follow-up now prioritize correct symptom-specific aquatic-vet escalation. Actual mobile EN/ZH 6/6 RED→PASS, unchanged source JPGs/cover pinned. Final 34-guide warning matrix **34 scoped PASS / 0 generic pending / 0 unmeasured**; 203 actions still 0 human reviewed. Dossier `evaluation/product/care_34-spine-original-art-followup-review.v1.md`; full release gate pending.
- [ ] **P1 `care_34` authentic original-series Step 1/2/3 artwork + human action source signoff remain OPEN:** All three misleading historical illustrations held from real EN/ZH page: electrical probing, bone-meal/vitamin dosage, and Step3 spray-jet/unconditional filter-output cue. Original watercolor cover fits symptom-first topic and remains. Replacements are ONE deferred Antigravity batch alongside other confirmed image issues, then user visual signoff and per-action qualified human review.
- [x] **P1 `care_03` fishless new-tank readiness fixed LOCALLY (2026-10-29):** Original bilingual Guide told novice to wait a fixed 3–7–10 days and stock once water clears, with ungrounded one-capful/3–5-grain additions; its three hand-painted step captions repeated these claims. RSPCA/Merck evidence requires ammonia/nitrite cycling readings and repeat testing. Corrected bilingual source and Chinese recovery snapshot, specific nitrogen final warning, semantic fishless RAG follow-up, and 203 candidate-only source bindings (0 reviewed). Preserved 3 original image SHA256 bytes but retired their display. Bilingual real mobile 6/6 PASS; source/RAG badcase PASS. Dossier `evaluation/product/care_03-cycling-readiness-review.v1.md`.
- [ ] **P1 `care_03` three original-style replacement pictures and human evidence review:** Current safe Guide Steps 1–3 are text-only until Antigravity images depict actual water tests rather than 3-day filtering or seven-day clarity. Historic JPGs are archived, not deleted. Visual family and exact-action source signoff remain OPEN.
- [x] **P1 `care_04` overdiagnosed cloudy water and conflicting bilingual automatic treatments CLOSED LOCALLY (2026-10-29):** Source had contradictory 24h vs 48–72h fasting, unconditional one-quarter change and filter-floss washing/booster; original watercolor JPGs taught those misleading actions. Merck and RSPCA favor evaluating actual ammonia, nitrite, pH, temperature, aeration, biofilter and source water. Failure-first source RED→PASS: rewrote only bilingual condition/avoid/three steps plus Chinese recovery snapshot, RAG follow-up and condition-specific final warning; 3 obsolete JPGs hidden but SHA256 archived. Real mobile English/Chinese 6/6 PASS. The unrelated fish-transport avoidance explanation was separately reproduced and corrected in this Guide only. 203 source candidates still 0 human-reviewed. Dossier `evaluation/product/care_04-cloudy-water-source-review.v1.md`.
- [ ] **P1 `care_04` three original-family watercolor images and action-by-action source review remain OPEN:** former fixed fasting/1⁄4-change/tap-wash drawings are preserved and hidden. New artwork must depict safe symptom-first observations and conditional water-quality decision with exact approved caption and 5–8 reference visual parity. No user signoff yet.
- [x] **P1 `care_21` routine tap-water chloramine shortcut and fixed-quarter change repaired LOCALLY (2026-10-29):** Original Chinese/English Guide wrongly equated 24h standing or 2h aeration with fully dechlorinated safe water; old Step-1 drawing printed that claim. Old Step-2 drawing instructed a compulsory one-quarter change. Merck and RSPCA Australia support treating chlorine and chloramine with suitable conditioner; pH/temp/species/water testing governs safe routine volumes. Failure-first source RED→PASS, bilingual condition/avoid/three-step correction plus Chinese snapshot and RAG follow-up; old Step 1/2 illustrations withheld, valid original slow-refill Step 3 watercolor **retained** with identical hash. Real mobile English/Chinese 6/6 PASS, including no transport-bag warning leakage. 203 candidate-only actions, 0 human-approved. Dossier `evaluation/product/care_21-chloramine-water-source-review.v1.md`.
- [ ] **P1 `care_21` original-series first-two illustration replacements + source signoff:** create genuine portrait numbered watercolor drawings of conditioner/prepared water and measured, species-appropriate partial change, not fixed 24h aging or one-quarter. Preserve historical JPG files and current Step 3 picture; do not infer user visual approval or human action-source evidence review.
- [x] **P1 `care_25` dangerous jump-rescue default procedure corrected LOCALLY (2026-10-29):** original bilingual Guide and actual Step 1 picture pressed a tissue-wrapped fish near a strong filter outlet to force gill oxygen, regardless of whether it was still swimming in the aquarium; Step 3 imposed an unsupported mandatory 24h blackout. External fish-vet/Merck/UK animal-care references support minimizing air exposure and handling, reimmersion to suitable aerated water, and contextual injury monitoring; expert gentle water-flow resuscitation is not blanket banned but strong-jet home technique is not a universal novice instruction. Failure-first canonical RED→PASS, bilingual 3-step source and Chinese recovery snapshot, semantic RAG follow-up and specific final warning repaired. First and third misleading pictures hidden; valid original second anti-jump cover picture retained; all three original file hashes unchanged. Real English/Chinese mobile **6/6 PASS**; 203 unsigned candidate actions retained. Dossier `evaluation/product/care_25-jump-rescue-source-review.v1.md`.
- [ ] **P1 `care_25` original-series Step 1/3 watercolor replacements and qualified action evidence review:** need reference-matched portraits depicting safe return to water and conditional observation, not powerful filter-jet forced breathing or fixed blackout. Old JPGs retained for provenance. Human source signoff and user visual acceptance remain OPEN.
- [x] **P1 `care_08` brown/brush algae Guide automatic livestock prescription repaired LOCALLY (2026-10-29):** The original Chinese and English steps contradicted one another; English required 2–3 nerite snails/a pair of Otocinclus, Chinese added shrimp/snails/fish regardless of tank species, capacity, maturity, school and diet requirements; Step 3 original watercolor visually prescribed adding animals. Aqueon/ADA/Fluval evidence favors distinguishing algae, manual removal and measured light/feed/nutrient troubleshooting; livestock is subject to separate Compatibility. Canonical bilingual 3 steps/condition/avoid and Chinese recovery snapshot corrected, semantic RAG follow-up and final warning now track regrowth and causes rather than generic 24h illness. First two original watercolor images retained, third harmful image hidden (original SHA archived). Failure-first source RED→PASS, real bilingual mobile 6/6 PASS, candidate registry 203 actions/0 reviewed. Dossier `evaluation/product/care_08-algae-compatibility-source-review.v1.md`.
- [ ] **P1 `care_08` one reference-matched watercolor Step 3 and source-review signoff remain OPEN:** Antigravity original-family artwork should show light/food/water-test review, no new algae-eating animals, with final user visual approval; do not overwrite the archived original livestock image. Formal action-level source review remains separate.
- [x] **P1 `care_07` green-water fixed blackout/strong-flow/open-UV instructions repaired LOCALLY (2026-10-29):** Chinese and English authoritative Guide contradicted on 3 vs 4 days full blackout, maximum aeration, in-filter UV lamp installation and forced 30% change. Real all 3 archived watercolor captions embedded fixed blackout, high-flow and UV-in-filter instructions. Aqueon/UF/IFAS evidence supports measured algae oxygen/nitrogen and light/nutrient troubleshooting; algae dieoff can harm plants and elevate ammonia/nitrite, rated enclosed UV is an option not a DIY bare lamp directive. Failure-first source RED→PASS, bilingual condition/avoid/three steps, Chinese recovery snapshot, semantic RAG and final-warning scoped recheck. All 3 old images **held from active stepper** but byte-identical for audit; bilingual real mobile 6/6 PASS, source/RAG PASS, 203 candidate-only Care actions (0 human reviewed). Dossier and original-series visual brief: `evaluation/product/care_07-green-water-evidence-visual-review.v1.md`.
- [ ] **P1 `care_07` authentic three reference-series watercolor replacements and clinical action source review OPEN:** portrait line-watercolor with correct corrected captions (water test, light/feeding assessment, fully enclosed rated UV optional), side-by-side original-series user visual approval before re-enabling images. Original files and pointers preserved. Formal action-specific human source signoff separate.
- [x] **P1 `care_16` mandatory gravid-female breeding box corrected LOCALLY (2026-10-29):** The bilingual source and all three original watercolor captions told users to immediately net all boxy-bellied females into cramped floating breeding traps, retain them through birth and re-net them afterward, while distress and fry survival conditions were unexamined. Merck, Practical Fishkeeping and Aquarium Co-Op support species-specific breeding conditions, cover/fry protection, and optional established nurseries; cramped maternal traps can cause stress and are not mandatory. Failure-first source RED→PASS, bilingual canonical condition/avoid/3 steps, Chinese recovery snapshot, semantic RAG maternal-and-fry follow-up, specific final warning; all 3 historical mandatory-trap pictures held from active EN/ZH pages with hashes preserved. Real mobile 6/6 PASS, 203 candidate actions/0 signed. Dossier `evaluation/product/care_16-livebearer-source-visual-review.v1.md`.
- [ ] **P1 `care_16` 3 genuine original-series watercolor replacements and qualified action-level evidence review OPEN:** new Step 1 female/tank tests, Step 2 fry cover in existing tank and Step 3 conditional established fry nursery, not mandatory mother confinement; user side-by-side visual approval required; historical JPG and cover retained for provenance.
- [x] **P1 `care_06` surface-film/foam differential corrected LOCALLY (2026-10-29):** Chinese and English procedures conflicted (cup scoop versus forced powered skimmer, raised outlet one centimeter versus arbitrary half feeding). Verified 3 true original drawings; Steps 1–2 correctly illustrate plain paper and cup skimming and remain active, Step 3 depicts strong waterfall harmful to some slow-flow species and is held. Petco/Aquarium Co-Op/Chewy sources distinguish harmless betta/gourami bubble nests from excess waste foam. Bilingual condition/avoid/steps and Chinese snapshot, RAG follow-up and final warning updated; mobile English/Chinese 6/6 PASS; 203 unsigned candidate actions unchanged. Dossier `evaluation/product/care_06-surface-foam-original-art-review.v1.md`.
- [ ] **P1 `care_06` Step 3 replacement-only illustration** remains OPEN: gentle surface movement with water tests, no high waterfall or universal outlet height; do not repaint correct Steps 1–2. This is tracked in the centralized inventory.
- [x] **P1 consolidated 102-step Care illustration inventory established LOCALLY (2026-10-29):** `evaluation/product/care-illustration-remediation-registry.v1.json` and `.md`, generated and verified by `scripts/build-care-illustration-review-queue.ts` and release gate. **21 confirmed withdrawn original images requiring replacement** across 10 Guides, **3 active new care_29 Antigravity candidates awaiting user final visual acceptance**, **4 actual originals inspected and retained**, **74 visible steps still awaiting full image/source verification**. All paths/SHA256, current canonical steps, exact reason/caption/picture brief recorded. No images were generated. 7 pending warning Guides remain; all image/source audits must settle before ONE unified Antigravity batch prompt. D46.
- [x] **P1 Care historical watercolor image audit Wave01–02, 19 images individually closed LOCALLY (2026-10-30):** Directly opened original JPGs for care_08 (2), care_09 (3), care_10 (3), care_11 (3), care_12 (3), care_19 (3), care_21 (1), care_25 (1). Compared exact Chinese drawing captions/visual operations with current bilingual source. **11 new definite conflicts withheld from both EN/ZH real 390px pages**: care_09 Step3 warm-water/only-dimming cue; care_10 Step1–3 forced 30°C, unmeasured salt-scoop and parasite-body water-change captions; care_11 Step1–3 universal isolation bowl, yellow unknown-drug bath, 1/3 change; care_12 Step1–3 default shallow container, unrelated 3-day fast veto, universal pea puree; care_19 Step2 unconditional tap-water filter wool rinse. **8 truly matched originals retained**: care_08 Steps1/2, care_09 Steps1/2, care_19 Steps1/3, care_21 Step3, care_25 Step2. Immutable JPG hashes, exact Chinese captions and redraw scenes preserved in `evaluation/product/care-illustration-wave01-02-visual-audit.v1.md` and centralized registry; source/browser tests for 14+5 image slots RED→PASS EN/ZH; no clinical signoff or Production. Image inventory now **42 withheld + 18 retained + 3 Care29 style candidate + 39 unreviewed = 102**. `care_09` source fixed20% water-change claim remains separate candidate evidence review rather than silently approved by image audit.
- [x] **P1 COMPLETE historical Care illustration visual audit 102/102 and ONE Antigravity candidate prompt LOCALLY (2026-10-30):** Wave03 inspected 18 original scenes (care13/14/15/22/23/24), all 18 unsafe/outdated captions withheld from English+Chinese 390px pages; Wave04 inspected 21 original scenes (care26/27/28/30/31/32/33), 19 held and **2 safe matching Step3 originals retained (care32 nutrition feeding, care33 optional fry nursery)**. Failure-first original SHA/source and real EN/ZH browser tests RED→PASS. Final 102-step registry: **79 withheld outdated originals / 20 reviewed source-matching retained / 3 care29 new art user aesthetic holds / 0 unreviewed**; 2 separate misleading covers still withdrawn. One ready-to-copy prompt `evaluation/product/ANTIGRAVITY_CARE_IMAGE_REBUILD_ONE_BATCH_PROMPT.md` enumerates 79 step + 2 cover candidate images, exact Chinese captions, immutable originals, 8 style-only reference and 20 proven-retained watercolor art samples, candidate destinations and QA checks. Dossier `evaluation/product/care-illustration-wave03-04-final-audit.v1.md`; full release gate pending. No ChatGPT image generation, GitHub/Production or professional source approval.
- [ ] **P1 Antigravity candidate generation and USER image-style signoff remain OPEN:** 81 planned *new* candidates (79 step + 2 covers), never overwrite original JPGs; user must approve new series visual and content before any UI substitution; care29 existing 3 new candidates still require separate original-style review. 203 action-level professional source signatures remain at 0.
- [x] **P1 `care_17` fry first-food source mismatch and original artwork conflict corrected LOCALLY (2026-10-30):** Chinese/English source imposed universal day-2 feeding, boiled egg-yolk slurry, fixed pipette droplets and two-hour cleanup with unsupported certainty. Merck and Aquarium Co-Op sources distinguish livebearers born free-swimming from egg-layer larvae still relying on a yolk sac, and foods suitable for different mouth sizes. Failure-first source RED→PASS; bilingual 3 steps/condition/avoid and Chinese recovery snapshot, RAG next-action and specific end warning corrected; Chinese Avoid split preserves two distinct actionable constraints, regenerated 203 candidates (0 signed). Real bilingual 390px mobile **6/6 PASS**; old Step1 cooked-yolk image held, correct original Step2 clean-pipette and Step3 gentle-siphon watercolors retained, all three historical SHA256 unchanged. Dossier `evaluation/product/care_17-fry-feeding-original-art-review.v1.md`, centralized 102-item image registry updated.
- [ ] **P1 `care_17` only Step1 authentic original-series picture replacement remains OPEN**, alongside independent qualified Care action source review. Keep original valid Steps2/3, no ad-hoc images in ChatGPT; queue Step1 within the final ONE Antigravity batch prompt after complete art/content audit.
- [x] **P1 `care_19` filter-cleaning follow-up warning corrected LOCALLY (2026-10-30):** Both locales now use the canonical filter restart/flow/aeration check and conditional ammonia/nitrite follow-up rather than a generic illness warning. A failure-first real mobile browser check was RED in English, then PASS 2/2 on an isolated current-source Vite server. No Care source/evidence changes or medical-review promotion; Production untouched.
- [x] **P1 `care_01` conditional new-fish arrival and quarantine source/illustration safety corrected LOCALLY (2026-10-30):** Removed automatic fixed 20–30-minute bag floating and 3-step timed bag-water mixing. Bilingual canonical source, Chinese recovery snapshot, RAG next-action and final warning now distinguish short/long transport, ammonia/CO₂ opening risk, prepared cycled quarantine tank and conditional water adjustment. Original Step 1/2 watercolor fixed-caption drawings withdrawn only from active bilingual UI, original Step 3 net/discard drawing retained with visible quarantine-only qualifier; all historic JPG bytes/SHA preserved. Failure-first source RED→PASS and actual mobile EN+ZH 6/6 PASS; candidate-only evidence 203/0 reviewed. Research and artwork audit: `evaluation/product/care_01-acclimation-original-art-review.v1.md`. No images generated or Production/GitHub change.
- [ ] **P1 `care_01` two exact original-series watercolor replacements plus human source signoff remain OPEN:** queue Step1 quarantine-ready/temperature scene and Step2 conditional short/long transport route in the ONE final Antigravity prompt. Keep correct Step3 original and exact image hash; new images require user visual parity approval.
- [x] **P1 `care_02` plants safety follow-up + legacy illustration conflict corrected LOCALLY (2026-10-30):** Already-correct canonical 3 steps kept unchanged: inspect and rinse → separate observation → pre-plant recheck; only the default 3-day leaf/algae follow-up and generic fish-illness warning needed scope correction to snail/egg hitchhiker observation. Visually reviewed authentic 4 JPGs: valid Step1 original retained; Step2 pink bath 5 minutes and Step3 universal 3-rinse original drawings withheld in EN/ZH stepper; original title `水草消毒`/pink-bath cover withheld via existing category icon placeholder. All 4 hashes preserved. Failure-first source and actual browser RED→PASS, 390px EN/ZH 6/6, 203 candidate-only/0 reviewed. One combined Antigravity artwork batch later, not now. Dossier `evaluation/product/care_02-plant-quarantine-original-art-review.v1.md`.
- [ ] **P1 `care_02` authentic original-style two step images + one cover replacement and human action source review remain OPEN:** Step2 independent container and repeated egg/snail inspections, Step3 final pre-plant recheck and safe discarded quarantine water; cover `水草隔离检查` not chemical pink dip. Original Step1 needs no replacement. Do not count the additional cover among the 102 step-image slots. Final human aesthetic signoff separate.
- [x] **P1 `care_05` winter outage and heater-failure image + follow-up fixed LOCALLY (2026-10-30):** Canonical species-bounded 3 steps were already correct; first divergence was original Step1 hot-water plastic bottle still displayed (with obsolete instruction), cover showed a hand grasping a glowing immersed heater, and generic 24-hour warning overlooked changing temperature/essential aeration. Original Step1 and cover held in actual EN+ZH UI (all source JPG SHA retained), Step2 blanket and Step3 heater-control originals kept with conditional gas-exchange/thermometer/power-safety captions; specific fish-temperature, equipment and breathing recheck now replaces generic warning. Source and 390px browser failures RED→PASS, 6/6 bilingual; action evidence remains 0/203 reviewed. Dossier `evaluation/product/care_05-outage-original-art-review.v1.md`; no image generated, no GitHub/Production.
- [ ] **P1 `care_05` original-series Step1 + one additional cover redraw and action evidence approval remain OPEN:** Step1 must show thermometer and check stopped heating/filtration/aeration; cover must not show hand holding powered immersed heater. Existing Step2/3 retained with visible conditions. Cover is outside the 102 step positions. Deliver only in final unified Antigravity prompt and require user style signoff.
- [x] **P1 `care_18` aggressive fish fighting conditional source + original-art mismatch corrected LOCALLY (2026-10-30):** Previously canonical Guide universally prescribed tiny floating nursery box + high-protein feed, total hardscape rearrangement with guaranteed territorial reset, and fixed 2–3 ceramic caves. Merck/RSPCA and current Compatibility authority distinguish persistent attacks, species/social/size/space needs, suitable physical separation and conditional visual barriers. Corrected bilingual source + Chinese fallback, RAG next-step and source-guarded final warning. Actual inspected legacy Step1 small-box and Step2 all-decor-move watercolor captions conflict; held in EN/ZH UI preserving original hashes. Original Step3 safe caves/plants retained only with compatibility and persistent-biting caveat; intact divider cover retained. Failure-first source/browser RED→PASS, 390px EN/ZH 6/6; 203 action citations remain candidate-only/0 reviewed. Dossier `evaluation/product/care_18-fighting-original-art-review.v1.md`. No generated images or GitHub/Production change.
- [ ] **P1 `care_18` two exact-series step replacements and human action source signoff remain OPEN:** Step1 safety-rated divider/appropriate isolation and injury check; Step2 species compatibility/space/attack-cause check, no all-decor reset. Existing Step3 watercolor and divider cover need no automatic redraw. All replacements go into exactly ONE eventual Antigravity prompt after all source/photo audits.
- [x] **P1 `care_20` holiday preparation source/image/warning corrected LOCALLY (2026-10-30):** Old canonical Guide demanded fixed 1/3 water change, universal 7–10 day adult fasting and 5h lighting. Revised bilingual source/Chinese snapshot/RAG and follow-up: normal measured maintenance, fish-specific tested feeder or caregiver, power/filter/oxygenation/timer and outage plan. Original Step1 1/3 and Step3 5h art held on EN/ZH pages; Step2 no-block watercolor and timer cover kept. Source-specific warning now escalates equipment failures; `inferAvoidReason` no longer inserts fish-transport-bag pollution rationale into holiday advice. Failure-first source/real mobile browser RED→PASS, EN/ZH 6/6. Semicolon-induced candidate count 204 fixed to original **203, 0 human-reviewed**. Dossier `evaluation/product/care_20-vacation-original-art-review.v1.md`; no images, GitHub or Production.
- [ ] **P1 `care_20` exact-original-style replacements for Steps 1 and 3 plus professional source signoff remain OPEN:** New Step1 check water quality, filtration and routine maintenance, no fixed 1/3. New Step3 timer, caregiver/power emergency plan, no fixed 5h. Keep original Step2 and cover; one final Antigravity prompt only after full visual audit.
- [x] **P1 all 34 Guide final warning scopes now CLOSED LOCALLY at real-browser engineering gate (2026-10-30):** 34 current Guide IDs / **34 focused bilingual PASS / 0 generic open / 0 unmeasured** after care_34; baseline 44-route observations preserved and no generic warning automatically declared clinical harm. This closes warning UI triage only, not expert action-source review (**0/203**), 0 original step images unaudited; 79 new step candidates + 2 covers and care29 style signoff, or GitHub/Production.
- [x] **Full web asset build disk blocker closed locally (2026-10-29):** previous `ENOSPC` on static QA image copy was reproduced from disk almost full. Removed four *clean historical* old-Aqua worktrees across two cleanup rounds using normal Git operation; retained all source branches/commits and archived ignored human-made artifacts. Kept SEO preview worktree and three local modified files, backed up patch/exact copies and left sensitive .env.local/.vercel unchanged; deleted only its three ignored regenerable dirs `node_modules`, `dist`, `build` (~1033 MiB). Storage now approximately 12 GiB available after rebuild. **`npm run build:web` PASS exit 0 including public static assets**, separate from historical bundle-only smoke. This is local build acceptance only, **not** permission to deploy or evidence that Care content is human-reviewed. Recovery record: `~/Documents/New project/.worktree-safety-archive/2026-10-29/WORKTREE_RECOVERY.md`.
- [x] **P0 localized Care treatment execution bypass fixed locally (2026-10-29):** English `care_10` temperature/salinity steps falsely offered `Done · Next`; Chinese correctly required source review. The UI passed translated action text into Chinese-only execution classifier. Fix uses the same canonical Care action evidence and source IDs in all locales; exact Guide step order unchanged. Failure-first mobile test RED→PASS **2/2**, neither locale marks unreviewed treatment complete. No actual reviewer signoff, source or canonical content change.
- [x] **P1 English high-risk symptom warnings for care_09/care_10 fixed locally (2026-10-29):** actual English severe gasping and Ich step-4 notices lost urgent aeration / diagnostic uncertainty because Chinese symptom regex could not match English localized text. Targeted projection uses already-authored English Guide passages for these two cases, not generic medical translation. Failure-first English+Chinese browser RED→PASS **4/4**, generic English cases remain PASS. Other English symptom warning paths remain to audit; `care_26` was corrected separately, no global correctness claim.
- [x] **English generic Care warning leakage repaired locally (2026-10-29):** real mobile English `care_02` and `care_10` displayed Chinese `状态突然变差` under English heading; `care_19` did not. The previous English fallback was wrongly restricted to `care_19`. Failure-first actual-browser case RED→PASS across 3 Guides; the same safe generic English warning now applies to default branches only, with symptom-specific preset warnings unchanged. Bilingual filter gate and 34 Guide/102 images remain PASS. The other English symptom-warning preset paths are not declared fully localized; they require separate evidence and review.
- [x] **P2 filter Care English warning subline localization closed locally (2026-10-28):** real mobile step 4/4 English label was followed by Chinese `状态突然变差` because `getDefaultWarningSigns` returned its Chinese generic fallback. Failure-first existing browser gate RED; added only the English `care_19` default warning wording, conditional measurement language, no layout/canonical Care changes. Bilingual browser gate PASS 2/2 with no Chinese glyphs in English warning and Chinese guide unchanged; canonical 34 Guides/102 images PASS and TypeScript PASS. Do **not** infer all other English warning templates have been audited; future independent mixed-language cases require their own evidence and scope.
- [x] **Git runtime Compatibility snapshot drift closed locally (2026-10-28):** previously untested Oct-15 generated snapshot had 109 profiles against 132 reviewed local profiles (23 missing, 32 changed, 0 removed), with unchanged 21 pair rules. Existing local sync generated a new 132/21 snapshot without changing canonical rules. `test:git-runtime-authority` failed first on old counts, then old legacy `water_stability` fixture, both resolved by refreshing projection and testing current `care_19`. Added exact content equality and included test in backend release gate. Real local browser confirms `reviewed-git` 132/21; focused tests PASS, full post-change backend gate **PASS** (exit code 0, `BACKEND_RELEASE_GATE=PASS`).
- [x] **Local content-bootstrap HTTP 503 accepted as offline fallback (2026-10-28):** live Playwright confirmed the local Business DB is unconfigured but users retain 486 species and 34 Care Guides via `static-fallback`, filter-care detail renders without JS errors. Added zh-CN/en 503 regression to `test:git-runtime-authority`; no synthetic cloud authority, no Production config changes.

**V0 local result:** retrieval units preserve the smallest auditable authority boundary; ambiguous prompts clarify before any external retrieval; Compatibility retrieval remains explanation-only; `review_required` cannot become executable through similarity. The original 25-case contract/baseline, expanded 48-case stress suite, 25-case Answer Mode Runtime eval, 10-case External Evidence Runtime contract, 6-case real-network smoke, user-facing answer/API regressions and Knowledge Gap runtime/DB contracts all PASS locally. The existing Search page exposes an explicit `Ask Aqua` action backed by the server-owned route/generator; browser free-form whole-catalog prompting is no longer the Q&A path. Knowledge misses can now enter a deterministic, service-role-only review queue without auto-writing canonical Knowledge. Evidence supports **deterministic lexical Top-K + bounded rerank + deterministic answer-mode state machine + locally governed real-network evidence retrieval + bounded grounded synthesis + audited gap capture**. Semantic query expansion remains rejected; true embedding retrieval remains untested. P1.3h's remaining authorization-gated work includes Production migration/enablement and post-activation smoke; the 2026-10-28 local temperature claim-regression is closed for scoped numeric/midpoint cases, and the filter-cleaning fallback repair restores current Golden quality to 10/10; generalized claim-to-source attribution/semantic entailment remains unverified.

**Implementation rule:** do not begin by embedding whole documents indiscriminately. Preserve existing structure and metadata, establish a deterministic keyword/filter baseline against the eval set, then compare semantic/hybrid/reranked retrieval before selecting or expanding infrastructure.

**Promotion gate:** keep all P1.3h implementation local until focused regression + affected build/type checks + `git diff --check` + relevant product acceptance pass. Only then may the change be considered for GitHub promotion, and commit/push still requires explicit user authorization.

### P1.4 Species-page source completeness — PASS / TRUE UNCOVERED = 0

Do not equate “no promoted Knowledge source” with “unresearched.” Species Detail now distinguishes and displays:

- [x] confirmed reviewed Knowledge sources;
- [x] reviewed feeding sources — **223/223** resolve publicly;
- [x] identity-boundary / evidence-ceiling sources — explain why exact-object claims remain withheld;
- [x] Compatibility domain-boundary sources — **18 coral + 5 invertebrate** objects recovered without new research;
- [x] Phase2 `reviewed_unknown` sources — **66 plant + 2 fish** objects recovered without promoting unsupported husbandry claims;
- [x] **11/11 hardscape/substrate objects** have reviewed provenance using **9 reusable source families**;
- [x] hardscape provenance is scoped as exact trade material / material class / product family / layout concept and cannot create biological husbandry or Compatibility facts;
- [x] source-completeness regression is included in Backend Core Gate;
- [x] final page-visible reviewed source/evidence/provenance uncovered scope = **0**.

Do not reopen fish / plant / coral / invertebrate mass research solely to raise a promoted-Knowledge count. Boundary/reviewed-unknown citations are evidence of reviewed uncertainty, not positive husbandry authority. Hardscape provenance proves non-biological material/product/layout identity and aquarium usage only. Google/search-result URLs must never become evidence authority.

#### P1.4b Species authority / provenance synchronization — PASS

A species-focused regression audit found that reviewed authority had advanced beyond two legacy tests and beyond part of the `knowledgeSources` registry. The First Divergence was synchronization/governance, not missing biology.

- [x] `sp_0411` Karbi Anglong remains a reviewed `Channa stewartii` geographic variant; the stale life-type test no longer requires the historical unresolved identity boundary that Phase2-07 explicitly superseded;
- [x] `sp_0221` Fire Red Agassizii now has its Wave25 exact-object reviewed environment/space/social fields protected in the core Knowledge test: freshwater, 22–29°C, pH 5–7, adult max 7.5 cm, 54 L / 60 cm, variable social mode, reviewed territorial/predation boundaries without fabricated severity;
- [x] `sp_0407` Blood Red A arowana likewise protects Wave22 exact-object reviewed authority: freshwater, 22–28°C, pH 5–8, adult max 90 cm, 200 cm minimum tank length, variable social mode; territorial/predation tags remain descriptive rather than converted into invented severity;
- [x] Phase2 variant evidence source families 17–20 are registered in `knowledgeSources`. The audit moved from **21 unresolved source IDs / 40 active reviewed references** across **9 catalog objects** to **0 unresolved reviewed Species Knowledge source references**;
- [x] repeated direct-reviewed Knowledge resolution is tested by semantic/source equality rather than JavaScript object identity, preserving the exact-object-before-base authority contract without coupling the test to projection object allocation;
- [x] `Catalog Life-Type Consistency` and `Species Knowledge Core Contract` are now mandatory Backend Core gates, closing the path that allowed these stale expectations to drift outside the canonical release gate;
- [x] catalog life-type consistency passes **486 objects / 0 mismatches**; Species Knowledge core, CatalogFieldReview projection, source completeness, `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`** all pass.

No identity was auto-promoted, no unsupported husbandry field was filled, and the seven morphology-sensitive goldfish space holds remain intentionally unknown.

#### P1.4c Species data-quality dual-layer audit — PASS

The legacy `audit:species-data-quality` was itself a First Divergence: it classified current species quality only from raw `fishData` fields (`scientificName`, `waterType`, text temperature/pH and legacy `feedingProfile`). That made historical cleanup debt look like active product debt and also missed active identity boundaries when the raw scientific name happened to look syntactically complete.

- [x] audit output is now explicitly split into `rawLegacy` and `effectiveAuthority`; raw data remains visible for cleanup but is not allowed to define current reviewed product authority;
- [x] the raw baseline remains observable: **232 TEMPLATE_DERIVED**, **207 PARTIAL**, **47 AMBIGUOUS**, **484** rows without explicit raw `waterType`, **274** Google-search metadata records of which **226** were historically marked reviewed;
- [x] effective authority is computed from active identity boundaries, reviewed canonical identity, approved `CatalogFieldReview`, reviewed Species Knowledge and page-visible provenance. Current reviewed field counts are **227 water / 170 temperature / 161 pH**, with **11 hardscape rows explicitly not-applicable** for environment fields;
- [x] the audit proves **13/47 raw placeholder identities** are already superseded by reviewed identity authority instead of falsely re-opening them, while **76 raw identities that look syntactically valid still map to an active identity boundary** and therefore remain fail-closed;
- [x] **225** objects with missing raw `waterType` already have reviewed effective water authority, preventing false mass-backfill work;
- [x] effective public provenance is **486/486** and effective Google search-result authority is **0**;
- [x] the new audit exposed a further real source-registry drift: **19 source IDs actually emitted by reviewed Species Knowledge/Feeding** were absent from `knowledgeSources`. The existing reviewed identity-correction source families Phase2-02/03/06/08 and Waves21/23/24/26/27/28 are now registered; runtime emitted source IDs are **494 total / 0 unresolved**;
- [x] `test:species-data-quality-audit` is now mandatory in Backend Core and protects the raw/effective distinction, `sp_0143` reviewed-placeholder supersession, `sp_0230` active-boundary detection, runtime source resolution and the no-Google-effective-authority rule;
- [x] Species Knowledge, source completeness, catalog life-type consistency, `build:web`, Git Diff Check and fresh **`BACKEND_CORE_RELEASE_GATE=PASS`** all remain green.

This audit changes governance and provenance resolution only. It does not promote a new identity, invent a husbandry field, reopen P0.2, or fill the seven goldfish morphology-sensitive space holds.

#### P1.4d Species activity-zone field fidelity — SCOPED CORRECTION PASS / SOURCE-GATED

- [x] Display reads a reviewed field value, can fall back from a reviewed Space block with no zone to a separately reviewed Social value, and hides the water-column diagram when no reviewed zone exists.
- [x] Corrected exact `sp_0052` `Gastrodermus hastatus` from unsupported `bottom` / `bottom_dwelling` to sourced midwater shoaling across Species Knowledge and Compatibility, without changing independent shoaling, fry-predation, water, or size rules.
- [x] Initial catalog audit was 54/486 (31 fish / 23 non-fish); a later field-specific audit reclassified **3 unsupported fish zone claims** as unknown. **Current displayable: 51/486**, comprising **28/308 fish** and **23 non-fish**. A reviewed *block* is not itself proof of an independently supported zone field.
- [ ] Additional fish water-column facts require exact-object, field-specific husbandry/observation evidence; `demersal`/`benthopelagic`, feeding ecology, common names, taxonomy, and competitor habitat descriptions are not enough for automatic `bottom`/`middle`/`upper` promotion. Unreviewed/missing fields remain unknown; they do not become hard Compatibility blockers.
- [x] Revoked unsupported principal-zone claims for `sp_0019` (adult-length-only evidence), `sp_0026` (demersal ecology only), and `sp_0047` (demersal/bottom-feeding only), while retaining those records' other reviewed facts; no Compatibility verdict rules modified. Reviewed-unknown confidence or a source-less reviewed block cannot render a water-column label. The focused regression is wired into Backend Core.
- Remaining **280 fish without a sufficiently supported displayable principal zone** form a source-gated completeness opportunity, not 280 machine-actionable mandatory research tasks or a backend release failure. Do not bulk-fill from a template. The other 28 displayed fish are source-registered but may still require deeper independent claim-level source audit.
- [x] Field-specific source repair for `sp_0439` tiger barb: current `middle` is now backed by a registered exact-species husbandry source that explicitly states `Swimming Level: Middle water column`; the original Seriously Fish citation is retained for independent shoaling/size facts. Regression verifies both Space and Social citations resolve and zone is unchanged.
- [x] Guard against citation cross-contamination: new `swimmingZoneEvidence` lives at the actual water-layer field, leaving other Social/Space `evidence.sourceIds` and eight Compatibility Core Field Coverage facts unchanged. UI source lists include the scoped source; independent zone regression asserts it is never projected to adult size, tank capacity, predation, territory or other unrelated Compatibility fields. Derived coverage snapshots regenerated and focused gate PASS.
- [ ] `sp_0133` red rainbowfish: exact-species my-fish.org (`https://my-fish.org/my-fishothek/glossolepis-incisa-lachsroter-regenbogenfisch/`, 2026-08-09 update) describes *middle-to-upper* activity. Single-value `middle` is a lossy projection. A future explicitly scoped multi-layer rendering/schema decision should preserve the range; do not auto-map to `all` (which would incorrectly include bottom) or silently change frozen UI.

### P1.4a My Aquarium canonical Compatibility authority — PASS

The My Aquarium acceptance audit found one real authority fork after reminder/state-transition coverage was proven already healthy. The homepage `getTankRiskItems()` still generated Compatibility-style danger/warning cards from legacy `temperament`, `size`, category-name water type, free-form `tankSize` and local bioload heuristics. `blockingCompatibilityRisk` then promoted those cards directly into Today Action, so My Aquarium could disagree with canonical Compatibility.

- [x] My Aquarium now derives current-tank Compatibility through existing `deriveCurrentTankState()` / canonical `evaluateCompatibilityDecision()` authority;
- [x] a dedicated projection maps canonical blocking/warning/missing rules to the existing risk-card shape and reuses `buildBeginnerCompatibilityAction(..., 'current_tank')` for next action / recheck / stop semantics;
- [x] only canonical `not_recommended` produces danger-level Compatibility risk for the Today Action blocker; `caution` remains warning, `insufficient_data` remains information-required, and `compatible` produces no fabricated risk card;
- [x] regression mutates legacy `temperament`, `size`, `category` and `tankSize` fields to misleading values and proves the My Aquarium verdict/rules remain canonical;
- [x] P0 Tank Evidence Adapter remains green; `build:web`, Git Diff Check and fresh `BACKEND_CORE_RELEASE_GATE=PASS` all pass;
- [x] `My Aquarium Canonical Compatibility` is now part of Backend Core Gate.

This closes the acceptance clause “Compatibility actions use the same canonical decision authority” without changing UI layout or Compatibility policy. The old heuristic builder is non-authoritative and no longer feeds risk cards, conflicts or Today Action.

### P1.5 Collection usefulness — PASS

My Collection now satisfies the durable archive contract without duplicating My Aquarium:

- [x] repository-backed species history / keeping cohorts;
- [x] meaningful milestones derived from real aquarium, diagnosis, wishlist, Care and memorial history;
- [x] repository-backed saved Care guides;
- [x] repository-backed wishlist;
- [x] repository-backed memorial/history;
- [x] cloud mode uses one repository-aware Collection overview for all five areas — no local snapshot leakage into cloud memorials or achievements;
- [x] local mode retains the established local repository semantics;
- [x] archive-first real browser E2E verifies species footprint, four content shelves, deep links, mobile layout and no duplicate My Aquarium dashboard/navigation;
- [x] Collection Overview Repository Boundary is included in Backend Core Gate.

The fixed root cause was data-source divergence, not missing Collection features. Do not reopen broad Collection UI redesign without a new observed user problem / First Divergence.

### P1.6 Vision benchmark — PAUSED / FROZEN BY CURRENT PRIORITY

2026-10-25 prioritization: do not advance Vision/image recognition or UI implementation/polish until the remaining non-UI functions are closed. The preparation state below is retained as evidence, not as active work.

Infrastructure / data-preparation work is complete enough to prevent fake quality claims:

- [x] benchmark contract requires **50–100** approved real-photo cases before scoring;
- [x] required scene classes are explicit: clear single subject, blurry mobile, multiple animals, juvenile, visually similar species, poor angle, impossible/insufficient, wrong category;
- [x] every remote sample requires source page + license + attribution; generated/catalog cutouts cannot count as independent real-photo cases;
- [x] runner calls the real `/ai/species-recognition` route and computes Top-1, Top-3, refusal/insufficient, false-ID and fallback usage;
- [x] incomplete/draft manifests fail closed and cannot write an accuracy report;
- [x] licensed source-pool currently contains **54 unique real-photo candidates / 54 unique observations / 9 exact Aqua species**; allowed licenses are CC0 / CC BY / CC BY-SA only;
- [x] candidate-pool, benchmark-contract and deterministic review-queue regressions are included in Backend Core Gate;
- [x] an auditable review queue separates machine-verifiable metadata from human visual judgment: current **54/54** candidates pass license/provenance/duplicate/catalog-mapping checks, while **54/54** remain `pending_manual_review`, **approved=0**, and no scene class is inferred automatically;
- [ ] manually review candidate photos for visible subject correctness and scene class; current 54 candidates remain `pending_review`;
- [ ] add/approve enough real negative + stress cases so all eight scene classes are represented in a `ready` 50–100 case manifest;
- [ ] configure a real Vision credential (`VISION_API_KEY` or `GLM_API_KEY`) for the local/business API benchmark environment;
- [ ] run the baseline and record Top-1 / Top-3 / refusal / false-ID / fallback metrics;
- [ ] define release thresholds from that baseline before any prompt/model/provider optimization or broad Vision stability claim.

Current blocker is evidence/credential availability, not provider-fallback code. Do not convert Research Grade labels into automatic benchmark approval, do not use generated/transparent catalog images as independent real-photo evidence, and do not report model accuracy until the ready manifest + real API run exist.

## Non-UI code closure — PASS / L240 predation evidence terminal-unknown

`check:non-ui-code-closure` is the canonical fail-closed classification gate for the current non-UI scope.

- [x] ordinary code-operable debt = **0** across conflict resolution, taxonomy reconciliation, source projection sync, source replacement, identity automation, variant auto-promotion, and targeted-field direct/parent-gap/review-candidate lanes;
- [x] P0.2 historical source review inventory remains **28 rows / 26 effective targets** for traceability: **1 target is reviewed-resolved (L240) + 25 are explicit fail-closed long-term holds**; current unresolved scope is **27 rows / 25 targets** with **0 active launch blockers**;
- [x] variant projection remains **87 rows = 86 identity-first + 1 explicit parent-feeding evidence gap**, with **0** automatic promotion candidates;
- [x] targeted fields remain **7 rows / 7 space slots**, all morphology-sensitive selectively bred goldfish holds, with **0** environment/social targeted slots, **0** direct research slots, **0** parent authority gaps, **0** environment-bridge evidence holds and **0** review candidates;
- [x] reviewed L240 identity's predation gap has **4 registered L240-scoped source reviews and a field-specific `reviewed_unknown / terminal_unknown_hold`**. Contradictory small-fish tankmate cautions do not prove actual fish predation or its absence; preserve that uncertainty, reopen only with direct L240 prey-scope evidence. The prior 103 compatible/caution pair review surfaces are **not** proof of biological safety. Immediate hard-decision research remains **0**, ordinary research completion targets **0**, and the Non-UI code closure gate freshly PASSes;
- [x] Vision + UI remain frozen; Admin/SEO/Publish Center and Production configuration remain explicit-scope gated;
- [x] external analytics/feedback configuration is reported separately and does not turn an evidence-gated long-term hold into an unresolved P0 data blocker.

The previous L240 predation evidence gap is now scoped as a verified **terminal-unknown field**, not a negative or positive predator claim. Current `check:non-ui-code-closure` PASSes (`codeOperableRemaining=0`, `launchClosed=true`, `launchBlockers=[]`) for non-UI code/evidence-queue scope; this does **not** certify L240 as safe with tiny fish or authorize Production. The separate full Backend Release Gate must pass all downstream audit freshness/contract steps before declaring full release acceptance; GitHub/Production/DB remain unchanged.

### Current execution trigger

Do not manufacture new identity research from the 25 remaining long-term holds. Reopen a target only when new qualifying exact-object provenance or an explicit catalog correction satisfies its recorded reopen requirement. Autonomous work may continue only on a new observed acceptance gap, an explicitly unfrozen lane, or separately authorized Production/config work.

### P1.7 Compatibility Decision Coverage & Scalability — PASS

#### P1.7a Decision Coverage — PASS

A durable catalog-wide benchmark now exists: `evaluation/product/compatibility-decision-coverage.v1.json`, generated by `audit:compatibility-decision-coverage` and regression-tested by `test:compatibility-decision-coverage`.

- [x] separate full catalog / identity-ready / decision-ready / strict generic-ready pair surfaces;
- [x] freshwater decision-ready surface: **134 species / 8,911 pairs / 100% direct verdict / 0 insufficient_data**;
- [x] saltwater decision-ready surface: **10 species / 45 pairs / 100% / 0**;
- [x] strict generic-ready surface also produces 0 insufficient pairs;
- [x] full-catalog unknowns remain fail-closed and are not mislabeled as engine failures;
- [x] identity-ready-but-decision-held cohort is explicitly classified: **18 objects**, machine-actionable hard-decision gaps **0**;
- [x] the benchmark is wired into Backend Core + full Backend Release Gate.

Current dirty-worktree full-catalog direct-verdict snapshot is **freshwater 50.23% / saltwater 47.95%**. It is a mutable coverage snapshot, not a quality score or frozen acceptance threshold. Do not relax identity/evidence rules merely to raise it. Identity-ready freshwater is **93.53%**; the remaining **742** unknown pairs come from explicit evidence ceilings rather than evaluator divergence.

#### P1.7b New-species onboarding scalability — PASS

The existing synthetic/in-memory onboarding contract plus fresh canonical regression proves a newly introduced reviewed fish can join Compatibility without a manually authored pair package:

- [x] reviewed identity + minimum decision authority (`water / temperature / adult_size`) yields a direct deterministic verdict against existing decision-ready species;
- [x] strict 8/8 reviewed authority satisfies generic onboarding without Pair Rules;
- [x] missing decision-critical authority fails closed with a precise missing-fact/evidence gate;
- [x] the synthetic onboarding cases do not mutate the canonical catalog or Production data;
- [x] taxonomy/default inheritance remains distinguishable from object-specific authority and variant inheritance was not broadened.

The real First Divergence was stale test fixtures: several legacy tests still treated raw synthetic objects or catalog IDs whose current identity status had become `unreviewed_new_object` as decision-ready. Those tests were reconciled to current Authority with real reviewed fixtures or explicit fail-closed expectations. Current `test:compatibility`, Domain Compatibility, generic onboarding, regression, release badcases, real-user pressure **30/30**, Decision Coverage, TypeScript and **`BACKEND_CORE_RELEASE_GATE=PASS`** all pass. No business verdict logic, catalog authority, Production state, UI or Vision changed.

#### P1.7c Minimal ordinary-input coverage — PASS

The catalog-wide Decision Coverage benchmark now re-runs the canonical decision-ready and strict generic-ready same-water pair surfaces with only tank dimensions supplied. Water type, exact temperature, pH, hardness and equipment are deliberately unreported.

- [x] freshwater decision-ready: **8,911 pairs / 100% direct verdict / 0 insufficient_data**;
- [x] saltwater decision-ready: **45 / 100% / 0**;
- [x] strict generic-ready remains 100% direct-verdict under the same minimal input;
- [x] omitted optional context may remain informational/cautionary but cannot become a fabricated missing-data blocker;
- [x] the regression is part of the existing Decision Coverage test already executed by Backend Core + full Backend Release Gate.

The proven First Divergence was validation coverage, not engine behavior: real-user pressure already had selected minimal-input cases, but the catalog-wide benchmark only exercised a fully specified tank. No Compatibility rule, authority fact, catalog row, Production state, UI or Vision changed.

#### P1.7d Multispecies aggregation determinism — PASS

A catalog-derived three-species regression now protects whole-tank aggregation rather than relying only on hand-picked multi-species cases.

- [x] freshwater: **134 deterministic three-species cohorts** pass;
- [x] saltwater: **120/120 exhaustive three-species cohorts** pass;
- [x] all three unordered pairs are evaluated, including candidate↔candidate;
- [x] whole-tank status never softens a stronger pair conflict;
- [x] reordering identical livestock preserves the semantic decision, machine-readable resolution targets and action sequence;
- [x] canonical Domain hard blockers cannot promote unrelated legacy soft risks into blocking rules; exact reviewed soft thresholds remain warning/deferred evidence;
- [x] the regression is wired into Backend Core.
- [x] fresh `BACKEND_CORE_RELEASE_GATE=PASS` executes the new regression with API typecheck, Documentation Authority and Git Diff Check green.

The proven First Divergence was in canonical adaptation, not pair evaluation: before the fix, **10/253** tested triples had identical verdict/pair semantics but different action-plan targets after item reordering because a Domain hard verdict admitted unrelated legacy hard heuristics. Legacy hard detail is now retained only when it supports the same canonical hard-risk semantic or an explicit reviewed pair/stage bridge. No catalog authority, biological threshold, Production state, UI or Vision changed.

## P2 — later / non-core

Current closure audit may inspect non-UI items below, but production configuration, external credentials, reviewed human content, Admin/SEO scope and any deployment/migration still require their existing authorization/evidence gates. UI/performance work remains frozen by current priority.

- bundle size and low-end 3D performance;
- [CONFIG-GATED] Production PostHog: readiness contract PASS, default US ingestion host is valid, but current environment is `NOT_CONFIGURED` because `VITE_POSTHOG_KEY` is absent. No code repair is indicated; Production configuration requires explicit authorization.
- [CODE PASS / CONFIG-GATED] feedback-email delivery: Resend delivery contract, HTML escaping, idempotency, failure fallback and bounded rate limiting PASS and are in Backend Core. Current environment has no `RESEND_API_KEY`, `FEEDBACK_EMAIL_TO` or `FEEDBACK_EMAIL_FROM`; real delivery remains intentionally not configured.
- [MANUAL CONTENT GATE] reviewed English species/care translations: current species/care authority schemas do not contain separate reviewed English body fields. UI i18n does not authorize biological/content translation. Do not mass-machine-translate and label it reviewed.
- broader UI polish after core interaction contracts are stable;
- deeper admin/SEO workflow work unless explicitly reprioritized.

## Explicit non-backlog

Do **not** reopen these as mass work:

- 68 terminal identity/evidence holds without materially new evidence;
- 484 legacy explicit `fishData.waterType` projection gaps when reviewed runtime authority is already correct;
- manual precomputation of every species pair;
- broad speculative species expansion merely to reduce an “unknown count”.
