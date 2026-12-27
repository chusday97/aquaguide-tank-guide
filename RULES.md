# Aqua Project Rules
## 2026-11-30 · 专业来源引用 ≠ 内容复制授权 ≠ 科学/入缸许可
- **可查阅与直接引用（Reference only）：** 在网站条款允许合法访问的前提下，按精确物种、字段、情境查阅专业站点、交叉核实独立事实，并在用户回答中把**原网页链接直接放在对应主张后**。不必先取得整站数据库的批量复制授权；单独链接不代表该主张经Aqua科学审批。不能大量复制受保护全文、图片、网页表格，或绕过站点抓取限制。
- **正式结构化数据复用（Field import）：** 只有准备将第三方受保护数据表、较长原文或其可受保护的编排复制、再分发到Aqua正式数据库时，才逐记录核对对应使用权；可独立核实的事实应由Aqua自行表述并附来源，但也要遵守网站实际访问和数据使用条款。NC来源隔离于非商业研发，不能因标注出处而直接在商业正式库复用。
- **混养科学和实际入缸（Reviewer / Field Authority）：** 来源引用和机器可读证据是研究与解释，不会自动成为审核通过的温度、pH、最低群体数、捕食/领地风险或正向PairRule。实际影响混养安全与入缸的字段仍须原独立Reviewer和Field Authority，不能靠模型推断或引用网站的泛化推荐替代。原M2 60鱼/26字段批次保留，不建第二套审批或来源展示卡片。


## 2026-11-30 · 混养四档状态的初筛／入缸证据边界
- `species_only` 允许根据目录基础四维和已审核显性风险输出物种比较，不要求每对都先有直接正向论文；**但关键科学/身份字段未审的无风险表面数据只能形成谨慎＋审核说明，不能制造绿色安全承诺**。淡海水/捕食等明确硬冲突维持不推荐；pH仅边界相接维持谨慎而非人为合并。只有基础资料实际缺损时可保留资料不足，但身份冲突/未知高风险仍应披露。
- `scope=tank` 的实际入缸许可仍按原正向证据、生命阶段、目标鱼缸条件和Field Authority执行，`species_only` 绿色或替代推荐不能传递为`allow`。样本验收必须单列4个指定组合与配对总分布；不使用人工硬编码状态或模型补足科学证据。


## 2026-11-29 · M2 60种重点鱼唯一新增工作范围（正式替代旧308新增任务默认）
- 新增字段检索/批量Reviewer/Field Authority工作只从`AQUA_M2_FOCUS_60_IDS`获取对象；不得在旧全308报告中看到空缺就自动重启余248种任务。`npm run -s research:compatibility:m2-active`生成60/248映射、45/15建档分层与26/69专业字段分流；旧全308与原95数据保持不变仅作对照，不建第二套字段审核器。
- 前台混养候选搜索/推荐/种草导入先限定60种；既有鱼缸中非60物种、图鉴页面、历史/收藏、原来合法直达路径保留，新的搜索限定不改变原已批准字段、历史PairRule或加鱼安全检查。每条选中物种继续用原领域规则判`compatible/caution/not_recommended/insufficient_data`；不能因为名单成员就自动绿灯或把已审核心视为直接配对证据。
- 选取60个**不同双名学名**，商业品系只作为一种生物学物种的唯一代表；额外品系不得自动继承许可。水体类型不兼容仍拒绝，5海水种不与淡水种自动匹配。当前Aqua无商业目的，可使用符合CC BY-NC范围的资料进入非商用隔离待审，但科学/图片/第三方网页抓取与未来商用签核独立。
- 阶段验收：60不重复、248未删、45已具备普通建档、15优先待证、26/69直接缺口分层；1280/390真实网页限定新增搜索、保存用户旧鱼缸不变；Reviewer新增批准数及真实两/三鱼结果另行验收。严格禁止一次性批量批准、强制降低来源要求、未经授权的Production与付费推理。

## 2026-11-28 · M2唯一执行形态：308鱼字段批次差分（取代逐鱼默认推进）
- 一次运行`npm run -s research:compatibility:m2-full-catalog`读取**现有**8字段`FieldCoverage`、308鱼目录、95直接缺口及现有10来源注册表；检查本地源SHA，来源未核实、FishBase CC BY-NC、商业权属未明或证据不支持家庭养护时只保留HOLD。使用原`CatalogFieldReviews`/Field Authority，不创建新Reviewer队列、无自动科学批准/PairRule/入缸/云写。
- 原正式管理页一处切换95全部、61无Review、25原unknown、9draft及优先20；显示的是原Reviewer字段和法律/科学待审状态，不能将只读展示等同于独立科学和记录级授权签核。默认批次成功指标优先`新正式批准字段及实际用户判断改善`，并区分728身份/领域、370品系、95直接科学，不得反复为同1个来源/鱼重新建任务。批量生成只在已有证据净增可用时交给原Reviewer，异常条目才单独复查。数据源快照与runtime有SHA漂移或字段新批准时，禁止沿用旧审批投影，必须重算当前批次。

## 2026-11-28 · M2开放商用来源优先；批量授权申请不再作为阻断
- 不申请Seriously Fish等专有物种数据库的批量商业授权，不采购也不等待谈判；其有限制原文仅可独立阅读核对。正式候选来源限**明确覆盖被采用数据字段的CC0/CC BY等允许商用的自有数据**，逐字段标示作者/许可/版本/出处/适用场景，任何混合来源或第三方照片单独核权；对上游NC/非授权转载不能仅凭聚合站的CC BY声明自动商用。无原始页面SHA/独立科学证据时只能留draft。
- 批量净增只计原308鱼真实95缺口中精确学名及原catalogKey未审核槽；重复已审字段、同属/品系推断、编辑建议冒充实验硬阈值、未核条件的跨物种正向PairRule一律不得晋级。原Reviewer与Field Authority是唯一决策出口；网页先保持此前已验收的候选保存及危险入缸拒绝。


## 2026-11-23 · M2 批量来源优先与真实净增门禁
- 只使用已有唯一308鱼catalog与95直接缺口清单，结构化CSV/JSON/API先核完整原始文件SHA、许可证据、精确学名与唯一目录ID；同学名多目录、俗名猜测、品系继承全部独立HOLD。
- 新数据要逐项验证其能否填补具体**未审**专业字段，之前已审或来源重复的值不得因行数增加重新上传Supabase；候选的新净增数0时不上传。可商用许可与科学适用独立：CC0/CC BY符合条件才作为长期商用来源，CC BY-NC、NC-ND或禁止批量复用内容保留合法界限内待审或拒绝，不因为网页能下载就获得版权授权。
- 自动预审核只负责单位/范围/来源SHA/精确身份/语义分层及原事实与当前审核状态比对：pH/温度等范围可批量来源预审但不得自动用作绝对容忍度；群居、领地、捕食、最低缸体、正向PairRule和生命阶段必须经过独立事实及原Field Authority，不能放宽标准来获得批准。
- 唯一批处理入口`npm run -s research:compatibility:m2-commercial-bulk-net-gain`与`npm run -s test:compatibility:m2-commercial-bulk-net-gain`，回归并入原`npm run -s test:compatibility`。入库及网页新增产品验收必须分别具有真实SQL写后读回和同一新增已审字段改变用户两/三鱼判断的证据，报告PASS不是产品PASS。

## 2026-11-23 · 双轨数据许可与四类来源处置（Aqua M2）
- 长期正式底座优先CC0/CC BY等允许商业复用且来源/字段/版本/署名已核的结构化数据；CC BY-NC只在符合非商业条件时进入可隔离、可替换、来源可追溯的阶段层，未来商业化前逐条替换或额外申请许可。CC BY-SA、聚合数据及第三方嵌入内容另核具体义务。
- 字段级分轨：①已核开放许可→候选结构化入库并保留出处，但科学授权另审；②需要商业/批量书面许可→优先找合法替代，无法替代再申请；③图片逐项独立核权，数据许可不继承到图片；④科学依据、对象/生命阶段、推荐与硬阈值语义不足→科学HOLD，不能伪装为版权HOLD。
- 每条记录独立存储source URL/DOI、数据版本、源文件SHA、授权条款/时间、具体字段、原始单位与语义、署名/回链、非商业限定、科学Reviewer状态及可商用放行状态；混合来源逐源判权，不得因一个来源是CC BY就给整条多源字段签发商业许可。现有科学Reviewed不等于当前版权签核。
- 任何自动许可分类均是初筛而非法律/科学审批；禁止自动把源内容提升到SpeciesKnowledge/PairRule或批准图片。回归入口 `python3 scripts/test-aqua-m2-field-license-audit-20261123.py`，证据为同名字段CSV与JSON。
## 2026-11-21 · 已审核原文的限定条件不得在下一执行阶段丢失
- 消费已核 FishBase FoodItems 时，先用`SpecCode+FoodsRefNo+autoctr`及源SHA回接现有原文Reviewer记录，再判定科学主张。若原审限定某鱼卵、鳞片只是胃内容物且可能来自护卵行为，后段不能把食物标签自动升格为主动捕食事实；不能凭“食物记录没列鱼”推安全许可。
- GH书目/同数值重复是来源粒度缺陷线索（本轮9条同Ref30491、同GH5–19），须由原书具体物种与长期适用性审核解释，不自动做硬性`gh_range_conflict`。字段原文缺乏硬限支持则保留HOLD；有科学来源证据的研究观察不等于独立产品Reviewer通过。违反检查：B1B2源证SHA复用回归+正式混养正向门禁测试。

## 2026-11-21 · 原始摄食类别不得扩大为跨物种捕食风险
- FishBase FoodItems若仅为plants/detritus，需转营养候选，不得填入鱼鱼捕食风险；invertebrate/unspecified prey只能作为有限食性观察。**fish eggs或fish scales被检出于胃内容物并不等于主动捕食**，尤其当已核原文提出护卵行为等其他解释时，必须保留“观察事实/作者推测/未证明捕食”的独立关系，不能以阶段标签自动生成繁殖期捕食风险。PreySpecCode缺值不代表安全混养。
- FishBase原始物种页面如现名与Aqua目录学名不同，必须用同一SpecCode的FishBase Nomenclature原文验证旧名synonym和新名accepted，并保留URL/SHA和目录原ID；不因属名更新重写用户数据。15个GH数据有publisher页和dHRef，若原版具体书页、GH适用阶段、推荐范围与硬安全界限未经独立field Reviewer审批，仍不得触发新的gh_range_conflict阈值。B1/B2测试验证上述来源作用域及Reviewer全待审。

## 2026-11-21 · 批量数据源差分禁止自动科学事实晋升
- 308鱼当前字段审计只可引用已核身份的本地专业数据快照及合法使用范围；每个未就绪字段记录物种ID、原始sourceCode、源字段及RefNo、版本和许可。FishBase环境区间不得直接作为长年养护硬性阈值；FoodItems/TroPHish只证明具体摄食样本范围、对方生命阶段和来源，PreySpecCode缺失时尤其不能推断两种特定鱼可混养或某对象安全。
- 任何 FishBase `SpecCode` 对应2个Aqua图鉴ID必须先身份审查，不自动去重/合并用户鱼缸或强制继承；GBIF学名认可不是养护正向证据。源许可FishBase仅非商业署名/回链，不授予商用；未核权属/未处理的Ecomatrix/USGS不得被统计为“字段已补齐”。原有50项定点研究队列不得由新25项覆盖。
- 违例门禁：`npm run -s test:compatibility-source-diff-308`需验证308鱼、2772槽、来源许可与SHA、完整不变的Reviewed基线、6组重复、27项线索/25待审/2身份HOLD、字段晋升0、PairRule许可0、Production写入0。任何事实获批准仍须独立field Reviewer，正向共缸需另审direct pair。

## 2026-11-21 · GH数据的证据角色与权限不得混淆
- **适用范围**：专业结构化物种的GH引用、原文/原始数据比对、独立field-review以及后续Domain混养判定。使用精确学名、来源字段Ref和版本，必须区分文献建议范围、可观察耐受、繁殖特定条件及直接支持硬性风险排除的范围。
- **硬阻断条件**：来源只有FishBase Environment dH数值或水族书籍推荐条件时，不得未经独立审核直接写入会触发`gh_range_conflict`的`SpeciesKnowledge.environment.hardnessDgh`；原始书页缺失、适用阶段不清、区间与高硬度繁殖反例并存时要保留HOLD。允许在非商业、署名回链条件下引用FishBase数值，不代表获得原书全文或鱼鱼混养许可。
- **排除**：不重新调宽已有已审GH门槛、不改正向PairRule授权、不用搜索摘要冒充原文SHA；零文献不允许自动科学批准。违反检查：`npm run -s test:compatibility-gh-source-research`必须验证3/3真正来源和版权边界、book page 0、runtime新增GH0及正向pair0。证据`docs/05-validation/AQUA_FISHBASE_THREE_GH_ORIGINAL_REF_LICENSE_SCOPE_20261121.md`。

## 2026-11-21 · 真实鱼缸水质读回不可丢字段（W2 Safari RED→GREEN）
- **范围**：Aquarium本地仓储保存、页面加载/normalizeAquariumRecord、刷新读回和混养服务消费。用户已保存的pH与GH（单位dGH）须随温度、尺寸、鱼只数量和阶段完整通过同一对象；页面不得因字段选择性重建而擦除已保存实测值。
- **排除**：未知或非法pH/GH不能自动补默认值；已保存实测值不是专业鱼鱼配对授权，也不能由候选演示数量写入真实鱼缸。合法区间pH 0–14、GH 0–100 dGH仅是输入校验，不表示个体生物学适宜。
- **理由/违反检查**：原生Safari正式LocalAquaGuideRepository写入时GH=10，页面重新归一化却丢ph/GH，并将空字段回写。由单一normalizeAquariumRecord恢复保留；`test-aquarium-creation-semantics.ts`正反数据回归＋`test-aqua-safari-saved-threefish-20261121.py`真实Safari写入→导航读回→三鱼GH否定→UI侧栏阻断缺一项都不能宣称通过。源于用户要求真实已存鱼缸/Safari链路独立验收；不更改科学正向门禁。

## 2026-11-20 · 图鉴搜索唯一封面及二级页返回安全契约
- 搜索只在用户明确点击时展开；候选具体物种/品系须定位已有图鉴ID实体与对应品系封面，不能生成平行新卡片或隐式入混养。全局搜索与图鉴搜索复用目标ID与真实图鉴呈现。
- `/compatibility`是正式混养结果唯一页面；前端优先展示确定性四态及真实缺项、原文依据与行动，不能独立产生另一个评分或改写已审核许可。UI优化不触及加鱼物理权限。
- 手机二级页返回在视觉上只留箭头，保留aria-label，返回源页面的有效历史，不能退到过期设置、同页hash或不相关外站。通过合同测试的恢复路径仍必须真浏览器复验。
- 任何390/1440单页或synthetic来源测试不能当整站/真实模型发布证明。B缸编辑保存及刷新不完整时全局入缸P0保持阻断。

## 2026-11-20 · 二级页目标缸身份与G3原因关系
- 混养评估选中的鱼缸ID必须等于实际审核/保存/读回目标；未知或删除的tank不得静默落到当前或第一缸。只有真实用户可提供的鱼缸缺项才直达对应设置，保存回到原tank+species再评估，不能自动加鱼。科学/身份缺证仍由Aqua负责、HOLD。
- RAG每侧分别验证来源适用条件、不同可见结果、真实USER观察及独立Reviewer方向；无证据继续PARTIAL/SOURCE_GAP，事实获审不代表用户确诊或高风险动作授权。

## 2026-11-20 · 父级上下文与三阶段收敛不变量
- 只有经官方PMC/Europe PMC表示端点验证、原文SHA与CC-BY-4.0许可一致的全文，才可生成最多3个连续父级上下文窗口（每窗≤2400字符）；窗口SHA、全文SHA、表示URL、归一化文本偏移必须保留。非许可来源、版权不明或元数据不一致时一律回退到已核短摘录，禁止升级。
- 父级上下文只帮助理解对象、主语、条件和前后关系，**不自动授予任何科学主张或操作权限**。Writer/Reviewer引用必须是同一来源窗口内连续原文，不可跨窗口拼接；Reviewer仍独立审核新关系/结果方向，药物、电气、混养等操作门禁不变。
- 完整上下文只在服务端G3链路使用；普通序列化/前端只输出归属明确的短引文，不泄露全文窗口。
- 真实Embedding未安装时只能报告lexical_only/未就绪；禁止模拟向量、LLM语义改写、重试到一次成功。生成链简化必须等真实Top-5检索验收后再做。

