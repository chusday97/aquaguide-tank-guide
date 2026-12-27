# Aqua Acceptance Criteria
## 2026-12-21 · 产品交付验收（当前执行验收范围）

**2026-12-22 · 正式版图鉴冷启动与Safari性能基线（最新）**：Production d08ecd9e不变，未修改产品源码。真实线上Chrome六次新建context冷启动图鉴 wc_job_B8cnD6XLovScISJz exit0（仅GET/HEAD/OPTIONS，禁止写请求；390/1440各3次，非真实用户流量/RUM）。390首张卡片23419/11846/8323ms，中位11846ms；首屏4图完成27976/13365/9335ms，中位13365ms；LCP中位11968ms。1440首张卡片12571/11589/6935ms，中位11589ms；12图完成13582/13622/7626ms，中位13582ms；LCP中位12028ms。48张次首屏图全部成功，无图片失败/页面错误/横向溢出；每次JS transfer约1166213B，入口chunk445447B，content/compatibility bootstrap及外部字体存在慢请求。现有Safari WebDriver成功连接，macOS Safari18.3实际390×844窄窗口 wc_job_lLX0VtMndSIDgEty exit0，图鉴409、4张首屏图均完成、overflow0、完成采样12675ms；不是iPhone真机，不宣称完整Safari交互已验收。源码与线上只读GET确认：runtime-authority.json 264873B，现有schema有效，productCare species=0/articles=0、reviewed-git132 profiles/21 pairs；因此hydratePublishedContentCatalog必走content-bootstrap回退（线上486 species，437985B未压缩），兼容Git快照可用，DB增量仍需保持原审核规则。main.tsx在两个hydration结束后才动态import App并挂载，HTML提前发三份请求，外部字体同步stylesheet；优先优化公开内容交付与关键资源瀑布，不将全部bootstrap时长直接算作阻塞，不跳过authority校验。固定版dist按真实getSpeciesVisualSources核对486×2张256/768 WebP，972/972非空、缩略图中位8652B、详情30452B，未逐一GET正式域名所有资源。下一执行仅针对公开目录启动路径：对照有效快照、发布API及失败回退条件，实验减少启动串行/竞争、字体非阻塞及按需加载，不改混养权限/资料；前后同环境3次独立冷启动比较，目标首卡中位先下降≥40%（11846ms→≤7108ms），随后评估≤5秒；保留原字段、来源、图片、硬阻断和本地保存。当前完成性能诊断和可复测基线，尚未实现提速补丁、未部署、未获得真机iPhone结果。


**2026-12-22 · 访客版交付收尾，转向真实用户体验（最新）**：正式域名已读回d08ecd9e，Production READY，原线上浏览器job wc_job_n66XiuQEjUYSyvBQ exit0，390/1440高风险阻断/返回调整/缺证备选及原鱼缸不变，页面错误0，非图片HTTP失败0。结束本轮发布治理，不再重复159组或处理旧发布冲突。新阶段只读体验基线 wc_job_8Oqq6tdUP6DTnwQ5 exit0：正式网站首页、图鉴、我的鱼缸、搜索，390/1440各一次共8次HTTP200、0页面错误、0同源HTTP>=400、0横向溢出。单次导航DOMContentLoaded约1.9–4.4秒，非完整体验指标；桌面图鉴采样仍显示加载中，移动图鉴采样可见图片尚未完成加载（并非已确认404）。实际源码及运行时核对486目录=409可展示动物+66水草+11硬景，getDisplayableSpecies明确过滤plant/hardscape；数据未丢失，需审计77条资料的真实入口和用户对计数的理解。下一步优先三次独立冷启动及图片加载终态、真实Safari验证、首轮任务完成率和反馈收集；先观察实际问题再安排修复，个性化养护保持独立，不开普通账号或RAG，不改生产。当前结果为自动化浏览器体验采样，不是真实用户反馈，不宣称已取得用户增长或激活数据。


**2026-12-22 · 固定发布源码的Git历史收敛（最新）**：用户明确要求保留两侧历史、集成文件树与de84a9b5完全一致。本轮在原隔离工作区t6/aqua-final-release-check-20261222先验证远端main=e446d9876714898e6aca72c83b09154abd9db3d2、production=5f573a7d1ce7540fbef56b6c3d53e51916171b85；git cherry证明原生产独有5个提交均有等价补丁。原一次性裁决记录位置造成P0_OR_SUPERSESSION_CONFLICT，仅在根工作区DECISIONS.md将原文完整移至原全局P0声明之后，不改检查器/规则，原preflight恢复PASS。随后在既有隔离工作区通过本地双亲历史收敛提交 `d08ecd9e99bff0687fe03b309cc4c50d9b09e21e`，parent1=de84a9b52fd0be46ce48915e444a752c0727f7e7、parent2=5f573a7d1ce7540fbef56b6c3d53e51916171b85，tree=710cd4affe197f0a6b6633185a75fba9e75cb45c与固定候选完全相同，git diff --exit-code原候选→新提交PASS，tracked clean，两侧祖先关系PASS，远端main及release/production均具备FF历史条件，Authority preflight PASS/releaseAuthorized=false。既有159组/构建/Preview证据可按相同文件树追溯（原证据仍使用本地私有测试输入，非新SHA独立验收或机器放行）；不重复测试、不接纳103开发差异或c3bc95be养护增量。未推main/production、未切换canonical、未部署/改数据库；原生产预检与正式接纳仍未完成，不将本地历史收敛称为上线。后续只落实现有正式接纳及生产门禁，不改产品源码。


**2026-12-22 20:59 · 固定版本正式接纳证据交接（待接纳，非批准）**：原WebCodex session ledger 已直接读回 de84a9b52fd0be46ce48915e444a752c0727f7e7 的完整159门禁成功事件 assertion:5186efbdc7a0b1ff05c1a37c（238820ms/exit0/BACKEND_RELEASE_GATE=PASS/原私有队列恢复）、标准构建 assertion:c0d3a695d9609b5f6afe5563 exit0、真实本地浏览器 assertion:6ff2d51f06e96828f0b527fa exit0、托管Preview assertion:e596d24f05f28d6496c38969 exit0、固定源码读回 assertion:6d99e019d7c9920fe746a3b8 exit0。ledger整体mixed：两次较早门禁失败同一 assertion:3eac787fc5f96c07e474a10a，分别为未跟踪ModelScope测试依赖与历史单条研究队列缺失；后续成功事件使用另一label及私有输入，未自动标记前两事件resolved；不可称为纯Git SHA无额外输入的远端可复现验收或正式接纳。原readiness入口未提供复用历史证据的参数；已查现有维护/release工具目录无正式Owner接纳动作，scope verifier仅核验来源、head-transition仅登记已发生的合法迁移。用户已明确固定SHA及生产发布授权，但现有入口仍要求干净同步main、完整检查；远端main至固定SHA整体diff-check 58处历史格式问题尚未裁决。开发恢复包及103个差异保持隔离，不执行清理重置、主线推送、生产切换或伪造审批。需要原维护者对固定SHA的历史格式差异和既有证据接纳作一次明确裁决；如果继续要求固定SHA不变、不重跑、不调整现有门禁，则当前入口不能完成该发布。


**2026-12-22 · 固定SHA正式接纳入口复核**：用户已明确授权 de84a9b52fd0be46ce48915e444a752c0727f7e7 为唯一发布输入及原流程生产发布。固定提交、94文件增量diff-check与既有159/159及Preview证据保持；Vercel重新读回 dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY READY/de84a9b5/非生产，正式域名 dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n READY/5f573a7d。远端main e446d987，开发目录main 500e60f9，原发布分支c3bc95be（不接纳10文件养护增量）。本轮新核实原入口 scripts/user-site-release-readiness.mjs 必须调用backend-release-gate、golden-path、vision fallback并要求干净且同步main，没有已有证据输入参数；production-promotion-preflight依赖remoteSynchronized===true。当前根工作区 scripts/project-status.mjs 相对固定SHA另有未提交修改，删除了remoteSynchronized字段（固定SHA保留）；不得混入发布。既有WORK_PROTOCOL要求完整发布范围clean diff-check，远端main→固定SHA仍58处旧格式问题，不能以本轮94文件PASS代替整体接纳检查。原head-transition入口要求已发生合法HEAD迁移、明确committed/dirty清单、证据SHA及原回执，不是绕过主线或发布授权的入口。现有开发恢复包已保全，未重置/清理、未推main/production、未部署或改代码、未重跑159；无新治理。正式发布仍BLOCK：必须由原维护者接纳精确SHA（不合并103开发差异），裁决既有格式差异及干净canonical接纳方式，并按原入口完成其必要检查；若坚持不重跑159，原入口目前无合法复用模式，须明确选择原入口必要运行或由原维护者正式接纳既有证据，不能伪造结果。用户生产授权已具备，不再索要相同业务授权。


**2026-12-22 · 开发修改与固定发布版本隔离（最新）**：用户明确不再逐个修复103个差异文件，未重跑159、未改产品功能、未合入个性化养护。正式根目录原main 500e60f9保持；私有恢复包 `/Users/chuchu/.codex/recovery/aquaguide/development-isolation-20261222-2oe8ei0t/development-changes.tar`（634542080 bytes，SHA256 da2ac73d0d705ef1b3f28b4e0994c8886907405f399e3623a358dcdcd6dd2815）已逐文件及源文件hash/mode核验：5434文件、3删除路径、2暂存路径，原274 tracked dirty与5168 untracked路径（含5嵌套独立worktrees原位保留）及Git index/status未改变；含staged/unstaged binary patch、index/status清单、manifest.json、verification.json。忽略文件留原位，不上传、不入Git；未清理/重置原main，未移动canonical authority。固定发布仅使用现有独立同仓库任务工作区t6/aqua-final-release-check-20261222@de84a9b52fd0be46ce48915e444a752c0727f7e7（4058 tracked文件，tree 710cd4affe197f0a6b6633185a75fba9e75cb45c，tracked clean，94文件diff-check PASS，私有review queue items=0，Authority preflight PASS；49本地测试依赖等不纳入发布）。最新远端release/aqua-atlas486-mvp-preview-20261216已被其他会话快进为c3bc95be59f9dedb0a68ef6a28122e5eed01c8f9（de84a9b5祖先，另31ef9b60个性化养护，10文件+663/-9），明确不纳入本次固定发布，不回退其他会话提交、不使用移动分支HEAD作为发布输入。原独立受保护Preview dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY重新读回READY/de84a9b5/target=null，生产分支仍5f573a7d，远端main e446d987。当前开发资料保全完成、固定发布输入隔离完成；canonical main仍未接纳，不能声称正式预检PASS。原入口仍需合法接纳精确SHA并保留开发资料，解决clean canonical与既有证据复用要求；不合并103个差异、不更改门禁、不新增治理、不重复测试。


**2026-12-22 · 原主线对账与生产预检（最新）**：固定候选de84a9b52fd0be46ce48915e444a752c0727f7e7不变，原159门禁及托管Preview既有PASS复用、未重跑159或修改产品源码。实际Git读回本地main 500e60f9（远端e446d987领先5提交），候选包含本地main全部提交，远端及本地提交历史均可FF；但正式根工作区274个tracked dirty、约5.4k普通dirty路径，两份养护文件有暂存改动（与候选内容相同）。324个候选相对本地main差分，重叠230路径中127字节/mode一致，103不同（87 tracked、16双方新增）。只读git merge-file三方演算：16可文本合并、71冲突、16双方新增不同；原git read-tree -m -u --dry-run HEAD de84a9b5实际拒绝40-DOCS/CHANGELOG.md未同步，不覆盖/清理/重置/暂存其他会话改动。原GitHub发布分支94文件增量diff-check PASS；远端main→候选整体569文件diff-check FAIL（29文件58处既有尾空白/空行，全部已存在于bf921b3e整体差分，非本轮94文件引入；本地main→候选2文件3处历史格式问题），无相对本地main受保护路径差异、无迁移/部署配置新增。Vercel CLI实际核验项目aquaguide、Production Branch=release/production；原只读生产schema脚本（与候选字节一致）wc_job_grwme46PQKYYH8bE exit0：ydiygvhuqpogmqlcvgob READY_CORE_USER_STATE_PARITY，17/17表、6/6 RPC、0 blocker、不读用户行、不写；项目ACTIVE_HEALTHY。原npm run readiness:production-preflight实际exit1，在scripts/project-status.mjs:70因canonical local main != origin/main失败，尚未进入后续user-site/159门禁；现有user-site wrapper要求干净main且内置重跑完整159，不用伪造CI/状态或绕过既有入口。原域名读回dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n READY/production/release/production@5f573a7d，Preview de84a9b5仍有效。未推main/改生产指针/部署/改数据库；普通账号及RAG非访客版阻塞。下一步只需在原接纳入口保全103不同路径及全部其他本地工作，分离开发内容与固定发布源码，裁决既有历史格式差异并使main同步；使用原门禁合法复用既有159证据（若原入口没有复用能力，须明确裁决，不能虚报PASS），随后正式环境候选验收及域名切换。无新增功能或治理。


**2026-12-22 · 固定发布候选完整159门禁及正式Preview验收（最新）**：冻结59a14c39，独立同仓库任务工作区 `/Users/chuchu/.codex/worktrees/aqua-managed/aqua-b16a966c-read-integration-20261218-bbc95f3f`，分支t6/aqua-final-release-check-20261222。仅2文件精确提交 `de84a9b52fd0be46ce48915e444a752c0727f7e7`，高风险底部返回调整接通既有resetAddFishAssessmentState（清除review/product/loading并递增request ID），加强单一清理入口合同PASS；未接纳个性化养护31ef9b60，不改RAG/资料/核心规则/数据库。原完整159组 `wc_job_gsWG8AMBe1hmupKk` exit0，BACKEND_RELEASE_GATE=PASS；复用原本地M2未跟踪依赖、私有cache SHA256 e97b58e5ef6c12e916ef09af0a26b9f7ce509ac072658dba032e18f0844f78d5、历史单条review queue SHA256 4d7378294dbf67069347a81879f72e113ab00cc1167abb7a2fa0b673795b35be，隔离环境禁止外部fetch，仅允许127.0.0.1，队列验收结束恢复原Git bytes，未纳入私有输入/未付费模型调用；不是远端CI可独立复现的声明。原npm run build wc_job_ZnUlkIUlWPJk_Oo8 exit0（已有大chunk警告；正常代码构建SEO staging发布跳过）。本地真实Chrome wc_job_w4Q5VP_KGOOkyl68 exit0，390/1440高风险返回→调整→缺证备选，原鱼缸未变/0 page errors。原Preview分支相对bf921b3e精确94文件路径清单SHA256 11c8d7d7d3948b0a9389dd25e190d76b24acaa8e770a10f3f9b46483f4b0fe4b，git diff --check PASS，无私有队列/受保护配置/迁移差异；wc_job_OMcztdxYJJQcR5oc exit0，远端release/aqua-atlas486-mvp-preview-20261216读回de84a9b5。受保护Preview dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY READY，https://aquaguide-efd1wzw7f-chusday97s-projects.vercel.app，SHA一致、target=null；真实托管Chrome wc_job_--m9qnpnnIY_XR6_ exit0，390/1440均普通账号暂缓/高风险返回清理/重新评估complete_information/仅备选/原鱼缸未变/0 page errors，API health200、匿名aquariums401、QA my-data404。非实际Safari（本机未安装Playwright WebKit）。正式发布原入口只读实测：canonical main HEAD 500e60f9，远端main e446d987，scripts/project-status.mjs:70明确拒绝不同步；候选相对本地main324路径，其中与本地dirty重叠230（127字节及mode一致、103真实不同），不覆盖其他本地工作；相对本地main无protected path差异，远端main未接纳。Production preflight尚未通过，DB健康/用户状态权限等后续门禁未执行；Production alias及release/production仍5f573a7d（原部署dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n），未改生产、未合main。下一阶段仅通过原入口接纳固定de84a9b5并保全103个不同的本地修改，完成原生产预检及受控正式环境验收与域名切换；不再重复159组/开发功能或增加治理。


**2026-12-22 · 最后五组合同与完整门禁复核**：`5115b66e` 精确7文件提交，#69/70/71/72/99各自PASS；恢复添加生物结果卡原有首要why/howTo、折叠依据、风险标识、行动顺序/复查/停止条件及原权限边界，保留20旧案例并增加3个经审核风险案例，10,440组配对可读性检查PASS，无RAG、物种资料或混养核心变更。原159组门禁在#15先后发现两个历史合同差异；`c96b71fd` 保留sp_0266/0411七字段权威及pH禁止继承、119个完整八字段与144个决策就绪，M1/M2三鱼集成PASS。完整剩余命令批量审计 `wc_job_Go9lNFe_Wbaide0y` 终态，152个独立命令执行（重复#23/24复用），#15/#23字段权威审批、#43身份复核队列、#110 Canonical架构三类真实差异及#138/#140本地HTTP被离线fetch guard误拦截，其余PASS（含最后5组复测、M2余8项、#158/#159）。`59a14c39d5ae73baf165b8893a669b55e667f58d` 精确4文件：#15/#23明确partial权威与正向风险证据缺项、#43原生成器从已裁决身份审计重建98条队列（6新增hold、1已解析退出；0自动研究/写入/晋升；68证据上限、30人工介入）、#110仅对两精确pH hold保留直接档案但禁止满字段授权；三项原测试全部PASS。#138/#140仅允许127.0.0.1 HTTP的原测试PASS，未改API。累计各组均有通过证据，但不同提交的专项PASS不等于固定候选完整159门禁PASS。另一个会话已修改共享Aquarium.tsx及TankRosterDialog.tsx个性化养护功能，本轮不覆盖、不stage、不接纳；高风险底部返回调整原单独清理review问题仍待共享页面冻结后接通既有reset helper，并在真实网页核对恢复的结果卡。原私有研究队列及本地研究依赖未纳入提交。当前发布候选`59a14c39`；停止在本地验收，未重跑最终固定版本完整门禁，未推送/原主线接纳/Preview/Production。下一步仅冻结原发布范围、消除并行工作区干扰、验证原依赖可复现及实际结果卡，执行原159组完整门禁，再经原接纳及受保护Preview流程发布；不增加功能或治理。


**2026-12-22 · 历史发布合同第二批收敛**：固定提交 `911d57c25ef6149fcf6e8ed3ca16a7eadfca55a7`（30个审计报告/测试文件）。本批15/20通过，累计154/159（逐批验证，尚未重跑完整发布门禁）。新增PASS：#35/36/37/42/45/67/68/75/76/88/98/103/104/115/119。47,278组鱼类合成条件配对：0 compatible、3,120 caution、19,077 not_recommended、25,081 insufficient_data；缺口身份23,299、公开证据803、正向入缸证明792、审核字段继承限制187，审计未解释缺口0（不等于资料齐全或许可入缸）。身份迁移98条现行边界，5,503组无旧显式边界的缺口对应46条未审核身份对象，自动迁移0；119种八字段就绪、7,021组矩阵无误发正向许可。Shadow原4例接受1/拒绝1/跳过2、最终判断改写0；Canary离线PASS，无外部模型调用。保留原安全断言，剩余#69 V4产品评估、#70整缸评估、#71可读性、#72结果卡、#99发布Badcase未通过：旧正向预期需按现行证据门禁裁决，结果卡实际缺少旧合同要求的why/howTo与引用/展开动作序列，部分风险详情仍需核对。下一步仅处理这5项，先区分旧断言与真实展示差异，不重开已通过页面、M2、动态接入及压力场景，不新增功能/治理；完成后才统一执行完整发布检查、原主线接纳、受保护Preview及正式发布。本批未修改src/packages/supabase，未写数据库、未推送部署；原私有研究队列未纳入提交。Authority preflight PASS，releaseAuthorized=false。


**2026-12-22 C/D/E专项：** 43761bb0a7c5a0beb1282b9b70cc4def2c1f59ea 本地18文件精确提交（2页面源码、9测试、7生成报告）。在4004d014固定基线独立复查剩余32组（压力历史报告另行审计）；原32组各自失败，不将采集job exit0当成发布PASS。覆盖层旧122→119由sp_0056身份hold及sp_0266/sp_0411禁止继承pH解释，13个对象的字段/身份差分已审计，保持486目录、308鱼域、144决策关键字段就绪、25软风险不全、94鱼身份hold、48可见软研究债（45捕食+3其他）、0可执行普通补全。研究债/身份债/批量身份计划原检查PASS；identity-first157/43自动研究候选/114人工或证据限制不变；129 variant-like、28 exact/unparsed。压力原30 case ID不变、27报告变化审计后使用原生成器，完整原压力门禁PASS。E恢复原历史私有缓存evaluation/reports/compatibility-active-completion-batch.json，源与副本SHA256 e97b58e5ef6c12e916ef09af0a26b9f7ce509ac072658dba032e18f0844f78d5相等，ignored/local only不提交，原deterministic resume 9 jobs 23字段10 supported/13仍待审核、0模型/0重新抓取/0权威写入PASS，生成review与HEAD一致；远程可复现输入仍需原安全交付机制。D: CareEncyclopedia import.meta.env?.DEV === true保证Node无env时关闭草稿图，8养护合同PASS；CollectionHub原统一overview仓储、内嵌history timeline及旧/collection/history重定向保持，修订历史静态断言；care_04替代已退役guide_water_deteriorate测试对象，canonical分类保持；诊断拆分后实际遗漏19项父组件已有状态/回调，恢复原连接，未改诊断规则或新增功能；原17问题类75题变体本地化PASS、观察记录/AddFish policy与核心流程14 Case PASS。lint、Vite build 9.50s PASS（chunk>500k警告，0当前SHA签名养护配图仍按原门禁排除），Chrome本地编译390/1440均旧history路由redirect、内嵌履历可见、诊断答案点击实际选中、0页面错误，未执行诊断模型或云端写入，非真实Safari/正式Preview验收。本轮新关闭13组#25/26/27/48/100/125/126/133/134/146/147/150/151，累计阶段139/159，20待关闭，不是单次完整发布gate PASS。原#37超时复核43.191s得到确切快照过期终态（非超时）；#42 43.475s快照过期；#45旧报告567 system_gap及#103 43 evidence_research未逐对证明分类，不重写为0。剩余#35 Core Field Coverage、36 Predation Decision Impact、37 Decision Audit Freshness、42 Identity Migration Audit、45 Decision Impact Queue、67 V4 Shadow Eval、68 V4 Live Canary Contract、69 V4 Product Assessment、70 Complex Whole Tank、71 V4 User Readability、72 Result Card、75/76 Stacked Wave04/05、88 Unified Wave16、98 Fully Informed Matrix、99 Release Badcases、103 Knowledge Coverage、104 Unified Next Wave、115 Variant Inheritance Audit、119 Catalog Identity Boundaries。下一步按同根因集中核对历史身份/捕食与正向入缸缺证审计分类、剩余V4及报告合同，D页面专项已闭合不重复；预检PASS/releaseAuthorized=false，五份原生成审计差异和私有队列留本地未stage。未推送/合main/部署，Production 5f573a7d为上次已核验正式版本，未本轮查询部署。


**2026-12-22 动态接入和压力场景：** 4004d01448de2f6ffaf3a3917de4d848769d0ab1本地精确10文件（8源码/共享规则+2测试）：动态Provider同一已审核fact按原Domain hasDecisionAuthority三关键字段+来源+身份核对进入原档案边界，不再强制静态Profile；121组前诊断的species_runtime_profile_missing归零。sp_0242白子金龙5–8及sp_0257黄金斑马异型6–7.2已审核inherited pH在既有allowlist内恢复，pH7读取、4越界PASS；sp_0266黄金珍珠虎/sp_0411特级蓝宝石雷龙旧phase2明确inherited pH与后来a428a02d空继承清单冲突，维持原blockedFacts及历史审核来源，coverage同步reviewed_unknown/terminal_hold，不新增批准；真实generic-ready 121→119（纠正误计，不删除资料）。原动态专项完整PASS：119组0 compatible/18 caution/54 not_recommended/47 insufficient_data，47缺项全positive_入缸证明，五种10配对及两单独held/两允许继承回归通过。压力原9偏差集中裁决：sp_0039保留身份未决并以现行sp_0063硬公开温度缺证独立复核，species_only初筛与实际tank:null入缸缺输入分开；caution入缸缺证不放行；已知负荷/追鳍/群体风险在仅正向证明缺失的insufficient_data仍提供具体调整和序列；领地优先、明确群游数量优先于软空间保留；多配对hard block优先于正向缺证（addPolicy block不被complete_information覆盖），警告级领地仍deferred；单种退出混养不留旧风险、提示未选择第二物种；填尺寸后pH风险和独立配对缺证保留。原压力30个case ID全部不变，实际全部探针PASS 21→30/30（只读诊断summary failed=0，27场景与历史报告有差异）；原完整压力入口仍仅历史报告deepEqual失败，不冒充整组PASS、不写报告。wc_job_qK1DxDbushSRYdFl终态exit0、14/14（dynamic/domain/generic/approval/blind/taxon/gold-ram/wave28/pair ceilings/positive-proof/alternatives/user-conclusion/lint/API types），未重复M2。累计原159组阶段证据125→126（动态#28闭合，压力#100仅行为闭合、快照未闭合），33组待关闭，非完整gate PASS。预检PASS/releaseAuthorized=false，五份既有生成审计差异、私有队列和恢复的离线研究依赖仍本地未stage；未推送/接纳main/部署，正式5f573a7d不变。下一阶段统一审计原历史快照差异（压力27例输出及126/159剩余统计）、页面合同和其余实际失败，不再次开发已通过动态和压力行为。


**2026-12-22 A/B专项集中验收：** A/B集中修复本地提交936fb69fcd725691a38bfa45128df4d9a89ef710（9文件，4业务+5测试）：区分直接审核品系pH与原种继承，sp_0067珠鳞6.5–8/sp_0065蝶尾6–8/sp_0143红草尾6.8–7.8均实际pH7无缺项、5.5触发tank_ph_conflict，原blockedFacts仅约束继承，未知身份仍hold；属级pH仅接通coverage已选reviewed genus/family且字段来源数值匹配的现有resolver，sp_0047现名Tachysurus测试fixture优先级与越界风险PASS，生产仍reviewed_unknown/terminal_hold，不写入测试数值。混养caution+缺正向配对依据的操作建议、计划和可读结论保留空间/领地等实际调整，始终标明备选方案、不直接入缸；60→100/120cm真实case空间→领地、addPolicy complete_information、action need_information、复评仍需配对证据全部通过。原真实用户压力离线诊断由19/30至21/30（两处调整建议偏差关闭），9处尚待裁决，未修改原压力快照。原动态接入121组批量诊断0 compatible、18 caution、54 not_recommended、49 insufficient_data；其中至少3组pH/档案缺项待进一步裁决，五物种10配对仍需入缸证明；不将该专项标为PASS。wc_job_-7Me33RFReVmPHkR终态exit0；最终wc_job_XBWb6c0HT5iC37-D exit0，12/12（generic、approval、blind、taxon、gold-ram、wave28、pair-ceilings、positive-proof、alternatives、user-conclusion、lint、API types）；替代候选入缸许可0，实际添加false，正式写入0。原159组累计阶段证据由121至125（新闭合19/20/29/31），34组尚未关闭，非单次完整gate PASS；不重复M2。预检PASS/releaseAuthorized=false，五生成审计文件、私有队列和原研究依赖留本地未stage；未推送/接纳main/部署，Production保持。后续优先动态接入及剩余真实用户风险/入缸合同，之后统一历史快照及页面合同。


**2026-12-22 后续门禁批量审计：** 原159组backend gate前17组已有PASS（含M2 12/12）。本轮按原顺序独立执行后142组，一次全量收集不停止于首失败，外部fetch隔离、环境去凭证、仅本地临时API测试允许loopback，未改门禁脚本/未调用模型。wc_job_PINyre7agHDRHRDb终态exit1：102 PASS、39断言/依赖等FAIL、1超时（Decision Audit Freshness 45秒诊断上限）。另以原域规则裁决Domain Compatibility:551原fixture缺adult_size→insufficient_data；显式三关键字段ready+optional risk gap→compatible/partial，soft predation ceiling→caution/partial，硬水温ceiling仍unknown/insufficient_data。原domain完整PASS；Wave25原sp_0129捕食断言按743e6478正式撤回，保留territoriality并验证predation unknown/精确旧来源/无small_fish或predatory，专项PASS。2测试文件提交6dd1d2c00109d94f2b05319674c60464aebca6b7，未改业务源码。黄颡鱼原属级测试改为现行Tachysurus后覆盖率通过但实际引擎required_fact_ph_missing，试验性测试改动已精确恢复，继续待裁决。阶段证据累计121/159组通过（17+102+2），38组待关闭（37实际失败+1超时），非单次完整gate PASS。批量过程5份生成审计文件有本地差异保留诊断，旧私有队列及恢复原件仍仅本地，未stage。预检PASS/releaseAuthorized=false。未推送/合main/部署；正式5f573a7d不变。 剩余38组原gate编号/名称（本轮原始40减已闭18、59）：19 Generic Species Onboarding；20 Taxon Onboarding；25 Research Debt Routing；26 Identity Debt Routing；27 Identity Bulk Plan；28 Dynamic Species Onboarding；29 Onboarding Approval；31 Auto Onboarding Blind；35 Core Field Coverage；36 Predation Decision Impact；37 Decision Audit Freshness（超时）；42 Identity Migration Audit；45 Decision Impact Queue；48 Deterministic Resume（缺compatibility-active-completion-batch.json）；67 V4 Shadow Eval；68 V4 Live Canary Contract（测试，不是真实派发）；69 V4 Product Assessment；70 Complex Whole Tank；71 V4 User Readability；72 Result Card；75/76 Stacked Wave04/05；88 Unified Wave16；98 Fully Informed Matrix；99 Release Badcases；100 Real User Pressure（11场景首偏差）；103 Knowledge Coverage（43 unexplained）；104 Unified Next Wave；115 Variant Inheritance Audit；119 Catalog Identity Boundaries；125 Collection Favorite Boundary；126 Collection History Entry；133 Care Guidance（Node import.meta.env.DEV）；134 Core Flow V1；146 Localization Rule Boundary；147 Diagnosis Presentation i18n；150 Aquarium Localization State Boundary；151 Add Fish Compatibility i18n。按关联批次先核实实际用户混养/入缸与字段权威，区分真实缺口和旧合同；集中对账撤回捕食/身份目录统计生成物；核对收藏/养护/i18n当前入口与旧断言；原缺档和超时单列，不新增门禁/功能。


**2026-12-22 M2集中裁决验收：** M2此前6失败集中裁决并全部PASS：历史身份名单精确3条迷你鹦鹉新增terminal_unknown_hold且无canonical桥；sp_0172长鳍白云3条/sp_0025邦盖2条原草稿来源映射从canonical按原记录恢复，不加入verified IDs、不授权字段；邦盖与玻璃猫旧内存review数组变更必须不能改变immutable public projection，原条件风险测试改用已存在的隔离reviewed-db bootstrap fixture（1/2/3数量、2/3物种、精确来源、禁止入缸保留）；原11/27玻璃猫只读审核队列1项/2原PDF在canonical存在，候选10/20快照空，恢复原队列仅供本地验收（含私有记录引用，不纳入Git/发布）；95历史槽位逐项对账仅sp_0047五项学名Pseudobagrus fulvidraco→Tachysurus fulvidraco，现有exact identity来源batch18-fishbase-tachysurus-fulvidraco，五项仍reviewed_unknown，无新增权威。6项专项全过后只执行一次原backend-release-gate wc_job_BeZz1K4b3n09huif exit1，前14组及Compatibility Engine（M2 12/12）、Compatibility Symmetry 435组、Compatibility Regression profile5/25 pair3/3 PASS，下一组Domain Compatibility止于scripts/test-domain-compatibility.ts:551（repository research pending预期caution，实际insufficient_data），未裁决不改。精确5文件本地提交c8124daf9ce9615debf014c7eea749bd939e63ea（1已有来源映射46行+4恢复后修订的原测试）；原队列tracked local dirty未stage，其他恢复研究依赖仍未跟踪，不将工作区门禁证据冒充干净提交的可复现远端验收。预检在提交前PASS/releaseAuthorized=false。无新增科学审批/Reviewer调用/正式数据写入，无产品范围扩张、推送、合main或部署。


**2026-12-22 M2依赖恢复验收：** 原M2 licensed-field-batch测试及9项依赖按原件恢复10文件；离线专项PASS（308鱼、25候选、0 Reviewer eligible、伪造审批/商业使用拒绝、0新事实）。首次完整backend wc_job_UY4ggCWP21ncPKh0 exit2暴露其余缺M2测试；集中扫描原test:compatibility全部入口，恢复另11个原M2测试及31个依赖，合计52个本地未跟踪文件32,778,929 bytes，复测后52/52与canonical原件字节一致，manifest SHA256 fbd6835586bced1692038390fdec3d9ecf371100695a2bf548660ec93855e52d。历史研究数据含非商业来源原件，仅本地离线验收，未加入Git/发布包；HEAD 77856ce250198b738950801267af98c7df213b61，tracked clean。三项Python离线测试全部PASS（2464槽位/原始哈希/养护收益/商业来源）；8项TS集中离线测试2 PASS（longfin-l240草稿边界及glasscatfish-db-bootstrap），6 FAIL：identity-variant-review-triage:45新增身份hold true/旧false；longfin-white-cloud-first-review:24来源候选0/旧3；banggai-first-husbandry-field:21缺来源候选；glasscatfish-first-field-consumption:47 reviewed_unknown/旧reviewed_supported；full-catalog-batch及fast-review-20共用field-gap-67-25-triage:117队列items 0/旧1。M2总6/12 PASS、6 FAIL，全部实际执行，无缺模块错误。完整backend wc_job_9ueuzAZ6qp1hLmEV exit1，前14组及第15组至M2三项Python通过，止于identity-variant-review-triage:45。预检PASS/releaseAuthorized=false。未调用模型/重新研究/修改原测试断言/写数据库/推送/部署。下一步集中裁决这6项（5类根因），避免逐条重复全门禁，并明确离线研究原件不进入正式发布包的接纳方式。


**2026-12-22 GBIF：** GBIF旧静态调用断言已按743e6478精确目录绑定实现裁决：同一resolver.resolve(species.scientificName)在持久化前重新核验，未verified/缺字段拒绝；既有数字目录绑定核对当前published记录、catalog key/UUID/版本/学名/GBIF ID及响应SHA256，不创建配对或发布物种。原GBIF模拟精确/模糊/同义名/无匹配/503专项PASS，新增1个精确目录接受和12个拒绝场景均PASS；字段权威持久化专项完整PASS。两测试文件提交77856ce250198b738950801267af98c7df213b61（58+/2-），未改业务源码。 原完整backend wc_job_dgnrwr50tBEZO-NA exit1，下一失败缺scripts/test-aqua-m2-licensed-field-batch.ts；已定位canonical原测试及候选缺失import服务，未恢复/执行M2。预检PASS，不等于完整发布PASS，未部署。


**2026-12-22 部分字段权威：** 现有Domain Rules（compatibility.ts:379–420、759–784）区分已确认身份/关键字段+部分风险缺项partial，与身份未决/硬证据上限/无权威旧档案/硬配对边界unknown。原合成测试实际已审核water、temperature、adult_size，decisionReady=true/fullAuthorityReady=false；只读同原fixture输出readiness=partial、status=insufficient_data、policy=complete_information，来源field-authority-source保留，缺项species_runtime_profile_missing及positive_pair_direct_evidence_missing保留。仅修订原test-compatibility-field-authority-approval.ts断言并增加来源/配对缺证/身份非未决检查，原其他安全断言不变，专项完整PASS。7cf7d2e48f062b2b8733d07da4c26617b6b02473（1测试文件6+/1-）。 完整backend wc_job_M_jCnD9GEucStuZi exit1，下一失败field-authority-persistence:46 GBIF旧调用形式静态断言，未经裁决。预检PASS但非完整发布PASS，未部署。


**2026-12-22 GH合同：** 原独立GH专项PASS；762f2760按未批准GH权威、重复合并及入缸三缺项修订1测试，user-conclusion完整PASS。完整backend wc_job_9rgYSFcbWZb7Q3Xd exit1，前14组及第15组已执行多项通过，field-authority-approval:137 unknown/partial FAIL，status insufficient_data与policy complete_information已过；剩余断言尚未执行。未改业务或正式环境，预检PASS但发布门禁未通过。


**2026-12-22 已审核品系pH：** 790b25c2，gold-ram-compatibility-authority完整PASS（pH边界及未知品系hold），species-knowledge、pair-evidence-ceilings、environment-wave28、lint/API、预检PASS；user-conclusion金波子组合已过且缺配对证据继续阻断，完整文件停于307行红绿灯/熊猫鼠GH断言。非完整发布PASS，未改该剩余断言、未推送/部署，正式5f573a7d保持。


**2026-12-22 剩余合同实测：** phase2-22/23、variant-hold-classification独立失败37/40，经三条商业杂交身份terminal_hold逐字段断言修订均PASS；原生成快照同步，6d8ce0a8仅3测试+1快照。独立gold-ram-compatibility-authority:54 FAIL与原user-conclusion:47同根因，phIdentityHeld使已审核canonical品系金波子范围变null；不改业务、不盲改测试。预检PASS，完整发布检查仍FAIL，尚未接纳/部署。


**2026-12-22 合同修订专项：** 899fd3d9仅6测试文件（5修订+1原文件按SHA恢复），物种知识与phase2-21 PASS，生命周期17项PASS，正向配对/替代候选（真实放行0）/3配对证据限制双范围PASS，435组对称性PASS，lint/API typecheck wc_job_Tbiu2KHBk_yBQaEe exit0。完整backend前14组PASS，第15组test-compatibility-user-conclusion.ts:47仍FAIL，原/补pH/补pH+adult均insufficient_data，required_fact_ph_missing却无missingData，保留风险/不假定旧断言；正式预检、主线接纳、部署未完成。既有Preview bf921b3e READY及访客验收保留，正式5f573a7d未变。


**2026-12-22 bf921b3e 原正式发布检查：** Golden Path 5条合同PASS、vision-provider-fallback模拟PASS；完整backend-release-gate第一项FAIL（assert_species_detail_knowledge.ts:241 sp_0196 freshwater/unknown）；实际运行时已审核继承来源可读，identity-corrections-phase2-21身份/8项继承通过到第77行，hold总数37/40 FAIL。production-preflight在project-status.mjs:64拒绝任务分支，未取得DB元数据/READY_TO_PROMOTE。此前托管访客专项PASS仍有效但不能等同原正式发布门禁通过。源码、main、Production未改。


**2026-12-22 访客优先验收：** 普通账号暂缓开放，线上账号读回不适用本次范围。bf921b3e 3文件；wc_job_JniZ9y4kDDQd3Gdn exit0（lint/repository-boundary/check:api/build:web），wc_job_pF7zYDV2NKLAGdFf exit0（390/1440登录说明、无输入框、返回鱼缸、真实创建与刷新ID一致、设置登录隐藏、0云端鱼缸/token请求、0脚本异常）。无数据库变化；后端已有受认证API/管理员入口保留，非全局关闭Auth。新Preview已推BUILDING；正式未部署，尚待托管验收。

终态：bf921b3e READY，wc_job_c2n7OZaWEXd7Metl exit0，双尺寸真实托管访客路径通过，0云端请求/0脚本异常，业务健康200、匿名401、QA私人数据404；正式未部署。

**2026-12-22 正式公开配置本地候选验收：** wc_job_QMCkH6h_SbywQpjI exit0（完整build 12.197秒，compiledAuthMatch=true，业务bundle/入口资源存在，源码未变；未提供Staging发布输入，SEO产物正常跳过）；wc_job_r8COrpqJ0iayzdsZ exit0（实际编译bundle 3 QA404、匿名401、健康200，Chrome390/1440登录表单启用）。私有变量10项不可下载，无真实线上账号会话，不能计为Production托管验收或本人数据读回。无正式部署、无数据写入、正式域名5f573a7d READY。

**2026-12-22 cb24923f托管隔离终态：** READY同SHA，81.041秒；wc_job_zPuIaSvno1XIhUtb exit0，普通/流式问答POST空无效请求404、私人数据GET404、匿名鱼缸401、业务健康200；真实Chrome390/1440各4项登录表单/搜索/养护/混养通过，问答按钮和快捷键关闭、零脚本异常。正式VITE_SUPABASE_URL与VITE_SUPABASE_ANON_KEY只production范围新增，实际等值读回PASS；未构建正式候选，不能算正式配置运行时验收。托管登录后本人鱼缸读回因无获准测试会话仍未验。无Production部署/业务数据写入，正式别名5f573a7d READY。

**2026-12-22 RAG 发布隔离专项：** cb24923f基于940d72a7精确5文件。实际路由检查：production（Vercel/非Vercel）、development+Vercel均不挂载3个新QA相关路由；非Vercel development/test保留；5核心路由均挂载。API check/lint/repository-boundary wc_job_GZ1Ve02n_iQMsbJh exit0，生产web build wc_job_lnOQ5_HaSCsf13LX exit0（11.45s），真实Chrome390/1440搜索结果/养护入口/混养弹层保留、QA按钮及快捷键隔离 wc_job_OHlZPasE6-qfmilU exit0（6项，零pageErrors）。未执行真实模型/检索评测，无数据库写入。预检PASS，未推送/部署，托管隔离未验；旧Preview940d72a7、Production5f573a7d保持。后续仅托管隔离、获准账号读回、正式环境配置与独立发布验收。


**2026-12-22 正式范围核验：** 940d72a7 READY、Production 5f573a7d READY、main e446d987，预检PASS但releaseAuthorized=false。Production公开Auth URL/anon角色/ref/与Preview等值PASS；两VITE配置缺失，待独立发布配置。托管登录本人鱼缸读回未执行（无获准线上QA会话）。git累计差异497文件，无supabase/migrations/vercel.json差异；普通QA与private-read路由新增，本地canary只test/development不等于全量RAG隔离，正式发布范围未通过。现有Preview其他PASS保持，不更改已过合同。无Production环境变更、数据写入或部署。


**2026-12-22 Auth修复专项：** 原Preview分支新增VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY，前后端一致、anon角色/ref匹配，Auth settings200/email启用。新部署dpl_3ejEtpBgFMyDMFi328DCARvKZqUx READY（同SHA940d72a7，69.807秒），wc_job_GbvKf4wsK__RbObs exit0：390/1440登录表单和按钮启用、无未配置提示、零横向溢出、无脚本异常，匿名鱼缸401无数据、健康200。前次登录配置FAIL已关闭，托管登录后的真实本人数据GET仍未验（共享正式Supabase，缺已登记QA账号）。不将表单可用或Auth settings200当作真实登录成功。未修改Production配置、数据或正式域名5f573a7d；SSO保留。此前完整本地登录/保存/隔离与托管其他功能测试保留。


**2026-12-22 托管940d72a7：** Vercel READY，业务健康200，公开486物种/34篇，匿名鱼缸401且无数据；真实Chrome直连Vercel短期认证，登录页可渲染但禁用（缺VITE_SUPABASE_URL与VITE_SUPABASE_ANON_KEY），托管Auth FAIL。wc_job_DVvnuemN1ZLNpqIs 390/1440实际设置账号跳转、红灯捕食/移除重算、访客本机创建刷新共6项PASS输出，零横向溢出及同源HTTP/pageErrors；阻止非GET和外部资源，不等于完整跨浏览器验收；等待任务退出码记录。已登录托管读回未验，本地真实登录/保存/隔离既有证据保持。未修改配置、代码及Production；正式域名仍5f573a7d READY。

终态补记：wc_job_DVvnuemN1ZLNpqIs exit 0，6项专项PASS；完整发布验收仍未通过。



**940d72a7验收补记：** 本地实际网页登录创建/保存60×30×35 API读回，刷新后可见摘要60x30x35cm（wc_job_xJVMdXcpi15mJOox，隐藏输入断言FAIL，不计全脚本PASS）；A→B→A真实可见账号隔离（wc_job_moBKSi9jh5ymDrsf，旧会话401致脚本FAIL），独立终态wc_job_hSyRr92DVdAjaV42 PASS exit0，退出旧401、新登录200且owner匹配、访客本机ID不变、云端不变、清理200。前一专项两账号清理遇旧令牌401，可能有本地QA残留。原构建及lint/repository-boundary/混养修复证据保留。预检PASS，6文件commit并push 940d72a77517c2633fbf88daa77e70359c508d0d，受保护Preview dpl_D8GdDnmzZ8EX8PS8Z7sRqcysp9yV BUILDING；托管验收未完成，Production 5f573a7d不变。

终态更新：部署READY，固定SHA一致、构建64.1秒，SSO保护保持、匿名/login HTTP302；不将READY当作托管用户路径验收通过。



**最新候选补充证据：** 本地真实用户A/B Auth 与业务API创建201、修改200、新会话读回200、双用户列表隔离、双向跨用户读取404、跨用户修改404、匿名401、测试鱼缸清理200均通过。混养硬冲突移除与捕食摘要优先级修复真实Chrome390/1440通过（wc_job_HOsAO0pk9kjX6dh3）。普通登录页面/设置入口与本机数据保护6文件候选 lint/repository-boundary PASS（wc_job_KFstl1JqVZp1bVed）；本地绑定构建和A网页登录实际通过，但首轮未进入创建（wc_job_szGVzQ8xsmdYRQa1，Welcome等待遗漏），修正复测 wc_job_ssrhPsnwc-YWo80G 尚未取得终态。网页真实保存/退出/刷新/同浏览器换账号及本机保护不登记PASS；完整受保护Preview未验，正式域名未变。

补记：wc_job_ssrhPsnwc-YWo80G 终态 TIMEOUT 180秒（本地构建阶段，无网页保存证据）。



**固定 `9cdca31e` 最新实测：** 远端 Preview SHA 与本地相等，Vercel READY；正式域名仍为 `5f573a7d`。本地 web build、API 类型、API origin、published content isolation PASS；Chrome 图鉴两尺寸图片详情抽样、养护三步/保存刷新/风险限制、访客鱼缸创建刷新 PASS。混养 Chrome job `wc_job_A-EQJaLZlXLxo4OQ` 及原生 Safari 18.3 job `wc_job_z4kkDhVQWewIELbf` 均 exit 0，各390/1440px四项共16项，验证 pH 5–6→6→5–6、数量更新及无横向溢出。原 Safari 失败属启动等待/动作时序，后续真实点击已通过。硬冲突替代、旧结论断言差异、真实登录云端回写和用户隔离尚未通过，完整 Safari/真实 iPhone/受保护 Preview 仍未验。恢复本地 Auth 返回200不代表登录保存验收；CLI status/邮件端口仍有环境缺口。Production 不变。


本轮不登记未经实际复测的PASS。原M1→M2科学、安全、生产授权以及RAG独立机器门禁不变。

| 验收项 | 通过标准 | 当前证据/状态 |
| --- | --- | --- |
| 同一候选 | 本地、受保护Preview与正式发布分别记录准确版本；差异已对账，无无关Dirty进入候选 | 9cdca31e为待核验本地候选；历史b16a966c提交不能代替新候选验收 |
| 图鉴 | 486目录身份/图片映射无丢失；真实搜索、详情、返回及图片加载正常；未确认字段清楚标记 | 486发布快照与本地双分辨率资产有证据；新候选/正式网页未验 |
| 混养 | 两/三鱼在真实页面产生一致有依据的结论，数量/条件重算、替代与风险呈现符合原边界，未知不得显示为安全 | 历史编译Chrome组合通过；最新版本待验 |
| 养护 | 34篇与102步骤可读取，来源与已审/未审边界一致；完成与保存刷新正常，无旧41篇重复 | 原数据库发布及旧文归档已验；最新前端读写待验 |
| 我的鱼缸 | 正常登录用户创建/保存/刷新持久化、双用户隔离、备选与现实入缸严格分离 | 历史本地证据存在；新候选真实云端待验 |
| UI与性能 | Chrome桌面/移动及实际Safari关键路径正常，无阻塞错误；冷启动至少三次并记录中位数，图片/资源错误及前后差分可见 | 已有启动优化提交；最新统一候选待验 |
| RAG独立 | Q04真实连续闭环、Q07原文忠实比较、陌生题真实SSE有效回答与引用安全；不推广未验新RAG | 现有程序回归PASS，Q07历史局部真实通过；Q04真实复测受阻、整体SSE未通过 |
| 发布 | 上述可独立交付模块真实Preview验收后才进入独立Production授权；未验RAG保持原线上能力或安全降级 | 未授权、未验收，不宣称上线完成 |



**2026-12-09 · T6｜Aqua 14种私有鱼卡、92条来源参考的四文件受保护 Preview 已 READY。** 复用原 Vercel SSO Preview Git base `d9660e08`，在仓库外Git archive隔离构建并仅合入`src/pages/Encyclopedia.tsx`、`src/data/catalogPendingHouseholdSpecies.ts`、`src/data/catalogHouseholdCareSourceReferences.ts`和`src/components/encyclopedia/HouseholdIdentityDraftReferences.tsx`四个路径，完整npm build/TS和Chrome 390/1440真实四场正负例PASS；独立Git提交`79533887f2e35d127f43aa052029151116ee1b8e`、branch`release/aqua-t6-catalog14-sso-preview-20261209`，远端只新增Preview分支，main SHA未变、本地正式HEAD未变且无其他Dirty混入。Vercel**部署`dpl_22dv2Ygkd956Dt2eJRezZ5y5wDYB` READY**，`https://aquaguide-mus25vai2-chusday97s-projects.vercel.app/encyclopedia?mode=browse`；匿名访问图鉴及API均302→Vercel SSO，SSO保护完整；同SHA重复手动部署已取消以节约成本。**仍需登录态真实Preview页面及Safari核验**（不可把匿名302视为页内验收），14条身份草稿依旧私有、92条来源值均非科学批准、混养0、Production写0；既有33鱼132源字段尚不在本次四文件Preview范围。证据`evals/AQUA_T6_CATALOG14_PROTECTED_SSO_PREVIEW_DEPLOY_QA_20261209.json`。

**2026-12-09 · T1→T5｜14种新增鱼七字段来源参考已在真实Chrome＋Safari完成用户页闭环。** 现有14条私有身份草稿在图鉴搜索可找到，已有14×水温/pH/GH=42个数值来源参考；新增标准体长14、缸底建议13、有明确最低群体数量9、行为提示14共50个来源参考（及3个带明确情境的示例升数），统一展示在当前`src/pages/Encyclopedia.tsx`既有候选卡内。来源数据显示SL标准体长而非尾鳍总长，缸底长宽/情境升数**不等于已科学签核最低容积**；未明确群体数目保留未知。Chrome 390/1440 **5/5 PASS**，Safari18.3 390px **4/4 PASS**；旧三字段、来源链接和所有兼容性禁止标记保留，页面无JS异常/横向溢出。TS及Vite构建PASS，T1/T5各自有精确文件范围；**0 Field Authority新批准，0正式图鉴新公开物种，0Production写入，SSO Preview/Production待单独发布**。证据`evals/AQUA_T5_CATALOG14_EXTRA_HOUSEHOLD_REFERENCE_CHROME_SAFARI_QA_20261209.json`。

**2026-12-09 · T5｜图鉴14种新增鱼来源分级显示已完成真实Chrome/Safari回归。** 在已有12种身份候选上仅增两种`Poecilia wingei`、`Trichogaster lalius`的原来源温度/pH/GH，均明确`pending`未审核；T5修复旧组件将温度一律标成已核对的误导，按三字段独立状态显示。真实本地Chrome390px与Safari18.3 390px均测试安德勒孔雀鱼、丽丽鱼、辣椒灯对照**各3/3 PASS**，新增两种6/6个状态正确为`pending`，来源链接正常，原12种既有supported/partial不退化；TypeScript、Vite构建均PASS。现有14条私有身份草稿仍未公开，前端14种身份搜索+42参考数值**只在本地构建**，没有Field Authority新增批准，也未改变T2或Production。下一步T0独立批准SSO Preview发布；T1针对14种继续补四个家庭养护字段，并走原 Reviewer/Field Authority。证据`evals/AQUA_T5_CATALOG14_SOURCE_GRADE_CHROME_SAFARI_QA_20261209.json`。

**2026-12-09 · T5｜Safari 18.3 本地图鉴真页面与返回操作通过。** macOS 系统 Safari WebDriver 实际打开 Aqua `127.0.0.1:4173` 本地正式 Vite 构建：390px 月光鱼partial四字段、1440px 宝莲灯pending四字段、390px 黑裙鱼insufficient隐藏数值、1440px身份HOLD不出现参考卡，**4/4 PASS**；来源与许可URL/新窗口属性核对、移动端无横向溢出。真实 Safari 点击“返回”后弹窗关闭并返回`/encyclopedia?mode=browse`。与已完成Chrome4/4一起验证了T5的本地显示和来源边界，不修改科学资料和混养。**真实 iPhone Safari、SSO Preview及Production仍未验证/发布**。证据`evals/AQUA_T5_ATLAS_SOURCE_REFERENCE_SAFARI_NAVIGATION_QA_20261209.json`。

**2026-12-09 · T5｜实际 Chrome 390/1440 图鉴来源参考面板 4/4 验收通过。** 使用本地正式 Vite 构建的隔离 Preview 与系统 Google Chrome，逐个打开真实`/encyclopedia?mode=browse&species=`详情：`sp_0011`月光鱼移动端partial四字段展示、`sp_0432`宝莲灯桌面端pending四字段展示、`sp_0010`黑裙鱼移动端insufficient原值隐藏、`sp_0056`身份HOLD桌面端参考卡不出现；4/4均PASS、页面JS异常0。原source-only投影33鱼132字段/当前30鱼120项参考数值，T2无消费，Field Authority批准0；真实Chrome验收不代表Safari、受保护SSO Preview或Production发布。证据`evals/AQUA_T5_ATLAS_BATCH33_REFERENCE_PANEL_QA_20261209.json`。

**2026-12-08 · AQUA_T5_MINIPARROT_SAFE_VOLUME_FIT_20261208 · T5 正式修复四张迷你鹦鹉鱼卡最低水体误导。** T0给定唯一T5文件 src/components/SpeciesDetailDialog.tsx，T5按历史已批准的uchg精确受控流程保留原SHA到仓库外、短暂解锁、单文件修改、立即重新uchg，原内容已核对。四张身份未核清迷你鹦鹉卡的未经审核40/48/64升不再显示为最低水体，统一显示最小水体待核验；所有鱼缸空间适配仅由已审reviewedTank决定，不再以未经审核图鉴最小数值给green。真实Chrome 390/1440 4卡+红绿灯审核54L+兰寿金鱼未审核160L合计12/12通过；Web TypeScript与65项原混养回归PASS，0页面异常、0横向溢出。本地Vite API代理未启动，出现ECONNREFUSED，不代表后端、Preview或实体Safari验收；科学资料未增加任何批准，0Production。原T1本地模型单次请求尚未执行且平台安全拦截，不允许绕过；下一阶段回T1原 Reviewer合法入口与Field Authority。证据 evals/AQUA_T5_MINIPARROT_SAFE_VOLUME_FIT_QA_20261208.json。


**2026-12-08 · AQUA_T0_MINIPARROT_SAFE_TANK_VOLUME_DISPLAY_20261208 · T0 将唯一下一任务分配 T5 单文件鱼缸水体展示与适配保护。** 实际Chrome确认迷你鹦鹉 sp_0021 身份HOLD且弹窗仍显示未经核验的原目录至少64升，同时写最低水体待核验，容易误导。当前 getSpeciesFitAssessment 可能让原始未经审核容量变绿。T5仅允许修改 src/components/SpeciesDetailDialog.tsx：身份未核清时隐藏原目录最低水体，所有鱼缸空间适配仅以reviewedTank真实审核值判断，未审保持info且不据此推荐入缸；不改原fishData、T1、T2、科学签发。前一T1 qwen3.5:9b精确本地单次请求 21550051b9693ab874a5435e749ca5ebcfa4823e7ebc8c146fda494cea17c7f2 因平台安全检查未执行，保留HOLD且不重放。QA需4卡真实Chrome手机/桌面+非迷你对照、TypeScript、兼容测试，封存后继续T1独立科学审核待办。证据 evals/AQUA_T0_MINIPARROT_SAFE_VOLUME_DISPLAY_SCOPE_20261208.json。



**2026-12-08 · AQUA_T0_MINIPARROT_LOCAL_ONE_SHOT_SCOPE_20261208 · T0 独立授权一条本地独立 Reviewer 任务。** 原双来源source-only校验PASS，原51热带鱼保留所有权利仅私有参考，论文2026 CC BY；本机已只读检查qwen3.5:9b在Ollama存在。以精确requestId 21550051b9693ab874a5435e749ca5ebcfa4823e7ebc8c146fda494cea17c7f2 注册唯一一次本地模型请求（上限1，ledger当前SHA 71ef3a141953eeae43485c02ecbf5acffbd2b6533936f4209e1184361b15e8b2，写账本在调用之前，禁止重放，失败不重试）。T1仅可修改现有原Reviewer和原测试+精确回执，不得新建系统、不允许付费模型、不发送版权文章全文、不自动批准科学字段或Production。输出只作科学来源候选，身份/水温/pH/成体长度/行为仍须原Field Authority裁决。证据 evals/AQUA_T0_MINIPARROT_ONE_SHOT_LOCAL_REVIEW_SCOPE_20261208.json。


**2026-12-08 · AQUA_T1_MINIPARROT_ORIGINAL_REVIEWER_ZERO_DISPATCH_20261208 · T1 原 Reviewer 双来源零模型输入接纳。** 沿用原有 run-aqua-m2-independent-field-review.ts、aqua-m2-independent-reviewer-contract.ts 和既有 Reviewer 测试，不新建脚本/审批系统。原 2026 CC BY《Biology》PDF 9,545,146B SHA817175da6…08e36、2018 ©保留所有权利家庭养护 HTML 53,446B SHA45a19bde…093bd6 均由Reviewer按原 SHA 核验，原件只存私有归档，家庭文章全文不得对外分发。核验了论文第一页许可、第四页人工杂交不确定分类/初始体长/实验水质与家庭养护文章候选值、水温25–28℃、pH5.5–7.0和原权利声明；将实验条件与家养推荐、原品系与商品卡精确身份严格隔离。原Reviewer真实source-only PASS，新增6条来源篡改负例及5条越权派发负例全部被拒，原Focus9和Html审核历史测试PASS，Web TypeScript PASS；原模型调用账本SHA未变，0模型、0新的科学审批、0Production。下一唯一步骤 T0_MINIPARROT_INDEPENDENT_LOCAL_SCIENCE_REVIEW_SCOPE_20261208：T0 独立审阅本地模型/费用与来源权利精确准入后，才允许T1在原Reviewer限次真实独立科学评价，得出结论后仍须原Field Authority裁决；2019河北原刊尚未获取，旧10cm与博文尺寸冲突待复核。证据 evals/AQUA_T1_MINIPARROT_SOURCE_INPUT_QA_20261208.json。


**2026-12-08 · AQUA_T0_MINIPARROT_DUAL_ORIGINAL_SOURCE_SCOPE_20261208 · T0 允许 T1 原Reviewer双来源零派发输入接线。** 新确认本机两份真原件：2026《Biology》CC BY PDF 9,545,146B SHA 817175da6aba1b95…108e36；2018 51热带鱼网页 53,446B SHA 45a19bdef10b947c…afd093bd6，仅私有非商用事实引用，保留所有权利禁止转发全文。2018来源含温度25–28℃、pH5.5–7.0、成鱼5cm和繁殖领地描述，但2026论文的两品系实验初始体长分别7.70/7.45cm，旧sp_0021/10cm又来自纯斑马慈鲷旧引用，因此成鱼尺寸有冲突，所有数值仍未过科学审核。原2019《河北渔业》只见公开节选，未取得原刊，禁止假称SOURCE_READY。下一唯一T1任务 T1_MINIPARROT_ORIGINAL_REVIEWER_SOURCE_INPUT_20261208，在已有 scripts/run-aqua-m2-independent-field-review.ts、scripts/aqua-m2-independent-reviewer-contract.ts、scripts/test-aqua-t1-focus9-original-reviewer-html-20261205.ts 内，只做两原件SHA+页面/科学断言的零模型验证与负例QA，不创建新审核系统；不派发模型、不直接签发Field Authority、不改鱼缸/混养/Prod。原文许可隔离，证据见 evals/AQUA_T0_MINIPARROT_DUAL_SOURCE_OWNER_SCOPE_20261208.json。


**2026-12-08 · AQUA_T1_MINIPARROT_HYBRID_SOURCE_AUDIT_20261208 · T1 精确来源归档通过，但科学审核未完成。** 已从研究作者机构库取得《Biology》2026 DOI:10.3390/biology15131043 的27页原刊PDF，9,545,146字节 SHA-256 817175da6aba1b95…108e36，第一页CC BY声明、第四页两种迷你鹦鹉人工杂交且属种未确定与实验初始体长逐字节校验 PASS。该研究没有独立证明任一Aqua SKU血统，也不提供家庭长期适温/pH/最小缸体；实验29.8°C和pH7.8禁止转成家庭适宜值。sp_0021原10厘米上限仍需复核斑马慈鲷旧FishBase来源，不自动撤销。2019《河北渔业》家庭来源目前仅可核网页节选，原刊未归档，不能签发。原Reviewer/Field Authority 本轮0调用0批准；源包与未批准范围见 evals/AQUA_T1_MINIPARROT_HYBRID_ORIGINAL_SOURCE_VERIFICATION_20261208.json。下一需由T0精确接纳原Reviewer的商业品系来源窗口，禁止将原GBIF或纯斑马慈鲷参数继承为已审数据。


**2026-12-08 · AQUA_T5_MINIPARROT_FOUR_CARD_CHROME_QA_20261208 · 四张迷你鹦鹉鱼卡真实 Chrome 本地展示技术验收 8/8 PASS。** 沿用经 T1/T2 独立封存、原 Authority PASS 的身份保护；通过本机 Vite+真实 Google Chrome 在390×844和1440×900分别实际打开四张商品鱼卡 sp_0021、sp_0147、sp_0148、sp_0222。四卡都显示身份未核清·暂不混养，温度/pH证据状态为 pending（不是已审），专业参数默认折叠且可展开，0横向溢出、0前端 JS pageerror；使用隔离本地测试鱼缸，真实用户数据未修改。本地后端API没有运行，Vite代理/content-bootstrap和compatibility-bootstrap出现 ECONNREFUSED；因此后端真实数据、Safari、受保护Preview和Production均未验收，不能将本地8/8等同上线。下一 T1 专注这四张卡真实身份与家养字段原Reviewer→Field Authority 审核，不增新脚本、不降低科学门禁。本轮无业务源码更改，无模型、数据库或Production写入。证据 evals/AQUA_T5_MINIPARROT_FOUR_CARD_CHROME_QA_20261208.json。


**2026-12-08 · AQUA_T2_MINIPARROT_LEGACY_ASSERTION_20261208 · T2 原测试断言安全校准。** 在上一轮已经正式封存的 T1 迷你鹦鹉商业品系身份保护基础上，T0 只授权 T2 修改原 scripts/test-tank-compatibility-engine.ts 一条旧断言。旧断言曾允许无对象级 approved identity 的 sp_0147 继承斑马慈鲷 territorial/breeding-defense 事实；T2 将其改为检查 identity boundary commercial_hybrid_identity_unresolved 且 ReviewedCompatibilityProfile 不存在。无 Domain 引擎、Reviewer、养护数据和发布权限更改。真实旧混养 65/65 PASS、Web TypeScript noEmit PASS、catalog identity boundaries 与 canonical architecture PASS、git diff --check PASS。T1 已完成四张卡本地身份保护、486目录仅3张状态变化。此次仅属本地代码及回归技术验收，网页 Safari/Chrome 真正展示和四鱼身份/水温/pH科学审批仍为独立待验收，Production 继续 HOLD。下一独立 T5 只读执行四张迷你鹦鹉真实页面浏览器验证，必要的源码改动必须独立T0精确写窗。证据 evals/AQUA_T2_MINIPARROT_LEGACY_ASSERTION_QA_20261208.json。


**2026-12-08 · AQUA_T1_MINIPARROT_IDENTITY_HOLD_20261208 · T1 已真实修改，科学资料仍待审核。** 原 Authority 已恢复 PASS 并登记本轮唯一 T1 写窗；T1 仅修改 src/data/catalogIdentityBoundaries.ts，将商业迷你鹦鹉三张品系 sp_0147、sp_0148、sp_0222 从无身份保护改为 commercial_hybrid_identity_unresolved；原本 HOLD 的 sp_0021 保留。正式源码运行的全486条差分只有三条变化，其余483条一致；新四张鱼卡均为 identity_hold。TypeScript noEmit PASS，原 identity-boundaries 与 canonical-architecture 测试 PASS。旧 T2 混养回归 64 PASS / 1 FAIL：mini parrot ornamental variant inherits reviewed territorial authority，旧断言要求在没有该品系 identity/territoriality 当前已审核字段的情况下继承基础种领地事实，和本轮安全身份保护冲突。本轮状态待验收，不伪称65/65；下一唯一由 T0 精确登记 T2-LEGACY_MINIPARROT_INHERITANCE_ASSERTION_20261208，仅改旧测试对无审身份保守拒绝的预期、完成65/65再封存。不批准任何物种科学字段，不修改来源或真实亲本，不发布 Production，不触发收费 Reviewer。证据 evals/AQUA_T1_MINIPARROT_IDENTITY_HOLD_QA_20261208.json。


**2026-12-08 · AQUA_T0_MINIPARROT_T1_EXACT_SCOPE_20261208 · T0 指定唯一后续写入 Owner T1。** 用户授权的精确恢复已完成：原91项 T5 未登记改动全部逐字节在仓库外保全，2份源码与4张现用图片按原SHA恢复，85份未登记文件隔离；原项目 preflight PASS、Git HEAD 未变。当前唯一 T1 任务为 T1_MINIPARROT_THREE_VARIANT_IDENTITY_HOLD_20261208，业务源码仅 src/data/catalogIdentityBoundaries.ts。仅对 sp_0147、sp_0148、sp_0222 添加保守商业身份待定保护，保留 sp_0021 保护，不修改学名、原 Reviewer、科学字段、混养Domain或发布权限。修改前后须通过原T1精确范围门禁、四鱼/486目录对照、Web TypeScript 和原混养引擎回归；完成后正式封存并复跑预检。科学 Field Authority 和家庭养护数值另列未完成，Production／收费模型仍 HOLD。凭据 evals/AQUA_T0_MINIPARROT_IDENTITY_SCOPE_20261208.json。


**2026-12-07 · T1 发现并阻断 Focus9 一条真实家庭商品名→学名错配。** 原图鉴 `sp_0467` 把「黑尾大勾」关联 `Hyphessobrycon megalopterus`（黑扯旗／black phantom tetra），但多家独立水族商家的「黑尾大勾/黑尾大勾旗」商品标为 `Moenkhausia costae`；不是 GBIF 本体的错误，而是 Aqua 本地中文商品名称与物种关联的冲突，不能以 GBIF EXACT 99 或旧3条模型 taxon supported 覆盖。T1 已在原 `src/data/catalogFieldReviews.ts` 的**同一 sp_0467 identity draft** 增加来源链接及 `CONFLICT / HOLD`，未删除信息、未批准也未改共享 `fishData.ts`。原 Reviewer 精确身份预检现明确区分「学名档案3/3核对」与「数字目录名称：霓虹燕子、斑节鳉 2 条待独立审批候选；黑尾大勾 1 条冲突HOLD」；旧模型3原回执与账本SHA未变。新增真实图鉴/原回执/审核草稿联动回归 PASS，独立原Reviewer旧HTML/安全负例、TypeScript、原Field Authority保护及canonical身份测试PASS。**后续最小修复**：原 `src/data/fishData.ts` Owner门禁查得 `CHAT_TASK_OWNER_UNASSIGNED`，必须T6精确映射后由对应T1在单独范围修正商品名及相关目录数据（不能直接把黑尾大勾的养护事实嫁接到 `M. costae`），并独立送两条无名称冲突的候选进入原审批；未获审核批准不得开放身份/混养。下一唯一 `T6-FOCUS9_FISHDATA_EXACT_OWNER_MAPPING_01`。证据 `evals/AQUA_T1_FOCUS9_DIGITAL_CATALOG_IDENTITY_EVIDENCE_20261207.json`。

**2026-12-07 · T1 原 Reviewer 的三条本地独立模型调用真实完成并归档。** 依T0正式一次性窗口，在唯一工作区用现有 `scripts/run-aqua-m2-independent-field-review.ts` 调用本机 `qwen3.5:9b` 三次，原尝试账本在每次调用前先落盘；三条 `SOURCE_SCOPED_IDENTITY_REVIEWER_RECEIPT_ONLY` 均有真实原始模型响应、契约校验PASS、无失败及重试，原账本SHA `be62dfe…f213d`→`caf3786…efa08`，真实原件回执SHA `6eae022…cc1a9`。霓虹燕子/黑尾大勾/斑节鳉 **3/3 GBIF taxon `supported`**，但三条 `catalogObjectBinding` 都为 `unverified`，不等于 Aqua 原 Field Authority 已签核，仍为0/3。独立读回现有数字图鉴 `src/data/fishData.ts` 与三GBIF学名/物种ID精确匹配 **3/3 PASS**，当前模型使用了针对现实中实体鱼来源的保守判定，混淆数字目录对象与实体鱼个体；**不得据此要求常见家庭鱼逐条遗传学/物理血统证据**。**下一唯一 `T1-FOCUS9_DIGITAL_CATALOG_IDENTITY_EVIDENCE_REVIEW_01`**：对准数字图鉴 Aqua ID→学名映射与归档GBIF匹配，以新来源边界审核对象关联，禁止重放已完成的3请求；实际独立审核、原 Field Authority 必须真实签收，才可开放混养所需字段。生产0写入/付费云0请求/没有自动批准。证据 `evals/AQUA_T1_FOCUS9_LOCAL_IDENTITY_ORIGINAL_REVIEW_DISPATCH_ACCEPTANCE_20261207.json`。

**2026-12-07 · T0 为 Focus9 三种身份正式登记原 Reviewer 本地独立审阅的一次性窗口。** 源候选及响应契约已通过零模型测试，指定唯一写入Owner T1、现有 `scripts/run-aqua-m2-independent-field-review.ts`、原 `evaluation/product/aqua-m2-independent-field-review-attempts.json` 与 `evals/AQUA_T1_FOCUS9_LOCAL_IDENTITY_REAL_REVIEW_RECEIPTS_20261207.json`，三条确定性请求ID且旧账本命中均为0；指定 `qwen3.5:9b` 本机 Ollama、总最多3条、逐条持久化后调用、失败不重试/不重放、0付费云请求。输出严格分离 taxon 支持与 catalog 对象绑定；真实回执不等于自动 Field Authority。**下一唯一 `T1-FOCUS9_LOCAL_IDENTITY_ORIGINAL_REVIEWER_DISPATCH_01`**：沿用原 Reviewer 执行受限本地模型，安全归档原输出与尝试结果，复核原 Science/Field Authority 不可自动提升。证据 `evals/AQUA_T0_FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_20261207.json`。

**2026-12-07 · T1 既有独立 Reviewer 的 Focus9 身份响应契约完成本地验收。** 仅扩展原 `scripts/aqua-m2-independent-reviewer-contract.ts`、`scripts/run-aqua-m2-independent-field-review.ts`、已有 `scripts/test-aqua-t1-focus9-original-reviewer-html-20261205.ts`：绑定三种 GBIF 归档原件SHA、Aqua物种ID/学名/usageKey/精确来源引用，区分 `taxonomySupport` 与 `catalogObjectBinding`；模型提出 supported 仅作为候选响应，**不能代替原独立模型运行回执或原 Field Authority**，三类发布/审批权限始终为 false。通过既有原 Reviewer `--verify-identity-only=true --verify-only=true --identity-response=...` 验证3条合成测试响应，16条篡改/越权负例全部拒绝；旧原始HTML/7条家庭资料及原16项来源负例、Web TypeScript PASS。仅测试假响应，不产生真实独立审核凭据；审签 `0/3`、Field Authority `0/3`，原尝试账本SHA保持 `be62dfe6…f213d`，模型调用0/Production0。**下一唯一 `T0-FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_01`**：为现有 T1 Reviewer 的独立本地 `qwen3.5:9b` 至多三条身份任务配置精确一次性写入范围、账本请求ID及回执Owner，无旧请求重试和任何付费云模型；正式调用与记录须在该窗口独立准入后执行，Review回执真实存在才交 Field Authority。证据 `evals/AQUA_T1_FOCUS9_INDEPENDENT_IDENTITY_RESPONSE_CONTRACT_QA_20261207.json`。

**2026-12-07 · T1 已将三条 GBIF 身份对象精确接入原 Reviewer 的零模型输入预检。** 仅修改原 `scripts/run-aqua-m2-independent-field-review.ts` 及已有原Reviewer测试：新增严格 `--verify-identity-only=true --verify-only=true --dispatch=false --max-requests=0` 通道，逐项核对原归档 GBIF SHA、308目录来源、三种 Aqua 物种 ID＋标准学名＋GBIF usageKey、CC BY署名、当前源控制 `CatalogFieldReviews` 草稿与独立Reviewer回执不存在。3/3 正例PASS、身份包造假/原件篡改/越权派发等16反例全部拒绝，原Reviewer 7项家庭网页来源验证与8＋8原负例PASS，Web TS PASS，原模型尝试账本 SHA 不变；新脚本0、模型调用0、Field Authority0、Production0。**明确未签核**：本通道只验证原身份输入，不能签发 Reviewer 决定或直接批准 Field Authority。**下一唯一 T1 `T1-FOCUS9_IDENTITY_INDEPENDENT_RESPONSE_CONTRACT_01`**：复用原Reviewer与原账本、优先本地零费用 `qwen3.5:9b`，建立三条身份独立审阅的严格回执契约、限次及错误不重试；只在经过原独立签核和原 Field Authority 验收之后更新身份，绝不自行把本次预检升级为批准。证据 `evals/AQUA_T1_FOCUS9_ORIGINAL_IDENTITY_PRECHECK_ADAPTER_QA_20261207.json`。

**2026-12-07 · T0 完成 Focus9 三物种原 Reviewer 入口及零成本预检。** 最新正式 `--preflight PASS`；以现有 `scripts/run-aqua-m2-independent-field-review.ts --verify-only=true --verify-source-only=true --dispatch=false --max-requests=0` 对原4个家庭网页、7条 source-only 候选执行真实核验 PASS，账本 SHA `be62dfe6…7ba7375b1af213d` 与GBIF原件 SHA `5d9314c4…9830d2` 前后不变。原GBIF三条学名/usageKey/图鉴对象精确比对 3/3 PASS，原审核负例和 canonical 身份体系 PASS。**第一分歧不是缺来源：**原 Reviewer 的 source-only 通道仅支持 `social_behavior/territoriality` HTML，普通独立字段通道仅支持已约束的网页/PDF/Parquet事实且输出 `canPublishField=false`，尚无三条 GBIF JSON→Aqua 身份对象的独立审核回执入口；旧ModelScope失败请求属于 `sp_0473`、不可重试。已只读查到本机 Ollama `qwen3.5:9b`，但这只是可用性，不是身份审核结果或正式调用许可。**下一唯一 T1：`T1-FOCUS9_IDENTITY_ORIGINAL_REVIEWER_INPUT_ADAPTER_01`**：在既有 Reviewer 的精确源码/原测试内添加仅限三GBIF对象的 SHA/身份字段核验与独立 Reviewer 收件契约（不另建脚本/审批系统），优先只做零模型输入/负例/回执约束，取得真实审签后才由 Field Authority 接纳。当前 `independentReview=0/3`、Field Authority `0/3`、Model/Production调用0；继续禁止模型旧请求重放、草稿自动批准。证据 `evals/AQUA_T0_FOCUS9_IDENTITY_REVIEWER_ROUTE_PREFLIGHT_20261207.json`。

**2026-12-07 · T1 三种Focus9鱼种身份只读复核完成，来源已齐，独立审核仍为0/3。** 正式 `src/data/catalogFieldReviews.ts` 霓虹燕子 `sp_0135/Pseudomugil furcatus/GBIF2411765`、黑尾大勾 `sp_0467/Hyphessobrycon megalopterus/GBIF2354646`、斑节鳉 `sp_0113/Epiplatys annulatus/GBIF2348780` 均为 `draft`、`reviewedAt=null`；三条原GBIF来源已登记并核对原始归档 SHA `5d9314c4…9830d2`，Catalog原源码SHA `275d0dff…77e02` 与既有证据相符。T1原HTML Reviewer 4原页/7候选、8旧＋8来源负例、2禁止绕过派发路径均PASS；Field Authority保护与品系身份隔离测试PASS。已核实旧ModelScope单次调用用于另一物种 `sp_0473`，`ECONNRESET`且无有效回执，禁止重试/复用；三条身份本轮未触发任何新模型。T2 Focus9 API本地负例曾3/3挡住无独立审批身份，但未发布、无云端验收；不可把CC BY来源或GBIF匹配当Field Authority终签。**下一唯一 T0 `T0-FOCUS9_THREE_IDENTITY_ORIGINAL_REVIEWER_PREFLIGHT_01`**：只做原Reviewer三个精确身份对象的零成本来源/调用路线预检和一次性窗口核准；涉及可能收费的全新模型审核需独立精确许可，禁止复放旧请求。真实Review回执后才由T1在原Field Authority推进并交T2复算。证据 `evals/AQUA_T1_FOCUS9_THREE_IDENTITY_REVIEWER_READINESS_20261207.json`。

**2026-12-07 · T5 已接通混养评估签名并通过真实 Chrome 防重复历史验收。** 仅修改原 `src/components/CompatibilityRiskCalculator.tsx` 的记录调用签名：以同缸、选鱼数量／生命周期、已存鱼群、实际水质/体积/稳定性、`catalogVersion`、结果与配对规则组成可跨刷新稳定的 `evaluationSignature`，向已独立封存的 T2 服务传递。真实 Chrome 1280×900：熊猫鼠＋孔雀鱼两鱼刷新 ID不变；再加宝莲灯三鱼刷新 ID不变；改变孔雀鱼数量，新ID正确生成，即使状态仍 `insufficient_data`。Chrome 移动390×844：身份HOLD的迷你鹦鹉鱼备选保存与刷新 ID不变；pH6.5→7.2 即使结论未变也生成新评估，再刷新稳定。真实鱼缸库存0意外改动、JS异常0，Web TS PASS、旧科学引擎65/65；不改Domain、Reviewer、数据审核、Production。**只验收本地 Chrome，不声称Safari/WebKit、受保护Preview或云端保存已通过**；旧自动化选择器与T2一项旧断言另列后续，不阻断已证明的真实路径。**下一唯一 T1 `T1-FOCUS9_THREE_IDENTITY_REVIEWER_READINESS_READ_01`**：只读核对三种待审鱼身份的原Reviewer凭据、回执及Field Authority门禁，能沿用现有审批即继续，不新建审核系统、不主动触发付费模型/Production。证据 `evals/AQUA_T5_COMPATIBILITY_SIGNATURE_REAL_BROWSER_QA_20261207.json`。

**2026-12-07 · T2 混养记录签名防重服务已实现并完成隔离验收。** 原 `src/services/compatibility/compatibility-records.service.ts` 只增可选 `evaluationSignature` 字段，若同缸、同物种集合、同结论且同签名已记录，直接返回原记录，不改UUID/评估时间/存储、也不重复上报 `compatibility_completed`；不同签名（数量／鱼缸水质／审核版本）、结论或鱼缸仍执行原有记录更新，旧无签名调用仍保持旧语义。隔离7类场景全部PASS、原onboarding激活回归PASS、混养引擎65/65、T4计划入缸mock PASS、Web TS PASS；仅本地源码，零Production与科学/身份审核。**本轮尚未接通页面，因此真实刷新仍可能重写记录，不可宣布端到端修复。下一唯一 T5 `T5-COMPATIBILITY_RECORD_SIGNATURE_UI_HANDOFF_01`**：仅在原 `src/components/CompatibilityRiskCalculator.tsx` 接入基于原计算签名、数量、鱼缸水质、审核版本的稳定签名，并用真实Chrome两鱼／三鱼及刷新验收不再改历史；不修改科学Domain/Reviewer。证据 `evals/AQUA_T2_COMPATIBILITY_EVALUATION_SIGNATURE_SERVICE_QA_20261207.json`。

**2026-12-07 · T2 混养历史记录刷新只读根因核验完成。** 本地内存模拟正式 `recordTankCompatibility` 同一鱼缸＋同一三鱼组合＋相同 `insufficient_data` 连续调用，第二次 UUID 不同并覆盖首条，历史仅保留1条；改为 `caution` 时确实需触发新记录。原因：页面 `recordedEvaluationKeyRef` 只在本次挂载内记忆计算签名，刷新后清空；T2结果存储未保留签名，每次调用重新生成 UUID；养护历史又以 UUID 为主键。T2 单文件 `src/services/compatibility/compatibility-records.service.ts` 所有权 PASS，但唯一页面调用者 `src/components/CompatibilityRiskCalculator.tsx` 明确归 T5，T2 直接写此文件被 Owner 拒绝。不能仅按鱼种与结论去重，否则相同风险等级下数量、水质、证据变化后的真实计算将被误吞。**下一唯一 T2：`T2-COMPATIBILITY_RECORD_EVALUATION_SIGNATURE_SERVICE_01`**，仅新增向后兼容的可选评估签名及同签名持久化防重；其余逻辑、旧记录、科学结论、入缸权限不变，之后由独立 T5 精确窗口在 UI 传入包含数量、鱼缸条件和结论依据的稳定签名并验收刷新不改写。证据 `evals/AQUA_T2_COMPATIBILITY_RECORD_REFRESH_READ_20261207.json`。

**2026-12-07 · T4 本地真实用户路径验收通过，仍有跨 Owner 与浏览器发布缺口。** 原正式 `--preflight PASS`。本地 Chrome 1280×900 实际查鱼、熊猫鼠6＋孔雀鱼5、再加宝莲灯1，按真实页面保存备选后刷新：两鱼／三鱼备选、数量和心愿单不丢，熊猫鼠原有6尾不改、0自动入缸、0页面脚本错误；Chrome 移动390×844 对身份HOLD的迷你鹦鹉鱼保存与刷新同样通过。T4本地计划鱼仓储5例、服务器权限5例、创建/删除边界、Web TypeScript PASS，0模型／0 Production。**不等于**云端真实持久化、Safari或受保护Preview通过：本机 WebKit Playwright 版本不匹配无法启动。发现T2结果记录 `recordTankCompatibility` 在页面刷新时为未变化的三鱼判断改写 `id/evaluatedAt`；旧浏览器自动化文案断言落后于正式UI，原T2计划入缸脚本另有第99行`caution`对`insufficient_data`旧期待。以上均未跨Owner修改。**下一唯一T2** `T2-COMPATIBILITY_RECORD_REFRESH_STABILITY_READ_01`：只读核查评估记录的真实写入语义并提出最小防重方案，不擅自压制真实重新评估；后续T1独立身份Reviewer与T5 Safari/Preview分支保留HOLD。证据 `evals/AQUA_T4_LOCAL_TWO_THREE_SAVE_RELOAD_BROWSER_QA_20261207.json`。

**2026-12-07 · T2 四项旧混养回归断言已按真实审核事实校准，65/65 PASS。** 仅调整既有 `scripts/test-tank-compatibility-engine.ts` 八处测试约束：七彩神仙鱼以已审 `group_requirement_gap` 提示群体差异；雷龙捕食源已审不等于所有资料就绪，保留 `species_evidence_ceiling/partial`；Karbi Anglong 的品系 pH 继承仍未获审核，继续 `insufficient_data`；小精灵鱼已审群游至少6尾，计划1尾保留警告。正式两阶段7组/42次、Focus60同条件1770对、违规自动入缸0，Web TS `--noEmit` 退出0。未改科学数据/引擎、未批准T1三种身份（0/3）、未改Production。**下一唯一 T4 `T4-HOUSEHOLD_REAL_SAVE_RELOAD_QA_01`**：验证查鱼、两／三鱼风险解释及备选鱼保存→刷新实际链路，随后 T5 Chrome/Safari/受保护 Preview；身份独立Reviewer继续独立HOLD。证据 `evals/AQUA_T2_LEGACY_TANK_FOUR_REVIEWED_EXPECTATIONS_QA_20261207.json`。

**2026-12-07 · T6 完成旧混养回归单文件精确 Owner 接线。** 只在原 `scripts/aqua-authority-preflight.mjs` 将 `scripts/test-tank-compatibility-engine.ts` 归属为 T2，未改混养规则、T1 审核、Production 或模型。T2 正例 1、其他角色拒绝 6、相邻路径拒绝 3；正式 Authority 全量治理测试、精确 T6 Scope、`git diff --check` 均 PASS。当前旧混养回归为 61 PASS / 4 FAIL，4 个旧断言需由 T2 结合已审事实及身份门禁调整，尚未宣布全绿。**下一唯一 T2：`T2-LEGACY_TANK_COMPAT_FOUR_EXPECTATION_ALIGNMENT_01`**，仅允许测试文件一处，禁止以降级已审事实消除 FAIL；随后 T4/T5 做网页和鱼缸保存刷新验收。证据 `evals/AQUA_T6_LEGACY_TANK_COMPAT_EXACT_OWNER_QA_20261207.json`。

**2026-12-07 · T0宝莲灯sp_0432/ph一次新Reviewer许可与写窗已登记（非派发成功声明）。** 正式preflight PASS、source-only 原件1条PASS、ledger4条/新ID0重复、T6回执精确T1 Owner PASS。T1最大一笔ModelScope可能计费请求，无重试/复用旧失败；成功回执仅验证源对应的数值，不自动签科学/权利或放宽pH判定。不能在新T1 preflight、check scope或账本出现变化时继续。证据evals/AQUA_T0_CARDINAL_PH_ONE_SHOT_REVIEWER_REGISTRATION_20261207.json。

**2026-12-07 · T6 exact new Reviewer receipt owner code-level PASS。** 单新ID仅T1可写，6误Owner/3邻接请求全部拒绝，原 Authority 自检/Scope/diff PASS；该变更不授权任何可能计费的ModelScope调用，T0须另登记新一次请求及T1唯一窗口，且返回最多source-scoped审核回执、不可代替家庭范围科学终审/Field Authority。证据evals/AQUA_T6_CARDINAL_PH_EXACT_RECEIPT_OWNER_QA_20261207.json。

**2026-12-07 · T0派发门禁审计PASS，模型派发未执行。** 原Reviewer新ID0重复、4条历史账本、ModelScope可用且明确可能计费；旧Beckfordi ModelScope失败请求绝不重试。T6 Owner窗口只许可为精确新ID回执增加T1所有权，其它Owner与邻接路径全部拒绝；T0/T1未取得完整新派发写窗前禁止ModelScope。即使之后单次source-scoped Reviewer返回，也不是科学终审/Field Authority/版权授权。证据evals/AQUA_T0_CARDINAL_PH_EXACT_MODEL_RECEIPT_OWNER_WINDOW_20261207.json。

**2026-12-07 · T1独立科学Reviewer精确请求输入准备PASS，模型科学裁决未执行。** 请求ID按原源与字段SHA计算并与当前attempt ledger校验不重复，家养/环境/繁殖应用场景及6.5–7风险差分明确。原source-only验证仍不能替代独立Reviewer+Field Authority审核，来源权利另签；模型调用0、批准0、生产0。T0须先决定新请求一次性授权，不得绕过成本或旧ModelScope禁重试条件。证据`evals/AQUA_T1_CARDINAL_PH_INDEPENDENT_REVIEW_REQUEST_20261207.json`。

**2026-12-07 · T0接纳T1宝莲灯pH范围差分证据：本地科学上下文和4个水质案例已核，模型独立科学审查/Field Authority尚未执行。** 现有环境4–6保持生效；家养4.6–7非正式批准，6.5–7的tank_ph_conflict仍保守提示，不能把已验源误作已审科学。下一T1只准备/受控申请原Reviewer精确科学裁决，旧付费失败请求不得重试。证据`evals/AQUA_T0_ACCEPT_CARDINAL_PH_SCIENCE_SCOPE_20261207.json`。

**2026-12-07 · T1 pH科学差分与当前用户影响证据已核，独立审核和最终字段审批仍HOLD。** 来源4–6/4.6–7/4–7.5/3.5–7.5按自然环境/家庭条件/繁殖场景分类；4个现行真实水质案例已只读验收，所有入缸许可仍false。原Reviewer零派发来源验证之前已PASS，但本轮未执行模型或签科学值；来源权利声明和上游权利仍区分，不能直接批准任何家庭范围。证据`evals/AQUA_T1_CARDINAL_PH_INDEPENDENT_SCIENCE_SCOPE_20261207.json`。

**2026-12-07 · T0接纳宝莲灯pH来源链路工程级PASS、科学审核HOLD。** 实际original HTML、条款/lineage三SHA读回与原Reviewer真实verify-only 1条PASS；原群游回归及TS检查PASS，0生产和0模型。需要T1独立科学审查家庭长期养护4.6–7与既存已审4–6、上游来源权利，再走原Field Authority。未核科学者不得转为正式pH、配对绿灯或生产。证据evals/AQUA_T0_ACCEPT_CARDINAL_PH_SOURCE_PRECHECK_20261207.json。

**2026-12-07 · T1原来源归档与原Reviewer输入验收PASS（非最终科学/权利验收）。** 真正cardinal-tetra网页32,360字节/原Hash 6ab8d786…与旧308快照不同，Terms/lineage已归档读回；真实Taxon、源表格pH4.6–7、条款/来源校验通过，原Reviewer单条verify-only PASS且旧beckfordi单条回归PASS，Web/API TS、T1 Scope、diff PASS。模型请求0、Field Authority新增0、PairRule0、生产写0；对比Aqua已审pH4–6存在适用性冲突，科学与权利最终签核待审。证据`evals/AQUA_T1_CARDINAL_PH_REAL_ORIGINAL_SOURCE_INTAKE_QA_20261207.json`。

**2026-12-07 · T2原HTML验证器精确宝莲灯pH分支本地工程QA PASS：1既存真实群游归档、1模拟cardinal pH、8安全负例；Web/API TS、Owner Scope、diff PASS。模拟数据不是实际网页证据；真实cardinal HTML尚未归档/签核，Reviewer科学/权利及正式模型派发0，T4/Safari/Preview/Production仍未验。证据evals/AQUA_T2_CARDINAL_PH_HTML_VERIFIER_QA_20261207.json。**

**2026-12-07 · T6原来源包Owner映射代码级PASS：T1两文件精确正例2、错Owner反例12、邻接3；原治理测试PASS、Owner精确范围PASS。不得当作模型/Field Authority/Production授权，T1候选pH4.6–7仍草案。证据evals/AQUA_T6_CARDINAL_PH_EXACT_SOURCE_OWNER_MAP_QA_20261207.json。**

**2026-12-07 · T0已核原Authority PASS及T0/T6精确范围PASS；新cardinal pH来源包Owner UNASSIGNED。T6仅追加两个完整T1路径，其他Owner或相邻文件仍须拒绝，要求原检验、--seal、preflight PASS。该登记不代表数据科学批准、来源许可或模型请求许可。证据evals/AQUA_T0_T6_CARDINAL_PH_SOURCE_PACKET_OWNER_WINDOW_20261207.json。**

**2026-12-07 · T0已接纳pH三消费者代码级QA PASS，产品验收仍HOLD。** 三原种6条件三消费者0不一致、Focus60 1770对/7组42调用/Web+API TS PASS、0非法入缸；身份未审两种仍HOLD，7条旧unknown不得抹掉后审SpeciesKnowledge；原T4专项平台拦截，Safari/Preview/Production未验，无新科学批准。交接T1只读来源准入。证据`evals/AQUA_T0_ACCEPT_APPROVED_PH_PARITY_20261207.json`。

**2026-12-07 · T2精确pH消费者本地代码验收PASS，产品发布HOLD。** `sp_0444:6–8`、`sp_0447:4.5–7`、`sp_0468:5–7`已批pH经物种概览/Domain/鱼缸适配6个真实条件一致；2个物种身份未审`sp_0134/0458`不得冒充可决策，7个早于SpeciesKnowledge的public unknown保留最新已审字段。原7组42引擎调用、Focus60 1770对一致性及0错误自动入缸通过，Web/API TS、T2 Scope、diff check PASS。原T4专项平台拦截未重试，Safari/Preview/Production未验收；科学数据批准与生产写入均0。证据`evals/AQUA_T2_APPROVED_PH_THREE_CONSUMER_PARITY_QA_20261207.json`。

**2026-12-07 · T0接纳GH单文件回归PASS；正式pH消费者修复仅登记。** T2旧测试7组42次/Focus60 1770对PASS及原Authority封存预检PASS。下一T2要求5种已批pH展示、Domain、鱼缸适配三路一致，7种最新`unknown`不得假冒已批，`sp_0134`身份门禁保留；GH和正向PairRule、入缸权限不受误放宽。原T4平台阻断仍未验收。证据`evals/AQUA_T0_ACCEPT_T2_GH_REG_AND_REGISTER_PH_CONSUMER_20261207.json`。

**2026-12-07 · T2 GH历史两阶段测试纠偏代码级PASS，产品验收仍HOLD。** 原`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`更新`neon_rummy`的正式`stocking=insufficient_data`预期，保留初筛`screening=caution`，并校验`minimum_group_not_met`、未审PairRule与`sp_0433/predation`证据缺口、`canAddNow=false`。原回归exit0（7组42次、Focus60 1770对、19缺空间条件、0误加鱼）；`PASS_TASK_SCOPE`，diff检查PASS。T4原专项受平台拦截不得绕过，Safari/Preview/Production未测试，科学批准零新增。证据`evals/AQUA_T2_GH_LEGACY_TWO_STAGE_EXPECTATION_QA_20261207.json`。

**2026-12-07 · T0 GH旧断言专项写窗登记，产品验收仍HOLD。** 原两阶段`neon_rummy`用8+8、25°C/pH7，`screening=caution`、`stocking=insufficient_data`、`canAddNow=false`；依据为红鼻剪刀最低群游10、正向配对审核缺失与捕食风险字段未就绪。下一T2只修`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`旧断言、增加负例并完整复测其余分组；任何未经审批的绿灯/自动入缸一律拒绝。T4原测试、附加数量诊断平台被拦截，均未验收不得绕过；浏览器/Preview/Production未完成。登记`evals/AQUA_T0_GH_LEGACY_NEON_RUMMY_EXPECTATION_SCOPE_20261207.json`。

**2026-12-07 · T2 GH双消费者代码级验收：PARTIAL PASS，最终回归HOLD。** T2精确两个业务文件修改的范围检查PASS，Web TS exit0、API TS执行成功。Focus60真实1770对PASS：0 compatible/552 caution/466 insufficient_data/752 not_recommended，未经批准GH规则0、入缸计划违规0；五鱼相同鱼缸条件下适配与混养GH均不显示旧假阳性，六组三鱼聚合与不可自动加鱼PASS。旧`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`第62行FAIL：neon_rummy旧预期caution、实际insufficient_data，须按专用GH审核和正向PairRule规则核对后独立改测试；另一原T4专项平台拦截，NOT VERIFIED；独立批准GH运行时正例、浏览器/Safari/Preview/Production未验收。T1独立身份0/3继续HOLD，不能制造新绿灯或科学审批。证据`evals/AQUA_T2_GH_TWO_CONSUMER_REAL_QA_20261207.json`。

**2026-12-07 · T0 GH双消费者任务登记：登记阶段PASS；T2源码修复/上线尚未验收。** 已核实原Authority`--preflight PASS`、现有两个业务源文件精确原Owner=T2、当前可见Project Jobs无运行中任务；正式下一任务`T2-FOCUS60-GH-TWO-CONSUMER-AUTHORITY-01`，仅允许`src/lib/tankCompatibilityEngine.ts`及`src/lib/speciesFitEngine.ts`。T1三种Focus9身份仍缺独立Reviewer回执0/3，保持原科学门禁。T2验收必须包含：经原Field Authority审定且可解析来源的专用GH有效、未经该门禁的旧GH不得制造假红/假黄/假匹配；保留已审非GH风险、直接PairRule、前后顺序不变性及三鱼聚合；Focus60 1770对差分不新增错误绿灯，图鉴与推荐展示/评分一致，正式入缸不因初筛放开；完整Web/API TS与T4回归。**双入口完整候选QA此前被平台阻止，当前NOT VERIFIED。** 登记证据`evals/AQUA_T0_T2_GH_TWO_CONSUMER_WINDOW_20261207.json`。

**2026-12-06 · T2 Focus9 API身份门禁本地源码验收：PASS；身份真实签核：HOLD。** T0五处登记差异受控封存、T2单文件补丁封存后，正式预检PASS。验证：API TypeScript exit0；原`test-compatibility-field-authority-persistence.ts` PASS；从实际API源码提取执行的隔离负例确保133/133既有直接身份保留、3/3草案拒绝、学名冒用拒绝、4/4异常幂等回执拒绝。**未验证**真实受保护HTTP API、数据库级独立签收、Preview或Production；Focus60专项执行被平台安全过滤器拦截，不写成PASS。批准身份0/3、科学数据批准0、数据库写入0、部署0，且静态已审字段不能替代Reviewer签名。验收记录`evals/AQUA_T0_ACCEPT_T2_FOCUS9_IDENTITY_API_QA_20261206.json`。

**2026-12-06 · T0 Owner交接登记PASS，T2安全门禁修复未执行。** T0已完成跨Owner任务登记：三条Focus9身份来源3/3已核验，但原Identity Reviewer/Field Authority签核0/3。现有`/onboarding/approve-fields`仅在`packet.identityStatus=verified`及GBIF重新匹配后发起写入，原数据库RPC会将identity直接置`reviewed`，两者不能代替独立身份审核；T1检查API源码归属为T2、旧SQL为UNASSIGNED。**下一个唯一写入任务：`T2-FOCUS9_IDENTITY_REVIEW_RECEIPT_GATE_API_01`**，仅允许T2修改`apps/api/src/routes/admin-compatibility.ts`，对三种Focus9身份缺少/不匹配原独立Reviewer签核的请求阻止RPC，不能将GBIF匹配视为审批；保留历史已审物种行为，并做正负例及类型回归。旧SQL不得回改；T6数据库前滚门禁只排队、须另获T0窗口。当前未修改T2源码或数据库、未进行科学批准和Production写入。登记依据 `evals/AQUA_T0_FOCUS9_IDENTITY_CROSS_OWNER_HANDOFF_20261206.json`。

**2026-12-06 · T1来源核验门禁局部PASS，Identity Authority签核HOLD。** 已将`sp_0135 / sp_0467 / sp_0113`对应的3个GBIF身份来源ID登记至原`catalogContentVerifiedSourceIds`，补齐既有来源准入缺口；只基于2026-11-18归档GBIF原件，SHA `5d9314c4…b5a69830d2`，CC BY 4.0需署名，非当日联网重验。独立Identity Reviewer签核0/3、Field Authority批准0/3，原身份草案仍`draft`、三个`unreviewed_new_object`原样，不产生PairRule或Production写入。原身份回归、Web/API TypeScript、3/3来源登记与不误批检查PASS。下一唯一事项仍是原Identity Reviewer真实签核+Field Authority；未获回执则HOLD。证据`evals/AQUA_T1_FOCUS9_IDENTITY_VERIFIED_SOURCE_ADMISSION_20261206.json`。

**2026-12-06 · T0接纳T1三种原种的正式身份Reviewer草案队列，下一唯一任务T1-FOCUS9_THREE_IDENTITY_INDEPENDENT_REVIEW_AND_FIELD_AUTHORITY_01。** 已复用既有`src/data/catalogFieldReviews.ts`注册3条精确`identity`草案，分别是霓虹燕子`sp_0135`↔GBIF 2411765、黑尾大勾`sp_0467`↔GBIF 2354646、斑节鳉`sp_0113`↔GBIF 2348780；所有草案的`status=draft`、`reviewedAt=null`、`confidence=unknown`，只引用已登记的GBIF原件记录并保留CC BY 4.0署名。已有 CatalogEvidenceSource 6条候选，其中3条身份来源、3条家庭养护来源均仍draft。运行时3条仍`unreviewed_new_object`，正式已批identity=0，5条已备社会/领地事实仍待独立科学审核，**不得把GBIF接受学名等同于Aqua对象经独立签核的Identity Authority**。原身份架构、身份品系审计、T1来源核验、T2六组混养、T4入缸五组安全回归全部PASS。没有模型调用、没有Field Authority或canonical bridge写入、没有正向PairRule/Production。下一个T1仅在**原Identity Reviewer及Field Authority**中独立验收3条原种身份关系并记录真实签核；如无可用合格审核回执则明确HOLD，不能自签或通过代码假装审核通过，也不重放此前ModelScope失败请求。证据 evals/AQUA_T1_FOCUS9_THREE_DIRECT_SPECIES_IDENTITY_REVIEW_20261206.json。


**2026-12-06 · T0接纳T1三种Focus9物种的既有来源目录接入，下一唯一任务T1-FOCUS9_THREE_DIRECT_SPECIES_IDENTITY_REVIEW_01。** T1在原`src/data/catalogReviewSourceCandidates.ts`精确新增 **6条draft来源卡**：霓虹燕子`sp_0135`、黑尾大勾`sp_0467`、斑节鳉`sp_0113`各一条GBIF分类身份和一条已SHA核验的家庭养护来源。GBIF使用**2026-11-18已归档真实API快照**，三个学名均为`ACCEPTED/EXACT/99`、usageKey分别为2411765、2354646、2348780，底座**CC BY 4.0须署名**；当天网页HEAD返回403，不能假称已重新验真。现有CatalogEvidenceSource结构测试、Identity Canonical架构、身份品系审计、Focus60优先级、原Reviewer负例和T2六组风险回归PASS。**三种正式identity状态仍全部`unreviewed_new_object`，原reviewed identity=0，五条事实源仍未获科学批准/授权公开原文。** 下一T1仅沿用原 Identity Reviewer 精确处理三种非品系原种的GBIF identity证据与Aqua catalog object关联，完成合法审核后才让五条已结构化社会/领地事实进入原独立科学Reviewer；不自动继承野外习性、不根据分类身份放行配对。旧ModelScope一次终态请求不重发，新增模型调用0、科学批准0、PairRule0、Production0。证据 evals/AQUA_T1_FOCUS9_GBIF_IDENTITY_AND_HUSBANDRY_REVIEW_SOURCE_INTAKE_20261206.json。


**2026-12-06 · T0接纳T1 Focus9五条事实型Reviewer准备包。** 已对4种来源/7个行为字段的审核预备结果完成原件SHA和字段映射验证：其中5条适合在原Reviewer中继续做条件明确的独立科学审核（霓虹燕子群游建议、黑尾大勾群游方式/雄鱼领地、斑节鳉群游建议/求偶期雄鱼局部领地），2条保持HOLD（展示性争斗≠领地性、钻石灯属名异名待身份桥接）。将编辑性推荐群游数量保留为`editorialRecommendedGroupSize`，并将`mandatoryMinimumGroupSize`留空；领地行为不擅自填写严重度。事实摘要不复制出版者原文；原HTML仅私有归档，来源使用与独立科学审核相互分离。原T1 Reviewer `independentReviewerWork=[]`、`mayDispatch=false`，0模型调用、0科学批准、0新增PairRule、0 Production写入。**下一唯一任务：T1-FOCUS9_FIVE_FACT_ONLY_INDEPENDENT_REVIEW_ADMISSION_01**，在不复用旧ModelScope终态请求的前提下，使用现有Reviewer核实事实型输入能否进入独立科学审核，并保持原Field Authority、来源署名/用途门禁；没有真实批准不能向T2报完成。证据 evals/AQUA_T1_FOCUS9_FIVE_FACT_ONLY_REVIEWER_PREP_20261206.json。


**2026-12-06 · T0接纳T1七条来源候选的科学语境分级，继续沿用原Reviewer做五条事实型审核准备。** 已有4份原件/7条字段片段经SHA、精确学名和来源字段校验PASS；其中5条可表述为有条件的家庭养护事实（霓虹燕子群养建议、黑尾大勾群养方式及雄鱼局部领地、斑节鳉群养建议与求偶期雄鱼小领地）。另外2条保持HOLD：霓虹燕子的雄鱼展示性争斗不等于已证实领地性；钻石灯Makunaima/Moenkhausia pittieri异名需原身份Reviewer确认。四篇文章来源均无本次可证的整篇养护文章开放许可；不能因网页中出现CC BY的图标/转载标注推断正文许可。**应区分公开事实的独立摘要与受保护文章原文的复制；不以‘找不到整篇CC许可’直接判定鱼类事实不可研究，但不允许复制传播原文。** 原Reviewer worklist仍为空，7条均`licenseVerified=false`与`mayDispatch=false`，0模型/科学批准/PairRule/生产写入；原核验与16项反例、2项禁派发、T2六组安全回归PASS。下一唯一任务T1-FOCUS9_FIVE_FACT_ONLY_CANDIDATES_ORIGINAL_REVIEWER_PREP_01，使用现有Reviewer/Field Authority，准备5条事实摘要和原始来源引用，不发模型、不过度推断最低群游数、不变更加鱼绿灯。证据 evals/AQUA_T1_FOCUS9_SEVEN_SOURCE_ONLY_REVIEWER_READINESS_20261206.json。


**2026-12-06 · T0正式接纳T1原 Reviewer 的7字段原始来源核验代码修复。** 复用既有`scripts/run-aqua-m2-independent-field-review.ts`与原测试，不新增脚本/第二审核系统；新增`--verify-only=true --verify-source-only=true`受限模式，对4个家庭水族来源/7个行为字段校验私有原件、当前SHA、精确学名、出版者段落及上一轮登记字段范围。受版权与科学审核限制，7条均标记为`source_only_rights_unverified`，原独立Reviewer worklist保持空：**仅完成合法的来源候选核验入口，不自动模型调用、批准字段、增加正向PairRule或放行加鱼。** 既有8项负例＋新增8项负例＋两种模型派发绕过全部PASS；原独立Reviewer输出契约11项恶意反例PASS；T2六组和T4五组安全回归PASS；原attempt ledger SHA保持`be62dfe6…`。旧`test-aqua-m2-original-reviewer-html-pdf-integration-20261130.ts`单项因缺失`/tmp/aqua-m2-tmc-terms.html`临时夹具ENONENT，**未通过，不等于生产流程故障**；不伪造PASS。下一唯一工作T1-FOCUS9_SEVEN_SOURCE_ONLY_CLAIMS_REVIEWER_READINESS_01：复用原审核路径，逐条核对7候选家庭语境和来源权利，把可用的继续交原Reviewer；不补建系统，不重试旧ModelScope requestId，不扩大至全部60鱼。完整证据 evals/AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_SCOPED_SOURCE_INTAKE_SUPPORT_20261206.json。


**2026-12-06 · T0接纳T1 Focus9现有来源原件SHA与字段级差分，下一唯一T1-FOCUS9_ORIGINAL_REVIEWER_SCOPED_SOURCE_INTAKE_SUPPORT_01。** 对已有5条审核草案与15条无草案字段逐一分组，新发起9次单次只读原来源GET：7份HTTP200原件与精确学名一致、已记录原始字节SHA；另外2份虽返回HTTP200却不包含目标学名/捕食内容，确认为假阳性。15条中7条有匹配来源的明确家庭养护字段主张（霓虹燕子群游/雄鱼争斗、黑尾大勾群游/雄鱼领地、斑节鳉群游/雄鱼繁殖领地、钻石灯群游），2条需限定行为语境，3条当前来源不足以支持字段，3条保持旧HOLD；原5条草案无新批复。未保存第三方网页或图片、没有模型请求、没有科学批准、没有Field Authority/PairRule/Production写入。**工程第一偏差：原`scripts/run-aqua-m2-independent-field-review.ts`的noncommercial HTML分支硬编码唯一TankmateChecker源，7条有原件SHA的新候选无法直接进入该审核入口；代码文件及原batch/manifest由T1精确Owner管理。** 下一T1仅在原Reviewer里做严格限定4来源/7字段的事实型输入支持和旧版测试扩展，原文与许可核验独立、先verify-only、禁止自动触发模型/科学批准或改变混养入缸许可；来源权利不明的不得伪造CC许可或公开复制文本。旧ModelScope失败requestId不可重发。证据 evals/AQUA_T1_FOCUS9_EXACT_SOURCE_CLAIM_SHA_DIFF_20261206.json。


**2026-12-06 · T0接纳T2 Focus60实际Domain判定和六组安全回归，恢复T1九鱼定点证据主线。** 相同270L示例淡水缸（熊猫鼠8＋候选8）：9种判定未就绪鱼逐一经过two-stage Domain，8种species-only初筛compatible但reviewed readiness=partial且明确提示行为未审；正式入缸8种insufficient_data/complete_information、0可加鱼，Aqua需补物种档案；第9种泗水玫瑰与淡水冲突，正式not_recommended/block。另3组已知对照：宝莲灯＋熊猫鼠和红绿灯＋红鼻剪刀保持caution、缺正向PairRule只能备选；红绿灯＋宝莲灯在固定水质下为not_recommended/block。原T2六组和T4入缸原子/失败重试测试均PASS。**没有发现本轮可直接解除的Domain误拦；不得人为制造绿灯或扩大审批。** 下个唯一任务T1-FOCUS9_IDENTITY_BEHAVIOR_EXISTING_SOURCES_DIFF_01：只对这9个已知身份/行为缺口检查现有合格来源与旧Reviewer证据，形成可批次审核与真实HOLD清单；旧ModelScope ECONNRESET requestId终态不可重试，不发新模型请求，不重找全部60种或新增脚本。详见 evals/AQUA_T2_FOCUS60_NINE_GAPS_DOMAIN_CONSUMER_QA_20261206.json。


**2026-12-06 · T0接纳T1 Focus60已审事实到运行时覆盖实测差分，下一唯一T2-FOCUS60_READY_FACT_TO_DOMAIN_CONSUMER_PARITY_01。** T1直接对60×8核心字段执行覆盖查询：最新公开字段已支持但覆盖层未就绪 **0**；判定资料就绪51/60，未就绪9/60（领地缺9、社会行为缺8、捕食缺2；9种均为unreviewed_new_object身份，不得自动继承或假绿）。另有168个覆盖就绪但最新公开投影未支持的槽位：166来自既有Species Knowledge、2来自受控原种继承，均有证据ID；仅证明覆盖，不等于Domain消费和权利签核。6种判定就绪但通用资料不完整，仍披露风险证据缺口；Focus60直接PairRule仅3条风险，正向0。原T2六组/原T4加鱼门禁回归PASS。**T2只读核对toDomainSpeciesFact到真实Domain verdict/规则、数量条件和PairRule，形成消费者差分；不得新增脚本、审批科学字段、调用模型或放宽混养门禁。** 如需代码修复由T0另行登记精确写入范围。证据 evals/AQUA_T1_FOCUS60_APPROVED_FACT_TO_RUNTIME_COVERAGE_DIFF_20261206.json。


**2026-12-06 · T0接纳T1 ModelScope传输只读诊断，关闭本次排障写入并恢复Focus60现有事实主线。** DNS与TCP正常，目标域名在本机解析至特殊用途`198.18.0.29`并经`utun4`路由；Clash Verge/mihomo进程运行，macOS HTTP/HTTPS/SOCKS代理均已启用。Python TLS 7s超时、curl 5s超时；将curl连接预算放宽后TLS约6.24s成功，不计费的Node HEAD约3.2–8.2s得HTTP404，说明目标HTTPS可达但握手波动明显。**不能证明最初ModelScope POST ECONNRESET必定是Clash造成，也不知道是否计费。** 原一次请求账本终态不可重试，新增调用0、源码0、科学批准0、PairRule0、Production0。不修改代理/VPN设置或凭据。后续如需新模型调用须单独取得授权；现在回到T1已审核Focus60事实差分→T2既有混养规则消费，不因传输故障继续空转。证据`evals/AQUA_T1_MODELSCOPE_TRANSPORT_ECONNRESET_NETWORK_DIAGNOSTIC_20261206.json`。


**2026-12-06 · Focus9单次ModelScope原Reviewer调用结果：终止，无有效审核回执。** T0/T6/T1精确Owner、task scope、seal和preflight均PASS；requestId `3a04a39b852d8e7fc7e1e8119e3e56b30775acc3fe6b8fea707ad79d9c8363a3` 只发起1次，传输层返回 `AQUA_MODELSCOPE_TRANSPORT_FAILURE_ECONNRESET`，原始模型响应及request receipt均不存在。账本记录唯一尝试，`retryAllowed=false`；不得重试或重放。科学批准、权利签核、Field Authority及新PairRule均为0，不能将传输失败解释为科学拒绝或批准。未来新调用必须重新取得用户授权；此记录不允许自动进入T2。详见 `evals/AQUA_T1_FOCUS9_SINGLE_MODELSCOPE_REVIEW_DISPATCH_20261206.json`。**2026-12-06 · T6本地Chrome真实交互验收更新：PASS（仅Chrome 390/1280本地）。** 使用证据`evals/AQUA_T6_CHROME390_1280_PLANNED_CANDIDATE_RELOAD_QA_20261205.json`：首次导航前初始化鱼缸/onboarding状态，直接进入`/aquarium`；两视口均完成熊猫鼠6＋宝莲灯候选评估、缺直接正向PairRule时显示`complete_information`与“保存备选（不入缸）”，保存后刷新仍保留候选且原住鱼恰为6，0页面错误。先前的按钮等待超时是测试停留在`/welcome`，不是已证实的React挂载故障。API/Vite使用原`dev-with-api.mjs`同端口启动，content/compatibility bootstrap HTTP200。**不替代**Safari原生浏览器、受保护Preview同SHA/SSO、正式RAG或Production验收；无PairRule或科学批准。


**2026-12-05 · T6隔离端口联动验收：API直达200/网页API代理200/页面HTML200 → PASS；Chrome390实际应用挂载 → HOLD，Chrome1280尚未测。** QA没有进入「规划想养」原生弹窗，不得把T5代码文案/按钮静态正确当作端到端已通过；最新源码有原`uchg`保护且未动。原T4旧版本已验证备选读回与真实库存分离，最新T5版本仍必须在可挂载页面完成：熊猫鼠6→候选宝莲灯→审核缺PairRule原因→点击“保存备选（不入缸）”→刷新仍留候选、原6不变。下阶段先降低主机测试资源需求／只读定位模块加载，不得随意杀VM或清理其他数据；正式部署和Safari/RAG保持HOLD。证据evals/AQUA_T6_ISOLATED_AQUA_API_VITE_SYNC_QA_20261205.json。


**2026-12-05 · T4加鱼后端策略、失败恢复和T5规划 transport本地PASS；原native弹窗UI未达到用户闭环标准。** 已验证缺PairRule→policy complete_information、原缸熊猫鼠6只不变、宝莲灯wishlist跨刷新保留、无错误入缸；模拟服务端拒绝不会假成功且可独立再次提交。**T6剩余精准前置门禁：** 不触碰已审科学数据，只核对`src/components/aquarium/modals/AddFishFlowDialog.tsx`当前uchg保护用途、SHA和可恢复Owner许可；未解除安全阻断不得宣称T5按钮文案/原因已修。之后T5本地Chrome390/1280实测评估→明确风险与待补信息→点击“保存备选（不入缸）”→刷新读回，同一用户操作不允许记录真实鱼。已完成事项与HOLD事项分别见evals/AQUA_T4_REAL_TANK_ADD_FISH_SAVE_REFRESH_20261205.json、evals/AQUA_T5_NATIVE_AQUARIUM_PLAN_REVIEW_ACTIONS_20261205.json。


**2026-12-05 · T4底层安全回归PASS，原生规划弹窗用户闭环HOLD。** 黄灯但缺直接PairRule时原评估review.policy需complete_information，不能显示可直接确认；T4本地Mock服务器拒绝无假成功且可重试，原6鱼库存与候选wishlist刷新读回分离。**T5验收明确：** 用户选择候选→评估后见可理解的风险与缺口、可保存备选或返回重选；点击保存不会新建缸内真实生物，刷新依旧可读；任何计算器回调必须证明不会把planned新增转成record_existing绕过审核。Chrome390/1280实际操作及失败反馈PASS才封存。真实云端、受保护Preview、Safari仍未验。证据evals/AQUA_T4_REAL_TANK_ADD_FISH_SAVE_REFRESH_20261205.json。


**2026-12-05 · T2+T5本地验收通过：** 1770/1770同数量同范围状态一致，交换输入无差异，数量不同的合法黄灯保留；计算器在两层结果上方展示实时输入鱼种×数量，390/1280 Chrome两鱼1和3、390三鱼均PASS，0自动入缸，lint/六真实组合/原正向PairRule门禁PASS。下一T4需以真实用户场景证明原住鱼不丢失、保存备选不等于入缸、刷新读回和失败回退，验证仍用既有源码/测试；真正Safari、RAG API及可核验源SHA的SSO Preview尚未验。证据：evals/AQUA_T2_FOCUS60_SAME_CONTEXT_SCREENING_PARITY_20261205.json、evals/AQUA_T5_COMPATIBILITY_VISIBLE_QUANTITY_CONTEXT_20261205.json。


**2026-12-05 · T2同条件判断PASS：** Focus60 1770组合在“已审最低群养数量/无缸初筛”条件下旧与新版无分歧，前后顺序不影响结论；旧82组差异来自8+8数量，非规则冲突。新T5要在结果卡显式展示两鱼／三鱼当前数量、解释群游数量可影响结果，不擅自改绿灯或真实加鱼权限；要求390px Chrome+1280px本地浏览器实际点击和数量变化后说明同步，TS、六组两/三鱼及原门禁PASS后封存。正式受保护Preview和真实RAG/Safari仍另验。证据：evals/AQUA_T2_FOCUS60_SAME_CONTEXT_SCREENING_PARITY_20261205.json。


**2026-12-05 · T2首轮真实用户行动指引本地验收PASS，不是入缸门禁放宽。** 修复确认“初筛绿但缺系统资料”时会显示具体未审行为和Aqua必须核验的PairRule/Profile；缺用户尺寸/水体/生命周期则显示用户下一步，真实红灯保留阻断；不以提高绿灯比例作为验收指标。1770固定示例缸中green145带未审提示全部明确显示原因、176仅系统+64双缺口与70红区分；1099次可操作/系统归属断言PASS，0未经授权allow。Chrome390/1280通过本地已有缸实例与真实按钮，入缸未写；旧六真实QA/黄灯PairRule保护/用户结论/TS PASS。下一项优先比对legacy与TwoStage相同数量/相同scope结果，再由T3/T4/T5在单一可核验受保护Preview真实API/存取/Safari验收；正式上线NOT TESTED。证据：evals/AQUA_T2_FOCUS60_CONTEXTUAL_GREEN_TO_STOCKING_FIRST_DIVERGENCE_20261205.json。


**2026-12-05 · T1四保守冲突科学未裁决但对当前安全产品决策NONBLOCKING；下一T2两层结论First Divergence只读分析待验收。** 来源与运行值：金三角灯群养5→8、樱桃灯5→6、黄金灯体长5→5.5cm、熊猫鼠3.8→5cm，身份Held两物种不解锁。现有T1/Focus60/六真实PairRule门禁QA PASS。Focus60 species-only全1770组合358绿（其中157伴资料提示）/857黄/555红；固定示例缸planned-addition allow0、complete_information973、block797。此数据既不批准科学事实，也不允许假绿。T2应把每个“不允许加入”分成用户补水质/空间、系统缺Profile/PairRule和真实红灯冲突，并给可执行下一步；不得仅为比例达标而改Domain。原生Safari、真实RAG与新SSO Preview仍未验。证据：evals/AQUA_T0_FOCUS60_TWO_LAYER_1770_PRODUCT_BLOCKER_20261205.json。


**2026-12-05 · T2 Focus60消费者一致性本地验收PASS，不等于用户页面生产验收。** `evals/AQUA_T2_FOCUS60_REVIEWED_FACT_CONSUMER_PARITY_20261205.json`给出60物种逐鱼最新公共审核及真实Domain消费60×5矩阵：正群养13/13不丢失，11原值+2保守高值；已审明确群养但无数值保持未知；当前身份已确认的体长上限不低于已审最大值；领地行为20/20已审核标签不丢失；九种身份未就绪的体长不可当入缸许可。原黄灯缺直接正向PairRule仍complete_information，红灯+三鱼不得被绿灯覆盖。TS、Domain、六组两/三鱼及用户结论PASS。未验收正式RAG答案、原生Safari、同一受保护Preview部署或真实反馈API；T1核对保守源差异而不是再增加脚本。


**2026-12-05 · 用户反馈功能本地合格、上线未验。** 混养结果页可折叠入口实际Chrome390/1280成功路径和390失败路径已验证：必须选择实际经历及共养时长并确认曾同养；POST body含精确当前物种ID/数量与公开可选缸况；模拟服务器201后才报告提交成功，500后明确失败且可重试；不会修改鱼缸、科学规则或默认绿灯。实际API后台插入与审核Inbox读回、受保护Preview及Safari.app仍NOT TESTED。下一T2的60×5事实到Domain消费差分必须分辨已审支持、已审未知、内部Profile不能公开、缺失；六真实两鱼/三鱼保持错误绿灯为0，初筛可用不等于授权入缸。证据：evals/AQUA_T5_COMPATIBILITY_EXPERIENCE_FEEDBACK_QA_20261205.json。


**2026-12-05 · 当前阶段不得认定同版本受保护Preview验收通过。** T2旧动态测试仅源文件/Owner/TypeScript/精确范围通过，实际canary最后版本因工具安全检查而NOT VERIFIED；必须在允许的正常测试环境重跑，不能跳过红灯、身份、正向PairRule安全门禁。Vercel旧READY版本缺输入源码SHA且创建于12/05修改前，不能拿来核对T3/T4/T5当前代码。T6须满足完整受审源码+合法静态资源+release guard PASS及新的部署ID、源包SHA、SSO；随后在**同一个**部署ID下逐一进行T3正式API混养话术/跳转、T4候选/真实缸内保存刷新与错误恢复、T5真实Safari移动端交互，生产独立审批。0新脚本/0生产写/0Preview部署。证据：evals/AQUA_T0_SAME_PROTECTED_PREVIEW_SOURCE_AND_SSO_GATE_20261205.json。


**2026-12-05 · 两层判断与三入口本地交互限定PASS，非最终发布验收。** 真正运行的390/1280 Chrome与本机缓存WebKit390已确认「初筛只供参考」与「实际入缸addPolicy」分离；月光鱼+未入库模拟鱼初筛caution/partial、正式insufficient_data/complete_information，不能加鱼；熊猫鼠实存6条+候选宝莲灯两层皆caution、addPolicy complete_information、canAddNow=false，刷新/本地鱼只数量不变；WebKit390阿卡西短鲷+迷你鹦鹉鱼保存备选两ID、刷新读回一致。AI的open_compatibility跳转经模拟SSE验证，不代表正式RAG。旧动态canary要求正式状态无资料不足是过时契约、旧两项浏览器断言等待旧文本；只能改既有测试，不能改科学安全。Safari.app、Protected Preview/Production、真实LLM答复NOT TESTED。证据：evals/AQUA_T0_DYNAMIC_TWO_STAGE_THREE_ENTRY_REAL_UI_ACCEPTANCE_20261205.json。

**2026-12-05 · T2后处理建议/加鱼权限本地回归PASS，旧用户结论回归仍需精确修订。** 已确认金波子＋熊猫鼠、宝莲灯＋熊猫鼠、红绿灯＋红鼻剪刀风险caution但加鱼策略complete_information，建议不能写“按计划加入”；红灯/三鱼仍不可加入，已养事实及species-only仍可正常处理。6组真实QA、两阶段空间/水体、运行时配对正反例、TS类型检查全部PASS。旧`scripts/test-compatibility-user-conclusion.ts:48`要求missingData.length=0与现行安全契约冲突，不得以删除真实missingData来适配；只允许后续T6精确Owner映射→T2修**该现有测试**→重跑。Safari/API/Preview/Production未作全链验收。证据：evals/AQUA_T2_FOCUS60_COMPATIBILITY_ACTION_PARITY_20261205.json。


**2026-12-05 · 新P0产品验收标准已正式登记，实际用户页面验收仍未执行。** 第一阶段Focus60必须在同一条确定性链路提供条件性的两鱼/三鱼风险、已知风险依据、可执行下一步及可保存备选；T2/鱼缸加鱼/AI说明不能给出互相矛盾的新增许可。T1下一输入为60鱼×5风险字段已审/未知/缺失+来源许可+Domain消费差分，复用现有系统，禁止额外单项脚本和论文数量KPI。已知水体/捕食/空间等硬冲突的错误绿色数必须为0，缺字段不能假定无风险；资料不足为独立状态，初筛绿色与实际stocking addPolicy必须分开。Top100–120和Top150须有需求与物种去重证据，不得把80%覆盖列为已达标；用户反馈不是自动科学批准。T0本轮仅决策/门禁注册：五字段新的正式支持值0、PairRule0、Production0，真实Safari/Preview NOT TESTED。证据：evals/AQUA_T0_HOME_FIRST_5RISK_TOP60_120_150_ACCEPTANCE_20261205.json。


**2026-12-05 · T1现有原Reviewer当代HTML家养来源正式输入：SOURCE-ONLY QA PASS，SCIENCE NOT APPROVED。** Focus9当代红肚铅笔鱼1条精确原站HTML+条款+来源说明文件的原字节验证PASS，原Reviewer`--verify-only`1/1 PASS，8项阴性用例PASS；ABWAK泗水玫瑰源PDF已归档但无具体开放许可，未排入可执行Reviewer。商业旧1条/历史非商业旧7条来源预检回归仍PASS（Parquet的原物种行仍不可宣称验证）。Science Reviewer真实调用0，独立最终签核0，Field Authority0，T2新消费/六案例0，Production0。原Reviewer付费调用/独立审核与Field Authority仍属下一独立验收，不能把源预检PASS算成行为字段已补齐。证据：evals/AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_INTAKE_20261205.json。


**2026-12-05 · T6 Focus9原Reviewer文件Owner映射验证入口。** 仅T1可写两个入队JSON及一条专项HTML测试，六个其他role必须MISMATCH，三个近邻路径仍UNASSIGNED；完整文档测试及精确--check-task-scope后封存。**T1新批次和HTML适配尚未执行；只验证权限归属，不是科学签核。** 证据：evals/AQUA_T6_FOCUS9_REVIEWER_INTAKE_OWNER_MAPPING_20261205.json。


**2026-12-05 · T0串行精确入队范围注册PASS，仅注册，不代表执行。** 最新Authority T0 Task-Scope PASS、登记文件列明T6确切新路径Owner映射、T1原Reviewer入队的现有脚本与两条精确物种、科学/许可/收费/负例门禁。T6 Owner-map源码与T1正式Review batch均NOT RUN，Reviewer签核0、T2本轮复算0、生产0。应按T6→T1分别独立--check-task-scope/--seal/--preflight，严禁跳过阶段。证据：evals/AQUA_T0_REGISTER_T6_T1_REVIEWER_HTML_INTAKE_20261205.json。


**2026-12-05 · T1原独立Reviewer进料实测结果：两批来源预检PASS但科学批准NOT RUN。** 默认商业原来源批次1/1文件通过，目标Focus9=0；非商业历史FishBase批次7/7文件通过（Focus9 6条）但原验证器明确没有验证Parquet逐物种行，不可据此前进家养群游数值；旧sp_0134一次Invalid回执不可重复。原Reviewer合同11项否定用例+权限拒绝通过。**First Divergence是目标当代原件尚无受控原Reviewer正式task输入以及非商业HTML校验入口**，不是T2条件计算错误；T0现行Owner精确范围只涵盖本轮证据与四份根Authority，新增审核批次/脚本不在范围，必须先取得T0精确排他注册。当前模型新调用0、正向PairRule0、FieldAuthority0、T2复算0、上线0。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。


**2026-12-05 · T1九鱼行为资料的原始来源可达性第二轮验收：限定PASS。** Mac受控GET原始来源五草稿中三份HTTP200并获字节SHA：Zenodo原记录+官方API许可CC BY 4.0、TankmateChecker已核原页/官方terms+methodology（非科研最低群游）、ABWAK 2008 PDF且SHA与既有存档一致；AquariumHQ2份429，未绕过。15字段的15个不同参考URL中14 HTTP200/1 HTTP429，仅是访问验证，尚未验证14个事实主张和独立复用权。JSON parse/schema与20=5+15、3/2、14/1、0新审批断言PASS，T1精确Owner范围PASS；**原Reviewer科学批准、Field Authority消费、T2六组新结果、真实Safari/Preview与Production一律NOT RUN或0写**。科学审查不得把实验组N、静态群游建议、被捕食、同种成对风险泛化。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。

**2026-12-05 · T1九鱼行为来源差分局部PASS，原Reviewer/Field Authority尚NOT RUN。** 已从正式T0队列核对20字段=5既有draft+15无Review，为后者15/15关联精确物种的reference-only线索；已核关键身份Pseudomugil furcatus≠P. gertrudae，实验N≠家养最低群体、猎物风险≠捕食习性。JSON结构与20/5/15统计、T1精确Owner Scope PASS；尚无本轮原文件字节SHA或独立审查签名，0新增正式字段、0 PairRule、T2九Profile/六组复算和真实Safari/Preview均NOT RUN，0 Production写。不得将来源匹配视为科学资料补全完成。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。


**2026-12-04 · T0接受T2 missing-positive-PairRule规划建议本地源码+QA PASS，T1批量审核入口已精确登记。** 真实宝莲灯熊猫鼠和红绿灯红鼻剪刀风险caution、planned need_information、服务器complete_information三者不矛盾；已养事实仍可登记，红灯不降级。6+8真实案例、Focus60 1770、T4 server/client、Web/API TS PASS；9种行为Profile缺口计20字段，其中原Reviewer已有5草稿、15无记录，科学批准0、生产写0。证据：evals/AQUA_T0_ACCEPT_T2_REGISTER_T1_NINE_BEHAVIOR_QUEUE_20261204.json。

**2026-12-04 · T2黄灯缺直接正向PairRule的规划建议修复PASS。** 宝莲灯＋熊猫鼠和红绿灯＋红鼻剪刀仍caution，但规划操作need_information/备选，source reason positive_pair_direct_evidence_missing与服务端complete_information一致，current_tank事实建议保留；红灯/三鱼不降级。T2六组+原8组、T4两套各5、Focus60 1770、Web/API TypeScript PASS；0 Reviewer批准、0 Production写。证据：evals/AQUA_T2_PLANNED_PAIR_PROOF_ADVICE_PARITY_20261204.json。

**2026-12-04 · T0已接纳T1 60鱼×7字段可追溯差分，仅产品数据诊断，无新科学批准；登记T2精确建议修复。** 旧黄色风险与原planned_addition许可存在“add_with_conditions vs complete_information”不一致。允许T2改建议文字/行动层，不改四档风险或独立科学审核，用户已养鱼事实记录与服务端守卫维持。六组混养+独立QA、TypeScript后封存，Production0写。证据：evals/AQUA_T0_ACCEPT_T1_REGISTER_T2_PLANNED_ADVICE_20261204.json。

**2026-12-04 · T1 60×7=420字段正式状态与T2 Profile消费差分PASS。** 60行各7字段supported/Reviewed Unknown/未审缺口+审后来源ID，51种可取已审核Profile；9种核心公开参数已齐但缺社交+领地、2还缺捕食字段，原Reviewer必须先批准，不能凭资料采集自动授绿。25种已有Profile但字段公开投影不齐；GH公开独立审查0。报告为精确比对而非科学许可批准、生产0写。证据：evals/AQUA_T1_FOCUS60_SEVEN_FIELD_APPROVED_TO_CONSUMER_DIFF_20261204.json。

**2026-12-04 · T0接纳T6局部隔离编译QA并恢复Authority，登记T1真实Focus60七字段差分范围PASS。** 公共投影35/60具备温度+pH+体长，Reviewed runtime Profile 51/60可用但不等于三个字段均已批准；公开GH 0/60不等于不存在其他硬度已审来源。T1下一任务必须区分三个状态并核实消费者，不修改科学审批或T2；Production0。证据：evals/AQUA_T0_ACCEPT_T6_ASSIGN_T1_FOCUS60_CONSUMER_DIFF_20261204.json。

**2026-12-04 · T6可信39路径本地构建：API bundle PASS，Web/API strict TS FAIL（原旧FactEvidence不含gh键），按门禁未扩大执行完整build。** GH有单独原Reviewer校验路径；本轮没有静默丢GH事实、未改源码或部署。下一T2精确一处泛型映射兼容再重试构建，T1 public-reviewed来源发布签核未完成。证据：evals/AQUA_T6_OLD32_PLUS39_PUBLIC_FIELD_LOCAL_QA_20261204.json。

**2026-12-04 · T0接纳T2单文件安全引擎修复PASS及T6精确39源码本地QA任务登记PASS（非Preview批准）。** T2保留真实Review和direct PairRule准入，当前本地Web/API TS及混养/T4测试均PASS。可信候选只额外纳入T1两个原public-reviewed字段文件供QA，不把内部170 Profile/287citation复制进浏览器；还缺独立pub rights gate。证据：evals/AQUA_T0_ACCEPT_T2_REGISTER_T6_SAFE_PUBLIC_FIELD_LOCAL_BUILD_20261204.json。

**2026-12-04 · T2 browser-safe compatibility consumer源码回归PASS：删3内部-only Profile/Citation/ById snapshot导入与static fallback，Web/API TS及混养8例、T4计划5例/API5例、Focus60 1770例通过。** 当前原生T1审核字段可读，0新增正向PairRule、0科学审批，实际计划入缸许可仍需直接正向审核证据。受保护Preview真实构建/页面/生产尚未验收。证据：evals/AQUA_T2_PUBLIC_REVIEWED_COMPATIBILITY_CONSUMER_QA_20261204.json。

**2026-12-04 · T0接纳T1非商业家养数据公共边界差分PASS，T2单文件安全消费窗口已登记。** 内部generated的引用题名/URL不可直接捆绑；API已审Profiles可通过Reviewed runtime bootstrap，Field Authority可通过已有approved-only字段通道。T2不得引入原Reviewer草稿或造假绿；TypeScript、混养真实场景、T4事实及计划保护门禁为验收条件。受保护Preview和Production均未开放。证据：evals/AQUA_T0_ACCEPT_T1_ASSIGN_T2_SAFE_PROFILE_CONSUMER_20261204.json。

**2026-12-04 · T1 170 reviewed Profiles、287来源引用与公开Field Authority 1375字段只读差分PASS，许可审批与新科学批准均为0。** 433引用关系均已匹配、citation对象0个显式许可证属性，内部生成模块仍不得直接进入公开Bundle；原公共字段1,089 supported/286 reviewed unknown可供T2只读消费但需独立来源署名发布审核。下一T2单文件移除内部-only Profile导入，不造假绿，保留实际混养条件和record_existing；受保护Preview暂HOLD。证据：evals/AQUA_T1_BROWSER_SAFE_REVIEWED_COMPAT_PROJECTION_RIGHTS_DIFF_20261204.json。

**2026-12-04 · T0接受T6内部reviewed snapshot不具备公开使用权的真实门禁，T1独立发布权差分任务已登记。** 旧32＋8无Git副本SHA正确/清理PASS，但Web/API类型检查因缺5个T1生成模块FAIL；该类文件内部metadata明确禁止公开，不得简单复制进浏览器。T1本轮先基于现有非商业来源条款和原Reviewer提出approved-only public字段/引用ID接口，来源不明保留HOLD，T2后续按审核接口消费，不新建Reviewer。证据：evals/AQUA_T0_ACCEPT_T6_REGISTER_T1_BROWSER_SAFE_REVIEWED_PROJECTION_20261204.json。

**2026-12-04 · T6最小37发布候选审核结果：受控源重建PASS，Web/API TypeScript FAIL（缺T1仅内部使用的公开投影依赖），完整构建按正式门禁未执行。** 最新混养引擎直接导入170 reviewed Profile/287引用的generated internal-only模块，其metadata禁止进入公开bundle；本轮没有实际公开泄漏、Vercel/Production修改或科学批准。必须T1原Reviewer/许可核对并生成可对外投影，再由T2安全消费、T6构建/SSO Preview，不能仅为“让编译通过”复制内部材料。证据：evals/AQUA_T6_OLD32_PLUS8_STRICT_QA_20261204.json。

**2026-12-04 · T0接纳T5 Toast源码修复与精确37文件候选来源清单PASS（发布构建还未验收）。** 新候选为可信HEAD＋旧32压缩包＋8个当前源文件，覆盖旧32其中3路径，净37；不使用当前工作区全部91 runtime Dirty或T1/T3新增草稿。下一T6严守先API bundle后TS检查与完整受原版权Guard构建。Preview和Production仍未获发布许可。证据：evals/AQUA_T0_ACCEPT_T5_REGISTER_OLD32PLUS8_COMPAT_20261204.json。

**2026-12-04 · T5 Aqua规划种草清单Toast一行纠错局部验收PASS。** 单行info→success、实际未入缸文案保留；当前正式源码npm lint、T4客户端5例/API5例、原混养回归全部PASS，精确T5 Owner检查PASS。正式Preview新源发布/Safari尚未完成，无法据本次TypeScript通过直接允许Production。证据：evals/AQUA_T5_WISHLIST_TOAST_TONE_QA_20261204.json。

**2026-12-04 · T0接纳T6最小35源码候选构建成功证据及首处TypeScript失败，但Preview继续HOLD。** 当前正式Aqua有真实ToastTone.info错误，T5只允许一行修复，要求严格TS和T4事实/规划回归；不能为了上线降低证据门禁。T6继续独立处理旧基线缺少3个精确依赖，最终必须新版Preview-only授权及Safari验收，Production未执行。证据：evals/AQUA_T0_ACCEPT_T6_MIN_SOURCE_AND_ASSIGN_T5_TOAST_20261204.json。

**2026-12-04 · T6 HEAD＋old32＋5临时源构建 Vercel npm build PASS；Web/API tsc FAIL 且失败根因定位。** 35路径源码无Git工作树复制，构建新版规划UI和安全API，产物指定Reviewer草稿0命中，临时输出完全删除。Web ts除过时组件类型外，原Aqua页使用ToastTone.info是当前源码真实TypeScript错误；T5单Owner修复后须用当前正式源与孤立候选同时验证，随后T6增3依赖文件再做完整QA。暂不能发布Preview或Production。证据：evals/AQUA_T6_OLD32_PLUS5_RECONSTRUCT_QA_20261204.json。

**2026-12-04 · T0旧32＋5最小Preview来源方案静态导入验收PASS，真实构建尚未测试。** 旧Preview匿名访问四路径均SSO 302；Vercel旧bootstrap HEAD与32覆盖SHA存在且本地archive同hash；新5文件跨T2/T4/T5，覆盖旧32其中2个，唯一覆盖文件35个，631个JS/TS模块无缺失（3 CSS存在于HEAD）。尚需T6原守卫下临时COPY构建、API和前端独立检查，再单独批准SSO Preview发布，不等于生产或科学内容授权。证据：evals/AQUA_T0_OLD32_PLUS5_SOURCE_RECONSTRUCTION_20261204.json。

**2026-12-04 · T6精确11文件Owner修复原治理测试PASS：11 Owner正例、66其他Owner拒绝、77相邻路径拒绝、2混合范围拒绝；API noEmit PASS。** 仅解决文件归属，不批准T1草稿/源版权、未验证server helper公开分发，也未生成Git发布SHA；Vercel Preview/Production均未发布。证据：evals/AQUA_T6_EXACT_11_RUNTIME_OWNER_MAP_20261204.json。

**2026-12-04 · T0运行时91文件归属差分审计PASS，未授予发布许可。** 11条待映射Owner路径由业务职责逐条指定精确Owner；T1/T3共33条已核验路径/哈希/前后端归属，T1 11草稿仍未经Reviewer；真实no-write esbuild构建API409输入、5.84MB包含T4安全守卫。编译服务端产物内含未审核引用文字，尚缺服务端文件分发边界证明。下一T6只允许原2治理文件+精确测试范围做Owner映射；不得发布Preview或生产。证据：evals/AQUA_T0_RELEASE_91_OWNER_AND_API_BUILD_APPROVAL_20261204.json。

**2026-12-04 · T6原Vite版权守卫编译后的71 JS定点扫敏感Reviewer草稿标记：引用ID与冲突备注均0命中，规划按钮1命中，原research queue相对路径1命中。** 公开runtime-authority.json相同草稿标记未检出；相对路径单独待复核，并不说明任何未审科学值获批准。只限精确样本，未做所有密文/知识许可完整扫描；Temp已删、Authority PASS、Vercel/Production 0写。证据：evals/AQUA_T6_COMPILED_WEB_DRAFT_SCAN_20261204.json。

**2026-12-04 · T0正式验证Web候选到Reviewer草稿的静态导入链，Vite bundle真实内容尚未确定。** 草稿status=draft、上游权利未确认；公开Field Authority接口应仅经catalogReviewedPublicProjection，需T6独立编译JS精确命中验证。当前只批准读取和本地临时编译/自动清理，未授权任何Preview/Production发布。证据：evals/AQUA_T0_PRIVATE_REVIEW_IMPORT_PATH_AUDIT_20261204.json。

**2026-12-04 · T6 Aqua临时Vite完整构建验收PASS（不等于发布验收）。** 原Guard完整运行，11.72秒、2324文件/235MB、新规划按钮出现在Aquarium bundle，0当前SHA签核的care图片发布；独立生成目录已清理且保留原dist；当前Source未形成可恢复Git发布SHA，91 Dirty/11无Owner、API构建、私有Reviewer内容泄漏及SSO Preview仍待验收。Production 0写。证据：evals/AQUA_T6_ONE_TIME_INROOT_BUILD_RESULT_20261204.json。

**2026-12-04 · T0精确发布依赖清单与原Owner审计PASS（不是Preview发布PASS）。** 首发5条T2/T4/T5核心源码均在Web/API运行时导入闭包；完整Web 547中75 Dirty，API 427中50 Dirty，合并659中91 Dirty（30未跟踪），其中11条无原Authority文件Owner；逐文件记录SHA。下一T6仅做受原Care图片授权守卫保护的仓库内独立目录一次性构建并清理，严禁绕过Guard或误包未审科学候选；Production/Preview均尚未接纳。证据：evals/AQUA_T0_EXACT_RELEASE_CANDIDATE_DEPENDENCY_CLOSURE_20261204.json。

**2026-12-04 · T6 Vercel受保护Preview只读差分PASS（尚非发布验收）。** latest READY Nov30 2026且未含可核对SHA，项目SSO开启；本地Dec04源码仍已登记Dirty不能自动进入远端。隔离外目录Vite build被CARE_RELEASE_UNSAFE_DIST_OUTSIDE_PROJECT拒绝，源文件未改、preflight仍PASS。需T0分配精确合法构建/发布范围；Preview/Production未部署，Safari最终风险结果未独立验收。证据：evals/AQUA_T6_PREVIEW_BUILD_PARITY_20261204.json。

**2026-12-04 · T0本地真实浏览器验收：Chrome计划与事实闭环PASS，原生Safari入口及已养鱼保存读回PASS（风险结果展示待查）。** 完整Chrome 390/1280按钮、黑裙鱼登记、规划月光鱼需要关键信息、刷新无新增都PASS。Safari 18.3实际W3C点击和黑裙鱼保存刷新PASS，但月光鱼风险结果尚不稳定，不能声称全链路PASS。受保护Preview不代表当前已部署，Production0写。证据：evals/AQUA_T0_ACCEPT_T5_CHROME_SAFARI_LOCAL_QA_20261204.json。

**2026-12-04 · T5 Aquarium真实规划入口本地产品验收PASS（Chrome两视口）。** 390px/1280px均可见“规划想养”并打开planned_addition评估；真实黑裙鱼事实保存+刷新后仍1条、计划月光鱼评估结果“需要关键信息”、刷新名册月光鱼缺席。Chrome JS错误0、外部写0；T5 Owner范围、TypeScript、T4服务5例通过。未跑通系统Safari、受保护Preview、云端写读；不能将局部成功当Production交付。证据：evals/AQUA_T5_VISIBLE_PLAN_ACTION_CHROME_QA_20261204.json。

**2026-12-04 · T0真实Chrome本地鱼缸基础闭环PASS，但计划入口可见性阻断定位。** Chrome移动390px欢迎→新建鱼缸→刷新读回→黑裙鱼事实入缸→刷新名册/学名/参数都PASS；页面错误0、远端写0。T5已封存planned/fact分离源码；实际首页快捷坞计划按钮缺失，需要T5独立一文件修复并浏览器验证。Safari/受保护Preview/Production NOT VERIFIED，不能把Chrome局部通过当完整线上验收。证据：evals/AQUA_T0_ACCEPT_T5_BROWSER_GUEST_FIRST_DIVERGENCE_20261204.json。

**2026-12-04 · T5 Aquarium两条计划新增UI入口局部验收PASS（源码+单测）。** 新planned transport调用2处，原事实record_existing调用2处；黄灯缺PairRule种草清单、保存真实活体分离，事实录入/高风险确已养记录保留。TypeScript与T4 5+5场景及T2原8案例PASS，Safari/Preview/Production NOT TESTED。证据：evals/AQUA_T5_AQUARIUM_PLANNED_ACTION_INTENT_QA_20261204.json。

**2026-12-04 · T0接纳T4独立计划新增保存服务，T5精确页面语义范围登记PASS。** 已确认两条Aquarium真实规划入口与四条实际已有鱼事实登记入口不同，T5只允许修复两条真实规划，不覆盖原事实记录。T4服务0生产写、五项模拟PASS。下一T5本地TypeScript、保存语义、种草清单及Safari/Preview分开验收。证据：evals/AQUA_T0_ACCEPT_T4_PLAN_CLIENT_ASSIGN_T5_AQUARIUM_20261204.json。

**2026-12-04 · T4计划新增独立存储命令本地测试PASS。** 真实混养候选黄灯无正向依据零repo请求、红灯零请求、未审核多鱼批次零请求；单鱼要求显式确认后以planned_addition与同版Catalog+compatibilityConfirmation写入，已养鱼事实登记仍record_existing；原事实服务回归/TS PASS。尚需T5三页面、Safari、Preview与Production独立验收。证据：evals/AQUA_T4_PLANNED_LIVESTOCK_CLIENT_TRANSPORT_20261204.json。

**2026-12-04 · T0接纳T4 API保存门禁PASS（本地服务端）并登记下一T4单Owner客户端传输任务。** API HTTP400/409在RPC之前生效、原API回归和TypeScript通过；计划与事实登记客户端尚未拆分，依旧禁止宣称线上修复。T4新服务必须经过缺证据零写、硬冲突零写、已养鱼不受影响、成功命令明确planned_addition与Catalog版本测试。证据：evals/AQUA_T0_ACCEPT_T4_API_ASSIGN_PLANNED_CLIENT_20261204.json。

**2026-12-04 · T4 API server入缸许可本地验收PASS。** 只在planned_addition分支执行addPolicy独立白名单：complete_information HTTP400、block HTTP409、allow/confirm保持原确认路径；实际RPC前断言。新5项内存回归、旧API坏例、存量事实登记意图、TypeScript PASS。真实客户端仍有record_existing旁路，Safari/Preview/Production未验收。证据：evals/AQUA_T4_PLANNED_STOCKING_API_POLICY_20261204.json。

**2026-12-04 · T6 Aqua水族API路由精确Owner测试 PASS。** T4唯一拥有apps/api/src/routes/aquariums.ts，其他六个Owner拒绝、4兄弟路径不获授权，混合范围被拒；Node语法与原Authority静态回归PASS。只恢复文件归属，不代表接口科学或网站发布。证据：evals/AQUA_T6_EXACT_AQUARIUM_API_OWNER_MAP_20261204.json。

**2026-12-04 · T0验收T2计划新增证据Domain并登记T6 API路由精确Owner：PASS（交接，仅本地）。** T2两黄一红、单鱼、已养、原8组与Focus60 1770通过；当前API仍有未拦截addPolicy的首处业务缺口。原Owner映射该API文件未分配；T6任务必须以T4精确路径正例与其他Owner/兄弟路径负例验收。科学批准0、Production写0。证据：evals/AQUA_T0_ACCEPT_T2_DOMAIN_ASSIGN_T6_API_ROUTE_OWNER_20261204.json。

**2026-12-04 · T2计划新增正向证据门禁局部源码验收PASS（非网站/Production验收）。** 两个真实黄灯例保留caution但addPolicy=complete_information，已养鱼/单鱼/初筛不受双鱼证据拦截，红灯仍block；TypeScript、原8组案例及Focus60 1770组合回归PASS，API只读模拟也能读到新addPolicy。**后端POST仍未执行addPolicy拦截**，T4/T5未修、Safari未验收、生产零写。独立科学批准0。记录：evals/AQUA_T2_PLANNED_STOCKING_PROOF_POLICY_20261204.json。

**2026-12-04 · T0接受T1原三源6字段差分并正式分配T2写入窗口 PASS（任务分派，不是T2代码实现）。** 来源差分1一致5较宽、三条CC0身份候选、0正式科学批准；已明确T2唯一作用是分离计划新增的证据准入与真实已养鱼记录，T2不得改T4/T5代码、科学Reviewer或生产库。T2首轮需在测试中保留危险红灯阻断、黄灯仅备选、空缸单种无需双鱼PairRule、登记现有鱼可保存。证据：evals/AQUA_T0_ACCEPT_T1_ALTERNATE_FIELDS_ASSIGN_T2_STOCKING_20261204.json。

**2026-12-04 · T1三源6字段家庭养护范围/许可差分验收 PASS（仅来源核对）。** 3准确学名、3条CC0 Wikidata身份证明、3原专业网页可读；6温度/pH数值1完全一致5较宽。原文许可缺失不缓存Saltcorner/未取得Seriously Fish全文转载授权，未经原Reviewer签核不变更原有范围。原Reviewer可正式派发0、科学批准0、Production写0，Thayeria pH仍独立HOLD。正式网站、Safari、真实Admin RPC均NOT TESTED。证据：evals/AQUA_T1_FOCUS60_ALTERNATE_HUSBANDRY_THREE_SOURCE_FIELD_DIFFERENTIAL_20261204.json。

**2026-12-04 · T0三替代家庭养护原页发现与路由验收 PASS（仅来源差分）。** 原Fishipedia三页403；Mac能GET Seriously Fish的两个淡水鱼和Saltcorner海水鱼原页，原文观测SHA仅为单次HTTP响应且未归档。六字段1项完全相同、5项宽范围包含当前候选，不能由此签核科学值；Saltcorner明确限制未经许可缓存，Seriously Fish内容再分发权利未确认。原Reviewer准入0、正式批准0、Production零写，Thayeria pH仍HOLD；证据：evals/AQUA_T0_ACCEPT_T1_ORIGINAL_SOURCE_403_ALTERNATE_ROUTE_20261204.json。

**2026-12-04 · T1原Fishipedia原件可用性差分 PASS（仅诊断）：** 3物种6项温度/pH在既有网页索引与候选一致；Mac原站HTTP403共3、原HTML文件0、Publisher SHA0；原Reviewer可派发0，科学字段批准0，Production写0。不能把搜索索引当原始出版社SHA，Thayeria pH持续HOLD。正式Reviewer/数据库/Safari均NOT TESTED。证据：evals/AQUA_T1_FOCUS60_THREE_SOURCE_ORIGINAL_EXCERPT_SHA_ACQUISITION_20261204.json。

**2026-12-04 · T0六字段独立Reviewer候选队列接纳 PASS（候选级）。** 原T1队列SHA验证并含6项温度/pH和独立Thayeria pH HOLD；三个原站页面从本机直接HTTP 403，出版社原始文件SHA缺失，故现阶段0正式Reviewer派发、0独立批准、0 Production写。原代码和审核准入规则均未更改，下一由T1沿既有出处档案取得精确原文和出版社文件哈希；本次不能作为真实科学签核或可入缸证据。记录：evals/AQUA_T0_ACCEPT_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_REVIEWER_QUEUE_20261204.json。

**2026-12-04 · T1 Focus60六条家庭养护原Reviewer前置队列验收：PASS（仅候选队列）。** 3种鱼、3个原Fishipedia来源、6温度/pH家庭范围直接匹配，Thayeria pH家庭与自然语义HOLD 1；现有独立Reviewer接口保留，不新增系统。source-qualified正式派发0、科学批准0、Production写0，contentVerified未冒充。原Reviewer、真实Auth/Admin、数据库RPC及Safari网页验收均NOT TESTED。证据：evals/AQUA_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_ORIGINAL_REVIEWER_QUEUE_20261204.json。

**2026-12-04 · T0 Authority双Owner异常恢复验收：PASS（仅治理完整性）。** 原正式预检恰有T3/T5两个UNREGISTERED_DIRTY_CHANGE；旧baseline/receipt完整、两变更SHA精确、各自T3/T5路径归属PASS。T3两项本地来源/动作门禁QA PASS；T5两项图片使用权/发布隔离QA PASS；一次性恢复后再次执行原preflight返回PASS。旧回执、基线及两份源码已保存仓库外、其他Dirty未清理；不包含独立产品通过、科学字段批准、云端用户实测、Safari或Production发布。证据 evals/AQUA_T0_EXACT_T3_T5_OWNER_INTEGRITY_RECOVERY_20261204.json。

**2026-12-04 · T0接受原始家庭养护数值6项与1项范围冲突**：前三种鱼的pH/温度原网页『水族饲养建议』完全匹配；`Thayeria boehlkei` pH6–8在自然环境范围，而家庭稳定建议6.8–7.2；该字段不允许自动转为家养Authority，后续原Reviewer决定语义归类及是否替换。6项原Reviewer候选、1项独立HOLD、0正式字段批准、0生产写；4 GBIF exact也需独立身份审核。证据`evals/AQUA_T0_ACCEPT_T1_FOCUS60_PRIMARY_HOME_SCOPE_ROUTE_ORIGINAL_REVIEWER_20261204.json`。


**2026-12-04 · T1家庭鱼原页适用范围审计**：本轮4鱼5源4个Fishipedia原页可读（原SeriouslyFish精确全文不可取）；七候选中6个家庭饲养建议数值直接相符，`sp_0472/ph=6–8`是自然环境适用范围而同原页家养建议6.8–7.2，需现有Reviewer独立区分scope/重新审核，不能静默改原Local Reviewed或发布。四鱼GBIF exact候选身份≠正式身份Reviewer通过；保留源URL、出版社、非商业用途和来源署名，未确认复用许可证不整篇复制图文。全部只读，本轮零Reviewer批准、零Production FieldAuthority，证据`evals/AQUA_T1_COHORT_B_FIVE_SOURCE_PRIMARY_CLAIM_REVIEWER_PACKET_20261204.json`。


**2026-12-04 · T1原五来源/七数值家庭养护Reviewer证据只读验收**：先核验源页面的物种精确学名、原页是否可达、pH与温度是否逐项在原页受支持，许可证与署名逐字段标注。对4条GBIF exact accepted仅判身份候选，不替代原Reviewer对具体字段科学审核。只读输出每项 `verified_direct / conflict / unavailable / needs independent reviewer` 分类及现有 API research-packet 请求缺口，禁止把本地reviewed数值直接发布。独立真实Owner Auth/Role安全处理另案；Production 0写。QA`evals/AQUA_T1_COHORT_B_FIVE_SOURCE_PRIMARY_CLAIM_REVIEWER_PACKET_20261204.json`；T0交接`evals/AQUA_T0_ACCEPT_T6_REAL_AUTH_REGISTER_T1_FOCUS60_SOURCE_20261204.json`。


**2026-12-04 · T6真实Owner/Auth入驻只读验收**：Production账户0/角色0，默认`user`及`auth_user_created`触发器/权限RLS均由真实SQL核实；原Admin API必须先验证真实JWT，再检查`user_roles.admin`。Staging-only脚本能精确校验Auth UUID/Email及拒绝Production目标，合同PASS；Staging迁移Readiness因7条新SQL有意fail-closed，需独立版本差分，不可静默同步生产。T6未建用户、不写角色、无模型/生产修改。最小后续是用户提供真实Owner身份并在正式项目采用受控邀请/创建与单用户角色授权验收，之前T1只能准备原科学Reviewer包并保持未批准状态。证据`evals/AQUA_T6_REAL_AUTH_FIRST_OWNER_ADMIN_LEGITIMATE_BOOTSTRAP_AUDIT_20261204.json`。


**2026-12-04 · T6真实首位Owner/Auth安全预检验收要求**：原Admin API `requireAuth+requireAdmin`不能绕过，前端登录并非开户；首次真实Auth用户必有可追溯主体，`public.user_roles`的真正admin权限必须由受控的云管理员操作授予并审计/支持撤销。仅核对真实数据库计数、触发器/默认角色、Staging安全测试/恢复路径，禁止在Production创建任何假邮箱账号、任意设置admin、直接服务角色执行`persist_species_compatibility_field_authority`。下一步需给出最小Owner真实入驻/审批先决条件，并保持原Reviewer独立科学审核门禁。T6证据`evals/AQUA_T6_REAL_AUTH_FIRST_OWNER_ADMIN_LEGITIMATE_BOOTSTRAP_AUDIT_20261204.json`。


**2026-12-04 · T1正式五来源/七字段 原Reviewer接纳预检（read-only）**：真实数据库现有`public.persist_species_compatibility_field_authority`先`INSERT evidence_sources ON CONFLICT`、再原GBIF identity、字段review，服务角色执行可用、直接authenticated不可执行；原Admin API把真Auth user ID作为p_actor_id，要求`packet.identityStatus=verified`、重核GBIF和直接支持证据，并确保只能经过既有Reviewer。四鱼、七本地已审数字、五源元数据已经成批；正式Auth0/Admin0/FieldReview0，暂无真实独立云批准，**五来源需随正式审核入库，不是额外科学研发任务或独立SQL门禁**。下项T0应安全登记真实管理员初始化与独立Reviewer受控执行流程（不自动创建账号/伪造review）。证据`evals/AQUA_T1_COHORT_B_ORIGINAL_REVIEWER_FIVE_SOURCE_INTAKE_PREFLIGHT_20261204.json`。


**2026-12-04 · T0正式接纳T5 Chrome+WebKit真实本地页面2/2及水体/尺寸用户提示，T1下一阶段Source intake精准预检**：新建缸两项缺口提示独立于科学证据，安全门禁仍不授权合缸；测试浏览器和临时服务已关闭、截图工作区外，未上生产。T1需对真实原Reviewer程序及DB字段/精确证据键做只读核验：5源缺、4 Identity未签及7本地Reviewed不等于云已批准；独立验证原存储/账号路径和可审批条件，禁无真实Actor写入。唯一证据`evals/AQUA_T1_COHORT_B_ORIGINAL_REVIEWER_FIVE_SOURCE_INTAKE_PREFLIGHT_20261204.json`。T0登记`evals/AQUA_T0_ACCEPT_T5_WATER_SPACE_REAL_REGISTER_T1_REVIEWER_20261204.json`。


**2026-12-04 · T5原始React两阶段用户水体＋尺寸提示双浏览器真实验收**：Chromium与WebKit真实本地UI均检到可操作的`missingUserInputs.water_type`、`missingUserInputs.space`中文提示，`pendingSystemEvidence`不再误承接这两个用户输入，`stocking=insufficient_data`且`canAddNow=false`。两截图保存在项目外且SHA逐份验证。曾因首次建缸SPA路由等待太短出现两次自动化超时，经延时并重新逐项操作后2/2 PASS；这不涉及变更科学判断。仅localhost本地可用数据；真实云API、远程Preview、实体iPhone Safari和Production均未验收。T0接纳后回T1来源/身份原Reviewer，不在本次赋予新物种或PairRule权威。证据`evals/AQUA_T5_TANK_WATER_TYPE_AND_SPACE_REAL_BROWSER_RECHECK_20261204.json`。


**2026-12-04 · T5新建缸双缺口本地真实浏览器验收登记**：仅Chromium/WebKit+localhost，两鱼实际页面应出现两条用户可填「核对鱼缸淡/海水」「记录实际长宽高」，不再把这两条当科学系统审核；仍保留真正未审核物种和PairRule证据、基础初筛非入缸许可。所有文件证据外置快照，远程Production/正式API/iPhone仍未验收。QA`evals/AQUA_T5_TANK_WATER_TYPE_AND_SPACE_REAL_BROWSER_RECHECK_20261204.json`，T0登记`evals/AQUA_T0_ACCEPT_T2_WATER_TYPE_FIX_REGISTER_T5_REAL_BROWSER_20261204.json`。


**2026-12-04 · T2水体类型可填写项分类正式本地验收**：18次真实Domain/TwoStage对照，原3鱼组×6条件中10种用户水体信息缺失正确补`missingUserInputs.water_type`，8组原`missing_water_type/tank_water_type_missing`不再假称系统科学来源缺口；真实物种身份/PairRule未审仍归系统且0自动放行。旧42次两阶段缺尺寸、19次`space`提示不回退，Domain/Tank/typecheck/文件精确范围PASS。Chrome/WebKit的**本轮水体类型补丁**尚未运行真实页面，需T5重新检查；T1原FieldAuthority仍HOLD。证据`evals/AQUA_T2_TANK_WATER_TYPE_USER_INPUT_MAPPING_FIX_QA_20261204.json`。


**2026-12-04 · T2最小用户可填waterType分类修复验收约束**：未填waterType且Domain明确给`missing_water_type/tank_water_type_missing`时`missingUserInputs.water_type`必须出现仅一次、`pendingSystemEvidence`不得再次显示该可填项；已填类型不能多提示；仍保留未审物种本体水体事实、Identity以及直接PairRule为系统待核。旧缺尺寸`space`19/19提示、原四档结论与`canAddNow`不变。完整源码精确范围`src/services/compatibility/compatibility-two-stage.service.ts`及新测`scripts/test-aqua-m2-two-stage-water-type-input-20261204.ts`，证据`evals/AQUA_T0_ACCEPT_T2_WATER_TYPE_REGISTER_MIN_FIX_20261204.json`。


**2026-12-04 · T2水体类型空值来源归属差分已在原Domain/TwoStage 18组真实调用确认。** `missing_water_type`、`tank_water_type_missing`对实际未填 `tank.waterType`是**用户可补信息**，现被列为系统待证据；`positive_tank_water_unverified`已有正确分类，`species_identity_unresolved`与`positive_pair_direct_evidence_missing`必须保留系统待审。下一独立T2修复需先由T0登记精确源码及正反例，不得借用户补值伪造科学批准或改变`canAddNow`。证据`evals/AQUA_T2_NEW_TANK_WATER_TYPE_GAP_ORIGINAL_REASON_CODE_READONLY_QA_20261204.json`。


**2026-12-04 · T0接纳T5真实Chromium/WebKit两鱼混养／尺寸保存／刷新验收**：两个内核实际UI传入长度120、宽45、高45厘米后容量207L（估算），原`missingUserInputs.space`消失且保留PH边缘谨慎和`canAddNow=false`，390px WebKit屏幕宽无横向溢出；Vercel远程、真实iPhone Safari、正式API未验收。下项T2精准只读比对新建缸未知水体`waterType`在 `pendingSystemEvidence`的真实Domain原因，必须区分“用户可填”与“学术来源待批准”，不可把用户填水体参数当作来源权威批准。证据`evals/AQUA_T0_ACCEPT_T5_REAL_BROWSER_REGISTER_T2_WATER_TYPE_20261204.json`。


**2026-12-04 · T5本地真实浏览器两阶段尺寸闭环验收**：Chromium+Playwright WebKit(桌面)实际建缸、选择宝莲灯/熊猫鼠、缺尺寸显示「你可以补充→记录实际长宽高」并禁止加鱼；编辑输入120×45×45保存返回207L估算、缺尺寸提示消失，刷新组合与数据保持，pH边界仍谨慎且`canAddNow=false`。390px WebKit touch/mobile视口提示CSS可见、页面document宽390=viewport，不横向溢出。所有Vite缓存与截图工作区外、Screenshot SHA附QA，结束后服务器关闭。因本地API未运行只测试本地fallback，`ipapi.co`报跨域错误；实体iPhone Safari、Vercel Preview、Production数据读回均未测，不得发布结论。证据`evals/AQUA_T5_TWO_STAGE_SPACE_ISOLATED_CHROME_WEBKIT_REAL_UI_QA_20261204.json`。


**2026-12-04 · T5隔离 Chrome/WebKit 实页独立验收**：只允许回环 localhost 服务器与工作区外缓存/截图，终止本轮生成进程，禁止修改源码；应真实点击两鱼混养、选择或录入鱼缸、缺长宽高出现`compatibility-user-input-gaps`、填写完整后该提示消失、系统来源缺口另列且无入缸许可；截图需附浏览器、路由、渲染文字与可复验记录。若本地前端被登录或既有功能阻断，标明确NOT_TESTED，不得把React静态8/8说成Safari PASS。唯一 QA`evals/AQUA_T5_TWO_STAGE_SPACE_ISOLATED_CHROME_WEBKIT_REAL_UI_QA_20261204.json`。登记`evals/AQUA_T0_ACCEPT_T5_STATIC_REGISTER_ISOLATED_WEBKIT_20261204.json`。


**2026-12-04 · T5两阶段缺尺寸提示静态UI消费链8/8 PASS、真实浏览器NOT_TESTED。** 源码确有`evaluateCompatibilityTwoStages`→`missingUserInputs`「你可以补充」→`pendingSystemEvidence`「Aqua仍需核验」及真实`canAddNow`禁止放鱼；运行中本地预览不存在，WebKit虽然安装但未获得活网页，无Chrome/WebKit/Safari截屏/交互/刷新证据，不得视为用户可见功能正式验收。受保护Preview、Production均未发布。证据`evals/AQUA_T5_TWO_STAGE_SPACE_ACTIONABLE_UI_SAFARI_READONLY_QA_20261204.json`。


**2026-12-04 · T5浏览器可见性只读验收登记**：准确复用T2已PASS的`42/42`域调用+`19/19`缺尺寸用户操作，在真实`CompatibilityRiskCalculator`内检查`twoStageResult`消费、`space`提示是否可见且能指向长宽高字段，`pendingSystemEvidence`不再假称需要系统补尺寸，但真实PairRule与品系身份系统缺口保留；选缸/编辑/刷新、Safari/WebKit可达性应有实际截图/测试回执，无浏览器则标`NOT_TESTED`不得臆造PASS。T5只读证据`evals/AQUA_T5_TWO_STAGE_SPACE_ACTIONABLE_UI_SAFARI_READONLY_QA_20261204.json`。证据`evals/AQUA_T0_ACCEPT_T2_SPACE_FIX_REGISTER_T5_UI_SAFARI_20261204.json`。


**2026-12-04 · T2缺体积/长度两阶段输入映射本地修复验收**：原 `tank_volume_missing` 作为系统待核的Bug已复现RED；现在仅两阶段分类函数将真实用户未填的长宽高变为一条 `missingUserInputs.space`，并把对应code从`pendingSystemEvidence`移走。7鱼组×6情境＝**42真实调用全PASS**，实际19次缺尺寸提示准确、0错误立即加鱼，未选缸仍禁止、红灯温度水质优先、缺独立正向配对和身份依然系统待审、原GH/pH结论不变；原Domain/Tank/家庭pH回归和前端`tsc --noEmit`通过。尚未 Safari/Preview/Production 验收，见`evals/AQUA_T2_TWO_STAGE_MISSING_TANK_SPACE_CLASSIFICATION_FIX_QA_20261204.json`。


**2026-12-04 · T2 两阶段缺尺寸输入映射修复的独立验收条件**：当前28实际组合回归0放养违规，7/7缺尺寸均错归系统；`T2-TWO_STAGE_TANK_MISSING_SPACE_CLASSIFICATION_FIX_01`修后要求 `tank_volume_missing` / `tank_length_missing` 在未填长宽高时唯一提示`missingUserInputs.space`并从`pendingSystemEvidence`排除，已填尺寸不提示，真正`species_identity_unresolved`、`positive_pair_direct_evidence_missing`仍保留为系统；四档状态、Domain、GH/pH风险与`canAddNow`所有旧预期不变。只允许`src/services/compatibility/compatibility-two-stage.service.ts`+`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`+`evals/AQUA_T2_TWO_STAGE_MISSING_TANK_SPACE_CLASSIFICATION_FIX_QA_20261204.json`及根Authority。证据`evals/AQUA_T0_ACCEPT_T2_REGISTER_TWO_STAGE_SPACE_INPUT_FIX_20261204.json`。


**2026-12-04 · T2两阶段六重点＋1绿色对照×四种缸场景 28/28安全PASS，用户空间提示 FAIL**：原引擎无缸 `canAddNow=false`，实际超温/pH/GH全部`not_recommended`，无尺寸7/7 `insufficient_data`无自动放鱼；**7/7场景丢失 `missingUserInputs.space`，却在`pendingSystemEvidence`显示`tank_volume_missing`**。必须仅修改T2两阶段展示分类，把用户真实缺少的长宽高识别为space并删除其错误系统归类，保留未审核PairRule、物种身份缺口等真正系统证据及所有风险/结果，测试六组及绿灯。证据`evals/AQUA_T2_FOCUS60_SIX_HOME_TWO_STAGE_TANK_GATE_QA_20261204.json`。


**2026-12-04 · T2六组家庭混养真实两阶段现有引擎回归**：仅`T2-FOCUS60_SIX_HOME_COMBINATIONS_TWO_STAGE_TANK_GATE_QA_01`单QA`evals/AQUA_T2_FOCUS60_SIX_HOME_TWO_STAGE_TANK_GATE_QA_20261204.json`，至少两组正向温和社区鱼、两组咬鳍领地谨慎鱼、两组三鱼真实evaluateCompatibilityTwoStages与已有tank结果；无缸species_only绿灯不能CanAddNow，GH/pH/温度不满足则明确报告，实际已有生物保护规则和生物负载只注意保留；科学行为/温水/来源由原T1 Reviewer负责，0新正向PairRule时不可擅自自动批准。若回归失败需分清原预期语义漂移与真正domain bug，T2须返回最小准确修复范围，不直接改T1/UX。T0证据`evals/AQUA_T0_ACCEPT_T1_GBIF_REGISTER_T2_HOME_TWO_STAGE_20261204.json`。


**2026-12-04 · T1四鱼GBIF严格验证和原五来源可复核候选：** `sp_0025:2397627`、`sp_0115:2354578`、`sp_0362:2354381`、`sp_0472:5204168`，GBIF所有匹配均置信99且exact accepted species；原身份解析器模糊/同义/无匹配负例PASS。五原SourceKey的title/publisher/url/status真实还原，七原本地Reviewed pH/温度与原记录一致，但SourceKey云0、独立Identity审批0、正式FieldAuthority0、真实Admin0。`p_identity`资料可以作为原Reviewer候选，未获独立批准不能发布；`sp_0212`交易品系不能继承`sp_0362`原种。详见`evals/AQUA_T1_COHORT_B_4FISH_5SOURCE_GBIF_REVIEWER_CANDIDATE_20261204.json`。


**2026-12-04 · T1 Cohort B 原Reviewer身份和5来源候选仅准备不审批。** 唯一`T1-COHORT_B_4FISH_5SOURCE_GBIF_ORIGINAL_REVIEWER_CANDIDATE_01`只新建`evals/AQUA_T1_COHORT_B_4FISH_5SOURCE_GBIF_REVIEWER_CANDIDATE_20261204.json`以及Authority，验收每鱼原标准学名、正式Catalog UUID、已有GBIF物种身份的真实匹配凭据（未核即UNVERIFIED）、温度/pH原本地Reviewed的7字段和5原精确SourceKey/URL、同物种行为资料与数值用途分离，最终明确各Field Authority仍缺什么。不得伪造身份、来源批准或云审计Actor；非商业研究可以查证/链接原页，但逐字段遵守来源许可和署名。证据`evals/AQUA_T0_ACCEPT_T1_COHORT_B_REGISTER_SOURCE_IDENTITY_REVIEWER_20261204.json`。


**2026-12-04 · T1 Cohort B四鱼七字段真实来源身份差分验收**：四个精确Catalog科学名与正式库已发布行一致；本地原Reviewer七项pH/温度支持但五个原数值SourceKey在正式`evidence_sources`不存在、四鱼无直接identity approved，FieldAuthority正式0。额外已存在的`seriouslyfish-hyphessobrycon-amapaensis-behavior-phase2-05`和`wave30-seriouslyfish-hemigrammus-rodwayi`为Behaviour reviewed，不允许代替pH/温度已批准来源。下一T1原GBIF exact身份+原Reviewer来源路径须精确查当前记录并批次复用，无科学阈值下调、无新审批系统、无Production写。见`evals/AQUA_T1_COHORT_B_4FISH_7FIELD_SOURCE_IDENTITY_READONLY_20261204.json`。


**2026-12-04 · T0接纳T6正式DB Schema只读QA，新发现管理员身份P0**：真实Auth用户0、角色表0、管理员0，Aqua `requireAdmin`以及独立审计发布不可签发真实Actor；表/触发器、527版本及双语数据匹配，不代表已获真实Production发布许可。新的唯一T1`T1-FOCUS60_COHORT_B_4FISH_7FIELD_SOURCE_IDENTITY_GAP_01`仅`evals/AQUA_T1_COHORT_B_4FISH_7FIELD_SOURCE_IDENTITY_READONLY_20261204.json`和交接文件，核四鱼七Reviewed旧字段的身份及来源键/许可适用性，不得自行发布/认可/修改T2。真实管理员用户及明确角色需经合法身份绑定，不得自动推定。证据`evals/AQUA_T0_ACCEPT_T6_REAL_SCHEMA_REGISTER_T1_COHORT_B_20261204.json`。


**2026-12-04 · 正式Supabase内容审计Schema只读兼容PASS、账号Actor发布BLOCK**：Aqua PostgreSQL17.11真实列/触发器/ACL已核，527 Snapshot（486 Species/41 care，版本差异0，486中英双语存在），审计历史迁移及新SQL均未上线，原非审计RPC仅service_role。审计SQL依赖字段匹配但未执行真实DB迁移，49后续版本完整重放仍NOT_TESTED。**Auth.users=0，user_roles=0、active admin=0，原auth.ts RequireAdmin及新SQL均无法获得真实可用Actor**；任何Reviewer Actor必须从实际合法登录与角色授权获取，禁止自行伪造/使用NULL/无审计回退。见`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_REAL_SUPABASE_SCHEMA_READONLY_QA_20261204.json`。


**2026-12-04 · T6正式Aqua Supabase只读Schema前检**：唯一`T6-CONTENT_AUDIT_FORWARD_ONLY_REAL_SUPABASE_SCHEMA_READONLY_01`仅生成`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_REAL_SUPABASE_SCHEMA_READONLY_QA_20261204.json`和原Authority，验证真实数据库表/列/触发器/`user_roles`现有角色字段、`auth.users`主键、527条publication的总数与资源分布、版本/时间条件、当前RLS、`is_admin()`函数依赖、`publish_content_snapshot`的service_role执行ACL，以及81个已应用迁移中49条后续变更与审计事件缺失。新SQL`supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql`必须能映射到当前结构，不得在生产SQL编辑器执行DDL、写入、调用审核RPC或伪造admin身份。任何缺失标记FAIL/NOT_TESTED并要求T0分配修复。证据`evals/AQUA_T0_ACCEPT_T6_FORWARD_AUDIT_SQL_REGISTER_REAL_SCHEMA_20261204.json`。


**2026-12-04 · T6 forward-only SQL本地隔离PG17验证完成，Production仍HOLD**：代码新SQL SHA`0e573b88…`、旧原SQL SHA`70ce33fe…`；模拟486鱼＋41文章＝527已发布快照，首次527 baseline、第二次和归档后第三次无重复；身份NULL/非管理员拒绝，管理员Actor存在，RLS仅管理员可读，RPC仅service_role，版本CAS与回滚、双语快照/归档事件正反通过。不能把模拟PG17当作真实Aqua Supabase迁移/Reviewer/客户端发布验收：49晚于原9月的迁移未全部重放；正式Schema差分和可重建、真实Auth admin/Publication/Field Authority/SSR/Safari仍需独立QA。详见`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_ONLY_SQL_PG17_QA_20261204.json`。


**2026-12-04 · T6 forward-only审计SQL隔离验收精确范围已登记**：`T6-CONTENT_AUDIT_FORWARD_ONLY_SQL_PG17_01`仅允许`supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql`与`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_ONLY_SQL_PG17_QA_20261204.json`和正式Authority交接。须证明527旧快照快照/版本/时间不改；一次回填527、重复SQL无重复事件；拒NULL及非admin发布人，拒旧版本，业务/事件同时回滚；admin RLS能见、普通登录与匿名不可见；service_role独占RPC；双语发布/归档事件正确；隔离PG17资源退出；明示49后续迁移覆盖级别。不得宣称PG17模拟通过就可实际生产上线。证据`evals/AQUA_T0_ACCEPT_T6_OWNER_REGISTER_FORWARD_SQL_PG17_20261204.json`。


**2026-12-04 · T6 exact forward SQL Owner测试已通过，实际向前迁移另行授权。** 单SQL路径T6归属及六角色/邻近/混合负例均PASS，治理脚本两文件SHA与全量Authority见`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_QA_20261204.json`。本轮只代码权限映射，下一T0登记准确SQL源码及单QA，不自动引导Production。前向迁移验收须：527记录一次且可安全重试，审计event类型/SourceVersion/原始快照一致；NULL/非管理员Actor拒绝、旧版本冲突回滚；RLS/权限及中文英文一致；使用最新迁移历史兼容性证据，真正Prod独立审批。


**2026-12-04 · T6前向内容审计迁移精确文件Owner接纳标准**：唯一`T6-CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_01`只改`aqua-authority-preflight.mjs`与`test-documentation-authority.mjs`、新增`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_QA_20261204.json`，将`supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql`单文件归T6，T0/T1/T2/T3/T4/T5全部拒绝，至少3个邻近迁移名及旧`202609050003`必须保持Unassigned；原七角色和全Authority回归PASS。不得提前创建SQL或改变原DB/发布/Reviewer。接纳后T0另登记实际向前迁移：当前527快照基线幂等，拒NULL真实管理员actor，service_role-only、RLS、版本CAS、Rollback、双语和49后续迁移兼容。


**2026-12-04 · T6 恢复原内容审计发布迁移前的真实性隔离验收**：唯一`T6-FOCUS60_CONTENT_AUDIT_FORWARD_MIGRATION_RECONCILIATION_01`仅一QA`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_MIGRATION_ISOLATED_RECONCILIATION_20261204.json`：真Supabase源仓库9月审计SQL未应用、81正式Migration且49晚于旧号、527旧发布快照；用隔离PG17验证原RLS/角色授权、527事件初始归档、审核员Actor、双语版本CAS和回滚，严禁不受控把旧Migration直接在Production重放。默认原非审计publish RPC仅service_role执行，需原审计功能恢复后再发3物种4养护数值与5鱼7Reviewed Field Authority。无Production/版本发布。

**2026-12-04 · 正式5鱼7已审Field Authority上云与4旧双语值更新的接纳门禁**：T6`T6-FOCUS60_COHORT_A_REVIEWER_AND_FOUR_SNAPSHOT_PRODUCTION_PREFLIGHT_01`仅新建`evals/AQUA_T6_COHORT_A_REVIEWER_ACTOR_AND_FOUR_SNAPSHOT_PRODUCTION_PREFLIGHT_20261204.json`核原admin Reviewer实际Actor、安全独立Production范围、原已审5个来源10条Identity和数值Source，以及原`publish_content_snapshot_audited`内容版本 CAS。已通过真实PG17隔离函数行为：5 identity/7字段/7关联，负例回滚，物种/快照不变；不能以隔离成功代替实际生产数据写回，不能使用NULL Actor或无人工身份伪造审批，也不能未经审查直接覆写4旧快照。

**2026-12-04 · T6 第一批5鱼7已审核字段原正式RPC在隔离PostgreSQL17执行验收**：仅T6`T6-FOCUS60_COHORT_A_ORIGINAL_RPC_ISOLATED_PG17_INTEGRATION_01`新增`evals/AQUA_T6_COHORT_A_5FISH_7FIELD_ORIGINAL_RPC_REAL_PG17_QA_20261204.json`；原production函数pg_get_functiondef只读镜像、原5条身份及7条已审字段/字段来源5个、身份来源5个，期望5 identity+7 field=12记录及7关联；旧5物种/双语内容快照不自动改变；拒绝学名冲突和缺失EvidenceSource的事务回滚；数据库一律本机临时清理，真实Production不写，不能把模拟测试升级为发布完成。

**2026-12-04 · T1 第一批5鱼7字段原Field Authority受控接纳候选**：唯一`T1-FOCUS60_COHORT_A_5FISH_7FIELD_EXISTING_RPC_DRYRUN_01`只生成`evals/AQUA_T1_COHORT_A_5FISH_7FIELD_REVIEWED_RPC_CANDIDATE_20261204.json`；实际GBIF strict exact identity 5/5 accepted +99、真实Aqua published species UUID/deterministic UUID 5/5、原科学Reviewer值/出处7/7、原身份与字段EvidenceSource各5/5已审；必须标明旧正式温度/pH 4处差异、RPC所需`p_actor_id`独立且不伪造、既有RPC可能upsert源元数据/写字段，需要单独生产许可才可调用，禁止本次外部写。

**2026-12-04 · T1 14已审养护值正式Field Authority接纳前的5来源/身份关联精确查收**：仅`evals/AQUA_T1_REVIEWED14_IDENTITY_SOURCE_EXACT_RECEIPT_READ_20261204.json`；保持14/14原Reviewer数值/原出处，9/9已发布物种和现有5已审source key与5缺source keys分开，4鱼无直接本地Identity reviewed不可推定为未发布物种；必须从原审核链确认provider/external/source URL及Reviewed source linkage再由既有Field Authority受控发布，禁自动审批、禁生产写、禁降低GH硬冲突。

**2026-12-04 · T1 本地14项已审字段与真实Aqua Supabase 0条正式审核行差分**：唯一T1`T1-FOCUS60_LOCAL14_REAL_DB_FIELD_AUTHORITY_GAP_01`只新增`evals/AQUA_T1_LOCAL_14_REVIEWED_VS_REAL_DB_FIELD_AUTHORITY_GAP_QA_20261204.json`；核9鱼14条pH/温度在原Catalog Reviewer、Field Authority、客户端已审投影、正式`species_compatibility_field_reviews`之间各自存活状态，不能自动由本地已审推导生产发布，不重复研究野外论文或放宽科学GH/PairRule。Source许可仅对实际再利用内容独立审查。

**2026-12-04 · T6 真实Aqua Supabase科学权威数据只读差分**：唯一`T6-FOCUS60_REAL_SUPABASE_REVIEWED_AUTHORITY_READONLY_01`只新建`evals/AQUA_T6_REAL_SUPABASE_REVIEWED_AUTHORITY_READONLY_QA_20261204.json`，仅已连接确认真实Aqua Project方可查SELECT聚合已审Profiles/PairRules/FieldReviews、Published Species及当前rollout keysets，严格禁SQL写/迁移/密钥和其它项目数据；真实API读回需与SQL结果区分，不可由隔离模拟200/409误推真实DB状态。

**2026-12-04 · T6真实本地Bootstrap HTTP独立隔离验收**：唯一T6`T6-FOCUS60_ISOLATED_LOCAL_BOOTSTRAP_API_HTTP_READBACK_01`只新增`evals/AQUA_T6_ISOLATED_BOOTSTRAP_API_HTTP_QA_20261204.json`，必须先证明不触.env/真实外部数据源；仅localhost与假DB或无凭据安全路由GET、真实HTTP返回；严格区分HTTP成功/路由成功和真Supabase Reviewer数据读回，清理服务与临时缓存，禁止本轮直接Preview/Production。

**2026-12-04 · T6 Aqua当地正式API First Divergence只读**：唯一`T6-FOCUS60_LOCAL_BOOTSTRAP_API_FIRST_DIVERGENCE_READ_01`只新增`evals/AQUA_T6_LOCAL_BOOTSTRAP_API_FIRST_DIVERGENCE_QA_20261204.json`，核Vite代理目标和实际localhost backend listener/Route，对content-bootstrap与compatibility-bootstrap的请求拒绝逐项定位，区分客户端退化与真实服务器Reviewed Field Authority，禁止读.env/启动持久服务/生产云写；不再因第三方License缺证禁止无关UI/Domain/local build，商业内容另按具体使用权验证。Scope/Seal/Preflight。

**2026-12-04 · T5 T2原已审Profile消费者修改后的用户实际WebKit验收**：唯一T5`T5-FOCUS60_POST_T2_PROFILE_CONSUMER_REAL_WEBKIT_01`只生成`evals/AQUA_T5_POST_T2_PROFILE_CONSUMER_REAL_WEBKIT_QA_20261204.json`；当前源码真实WebKit390和1280选鱼，两鱼虎皮+斑马慎养、红绿灯+宝莲灯GH硬冲突红灯、三鱼配对与移除重算，正确给出原因，不自动入缸；非localhost网络隔离、结束关闭服务删缓存，不能宣称物理Safari或Vercel已部署。Scope/Seal/Preflight。

**2026-12-04 · T6 T2已审Profile消费者完成后的真实前端打包检查**：唯一T6`T6-FOCUS60_POST_T2_SANITIZED_PROFILE_FULL_CLIENT_IMPORT_AUDIT_01`只新增`evals/AQUA_T6_POST_T2_APPROVED_PROFILE_CLIENT_IMPORT_AUDIT_20261204.json`，esbuild不落盘，核原raw兼容Profile import是否已在T2引擎消失、残余15内源模块和10引用的真实路径/内容类型、原33继承与6/6风险不会放宽；ID本身不得当版权侵权，受限文字、图片、原批量资料才定点阻断内容发布，未得到独立许可不得发布真实数据。

**2026-12-04 · T2 原Reviewer Profile两个查询入口消费者替换验收**：单T2`T2-FOCUS60_ORIGINAL_REVIEWED_PROFILE_CLIENT_CONSUMER_REPLACE_01`只改`src/lib/tankCompatibilityEngine.ts`和`evals/AQUA_T2_ORIGINAL_PROFILE_CONSUMER_REPLACEMENT_QA_20261204.json`；保留原byId130/byFish170及40 byFish-only保护、433原Citation映射全等，Domain六组结论和warn code不变、GH硬冲突与入缸权限不放宽、tsc PASS、esbuild源码图对比。T1源审批只读，禁止误称全源导入已隔离或可商用发布。

**2026-12-04 · T1 Compatibility byId资格不能放宽**：唯一T1`T1-FOCUS60_REVIEWED_PROFILE_BYID_ENTITLEMENT_SNAPSHOT_01`只新增`src/data/catalogReviewedCompatibilityByIdEligibility.generated.ts`和`evals/AQUA_T1_PROFILE_BYID_ELIGIBILITY_PARITY_QA_20261204.json`。按原486鱼`getReviewedCompatibilityProfile`仅130 byId资格ID，与byFish170分离，核40额外项绝无byId授权，原33原种／品系继承不变，数据仅ID无新科学审批；之后T2消费单独验收。

**2026-12-04 · T1 已审Profile引用元数据等效**：唯一T1`T1-FOCUS60_REVIEWED_COMPATIBILITY_CITATION_METADATA_PARITY_01`只生成`src/data/catalogReviewedCompatibilityCitationProjection.generated.ts`和`evals/AQUA_T1_REVIEWED_COMPATIBILITY_PROFILE_CITATION_PARITY_QA_20261204.json`；原Reviewer 170 Profile的433 Citation对象逐一身份、title、publisher、URL、sourceType、reviewStatus相等，处理通用目录9缺和64不等，禁止复制第三方正文/图像或把链接当商用许可；SCI原已审核，T2需后续独立6例Domain和GH回归。

**2026-12-04 · T1原已审Profile快照精确文件路径修正**：T1只增`src/data/catalogReviewedCompatibilityProfileProjection.generated.ts`和`evals/AQUA_T1_APPROVED_COMPATIBILITY_PROFILE_CLIENT_PROJECTION_QA_20261204.json`；原文件名因Owner Unassigned不得写，旧流程Scope BLOCK被尊重；原170已审Profile、纯Citation ID和完整来源对比不变。

**2026-12-04 · T1 原Reviewer兼容Profile精简投影**：唯一T1`T1-FOCUS60_ORIGINAL_REVIEWED_COMPATIBILITY_PROFILE_PUBLIC_PROJECTION_01`只新增`src/data/compatibilityReviewedPublicProjection.generated.ts`和`evals/AQUA_T1_APPROVED_COMPATIBILITY_PROFILE_CLIENT_PROJECTION_QA_20261204.json`；从现有486目录中170条真正Reviewed Profile复制无原始文案的字段与Citation ID、全量SHA核对和六组候选。不得重新审批科学值、不得复制原第三方受限网页正文/图片/URL，不以Citation ID算获得商用授权；不动Domain/PairRules。完成后T2需独立消费等效性验收，禁止直接上线。

**2026-12-04 · T2 前端原始审核资料导入链第一处偏差**：唯一T2`T2-FOCUS60_CLIENT_RAW_SOURCE_IMPORT_BOUNDARY_READ_01`仅新增`evals/AQUA_T2_CLIENT_RAW_REVIEW_SOURCE_IMPORT_FIRST_DIVERGENCE_QA_20261204.json`。核`tankCompatibilityEngine→compatibilityEvidence→原始Review批次`及`knowledgeSources`的真实消费和改由原已审公众投影的可能性；必须保留已审核GH硬冲突、群游/追鳍风险和二鱼三鱼6例；不得为消除source IDs而删除科学行为、改PairRule阈值或公开原始不许可资料。之后受控精确T2修复与T6内存打包检验分开申请，未经通过不发布Preview/Production。

**2026-12-04 · T6代码与第三方数据权利隔离的实际编译门禁**：只新增`evals/AQUA_T6_CODEONLY_IN_MEMORY_BUNDLE_RIGHTS_ISOLATION_QA_20261204.json`；当前真实已验源码esbuild内存`write:false`编译并检查是否携带第三方限制数据/站点引用，必要时只用纯模拟fixture验证编译与逻辑，不写生产或云。代码/隔离测试不因无第三方源许可证全面BLOCK；真实来源内容若有受限商业数据再发布仍HOLD。禁止读env/密钥，禁止自行认定模拟构建可上线，Scope/Seal/Preflight。

**2026-12-04 · 来源权利不再全局阻断无关功能**：T1唯一`T1-FOCUS60_APPROVED14_SOURCE_RIGHTS_USAGE_SPLIT_01`只新增`evals/AQUA_T1_APPROVED14_RIGHTS_USAGE_SPLIT_20261204.json`，对9鱼14个既有Reviewed水温/pH参数精确区分科学数值、引用、受条款限制的商业再利用、文字/图片/数据库复制；核源已有许可和独立可用替代，缺证必须保持针对数据公开发布HOLD，不能给整个本地UI/Domain功能或模拟数据隔离构建一刀切HOLD。**不因此获得真实第三方资料的商用许可。** Scope/Seal/Preflight。

**2026-12-04 · T6 最新已审14字段＋最终安全建议Preview候选门禁**：只新增`evals/AQUA_T6_APPROVED14_FINAL_GUIDANCE_PREVIEW_CANDIDATE_GATE_20261204.json`，核本轮T2`compatibility.service.ts`当前SHA在下一候选中不可缺，合并原7已审Projection/11Domain UI/1Storage/21其他保留旧版的Owner准入，真实图片81零批准/OCR/版权/SSO必须严格隔离，禁止将本地WebKit当Preview或将模拟API当真实Supabase；不获单独发布Scope禁止Vercel/Production写入。

**2026-12-04 · T5 最终物种初筛安全文案 WebKit 验收**：只增`evals/AQUA_T5_SPECIES_ONLY_GUIDANCE_REAL_WEBKIT_QA_20261204.json`，实际移动和桌面WebKit从当前源码点击选鱼，验证虎皮+斑马慎养不可直接入缸/旧“可加入”不见、GH冲突红灯和三鱼移除重算，并同步核已审来源；阻断外部网络，服务结束清缓存，不宣称正式iPhone/Preview。Scope/Seal/Preflight PASS。

**2026-12-04 · T2 物种初筛最终建议一致性**：只改`src/services/compatibility/compatibility.service.ts`和新增`evals/AQUA_T2_SPECIES_ONLY_FINAL_SUGGESTION_FIX_QA_20261204.json`；最终风险状态若经过审核升为caution或not_recommended，旧Legacy“当前条件可加入”建议必须消失，任何species_only一律不能授予入缸许可；六例status/风险码不变，真实鱼缸路径不更改，tsc/Scope/Seal/Preflight PASS。

**2026-12-04 · T2 旧32→当前Reviewed14的真实Domain源合同**：仅新增`evals/AQUA_T2_APPROVED14_GH_DOMAIN_SOURCE_CONTRACT_QA_20261204.json`。对原6组二鱼/三鱼、红绿灯GH+宝莲灯等典型条件，原`evaluateSpeciesCombination`当前Domain判断、来源依据和最新已审unknown保护，保证严重度不降级、无批准正向PairRule不造绿、未核鱼缸不自动授权入缸；混合旧源码的安全性未证明时HOLD，不得自己批准数据或修改UI；Scope/Seal/Preflight。

**2026-12-04 · T1 Approved14公开Reviewed Projection只读来源验收**：唯一T1`T1-FOCUS60_APPROVED14_PUBLIC_PROJECTION_SOURCE_PARITY_01`仅创建`evals/AQUA_T1_APPROVED14_PUBLIC_PROJECTION_SOURCE_PARITY_QA_20261204.json`，独立比对9物种14项已审的原Catalog/FieldAuthority审核标志、实际数值、生成快照来源SHA和许可，不把数据可读取等同商业化授权；draft GH/pH不得提升；不改Domain/UI/Review/Production。结果技术PASS与来源权利HOLD要分开，Scope/Seal/Preflight。

**2026-12-04 · T6 新Preview候选源合同门禁**：只增`evals/AQUA_T6_APPROVED14_CLEAN_OVERLAY_SOURCE_CONTRACT_20261204.json`，19个概览/计算器改动必须逐项有SHA和Owner证据，T1 Reviewer/Field Authority批准值原样可见，T2不造绿灯，T5页面14/14、旧版兼容单测未做时HOLD；App外21条原则保留HEAD+旧Exact32但需要构建证据。81 Care图片零已准发必须原build prune，OCR/法务/SSO/不可变版本身份完成后才可另登记Preview-only build。禁止本阶段构建部署、Production、Git推送。

**2026-12-04 · T6 approved14 Preview候选40文件Owner分类**：唯一T6`T6-FOCUS60_APPROVED14_SOURCE_OWNER_MINIMUM_OVERLAY_TRIAGE_01`只增`evals/AQUA_T6_APPROVED14_SOURCE_OWNER_MINIMAL_OVERLAY_TRIAGE_20261204.json`，对已有T6来源图的40路径逐个输出SHA、原HEAD/旧32差异、T1/T2/T5/T6 Owner、14字段真正必要性及须独立批准范围。先默认留旧；Draft/非商用来源不准进入公开数据，无构建和云写；不能把静态图视为最终包或避免图片/法务/OCR门禁。必须Scope/Seal/Preflight。

**2026-12-04 · T6 Preview新版候选源码依赖闭环**：仅新增`evals/AQUA_T6_APPROVED14_PREVIEW_CANDIDATE_DEPENDENCY_CLOSURE_20261204.json`，精确列差分路径SHA、当前App入口导入依赖、图片发布合法性、OCR数据隔离、build-info和SSO保护；不能把三处已知差异等同充分可发布文件总数，所有未识别引用要阻断而非自动放行。无源码改动、云构建/发布/数据库读写，结束scope/seal/preflight。

**2026-12-04 · 已验收源码与受保护Preview对齐准备**：唯一T6`T6-FOCUS60_PREVIEW_SOURCE_CONVERGENCE_READINESS_01`仅QA，不得部署。准确核Vercel项目、Ready Preview deployment及SSO、缺源码SHA阻断，使用原Authority查14修复精确文件、当前源码SHA、合法权限和已有构建门禁；拒绝全量dirty上传或未经许可的素材。下一发布必须另由T0唯一窗口批准Protected Preview-only。

**2026-12-04 · T6 Aqua真实受保护Preview只读归属核验**：仅新增`evals/AQUA_T6_FOCUS60_PROTECTED_PREVIEW_REAL_AUTHORITY_READINESS_QA_20261204.json`，通过正式Vercel只读关联核部署ID、源SHA和SSO状态，核真实审核DB只读条件但不得读取凭据、绕过SSO、发起云或生产写；区别模拟DB API 9/14成功与真实数据入库。若无授权能力标明BLOCK，Seal/Preflight后交T0。

**2026-12-04 · T6 原API Field Authority隔离14项映射验收**：只新增`evals/AQUA_T6_APPROVED_14_API_FIELD_AUTHORITY_ISOLATED_QA_20261204.json`；原`contentRouter`+`compatibility-authority`和Git132/21规则；从原T2已审核QA获取9鱼14个pH/温度数值，模拟DB原Reviewer身份及引用，核200映射+identity缺失或引用未审拒绝；记录真实响应计数、无.env/外网/生产，更不能把模拟数据认作生产审核或真实API读回；必须Scope→Seal→Preflight。

**2026-12-04 · T6 隔离原Bootstrap HTTP验收**：唯一T6 `T6-FOCUS60_ISOLATED_BOOTSTRAP_REAL_ROUTER_HTTP_QA_01` 只新增 `evals/AQUA_T6_ISOLATED_CONTENT_COMPAT_BOOTSTRAP_HTTP_QA_20261204.json`；esbuild内存束装原`contentRouter`，拦截DB/配置依赖，禁止dotenv，loopback随机端口只测原GET接口成功/输入拒绝/审核数据为空时拒绝；不含真实数据库、SSO、Preview。完成无网络外呼、无缓存写入和端口关闭的证据，Scope/Seal/Preflight PASS。

**2026-12-03 · T6本地正式API First Divergence门禁**：只读定位Vite `/api`代理目标、后端服务进程存在性、两GET Route定义及后端依赖。新QA限`evals/AQUA_T6_API_BOOTSTRAP_LOCAL_FIRST_DIVERGENCE_20261203.json`，绝不读出env secret值、不得请求真实Supabase/生产或启动带真实凭据的服务、不得改源码。若无安全隔离环境，只可证明首次连接失败并记录真正的业务API读回仍未完成；最后Scope/Seal/Preflight PASS。

**2026-12-03 · T5 14项已审Catalog字段用户WebKit验收门禁**：独立从当前正式源码起本地Vite3144，用WebKit实际搜索选入9物种逐项检查14项pH/温度的批准值及已审标签，严禁从TS/CLI推定用户网页PASS。截图/DOM证据可以只在内存计算，唯一Repo写入`evals/AQUA_T5_FOCUS60_APPROVED_CATALOG_14_FIELD_REAL_WEBKIT_20261203.json`，浏览器阻断外部请求并完全关闭服务、清空唯一临时缓存。无法定位或展示的字段逐项标明BLOCK。T2 Domain、FieldAuthority与云端不变；后端bootstrap Proxy后续独立First Divergence。

**2026-12-03 · T6当前唯一Aqua源码本机WebKit真实验收**：只在本地端口3143临时启动当前源码Vite，缓存限定一个精确`/private/tmp/aqua-t6-focus60-current-vite-cache-20261203`，全程不调用公网、不部署Vercel/GitHub/Supabase；Playwright现有WebKit2336移动与桌面测试2鱼/3鱼、GH来源、14处已审核展示、移除重算和单鱼空间口径。失败如实写QA，单一进程受控关闭/缓存精确清理。不得宣称实体Safari或受保护Preview已验收，最终Seal/Preflight PASS。

**2026-12-03 · T5家庭用户已审资料真实浏览器验收**：下一唯一`T5-FOCUS60_APPROVED_CATALOG_OVERVIEW_REAL_WEBKIT_READ_QA_01`只能新增一份网页/浏览器结果QA，须核真实鱼类物种概览14个已审pH/水温字段显示、用户二鱼三鱼页面结果与其原因、退回/刷新和不自动加鱼；浏览器打不开则标记真实BLOCK，不得伪装已验。保持未审GH/pH草案隔离，T6 protected Preview后续单独许可。

**2026-12-03 · 家庭水族四字段下一项许可与使用场景QA门禁**：只新增一份`evals/AQUA_T1_FOCUS60_HOME_HUSBANDRY_GH_PH_SOURCE_RIGHTS_QA_20261203.json`，红眼灯/血心灯GH与红绿灯GH/宝莲灯pH四个字段逐项给原始数字对照、家庭适用条件、确切源URL、license是否明确、与既审值冲突、能否按原Reviewer送审。Aquarium Compass公开75份不等于CC0/CC BY授权；许可证不明确只能引用为线索，未批准值不进入规则或页面。旧请求禁重发，最后真实scope PASS→Seal→Preflight。

**2026-12-03 · T1 FishBase原档跨表身份证据验收**：下一唯一`T1-FOCUS60_FISHBASE_SPECIES_STOCKS_EXACT_JOIN_QA_01`核两个原始Parquet SHA、4个唯一SpecCode精确species+stocks内联、GH/pH字段及DataRef，单独保存可复核JSON QA，不接纳无证书目原书页或推断缺失下限。结果是来源身份验证，不是家庭水族GH建议或科学Field Authority批准，禁止同旧requestId重放Reviewer、不改Domain和部署；必须新的scope PASS/Seal/Preflight。

**2026-12-03 · T1原Reviewer标量证据契约修复最低验收**：仅改原Reviewer两精确源码＋专用QA，不新建审核器。模型审核上下文必须显示Catalog目标学名但不能以它证明原来源同物种；GH/pH要求证据独立具备上下限、单位、报告环境/家庭适用性区别和原始引用，不默认强迫捕食/猎物或lifeStage肯定；缺下限仍insufficient/partial而非批准。JSON来源引用校验、已有原始校验、无付费、单次请求防重放、`canPublishField=false`和PairRule禁权不可削弱；对已有两条失败请求禁止再发。仅静态/本地验证，T2/用户网页另验。

**2026-12-03 · 原Reviewer标量字段修复权限边界**：下一唯一T6`T6-FOCUS60_ORIGINAL_REVIEWER_SCALAR_EXACT_OWNER_MAP_01`仅修改原Owner判断器和文档测试、登记两个精确现有Reviewer源码归T1。必须2正例+12跨角色负例+邻近文件拒绝+混合拒绝+原docs test和Seal/Preflight PASS；不允许本轮改GH模型提示词或原Reviewer回执，更不能重试旧requestId。T0以后按独立T1代码窗口修正原`scientificName`证据联结与GH标量专用审查语义，负例仍禁止科学自动升权。

**2026-12-03 · T1独立Reviewer失败也是合格证据门禁**：FishBase已合法非商业私有归档与原Reviewer2/2 Source precheck PASS，真实本地两次source reviewer结果均insufficient，只有SOURCE_SCOPED_REVIEWER_RECEIPT_ONLY，Field Authority/PairRule批准0，不能把来源数字变成新的家庭混养权威。本轮`T1-FOCUS60_GH_REVIEWER_SCALAR_FIRST_DIVERGENCE_QA_01`只读核入参`exactSpecies`和GH标量Reviewer prompt对原水质字段适配的First Divergence、缺失原书页／血心下限，不允许再作同source请求自动重试；任何修改和新Reviewer发单需新证据与独立T0精确范围。

**2026-12-03 · 原Reviewer本地无付费双源单次审核门禁**：T1`T1-FOCUS60_FISHBASE_2_SOURCE_REVIEWER_LOCAL_OLLAMA_01`只用现有原Reviewer，FishBase股票原档精确SHA、2项来源输入`--verify-only`PASS；仅允许使用本机已安装`qwen3.5:9b`，最多两次且无重试，账本与SHA确定的两个回执路径精确allowlist。结果不得写科学审批、扩大许可、正向PairRule、Runtime或生产；血心GH dHMin NULL须保留部分来源状态，不能因模型文本出现1–12就自动填1。失败时立即停止、保留原ledger并只读检查，不伪报成功。

**2026-12-03 · FishBase原数据归档与独立原Reviewer输入准备门禁**：`T1-FOCUS60_FISHBASE_STOCKS_RECOVERY_ORIGINAL_REVIEWER_VERIFY_01`仅限Git根3个精确文件＋原Reviewer允许的外部Aqua-Recovery原版`stocks.parquet`一个精确SHA文件；非商业CC BY-NC、原网页/发行者署名不变。SHA/字段SpecCode/StockCode/DataRef逐条读回；非商业原Reviewer本来仅支持Parquet/PDF，必须用原独立`--verify-only`证据，且模型调用0。原GH 5–19与1–2/pH4–6是来源数值，sp_0218 dHMin NULL不能补1。通过这个门禁不代表Field Authority数值批准或Preview/Production验收。

**2026-12-03 · T6精确Owner接纳/T1交还验收标准**：T6唯一Owner映射精确四条已证正例4、跨角色负例24、相邻文件负例7、混合负例2，文档测试与seal/preflight通过；T0登记T1唯一`T1-FOCUS60_GH_PH_VERIFIABLE_SOURCE_INTAKE_01`五文件，须在新封存基线上真实运行`--check-task-scope --task-id=T1`取得PASS。权限不赋予第三方内容复制许可、不代表原Reviewer字段批准；四字段准入0/4，业务变更与真实Safari/Preview另行验。

**2026-12-03 · T6 Focus60来源文件精确Owner映射门禁**：T0已核验四个确切`evaluation/product/aqua-m2-focus60-gh-ph-*`目标当前未归属，T1 scope check真实BLOCK。新唯一T6任务`T6-FOCUS60_GH_PH_EXACT_SOURCE_OWNER_MAP_01`只在原Owner判断器登记四个T1精确路径并补正反测试，确保额外同目录、后缀、其他角色及混合批次继续BLOCK；通过`node scripts/test-documentation-authority.mjs`、T6 `--check-task-scope`、`--seal`、最终`--preflight`。此权限只授权精确工作文件Owner，不代表第三方HTML可合法复制、独立Reviewer已具备资格或批准。

**2026-12-03 · T1专业来源与原Reviewer资格门禁**：四个目标`sp_0062/gh`、`sp_0218/gh`、`sp_0431/gh`、`sp_0432/ph`必须精确物种、家庭饲养适用、原页面真实版本字节SHA、用权证据、独立Reviewer科学审核和Field Authority最终批准逐层实现。当前原Reviewer仅1项非本批已就绪，四目标0/4，属于SOURCE_HOLD；引用LICG/SeriouslyFish数值不等于批量使用许可或正式科学审批。下一`T1-FOCUS60_GH_PH_VERIFIABLE_SOURCE_INTAKE_01`仅建立来源资格材料和原Reviewer输入，禁止未核版权HTML原文归档、无许可数据复用/模型调用和直接修改Runtime。T2修复的14处已审概览字段仍仅LOCAL_TEST_PASS，网页、Safari、Preview待验。

**2026-12-03 · T0接纳T2受控修复并登记T1下一唯一窗口。** 14处已批准字段概览错误以真实源码运行14/14 PASS（pH7/温度7）、已有正确8处未改、6组两鱼/三鱼Domain风险保持6/6、TypeScript全量检查PASS。仅LOCAL_TEST_PASS，正式网页/移动Safari/受保护Preview尚未验。下一个T1 `T1-FOCUS60_GH_PH_ORIGINAL_REVIEWER_SOURCE_CHECK_01`严格逐条审学名、原始来源和记录级许可、GH/pH适用场景；仅准生成`evals/AQUA_T1_FOCUS60_GH_PH_ORIGINAL_REVIEWER_SOURCE_CHECK_20261203.json`资格QA，不以公共网页引用或模型生成值替代原Reviewer结果，数据新批准仍为0；需要收费或正式Ledger写入须另行精确登记与调用验证。后续T2/T5/T6依批顺序。

**2026-12-03 · T0接纳T2六组approved-only局部QA／下一T2已审核展示消费验收**：旧任务6/6真实服务结果均`caution`，原始证据SHA及3源码SHA验证通过，判LOCAL_DOMAIN_QA_PASS非USER_E2E_PASS。新任务`T2-FOCUS60_APPROVED_CATALOG_OVERVIEW_14_CONSISTENCY_01`仅两精确文件，要求原Catalog公开`reviewed+supported`优先映射混养概览温度/pH，在60重点鱼消除14处9鱼已审字段旧值或“未审”展示，不触动GH、科学阈值、无批准正向PairRule/入缸权限；对未批准或身份held字段须继续保守。六组Domain输出保持一致，来源完整；黄灯“当前条件可加入”是独立未修复安全文案问题，禁止视为入缸许可。T1原Reviewer与后续T5/T6网页Safari、受保护Preview单独验收。证据`evals/AQUA_T0_T2_SIXCASE_ACCEPT_AND_OWNER_HANDOFF_20261203.json`。

**2026-12-03 · T1批量核对→T2真实事实消费验收**：58/60 GitHub taxonomy-only匹配≠家庭水族数据覆盖；外部两仓库只有17/60实际家庭养护档案，13条新候选须在原Reviewer取得独立专业来源签核后才进入Field Authority。当前原批准字段和已审T2 GH仍有效，新增已批准0。T2最低验收：两鱼/三鱼选中后输出四档、可核对pH/GH/群游及行为冲突、给出可执行条件；未审PairRule不自动正向入缸，不靠假绿完成指标。实测只能标本地，不得推定最新预览已更新。

**2026-12-03 · GitHub现成物种资料与60重点鱼实差分**：精确可用外部养护资料去重覆盖17/60，不等于58/60分类匹配；13条候选字段/8鱼及35处来源差异均尚未通过原Reviewer。必须有明确数值、身份、出处、许可和独立专业核对才可提交审核；仅当原Field Authority真实批准后T2才能消费。当前直接T2两鱼三鱼测试：宝莲灯+熊猫鼠黄灯pH边界，红绿灯+红鼻剪刀黄灯GH边界，虎皮+斑马黄灯追鳍，迷你鹦鹉+天使黄灯追鳍/领地，三鱼红绿灯+熊猫鼠+喷火灯黄灯GH边界。不得用GitHub范围直接覆盖这些边界以强行变绿。Aquarium Compass实际文件未取得，尚未核验许可；云与图片仍暂停。

**2026-12-03 · T1/T2家庭用户首先能用的验收目标**：T1在60种常见鱼真实图鉴/详情按物种ID显示已批准的温度、pH、GH、成年体长、群游与最小缸体、专业出处；不得把变种误当原种、把候选/研究草稿误当正式事实，也不能对已有已审资料显示假性资料不足。T2用这同一组已审数据完成实际两鱼/三鱼选鱼→清楚四档结论→解释支撑事实/缺口→针对实际鱼缸给可执行条件，弱证据只能谨慎/资料不足不自动绿灯。前60鱼/1770组合绿358黄857红555灰0均为初筛而非用户完整验收，其中157行为证据仍待审、直接批准正向PairRule=0，必须真实页面逐案例确认。T3 RAG仍保留后序，不作为当前唯一写入阻断；云端与图片排除当前产品主线。

**2026-12-03 · 产品三条核心体验验收**：(1) 物种页面：常见家庭鱼身份和已审核温度/pH/GH/成体尺寸/群游、出处一致，未审核字段显示待核，重点60鱼按有效审核事实覆盖率评估；(2) 混养：用户实际选两鱼或三鱼→看懂绿黄红灰及支持事实→结合鱼缸条件给出可执行调整，已审直接配对缺口不能靠猜填补或假绿；(3) RAG：新鲜真实养护问题走正式API检索→Writer→独立Reviewer→正确引用→限时首答及连续追问，记录404/403/超时First Divergence，不把本地特殊脚本过关当正式上线。仅在真实网页/正式API版本成功才USER_E2E_PASS。云端同步和图片不列本轮开发P0。

**家庭用户五条主链的交付验收（2026-12-03 生效）**：图鉴必须经实际页面看到正确身份与已审核养护事实；两鱼/三鱼必须真实点击得到初筛与当前鱼缸分别的结论、黄灯需确认、红灯阻断、未经审核不假绿；鱼缸必须创建→设置→已有鱼/备选→保存→刷新→登录后云端→第二设备恢复且字段/数量一致；RAG需用未知新问题走正式API Writer→独立Reviewer→真实引用→首答可用、限时内返回；最新网站需受保护Preview真实SSO与Safari浏览器测试。仅后者的完整实际证据可标`USER_E2E_PASS`，单元/隔离/本地模拟都只标`LOCAL_TEST_PASS`，QA封存数量不再作为产品完成度指标。当前云端预检是`LOCAL_TEST_PASS`，云端迁移`NOT_DELIVERED`。

**2026-12-03 · 云端Repository写入第一阶段权限与验收**：T4对两文件的精确Owner已接纳；首轮开发只允许明确调用后读取真实云端的已有鱼缸、对比本地身份和数量、输出无损迁移预检，不对用户记录产生服务器写入、不在登录时自动启动、不提前置`cloudMigrationConfirmed`。错误和疑似重复必须返回待处理，后续冲突审批/幂等写入/写后读回另立阶段；不能因为本地UI标签显示而断言云端已通。

**2026-12-03 · 云端迁移正式产品门禁**：真实本机鱼缸保存、审批条件及双视口状态已PASS；已登录但本地有数据仍local，必须在正式Repository层解决无损迁移和真实云端写后读回。T4契约规定明确确认、远端预读及冲突处理、稳定幂等、ID映射/关联关系和局部失败不清理本地；先T6精确源码Owner映射与负例PASS，再T0批准单一T4写入窗口。Preview/Production仍不可因本地成功而上线。

**2026-12-03 · 鱼缸存储状态UI已验收，下一项无损云端**：真实Chrome390/1440通过本机状态可见、建缸尺寸保存刷新，云端模式没有实账号证明，绝不宣称数据已同步。下一T4只读必须给出原Repository分流First Divergence及最小安全迁移契约；迁移期间保留本地副本、用户明确触发、远端先读取、版本冲突拒绝覆盖、幂等写入、成功读回才能记`cloudMigrationConfirmed`。之后单独分配源码与真实测试账号窗口。

**2026-12-03 · 鱼缸存储模式不误导用户**：源码实测登录有历史本地记录时仍选local。T5最小修复需在鱼缸信息区显示真实本机/云端/未知状态，不承诺已上传；保存/刷新不重置已有鱼，移动端不遮挡编辑按钮。成功的登录态只说明有session，不允许擅自调用云端迁移。

**2026-12-03 · T4本地真实鱼缸产品闭环 PASS**：手机390 25°C/pH6.5/GH6、红绿灯原住+熊猫鼠黄灯解释不能直接加入、宝莲灯红灯拒绝；桌面1440黄灯已有生物录入必须二次确认才改变保存状态，刷新读回。下一必须定位“已登录但本地已有记录”仍使用local存储的模式选择、数据迁移/权限提示和无损恢复；本阶段只读QA，生产云端无写操作，不能宣称云端成功。

**2026-12-03 P0家庭水族用户真实闭环**：T4需在真实移动/桌面Chrome完成有体积和水质的鱼缸→已有鱼→建议新增→黄灯展示风险及明确确认→红灯不可绕过→本地读回，检查没有自动入缸、不会用未经审核资料显示适合；明确记录未测的生产云端及Safari。图片版权另作发布门禁，不妨碍本地闭环开发。

**2026-12-03 · Geist静态字体许可证包**：原postbuild脚本经精确SHA和Owner Guard安全修改，SIL OFL-1.1原文按上游SHA随完整构建发布包生成，1178件且1095旧媒体SHA一致、原项目dist未动，本地PASS。不代表1090张WebP和2个SVG有许可，不代表本地代码已上线。下一T5`T5-COMMONS7_AND_LOCAL_ORIGINAL_RIGHTS_BATCH_QA_01`只读对7 Commons与两组本地源图批次权利提供可核验记录或明确缺口，再以受保护Preview与Safari单独验证。

**2026-12-03 · 字体许可修复源文件门禁**：T6唯一精确postbuild路径Owner映射已通过1正例/6反例/2邻接反例与原Authority测试；可在下一独立窗口修改一个脚本，追加font license文本可读公开路径并验证源SHA、构建静态文件和主目录dist不变，绝不因此放宽图像版权或生产发布。

**2026-12-03 · 编译收尾脚本写入资格**：必须先运行T6 exact owner-map任务，证明`scripts/prune-vercel-static-assets.mjs`由T6拥有且其他所有Owner/近邻路径仍被拒绝；原脚本SHA`6c30f24db390f31bc73ba705637cc58f97fa416f6ec81d43f84b78bb28caa33c`应保持不变。成功后才能执行已暂停的字体OFL许可证附带工程，不以T0文字任务登记代替实际Owner guard。

**2026-12-03 · T5素材原图路径审计/独立字体许可工程门禁**：60重点鱼中53原图本地可追溯、7条Commons远程来源未确认具体授权；118养护WebP对应59张PNG原图，仍缺逐来源发布权利。T6只修Geist字体文件发布时缺少OFL许可证文本的问题，并以固定版本和精确许可证SHA受控验证。保留原有构建删除未经签核养护素材的功能；不得通过删除全部972物种WebP虚假关闭素材许可。Preview HOLD，Production BLOCKED。

**2026-12-03 · 公共素材发布门禁**：T6已证明1,095个实际媒体资源SHA与本地源文件1:1一致。972物种WebP、118养护WebP、2 SVG的复制存在不等于许可已批，全部保留待确认标识；3 Geist字体上游SIL OFL-1.1可追溯但静态包缺许可声明，不能把字体证据扩展到图片。T5下一只读`T5-FOCUS60_MEDIA_PROVENANCE_AND_SAFE_FALLBACK_QA_01`需要交付60常用鱼的批次源图权利/衍生链和用户看得懂的安全占位方案，严禁为了发布把所有鱼图片移除。前端/混养/鱼缸真实浏览器测试已验部分不等于云端SSO/正式权限/Safari验收。

**2026-12-03 T6发布候选验收：** 最新固定源码62/62 SHA、隔离完整1177文件+Chrome六组+TS/disclosure PASS；孤立管理接口已修。实际授权仍HOLD：81养护图全部未批准但0进入构建，其他1090 WebP与SVG待权利差分；私有审查文稿已做定点扫描而全量来源ID还需复核；SSO配置开启不代表实际用户/管理员登录测过。下一`T6-PUBLIC_ASSET_RIGHTS_CUTLINE_01`仅证据，产出每公开资源精确SHA和许可分类及可隔离安全候选，不允许自动发布。

**2026-12-03 · 家庭养鱼主线本地集成验收**：T5物种身份、已审核资料防假绿，T2两/三鱼黄红判断与防误入缸，T4实际Chrome创建缸/尺寸/目标水温/pH/GH/客观已养sp_0431记录保存刷新PASS、缺缸数据时UI阻断。已验为本地持久化，无云账户数据库回执；未完成黄灯真实Modal点击与Safari。下一T6`T6-FAMILY_PREVIEW_SOURCE_SSO_RIGHTS_READINESS_QA_01`只做精确发布候选、私有来源／版权／SSO真门禁差分，不能虚报本地=生产或默认强制通过素材授权。Preview HOLD、Production BLOCKED。

**2026-12-03 · T4本地鱼缸链路阶段验收**：真实Chrome本地创建、60x30x35尺寸保存、刷新读回、原种sp_0431已有鱼记录一条、刷新仍准确，全PASS；T2实际planned-addition中黄灯未确认拒绝、红灯无条件拒绝，实际用户页面风险确认待验。下一T4`T4-WATER_PARAMS_CAUTION_MODAL_LOCAL_BROWSER_QA_01`只证实温度/pH/GH与底层审核链消费、Modal确认，不写源或云端；之后受保护Preview/真实账号与Safari仍单独门禁。

**2026-12-03 · 真实家庭水族主线集成验收转向T4**：已通过T5图鉴原种/品系真实身份区分和真实两三鱼展示（4图鉴+2混养Chrome、tsc/disclosure/1177文件隔离build）。下一T4`T4-REAL_TANK_SAVE_REFRESH_REVIEWED_PAIR_QA_01`必须报告从创建缸、设置体积水温、水质、添加备选鱼到保存/刷新/恢复的第一处不闭环；已审核字段才可形成肯定性混养条件；任何仅本地/离线测试不得冒充登录后Production保存。项目三源：T1 Field Authority、T2 Domain、T4 Tank repository／UI，严禁新审批或未经允许直接上生产。Preview HOLD、Production BLOCKED。

**2026-12-03 · T0 精确图鉴品系身份选择验收窗口：** T6已证`sp_0155`已审21–25℃/pH5–7.5/≥40L与`sp_0431`已审20–26℃/pH5–7/≥54L没有领域事实矛盾；实际错误是组内模糊匹配`sp_0155`先于完全匹配`sp_0431`。T5必须执行精确名称/学名/ID优先选择，对用户搜索“红绿灯”和“长鳍红绿灯”、手动切换品系各验证精确ID和水质范围；两鱼/三鱼规则、披露、tsc与真实390/1440 Chrome回归不得倒退。T5任务范围仅一个图鉴UI源码和QA，不得修改科学审查/补新论文。Preview HOLD，Production BLOCKED，实际Safari/鱼缸保存另验。

**2026-12-03 · T0物种详情最终用户端LOCAL验收**：受保护SpeciesDetailDialog与实际`Encyclopedia.tsx`图鉴路径均获独立T5单文件QA与SEALED_LOCAL。琥珀灯未审水温/pH必须待核验；红绿灯已审显示审核来源标签；列表不直接从raw温度宣称加热必需；缺最低水体/体长不得编造数值。Chromium/Chrome390和1440真实搜索、选卡及两鱼/三鱼回归、TS/disclosure/五阶段build均PASS；**但Browser运行期审核数值不一致仍BLOCK发布**，下一T6`T6-REVIEWED_DISPLAY_RUNTIME_REVISION_QA_01`仅差异原因证据QA，不能把本地成功当SSO Preview或Production完成。物种源码guard仍uchg，旧UI-action契约失败为先前已存在；实体Safari、版权、真实Role 403/200分别HOLD。

**2026-12-03 · 真实图鉴入口额外P0精准修复**：独立`SpeciesDetailDialog.tsx`已核来源UI修复有单文件SHA/uchg重锁、披露PASS、tscPASS及Chrome两鱼/三鱼PASS。但`Encyclopedia.tsx` selectedGroup Dialog仍直显 raw`fish.waterTemperature/phLevel/tankSize`及22–28、6.5–7.5、30L默认与加热肯定文案，琥珀灯已在Chrome390真实搜索点击复现。下一`T5-ENCYCLOPEDIA_LIVE_ATLAS_REVIEWED_FIT_01`需证真图鉴路径的琥珀灯未审核显示待核验、红绿灯已审水温/pH仍显示正确，卡片加热不再由raw触发，缺已审水体/成鱼尺寸不造数；不能改T1/T2或最终入缸门禁。披露+tsc+真实Chrome390/1440图鉴与两/三鱼回归、保护文件仍uchg、Preview/Production未部署。

**2026-12-03 · T0锁定T5详情局部假阳性修复验收**：原`SpeciesDetailDialog.tsx` SHA `d3a4ea5c…` 有`uchg`，先外部备份+精确源SHA+Owner，再只对原文件临时`nouchg`→版本栅栏编辑→即刻`uchg`。琥珀灯（25°C/pH6.5）无已审范围必须显示信息待核而非`ok`；红绿灯已审核温度/pH不得误降级；缺水温不许0-99默认匹配；加热/水体不应用待审科学原值作肯定性结论；高级折叠加`advanced_data`以使`node scripts/verify-disclosure-contract.mjs`PASS；完整`npm run lint`和Chrome1440/390两/三鱼实际交互PASS。T5不得改Domain和任何审批，生产发布仍HOLD。

**2026-12-03 · T0真实浏览器验收结论**：T2客户端孤儿请求已隔离且runtime fetch0；T6旧HEAD后端与新JS物理包前后端可选科研Inbox路由一致，五阶段build PASS、1177完整静态扫描PASS、来源许可仍独立HOLD；T5实Chrome158桌面1440/移动390：图鉴、混养、鱼缸欢迎页、管理员页可达，2鱼红绿灯+熊猫鼠谨慎、3鱼加宝莲灯不推荐且3组配对，均不自动入缸，无横向溢出及JS异常；但本轮为**本地静态构建、不含真实认证和后端数据**。实体Safari/受保护Preview、真实鱼缸保存刷新、后台角色403/200与未审图片权利不算PASS。下一T5`T5-SPECIES_DETAIL_UCHG_FALLBACK_READONLY_QA_01`只能只读报告详情参数默认值和OS uchg门禁。Preview HOLD／Production BLOCKED。

**2026-12-03 · T0 API源契约验收与UI真浏览器窗口**：T2服务改为本地fail-closed（0 fetch，tsc PASS），T6从固定HEAD+SHA全五阶段build PASS，1177静态文件全部SHA扫描、已知私有来源/说明/Care图零命中，浏览器JS失配研究路由0且旧后端0，95项原后台入口仍在。**仅隔离LOCAL版本对齐PASS**；下一T5`T5-REAL_BROWSER_UX_AFTER_ROUTE_ALIGN_01`只生成一份实际Chrome1440/390网页验收证据，不操作OS uchg、不更改Domain、不伪造Safari或Production结果。真实Safari、实体设备、管理员403/200、其它素材许可独立BLOCKED；Preview HOLD、Production BLOCKED。

**2026-12-03 · T2 API孤儿请求的源码修复：LOCAL PASS。** 新源SHA`8f94dd2f…`，`getFieldReviewInbox`在本地明确拒绝且实际fetch0，旧管理员页catch为待审；95条原接口不改、tsc PASS、科学审批0。下一T6`T6-RESEARCH_INBOX_ROUTE_ALIGNED_ARTIFACT_QA_01`仅两份QA输出，要在真实隔离前端JS与旧HEAD服务器API物理包证明请求完全消失、其他路由未误删、私有资料不泄漏。构建通过也不等于Vercel Preview已部署，真机Safari和其余许可证单独验收。Preview HOLD／Production BLOCKED。

**2026-12-03 · T0明确API版本闭包路径**：T2报告6份HEAD和当前SHA均匹配，前端服务确实调用HEAD后端不存在的`research-field-review`，当前后端版本虽有路由，却依赖未获数据再分发批准的私有文件。原页面已有catch回退状态，故选择最小可逆的T2前端服务隔离，避免为可选审核工具增加发布私有依赖。下一独立T2窗口必须验证：不存在网络请求、95行原审核入口仍保留、前端不把待审信息标记为已批准、tsc PASS；T6随后独立构建物理前后端接口匹配、静态隐私；T5再进行受保护Preview/真实设备体验验收。后台真实403/200及云函数仍NOT_TESTED；Preview HOLD／Production BLOCKED。

**2026-12-03 · 用户三项优先级阶段性验收结果**：(1) T6实际完整HEAD+SHA隔离build与1177文件隐私LOCAL PASS，因前端调用`research-field-review`但HEAD服务器路由缺失而SOURCE CLOSURE FAIL，不准发版；(2) T5黄灯文案分层8/8与tsc PASS，仅presentation，未改变引擎；Safari、SpeciesDetailDialog uchg仍HOLD；(3) T2真实60鱼1770对358初筛绿拆201无missingData和157行为未审，T1前24个初筛候选及两边缘组均无获批正向直接PairRule，真实入缸绿灯许可不得据此批准。下一T2`T2-ADMIN_RESEARCH_ROUTE_SOURCE_CONTRACT_QA_01`限1份原后台路由差分QA；之后T6单独收敛候选，T5真机和T1已审直配继续独立执行。Preview HOLD，Production BLOCKED。证据`evals/AQUA_T0_THREE_PRIORITY_DELIVERY_AND_NEXT_API_ROUTE_QA_20261203.json`。

**2026-12-03 · T0真实家庭鱼201初筛候选接纳：** T2重算源SHA及1770组结果PASS，201组无基础缺项、157组行为未审，直接认可正向PairRule=0，所以**没有新增真实鱼缸入缸绿灯授权**。下一T1`T1-FOCUS60_EXISTING_DIRECT_SOURCE_QA_01`仅验证前24个现有社区鱼候选及2组边界组合的原始合法来源能否用于直接配对，结果必须输出APPROVED/PENDING/NO_DIRECT_EVIDENCE且无自动签核，不得扩野外论文，T2后续单独接收审核。T5黄灯解释8/8＋tsc已PASS，Safari及物种详情uchg仍待验收；源闭包/素材/实际403200独立HOLD。Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_T2_GREEN_ACCEPT_T1_SOURCE_DISPATCH_20261203.json`。

**2026-12-03 · T0 T5与60鱼绿灯基线**：T5精确UI copy-only 8组规则分类与项目TypeScript PASS，红灯/绿灯severity不变，物种详情Mac uchg与真实Safari未解。T2用原真实脚本复算60/1770组合：358初筛compatible中201无缺口，157仍有`behavior_evidence_unreviewed`，当前真实可入缸正向规则审批0；宝莲灯熊猫鼠pH边缘及红绿灯红鼻剪刀GH边缘不得强行绿。下一T2`T2-FOCUS60_REVIEWED_PRELIM_GREEN_QA_01`限一份候选证据，不改科学数据；T1随后只从既有合法来源审核直配配对依据。Preview HOLD/Production BLOCKED，独立服务端路由闭包与Safari/素材仍BLOCK。证据`evals/AQUA_T0_T5_ACCEPT_T2_GREEN_DISPATCH_20261203.json`。

**2026-12-03 · T0发布候选局部验收结论**：T6真实固定HEAD隔离五阶段build PASS、全部1177静态文件SHA/已知私有标记扫描PASS，但正式路由闭包FAIL：前端加载`research-field-review`，HEAD后端不包含新版路由。后端独立T2归属尚未发布接纳，不能自动增补。下一T5`T5-CAUTION_EVIDENCE_VS_RISK_UI_01`只改结果呈现组件及一份验收报告：黄灯中`catalog_temperament_caution`和`screening_science_review_pending`不能直接等同具体已审核配对危险；包含其他实际规则时必须保留风险，红灯硬阻断与绿灯筛选权限不变，分别对两鱼/三鱼返回真实可理解原因。物种详情uchg单独处理。后续T2/T1恢复有证绿灯，不做论文扩大。Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_T6_BUILD_ACCEPT_T5_CAUTION_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T1+T6可选后台本地验收但不授予发布权限**：T1明确论文CC BY4=2/2可佐证、原行版权签核0/2、独立科学批准0；T6 HEAD旧0项与当前1项仅待审的fail-closed、匿名无token 401实际本地PASS，管理员503只在现有源码校验而非真实登录后HTTP测试。决定可选研究审核队列不得硬绑定家庭鱼类用户体验；下一`T6-CLEAN_RELEASE_SOURCE_CLOSURE_ISOLATED_QA-01`只两份QA文件核验Git HEAD与SHA闭包及隔离真实构建，未验证远端或权利仍FAIL/HOLD，严禁将私有研究JSON放入前端。需后续独立验证实际非管理员403/管理员200、实体Safari、其它图片/第三方版权与Host原子租约。Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_OPTIONAL_INBOX_QA_ACCEPT_SOURCE_CLOSURE_DISPATCH_20261203.json`。

**2026-12-03 · T0来源权利与发布隔离验收：** 两篇来源文章本身CC BY4许可证证据充分，但Aqua原导入行2/2仍处待审、独立科学批准0、家庭群游数量不得按实验研究猜测；T1证据本地核对通过。由于相关私有队列为**后台可选待审核能力**，不把它的出版签核自动扩大成Aqua家庭水族主功能上线的通用前置条件；需要T6下一`T6-OPTIONAL_ADMIN_INBOX_FAIL_CLOSED_RELEASE_QA-01`独立证明干净候选里的服务器模块依赖闭合、缺失私有队列会限制后台入口但不误开放公开内容、任何原始JSON不进public。云函数实际读回和403/200尚未测试，Safari及其余素材权利仍未通过；Preview HOLD/Production BLOCKED。证据`evals/AQUA_T0_T1_RIGHTS_ACCEPT_AND_ADMIN_INBOX_OPTIONAL_DISPATCH_20261203.json`。

**2026-12-03 · T0双阶段验收结论：** (1) T2服务端current=1 pending、HEAD=0失配与资源缺失皆fail closed，12类原始元数据不输出，来源/科学不获批准；(2) T6真实esbuild仅内存406输入，私有管理端代码在bundle但队列JSON不是静态输入，Vercel未配置明确includeFiles，云函数文件包含NOT TESTED且不可宣称发布PASS；(3) T1原队列的两个来源license元数据缺失，权利复核未完成。下一仅T1`T1-PRIVATE_QUEUE_SOURCE_RIGHTS_QA-01`产生1份有限权利核对证据，后续验证合法private function输入、后台真实403/200、实体Safari与静态许可。Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_PRIVATE_QUEUE_RUNTIME_ACCEPTANCE_AND_RIGHTS_NEXT_20261203.json`。

**2026-12-03 · T0验收T2私有服务端读取测试：LOCAL PASS（不是线上可用性PASS）**：HEAD旧队列0、工作区待审1、丢失文件、12私有字段隔离、管理员鉴权中间件静态检查均真实PASS；无有效Token则403/200 NOT TESTED。下一唯一T6`T6-PRIVATE_REVIEW_QUEUE_PACKAGING_PROOF_QA-01`仅两份包装证据，必须区分服务端代码被bundle引用、私有原文件实际被Vercel追踪、公共dist中是否泄漏三种不同结论；禁止复制原科研队列以修复打包。T1私有记录许可证及科学尚PENDING，项目仍HOLD。证据`evals/AQUA_T0_T2_RUNTIME_READ_ACCEPT_T6_PACKAGING_DISPATCH_20261203.json`。

**2026-12-03 · T0私有队列精确Owner PASS，T2读取验收登记**：T1唯一业务Owner精确治理生效，其他6角色与5邻近路径和2混合批次拒绝通过；仅允许T2`T2-PRIVATE_REVIEW_QUEUE_SERVER_READ_QA-01`新增一测试脚本及一证据，测试实际HEAD空队列是否fail closed、当前1条是否仅pending、runtime文件缺失是否fail closed，静态路由保护与原队列SHA不变；不得将队列视为可发布或科学许可。随后T6隔离私有打包证据，不能复制原始文件至public/dist。有效403/200、Safari和T1权利仍待验收。证据`evals/AQUA_T0_PRIVATE_QUEUE_T2_RUNTIME_DISPATCH_20261203.json`。

**2026-12-03 · T0私有队列归属与使用权决策（发布许可未授予）**：`evaluation/product/compatibility-research-review-queue.v1.json`明确T1唯一可写来源/待审科研资产，T2只有认证后台的白名单读取使用权，T6仅进行受控打包测试，严禁任意角色自动科学/版权批准。队列HEAD版0条、工作区1条且SHA不同，后台模块仅业务投影并非运行时资源打包证明；两个来源无已核验可再分发许可证、用户研究群大小没有家庭最小饲养数量审批。下一`T6-PRIVATE_REVIEW_QUEUE_EXACT_OWNER_MAP-01`仅变更两治理脚本和一证据，要求T1正例、T0/T2/T3/T4/T5/T6跨Owner负例、相邻路径拒绝和混合batch拒绝PASS，之后分开T2行为与T6私有打包测试。不得公开原JSON、原Reviewer95条、带来源的未经审核材料；Preview与Production保持BLOCKED。证据`evals/AQUA_T0_PRIVATE_QUEUE_OWNER_RIGHTS_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T2审核队列只读QA LOCAL_PASS**：固定SHA的源码+队列未修改，真实投影1/1通过，28/28篡改输入被拒绝，注入私有字段剔除、缺失manifest关闭均PASS；`adminRouter.use(requireAuth,requireAdmin)`源码存在，非管理员403与管理员200**不能由静态证据冒充实测**。同时HEAD审核队列0条、当前工作区1条，HEAD队列投影实际抛`RESEARCH_REVIEW_MANIFEST_UNSAFE`，构建PASS不能替代部署后的可用性。下一`T6-ADMIN_INBOX_RUNTIME_INPUT_CLOSURE_QA-01`精确只能写两份差分证据，需证明SHA与服务端资源归属，不能自动发布待审数据；公开文件及素材许可证另验。Preview HOLD／Production BLOCKED。证据`evals/AQUA_T0_T2_ACCEPTANCE_RUNTIME_CLOSURE_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T6精确归属修复，并为T2登记仅QA窗口**：`apps/api/src/compatibility-field-review-inbox.ts`被精确识别为T2 Owner，7角色既有回归与13项正反范围测试PASS，来源SHA `368128a23478d1…`未变。新窗口`T2-ADMIN_INBOX_READONLY_SOURCE_QA-01`只能创建`scripts/test-aqua-m2-admin-review-inbox-readonly.ts`和`evals/AQUA_T2_ADMIN_INBOX_READONLY_SOURCE_QA_20261203.json`，对单条只读待审核task的真实文件读取、禁止promotion/Authority/PairRule、字段剔除、来源SHA和内部ID不泄漏、身份和来源篡改等负例形成可复现测试。禁止修改原业务模块或审核队列；成功仅意味着T2本地只读投影安全，不授予科学审核或发布权限。尚未获得真实非管理员403／管理员200、实体Safari、素材授权、封闭源版本。Preview HOLD / Production BLOCKED。证据`evals/AQUA_T0_T2_INBOX_SOURCE_QA_REGISTRATION_20261203.json`。

**2026-12-03 · T0物理静态隐私局部验收与Owner映射范围**：T6最终1177文件全扫描私有17 ID/71长说明/未准Care图0命中，原62源码完整build FAIL；诊断补`apps/api/src/compatibility-field-review-inbox.ts` SHA `368128a23478d1037071a281cebc5b08a0e06fd7a5059362b2408d629a802756`之后完整build与tsc PASS，但非正式发布许可。T0指派此文件业务Owner=T2，登记唯一T6`T6-ADMIN_INBOX_EXACT_OWNER_MAP-01`只改两个指定治理校验脚本与`evals/AQUA_T6_ADMIN_INBOX_OWNER_MAP_QA_20261203.json`，要求精确T2正例、非T2负例、相邻API路径阻断并保持已封存7角色Owner回归。管理员实际403/200、实体Safari、其他静态资产版权及正式闭包尚NOT TESTED/HOLD；磁盘0.338 GiB低于2GiB，不准额外大型构建。证据`evals/AQUA_T0_API_INBOX_OWNER_REGISTRATION_20261203.json`。

**2026-12-03 · T0对T6已封存两份证据执行独立验收：LOCAL_SHA_AUDIT_PASS（不是发布PASS）**：两份证据SHA `8258960ccd03d863…`、`3e326b8d169834dc…`；实际62/62源码SHA匹配，旧37中的28匹配/9过期，另25项不在旧37；客户端API transport纠正分类，服务端路由与原95 JSON继续私有。只登记T6 `T6-PHYSICAL-DIST-PRIVACY-AUTH-QA-01` 独立窗口，项目内只准写`evals/AQUA_T6_PHYSICAL_DIST_PRIVACY_AUTH_QA_20261203.json`、`evals/release-candidates/aqua-t6-isolated-dist-qa-manifest-20261203.json`。通过条件：隔离候选依赖闭包与源SHA完整；真实物理dist的JS/HTML/CSS/所有public资源不含私有draft ID/说明/原95 JSON；81项未批准Care图片实际缺席；管理员无Token 401、合法非管理员Token 403、合法管理员Token 200，缺合法身份即NOT_TESTED；磁盘安全与无源码越权。实体Safari、SVG/public及第三方许可签核留给独立窗口，Preview与Production均未获批准。证据`evals/AQUA_T0_T6_SHA_ACCEPTANCE_AND_RELEASE_QA_DISPATCH_20261203.json`。

**2026-12-03 · T0 发布准备拆分与T6精确证据任务登记，非发布许可**：以最新HEAD `500e60f9…` 为唯一锚，旧37包28 SHA匹配、9过期，另25个变动前端路径，62项仅审计超集。T6 `T6-RELEASE-CANDIDATE-EXACT-SHA-01` 严格只写 `evals/AQUA_T6_RELEASE_CANDIDATE_EXACT_SHA_20261203.json`、`evals/release-candidates/aqua-t6-release-candidate-exact-sha-20261203.json`，必须给出全路径SHA、tracked/untracked和client/server-only分类、与旧37差分、私有Reviewer原数据隔离、权益资源排除说明，并列明PASS/FAIL/NOT TESTED；不能直接纳入62文件或声称发布候选PASS。现有Vite内存隐私负例PASS，但实际物理dist公开资源扫描、非管理员403／管理员200、实体Safari、图片/SVG及依赖商用权利均NOT TESTED／HOLD，Preview与Production不得发布。T0证据 `evals/AQUA_T0_RELEASE_GATE_SPLIT_AND_T6_REGISTRATION_20261203.json`。

**2026-12-03 · T0 关闭管理员审核资料静态泄漏专项并形成正式交接**：T6精确Owner映射、T2已鉴权管理员95项只读API（两文件）、T5管理员单页异步消费（三个独立写入窗口）均 `SEALED_LOCAL`；T6独立QA `SEALED_LOCAL`，真实Vite生产模式 `write:false` 编译出71个JS chunk，原始Reviewer全15条draft记录对应的17项来源ID、71条内部审核说明在编译输出皆0命中，原 `catalogFieldReviews.ts` 与95项原JSON模块均未进入浏览器，原95审核数据 SHA `66a5c447…` 不变。原科学审批、新PairRule及Production数据库均零写。**当前没有活动T1–T6源码写入窗口**，仅由T0按Authority另行注册；可发布版本仍须完整clean-HEAD SHA候选、实际dist静态素材复制与权利守卫、真实有效管理员200/非管理员403及实体iPhone Safari验证。旧release37有9个SHA过期、另25个前端变动路径，62文件只是审计候选而非合法发布包；目前81张Care图全部不可发布（76待审＋5阻断），公开资产/SVG权利及依赖许可证独立签核未完成。证据 `evals/AQUA_T6_ADMIN_FIELD_REVIEW_FULL_PRIVACY_QA_20261203.json`、`evals/release-candidates/aqua-t6-admin-review-safe-client-manifest-20261203.json`。Preview HOLD／Production BLOCKED；Host层硬互斥仍未实现。

**2026-12-03 · T0 在T5独立SEALED_LOCAL后登记T6全面隐私与发布前QA窗口。** Authority `5cdf6d22bb790b5b58e372c2339057976f739119a5091b5cb1c3d546b9f7fefd`、HEAD `500e60f9…`，T6 Owner已映射、T2鉴权只读API两文件和T5单页面均分开封存；95项原Reviewer JSON SHA `66a5c447…`未改，T5内存3327模块bundle的17个draft source ID和71条长审核说明皆0命中。T6任务 `T6-ADMIN_FIELD_REVIEW_FULL_PRIVACY_QA_01` 仅可创建自己的QA证据和版本manifest，源码零写入。需核对全部17ID、源文件可达性、API auth/缓存、已核验SHA、旧37覆盖差分与构建资源，审计图片/SVG/外部许可证；**必须**有真正Vite发布JS/HTML/资源全扫描与真实Safari、独立权利签核才能进入受保护Preview，不能从esbuild内存结果推断正式上线。Mac剩约1.2GiB，低于已设2GiB安全门槛禁止挤占磁盘；Production独立阻断。

**2026-12-03 · T5 管理员95项审核静态JSON已改为鉴权异步读取，本地隐私负例PASS**。唯一修改 `src/pages/CompatibilityAdmin.tsx` SHA `0f996bdd32b6070eda6ad9909d40e0582ba6b47c6b3e088b6df018d20626d32e`，使用T2已封存 `getM2FieldReviewBatch()`，仅管理员API返回原95行；前端增加 loading、失败提示、重新加载、无数据不伪装已审，保留六类筛选（Focus60/历史20/全部95/无记录61/unknown25/草案9）、已审核/未就绪统计和引用展示。`npm run check:api`、`npm run lint`、旧95行证据和20项重点筛选用例、T5精确写入范围/git diff check PASS。**esbuild write:false 全前端内存3327模块扫描**：原始 `src/data/generated/aqua-m2-95-field-review-batch-20261128.json` 和 `catalogFieldReviews.ts` 都不可达，原Reviewer的15条draft记录/17个唯一来源ID **0命中**，71条长度≥32的原内部conflictNotes **0命中**。该结果仅证明受测内存bundle，不是生产Vite全资源负例。旧 `scripts/test-aqua-m2-focus60-review-admin-20261130.ts` 文件不存在，未执行，也尚未获得带真实管理员会话的页面请求/实体Safari测试；不应冒充交互PASS。T2服务器批次需独立合法使用权/真实401/403和受保护Preview联调，使用权及素材签核尚未通过，磁盘剩约1.1GiB，Production/Preview HOLD。下一T0单独登记T6发布负例QA，禁止对现有DIRTY主工作区直接发布。

**2026-12-03 · T0 在T2已封存95项鉴权只读端点后登记T5单页消费者独立窗口。** Authority 基线 `c4a9939cec84afce901511d992e937f659aea0d05cfa716dffbcce4e5a42dcfc`、HEAD `500e60f9…`，T2服务端 `GET /admin/compatibility/field-review-batch-95` 在现有`requireAuth+requireAdmin`下，只读返回原95行、61/25/9摘要，源JSON未改，TS及欠缺登录401测试PASS。下一唯一可写 `T5-ADMIN_FIELD_REVIEW_ASYNC_CONSUMER_01` 精确 `src/pages/CompatibilityAdmin.tsx`，必须删除 `src/data/generated/aqua-m2-95-field-review-batch-20261128.json` 的静态导入，改 `compatibilityAdminService.getM2FieldReviewBatch()` 异步鉴权查询，加入加载/错误/重试和缺失时阻断展示，保留原95项筛选、审阅来源状态、只读功能与对用户不自动晋级。T5封存后T6才可重扫全部17项草案私有来源ID、原JSON是否不在浏览器入口、真实Vite、资源许可和Safari。磁盘余量不足2GiB，不得强制大型构建；Preview/Production仍禁止发布。

**2026-12-03 · T2 管理员95项只读鉴权数据接口已本地实现并通过验收。** 仅 `apps/api/src/routes/admin-compatibility.ts` 与 `src/services/admin/compatibility-admin.service.ts` 两文件变更，利用已存在 `adminRouter.use(requireAuth,requireAdmin)` 下的 `GET /admin/compatibility/field-review-batch-95` 返回原 `aqua-m2-95-field-review-batch-20261128.json` 的完整95行和原summary；设置 `Cache-Control:private,no-store`、`Vary:Authorization`，不新增审批或写库接口。原JSON SHA `66a5c447…`不变，61项无审核、25项审核未知、9项草案不升级，批准科学字段/正向PairRule新增0。`npm run check:api`、`npm run lint`、T2精确范围、git diff check、真实Express鉴权中缺失令牌401/缺失管理员请求401、该路径只注册GET等本地PASS；尚未凭有效非管理员Token执行真实403集成回归，不能声称远端鉴权部署已验收。**T5管理员页面目前仍静态导入95项JSON，整个浏览器10/17私有ID依然泄漏**。T2独立封存后由T0登记T5仅 `src/pages/CompatibilityAdmin.tsx`，保留原95行条件筛选和来源提示并增加载入／错误／重新加载状态。后续T6全17项负例、真实Vite/图片许可、Safari验收，Preview仍HOLD。

**2026-12-03 · T0 在T6精确Owner映射 SEALED_LOCAL 后登记T2独立管理员95项只读数据通道。** 最新基线 `c25e34585423f81d1094703686b5e39f2d3573739c32c9e49ee545a4fcec572a`，原数据文件SHA `66a5c447…` 完全保留。唯一T2业务写入 `apps/api/src/routes/admin-compatibility.ts`（原SHA `8604357d…`）和 `src/services/admin/compatibility-admin.service.ts`（原SHA `9fe5071c…`），新增已有 `requireAuth+requireAdmin` 管理路由下的只读95项批次，并在现有apiRequest服务加入取数接口；不得导出为公开JS/静态资源，不得提供新的批准、上传或写库接口。T2自测必须验证95行、来源及摘要保持原样，管理员路由未授权请求拒绝（403/401）、无审核结果晋级；T2封存后由T0另登记T5仅 `src/pages/CompatibilityAdmin.tsx` 移除静态JSON并在管理员页面异步加载。T6后续17项全量隐私扫描、真实Vite及权利/Safari门禁均待验收；Mac仅约1.2GiB不启动大型构建。

**2026-12-03 · T0 依据已封存 T6 QA 为管理员审核批次泄漏登记唯一治理映射窗口。** 最新 Authority 基线 `d30b21767584c4a79914f5a5cabb465424ba33a9889f10f2db0f6ff8564c53d4`，HEAD `500e60f9…`；T6 全17私有来源ID扫描发现10个ID沿 `src/main.tsx→src/App.tsx→src/pages/CompatibilityAdmin.tsx→src/data/generated/aqua-m2-95-field-review-batch-20261128.json` 进入客户端下载。`src/pages/CompatibilityAdmin.tsx` 已归 T5；原数据 JSON 必须保留审核证据，**不得转移为新批准来源或继续静态打包**。T0 只授权 `T6-ADMIN_FIELD_REVIEW_EXACT_OWNER_MAP_01` 修改 `scripts/aqua-authority-preflight.mjs`、`scripts/test-documentation-authority.mjs` 精确映射 `apps/api/src/routes/admin-compatibility.ts` 与 `src/services/admin/compatibility-admin.service.ts`→T2、验证跨Owner及近邻拒绝；此后由T0分别登记 T2 两文件只读鉴权 API 窗口、T5 单页面异步读取窗口、T6 17来源ID全量负例+Vite/rights/Safari QA。现有 `/admin/compatibility` 由 `requireAuth + requireAdmin` 保护，客户端静态资源不受该保护。Mac可用约1.2GiB，真实构建须安全HOLD，Preview/Production不可发布。

**2026-12-03 · T6 独立发布候选QA第一轮收敛为“已修复公共混养Reviewer链、管理员审核静态批次仍泄漏”**：已完成低磁盘 `src/main.tsx` esbuild write=false 全前端元图3328模块，`catalogFieldReviews.ts` 原私有聚合不再可达、此前3条draft ID及rightsVerified=false为0命中，T1/T2源码回归PASS。但本轮扩大扫描原Reviewer全部**15条draft记录/17个不同来源ID**，发现**10个不同待审source ID仍在浏览器JS**，70+条较长内部conflictNotes原文未被检出；来源全部精确归因 `src/pages/CompatibilityAdmin.tsx` **静态import** `src/data/generated/aqua-m2-95-field-review-batch-20261128.json`（95项、98KB），导入路径 `src/main.tsx→src/App.tsx→CompatibilityAdmin.tsx→JSON`。即使 `/admin/compatibility` 需要登录，JS chunk本身可被下载，不能依赖React权限保护机密原数据。已核对现有 `apps/api/src/routes/admin.ts` 对 `/admin/compatibility` 挂载前通过 `requireAuth + requireAdmin`，可复用既有授权为95项审核快照加只读服务端端点；现有 `getFieldReviewInbox` 仅sp_0458，不等于95项，不能直接替代。安全修复须维护原95项摘要/筛选/只读审查，不引入第二Reviewer：T0先为目前Owner UNASSIGNED的 `apps/api/src/routes/admin-compatibility.ts` 和 `src/services/admin/compatibility-admin.service.ts` 注册精确归属（建议T2），然后T2用现有admin-auth API承接只读批次并在客户端服务提供请求，T2封存后由已有Owner T5只改 `src/pages/CompatibilityAdmin.tsx` 删静态JSON导入、改鉴权异步加载和失败状态；`src/data/generated/...json` 保留只作为**服务端**源，不推入公开JS。T6必须重做**全17个draft来源ID**与internal notes在所有实际Vite chunks的负例，加上API 401/403正反测试、管理员95项页面恢复、来源许可/静态素材/Safari。原37包9SHA过期、浏览器静态可达源码差分26个不在旧包，共63文件仅审计候选，不是发布白名单。Mac仅约1.1–1.3GiB低于2GiB最小安全构建余量，隔离Vite真实构建已**安全HOLD**，不能用in-memory PASS冒充正式dist。证据 `evals/AQUA_T6_CLIENT_DRAFT_FULL_RELEASE_QA_20261203.json` 与 `evals/release-candidates/aqua-t6-reviewed-client-preview-manifest-20261203.json`。无代码及远端发布写入，Production不变、Preview HOLD。

**2026-12-03 · T0 在T1/T2分别SEALED_LOCAL后，登记T6独立真实发布QA（不是发布许可）**。原 HEAD `500e60f9…`、Authority 基线 `ae3a0821…`，T1公开审核投影与4消费者、T2适养与风险保护2文件共8项已完成一致性回归；内存esbuild 3,328模块扫描原始 `catalogFieldReviews.ts` 不可达、3个已发现待审ID和`rightsVerified=false`不存在。T6唯一下一任务 `T6-CLIENT-DRAFT-FULL-RELEASE-QA-01`：只允许生成 `evals/AQUA_T6_CLIENT_DRAFT_FULL_RELEASE_QA_20261203.json` 与 `evals/release-candidates/aqua-t6-reviewed-client-preview-manifest-20261203.json` 两个本地证据文件；先只读核对SHA、clean-HEAD与旧37归档差分、真实 Vite build 准备和磁盘余量，在隔离可恢复且不危及Mac空间条件下执行；扫描**全部最终JS、HTML和静态资源**及待审来源字符串，图片原发布守卫仍须fail-closed，独立取得公共资产/SVG与外部资料使用权依据、移动Safari验证。未签核不能作为Preview release PASS。T6未取得部署许可，不改T1/T2、Reviewer、科学规则或Git主分支。资源不足需HOLD并输出明确阻断；Preview、Production仍未发布。

**2026-12-03 · T2 最后两个浏览器原Reviewer消费者已安全迁移并通过本地验收**：在T0独立登记后仅修改 `src/lib/speciesFitEngine.ts` SHA `031cfb5b…` 与 `src/services/compatibility/compatibility-authority-guard.ts` SHA `aeb30aa0…`。使用T1已审公开投影读取水体类型、最低容量/缸长、已审核领地及捕食证据，不再运行时导入 `catalogFieldReviews.ts`，不改GH审批、PairRule或加鱼授权。修改前后**45个适养场景、6组两鱼／三鱼双层结果完全一致**；API/前端TypeScript、species-fit、multi-water、8组真实混养、Domain权限/三鱼聚合、field-authority、Owner负例及精确范围PASS。`src/main.tsx` **不落盘esbuild全入口334?→3328模块** 元图证明原Reviewer直接父节点从2降至0，私有Reviewer原模块不可达，3条先前draft source ID和rightsVerified=false在内存JS未发现；这是重大隐私闭环证据，**不能等同正式Vite生产build或全体第三方来源法律许可验收**。完整dist、Care图0已授权守卫、public资产/SVG、所有JS否定扫描、真实Safari、受保护Preview尚未进行；受磁盘约1.3GiB约束不得盲目创建大型worktree。证据 `evals/AQUA_T2_CLIENT_DRAFT_FIT_GUARD_CLOSURE_P0_20261203.json`。下一T0登记T6单独发布候选QA窗口，T6需获取真实全站Vite构建以及权利签核才可受保护Preview，Production独立阻断。

**2026-12-03 · T0 按原Authority在T1封存后登记 T2 两文件唯一写入窗口**：已核实最新基线 `520b6ce12970ea1d28140adf09f7316484ce65112c0468c3354a21ddbbbd6b9f`、HEAD `500e60f9…`；T1已审公开投影6文件SHA及测试证据见 `evals/AQUA_T1_CLIENT_DRAFT_REVIEWED_PROVENANCE_CLOSURE_P0_20261203.json`，四个T1消费者已关闭原始Reviewer直接导入。剩余 T2两个浏览器可达原始依赖为 `src/lib/speciesFitEngine.ts` SHA `791d0813…`（只为水体/空间源使用 `applyApprovedCatalogFieldReviews`）与 `src/services/compatibility/compatibility-authority-guard.ts` SHA `7be5855e…`（只为已审行为风险使用原 getApprovedCatalogFieldReviews）。T2仅允许两文件读取T1新投影 `getPublicApprovedCatalogFieldReviews`，准确保留原Reviewer字段事实、confidence、出典ID和已审unknown阻断；明确保留四档基础判断与正式stocking/addPolicy不变。测试需对至少真实两鱼、三鱼、海淡水/缸容量/体长、绝对风险硬阻断、原Owner negative以及全部JS私有source ID否定检查。源码与模型/正式库不并行写；**本阶段仅登记、不代表T2代码已经修改**。Preview与Production继续HOLD，磁盘约1.3GiB，优先内存扫描，不做扩大临时构建。

**2026-12-03 · T1 浏览器审核草案隔离已完成六文件本地验收（待原Authority封存）**：T1精准修改 `src/data/catalogReviewedPublicProjection.ts`、`src/data/catalogReviewedPublicProjection.generated.ts`、`src/data/compatibilityEvidence.ts`、`src/data/catalogCanonicalIdentity.ts`、`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`、`src/modules/knowledge/speciesBeginnerSummary.ts`；从原Reviewer **1,089条supported＋286条有效reviewed_unknown** 保留全部值和引用，新增有效 `reviewedAt` 1,375条、置信度high637／medium453／unknown285，以及按原审核继承规则生成的46条直接/继承枚举（不发布raw conflictNotes），GH正式批准0。`npm run check:api`、`npm run lint`、Species Knowledge投影与品系回归、图鉴摘要486目录项、身份桥接、8组两鱼三鱼Domain回归均PASS；先前保存的10个典型物种在身份／知识／混养证据／初学者展示四处100%不变；独立T1公开投影浏览器内存打包不含3条已知draft来源ID、内部rights说明/原始URL。全前端 `src/main.tsx` 依赖图共3342模块，原6个 raw Reviewer 浏览器直接入口降低为仅T2两个 `speciesFitEngine.ts`、`compatibility-authority-guard.ts`；它们仍让全站内存JS包含3条draft来源ID和rightsVerified=false，**不能视为整站隐私PASS、也没有授权Preview**。无新增Reviewer、科学字段/PairRule或数据库改动；磁盘剩约1.3GiB，本阶段避免全量构建。证据 `evals/AQUA_T1_CLIENT_DRAFT_REVIEWED_PROVENANCE_CLOSURE_P0_20261203.json`；下一由T0独立登记T2两个文件，T2封存后T6再执行完整隔离构建、全部JS扫描及素材与使用权核验。

**2026-12-03 · T6 `T6-CLIENT-DRAFT-EXACT-OWNER-MAP-01` 已真实写入、正反权限验收及原Authority封存完成**：唯一修改源码 `scripts/aqua-authority-preflight.mjs` SHA256 `d7b68222c45925c84cf54fcd9f3205f9d74bc717a6485f29912059a9fa289dde`，`scripts/test-documentation-authority.mjs` SHA256 `3dad0a0a3f6edc557e5979365ae6b3363b7275c36edc320696bfdc9d779ba572`；Owner仅显式登记 `src/lib/speciesFitEngine.ts`→T2 与 `src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`、`src/modules/knowledge/speciesBeginnerSummary.ts`→T1，不扩展整个 `src/lib/` 或 `src/modules/knowledge/`。原七角色与既有负例 PASS；新增 **3 正向、18 跨Owner拒绝、6 相邻路径未授权、2 混合批次拒绝** PASS；双脚本 `node --check` PASS、`git diff --check` PASS、T6两文件 `--check-task-scope PASS`、`--seal SEALED_LOCAL`、`--preflight PASS`，T6封存后基线 `33af396ab556a98cee0aad805a1fe56b81ffd7bf4e6852521d85b724a138f7ec`。T0随后只做原Authority交接并登记下一唯一写入窗口 `T1-CLIENT-DRAFT-REVIEWED-PROVENANCE-CLOSURE-P0-01`：仅已批准公开投影两个文件＋`src/data/compatibilityEvidence.ts`＋`src/data/catalogCanonicalIdentity.ts`＋`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`＋`src/modules/knowledge/speciesBeginnerSummary.ts` 共六文件，T1精确路径预检查 PASS。先对照原Reviewer的1,089条supported、286条valid unknown和审核元数据，独立保留 reviewedAt、confidence、明确继承/直接证据标记；不得将conflictNotes原始文本或未经审核来源带到前端，不得引入未批准GH、改变身份/继承保护。T2业务窗口需T1完成并封存后单独登记；当前6个客户可达原Reviewer父入口、原三条draft来源ID及rights警告未完成负例扫描，不能宣布隐私门禁关闭；独立素材/SVG/来源权利及Safari验收仍未通过。**T6仅治理映射已完成，不是Host原子硬锁，不是已发布**。证据 `evals/AQUA_T6_CLIENT_DRAFT_EXACT_OWNER_MAP_20261203.json`。

**2026-12-03 · T0-CLIENT-DRAFT-INDIRECT-CLOSURE-READ-01 已完成，发现6条真实浏览器原始Reviewer直接依赖（比原交接4条多2条）**。在唯一正式主目录基于 HEAD `500e60f9…`、Authority基线 `daeec94a…` 已只读核验 `AGENTS.md`、`.ai/CROSS_SESSION_START.md`、Authority及6个源码，并用 esbuild `write:false` 在内存中追踪实际 `src/main.tsx`：3342个输入模块，公开JS模拟产物含3个未审来源ID和 `rightsVerified=false`；这是CSS等外部化的依赖/否定检测，**不是**正式Vite完整发布验收。原 `catalogFieldReviews.ts` 的**6个直接浏览器引用父节点**为 T1 已归属 `src/data/compatibilityEvidence.ts` (SHA `65bf2a02…`)、`src/data/catalogCanonicalIdentity.ts` (SHA `c6bf4c00…`)，T2 已归属 `src/services/compatibility/compatibility-authority-guard.ts` (SHA `7be5855e…`)，以及**Owner校验返回UNASSIGNED**的 `src/lib/speciesFitEngine.ts` (SHA `791d0813…`)、`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts` (SHA `2e1235c5…`)、`src/modules/knowledge/speciesBeginnerSummary.ts` (SHA `8bccf8ef…`)。T0建议显式归属：speciesFitEngine→T2；两个Knowledge目录字段投影/初学者事实模块→T1（只读已审核家庭饲养事实，不是T3正式RAG生成与T5视觉展示）；不可把整个 src/lib/ 或 src/modules/knowledge/ 泛化授权。`speciesKnowledgeCatalogFieldProjection.ts` 同时读取已审reviewedAt/confidence及conflictNotes中经审核的继承信号，现有T1静态安全快照仅保留字段值及citationIds，**必须先由T1在审核快照追加无私有原文的已验证继承枚举、置信度和审核时间**，保持身份、原种继承、低置信度限制和科学审批一致，不能直接替换import。可追溯步骤：A）T6唯一治理映射窗口仅 `scripts/aqua-authority-preflight.mjs`＋`scripts/test-documentation-authority.mjs`，需3项精确正负Owner断言且不得改变硬锁/来源签核；B）T1独立窗口6文件：公开投影2+ `compatibilityEvidence.ts`、`catalogCanonicalIdentity.ts`、Knowledge投影+初学者摘要，按Source SHA不变、1,089 approved/286 qualified unknown、17 draft source ID排除、品系/继承/审核溯源语义回归；C）T2独立窗口 `speciesFitEngine.ts`＋`compatibility-authority-guard.ts`，保留两层screening、风险红黄灰、添加许可和实际两鱼／三鱼结果；D）T6按全前端、全部JS否定扫描、图片/SVG/第三方许可、Safari与受保护Preview单独验收。所有窗口必须顺序开闭、每次独立 `--check-task-scope → --seal → --preflight`；当前**只完成T0只读核验及最小治理窗口登记，未改6个业务源码，未做完整Vite或远端发布**。缺口报告 `evals/AQUA_T0_CLIENT_DRAFT_INDIRECT_CLOSURE_READ_20261203.json`。

**2026-12-03 · T2 三个正式消费者已按原Authority精确写入，域回归PASS，但整链路隐私仍HOLD**：`src/lib/tankCompatibilityEngine.ts` SHA `3b662fc5…`、`src/services/compatibility/compatibility-species-overview.service.ts` SHA `c09a4387…`、`src/services/compatibility/compatibility-field-coverage.service.ts` SHA `803a4f44…`。三个模块的直接 `catalogFieldReviews`/`catalogReviewSourceCandidates` import 均移除、消费T1静态核验投影（1,089 supported +286 valid unknown）；保留19物种边界、已审unknown与身份规则，无法从独立已审注册表解析的来源不伪造为Reviewed引用。修改前的19鱼fields/overview及8组两鱼三鱼 `screening`/`stocking`/addPolicy逐项 **100%相同**；`npm run check:api`、`npm run lint`、8真实用户组合、Domain边界/服务权限、multispecies/symmetry、core-field 486×8、field-authority onboarding PASS。**未关闭事项**：整个T2 engine隔离esbuild浏览器bundle仍包含3个待审source ID和 `rightsVerified=false`，依赖元图显示四个直接原Reviewer输入父模块 `src/lib/speciesFitEngine.ts`、`src/data/compatibilityEvidence.ts`、`src/data/catalogCanonicalIdentity.ts`、`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`；不属于本轮三个精确源码，只能后续由T0分配相应Owner处理。原有测试断言还有失败：`test-aqua-reviewed-gh-compatibility-20261121.ts` 基础compatible不等于入缸许可；`test-aqua-m2-home-reviewed-gh-authority-20261202.ts` 数值快照预期与当前1–2/2–15不一致；`test-compatibility-runtime-provenance.ts` 要求正向compatibility_clear>0；`test-compatibility-evidence-coverage.ts` 期待caution实际not_recommended；`test-compatibility-knowledge-coverage.ts` 存在43项未解释的研究缺口，且旧脚本副作用修改了三份已登记Dirty报告。该三份报告**已从Aqua-Recovery受控快照按Authority原SHA全部精确恢复**，分别为 `d5c1b6cf…`、`5ee684cd…`、`c199477e…`，此后 `--check-task-scope PASS`，未删减或覆写其它任务的成果；这些失败不靠降低科学阈值修复。T1两个源码SHA保持不变，未改Reviewer/PairRule/数据库、未推Git或部署。磁盘约1.5GiB，不再启动大型构建；Preview HOLD、Production BLOCKED。证据 `evals/AQUA_T2_CLIENT_REVIEWED_PROJECTION_CONSUMERS_P0_20261203.json`。下一项 T0 只读梳理上述四父模块及跨Owner的精确发布/权利收敛，再单一写入与T6全站安全验证。

**2026-12-03 · T0 已在 T1 SEALED_LOCAL／preflight PASS 后独立登记 T2 第一批安全消费者写入**：最新 T1 源码 `src/data/catalogReviewedPublicProjection.ts` SHA `cddc8bef…` 与 `src/data/catalogReviewedPublicProjection.generated.ts` SHA `b2f39c11…` 已完成1,089 approved +286 valid reviewed_unknown、17个draft来源ID排除、单模块browser bundle9项泄漏负例PASS；不能据此认为全站已经修复。当前 T2 任务 `T2-CLIENT-REVIEWED-PROJECTION-CONSUMERS-P0-01` 仅能修改三个精确归属文件：① `src/lib/tankCompatibilityEngine.ts`（现SHA `55d62d84…`），② `src/services/compatibility/compatibility-species-overview.service.ts`（现SHA `b3a77712…`），③ `src/services/compatibility/compatibility-field-coverage.service.ts`（现SHA `f2a52e1b…`）；原科学 Reviewer/SourceCandidates、T1投影、其他T2辅助研究文件及跨Owner知识模块只读。先在隔离静态依赖图定位这三处的原 `catalogFieldReviews.ts` 与 `catalogReviewSourceCandidates.ts` 引用，将正式显示/判断消费改为已审核的安全投影，未审核来源不可进入运行时正向 PairRule/文案/入缸许可；审批来源ID必须真实可回读，缺乏公开归属时 fail-closed、不得制作假citation。通过域规则、实际两鱼三鱼、GH不必填/unknown覆盖、来源稳定及原权威决策回归后，再由T0调度剩余其它Owner的原模块直引入分批审查，T6完整clean-HEAD构建与全部browser JS负例才能解除Preview隐私阻断。**当前仅完成T0登记，没有修改T2业务源码、没有构建最新全站Preview，也没有批准第三方来源/图片权利。** 证据 `evals/AQUA_T2_CLIENT_REVIEWED_PROJECTION_REGISTRATION_20261203.json`。

**2026-12-03 · T1 独立前端安全审核投影已本地完成并通过定点验收**：`T1-CLIENT-REVIEWED-PUBLIC-PROJECTION-P0-01` 仅新增两个文件：`src/data/catalogReviewedPublicProjection.ts` SHA256 `cddc8bef850dfb3ba1f8ab0cae521450433d6c57b1c552166c1d48e9d3a30a9e` 和 `src/data/catalogReviewedPublicProjection.generated.ts` SHA256 `b2f39c1159a6ce20844d1fdf5155f7e813830a9a193eefd59934b245d29e0e7f`。使用原Reviewer 1,447条（1,432 reviewed／15 draft）的**原有** 来源verified、value-valid、usageScope及status规则离线生成紧凑快照：**1,089 条 supported＋286 条真正核验有效 reviewed_unknown，涉及168个有合格记录物种、356个已核验来源ID**；49个无效reviewed_unknown继续排除；17个draft来源ID全部排除。按照原始审核顺序，171个物种ID逐条 `deepEqual`，1,291个字段最新状态对照一致；GH 仅2条待审草案，批准GH=0，reviewed_unknown GH=0，保持水质硬度可选且不放宽。静态快照无原始来源网址、版权/权利备注、conflictNotes、Reviewer草案与未核验source IDs；投影本身只有生成文件这个 runtime import，生成文件仅有type-only import，不从原 `catalogFieldReviews`、Batches、`catalogReviewSourceCandidates` 引入原始数据。原项目 `npm run check:api`、`npm run lint`、`test-catalog-review-contract.ts`、`test-catalog-review-batches.ts`、`test-species-knowledge-catalog-field-projection.ts` PASS，隔离esbuild **只打包这一个新公开投影**（79,588 bytes，SHA `b1223b767284d92df7d51c36c0b931fa0184976461cfeacda14a959dcb9e3ea7`）9个泄漏负例PASS；isolated bundle与临时快照均已删除。本轮不修改原Reviewer、科学审批、Field Authority、T2引擎、GH来源或生产数据库。**完整App仍会通过旧T2等消费者引入原始Reviewer草案，不能宣称全站隐私已修复，亦未做新Preview/Production发布。** 现有科学来源独立商业使用权及原图片/内嵌SVG签核仍PENDING。证据 `evals/AQUA_T1_CLIENT_REVIEWED_PUBLIC_PROJECTION_P0_20261203.json`。下一仅由T0登记T2独立窗口后，T2对 `src/lib/tankCompatibilityEngine.ts` 与 `src/services/compatibility/` 的旧数据引用实施保守只读投影消费，来源引用不许编造；之后T6完整隔离build和全部JS负例扫描。

**2026-12-03 · T1-CLIENT-DRAFT-REVIEW-BOUNDARY-READ-01 已完成只读定位，T0登记 T1 单写入修复窗口**。根因是原 `src/data/catalogFieldReviews.ts` 一边聚合源审核记录（1447行：1432 reviewed，15 draft），一边直接提供前端 `getApprovedCatalogFieldReviews` / `getApprovedCatalogGhReview` 等函数；其静态 import 直接连接11个待审草案批次，客户端引用会把原始 source ID、网址和 `conflictNotes` 一并打入JS。`src/data/catalogReviewSourceCandidates.ts` 也包含待审来源 URL，混养引擎还直接引用。当前 GH 审核记录只有2个 draft、0 approved GH、0 reviewed GH unknown；但鱼类目录中存在1089条经原Reviewer/验证来源过滤可消费的其他正式正向字段记录，**不能删除整个审核模块或把草案标成reviewed**。静态审计显示 `src`/`apps`/`packages` 共22个真实运行时 import、涉及18个文件；不止物种概览，`tankCompatibilityEngine.ts`、字段覆盖、知识简介等模块仍引用原聚合。T6隔离构建已在 `assets/index-CYHqqiCz.js` 证实3个draft来源ID与权利文字泄漏（而四档结果领域逻辑未因此自动批准草案），故属于发布隐私/权利阻断。T1下一唯一源码写入任务 `T1-CLIENT-REVIEWED-PUBLIC-PROJECTION-P0-01`：只准新增 `src/data/catalogReviewedPublicProjection.ts`、`src/data/catalogReviewedPublicProjection.generated.ts`，基于原Reviewer实际已审、已核验来源、科学领域/身份门禁形成**独立的前端安全发布投影**，不引入原草案模块/候选网址/内部conflictNotes；保留已审 supported、reviewed_unknown、原顺序覆盖与citation有效性，GH 0项不能伪造。测试须与原 Field Authority 对照、验证不被draft影响，生成 SHA 与负例证据，严禁新Reviewer/科学签核。完成并封存T1后，T0再单独登记 `T2-CLIENT-REVIEWED-PROJECTION-CONSUMERS-P0-01`，按明确Owner路径检查 `src/lib/tankCompatibilityEngine.ts`、`src/services/compatibility/compatibility-species-overview.service.ts`、`src/services/compatibility/compatibility-field-coverage.service.ts` 等使用方与跨Owner知识页面，不可仅删除单个import即宣称无泄漏。最终T6重建clean-HEAD、对所有JS做原三来源ID/网址/内部说明否定扫描＋真实两/三鱼、GH安全、图片守卫及原资产权利验收；签核前Preview HOLD、Production BLOCKED。证据 `evals/AQUA_T1_CLIENT_DRAFT_REVIEW_BOUNDARY_READ_20261203.json`。

**2026-12-03 · T6 clean-HEAD 双层混养候选 QA 已执行，构建PASS／隐私门禁FAIL／受保护Preview HOLD**。T0正式登记后，在原仓库外单个可销毁临时目录用 `git archive HEAD 500e60f9…`＋旧37 SHA `2c3662f0…`＋18个精确当前源SHA覆层重建，QA覆盖53个不重复文件。对上一轮32项额外可达依赖逐项裁定：**16项仅纳入本地QA、15项保留Git HEAD、1项未在HEAD基线且排除**；旧37中的7处现行SHA不一致，QA只有2处升到当前源码、5处仍保留原37版本。首版类型失败发现新版T5需 `local-app-state.ts` 备选保存与 `compatibility-species-overview.service.ts` 的环境备注；后者又实际依赖 `catalogFieldReviews.ts` 公开GH选择器，静态导入11份未签核的审核草案。补齐真实依赖后，隔离 `npm run build:business-api` PASS、`npm run lint` PASS、`npm run build:web` PASS（71 JS、dist约235MB），四组真实两鱼／三鱼及红灯入缸限制PASS。图片构建守卫PASS（81张未签核Care图，发布0张），但浏览器 `assets/index-CYHqqiCz.js` **实际包含三条未审来源ID、部分来源网址及rightsVerified=false冲突说明**，属于 `PRIVATE_DRAFT_BUNDLE_LEAK`，必须判为发布硬阻断；不能用“draft不进入运行时科学判定”代替“draft未进入浏览器代码”。原public图片许可、SVG归属及全部外部资料授权仍PENDING。全量`npm run build`因隐私硬阻断与磁盘不足未继续，不声明全构建PASS。唯一QA临时目录已精确安全销毁，`node_modules` 原目录保留；项目正式源码、HEAD、Production未变，本地剩约4GiB。完整精确QA构建配方与18覆盖SHA见 `evals/release-candidates/aqua-t6-two-stage-clean-head-qa-20261203.manifest.json`（**NOT RELEASE CANDIDATE**），证据 `evals/AQUA_T6_TWO_STAGE_CLEAN_HEAD_CANDIDATE_QA_20261203.json`。下一由T0先交T1只读梳理审核草案客户端隔离，再与T2分配审过GH读取接口，不增新Reviewer、不放行草案；回到T6重构隔离候选、安全扫描和合法权利签核全部PASS后才单独登记受保护Preview，Production独立审批。

**2026-12-03 · T0 正式登记 `T6-TWO-STAGE-CLEAN-HEAD-CANDIDATE-QA-01`**。以正式HEAD `500e60f9…` 加SHA锁定候选覆盖，在原仓库外单次临时目录进行 clean-HEAD build QA，不新建Git worktree/Authority，不改原业务源码。T6仅准写上述两个验收/manifest；37文件旧发布包7 SHA过期、App新增静态可达32文件必须分组，隔离构建验证最小覆盖与必要依赖、TypeScript、bundle未经审核的数据/图片不泄漏、81张Care插图签核0且fail-closed。合法素材、SVG归属和旧公共资产仍需独立核验，不能用编译PASS代替权利签核。当前磁盘仅约4.8GiB；控制构建临时文件，超限HOLD，不得删除原worktree/其他任务文件。明确禁止GitHub push、Preview/Production部署和科学审核授权。下一步T6先做最小候选隔离测试、逐项证据裁决，再按原Authority封存；Preview另开窗口。

**2026-12-03 · T6 双层混养受保护 Preview 版本／权利审计已完成，发布 HOLD**：原 Authority `--preflight PASS`，HEAD `500e60f9…`；旧32包SHA `e3272f47…` 与37包SHA `2c3662f0…` 均真实匹配归档，但37文件中 **7个现行SHA不同**，新T2 `compatibility-two-stage.service.ts` 不在归档、T5组件现行SHA `fcf5df5e…` 也不等于旧包。对 TypeScript 转译后静态 import 可达模块只读追踪：App 508模块、63处对 HEAD 有差异，其中**32项不在旧37**、7项旧37已过期；T2服务自身15项不在旧37、T5组件17项不在旧37（包括审核草案、存储/文案等）。旧37＋当前32构成69项**仅供审计比对**的源码指纹，不是可发布白名单、更未完成 CSS/静态素材/Vite构建证明。权利：81张Care插图0正式批准、原图像守卫fail-closed，先前exact32独立总体权利签核PENDING；新增可达草案含TankmateChecker CC BY声称但rightsVerified=false及AquariumHQ CC0原页HTTP429，不能视为已审核或默认商用批准；需隔离构建查是否泄露待审记录、核对旧public素材与SVG归属。Vercel最近READY Preview建于11/30（与12/03最新改动不符）。**本轮不登记Preview发布范围、不创建release包、不构建、不推送或部署。** 交接证据 `evals/AQUA_T6_TWO_STAGE_PREVIEW_EXACT_SCOPE_RIGHTS_READ_20261203.json` 含7项过期SHA与32项静态可达差分的逐文件现行SHA及临时指纹；下一项T0仅可分配T6隔离clean-HEAD候选与许可收敛验证，真正精确发布PASS后再单独登记受保护Preview，不动Production。

**2026-12-03｜T5-COMPATIBILITY-TWO-STAGE-SAFARI-PREVIEW-READ-01 真实 Safari 验收：本地两鱼 PASS，远端 Preview HOLD。** macOS Safari 18.3 原生 WebDriver 隔离会话，正式Aqua本地源 `http://127.0.0.1:3135/encyclopedia?mode=compatibility` 版本 `d7c5cb9ecfd4`。1280px双列、390px缩窗单列，无水平溢出；黑裙鱼＋樱桃灯基础caution、当前缸caution/confirm，已审追鳍/数量风险可见且 `canAddNow=false`；阿卡西短鲷＋月光鼠基础compatible，但实际缸insufficient_data、`canAddNow=false`，清楚分开用户可补pH/生命周期与Aqua待审核直接正向PairRule。真实Safari原生点击「保存备选」成功，隔离browser `compatibilityDrafts` 保存2鱼数量/未知阶段，刷新后证据读回与hydration后选择恢复，真实鱼缸生物数0。390px为macOS Safari缩窗**不是实体iPhone**，未做像素截图主观验收；第三组Safari实际自动化：首轮数据含非鱼类sp_0001被正常排除，重试WebDriver HTTP500，标记 NOT VERIFIED，不能伪称三鱼Safari通过（现有T2 Domain三鱼回归PASS）。已知单独问题 `T5-TANK-SWITCH-URL-READ-01` 仍待关闭；局部GH术语还需简化。**远端Vercel `aquaguide` 最新可见READY预览为2026-11-30部署、非当前12/03双层源码；旧exact32/release37候选未收录新的T2服务，T5组件SHA也不同；素材/使用权独立签核待完成，因此本次受保护Preview发布HOLD，未commit/push/deploy，Production不变。** 最后 Authority 本轮前 `--preflight PASS`，源码SHA T5 `fcf5df5ee9cfdd5ee73110c21e8e43f6186663b0e46b52f8b2746eabe30a137b`、T2 `f540ea83462dfadb9c19356bd72a3bec41677523f4ad6f2932cb5c2f90393ac5`，测试0生产/科学/模型调用，Safari会话全部关闭，Mac剩约6.9GiB。证据 `evals/AQUA_T5_TWO_STAGE_SAFARI_PREVIEW_READ_20261203.json`。下一项T6只读形成当前两层结果精确可重建发布包与来源许可清单；T0独立登记Preview许可后再按批次部署。

**2026-12-03 · T5-COMPATIBILITY-TWO-STAGE-CONSUMER-P0-01 本地页面接入 PASS；Safari/Preview待验收**：已在原唯一工作区修改 `src/components/CompatibilityRiskCalculator.tsx`（SHA `fcf5df5ee9cfdd5ee73110c21e8e43f6186663b0e46b52f8b2746eabe30a137b`），消费 T2 `evaluateCompatibilityTwoStages`，在原混养主结果卡内增加移动单列/桌面双列的①物种基础相容性（仅初筛，显示已审核/待审核风险）②当前鱼缸入缸判断（真实Domain结论、用户可补pH/温度/尺寸/阶段、Aqua待审PairRule和科学证据）。同批选鱼、数量、现有记录阶段、真实鱼缸及Reviewer revision重算；未选缸显式“尚未评估”，基础绿灯不得触发加鱼。**原 `resultAddPolicy`、`handlePrimaryResultAction`、`performAddToAquarium`、`onAddToAquarium`、保存备选、生命阶段未持久化阻断均保持原样**，没有新增操作按钮，也没有改Domain/PairRule/科学来源。API/前端TypeScript、8组两鱼三鱼、用户结论、308目录选择回归、只读组件接线与原权限路径断言、T5精确scope、git diff --check全PASS。**未做真实Safari触控/截图、受保护Preview、Production和正式设备保存刷新读回**；旧T2绿黄灰预期差异与物种详情GH锁仍单独待审。磁盘最近约6GiB空余，启动Safari须防临时文件暴涨。0模型调用、0 DB/科学/生产写入。证据 `evals/AQUA_T5_TWO_STAGE_CONSUMER_P0_20261203.json`。下一项 `T5-COMPATIBILITY-TWO-STAGE-SAFARI-PREVIEW-READ-01` 只读真实页面校对，后续T0独立安排受保护Preview，Production继续BLOCKED。

**2026-12-03 · T0登记唯一T5双层结果消费任务 `T5-COMPATIBILITY-TWO-STAGE-CONSUMER-P0-01`**：只读审计确定 `src/components/CompatibilityRiskCalculator.tsx` 通过 `calculateRisk`→`result.level`/`getCompatibilityPresentation` 组织单一四档主结论，现有零散 `missingPlan` 没有并列展示 T2 的 `screening`/`stocking`。主结果区 `compatibility-simple-result` 可在同一卡内使用手机单列/桌面双列显示双层结论及依据，底部区分用户可填pH/水温/尺寸/阶段与系统待审 PairRule、身份/科学证据；未选真实鱼缸时明确'尚未评估'。仅修改 T5 一个已批准组件，`useMemo`调用现有 `evaluateCompatibilityTwoStages`，继承当前同批选鱼数量、阶段、实际鱼缸及Reviewer版本，无GH必填。当前 `resultAddPolicy`/`handlePrimaryResultAction`/`performAddToAquarium`/实际保存回调独立受Domain控制，本轮完全不改，初筛绿灯不得授权加鱼。0新按钮，0科学/Domain/数据库写入；后续TypeScript、内联源码断言、真实两鱼三鱼与原入缸Domain测试，避免耗盘浏览器。`scripts/`不是T5映射目录，不新建测试脚本。证据 `evals/AQUA_T5_TWO_STAGE_CONSUMER_P0_20261203.json`。

**2026-12-03 · T2 双层混养结果契约本地 PASS，页面仍待接入**：新增 `src/services/compatibility/compatibility-two-stage.service.ts`（SHA `f540ea83462dfadb9c19356bd72a3bec41677523f4ad6f2932cb5c2f90393ac5`），对相同两鱼／三鱼分别执行原 Domain 的 `species_only` 与真实 tank `planned_addition`，返回基础初筛与真实入缸两层 typed 契约；仅真实 tank 可读取原 `getCompatibilityDecision().addPolicy` 并发出许可，基础绿灯不授权。当前黑裙鱼＋樱桃灯：初筛谨慎（已审追鳍风险），模拟真实缸资料不足（用户可补实测pH/生命阶段；系统待审直接正向PairRule）。三鱼三对关系保留；红灯真实tank仍 block；阿卡西短鲷＋月光鼠基础绿灯但入缸灰灯且 `canAddNow=false`；无缸亦永不授权；普通GH缺失非必填。定点6组、另外8组绿灯验证、TS、Domain/service authority、8组真实两鱼/三鱼、multispecies/symmetry、用户结论、actions与T2精确scope PASS。既有旧用例仍FAIL：`test-compatibility-engine-usable.ts` 宝莲灯＋熊猫鼠已审pH只边界相接故caution非预期compatible；`test-compatibility-pair-evidence-ceilings.ts` 预期gray现caution；`test-compatibility-v4-user-readability.ts` R-COMP-01 预期compatible现tank灰灯；`test-compatibility-presentation.ts` 已有未知文本断言。未动Domain/PairRule/科学审核，不伪造绿灯或源证。**T5页面尚未消费新契约；Safari/Preview/Production均未验收。**Mac可用磁盘约2GiB，已停止扩大构建/测试；不自动清理其他项目。0模型、0 DB与Production写。证据 `evals/AQUA_T2_TWO_STAGE_RESULT_CONTRACT_20261203.json`。下一项T5只读定位双层输出接入点，后续T0登记唯一T5写入。

**2026-12-03 · T0登记 T2 双层混养结果契约 P0**：上一轮真实 R-COMP-01 黑裙鱼sp_0010＋樱桃灯sp_0012，在species_only=谨慎混养（真实已审追鳍警告），在带120×50×50cm、温度25但pH/个体生命阶段未登记的tank=资料不足（缺直接正向PairRule、pH、生命周期）。并非GH缺失造成。产品需将“物种基础习性/条件初筛”与“当前鱼缸实际入缸授权”作为两个并存且不互相覆盖的结果；基础初筛的绿灯不能视为执行许可，真实红灯/黄灯及缺字段原门禁不可降低。T2仅在owned `src/services/compatibility/`新增 typed 纯服务入口，实际调用同一T2真实 Domain `evaluateCompatibilityDecision` 两次（tank:null及传入tank），输出两层各自原状态/证据/用户提示和tank的真实 `getCompatibilityDecision(...planned_addition).addPolicy`，把用户可补实测pH/空间/生命阶段与系统待审PairRule等缺口分开，不能伪造已审正向配对、自动补GH/默认pH或将无缸物种初筛当作入缸许可。T2新增文件需先精确scope确认；测试采用只读内联Node真实两鱼/三鱼，涵盖黄、红、灰、绿/正向拦截、无缸情况和 GH Optional，API/前端类型检查、原领域回归。契约完成后交T5独立写入窗口消费，当前不发布Preview/Production。证据 `evals/AQUA_T2_TWO_STAGE_RESULT_CONTRACT_20261203.json`。

**2026-12-03 · T5 GH 可读性和数据真实性四页面修复已完成，完整统一仍待验收**：在 Aqua 原工作区只修改 `src/pages/Aquarium.tsx`、`src/components/aquarium/WaterQualityTrendDialog.tsx`、`src/components/CompatibilityRiskCalculator.tsx`、`src/components/aquarium/modals/DiagnosisWizardDialog.tsx` 四个 T5 UI 文件：GH改为「水的软硬程度（GH）」并解释钙镁矿物质和选填规则，移除GH占位推荐数值6、粗糙的普适软硬水/“中性适宜”标签，混养结果说明基础初筛GH非必填、实际入缸仍按原已审安全门禁核查；诊断页无实测pH/GH不再伪显示6.8/6和“适宜”。不改原GH实测存储/类型/计算器四档逻辑/科学Reviewer。`npm run check:api`、`npm run lint`、四文件只读内联断言、`test-compatibility-user-conclusion.ts`、`test-compatibility-user-path-scope.ts`及原T5精确scope PASS。阻断：`src/components/SpeciesDetailDialog.tsx` 有macOS `uchg`不可变标记，事务失败已回滚，此文件保持原字面GH；计划新建 `scripts/test-aqua-t5-gh-clarity-20261203.ts` 被 T5 owner scope 拒绝，未创建，内联只读断言替代。旧 `test-compatibility-v4-user-readability.ts` 中 R-COMP-01 预期compatible但实际insufficient_data；`test-compatibility-presentation.ts`存在raw unknown文案断言FAIL，未改T2 Domain也未为旧测试放宽安全规则，属于后续只读核查，不列为本轮全量PASS。未做真实Safari/受保护Preview/Production，未付费模型或修改数据库。证据 `evals/AQUA_T5_GH_READABILITY_AND_OPTIONALITY_20261203.json`。下一项T2只读检视条件过严是否来自资料缺口、正向PairRule/生命阶段或单纯文案，并保持正式入缸高风险门禁。

**2026-12-03 · T0登记 T5 家庭用户水质术语/输入可选性 P0**：正式代码证实 `missing_hardness` 不单独阻断普通混养初筛，GH仅在特定已审/敏感组合有意义；但鱼缸/趋势图/物种详情仍展示 `GH/dGH` 未解释，混养提示把GH和水温pH空间数量生命阶段一起列为必须核对，容易错误理解为必填；`DiagnosisWizardDialog` 在未录入时以 `pH 6.8/GH 6` 伪默认并显示'适宜'，有事实表示风险。首轮只由T5执行精确六文件 UI 修复：统一通俗名称 `水的软硬程度（GH）`、保留数值和单位并解释钙镁矿物质、明确普通用户不测 GH 仍可做基础初筛，硬度敏感物种/已审核范围冲突时再建议补测；把基础初筛与真实入缸安全核验文案分层；对未测pH/GH显式'未记录'，不能显示虚拟数值或默认'适宜'，不改变原值/事件/判定输出。禁修改T2混养Domain、RAG与科学审查/官方字段；本轮只做桌面和移动同一React UI的定点测试+TypeScript，Safari/受保护Preview单独验收。后续T0分配T2只读核对'资料不足'的关键性和频次，优先把系统证据缺口与用户补充项分开，不降低合法入缸门禁。证据 `evals/AQUA_T5_GH_READABILITY_AND_OPTIONALITY_20261203.json`。

**2026-12-03 · T3-RAG-CARE-OPERATION-ADMISSION-P0-01 本地定点 PASS；整体RAG及Production仍 BLOCKED。** `aquarium-qa-care-grounded-rail.ts` 现在要求逐条操作的当前SHA、真实Reviewer签核、原文段落定位、来源一致性、action与索引审核状态均有效，才允许把该动作以KB形式输出；不再把旧 `direct_answer/executable` 或整篇指南版本一致误当操作审批。正式API `answerAquariumQuestion` 对尚未签核的五专题 Care18/09/19/21/10 均输出相关、安全的观察/排查首步，`answerMode:null`、`qualityGate:review`、零来源/grounding，保留 `open_care` 导航但不授予转缸、滤材清洗、用药及固定换水等执行许可。隔离测试对单条Care18临时合规签核，仅接纳准确原文与真实来源；过期签名/缺原文定位被拒，内存审核记录完全回滚（生产真实签核数仍0）。5/5当前问法、本地真实Express SSE、独立Reviewer正反例、SSE、25条基础RAG、TypeScript、其他观察/繁殖/设备与旧evidence_answer回退测试通过；本轮0次付费模型请求、0科学/Production写入。旧测试仍FAIL并保留：`test-care-grounded-rail-boundaries.ts`要求Care18 draft直接KB；`test-aquarium-qa-user-answer.ts`要求Care19 draft直接KB；`test-aquarium-qa-formal-outage-source-gate-20261203.ts`要求Care19初步安全回答 `qualityGate:fail`（新契约改为review且无KB）；此前物种资料不足的旧文案断言亦FAIL。未扩大至 `composeSourceBoundCareObservations` 和 `composeRoutineCurrentGuideFirstAnswer` 两条独立的Care快路径，不能宣称所有Care已修；前端风险标记、百炼403配额、正式Writer+Reviewer四域28秒及Safari/受保护Preview/Production仍待验收。证据 `evals/AQUA_T3_CARE_OPERATION_ADMISSION_P0_20261203.json`。下一项T3只读审计其余Care快路径，T0另登记唯一写入。

**2026-12-03 · T0 登记 `T3-RAG-CARE-OPERATION-ADMISSION-P0-01` 唯一源码任务**：只读实证：Care18、09、21、10 当前 `careGuideVersionManifest.reviewStatus=unverified`，对应 Care 操作 `reviewStatus=draft`，`careActionReviewRegistry` 无真实Reviewer签核/段落定位；但正式 `answerAquariumQuestion` 返回 `kb_answer`、`qualityGate` 缺失、可见来源0、grounding含pending单元，并下发部分执行步骤。根因 `retrieval.index.ts` 将未审动作设为 `direct_answer/executable`（仅区分治疗阈值/剂量是否需要特别审核），`aquarium-qa-care-grounded-rail.ts` 只验SHA和执行标志，不验真实action Reviewer；`reviewedCareCitationsForUnit` 则另行严格校验，所以答案权限与引用权限分裂。Care19旧rail要求原文必须含“禁止用自来水直接冲洗生化陶瓷环”，当前现行指南是“不要用未经除氯的自来水强冲承担生物过滤的滤材...”，旧测试与当前SHA不一致，不能通过恢复过时文案提高权限。仅允许T3修改现有快速回答rail、正式answer-service及新增离线/Express SSE精准测试，复用原 `careActionReviewRegistry/getCareActionEvidence/hasCareReviewPassageLocators`；逐动作批准才能以该动作原文作为KB可执行建议，未签核操作不能自动 `kb_answer`。持续追咬、浮头、滤材、换水、白点须保留相关、保守、有用的初步观察与风险提示，但明确 `answerMode:null`、`qualityGate:review|fail`、不可伪造出处、不得给未经审核的转缸/加药/清洗等步骤；必要导航 `open_care` 仅链接不授权。预期会改变旧断言，逐项记入证据，不改原科学审批系统，不为了测试强行批准。当前存储仅约3.0GiB，禁增大工作树或大型构建。证据 `evals/AQUA_T3_CARE_OPERATION_ADMISSION_P0_20261203.json`。

**2026-12-03 · T3-RAG-EVIDENCE-OUTAGE-P0-01 本地定点修复 PASS，Production 仍 BLOCKED**：正式 `answerAquariumQuestion` 模型失败后的 `evidence_answer` 不再将上游错标 `direct/supports` 的外部摘录通过 `fallbackDraft` 作为独立审核事实发布；现在 `answerMode:null`、`qualityGate:fail`、空来源与 grounding，并提供无科学授权的谨慎首步。已审核物种／繁殖专项、保守夜间观察和正常成功 Writer 路径保持独立。`scripts/test-aquarium-qa-evidence-outage-gate-20261203.ts`：水草与水质两组跨域错配2/2阻断、相关外部资料但 Writer 失败亦不假冒已审、夜间正常模型生成原引用保留、原 Care 安全首答及真实本地 Express SSE 全 PASS，0 付费模型调用；原KB故障回退、独立 Reviewer 负例、25项RAG契约、SSE、繁殖专项等 PASS；API/前端 TypeScript 和 Authority 精确文件范围 PASS。**旧失败断言不得隐瞒**：HLLE 外部证据模型失败旧测试要求 `evidence_answer` 和引用，已与安全降级新契约冲突；旧外部不确定性测试在“不能肯定完全正常”的否定措辞触发此前的危险输出门禁；外部量化忠实度回归要求固定“不建议连续照明24小时”文字，实际已有安全不同表达；Care19未签核指南KB预期及物种资料不足文案旧回归仍待独立裁决，不为让旧断言变绿而提升科学／操作权限。Care18/19 指南未签核但 Care18 仍可返回KB安全操作，V2 `citation_only` 合成 ID，百炼 `403 insufficient_quota` 及真实四领域28s验证仍为独立阻断。无科学、生产DB、Preview/Production写入。详见 `evals/AQUA_T3_EVIDENCE_OUTAGE_P0_20261203.json`。下一项由T0只读核查 Care 审核权限与安全答复契约，然后精确分配唯一写入。

**2026-12-03 · T0 登记唯一 T3-RAG-EVIDENCE-OUTAGE-P0-01**：原T3只读审计复现，水草新叶缺铁问题若上游外部候选误标 `direct/supports` 却实际给出鱼类夜间休息内容，Writer 被隔离故障注入后，正式 `answerAquariumQuestion` 的 `evidence_answer` 通用 `fallbackDraft` 会直接复述错配外部内容，保留 external grounding 与外部引用，且 `qualityGate` 缺失。只允许 T3 修改正式回答服务及新增一份真实 Express SSE 负向回归，限 Writer 失败后的外部事实接纳：无独立直接结论审核时 `answerMode:null`、`qualityGate:fail`、无未审核引用/grounding，给实际能执行的非诊断首步；保留源边界清晰的已审物种/繁殖特殊安全分支，避免破坏模型成功后的正式引用链路，不为特定题目硬编码正确答案。用两个跨域错配、一个外部直接来源但 Writer 失败的负向、一个旧安全首答正向、实际 SSE、TypeScript/Authority 回归验收；同时记录已知旧 Care18/19 Reviewer 权限缺口，不借本任务扩权。0 付费模型调用、0 科学/数据库/Production 修改。证据 `evals/AQUA_T3_EVIDENCE_OUTAGE_P0_20261203.json`。

**2026-12-03 · T3 正式 API Writer 故障回退 P0 定点验收 PASS，Production 继续 BLOCKED**：模型 403/未完成生成时，原通用 `kb_answer` 回退会把同一浑浊水质问句误检到的 `care_09`/`care_33`/`care_34` 等 `reviewStatus=pending` 内容拼成“鱼浮头、母鱼临产、脊柱弯曲”，且无 qualityGate。现于 `apps/api/src/aquarium-qa-answer-service.ts` 的通用 KB Writer catch 中 fail-closed：当没有现有独立可用的来源固定 Guide／物种／日常／繁殖首答时，返回 `answerMode:null`、`qualityGate:fail`、空 sources/grounding 和保守首步核查建议；不再引用相似待审资料。若检索前两条为同一高匹配 Care 专题，可保留“查看养护指南”的**导航**，但不能升级为已审核知识或操作许可。新增 `scripts/test-aquarium-qa-formal-outage-source-gate-20261203.ts` 覆盖原浑水错误问句、未经特制的同义问法、Care19 待审专题仅导航、已存在 Care18 安全首答、真实 Express SSE qualityGate 失败及0外网模型请求，全部 PASS。之前 T3 两组显性危险 Writer 拦截与隐性主张接纳负向测试、25项 RAG 契约、SSE、6项现行指南首答、温度数值保护、过滤断电与供氧、5项观察回退、繁殖专项等定点回归 PASS；API/前端 TypeScript PASS，原Authority精确范围 PASS。**未通过的旧测试需单独裁决**：`test-aquarium-qa-user-answer.ts` 现在首先因要求未签核 Care19 返回 `kb_answer` 而 FAIL（此前另有“生化陶瓷环/陶瓷环”文案期望）；`test-aquarium-qa-species-intent-fallback.ts` 的“没有拿到足够可靠的资料”不匹配旧文字正则也 FAIL，尚未归因于本任务。不能取消审核以迎合旧断言。仅修已复现的通用KB故障分支，不宣称 evidence_answer 等其他故障回退全修复。外部百炼首选 `403 insufficient_quota`（另外两备用模型HTTP403，未独立核实错误代码）、真实成功 Writer+Reviewer 28秒性能、Safari、受保护Preview、Production仍是阻断。0次本次付费模型调用；0科学/Production写入；证据 `evals/AQUA_T3_FORMAL_OUTAGE_SOURCE_GATE_P0_20261203.json`。下一项T0只读核对其他回退分支与旧验收契约，再单独处理外部模型额度与真实端到端验收。

**2026-12-03 · T0 唯一 T3 正式 API 模型故障回退 P0 写入登记**：真实正式 Express SSE 中，家庭淡水缸浑浊问题首选与两备用百炼模型全部 HTTP 403（首选单独确认为 `insufficient_quota`），3.49s 返回 `kb_answer` 却包含浮头、母鱼临产、脊柱弯曲，0可见来源、无qualityGate。对同一问题注入生成失败可确定复现：检索Top3 `care_09`/`care_33`/`care_34` 均 `reviewStatus=pending`，原 `fallbackDraft` 把无关 Care 文字当作答复，`completeMissingCareAnswerDimensions` 补句；未走 Writer 独立审核。T3-RAG-FORMAL-OUTAGE-SOURCE-GATE-P0-01 独占写入仅 `apps/api/src/aquarium-qa-answer-service.ts` 与新 `scripts/test-aquarium-qa-formal-outage-source-gate-20261203.ts`；优先解决已复现的未审核/无关资料拼接及误标 `kb_answer`。模型失败且无可直接采用的已审Care/物种/常规首答时，必须返回相关、保守且可操作的基础核查建议，附明确 `qualityGate:fail`，`answerMode:null`，不携带不相关来源或grounding；继续保留已有已审源支撑的安全指南、物种、常规、繁殖专用回退；不硬编码单一题目，不修改科学审批、模型配置或付费调用。验收水质真实故障复现、同义未见题、正常已审分支、正式SSE、类型与原安全回归，精确范围且原Authority封存。新证据 `evals/AQUA_T3_FORMAL_OUTAGE_SOURCE_GATE_P0_20261203.json`。正式四领域成功模型+Reviewer/28秒、外部额度、移动Safari、Preview与Production另验收。

**2026-12-02 · T3-RAG-INDEPENDENT-CLAIM-ADMISSION-01 本地定点验收PASS，正式模型效果仍BLOCKED**：正式 `answerAquariumQuestion` 已接入原V2独立引文核验适配层：只从同轮已审核 `direct_answer` 来源构建候选，Reviewer逐主张核验后还需同源连续原文引用校验；最终只保留经验证原文，不用来源相关性给模型推断升级，真实原文也不自动批准加药、加鱼或设备操作。缺来源、来源 `citation_only`／待审、Reviewer伪造引用/误判、失效/超时均安全降级；Reviewer预算最多7秒，总Express截止28秒。隔离真实服务+Express SSE：原隐性无证据结论2/2阻断，已审原文正向保留，来源/操作权限与延迟负例PASS；旧显性危险2/2＋变体2/2＋谨慎回复2/2回归PASS；25项基础RAG、SSE、常规指南6例、温度数值、V2引用、11项追问及API/前端TypeScript均PASS。**限制**：测试使用受控Reviewer回执而非实际付费模型；四领域真实首答、实际外部证据接纳率、28秒全链路、成本与用户体验未验收；缺乏合格来源时回复可能安全但信息量不足。`test-aquarium-qa-user-answer.ts` 原有“生化陶瓷环/陶瓷环”文字断言仍FAIL，Care03旧HTTP断言待单独处理。原Reviewer→Field Authority不变，0科学/生产写入，远程Preview/Safari/Production未发布。证据 `evals/AQUA_T3_INDEPENDENT_CLAIM_ADMISSION_20261202.json`；下一项T3只读核对正式API真实首答阶段耗时及正向质量，再由T0登记后续唯一写入。

**2026-12-02 · T0 唯一 T3-RAG-INDEPENDENT-CLAIM-ADMISSION-01 已登记**：正式 `answerAquariumQuestion` 仍可把温和但无直接证据的“水绿=硝化成熟”“尾鳍异常更像细菌感染”输出为 `kb_answer`；新注入负例2/2复现。原V2 `checkAquaV2CitedDraft` 仅审核带逐句引用的稿；无引用则模型Reviewer调用0、用户稿不变；`reviewAquaV2FinalClaimScope`只读，返回changesToUserAnswer=0。T3唯一写入范围：原 `apps/api/src/aquarium-qa-answer-service.ts`，新T3适配器 `apps/api/src/aquarium-qa-final-claim-admission.ts`，新回归 `scripts/test-aquarium-qa-independent-review-admission.ts`；复用旧V2严格引文与证据模块，不编辑旧源码、不另建Field Authority。先映射每条模型主张与同轮已审真实来源，再由独立Reviewer核验原文、数字、条件和因果；未审核／超时／拒绝时只保留低风险可证实内容，禁止未经许可的加药、加鱼和设备操作；区分用户原话、来源事实、模型推断。Reviewer必须受Express28秒总预算约束，不能在超时后继续付费调用。验收：两组新隐性错误2/2阻断、原T3负例不回归、合法来源支持的正向结果与真实现有安全提醒保留、无来源及伪来源/Reviewer错判不升级、SSE/类型/原Authority PASS。实际付费模型与Safari、受保护Preview、Production另验收，不强制调用。证据`evals/AQUA_T3_INDEPENDENT_CLAIM_ADMISSION_20261202.json`。

**2026-12-02 · T3 正式 RAG 定点失败关闭已完成（本地验收，通用 Reviewer 未验收）**：仅改 `apps/api/src/aquarium-qa-answer-service.ts` 并新增 `scripts/test-aquarium-qa-claim-gate-p0-20261202.ts`，对未审核 Writer 的无依据绝对判断、放弃必要核查和擅自加药／加鱼等实际操作在最终答复前 fail-closed。原两组负例 2/2 阻断、变体 2/2 阻断、谨慎表达 2/2 保留；真实本地 Express SSE 输出 `answerMode:null`＋`qualityGate:fail`，无错误原文和无关来源。API/前端 TypeScript、SSE、25题基本契约、6个已审指南场景、温度数字保护、11条追问等关键回归 PASS。**限制**：它是规则化临时屏障，不是对所有主张的独立语义 Reviewer；正式真实模型首答四领域28秒性能、Safari/受保护 Preview/Production均未验收；`test-aquarium-qa-user-answer.ts` 仍有“生化陶瓷环”vs“陶瓷环”的旧文本断言 FAIL，Care03 旧HTTP期待也待独立调整，不能声称完整回归 PASS。来源、Field Authority、混养Domain、鱼缸库存和Production数据库零更改；未发起付费模型请求。证据 `evals/AQUA_T3_RAG_CLAIM_GATE_P0_20261202.json`。下一步 T3 只读核对正式独立逐主张Reviewer契约和正式API阶段耗时，T0另分配唯一后续任务。

**2026-12-02 · T0 唯一 T3 正式 RAG 最终审核缺口修复登记：** 先前正式 `answerAquariumQuestion` 注入错误 Writer 主张的两条负例均保留无依据的确定性结论、原因和越权操作，仍返回 `kb_answer`；需先在最后下发前 fail-closed。仅允许 T3 修改 `apps/api/src/aquarium-qa-answer-service.ts` 与新增 `scripts/test-aquarium-qa-claim-gate-p0-20261202.ts`，对明确未经授权的绝对诊断／现实操作予以阻断，不新增来源许可，不改混养科学或 RAG Runner。2/2 负例及同义变体必须阻断，正常已审回答、否定安全建议、SSE、TypeScript 不回归；程序化拦截不等于通用独立语义 Reviewer。正式模型调用、28秒性能、Safari、受保护 Preview、Production 均不在本次写入范围，另行验收。证据 `evals/AQUA_T3_RAG_CLAIM_GATE_P0_20261202.json`。

**2026-12-02 · T0 全项目真实用户链路＋RAG 审计（只读）**：原Authority PASS/HEAD500e60f，已核实选鱼→切缸→保存备选（鱼种、数量、生命阶段）→刷新显式恢复→修改B缸温度→返回原组合的本地Chrome用户链路；来源evals/AQUA_T6_USER_FLOW_SAVE_RESTORE_20261202.json。RAG方面：基础契约25例/正式SSE心跳截止与断流/独立上下文追问11例PASS，桌面与移动模拟SSE两轮UI PASS；但G3真实本地4领域4/4约28s未完成，正式Express API的全新四域首答/来源/独立Reviewer/耗时尚未验收。3135的QA是独立uvicorn实验服务，不等于正式API；Care03 HTTP回归旧期待kb_answer与当前审签待审导致的answerMode:null冲突，不应绕过审核。当前本地390px实际RAG入口被preview版本浮层挡住，桌面可点；Care页 targetTemperature缺省被转成25°C并送进RAG上下文，属高优先代码风险；Search走JSON+错误转普通回答，Care走SSE，用户体验不一；Care/Search读取当前缸快照useMemo[]可能过期。正式默认answerAquariumQuestion用生成+程序化限制，不等于已独立签核的通用Reviewer；独立Reviewer仅在特殊本地 canary/G3实验中可见。强制延后远程Preview/Production发布，先由T3只读定位正式API首答First Divergence，再由T0按精确Owner分配P0修复。因Mac本机磁盘仅余约3.7GiB，禁止无边界额外Chrome测试/清理受保护资源。详见evals/AQUA_T0_END_TO_END_USER_FLOW_RAG_AUDIT_20261202.json。


**2026-12-02 · T6 家庭用户操作与保存恢复链路实际验收完成（本地Chrome PASS）**：T5将混养目标tank URL精确随用户选择更新，B→A→刷新A及A→B→刷新B于1280/390 Chrome均PASS；T4沿用LocalAppState原子保存按鱼缸最近一份混养备选，含fishId/quantity/lifeStage，保存失败全键回滚；T5原“保存备选（不入缸）”及“恢复上次方案”已接入，桌面/手机真实页面验证红绿灯8成体、宝莲灯6幼体保存→刷新→显式恢复，A缸不能读取B缸草稿，真实A缸原住6条不变/B缸仍空。T6另真实打开B缸参数设置，修改24→25°C、点击保存后回原B缸＋原两鱼混养页，再恢复B草稿PASS；没有自动放养、科学门禁变更或React错误。当前最新本地Aqua3135版本97040c1fe974，来源三文件SHA与全Job收于 evals/AQUA_T6_USER_FLOW_SAVE_RESTORE_20261202.json。限制：只有每缸最近一份本机草稿，无跨设备同步；真实实体Safari、三鱼完整草稿浏览器、远程受保护Preview、Production尚未验收或发布，需独立阶段完成。Authority原流程单写入已封存，Host技术互斥未实施，现无写入者。


**2026-12-02 · T4/T5 完整混养备选方案闭环本地验收PASS**：本次沿用 LocalAppState v1，按选定目标鱼缸只保存最新备选方案（鱼种ID、数量、生命阶段、保存时间）并与现有wishlist原子保存；界面“保存备选（不入缸）”已写结构化草稿，原“当前待测物种”区新增“恢复上次方案”入口。真实隔离Chrome桌面1280和移动390均完整验证红绿灯8条成体＋宝莲灯6条幼体保存→刷新→显式恢复原数量和阶段，切换A缸不会读取B缸草稿，返回B可恢复，原A缸6条库存和B缸0条都不受影响。原保存失败原子回滚、旧收藏兼容、11项鱼缸状态与TS编译/Authority检查PASS。没有新增科学事实/正向PairRule/用户实际入缸许可。当前只在本浏览器本机保存每个缸最新一份，不保证跨设备云同步；鱼缸参数仍从实际缸读取，恢复后由原引擎重新计算。Safari、实际鱼缸设置保存返回、受保护Preview、Production仍未验收/部署。证据evals/AQUA_T4_FULL_COMPAT_DRAFT_20261202.json与evals/AQUA_T5_FULL_COMPAT_DRAFT_UI_20261202.json，当前本地代码指纹97040c1fe974。


**2026-12-02 · T0 T5 衔接 T4 完整方案保存与恢复：** T4-FULL-PLAN-STORE-01原Authority seal PASS后，新版LocalAppState提供saveCompatibilityDraft/getSavedCompatibilityDraft及同事务wishlist保存、按目标鱼缸隔离最近方案、失败回滚，结构含fishId/quantity/lifeStage。现仅T5-FULL-PLAN-UI-01将现有混养结果页“保存备选（不入缸）”接入这份结构化草稿，并在原“当前待测物种”区增加一个“恢复上次方案”小入口，不新增独立模块。恢复只采用准确目标鱼缸的草稿和有效物种，重置数量/阶段后自动复算原Domain；禁止自动记录已有鱼、修改Aquarium.fishes、跨缸错载和科学结果提升。精确源码只src/components/CompatibilityRiskCalculator.tsx，候选用户数据已存在时仍显示收藏、当前缸绑定，桌面1280/移动390隔离Chrome真实保存→刷新→恢复数量8/6和成体/幼体→实际缸不变。Owner T5 受控写入后原Authority seal，证据evals/AQUA_T5_FULL_COMPAT_DRAFT_UI_20261202.json；Safari/远程Preview/Production仍独立验收。


**2026-12-02 · T4 完整备选混养草稿持久化本地验收 PASS**：沿用原LocalAppState v1可选compatibilityDrafts，单目标鱼缸保留最新草稿（fishId/quantity/lifeStage、savedAt，空缸也可存），旧数据正常读回；与wishlist合并在同一次原子LocalStorage保存中，配额/最终key写失败时全键回滚，不碰Aquarium.fishes也不改变实际入缸权限。原服务 src/services/storage/local-app-state.ts 和原收藏测试 scripts/test-favorites-service.ts 精确T4变更。A/B分缸草稿、数量8/6、成体/幼体、异常数量拒绝、收藏兼容和模拟失败回滚全部通过，TypeScript与11项鱼缸状态PASS。当前产品按钮尚未接入，T5下一独占窗口才从实际页面保存与恢复；不宣称UI已验收。证据evals/AQUA_T4_FULL_COMPAT_DRAFT_20261202.json；云端和Production不写入。


**2026-12-02 · T0 第二步：已有混养草稿持久化 P0**。只读证据确认现有“保存备选（不入缸）”仅调用本地 favorites 的 wishlist species ID；数量selectedQuantitiesById、计划生命阶段plannedLifeStageById、目标tank未存储；页面state刷新与关闭浏览器无法无损恢复整套混养方案。现沿用 LocalAppState 的版本1可选字段增加“每目标鱼缸最新备选草稿”结构，不建第二套数据库/审核架构；T4-FULL-PLAN-STORE-01 仅负责 src/services/storage/local-app-state.ts 和原 scripts/test-favorites-service.ts，严格校验每个speciesId数量/生命阶段，目标tankId可为空，草稿只作计划不更改水体科学判断或Aquarium.fishes。原多键保存事务失败自动回滚，含并入wishlist需使用同一次LocalAppState写入；测试A/B两缸草稿隔离、普通收藏兼容、未授权入缸0、失败回滚和旧数据读取兼容。之后T5再单独精确接入现有UI按钮与“恢复上次方案”入口，恢复数据仍须再次计算当前真实鱼缸条件和安全规则，不能自动批准入缸。当前其他T5切缸问题已完成；实体Safari/远程Preview仍暂缓。证据evals/AQUA_T4_FULL_COMPAT_DRAFT_20261202.json。


**2026-12-02 · T5 切缸刷新恢复修复实际完成：** 修改仅src/pages/Encyclopedia.tsx，在混养目标鱼缸下拉选择时同步URL tank ID（replace，不增加历史），并允许普通混养路由按 URL 恢复目标。实际隔离Chrome桌面1280和移动390均复现并验证B→A→刷新A、A→B→刷新B，保持mode/source/species不变。备选物种收藏保存与刷新读回PASS；原A缸6条不变/B缸0条不变，未自动入缸。TypeScript、原 Authority所有角色负例 PASS。证据evals/AQUA_T5_TANK_SWITCH_URL_PERSIST_20261202.json，最新本地指纹266e34b5750b。用户完整混养方案数量与生命阶段仍是另一个真实缺口，由T4单独读取现有Schema后再开发，不能把收藏鱼种等同完整计划。Safari／实际设置页保存返回／远程Preview/Production仍 NOT_TESTED/NOT_DEPLOYED。


**2026-12-02 · T0 T5 用户操作／保存恢复闭环首项：** 已用本地3135当前源码的真实隔离Chrome复现混养源设置返回路由参数tank=B，切换下拉至A后onAquariumChange={setTargetAquariumId}仅改变内存React状态，URL仍tank=B，reload恢复B，任务T5-TANK-SWITCH-URL-WRITE-01。唯一源码写入文件src/pages/Encyclopedia.tsx，仅在混养视图处理受控选择事件同步当前准确鱼缸ID到URL、保持species/source/其它查询参数并用replace不污染历史；原已有鱼缸参数、库存/审核/实际入缸API不变。继续用隔离存储验证A/B双向切换、刷新、收藏保存、从设置页返回后仍准确及无误入缸。独立全混养方案草稿持久化不在本任务范围，后续T4另立精确任务。浏览器和TypeScript PASS后再seal；远程Preview和Production仍不发布。证据evals/AQUA_T5_TANK_SWITCH_URL_PERSIST_20261202.json。


**2026-12-02 · T5 已审核多水体家庭展示完成（本地真实浏览器 PASS）**：486种全量扫描10种有reviewed淡水+汽水水体记录，生活环境基础值显示淡水，下方小字“另有汽水环境记录，不代表家庭饲养需要加盐”，区分野外出现记录与家庭操作建议；原始科学waterTypes及混养引擎未改。孔雀鱼sp_0436和白云金丝sp_0434作为正反样本，3135本地当前源码Chrome桌面1280与移动390均通过，React无异常、TypeScript和原Authority PASS，代码指纹eeb1ab035e62；证据evals/AQUA_T2_WATER_ENV_DISPLAY_20261202.json、evals/AQUA_T5_WATER_ENV_DETAIL_20261202.json。Safari、远程受保护Preview、Production均未验收或部署。切缸URL与刷新问题是另一个待办，不混写。


**2026-12-02 · T0 授权 T5 展示双水体说明：** 上一 T2-WATER-ENV-DISPLAY-01 已在原 Authority seal PASS：10/486 已审淡水+汽水物种从服务取得环境=淡水、environmentNote=“另有汽水环境记录，不代表家庭饲养需要加盐”，Domain scientific waterTypes 原样保留。T5-WATER-ENV-DETAIL-01 的唯一 UI 业务源码是 src/components/CompatibilityRiskCalculator.tsx，精确插入基础信息卡环境行的小字并保留参考/已审标签、布局、原表格六字段；不硬编码种名、不加另一张卡。原测试由 T2 保留；T5 在隔离浏览器3135检查孔雀鱼展示小字和单淡水物种不显示不相关提示。T5需把真实测试写入evals/AQUA_T5_WATER_ENV_DETAIL_20261202.json和既有交接后原Authority seal；T1/科学与生产不变。另一个T5切缸后刷新问题仍独立待办，不能合并写。


**2026-12-02 · T2 多水体显示数据修复完成：** 全库486种中10种已审 freshwater/brackish 物种（含孔雀鱼）不再把两种出现环境并列为家庭日常养法；service 返回简洁“淡水”及单独 environmentNote“另有汽水环境记录，不代表家庭饲养需要加盐”。未声称正式推荐加盐/推断盐度，无科学来源水体类型、温度、pH、GH、混养判定/实际入缸的改动。10/486逐种回归、多水体适配、8组两三鱼、science gate、TS noEmit 全通过；T5 需要独立接入页面小字。下阶段唯一T5-WATER-ENV-DETAIL-01精确文件 src/components/CompatibilityRiskCalculator.tsx，另行注册不得并行。证据 evals/AQUA_T2_WATER_ENV_DISPLAY_20261202.json。


**2026-12-02 · T0 分配家庭饲养环境展示统一修复：** 全量486种真实物种中，10种已审水体记录出现“淡水 / 汽水”，包括sp_0436孔雀鱼及清道夫、大鳍鱊、棒花鱼、麦穗鱼、大刺鳅、红宝石鱼、刺鳅、黄金灯、高体鳑鲏。来源waterTypes包含freshwater+brackish，通常代表出现环境，不自动等于家庭推荐加盐。T2-WATER-ENV-DISPLAY-01 精确源码仅src/services/compatibility/compatibility-species-overview.service.ts与scripts/test-aqua-compatibility-species-overview-20261130.ts，提供淡水简洁展示和独立已审汽水记录提示，保留原科学证据与Domain。T5随后另行独占前端结果卡显示和物种详情一致性。切缸 URL 问题仍留T5队列，不与当前任务混改。最新本地Aqua3135验收，无Production/远端Preview发布。证据evals/AQUA_T2_WATER_ENV_DISPLAY_20261202.json。


**2026-12-02 · T6 Aqua 本地预览版本归一（LOCAL PROVENANCE VERIFIED）**：唯一最新源码本地入口为 http://127.0.0.1:3135/encyclopedia?mode=compatibility，端点 http://127.0.0.1:3135/__aqua_local_preview_version 返回 local-worktree d299374cb79f，已独立 SHA-256 计算核对六份产品 UI 源码完全一致，且 3135 对 T4 local-app-state.ts 与 T5 CompatibilityRiskCalculator.tsx 返回当前修改代码。页面另示 Git 500e60f9 是原HEAD基线，不是包含Dirty修改的版本号；已为九项关键源码另存独立综合SHA（见证据 evals/AQUA_T6_PREVIEW_PROVENANCE_20261202.json），避免混淆。当前 /compatibility 会按 src/App.tsx 正式路由重定向到图鉴混养页，需 source=tank-settings-return 与准确tank/species查询才从设置返回恢复原组合；之前把3135误判为旧预览的结论已纠正。3140是旧P0-2 v2构建，5173为FSNow，不代表最新 Aqua，未覆盖或停机。真实隔离Chrome在3135核验当前页面两鱼+B缸、备选保存、刷新读回与鱼缸不被误写 PASS；同时重现切换B→A后URL仍绑定B、刷新退回B的真实用户缺陷，归 T5-TANK-SWITCH-URL-READ-01 后续单独修，版本核验不掩盖该FAIL。未重跑实体Safari，未独立验收鱼缸设置真实保存返回；没有Git commit/push、远程受保护Preview或Production部署。这次只封存版本归属和真实QA，不修改产品逻辑；T0下一轮分配精确Owner与文件范围。


**2026-12-02 · T4 保存失败恢复（本地回归 PASS，最新浏览器仍待验收）**：已在原 Authority 精确T4范围内修复 src/services/storage/local-app-state.ts 的多键本地保存部分提交：主状态最后提交；任意一键写失败按已保存旧值逆序回滚；同步和700ms延迟保存共用同一持久化操作，失败诊断自身异常不掩盖原数据恢复。扩展既有 scripts/test-favorites-service.ts，模拟中途wishlist镜像与主状态写失败及延迟失败+重试，全键原值保持、异常明确且正常读回 PASS；双鱼缸目标绑定/返回、原仓库配额负例、TypeScript tsc --noEmit 和原角色 Authority 检查 PASS。源码/测试两文件SHA及完整证据见 evals/AQUA_T4_SAVE_RESTORE_20261202.json。隔离浏览器实际尝试未完成：3135运行旧版本 d299374cb79f，将 /compatibility 重定向到图鉴页且未恢复 URL 物种，等待保存按钮超时；5173 实际是 FSNow，不能借用。当前新源码的真实点击、保存、刷新、切缸回归均明确 NOT_TESTED，不宣称上线或整条闭环 PASS。现有收藏只持久化物种 ID，并不存储完整混养方案的鱼缸ID/数量/生命阶段；属于待明确的产品缺口，不自动新建独立系统。下一 T6 仅只读定位可信最新 Aqua Preview 和路由版本，随后恢复 T4 真实浏览器验收，T0 再分配精确后续写入。无科学审核、真实入缸、云数据库、Git提交或Production变更。


**2026-12-02 · T0 安排 T4 实际存储失败恢复 P0**：在隔离 LocalStorage 内复现：一次收藏操作写 canonical aqua state 成功，第二键 aquariums 写失败，调用者收到保存失败异常，但 canonical wishlist 实际持久化新候选；出现 partial write/report mismatch。正常收藏＋双鱼缸选中返回测试 PASS。根因在现有 src/services/storage/local-app-state.ts 一次事务多键顺序写入、失败未回滚，且 debounce 分支复制同样逻辑。先由 T6 在原 scripts/aqua-authority-preflight.mjs 精确分配这一个存储文件及原 scripts/test-favorites-service.ts 的 T4 所有权，不改其他业务。随后仅 T4-SAVE-ROLLBACK-01 在这2文件实现“同一次保存失败时恢复此前各键与原鱼缸，不能静默成功；成功时收藏读回、切缸、返回目标绑定不受损”之最小修复与负例回归；浏览器仍需明确独立证据，禁止以单测代替真实 Safari。T1 来源审批不阻断本产品修复，不动科学与真实放养许可。证据 evals/AQUA_T4_SAVE_RESTORE_20261202.json。


**2026-12-02 · T5-TANK-CREATE-ENTRY-01 本地工程交付（等待真实浏览器验收）**：修复混养只选一鱼且未建立鱼缸时「新建我的鱼缸」实际误进总览的问题；原页面已有 onCreateTank，现优先执行建缸回调；只有缺少建缸回调时才用 onViewAquarium 总览兜底，并同步「打开我的鱼缸」文案，两个回调皆无则禁用按钮。精确业务文件仅 src/components/CompatibilityRiskCalculator.tsx，SHA-256 99974087…→219daffb…；Domain、科学、数据存储零修改。无浏览器源码/回调/路由静态门禁 PASS，双鱼缸选定目标与返回契约 PASS，鱼缸状态 11/11 PASS，操作建议与两鱼三鱼安全回归 PASS，文档角色与越权负例 PASS，npm run lint/tsc --noEmit 退出0。用户明确暂缓浏览器/Safari，本轮点击、真实保存与刷新 E2E 均 NOT_TESTED，不能宣称产品完整验收或生产发布。下一 T4 只读核对备选保存→刷新读回→鱼缸数据未被误入缸，找首个真实缺口后由 T0 分配唯一小范围写入。证据 evals/AQUA_T5_CREATE_TANK_ENTRY_20261202.json。


**2026-12-02 · T0 产品 P0 定点写入：混养单物种创建鱼缸入口**。首个源码级可复现的用户操作缺陷：当 selectedAquarium 缺失，src/components/CompatibilityRiskCalculator.tsx 单物种按钮显示「新建我的鱼缸」但执行 onViewAquarium()，完全忽略已由 src/pages/Compatibility.tsx 和图鉴入口传入的 onCreateTank。预期：创建回调存在时进入已有建缸流程；仅缺创建回调而总览回调存在时显示匹配的总览入口。Owner T5，唯一允许业务文件 src/components/CompatibilityRiskCalculator.tsx，其余仅既有四份交接文档及测试证据 evals/AQUA_T5_CREATE_TANK_ENTRY_20261202.json。测试：新增无浏览器的入口静态约束检查、现有路由/保存回归、完整 TypeScript；实际Safari/浏览器点击按用户要求 NOT_TESTED。T1 原来源审核仍只读，任何科学审批/PairRule/真实加鱼权限/Production 均不变。


**2026-12-02 · T6 单项回归关闭／T1 直接配对来源只读核查：** 已修复操作建议测试的三项旧预期：规范化物种排序不等于输入顺序、单物种8条满足群游不等于跨物种混养绿灯、已存四鱼缺直接正向PairRule时不可将捕食脆弱性谨慎直接升级为可入缸结论。仅改原 Authority 逐文件 T6 归属及 `scripts/test-compatibility-action-specificity.ts`，未改 Domain、科学来源或许可。操作建议回归 PASS、真实两鱼/三鱼8/8 PASS、正向proof和备选安全 PASS、60种1770组理论初筛 PASS、七角色负例 PASS、`npm run lint` TS0 PASS；浏览器/Safari本轮按用户决定 NOT_TESTED。T1已只读核对 `sp_0468__sp_0469` 金三角灯＋喷火灯 AquaInfo 原始明确配对提及及原始 SHA，商业复用权未获批、生命周期／长期同缸独立科学审核未通过；原 Reviewer 回执 `REVIEW_FAILED_CLOSED` 且可能收费，禁止自动重试。真正批准的正向PairRule仍0；无生产、无部署。原证据登记：`evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。


**2026-12-02 · T0 关闭 T6 只读验收并授权单项测试修复：** T6-P0-ACCEPT-01 已取得真实 8/8 两三鱼Domain测试 PASS、60种家养鱼1,770组理论初筛 PASS；独立脚本 `scripts/test-compatibility-action-specificity.ts` 在第42行对 `assessmentItems` 固定输入顺序假设 FAIL；`normalizeCompatibilityItems` 实际按物种ID规范化，现有失败属于旧测试断言，不是已经证实的混养用户逻辑故障。T0 现将唯一写入任务切换为 `T6-ACTION-REGRESSION-01`，精确源码路径仅 `scripts/aqua-authority-preflight.mjs` 的单条测试归属校验和 `scripts/test-compatibility-action-specificity.ts` 的断言修复；另可更新既有 BACKLOG/CURRENT_STATE/ACCEPTANCE/.ai/CHANGELOG 和本 T6 既有证据记录。必须先以原 Authority --check-task-scope --task-id=T6 验证，测试 PASS 且无其他源码修改后才 --seal；不以假绿灯修科学规则。下一项只读科学交接 T1：金三角灯＋喷火灯已存在直接配对来源逐项核对原站许可、字段适用情境、冲突证据和 Reviewer 证据；正式批准仍为0，不能自动触发付费模型或 Field Authority。Host锁仍暂缓，浏览器／Safari仍按用户要求暂缓。


**2026-12-02 · T0 产品主线恢复／Host 技术锁非阻断：** 已确认通用 Host 源码工作区并不存在于当前已登记项目，结束持续寻找与 D030 审查，不创建新工作树。原 `T6-LOCK-01` **Host 实现阶段暂缓（NOT_IMPLEMENTED / NOT_TESTED）**；该技术限制不再阻断 Aqua 本地产品开发。继续使用原 Authority 精确路径、基线、单会话人工串行写入；这**不是技术强互斥**，外部 Shell、后台 Job 和其他对话仍可能越过流程，必须核实没有其他写入者。当前产品 P0 仍为家庭混养 M1→M2。当前执行窗口调整为 `T6-P0-ACCEPT-01`（唯一工程集成／验收负责人；T1–T5 仍只读）：先在正式 Aqua 工作区只读核验两鱼／三鱼实际结果、可见依据、保存／刷新、安全权限及现有 Preview/Safari 证据，输出首个真实故障与精确文件范围；T0 按发现的故障重新分配**一个**业务写入窗口，完成后用原 `--check-task-scope --task-id=T#`、测试、`--seal` 交接。不得先行审批科学证据，不自动改 Production、Host/Runner、D030。详见同一 `evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。


**2026-12-02 · T0 受控恢复与 T6 精确候选清单（原 Authority PASS）**：原封存基线 89b8e00692260a29e6e8e763e63a0992e1fca145af4dcefd377c78a7180f75c6 已通过五份逐字 SHA 恢复及一份新增文件外部保全恢复；六份当前修改持久备份于 /Users/chuchu/Documents/AquaGuide-T6-LOCK-01-preserved-20261202。原 --preflight PASS，正向PairRule门禁、备选鱼入缸权限回归均PASS，未批准任何新科学事实。Host 15个原候选+31个扩展路径（46个）逐项固定 D030 源码 Git blob，仅是条件候选**不是正式写入许可**；通用 Host/Runner 源码项目归属仍未确认，D030 不能直接用于 Aqua，不实施硬互斥或上线。T6-LOCK-01 唯一写入任务、T1–T5 只读。证据 evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json。


### 2026-12-02 · T6-LOCK-01 唯一写入任务登记验收（Host 技术锁 OPEN）
- T0 已指派 T6 单一活动写入窗口，T1–T5 全部只读；原 P0 继续为混养 M1→M2。Aqua `500e60f9…`、原 Authority `cac3968f…d0258a42` 预检及范围检查 PASS。
- `~p33@5d61151338f6f5e3418d7264f9c760c9475a75a7` 是 D030 分支候选而非运行 Host，精确 allowlist/排除路径/可写前置证据见 `evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`；不得触碰在线 Host、共享 Runner 或扩展文件。
- 仅登记未实施；`HOST_LOCK_PASS=NOT_TESTED`。完成条件：已认证 T6/task-project 独占租约、所有 mutation 和 Job 进程树、两个真实会话竞争、旧 SHA/token/取消/超时负例通过，并交回 T0 验收；无推送/部署。

### 2026-12-02 · Aqua 七对话当前可执行准入（CLI PASS／Host互斥OPEN）
- 在已有`.ai/CROSS_SESSION_START.md`、`.ai/WORK_PROTOCOL.md`与AGENTS注册T0–T6七个明确领域，不另建Reviewer/Stage/工作区或治理系统；同仓库、同Authority、统一受控交接。
- 原`scripts/aqua-authority-preflight.mjs`为`--check-task-scope`／`--seal`新增可选`--task-id`域归属拒绝，非凭空授权；`scripts/test-documentation-authority.mjs`七角色正向/八负向/混合越权通过；真实`T6`验证PASS、`T2`对T6文件模拟写入BLOCK，传统Authority所有历史负向测试仍PASS，代码语法/diff通过。
- **OPEN**：WebCodex Host没有已验证的项目级独占租约/已认证role和进程树完整持锁；`run_shell`/`edit_project_files`未强制调用上述CLI，跳过task-id可绕过。两个独立对话真实并行写入拒绝及取消/超时/旧SHA负向尚未验收。流程上的一个写入者不能误报成真实技术互斥。
- 原RAG四领域真实本地超时、真实正向PairRule 0及Production BLOCKED继续保留；无Git提交/正式DB/远端部署。证据`evals/AQUA_CHAT_TASK_ROLE_SCOPE_BOOTSTRAP_20261202.json`。


### 2026-12-02 · 真实本地G3延迟实验与Static/DB已审GH Authority回归
- G3实验（不是正式API）：真实本地Qwen3.5:9b+已收录英文原文、Writer+独立Reviewer，合并排名/写作，四新手问题疾病/水质/水草/混养均28秒超时（4/4 FAIL）；11/27基线3/4超时、1/4为24秒来源支持但未完整。性能问题尚未关闭，不能靠取消审核、添加预制题或默认打开优化来宣称RAG通过。原本地实验文件与12/02新隔离文件及精确分调用ms在`evals/AQUA_RAG_G3_LOCAL_REAL_LATENCY_AND_AUTHORITY_REGRESSION_20261202.json`。
- 修复旧Authority测试误将红绿灯+宝莲灯期望黄：已审 GH 范围1–2及5–12dGH无交集，真实引擎结果应红`not_recommended`。静态Fallback和Reviewed DB状态均实际审验硬GH阻断，旧PairRule的黄警示仍保留；没有改核心科学规则。Test `scripts/test-runtime-compatibility-authority.ts` PASS、原正向proof及两三鱼回归PASS、完整`npm run lint` TS0 (job wc_job_qI0aKuk0kt01EJqN)。模型真实费用0、生产写0、新科学批准0，未发布。


### 2026-12-02 · 有已审习性但仅缺直接配对证据的用户首答闭环（PASS/HOLD）
- 代码仅改`src/components/CompatibilityRiskCalculator.tsx`显示，不改Domain/任何规则权威。限定`insufficient_data`且仅`positive_pair_direct_evidence_missing`、无其它身份/鱼缸/科学缺口、无任何已审黄红风险的严谨前提才显示“习性初筛相容 · 配对待核”；已审核条件不代表可合缸。
- 真Chrome脚本`scripts/test-aqua-m2-verified-traits-vs-direct-pair-hold-browser-20261202.mjs`：390/1440两新成年家庭鱼8+8、完整鱼缸水质和空间，具体结论与清楚系统待审行动PASS；390宝莲灯+熊猫鼠谨慎、1440迷你鹦鹉+金波子谨慎保留；0React错误/0鱼缸实际入库。Job`wc_job_MTpsVAa7aZvQS10l`PASS，回归四组PASS，`npm run lint` TS0 Job`wc_job_kZcjuEjLqRhPFLLJ`。
- 实际科学正式批准0、真实入缸绿0，不冒用TankmateChecker与AquariumHQ派生规则；禁止盲付费Reviewer重试。Mac剩余硬盘空间降至不足0.5GiB，需先单独安全定位，未执行对其他项目的删除。完整SHA与环境事实见`evals/AQUA_M2_HOME_PAIR_SOURCE_ONLY_CONCLUSION_20261202.json`。


### 2026-12-02 · 运行时正向PairRule和两条计划鱼生命周期门禁真实QA（技术PASS，科学HOLD）
- 测试`scripts/test-aqua-m2-runtime-positive-pair-proof-source-parity-20261202.ts`纯内存构造完整132条原已审Profile、21条原PairRule + 1条**example.invalid虚构已审**PairRule，验证原Authority拒绝未审citation，合法仿真加载后Domain与终审同源、原静态误判消失，两条待测新鱼双方选成体时测试绿；任一鱼阶段未知/实际原住鱼阶段无记录/三鱼仅一个配对已批均阻断，模拟撤销后再次因没有真正已审PairRule返回资料不足。正式已批=0，零入缸/远端DB写入。
- Chrome390/1440真实本地界面选择金三角灯+喷火灯各8条并明确成年、隔离鱼缸水体/25℃/pH6.5/120×50×50cm，真实最终主结论仍“目前还不能确认能否混养”，页面解释缺实际审核的直接配对依据，0 React错误、0实际存鱼；测试job `wc_job__HsOC5EM6bxcUdhG` PASS。完整npm run lint TS0，原正向proof和两鱼三鱼科学回归PASS。
- 旧`test-runtime-compatibility-authority.ts`对红绿灯+宝莲灯硬编码黄色已落后于现有静态GH不重合＋正式PairRule规则，实际返回红灯，旧用例FAIL是独立断言欠账，不意味着本轮新增正向失效，禁止改科学数据凑测试。
- 严禁以AquaInfo/Fishkeepers未获商业复用许可的全文/表替代授权；AquariumHQ自有CC0编辑配对结论属于性状计算，不是独立直接观察。证据和SHA见`evals/AQUA_M2_RUNTIME_APPROVED_PAIR_FIRST_DIVERGENCE_20261202.json`。

### 2026-12-02 · 60种家养鱼初筛证据完整性和用户可见绿色诚实性（PASS/HOLD）
- 专项脚本`scripts/test-aqua-m2-focus60-green-evidence-clarity-20261202.ts`使用真实`AQUA_M2_FOCUS_60_IDS`/Domain返回1,770对初筛：绿358(201干净、157行为未审)、黄857、红555、灰0；校验红绿灯+黑莲灯未审行为仍绿时不可当入缸许可、金三角灯+喷火灯事实初筛绿可保留、宝莲灯+熊猫鼠pH谨慎、红绿灯+红鼻剪刀GH谨慎、虎皮+孔雀鱼红。21条正式直接配对正向=0，真实鱼缸需单独PairRule，不能把整批初筛358称为能加缸。
- 真实Chrome390红绿灯+黑莲灯设置8+8后主标题**初筛未见冲突·行为待核**、黄色标签及Aqua自行补核下一步PASS；Chrome1280金三角灯+喷火灯同样8+8仍为正常绿色初筛PASS；Chrome390宝莲灯+熊猫鼠8+8仍pH6.0边缘黄，0 React错误；根`npm run lint`TypeScript0、两鱼三鱼/GH原回归通过。
- 先前精确3对原网页配对候选来源商业使用权和独立科学签核=0，不盲目重试未知费用Qwen Reviewer；3条科学/版权未批家养pH/GH仍仅draft。已记录完整工作回执`evals/AQUA_M2_FOCUS60_GREEN_EVIDENCE_FIRST_DIVERGENCE_20261202.json`，未部署、未改生产鱼缸/数据库、未签发绿灯入缸许可。


### 2026-12-02 · GH 原 Reviewer → 真实混养消费（技术 PASS，科学审核 HOLD）
- 新增原 GH 字段接受非负 min<=max；验证草稿+未认证来源不能应用、品系不可继承、最新 reviewed unknown 不能使用过期 GH、原 8 项核心不增加门槛。仅 in-memory 模拟来源与科学两批准时，GH 1–2/2–15 边界变为 GH1–8 正常交集（UI+Domain 同步），但仍不能签发绿灯，且测试恢复所有内存数据。
- 标准 npm run lint TypeScript0；两鱼三鱼 Domain/authority 回归 PASS；Chrome 1280/390 真实 GH、pH、温度条件、3→2重算、未审第四鱼不能掩盖冲突及草稿保存刷新 PASS。未运行最新完整 Vercel build/Safari，不应宣称上线。
- GH 2条仅 draft，记录级版权及独立科研签核均缺，Mac HTTP429 无原 HTML SHA。来源情况与源码 SHA 见 evals/AQUA_M2_GH_REVIEWER_RUNTIME_CONSUMPTION_20261202.json；GitHub、SSO Preview、Production、正式数据库没有变更。

### 2026-12-02 · 家养数据源草稿与混养浏览器闭环（LOCAL PASS / SCIENCE HOLD）
- 既有TankmateChecker exact-species snapshot与Wikidata目录读取验证；自有CC BY 4.0许可声明仅站点声明，原`rightsVerified=false`原样保留。宝莲灯pH4.6–7通过现有`getCatalogFieldReviews/getCatalogReviewSourceCandidates`精确注册**1个draft**，`getApprovedCatalogFieldReviews`未新增，source ID不在`catalogContentVerifiedSourceIds`；模拟两鱼仍`caution`，商品迷你鹦鹉身份HOLD不变、rummy错误Taxon未映射；测试`scripts/test-aqua-m2-home-cardinal-ph-review-safety-20261202.ts` PASS，现有Beckfordi CC BY草稿回归PASS。
- 真Chrome 1280/390: 备选保存、替代物种操作、三鱼结果重算及草稿保存刷新、共同温度/pH/GH展示PASS。旧`test-aqua-compatibility-settings-return-browser-20261130.mjs`因为预览鱼缸fixture缺失导致不可见按钮FAIL；独立建立仅浏览器环境的真实鱼缸后，保存水温25→26℃、返回同一`sp_0439/sp_0435`选择、刷新读回PASS，没有真实入缸写入；正式账号同步未测试。具体证据`evals/AQUA_M2_HOME_HUSBANDRY_EXACT_SOURCE_TRIAGE_20261202.json`。
- 发布科学/许可门禁HOLD：一项版权待核pH候选不能直接取代旧已审值，也不能创造正向配对授权；4组原科学目标尚未收敛，用户可见结论需维持可靠风险，原exact37 SHA不是当前最新代码。

### 2026-12-02 · 家庭观赏鱼混养结果页多风险/身份/温度（UI PASS，科学结论HOLD）
- 只改2份presentation/readable-copy正式代码，精确SHA记录；根`npm run lint`0错（job `wc_job_I--m83daz0XNIzxv`），`git diff --check` PASS。兼容性引擎判定四组状态仍为caution/caution/insufficient_data/not_recommended，且`test-compatibility-real-pairs-and-triples-20261117.ts`与`test-compatibility-service-authority.ts`真实运行PASS。
- 真Chrome桌面1440／移动390测试：宝莲灯+熊猫鼠=已审pH6.0单点交集＋已审最低群体8/6共显；红绿灯+红鼻剪刀=GH2dGH边界＋群体8/10共显；加入第三种鱼实际重算3组配对；迷你鹦鹉+天使鱼品系身份待审＋行为条件在结果直接可见；隔离测试鱼缸25℃虎皮+斑马保持“不建议”并显示已审共同20–24℃及编辑水温按钮，须重算不能当作可入缸。UI数据从现有Review读取，没有虚构研究来源。
- 残余`scripts/test-compatibility-action-specificity.ts`旧断言比较有序数组，当前assessmentItems按ID排序导致FAIL，单独标记为回归债。并未取得专业新PairRule、品系身份批准、全4案例期望绿黄达成、实体Safari或新版远端SSO Preview发布证据；任何成功提示必须限定为UI展示QA。报告`evals/AQUA_M2_HOUSEHOLD_WATER_RISK_UI_REPAIR_20261202.json`。

### 2026-12-02 · Exact37家养物种候选（工程PASS、业务验收FAIL）
- Git HEAD`500e60f9...`+37个SHA固定覆盖文件，旧32中4个已变更SHA，新添详情/摘要/空研究观察（0条且需科研与权利双签）/设置页/历史测试修复；压缩包SHA`2c3662f0...`，根目录原源码不修改。37版root`npm run lint`0错、标准`npm run build` exit0、Chrome 1440/390、6.5s晚到审核**模拟DB**与身份HOLD、真实macOS Safari经首次超时后第二次真实PASS、混养service authority脚本PASS，0未批准手绘图。
- 指定四组家庭混养**与此前产品目标不一致**：`sp_0432+sp_0443`谨慎（pH两区间仅在6.0相切），`sp_0431+sp_0433`谨慎（GH交集边缘），`sp_0021+sp_0446`灰（品系身份未确认，咬鳍和领地风险仍存在），`sp_0439+sp_0435`在25℃红（温度边界），在23–24℃灰（配对直接依据/水体/生命周期缺证）。不能通过造假值或放宽未审PairRule强制转为绿/黄。
- **结果：技术门禁PASS，但业务验收FAIL → Release HOLD。** 四组case需以家庭养护专业来源/已审核权限与真实两鱼、三鱼操作闭环修复；真实生产DB审结事务、SSO远端Preview、实体iPhone验收尚缺。证据`evals/AQUA_M2_P0_RELEASE37_SCOPE_20261202.json`。

### 2026-12-02 · 冻结候选五阶段完整构建与本地双浏览器验收（QA PASS / REMOTE HOLD）
- 基于`HEAD 500e60f9...`构建不可改写的本地QA源码包+SHA manifest（5,141源文件、压缩包SHA`85b128d6...`，另一个精确3.2KB schema overlay `4fe01457...`），隔离运行时重新验证所有文件及原文不变，不复制.env/研究NC原始数据/未签核手绘图。
- 初版`tsc`FAIL 1因漏了现役历史评测schema，补入精确独立v2覆盖之后**标准lint PASS/0**。最终`npm run build`exit0：API、Web、SEO Admin真实生成，Species/Care SEO按标准无Staging snapshot显式SKIP，postbuild旧静态资源剪除195.4MB，Care图片签核门禁PASS且0未签核图进入dist；最终1178文件、38.3MB、产物根SHA`0221580a...`。
- 完整冻结构建在**真实Chrome和macOS原生Safari**各按1440/390px验证页面：`sp_0437`已审核temp/pH、`sp_0021`身份HOLD继续pending，React 0错误，SEO Admin HTTP200，临时本地服务停止；非实体iPhone。根源码无额外改动，Source Detail原SHA和Mac uchg保持。
- **未形成正式独立Git Release SHA，也未获得跨域/版权最终发布许可；新SSO Preview和Production仍HOLD**。当前结果是可重建的本地QA，不是生产已上线。正式证据`evals/AQUA_M2_FULL5_LOCAL_RELEASE_CANDIDATE_QA_20261202.json`。

### 2026-12-01 · 全量TypeScript与历史脚本安全回归（PASS，发布HOLD）
- 根目录标准`npm run lint`真实exit0，0个诊断；历史错误46→24→1→0。报告有全量历程与22份脚本SHA；仅历史旧工作区归档`docs/legacy-evidence/**`从当前根编译边界排除，归档文件原样保留，所有现役scripts均仍纳入并实际确认关键RAG/Reviewer/混养测试在编译列表中。
- 两组11/11纯本地测试真实PASS：混养政策与生命周期风险、G3质量/来源账本/M2 Reviewer与来源许可/不放行的负例。未执行可能收费的模型审核脚本，无运行时科学审批与生产DB写入。
- 当前TS门禁可关，但**完整五阶段构建、候选发布版本可恢复SHA及新SSO保护Preview Safari验收仍HOLD**；不把旧Vercel READY作为新补丁通过。证据`evals/AQUA_M2_LEGACY_TS_DIAGNOSTICS_REPAIR_20261201.json`。

### 2026-12-01 · 物种详情晚到DB更新与真正Safari验收（LOCAL PASS / RELEASE HOLD）
- Chrome真正已打开详情后触发原`hydrateReviewedCompatibilityEvidence(true)`，独立审核字段模拟响应6.5秒返回：`sp_0040`静态未审核温/pH重新显示reviewed，简明18–24℃/≥100L、展开pH6.5–7.5，一致；`sp_0021`身份HOLD仍pending。合成测试值仅QA，不进入Field Authority或数据库。前版静态Preview测试的初始请求可能先耗尽12秒请求限额，本轮改为**在同一浏览器实际打开后发起刷新**确认没有测试时序假阳性。Chrome业务页面0 JS错误。
- 新源码隔离Vite Web build PASS，许可图片拦截PASS且发布0未签核图；源文件已恢复Mac `uchg`、QA构建及临时3147 Dev已停止。真实Safari 18.3通过macOS原生WebDriver浏览器`window.innerWidth=1440/390`，玛丽鱼reviewed温/pH/≥81L、迷你鹦鹉温/pH pending，非实体iPhone；相关旧审核边界脚本与486/486养护状态回归PASS。
- 全项目`npm run lint`实际返回**FAIL / 46项历史scripts TS诊断**，本轮生产代码0诊断，但绝不当作整体通过；Vercel已核查`aquaguide`最近一个`READY`旧Preview SSO开启，新补丁未部署/无法声称该受保护Preview通过。必须正式收敛完整门禁并部署明确SHA候选后才能开展新Preview QA；GitHub、Production保持不变。证据`evals/AQUA_M2_HOME_DETAIL_DB_LATE_REFRESH_TYPE_SAFARI_PREVIEW_20261201.json`。

### 2026-12-01 · 受保护物种详情修复正式接纳与跨端验收（LOCAL PASS）
- source owner: Mac当前执行用户=保护文件所有者chuchu；原SHA`9f5fad2a...`与候选patch`eafb55c6...`均精确预检，采用所有者临时用户级`uchg`维护＋WebCodex revision fenced 10-hunk编辑，完成后`uchg`重新打开、源SHA`95bbf26b...`，不可把此前旧HOLD状态混为当前有效阻断。
- 当前新源码Vite隔离构建exit0、图片许可门禁通过（手绘图0发布）；真实隔离Preview3145的Chrome1440玛丽鱼显示已审21–28℃/已审pH/≥81L、Chrome390迷你鹦鹉鱼温和pH待核、没有旧未经审核范围及“最佳生长温区”，复测脚本修复模式exit0、React错误0。
- `test-species-detail-husbandry-presentation.ts`整体486/486养护与feeding/habitat资格回归PASS。临时Preview已停、QA构建产物已核对后删除，正式dist/public未改。全量`npm run lint`上轮超时，本轮未再次声称通过；WebKit/Safari、完整五阶段build/正式受保护Preview/Production仍HOLD。证据`evals/AQUA_M2_FOCUS60_PROTECTED_DETAIL_FIX_ACCEPTANCE_20261201.json`。

### 2026-12-01 · 物种详情真实问题证据／隔离Web构建（LOCAL BUILD PASS / DETAIL HOLD）
- 正式源码仍受`uchg`保护，`SpeciesDetailDialog.tsx`SHA不变，候选补丁仅SHA与`git apply --check`、内存patch/TSX语法0问题通过。**绝未声称补丁已写入或发布**。现有真实Chrome1440玛丽鱼简明21–28℃而展开22–28℃，最小水体≥81L与旧48L不一致；Chrome390迷你鹦鹉身份证据HOLD却展示20–28℃、pH7–8、最佳温区。两端页面错误0。
- `scripts/test-aqua-focus60-detail-review-consistency-20261201.mjs` baseline模式真实PASS=明确问题，固定模式当前会`AQUA_DETAIL_PATCH_NOT_ACCEPTED`并拒绝，是**正确HOLD，不是修复通过**。
- 原图片保护器拒绝在项目外输出，项目内隔离`vite build`退出0，用约30.75秒，图片签核门禁发布0项，未改正式dist/public；专属235MB输出验证后回收。全项目lint225s超时、内存虚拟patch全依赖TS160s超时、WebKit缺安装、Safari与远端Preview未验收。参见`evals/AQUA_M2_FOCUS60_PROTECTED_SPECIES_DETAIL_BUILD_AND_UI_20261201.json`。

### 2026-12-01 · 已审混养资料非阻塞初始化和DB审核补充验收（LOCAL PASS）
- 首屏Git-reviewed baseline Node48ms、真Chrome390约401ms；模拟DB6.5秒后返回有效审核字段可补入，正式PairRule/Profile仍来自Git，版本事件通知React已打开的结果/快捷事实卡重新计算。管理后台主动`fresh=true`等待真实请求，引用为draft的候选被科学门禁拒绝并回到Git。
- 两个并发请求旧4.4秒新0.7秒，旧响应不得覆盖新审核字段；目标Typescript 3个root及依赖0诊断。真实Chrome390孔雀鱼＋公子小丑仍红灯不建议、1280红绿灯＋熊猫鼠＋红鼻剪刀谨慎三对且具体原因/下一步可见，未自动入缸。
- 已改`src/data/runtimeCompatibilityEvidence.ts`及`src/components/CompatibilityRiskCalculator.tsx`，未改Reviewer/FieldAuthority/PairRule，没有全项目构建、Safari及Production验收；`SpeciesDetailDialog.tsx`的`uchg`合法文件保护仍HOLD。证据`evals/AQUA_M2_HOME_ASYNC_REVIEWED_BOOTSTRAP_QA_20261201.json`。

### 2026-12-01 · Aqua临时前后端真实HTTP联调与bootstrap响应（LOCAL PASS / CLIENT TIMEOUT HOLD）
- 使用已修复正式`dev-with-api.mjs`独立启一套临时服务：`8788/api/v1/business-health`200、`3136/api/v1/business-health`经Vite200、`3136/compatibility`200，启动器识别占用并启动成功。停止后3136与8788均空闲，8787原uvicorn仍占用；未修改现有3135服务。
- 正式Express直接处理真实Supabase只读查询：`content-bootstrap?locale=zh-CN`HTTP200、3838ms；`compatibility-bootstrap`HTTP200、5592ms。当前`src/data/runtimeCompatibilityEvidence.ts`前端超时5000ms，说明一次冷请求即使服务端成功也可能落入原Git/static fallback。**端口故障已修复，不代表混养审核知识补充一定稳定加载**；此项性能/一致性仍未关闭。
- 物种详情不可变`uchg`补丁、永久预览与正式构建、Safari和Production发布仍未验收；无新科研字段审批或自动入缸权限。合并证据`evals/AQUA_M2_HOME_API_DEV_PORT_CONFLICT_QA_20261201.json`。

### 2026-12-01 · 本地 Node API／Vite 代理占用冲突修复验收（DEVELOPMENT PASS）
- 故障复现：8787由`uvicorn logic.server`占用、`/api/v1/business-health`在该端口为404；本地端口探测证实`EADDRINUSE`。原`npm run dev`默认让Node API与Vite都使用8787，误路由。
- 新逻辑：默认可用则保留8787；被占用时回退到8788–8790；`API_PORT`显式指定若忙则直接失败；同一有效端口传入两个子进程，不强杀其他服务。
- 定点测试PASS：`node --check`三文件、`scripts/test-aqua-dev-api-port-20261201.mjs`真实占用/回退/拒绝/边界；本机选择8788，Express在8788实际监听，`/api/v1/business-health` HTTP200；经Vite官方加载配置验证dev与preview代理都使用8788。
- HOLD：实际`npm run dev`完整启动和3135旧M0预览未替换；两个Supabase bootstrap端点真实数据库读取未验收（先前独立测试超时）；完整构建、远端Safari及Production不在本次范围。详情页`uchg`阻断不变。证据`evals/AQUA_M2_HOME_API_DEV_PORT_CONFLICT_QA_20261201.json`。

### 2026-12-01 · 无鱼缸修复封存后四组回归＋完整目标依赖TS（LOCAL PASS）
- 最新`CompatibilityRiskCalculator.tsx`源码未改变：以它和`src/vite-env.d.ts`为root运行TypeScript依赖级noEmit，全部diagnostics=0，exit0；此前105秒超时的专项检查现已确实PASS。
- 真实Chrome: 390宝莲灯＋熊猫鼠谨慎/pH边界；1280迷你鹦鹉鱼＋神仙鱼谨慎/领地追鳍；390孔雀鱼＋公子小丑不建议/淡海水；1280红绿灯＋熊猫鼠＋红鼻剪刀谨慎/群游数量与3组配对，4个独立脚本退出0，无React错误或入缸写入；结果操作仍为保存备选与用户可执行的原因对应建议。
- 正式受保护`SpeciesDetailDialog.tsx`原文件`uchg`、SHA没变，10处候选修复通过官方编辑入口尝试后`transaction_failed`及完整回滚，**没有实际生效**。全项目lint/build、API实际数据加载、远端Safari、Preview/Production仍HOLD，科学审核/PairRule无变化。证据`evals/AQUA_M2_HOME_NO_FAKE_TANK_POSTSEAL_REGRESSION_20261201.json`。

### 2026-12-01 · 无真实鱼缸时不得展示示例实测值（LOCAL UI PASS / Full gate HOLD）
- 实际源码仅处理`selectedAquarium=null`显示分支：无虚构60L/25°C，手机也显示真实容量／水温／pH待记录信息；真实Chrome390及1280各exit0，React错误0。
- 轻量JS语法＋TSX转译0问题；全依赖TS noEmit因本机高负载105秒超时，未取得PASS；本轮双鱼／三鱼未重新验收，不继承旧PASS当新代码完整发布证明。
- Express在独立Node进程内`/api/v1/business-health` HTTP200，bootstrap超时，3135/8787的uvicorn404非同一服务；`SpeciesDetailDialog.tsx`仍immutable`uchg`、候选补丁只完成上下文与SHA校验，不声称详情已修。正式报告`evals/AQUA_M2_HOME_NO_FAKE_TANK_CONTEXT_QA_20261201.json`。完整构建、保护Preview、Safari与Production未发布。

### 2026-12-01 · Focus60 单鱼直达与真实回归专项（LOCAL PASS / RELEASE HOLD）
- PASS：当前源码手机390单鱼“查看单鱼条件”入口可操作，迷你鹦鹉鱼未审身份不出现图鉴旧水温/pH或绿色基本适配；桌面1280金波子已审24–28°C、pH5–7.2显示正确，但未记录鱼缸实测pH时不能绿。两项真实Playwright分别exit0、React错误0。
- PASS：原手机390宝莲灯＋熊猫鼠继续谨慎（pH边界），原桌面1280三鱼红绿灯／熊猫鼠／红鼻剪刀继续谨慎（三组配对和群游最低数量）；可保存备选，未自动入缸。源码及依赖专项TypeScript诊断数0。
- HOLD：本次未执行全量lint/build和远端Safari；`SpeciesDetailDialog.tsx`的`uchg`仍阻止详情页候选补丁进入正式源码；本地bootstrap API 404尚未恢复。因此仅本地单鱼与代表性两/三鱼验收PASS，不能宣称所有物种或线上用户已验收。证据`evals/AQUA_M2_HOME_SINGLE_FISH_PRODUCT_QA_20261201.json`。

### 2026-12-01 · 家庭鱼已审参数一致性 P0（局部PASS，完整发布HOLD）
- **真实用户样例PASS**：迷你鹦鹉鱼＋金波子两设备(1280/390)选鱼卡的温度/pH已审与未审层级、身份HOLD与下方领地风险说明一致，React错误0/入缸0；另四组两鱼／三鱼真实Chrome回归PASS。
- **源码及TSX语法PASS**：三个选鱼入口改为已审来源；单鱼卡缺专属水温/pH/缸容量时不再从原图鉴默认数生成假绿；新增摘要有按鱼memo，避免搜索每次键入都重新计算审定事实。
- **未完成/HOLD**：单鱼卡实际浏览器独立验证由于机器高负载超时；专项完整TypeScript noEmit超时；Vite本地后端bootstrap两个API返回404，尚未验收真正后端数据；完整构建、受保护Preview/Safari、Production均未执行。不能以旧回归PASS替代新源码的全量验收。没有新增科学批准或PairRule。证据`evals/AQUA_M2_HOME_APPROVED_FACTS_SELECTION_UI_20261201.json`。

### 2026-12-01 · 旧图鉴 pH 假已审来源保护：定点科学安全PASS，发布HOLD
- **PASS**：身份已知但没有可显示已审 pH 的企鹅灯＋金波子正反两鱼选择、物种级与实际缸共4例，不得出现旧 `ph_range_gap/ph_range_overlap` 假 reviewed 规则。旧商业品系身份HOLD正反×两入口4例、已审宝莲灯＋熊猫鼠 pH 边界谨慎均仍PASS；专项 TypeScript0错误、原 `PASS_TASK_SCOPE`。
- **HOLD**：由于Mac运行高负载，当前源码浏览器截图场景仅桌面1280已通过，手机390等待搜索框超时；新变更之后的完整两鱼／三鱼/保存及构建未全面验收，不能继承以前的全PASS作为新版本的全PASS；全 lint 历史错误未收敛，Production及Preview未发布。无科学新增批准、真实入缸及云端写入。证据 `evals/AQUA_M2_HOME_REVIEWED_PH_PRESENTATION_GUARD_20261201.json`。

### 2026-12-01 · 家庭混养截图并行改动增量质量验收
- **PASS**：当前原用户配对迷你鹦鹉鱼＋金波子，390/1280真实Chrome已审风险展示、身份未核条件与行动层级；两顺序×物种/实际缸共4条pH假审核负例及真实领地风险保留；已审三鱼、另外四组常见两/三鱼、用户/系统资料缺口两例、备选保存/重算均PASS。新pH测试fixture显式Aquarium类型，专项TypeScript 0错误。
- **HOLD/未声称**：完整`npm run lint`依然存在非本轮来源的历史TypeScript错误、旧兼容性测试期望假绿灯不符合已审pH边界事实。未跑全构建，也未发布Preview/Production或完成远端Safari与SSO验收。数据源许可、真实入缸和Field Authority门禁不变。复测回执`evals/AQUA_M2_HOME_RESULT_PH_POSTSEAL_TYPECHECK_20261201.json`。

### 2026-12-01 · 并行产品UI+科学来源边界一体回归（非远端发布）
- 本地PASS：身份未核旧pH假性已审比较已保护，金波子已审温度/pH继续呈现；截图两鱼桌面1280/手机390展示已知领地风险、待审品系与单鱼水质，并提供换鱼/保存两项主操作，实际引擎仍insufficient_data。回归另4两/三鱼组合、2类用户／系统不足原因、真实保存与三鱼重算PASS，实际入缸0。
- 原独立证据：evals/AQUA_M2_HOME_IDENTITY_HELD_PH_GUARD_20261201.json及evals/AQUA_M2_HOME_RESULT_CARD_DECISION_FIRST_20261201.json；收敛证据evals/AQUA_M2_HOME_PH_RESULT_CARD_CONVERGENCE_20261201.json。旧admin impact温度断言仍未验过、全构建未跑、远端未发布，明确保留HOLD。

### 2026-12-01 · 身份未核商业品系的pH来源可信度门禁（真实两鱼与设备回归PASS）
- PASS：迷你鹦鹉鱼sp_0021身份HOLD，原图鉴pH7–8不能标为已审家庭水质；金波子sp_0016确有已审水温24–28°C/pH5–7.2。sp_0021与sp_0016两方向species_only+tank共4例均不再产生reviewed ph_range_gap或ph_range_overlap，已审territorial_conflict保留，tank总体insufficient_data和原添加权限不变。
- PASS：已审核边界常见组合宝莲灯＋熊猫鼠仍保留原ph_range_edge_overlap风险；Chrome 1280/390真实截图配对、另4组两鱼三鱼、2种“用户鱼缸条件vsAqua专业证据”操作与原三鱼水温回归通过，实际入缸0。
- HOLD：本地完成未部署任何Vercel/Production，其他非身份未核的旧pH原图鉴比较是否可误标reviewed需另外有边界的产品回归。旧admin impact测试温度断言不满足（与本次pH检查不同，尚未确认历史基线）；不能声称完整构建门禁关闭。证据evals/AQUA_M2_HOME_IDENTITY_HELD_PH_GUARD_20261201.json。

### 2026-12-01 · 用户实际截图同配对身份与已有资料分层验收
- PASS：原字段库金波子sp_0016已审24–28°C/pH5–7.2；迷你鹦鹉鱼sp_0021商业品系身份HOLD，不能据原种参考数值算共同交集。已审核领地风险仍保留，实际缸原insufficient_data不放宽。
- PASS：Chrome桌面1280与手机390现实选两鱼，“为什么”单独解释身份HOLD、结果强调已知领地风险、“共同水质”注明金波子自己的已审范围与两鱼交集未核、行动由Aqua核实身份且能保存备选。React运行错误0、实际入缸0。原两/三鱼四组、鱼缸输入不足两组、备选保存及审定科学风险回归PASS。
- HOLD：历史原图鉴ph_range_gap reviewed标记与商业品系身份HOLD的科学适用性需独立检查；不能自动宣称已审pH冲突。未发Vercel/GitHub/Production。正式证据evals/AQUA_M2_HOME_MINI_PARROT_GOLD_RAM_SCREENSHOT_20261201.json。

### 2026-12-01 · P0不足原因用户/系统责任分离（本地真实UI PASS）
- **真实诊断PASS**：Focus60 240对、全fishData486条目1458对无缸物种级抽样均无`insufficient_data`；含用户实际缸时月光鱼+樱桃灯缺尺寸则`tank_volume_missing`→不足，不能称物种资料缺失；有缸尺寸后直接配对审核及水质、阶段缺口仍可使入缸`insufficient_data`，不能自动变绿。
- **真实Chrome 390/1280 PASS**：移动390“缺实际鱼缸条件；这不等于物种资料不足”并提示填写长宽高；桌面1280显示用户水质/生命阶段动作与系统直接配对审核责任；两场保留原`insufficient_data`和真实入缸0。原四对/三鱼真实动作、备选保存、科学安全回归均PASS。
- **发布状态明确HOLD**：这次只改本地混养展示与测试，原科学字段Reviewer/Field Authority/PairRule不动；Production旧发布与受保护Preview未更新，因此不能把本地PASS说成用户当前线上页面已好。证据`evals/AQUA_M2_HOME_INSUFFICIENT_CAUSES_20261201.json`。

### 2026-12-01 · 家庭养护产品真实里程碑：Focus60资料审计＋有用的两鱼/三鱼建议
- **Focus60已审数据可展示PASS（不是全领域完成）**：水体60/60、温度60/60、pH51/60、GH34/60、空间59/60、成鱼体型60/60、性情51/60；能给具体最低群养数量的仅27/60（其余33不可把群游实验数/行为表述当最低数）。六项基础已审展示43/60，逐鱼JSON/CSV可复跑。
- **真实用户交互PASS**：桌面1280与移动390 Chrome上的宝莲灯+熊猫鼠(pH边界)、迷你鹦鹉+神仙鱼(追鳍/领地)、孔雀鱼+公子小丑(淡海水不兼容)、红绿灯+熊猫鼠+红鼻剪刀(三组配对/群体数量不够)均显示准确原因与**具体的可执行下一步**。三鱼各选1时以原核最低数8/6/10逐项提示，绝不自动入缸；已有390/1280心仪备选保存和三鱼重算回归PASS。240对Focus60初筛样本绿50/黄119/红71，其中22初筛绿有缺资料，仍不可作为实际入缸批准。
- **详情页待修/HOLD，不能伪称完成**：真实手机React迷你鹦鹉鱼新手区身份未核专业区仍展示旧20–28°C、pH7–8；企鹅灯新手22–28°C与专业旧23–28°C不一致。源码`src/components/SpeciesDetailDialog.tsx`受Mac`uchg`保护、受控普通编辑被拒；SHA锁定补丁隔离TSX解析通过，**未写回正式页面，也未有补丁版本的真实浏览器验收**。需要受控权利接纳再开展390/1440 Safari/Chrome验证，不得绕过保护。
- **安全界限**：此次只修改一处混养展示与新增只读评测/补丁，科学字段正式新增0、PairRule0、真实入缸0、GitHub/Preview/Production均未发布。证据`evals/AQUA_M2_HOME_FOCUS60_PRODUCT_QA_20261201.json`。

### 2026-12-01 · 家庭观赏鱼产品验收标准（新增目标，不能提前标PASS）
- **覆盖：** 对Focus60逐种核对已审及可合法引用的家庭水体/温度/pH/必要GH/成鱼尺寸/水体空间/数量/性情等资料，区分已审事实、带条件建议、待签核和野外研究只读观察。先交付真实家庭档案，不要求26份原始科研都签核才可展示普通家庭知识。
- **安全判断：** 在真实两鱼/三鱼页面对温和、谨慎及严重不推荐组合验证合理四档、明确水质空间数量和行为风险、解释来源与可执行下一步；证据不足时保持适当谨慎/不足，不能为消灭不足强行提高绿灯。
- **用户闭环：** 真实选鱼→查看家庭场景依据→改温度/水量/数量→共享引擎重算→保存备选与刷新读回；记录有效回答率、事实准确率、风险拦截和用户操作成功，不以科研来源数量为成绩。
- **不变门禁：** 新增决定性专业字段仍须科学审核、商业使用许可及原Field Authority；野外研究只作重大风险例外，真实入缸继续由原PairRule与完整缸条件独立批准。此标准是新任务验收目标，并非已完成验收。

### 2026-12-01 · M2 Focus60余16槽商业数据源负例/608原出处科学权利分层
- **PASS／精确原文归属高置信而不能自动发布**：Pereira等2007 Neotropical Ichthyology Table2原记录物种、N=68、fishes 2.674%与TroPhish608内容及1999–2003时间一致；SciELO原论文页面CC BY-NC 4.0，与TroPhish汇总CSV CC BY 4.0并非统一许可。尚缺原source_id官方crosswalk、研究对象到家庭鱼缸具体捕食适用性和记录级商用签核，全部**HOLD**。
- **PASS／16字段已存结构化源查重**：AquaCompat/USGS 0、Neotropical精确身份或生态code 7(不能证明领地或捕食)、Tankmate仅身份1、FishBase私有CC BY-NC摄食线索5(具体命名猎物0)；**本次新商用可审字段0，Reviewer READY0、Field Authority新批准0、混养PairRule0、模型/生产写0**。GloBI接口HTTP403，不宣称匹配。以已审真实两/三鱼历史回归为基线；无新增正式字段不能声称新的判断差异。
- 可恢复证据`evals/AQUA_M2_FOCUS60_16_SOURCE608_REVIEW_20261201.json`和逐字段`evaluation/product/aqua-m2-focus60-16-license-scoped-bulk-recheck-20261201.json`/CSV。

### 2026-12-01 · M2余17字段／TroPhish开放源校验（待审观察数据，不是专业Field批准）
- **源文件PASS**：Zenodo版本13905414公开元数据许可CC-BY-4.0、12.35MB原CSV MD5`df5ddf63…`与出版记录一致；54,750条/982鱼精确学名扫描、17目标字段中1字段命中，其他16未命中（不做属级推断）。命中`sp_0062/predation`的9条饮食观察包括`fishes` 2.674% (volume)，源`608`、流水观察1999–2003。
- **科学与权利HOLD**：精确饮食观察不等于水族箱内捕食关系，源608原文书目/上游数据再使用权和真实物种阶段需独立核对；原Reviewer合格送审0、Field Authority新增审批0、正向PairRule0。未改现有混养判断；下一次有正式批准新字段才做2/3鱼判断变化、来源、保存刷新实际验收。证据`evals/AQUA_M2_FOCUS60_17_OPEN_SOURCE_SCAN_20261201.json`。

### 2026-12-01 · M2 60鱼26直接科学字段：真实批量预审与产品保护回归
- **PASS／来源候选限定**：原7源线索，另1条已存原出版社历史种群研究观察和1条未获权利/科学签核的鱼类繁殖实验数值仅作关联；17字段缺精确来源，Wikidata身份匹配14种不升级养护建议，Tankmate表2字段未独立获批。逐字段记录来源、原页、许可、适用性及阻断，原Reviewer队列不增第二套。
- **Reviewer HOLD（真实执行）**：原独立Reviewer对Focus26 verify-only返回`NO_ORIGINAL_FIELD_CLAIM_WITH_SCIENCE_SCOPE_READY`，实际READY0、模型请求0、Field Authority批准0、PairRule0、云/生产写0。
- **既有功能PASS而新字段差异不适用**：3条真已审鱼在25°C为红、22°C为资料不足，修改水温不伪造正向PairRule；Chrome1280/390三鱼重算、替代与备选保存PASS、入缸0。新增正式字段为0，因此不得报告用户新混养判断改善。证据`evals/AQUA_M2_FOCUS60_26_BATCH_EXECUTION_20261201.json`。


> **ACTIVE CURRENT P0 · 混养 M1→M2**。验收标准和通过状态见下文的正式记录。
### 2026-12-01 · P0-2 受保护 Preview 线上静态与 API 负例
- **STATIC PASS（有限）**：精确32文件v2 JSON SHA真实线上读回匹配，3个网页路由返回SPA HTML，部署JS/CSS/favicon分别HTTP200且MIME正确；不能从HTML入口得出React交互成功。
- **API FAIL**：`/api/v1/compatibility`实际返回HTTP200 **text/html** 而非API JSON，与无Serverless Functions一致；禁止计入后端验收。
- **REMOTE SAFARI HOLD**：真实在线10项未在认证浏览器运行；同版本地Safari10/10独立已通过。SSO/Production/GitHub没有变更。证据`evals/AQUA_P0_2_VERCEL_PREVIEW_STATIC_SMOKE_20261201.json`。

### 2026-12-01 · P0-2线上受保护版本读回 PASS／Safari真实操作 HOLD
- **PASS**：已通过Vercel原生受保护GET校验线上`/__aqua_release.json`真实HTTP200、32文件v2 SHA`e3272f472309…`相同，`/compatibility`真实HTTP200并返回AquaGuide HTML。短时验收分享链接已请求撤销，SSO全局保持开启。Production原部署不变，未推GitHub。
- **HOLD**：线上真实Safari被SSO保护；向本地测试进程传递临时授权数据遭安全阻止，未绕过。远端10项动作未执行，不可复用本地10/10冒充线上验收。必须获合法同域授权浏览器会话后再执行。原构建无Serverless Functions，后端API不在本次页面验收范围。证据`evals/AQUA_P0_2_VERCEL_PREVIEW_REMOTE_SAFARI_20261201.json`。

### 2026-12-01 · P0-2受保护Vercel Preview发布完成（READY；实际线上浏览器HOLD）
- **PASS**：使用用户明确授权、无GitHub推送的直接文件部署，远端`dpl_ANckGXAo14oYwRY8ofy1fdP8wwbd`状态READY，Build日志核对32文件v2源码SHA`e3272f472309`，部署`target=null`且alias=[]，SSO启用。Production单独列表仍指向历史`dpl_BHGXReAQyaKdBjWo7gdEnt6v9n`，无生产替换/写库。
- **HOLD**：真实macOS Safari访问部署URL触发Vercel SSO登录；尚未通过认证访问保护下的JSON版本接口、远端实际UI及10项完整交互，不能以本地独立预览Safari通过替代。构建日志明示未识别Serverless Functions，RAG/API相关流程不属于本次Preview通过范围。保留保护、认证后继续准确版本验收。证据`evals/AQUA_P0_2_VERCEL_PREVIEW_20261201.json`。

### 2026-11-30 · 现运行的 P0-2 精确32文件 v2 本地 Preview 验收 PASS
- **通过**：`http://127.0.0.1:3140/compatibility` 的实际返回200、`/__aqua_release.json`证实归档SHA `e3272f472309`、Chrome1280/390与真实Safari18.3 10/10项操作；安全隔离缸26°C设置保存并返回相同鱼种组合，真实自动入缸0，完整构建安全Guard不变。此验收对象是隔离版本3140，**不是3135全部Dirty开发工作区**。
- **远端尚未验收**：Vercel最新已知Ready Preview SHA`5f573a7d`早于本版本，不能标新版本已在线。必须独立获得受保护Preview发布权限、实际发布v2精确代码并确认部署SHA、URL和Safari真实操作。Production独立审批；项目明确`continue_or_advance_means_publish: false`。证据`evals/AQUA_P0_2_V2_LOCAL_PREVIEW_20261130.json`。

### 2026-11-30 · P0-2精确32文件v2本地发布安全验收（TECHNICAL PASS；REMOTE HOLD）
- **PASS：** 旧32文件归档仅有两个构建/图片展示文件修复并更新精确SHA `e3272f472309`。Vite注入经权限和SHA验证的图片路径，不向浏览器暴露81条内部审核记录。原图片发布Guard正反11/11，Vercel等价`npm run build`，70+JS文件审核字段泄漏0，输出未授权养护图片0，源码map0；Chrome1280/390，真实Safari18.3 10/10（正式预览种子入口）和0自动入缸。原47,278对混养状态与warning规则SHA继续由未变更域层保证。
- **HOLD：** 32文件中的内联SVG来源/使用权未取得外部签核；继承自原HEAD的公共图片版权与第三方依赖授权不以构建PASS代替批准。远端保护Preview尚未申请发布、Production单独审批。实际证据`evals/AQUA_P0_2_RELEASE_32_V2_SECURITY_20261130.json`。

### 2026-11-30 · 精确32文件P0-2发布候选本地验收（PASS／远端独立HOLD）
- 源码可恢复：原`500e60f9`HEAD＋32个SHA登记文件，覆盖包`5162251486fb…`，其他27项研究/RAG/无关修改均不纳入、正式Dirty成果保留。独立Vite构建和图片发布Guard PASS（81项0批准，构建0张未授权手绘图）。
- 业务/科学/Safari：308种鱼47,278对逐对状态及warningCode SHA和正式当前完全相同（3366/33053/10859/0），已审行为未丢。精确tar构建的Chrome1280/390及真实Safari18.3全部10项真实操作PASS，温度26°C保存/同缸同两鱼返回、心仪备选不自动入缸。
- 3135本地版本提示PASS；32条发布文件独立范围/权利/安全接纳和远端Vercel Preview尚未批准。Production与GitHub写0。完整证据`evals/AQUA_P0_2_RELEASE_32_ACCEPTANCE_20261130.json`。

### 2026-11-30 · P0-2四阶段最新验收
- PASS：完整59文件独立图片Guard构建，81条0批准→实际发布0张；3135本地版本指纹/Git HEAD分离、变更提醒、真实刷新；Chrome1280/390混养操作、390版本标识不溢出。
- HOLD：隔离静态Safari首鱼候选输入，WebDriver元素点击和标准指针动作在正确命中目标后均无DOM点击事件，已选物种保持空；该结果不能代替真实Safari产品验收。三路由41变更＋整站18变更的必要性及来源权限尚待独立发布签核；远端Preview/Production均未发布。证据`evals/AQUA_P0_2_PREVIEW_REFRESH_20261130.json`。

### 2026-11-30 · P0-2 HEAD+精确源码覆盖候选（ISOLATED BUILD + CHROME PASS / SAFARI & RELEASE HOLD）
- `src/main.tsx`整站esbuild静态运行闭包518，HEAD差分57文件，SHA完整清单与可恢复覆盖tar逐项57/57；不是整个3559 Dirty的复制。隔离HEAD源码+57覆盖包构建Vite PASS，真实Chrome1280/390混养操作、替代鱼/图鉴/保存不入缸PASS。
- 受控候选**不能发布**：45跨域源码未独立审，HEAD默认Vite缺当前图片许可guard，type-only/API/静态资产尚无完整发布签核；隔离构建Safari尝试间出现首鱼选择等待超时和26°C按钮点击不可交互，未取得全链PASS，不得自动推断已解决。证据`evals/AQUA_P0_2_ISOLATED_BUILD_20261130.json`，下一验收集中依赖边界与隔离Safari First Divergence；GitHub、Vercel和Production写0。

### 2026-11-30 · P0-2 真实Safari本地功能验收 PASS／受保护远程Preview版本验收 HOLD
- **本地真 Safari**：Safari 18.3 macOS独立WebDriver，1280／390 viewport，10项功能真实操作PASS：选鱼/重算、替代物种展开/替换/图鉴、操作与建议独立、收藏备选、隔离测试缸水温26°C保存返回、尺寸设置、无自动入缸，390无横向溢出。证据`evals/AQUA_P0_2_REAL_SAFARI_20261130.json`。
- **待验收，绝不冒充已发布**：Vercel当时最新READY Preview源自2026-10-23的旧SHA，不含本轮P0-2本地Dirty。必须先受控建立版本候选并取得远程Preview发布授权，再用Safari验证精确SHA及真实URL。Production/GitHub写0，见`evals/AQUA_P0_2_PREVIEW_VERSION_GATE_20261130.json`。

> **P0-2最新核心交付：LOCAL PASS／Safari Preview HOLD／Production HOLD**。真实验收覆盖独立建议区/操作区；调整选鱼、替代鱼打开图鉴与替换重算、原鱼缸参数编辑保存返回、备选保存刷新；核对每次修改后同一引擎重算、来源可查看、桌面移动布局正常，真实鱼缸记录不自动增加。不能以科研扩张或添加规则替代该体验验收。既有证据 `evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。

### 2026-11-30 · 结果操作入口独立与真实用户闭环（LOCAL PASS）
- 用户只在独立操作区触发选鱼／替代鱼／鱼缸条件／保存备选；建议区没有操作按钮。Chrome 1280和390真实点击：选择新鱼即时重算、替代鱼列表展开/替换/图鉴、保存刷新无鱼缸写入、移动端无水平溢出均PASS。
- 隔离Preview鱼缸水温26°C写后读回、返回源两鱼ID和同一鱼缸ID；独立水质与尺寸设置能打开真实编辑器，保留原直接加鱼审批；旧三四鱼、独立来源、完整build PASS。未验Safari/Production，未发布。证据`evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。

### 2026-11-30 · P0 复用原已审行为字段与 RAG 自然问法（LOCAL PASS，SCIENCE/PRODUCTION HOLD）
- **可重复的基线及差分**：原10,961组仅目录标签黄→剩8,848组；2,113组重新标为正式CatalogFieldReviews支持的具体**物种/生命阶段/情境警告**（仍黄），涉及当前剩63鱼／优先60中3鱼。全308鱼47,278对绿3,366、黄33,053、红10,859、不足0，红色总量和原硬规则code不变，invalidGreen0。`scripts/audit-aqua-10961-catalog-behavior-reviewer-batch-20261130.ts`及`evals/AQUA_COMPATIBILITY_10961_LABEL_ONLY_BATCH_DIFF_20261130.json`。
- **负例／来源／入缸**：`scripts/test-aqua-catalog-reviewed-behavior-reuse-20261130.ts`证明蓝曼龙／糖果KOI斗鱼／红剑鱼／麦穗鱼的既有正式字段具具体情境且可通过原已审source URL展示，红眼灯的无风险空列表不被自动当安全依据，跨水体和捕食原红保留，实际加鱼权限无新增。
- **RAG可见一致**：`scripts/test-aqua-rag-freephrasing-compatibility-20261130.ts`对12种不同问句的最终SSE正文、exact ID与顺序、scope、ruleCodes和引擎status对齐，9种喂食/外观/观察攻击等非配对问题不走确定性配对分支，模型调用0；原8情境也通过。Chrome1280/390两三鱼与替代鱼跳转、保存、完整构建通过。尚非真实Production/付费模型/Safari全语义验收，也不表示任何科学新批准、数据库入库或部署。

### 2026-11-30 · 目录性情 P0 和 RAG 同源可见回答本地回归（PARTIAL PASS／待线上验收）
- 全量47,278对：green 3,301→3,366、caution 33,118→33,053、hard red 10,859不变、insufficient 0。0条仍使用旧通用`catalog_temperament_caution`；只由目录标签引发的未核黄色仍10,961对（有依据的物种层领地/追鳍/捕食情境继续黄，不称作已批准直接PairRule），严禁“全量性情黄灯解决”或强制绿。
- `scripts/test-aqua-compatibility-temperament-rag-parity-20261130.ts`校对完整已审硬阻断code、0无效绿色、低领地例外和仍未批准的真实鱼缸加鱼；8种指定两／三鱼组合，RAG实际最终SSE `result.text`与投影严格一致，同ID、scope、domainRuleCodes，模型调用0。旧mini PASS。原`test-compatibility-engine-usable.ts`为旧目标宝莲灯熊猫鼠pH单边界返回HOLD，本轮正确保留谨慎。
- Chrome1280/390混养结果、红黄替换、替代物种正式图鉴、3→2→4水质、来源、保存刷新及真实鱼缸写入0回归PASS；`npm run build` PASS，仅原分包警告。尚未验真实线上自由问法RAG、Safari和Production，不改科学正式批准／Supabase／Git部署。证据`evals/AQUA_COMPATIBILITY_TEMPERAMENT_RAG_PARITY_20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 · 本地完成“仅审核待完成造成假性黄灯”第一阶段／发布待审
- 47,278对全回归绿**3,301**、黄**33,118**、红**10,859**、不足**0**；原7,090对仅science-pending警告分别转换为2,830对部分证据的理论绿和4,260对有明确身份/目录温度/pH交集问题的谨慎；纯“审核等待”黄色已0，所有原红色阻断与核心已审规则code不变。绿不是入缸许可，新批准科学字段0。证据`evals/AQUA_COMPATIBILITY_47278_FALSE_YELLOW_REGRESSION_20261130.json`。
- 不推荐时展示风险对应的分缸／单养建议，候选不凭空编造；已审条件筛选的2–3条替代鱼可一键替换重算、跳转原图鉴物种；Chrome 1280/390真实浏览器谨慎与不推荐均通过，真实鱼缸写入0。脚本`scripts/test-aqua-compatibility-alternative-navigation-browser-20261130.mjs`。
- **仍OPEN**：仅目录性情黄灯19,713对的真实风险分层、308鱼所有替代场景覆盖率、RAG回答与计算器最终可见一致性，以及未进行的Safari/生产验收。不得把本地PASS称为线上发布。

### 2026-11-30 · 新产品P0验收口径：混养308鱼全量四档分布、理论/tank分层、替代和RAG一致
- **已完成基线，不代表功能目标全PASS**：486总目录有308鱼和178其他实体，鱼鱼有效分母47,278；实测绿471/黄35,948/红10,859/不足0；271鱼零绿。黄灯只`screening_science_review_pending`7090，只`catalog_temperament_caution`19713，其他真实/情境风险9120，无warning25。需对照每个来源规则逐项排查假性黄灯，而非继续制造数值审批或把红改绿。证据`evaluation/product/aqua-compatibility-308-fish-four-verdict-matrix-readonly-20261130.json`。
- **指标1（待完成）**：理论初筛只有基础水体/温度/大小/性情不可确定时才发`insufficient_data`，低于5%的目标当前就鱼鱼分母已为0%；关键新重点是绿色覆盖并保留全部真实红阻断，待科学审核的证据层级独立呈现，明确不把基础初筛当成入缸许可；pH/GH边界现黄不得强行绿。
- **指标2（待完成）**：`species_only`基于物种事实直接出结论，免实际鱼缸和个体鱼龄；`tank`同时展示理论结果与具体鱼缸未核项、绝不以缺长宽高抹掉理论结论或绕过加鱼安全门禁。
- **指标3（待完成）**：红/黄提供2–3个经过保守筛选且可点击替换的待核验候选，若无合格候选不假造"安全替代"；原服务现仅focus60且不代表正式许可。
- **指标4（待完成）**：计算器和`scripts/aqua-rag-m0-typed-runner.ts`共用原引擎，必须对同一物种ID/同一scope和已审事实做可见回复100%定性/主冲突对账，不能仅凭共享函数宣布最终语言输出已验收。

### 2026-11-30 · ACTIVE CURRENT P0 混养M1→M2 · 原正式Reviewer对历史PDF独立版权页的来源核验（LOCAL PASS／SCIENCE REVIEW HOLD）
- 研究对象：`sp_0473/territoriality`／`Nannostomus beckfordi aripirangensis`，原 Naturalis Beaufortia 1957 PDF18页 SHA `b73f731e5444e55966e2a1c8e009fe97c14f6787ba77f4635e1a64c3ad9c3e35`、出版授权页 CC BY4 SHA `4ea6c49a15250dc49508887b7f06704cc503406926b20d3e24e6db1445b8478f`。原`run-aqua-m2-independent-field-review.ts --verify-only=true`隔离真实任务来源1/1通过，16项错论文、错学名、错许可、改原句、错页码、冒充审批负例拒绝；无正式95队列状态变更、无付费/本地模型请求、无QA临时原文件残留。原PDF页码策略和HTML验收回归PASS；Chrome1280/390三鱼GH阻断保持、四鱼6对、完整npm build PASS，修改目标TS0错（仓库旧46）。一手论文许可可核但群体最低饲养数／1982雄鱼领地对照科学评估、最终记录级权益与FieldAuthority未签核；不可称科学字段新批准。证据`evaluation/product/aqua-m2-beckfordi-original-reviewer-verified-only-receipt-20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 混养M1→M2 · CC BY原始科学研究回补与物种表Group权利边界（LOCAL PASS／APPROVAL HOLD）
- `sp_0473/territoriality` 原无任何适用来源线索，新增原始Naturalis研究候选 `m2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality`，源为Wickler1957 Beaufortia18页可解析PDF、SHA `b73f731e5444e55966e2a1c8e009fe97c14f6787ba77f4635e1a64c3ad9c3e35`、原件元数据CC BY4和ITIS163100异名桥。报告严格保留800L/75cm/24°C混合鱼缸、成年雄鱼争斗但当时未见占领地，与1982研究同种雄鱼争斗占地的条件差异；不产生跨鱼种正向规则、普遍无领地/“6尾科学最低”结论。新增来源线索后原无来源19→18，仅**科学来源候选**变化，原26审批缺口仍26/READY0，科学审批0。Tankmate HTML now核验物种表本身Group字段与站点CC BY声明匹配，但FAQ文字权利和上游独立性仍HOLD，真实来源表被篡改即使SHA重算也拒绝。科学源12负例、HTML 32负例、原PDF/HTML Reviewer E2E、桌面1280和390三鱼硬冲突及四鱼回归、完整npm build PASS，修改文件TS0新错（其他原仓库46）；未付费/写Prod/发布。证据`evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 混养M1→M2 · 原Reviewer统一HTML/PDF原件验证（LOCAL PASS／FIELD APPROVAL HOLD）
- 原`run-aqua-m2-full-reviewer-pipeline-20261128.ts`和`run-aqua-m2-independent-field-review.ts`均可识别显式`html`／原`pdf`；原PDF出版物/页码验证与付费审批保持不变。对两真实Tankmate物种HTML、官方terms与how-we-check共4原件逐一核SHA、唯一Taxon学名和对应FAQ原主张、条款与上游版权声明；22项错SHA等负例＋8项**篡改内容但重新计算有效SHA**的伪原文负例一律拒绝。隔离原Reviewer联合验证2 HTML＋2原PDF通过，sp0473已对接原sourceId但仍 `COMMERCIAL_RIGHTS_HOLD`，sp0470新增养护draft没有合并Zenodo研究主张。原Reviewer `--verify-only` HTML通过并有6项额外严拒负例，无模型/ledger写入；原95仅sp0458 PDF ready1，重点26 ready0、科学/记录级审批0、6+不是通过的群体最低数量。Chrome1280/390三鱼、移除重算、四鱼和已审GH不重叠回归PASS；`npm run build`PASS/修改目标TS0错（历史无关46）。私有完整HTML仅QA隔离短时存在且完成清理，不进入正式Git；不等于真实线上数据已批准。证据`evaluation/product/aqua-m2-original-html-reviewer-bridge-20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 混养M1→M2 · 两精确HTML来源ID回接（LOCAL PASS / SCIENCE HOLD）
- 原 `sp_0470/social_behavior` 的Zenodo研究观察citationId仍唯一，另有Tankmate exact binomial draft来源 ID `m2-tankmatechecker-2026-h-herbertaxelrodi-care-social`；`sp_0473/social_behavior` 的原Reviewer已引用 ID `m2-tankmatechecker-2026-nannostomus-beckfordi-social`与Catalog来源注册一致。正式物种网页原始HTML SHA、JSON-LD Taxon与FAQ段落SHA在原26候选附件逐条绑定。无重复Review任务，无将研究N或站点6+假转家庭养殖最低数。原Reviewer PDFs-only合同使2 HTML字段保持`ORIGINAL_EVIDENCE_HOLD`，当前26 Reviewer-ready0，scientific/rights/Authority签核0，模型0。13新增负例与原26/60QA PASS，现行Chrome两三四鱼+移动端及完整build PASS。旧浏览器测试固定已废弃“🟠资料不足”文案超时，仅属测试断言不兼容；未改判定，未生产上线。证据`evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 混养 M1→M2：原Reviewer 60种26槽: 2份原页版指纹与权利门禁（PREFLIGHT PASS / APPROVAL HOLD）
- 基于实际原Review Intake26槽和全95 Reviewer执行器实读：7个源线索不等于具备Reviewer先决证据；26个READY=0，全95仅玻璃猫鱼研究观察1条READY（非本60）。官方站点`https://tankmatechecker.com/terms/`、`how-we-check/`、`fish/black-neon-tetra/`、`fish/pencilfish/`四HTML已成功下载、SHA256记录；学名精确 `Hyphessobrycon herbertaxelrodi`/`Nannostomus beckfordi`，站点自有物种表标CC BY4但图片例外，自述核对过FishBase NC和Seriously Fish，不擅自批准上游导出权利和`6+`最低饲养数。2字段现仍`ORIGINAL_EVIDENCE_HOLD`/`ORIGINAL_VERIFIED_FIELD_PASSAGE_MISSING`，原候选sourceId与原Reviewer已登记ID未直接一致，不凭引用自动晋级。防伪审批等11反例、原26/60 QA PASS。未执行独立付费Reviewer、FieldAuthority、Supabase或线上发布，不能声称本轮新专业字段已覆盖。证据`evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json`。

### 2026-11-30 · P1已混养实际观察和科学判断独立（本地PASS）
- Aqua混养页当且仅当目标鱼缸实际登记至少2种不同原住鱼时，允许记录当前观察，显示原科学风险不变；未加鱼候选仅为计划。Chrome1280和390真实隔离网页正常报告与异常报告分别写原`observationRecords`和`careEvents`，保留鱼种数量快照、日期与`changesCompatibility=false`；刷新数据保留。症状勾选时禁止按“未见异常”保存；异常进入原诊断；仅1种鱼的负例拒绝。白云金丝＋孔雀鱼＋红绿灯风险原GH冲突仍“不建议”，stocking列表与风险覆盖均不变。原308/三四鱼对比、添加鱼焦点回归、完整build PASS，变更目标TS0错/仓库历史46。未验证Safari/正式发布，无科学/生产写。证据`evals/AQUA_ALREADY_COHABITING_OBSERVATION_SEPARATE_RISK_20261130.json`。

### 2026-11-30 · 混养 P0 已审共性条件与原引擎风险对照（本地真实网页 PASS）
- **用户可读顺序**：已选物种照片+水温/pH/GH/习性基础卡 → 仅已审数据的三项共同条件 → 原引擎整体结论、主因与调整 → 折叠全部2鱼配对及来源。白云金丝／孔雀鱼／红绿灯三鱼3对、温20–22°C、pH仅7.0相接（不当稳定交集）、GH无共同范围、总体不建议；移除红绿灯后两鱼3项全有交集、显示更新。再加未审迷你鹦鹉第四鱼，温/pH待核、GH原已审部分冲突必须保留、4鱼6对。Chrome1280和390px无溢出/React错误，原308可搜/24常见、来源和候选保存刷新测试PASS；完整build PASS/变更TS0错（仓库历史46）。科学与入缸规则未改、Supabase/正式发布0。证据`evals/AQUA_COMPATIBILITY_REVIEWED_SHARED_WATER_COMPARISON_20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 仍为混养 M1→M2；鱼缸弹层焦点及RAG连续追问（LOCAL PASS）
- **鱼缸添加:** 隔离`/aquarium?preview=interactive`浏览器1280/390真实输入，Before侧栏每字重启`useEffect([isOpen,onClose])`引发blur/focus闪烁并失去焦点；After两种鱼连续输入且0 blur、Esc关闭焦点恢复、原鱼缸3种记录无写入。**编辑设置:** 目标水温编辑26仅为未保存草稿，焦点稳定、持久值25不变。**RAG:** 测试请求均在Playwright拦截并延迟回执；Before初开及回答3次`smooth scrollIntoView`，答复完成清掉生成中输入的下一问；After仅内部消息区滚动、0祖先滚动、生成期间可写草稿但不能并发发送，完成后保留输入，第二轮真实发送保留前两条历史，1280/390PASS。旧跨页搜索、顶部滚动和混养三鱼基础资料回归PASS；`npm run build` PASS，变更源TS0错/历史46。未验证真实付费模型长流或Safari/Production，科学入缸门禁不改。证据`evals/AQUA_ADD_FISH_CARE_QA_INPUT_SCROLL_FIRST_DIVERGENCE_20261130.json`。

### 2026-11-30 · ACTIVE CURRENT P0 仍是混养 M1→M2；输入焦点与滚动容器稳定性修复（LOCAL PASS / FULL APP PARTIAL）
- **Before：** 图鉴点击搜索后`setTimeout(100ms)`延时聚焦，快速中文输入“孔雀鱼”漏字成“雀鱼”；React状态updater副作用使同次打开触发2次`smooth scrollIntoView`。共用“顶部”按钮桌面同时滚动3个、手机2个根。**After：** 图鉴输入框render同步聚焦，桌面1280和390px点击立即输入“孔雀鱼”“迷你鹦鹉鱼”完整，0重定位/焦点丢失；共用顶部桌面1次滚动MAIN(499→0)、手机1次HTML(887→0)。全局/search、养护/care、混养两鱼后搜索均通过连续输入回归，原三鱼资料/结果无破坏。完整`npm run build` PASS，修改源TS0错（历史46）。只验本地3135；增鱼受登录/Onboarding阻断的页面、全RAG长时滚动仍OPEN；禁止据此宣布全站所有表单PASS。证据`evals/AQUA_INPUT_FOCUS_SCROLL_FIRST_DIVERGENCE_20261130.json`。

### 2026-11-30 · 用户已选物种基础资料优先（LOCAL PASS）
- 右侧一旦选择物种，应先见到按物种的水温、pH、GH、水域/水层、性格习性和空间，再见到简化整体混养结论，不恢复冗长规则多卡；三鱼3张卡、移除红绿灯实时成2张、第四鱼对数仍n(n-1)/2。白云金丝水温已审核18–22°C而非旧目录14–22°C，红绿灯GH1–2、孔雀鱼GH9–19、白云金丝GH5–19；迷你鹦鹉身份未决、GH与环境不伪造、目录温度标参考。Chrome1280/390无React异常和溢出，原分享/收藏刷新、阻断不入缸规则/来源折叠、308搜索/24常见回归PASS，完整build PASS/修改类型错误0，仓库历史46。仅本地，Supabase/生产/正式科学审批均无变更。证据`evals/AQUA_COMPATIBILITY_SPECIES_BASICS_BEFORE_RESULT_20261130.json`。

### 2026-11-30 · 混养结果简明首屏（LOCAL CHROME QA PASS）
- 只展示“能不能养 / 为什么 / 怎么调整”，最严重已审核风险优先于次要数量提醒，原审核规则不变；白云金丝＋孔雀鱼＋红绿灯整体“不建议”，2对GH阻断、1对谨慎。11条来源和全部3对在单个默认折叠区。移除红绿灯重新计算剩余2鱼（不修改实际鱼缸），3条备选收藏保存刷新读回、390px横向无溢出、用户可以返回选鱼、0 React错误。24常见鱼/308可搜/4鱼6对回归PASS，`npm run build` PASS，组件TS0错误/仓库历史46。无生产写入、无科学批准。证据`evals/AQUA_COMPATIBILITY_PLAIN_LANGUAGE_UI_20261130.json`。

### 2026-11-30 · 308鱼真实选择与多鱼诊断页面（LOCAL PASS）
- 用户截图：白云金丝+孔雀鱼+红绿灯不再误显示为仅A-B；原Domain一次计算三对，展示3/3单对状态、原因及全组合不推荐（红绿灯分别与另两鱼GH已审区间无交集），切换单对不改变总判断。四鱼6对、4→3→2更新、桌面1280和手机390px可见/无横向溢出、零React错误均PASS。迷你鹦鹉`sp_0021`可搜索、常见物种画廊24款、全308鱼目录搜索；M2原60种及26字段后台科研门禁未改，8负例PASS。`npm run build` PASS，变更文件TS错误0，全库原历史46。不可把物种初筛当入缸授权；生产部署/数据库写入均0。详`evals/AQUA_COMPATIBILITY_308_SEARCH_THREE_PAIR_UI_20261130.json`。

### ACTIVE CURRENT P0 · 2026-11-30 · 原60鱼26字段精确来源及许可范围收敛（SOURCE AUDIT PASS / SCIENCE HOLD）
- **2026-11-30 引用与正式复用分层回归：** 原26字段同一批次保留7来源核查/19字段匹配任务，加入只读引用候选，6字段已有精确来源链接可在回答中按主张直接引用，不以整库商用复制权为前置；站点访问、引用真实性需独立核对。8项负例禁止引用自动升级成`sourceTextOrTableReuseApproved`或`newFieldApproval`，测试PASS；正式审核0、PairRule0、生产0。来源已记录不等于全部RAG页面展示已验收。
- **308鱼开放数据私有写入验收（PASS）：** Aqua Supabase `aqua_import`真实新增两批：Wikidata CC0 105精确唯一QID，源许可数据库枚举`OTHER`但metadata保留准确`CC0-1.0`、rights_verified=true；TankmateChecker CC BY4 34精确物种、170个`scope_hold`候选、rights_verified=false（上游科学与合法性待核）。总量9→11批、624→763源行、278→448候选，新增行全部`exact_match`；`public.species`486、Profiles137、PairRules21、FieldReviews0前后不变，`aqua_import`不对anon/authenticated开放。USGS本轮仅许可/用途核对未入库，不能夸称三个站点都已导入。证据`evals/AQUA_M2_WIKIDATA_TANKMATE_SUPABASE_PRIVATE_IMPORT_20261130.json`。- **批次真实性：** 原26槽/14鱼，7原有线索与19原待匹配各自完整保留。读取校验原版FishBase`fb/v24.07 species.parquet` SHA256=`571c60b0b47cf50ca28d49b01b6abc17ab0506d8233e7ff41fb3c`，18/19字段对应精确Species行，12/13学名直接命中，但只有2个字段存在原文字义直接相关的非商用定性描述（Ref6398及12225）；`sp_0433` `Hemigrammus rhodostomus`→`Petitella rhodostoma`是身份候选，不能当作科学证据或自动改库。
- **合法来源：** TankmateChecker条款、来源说明、黑莲灯与铅笔鱼4页真实字节 SHA 已取，网站自声明CC BY4.0及自主编制；但本地旧源上游法律和科学场景未独立签核，源论文/原始PDF缺失。原审计安全断言26项/7+19/18原种行/2定性线索/1身份HOLD、来源sha及独立Reviewer 11项拒绝负例PASS。**本批新Reviewer任务0、批准字段0、正向PairRule0、模型0、生产写0**；此前3135 RAG QA PASS不受影响。证据`evals/AQUA_M2_FOCUS60_26_SOURCE_RIGHTS_FIELD_AUDIT_20261130.json`。

### ACTIVE CURRENT P0 · 2026-11-30 · 60鱼来源差分 × RAG真实混养回答修复（局部PASS）
- 同一真实60鱼26项直接专业缺口（14种鱼）保持7旧来源待核、19精确来源缺口；历史另一份19数值候选只和当前26相交`sp_0024/ph`、`sp_0452/ph`，后者实验繁殖pH不可推广为家养耐受值；0可签核新字段，0新PairRules。三个原报告回归连同12个负例PASS，不自动模型调用、科学批准或生产写入。
- 原3135 Typed RAG 首题迷你鹦鹉鱼＋天使鱼返回用时21.1s、最终质量FAIL且丢失四档结论/替代答复；新明确配对路径只复用原Compatibility Domain与来源，真实SSE：迷你鹦鹉＋天使鱼谨慎/4来源/QA PASS，迷你鹦鹉＋雷龙不推荐/2来源/QA PASS，宝莲灯＋熊猫鼠边界谨慎/4来源/QA PASS并说明替换而非加第三鱼。原LaunchAgent受控重启、HTTP200；4配对本地单测PASS；实际入缸权限不变；完整build PASS，新RAG目标TS0错/历史46。仅覆盖命名配对问题，不代表泛RAG/多轮全面PASS，Production与科学批准HOLD。证据`evals/AQUA_M2_FOCUS60_SOURCE_MATCH_AND_RAG_20261130.json`。


### ACTIVE CURRENT P0 · 2026-11-30 · Compatibility Engine 物种初筛与真实入缸权限分离（PARTIAL）
- **自动化：** 首批60种240对，28 compatible（仅初筛）/141 caution/71 not_recommended/0 insufficient；原54绿色中26个关键已审事实未就绪改为谨慎，绿色不带关键事实缺口。四个指定组合：迷你鹦鹉鱼＋天使鱼谨慎（追鳍/领地）、＋白金雷龙不推荐（捕食）、淡水＋海水不推荐；宝莲灯＋熊猫鼠因已审pH仅6.0边界相接为谨慎，未满足用户期望，明确保留HOLD。
- **既有正式保护：** 原正向PairRule与Field Authority不伪造，实际鱼缸`reviewSpeciesAdditions`拒绝无证入缸；435对顺序一致性、原正向证据门禁、候选推荐安全、mini单测PASS。候选樱桃灯/咖啡鼠/刚果美人仅为待核初筛，不批准直接配对。
- **工程：** 完整`npm run build`退出0，编辑相关TS错误0、全仓历史48；3135现存本地预览（HTTP200）1280桌面两/三鱼来源6/9、刷新保存/不误入缸PASS，390待审来源/保存PASS；数量各1尾谨慎→各8尾初筛可行真实网页变更PASS。RAG源码已共用规则但真实回答NOT TESTED；3135 LaunchAgent自动重启59945→74520，原Typed Pilot环境保持、HTTP200且桌面两/三鱼和390复验PASS；无Production/付费/科学批准。证据`evals/AQUA_COMPATIBILITY_ENGINE_SCREENING_VS_STOCKING_20261130.json`。


### ACTIVE CURRENT P0 · 2026-11-30 · 60种两三鱼真实网页 + 26原Reviewer intake 实测
- **真实Chrome：** 1280px熊猫鼠`sp_0443`+孔雀鱼`sp_0436`判资料不足/来源6，增加宝莲灯`sp_0432`后来源9但仍资料不足；收藏写入与刷新成功，原熊猫鼠6尾不变，候选没有入缸；390px原熊猫鼠+黑莲灯`sp_0470`资料不足，来源展开/收藏刷新成功，未以候选代替真实鱼。原结果使用已有Reviewed字段及确定性PairRule安全门禁；无新增绿色授权。
- **管理后台：** 默认26项、原95/旧20以及61/25/9各自仍可点开；1280/390浏览器0JS异常、0横向溢出，历史玻璃猫鱼原双PDF仍可展开，无新增审批按钮。旧20脚本已切换到显式历史筛选。Vite隔离完整构建PASS；TypeScript本次修改文件0错（根全库仍48项历史错）。
- **批次科学真实差分：** 26项/14鱼，14无Review、7原unknown、5草案；7槽已有来源但不能直接批准，19槽缺精确候选；2条现行家养建议来源仅候选。原308/95数据和248鱼现有资料保留，0模型、0Supabase/Production写、0科学字段正式批准。证据`docs/05-validation/AQUA_M2_FOCUS60_REAL_BROWSER_AND_26_REVIEWER_INTAKE_20261130.json`。

### ACTIVE CURRENT P0 · 2026-11-29 · 60种优先混养与旧308物种不删除
- 新产品范围唯一目录ID 60/308、余248暂缓新增M2；60个不同双名学名、海水5独立判水体，已有通用资料Ready45、身份/科学待证15；原95个直接字段缺口仅26进入当前新审核，69暂缓。不得将45解释成45个正向配对已获批、不得将15直接推成禁养、不得凭群组自动让两鱼安全入缸。
- `npm run -s research:compatibility:m2-active`输出JSON/CSV；`npm run -s test:compatibility:m2-active`精确数值+8个拒绝篡改负例PASS；原`full308`、`CatalogFieldReviews`、老30首发和用户原鱼缸记录不得变更。
- 本地Chrome1280/390：混养搜索“孔雀鱼”可选，“金龙鱼”（非60）不出现在**新增搜索**结果，界面说明60范围；已存旧鱼缸/旧深链不被静默删除，原证据不足/已审风险/PairRule安全门禁保持。新字段科学批准与Production部署**仍未执行**，此处为候选选择与范围的真实网页验收。


### ACTIVE CURRENT P0 · 2026-11-29 · 95-field licensed-source matching batch 1
- Original denominator preserved: 95 direct gap fields / 39 species. Exact licensed source-page candidates found: 2 field rows; 1 new source-field pair added, 1 pre-existing draft source revalidated. TankmateChecker's own species table and verdicts are explicitly CC BY 4.0; exact page candidates: `Hyphessobrycon herbertaxelrodi/social_behavior` (peaceful; group 6+) and `Nannostomus beckfordi/social_behavior` (peaceful/quiet; group 6+). Upstream lineage is not automatically relicensed; both remain review-only. Nannostomus has a material 6/8/10 group-size conflict and is escalated for source reconciliation.
- Excluded from commercial import: FishBase CC BY-NC, Fishkeep proprietary/no bulk reuse, AquaInfo all-rights-reserved, Aquarium Compass unconfirmed license. AquaCompat's earlier 30 candidate slots remain semantically mismatched. GBIF/WoRMS are taxonomy/occurrence support, not aquarium husbandry evidence. USGS FishTraits has CC BY metadata and ecology traits but US freshwater scope; no exact target species coverage established yet.
- Counts: 95 fields audited; 2 exact source-page matches; 1 newly added pending source-field candidate; 0 new formal approvals; 95 fields still lack formal approval; 93 fields have no exact TankmateChecker match. No model calls, no Field Authority approvals, no PairRule or production writes. Evidence `evaluation/product/aqua-m2-95-licensed-source-match-batch-20261129.json`; test `scripts/test-aqua-m2-95-licensed-source-match-batch-20261129.mjs`.


### ACTIVE CURRENT P0 · 2026-11-28 · Gong 2025完整摘要来源修复PASS；新Reviewer调用待单独授权
- 同一IOP出版社原PDF第2页的完整Abstract已恢复为1564字符；PDF SHA保持`267376ced386d29c647f604fba66334bba73fb3fa1d0478b5b364b6ee407428b`，新passage SHA=`98862bfc0b9dbf24ae78fcbba55329a9058ac92073e1bf45063ce0e9660ddd30`。原文包含最近邻/鱼群中心距离结果及低于25%氧饱和度时协调群游恶化的结果。原Reviewer verify-only、2份Publisher PDF核验及`npm run -s test:compatibility:m2-full-reviewer-precheck`全部PASS。
- 旧Gong无效请求与Smith来源限定回执原样保留，Ledger仍2条、无重试；修正后的Gong新requestId已生成但未发送，Smith不重排。本轮模型调用0。独立科学终审0、记录级rights签核0、Field Authority批准0、PairRule0、Production写0；`minimumGroupSize`仍null。新Reviewer请求必须另行明确授权。证据`evals/AQUA_M2_GONG_FULL_ABSTRACT_SOURCE_REPAIR_20261128.json`。
- 同一批次8草案HOLD已归类，其中2篇论文主题与social_behavior群养最低数不符（雄鱼口孵／种群遗传），6条仍缺可商用原文和用途条件。新批量排错与反例回归PASS，原Reviewer独立科学终审0、最终rights签核0、Field Authority新批准0、PairRule0、生产写0。证据`evals/AQUA_M2_308_REVIEWER_COST_HOLD_AND_95_TRIAGE_20261128.json`。


### 历史验收基线 · 2026-11-28 · 308鱼全量字段→原Reviewer商业开放来源准入与零收费预检PASS（执行前）
- 原正式308鱼×8字段=2464，95直接缺口61无记录/25原unknown/9原draft：通过同一`CatalogFieldReviews`与原玻璃猫鱼`research-review-6a61099631b78e794b23`归并分流。`sp_0458/social_behavior`通过2条出版社CC BY论文原PDF SHA+原页学名/原文+许可证明核验；原Reviewer自己重新读取PDF核对2/2，`--verify-only=true`不依赖模型、不写出审核结论，不建立第二套队列或入缸许可。**一字段两条来源任务处于source-qualified，只是待正式独立Reviewer执行，不是scientifically approved**。
- `npm run -s research:compatibility:m2-full-reviewer-precheck`完整执行PASS，`npm run -s test:compatibility:m2-full-reviewer-precheck`实测PDF篡改8项负例PASS，原正式`npm run -s test:compatibility`PASS、`npm run -s build:web`PASS。原来源重校验防止上游谎报`verified=true`，审批前复核署名范围与原文适用语境；ModelScope实际收费请求0，受控Ledger零新增，正式rights签核0，独立科学最终签核0，Field Authority批准0，PairRule0，云/生产写0。未取得新正式字段，2鱼/3鱼本轮仅既有回归而无新字段生效验收。受保护Admin登录服务仍不因CLI预检而被自动授权。证据`evals/AQUA_M2_308_ORIGINAL_REVIEWER_PRECHECK_20261128.json`。


### ACTIVE CURRENT P0 · 2026-11-28 · M2全308鱼原审核字段批次正式本地验收
- 全量真实跑308鱼×8字段=2464行；同一现有FieldCoverage/Reviewer状态1271已审/1193未就绪；1193分为728身份领域、370品系、95直接科学（39鱼）；95精确分流61无Review/25reviewed_unknown/9draft，重复物种学名不同ID不合并。10来源注册表本地原始文件3份SHA校验，6直接字段有开放许可**声明来源线索**，记录级商用使用权与科学全部仍不得自动晋级。
- **同一个管理端**`/admin/compatibility`：优先20子筛选/全95/61/25/9真实1280与390 Chrome点击、展开、来源回链、0JS错误、0额外批准按钮/无手机横溢PASS；前端`build:web`PASS，`npm run -s test:compatibility:m2-full-catalog`PASS。原玻璃猫鱼1任务2受保护PDF不改，不引入第二套Reviewer；正式新增FieldAuthority批准=0、混养绿灯=0、云端写入=0；M2用户新增字段判断效果仍NOT RUN，必须有真实签核后单独验收。证据`evaluation/product/aqua-m2-full-308-batch-20261128.json`及管理端投影SHA。


### ACTIVE CURRENT P0 · 2026-11-28 · 玻璃猫鱼正式原始PDF与公开许可证据闭环PASS；科学／rights签核仍HOLD
- 原`sp_0458/social_behavior`唯一审核任务（2 PDF）中，受保护本地原出版社文件SHA均与来源manifest一致2/2，大学/出版社官方下载页分别注明文章CC BY（允许商用但须遵守署名及实际使用范围）。原草案的陈旧“PDF未核”已修，现有20项管理页PC1280及390px Chrome均真实展示2/2已核且仍不可批准；原`minimumGroupSize=null`，0真实字段批准、0正向PairRule、0用户加鱼许可。测试`node --import tsx scripts/test-aqua-m2-glasscatfish-original-pdf-reconciliation-20261128.ts`、原Reviewer任务权限负例、真实2/3鱼字段隔离回归PASS。证据`evals/AQUA_M2_SP0458_PUBLISHER_ORIGINAL_RIGHTS_SCOPE_20261128.json`。
- 科学来源只能支持**同种群游观察／公共水族馆福利建议**，不是家庭最低群数和跨物种兼容；最终记录级Rights/独立科学Reviewer及FieldAuthority并未审批，私有Supabase仍`rights_verified=false`且未写入。正式95直接缺口无净减，后续必须按原Field Authority批准后才跑新增字段的网页变更验收。


### ACTIVE CURRENT P0 · 2026-11-28 · M2首批20个既有专业字段同一管理端只读集中核对PASS
- 源于当前`CatalogFieldReviews`而非新知识库：9个待审+11个原unknown；实际PC1280/移动390 Chrome同页展示20/20、可展开下一步/已知来源链接，0JS异常、0批准按钮、移动无横向溢出；`npm run -s build:web`、完整`npm run -s test:compatibility`与原玻璃猫鱼1任务/2原始PDF负向门禁PASS。管理端匿名本地预览原受保护收件箱不可读取（登录服务未配置），不可表述为完整审核/批准通路恢复；UI无签核/写库能力。
- 本批次**仅收敛原Reviewer的批量查看与阻断分流**：0新增独立科学批准、0正式FieldAuthority字段、0正向PairRule、0生产写入。仍95直接缺口=61无review/25unknown/9draft；新字段产品2/3鱼判定变化仍NOT RUN。下一步原独立科学/权利Reviewer优先处理sp0458、sp0472、sp0470。证据`evals/AQUA_M2_FAST_20_EXISTING_REVIEW_ADMIN_20261128.json`。


### ACTIVE CURRENT P0 · 2026-11-28 · CC0三鱼独立科学对照与不实最小群数纠偏PASS／Field Authority仍HOLD
- `sp_0106`原待审“最少2尾”与FWS文献评述“未定义社会系统，缸中可聚集”不构成同一主张，撤数字2并改`mode=variable,minimumGroupSize=null`；`sp_0134`原8尾与ANGFA 5+、Aquagreen 6+及专业总结8+冲突，保留群养`mode=group`但撤具体最低数；`sp_0472`CC0编辑6+与专业养护6+可相互印证，仅保持带条件待审建议，非科学实验硬阈值。三物种均未科学最终签核，记录级权利、原网页SHA及原 Field Authority未通过，不进入正式runtime、PairRule或真实新增字段2/3鱼网页判定。
- 通过项目原FieldReview独立草案/未知直差分/玻璃猫鱼原任务保留专项门禁。95直接未就绪仍61/25/9；无新的科学字段批准及生产写入。详`evals/AQUA_M2_CC0_THREE_SPECIES_SCIENCE_CROSSCHECK_20261128.json`。


### ACTIVE CURRENT P0 · 2026-11-28 · 混养 M1→M2开放CC0养护批量3物种／科学仍HOLD
- 精确对象/字段为`sp_0106/social_behavior`(2+)、`sp_0134/social_behavior`(8+)、`sp_0472/social_behavior`(6+,更优8+)。来源AquariumHQ自有编辑性养护资料声明CC0，不意味着3个数值是实验得出的绝对生理最低限；原始HTML SHA(HTTP429)、记录级Rights及独立Science签核仍HOLD，3条均`draft,resolution=null`，不存在新增Field Authority批准、runtime覆盖或正向PairRule；95缺口现分61/25/9，正式批准0。保留玻璃猫鱼1Reviewer/2论文。既有两鱼／三鱼网页PASS只针对**已有已审字段**，本轮新字段真实网页验收NOT RUN。证据`evals/AQUA_M2_OPEN_CC0_HUSBANDRY_BULK_20261128.json`。
- 不进行专有数据库批量授权申请；合法开放来源权利核验仍必须独立完成。新字段科学及rights经合法确认后继续原Field Authority与真实2/3鱼来源、结论变化、候选/实际入缸、保存刷新验收；不得因群体推荐数绕过正向配对科学许可。


### ACTIVE CURRENT P0 · 2026-11-28 · 混养 M1→M2首条可商业复用声明的养护数字建议进入原Reviewer／未批准
- `sp_0473/Nannostomus beckfordi/social_behavior`真实家庭水族箱群养6+是TankmateChecker编辑养护建议，并非已验证普适阈值；别的专业养护来源存在8+及理想10+差异，独立科学签核及适用范围仍OPEN。网站声称自有数据表CC BY4，必须核上游资料独立权利、原始HTML证据及字段级最终授权，缺一则保持draft。玻璃猫鱼Reviewer原1任务/2 PDF不变，仅新增单独的补充来源候选；当前64无审／25 unknown／6 draft=95真实直接缺口，0正式字段审批，0正向PairRule。
- 此轮只验收新证据进入原Field Reviewer和安全不晋级，**不声称新的两鱼/三鱼判断变化或新增合法入缸**。先取得准确许可和独立科学审批，再按原Field Authority+真实网页（选鱼/说明来源/判断变化/候选或入缸/保存刷新）验收。Seriously Fish/Aqua Life/TankmateChecker询问稿只准备、未发送。证据`evals/AQUA_M2_OPEN_CC_BY_HUSBANDRY_SOURCE_AND_LICENSE_20261128.json`。


### ACTIVE CURRENT P0 · 2026-11-28 · 混养 M1→M2：现有已审专业字段真实网页用户验收已达成／新增M2字段仍OPEN
- 真实Chrome本地前台1280px的两鱼/三鱼选择→正确来源6/9→新增风险→`insufficient_data`防虚假绿灯→候选收藏实际落盘→刷新读回→原鱼缸不变PASS；390px身份未审品系的资料不足/证据/收藏刷新/不得入缸也PASS。原旧绿色预期与现有缺直接配对证据规则冲突，8组回归已改为正确的现行独立科学门禁，实际8/8 PASS。无伪造可混养、无绕开判断将候选写入鱼缸。
- 新科学字段的正式科学、rights、FieldAuthority及新增字段使两鱼／三鱼判断改变的验收仍**NOT RUN**；原95直接字段缺口、sp_0458玻璃猫鱼Reviewer及其2 PDF不变。不得将现有字段页面PASS冒充新科学字段批准。回执：`evals/AQUA_M2_EXISTING_FIELD_TWO_THREE_BROWSER_20261128.json`。


> **M2 sp_0458**：原始PDF 2/2 SHA PASS，原队列`field_review`；科学/权利签核HOLD，正式字段0、网页OPEN。
### 2026-11-25 · M2科学观察与饲养建议权限分层（审计PASS／新工程NOT RUN）
- 原FieldAuthority有来源/状态审核但无`display_only`用途授权；目前reviewed社群字段同时用于Knowledge展示与Compatibility字段覆盖。`sp_0470`draft仍阻断，PairRule不会自动正向发布。
- 建议的只读研究观察必须仅展示被审核的研究事实及实验适用范围、作者/许可/改动说明；严禁转换为`minimumGroupSize=16`、自动饲养建议或混养许可。新增观察时原两鱼/三鱼判断应不变，图鉴来源展示与真实刷新读回须另验，不能用模拟测试宣布通过。
- 本轮已执行Zenodo draft负例、原字段Authority批准fixture、字段持久化fixture、M1M2三鱼真实数据服务回归PASS；新观察独立入口未开发，真实网页验收NOT RUN。证据`evals/AQUA_M2_FIELD_AUTHORITY_OBSERVATION_VS_HUSBANDRY_AUDIT_20261125.json`。

### 2026-11-25 · sp_0470 Zenodo M2 来源许可、专业签核及真实网页门禁
- **源完整性/可商用许可证条件复核：PASS（不等于签核）**：Zenodo元数据`cc-by-4.0`、27CSV ZIP和SHA一致；论文为N=16同种群游习惯化实验，不能推出观赏缸最小群数、领地行为或绿灯入缸。商用引用需作者署名、来源及CC BY4链接、标示改动，第三方材料单独审查。
- **独立专业Reviewer＋记录级最终使用权：HOLD**：现有Qwen审查只是实验主张范围评估，不能替代具名专业科学签核；正式FieldAuthority当前0新增，未修改`draft`/`rights_verified=false`。
- **新字段用户网页闭环：NOT RUN**：通过上述签核及原FieldAuthority后，再验证真实两鱼/三鱼结果、出处、保存和刷新读回；模拟/单元测试不算真实网页。只有`mode=group,minimumGroupSize=null`未必带来判断变化，必须记录实际差异而非虚报通过。证据`evals/AQUA_M2_SP0470_CCBY_SCOPE_AND_HUMAN_SIGNOFF_GATE_20261125.json`。

### 2026-11-21 · Authority跨对话治理最小防回退门禁（当前任务；不改变产品P0）
- 启动必须从唯一pin的工作区、main和登记HEAD/Dirty SHA成功读取根Authority，确认M1→M2与Decision-ID Supersedes；错误detached目录、缺基线、非法路径、被改旧优先级或未登记Dirty必须退出非0，不得自动清理或重设。
- 修改后必须具备`--seal`写入的哈希基线+同SHA交接回执+真实测试证据路径；写回失败不可标记已同步或已验收。历史RAG M0状态只保留独立FAILED/BLOCKED；旧产品断言不能要求恢复过时行为。
- 本地脚本模拟和下一次从当前目录重新读取的PASS，仅构成**本地治理局部验收**；真正独立ChatGPT新对话启动和编辑阻断、WebCodex Host对每次编辑的强制执行仍须另行证明，未实测保持OPEN。不得借治理测试宣布M2科学增量或Production通过。

### ACTIVE CURRENT P0 · 2026-11-21 · M1/M2从已审数据走正式用户判断
- **旧测试回退防护**：原`test:compatibility:field-authority-approval`已有3个合法reviewed核心字段时，正式服务仍可因`species_runtime_profile_missing`给出`insufficient_data`、`complete_information`；必须保留`risk_coverage_partial`证据规则，禁止修改正式判定以匹配旧的错误`assert.notEqual('insufficient_data')`。字段服务测试、字段持久化（含RLS/审批API）及三鱼产品回归统一走`npm run -s test:compatibility`，并核RAG独立机器门禁不被改写。
- **M1唯一入口**：新增真实用户决策QA必须接到既有`npm run -s test:compatibility`而不是再建一个单独发布门禁；不覆盖RAG现有`AQUA_RAG_M0_ACTIVE_CHAIN_V1`、不改已审负面规则、不清理dirty、不提交/部署。当前源码Authority唯一文件按`docs/PROJECT_FILE_AUTHORITY_INDEX.md`。
- **M2现有数据闭环PASS口径**：真实Aqua目录`sp_0042/sp_0053/sp_0045`三鱼24项核心字段全部具有已审状态与来源；当前缸25°C正式`reviewSpeciesAdditions`得`not_recommended`且温度冲突规则有Reviewed引文；同缸条件改22°C后转`insufficient_data`（缺直接正向PairRule），用户即使手动确认亦不能入缸，不能把“无温度冲突”误变绿色；对`sp_0056`保留已有Reviewed字段但身份HOLD。复现脚本`scripts/test-aqua-m1m2-reviewed-source-to-real-product-20261121.ts`，必须纳入`npm run -s test:compatibility`。
- **M2新科学增量仍FAILED/OPEN**：必须经独立专业Reviewer逐字段绑定来源/精确学名/具体适用条件和许可，至少有一项新增权威字段生效并可被真实产品读取后才算M2知识覆盖提升。科学Review不自动由现有脚本或模型拟稿授权，真实数据提交或用户鱼缸写入仍需安全门禁。不得因现有121完整/144基础可判断、GBIF分类、FishBase页数值一致或435顺序一致性而提前关闭M2/M3/M4。

### 2026-11-23 · M2许可双轨字段分类局部验收（不代表发布）
- 执行`python3 scripts/aqua_m2_field_license_audit_20261123.py`和`python3 scripts/test-aqua-m2-field-license-audit-20261123.py`：必须308鱼×9字段2772条且唯一、SHA与来源报告一致、许可与科学状态独立；商用、科学新字段、图片及PairRule授权均0。历史Reviewed并非许可已审；CC BY-NC在商业化产品禁用；图片独立核权。
- 来源URL/署名与权利链、具体字段与适用阶段经逐项独立审批后才能由候选升级；自动初筛PASS并不关闭M2科学增量与真实两/三鱼网页验收。

### 2026-11-23 · M2 CC BY第一条实际入库验收
- 生产Supabase`ydiygvhuqpogmqlcvgob`仅允许源暂存`aqua_import`新增exact `sp_0458 Kryptopterus vitreolus/social_behavior`两条独立CC BY研究，检索License/DOI、科学对象、实验vs综述适用性、来源JSON SHA，空缺最小群数/领地/配对决策不允许继承。来源权利`rights_verified=false`、科学`scope_hold`，网页正式字段为0直到独立审批。
- 云端双执行幂等前后批次6→8、源行621→623、候选275→277且RLS禁止anon/authenticated；正式486物种和负/正向Domain判断不改。必须有云端SQL读回与`npm run -s test:compatibility`通过，不能靠本地拟造成功。证据`evals/AQUA_M2_CCBY_KRYPTOPTERUS_PRIVATE_IMPORT_20261123.json`。

### 2026-11-23 · M2玻璃猫鱼科学字段正式审查链负正门禁
- 必须从原`CatalogFieldReviews/getCatalogReviewSourceCandidates`检索到`sp_0458`的单条定性`social_behavior`草案及2篇CC BY学术来源，且`minimumGroupSize=null`；未取得最终出版原件SHA与独立审核签核时，引用均不得加入`catalogContentVerifiedSourceIds`，`getApprovedCatalogFieldReviews`不得返回此项。`node --import tsx scripts/test-aqua-m2-glasscatfish-field-draft-20261123.ts`通过不等于正式科学审批。
- `npm run -s test:compatibility`保留原有混养保护；94个其他直接缺口没有可证的新增字段不得编造来源、自动继承品系、凑云端行数。新增正式科学批准0、正向PairRule0、用户页面新科学判定验收OPEN。证据`evals/AQUA_M2_GLASSCATFISH_OFFICIAL_DRAFT_AND_REMAINING94_TRIAGE_20261123.json`。

### 2026-11-23 · M2商用开放来源批量净增与审核自动分层（本地局部PASS）
- `npm run -s test:compatibility:m2-commercial-bulk-net-gain`必须先核308鱼中39对象95直接未审核心的唯一目录ID，已有SHA复核AquaCompat29与TankmateChecker99的128真行，净新增0并拒绝云端上传；现有玻璃猫鱼两源只算1项draft候选，6条旧德国社群版权HOLD不能当可商用，正式科学/PairRule新增均0。任何来源可读取但不具有可商用许可或完整原始数据时都不能标为已下载。
- 自动批量只能判断精确物种身份、原文件哈希、许可声明、数值区间/单位/字段实际语义和风险路线；俗名/品系冲突、领地/捕食/群体数量与硬养护空间条件走独立人类领域审批和原FieldAuthority，且绝对不自动绿灯。
- 原`npm run -s test:compatibility`必须实际包含批量预检测试并保持三鱼已有Domain正负回归。产品完成还需新来源正净增入既有`aqua_import`私有库、独立科学签核、正式字段被引擎读到，真实2/3鱼网页判断/来源/鱼缸保存刷新读回；本轮净增和正式批准都是0，产品验收OPEN。

### 2026-11-23 · M2 HTTPS临时路由恢复与真正开放来源净增入库
- Mac本地代理排障：仅对单任务临时切换Clash🐟漏网之鱼候选节点，每个访问都必须`try/finally`恢复并读回原路由；不得长期更改系统代理/TUN/DNS。已验证官方Zenodo HTTPS元信息与27/27原始图表CSV下载，每份长度、发布方MD5校验PASS，元数据许可`cc-by-4.0`，原版元数据SHA/本地重打包SHA分开记录，3份646MB原始记录尚未取得，不称全套原始实验轨迹。
- `npm run -s test:compatibility:m2-commercial-bulk-net-gain`必须从308鱼、95未就绪直接专业槽对合法精确来源计算**1个商用候选净增**，source `zenodo17141691_schooling`关联唯一sp_0470与`social_behavior`，N=16只是实验样本不可成为minimumGroupSize；不允许自动领地、配对/新正向PairRule。Supabase现有私有`aqua_import`真实读回8/623/277→9/624/278，二次SQL幂等，无公开授权/RLS破坏，正式FieldAuthority0。原`CatalogFieldReviews`仅`draft`且在`getApprovedCatalogFieldReviews`与`catalogContentVerifiedSourceIds`中必须拒绝。
- 本地专项测试、完整混养回归和`npm run -s build`通过不等于正式产品验收：最终版权核验与独立领域科学签核未取得，必须将新已审字段真正经过原引擎并在实体浏览器两鱼/三鱼网页验证结果/来源/保存刷新；在此之前产品P0仍OPEN。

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



### 2026-11-27 · M2 研究观察展示本地通过

- 390px 和 1440px 的隔离 Chrome 中，双签核测试记录显示转述、原始资料、署名及许可，未签核测试记录始终隐藏。真实草稿保留在待审层，三鱼服务与伪造审批负例通过。实际签核、正式记录发布及真实鱼缸写入刷新另验。证据 `evals/AQUA_M2_RESEARCH_OBSERVATION_DISPLAY_LOCAL_BROWSER_20261127.json`。


## AC-AQUA-FIXED-TREE-ADMISSION-20261222 — REGRESSION_VERIFIED
For the already accepted one-time d08ecd9e decision, the original registrar validates canonical current Authority and authentic protected receipt separately from the fixed candidate Git tree and exact historical ledger. Unrelated repo, unregistered workspace, changed HEAD/tree/index/parents, changed local remote refs, actual P0 conflict, changed decision/path/format/evidence and concurrent input drift must reject. Default generic strict remains unchanged. Actual installed local+WebCodex PASS, 19 admission and7 installer regressions; independent Critic six dimensions PASS. This case neither approves other trees nor executes Production. Evidence: /Users/chuchu/Documents/New project/aqua-release-entry-20261222/RESULT.md