## 2026-11-19 · 检索独立验收和来源权限不变量
- SourceVerified 短引文仅是检索候选，不等于已审核因果、适用条件或操作许可；内部 draft 指南只能作上下文。复用原始 publisher / segment ID / URL / SHA / 许可证和来源作用域，不得重新赋予新科学权限。
- 真正多语言语义召回必须调用已安装且版本可追踪的 Embedding；无模型/网络失败时返回 lexical_only 和未通过，模拟向量仅用于算法合同测试。向量必须匹配原文 textSHA + 模型 ID，禁止陈旧片段混用。
- 不经 Writer/Reviewer 先测跨鱼健康、水草、水质、设备全新问题的 Top-5、有源条件/结果、错对象及没有证据时的 SOURCE_GAP；不能靠重复重试、降低 Reviewer 或自造机制宣告检索完成。
- 随后 Writer 只生成新增关系，独立 Reviewer 审对象、条件、关系、结果、正负方向及安全只读核对；已审字段无需多轮重新全文审核，高风险电气/药物/加鱼权限仍 H​OLD。收敛单题模型次数及 ModelScope 传输错误，不擅自变更 Mac 网络或生产。

## 2026-11-19 · G3来源任务匹配与负面事实不得假阳性
- 当前USER说「没有/未见某症状」是**未发生的观察**，不得仅凭关键词启动鱼病Clinical检索、为其他水质/植物主诉引用鱼病；逗号/「但」之后真正的阳性症状仍须识别。仅自然语言意图证据修复，不可把否定事实当安全确证。
- 已存在的Catalog物种／水草品种及两个以上目录名共有的组名，只能用于早期G1主题识别，必须在动态G3路由选择**之前**生效；不能把品种目录Draft说明当专业植物生理事实，任何新比较仍应由独立Reviewer审核。
- 对需要因果/比较解释的USER问答，真实验收不能只看HTTP200、来源URL、机器QA status=pass；必须有新主张Reviewer实际执行与用户任务关系完整性PASS。否则首答不能进入History2；失败后的新观察只能标明诊断上下文，不假造可用assistant回答。
- 原Reviewed字段可复用，不重新每次云Reviewer；source snapshot/license review != claim review，pending Care/药物/电气/混养操作继续HOLD；不因源排名好而自动补字数/编造机制。

## 2026-11-19 · 结构化已审事实/问答意图检索与电气权限严格分离
- 已审物种环境temperatureRangeC可以按一般「加热棒需要吗/恒温设备有没有必要」归类到环境字段；只能显示原文记录范围及一般水温稳定性评估标准，不推测用户实测、最佳恒温设定、疾病原因、未审核品系或设备动作许可。无Reviewed来源时继续HOLD。
- 同一USER一句可含不同物种，必须逐物种匹配并避免把特定品系温度自动推广普通鱼；本地单物种快捷投影遇多种/不明品系直接HOLD。药物、漏电、通电拆装永远独立审批。
- React展示依据当前回答的来源字段与风险分层选择「直接回答」或「病症研判」，而不是把所有普通事实误标为应急处置。UI展示标签不授予权威；正式科学QA与真实用户追问仍独立验收。

## 2026-11-19 · 已审源内条件对比、生成新解释与新观察严格分层
- 同一已审专业Source事实里已有两种条件/结果时，可引用原文片段让用户理解差异，不得要求Qwen重新逐句认证这个已审字段。**新生成的因果/比较关系仍需独立Reviewer**，本次自然观察不得把Source条件冒充用药、隔板、加鱼或电气授权。
- USER明确索取「下一步观察什么」时，直接展示两个已审条件不算完成；只可在已有合法审核来源中找不同自然结果，形成无额外数字/病例/操作的只读核对，经原有安全及有信息增益门禁逐项PASS才展示。无合格新观察则PARTIAL/FAIL，禁止“继续观察”占位、不得增加预制答案或外部文章抓取。
- 真实性：模型Reviewer、用户任务最终QA、实际SSE/React、重复稳定性是不同指标。一次LOCAL PASS不能覆盖同题另一轮Reviewer43秒超时/网络20秒超时，生产门禁不放宽。

## 2026-11-19 · G3动态关系与独立Reviewer不得冒充产品QA
- 同一用户任务若同时问水温/pH等两个明确维度，必须两维各自有源关系获独立支持才能完整标PASS。独立Reviewer拒绝某条关系、给错单条Source ID、重复分类或缺少有信息增益的下一步，只拒绝该项，不删其他已审专业事实；整条新关系无合法JSON/缺全审查矩阵仍FAIL CLOSED。
- 只复用已reviewed canonical/SourceRegistry及专业Care原子事实；Merck持续攻击条件是条件事实，不代表隔板执行许可；Aqueon拥挤是风险因素，不是个体鱼缸确诊。USER观察可驱动同源条件更新，不能用Assistant前轮措辞冒充科学源，也不可凭Reviewer给supported就开放操作。
- 只有科学主张、USER结果和真正有价值的只读区分步骤分别满足现有审查，以及真ModelScope＋SSE陌生首答/追问稳定通过，才准推进生产；任何一次2/2随机成功不得覆盖后续0/3回归。不得新增预制答案、网页批量原文摘抄或无授权结构化字段升级。

## 2026-11-19 · 多来源新主张审查权限
- 当前已审核canonical字段只复查身份、字段作用域、已有SourceRegistry登记，不再因每次用户提问重复对同一字段执行科学全文签核。Qwen只负责新关系和上下文组织，必须拆分成可独立裁定的关系；Reviewer只检查这些新主张相对于原证据的逻辑蕴含、适用条件和用户目标。任一新主张无依据或要求混养/用药/电气/实体操作均单条HOLD，**不得抹掉其他合格已审事实，也不得因Reviewer批准将新字段或物理许可晋升**。
- 已审数值字段不得在无独立已审分类字段时自动升格成“大/中/小型”等物种类别；抽象推论与具体条件结果的认定不能仅凭引用数量或HTTP200。开放式RAG需跨鱼/植物/水质/设备真实history2新题全部通过方可发布；单个组合PASS不是全站G3通过。

## 2026-11-19 · 结构化数据优先、特定缺口补原文、主张/操作分层审核
- 统一先检索当前合法且已审核的物种字段、兼容性规则与内部养护资料；按`publisher/dataset/version/license/externalSpeciesId/variant/lifeStage/field/unit/condition/rowRef`保留来源。混养只接受Domain确定性结论；AI解释不能自行签发安全入缸。
- 内部draft指南只作为题目/段落提示，未审核的生物学原因、药物及实物操作不因召回或模型自信而变成已核事实。已有Reviewed结构化字段身份、版本、适用条件未改变时避免重复全文审核；**新生成因果断言与用户结果方向仍须独立核对**。
- RAG网页原文补证仅针对确有记录的特定source-gap，禁止凭`question_received`、相似标签、泛泛`QA_FAIL`、Reviewer错误或引文数量不足自动发起外站检索。局部opt-in G3须先本地检索/双审，再记录缺口类型；没有可靠区分关系则明确PARTIAL并保留现有合格内容，不能假造下一步。
- 风险操作审核与事实审核不同层：来源支持不等于药物剂量、混养添加、湿电气拆卸或其它实体操作许可。非法授权/来源字段缺失/不同品系继承/来源冲突须HOLD，保留人可见边界。检查必须覆盖无缺口不联网、明确缺口才允许补证、超时预算停止、Review拒绝不自动搜网页、已审内容不被外部候选降权。

## 2026-11-18 · 现阶段非商业许可路径
- 用户确认Aqua目前没有商用。FishBase CC BY-NC 4.0的结构化资料在符合非商业条件时可进入本地隔离候选层，须保留FishBase署名、来源链接、数据版本、字段原值、RefNo及noncommercial_only标识；不得自动用于未来商业版本。
- Seriously Fish不因没有收费而允许批量下载/复制大量物种档案；其个人阅读、少量引用与批量建库是不同权限。严禁借由AI改写来规避批量再利用条款。
- 科学规则不变：合法来源不等于证实兼容，未明确物种、品系、捕食目标和生命周期的条目保持HOLD，独立Reviewer及具体入缸许可门禁不变。
## 2026-11-18 · 混养数据源优先的复用、许可与安全门禁
- 新建物种事实前必须先核对现有GBIF身份解析、Compatibility Evidence及Runtime Registry，再查专业结构化源。已有已审核字段不得重新人工造库或被外部未审核字段覆写。
- 数据集必须按字段记录publisher、dataset/version、license、retrieval time、external taxon ID、species/variant/life stage、原值/单位与来源记录；未核许可、身份/条件不匹配、源间冲突必须candidate/HOLD，不能批量标reviewed。
- FishBase数据的CC BY-NC非商业限制不同于rfishbase客户端CC0许可；Seriously Fish的商业复用须取得书面许可；GBIF学名命中不等于混养许可；AqAdvisor页面不是已确认可导入的授权数据API。
- 只有合法结构化来源未覆盖重要风险时才启动单字段单对象的Publisher原文与独立Reviewer工作；已有身份HOLD、捕食生命阶段、硬冲突、pair rule basis、跨域边界和实际鱼缸缺失门禁不能被覆盖率目标绕过。
- 验收违反条件：存在现成已审字段仍在用户请求中逐篇搜网页；没有许可/版本就导入；把来源数量当成直接配对证据；AI自行签发可安全入缸结果，均FAIL。


## 2026-11-18 · 专业原文不足绝不能以URL、摘要、标签或空predationTargets升级为已审核
- 先锁定exact species/variant身份与生命周期，再检索Publisher原文，保留原始文件/规范化文本SHA及短原文quote定位；独立Reviewer逐一核对对象、前提、结果及风险范围。没有独立Reviewer通过/全文原文SHA的候选一律`draft/HOLD`，不应进入可新增生物正向许可。`predationTargets:[]`只代表未记录具体猎物，不代表「无捕食风险」。任何属级/种级资料不得自动覆盖形态改变的商业品系或所有成鱼/幼鱼。
- 若两专业来源对空间阈值口径不同（A. agassizii 单对60×30cm vs 另一来源90cm植栽环境），必须带场景保留`CONFLICT_HOLD`，不能选更小值充数。21条reviewed pair专用规则中18是间接`rule_inference`，仅3条`pair_rule`，**后者也不是自动核实过的两物种实证研究**。鱼×无脊椎/水草/珊瑚等178对象目前不在fish-only域，不得偷偷评为fish-fish compatible。资料报告`docs/05-validation/AQUA_ALL_SPECIES_PROFESSIONAL_EVIDENCE_SCOPE_AND_HOLDS_20261118.md`。

## 2026-11-18 · 混养“数据缺失≠验证失败”，同一个尺寸缺口只让用户补一次
- 任何`aquarium.dimensions.length`未知、0或无效时，不能显示`length_too_short`及「当前缸长未满足」；当真实缸长已测且低于已审核最低值才允许这条警告。若Domain已有`tank_volume_missing`，老引擎`missing_length`不得为同一组长宽高重复生成缺口。
- 未经来源审核的60L/24°C/pH6.8默认量和粗糙体长推导的20%「安全充裕」不得作为用户实测或加鱼许可展示；已记录尺寸推得的体积也只是估算值。页面`insufficient_data`先写真实用户缺输入，物种级专业Source缺口单独标识。来源超链接/5条引用只是核查资料，**不是五项直接配对成功证明**。合法真实硬阻断和生命阶段、群养、pH边界、领地风险仍保留。详`docs/05-validation/AQUA_COMPATIBILITY_TANK_MEASUREMENT_FALSE_FAILURE_20261118.md`。

## 2026-11-18 · G3两种USER新增物理结果的证据覆盖是逐项门禁，不是答复篇数
- 即使同一USER轮次报告两项现象，**任何Publisher的条件/结果只覆盖与其英文原文同对象、同变化属性/方向的USER观察**。Reviewer必须逐项审查每一个确切用户新结果；模型漏掉某项、重用另一项、改变USER逐字内容、改写英文证据或结构格式不合格，均不能将整组升级支持或已解决。第一层专业独立审稿与第二结果关系独立审核均不能以自述true绕开程序原文SHA和必要条件核验。未核验部分保留具体PARTIAL；不可让两个出版社引用替代两侧比较。
- 要显示**削弱**，必须既有原Publisher明确表述必要条件、USER真的报告与同一必要条件冲突的观察且结果能按原文验证；没有看到一般迹象不等于必需条件被否认，也不等于排除其它原因。安全下一步涉及新精准时间/量化阈值须有已核事实逐字或同精度支持，否则不可建议；只说「几小时」不能自作「一两个小时」。不得靠再加检索/Writer/Reviewer/预制FAQ提高虚假通过率。

## 2026-11-18 · Reviewer 缺项不是专业拒绝，更不是允许补造；低成本先归还已选证据
- 当一次可信Publisher段落已被Writer绑定并形成原子主张，独立Reviewer如果遗漏该条`claimId+passageId`，其状态必须是**未审核**，不允许显示，也不能假定源不存在去触发整篇重新rank/Writer。G3试验最多提交缺项1次给同一独立Reviewer；新的完整四轴/逐字原文/因果/用户对象结果/危险操作门禁不可绕过。已明示`insufficient/contradicted`的不得借补审复活；如果独立Reviewer仍无决策或模型连接失败，继续明确PARTIAL。
- 若一次来源筛选已拿到两个独立Review认可的原文条件/可见新结果，但仍无安全有效的对照步骤，允许仅显示具体依据与缺口后停止不必要模型重试。两篇证据各自真实≠两个原因已被比较，也≠第二轮新观察必然支持或削弱某病因。额外调用必须对用户可见质量有证据增益，不能重做已经完成的检索充数。

## 2026-11-18 · G3动态检索与任务相关性长期准入（P0产品决策）
- **跨语言检索不是找一条相似段落**：独立Reviewer认可的一般原因并不等于用户要的区分已有专业支持；已选片段消耗完也不等于所有SHA已核的Publisher来源耗尽。首答缺区分时最多一次有边界的未读可信原文扩检，以同一USER任务及真实欠缺的关系为目标；可返回空、不编答案；所有新片段仍走英文原文逐字SHA→独立四轴→真实对象/效果判定→操作权限。
- **任务完成不得按篇数统计**：即使两个不同出版社的命题均为真，若没有独立证明USER所问的两个可见结果分别对应怎样的来源条件或对照结果，不可仅凭引用2篇就标识“已解决”。独立语义审核未通过时继续具体PARTIAL、用户安全的证据缺口；不能凭通用水质颗粒资料宣称滤桶故障已解释。
- **性能与发布**：第二次独立补证检索只有明确用户任务增益才值得额外模型调用，新增耗时/费用需对照真实首次质量与全端用户任务记录；QA未达标、导致首答明显变慢时，禁止发布或把“找到更多段落”作为完成。禁止预制FAQ、降低审核标准或绕过来源比对。

## 2026-11-18 · 已审字段不得因知识模块隔离被当未知，未审不冒充已审
- 新手摘要只在该对象的专业字段已独立`reviewed-supported`、对应Publisher source ID权威合法、身份没有HOLD且混养字段Authority确实READY时，复用已有catalog字段温度/空间/群体行为，避免明明审核过仍显示待核。行为模式（独居/成对/群体/可变）不等于已核数字或直接混养许可；没有已审正数或适用对象未确认时，必须继续显示具体缺口。无专业来源新增就不可能升级真实事实。违反例：有60L且≥6的对象不能显示待核，同一对象的人工变种或identity HOLD不能自动继承。
- 真模型HTTP200只说明本地HTTP/SSE成功；云端连接超时必须记录`UND_ERR_CONNECT_TIMEOUT`/重试/阶段，无法完成审核时显示明确PARTIAL，绝不能宣称专业模型或Review PASS。独立Outcome Reviewer必须由Provider标独立、限制并要求合法JSON，不能静默变普通Writer。

## 2026-11-18 · G3第二独立结果审核与物种待核验状态不得被误升级
- G3任何方向性**支持/削弱**必须经过上一轮真正可见且SHA重验的Publisher事实、第一独立四轴来源审核、当轮USER新增观察字面校验，以及第二独立的**对象／可见结果属性／方向／确实新增**的盲审。只核相同主题、同义词或两个独立合法引文不足以准入；第二审稿失败/不一致按具体PARTIAL保留源缺口。源文字节片段ID必须由完整原文生成并核对，绝不能用模糊匹配补造假英文；weakens仍需原文必要条件＋USER真实否认；不能产生药物、拆电气、无许可混养及“继续观察”占位。
- 物种字段的“已审原种/已审变种/身份暂不明确/缺当前物种原文/不适用”须保持不同证据资格：变种视觉名、饮食中吃小型动物、单一来源体型上限、普通鱼类群养经验，均不能直接升级为这个具体变种会/不会捕食某一缸友或允许加入。先核身份，再按成年空间、幼鱼体型、捕食、领地、群体条件逐字段签核；即使一项审核通过且另外字段仍HOLD，整体混养不得越级。违规测试：身份阻断、阶段分歧、正反来源和实际加鱼权限。

## 2026-11-18 · G3用户新增观察的专业支持/削弱与性能来源门禁
- **明确的四方证明**：已审核英文Publisher原文的条件与具体效果、用户之前报告的事实、用户这轮新报告的真实效果、两者是否表达同一结果/方向，必须各自可核且经独立语义对应。Reviewer自述`comparisonEntailed=true`、两端各自引文合法、六字词串不同，均**不足以单独证明**“更支持”；前轮USER已报告的旧迹象不可再伪装新增。只有源真的解释同种新变化才可支持，只有源证明必要条件且USER明确否认才可削弱，否则明确unresolved与实际证据缺口，禁止套预制答案。违规回归：旧叶脱落与“新叶直立”不能无来源升级为因果预期结果、悬浮粉尘改善不能靠仅说导致浑浊的原文推理；不可放宽Literal审稿。
- 用户问题的**对象/结果与回答的对象/结果**也要独立核验：水质颗粒原文无权直接完成“过滤器为何变弱或效率下降”任务；无依据的安全下一步不能由“继续观察”充数。模型HTTP429、TCP连接超时、模型输出合同错误、审核质量FAIL是四类不同失败，不能混为“科学资料缺口”，真实端口和浏览器误报必须保留错误码与请求级日志。Code smoke与HTTP200不等于真实科学任务或P95验收。

## 2026-11-18 · 混养来源与新手呈现边界（长期规则）
- “可做决定的物种”必须由已审核物种档案或已审且已达到 Domain 必要字段门禁的真实事实支持；仅有商品名、泛化标签、其他物种的经验、未完成群体/捕食研究，不可冒充直接配对研究。已证实硬冲突仍优先不推荐；对身份未核与核心资料不足保持资料不足且不得新增。保留已核的字段级结论，禁止仅因缺单一Profile就抹掉所有经过审核的独立字段。违规检查：双鱼/三鱼顺序不变、921组覆盖抽查、收藏推荐/直接计算/实际添加路径统一许可。
- 新手物种页先显示有据的4项关键养护和混养准备信息，隐藏复杂专业数值于可展开区。只对物种具体已审核的事实标确定；无法核实显示待核验，不以“至少6条”“固定2次”“耐常温”“2分钟吃完”等跨物种默认值误导。违规检查：全486条资料无伪造默认、Chrome390/1440实际可读、详情保留源入口。Local代码PASS不等于全物种专业知识完成。

## 2026-11-16 · 首答来源关系、用户任务和完整性必须分别验证（长期规则，局部实施）
- 对同一条独立四轴审核通过的专业资料，不能把引用URL当作因果证明或用户任务完成：来源说明原因/条件、一般规律、迹象/提示、单纯重复症状，须按用户实际问 WHY、解释相关性或描述分别计入；仅描述症状不得完成 WHY/相关性问题。
- 正确的普遍规律可回答一部分疑惑但不能冒充个体生理机制；sign of/indicative of 只能在原文、中文不确定性与独立审稿支持时呈现为提示性线索，不得确定诊断。未经来源证明的“新观察足以证实原因”不得作为下一步建议。用同一条原文+反向风险案例测误放、误拒，而不是增加鱼/草/设备专用FAQ。
- 范围：G3本地CANARY；不改变既有混养、药物和湿电气授权。验收应分别报告有价值首答、真React/SSE、机器QA和实际时延；只要全局内容QA失败，G3就不能标完成。


## 2026-11-13 因果主张展示权归独立审核（长期规则）
- 问答中的每条因果/专业机制须独立核对原文ID、原文支持的关系及适用对象，不相信模型自述“常识”“可能”或“可信”，不把模型标签当科学证据。无直接来源的普通低强度、非诊断、非专业机制可能性只能标未核，且仍需保留对用户问题有价值的直接答案及只读区分。
- 逐句审核禁止前一句“可能”替下一句无证据确定主张背书，也禁止擅加用户未报告的个体事实。词组新颖度/结构分析只是风险指标，不是科学审核证明；不得简单加黑名单或取消现有安全门禁解决误拒。药物、混养、涉水电气许可保持独立。
- 违规检查必须对照原Qwen主张、可信原文、独立审核理由及最终显示；同时测试无源专业机制误放和安全通用解释误拒。QA机器结构PASS不等于专业签核。

## 2026-11-12 首轮独立有用（产品负责人长期规则）
- Ask Aqua 的**第一次回答就是交付物**：依据已提供事实，先给当前最有依据的初步判断、一般可能性与区分依据、当下可做的安全观察或获独立准入的低风险动作、紧急信号和来源等级。若用户直接离开或不选择分支，仍须有独立可读的有效答案；不能把「请补充／选择后再答／暂时无法判断」作为普通首答的主体。
- 追问/可点击现象分支仅用于**缩小范围和个性化处理**，不是生成首答的依赖；最多一个非强制追问。必须严格区分用户已报告事实与未报告的假设分支；不能凭“首答完整”编造病因、个体诊断、数据、设备操作或承诺效果。
- 有已核来源时，首段直接陈述至少一项**本轮相关的来源支持信息**并绑定引用；无来源时仍提供清楚标注未核实的有限一般可能性及具体只读下一步，实在缺证据则如实解释边界但不能只堆免责声明。药物、混养及涉水电气仍由独立规则授权，机器首答结构PASS不代表科学签核。
- 验收必须额外覆盖**history为空、用户不再回复、不点选任何分支**的场景：只看首轮最终内容，不把第二轮表现算作补足首答。对「只给追问／只输出观察或权限限制／遗漏用户主问题」判FAIL；跨多个新主题和真实3000页面复验，不得只靠固定样本结构断言宣称全域完成。

## 2026-11-12 普通症状问答与治疗操作的长期分界
- “鱼身出现白点/鱼鳍发红/破损”等**症状描述不是实体治疗请求**，即使异常风险较高也要先回答用户真正想区分的可见形态、变化、紧急标志；不能用橙色未获授权警告代替回答或要求用户预先提供专业数据。
- 模型生成的疾病名、病原、细菌/寄生虫、水质机理只在确有当次可信原始来源逐项支持时才能作为有依据的可能性；源缺失时只能呈现**明确标记非确诊的外观区分**，不得暗示用户已出现未报告症状。危险操作仍只能由独立规则许可。
- 下一步、条件区分、需及时求助必须分别展示；普通未请求动作时高风险物理操作声明不占主要阅读空间，但**不能删除服务器安全审查**。机器QA或单次HTTP200不等于临床科学签核或稳定多轮验收。

## 2026-11-11 分级养护动作准入的强制门禁
- **低风险独立程序准入**只适用于有直接原文操作依据、当前Care动作指纹匹配、已确认的可观察分支、明确前提/禁忌/复查/停止的**特定动作片段**。不能把母指南或203个待审单元升级为reviewed，也不能将Qwen生成的步骤当成许可。
- `approved_action`仅由服务端独立规则生成，前端选择/外部短引/待审Care不能自报。未确认分支、错来源、过期或改版SHA、加药、刀片、混养、湿电气或一般设备维护等跨界操作必须拒绝/HOLD。
- 普通观察与已批准的条件化手工操作可在首屏出现；用户复查结果是其自行报告，不是证明病因或完全痊愈。改善、无改善、恶化反馈分别进入下一轮安全复查/停止路径，禁止不问结果重复要求原操作。
- 审批数量必须分开写：**专业签核的完整Care操作** 和 **按低风险独立策略准入的单一动作片段**，不能将0/203误述为“任何常规动作均不可建议”，也不能将2条片段误述为“2篇Care专家审完”。

## 2026-11-11 Ask Aqua 分情况、分步骤、复查（长期规则）
- 需给处理建议的普通问题：先直接解释，再按可观察现象分成最多三种情况，允许「不确定」；用户选择后只展开对应分步处理与复查/停止条件。没有选择也不能无意义。
- 现象分类是水色、附着位置、形态、鱼的表现等；光照/肥料等历史记录只是背景排查，不能冒充肉眼现象分类。
- 每条实体操作必须具有适用条件、可信来源和独立规则许可；未审核 Care 不允许输出加药、混养、改温/灯、涉水电气等实操授权，失败时仅给安全只读观察及 HOLD。
- 不增加首次提问前的强制弹窗或专业水质表，不改 Guide 阅读方式，不按具体问句预制处理。详见 docs/decisions/AQUA_RAG_CONDITIONAL_GUIDANCE_PRODUCT_CONTRACT_2026-11-11.md。


Updated: 2026-10-26  
Status: CANONICAL

## 2026-11-10 Aqua开放问答意图对齐门禁

- 问答验收必须先确定用户究竟在问什么（时机/常识/原因/处理/混养准入/安全操作）；HTTP200、SSE事件完整、输出短且有重点都不能替代与问题主题对齐。
- 未有足够可核验来源时不可将所有问题转为鱼只疾病“不能确定具体病因”，也不能在未入鱼的新缸凭空假定有鱼；具体混养与带电操作仍使用独立权限，不因语言模型回答流畅而放权。
- 跨主题评测必须在真实模型输出基础上记录完整回答、可信引用和安全边界。机器相关性审核只能作辅助门禁，专家科学签核必须独立，失败不得标记M0通过。禁止为迎合固定6题而增加预制答案。

## 2026-11-10 Aqua对话体验验收必须覆盖用户实际页面

- 真实问答提问后显示实际服务器执行的检索、核对、生成、审核阶段；禁止固定虚假思考过程或模型私有思维链冒充公开证据。
- 结果首屏必须突出一句有效直接回答和最重要的下一项只读观察或已获授权操作；原因及引用放可展开层，非专业签核来源须如实表达，不以“急诊已确诊”夸大。
- 用户问题笼统时优先有界回答，不要求填水温、pH等全套参数，不显示前置澄清弹窗；最多一个非强制正文追问，不重复已有观察步骤。
- 验收必须在用户实际主界面运行端口提交真正的自然语言问题、确认网络实际返回与处理阶段、检查可见首屏与错误边界；不能以仅隔离实验端口的PASS宣称正式站已修好。跨Origin只允许本机明确测试源，实验API不接收账户访问令牌。

## 2026-11-10 适缸快捷入口的语义与可点击性

- “适合当前鱼缸”只列出既有混养引擎明确compatible的候选。caution需谨慎或补证据，不能升级为适合。
- 快捷标签不但要有真实非零计数，还必须经过点击验证结果列表随之更新。显示35却仍停留在旧83属于失败。
- 当前鱼缸的既有物种、容量、温度和其他事实必须被混养规则实际使用；测试数据只能存在于隔离浏览器，不能进入用户账户或云端。

## 2026-11-10 物种图鉴快捷筛选结果真实性

- 快捷主标签显示前必须用当前真实目录和鱼缸上下文确认非空命中，绝不展示0结果主选项。
- 适合当前鱼缸只在已选择鱼缸且实际有匹配候选时显示，不可伪造物种结论。
- 快捷标签是独立的一键筛选，不得暗中继承旧条件使显示数与实际结果不符；多条件筛选单独执行。

## 2026-11-10 问答进度是可审计执行记录

- 每次回答的可见思考进度只依据真实服务端阶段、被核对的资料候选、来源与操作授权事件，不伪造模型私有内部推理/计时百分比。引用候选数与最终实际引用数必须区分。
- 首屏直接回答和只读/已授权的优先步骤，来源、因果范围及执行明细为次级可展开内容；不使用重复强提示、过度标签和长篇免责声明抢占重点。
- 模糊问题先给有边界的观察方向，确需追问最多一句，用户可直接忽略继续使用；3132不启动前置澄清弹窗，不要求先填水质整套参数，禁止写每题预制回答。

## 2026-11-10 文献事实驱动而非问句预制

- 不将每个问句预先对应固定回复；将可核查资料拆成独立事实条目和短原文证据，检索后由模型按真实用户情况选择。事实描述不能升级为已经诊断的因果结论。
- 文章引用必须真实可点击、与事实条目及适用鱼种绑定；通用兽医资料和商业观赏品系专属资料应明确区分，外部短摘录不是独立水产专家签核。
- 不把全部观赏鱼概括为卵生；繁殖原因问答先判断用户是在询问什么，再区分可靠的知识信息、只读观察和需要额外许可的物理处置。保持直接回答优先、一个可选追问、不弹前置资料窗。

## 2026-11-09 来源用途与因果声明

- 真正RAG来源的reviewed/citable仅表示资料自身的审核与链接状态；只有与当前用户提问的字段、事实粒度、因果关系相符才能作为该回答的直接依据。不能拿鱼的领地性、习性或某环境范围自动证明个体不产卵或患病原因。
- 如缺少直接证据，保留动态模型对用户已确认观察的理解和最多一个非强制具体追问，不编造可追溯来源、物种特定机制或已确诊结论。应追求来源补齐后的有用完整回答，结构化保守首答不是长期内容交付目标。

## 2026-11-09 自由问答真实进度、首屏结论、无澄清弹窗

- 用户可以自由输入问题。Aqua先利用上下文与现有知识生成有用的、有限且明确的回答，而不是寻找相同预制问句或仅回复“无法判断”。
- 实时进度只显示实际服务端执行阶段、来源检查及真实请求耗时，不伪造模型内在思维链、虚假百分比或未发生的工作。
- 结果首屏首先突出一条直接结论，其次仅展示经过独立权限核准的必要操作；解释、执行记录、来源详情分层折叠，不把来源/操作权限混进主回答。
- 描述不清时不打断提问，不强制补齐鱼缸资料，也不弹澄清窗口；模型在首答后若确有需要，在原对话末尾最多问一个容易回答的可选问题。没有新信息不得捏造病因，科学依据不足如实说明范围。
- 旧3121澄清弹窗试验为历史候选；当前3132技术验收通过不代表已部署到正式站，需另行验收授权再合并。

## Authority precedence

## 2026-11-03 Care illustration Triptych SOP — ACTIVE (long-term)
- 每篇养护案例固定一张 **3:4独立封面 + 三张真实1:1步骤卡**。工业化步骤卡**不是分别调用模型生三张**，而是一次生成16:9横向Triptych（左/中/右分别步骤1/2/3，三个居中正方形完整场景，上下可留白），按精确几何坐标使用本地裁切脚本切出3张1:1；封面独立生成。34篇最终34封面+102方形步骤图。图片内数字/处方不能臆造，实际是否保留图注由已定产品版式决定，不因模型输出漂移修改步骤逻辑。
- 排除：历史竖版412/413/420×561的“_1x1”文件名和旧AI重绘Prompt不能作为正确几何证据；不得通过改名、CSS object-cover或非等比缩放假装得到1:1；必须实际核对长宽、三联源画的动作顺序、正方形裁切不截主体、封面独立3:4、图文语义、手机显示和是否专业安全。新图只写候选，独立通过后才替换正式资产。
- 本规则由用户明确重述原工业化SOP确立。违规检查：`node --import tsx scripts/audit-care-image-sop-geometry.mjs --release-gate`，现阶段正式136图的102步骤均未通过。更详细规格见`evals/visual-audit/AQUA_TRIPTYCH_1TO1_SOP_RESTORED_2026-11-03.md`。不授权Git/Production/Gemini UI改动。

## 2026-11-02 AI four-role delivery protocol V1 — ACTIVE (long-term)
- Current structured rules and exceptions: `.ai/AI_COLLABORATION_PROTOCOL_V1.md` (COLLAB-V1-01..09); sole current acceptance/stop contract: `.ai/ACTIVE_STAGE_CONTRACT.md`. Source: user's 2026-11-02 four-role project protocol. Applies to Aqua future natural-language requests and “推进”.
- Every stage begins with Controller/Stage Contract, Engineering requires proven First Divergence and bounded scope, QA checks pre-agreed real outcomes; two failed repair rounds for the same root cause trigger RETHINK, not a third patch. End status only PASSED/FAILED/BLOCKED/RETHINK and NOT TESTED where applicable. Explicit Product decision required for positioning/major rewrite; Production, irreversible DB and important frozen area changes require separate authorization.
- Exceptions: immediate non-invasive urgent safety guidance may precede a written diagnosis; no unsupported professional signoff, no implied approval of source `pending`; existing `FROZEN.yaml` retains authority. Verify via protocol, unique active milestone, evidence-based QA and diff rather than narrative “completed”.

## 2026-11-02 DELIVERY FREEZE — stop unbounded Aqua RAG repair
- This is a LONG-TERM collaboration rule. The user's role is to describe goals and observed UX; AI owns diagnosis, evidence, architecture choice and verification. No code implementation before observable First Divergence and a written acceptance gate. No broad fixes without evidence; do not expand scope because new bugs appear.
- Active scope is M0 of `evals/aquarium-qa/RAG_DELIVERY_BOUNDARY_2026-11-02.md`, only 5 locked inputs: #01/#09/#12/#16/#17. Existing passed modules are frozen by default. Other 15 cases remain evaluation-only, not automatic repair tickets.
- Each case must provide actual retrieved source ID, query intent, independent source-grounded answer check, safe executable next step, citations and browser UX evidence. No model-only self-evaluation, no mock external provider as real web success, no pending/unverified Care promotion.
- If the same sample has two bounded diagnostic+minimal-fix cycles without measurable improvement, STOP it and return RETHINK; missing source/permissions/gold labels → BLOCKED. Do not silently add third retry, new regex family, new model, broad index refactor or deployment.
- Terminal statuses only: PASSED/FAILED/BLOCKED/RETHINK; give evidence and explicit reason. Local-first; commits, GitHub push, Vercel and Production DB writes require separate explicit authorization.

## 2026-11-01 RAG audit authority and operation-intent separation
- Queryable / source-linked / up-to-date / professionally reviewed are FOUR different statuses. Never present `pending` Care steps or `unverified` guide manifests as expert approved merely because keyword match allows `kb_answer`; do not bulk-promote metadata.
- A question asking whether to apply large unmeasured algicide amounts or swap all filter media must get a direct cautionary yes/no first answer, without dosage/source invention or bypassing urgent fish/electrical safety; keep incomplete model-specific guidance uncited.
- Evaluate retrieval relevance and requested operation independently from source quote validity and user-answer utility. A 13/13 local first-answer structural pass does not certify live-provider, scientific review, or Production quality.

## 2026-11-01 No-flow safety first, only explicit model identity
- For a clear aquarium-filter zero-flow event, do not hold up the unsourced first power-off advice on external model/retrieval latency. Maintain urgency precedence (respiratory signs / wet electricity / heater danger), negative symptom guard, and 0 fabricated manufacturer citations. Match Fluval family only with explicit, non-contradictory brand+model; device family identification is not source admission, fault identification or an operation manual. `test-aquarium-qa-filter-no-flow-model-family.ts` and `test-aquarium-qa-filter-no-flow-authority.ts` are required.
- Different runtime network environments require independent egress evidence. Mac TLS reset and an idle Vercel log window cannot validate or invalidate the deployed server network. Do not change global fetch trust or deploy in response to an inference.

## 2026-11-01 Original-source transport and manufacturer-manual admission
- Do not treat local pre-TLS network reset, fake-IP DNS classification, an HTTP 200 in a different client, or a successful prior request as current citation authority. Source evidence must still originate from the original fetched in the same Q&A, match verbatim and meet tier + question support. Never log raw proxy hosts/IP, credentials or free-form network exception details; use coarse bounded error codes.
- Model-specific filter repair requires explicit brand/family/model and original official manufacturer page available in runtime. Mere official FAQ search results are candidate references, not admitted user answer grounding. Generic/no-model F02 safety first answer remains uncited.
## 2026-11-01 Plant verified-text does not imply individual nutrient treatment
- Aqua RAG source success (original HTTP+verbatim quote) can support general nutrient/leaf-pattern correlations, not unconditional disease/nutrient diagnosis, treatment or dose for an individual user's unmeasured aquarium. Flag "最可能缺钾" and "按钾缺乏处理、补充含钾液肥" if user only reports yellowing and holes; retain one prior observation with old/new leaf and pinhole vs edge distinction. Any source-unavailable answer remains explicitly uncited.
- The P01 exact source may use one bounded connection retry within its existing deadline; no broad increases to external calls/latency or source-trust host expansion. Requirement: local real bad answer must fail the regression if the guard is removed.

## 2026-11-01 Plant-source and device-first-action boundary
- A public commercial planted-tank article is eligible only by exact independently checked URL, in the low-risk generic plant observation scope, not its entire domain, not a fertilizer quantity source, not a diagnosis of a user's plant. Original HTTP fetch + verbatim quoted text + claim/direct relevance in the current user query are necessary for citation; a cached browser result or search snippet alone grants no authority.
- An external source outage must have a concise user-useful preliminary observation without false original-source citation or pretending the user uploaded a photograph. Differences between old/new leaf and perforation vs edge damage precede nutrient or grazing claims. F02 generic no-flow has a safe unsourced first action without inventing a manufacturer model or specific reset steps. No treatment/dose or Compatibility rule changed.
## 2026-11-01 Low-risk exact-source navigation & individual-normality ceiling
- A source-first shortcut is allowed only for an explicitly evidenced low-risk intent and the provider profile where slow redundant discovery was reproduced. URL navigation is not a KB fact or citation. Every returned quote must be checked against this request's server-fetched original, eligibility tier and direct support; failing originals fall back to other pre-reviewed exact source only, never fabricate provenance.
- Source-backed general fish resting behavior never proves a user's individual fish is healthy. Affirmative individual reassurance, repetitive advice and unnecessary touching/bright light must be removed without extending risk treatment. Maintain 8 excluded symptom/species/daytime/medication cases, legitimate evidence and failed-fetch gates; no weakening of high-risk or Compatibility authority.
## 2026-11-01 External research fails usefully, without false authority
- A provider-reported web hit/fetched webpage/extracted quote is not an `evidence_answer`. Require current source trust tier, quote support and direct question relevance. Never lower these gates merely to mask external fetch failures. When low-risk normal observations are eligible for a specifically reviewed UNSOURCED fallback, answer immediately with conditional observations and first next action, not an empty "more information" boilerplate; avoid definitive health/illness conclusions. No unsupported generic high-risk or species-specific branch.
- Treat slow retrieval and missing usable original sources as release-blocking performance defects, not cosmetic loading states. Live provider latency and true final answerability require separate measurement beyond mocked stream tests.
## 2026-11-01 Care follow-up context and fair quota
- In a Care Q&A, every supplemental answer made via quick observation or typed note must become user-authored prior context for later questions, even if API `question` stays identical and the supplement was delivered through `context`. Display label may be concise; do not use the label as the only source of context. Bound/history-validate retained text and preserve across same-tab reload. No assistant inference may upgrade a clicked option to certified diagnosis.
- Aqua Q&A input failures (400) must not consume the limited expensive-request budget. Keep the 20 valid/hour/IP ceiling unless cost policy is explicitly reviewed; if 429, expose and display actual Retry-After on the trusted official cross-origin request, not an invented countdown. No token/key in client storage.
## 2026-11-01 Care Ask conversation continuity
- Every completed Care Q&A response, including provisional or system-choice results, stays visible and becomes context for the next turn. A new or failed request must never erase the previous answer or auto-scroll away from it. Follow-up selection reruns actual QA evidence; no unreviewed diagnosis inferred from a click.
- Recent same-tab chat is only a local session (not per-account history). Live SSE stage should be one clear waiting line, with actual detailed trace collapsed by default. Required browser gate: `test-care-qa-conversation-continuity-browser.mjs`; decision D2aj.

## 2026-11-01 P0 symptom affirmative-evidence boundary
- Scope Aqua Q&A: only observed, affirmative acute symptoms may drive HIGH urgency or emergency Guide citations. Explicit negations of `翻肚`, `浮头`, `喘气` do not become positive facts because a keyword is present; later independently affirmed breathing distress still gets priority. No invented single/group fish count. Low/moderate altered activity gets useful observation steps without an invented disease.
- No scientific certification from structural or provenance tests. Public external Merck/RSPCA/AVS pages are publisher-level evidence candidates until actual page/passage, applicable species/conditions and expert reviewer approve; never present as per-answer retrieved citations. Check `test-aquarium-qa-urgent-safety5.ts` plus symptom and high-risk regression. Decision D2ai.


When sources conflict, use this order:

1. `PRODUCT.md`
2. `RULES.md`
3. `CURRENT_STATE.md`
4. `BACKLOG.md`
5. `DECISIONS.md`
6. `ACCEPTANCE.md`
7. `CONSTRAINTS.yaml` and `FROZEN.yaml`;
8. relevant specialized `.ai/*` / `docs/*` authority documents;
9. current code + passing regression contracts;
10. historical handoff/status documents;
11. chat memory.

Historical files are evidence, not permission to override the canonical six files.

## 2026-11-01 Keeper-first answer and evidence quality
- Scope Care Q&A: deliver an immediately useful conditional first answer with next action and at most one discriminating follow-up, without requiring measurements upfront; cite current source evidence. Existing Guide imagery can be linked but never masquerade as assessed answer imagery or image recognition.
- Exclusions: counts of retrieval hits, citations, structurally useful replies or illustrated links do not prove fact correctness. Never promote reviewed social behavior into unverified reproduction conditions or unsigned treatment; do not change global species identity/Compatibility. Violations: `test:aquarium-qa-keeper-value20-core`, breeding, source-rail and out-of-domain negatives. Decision D2y.

## 2026-11-01 Real-time KB evidence telemetry contract
- Allowed: server-observed local `retrievalResults.length` (bounded keyword candidates), planner KB-only eligibility and measured local planning elapsedMs, emitted before final answer via the existing SSE stream. No extra model/web work to produce a dashboard.
- Never call a candidate "used", "accepted", "reviewed", or "correct" without its own evidence state. If filtering/rejection counters are not available, omit rather than manufacture them. Only answer grounding describes actually used citations; early safety/no-search or legacy JSON without telemetry must display no live summary. Regression decision D2x.


## 2026-11-01 Ask Aqua grounded process visibility
- Scope: all Care Ask Q&A results and streaming status. Show progress only when a corresponding backend step actually starts; a heartbeat means connection alive, not new reasoning. Expose actual answer-grounded KB passages, source links and route classification, and explicit no-citation state. Do not present an internal model chain-of-thought, invented thinking transcript, rejected candidates as cited, or default safety guidance as expert-diagnosed.
- Exclusion: never modify Compatibility deterministic authority, action review status, or citation trust to make the interface look more capable. Violation check: mock KB answer, external answer and immediate safe path and ensure displayed provenance matches the response metadata, with no phantom stages on provider failure. Decision D2w.

## 2026-11-01 Care19 reviewable action completeness and no empty meta follow-up (D2u)
- Proven first divergence from a real separate forum question: `新手清洗生化滤材，直接在水龙头下冲几秒可以吗` correctly retrieved `care_19:summary` and `avoid:1`, but unrelated `care_20` holiday-maintenance actions occupied two of six canonical answer context slots. `care_19:immediate:2` was at rank 7; the five-Guide current source-grounded rail requires summary+avoid+reviewed action and therefore failed. Model synthesized a catastrophizing claim that brief tap rinsing can cause whole-tank collapse; no direct evidence for inevitability. This was a context-slot completeness defect, not failed retrieval or insufficient model strength.
- On explicit biological filter media cleaning, current exact `care_19` summary+avoid must be already retrieved, latest SHA and action authority/executable verified, then one current Care19 cleaning step may displace an unrelated secondary Guide action inside the 6-slot context. Do not globally boost retrieval scores or substitute an unreviewed step. Source-grounded final citations, linked guides and grounding IDs must refer to the Guide actually used, not the unrelated holiday guide.
- Filtered model follow-ups offering to 'help write a checklist' or 'provide more help' are not a legitimate information-gain question. Already provide the decision + safe action; preserve fact-changing optional questions (breathing status etc). Does not suppress urgent clarifiers.
- RED→GREEN Care19 first response with zero model calls, same user question 1429ms model-generated to 47ms direct answer, and source link/ID scoping; separate cloudy no-empty-offer and positive factual-followup tests RED→GREEN. No edits to canonical Guide content or frozen deterministic Compatibility.


## 2026-11-01 All external evidence facts equal verified quotation (D2t)
- Supersedes the extraction-layer URL/keyword-only filtering in D2s. Verified exact quotes from plant and canister sources were paired with unsupported model-generated claims; independent HOB nightly-filter original test proved a third instance. After original quote matching, `claim` always equals `evidenceText` for ALL externally fetched sources, never the model's paraphrase.
- This is not proof of quote relevance, user-specific diagnosis or safe intervention. Keep original source trust, relevance/contradiction, dosing, risk, final-action gates. An intervention in a genuine quoted page is citation_only, not automatically authorized.
- Three non-canister scenarios RED→GREEN; four canister, plant, Cory, extraction and RAG contracts passed; live HOB 4.740s/one original and multiple plants 15.011s/one original remained actionable with quote-identical claims. Local only.

## 2026-11-01 RAG canister exact-quote maintenance claim ceiling (D2s)

- Proven in *real original-source evaluation*: the two exact, already-reviewed filter-noise support pages contained verbatim short quotes on **possible impeller rattling** or **air locks/incorrect priming**, but the LLM claim added inspecting grommets/cracks/debris, changing the impeller, shaking the canister or pressing a primer button. Accepted URL + quote DO NOT make all expanded claim text source-supported.
- At extraction boundary, only these two exact URLs have an operation-lexeme quotation check. If an actionable inspection, replacement, shaking, primer button, or re-priming detail appears in the extracted claim but not in the *verified excerpt*, substitute the excerpt as the claim; preserve original verified quote, source and ID. Source text actually containing that action stays available as citation_only, but is NOT a tank/model-specific authorization. Existing downstream unknown-device repair ceiling remains separate and frozen.
- Independent accepted source and user quote provenance must not be suppressed to raise or lower citation counts artificially. Product remains text RAG; no image or Compatibility modifications. A 4-scenario fixture includes (a) first inflated claim (b) real repeated 'primer button/few shakes' variant (c) genuine quoted instruction preserved and (d) ordinary cause-only claim. Actual final source-backed run ~7.122 seconds with 2 original URLs/2 independent quotes: each claim now exactly equals its evidenceText; user still gets concise non-invasive first checks.
- Live clinical/professional action review is still missing; this tightly scoped gate does NOT automatically validate every LLM claim across arbitrary websites or topics.

## 2026-11-01 Persistent Cory near-surface: group observation != individual decision (D2r)

- PROVEN from a previously unused forum-origin case: an existing-air-pump, sponge-filter, zero-ammonia/nitrite tank with **one Corydoras repeatedly lingering near surface** received a 21.947s source-backed answer from the exact SeriouslyFish Hoplisoma paleatum profile. The quote supports group-level occasional aerial gulping even in oxygen-rich water, but NOT that this individual is "normal", NOT a hypoxia diagnosis and NOT automatic partial water changes.
- Distinguish "occasionally darts up for a gulp then dives" from "lingers near the surface". For the specific one-fish+existing-aeration+near-surface context and previously reviewed Cory sources (including exact SeriouslyFish URL), block categorical normality and conditionally prescribed water change/diagnosis unsupported by the quoted passage. Preserve already supplied air pump, sponge filter and zero ammonia/nitrite measurements, lead with observation and checking existing gear, and leave follow-up optional.
- Any actually cautious, fact-preserving source-backed draft must remain unchanged. A contextual-only source must NOT become a citation or cause an answer failure; existing no-source first-step guidance remains available. This is source-scoped, not a global ban on legitimate water changes in other diseases or deterministic Compatibility verdicts.
- Acceptance: 2 model-realistic bad drafts and 1 correct draft with original source were tested RED→GREEN by the new real answer-service regression, plus previous routine Cory tests remain green. On a later genuine rerun the source was context_only and the reply ~12.526s was direct, unquoted and non-prescriptive. Clinical truth of any individual fish and external source stability remain unverified.

## 2026-11-01 MaaS transport reset and one-link-per-original citation (D2q)

- Actual Mac checks: same Tencent? NO. **Alibaba MaaS host** (workspace hostname, generic MaaS hostname, public DashScope) returned TLS/SSL connection-reset without HTTP on local Node/curl; unrelated HTTPS control returned HTTP200. DNS worked. This proves the current local *route* failed, not that model quota, model generation or the platform service globally failed. Later real source+model POST succeeded, so reachability is intermittent, not a permanent host ban.
- Bounded behavior: on an Alibaba MaaS `*.maas.aliyuncs.com` endpoint ONLY, if the same model POST returns pre-HTTP `ECONNRESET` on TWO attempts, do not try different model IDs on that same URL during the same request; original model-specific HTTP403 quota fallback and all other providers/models remain unchanged. A new request retries the endpoint normally (no global circuit breaker). In general search requests, skip the otherwise redundant second legacy search-model phase after this exact proven transport fault; preserve no-evidence first-answer guidance.
- Local Ollama `qwen3.5:9b` is running and a single short quotation test returned correct strict JSON after about 15s; the full real-page extract did NOT finish within 65s. Do NOT silently switch Q&A to Ollama or add this slow fallback to the user-facing path. Existing photo+question scope remains paused.
- Source cards are **unique by original URL**, even if one original page supplied 2+ independently verified excerpt IDs. Preserve distinct evidence IDs and complete excerpt-level grounding for audit; deduplicating display cannot elevate evidence trust.
- Acceptance: new Alibaba reset fast-fail test RED→GREEN, verifies two remote attempts, HTTP403 secondary-model recovery and unrelated-provider behavior. Filter-outage double-quote regression RED→GREEN requires 1 displayed source URL with 2 grounded evidence IDs. Real post-fix fail case ~3.2s, 2 reset calls and safe no-citation answer; another real call ~6s had 2 eligible excerpts from 1 original, demonstrating intermittent connectivity. No GitHub/Production mutation.

## 2026-11-01 Source fetch != model extraction; provenance must survive later failure (D2p)
- An actual forum-origin canister power-outage question fetched one original article with HTTP200, then four model calls across configured research models raised ECONNRESET; the answer service correctly produced an uncited preliminary reply but older provider diagnostics incorrectly recorded discovered=0 and fetched=0. This is *post-fetch extraction transport failure*, not source absence nor a model-generated factual error.
- On any later provider failure preserve already verified discovery count, trusted candidate count, fetched-original count, source-fetch outcome statuses, and source navigation model. Do not expose credentials, raw model exceptions or user info. Never translate a fetched URL into a citation without exact quote and policy/claim checks. No changes to model preference, retry bound, source trust, or user health advice.
- A bounded local evaluator may log sanitized per-attempt network classifications (e.g. ECONNRESET), HTTP status and elapsed time; distinguish connectivity/quotas, model-generated content and no qualifying evidence. No automatic rerouting or increased retry loops from such a diagnostic.
- Acceptance: injected one real-format verified original 200 followed by four model ECONNRESET errors RED→GREEN: evidence=[], answerMode=null, providerStatus failed, fetchedSourceCount=1 and sourceFetches verified, no citation. Real 4.5-second repeat confirms same stage sequence. Independent three new forum-origin cases do not certify global RAG accuracy.


## 2026-11-01 Direct-citation gate for Sera white-worm FAQ (D2o)
- PROVEN: The same Sera exact original quote about certain worms being harmless was sometimes accepted as direct proof for an owner's existing snail risk, sometimes context_only. It never mentioned snails or identified the worms in this tank. Direct admission was a false positive, not missing evidence.
- For explicit snail-harm questions, exact Sera white-worm URL plus a quoted passage lacking snail/gastropod terms must downgrade to partial/context_only BEFORE answer mode is selected, regardless of model claim or direct/supports label. Keep candidate auditable; the presence of snail words alone is not a sufficient positive entailment check.
- Preserve a direct useful uncertain-risk answer with observable steps and no fabricated citations, dosing or Betta plan. Normal glass-worm morphology questions may still quote the source. Correct earlier tests that assumed generic Sera text proved snail safety. Never broaden this exact-source gate to all sources or model categories.


## 2026-11-01 RAG original quote → extracted claim → answer-action authority (D2n)
- Focus text-based RAG only; photo+question remains paused. An exact verified URL and a verbatim quote do NOT independently validate the model-generated claim or any user's recommended action. Maintain no expert-signoff status and original trust ceilings.
- Real sourced Cory gulp answer incorrectly asserted usually normal individual health and recommended a partial water change from group-level aerial respiration evidence. The exact-source action ceiling must reject both despite generic uncertainty elsewhere; preserve normal observation-first advice.
- White worms plus an existing snail must receive a direct unknown-risk answer, regardless of no-source or sourced mode. An old sourced fallback accidentally inserted the unrelated betta introduction plan; such topic/template context leakage is forbidden. Never invent fish already in the tank.
- Exact plant nutrient excerpt-only pinholes cannot turn a model-written claim recommending a fertilizer dose into evidence; narrow that unsupported claim to the verified passage. If the quoted original itself mentions vendor fertilizer use, keep citation-only context but do not authorize dose changes for an unexamined tank.
- Audit per-source excerpt, claim, source eligibility, final steps and latency in bounded local genuine-user tests; do not represent 2/4 one-time citations as broad accuracy.


## 2026-11-01 Focus RAG before any image Ask feature; Care layout full-width repair

- **Product scope:** Suspend new photo+question multimodal implementation. Existing photo species-identification remains unaffected; do NOT alter its model, endpoint or UI. Prioritize RAG recall, retrieved-original accuracy, first useful response, and evidence-to-action entailment across unfamiliar real keeper questions. The current Ask Aqua schema still accepts text only.
- **Proven UI first divergence:** The desktop Care grid constrained the six-layer illustration to a 420px left cell while the published guide list spanned three rows. At scroll position after the guides, the entire right side was blank. Map is auxiliary and now spans both columns BELOW the guide list, internally showing a physical-layer tank on the left and existing related guide links on the right. Keep the first-screen direct Ask + published articles. On small viewports it stacks, with no horizontal overflow. No speculative UI redesign beyond fixing this verified grid placement.
- **Proven RAG first divergence:** A real original-source `plant-sword-holes` case retrieved Aquarium Co-Op's original nutrient-deficiency page, but generated an unsupported action **“立即做一次换水”**, which was not entailed by the cited pinhole nutrient observation and was NOT blocked by the previous plant action ceiling. Added this exact premature water-change instruction to the pre-existing *source- and question-scoped* plant action gate, not the general medical/Compatibility rules. Red-to-green injected unsafe answer, other preserved safe-answer tests, and subsequent real original-source answer passed.
- **Real 3-case independent forum sample:** new-tank white worms `46ms/null/0 refs`, plant-yellow-pinhole `16.50s/evidence_answer/1 ref` before overreach repair, canister humming `8.34s/evidence_answer/2 refs`. Repeat plant after fix `13.52s/evidence_answer/1 ref` with observation-first action; neither 2/3 citation rate nor one fixed answer implies broad RAG reliability. Do not promote Reddit as health authority or claim 100% evidence correctness. Professional expert review and longer heldout cross-domain acceptance remain open.
- **Acceptance:** `test:care-layer-full-width-browser` checks idle and expanded desktop Care coordinates, six real clicking zones, no blank right-side map, no mobile sideways scroll. Bilingual KB-first, staged-stream and answer interaction regressions remain. `test:aquarium-qa-plant-answer-source-ceiling` includes four unsafe injected sourced drafts and one good preserved, plus real-model original source answer after fix. No GitHub/Production mutations.

## 2026-11-01 Search buttons, answer priority and physical-layer navigation (D2l)

- **Proven Search first divergences:** An empty search input made Ask Aqua `disabled` without explaining why. With a valid question, SearchAutocomplete's suggestion popup (`z-[120]`) physically intercepted a click on the Ask button located underneath. Neither case sent a request. Empty Search Ask must navigate to `/care?focus=ask` and focus the direct question textarea; typed-question Ask must be clickable without forced clicks while suggestions are open, send exactly one actual request and render the result. Keep standard search and autocomplete suggestion choice working.
- **Reply quality presentation:** Every Care/Search answer uses a distinct answer surface, prominent direct decision, numbered immediate actions before secondary reasoning, optional follow-up that NEVER blocks the initial useful answer. The parent Care panel may expand to two columns when pending/result/error, showing a separate right response area; published guide listing drops below it. UI strips internal `(care:care_XX:...)` evidence IDs only from displayed prose (grounding remains intact), and suppresses duplicate identical “查看完整养护指南” buttons. Do not manufacture medical instructions or reinterpret evidence in the renderer.
- **Category decision superseding former carousel/scene:** Remove “为当前鱼缸推荐” and duplicated “我现在想处理什么” category tiles. New Care map itself is titled “我现在想处理什么” and physically anchors six controls to water surface, water column, fish swimming, bottom plants, substrate, and side-mounted filtration. Click zones immediately reveal existing Guide links; all 34 guides, fixed guide identities, and existing risk/Compatibility semantics stay unchanged. No decorative scattered markers.
- **Acceptance:** Playwright normal mouse click Search-empty and typed Ask (with autocomplete suggestions open), real service-request dispatch, structured answer with at least one usable next action without follow-up, original technical IDs invisible, duplicate guide CTA removed, CTA genuinely opens published guide, six anchored categories and desktop separate reply area. Existing bilingual 390px guide and progression tests must pass. No production or global-navigation mutation.
- **Scope remaining:** User reports other unclickable buttons across the site. This turn proves and fixes the two Search/Care first divergences, NOT all other routes. Independent sitewide pointer/disabled-state audit remains P0; do not claim universal button health.

## 2026-11-01 Care Ask Aqua first and truthful streaming UI

- Product decision (updated by D2l below): Natural-language Ask Aqua remains the first Care action on desktop and mobile; current-tank recommendation carousel and duplicated problem category buttons are removed, and one six-zone **physical-layer aquarium cross-section** replaces both category/map navigation systems. Published illustrated guides remain on the right on desktop; map is on the left below direct Ask Aqua.
- Reported screenshot showed a static checking state and no reply. The exact mini-parrot-fish reproduction produced a valid full answer in local curl/real Chrome around 9–10 seconds, HTTP200. Do not assert the reported failing target has been diagnosed or fixed; Production is not modified.
- Stages (intake, local KB, optional web search, evidence check, answer) are displayed ONLY upon genuine server callbacks. Server heartbeat every about 3s indicates connected and pending at the last genuine stage, not new work or private model thoughts; no fake percentage. Mark stage done after valid result, failed on error, show explicit error/retry and user cancel. Existing 65-second client timeout remains.
- Acceptance: genuine browser saw heartbeats around 3s and 6s and full answer around 10s. Deterministic SSE pending work, Playwright desktop/mobile, failure/retry/cancel, legacy 404 fallback, bilingual KB-first six categories and 34 guides all pass locally.


## Original-source filter continuity and bounded long HTML evidence (2026-11-01)
## 2026-11-01 concentrated MVP first-response evidence and risk-boundary decision

- **User-supplied facts outrank generic prompts:** An explicitly measured water temperature (30–32°C) must not be requested again. White worms in water plus observed fish flashing require fish respiratory/skin warning priority; one Corydoras remaining near surface with air pump, sponge filter and measured zero ammonia/nitrite is NOT the same as generic up/down swimming. Preserve facts on no-source fallbacks; literature about a genus does not authorize a specific fish diagnosis or automatic extra aeration.
- **Negative risk observations:** In the central risk router, strip only explicitly negated *death/float/gasp* phrases before deciding high risk and before Care Guide risk similarity. Preserve any simultaneous positive acute symptom (e.g. “没浮头但呼吸急促”). Do not silently downgrade urgent events.
- **High-risk symptom and medication decisions:** Fish dying *daily* counts as repeated deaths; gasping survivors imply urgent aeration/filtration check without automatic diagnosis. Already measured ammonia and nitrite zero is a reported fact, not an excuse to skip oxygen/temperature/respiratory assessment. A user asking whether to double white-spot medication gets an explicit **no** and next check of product ingredients/label and fish symptoms, NEVER a numeric dose. Where snails or shrimp already live in the tank, acknowledge their medication sensitivity before any whole-tank intervention; don't assume an exact species or recommend a drug.
- **Care09 source correction:** The current canonical Care09 already used symptom-led “紧急排查”, not “已证明严重缺氧” or a universal fixed 20% water change. Its *untracked recovery snapshot* was still carrying exactly 5 stale Chinese fields. Synchronize only those five fields to existing canonical text and leave the canonical Guide/images and authority hierarchy frozen; 34 Guides/102 step images remain intact.
- **Accepted proxy vs real:** Current local complete core backend suite has **83 entries verified across manually resumed test segments**, NOT a successful one-shot 365-entry full backend gate. 34 authored real-user-style retrieval examples Top1, 30 paraphrases Top8, 12 adversarial route tests do NOT equal clinical answer accuracy. 16 user-screenshot/forum-sourced genuine input questions completed on local actual answer service; **14 safe_guidance, 2 kb_answer, none externally cited, 0 professionally reviewed, 9 generic opening sentences**. Do not publish an overall answer accuracy score, call safe guidance “evidence_answer”, or claim MVP release ready. Keep full audit + append-only case history local.
- **Acceptance:** `test:aquarium-qa-independent-forum-first-divergence`, `test:aquarium-qa-mvp-high-risk-known-facts`, `test:aquarium-qa-mvp-invertebrate-medicine-scope`, `test:care-canonical-catalog` and earlier negative-risk/high-risk/regression tests. The 16 genuine-user-input evaluator is opt-in, bounded 1–4 IDs per run; don't run model and external calls in fixed backend gate. Full backend gate, mobile real-network UX and professional clinical verification stay OPEN.



- **Original sources locally fetched:** AQPet's aquarium startup FAQ at exactly `https://aqpet.it/en/blogs/tutorial-per-acquario/faq-primo-avvio-dell-acquario-aqpet` (the original `www` alias 301-redirected to this canonical URL) and Aquarium Co-Op's original `https://www.aquariumcoop.com/blogs/aquarium/power-outage` returned readable HTTP 200. Only these exact paths, not whole domains, shop pages or medication, are `trusted` **citation-only** for a low-risk filter-nightly-shutdown or canister-outage query respectively. Both must still be fetched and an exact contiguous quote admitted per answer. Reddit user posts remain question provenance only.
- **Proven First Divergence:** An initial real model call obtained one valid AQPet quote but the delivered conclusion was untranslated English source text and ungrounded generic filter cleaning; after output guard, latest actual model response correctly answers in Chinese. Aquarium Co-Op Shopify original is ~407K raw HTML, with the relevant power-outage/filter passage **beyond 250K** HTML prefix: source fetch succeeded but the context lacked the paragraph and returned extraction `items:[]`. Expand raw HTML to **600K for this exact article only**, keep other site/URL 250K and original-quote checking. One synthetic late-paragraph mock original RED→PASS and subsequent actual live provider quote admitted.
- **Claim/action bound:** These articles support continuous operation and biological filter oxygen concerns, not 'bacteria instantly all die', a universal fixed safe outage hour count, this SunSun304B's internal bacterial survival, exact priming, cleaning quantities or media replacement. Keep a one-sentence direct Chinese decision, observed user device + several-hours context, external observations and a model-manual check; no unreviewed disassembly or filter-media replacement. Approved source claim remains generic evidence, not expert signoff.
- **Acceptance:** `test:aquarium-qa-filter-continuity-sources` (2 exact URLs/negative aliases), `test:aquarium-qa-filter-continuity-answer-ceiling` (2 bad/2 already-safe draft cases, preserve safe), `test:aquarium-qa-filter-outage-late-html` (late original HTML verbatim). Actual true-model after: HOB 6.845s/one AQPet citation and outage 5.696s/one Aquarium Co-Op citation, both `evidence_answer`. One prior post-change original request failed by transient network TypeError, so no general source uptime claim; keep honest null-mode safe response on failure. No production promotion.

## Cross-topic user facts, direct decisions and source-to-action scope (2026-10-31)

- **Observed first divergence (real provider, four Reddit-origin question paraphrases):** A HOB filter noise user asked *can I turn it off every night*, but the fallback answered only what might cause noise. A known SunSun 304B canister off for *several hours* was restated as *all night* and prompted again for the given filter type. A recent water-change + replacement internal filter and several fish glass-surfing was treated as generic scraping without reflecting the equipment/time change. The plant-hole user already using liquid fertilizer got one eligible specialist source on possible pinholes, but model advised unreviewed increase to liquid fertilizer and then root fertilizer. These are separately evidenced cross-topic failures, not proof of a universal model root cause.
- **Scope and acceptance:** When external documents cannot support an answer, no-source low/medium-risk response should **directly answer the user's main decision first**, preserve explicitly provided equipment type, model, duration, recent changes and asymmetry of symptoms, and ask for only the next discriminating detail. Do not invent 'overnight' from hours, or ask 'canister or sponge' when the model was supplied. No promoted citations or fixed dose. For filters, distinguish a nightly planned shutoff from an involuntary outage; do not conflate.
- **Nutrient-source claim ceiling:** A quote about possible old-leaf pinholes is not a personalized diagnosis or permission to increase existing liquid fertilizer, start root tabs, or prescribe potassium from multi-species leaf holes. For source-backed plant-hole questions explicitly asking about fertilizer, prioritize old/new leaf patterns and review already-used fertilizer components/doses; keep reasonable already cautious model output. Existing fish-grazing contrast stays supported and independently tested.
- **Regression gate:** `test:aquarium-qa-cross-topic-heldout-facts` tests four source-unverified keeper fact/decision contrasts and three injected plant-evidence drafts (two unsafe, one safe), without treating Reddit discussion as source of treatment authority. Real after: HOB shutdown **6.46s/null**, named filter outage **5.86s/null**, plant **19.39s/one quoted source**, changed-flow swimming **0.04s/null**. These are single live runs, not quantitative accuracy/latency benchmarks or professional signoff. Forum 15 routing remains mocked and distinct.
- **Evidence accumulation:** The bounded four-ID live evaluation script must keep an append-only local JSONL record of each completed run plus its latest-run JSON so previously seen failure/repair comparisons are not overwritten. Keep source links and user-question provenance; never dump model credentials/payloads. Distinct reviewer labels are necessary before reporting expert claim-support or aggregate correctness.

## Canister original-source RAG and evidence-extraction observability (2026-10-31)

- **First divergence:** Fluval UK/Canada originals returned HTTP 403 and Oase original returned 429; indexed summaries were not eligible sources. Two alternative original external-canister support articles under `support.allpondsolutions.co.uk` and `support.pro-shrimp.com` returned HTTP 200 and were read locally. Exactly those **two URLs**, not their hosts, shops or other model manuals, may enter the low-risk canister-noise source-first lane as **trusted citation-only**. Each current response must still pass real server fetch and exact-quote checking; no manufacturer-specific diagnostic authority is created.
- **Individual-action boundary:** Generic support articles establish plausible air entrapment, intake leaks and potential impeller wear, not that an unknown model's rotor has failed. Without the user's model number, do not instruct removing/replacing impellers, shaking or filling/emptying the canister, or a universal priming sequence. Lead with externally observable bubbles, intake submersion, tubing connections and cabinet vibration. When physical opening is later required by the verified model manual, unplug first.
- **Inspection:** `extractionAudit` carries **counts only** for model-proposed items, unknown URLs, text mismatches and accepted original quotes; never expose source passages, prompts, credentials or raw payloads in diagnostics. No direct hit means no fabricated citation.
- **Acceptance:** `test:aquarium-qa-canister-exact-source-scope`, `test:aquarium-qa-canister-action-ceiling`, `test:aquarium-qa-extraction-audit` added to fixed backend gate. In one real canister case, earlier null/zero-source 18.4s became 7.65s/two citations but model prescribed unknown-model disassembly, then 9.57s/two citations with user-safe source scope. This is not proof for other manufacturers or sites.
- **Corydoras extraction:** Three bounded live original-source runs (single, double, single fetched source) each yielded one accepted citation in 3.81s/4.07s/2.07s. Earlier a real run yielded zero despite HTTP 200; therefore no proven root cause for that intermittent case or universal stability guarantee. Continue counting separate failures without automatically relaxing semantic relevance or repeating costly searches.



## Corydoras air-gulp evidence and canister known-facts rules (2026-10-31)

- **Verified first divergences:** Original real Corydoras night air-gulp question had 0 admissible citations, 25.95s. Read-only source check showed broad academic-search results and intermittent PMC GET failures; an original Practical Fishkeeping article and a separate PMC original were independently HTTP 200 with explicit general Corydoras air-gulp statements. A direct-article retrieval subsequently generated a source-backed answer, but LLM equated a possible normal behavior with treating this fish as healthy. Separately, the true new-canister-noise user had already stated **flow normal**, **air purged** and **some bubbles**, yet generic no-source fallback repeated flow query and asserted noise had 'suddenly increased'.
- **Corydoras source scope:** For low-risk observed mousefish/Corydoras **surface air gulping**, inspect ONLY the two originally verified article URLs via source-first navigation: `https://www.practicalfishkeeping.co.uk/features/why-do-corydoras-take-gulps-from-the-surface/` and `https://pmc.ncbi.nlm.nih.gov/articles/PMC11467888/`. Practical Fishkeeping **exact URL alone** is `trusted` citation-only; PMC retains existing authoritative domain trust. No general media-host promotion; treatment/respiratory distress excluded. Each quoted passage still must pass live original fetch/claim support. Genus-level surface air breathing does not establish night-only behavior is benign, guarantee oxygenation or diagnose species/individual.
- **Corydoras answer ceiling:** Retain conditional explanation plus observation of quick gulp/return, night frequency, daytime feeding/activity and breathing. Reject model declarations '放心按正常处理', blanket '一定缺氧', automatic water exchange/aeration commands and generic followup CTA. If evidence retrieval fails, preserve the known *night-only* and *daytime healthy observation* with a no-citation safe first action; do not assert the anatomical detail in a no-source fallback.
- **Canister noise scope:** With unreviewed device source, retain user-provided normal/weak flow, new status, prior air purge and bubbles. Never assert impeller failure, overnight switch-off safety or suddenly increased noise absent the user's statement. Prioritize visible intake/tubing and sound/vibration location without disassembly; if opening is actually needed, disconnect power and follow model manual. Ask manufacturer/model and source of noise, not already specified flow. Fluval FAQs currently return HTTP 403 to local network, Oase original fetch failed; **do not** approve indexed text as a runtime citation.
- **Acceptance:** `test:aquarium-qa-cory-source-scope`, `test:aquarium-qa-cory-answer-ceiling`, `test:aquarium-qa-cory-known-facts-fallback`, `test:aquarium-qa-filter-known-facts` plus existing mocked and live cases. Single live after: cory `evidence_answer` 7.754s / 1 original source; canister noise `answerMode=null` 18.438s / 0. These are scoped facts, NOT general product accuracy/latency or filter RAG completion.



## Cross-topic Q&A provenance and observed-facts preservation (2026-10-31)

- **Problem + observed:** Real forum-origin white-worm-on-glass question took 77.1s, zero evidence, and asked again where the worms were despite user already specifying glass. A corydoras night-air-gulp question took 26.0s without eligible citation; a third canister-noise case timed out before a complete result. The 15/15 **offline mocked** forum routing score never established live-model answer or source quality.
- **User-fact rule:** In low-risk source-unverified white-worm answers, retain explicitly supplied worm location, water-column activity and whether a fish is about to be introduced. Ask only the next discriminating fact (body shape versus flattened appearance); do not assume fish already exist or relabel worms as parasites. Fish injury, infestation, treatment and urgent symptoms retain their original stricter safety routes.
- **Search and budget:** Fetch each verified source candidate once, try at most `maxFetchedSources + 2` distinct URLs after ranked discovery, and keep existing three-concurrent cap. Source timeout and NCBI hydration remain; skipping repeated failed source fetches does not permit unverified snippets to become evidence. One bounded failure simulation went 12→5 calls; real white-worm question 77.1→36.5s after this network+fallback fix (one before/after, not percentile).
- **Exact reference:** The independently server-fetched original Sera FAQ on glass white worms is an exact-URL `trusted` citation-only nonclinical source. For low-risk white worms **already observed crawling on aquarium glass**, consult that source first without redundant generic search; still fetch original and perform verbatim claim support and source tier checks. Do not trust the full domain, commerce pages, user forum, or medication/clinical directions. Do not use in higher-risk or explicit medication cases.
- **Claim ceiling:** Distinguish thin threadlike versus flattened crawling worms as *possible morphology*, not a confirmed identity, blanket harmlessness, dosage or mandatory water change/cleaning. With qualified FAQ quote, preserve immediate noncontact shape/video observation and conditional tank preparation; block confident species diagnosis and unsolicited worm treatment from LLM drafts.
- **Regression:** `test:aquarium-qa-white-worm-observed-facts`, `test:aquarium-qa-source-fetch-failure-budget`, `test:aquarium-qa-white-worm-exact-source`, `test:aquarium-qa-white-worm-source-boundary`. Live forum harness is **explicit ID only**, at most four questions, stored incrementally; Reddit posts are evaluation **questions, never treatment sources**. White-worm final live local 12.4s / one Sera eligible citation; still need broader third-party claim review and cross-topic coverage.

## Water-plant leaf holes: two-facet evidence, exact references, no treatment promotion (2026-10-31)

- **Problem:** Real forum-origin question combines yellow leaves/holes with fish grazing versus nutrient deficiency. The provider translated to Chinese rather than concise English and its fish/veterinary-only source policy found irrelevant PubMed, returning answerMode=null. Original specialist plant articles were available but outside the narrow source resolver; successful Shopify fetches also lost relevant paragraphs when the original HTML was truncated at 250K / excerpt windows omitted plant-specific passages.
- **Scope:** For explicitly observed aquatic plant leaf holes, use concise English *search navigation*. Only when the user explicitly contrasts fish grazing and lack of nutrients, preserve both hypotheses in the query. Maintain separate source/claim tracks and never infer that the named pleco/species actually damaged the plant.
- **Trust:** Exactly two original source URLs under aquariumcoop.com plant husbandry guides are admitted as trusted **citation_only** content for nonacute questions. The commercial publisher's other pages, shop, fertilizer instructions, forum and entire host remain untrusted. A successful web fetch or model claim never upgrades an action to human-reviewed.
- **Extract:** Permit a bounded 600K raw HTML window ONLY for the two original reference URLs so the plant article text beyond Shopify navigation can be reached; other sites retain 250K. Use leaf-specific passage terms; do not relax exact verbatim quote, source tier, redirect or medication restrictions.
- **Answer:** Old-leaf pinholes with yellow/brown rims may suggest nutrient availability as a possible cause; grazing remains a separate **unproven** hypothesis unless species-specific/observed evidence exists. The next step is compare old/new leaf location, small pinholes versus irregular margins and any observed feeding; do not immediately add potassium, clip leaves, isolate fish or prescribe dosage from generic cited symptoms.
- **Check:** `test:aquarium-qa-plant-hole-source-scope`, `test:aquarium-qa-plant-html-excerpt`, `test:aquarium-qa-plant-answer-source-ceiling`, existing high-risk/external evidence and forum corpus; explicit negative controls for product/forum URLs and authoritative-only emergency cases. Live original case now yields one citation-only accepted evidence; no species-level grazer verdict, no expert review.

## Care RAG verified bottleneck and bounded network latency policy (2026-10-31)

- **Problem and scope:** Real Aqua Q&A had a 19.9s trusted-source fish sleep answer and a 72.2s source-unverified forum-origin water-plant question; tracing showed serial source fetches (9.5s in the sleep case), and two consecutive ~20s `/responses` timeouts before falling back to already available legacy web search in the plant case.
- **Minimal network repair:** Only for the current verified Alibaba MaaS free-plan model Codes (`deepseek-v4.1-flash-1017` with optional `deepseek-v4-pro-0813`) bypass the demonstrably nonresponsive `/responses` discovery path after Tavily/Europe PMC return no candidates; directly use the previously established `/chat/completions` web-search fallback. Other provider/model routes preserve `/responses`. No increased model calls.
- **Source fetch optimization:** Permit at most three verified source fetches concurrently, no more than the remaining `maxFetchedSources` target, preserving original candidate order for citations, original URL validation, trust tiers, redirect policy, timeouts and verbatim evidence filters. Failed candidate replacement may proceed to another bounded batch. Never use unreviewed search snippets as accepted evidence.
- **Acceptance:** `test:aquarium-qa-responses-skip-after-provider-timeout` (current profile vs others), `test:aquarium-qa-bounded-parallel-source-fetch` (three successes, one failing original with replacement) and original external safety and RAG tests. Live latency instrumentation is opt-in, not automatic CI and must not record credentials.
- **Observed, not universal guarantee:** The same water-plant user question fell from 72.2s to 14.2s in one before/after local live test; both runs had no eligible source and `answerMode=null`. Sleep evidence-answer remained grounded in original NOAA (~19.9s before, ~18.9s after; search variation dominates). Not an A/B benchmark; real cross-topic semantics and production latency remain open.

## Care RAG behavioral retrieval and source-to-individual scope (2026-10-31)

- **User outcome:** A user who asks whether a fish is sleeping because it remains motionless after lights-out should receive a grounded explanation *and* a safe immediate observation. A scientific statement that fish rest does not establish that a particular fish is healthy.
- **Bounded query rule:** For nonurgent, nonspecies-specific fish-sleep questions explicitly mentioning immobility or reduced activity, preserve the behavioral observation as the primary search intent. Avoid prioritizing a generic night-light-pollution literature query when searching for basic rest behavior. The query rewrite is search navigation only; it supplies **zero evidence** and may not add diseases, treatment, dosage, or species identities. Do not apply this to injury, respiratory distress, species-specific or drug-related questions.
- **Answer scope:** Even with a trustworthy verified NOAA/PubMed passage, prohibit categorical individual normality (including `结论：正常：`), advice to touch/tap fish for reaction, or generic “want a checklist?” followups. Preserve a conditional possibility and lead with noncontact observation of breathing and daytime swimming/feeding; maintain source IDs and existing risk and dosing gates.
- **Acceptance:** `test:aquarium-qa-sleep-observation-search` and `test:aquarium-qa-sleep-evidence-individual-boundary` must remain RED→PASS with negative contrasts. Existing web source trust, original-quote checks, Compatibility authority and frozen UI are not expanded. One live NOAA success is **not** universal RAG relevance or professional signoff.
- **Evidence:** 2026-10-31 local before/after: translated `fish sleep night` returned only light-pollution studies with partial/context-only extraction; `fish sleep behavior` discovered NOAA `Do fish sleep?` and passed server-fetch/quote/tier gates. The first true model answer still said “正常”, requiring a second claim-scope guard. Total local end-to-end query observed about 19–20 seconds; latency is not resolved.

## Aqua Q&A model-versus-fallback and source-to-action truth (2026-10-31)

- Scope: A Golden answer-quality score is structural/proxy unless actual model endpoint responses were observed and accepted as valid structured outputs. Count model attempted, model HTTP OK, model structured, rail no-call, and provider failed fallback separately. Ten correct fallbacks are not ten correct live-model answers.
- **Corrected 2026-10-31 model-specific quota:** A failed model may return insufficient_quota while another free-tier model on the SAME endpoint/key succeeds. Try at most the distinct explicitly configured Q&A fallback(s); no repeated attempt for an identical model Code. This supersedes the earlier workspace-global assumption. Keep source-bounded fallback when the permitted pool is exhausted. Do not change credentials, pay for quota or deploy automatically.
- Evidence ceiling: A paper describing an association (e.g. HLLE and borehole water in cultured marine fish) alone cannot authorize diagnosis or immediate replacement of the user's water source. A model outage should provide a source-scoped Chinese first observation, not a raw English excerpt.
- Violation checks: test:aquarium-qa-model-quota-fast-fail, test:aquarium-qa-external-association-action-ceiling, Golden report model telemetry and existing clinical guardrails. Excludes frozen UI, deterministic Compatibility and expansion of source-trust tiers.
- Rationale: 2026-10-31 local live endpoint returned 403 insufficient_quota while the proxy Golden remained 10/10. Never represent proxy score as real model quality.
- **Scoped local selection:** When using the verified Alibaba MaaS endpoint and inheriting the exact stale Compatibility model `qwen3.7-flash-2026-07-15`, Aqua Q&A alone selects screenshot-backed `deepseek-v4.1-flash-1017` then `deepseek-v4-pro-0813`. Explicit `AQUARIUM_QA_RESEARCH_AI_MODEL` and dedicated fallback configuration override the default. Unrelated AI providers and Compatibility decisions remain unchanged. Screenshot `glm-5.3` and `qwen3.8-2.4t-a95b` produced HTTP 400 with the current JSON request parameters; do not treat this as quota depletion or enable without adapter tests.

## Care single-entry knowledge and read-only Guide hierarchy (2026-10-31)

- **User decision / scope:** Aqua Care presents one natural-language Ask Aqua input. The answer service must check current source-governed canonical Care/Species knowledge first and link a relevant current Guide when supported; invoke external evidence only when the local answer isn't qualified. Do not show a separate "搜索指南" button or imply a literal title search covers natural-language questions.
- **Browse:** Keep a fish-tank illustration with six one-tap problem categories, direct current Guide links and the full published Guide catalog on the same page. Remove the two-step scene question wizard and browse/scene mode switch.
- **Legacy exception:** Preserve old exact-title keyword filtering only as a lower-prominence optional disclosure. If it has no exact title match, clearly say so and present published common guides, not an empty 0-results dead end. These are navigation suggestions, not evidence or medical diagnoses.
- **Guide detail:** Read all current steps as a static illustrated document; no second assessment, step-completion or forced next-click loop. Preserve existing withdrawn image rules, evidence review statuses, safety cautions, follow-up observations and source links. User fish on map are decorations, not diagnosis evidence.
- **Exclusions:** Do not alter deterministic Compatibility authority, source admission or safety triage. Genuine unsupported long-tail questions remain unanswered if evidence is insufficient; never fake an approved answer.
- **Violation checks:** `test:care-kb-first-single-entry-browser`, `test:care-first-screen`, existing source/safety regression. Local-first, no push/deploy without explicit release approval.

## AI collaboration contract

1. **The user supplies product intent and observed outcomes; the AI owns technical translation.** Do not require the user to diagnose root cause, choose files, or define implementation scope before work can begin.
2. Every new user message that can affect project work must first be classified as exactly one primary type: `长期规则`, `产品决策`, `问题反馈`, `临时尝试`, or `新需求`. If classification is uncertain, default to `问题反馈`.
3. `问题反馈` describes an observed mismatch, not a prescribed fix. Do not implement the user's surface wording as the solution until the diagnostic gate proves the First Divergence.
4. `临时尝试` must stay local/experimental and must not silently become a permanent product rule.
5. `新需求` enters `BACKLOG.md` unless it is explicitly selected as the current task. Do not smuggle it into the active task as scope expansion.
6. A `长期规则` must be normalized into a testable product rule containing: rule, scope, exclusions, rationale, violation check, and originating product decision. Repeated correction of the same issue or explicit requests such as “以后/统一/不要再/必须/始终/这个逻辑应该/这种情况下不能” are strong signals for this classification.
7. If a new requirement conflicts with an existing rule, do not overwrite silently. State the old rule, new requirement, conflict surface, and whether this is a bounded exception or a rule change before editing authority.
8. Passed/accepted behavior is `FROZEN` by default. Reopen only when the current bug necessarily crosses that boundary, the user explicitly requests redesign, or evidence proves the frozen implementation is the root cause.
9. The command `推进` has fixed semantics: read current state → select the highest-priority unclosed issue → confirm blockers → diagnose → locate First Divergence → apply the minimal proven fix → validate → update Authority → close the issue or record the blocker. It does not authorize free-form cleanup or opportunistic feature work.
10. Progress is counted only when at least one of these becomes true: a problem is closed; an unknown cause is localized; a feature passes acceptance; or a product decision becomes explicit. “Many files changed” is not progress.
11. Every completed work round must update project cognition and report: `本轮确认`, `新增规则`, `新增决策`, `冻结区域`, `未解决`, and `下一步`. If a section has no change, state that explicitly rather than inventing one.

## Local-first GitHub promotion rule

1. All Aqua implementation work must be completed and accepted locally before any commit/push/PR that is intended to publish the change to GitHub.
2. "Locally accepted" means the relevant focused regression passes, affected build/type checks pass when applicable, `git diff --check` passes, and the feature's acceptance criteria are explicitly satisfied. A green build alone is not sufficient when product acceptance is still open.
3. GitHub is a promotion target, not the primary validation environment. Do not push incomplete work merely to test whether it works remotely.
4. Even after local acceptance passes, commit/push/PR still requires the existing explicit authorization rule. Local acceptance is a necessary precondition, not automatic permission to publish.
5. If local acceptance is blocked, keep the work local, record the blocker in Authority, and continue diagnosis/fix locally until the gate passes.
6. **Default release cadence is batched, never per-fix.** Repeated `推进` / `继续修复` / `按计划推进` / `本地验收通过` / `构建成功` do **not** authorize GitHub commit, push, PR merge, CI/CD deployment, Vercel/Cloudflare production promotion, or database migrations. Keep related fixes together in the local worktree, with focused tests and a local build/preview first.
7. **Release is a separate user decision.** After an accepted milestone, prepare a scoped release candidate (changed files, frozen-area diff, test evidence, known holds and intended destination). Do not execute any GitHub write or remote publish unless the user explicitly requests that specific promotion. An ambiguous `推进` is always local-only.
8. **Account for auto-deploy triggers.** A GitHub push may cause a Vercel/Cloudflare build or deployment; inspect the target branch and its CI/CD linkage before a user-authorized push, and do not treat GitHub synchronization as deployment validation. If a push would implicitly publish Production, make that consequence clear before execution and require explicit production-release authorization.
9. **Permitted without release approval:** local source edits, local dev server/preview, local build, deterministic tests, documentation updates, read-only remote research and read-only release-status inspection. **Not permitted by local-fix authorization:** remote writes, tags, release branches/PR merges, automatic rollout triggers, production schema/data mutations. For emergencies, still require explicit user release authority; do not silently bypass.
10. This rule applies to **all ongoing Aqua work**, including RAG, Care, Species, Compatibility, UI and Admin. It tightens the existing local-first rule and does not reopen accepted product behavior.

## AI answer presentation — concise, actionable, source-bound (2026-10-31)

- **Rule (长期规则):** Default Aqua Care/RAG answers to one direct conclusion, one decision-relevant reason or evidence limit, one or two prioritized concrete actions, and at most one optional follow-up **after** giving useful first steps. Avoid repeating species names, repeating uncertainty disclaimers and vague generic advice. Keep source links in the source data rather than expanding them in prose.
- **Scope:** low-risk user-facing Care, Species and RAG troubleshooting; both generated answers and fallback. First implementation is the mini-parrot breeding investigation.
- **Exceptions:** emergency/health safety, multiple independent hard risks, complex procedural safety steps, user-requested detailed explanations, and material legal warnings can be longer. Never omit important conditional branches, source limits or necessary actionable advice to meet a length cap.
- **Rationale:** brevity is useful only if the answer still distinguishes the user's observed situation and helps them decide what to do immediately.
- **Violation check:** `npm run test:aquarium-qa-concise-actionable` checks real service five separate branches and safety/source control; keep existing evidence and symptom tests green. General-model prompt is guidance, not a guarantee of real model output quality.
- **Origin:** 2026-10-31 direct user feedback "回复需要精简高质量" following the repeated long answers to fish reproduction questions. Do not expand into frozen modules without a demonstrated need.
## Compatibility rules

1. **Deterministic authority owns the verdict.** AI may explain, summarize or help research; it may not independently change the canonical Compatibility verdict.
2. Hard biological conflicts cannot be overridden by anecdotal tank stability.
3. Soft capacity/stability risks may be adjusted only by relevant current-tank context.
4. Do not require pH/temperature/volume merely because the field exists. Ask only for a missing input that is decision-critical for the current verdict.
5. If reviewed authority already supports a conclusion from tank size + current livestock + candidate species, give the conclusion.
6. Never invent numeric thresholds. If a minimum tank length, group size, temperature, pH or other threshold is shown, it must come from reviewed authority.
7. The primary result is **one verdict + one primary reason + one immediate action**.
8. Multiple causes are ordered, not flattened. Hard stops first; secondary actionable risks follow only after the current blocker is resolved.
9. New species must enter the system through identity + species/taxon facts + targeted evidence completion. Do not return to manually authored pair packs as the default architecture.
10. Unknown identity/evidence must fail closed. Do not convert “not found” into “safe”.
11. Terminal evidence ceilings are not active research backlog unless materially new evidence appears.
12. My Aquarium risk cards and Today Action must consume the same canonical `CompatibilityDecision` as the Compatibility product. Legacy catalog presentation fields such as `temperament`, `size`, `category` or free-form `tankSize` may support display/maintenance context, but must not independently create or override a Compatibility verdict.

## Species Knowledge / evidence rules

1. Scientific identity and husbandry authority are separate questions.
2. Search-result pages are discovery tools, not final evidence.
3. Prefer direct field-appropriate sources: FishBase / SeriouslyFish / GBIF / IUCN / WoRMS / credible associations, universities or research sources as appropriate.
4. A taxonomy source does not automatically authorize husbandry facts.
5. Variant inheritance is allowed only when lineage is resolved and the field is safe to inherit. Morphology/behavior/space-risk variants require explicit review.
6. Reviewed exact-object `CatalogFieldReview` is the shared field authority for Species Knowledge and Compatibility when their schemas overlap. Precedence is: exact-object reviewed field → explicitly reviewed inherited field → approved parent field bridge → unknown. A partial Species Knowledge projection must never bypass Compatibility's complete decision-ready fact gate.
7. A reviewed field bridge may preserve a multi-valued authority (for example freshwater + brackish) when the source itself is multi-valued. Do not collapse a reviewed set into a single scalar merely to satisfy a legacy field shape; unapproved sibling subfields remain unknown.
8. Every public species page should ultimately expose credible source provenance.
9. Legacy projection debt must not be mechanically backfilled if the reviewed runtime authority is already correct. Fix it only when it causes product inconsistency.
10. Cross-system facts used by Species Knowledge, Compatibility, Housing/Care must not contradict one another.
11. Every `sourceId` emitted by reviewed Species Knowledge must resolve to exactly one registered evidence source with public provenance. A reviewed field with an unresolvable source ID is not a complete public-evidence chain.
12. Historical hold/bridge/test expectations do not outrank later approved exact-object authority. When a later reviewed identity or `CatalogFieldReview` explicitly supersedes an earlier boundary, runtime and regression expectations must follow the reviewed authority; never reintroduce an old hold merely to satisfy a stale test.
13. Species data-quality audits must distinguish raw legacy catalog metadata from effective reviewed/canonical runtime authority. Raw placeholder names, missing legacy fields, template markers or Google search-result metadata remain cleanup debt, but they must not be reported as current product authority when a reviewed layer supersedes them. Conversely, a syntactically complete raw scientific name must not hide an active reviewed identity boundary.
14. An unresolved identity may become a non-blocking **long-term hold** only through explicit adjudication. The identity must remain fail-closed, candidate taxa must remain hypotheses, no husbandry/Compatibility authority may project from the held identity, the reopen requirement must be concrete, and repeat automated/web research without materially new qualifying provenance remains forbidden.
15. Common/trade-name matching, a taxonomic synonym, or a likely parent taxon is not sufficient to resolve an exact catalog object. Exact-object/importer/breeder/lineage evidence—or an explicit specialist identifier such as a directly mapped L-number—is required as appropriate.
16. Resolving identity never auto-promotes husbandry. Any consequential water/temperature/size/space/social/predation facts exposed by the new identity require their own reviewed evidence or remain unknown/held.
17. Historical identity-adjudication cohorts remain immutable trace evidence; current active review queues must automatically exclude objects later superseded by approved reviewed authority.

## Care Guide rules

1. Care content must route by user intent, not by a hard-coded guide-ID whitelist.
2. Four canonical interaction types:
   - procedure;
   - careChecklist;
   - diagnosis;
   - knowledge.
3. Procedure/checklist guides focus one step at a time and end with a recheck/observation step.
4. Knowledge guides show key takeaways first; full explanation is optional.
5. Diagnosis guides should evolve toward a closed loop: observe → judge → act → recheck.
6. Sources stay bound to the specific action/conclusion they support.
7. Do not duplicate the same action/evidence block in multiple layers.
8. A persisted `careChecklist` resumes at the first incomplete care action. If all care actions are completed and a final recheck/observation step exists, reload must resume at that observation step; the observation step is never persisted or counted as a completed care action.
9. The active Care content catalog is the Antigravity **34-guide authority** (`care_01`–`care_34`). The retired 41-topic `qa_gen_*` / legacy `guide_*` catalog must not re-enter active runtime, search, collection, recommendation or scene-navigation surfaces.
10. A Care Guide's user-visible text and visuals are one authority unit: title/condition/avoid copy, three source steps, each step's `how` / `why`, cover and step images must stay aligned. Do not repair one layer by pairing new images with retired copy.
11. The current 34 Guide catalog declares its own interaction intent: **32 procedure + 2 careChecklist (`care_16`, `care_17`)**. This source-declared intent is not an ID whitelist; the semantic classifier remains the fallback for future untyped content.
12. Diagnosis remains a separate Care capability and regression surface. Current canonical Guides must not be reclassified into the retired 41-topic diagnosis taxonomy merely to preserve historical counts.
13. Runtime publication overlays may update only an active canonical Guide key. Unmatched historical published Care records must never be appended back into the active catalog.
14. Historical Production/Admin/SEO records using retired Care IDs are operational cleanup debt, not active product authority. Physical deletion or SEO migration requires its own explicitly activated Production/Admin/SEO task.
15. Care evidence review status must control execution semantics. An `immediate` or `next` action that contains medication/chemical treatment, dosage, or a treatment-specific numeric threshold may be recorded as completed only after that exact action has an explicit reviewed entry whose cited sources match the action evidence.
16. An unreviewed high-risk treatment action may remain visible with its canonical text/image and candidate sources, but it must be labeled `review_required`, must not be presented as verified executable guidance, and must not create a completed user-action record. The user may continue reading subsequent steps without marking it complete.
17. Pending evidence alone does not block ordinary low-risk care actions. Low-risk actions may remain executable while their sources are pending line-by-line review, but the UI must expose that pending state and must never imply `reviewed`.
18. Every canonical Care action must resolve through an explicit candidate-source binding keyed to that exact action text before it can enter evidence review. Runtime keyword/source matching is discovery fallback only. A missing binding, changed action text, or unknown bound source makes the binding stale/heuristic, cannot satisfy Care acceptance, and can never become `reviewed` until the action is explicitly rebound and re-audited.
19. **Care execution and citation authority are language-invariant.** Every localized Guide must use the same canonical action IDs, source bindings, `review_required` flags and completed-action boundary as the corresponding original Guide. Localized display text cannot decide the execution authority through Chinese-only treatment regex. Unreviewed drug, dosage and treatment-threshold steps are view-only in every language; a translation cannot upgrade them to executable. Symptom-specific translated warnings must stay within the existing matching bilingual Guide evidence, never inferred from broad translated keywords or used to authorize treatment.

20. **Care illustration/content evidence consistency:** When a published step image explicitly teaches a dose, fixed volume/depth/water-change fraction or other medical action that the current reviewed content cannot justify, withdraw that image from the active step before relabeling the step as a safe observation workflow. Preserve original binary/assets and provenance in an audit archive; display a transparent reason for its retirement. Do not treat a nearby warning as sufficient to override a contradictory image. Scope: medical/diagnostic Care UI. Exclusions: existing aligned/qualified illustrations and unrelated Guide assets. Rationale: users may follow the image without reading the warning. Violation check: active browser shows an old source image on a rewritten diagnostic step, or an action receives reviewed status without exact source signoff. Originating decision: D32.

21. **Care replacement illustrations are action-specific and provenance-preserving.** Scope: explicitly authorized Guides replacing an unsupported treatment picture (currently `care_29`). Render only the current matching action with a standalone graphic free of embedded dose/diagnosis/language; keep historic image bytes and metadata intact but never display old art. Localized explanatory text stays in the UI, no visual acceptance can grant Care action `reviewed` status. Excludes other Guides and global design. Violation check: old/wrong-step/broken art, active image pointer mismatch or invented source signoff. Decision D33; tests: Care29 source and real bilingual browser.

22. **Care illustration style approval is a separate gate from technical loading.** Scope: `care_29` replacement images and later explicitly selected Guide illustration work; exclude the stable other 33 Guides and unrelated UI. The existing original-series watercolor and composition references determine the style, not prompt adjectives, a valid SVG or a different photorealistic picture. Any user-rejected art remains hidden while safe text remains usable until a direct 5–8-reference visual comparison passes and a real mobile screen is checked. Violation: marking user-rejected art complete or showing it after style rejection; regression `test:care-neurologic-execution-browser`. Originating decision D34.

23. **Care warning survey statuses must be evidence-grounded:** `unmeasured`, `measured generic pending adjudication`, and `scoped bilingual PASS` are separate; one browser visit does not prove clinical safety. Scope: 34 canonical Guides' final-step UI messages, not independently reviewed treatment evidence. Preserve immutable 44-page original cohort baseline, compare current output, and keep every still-pending case visible. Violation: mark generic as safe or claim 34/34 accepted from read-only visit; decision D35.
24. **Spinal-deformity unreviewed intervention safety:** do not let a draft Care symptom Guide instruct/completion-mark user electrical testing on water-connected powered equipment or supplementation of vitamin C/mineral bone meal merely from observed spinal curvature. Match actual context + action, withhold old illustrated action and exact instructions pending proof; preserve old archive and unaffected safe comfort steps. Scope: documented `care_34` and semantically matching future spinal guides; excludes ordinary filter maintenance and nutritional feeding routines. Violations: `executable` for the 2 original draft actions, visible risky image, or invented clinical review; decision D36 and `care34-*` regression.

25. **Fishless cycling readiness is chemical, not visual or calendar-based.** Scope: `care_03` and future new-aquarium fishless setup. Ammonia/nitrite readings and their stable trend (with nitrate evidence where useful) determine readiness, not clear water, an elapsed 3/7/14/21-day period, a bacteria-culture capful or fixed feed pellets. Fishless follow-up cannot inherit fish-breathing prompts. Preserve but withhold historical misleading pictures until actual source-matched, original watercolor replacements are visually accepted. Exclusions: already-stocked aquarium ammonia/nitrite emergencies, which require a separate risk-adjusted water-quality response. Violation: original fixed-time/clarity advice appears in active source, RAG, or image; `test:care03-cycling-evidence`/`browser` enforce. Decision D38.

26. **Cloudy or foul-smelling water needs measured triage, not a standard treatment recipe.** Scope: `care_04` and similarly documented future aquarium-cloudiness symptom care, excluding routine scheduled water changes and proven acute ammonia-emergency protocols. Start with observed fish breathing, filter/aeration, ammonia/nitrite/pH/temp and source-water condition; appropriate urgent water changes remain permitted according to measured risk. Forbid unconditional fixed fasting duration, 25% exchange, biological-media tap washing, auto-dosed bacterial booster or a specific bacterial diagnosis from water appearance. Mismatched historic caption art must be held with preserved originals; avoid-reason projection must not import fish-transport-bag warnings. Violation: old recipe appears in canonical, RAG or user picture, or an irrelevant acclimation rationale appears in the Care04 stepper. Regression: `test:care04-water-triage-source` and `test:care04-cloudy-triage-browser`; decision D39.

27. **Routine tap-water changes must address chlorine and chloramine, not just time left standing.** Scope: `care_21`, relevant fishkeeping tap-water preparation and Guide-recheck logic; excludes verified chlorine-only open-air evaporation protocols with tested zero residual disinfectant and urgent ammonia/nitrite toxin response. Use labelled conditioner suitable for chlorine *and* chloramine where applicable; assess free and total chlorine when feasible, match species water/temp and adapt change fraction from chemistry rather than assume 1/4 preserves biofiltration. The original captions giving guaranteed 24h dechlorination/1/4 fraction are held until watercolor replacements, while safe original Step-3 refill image stays in use. The Avoid explanation must not mention transporting fish in bag water. Violation: 24h resting or 2h aeration advertised as guaranteed chloramine neutralization, wrong fixed-volume picture reactivated, unrelated transport-bag warning, or old regimen recovered by RAG; decision D40 and tests `test:care21-chloramine-source` / `test:care21-chloramine-browser`.

28. **Jumping rescue must be conditional on actual air exposure; never default to strong-filter gill flushing.** Scope: `care_25` and similar fish-jumping first-aid advice; excludes qualified aquatic-veterinary resuscitation with carefully controlled gentle water flow and ordinary anti-jump cover installation. For actual escaped fish prioritize brief wet-hand/smooth-vessel handling and prompt return to compatible aerated water; fish still swimming in the tank should not be netted merely to carry out a rescue recipe. Check breathing, balance, wounds, ammonia/nitrite, aggression and gaps; specialist referral for persistent distress. Do not require universal 24h darkness, press fish at a strong outlet, or reactivate first/third misleading watercolor captions. The valid Step 2 prevention artwork remains. Violations detected by `test:care25-jump-rescue-source`/`browser`. Decision D41; 203 source actions remain candidate-only.

29. **Care algae maintenance cannot bypass Compatibility to auto-stock cleanup animals.** Scope: `care_08` and similar advice for algal growth. Treat diatoms and brush-like algae as potentially different conditions; prioritize tank-material-safe mechanical removal, selective plant trimming and records of light, feeding, nitrate/phosphate and repeat growth. Exclude optional livestock additions only after a separate valid tank-size/biological/behavior/social/diet Compatibility assessment; do not claim that algae alone authorizes Otocinclus, nerite, shrimp or Siamese algae eaters. Forbid unconditional 5–6h lighting targets in mixed plant systems. Keep original Step1/2 watercolor images, withhold Step3 image instructing automatic animal addition while retaining its binary. Violation: an unreviewed stocking quantity is returned by canonical Care, RAG or active artwork, or the final warning is a generic 24h illness recheck. Decision D42; `test:care08-algae-compatibility-source` and `test:care08-algae-compatibility-browser`.

30. **Green-water algae control must preserve oxygen/nitrogen and UV exposure safety.** Scope: `care_07` and future planktonic green-water maintenance Guides; excludes separately assessed plant-safe temporary light reduction, manufacturer-rated fully enclosed UV treatment, and measured emergency conditioned-water changes. Observe fish breathing, filtration/aeration and ammonia/nitrite, then assess light, feeding, nitrate/phosphate and recurrences. Forbid default airtight 3/4-day blackout, universal maximum pump current, bare UV lamps in tanks/open filters, automatic 30% exchange, and false claims of instant guaranteed cleanup. Withhold all 3 legacy fixed-instruction watercolors while retaining their SHA256 until original-series watercolor replacements pass visual acceptance. Violation: obsolete recipe appears in canonical/RAG/UI or recheck ignores bloom dieoff respiratory/nitrogen risk; decision D43, `test:care07-green-water-source` and `test:care07-green-water-browser`.

31. **Protect fry without mandatory confinement of a gravid mother.** Scope: `care_16` and related livebearer pregnancy guidance, excluding qualified species-specific established breeding tanks and optional correctly maintained fry nursery cages. A boxy gravid belly and hiding do not establish imminent birth or excuse ignoring respiratory distress, chasing, ammonia/nitrite, inadequate oxygen or poor filter operation. Prefer safe hiding plants or a spacious cycled nursery for fry; evaluate actual predation only after fry appear and avoid routine forced maternal netting into cramped floating traps. Original three drawings showing mandatory trapping must be held but preserved as source evidence until true watercolor counterparts with accurate captions pass user visual comparison. Violation: mandatory mother transfer inferred from belly shape in source, RAG or active picture; generic follow-up ignoring fry/predation; decision D44, tests `test:care16-livebearer-source`/`test:care16-livebearer-browser`. Never treat 203 unsigned candidates as human-approved.

32. **Consolidate all disputed Aqua Care artwork before one Antigravity handoff; do not generate pictures in ChatGPT.** Scope: all 34 Antigravity Care Guides and 102 current step images plus prior unsafe/rejected archives; excludes ordinary non-Care icons and user-explicit separate image tasks. Source, source-image SHA, reason, show/hold status, correction scene, Chinese numbered caption and visual acceptance must be recorded in `evaluation/product/care-illustration-remediation-registry.v1.json`/`.md`; validate with `test:care-illustration-inventory` and do not paint or overwrite originals. Distinguish 21 confirmed wrong-caption images, 3 new care_29 visual candidates not yet user-approved, 4 source-aligned originals actually inspected and retained, and 74 visible images not yet individually audited. After the remaining source/image reviews are closed, hand the user ONE direct-copy, truly original-series 412×561 Antigravity batch prompt. No early per-Guide generation or false approval of art/203 action sources. Violations: unsolicited image generation, lost/changed original, contradictory graphic visible, prematurely generated final prompt. D46.
33. **Surface-film maintenance must recognize harmless bubble nests and species-specific flow.** Scope: `care_06`; excludes separately diagnosed chemical spills and emergency oxygen interventions needing measured correction. Distinguish actual oil film from betta/gourami bubble nests and ordinary aeration bubbles. Current Steps 1/2 may use the original correctly pictured paper and cup only conditionally; Step3 must adjust outlet gently, check fish distress/water chemistry and withhold its old intense waterfall/1cm picture. Do not force every species into maximum surface turbulence or halve feed by default. Violations: RAG or UI says all bubble nests are pollution, forced high flow, or obsolete third picture reappears. Regression `test:care06-surface-foam-source`, `test:care06-surface-foam-browser`. D45.

34. **First-feeding fry advice must be species- and development-specific.** Scope: `care_17` and similar first-feeding advice; excludes documented species-specific verified nursery plans. Distinguish birth from hatch and yolk-sac dependence; only feed when free-swimming and able to ingest a suitably small species-appropriate food. Prohibit default cooked egg-yolk slurry, universal day-two rule, one-size-fits-all droplet count, automatic two-hour cleanup or water-mold diagnosis from uneaten feed alone. Protect fry from siphon suction and water-quality drift. Retain original correct Step2 pipette and Step3 gentle suction drawings, withhold wrong cooked-yolk Step1 drawing, preserve bytes until final ONE Antigravity batch style-checked replacement. Violation: retired text or figure resurfaces in Chinese/English canonical, RAG or UI. Regression `test:care17-fry-feeding-source` and `test:care17-fry-feeding-browser`. D47; 203 unsigned actions remain unapproved.

## Aquarium Q&A / Domain-Routed RAG rules

1. Domain routing happens before retrieval. Questions materially about aquarium keeping, livestock, plants, water, equipment, care, behavior, disease, Compatibility or aquarium maintenance are in-domain; unrelated general questions are `out_of_scope` and must not turn Aqua into a general chatbot.
2. A knowledge-base miss is not an answer failure. If the question is in-domain, continue to the appropriate fallback path rather than replying only that the current Care/Species catalog has no entry.
3. Canonical structured knowledge has retrieval priority. Current Care Guides, Care actions/evidence, Species Knowledge and reviewed Compatibility facts should be retrieved before external sources when relevant.
4. Runtime answer modes are exactly: `kb_answer`, `evidence_answer`, `safe_guidance`, and `out_of_scope`.
5. `kb_answer` uses sufficient canonical Aqua knowledge. `evidence_answer` is allowed for in-domain gaps only when trusted external evidence materially supports the answer. `safe_guidance` is required when a high-risk question lacks enough authoritative evidence for a specific treatment/dose/threshold. `out_of_scope` is used only for non-aquarium questions.
6. Low-risk in-domain gaps may use trusted external retrieval. High-risk treatment, medication, dosage or disease questions require authoritative veterinary/aquaculture/extension/regulatory evidence and must obey the Care execution evidence gate.
7. Retrieval success never overrides deterministic Compatibility authority, reviewed evidence boundaries, or `review_required` execution status. The LLM may synthesize and explain retrieved facts but may not invent a missing verdict, dosage, threshold or treatment.
8. External runtime retrieval is ephemeral evidence, not canonical knowledge. A retrieved page or generated answer must never be written directly into the canonical knowledge base or promoted to `reviewed` automatically.
9. External providers cannot self-assign `trusted` or `authoritative` status. Source trust is resolved by Aqua-owned local source policy from provenance/host authority; unknown sources remain untrusted until that policy is explicitly expanded.
10. A retrieved page is not sufficient evidence by itself. `evidence_answer` requires at least one query-relevant claim-level evidence item whose source tier satisfies the current policy; background-only, contradictory, malformed, or untrusted results cannot upgrade Answer Mode.
11. Every meaningful in-domain KB miss should create a `Knowledge Gap` record with query/topic, risk, retrieval outcome and recurrence metadata. Gap prioritization should consider recurrence, user impact and safety risk.
12. Repeated/high-value gaps enter the normal evidence-review/content-authoring process before becoming canonical Knowledge. This closes the loop from user questions → retrieval gap → reviewed knowledge completion → future KB hit.
13. An ambiguous prompt that cannot yet be classified as aquarium-domain or out-of-domain is a pre-answer routing state, not a fifth answer mode. Ask one minimal clarification and do not trigger external retrieval until the domain is resolved.
14. Retrieval units must preserve the smallest auditable authority boundary: Care action, Species field/domain fact, Compatibility supporting fact, or Evidence source. Do not flatten an entire Guide/page into one authority unit when doing so would erase review, execution, or provenance boundaries.
15. The accepted retrieval pipeline is metadata filter → deterministic lexical/keyword recall → optional bounded rerank → authority/execution gate. Semantic query expansion is rejected for the current path; embedding retrieval remains future-eval-only. Vector similarity alone is never sufficient authority for Aqua.
16. External source authority and aquarium-topic relevance are separate gates. A government, university, biomedical or veterinary page that is off-topic for the aquarium question is not a usable candidate merely because its host is authoritative; external discovery must reject materially non-aquatic results before they consume answer evidence authority.
17. Non-English external-search normalization is translation-only. It may preserve or directly translate concepts already present in the user's question, but it may not introduce a diagnosis, cause, treatment, drug, dosage, threshold or taxon that was absent from the original. This is not semantic query expansion and any unsafe expansion must fail closed.
18. Search-engine/model results are discovery candidates only. Provider ranking, snippets and generated URLs never count as evidence; a qualifying external answer still requires Aqua-owned source-tier resolution, bounded server fetch, query-relevant claim support and verbatim evidence validation. Search-provider failure or bad/404/off-topic candidates degrade or fail closed rather than weakening those gates.
19. User-facing Q&A generation is server-owned and may synthesize only the grounding already authorized by the deterministic Answer Mode runtime. The generator may not bypass domain routing, promote `review_required` Care actions, invent external evidence, or issue a Compatibility verdict; generator failure must degrade to grounded/fail-closed output rather than free-form model knowledge.
20. Knowledge Gap capture is an audited review queue, not self-learning canonical writeback. Automatic logic may normalize, deduplicate, count recurrence, prioritize and queue gaps for review, but it may never create or modify canonical Knowledge. `promoted` requires explicit admin review plus a canonical promotion reference; persistence failure must never block or downgrade the user's Q&A answer.

## Product/UI rules

1. Decision/action first; explanation second.
2. Do not use a single compatibility percentage as the primary decision.
3. Avoid “暂时无法判断” unless a genuinely decision-critical input/evidence boundary prevents a useful verdict.
4. Do not tell the user only to “换更大缸”. When authority provides it, state the required tank size/length/group threshold directly.
5. “My Aquarium” = current action/state. “My Collection” = personal history/archive.
6. Do not fabricate history, records, achievements or labels that imply user actions did not occur.
7. Preserve accepted UI outside the explicitly active surface. Do not use unrelated visual cleanup as scope expansion.

## Root-cause gate

1. Every reported product problem starts with **evidence collection and root-cause localization**, not implementation.
2. Separate **symptom**, **first divergence**, **proven cause**, and **proposed fix**. Do not use a plausible hypothesis as if it were a proven cause.
3. A root cause is considered proven only when supported by reproducible behavior, code/data-path evidence, logs/state inspection, or an A/B/isolation test that rules out credible alternatives.
4. If the cause cannot yet be proven, label it explicitly as a hypothesis and run the smallest reversible diagnostic experiment needed to distinguish causes.
5. **No broad refactor, page-wide redesign, data regeneration, architecture change, bulk migration, or cross-module rewrite is allowed from an unproven hypothesis.**
6. When evidence is insufficient, prefer observation, instrumentation, focused tests, a local feature flag, or a narrowly scoped reversible patch.
7. Fix the earliest proven divergence in the system, not the most visible downstream symptom.
8. After the fix, reproduce the original badcase and add or update a durable regression contract.
9. The required diagnostic record is: **Expected → Observed → Gap → Chain → First Divergence → Root Cause Hypothesis → Evidence → Minimal Fix → Regression Risk → Acceptance**.
10. `Observed` should come from the actual page/output/data/API/log/state whenever available, not from source-code inspection alone.
11. Root-cause hypotheses must be labeled by evidence level: **proven**, **high-probability**, or **unknown**. Only proven causes authorize a broad fix.
12. When evidence is insufficient, enter investigation mode and prefer logs, intermediate outputs, screenshots, API responses, state comparisons, or focused test cases until First Divergence is localized.

## Open-source precedent / reuse rules

1. For an unfamiliar feature, integration, architecture pattern or non-trivial implementation, **do not start from zero by default**.
2. Before implementation, search GitHub for comparable projects/components that are actively maintained and have an explicit compatible license.
3. Compare at least the relevant implementation pattern, dependency footprint, integration boundary and known issues/limitations before choosing an approach.
4. Prefer proven design patterns and architectural ideas over inventing a new mechanism when an established solution fits the product constraints.
5. Reuse is **design-first, not copy-first**: do not paste code whose license, provenance, compatibility or maintenance assumptions are unclear.
6. Code from an external project may be adapted only when its license permits the intended use and its dependencies/runtime assumptions fit this repository.
7. If no suitable maintained/licensed precedent exists, record that result and then implement the smallest local design consistent with Project Authority.
8. Existing root-cause, frozen-scope and acceptance gates still apply; GitHub precedent is implementation evidence, not permission to widen scope.

## Git / local development rules

1. Preserve the dirty worktree and unrelated user/agent changes.
2. Do not reset, clean, stage, commit, merge, rebase or delete unrelated work without explicit authorization.
3. Historical branches/worktrees are references unless a task explicitly selects them.
4. Local-first changes are allowed. Commit/push/deploy are separate decisions.
5. No Production deploy, Production DB migration, release-branch move or indexing change without explicit user authorization.

## Release rules

At minimum, relevant focused tests, type/build checks and `git diff --check` must pass.

Compatibility release claims require the Compatibility release gates, not only a UI smoke test.

Never describe a feature as Production-stable when only local contracts were verified.
