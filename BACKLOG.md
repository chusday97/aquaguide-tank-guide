# Aqua Backlog


## 2026-12-22 — Fixed-tree admission entry repaired (d08ecd9e)
Original registrar installed; local and original WebCodex fixed-tree admission PASS. 19+7 targeted tests and independent Critic/Evaluator six dimensions PASS. Candidate/source tree preserved; no Production changes. Current command, limitations and next step: CURRENT_STATE.md. Evidence: /Users/chuchu/Documents/New project/aqua-release-entry-20261222/RESULT.md

## 2026-12-21 · 当前唯一产品交付执行主线（优先于下方历史任务）

**2026-12-22 · 正式版图鉴冷启动与Safari性能基线（最新）**：Production d08ecd9e不变，未修改产品源码。真实线上Chrome六次新建context冷启动图鉴 wc_job_B8cnD6XLovScISJz exit0（仅GET/HEAD/OPTIONS，禁止写请求；390/1440各3次，非真实用户流量/RUM）。390首张卡片23419/11846/8323ms，中位11846ms；首屏4图完成27976/13365/9335ms，中位13365ms；LCP中位11968ms。1440首张卡片12571/11589/6935ms，中位11589ms；12图完成13582/13622/7626ms，中位13582ms；LCP中位12028ms。48张次首屏图全部成功，无图片失败/页面错误/横向溢出；每次JS transfer约1166213B，入口chunk445447B，content/compatibility bootstrap及外部字体存在慢请求。现有Safari WebDriver成功连接，macOS Safari18.3实际390×844窄窗口 wc_job_lLX0VtMndSIDgEty exit0，图鉴409、4张首屏图均完成、overflow0、完成采样12675ms；不是iPhone真机，不宣称完整Safari交互已验收。源码与线上只读GET确认：runtime-authority.json 264873B，现有schema有效，productCare species=0/articles=0、reviewed-git132 profiles/21 pairs；因此hydratePublishedContentCatalog必走content-bootstrap回退（线上486 species，437985B未压缩），兼容Git快照可用，DB增量仍需保持原审核规则。main.tsx在两个hydration结束后才动态import App并挂载，HTML提前发三份请求，外部字体同步stylesheet；优先优化公开内容交付与关键资源瀑布，不将全部bootstrap时长直接算作阻塞，不跳过authority校验。固定版dist按真实getSpeciesVisualSources核对486×2张256/768 WebP，972/972非空、缩略图中位8652B、详情30452B，未逐一GET正式域名所有资源。下一执行仅针对公开目录启动路径：对照有效快照、发布API及失败回退条件，实验减少启动串行/竞争、字体非阻塞及按需加载，不改混养权限/资料；前后同环境3次独立冷启动比较，目标首卡中位先下降≥40%（11846ms→≤7108ms），随后评估≤5秒；保留原字段、来源、图片、硬阻断和本地保存。当前完成性能诊断和可复测基线，尚未实现提速补丁、未部署、未获得真机iPhone结果。


**2026-12-22 · 访客版交付收尾，转向真实用户体验（最新）**：正式域名已读回d08ecd9e，Production READY，原线上浏览器job wc_job_n66XiuQEjUYSyvBQ exit0，390/1440高风险阻断/返回调整/缺证备选及原鱼缸不变，页面错误0，非图片HTTP失败0。结束本轮发布治理，不再重复159组或处理旧发布冲突。新阶段只读体验基线 wc_job_8Oqq6tdUP6DTnwQ5 exit0：正式网站首页、图鉴、我的鱼缸、搜索，390/1440各一次共8次HTTP200、0页面错误、0同源HTTP>=400、0横向溢出。单次导航DOMContentLoaded约1.9–4.4秒，非完整体验指标；桌面图鉴采样仍显示加载中，移动图鉴采样可见图片尚未完成加载（并非已确认404）。实际源码及运行时核对486目录=409可展示动物+66水草+11硬景，getDisplayableSpecies明确过滤plant/hardscape；数据未丢失，需审计77条资料的真实入口和用户对计数的理解。下一步优先三次独立冷启动及图片加载终态、真实Safari验证、首轮任务完成率和反馈收集；先观察实际问题再安排修复，个性化养护保持独立，不开普通账号或RAG，不改生产。当前结果为自动化浏览器体验采样，不是真实用户反馈，不宣称已取得用户增长或激活数据。


**2026-12-22 · 固定发布源码的Git历史收敛（最新）**：用户明确要求保留两侧历史、集成文件树与de84a9b5完全一致。本轮在原隔离工作区t6/aqua-final-release-check-20261222先验证远端main=e446d9876714898e6aca72c83b09154abd9db3d2、production=5f573a7d1ce7540fbef56b6c3d53e51916171b85；git cherry证明原生产独有5个提交均有等价补丁。原一次性裁决记录位置造成P0_OR_SUPERSESSION_CONFLICT，仅在根工作区DECISIONS.md将原文完整移至原全局P0声明之后，不改检查器/规则，原preflight恢复PASS。随后在既有隔离工作区通过本地双亲历史收敛提交 `d08ecd9e99bff0687fe03b309cc4c50d9b09e21e`，parent1=de84a9b52fd0be46ce48915e444a752c0727f7e7、parent2=5f573a7d1ce7540fbef56b6c3d53e51916171b85，tree=710cd4affe197f0a6b6633185a75fba9e75cb45c与固定候选完全相同，git diff --exit-code原候选→新提交PASS，tracked clean，两侧祖先关系PASS，远端main及release/production均具备FF历史条件，Authority preflight PASS/releaseAuthorized=false。既有159组/构建/Preview证据可按相同文件树追溯（原证据仍使用本地私有测试输入，非新SHA独立验收或机器放行）；不重复测试、不接纳103开发差异或c3bc95be养护增量。未推main/production、未切换canonical、未部署/改数据库；原生产预检与正式接纳仍未完成，不将本地历史收敛称为上线。后续只落实现有正式接纳及生产门禁，不改产品源码。


**2026-12-22 · 固定SHA正式接纳入口复核**：用户已明确授权 de84a9b52fd0be46ce48915e444a752c0727f7e7 为唯一发布输入及原流程生产发布。固定提交、94文件增量diff-check与既有159/159及Preview证据保持；Vercel重新读回 dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY READY/de84a9b5/非生产，正式域名 dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n READY/5f573a7d。远端main e446d987，开发目录main 500e60f9，原发布分支c3bc95be（不接纳10文件养护增量）。本轮新核实原入口 scripts/user-site-release-readiness.mjs 必须调用backend-release-gate、golden-path、vision fallback并要求干净且同步main，没有已有证据输入参数；production-promotion-preflight依赖remoteSynchronized===true。当前根工作区 scripts/project-status.mjs 相对固定SHA另有未提交修改，删除了remoteSynchronized字段（固定SHA保留）；不得混入发布。既有WORK_PROTOCOL要求完整发布范围clean diff-check，远端main→固定SHA仍58处旧格式问题，不能以本轮94文件PASS代替整体接纳检查。原head-transition入口要求已发生合法HEAD迁移、明确committed/dirty清单、证据SHA及原回执，不是绕过主线或发布授权的入口。现有开发恢复包已保全，未重置/清理、未推main/production、未部署或改代码、未重跑159；无新治理。正式发布仍BLOCK：必须由原维护者接纳精确SHA（不合并103开发差异），裁决既有格式差异及干净canonical接纳方式，并按原入口完成其必要检查；若坚持不重跑159，原入口目前无合法复用模式，须明确选择原入口必要运行或由原维护者正式接纳既有证据，不能伪造结果。用户生产授权已具备，不再索要相同业务授权。


**2026-12-22 · 开发修改与固定发布版本隔离（最新）**：用户明确不再逐个修复103个差异文件，未重跑159、未改产品功能、未合入个性化养护。正式根目录原main 500e60f9保持；私有恢复包 `/Users/chuchu/.codex/recovery/aquaguide/development-isolation-20261222-2oe8ei0t/development-changes.tar`（634542080 bytes，SHA256 da2ac73d0d705ef1b3f28b4e0994c8886907405f399e3623a358dcdcd6dd2815）已逐文件及源文件hash/mode核验：5434文件、3删除路径、2暂存路径，原274 tracked dirty与5168 untracked路径（含5嵌套独立worktrees原位保留）及Git index/status未改变；含staged/unstaged binary patch、index/status清单、manifest.json、verification.json。忽略文件留原位，不上传、不入Git；未清理/重置原main，未移动canonical authority。固定发布仅使用现有独立同仓库任务工作区t6/aqua-final-release-check-20261222@de84a9b52fd0be46ce48915e444a752c0727f7e7（4058 tracked文件，tree 710cd4affe197f0a6b6633185a75fba9e75cb45c，tracked clean，94文件diff-check PASS，私有review queue items=0，Authority preflight PASS；49本地测试依赖等不纳入发布）。最新远端release/aqua-atlas486-mvp-preview-20261216已被其他会话快进为c3bc95be59f9dedb0a68ef6a28122e5eed01c8f9（de84a9b5祖先，另31ef9b60个性化养护，10文件+663/-9），明确不纳入本次固定发布，不回退其他会话提交、不使用移动分支HEAD作为发布输入。原独立受保护Preview dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY重新读回READY/de84a9b5/target=null，生产分支仍5f573a7d，远端main e446d987。当前开发资料保全完成、固定发布输入隔离完成；canonical main仍未接纳，不能声称正式预检PASS。原入口仍需合法接纳精确SHA并保留开发资料，解决clean canonical与既有证据复用要求；不合并103个差异、不更改门禁、不新增治理、不重复测试。


**2026-12-22 · 原主线对账与生产预检（最新）**：固定候选de84a9b52fd0be46ce48915e444a752c0727f7e7不变，原159门禁及托管Preview既有PASS复用、未重跑159或修改产品源码。实际Git读回本地main 500e60f9（远端e446d987领先5提交），候选包含本地main全部提交，远端及本地提交历史均可FF；但正式根工作区274个tracked dirty、约5.4k普通dirty路径，两份养护文件有暂存改动（与候选内容相同）。324个候选相对本地main差分，重叠230路径中127字节/mode一致，103不同（87 tracked、16双方新增）。只读git merge-file三方演算：16可文本合并、71冲突、16双方新增不同；原git read-tree -m -u --dry-run HEAD de84a9b5实际拒绝40-DOCS/CHANGELOG.md未同步，不覆盖/清理/重置/暂存其他会话改动。原GitHub发布分支94文件增量diff-check PASS；远端main→候选整体569文件diff-check FAIL（29文件58处既有尾空白/空行，全部已存在于bf921b3e整体差分，非本轮94文件引入；本地main→候选2文件3处历史格式问题），无相对本地main受保护路径差异、无迁移/部署配置新增。Vercel CLI实际核验项目aquaguide、Production Branch=release/production；原只读生产schema脚本（与候选字节一致）wc_job_grwme46PQKYYH8bE exit0：ydiygvhuqpogmqlcvgob READY_CORE_USER_STATE_PARITY，17/17表、6/6 RPC、0 blocker、不读用户行、不写；项目ACTIVE_HEALTHY。原npm run readiness:production-preflight实际exit1，在scripts/project-status.mjs:70因canonical local main != origin/main失败，尚未进入后续user-site/159门禁；现有user-site wrapper要求干净main且内置重跑完整159，不用伪造CI/状态或绕过既有入口。原域名读回dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n READY/production/release/production@5f573a7d，Preview de84a9b5仍有效。未推main/改生产指针/部署/改数据库；普通账号及RAG非访客版阻塞。下一步只需在原接纳入口保全103不同路径及全部其他本地工作，分离开发内容与固定发布源码，裁决既有历史格式差异并使main同步；使用原门禁合法复用既有159证据（若原入口没有复用能力，须明确裁决，不能虚报PASS），随后正式环境候选验收及域名切换。无新增功能或治理。


**2026-12-22 · 固定发布候选完整159门禁及正式Preview验收（最新）**：冻结59a14c39，独立同仓库任务工作区 `/Users/chuchu/.codex/worktrees/aqua-managed/aqua-b16a966c-read-integration-20261218-bbc95f3f`，分支t6/aqua-final-release-check-20261222。仅2文件精确提交 `de84a9b52fd0be46ce48915e444a752c0727f7e7`，高风险底部返回调整接通既有resetAddFishAssessmentState（清除review/product/loading并递增request ID），加强单一清理入口合同PASS；未接纳个性化养护31ef9b60，不改RAG/资料/核心规则/数据库。原完整159组 `wc_job_gsWG8AMBe1hmupKk` exit0，BACKEND_RELEASE_GATE=PASS；复用原本地M2未跟踪依赖、私有cache SHA256 e97b58e5ef6c12e916ef09af0a26b9f7ce509ac072658dba032e18f0844f78d5、历史单条review queue SHA256 4d7378294dbf67069347a81879f72e113ab00cc1167abb7a2fa0b673795b35be，隔离环境禁止外部fetch，仅允许127.0.0.1，队列验收结束恢复原Git bytes，未纳入私有输入/未付费模型调用；不是远端CI可独立复现的声明。原npm run build wc_job_ZnUlkIUlWPJk_Oo8 exit0（已有大chunk警告；正常代码构建SEO staging发布跳过）。本地真实Chrome wc_job_w4Q5VP_KGOOkyl68 exit0，390/1440高风险返回→调整→缺证备选，原鱼缸未变/0 page errors。原Preview分支相对bf921b3e精确94文件路径清单SHA256 11c8d7d7d3948b0a9389dd25e190d76b24acaa8e770a10f3f9b46483f4b0fe4b，git diff --check PASS，无私有队列/受保护配置/迁移差异；wc_job_OMcztdxYJJQcR5oc exit0，远端release/aqua-atlas486-mvp-preview-20261216读回de84a9b5。受保护Preview dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY READY，https://aquaguide-efd1wzw7f-chusday97s-projects.vercel.app，SHA一致、target=null；真实托管Chrome wc_job_--m9qnpnnIY_XR6_ exit0，390/1440均普通账号暂缓/高风险返回清理/重新评估complete_information/仅备选/原鱼缸未变/0 page errors，API health200、匿名aquariums401、QA my-data404。非实际Safari（本机未安装Playwright WebKit）。正式发布原入口只读实测：canonical main HEAD 500e60f9，远端main e446d987，scripts/project-status.mjs:70明确拒绝不同步；候选相对本地main324路径，其中与本地dirty重叠230（127字节及mode一致、103真实不同），不覆盖其他本地工作；相对本地main无protected path差异，远端main未接纳。Production preflight尚未通过，DB健康/用户状态权限等后续门禁未执行；Production alias及release/production仍5f573a7d（原部署dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n），未改生产、未合main。下一阶段仅通过原入口接纳固定de84a9b5并保全103个不同的本地修改，完成原生产预检及受控正式环境验收与域名切换；不再重复159组/开发功能或增加治理。


**2026-12-22 · 最后五组合同与完整门禁复核**：`5115b66e` 精确7文件提交，#69/70/71/72/99各自PASS；恢复添加生物结果卡原有首要why/howTo、折叠依据、风险标识、行动顺序/复查/停止条件及原权限边界，保留20旧案例并增加3个经审核风险案例，10,440组配对可读性检查PASS，无RAG、物种资料或混养核心变更。原159组门禁在#15先后发现两个历史合同差异；`c96b71fd` 保留sp_0266/0411七字段权威及pH禁止继承、119个完整八字段与144个决策就绪，M1/M2三鱼集成PASS。完整剩余命令批量审计 `wc_job_Go9lNFe_Wbaide0y` 终态，152个独立命令执行（重复#23/24复用），#15/#23字段权威审批、#43身份复核队列、#110 Canonical架构三类真实差异及#138/#140本地HTTP被离线fetch guard误拦截，其余PASS（含最后5组复测、M2余8项、#158/#159）。`59a14c39d5ae73baf165b8893a669b55e667f58d` 精确4文件：#15/#23明确partial权威与正向风险证据缺项、#43原生成器从已裁决身份审计重建98条队列（6新增hold、1已解析退出；0自动研究/写入/晋升；68证据上限、30人工介入）、#110仅对两精确pH hold保留直接档案但禁止满字段授权；三项原测试全部PASS。#138/#140仅允许127.0.0.1 HTTP的原测试PASS，未改API。累计各组均有通过证据，但不同提交的专项PASS不等于固定候选完整159门禁PASS。另一个会话已修改共享Aquarium.tsx及TankRosterDialog.tsx个性化养护功能，本轮不覆盖、不stage、不接纳；高风险底部返回调整原单独清理review问题仍待共享页面冻结后接通既有reset helper，并在真实网页核对恢复的结果卡。原私有研究队列及本地研究依赖未纳入提交。当前发布候选`59a14c39`；停止在本地验收，未重跑最终固定版本完整门禁，未推送/原主线接纳/Preview/Production。下一步仅冻结原发布范围、消除并行工作区干扰、验证原依赖可复现及实际结果卡，执行原159组完整门禁，再经原接纳及受保护Preview流程发布；不增加功能或治理。


**2026-12-22 · 历史发布合同第二批收敛**：固定提交 `911d57c25ef6149fcf6e8ed3ca16a7eadfca55a7`（30个审计报告/测试文件）。本批15/20通过，累计154/159（逐批验证，尚未重跑完整发布门禁）。新增PASS：#35/36/37/42/45/67/68/75/76/88/98/103/104/115/119。47,278组鱼类合成条件配对：0 compatible、3,120 caution、19,077 not_recommended、25,081 insufficient_data；缺口身份23,299、公开证据803、正向入缸证明792、审核字段继承限制187，审计未解释缺口0（不等于资料齐全或许可入缸）。身份迁移98条现行边界，5,503组无旧显式边界的缺口对应46条未审核身份对象，自动迁移0；119种八字段就绪、7,021组矩阵无误发正向许可。Shadow原4例接受1/拒绝1/跳过2、最终判断改写0；Canary离线PASS，无外部模型调用。保留原安全断言，剩余#69 V4产品评估、#70整缸评估、#71可读性、#72结果卡、#99发布Badcase未通过：旧正向预期需按现行证据门禁裁决，结果卡实际缺少旧合同要求的why/howTo与引用/展开动作序列，部分风险详情仍需核对。下一步仅处理这5项，先区分旧断言与真实展示差异，不重开已通过页面、M2、动态接入及压力场景，不新增功能/治理；完成后才统一执行完整发布检查、原主线接纳、受保护Preview及正式发布。本批未修改src/packages/supabase，未写数据库、未推送部署；原私有研究队列未纳入提交。Authority preflight PASS，releaseAuthorized=false。


**最新：** 43761bb0本地18文件，原发布阶段139/159，D页面原合同及真实本地Chrome通过，E原件恢复及压力完整报告PASS；剩余20组见CURRENT_STATE最新。集中处理历史身份/捕食统计与审计UNKNOWN分类、V4历史合同，最终完整门禁和正式发布；不重复M2/动态/压力和已闭合D，不扩大功能。未推送/部署。


**最新：** 4004d014动态接入完整PASS、压力行为30/30（原报告27例差异尚待集中核对），核心14/14，阶段126/159；两旧继承限制继续hold，真正就绪119，档案误报归零。下一批只统一处理历史快照与页面合同及其他剩余实际失败，先审计现有报告和真实页面证据，不重复M2/动态/压力行为开发。未推送/发布。


**最新：** 936fb69f本地提交，A/B专项12/12，阶段125/159；精确品系及属级pH读取、空间→领地风险建议与禁止入缸并存已修复。继续只处理动态接入49资料不足中实际权威缺口、真实用户压力9余项及相关入缸合同；后续统一历史快照与页面，不重新验收M2，不扩大产品范围，未推送/部署。


**最新：** 159组原门禁，余142组批量审计102过40未过；关闭Domain及Wave25后阶段累计121过/38待关闭。剩余38组原gate编号/名称（本轮原始40减已闭18、59）：19 Generic Species Onboarding；20 Taxon Onboarding；25 Research Debt Routing；26 Identity Debt Routing；27 Identity Bulk Plan；28 Dynamic Species Onboarding；29 Onboarding Approval；31 Auto Onboarding Blind；35 Core Field Coverage；36 Predation Decision Impact；37 Decision Audit Freshness（超时）；42 Identity Migration Audit；45 Decision Impact Queue；48 Deterministic Resume（缺compatibility-active-completion-batch.json）；67 V4 Shadow Eval；68 V4 Live Canary Contract（测试，不是真实派发）；69 V4 Product Assessment；70 Complex Whole Tank；71 V4 User Readability；72 Result Card；75/76 Stacked Wave04/05；88 Unified Wave16；98 Fully Informed Matrix；99 Release Badcases；100 Real User Pressure（11场景首偏差）；103 Knowledge Coverage（43 unexplained）；104 Unified Next Wave；115 Variant Inheritance Audit；119 Catalog Identity Boundaries；125 Collection Favorite Boundary；126 Collection History Entry；133 Care Guidance（Node import.meta.env.DEV）；134 Core Flow V1；146 Localization Rule Boundary；147 Diagnosis Presentation i18n；150 Aquarium Localization State Boundary；151 Add Fish Compatibility i18n。按关联批次先核实实际用户混养/入缸与字段权威，区分真实缺口和旧合同；集中对账撤回捕食/身份目录统计生成物；核对收藏/养护/i18n当前入口与旧断言；原缺档和超时单列，不新增门禁/功能。 下一步只按共同根因分批裁决剩余38组，不重跑已通过M2，不扩大开发范围；最终候选仍需可复现原测试依赖和正式主线接纳。6dd1d2c0本地，正式保持。


**最新：** c8124daf本地5文件，M2 12/12通过，六项失败集中关闭后仅一次完整backend；Compatibility Engine/Symmetry/Regression已PASS，新阻塞Domain Compatibility:551 research pending旧caution/实际insufficient_data。先集中裁决后续实际失败而非重复M2，另核对离线依赖可复现交付；私有队列及研究档案仅本地，未进入Git/发布包，正式保持。


**最新：** 52个M2原文件仅本地恢复，字节完全一致；12项M2集中执行6 PASS/6 FAIL（身份hold、长鳍白云来源、邦盖来源、玻璃猫字段权威、两项共享旧审核队列）。原完整backend已越过缺文件及三项Python原件检查，止于identity-variant-review-triage:45。下一步集中裁决6项实际失败，不盲改、不扩功能、不重复抓取、不新增治理；原始研究数据不推送或纳入发布包。HEAD 77856ce2保持，未部署。


**最新：** 77856ce2两测试文件，GBIF同一解析器/精确目录绑定12拒绝与1接受、持久化专项均PASS。完整backend停在缺失M2 licensed-field-batch测试；原目录有测试，候选缺import研究服务，另需核实3历史JSON与原预算拒绝脚本。仅审计/恢复原完整离线测试依赖并续跑门禁，禁止额外研究/模型调用或删测试。未推送/发布。


**最新：** 7cf7d2e4单测试提交，partial/unknown按原域规则裁决，Field Authority Approval完整PASS，保留来源/档案缺项/配对缺证及补信息权限。完整backend前14组及第15组已执行审批专项PASS，停在field-authority-persistence:46旧GBIF调用正则；仅核实当前等效身份复核行为及原后续门禁，不增加功能/治理。未推送/发布。


**最新：** 762f2760单测试提交，红绿灯/熊猫鼠GH无正式字段权威，原user-conclusion完整PASS；完整backend前14组通过，第15组已越过真实M1M2验收，停在field-authority-approval:137 readiness unknown/partial（status不足、policy补信息已过）。仅核查此新合同及原后续门禁，不修改已通过的项目，不增加功能。未推送/发布。


**最新：** 790b25c2已精确修复已审核品系pH，Gold Ram专项通过，实际金波子/熊猫鼠caution且入缸仍complete_information，未知/商业杂交保持hold。user-conclusion越过原失败到307行红绿灯/熊猫鼠GH边界断言（实际两种分组均insufficient_data+三类正向入缸缺证，GH warning空）。下一步仅核查GH权威与现有入缸合同，保留未裁决断言，继续原完整发布检查。未推送或部署。


**最新：** 37+3终止身份限制合同及原快照已集中闭合，4文件6d8ce0a8本地提交，3专项PASS。金波子两个失败测试确认同根因：已允许ph的reviewed canonical品系被phIdentityHeld一律屏蔽，非用户pH缺失。仅裁决直接审核5–6与品系知识5–7.2的既有权威顺序、精确读取保护；保留未审核品系限制与两原断言，之后续跑原发布检查。未修改业务源码或推送发布，不新增治理。


**最新收口：** 6测试文件899fd3d9本地提交；物种知识、Phase2-21、恢复原生命周期17项、正向配对/替代候选/证据边界、435组对称性、lint/API类型均PASS。原backend前14组通过，第15组最新失败test-compatibility-user-conclusion.ts:47（金波子/熊猫鼠三种pH/鱼龄输入均insufficient_data，required_fact_ph_missing但missingData空）；保留测试不盲改，集中裁决该实际冲突及剩余同类37+3身份限制旧快照/断言，继续原发布检查。未推送/合main/正式部署；产品业务基线bf921b3e不变，不等待账号、不增治理规则。


**正式发布原入口结果：** bf921b3e继续冻结。Golden Path合同及模拟识别回退PASS；原backend-release-gate止于黄金一眉道人sp_0196旧unknown与已审核freshwater冲突；独立身份桥测试随后历史hold总数37!=40；production-preflight拒绝t6任务分支，尚未接纳main。仅精确裁决已有合同与证据冲突（不盲改预期）、完成原发布检查及主线接纳/数据库元数据只读核验后正式部署。不再追问账号、不重复Preview、不扩展规则。正式仍5f573a7d。


**最新访客版收口：** 账号线上读回移至后续独立账号功能验收，不阻塞本次发布。3文件候选bf921b3e已通过类型/仓库/API/构建及双尺寸真实本机保存刷新，已推原Preview，待dpl_5xyKL41s8ZVzpoB6dfVbLMnjkpH6终态及托管专项。之后只执行原正式发布入口的固定候选独立验收与域名切换，保留旧正式及安全保护；不新增功能或工程规则。

终态：bf921b3e READY，托管访客双尺寸专项exit0，账号前置取消。下一动作只执行原正式发布入口的固定候选正式构建及验收，不重复Preview。

**最新：** cb24923f完整本地正式公开配置构建12.197秒和编译产物登录/API隔离专项均exit0。冻结源码、Preview与配置，不重复构建或开发。仅剩获准真实线上账号本人鱼缸读回、原发布入口独立授权、未绑定域名的正式环境部署及托管验收、最终域名切换。缺真实账号会话且releaseAuthorized=false，不执行Production部署；正式私有变量不可本地下载，不尝试绕过。

**最新收尾：** cb24923f已推原Preview分支并READY（dpl_9VxCKwf4Gg7H62gRMF8LBaC7882Z），托管3条QA404、匿名401、健康200、双尺寸登录/搜索/养护/混养专项exit0。正式两VITE公开变量已新增并读回与正式后端一致，未部署Production。只剩获准线上账号本人数据读回（缺会话，不创建账号/写测试鱼缸）、独立正式环境候选构建验收与发布授权。旧正式5f573a7d不变；不重复配置、推送、Preview验收或RAG开发。

**最新发布候选：** 未验RAG发布入口已本地隔离，cb24923f（5文件）精确提交，五种环境路由挂载检查/类型/仓库边界/生产构建/双宽度真实Chrome专项通过。下一步仅将此固定提交接入原受保护Preview并验证实际托管隔离，保留已验产品与既有Auth配置。未推送，旧940d72a7 Preview及Production仍不变；登录后获准线上账号只读GET仍缺会话。正式两VITE变量及独立发布验收/授权尚未完成。不要重复开发RAG、图鉴、养护、混养、登录。


**最新发布收口：** 940d72a7 READY保留；正式Auth公开URL/anon与Preview一致，正式缺两VITE变量，配置方案已核对但未写入。两个剩余门禁：(1) 既有获准线上账号本人鱼缸GET读回（无已确认测试会话，不自行注册或写正式库）；(2) 497文件累计发布范围中普通RAG与private-read路由新增，本地canary限制不足以证明全量隔离，精确核对旧线上能力并隔离未经验证新入口，不改RAG架构。关闭后按原流程补正式配置、固定发布候选与正式环境验收、Production授权。不要重复现有Preview构建、登录表单、混养/图鉴/养护验收。


**最新下一步：** 固定940d72a7，新受保护Preview dpl_3ejEtpBgFMyDMFi328DCARvKZqUx READY；分支专属前端Auth两变量已修复，真实390/1440登录表单、Auth settings200、匿名401和健康200均已通过。不要重复配置、构建或验收已过模块。Preview与Production共享Supabase且未找到已登记QA账号；仅使用明确获准的既有测试账号登录并只读核验本人鱼缸，禁止自行注册或写入正式数据。完成后进入独立正式发布范围对账及Production前端配置（未授权本轮变更）；不直接提升含未经确认累计变更/RAG的Preview。


**2026-12-22 下一唯一发布阻塞：** 940d72a7托管已取得设置入口/硬冲突/访客刷新两尺寸各3项实际通过证据，公共读取486物种/34篇、匿名401。普通登录因VITE_SUPABASE_URL、VITE_SUPABASE_ANON_KEY未配置而禁用；Production也未登记这两名称。优先核对现有Auth目标与公开客户端键的安全对应关系，通过原授权配置入口补齐精确Preview范围，重新构建同一源码并仅复测登录入口、非生产用户会话读回及必要受影响路径；不重开发登录/混养/图鉴/养护，不降低SSO或使用service-role。登录未通过不进入正式发布；无新增付费分支或正式数据写入。


**当前执行顺序（最新）：** 6文件已提交及推送940d72a7；本地真实网页登录、创建保存、刷新可见摘要、同浏览器A/B/A切换、旧会话拒绝和本机保护已取得行为证据（最后专项exit0）。冻结源码，不重复本地构建或已过路径。只核对既有新部署dpl_D8GdDnmzZ8EX8PS8Z7sRqcysp9yV的远端构建终态，再对受保护Preview实际验收登录、混养解释及数据读取；不使用正式库写入测试。后续Production独立授权。旧测试账号本地清理残留只在可确认归属与范围时处理。

终态更新：新Preview已READY（SHA940d72a7、SSO启用、匿名/login 302），不再核验构建或重复部署；直接进入受保护站点实际浏览器及只读验收。



**当前实际执行顺序更新：** 本地 Auth 双用户真实 API 读写及隔离已通过；混养硬冲突红灯摘要精确修复已验。当前6文件候选（基准9cdca31e）已有普通登录和退出/设置入口及本机保护，程序测试与真实网页登录通过。只读取当前 job wc_job_ssrhPsnwc-YWo80G 终态后，关闭网页创建/保存刷新、同浏览器换账号隔离、本机记录保持；保留云端换水历史编辑限制与迁移保护。未通过时不发布。通过后精确接纳6文件，确认新的受保护 Preview 和实际读回；Production独立授权。不要再次恢复 Docker/本地 Auth 配置或重测已过模块。

终态：wc_job_ssrhPsnwc-YWo80G 已 TIMEOUT 180秒；先诊断构建停滞、核验完整产物，再复测尚未完成的网页保存/账号隔离，不重新开发登录或混养。



**当前下一步（已完成版本对账及混养核心交互）：** 固定 `9cdca31e`，Chrome/Safari 390/1440 的两鱼、三鱼、数量、移除共16项已通过，不再重跑。恢复既有本地 `aquaguide_frontend` 登录验收配置（Auth 已健康，CLI status 与邮件端口仍待诊断），只在确认非 Production 的隔离环境使用真实用户会话完成创建/保存/刷新/双用户隔离。随后裁决剩余硬冲突替代与旧 caution/insufficient_data 断言差异；完成现有 READY Preview 的真实浏览器及数据读回，Production 另行授权。图鉴/养护已通过本地操作不重新开发；RAG 独立保留。


用户决定：将执行重心切回产品发布与实际使用体验；RAG 独立验收，不以Q04单题或完整RAG M0达标作为图鉴、混养、养护、鱼缸等可独立交付功能的统一前置条件。此为原混养M1→M2产品目标下的交付排序，不修改机器阶段声明、冻结行为、安全规则和发布授权。

- **P0 / T0+T6：先完成发布版本对账。** 复用现有 `.webcodex-worktrees/aqua-b16a966c-read-integration-20261218`，首个待核验候选固定为 `9cdca31ee56c4a991abcdcc85073b6beba1c2a23`；确认现有远端/受保护Preview/正式域名版本与该候选实际差异，保留3135 UI与486图片、34篇养护、混养与鱼缸有效修复。不得创建新工作区或整仓混入Dirty；未验证的不算接纳。
- **P0 / T5+T2+T4：基于同一实际候选做产品关键路径验收。** 真实移动Safari及桌面Chrome：查鱼、详情与图片、两/三鱼混养与替代、养护步骤和进度、真实登录用户鱼缸保存/刷新。仅修复证实的业务缺陷；按实际证据收敛下一固定候选。
- **P0 / T6：受保护Preview、真实浏览器读回，再走独立Production授权。** 不绕过静态路由配置保护，不因非阻塞长期缓存优化延迟核心产品验收；实际404/MIME如影响使用则列发布缺陷。保持既有云端数据/SSO/安全边界。
- **P1 / T3：独立 RAG 质量任务。** 冻结当前检索、范围、结构化事实生成与审核架构；仅通过正常授权的验收入口完成Q04选择→中文→独立Reviewer→引用，并复核Q07和陌生题真实SSE。原测试执行安全拒绝未解除，不重复派发被拒操作，不换模型、不增预算。问答尚不达标时保留已验证的安全降级或已有正式能力，不把未经验证的新RAG并入发布候选。
- **P2 / T1：持续补已有486条目录的家庭实用资料。** 保留已审数据和缺源/身份限制，仅补实际影响用户理解和选择的字段，不新增目录规模。

下一实际动作：只读核对9cdca31e及已有发布候选、既有验收记录与线上版本映射；然后根据差异进入关键路径真实验收。旧任务记录保留作为历史，不重启已经关闭的研究或治理工作。Production另行授权。



**T1 14鱼来源审核实际进度：** 已有36条原12鱼水质来源回执，本轮真实追加2条support源审核；现有38条source-reviewed非科学批准，剩余35条在已审核身份可进原Reviewer、19条待4鱼身份审核。原账本不可重试，勿覆盖已有回执。还需Source-only→Field Authority科学独立审核后才可正式入库、开放混养。参见`evals/AQUA_T1_CATALOG14_ORIGINAL_REVIEWER_TWO_FIELD_ACTUAL_RECEIPTS_QA_20261209.json`。

**本轮T6 Preview已成功READY，并核验SSO匿名302。** 下一T5用已授权的登录态真实浏览器核对14鱼实际搜索卡及移动Safari，不改变SSO；T1复用92条已有来源按影响家庭选鱼的字段批量提交原Reviewer，科学批准后再公开。**另有33鱼132条source-only来源字段目前只在本地代码，尚未进入本轮四文件Preview**，需独立精确接纳。Production仍未发布。`evals/AQUA_T6_CATALOG14_PROTECTED_SSO_PREVIEW_DEPLOY_QA_20261209.json`。

**下一阶段不重复开发脚本：** T0独立登记本轮14条私有新鱼及33条已核实参考数据的受保护SSO Preview精确发布并验证真实浏览器；T1仅针对会影响家庭用户选鱼/水质风险的字段走现有 Reviewer→Field Authority 批量审核，不能将92个来源参考直接当批准。新7类来源字段本地Chrome/Safari已验收，Production0。`evals/AQUA_T5_CATALOG14_EXTRA_HOUSEHOLD_REFERENCE_CHROME_SAFARI_QA_20261209.json`。

**14条新鱼四类家庭养护来源已在T1整理为50个安全参考字段**：14标准体长、13缸底尺寸、9最低群体数量、14行为；单独保留3条特定情境的升数示例，绝不当成已批准最低水体。下一T5接入当前候选详情参考区，Chrome/Safari验证，并在正式Preview发布前检查权限。原科学批准0、Production0。`evals/AQUA_T1_CATALOG14_EXTRA_HOUSEHOLD_SOURCE_REFERENCE_QA_20261209.json`。

**T5已完成14种来源参考的真实Safari/Chrome各3/3验收。** 新2种水温、pH、GH均`pending`且来源值显示，原12种审核标签不变；下一项为原T1批量补其余4个家庭养护字段（体长、最小水体、群游、行为）并独立审核；T0再单独批准受保护Preview。科学批准0，Production0。`evals/AQUA_T5_CATALOG14_SOURCE_GRADE_CHROME_SAFARI_QA_20261209.json`。

**T1｜14条已在Production私有入库、前端14/14种搜索候选和42项来源数值已接：** 新增2种三字段均`pending`，不具备科学批准/入缸资格；下一Owner T5应动态展示来源审核标签并验收Safari，再推进其余4个家庭养护要素。`evals/AQUA_T1_CATALOG14_LAST_TWO_HOUSEHOLD_SOURCE_REFERENCE_QA_20261209.json`。

**2026-12-09 · T5｜Safari 18.3 本地图鉴真页面与返回操作通过。** macOS 系统 Safari WebDriver 实际打开 Aqua `127.0.0.1:4173` 本地正式 Vite 构建：390px 月光鱼partial四字段、1440px 宝莲灯pending四字段、390px 黑裙鱼insufficient隐藏数值、1440px身份HOLD不出现参考卡，**4/4 PASS**；来源与许可URL/新窗口属性核对、移动端无横向溢出。真实 Safari 点击“返回”后弹窗关闭并返回`/encyclopedia?mode=browse`。与已完成Chrome4/4一起验证了T5的本地显示和来源边界，不修改科学资料和混养。**真实 iPhone Safari、SSO Preview及Production仍未验证/发布**。证据`evals/AQUA_T5_ATLAS_SOURCE_REFERENCE_SAFARI_NAVIGATION_QA_20261209.json`。

**T5图鉴来源参考真网页Chrome已4/4通过。** 下一步仅Safari与浏览器返回/来源链接查验；完成后T0另行登记受保护SSO Preview，Production待独立许可；T1继续14种草稿与家庭鱼扩容，T2仍按已审数据。`evals/AQUA_T5_ATLAS_BATCH33_REFERENCE_PANEL_QA_20261209.json`。

**本地参考资料已接入图鉴真实详情抽屉：** 31种展示参考卡，30种有四项参考数值，T1原来源132条，T2不消费。下一项：真实Chrome/移动端验证打开详情、返回、来源链接、身份HOLD和insufficient，之后才独立进行受保护SSO Preview；继续14条私有身份草稿与家庭常见鱼扩容。证据`evals/AQUA_T5_ATLAS_BATCH33_REFERENCE_PANEL_QA_20261209.json`。

**T0下一最短用户可见交付：** T5在原图鉴展示已核对来源权利、字段精确来源的家庭养护参考值（标注“参考/待独立科学审核”，与混养批准分离），不得把partial变reviewed；T1继续审关键缺口和14种新鱼。当前模型真实2次/8条回执（4partial、4insufficient），Field Authority 0，新增公开鱼卡0。`evals/AQUA_T1_GROUPED_SP0011_POSTFIX_FOUR_FIELD_REVIEW_QA_20261209.json`。

**T0下一精确执行：** 准入未使用的sp_0011原始网页四字段一次本地Ollama Reviewer调用（引用新版源支持/科学批准分离的代码SHA、生产来源SHA、当前单向账本SHA），之后验证真实四字段回执。sp_0010绝不重放。`evals/AQUA_T1_GROUPED_SOURCE_SUPPORT_VS_FIELD_AUTHORITY_SEPARATION_QA_20261209.json`。

**T1真实审核后唯一下一项：** 修复原Reviewer“来源支持 vs 独立科学批准”语义混淆；sp_0010四条已使用单向账本不得重放。在未经调用的新物种来源上验证清晰字段支持与严格科学签核分层，再由T0精确准入一组新的本地批次。已真实完成1次模型调用/4条合法回执，但4条均insufficient且新增科学批准0、发布0。证据`evals/AQUA_T1_GROUPED_ORIGINAL_REVIEWER_REAL_SP0010_RECEIPT_QA_20261209.json`。

**T0唯一下一执行：** 基于已验收原Reviewer四字段一次性本地分支，为未尝试的`sp_0010`审核单元建立准确的批次/来源/源码/账本SHA+四字段TaskID许可，随后T1只执行一次本地Ollama调用，失败不重放，收到真实回执后交原Field Authority。`evals/AQUA_T1_ORIGINAL_REVIEWER_FOUR_FIELDS_ONE_CALL_CANARY_IMPLEMENTATION_20261209.json`。

**T1下一精确执行：** 已归并33来源/132字段（并识别4条既往尝试字段，禁止重放）；在原Reviewer内取得独立多字段科学回执的准确签名范围及Field Authority真实接纳，优先GH、成体大小、最小水体和群游性格，其他172候选及14身份草稿继续保留待审；不得把来源预检PASS冒充批准。`evals/AQUA_T1_GROUPED_ORIGINAL_SOURCE_REVIEW_PRECHECK_QA_20261209.json`。

**CURRENT PRODUCT P0：混养 M1→M2；当前 T1 科学签核 HOLD，T2 既有安全回归独立排队。**

**2026-12-09 · T0｜GH/身份回归旧证据的独立 Owner 映射。** 原8组测试中两组 GH 旧硬冲突期待依赖未独立批准的 GH 来源，当前仅 pH 边缘谨慎／缺正向配对证据，不准把来源草稿强制判红；`fishIdentityHeldSpecies` 当前94个 `unresolved_identity`，另有55个 `unreviewed_new_object` 独立统计。原 T1 科学审核继续 HOLD。登记唯一 T6 只改两份原 Owner 脚本，精确将 `test-compatibility-core-field-coverage.ts` 与 `test-compatibility-real-pairs-and-triples-20261117.ts` 交 T2 修订旧测试，不改 Domain，不发布。证据 `evals/AQUA_T0_T6_GH_IDENTITY_TEST_OWNER_SCOPE_20261209.json`。

**2026-12-09 · T0 独立精确窗口｜T6_TWO_EXISTING_PH_TEST_EXACT_OWNER_MAPPING_20261209。** 现行 T1 两身份＋两 pH 独立科学签核保留 HOLD，不自动批准。因两条历史 pH 回归文件未登记 T2 Owner（`CHAT_TASK_OWNER_UNASSIGNED`），临时串行接纳 T6 仅修改 `scripts/aqua-authority-preflight.mjs` 与 `scripts/test-documentation-authority.mjs` 的精确文件归属，完成后交 T2 修复原测试断言，不能改运行时科学规则、调用模型或写 Production。证据：`evals/AQUA_T0_T6_TWO_LEGACY_PH_TEST_OWNER_SCOPE_20261209.json`。

**2026-12-09｜T0最新状态：家庭观赏鱼身份先入库＋七字段批量主线。** 用户明确优先：首批身份草稿、不等待全部养护字段；集中补温度/pH/GH/成体体长/最小水体/群游数量/性格；继续扩物种目录；原Reviewer批准的同版本数据先进入图鉴，再给混养。正式Supabase已真实执行一次迁移并写入首批12＋后续2条私有身份草稿（sp_0487至sp_0500），现500总记录＝486已发布＋14私有draft；匿名仅看到486，14条养护字段为空，科学Field Authority新增批准0，新增正式公开鱼卡0，新增混养物种0。云迁移实际版本20261209054728，仓库202612090001来源不可重复执行。现有308条淡水鱼旧温度、pH、最小水体、性格数值已有，不代表已审核；已审核兼容档案137，淡水群游数量已审39，私有来源448条候选仍是scope_hold。T1下一轮复用现有私有来源和原Reviewer批量处理七字段与真正缺口，持续扩目录；T5只展示授权资料并标注参考级别；T2只消费原审来源和同一版本且不得自动放绿；T6负责完整发布验证。正式网页新增鱼卡和真实Admin API部署仍未完成。证据：evals/AQUA_T0_T1_SPECIES_PRODUCTION14_HOUSEHOLD7_PIPELINE_20261209.json。

**2026-12-09 · T0｜首批12种鱼身份草稿工程已本地接纳。** T6 已在唯一正式工作区接入 `speciesAdminIdentityDraftInputSchema`、原 Admin `POST /species/identity-draft` 与新迁移 `202612090001_species_identity_draft_safe_publication.sql`；原已有完整鱼卡输入合同保持不变。12/12 真实身份输入、TypeScript、Web 构建、Focus60、身份边界及原 `public.species` DDL 隔离 PG17 均通过。草稿允许难度、温度、pH、换水、性情等九项养护字段未知，`identity_only_draft=true`；原完整鱼卡与发布数据保留，身份草稿不得发布、不得对外展示为正式鱼、不得进入 T2 混养。真实 Supabase 迁移与12条草稿写入 **尚未执行**，原Reviewer/FieldAuthority新增批准0、正式鱼卡0/12、Production写入0。下一步唯一验收为 **T0/T1 受控目标环境迁移→原 Admin 身份草稿12条写后读回→来源及FieldAuthority审核→完成后受控晋级**；不得因源码通过而宣称生产入库。真实证据 `evals/AQUA_T6_CATALOG12_IDENTITY_DRAFT_IMPLEMENTATION_QA_20261209.json`。

**2026-12-08 · AQUA_T0_CATALOG12_STAGE_SCOPE_20261208 · 按用户最新优先级先做常见家庭观赏鱼物种身份扩容。** 原 T5 未登记图鉴源码已利用原 T6 签名归档（准确 SHA 7a7e8e02…）执行单文件精确恢复；正式 Authority --preflight PASS，源文件已仓库外完整保留。T6 当前 Preview/类型修复任务未完成、保留排队；本轮只改下一唯一工作次序，不改原 M1→M2 科学安全规则。T1 下一唯一精确写入任务为 `T1_CATALOG12_IDENTITY_SOURCE_CANDIDATES_20261208`：仅 `src/data/catalogPendingHouseholdSpecies.ts`、`src/data/catalogReviewSourceCandidates.ts`，将 12 种已核对未收录家庭鱼学名及旧名加入原候选来源路径，状态统一 draft/unmatched，保留 486 旧目录 ID 与 308 鱼类现有卡；不造温度、pH、缸体、性情或硬混养许可，不创建第二套 Reviewer，不将来源引用当成已批准。完成 T1 原文件 + 回归与封存后，再由 T0 独立分配 T5 搜索/图鉴基础身份展示和 T2 同版本验收；当前新增正式鱼卡 0、Field Authority 0、Production 0。证据 `evals/AQUA_T0_CATALOG12_STAGE_SCOPE_20261208.json`。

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

> **2026-12-07 · T2实际修复已审单养风险消费：** 经过T2单文件精准源码修改、61 PASS/4 FAIL原混养回归、7组/42次两阶段、1,770组无结论变化、T4模拟保存、TypeScript PASS，半月斗鱼经公开已审核单养＋高领地性阻断成功。旧4个断言不可削弱科学事实，且原 `scripts/test-tank-compatibility-engine.ts` 仍为`UNASSIGNED`测试Owner。**下一唯一T6** `T6-LEGACY_TANK_COMPAT_QA_EXACT_OWNER_01`：只为此现有单文件分配T2 Owner，不触碰科学数据和其他脚本；随后T2更新与已审字段事实相符的旧断言并做完整回归，继而T4/T5真实浏览器验收。证据 `evals/AQUA_T2_REVIEWED_SOLITARY_CONSUMPTION_20261207.json`。Reviewer 与Production独立HOLD。

> **CURRENT PRODUCT P0 · 混养 M1→M2**。当前任务范围见下文的正式 P0 记录。
> **2026-12-07 · 宝莲灯家庭 pH 审核调用的真实结果：网络超时，单次许可已消费。** 原源 SHA 与只读预检 PASS，但独立 ModelScope 来源审核调用返回 `UND_ERR_CONNECT_TIMEOUT`，一向尝试账本已登记、禁止重放；旧 FishBase 4–6 pH 继续生效，熊猫鼠6–8；按已审核群游8+6验收仍黄灯。下一步优先 T1 以原 Reviewer 收敛可独立签收的家庭数值差分，不能伪造批准或新开循环重试；T2/T5继续用户可理解的混养结果验收。证据 `evals/AQUA_T1_CARDINAL_PH_ONE_SHOT_SOURCE_REVIEW_QA_20261207.json`。

> **2026-12-07 · T1 Focus9 真实图鉴名称修复已完成，科学审核仍待签收。** `sp_0467`「黑尾大勾」已按原学名和独立商品名证据纠正为「黑扯旗／黑幻影灯」，不将 `Moenkhausia costae` 的资料强塞给原物种。Reviewer 无模型预检现为 **3 个待独立审阅目录关联、0 个当前名称冲突**；真实 Field Authority **0/3**、Production 0 写入，旧三条模型请求不可重放。下一 T1 `T1-FOCUS9_THREE_DIGITAL_CATALOG_OBJECT_REVIEW_01`；T5 UI 浏览器旧断言与现行 Domain caution 分歧单独保留。证据 `evals/AQUA_T1_FOCUS9_CATALOG_DISPLAY_NAME_CORRECTION_20261207.json`。


> **2026-12-07 · T1 发现并阻断 Focus9 一条真实家庭商品名→学名错配。** 原图鉴 `sp_0467` 把「黑尾大勾」关联 `Hyphessobrycon megalopterus`（黑扯旗／black phantom tetra），但多家独立水族商家的「黑尾大勾/黑尾大勾旗」商品标为 `Moenkhausia costae`；不是 GBIF 本体的错误，而是 Aqua 本地中文商品名称与物种关联的冲突，不能以 GBIF EXACT 99 或旧3条模型 taxon supported 覆盖。T1 已在原 `src/data/catalogFieldReviews.ts` 的**同一 sp_0467 identity draft** 增加来源链接及 `CONFLICT / HOLD`，未删除信息、未批准也未改共享 `fishData.ts`。原 Reviewer 精确身份预检现明确区分「学名档案3/3核对」与「数字目录名称：霓虹燕子、斑节鳉 2 条待独立审批候选；黑尾大勾 1 条冲突HOLD」；旧模型3原回执与账本SHA未变。新增真实图鉴/原回执/审核草稿联动回归 PASS，独立原Reviewer旧HTML/安全负例、TypeScript、原Field Authority保护及canonical身份测试PASS。**后续最小修复**：原 `src/data/fishData.ts` Owner门禁查得 `CHAT_TASK_OWNER_UNASSIGNED`，必须T6精确映射后由对应T1在单独范围修正商品名及相关目录数据（不能直接把黑尾大勾的养护事实嫁接到 `M. costae`），并独立送两条无名称冲突的候选进入原审批；未获审核批准不得开放身份/混养。下一唯一 `T6-FOCUS9_FISHDATA_EXACT_OWNER_MAPPING_01`。证据 `evals/AQUA_T1_FOCUS9_DIGITAL_CATALOG_IDENTITY_EVIDENCE_20261207.json`。

> **2026-12-07 · T1 原 Reviewer 的三条本地独立模型调用真实完成并归档。** 依T0正式一次性窗口，在唯一工作区用现有 `scripts/run-aqua-m2-independent-field-review.ts` 调用本机 `qwen3.5:9b` 三次，原尝试账本在每次调用前先落盘；三条 `SOURCE_SCOPED_IDENTITY_REVIEWER_RECEIPT_ONLY` 均有真实原始模型响应、契约校验PASS、无失败及重试，原账本SHA `be62dfe…f213d`→`caf3786…efa08`，真实原件回执SHA `6eae022…cc1a9`。霓虹燕子/黑尾大勾/斑节鳉 **3/3 GBIF taxon `supported`**，但三条 `catalogObjectBinding` 都为 `unverified`，不等于 Aqua 原 Field Authority 已签核，仍为0/3。独立读回现有数字图鉴 `src/data/fishData.ts` 与三GBIF学名/物种ID精确匹配 **3/3 PASS**，当前模型使用了针对现实中实体鱼来源的保守判定，混淆数字目录对象与实体鱼个体；**不得据此要求常见家庭鱼逐条遗传学/物理血统证据**。**下一唯一 `T1-FOCUS9_DIGITAL_CATALOG_IDENTITY_EVIDENCE_REVIEW_01`**：对准数字图鉴 Aqua ID→学名映射与归档GBIF匹配，以新来源边界审核对象关联，禁止重放已完成的3请求；实际独立审核、原 Field Authority 必须真实签收，才可开放混养所需字段。生产0写入/付费云0请求/没有自动批准。证据 `evals/AQUA_T1_FOCUS9_LOCAL_IDENTITY_ORIGINAL_REVIEW_DISPATCH_ACCEPTANCE_20261207.json`。

> **2026-12-07 · T0 为 Focus9 三种身份正式登记原 Reviewer 本地独立审阅的一次性窗口。** 源候选及响应契约已通过零模型测试，指定唯一写入Owner T1、现有 `scripts/run-aqua-m2-independent-field-review.ts`、原 `evaluation/product/aqua-m2-independent-field-review-attempts.json` 与 `evals/AQUA_T1_FOCUS9_LOCAL_IDENTITY_REAL_REVIEW_RECEIPTS_20261207.json`，三条确定性请求ID且旧账本命中均为0；指定 `qwen3.5:9b` 本机 Ollama、总最多3条、逐条持久化后调用、失败不重试/不重放、0付费云请求。输出严格分离 taxon 支持与 catalog 对象绑定；真实回执不等于自动 Field Authority。**下一唯一 `T1-FOCUS9_LOCAL_IDENTITY_ORIGINAL_REVIEWER_DISPATCH_01`**：沿用原 Reviewer 执行受限本地模型，安全归档原输出与尝试结果，复核原 Science/Field Authority 不可自动提升。证据 `evals/AQUA_T0_FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_20261207.json`。

> **2026-12-07 · T1 既有独立 Reviewer 的 Focus9 身份响应契约完成本地验收。** 仅扩展原 `scripts/aqua-m2-independent-reviewer-contract.ts`、`scripts/run-aqua-m2-independent-field-review.ts`、已有 `scripts/test-aqua-t1-focus9-original-reviewer-html-20261205.ts`：绑定三种 GBIF 归档原件SHA、Aqua物种ID/学名/usageKey/精确来源引用，区分 `taxonomySupport` 与 `catalogObjectBinding`；模型提出 supported 仅作为候选响应，**不能代替原独立模型运行回执或原 Field Authority**，三类发布/审批权限始终为 false。通过既有原 Reviewer `--verify-identity-only=true --verify-only=true --identity-response=...` 验证3条合成测试响应，16条篡改/越权负例全部拒绝；旧原始HTML/7条家庭资料及原16项来源负例、Web TypeScript PASS。仅测试假响应，不产生真实独立审核凭据；审签 `0/3`、Field Authority `0/3`，原尝试账本SHA保持 `be62dfe6…f213d`，模型调用0/Production0。**下一唯一 `T0-FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_01`**：为现有 T1 Reviewer 的独立本地 `qwen3.5:9b` 至多三条身份任务配置精确一次性写入范围、账本请求ID及回执Owner，无旧请求重试和任何付费云模型；正式调用与记录须在该窗口独立准入后执行，Review回执真实存在才交 Field Authority。证据 `evals/AQUA_T1_FOCUS9_INDEPENDENT_IDENTITY_RESPONSE_CONTRACT_QA_20261207.json`。

> **2026-12-07 · T1 已将三条 GBIF 身份对象精确接入原 Reviewer 的零模型输入预检。** 仅修改原 `scripts/run-aqua-m2-independent-field-review.ts` 及已有原Reviewer测试：新增严格 `--verify-identity-only=true --verify-only=true --dispatch=false --max-requests=0` 通道，逐项核对原归档 GBIF SHA、308目录来源、三种 Aqua 物种 ID＋标准学名＋GBIF usageKey、CC BY署名、当前源控制 `CatalogFieldReviews` 草稿与独立Reviewer回执不存在。3/3 正例PASS、身份包造假/原件篡改/越权派发等16反例全部拒绝，原Reviewer 7项家庭网页来源验证与8＋8原负例PASS，Web TS PASS，原模型尝试账本 SHA 不变；新脚本0、模型调用0、Field Authority0、Production0。**明确未签核**：本通道只验证原身份输入，不能签发 Reviewer 决定或直接批准 Field Authority。**下一唯一 T1 `T1-FOCUS9_IDENTITY_INDEPENDENT_RESPONSE_CONTRACT_01`**：复用原Reviewer与原账本、优先本地零费用 `qwen3.5:9b`，建立三条身份独立审阅的严格回执契约、限次及错误不重试；只在经过原独立签核和原 Field Authority 验收之后更新身份，绝不自行把本次预检升级为批准。证据 `evals/AQUA_T1_FOCUS9_ORIGINAL_IDENTITY_PRECHECK_ADAPTER_QA_20261207.json`。

> **2026-12-07 · T0 完成 Focus9 三物种原 Reviewer 入口及零成本预检。** 最新正式 `--preflight PASS`；以现有 `scripts/run-aqua-m2-independent-field-review.ts --verify-only=true --verify-source-only=true --dispatch=false --max-requests=0` 对原4个家庭网页、7条 source-only 候选执行真实核验 PASS，账本 SHA `be62dfe6…7ba7375b1af213d` 与GBIF原件 SHA `5d9314c4…9830d2` 前后不变。原GBIF三条学名/usageKey/图鉴对象精确比对 3/3 PASS，原审核负例和 canonical 身份体系 PASS。**第一分歧不是缺来源：**原 Reviewer 的 source-only 通道仅支持 `social_behavior/territoriality` HTML，普通独立字段通道仅支持已约束的网页/PDF/Parquet事实且输出 `canPublishField=false`，尚无三条 GBIF JSON→Aqua 身份对象的独立审核回执入口；旧ModelScope失败请求属于 `sp_0473`、不可重试。已只读查到本机 Ollama `qwen3.5:9b`，但这只是可用性，不是身份审核结果或正式调用许可。**下一唯一 T1：`T1-FOCUS9_IDENTITY_ORIGINAL_REVIEWER_INPUT_ADAPTER_01`**：在既有 Reviewer 的精确源码/原测试内添加仅限三GBIF对象的 SHA/身份字段核验与独立 Reviewer 收件契约（不另建脚本/审批系统），优先只做零模型输入/负例/回执约束，取得真实审签后才由 Field Authority 接纳。当前 `independentReview=0/3`、Field Authority `0/3`、Model/Production调用0；继续禁止模型旧请求重放、草稿自动批准。证据 `evals/AQUA_T0_FOCUS9_IDENTITY_REVIEWER_ROUTE_PREFLIGHT_20261207.json`。

> **2026-12-07 · T1 三种Focus9鱼种身份只读复核完成，来源已齐，独立审核仍为0/3。** 正式 `src/data/catalogFieldReviews.ts` 霓虹燕子 `sp_0135/Pseudomugil furcatus/GBIF2411765`、黑尾大勾 `sp_0467/Hyphessobrycon megalopterus/GBIF2354646`、斑节鳉 `sp_0113/Epiplatys annulatus/GBIF2348780` 均为 `draft`、`reviewedAt=null`；三条原GBIF来源已登记并核对原始归档 SHA `5d9314c4…9830d2`，Catalog原源码SHA `275d0dff…77e02` 与既有证据相符。T1原HTML Reviewer 4原页/7候选、8旧＋8来源负例、2禁止绕过派发路径均PASS；Field Authority保护与品系身份隔离测试PASS。已核实旧ModelScope单次调用用于另一物种 `sp_0473`，`ECONNRESET`且无有效回执，禁止重试/复用；三条身份本轮未触发任何新模型。T2 Focus9 API本地负例曾3/3挡住无独立审批身份，但未发布、无云端验收；不可把CC BY来源或GBIF匹配当Field Authority终签。**下一唯一 T0 `T0-FOCUS9_THREE_IDENTITY_ORIGINAL_REVIEWER_PREFLIGHT_01`**：只做原Reviewer三个精确身份对象的零成本来源/调用路线预检和一次性窗口核准；涉及可能收费的全新模型审核需独立精确许可，禁止复放旧请求。真实Review回执后才由T1在原Field Authority推进并交T2复算。证据 `evals/AQUA_T1_FOCUS9_THREE_IDENTITY_REVIEWER_READINESS_20261207.json`。

> **2026-12-07 · T5 已接通混养评估签名并通过真实 Chrome 防重复历史验收。** 仅修改原 `src/components/CompatibilityRiskCalculator.tsx` 的记录调用签名：以同缸、选鱼数量／生命周期、已存鱼群、实际水质/体积/稳定性、`catalogVersion`、结果与配对规则组成可跨刷新稳定的 `evaluationSignature`，向已独立封存的 T2 服务传递。真实 Chrome 1280×900：熊猫鼠＋孔雀鱼两鱼刷新 ID不变；再加宝莲灯三鱼刷新 ID不变；改变孔雀鱼数量，新ID正确生成，即使状态仍 `insufficient_data`。Chrome 移动390×844：身份HOLD的迷你鹦鹉鱼备选保存与刷新 ID不变；pH6.5→7.2 即使结论未变也生成新评估，再刷新稳定。真实鱼缸库存0意外改动、JS异常0，Web TS PASS、旧科学引擎65/65；不改Domain、Reviewer、数据审核、Production。**只验收本地 Chrome，不声称Safari/WebKit、受保护Preview或云端保存已通过**；旧自动化选择器与T2一项旧断言另列后续，不阻断已证明的真实路径。**下一唯一 T1 `T1-FOCUS9_THREE_IDENTITY_REVIEWER_READINESS_READ_01`**：只读核对三种待审鱼身份的原Reviewer凭据、回执及Field Authority门禁，能沿用现有审批即继续，不新建审核系统、不主动触发付费模型/Production。证据 `evals/AQUA_T5_COMPATIBILITY_SIGNATURE_REAL_BROWSER_QA_20261207.json`。

> **2026-12-07 · T2 混养记录签名防重服务已实现并完成隔离验收。** 原 `src/services/compatibility/compatibility-records.service.ts` 只增可选 `evaluationSignature` 字段，若同缸、同物种集合、同结论且同签名已记录，直接返回原记录，不改UUID/评估时间/存储、也不重复上报 `compatibility_completed`；不同签名（数量／鱼缸水质／审核版本）、结论或鱼缸仍执行原有记录更新，旧无签名调用仍保持旧语义。隔离7类场景全部PASS、原onboarding激活回归PASS、混养引擎65/65、T4计划入缸mock PASS、Web TS PASS；仅本地源码，零Production与科学/身份审核。**本轮尚未接通页面，因此真实刷新仍可能重写记录，不可宣布端到端修复。下一唯一 T5 `T5-COMPATIBILITY_RECORD_SIGNATURE_UI_HANDOFF_01`**：仅在原 `src/components/CompatibilityRiskCalculator.tsx` 接入基于原计算签名、数量、鱼缸水质、审核版本的稳定签名，并用真实Chrome两鱼／三鱼及刷新验收不再改历史；不修改科学Domain/Reviewer。证据 `evals/AQUA_T2_COMPATIBILITY_EVALUATION_SIGNATURE_SERVICE_QA_20261207.json`。

> **2026-12-07 · T2 混养历史记录刷新只读根因核验完成。** 本地内存模拟正式 `recordTankCompatibility` 同一鱼缸＋同一三鱼组合＋相同 `insufficient_data` 连续调用，第二次 UUID 不同并覆盖首条，历史仅保留1条；改为 `caution` 时确实需触发新记录。原因：页面 `recordedEvaluationKeyRef` 只在本次挂载内记忆计算签名，刷新后清空；T2结果存储未保留签名，每次调用重新生成 UUID；养护历史又以 UUID 为主键。T2 单文件 `src/services/compatibility/compatibility-records.service.ts` 所有权 PASS，但唯一页面调用者 `src/components/CompatibilityRiskCalculator.tsx` 明确归 T5，T2 直接写此文件被 Owner 拒绝。不能仅按鱼种与结论去重，否则相同风险等级下数量、水质、证据变化后的真实计算将被误吞。**下一唯一 T2：`T2-COMPATIBILITY_RECORD_EVALUATION_SIGNATURE_SERVICE_01`**，仅新增向后兼容的可选评估签名及同签名持久化防重；其余逻辑、旧记录、科学结论、入缸权限不变，之后由独立 T5 精确窗口在 UI 传入包含数量、鱼缸条件和结论依据的稳定签名并验收刷新不改写。证据 `evals/AQUA_T2_COMPATIBILITY_RECORD_REFRESH_READ_20261207.json`。

> **2026-12-07 · T4 本地真实用户路径验收通过，仍有跨 Owner 与浏览器发布缺口。** 原正式 `--preflight PASS`。本地 Chrome 1280×900 实际查鱼、熊猫鼠6＋孔雀鱼5、再加宝莲灯1，按真实页面保存备选后刷新：两鱼／三鱼备选、数量和心愿单不丢，熊猫鼠原有6尾不改、0自动入缸、0页面脚本错误；Chrome 移动390×844 对身份HOLD的迷你鹦鹉鱼保存与刷新同样通过。T4本地计划鱼仓储5例、服务器权限5例、创建/删除边界、Web TypeScript PASS，0模型／0 Production。**不等于**云端真实持久化、Safari或受保护Preview通过：本机 WebKit Playwright 版本不匹配无法启动。发现T2结果记录 `recordTankCompatibility` 在页面刷新时为未变化的三鱼判断改写 `id/evaluatedAt`；旧浏览器自动化文案断言落后于正式UI，原T2计划入缸脚本另有第99行`caution`对`insufficient_data`旧期待。以上均未跨Owner修改。**下一唯一T2** `T2-COMPATIBILITY_RECORD_REFRESH_STABILITY_READ_01`：只读核查评估记录的真实写入语义并提出最小防重方案，不擅自压制真实重新评估；后续T1独立身份Reviewer与T5 Safari/Preview分支保留HOLD。证据 `evals/AQUA_T4_LOCAL_TWO_THREE_SAVE_RELOAD_BROWSER_QA_20261207.json`。

> **2026-12-07 · T2 四项旧混养回归断言已按真实审核事实校准，65/65 PASS。** 仅调整既有 `scripts/test-tank-compatibility-engine.ts` 八处测试约束：七彩神仙鱼以已审 `group_requirement_gap` 提示群体差异；雷龙捕食源已审不等于所有资料就绪，保留 `species_evidence_ceiling/partial`；Karbi Anglong 的品系 pH 继承仍未获审核，继续 `insufficient_data`；小精灵鱼已审群游至少6尾，计划1尾保留警告。正式两阶段7组/42次、Focus60同条件1770对、违规自动入缸0，Web TS `--noEmit` 退出0。未改科学数据/引擎、未批准T1三种身份（0/3）、未改Production。**下一唯一 T4 `T4-HOUSEHOLD_REAL_SAVE_RELOAD_QA_01`**：验证查鱼、两／三鱼风险解释及备选鱼保存→刷新实际链路，随后 T5 Chrome/Safari/受保护 Preview；身份独立Reviewer继续独立HOLD。证据 `evals/AQUA_T2_LEGACY_TANK_FOUR_REVIEWED_EXPECTATIONS_QA_20261207.json`。

> **2026-12-07 · T6 完成旧混养回归单文件精确 Owner 接线。** 只在原 `scripts/aqua-authority-preflight.mjs` 将 `scripts/test-tank-compatibility-engine.ts` 归属为 T2，未改混养规则、T1 审核、Production 或模型。T2 正例 1、其他角色拒绝 6、相邻路径拒绝 3；正式 Authority 全量治理测试、精确 T6 Scope、`git diff --check` 均 PASS。当前旧混养回归为 61 PASS / 4 FAIL，4 个旧断言需由 T2 结合已审事实及身份门禁调整，尚未宣布全绿。**下一唯一 T2：`T2-LEGACY_TANK_COMPAT_FOUR_EXPECTATION_ALIGNMENT_01`**，仅允许测试文件一处，禁止以降级已审事实消除 FAIL；随后 T4/T5 做网页和鱼缸保存刷新验收。证据 `evals/AQUA_T6_LEGACY_TANK_COMPAT_EXACT_OWNER_QA_20261207.json`。

> **2026-12-07 · 用户最新开发优先级及一次性治理恢复：** T0 已以仓库外双文件备份和 Authority 原 SHA 精确恢复 `packages/domain-rules/src/compatibility.ts`、`src/services/compatibility/compatibility-authority-guard.ts`，正式 `--preflight PASS`。下一唯一产品写入阶段指定 T2：`T2-HOUSEHOLD_RISK_CONCLUSION_AND_REVIEWED_FACT_CONSUMPTION_01`，优先处理余下 5 项已定位的事实消费／旧断言，保持 pH/GH/群游/捕食风险不降级；之后 T4/T5 做查鱼→两／三鱼→风险解释→备选鱼保存与刷新 Chrome/Safari/受保护 Preview 验收。宝莲灯 sp_0432/ph 一次性 Reviewer 作为独立 HOLD，不再占用当前产品写入窗口；Field Authority、付费模型及 Production 维持各自门禁。详见 `evals/AQUA_T0_LIGHTWEIGHT_DEV_RECOVERY_20261207.json`。

> **2026-12-07 · T0登记宝莲灯新独立单次Reviewer写窗。** 正式preflight PASS，源blob和Taxon验证PASS，原账本4、新ID0重复、原回执不存在。下一唯一T1 `T1-CARDINAL_PH_NEW_ONE_SHOT_SOURCE_REVIEW_01`：仅对新requestId `632802fe9a30646e5f71267c9f7a0575c15066dac9c84e3d8df5217b6a4c4942`通过原ModelScope最多一次可能计费source-scoped Reviewer，必须先新预检、精确Owner/账本范围PASS，失败不重试。其结果不能替代家庭长期科学适用性、权利及Field Authority批准，维持pH4–6及Production HOLD。证据evals/AQUA_T0_CARDINAL_PH_ONE_SHOT_REVIEWER_REGISTRATION_20261207.json。

> **2026-12-07 · T6新宝莲灯Reviewer回执Owner阻断已解除。** 仅本次632802fe…a4c4942的JSON回执属T1，1正例+6跨Owner+3邻接拒绝、原治理测试PASS；没有模型派发。下一唯一T0-REGISTER_CARDINAL_PH_NEW_ONE_SHOT_REVIEWER_WINDOW_01：T0给新ID单独判定一次成本/Owner写窗，后续T1原Reviewer只能最多1请求，不重试旧Beckfordi失败，不能审批科学/版权/Production。证据evals/AQUA_T6_CARDINAL_PH_EXACT_RECEIPT_OWNER_QA_20261207.json。

> **2026-12-07 · T0新宝莲灯pH单条Reviewer派发门禁审计。** 新requestId 632802fe…a4c4942 不重复；ModelScope单条最大1可行但可能计费，Ollama原Reviewer严格需要两条。第一阻断：单条新回执路径Owner=UNASSIGNED。**下一唯一T6-CARDINAL_PH_ONE_SHOT_RECEIPT_EXACT_OWNER_MAP_01**：T6只在原治理脚本添加该精确T1 receipt owner，不修改旧账本或放宽科学；其后T0再独立接纳T1一次性许可与Field Authority分层。证据evals/AQUA_T0_CARDINAL_PH_EXACT_MODEL_RECEIPT_OWNER_WINDOW_20261207.json。

> **2026-12-07 · T1宝莲灯pH原Reviewer请求就绪但未派发。** 唯一原请求ID `632802fe…a4c4942` 不在已有4条账本中；请求包已包含真实源SHA、已审环境4–6、家养独立参考及pH6.5/7慎养用户场景。**下一唯一T0 `T0-CARDINAL_PH_REVIEW_DISPATCH_SCOPE_DECISION_01`**：判定一次全新请求的精确成本授权/one-shot账本与独立科学终审安排；未获许可保持零模型调用、零审批、旧字段有效，严禁重试历史失败请求。证据`evals/AQUA_T1_CARDINAL_PH_INDEPENDENT_REVIEW_REQUEST_20261207.json`。

> **2026-12-07 · T0已正式接纳sp_0432 pH家庭/环境差分，下一唯一T1独立评审请求准备。** `T1-CARDINAL_PH_APPLICABILITY_REVIEW_REQUEST_01`仅用既有原Reviewer证据与字段，准备多来源适用性问题/精确Taxon、上下限、wild/家庭/繁殖分层与现有6.5/7慎养影响；禁止新脚本、盲模型调用、直接批pH和无证据绿灯。Field Authority与Production继续HOLD。证据`evals/AQUA_T0_ACCEPT_CARDINAL_PH_SCIENCE_SCOPE_20261207.json`。

> **2026-12-07 · T1宝莲灯家庭pH科学范围核查完成。** 已审环境4–6与新家养候选4.6–7分场景，Aquarium Co-Op 4–7.5/SeriouslyFish 3.5–7.5作外部对照；pH6.5–7的真实`caution`应作为独立Reviewer目标，而非擅自转绿。下一唯一`T0-ACCEPT_CARDINAL_PH_SCIENCE_SCOPE_AND_REVIEW_WINDOW_01`：T0接纳差分、登记T1独立评审精确一次性范围；旧ModelScope失败请求不可盲重试，Field Authority/生产未批准。证据`evals/AQUA_T1_CARDINAL_PH_INDEPENDENT_SCIENCE_SCOPE_20261207.json`。

> **2026-12-07 · T0正式接纳宝莲灯家庭pH原来源与原Reviewer零派发预检，下一T1科学评审。** 三份原始网页SHA归档、1条`sp_0432/ph`既有Reviewer source-precheck PASS，0模型/科学审批/云写。下一唯一T1-CARDINAL-PH-INDEPENDENT-SCIENCE-SCOPE-01按原科学Reviewer与Field Authority门禁审查4–6和4.6–7适用性；无重新抓取、无重复付费模型、无自动绿灯。证据evals/AQUA_T0_ACCEPT_CARDINAL_PH_SOURCE_PRECHECK_20261207.json。

> **2026-12-07 · T1宝莲灯pH真实原始HTML和原Reviewer零派发准入PASS。** 原字节三文件归档、3 SHA读回、旧308 SHA差分、原Reviewer真实cardinal 1项+旧beckfordi 1项verify-only PASS、Web/API TS PASS；网站pH4.6–7仍未经科学批准，Aqua sp_0432旧已审4–6继续有效。下一唯一`T0-ACCEPT_CARDINAL_PH_SOURCE_PRECHECK_AND_REGISTER_SCIENCE_REVIEW_01`由T0接纳，并为T1独立科学Review→Field Authority登记严格分离的后续许可；不擅自ModelScope付费重试/PairRule/生产。证据`evals/AQUA_T1_CARDINAL_PH_REAL_ORIGINAL_SOURCE_INTAKE_QA_20261207.json`。

**2026-12-07 · T2精确cardinal家庭pH源验证器本地QA PASS（旧群游原归档1正例、新pH仅模拟1正例、8负例、Web/API TypeScript PASS）；原始cardinal HTML、原Reviewer pH source-only准入及权利/科学仍HOLD。下一唯一T1 T1-CARDINAL-HOUSEHOLD-PH-ORIGINAL-SOURCE-INTAKE-01：归档真实页面并核原SHA/Taxon/table字段，原Reviewer仅零派发来源审核，Production不变。证据evals/AQUA_T2_CARDINAL_PH_HTML_VERIFIER_QA_20261207.json。**

**2026-12-07 · T6宝莲灯pH来源包精确Owner映射本地PASS：2条新源包路径归T1，其他12个Owner组合和3相邻路径被拒绝。下一唯一T2-CARDINAL-HOUSEHOLD-PH-EXACT-HTML-VERIFIER-01，仅T2修改现有src/services/compatibility/aqua-m2-original-publisher-html-evidence.service.ts；T1来源HTML、科学审查及许可仍HOLD。证据evals/AQUA_T6_CARDINAL_PH_EXACT_SOURCE_OWNER_MAP_QA_20261207.json。**

**2026-12-07 · 下一唯一T6任务 T6-CARDINAL-PH-SOURCE-PACKET-EXACT-OWNER-MAP-01：在原scripts/aqua-authority-preflight.mjs登记两条精确cardinal pH Reviewer来源包路径归T1，不加通配。T6封存和原预检PASS后才可T2→T1串行，不得模型重试、权利/科学自动审批或Production。审计证据evals/AQUA_T0_T6_CARDINAL_PH_SOURCE_PACKET_OWNER_WINDOW_20261207.json。**

> **2026-12-07 · T0正式接纳T2已批准pH三消费者本地QA。** 三种已审原种pH、6个鱼缸实测、1770对混养、Web/API TS PASS；两种身份HOLD、7条历史unknown保留后续审核值、错误自动入缸0。**下一唯一`T1-CARDINAL-HOUSEHOLD-PH-REVIEW-READINESS-01`**：T1宝莲灯家庭pH来源权利及原Reviewer准入只读检查，正式审批仍HOLD；T4/Safari/Preview/Production另行验收。证据`evals/AQUA_T0_ACCEPT_APPROVED_PH_PARITY_20261207.json`。

> **2026-12-07 · T2 pH三消费者精确QA已PASS，下一唯一T0接纳。** 已审身份`sp_0444/0447/0468`三种6个鱼缸pH条件0分歧，`sp_0134/0458`身份HOLD保留，7个旧public unknown不抹去更晚独立SpeciesKnowledge。Focus60 1770对、7组42调用、Web/API TS PASS，未批自动入缸0。**下一唯一`T0-ACCEPT_T2_APPROVED_PH_THREE_CONSUMER_QA_01`**，验收本轮成果并分配T1家庭pH/身份审核；T4原平台拦截与Safari/Preview仍待验收。证据`evals/AQUA_T2_APPROVED_PH_THREE_CONSUMER_PARITY_QA_20261207.json`。

> **2026-12-07 · T0正式接纳旧GH测试并登记下一T2 pH三消费者窗口。** 下一唯一`T2-APPROVED-PH-THREE-CONSUMER-PARITY-01`业务范围仅`src/services/compatibility/compatibility-species-overview.service.ts`、`src/lib/tankCompatibilityEngine.ts`、`src/lib/speciesFitEngine.ts`及已有`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`。修复5种已批pH值与真实展示/Domain/鱼缸适配差异，针对7种最新公开`unknown`保留待审处置、身份`sp_0134`仍HOLD；无科学自动批准或Production。证据`evals/AQUA_T0_ACCEPT_T2_GH_REG_AND_REGISTER_PH_CONSUMER_20261207.json`。

> **2026-12-07 · T2 GH旧测试单文件已修复并通过原回归。** `neon_rummy`正式计划入缸旧期待已纠正为`insufficient_data`且断言审核缺口；Focus60 1770对同条件初筛0差异、42调用、0错误自动加鱼。**下一唯一T0`T0-GH-LEGACY-QA-ACCEPT-AND-PH-PARITY-SCOPE-01`：接纳本轮QA，再分配已批准pH字段的页面/Domain/鱼缸适配消费优先级修复；须保留新`unknown`与身份门禁，T4平台拦截不重试。** 证据`evals/AQUA_T2_GH_LEGACY_TWO_STAGE_EXPECTATION_QA_20261207.json`。

> **2026-12-07 · T0 GH旧测试第一分歧已审计，T2单文件窗口已登记。** 原断言`neon_rummy=caution`不符合正式计划入缸`insufficient_data`：已审红鼻剪刀最低10条而原测试仅8，PairRule缺失、predation未审。**下一唯一写入`T2-GH-LEGACY-TWO-STAGE-EXPECTATION-01`，范围仅`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`**，需增加真实缺证据和不可自动入缸负例，不改变Domain或Reviewer，不绕过T4平台阻断；证据`evals/AQUA_T0_GH_LEGACY_NEON_RUMMY_EXPECTATION_SCOPE_20261207.json`。

> **2026-12-07 · T2 GH双文件源码已修复，专项QA通过但不等于全部验收。** 两个源码精确Owner=T2，实际1770对0新绿、0未经批准GH规则、0入缸策略违规；5鱼跨消费者和6组三鱼通过，Web/API TS完成。旧`neon_rummy`两阶段断言仍FAIL，原T4专项被平台检查拦截；下一唯一`T0-GH-QA-EXPECTATION-SCOPE-01`由T0核实旧测试业务预期并精确登记测试文件写窗；保持T1 0/3独立审核HOLD，禁止Production。证据`evals/AQUA_T2_GH_TWO_CONSUMER_REAL_QA_20261207.json`。

> **2026-12-07 · 唯一下一T2 GH写窗已由T0登记：`T2-FOCUS60-GH-TWO-CONSUMER-AUTHORITY-01`。** 原Authority已在Focus9证据包接纳后正式PASS；T1身份独立签核0/3，冻结为HOLD等待真实原Reviewer回执。T2只可修改`src/lib/tankCompatibilityEngine.ts`与`src/lib/speciesFitEngine.ts`，同时关闭混养、图鉴及推荐对未获专用GH批准历史值的决策级消费；保留经Field Authority批准的GH和全部非GH独立风险。不得使入缸自动许可、不得写Production，双入口1770对及T4安全验收未通过前不得宣称完成。T0登记证据`evals/AQUA_T0_T2_GH_TWO_CONSUMER_WINDOW_20261207.json`。

> **2026-12-06 · T2身份门禁API已受控封存、T0接纳本地验收。** 正式`--preflight PASS`；单文件源码SHA`27d74f11…70e87b36d`，API TS+原持久化测试PASS、原路由隔离负例通过。当前API对三种未获原独立Reviewer签核的Focus9对象fail-closed，133条已批准直接身份历史行为保留；未作Production部署、实时API签核或数据库前滚。**下一唯一执行点：`T1-FOCUS9_THREE_IDENTITY_INDEPENDENT_REVIEW_AND_FIELD_AUTHORITY_01`**，只能按原Reviewer获得真实物种对象独立签核，再由原Field Authority审核，不可把GBIF匹配/静态门禁当签名；写入须由T0另行登记。验收证据`evals/AQUA_T0_ACCEPT_T2_FOCUS9_IDENTITY_API_QA_20261206.json`。

> **2026-12-06 · T0已登记唯一下一T2 API身份签核门禁窗口。** T0已完成跨Owner任务登记：三条Focus9身份来源3/3已核验，但原Identity Reviewer/Field Authority签核0/3。现有`/onboarding/approve-fields`仅在`packet.identityStatus=verified`及GBIF重新匹配后发起写入，原数据库RPC会将identity直接置`reviewed`，两者不能代替独立身份审核；T1检查API源码归属为T2、旧SQL为UNASSIGNED。**下一个唯一写入任务：`T2-FOCUS9_IDENTITY_REVIEW_RECEIPT_GATE_API_01`**，仅允许T2修改`apps/api/src/routes/admin-compatibility.ts`，对三种Focus9身份缺少/不匹配原独立Reviewer签核的请求阻止RPC，不能将GBIF匹配视为审批；保留历史已审物种行为，并做正负例及类型回归。旧SQL不得回改；T6数据库前滚门禁只排队、须另获T0窗口。当前未修改T2源码或数据库、未进行科学批准和Production写入。登记依据 `evals/AQUA_T0_FOCUS9_IDENTITY_CROSS_OWNER_HANDOFF_20261206.json`。

> **2026-12-06 · T1三条GBIF来源安全接线完成，仍待原身份独立审核。** 已将`sp_0135 / sp_0467 / sp_0113`对应的3个GBIF身份来源ID登记至原`catalogContentVerifiedSourceIds`，补齐既有来源准入缺口；只基于2026-11-18归档GBIF原件，SHA `5d9314c4…b5a69830d2`，CC BY 4.0需署名，非当日联网重验。独立Identity Reviewer签核0/3、Field Authority批准0/3，原身份草案仍`draft`、三个`unreviewed_new_object`原样，不产生PairRule或Production写入。原身份回归、Web/API TypeScript、3/3来源登记与不误批检查PASS。下一唯一事项仍是原Identity Reviewer真实签核+Field Authority；未获回执则HOLD。证据`evals/AQUA_T1_FOCUS9_IDENTITY_VERIFIED_SOURCE_ADMISSION_20261206.json`。

> **2026-12-06 · T0接纳T1三种原种的正式身份Reviewer草案队列，下一唯一任务T1-FOCUS9_THREE_IDENTITY_INDEPENDENT_REVIEW_AND_FIELD_AUTHORITY_01。** 已复用既有`src/data/catalogFieldReviews.ts`注册3条精确`identity`草案，分别是霓虹燕子`sp_0135`↔GBIF 2411765、黑尾大勾`sp_0467`↔GBIF 2354646、斑节鳉`sp_0113`↔GBIF 2348780；所有草案的`status=draft`、`reviewedAt=null`、`confidence=unknown`，只引用已登记的GBIF原件记录并保留CC BY 4.0署名。已有 CatalogEvidenceSource 6条候选，其中3条身份来源、3条家庭养护来源均仍draft。运行时3条仍`unreviewed_new_object`，正式已批identity=0，5条已备社会/领地事实仍待独立科学审核，**不得把GBIF接受学名等同于Aqua对象经独立签核的Identity Authority**。原身份架构、身份品系审计、T1来源核验、T2六组混养、T4入缸五组安全回归全部PASS。没有模型调用、没有Field Authority或canonical bridge写入、没有正向PairRule/Production。下一个T1仅在**原Identity Reviewer及Field Authority**中独立验收3条原种身份关系并记录真实签核；如无可用合格审核回执则明确HOLD，不能自签或通过代码假装审核通过，也不重放此前ModelScope失败请求。证据 evals/AQUA_T1_FOCUS9_THREE_DIRECT_SPECIES_IDENTITY_REVIEW_20261206.json。


> **2026-12-06 · T0接纳T1三种Focus9物种的既有来源目录接入，下一唯一任务T1-FOCUS9_THREE_DIRECT_SPECIES_IDENTITY_REVIEW_01。** T1在原`src/data/catalogReviewSourceCandidates.ts`精确新增 **6条draft来源卡**：霓虹燕子`sp_0135`、黑尾大勾`sp_0467`、斑节鳉`sp_0113`各一条GBIF分类身份和一条已SHA核验的家庭养护来源。GBIF使用**2026-11-18已归档真实API快照**，三个学名均为`ACCEPTED/EXACT/99`、usageKey分别为2411765、2354646、2348780，底座**CC BY 4.0须署名**；当天网页HEAD返回403，不能假称已重新验真。现有CatalogEvidenceSource结构测试、Identity Canonical架构、身份品系审计、Focus60优先级、原Reviewer负例和T2六组风险回归PASS。**三种正式identity状态仍全部`unreviewed_new_object`，原reviewed identity=0，五条事实源仍未获科学批准/授权公开原文。** 下一T1仅沿用原 Identity Reviewer 精确处理三种非品系原种的GBIF identity证据与Aqua catalog object关联，完成合法审核后才让五条已结构化社会/领地事实进入原独立科学Reviewer；不自动继承野外习性、不根据分类身份放行配对。旧ModelScope一次终态请求不重发，新增模型调用0、科学批准0、PairRule0、Production0。证据 evals/AQUA_T1_FOCUS9_GBIF_IDENTITY_AND_HUSBANDRY_REVIEW_SOURCE_INTAKE_20261206.json。


> **2026-12-06 · T0接纳T1 Focus9五条事实型Reviewer准备包。** 已对4种来源/7个行为字段的审核预备结果完成原件SHA和字段映射验证：其中5条适合在原Reviewer中继续做条件明确的独立科学审核（霓虹燕子群游建议、黑尾大勾群游方式/雄鱼领地、斑节鳉群游建议/求偶期雄鱼局部领地），2条保持HOLD（展示性争斗≠领地性、钻石灯属名异名待身份桥接）。将编辑性推荐群游数量保留为`editorialRecommendedGroupSize`，并将`mandatoryMinimumGroupSize`留空；领地行为不擅自填写严重度。事实摘要不复制出版者原文；原HTML仅私有归档，来源使用与独立科学审核相互分离。原T1 Reviewer `independentReviewerWork=[]`、`mayDispatch=false`，0模型调用、0科学批准、0新增PairRule、0 Production写入。**下一唯一任务：T1-FOCUS9_FIVE_FACT_ONLY_INDEPENDENT_REVIEW_ADMISSION_01**，在不复用旧ModelScope终态请求的前提下，使用现有Reviewer核实事实型输入能否进入独立科学审核，并保持原Field Authority、来源署名/用途门禁；没有真实批准不能向T2报完成。证据 evals/AQUA_T1_FOCUS9_FIVE_FACT_ONLY_REVIEWER_PREP_20261206.json。


> **2026-12-06 · T0接纳T1七条来源候选的科学语境分级，继续沿用原Reviewer做五条事实型审核准备。** 已有4份原件/7条字段片段经SHA、精确学名和来源字段校验PASS；其中5条可表述为有条件的家庭养护事实（霓虹燕子群养建议、黑尾大勾群养方式及雄鱼局部领地、斑节鳉群养建议与求偶期雄鱼小领地）。另外2条保持HOLD：霓虹燕子的雄鱼展示性争斗不等于已证实领地性；钻石灯Makunaima/Moenkhausia pittieri异名需原身份Reviewer确认。四篇文章来源均无本次可证的整篇养护文章开放许可；不能因网页中出现CC BY的图标/转载标注推断正文许可。**应区分公开事实的独立摘要与受保护文章原文的复制；不以‘找不到整篇CC许可’直接判定鱼类事实不可研究，但不允许复制传播原文。** 原Reviewer worklist仍为空，7条均`licenseVerified=false`与`mayDispatch=false`，0模型/科学批准/PairRule/生产写入；原核验与16项反例、2项禁派发、T2六组安全回归PASS。下一唯一任务T1-FOCUS9_FIVE_FACT_ONLY_CANDIDATES_ORIGINAL_REVIEWER_PREP_01，使用现有Reviewer/Field Authority，准备5条事实摘要和原始来源引用，不发模型、不过度推断最低群游数、不变更加鱼绿灯。证据 evals/AQUA_T1_FOCUS9_SEVEN_SOURCE_ONLY_REVIEWER_READINESS_20261206.json。


> **2026-12-06 · T0正式接纳T1原 Reviewer 的7字段原始来源核验代码修复。** 复用既有`scripts/run-aqua-m2-independent-field-review.ts`与原测试，不新增脚本/第二审核系统；新增`--verify-only=true --verify-source-only=true`受限模式，对4个家庭水族来源/7个行为字段校验私有原件、当前SHA、精确学名、出版者段落及上一轮登记字段范围。受版权与科学审核限制，7条均标记为`source_only_rights_unverified`，原独立Reviewer worklist保持空：**仅完成合法的来源候选核验入口，不自动模型调用、批准字段、增加正向PairRule或放行加鱼。** 既有8项负例＋新增8项负例＋两种模型派发绕过全部PASS；原独立Reviewer输出契约11项恶意反例PASS；T2六组和T4五组安全回归PASS；原attempt ledger SHA保持`be62dfe6…`。旧`test-aqua-m2-original-reviewer-html-pdf-integration-20261130.ts`单项因缺失`/tmp/aqua-m2-tmc-terms.html`临时夹具ENONENT，**未通过，不等于生产流程故障**；不伪造PASS。下一唯一工作T1-FOCUS9_SEVEN_SOURCE_ONLY_CLAIMS_REVIEWER_READINESS_01：复用原审核路径，逐条核对7候选家庭语境和来源权利，把可用的继续交原Reviewer；不补建系统，不重试旧ModelScope requestId，不扩大至全部60鱼。完整证据 evals/AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_SCOPED_SOURCE_INTAKE_SUPPORT_20261206.json。


> **2026-12-06 · T0接纳T1 Focus9现有来源原件SHA与字段级差分，下一唯一T1-FOCUS9_ORIGINAL_REVIEWER_SCOPED_SOURCE_INTAKE_SUPPORT_01。** 对已有5条审核草案与15条无草案字段逐一分组，新发起9次单次只读原来源GET：7份HTTP200原件与精确学名一致、已记录原始字节SHA；另外2份虽返回HTTP200却不包含目标学名/捕食内容，确认为假阳性。15条中7条有匹配来源的明确家庭养护字段主张（霓虹燕子群游/雄鱼争斗、黑尾大勾群游/雄鱼领地、斑节鳉群游/雄鱼繁殖领地、钻石灯群游），2条需限定行为语境，3条当前来源不足以支持字段，3条保持旧HOLD；原5条草案无新批复。未保存第三方网页或图片、没有模型请求、没有科学批准、没有Field Authority/PairRule/Production写入。**工程第一偏差：原`scripts/run-aqua-m2-independent-field-review.ts`的noncommercial HTML分支硬编码唯一TankmateChecker源，7条有原件SHA的新候选无法直接进入该审核入口；代码文件及原batch/manifest由T1精确Owner管理。** 下一T1仅在原Reviewer里做严格限定4来源/7字段的事实型输入支持和旧版测试扩展，原文与许可核验独立、先verify-only、禁止自动触发模型/科学批准或改变混养入缸许可；来源权利不明的不得伪造CC许可或公开复制文本。旧ModelScope失败requestId不可重发。证据 evals/AQUA_T1_FOCUS9_EXACT_SOURCE_CLAIM_SHA_DIFF_20261206.json。


> **2026-12-06 · T0接纳T2 Focus60实际Domain判定和六组安全回归，恢复T1九鱼定点证据主线。** 相同270L示例淡水缸（熊猫鼠8＋候选8）：9种判定未就绪鱼逐一经过two-stage Domain，8种species-only初筛compatible但reviewed readiness=partial且明确提示行为未审；正式入缸8种insufficient_data/complete_information、0可加鱼，Aqua需补物种档案；第9种泗水玫瑰与淡水冲突，正式not_recommended/block。另3组已知对照：宝莲灯＋熊猫鼠和红绿灯＋红鼻剪刀保持caution、缺正向PairRule只能备选；红绿灯＋宝莲灯在固定水质下为not_recommended/block。原T2六组和T4入缸原子/失败重试测试均PASS。**没有发现本轮可直接解除的Domain误拦；不得人为制造绿灯或扩大审批。** 下个唯一任务T1-FOCUS9_IDENTITY_BEHAVIOR_EXISTING_SOURCES_DIFF_01：只对这9个已知身份/行为缺口检查现有合格来源与旧Reviewer证据，形成可批次审核与真实HOLD清单；旧ModelScope ECONNRESET requestId终态不可重试，不发新模型请求，不重找全部60种或新增脚本。详见 evals/AQUA_T2_FOCUS60_NINE_GAPS_DOMAIN_CONSUMER_QA_20261206.json。


> **2026-12-06 · T0接纳T1 Focus60已审事实到运行时覆盖实测差分，下一唯一T2-FOCUS60_READY_FACT_TO_DOMAIN_CONSUMER_PARITY_01。** T1直接对60×8核心字段执行覆盖查询：最新公开字段已支持但覆盖层未就绪 **0**；判定资料就绪51/60，未就绪9/60（领地缺9、社会行为缺8、捕食缺2；9种均为unreviewed_new_object身份，不得自动继承或假绿）。另有168个覆盖就绪但最新公开投影未支持的槽位：166来自既有Species Knowledge、2来自受控原种继承，均有证据ID；仅证明覆盖，不等于Domain消费和权利签核。6种判定就绪但通用资料不完整，仍披露风险证据缺口；Focus60直接PairRule仅3条风险，正向0。原T2六组/原T4加鱼门禁回归PASS。**T2只读核对toDomainSpeciesFact到真实Domain verdict/规则、数量条件和PairRule，形成消费者差分；不得新增脚本、审批科学字段、调用模型或放宽混养门禁。** 如需代码修复由T0另行登记精确写入范围。证据 evals/AQUA_T1_FOCUS60_APPROVED_FACT_TO_RUNTIME_COVERAGE_DIFF_20261206.json。


> **2026-12-06 · T0接纳T1 ModelScope传输只读诊断，关闭本次排障写入并恢复Focus60现有事实主线。** DNS与TCP正常，目标域名在本机解析至特殊用途`198.18.0.29`并经`utun4`路由；Clash Verge/mihomo进程运行，macOS HTTP/HTTPS/SOCKS代理均已启用。Python TLS 7s超时、curl 5s超时；将curl连接预算放宽后TLS约6.24s成功，不计费的Node HEAD约3.2–8.2s得HTTP404，说明目标HTTPS可达但握手波动明显。**不能证明最初ModelScope POST ECONNRESET必定是Clash造成，也不知道是否计费。** 原一次请求账本终态不可重试，新增调用0、源码0、科学批准0、PairRule0、Production0。不修改代理/VPN设置或凭据。后续如需新模型调用须单独取得授权；现在回到T1已审核Focus60事实差分→T2既有混养规则消费，不因传输故障继续空转。证据`evals/AQUA_T1_MODELSCOPE_TRANSPORT_ECONNRESET_NETWORK_DIAGNOSTIC_20261206.json`。


> **2026-12-06 · T0登记Focus9单条ModelScope原Reviewer一次性调用范围。** 用户已明确授权最多1次。唯一候选为 `sp_0473/social_behavior`（Nannostomus beckfordi），来源仅支持发布者自有表格的“Groups of 6+”编辑性群游建议；上游来源权利和独立科学适用性仍未签核。T0只登记原始调用账本、该requestId的单一回执和T1结果证据三个精确路径；T1最多1次ModelScope请求、无自动/传输重试，未知或无效即终止。T0证据 `evals/AQUA_T0_REGISTER_FOCUS9_SINGLE_MODELSCOPE_REVIEW_DISPATCH_20261206.json`。不得改源包/Reviewer脚本、科学审批、Field Authority、PairRule、Production DB或部署。

> **2026-12-06 · Focus9唯一一次ModelScope调用已终止并封存。** T0/T6/T1所有精确路径、单写入与Authority门禁均PASS；原Reviewer实际发出1次请求后遇到 `AQUA_MODELSCOPE_TRANSPORT_FAILURE_ECONNRESET`，未收到原始模型响应，request receipt不存在。账本记录唯一一次尝试，`retryAllowed=false`，无重试、无科学/权利批准、无PairRule或Production写入。**不得重试或重放**；下一项只读诊断ModelScope传输问题，任何未来调用必须重新取得用户授权。T1结果 `evals/AQUA_T1_FOCUS9_SINGLE_MODELSCOPE_REVIEW_DISPATCH_20261206.json`；T0交接 `evals/AQUA_T0_ACCEPT_FOCUS9_SINGLE_MODELSCOPE_DISPATCH_OUTCOME_20261206.json`。

> **2026-12-06 · T0接纳T6真实Chrome 390/1280本地验收并恢复T1→T2产品主线。** 原始证据 `evals/AQUA_T6_CHROME390_1280_PLANNED_CANDIDATE_RELOAD_QA_20261205.json`：两视口均真实挂载并完成熊猫鼠6＋宝莲灯候选→评估→“保存备选（不入缸）”→刷新读回；候选持续保存、原住鱼仍恰好6、0页面异常、0误入缸。第一处偏差已纠正：此前等待按钮时页面仍处于预期`/welcome`（测试在首次导航后才写localStorage）；正确方法是在首次导航前`addInitScript`种入状态并直达`/aquarium`。3135的API 500是单独运行Vite却没有API进程、代理默认8787；复用现有`scripts/dev-with-api.mjs`并传相同API端口后内容与兼容API均HTTP200。**此记录取代上方旧T6“React挂载失败/HOLD”诊断。** 仅为LOCAL Chrome验收，不代表Safari/SSO Preview/Production/RAG通过；无源码变更、无新脚本、无科学审批/PairRule、无Production写入。**下一产品执行回到T1：`T1-FOCUS9_ORIGINAL_REVIEWER_SOURCE_SCOPED_REVIEW_01`**，仅沿用已封存的Focus9精确来源与原Reviewer；先确认实际Reviewer调用预算/一次性身份，未获该调用许可不得发起模型请求。`sp_0473/social_behavior`仅source-ready（上游来源权利与独立科学适用性仍未签核），`sp_0025/territoriality`仍HOLD。只有Reviewer结果经独立科学/权利签核并进入原Field Authority后，T2才消费批准事实并复算真实两鱼/三鱼；不得直接创建正向PairRule。


> **2026-12-05 · T0接纳T6隔离API+Vite联动验收成果；下一唯一任务`T6-CLIENT_BROWSER_MOUNT_FIRST_DIVERGENCE_01`。** 复用现有`scripts/dev-with-api.mjs`并传入`WEB_PORT=3191 API_PORT=8891 START_SEO_ADMIN=false DISABLE_HMR=true`，8891 API `/api/v1/business-health`、3191同源代理及鱼缸HTML最终均返回**HTTP200**。这证明原3135→8787代理失联有独立可行修复途径；不过最新Chrome390页面35秒仍未挂载“规划想养的生物”按钮，1280未测，**最新T5弹窗「保存备选」真正浏览器验收仍HOLD**。本轮启动器正常退出，独立端口全部关闭；只关闭本轮孤立Headless Chrome，未碰用户Chrome/其他项目。主机负载仍约80，虚拟机进程超过1000% CPU，磁盘余约2.2GiB，继续启动多个浏览器会加剧故障。**下一T6仅找前端模块图／`src/main.tsx`启动链和Chrome主线程首次阻断，低资源优先，只读；不得新建脚本、放宽混养／PairRule规则或绕过T5保护。** 只有能挂载后，T5才做390与1280真实弹窗操作+库存/候选读回。证据：evals/AQUA_T6_ISOLATED_AQUA_API_VITE_SYNC_QA_20261205.json。


> **2026-12-05 · T0精确登记`T6-ISOLATED-AQUA-DEV-API_VITE_SYNCED_QA_01`，仅用于修复真实浏览器验收入口（非代码发布）。** 已经只读核对：`scripts/dev-with-api.mjs`原生会同时启动tsx API和Vite并传递同一`API_PORT`；隔离端口`WEB_PORT=3191`及`API_PORT=8891`当前空闲，原3135仍保留且其代理默认指向失效的8787；Git本地 reviewed snapshot仍可用。Mac负载1分钟约82、磁盘可用约2.1GiB，故只允许**单次短时受控启动**，不额外开SEO进程，不清理文件、不结束其他项目服务。T6确认`/api/v1/business-health`与Vite代理同源成功后，再复用现成Playwright进行390/1280“熊猫鼠6+候选宝莲灯→评估→保存备选→刷新仍6”验收；若资源不足或异常即停止**仅本轮创建的**子进程，不修改Domain/Reviewer/RAG、不新建测试脚本、不发布生产。正式受保护Preview与Safari独立HOLD。已有证据`evals/AQUA_T6_3135_DEV_MOUNT_RELIABILITY_READONLY_20261205.json`。


> **2026-12-05 · T0接纳T5原生「规划想养」弹窗源码修复并封存，真实浏览器验收继续HOLD；下一唯一任务T6-3135-DEV-MOUNT-RELIABILITY-READONLY-01。** 已精确修改`src/components/aquarium/modals/AddFishFlowDialog.tsx`，完成结果原因、缺已审直接PairRule提示、`证据待补`和「保存备选（不入缸）」／「返回调整选鱼」，T4原准入和库存安全未动；新源码SHA=`cd42f7518c4d94cca820482f634f2f2aed447fb836228010860cee847b7a6a1a`，原`uchg`标记已恢复，T5源范围PASS、原T4服务测试PASS、Vite返回新文案、TSX转译和单文件diff-check PASS，`evals/AQUA_T5_NATIVE_AQUARIUM_PLAN_REVIEW_EXPLICIT_CTA_20261205.json`已SEALED。**未宣称浏览器验收成功：**3135 HTML与源TSX HTTP200，但Chrome页面加载不出鱼缸按钮（60s）；完整lint执行142s超时。因此T6先仅只读定位3135 Vite模块加载/浏览器主线程挂载瓶颈，不关杀其他工程进程、不建脚本或清理无关目录；复原能挂载的本地预览后由T5重新实测390/1280、已养熊猫鼠6＋候选宝莲灯、保存刷新且0误入缸，补全正式TS再验收。正式RAG与SSO Preview/Safari独立HOLD，无远端写入。


> **2026-12-05 · T0接纳T6受控单文件保护恢复证据，下一唯一可写任务为`T5-AQUARIUM_PLANNED_ADD_REVIEW_UI_VERIFIED_RESTORE_01`。** T6已确认`src/components/aquarium/modals/AddFishFlowDialog.tsx`当前SHA-256=`c94fe0955ef8e63cbdf7e5d9b37948c55dcea119e78e7fbd8fe294330ad69547`与Git HEAD逐字节一致，Mac `uchg`可只针对该文件撤销并恢复、原源码未变、无其他保护文件修改，证据`evals/AQUA_T6_EXACT_ADD_FISH_DIALOG_UCHG_RECONCILIATION_20261205.json`已SEALED。**T5精确单文件窗口**：读取原版SHA并解除该文件`uchg`，在原`AddFishFlowDialog.tsx`补核查原因、缺正向PairRule时“保存备选（不入缸）”、返回调整；保持真实已养鱼记录和原Canonical入缸门禁不变；成功或失败后都恢复该文件`uchg`并验证SHA/flag。Chrome390/1280实点、保存刷新、TS及T4回归PASS后才封存，0新脚本、0生产写。当前仅授权该精确UI文件；其他文件/模块不动。


> **2026-12-05 · T0正式接纳T4＋T5实际鱼缸备选/入缸安全闭环（局部本地PASS），剩余唯一P0为受保护原生规划弹窗UI。** T4修复黄灯但缺PairRule的预览policy从confirm→complete_information，保留规划API拒绝和真实记录分流；T5计算器发起加鱼已经改走`addPlannedLivestock`，不能经`recordExistingLivestock`绕过审核，缺依据显示Aqua待审并不加鱼。Chrome390/1280在原缸熊猫鼠6+候选宝莲灯下，备选保存刷新均保留、原6不变，0JS异常；服务器模拟拒绝后重试与六真实混养均PASS。**唯一未关闭：** `src/components/aquarium/modals/AddFishFlowDialog.tsx`有macOS `uchg`不可变标志，T5精确双文件事务被系统`Operation not permitted`拒绝并完整回滚；原生弹窗仍只有“条件混养/REVIEWED”，按钮仍误写“评估共生相容性”，尚未给清楚原因/保存备选。下一任务`T6-EXACT_ADD_FISH_DIALOG_UCHG_OWNER_PROTECTION_RECONCILE_01`仅只读确认该文件SHA、flag及锁定来源，登记受控权限/保护修复和恢复条件，**不能随意取消uchg或修改整个目录**；修复后交T5原单文件补充真实保存备选按钮和原因，Chrome390/1280回归。受保护Preview/Safari/正式RAG仍分开验收，不新增脚本、不做生产写。证据：evals/AQUA_T4_REAL_TANK_ADD_FISH_SAVE_REFRESH_20261205.json、evals/AQUA_T5_NATIVE_AQUARIUM_PLAN_REVIEW_ACTIONS_20261205.json。


> **2026-12-05 · T0接纳T4原生规划加鱼审核与错误恢复修复（SEALED_LOCAL），下一唯一T5-AQUARIUM_PLANNED_ADD_REVIEW_ACTION_CLOSURE_01。** 实测真实鱼缸熊猫鼠6+候选宝莲灯：原native规划审核仅显示“条件混养/REVIEWED”，底部仍写“评估共生相容性”没有解释或存备选入口。T4本轮只修改既有`species-addition.service.ts`使审查policy按实际canonical候选依据返回`complete_information`（此前风险caution误返回confirm），扩展旧`planned-livestock.qa.ts`成功/拒绝/重试测试，原加鱼Domain未改；正常浏览器刷新会读回wishlist（早期丢失由测试初始化重复覆盖造成）。**T5精确Owner文件范围仅`src/components/aquarium/modals/AddFishFlowDialog.tsx`和`src/pages/Aquarium.tsx`**：让review面板显示用户可理解的风险/需补资料及“保存备选（不入缸）”“返回调整”，恢复/修正底部按钮含义；计算器添加到鱼缸的回调必须复用T4 canonical reviewed planned permission，不可通过`recordExistingLivestock`绕过planned_addition。所有真实已经入缸记录继续允许显式record_existing。先Chrome390/1280本地验收+旧测试，再精确封存。无新脚本、无生产写。证据：evals/AQUA_T4_REAL_TANK_ADD_FISH_SAVE_REFRESH_20261205.json。


> **2026-12-05 · T0已接纳T2同条件1,770/1,770一致和T5计算数量可见性，本地两项均SEALED；下一唯一T4-REAL_TANK_ADD_FISH_SAVE_REFRESH_01。** 旧species-only初筛用已审最低群游数量假设，新TwoStage按实际输入数量；按相同群游数全1770组结果一致，按1条有288组差异、8条有82组差异，非科学规则冲突，不需要再反复返工。T5已只改原计算器：两层结论前展示物种×当前数量及群游风险提示，Chrome390/1280数量1→3与390三鱼均PASS，0科学/PairRule/权限修改。**下一T4须只读先验收真实鱼缸从已有原住鱼→候选加鱼→系统阻断/可保存备选→刷新读回及失败恢复；沿用原数据与Domain，不绕过入缸门禁、不新脚本。** 同一受保护Preview需要T6来源许可和部署SHA后再由T3/T4/T5验收。证据：evals/AQUA_T2_FOCUS60_SAME_CONTEXT_SCREENING_PARITY_20261205.json、evals/AQUA_T5_COMPATIBILITY_VISIBLE_QUANTITY_CONTEXT_20261205.json。


> **2026-12-05 · T0接纳T2 Focus60 1770组同数量物种初筛完全一致；下一唯一T5-EXPLAIN_SPECIES_SCREENING_GROUP_ASSUMPTION_AND_ACTUAL_QUANTITY_01。** 旧`evaluateSpeciesCombination`采用已审最低群游数量作为初筛假设，新`evaluateCompatibilityTwoStages`使用真实输入数量；对相同鱼种、数量和无缸范围1770/1770结果完全一致、交换顺序同；每种只按1条则288组合法不同，按8条则82组不同（65绿→黄、17黄→绿），不属于科学模型回退。旧T2空间脚本已扩既有回归并本地SEALED，未改Domain/PairRule。当前计算器上方有+/-数量输入，但两层结果区没有显式展示本次采用的数量，容易被误读。**T5仅精确修改`src/components/CompatibilityRiskCalculator.tsx`显示本次输入鱼种和数量（包括两鱼／三鱼），保留现有风险／保存／入缸安全逻辑；只允许已有验证，不建脚本**。证据：evals/AQUA_T2_FOCUS60_SAME_CONTEXT_SCREENING_PARITY_20261205.json。


> **2026-12-05 · T0已接纳T2 Focus60初筛绿→入缸行动分责修复（LOCAL SEALED），下一项T2-FOCUS60_SAME_CONTEXT_SCREENING_PARITY_01。** 用原TwoStage评估60鱼1770组固定QA示例缸(270L/25°C/pH6.5/GH5/8+8)：310组物种初筛绿，其中145组仍有未审习性信息；实际49黄、191资料不足、70红，**176组缺口仅属Aqua系统、64组既要用户补信息也要Aqua审核、70组属于真实红灯阻断**。本次T2只改既有`compatibility-two-stage.service.ts`的说明文案和旧两阶段空间测试：系统缺PairRule/Profile/身份时明确“由Aqua核验、可先保存备选”，不能再让用户反复调水质；用户可补尺寸/水体/生命阶段时单列自己的下一步；绿灯伴未审核字段则直接写明具体待核验事项。390/1280 Chrome真实鱼缸熊猫鼠6+宝莲灯候选显示Aqua待审、不准直接加入、原6尾不变。原Domain/PairRule/AddPolicy和科学资料均**未改**，TS/六真实组合/两阶段/用户结论/1770组合提示检查PASS。**另发现旧species-only接口与TwoStage在不同数量上下文比较时82组初筛状态不同（65绿→黄、17黄→绿），尚不能判定为科学回归；下一T2仅同数量/同scope比对归一化，不为统计改色。** T3/T4真实AI/保存与T6受保护Preview仍按原独立准入。证据：evals/AQUA_T2_FOCUS60_CONTEXTUAL_GREEN_TO_STOCKING_FIRST_DIVERGENCE_20261205.json。


> **2026-12-05 · T0正式接纳T1四例保守数值来源差异为产品非阻断；下一唯一产品任务转T2-FOCUS60_CONTEXTUAL_GREEN_TO_STOCKING_ACTION_FIRST_DIVERGENCE_01。** T1已复用原有已审Field Authority/SpeciesKnowledge查清：金三角灯群养5/8、樱桃灯5/6、黄金灯成体体长5/5.5cm、熊猫鼠3.8/5cm；当前Domain均使用较保守值，0新科学批准，不能把两个来源差异误称科学统一；燕子美人/泗水玫瑰身份不就绪维持阻断。**新的关键用户阻断量化：**Focus60的1770组species-only初筛有358绿/857黄/555红/0灰，其中157组绿灯仍附未解决资料提示。将同1770组放入单一QA示例缸(270L、25°C、pH6.5、GH5、两组各8条)作planned-addition：**0可直接加、973需补条件或系统证据、797阻止**；672次缺直接正向PairRule、324次缺runtime Profile（原因可重叠）。此固定缸只是工程诊断，不能推断所有真实鱼缸都0可混。T2下一执行点是查清“初筛绿→实际入缸”的第一个差异和真正可行动建议，保留GH/温度/身份/PairRule安全门禁，不能为绿灯比例放宽规则。T3/T4/T5正式页面同源Preview仍独立HOLD，不新增脚本。证据：evals/AQUA_T0_FOCUS60_TWO_LAYER_1770_PRODUCT_BLOCKER_20261205.json。


> **2026-12-05 · T0接纳T2 Focus60 五字段实际消费修复（SEALED_LOCAL）；下一项T1-FOCUS60_CONSERVATIVE_SOURCE_CONFLICT_RECONCILE_01。** 直接以现有Reviewed Field Authority/60鱼身份和相同运行时Provider核对`toDomainSpeciesFact`，发现13种已审正群养值以前有6种不同，修后11种数值准确、2种因旧已审依据采用**更保守的较大最低群养数**，0已审数值被丢失；已审明确“群养但无数值”保留未知。体长对身份明确的对象不再低于当前已审上限（2例上限补强），保留2例更保守的较大上限；9个虽已有体长审查但身份未就绪的对象绝不借字段变更解锁。20/20有明确已审领地行为标签保持实际消费，咬鳍未标注≠无风险。原T2/六真实两鱼三鱼/两阶段空间/用户结论/TS均PASS，0新脚本、0新PairRule、0生产写。**下一T1仅复核四个保守数值差异（金三角灯和樱桃灯群养，黄金灯和熊猫鼠体长）并单列身份未就绪的燕子美人/泗水玫瑰；不要新建审核系统、逐篇查论文或放松安全要求。** T3/T4/T5同源正式Preview、真实RAG与反馈API仍待T6准入。证据：evals/AQUA_T2_FOCUS60_REVIEWED_FACT_CONSUMER_PARITY_20261205.json。


> **2026-12-05 · T0接纳T5混养真实经历反馈入口本地验收，产品主线下一唯一任务转T2-FOCUS60_REVIEWED_FACT_CONSUMER_PARITY_01。** 复用原`submitFeedback→/feedback→feedback_submissions`，已在计算器新增默认收起的自愿反馈：真实养过的稳定观察/追咬损伤、共养时长、当前两鱼/三鱼ID数量、可选缸况；本地Chrome390/1280模拟服务端成功及390失败重试PASS、TypeScript及混养Domain PASS、Source SEALED，0脚本、0新审核系统、0科学批准、0生产写。**尚未实际发送到Production或证明受保护Preview已上线。** 下一T2只需复用T1已封存60×5字段差分，逐鱼核对哪些已审值没有进入正式`toDomainSpeciesFact`/两阶段决策，不再先新增论文或研究脚本；对缺核心依据的鱼明确“可初筛但不能直接入缸”，保留红灯门禁、PairRule独立许可。T1仅处理真正影响结论的少量缺口，Top100–120/150仍按真实需求分层。受保护Preview资格HOLD独立保持。证据：evals/AQUA_T5_COMPATIBILITY_EXPERIENCE_FEEDBACK_QA_20261205.json。


> **2026-12-05 · T0家庭产品优先，登记唯一T5混养经历反馈入口。** Focus60五字段正式数据已有体长38/60、社会行为28/60、领地31/60，原合同与Domain已存在，暂不新建论文/脚本/Reviewer；原Top100–120根据用户需求筛选、Top150仅条件扩展，80%覆盖无行为证据不得当成事实。当前计算器缺“真实混养成功/失败”回报，但已有`src/services/feedback/feedback.service.ts`→`apps/api/src/routes/feedback.ts`及admin待复核。**下一唯一小范围产品任务：T5-COMPATIBILITY_OBSERVED_COHABITATION_FEEDBACK_01**，仅修改`src/components/CompatibilityRiskCalculator.tsx`和对应现有`evals/`证据：在结果页增加可折叠的自愿反馈（实际观察结果、共养时长、备注），经现有`submitFeedback`发出、服务端确认才报成功；携带当前鱼种ID/数量与已知条件，绝不自动批准科学资料、改变PairRule、入缸或鱼缸数据。原同SHA Preview的T6保护与SSO HOLD继续独立保留，功能完成仅可记为本地验收，不能假称上线。证据：evals/AQUA_T0_REGISTER_T5_COMPATIBILITY_FEEDBACK_ENTRY_20261205.json。


> **2026-12-05 · 同一受保护Preview全链验收正式列为HOLD，下一唯一T6-SAME_SHA_PROTECTED_PREVIEW_CANDIDATE_READINESS_01。** T2旧动态测试已按T6精确Owner在原文件修订初筛/入缸双层断言、精确scope与TypeScript PASS，**完整动态canary因工具安全检查未完成运行，不得标PASS**。真实Vercel最新非生产READY部署`dpl_ANckGXAo14oYwRY8ofy1fdP8wwbd`创建于11/30，SSO已启用但其gitSourceSHA缺失；它仍是旧32源码安全包，无法证明包含12/05 T2/T5及T3/T4新链路。12/04已证40处当前源码/旧包偏差且未审素材权利和发布Guard尚有HOLD；**禁止直接部署4022个已登记Dirty**。T6下一步只读复核准确当前源/许可/安全构建候选，拿到同一Preview部署ID和来源清单SHA且正式门禁PASS后，才允许T3真实API→T4真实鱼缸保存读回→T5 Safari三Owner共用该部署验收。0新脚本、0Preview部署、0生产写。证据：evals/AQUA_T0_SAME_PROTECTED_PREVIEW_SOURCE_AND_SSO_GATE_20261205.json。


> **2026-12-05 · T0注册本轮唯一T6精准Owner修复。** 现有`scripts/test-compatibility-dynamic-onboarding.ts`目前`UNASSIGNED`，禁止T2直接改；T6仅在既有Owner映射及负例测试里赋予此**单一旧脚本**T2权限，禁止扩大到其它scripts路径，验收后交T2用同一脚本分别校验基础初筛与正式addPolicy，不改Domain科学规则、不新建脚本。随后受保护Preview须证明相同发布SHA+SSO及合法源码/素材接纳，方由T3/T4/T5共同验收。证据：evals/AQUA_T0_DYNAMIC_TEST_EXACT_OWNER_REGISTRATION_20261205.json。


> **2026-12-05 · T0真实三入口验收（限定PASS）：动态初筛与入缸许可已在现有两层契约分离。** 121动态模拟组合=18谨慎/54不推荐/49正式资料不足；月光鱼+未入库模拟鱼基础初筛caution/partial，但实际入缸insufficient_data、complete_information、不允许加鱼，缺的是真实runtime Profile而不是基础数值。390/1280 Chrome及本机缓存WebKit(390)实测计算器、鱼缸侧边混养及本地保存刷新；熊猫鼠6尾+宝莲灯候选均caution且canAddNow=false、原6尾不变。AI顾问桌面/390真实页面可转混养页，但回答使用**模拟SSE**，正式RAG尚未验收。T5版号浮层移动点击遮挡已修并封存；Safari.app、受保护Preview、完整端到端/Production均未验。原动态canary与两项历史浏览器测试断言过期，后续只修改**既有测试**，不得绕过科学门禁或新建脚本。证据：evals/AQUA_T0_DYNAMIC_TWO_STAGE_THREE_ENTRY_REAL_UI_ACCEPTANCE_20261205.json。


> **2026-12-05 · T0登记本地移动端真实页面验收的唯一T5写入任务。** 390px 真实Chrome已复现原`src/App.tsx`本地版本信息浮层位于右上角且吞掉“症状搜索”和鱼缸“混养测算”点击；桌面端AI顾问→混养页、无缸备选真实保存、已养熊猫鼠→宝莲灯`complete_information`阻拦均实测有效。只允许T5精确修改`src/App.tsx`本地预览浮层定位和点击透传，保留版本信息、重新加载入口；不得改科学规则、数据或RAG、不建脚本。随后390/1280本机Chrome真实点击回归、TypeScript及精确seal。Safari/WebKit安装版本与当前Playwright不匹配，不能宣称Safari已验收。T0证据：evals/AQUA_T0_REGISTER_T5_MOBILE_PREVIEW_POINTER_20261205.json。

> **2026-12-05 · T0已接纳T2混养建议与加鱼许可一致性定点修复；唯一下一治理任务T6-EXACT_EXISTING_USER_CONCLUSION_TEST_OWNER_01。** T2已在正向PairRule缺失的后处理层删除误导“可直接加入”的文案，补明确“先保留备选”；六组真实两鱼/三鱼、两组黄灯、红灯、生命周期、空间、水体与TS均PASS，0科学批准、0生产写。遗留旧回归`scripts/test-compatibility-user-conclusion.ts`第48行仍错误预期金波子＋熊猫鼠缺失项0，实际已审直接配对证据缺失1；禁止为通过旧测试去除安全证据。**仅由T6精确把这一条已存在的旧测试映射给T2，加入跨Owner负例，不给scripts目录通配；再由T2更新旧断言，重跑现有用户结论回归。** 非当前产品科学阻断。证据：evals/AQUA_T2_FOCUS60_COMPATIBILITY_ACTION_PARITY_20261205.json。



> **2026-12-05 · T0产品验收正式切换为家庭混养闭环，下一唯一业务T1-FOCUS60_REUSE_FIVE_RISK_FIELDS_EXISTING_CONSUMER_DIFF_01。** 先用原Focus60和现有Field Authority／Reviewer／Profile对60×5「体长、性情、咬鳍、领地、群养数」做supported/unknown/missing、来源许可及真实T2消费者差分；不用每字段新论文或新脚本。原水体／温度／pH／空间等安全约束继续生效；现有51个Reviewed Profile不等于51份逐字段公开批准。T2后续按独立Owner让计算器／鱼缸加鱼／AI解释共享原确定性四态与独立addPolicy、六组两鱼三鱼真实验收，严禁制造假绿。第二批Top100–120按家养需求等证据筛选，Top150仅有条件扩展、不把品系当新物种或声称80%覆盖。三T3/T5源文件已原SHA受控完整性接纳，Authority PASS但Safari／正式API仍待验。**本次是产品验收口径切换，非五字段新批准或Production发布；0新增脚本、0生产写。** 证据：evals/AQUA_T0_HOME_FIRST_5RISK_TOP60_120_150_ACCEPTANCE_20261205.json。


> **2026-12-05 · T1已实际把首条当代家庭养护原件接进既有独立Reviewer的可执行来源输入，并通过verify-only。** 红肚铅笔鱼`sp_0473/social_behavior`精确原站HTML及terms/how-we-check在原项目外私有归档，全部逐字节SHA校验；新非商业HTML来源验证复用原`verifyAquaM2OriginalPublisherHtml`和原`run-aqua-m2-independent-field-review.ts`，不建新Reviewer。新入队1条验证PASS、8项伪造/越权反例PASS，默认商业1条和非商业历史7条原队列预检回归PASS、原独立Reviewer schema 11项反例PASS、原收费尝试账本保持同一SHA。**新任务仅是原Reviewer来源级准入，不等于模型Reviewer实际调用、科学签核或Field Authority。** TankmateChecker 6+是编辑性群养建议，上游混用FishBase/Seriously Fish与其他8+/10+来源尚待核；泗水玫瑰`sp_0025/territoriality`官方PDF原件已归档并保留受版权/科学批准阻断的HOLD，不伪造CC BY。0新科学批准、0新PairRule、0新增T2 Profile消费、0 Production。下一T1仅对1条来源按原独立Reviewer真实调用/审核签核规则推进（受既有费用、限次和签核要求），批准后交T2复算。证据：evals/AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_INTAKE_20261205.json。


> **2026-12-05 · T6按照T0已登记精确范围补足原Reviewer的3条T1文件归属**：Focus9当代来源批次JSON、原始片段JSON、唯一T1专项HTML验证回归。仅映射三个完整路径，脚本目录和评价目录旁路仍UNASSIGNED；T1下一写入窗口须另行PASS_TASK_SCOPE+真实原件逐字/权利/Reviewer否定权限测试。T6只确认Owner隔离，不意味着模型审核或科学许可，0 Production。证据：evals/AQUA_T6_FOCUS9_REVIEWER_INTAKE_OWNER_MAPPING_20261205.json。


> **2026-12-05 · T0已将原Reviewer精确Owner修复→T1当代家养证据准入登记为串行两阶段。** 不新建Reviewer：阶段一T6只在`scripts/aqua-authority-preflight.mjs`映射三个精确T1入队/QA路径，严禁给`evaluation/product/`或`scripts/`通配权限；阶段二T1仅处理`sp_0473/social_behavior`（TankmateChecker原HTML）与`sp_0025/territoriality`（ABWAK原PDF）入现有`run-aqua-m2-independent-field-review.ts`安全核验，必须保留上游来源分歧、原件SHA、原站再利用条款、不付费自动重试、独立科学审核；然后才可能T2消费真实Field Authority。**当前是T0登记完成，不等于T6映射或T1入队已执行。** T1暂只读，下一唯一写入Owner=T6；审批0/Production0。证据：evals/AQUA_T0_REGISTER_T6_T1_REVIEWER_HTML_INTAKE_20261205.json。


> **2026-12-05 · T1原Reviewer实际入口与First Divergence已核实。** 原`run-aqua-m2-independent-field-review.ts --verify-only`对默认商业队列1/1原件PASS，但其唯一物种是玻璃猫鱼sp_0458，Focus9=0；既有非商业FishBase/BMELF历史队列7/7原件PASS，其中Focus9 6条社交字段（sp_0134、sp_0467、sp_0470、sp_0471、sp_0472、sp_0473），但Runner明确`parquetRecordContentsVerifiedByRunner=false`，不能把1998历史笼统分组说明视作现行家养最低群游证据。sp_0134历史Reviewer已有INVALID/NO_RETRY回执，禁止重放。原Reviewer独立schema 11项反例测试PASS，所有模型回执仍拒绝自动Field Authority或正向PairRule。本轮锁定先处理已取得原件的sp_0025/territoriality（ABWAK PDF、同种成对攻击性限定）和sp_0473/social_behavior（TankmateChecker精确页/6+编辑建议、上游与6/8/10分歧），其原Reviewer新批次文件与非商业HTML准入脚本尚未列入T0本次精确Owner范围，不能越权写入/派发。下一由T0顺序登记现有Reviewer的精确入队JSON、原件证据、若必要的原非商业HTML验证脚本/测试；仍要求逐物种原文、独立审核和Field Authority真批准再交T2复算。新增Reviewer调用0、正式批准0、Production0。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。


> **2026-12-05 · T1本次继续验证五草稿原件3/5取得SHA、另2/5 HTTP429，15个参考字段网址14/15可达（只验证URL）。** 现有2条可优先推进家庭养护科学审查：红肚铅笔鱼sp_0473/social_behavior已取得精确学名原页、站点CC BY条款与方法页但上游权属/最低群游适用条件未独立签核；泗水玫瑰sp_0025/territoriality已取得原协会PDF并验证以前归档SHA，审核限定成对后同种攻击而非全部混养负面。黑莲灯Zenodo研究原件已取得但只能研究观察，不是家庭最低群游依据。AquariumHQ两项不得绕过429，其他15条不得把HTTP200自动当字段批准；原Reviewer 0批准、T2 0新消费、Production 0写。**唯一活动任务仍T1**：逐字段原Reviewer独立事实审核与署名许可→真实 Field Authority批准→T2精确Profile/六组结论复算。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。

> **2026-12-05 · T1来源差分完成，Reviewer准入仍未通过；保持同一T1九鱼二十字段任务为当前唯一业务任务。** 原5条draft的来源用途限制已明确；15条原无Review字段已逐项匹配至少1条精确物种家庭养护参考（15/15为来源线索，不是已审值）。下一只对真正适用的证据核实原始文件/SHA、署名/许可和行为字段条件，优先将5条既有草稿走原Reviewer，再处理15条，缺证不得自动建“无领地/无捕食”事实。审批完成前T2只保留现有黄灯/红灯/备选和安全入缸规则，不做伪绿；随后T2复算九Profile与六真实组合。T3–T6仅介入直接阻碍该闭环的事项；来源差分：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。

> **2026-12-04 · 下一唯一T1-FOCUS60_NINE_BEHAVIOR_REUSE5_FILL15_REVIEWER_READY_01。** T0已接纳T2源码修复（真实黄灯风险/操作建议/服务器许可一致，本地QA全过），不再重做此P0。Focus60 9种已审核心参数却缺完整Profile共20字段；5条已存在未批准草稿，先复用核对来源和Reviewer；其余15条才批量匹配现成家庭养护来源。所有字段仍按原Reviewer科学审核与来源署名/许可运行；T2获得正式批准后仅重新消费并复算六组，禁止为了绿灯私自放宽正向PairRule。T6发布低优先。证据：evals/AQUA_T0_ACCEPT_T2_REGISTER_T1_NINE_BEHAVIOR_QUEUE_20261204.json。

> **2026-12-04 · T2计划新增行动建议与addPolicy不一致P0已修并经六组实际QA；下一T0接纳T2并切T1九种行为审核候选。** 黄灯无直接配对正向依据只允许保留备选，不能提示“有条件加入”；已养记录不误拦、红灯不变。接下来T1以Focus60差分的9种社会性/领地/捕食缺口为优先，从现有家庭养护来源批量准备原Reviewer而不是扩张科研论文；T2后续单独核对三鱼硬红风险vscomplete_information拒绝原因优先级，保持不可新增，GH旧候选类型修复为发布次级。证据：evals/AQUA_T2_PLANNED_PAIR_PROOF_ADVICE_PARITY_20261204.json。

> **2026-12-04 · 唯一写入T2-PLANNED_PAIR_POSITIVE_PROOF_ADVICE_PARITY_01。** T0已接纳T1 420槽差分。T2仅允许精确修改compatibility-action.service.ts+独立qa与Authority，使planned_addition黄灯缺直接PairRule建议“先保留备选，待原Reviewer证据充分再评估”，不是“有条件加入”。真实六组/三鱼、当前已养事实、红灯、API保存守卫与TypeScript须PASS；不得为了绿灯新增/放宽科学证据。T1 9种缺社交领地行为仍交现有Reviewer批量处理。证据：evals/AQUA_T0_ACCEPT_T1_REGISTER_T2_PLANNED_ADVICE_20261204.json。

> **2026-12-04 · T1 Focus60×7正式差分PASS；下一T0接纳T1并派T2修真实用户建议与addPolicy口径。** T1已定位9种核心参数齐全却被social_behavior+territoriality缺审核阻止完整Profile（其中2条还缺predation），应批量复用现有家养来源进入原Reviewer。25种已有Profile但公开核心字段不齐要先查来源投影消费，不盲目逐篇搜论文。独立GH公开批准0，不可以暗补。T2 P0定位“缺PairRule黄灯建议add_with_conditions vs 真实新增许可complete_information”矛盾，按精确Owner单文件修正建议并六组真实回归；发布T6继续次要。证据：evals/AQUA_T1_FOCUS60_SEVEN_FIELD_APPROVED_TO_CONSUMER_DIFF_20261204.json。

> **2026-12-04 · 当前唯一写入T1-FOCUS60_SEVEN_FIELD_APPROVED_TO_T2_CONSUMER_DIFF_01。** T0已接纳此前T6可信39文件隔离QA恢复原Authority PASS，将发布治理降级。T1只读统一60种家庭观赏鱼×7字段已审/未知/缺失，并核对51种可用runtime Profile与25种核心投影缺口重叠；原Reviewed GH分开统计；取得真实T2消费差异和Reviewer来源边界再交T2修建议与操作许可，禁止自行批准和仓库并行写入。证据：evals/AQUA_T0_ACCEPT_T6_ASSIGN_T1_FOCUS60_CONSUMER_DIFF_20261204.json。

> **2026-12-04 · 下一唯一T0任务T0_ACCEPT_T6_REGISTER_T2_GH_GENERIC_FACT_EVIDENCE_BOUNDARY_01。** 39路径可信候选重建API成功、严格TS只剩GH字段不在旧通用factEvidence集合；T2应仅把GH从通用evidence对象插入中排除，保留已审来源ID及专用getPublicApprovedCatalogGhReview数值判断，不降低黄色或红色混养风险。正式Web/API TS、T2八例、T4 5+5、Focus60 1770后，T6再次重建最小候选。禁止盲补91 Dirty/生产发布。证据：evals/AQUA_T6_OLD32_PLUS39_PUBLIC_FIELD_LOCAL_QA_20261204.json。

> **2026-12-04 · 唯一下一T6任务T6-OLD32_PLUS39_PUBLIC_FIELD_LOCAL_QA_01。** 精确可信HEAD＋old32＋新版T2安全消费的10个文件、共39路径，T1两个already reviewed public-field只用于本地隔离编译，禁止带3个internal-only Profile/Citation/ById generated，仍需独立来源许可/署名审查。T6按API bundle先生成→Web/API严格TS→完整原Guard Vercel构建→源码敏感标记扫描→本地自动清理；本轮没有部署授权。证据：evals/AQUA_T0_ACCEPT_T2_REGISTER_T6_SAFE_PUBLIC_FIELD_LOCAL_BUILD_20261204.json。

> **2026-12-04 · T2真实浏览器混养消费代码已去除受限内部快照依赖，待正式T0接纳和T6最小可信构建。** 不再把170完整Profile和287 Citation原始元数据直接打包，原Reviewed runtime API/Profile + public Field Authority维持读取与PairRule许可。现有T2/T4 8+5+5例和Focus60 1770组合全部PASS，原“未审资料禁止实际入缸”不降级。下一T0安排T6受控最小旧32+接受的T2/T4/T5来源构建，验证T1公共字段接口的许可、Safari与Protected Preview，Production独立。证据：evals/AQUA_T2_PUBLIC_REVIEWED_COMPATIBILITY_CONSUMER_QA_20261204.json。

> **2026-12-04 · 唯一T2任务T2-REMOVE_INTERNAL_ONLY_PROFILE_IMPORTS_AND_PRESERVE_EXISTING_REVIEWED_CONSUMER_01。** 只改tankCompatibilityEngine.ts，消除浏览器对内部-only 170 Profile/287 metadata的直接静态导入，不硬造完整Profile或正向PairRule，不回退risk级别。原公共Reviewer字段及后台真实Reviewed Profile继续消费。必须通过当前Web/API TypeScript、真实8例、T4 5+5条planned/record_existing回归，再由T0单独T6重建最小候选。Preview未新部署。证据：evals/AQUA_T0_ACCEPT_T1_ASSIGN_T2_SAFE_PROFILE_CONSUMER_20261204.json。

> **2026-12-04 · T1原混养reviewed/引用非商业发布差分完成，下一个唯一T0任务T0_ACCEPT_T1_REGISTER_T2_BROWSER_SAFE_COMPATIBILITY_CONSUMER_01。** T2只需收敛src/lib/tankCompatibilityEngine.ts：不能把allowedInPublicBundle=false的170完整Profile和287 citation对象捆绑进网页，改用已存在原Field Authority/public reviewed字段，原130 byId/170 byFish语义和事实登记/PairRule安全门禁不放宽。当前Aqua非商业，不要求提前取得商业发布许可，但每来源用于对外展示仍需本身合法和署名。改完以后才准T6最小候选完整类型与构建重验；Preview/Production均未获批。证据：evals/AQUA_T1_BROWSER_SAFE_REVIEWED_COMPAT_PROJECTION_RIGHTS_DIFF_20261204.json。

> **2026-12-04 · 唯一T1任务T1-APPROVED_ONLY_COMPATIBILITY_PROJECTION_NONCOMMERCIAL_RELEASE_DECISION_01。** 本次首先审核170条Review Profile/287 Citation现有来源在Aqua非商业用途下哪些科学事实可公开消费（现有原Reviewer许可、署名、原始出处），哪些只是受限制的内部快照；保留ById 130和ByFish170身份边界。只交付精确只读差分到原Authority，不修改T2、T5或内部数据的publicReleaseApproved；T0接纳后让T2最小改浏览器安全consumer。当前Preview/Production尚未新发布。证据：evals/AQUA_T0_ACCEPT_T6_REGISTER_T1_BROWSER_SAFE_REVIEWED_PROJECTION_20261204.json。

> **2026-12-04 · 下一唯一T0任务T0-ACCEPT_T6_REGISTER_T1_REVIEWED_PUBLIC_PROJECTION_BOUNDARY_01。** 37路径最小源码候选未通过API/Web TypeScript，直接根因T2浏览器混养引擎依赖T1五个生成投影，其中170审过profiles/287引用/130 byId仍被来源文件标明只能内部测试不得发布。不要把这5文件作为绕过签核的补丁，也不要再次扩充全部91 Dirty。T0下一只指定T1使用原Reviewer审阅非商业出版许可、逐字段可用来源和最小公开字段/引用投影；之后T2切换浏览器消费，T6再单独构建Protected Preview。不重新做Owner/重复拷贝源码。证据：evals/AQUA_T6_OLD32_PLUS8_STRICT_QA_20261204.json。

> **2026-12-04 · 唯一T6任务T6-OLD32_PLUS8_RECONSTRUCT_AND_STRICT_QA_01已登记。** 已验证当前Aqua单行Toast TypeScript错误由T5修复；旧32＋8新版最小候选仅37个覆盖路径，每文件SHA和候选指纹在原T0证据。严禁未测试直接Preview，T6必须在临时source COPY执行API bundle生成→Web/API无输出TypeScript→完整Vercel构建及Reviewer未审标记扫描，通过后再由T0受保护Preview独立审批。原生产数据不动。证据：evals/AQUA_T0_ACCEPT_T5_REGISTER_OLD32PLUS8_COMPAT_20261204.json。

> **2026-12-04 · T5一行ToastTone修复已通过类型及混养回归，下一T0收敛T6最小隔离候选。** 当前Aqua工作树真实TypeScript由FAIL恢复PASS。下一最小候选仍采用旧32＋已验收新5业务源，精确补入T2 tankCompatibilityEngine.ts、T5 Settings.tsx、T2 test-compatibility-service-authority.ts的当前受控值；先生成API bundle再跑npm lint/check:api，然后全Vercel build。Preview与Production保持独立门禁。证据：evals/AQUA_T5_WISHLIST_TOAST_TONE_QA_20261204.json。

> **2026-12-04 · 当前唯一Owner写入任务T5-AQUARIUM_PLANNED_WISHLIST_TOAST_TONE_01。** 只改Aqua鱼缸一行ToastTone info→success（准确表示种草清单保存成功，未实际入缸），其他UI/科学规则不改；必须npm lint和T4 mock QA PASS。随后T0登记T6旧32＋5＋3兼容源文件精确构建窗口，按真实API bundle生成→Web/API类型检查→完整Vercel构建顺序；当前旧35候选仅构建PASS、类型FAIL仍不可发布。证据：evals/AQUA_T0_ACCEPT_T6_MIN_SOURCE_AND_ASSIGN_T5_TOAST_20261204.json。

> **2026-12-04 · T6旧32＋5最小候选完整Vercel构建成功，但独立TypeScript检查有真实阻断，下一唯一阶段T0先处理T5 Toast一行错误。** 旧Preview base/32和新5未审T1/T3排除有效，网页和API无指定草稿；需T5仅在Aquarium.tsx将不支持的info提示改为success（明确“种草清单已保存、未入缸”），再T0登记T6将T2 tankCompatibilityEngine、T5 Settings.tsx及T2旧测试脚本精确纳入临时QA副本，同时API build先于lint。重复全91 Dirty直接部署仍禁止。证据：evals/AQUA_T6_OLD32_PLUS5_RECONSTRUCT_QA_20261204.json。

> **2026-12-04 · T0当前唯一任务已切换T6_OLD32_PLUS5_EPHEMERAL_RECONSTRUCT_AND_QA_01。** 旧Preview不是无来源版本：Vercel bootstrap记录Git HEAD 500e60f9与已验证32文件archive SHA；T0确定只额外复制5个本轮正式Owner验收的业务源文件，不取91个Dirty或T1/T3待审材料。631模块虚拟依赖无缺口，但必须T6在唯一受控临时source COPY中跑全API/frontend TypeScript与构建，保留原图片Guard；QA成功后再单独申请SSO Preview-only发布范围。不得新建Git repo/worktree、覆盖当前代码或Production，磁盘空间不足立即终止。证据：evals/AQUA_T0_OLD32_PLUS5_SOURCE_RECONSTRUCTION_20261204.json。

> **2026-12-04 · T6 11条精确Owner映射已真实修复并通过完整治理正反回归；下一唯一T0-API_BUNDLE_DISTRIBUTION_AND_RELEASE_PROVENANCE_01。** 原91个运行时Dirty依赖Owner UNASSIGNED=0（按这11条映射；不代表科学或发行权获批）。后续必须检查server bundle含未审字段备注在Vercel api/v1/_business-app.bundle.mjs路径的直接访问风险；T1 11草稿原Reviewer及用途许可仍独立批准；形成精确可恢复Git源版本后T6单独SSO Preview。不要再重复Owner映射、不要盲提交全工作区或绕过图片Guard，Production另审。证据：evals/AQUA_T6_EXACT_11_RUNTIME_OWNER_MAP_20261204.json。

> **2026-12-04 · T0下一唯一任务T6-EXACT_11_RUNTIME_OWNER_MAP_01。** 原91 Dirty依赖中11条无Owner的精确归属证据已形成；T1 21条含11条未批准资料草稿，T3 12条仅API运行时源文件。服务端ESBuild不落盘打包PASS，未来Vercel helper含原Reviewer引用/冲突备注，需另外验证不会作为公开文件分发。先T6仅修改2个原治理文件并加11正例/其他Owner负例，原Authority PASS封存；随后由T0安排只读server helper安全核查、原T1审核许可、完整源码候选和受保护Preview，Production独立门禁。证据：evals/AQUA_T0_RELEASE_91_OWNER_AND_API_BUILD_APPROVAL_20261204.json。

> **2026-12-04 · T6本轮compiled JS精确标记审计PASS（限定4个未审草稿标记），下一T0-RELEASE_91_OWNER_SOURCE_AND_API_BUILD_APPROVAL_01。** 没有发现宝莲灯pH草稿引用/原冲突备注直接进入JS，但研究队列相对文件名在1个chunk内，不能凭标记扫描等同全面隐私许可审计。T0应聚焦91个依赖中的11个未分配Owner与33个T1/T3变更、独立批准来源，T6再做API服务构建和受保护Preview来源包。不可重复对相同4个标记消耗构建，Production仍不动。证据：evals/AQUA_T6_COMPILED_WEB_DRAFT_SCAN_20261204.json。

> **2026-12-04 · 下一唯一Owner T6-ONE_TIME_COMPILED_WEB_DRAFT_LEAK_SCAN_01。** T0确认Web模块静态可达未审家庭鱼pH草稿（含尚未取得上游权利证明的Reviewer冲突备注），但不能据此断言编译后外泄。T6用Vite原守卫做一次根内临时build后只读扫生产JS中精确草稿citation ID/私有冲突标记，输出命中数量、清理文件；禁止网络发布。若命中，先由T1/T5/T6按实际Owner消除泄漏，再考虑受保护Preview；若未命中也仍需API、全量审查与源码provenance。证据：evals/AQUA_T0_PRIVATE_REVIEW_IMPORT_PATH_AUDIT_20261204.json。

> **2026-12-04 · T6单次原守卫完整Vite构建PASS并清除临时文件；下一唯一任务T0-RELEASE_SOURCE_91_DIRTY_OWNER_AND_PRIVATE_DATA_REVIEW_01。** 当前不需要再解释Vite为什么不允许根外产物：已采用正式许可的根内临时目录，0改守卫成功构建。后续先核定91依赖的科学审核与私有Review来源、11个未分配Owner；单独T6做API build及bundle敏感数据检查，再建立源码版本与受保护Preview。Production依然禁止。证据：evals/AQUA_T6_ONE_TIME_INROOT_BUILD_RESULT_20261204.json。

> **2026-12-04 · T0-T6发布候选继续串行：下一个唯一任务T6-ONE_TIME_SANCTIONED_INROOT_BUILD_01。** T0依赖闭包查出Web 75、API 50、合并91个Dirty，正式Owner中11路径UNASSIGNED，必须核验后才能宣称具有可发布Git来源。T6本轮只允许运行不绕过图片使用权Guard的项目内临时Vite build，保留临时输出校验和后精确删除，不修改原dist文件，不生成Preview、不写生产数据库。后续由T0组织跨Owner证据复用及最小合格候选、修复11条Owner缺口、确认图片许可、生成可恢复Git SHA，再单独接纳受保护Preview。正式证据：evals/AQUA_T0_EXACT_RELEASE_CANDIDATE_DEPENDENCY_CLOSURE_20261204.json。

> **2026-12-04 · T6完成只读Preview来源差分：当前Vercel READY Preview是11月30日旧部署，不能认定含12月4日新增入口。** 项目SSO已确认，部署Git SHA未知；现有release guard拒绝项目根外构建产物，不能擅自修改guard或盲写dist。下一T0以T0-CREATE_EXACT_RELEASE_CANDIDATE_NOT_BLIND_3976_DIRTY_01登记最小文件依赖、合法in-root构建输出范围，再由T6构建/受保护Preview串行验收。原Reviewer与Production另行守门。证据：evals/AQUA_T6_PREVIEW_BUILD_PARITY_20261204.json。

> **2026-12-04 · T0接纳T5真实Chrome+原生Safari局部产品验收，下一个唯一任务T6-AQUA_PREVIEW_BUILD_PARITY_READONLY_01。** Chrome规划与事实刷新闭环PASS；Safari的系统WebDriver实际规划入口与事实保存读回PASS，但Safari月光鱼评估最终结果未稳定可读，单独保留T5下一轮P0坏例。T6只读检查最新受保护Preview部署SHA、保护、隔离Vite构建与源码一致性，禁止在此任务直接发布。实体iPhone/Preview发布/生产仍独立门禁。证据：evals/AQUA_T0_ACCEPT_T5_CHROME_SAFARI_LOCAL_QA_20261204.json。

> **2026-12-04 · T5已完成Aqua主操作坞规划新增入口的最小UI修复并经真实Chrome两视口点击验证，待T0正式接纳。** 两条意图区分、已有鱼事实登记、计划缺资料不入缸已在本地Chrome真实保存/刷新读回。下一优先原生Safari实机浏览器以及受保护Preview；不为Safari下载完整Playwright浏览器副本（Mac可用空间极低），不借当前受保护旧版Preview冒充新版。T1原Reviewer及Production仍独立待办。证据：evals/AQUA_T5_VISIBLE_PLAN_ACTION_CHROME_QA_20261204.json。

> **2026-12-04 · T0登记T5-AQUARIUM_VISIBLE_PLAN_ACTION_01为唯一下一页面任务。** 已真实Chrome验证本地建缸、已养鱼记录与刷新读回；当前首处产品断点是鱼缸主操作坞无显式“规划想养”入口（commonActions中的planSpecies未实际进入主页面）。T5仅改Aquarium.tsx一个小入口与精确证据，在本地390px Chrome验证可真实点击进入planned_addition、缺PairRule入种草清单而非已养鱼。保留记录已有与名册。Safari与受保护Preview随后独立验收；不释放Production。证据：evals/AQUA_T0_ACCEPT_T5_BROWSER_GUEST_FIRST_DIVERGENCE_20261204.json。

> **2026-12-04 · T5 Aqua Aquarium两项计划新增入口本地源码已修复，待最终封存。** 规划审核确认与智能模拟确认已通过planned_addition服务，不再经record_existing绕过T2证据；缺来源或PairRule存为现有种草清单，已有鱼实际记录入口不受影响。下一只需真实Safari/桌面、受保护Preview和刷新读回验收；T1独立科学审核仍未完成，不应为了出现绿灯放宽标准。证据：evals/AQUA_T5_AQUARIUM_PLANNED_ACTION_INTENT_QA_20261204.json。

> **2026-12-04 · T0正式将下一唯一写入任务登记为T5-AQUARIUM_PLANNED_ACTION_INTENT_UNIFICATION_01。** 仅调整Aquarium.tsx的规划审核确认和智能模拟确认两处计划新增，改用T4 addPlannedLivestock（含版本、confirmation、canonical准入）；缺证据保留备选/种草清单，已实际养鱼及Calc记录仍走record_existing。不将Compatibility/Encyclopedia里的明确“已实际入缸”事实记录误改。T5源文件与单独证据需要真实TypeScript及产品回归，Safari/Preview另验。证据：evals/AQUA_T0_ACCEPT_T4_PLAN_CLIENT_ASSIGN_T5_AQUARIUM_20261204.json。

> **2026-12-04 · T4 planned_addition单独服务已完成本地回归，尚未接T5 UI。** 已具备planned意图/Catalog版本/确认回执，缺PairRule零写和记录已有鱼不回退。T0下一个唯一执行点为T5页面精确窗口：Aquarium兼容与智能模拟、Compatibility、Encyclopedia三个页面将规划入口接到addPlannedLivestock，同时保留Aquarium事实录入调用recordExistingLivestock。禁止为显示成功而降级成record_existing。证据：evals/AQUA_T4_PLANNED_LIVESTOCK_CLIENT_TRANSPORT_20261204.json。

> **2026-12-04 · T0唯一新T4任务T4-PLANNED_LIVESTOCK_CLIENT_INTENT_TRANSPORT_01已登记。** 已验收的服务器addPolicy门禁并未让四个计划新增UI入口自动改正；下一T4只写planned-livestock.service.ts及独立QA和根Authority，不碰事实登记服务或T5页面。必须在调用repository前拒绝缺直接PairRule的混养组合，允许身份已审且获许可的计划操作传完整版本与确认元数据。之后单独T5页级入口调整和Safari。证据：evals/AQUA_T0_ACCEPT_T4_API_ASSIGN_PLANNED_CLIENT_20261204.json。

> **2026-12-04 · T4 API服务端真正执行addPolicy的本地修复已通过回归，待T0接纳。** yellow caution保留风险标签，但缺PairRule不许直接持久化为已养鱼，服务器防护位于RPC之前。当前剩余首处产品断点：src/pages/Aquarium.tsx等计划新增实际调用recordExistingLivestock，导致请求标记record_existing。T0应先给T4客户端保存服务独立写入窗口，再按T5 UI窗口改正确意图；T2/Reviewer/Science/Production均不需重做。证据：evals/AQUA_T4_PLANNED_STOCKING_API_POLICY_20261204.json。

> **2026-12-04 · T6精确API Owner映射通过，下一唯一写入任务T4-PLANNED_STOCKING_API_ENFORCE_ADD_POLICY_01。** 只允许T4改apps/api/src/routes/aquariums.ts及T4证据、根Authority；必须在POST RPC前检查serverDecision.addPolicy，不能只判断status，黄灯缺PairRule时禁止确认后入缸；已养鱼record_existing仍可保存。随后T0单独给T4客户端服务、T5 UI串行窗口；无目录通配符。证据：evals/AQUA_T6_EXACT_AQUARIUM_API_OWNER_MAP_20261204.json。

> **2026-12-04 · T0已接纳T2 Domain并登记T6-AQUARIUMS_PLANNED_STOCKING_EXACT_OWNER_MAP_01为唯一写入任务。** 仅授权T6修改原scripts/aqua-authority-preflight.mjs、scripts/test-documentation-authority.mjs及精确证据，将apps/api/src/routes/aquariums.ts唯一划归T4；禁止API路径通配符或越权批准。T6正式交接后先T4服务端执行serverDecision.addPolicy，再T5统一计划/现有鱼入口。证据：evals/AQUA_T0_ACCEPT_T2_DOMAIN_ASSIGN_T6_API_ROUTE_OWNER_20261204.json。

> **2026-12-04 · T2混养Domain计划新增许可证据门禁代码已通过本地验收，待T0正式接纳。** 谨慎黄灯仍保持黄灯，缺原PairRule不能凭确认直接获准真实入缸；红灯、单鱼、登记已养、物种初筛不回退。新增T2回归、TypeScript、原8案例与Focus60 1770组合PASS。真正P0缺口现收敛到API保存：apps/api/src/routes/aquariums.ts检查status却未检查addPolicy，且此API文件当前未映射T4 Owner；T0下一项必须先登记T6精确Owner映射，再交T4写入服务器拦截，T5收敛页面入口。不可把T2 PASS称作网站已修复。证据：evals/AQUA_T2_PLANNED_STOCKING_PROOF_POLICY_20261204.json。

> **2026-12-04 · T0唯一新任务已登记 T2-PLANNED_STOCKING_DIRECT_PROOF_SEPARATE_RECORDING_01。** T1六字段交叉来源差分（1范围完全一致5范围较宽）已正式接纳，因原独立Reviewer和来源权利未决保持0新增审核批准。现在把唯一写入窗口交给T2的混养Domain与正向PairRule许可，不允许谨慎混养黄灯加一次确认就变成已实际入缸；保存备选、登记真实已有鱼必须保留。后续T4/T5另行串行接入，API路由Owner未映射由T6独立审计。精确Owner白名单和负例在evals/AQUA_T0_ACCEPT_T1_ALTERNATE_FIELDS_ASSIGN_T2_STOCKING_20261204.json。Thayeria pH语义HOLD不变。

> **2026-12-04 · T1三替代来源6字段差分已封装待接纳。** 比较结果1项范围一致、5项更宽；CC0三条Wikidata仅为身份候选，不能成为温度/pH科学事实或入缸许可；保留Thayeria pH独立HOLD、原Reviewer正式科学批准0。T0下一优先交接可见的产品P0：T2/T4计划新增鱼未获证据时不写为已养鱼的安全链路，T1原始来源与权利审核留在现有待办，不必继续重复抓三原站。证据：evals/AQUA_T1_FOCUS60_ALTERNATE_HUSBANDRY_THREE_SOURCE_FIELD_DIFFERENTIAL_20261204.json。

> **2026-12-04 · T0已接纳T1来源差分并指定唯一后续T1：T1-FOCUS60_ALTERNATE_HUSBANDRY_THREE_SOURCE_EXACT_FIELD_RIGHTS_DIFFERENTIAL_01。** 三个合法可读取的专业网页对3鱼6字段的交叉比对为1项数值相同、5项更宽；各字段仍待来源使用范围与独立科学审核，不将网页可达视为可复制/可入缸许可。T1只写evals/AQUA_T1_FOCUS60_ALTERNATE_HUSBANDRY_THREE_SOURCE_FIELD_DIFFERENTIAL_20261204.json及根Authority，记录事实差异、Saltcorner缓存限制、Seriously Fish许可证未核、Wikidata身份与不合格来源，再经原Reviewer。T2只消费已批准数据。

> **2026-12-04 · T1原出版社证据差分完成：6/6家养数字在网页索引吻合；真正阻断是Mac原站3/3 HTTP403、无原件与文件SHA。** 原Reviewer正式派发0、审批0；T0下一项接纳evals/AQUA_T1_FOCUS60_THREE_SOURCE_ORIGINAL_EXCERPT_SHA_ACQUISITION_20261204.json并选择合法可用的原始养护结构化来源或已授权存档，避免重复访问被拒网站。Thayeria pH独立HOLD，T2只消费正式批准数据。

> **2026-12-04 · T0已接纳6字段T1候选队列，唯一下一任务切换到T1精确原文核验。** 接纳含3物种6项家庭养护候选、Thayeria pH独立HOLD，正式Reviewer可派发0/批准0。原Mac三个Fishipedia页面均403，不能伪造原始发布者文件SHA；下一仅T1任务 T1-FOCUS60_THREE_SOURCE_ORIGINAL_EXCERPT_SHA_ACQUISITION_01，只写evals/AQUA_T1_FOCUS60_THREE_SOURCE_ORIGINAL_EXCERPT_SHA_ACQUISITION_20261204.json及原根Authority，查既有来源归档和合法可访问的原站路径，确认SHA/字段适用范围；不重新逐篇研究野外论文或改T2。T0接纳证据：evals/AQUA_T0_ACCEPT_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_REVIEWER_QUEUE_20261204.json。

> **2026-12-04 · T1六项Reviewer候选队列现已登记（0审批）。** 3鱼6字段沿用原Fishipedia家养值，第7项Thayeria pH独立HOLD；现缺原出版社逐项原文及SHA，0条达到原Reviewer派发资格。成果：evals/AQUA_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_ORIGINAL_REVIEWER_QUEUE_20261204.json。下一执行点由T0接纳，然后T1沿用原Reviewer补齐3来源的原文/许可/身份原始凭证，按实际证据逐项审核。混养M1→M2唯一P0不变，未批准字段不得给T2冒用。

> **2026-12-04 · T0治理阻断已恢复：preflight PASS，非新增产品里程碑。** 原T3/T5两份未登记文件已按当前固定SHA与各自Owner映射作一次性完整性恢复，留下仓库外旧基线、回执及源码备份；四项专项回归通过但T3/T5独立产品、Safari验收未完成。证据 evals/AQUA_T0_EXACT_T3_T5_OWNER_INTEGRITY_RECOVERY_20261204.json。以下CURRENT PRODUCT P0与唯一T1 Reviewer任务不变；后续产品写入仍需独立Owner范围检查、真实审核与标准封存。

> **唯一执行：T1 `T1-FOCUS60_SIX_PRIMARY_HUSBANDRY_FIELD_ORIGINAL_REVIEWER_QUEUE_01`。** T0正式接纳本轮原Fishipedia 4鱼7字段核验及用法纠偏：**6个家庭养护 pH/温度值原页一致，仅为可提交原独立Reviewer候选而非已批准**；`sp_0472/ph=6–8`混同自然环境范围，原页家养为6.8–7.2，第七条独立HOLD直到原Reviewer区分“生存耐受/环境观察/推荐饲养”及SeriouslyFish宽范围。下一T1仅写证据文件`evals/AQUA_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_ORIGINAL_REVIEWER_QUEUE_20261204.json`和根Authority，批量准备**原Reviewer所需6项直接证据**、署名/非商业使用范围/4身份exact和候选值；对原网络来源没有独立实证时不得把contentVerified设置true。不能创立第二个审核系统、无限挖野外论文、为绿灯降低规则、改T2或生产DB。正式认证Owner需真实账号单独受控处理。证据`evals/AQUA_T0_ACCEPT_T1_FOCUS60_PRIMARY_HOME_SCOPE_ROUTE_ORIGINAL_REVIEWER_20261204.json`。


> **历史已验收（非活动任务）：T6 `T6-FOCUS60_CONTENT_AUDIT_FORWARD_MIGRATION_RECONCILIATION_01`。** 旧迁移`202609050003`在隔离PG17基于模拟527发布快照完成RLS、service_role-only、CAS及负例验证，但暴露基线重放重复与NULL Actor缺陷，不准直接进入Production；49后续迁移仅完成静态差分。上轮原证据`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_MIGRATION_ISOLATED_RECONCILIATION_20261204.json`和T0登记`evals/AQUA_T0_ACCEPT_T6_REAL_AUDIT_MIGRATION_GAP_REGISTER_FORWARD_RECONCILIATION_20261204.json`保留。当前唯一执行任务以本文件上方的新T6 Owner映射任务为准。

### 2026-12-03 · T1物种信息／T2混养提升为双P0

**2026-12-03 · 用户再次明确产品优先级：T1物种信息可信度与T2混养引擎高于T3 RAG。** 现阶段的唯一顺序调整为**T1关键家庭鱼事实可见／已审核来源准确性 → T2基于已审事实的真实两鱼与三鱼、当前鱼缸判断 → T3正式问答质量与耗时**，RAG仍保留P1待办，不继续占用当前唯一开发槽；云端同步、素材图片与许可调查继续DEFERRED。T1必须先对已有前60种家庭鱼逐条核对原种/品系ID与已审温度、pH、GH、成体大小、群游数量、最小缸体、来源/适用范围的真实UI投影，按**已批准／仅待审／缺失**输出第一处实际差异，不新开逐篇论文研究、不得把候选事实当已批准。已有T1验收：24个高频配对候选只做了只读来源筛选，21条既有reviewed PairRule非正向批准记录，**approvedDirectPositivePairRules=0**。T2已有60鱼1770组合初筛：358绿（157行为证据仍待审）、857黄、555红、0灰；**初筛绿绝不自动等于入缸许可**。后续T2应按真实选鱼→两鱼/三鱼结论→当前缸条件→操作闭环检查绿黄红灰，尤其宝莲灯+熊猫鼠、红绿灯+红鼻剪刀、虎皮+斑马及迷你鹦鹉+天使鱼，不能靠降低阈值凑绿灯。下一唯一T1`T1-FOCUS60_REVIEWED_FIELD_VISIBILITY_FIRST_GAP_QA_01`只新增`evals/AQUA_T1_FOCUS60_REVIEWED_FIELD_VISIBILITY_FIRST_GAP_QA_20261203.json`，做已审事实对图鉴/详情显示与T2消费者逐字段来源差分，只读诊断第一用户可见故障；之后由T0在既有T1 Reviewer→Field Authority及T2工程Owner分别登记最小必要修复，最终需真实浏览器用户验收。旧已登记但尚未执行的`T3-FORMAL_RAG_FIRST_ANSWER_FAILURE_CHAIN_QA_01`从活动槽改为DEFERRED，不会擅自并行运行。
### 2026-12-03 · 家庭鱼资料、混养、RAG三主线正式收敛

**2026-12-03 · T0依据用户最新产品目标重新收敛：物种信息可信度（T1）→家庭混养引擎（T2）→RAG真实问答（T3），云端鱼缸/图片研究均暂停为非活动任务。** 从此以家庭用户实测为完成标准，不以封存QA数量计算进度。T1用现有Reviewer→Field Authority批量核对前60种家庭鱼在网页可见的身份、温度、pH、GH、成体尺寸、群游和来源适用性；在24个高频社区配对证据中已有21条 reviewed PairRule，但**独立批准的正向 PairRule=0**，不能为凑绿灯伪造批准。T2已初筛60鱼/1770对：358 preliminary compatible、857 caution、555 not recommended、0 insufficient；其中157条绿灯仍缺行为直接证据，须验证宝莲灯+熊猫鼠、红绿灯+红鼻剪刀等实际两鱼/三鱼情境，充分条件未审时不能显示可直接入缸。T3正式问答已有局部来源/治理安全修复，但四领域首答曾出现28秒超时、主模型403 insufficient_quota，不能视为正式API可用。**下一唯一执行任务交T3** `T3-FORMAL_RAG_FIRST_ANSWER_FAILURE_CHAIN_QA_01`，只允许新增`evals/AQUA_T3_FORMAL_RAG_FIRST_ANSWER_FAILURE_CHAIN_QA_20261203.json`一份只读证据：从正式API入口追踪一次真实用户问题的检索→Writer→独立Reviewer→来源引用→响应返回，核对已有403/超时及可恢复替代模型配置，定位最早失败环节；不发起无上限付费模型调用、不制作预制回答、不降Reviewer门禁、不更改源码或云生产配置。T0接纳后交T1核对已有资料实际审核通过哪些、再交T2消费已审核数据跑网页真实两鱼/三鱼验收。T4云端同步任务T5-AQUARIUM_CLOUD_PREFLIGHT_USER_ENTRY_QA_01从活动槽撤回保留为DEFERRED，不授权继续；图像许可不再是当前开发优先级。

### 2026-12-03 · 真实用户闭环验收制／T4云端预检接纳

**2026-12-03 · 正式转为真实家庭用户流程验收（拒绝把封存数量当进度）。** 只有同一版本、真实页面点击、身份与已审核数据一致、保存/刷新/跨设备按功能要求读回，才可将该用户流程标记`USER_E2E_PASS`。`LOCAL_TEST_PASS`仅代表该范围本地实现，`NOT_TESTED`/`BLOCKED`不可算完成。当前5条主链：①图鉴精确物种+已审核饲养条件：Chrome390/1440 LOCAL PASS，最新受保护Preview待测；②两鱼/三鱼初筛及当前鱼缸入缸判断：Chrome本地黄灯解释、红灯拦截、明确记录已有鱼PASS，直接批准正向PairRule=0，整体绿色授权待审；③鱼缸：本机创建/25℃/pH6.5/GH6/保存/刷新PASS，**登录→云端迁移→换设备恢复尚未完成**；④RAG：部分首答安全门禁LOCAL PASS，但正式四域28秒超时和主模型403仍未解决；⑤最新受保护Preview+实体Safari+真实账号读回尚未PASS。**不再单独分配外围素材研究作为产品P0。**

T4按Authority精确只改`src/services/repository/repository-mode.ts`和`repository-provider.ts`，新增**必须明确调用的只读远端GET预检**：比对本地/远端ID及同名疑似重复，6/6纯数据场景PASS，TypeScript、披露及scope PASS；未登录和网络错误fail-closed，绝不自动迁移、不改变标志、不执行云端写入。证据`evals/AQUA_T4_CLOUD_MIGRATION_PREFLIGHT_REMOTE_READ_ONLY_QA_20261203.json` SHA`49d0fbc401cd6572cbf068135c40a0bb92578b880925aa20692e26333a4f578c`已SEALED_LOCAL；**现在没有真实账号可证明云GET成功，也没有用户界面按钮调用，因此T4云端功能仍是未交付**。下一唯一`T5-AQUARIUM_CLOUD_PREFLIGHT_USER_ENTRY_QA_01`仅由T5修改`src/pages/Aquarium.tsx`并新增`evals/AQUA_T5_AQUARIUM_CLOUD_PREFLIGHT_USER_ENTRY_QA_20261203.json`，接入用户自主触发的只读云迁移对照入口，显式展示不上传、登录状态、疑似冲突、远端不可用和保留本地；先Chrome390/1440实点回归，后由T0独立分配非生产测试账号的云GET/幂等迁移/换设备验收。

### 2026-12-03 · T0已接纳双Repository Owner／首个云迁移只读预检

**2026-12-03 · T0接纳T6双Repository精确Owner治理，转向首项真正的云端迁移工程阶段。** T6仅在原Authority脚本将`src/services/repository/repository-mode.ts`与`repository-provider.ts`精确映射为T4，2个正例、12个跨角色拒绝、2个邻近未授权路径及原全量Authority负例全部PASS。QA `evals/AQUA_T6_REPOSITORY_MODE_EXACT_OWNER_MAP_QA_20261203.json` SHA `bd916ed1004ac7e2cce12938a2cda6d3ee379333575110143cad3a4ff4dec8c2` 已SEALED_LOCAL；**没有变更Repository逻辑或远程数据**。此前T5“仅本机保存”双端真实可见，T4已定义8步无损迁移契约。**唯一下一T4 `T4-CLOUD_MIGRATION_PREFLIGHT_REMOTE_READ_ONLY_01`仅修改`src/services/repository/repository-mode.ts`、`src/services/repository/repository-provider.ts`并新增`evals/AQUA_T4_CLOUD_MIGRATION_PREFLIGHT_REMOTE_READ_ONLY_QA_20261203.json`**：建立用户明确触发、只读安全迁移预检入口，检测已登录本地记录，优先读取远端既有鱼缸并输出本地/远端数量、疑似重复和需要人工处理的冲突，不执行POST/PATCH/DELETE、不改变`cloudMigrationConfirmed`，不自动切换仓库。对远端获取失败必须返回错误且保留原本地数据；真实帐号联调写入与页面UI由T0独立窗口，不得让T4改属于T5的Aquarium页面。完成隔离负例和TypeScript后，再继续有用户确认的幂等安全迁移；图片版权仍只为Preview发布许可HOLD，不阻塞P0工程。

### 2026-12-03 · T0收敛云端迁移契约／登记双Repository Owner

**2026-12-03 · T0接纳T5保存位置提示、T4云端无损迁移契约，推进家庭鱼缸真实云端闭环。** T5已在`Aquarium.tsx`真实修改，使手机390和桌面1440均能看见“仅本机保存·未同步云端”、云端已读或状态未知；实际Chrome保存60×30×35鱼缸并刷新、TS/disclosure及独立1178静态文件build PASS，未发版，源码QA `evals/AQUA_T5_STORAGE_MODE_VISIBLE_STATUS_QA_20261203.json`已SEALED_LOCAL。T4实际只读验证前后端8个源码SHA：Supabase登录不代表数据同步，已有本地鱼缸+`cloudMigrationConfirmed=false`模式仍local；已有API支持幂等建缸与version CAS更新，但云端+本地冲突、鱼缸UUID映射、鱼类批次/关联养护记录分阶段写入回滚和真实云端读回尚无闭环；无损迁移需先云端读回、用户同意、差分冲突判定、稳定幂等键、局部失败保留本地原始副本，准确读回后才能确认云端模式。T4契约 `evals/AQUA_T4_CLOUD_MIGRATION_LOSSLESS_READBACK_CONTRACT_QA_20261203.json` SHA `e911109cb33ca797931900f8b9f13942def2095d0b7c296e4a2a171952e2bef7`已SEALED_LOCAL。**源码归属阻断须先按原Authority处理**：现有`src/services/repository/repository-mode.ts`、`src/services/repository/repository-provider.ts`尚未登记Owner，而鱼缸页面属T5。下一唯一`T6-REPOSITORY_MODE_EXACT_OWNER_MAP_01`由T6仅修改`scripts/aqua-authority-preflight.mjs`及`scripts/test-documentation-authority.mjs`、新增`evals/AQUA_T6_REPOSITORY_MODE_EXACT_OWNER_MAP_QA_20261203.json`；仅精确分配两Repository文件归属T4，保留其他6角色及近邻路径负例拒绝，不能授予整个目录。完成之后T0另登 T4 正式迁移最小源码与隔离云数据库测试。图片授权仅是发布门禁，不再挤占产品P0；Preview HOLD/Production BLOCKED。

### 2026-12-03 · T0存储提示已修复／转安全云端迁移

**2026-12-03 · T0接纳T5真实存储状态提示最小修复，下一项推进云端无损迁移。** T5只修改`src/pages/Aquarium.tsx`，根据最后一次实际Repository成功读回显示“仅本机保存·未同步云端”“云端数据已读取”“状态未确认”或“正在检查”，不根据是否登录误称已同步。Chrome158的390/1440两种视口真实建缸、修改60×30×35尺寸、保存、刷新读回均PASS，标签可见、无横向溢出或JS异常；TypeScript/披露规范及隔离完整build1178文件PASS，正式dist与云数据库未改。T5证据`evals/AQUA_T5_STORAGE_MODE_VISIBLE_STATUS_QA_20261203.json` SHA`81a03aa9de64b9b3f6a6b9adea279d2f4a111999c7da8881577c81f50fb1fe0b`已SEALED_LOCAL。用户真正需要的跨设备保存**仍未完成**：存在本地鱼缸时即使登录也被Repository模式门禁留在local（否则迁移确认无法达成）。**下一唯一T4`T4-CLOUD_MIGRATION_LOSSLESS_READBACK_CONTRACT_QA_01`只新增`evals/AQUA_T4_CLOUD_MIGRATION_LOSSLESS_READBACK_CONTRACT_QA_20261203.json`一份QA**，逐项设计并检验本地→云端的原始状态/身份匹配、远端预读、版本冲突处理、幂等操作、上传失败保留本地和写后读回要求；精确确定现有仓库代码与服务端对应权限归属。先只读，不自动切换，不以新登录覆盖旧本地鱼缸。随后T0再分配真实隔离测试账号和最小源代码Owner写入窗口。图片授权只维持Preview/Production发布门禁，不再影响P0产品开发。

### 2026-12-03 · T0云端模式第一偏差／T5存储提示最小UI修复

**2026-12-03 · T0接纳T4云端Repository模式First Divergence，分配T5最小产品可见修复。** T4按真实源码实测6组分流：未登录local；已登录且无本地数据cloud；已登录但已有本地鱼缸或养护记录且`cloudMigrationConfirmed=false`仍local；仅在迁移标记为true时cloud；交互式demo预览固定local。`Aquarium.tsx`只在已成功进入cloud后才写入`cloudMigrationConfirmed=true`，对已有本地数据形成先云端才能标记、未标记无法进入云端的循环；**不能将登录等同数据同步**。T4QA `evals/AQUA_T4_CLOUD_REPO_MODE_AUTH_MIGRATION_FIRST_DIVERGENCE_QA_20261203.json` SHA `af43628af1739c0c559b0f0e14bd40279448357c55bc9515db0a93265efc89e9` 已SEALED_LOCAL。精确文件Owner核对：`src/pages/Aquarium.tsx`属于T5，`repository-mode.ts`、`repository-provider.ts`尚未登记Owner，不得越权修改。**下一唯一T5 `T5-AQUARIUM_STORAGE_MODE_VISIBLE_STATUS_01`只允许修改`src/pages/Aquarium.tsx`、新增`evals/AQUA_T5_STORAGE_MODE_VISIBLE_STATUS_QA_20261203.json`**：在鱼缸标题下显示从`resolveRepositoryMode`成功读回的真实数据源，local“仅本机保存·未同步云端”，cloud“云端数据已读取”，失败“无法确认存储状态”；不把本地成功提示为云端、不添加重复按钮、不自动改变迁移标记。TS与披露、Chrome390/1440的本地模式UI验收；真实账号cloud需另窗口。安全无损迁移仍须T4/T6按真正归属登记，不能清空本地或直接合并生产数据。图片许可继续发布门禁HOLD，产品P0继续推进。

### 2026-12-03 · T0接纳真实鱼缸操作／转云端Repository分流

**2026-12-03 · T0接纳真实Chrome390/1440完整鱼缸与混养操作验收，P0转向云端存储第一偏差。** 本地隔离完整5阶段构建1178文件PASS；Chrome手机390实测建缸、尺寸60×30×35、25°C/pH6.5/GH6，登记已有原种红绿灯`sp_0431`并刷新保持；与熊猫鼠`sp_0443`黄灯结果解释“GH已审仅2dGH相接，当前缸GH6不满足”且明确不能直接入缸，二次确认前实际缸内只有1尾；与宝莲灯`sp_0432`红灯不得直接入缸，刷新数量仍1。桌面1440实测黄灯点击“已经实际入缸？按原权限记录”后出现明确二次确认，确认前不写，明确确认已在缸后保存`sp_0443`并刷新2物种保持。两鱼实际记录和未来新增不同，**确认已养鱼不等于允许购鱼放入缸**。T2直调引擎同一水质下黄灯需confirm，红灯即便确认仍blocked。QA `evals/AQUA_T4_CONFIGURED_TANK_CAUTION_RED_REAL_BROWSER_QA_20261203.json` SHA `8bfcb9d25f1cdf54452b9f4f3ed3814e042781b08f291ec2796d0e32630b4449` 已SEALED_LOCAL；未修改科学/图片/生产。**定位下一处真实集成差异：`repository-mode.ts`在已登录但存在本地鱼缸且`cloudMigrationConfirmed=false`时仍选择local；没有可见存储模式/迁移闭环证据，用户容易把“保存成功”理解为云端。** 下一唯一T4`T4-CLOUD_REPO_MODE_AUTH_MIGRATION_FIRST_DIVERGENCE_QA_01`只新增`evals/AQUA_T4_CLOUD_REPO_MODE_AUTH_MIGRATION_FIRST_DIVERGENCE_QA_20261203.json`一份QA，验证guest、已登录无本地数据、已登录有本地数据、迁移确认后四场景的实际Repository选择，读出登录状态到页面保存/刷新/错误恢复的First Divergence和缺失的用户提示；严禁擅自自动迁移、覆盖云数据、修改UI或正式云端数据库。完成后T0按第一根因登记最小源码修复窗口。Preview HOLD／Production BLOCKED。

### 2026-12-03 · T0回归家庭养护P0/注册T4实际入缸闭环

**2026-12-03 · T0 按用户要求收束图片版权调查，回到家庭水族 P0。** T5图片任务已用原Authority SEALED_LOCAL：已存证7个Wikimedia Commons原图引用、53个本地图源与59张养护图源，**没有新增许可审批，图片上线权利继续HOLD**，不再挖论文或逐张扩大图片搜索。下一个唯一T4 `T4-CONFIGURED_TANK_CAUTION_RED_REAL_BROWSER_QA_01`，只新增 `evals/AQUA_T4_CONFIGURED_TANK_CAUTION_RED_REAL_BROWSER_QA_20261203.json` 一份QA；使用受控隔离构建和真实Chrome(390/1440)检查：创建鱼缸→设置体积、淡水、水温/pH/GH→先记录已有鱼，新增候选黄灯必须显示原因/明确确认且默认不能入缸，红灯即使确认也不能入缸，未满足关键水质的情形不得假绿；检查保存、刷新后ID/鱼类数量不变或合法变化，并与T2 Domain实际判断交叉核对。优先定位第一个真实用户操作断点；本阶段不更改科学资料、UI源码、Domain或正式数据库，测试中的本地保存必须标为LOCAL，不充当云端验收。T4报告完成后T0根据首个缺陷单独分配T4/T5/T2精确修复窗口。Preview HOLD，Production BLOCKED。

### 2026-12-03 · T0正式接纳字体许可证包／重新聚焦素材权利

**2026-12-03 · T0 接纳 T6 Geist 字体 OFL 1.1 构建许可证文本修复。** 原 Authority 已先修复`scripts/prune-vercel-static-assets.mjs`精确T6 Owner与负例保护（其余6角色和近邻脚本均不可写），再由T6独立修改唯一postbuild脚本。`@fontsource-variable/geist@5.2.8`原始许可证SHA`cc27b0f5…`已校验，隔离五阶段构建将`licenses/geist-OFL-1.1.txt`与3份原有字体文件一同打包；静态文件1177→1178，已审计的1095媒体SHA全部未变，孤立管理接口/已知私有来源文件名未发现，原仓库`dist`未修改；没有Git或Production数据库写入，也未发布Preview。T6证据`evals/AQUA_T6_GEIST_OFL_LICENSE_BUNDLE_QA_20261203.json` SHA`1ab64c12c9fe545b1b0a140317152a4aba384dca1b3cfd51d4dad5725c554dd3`已受控封存。**下一唯一T5`T5-COMMONS7_AND_LOCAL_ORIGINAL_RIGHTS_BATCH_QA_01`仅新增`evals/AQUA_T5_COMMONS7_AND_LOCAL_ORIGINAL_RIGHTS_BATCH_QA_20261203.json`**：优先对7张原始字段为Wikimedia Commons的高频鱼图片，逐条取得明确页面、作者、具体许可证、署名及商业适用范围；另复用53张本地原图、59张养护原图已有生成/来源批次记录查找可用许可，不重复检索鱼类野外论文、不逐个批准二级尺寸文件；无法核验仍保持待审。另需单独安排T5真实缺图fallback，安全原创UI和受保护Preview/SSO/实体Safari。**图片授权仍未关闭，Preview HOLD、Production BLOCKED。**

### 2026-12-03 · T0 Owner修复已接纳／恢复OFL构建修改

**2026-12-03 · T0接纳T6构建脚本精确Owner修复，恢复Geist许可证附带开发。** `scripts/aqua-authority-preflight.mjs`现在只将现有`scripts/prune-vercel-static-assets.mjs`映射T6，其他六角色全部拒绝、两个近邻路径保持未分配；新增负例与原完整Authority测试PASS，既有构建脚本仍保持原SHA`6c30f24db390f31bc73ba705637cc58f97fa416f6ec81d43f84b78bb28caa33c`。证据`evals/AQUA_T6_OFL_POSTBUILD_EXACT_OWNER_MAP_QA_20261203.json` SHA`19688e3e362315bf354892c2e6c34d978d4f3f326b2de853a6543db4d520b251`已SEALED_LOCAL。**下一唯一T6`T6-GEIST_OFL_LICENSE_BUNDLE_01`仅修改`scripts/prune-vercel-static-assets.mjs`和新增`evals/AQUA_T6_GEIST_OFL_LICENSE_BUNDLE_QA_20261203.json`**：在既有postbuild结束后核验依赖`@fontsource-variable/geist@5.2.8`原OFL-1.1许可证准确SHA并复制许可证文本至`dist/licenses/geist-OFL-1.1.txt`，绝不修改/分享字体二进制；用隔离固定HEAD+原62已审源SHA及本次精确postbuild补丁运行完整构建，确保原仓库dist不变、旧资产排除规则不变。其他媒体源许可、SSO、云端鱼缸与Safari仍需单独验收，Preview HOLD／Production BLOCKED。

### 2026-12-03 · T0真实Guard阻断／精确Owner映射先行

**2026-12-03 · T0登记Geist许可证构建脚本精确Owner映射修复。** 已登记的T6字体OFL附带任务在进入源码编辑前，由真实`--check-task-scope`拒绝：`CHAT_TASK_OWNER_UNASSIGNED:scripts/prune-vercel-static-assets.mjs`；因此**尚未修改该脚本**。原 Owner 映射仅允许T6精确治理脚本，没有为现有postbuild收尾脚本登记归属。为避免绕过门禁，下一唯一任务改为`T6-OFL_POSTBUILD_EXACT_OWNER_MAP_01`，仅允许T6修改`scripts/aqua-authority-preflight.mjs`、`scripts/test-documentation-authority.mjs`并新增`evals/AQUA_T6_OFL_POSTBUILD_EXACT_OWNER_MAP_QA_20261203.json`：只对原有`scripts/prune-vercel-static-assets.mjs`路径授予T6精确Owner，正例T6与全部其他Owner拒绝、近邻名称不授予。保持Guard其余路径完全不变，通过原 Authority 全量回归和seal后，T0才能重新登记先前的OFL许可证构建附带修复。实际网站图片授权、Preview SSO/云端/Safari仍HOLD。

### 2026-12-03 · T0接纳60鱼媒体源路径／T6字体许可打包

**2026-12-03 · T0接纳 T5 重点60鱼素材来源审计。** 60种家庭优先鱼：53种原始字段指向存在的本地源图（52 species-transparent/1 species-generated），7种原始字段指向Wikimedia Commons Special:FilePath远程图片；本地120个256/768 WebP均存在，**文件路径相连不等于本地重绘/网络来源版权已批准**。另118张养护WebP均能按名称回溯59张`public/assets/qa/*.png`源图并精确读SHA，不应把之前81张被排除的养护图误认为这些118张获得许可。`ResilientImage`普通失败最终依赖`image-placeholder.svg`（其作者权利待证明），透明场景显示文本圆圈；图鉴仍有部分直连img，不可声称已完成缺图安全回退实体浏览器测试。T5证据`evals/AQUA_T5_FOCUS60_MEDIA_PROVENANCE_AND_SAFE_FALLBACK_QA_20261203.json` SHA`e4e3f2017737d15e6a08c1c70833d35833e314d9093ebde4126b40165453a388`已SEALED_LOCAL。**下一唯一T6`T6-GEIST_OFL_LICENSE_BUNDLE_01`只允许修改`scripts/prune-vercel-static-assets.mjs`与新增`evals/AQUA_T6_GEIST_OFL_LICENSE_BUNDLE_QA_20261203.json`：在构建postbuild中将@fontsource-variable/geist v5.2.8的SIL OFL-1.1许可证文本按准确SHA一同打包到公开static licenses目录并验证，不更改字体文件、不批准图片、不修改科学或云端库。** 随后T0逐批安排7张Commons的授权元数据核实、53本地原图+59养护源图许可/创作证明、T5真实缺图占位验收；受保护Preview/Safari云端门禁仍HOLD。

### 2026-12-03 · T0公共素材源图来源与许可核验

**2026-12-03 · T0 接纳 T6 全量公开媒体权利差分。** 已将现有构建中的1,095个媒体文件与原目录按路径、SHA逐一核验：物种WebP 972张（486种×2尺寸）、养护WebP 118张、SVG 2个、Geist字体3份。前1,092个图像/图标文件在本轮证据范围内**未取得可独立核验的逐资产商业发布授权**，并非认定侵权；字体3份精确匹配@fontsource-variable/geist v5.2.8及SIL OFL-1.1许可证，但当前静态包未见许可声明文件，须另行满足发布附带义务。先前81张未签核原养护图被构建排除，不代表仍在包中的118张养护WebP已获签核；原136张养护图视觉审计报告0份逐图公开分发许可。全局素材直接删除会令486种鱼的图鉴失去两种尺寸图片，禁止为通过门禁盲删。唯一下一任务由T5执行`T5-FOCUS60_MEDIA_PROVENANCE_AND_SAFE_FALLBACK_QA_01`，**仅新增`evals/AQUA_T5_FOCUS60_MEDIA_PROVENANCE_AND_SAFE_FALLBACK_QA_20261203.json`**：按来源批次而非逐尺寸重复审核前60种家庭鱼的源图、派生图、生产/署名/授权链；抽查118张养护图的源图链；验证现有图鉴与养护页在隔离无授权图片时是否能清晰占位、不会误导用户。只做证据与方案，不改源码/图像，不制作新作品，不部署。T0确认后再给T6独立字体许可附带文件和最小Preview隔离包窗口。Preview HOLD，Production BLOCKED。T6证据`evals/AQUA_T6_PUBLIC_ASSET_RIGHTS_CUTLINE_QA_20261203.json` SHA`37ea481fa053c4e16c173637a615e475a3dfa1c2f98f75aa11168c9f029de8b3`、完整清单`evals/release-candidates/aqua-t6-public-asset-rights-cutline-20261203.json` SHA`bbdc9af849fa40a86cd4b54563ad49c28dcba9a926c5806d69c401a0fffe4777`。

### 2026-12-03 · T0接纳T6真实发布候选／登记公开素材权利差分

**2026-12-03 · T0接纳 T6 受保护 Preview 发布资格审计。** 原 Authority 和精确范围PASS；T6隔离重建固定`500e60f9…`与已签收的4项Owner源码SHA，62/62来源精确一致，完整五阶段build、TypeScript、disclosure PASS，生成1177个带SHA的静态文件；在Chrome390/1440原种红绿灯/长鳍红绿灯、两鱼黄灯/三鱼红灯六组PASS。实际静态扫描中孤立`research-field-review`接口=0，私有审核文件名=0，测试的5条私有长说明=0，81张无授权养护图=0；**全量私有来源ID重扫未完成，不能表述为全面无泄漏**。81张图：76待审、5已阻断、0正式批准；剩余1090 WebP及2 SVG等仍需权利判定。真实Vercel确认SSO部署保护开启；最新已查见的非生产READY版本于2026-11-30创建，新候选未发布，真实登录和云端读回、有效管理员403/200、真实已配置缸黄灯Modal、iPhone Safari未验。T6报告`evals/AQUA_T6_FAMILY_PREVIEW_SOURCE_SSO_RIGHTS_READINESS_QA_20261203.json` SHA `4b42788231506e96a53e229c5a4786abeb6b59305c7af4a88ad35707b35218b8`，完整清单`evals/release-candidates/aqua-t6-family-preview-readiness-manifest-20261203.json` SHA `360d6a7eba5ad072ed496960b4f98f835facff203958c6979759dd80dddd6f02`，已受控封存。**下一唯一T6`T6-PUBLIC_ASSET_RIGHTS_CUTLINE_01`仅对1,090张公开WebP、2个SVG及字体/第三方资产形成逐路径SHA的来源、使用权、可保留/需隔离差分，禁止直接删除、重画、复制、deploy或变更T1/T2科学数据。** T0确认可安全保留的明确范围后，才交T6生成最小受保护Preview候选，再安排SSO/角色/真实鱼缸云端保存与Safari。

### 2026-12-03 · T0接纳家庭用户全本地链／进入T6发布资格审计

**2026-12-03 · T0接纳家庭用户真实页面、混养、鱼缸本地闭环，转T6受保护Preview可发布资格验收。** T6/T5已定位并修正“红绿灯”搜索误匹配长鳍品系导致的审核值差异；Chrome390/1440真实图鉴原种`sp_0431`和长鳍`sp_0155`精确身份及各自独立已审核温度/pH/水体，手动切换正常，混养两鱼黄、三鱼红与3组配对正常；TS/disclosure/隔离五阶段build1177文件PASS，完整源码SHA仍须在T6最终候选合并。T4两项只读实测证据：Chrome390新建鱼缸→60×30×35尺寸（理论63L/实际估算54L）→保存刷新同一ID；“记录已有生物”按精确`sp_0431`一条并刷新保持；另设置淡水、25°C、实测pH6.5/GH6后刷新四项不丢失；未设置容量、水体类型时，在真实混养侧栏选择红绿灯＋熊猫鼠显示“资料不足·暂缓入缸”、“不能直接加入”，实际缸内记录仍0。实际T2函数黄灯未经确认`confirmation_required`，红灯确认也`blocked`。T4证据`evals/AQUA_T4_REAL_TANK_SAVE_REFRESH_REVIEWED_PAIR_QA_20261203.json`、`evals/AQUA_T4_WATER_PARAMS_AND_CAUTION_MODAL_LOCAL_BROWSER_QA_20261203.json`均独立SEALED_LOCAL；**本地Browser持久化不能当作有效账户云端存储**，真实已配置鱼缸的黄灯Modal确认和真实红灯按钮点击仍未验。**下一唯一T6`T6-FAMILY_PREVIEW_SOURCE_SSO_RIGHTS_READINESS_QA_01`仅新增`evals/AQUA_T6_FAMILY_PREVIEW_SOURCE_SSO_RIGHTS_READINESS_QA_20261203.json`和`evals/release-candidates/aqua-t6-family-preview-readiness-manifest-20261203.json`两份只读证据**：合并原固定HEAD与所有已受控源码精确SHA，核验构建、最终浏览器JS与旧API路由一致、真实物种ID/已审核字段、私有待审来源不被拷贝至public、权限/图片/第三方版权及受保护Preview/SSO测试门禁，按PASS/HOLD/NOT_TESTED列出是否实际具备发版资格；禁止因为代码测试PASS擅自发布、Git/DB变更或把未审资料当已审。随后T0才根据真实门禁组织受保护Preview和T5实体Safari、T4真实云端保存读回。Preview HOLD／Production BLOCKED。

### 2026-12-03 · T0接纳鱼缸本地保存+审核阻断／下一水质与黄灯实测

**2026-12-03 · T0正式接纳T4鱼缸实际本地闭环，下一步对接已审水质与入缸风险操作。** T4在Mac Chrome158的390px真实本地构建页面完成首次Welcome→新建`我的鱼缸1`→尺寸预设60×30×35cm（理论63L、估算水量54L）→保存→刷新后同一鱼缸ID、尺寸读回，再在“记录已有生物”精确检索`sp_0431 原种红绿灯`并登记1条，刷新后相同物种ID及数量；页面JS异常0，**仅本地浏览器localStorage持久化PASS**，并非云端正式保存或新鱼入缸许可。真实T2`reviewSpeciesAdditions/executeSpeciesAddition`对已养红绿灯与候选鱼模拟：红鼻剪刀/熊猫鼠黄灯需确认，未经确认`added=false`；宝莲灯/虎皮红灯`block`，确认后仍不可加入。现有`CompatibilityRiskCalculator`仅在黄灯点击后进入确认BottomSheet，`onAccept`才调用保存，静态契约可证，但真实浏览器操作及水温/pH界面输入**尚未执行**；云端SSO保存、真实设备Safari同样未验。T4证据`evals/AQUA_T4_REAL_TANK_SAVE_REFRESH_REVIEWED_PAIR_QA_20261203.json` SHA `eb5f4e50c5b266a2f20c611fe4b08ba19881d9aea9be821679e1ace2eeaf2ae4`。下一唯一T4`T4-WATER_PARAMS_CAUTION_MODAL_LOCAL_BROWSER_QA_01`，只可新增`evals/AQUA_T4_WATER_PARAMS_AND_CAUTION_MODAL_LOCAL_BROWSER_QA_20261203.json`一份只读QA，实测鱼缸水体类型/目标温度/pH/GH设置及本地刷新读回，黄灯明确确认与红灯无法新增的页面点击状态，原`sp_0431`身份不混淆；不能改T1/T2审核科学、Domain、鱼缸源码或生产库。T4封存后T0独立收敛T6受保护Preview或第一个具体工程阻断，再进行Safari。Preview HOLD／Production BLOCKED。

### 2026-12-03 · T0关闭图鉴误选／交接真实鱼缸闭环

**2026-12-03 · T0接纳图鉴精确品系身份修复，转向同一已审事实与真实鱼缸闭环。** T6已证此前Browser“红绿灯”21–25℃/pH5–7.5/≥40L实际是`sp_0155 长鳍红绿灯`，而Node 20–26℃/pH5–7/≥54L是`sp_0431 原种红绿灯`；并非同一物种数值被篡改。T5按精确Owner/SHA在`Encyclopedia.tsx`优先完整名称、学名和物种ID匹配，原模糊搜索/显式品系选择保留，实测Chrome158在390/1440四组图鉴搜索点击，原种`No.0431`与品系`No.0155`各得对应已审温度/pH/水体；手动切长鳍再切原种PASS。两鱼（红绿灯+熊猫鼠）谨慎、三鱼加宝莲灯不推荐及3组配对在390/1440 PASS，无自动入缸、JS异常及横向溢出；tsc、披露规范、干净HEAD+SHA隔离五阶段构建1177件PASS，主工作区dist未动。T5证据`evals/AQUA_T5_EXACT_GROUP_VARIANT_SEARCH_QA_20261203.json` SHA `9d43f26d458793480fbce4536a22f76aa46b22fb117e51924a661032f3284b3c`。**下一唯一T4`T4-REAL_TANK_SAVE_REFRESH_REVIEWED_PAIR_QA_01`精确仅新增`evals/AQUA_T4_REAL_TANK_SAVE_REFRESH_REVIEWED_PAIR_QA_20261203.json`一份只读QA**：沿现有Repository及页面真实检查创建鱼缸→设置水温/大小→添加备选鱼→只对审核条件给出四档→保存→刷新读回／错误恢复；先使用隔离本地真实Chrome与现有测试，后台缺失的步骤明确NOT_TESTED，不假造成功。不改科学规则/Reviewer/页面/生产库。T4封存后T0才给T6部署许可/SSO以及T5实体Safari独立门禁。Preview HOLD／Production BLOCKED。

### 2026-12-03 · T0图鉴原种/品系精确身份纠正

**2026-12-03 · T0接纳T6图鉴审核数值差异定位：真实原因是品系身份选错，不是已审资料变更。** 通过现有分组/字段代码执行：搜索“红绿灯”时`openSpeciesGroup`首先用模糊匹配，`group.variants`的第一项为`sp_0155 长鳍红绿灯`，其已审核温度21–25℃、pH5–7.5、最低水体≥40L；用户原意的精确名称原种`sp_0431 红绿灯`已审核温度20–26℃、pH5–7、最低水体≥54L。先前Browser和Node对照了**不同物种ID**，两套数值均有对应现存已审记录；不应改T1审核数据或T2混养判断。**已登记唯一T5`T5-EXACT_GROUP_VARIANT_SEARCH_01`，只可修改`src/pages/Encyclopedia.tsx`并新增`evals/AQUA_T5_EXACT_GROUP_VARIANT_SEARCH_QA_20261203.json`，保留`variantId`精确选择和模糊匹配兜底，但在搜索中优先精确中文/学名/物种ID后再模糊命中；验证原种和品系分别打开正确ID，确保卡片与详情/混养/鱼缸不跨物种关联。** T6报告`evals/AQUA_T6_REVIEWED_DISPLAY_RUNTIME_REVISION_QA_20261203.json` SHA `46458d1a722d450fffc89909763892c3d248d92bc6816c6e32246d16df7a381c`，已SEALED_LOCAL、预检PASS。浏览器实际DOM身份复核和 Safari/Preview/真实鱼缸保存独立待验；Preview HOLD/Production BLOCKED。

### 2026-12-03 · T0双详情路径真实验收/下一T6审核数值版本一致性

**2026-12-03 · T0正式接纳两个独立T5物种资料展示修复，恢复下一T6来源版本一致性审计。** ①`src/components/SpeciesDetailDialog.tsx`本轮从SHA `d3a4ea5c…`精确修复到`d9c00cdf…`，仅在原Owner/SHA/外部备份/受控单文件临时nouchg范围内执行且立即恢复OS`uchg`；适配水温pH仅用T2已审核范围、缺审核不报“符合”、删除0–99假匹配、加热/最小水体待审、用户首屏投喂摘要与合法`advanced_data`；披露规范PASS、tscPASS、真实Chrome390/1440两鱼黄/三鱼红回归PASS。②发现真实`/encyclopedia`还走另一条`src/pages/Encyclopedia.tsx`selectedGroup弹窗，T0另行登记T5并已按SHA从`9a2b5818…`精确修到`63efff9f…`；图鉴卡片的加热/耐常温标签改成“已核水温/待核验”，弹窗水温、pH、最小水体、成鱼体长只来自原T2/T1已审数据，未审不硬造22–28℃/pH6.5–7.5/30L/体长或默认投喂建议。**独立隔离五阶段build PASS，1177最终静态文件，主仓库dist未变；系统Chrome158真实390/1440图鉴琥珀灯和红绿灯4条搜索→点卡详情全PASS，混养两鱼黄+三鱼红/3组配对回归2/2 PASS，无JS错误/横向溢出；披露/tsc/60鱼1770对规则测试PASS。** 仍有新确认的版本一致性风险：固定HEAD+SHA的浏览器运行时将红绿灯已核值显示为21–25℃、pH5–7.5、最低水体≥40L，而在同一候选工作目录的Node只读`getCompatibilitySpeciesOverview`返回20–26℃、pH5–7、`buildBeginnerSpeciesSummary`返回≥54L；**尚未明确是运行期审核注册表、加载时序或候选快照读入链路**，不能误称当前审核数据与候选Browser一致。**下一唯一T6`T6-REVIEWED_DISPLAY_RUNTIME_REVISION_QA_01`只新增`evals/AQUA_T6_REVIEWED_DISPLAY_RUNTIME_REVISION_QA_20261203.json`，调查实际浏览器加载的审核字段版本与Node及UI数据来源，形成可复现第一差异和精确修复Owner/文件范围，不改科学审批或生产数据库，不部署。** 既有`test-ui-action-contract.ts`缺`species.open-compatibility`为第一修复之前已存在的独立失败，不替换新成果的真实PASS；Safari、受保护Preview SSO、管理员真实403/200及素材许可未验收。Preview HOLD／Production BLOCKED。证据`evals/AQUA_T0_ATLAS_REVIEWED_FIT_ACCEPT_T6_REVISION_DISPATCH_20261203.json`。

### 2026-12-03 · T0精确接纳受保护组件并修复图鉴真实旧入口

**2026-12-03 · T0接纳受保护详情组件修复，并登记图鉴真实入口的独立T5 P0。** T5已按源SHA+外部原字节备份、3次单文件暂时`nouchg`→WebCodex精确改动→立即`uchg`恢复，完成`src/components/SpeciesDetailDialog.tsx`已审核水温/pH局部适配防假绿、无0–99假匹配、加热/空间待审提示、公开投喂摘要及来源，并实测`node scripts/verify-disclosure-contract.mjs` PASS、`npm run lint` PASS、60家养鱼1770组规则和Chrome390/1440两鱼黄/三鱼红及3组配对PASS；证据`evals/AQUA_T5_SPECIES_DETAIL_REVIEWED_FIT_UCHG_CONTROLLED_QA_20261203.json` SHA `9dfb803de589e96d…`。但真实Chrome在`/encyclopedia`搜索琥珀灯→点击图鉴卡进入**另一条独立`src/pages/Encyclopedia.tsx`内部selectedGroup Dialog**，显示原始水温24–28℃、pH5.5–7、需配置加热棒、≥32L及硬编码默认22–28℃/pH6.5–7.5/30L；并非刚修好的组件，属于额外已确认P0，不能虚报用户全入口关闭。**下一唯一T5`T5-ENCYCLOPEDIA_LIVE_ATLAS_REVIEWED_FIT_01`仅允许修改`src/pages/Encyclopedia.tsx`及新建`evals/AQUA_T5_ENCYCLOPEDIA_LIVE_ATLAS_REVIEWED_FIT_QA_20261203.json`**；该页归属T5、当前SHA `9a2b5818b30922ff4b3f0593b077d72a55ad974b352b806d9bbc3eba776dc064`、无`uchg`。沿用T2已审核`getCompatibilitySpeciesOverview`、T1`buildBeginnerSpeciesSummary`或现有真正已审字段，使图鉴卡/弹窗温度pH水体/加热/体型仅在已审核时显示肯定结论，未审核显示待核验；不得对科学字段、Domain、PairRule或数据库另行审批，旧 raw 可作为明确标注的参考而不得成为入缸许可。测试：旧琥珀灯图鉴浏览器入口不再展示未核实数值为事实，红绿灯已审核值仍有显示，`verify-disclosure`、tsc及Chrome390/1440两鱼/三鱼回归必须PASS；旧UI Action ID脚本在首阶段原始备份中已缺同一标识，另行处理但不据此误称所有旧测试PASS。独立Safari/Preview SSO/素材授权仍HOLD。

### 2026-12-03 · T0单文件受保护详情修复窗口

**2026-12-03 · T0正式接纳T5物种详情未审水质误导审计并登记单文件受控修复。** 已核对`src/components/SpeciesDetailDialog.tsx`归T5，HEAD `500e60f9…`，原Worktree SHA256 `d3a4ea5c38b863fabb2f140c0b15b8602d0e63ae9bac4d5bdef49d1482e96dd3`，当前 OS`uchg`、所有者UID501、Git Dirty(M)；60种家庭鱼中7种温度、9种pH仍有未审原值，当前适配卡仍直接用`fish.waterTemperature/phLevel`给局部`ok`，另有缺值0–99温度假匹配、原值加热建议、未审水体模糊提示与`verify-disclosure-contract`现存FAIL。**下一唯一T5`T5-SPECIES_DETAIL_REVIEWED_FIT_UCHG_CONTROLLED_FIX_01`仅允许精确修改`src/components/SpeciesDetailDialog.tsx`并新建`evals/AQUA_T5_SPECIES_DETAIL_REVIEWED_FIT_UCHG_CONTROLLED_QA_20261203.json`。** 编辑前必须重新跑Authority scope、确认原SHA+uchg、在仓库外私有目录备份原字节SHA；仅对该精确文件临时`chflags nouchg`，经WebCodex read_revision编辑后立即恢复`chflags uchg`，验证新SHA及原锁和其余文件均不变。任何SHA变动/重锁失败立即BLOCK并安全恢复；不得执行全目录解锁、重置旧Dirty、并行写入。只把已审T2`getCompatibilitySpeciesOverview(fish).reviewedRanges`用于水温/pH局部适配，缺审显示待核验；不得把未核实数值升级为绿灯。消除0–99假匹配、未审加热肯定建议和未核鱼缸容量肯定文案，增加高级折叠合法`data-disclosure-purpose=advanced_data`；**最终真实入缸判定仍沿用既有`evaluateTankCompatibility`不改Domain、Reviewer、Field Authority或PairRule。** 之后依次执行`node scripts/verify-disclosure-contract.mjs`、`npm run lint`、真实60鱼核对及Chrome1440/390两鱼/三鱼网页回归；实体Safari和受保护Preview单列NOT TESTED，Preview HOLD／Production BLOCKED。来源`evals/AQUA_T5_SPECIES_DETAIL_UCHG_FALLBACK_READONLY_QA_20261203.json`。

### 2026-12-03 · T0验收API版本一致性与Chrome真实用户体验

**2026-12-03 · T0阶段性验收：已关闭旧HEAD前后端可选科研Inbox版本冲突，并完成第一轮真实Chrome家庭用户体验。** T2精确改`src/services/admin/compatibility-admin.service.ts`将未批准Inbox请求隔离为本地待审拒绝；真实运行fetch0，原95审核批次接口保留、TypeScript PASS。T6以固定Git HEAD+62审计SHA和T5/T2两条已审SHA覆盖仓库外完成五阶段构建PASS，1177静态文件全SHA验证PASS，已知17来源ID/71内部说明/Care未准图0泄漏，**浏览器JS中research-field-review孤儿请求=0**，HEAD后端没有对应路由但契约一致。T5在Mac真实Chrome158浏览器的1440px桌面和390px移动视口逐页打开图鉴、混养、鱼缸引导和管理员页，页面JS异常0、两种视口无横向溢出；实际点击**红绿灯+熊猫鼠**得到谨慎混养、不能直接入缸，继续加**宝莲灯**得到不推荐，显示3组配对；管理员待审Inbox显示“待审任务尚未可读取；不代表已经批准。”。真实API权限、鱼缸保存刷新、实体iPhone Safari及受保护Vercel Preview均**NOT TESTED**，不得将Chrome390等同物理Safari。T5报告`evals/AQUA_T5_REAL_BROWSER_UX_AFTER_ROUTE_ALIGN_20261203.json` SHA `3894bfecd5b8aa00…`，独立T6报告及1177文件清单也已封存；本轮隔离临时目录精确清理，释放约311MiB，未碰仓库dist。**下一唯一T5`T5-SPECIES_DETAIL_UCHG_FALLBACK_READONLY_QA_01`仅新增`evals/AQUA_T5_SPECIES_DETAIL_UCHG_FALLBACK_READONLY_QA_20261203.json`一份只读报告**：核实`src/components/SpeciesDetailDialog.tsx` OS `uchg`、现存硬编码未审核养护默认值、真实用户会看到的页面位置和所需Owner解除流程；不得修改或取消不可变标记，不能硬编码新的科学值。该报告后由T0另行安排获准的精确源码修复，T6独立完成权利及保护Preview后再做实际Safari。**结论：API局部版本冲突LOCAL CLOSED、Chrome用户体验LOCAL PASS，Preview HOLD／Production BLOCKED。** 证据`evals/AQUA_T0_API_ALIGN_AND_REAL_CHROME_ACCEPT_20261203.json`。

### 2026-12-03 · T0确认API物理路由闭包PASS／派工T5真实浏览器

**2026-12-03 · T0验收T2/T6已关闭可选科研Inbox前后端版本不一致。** T2客户端从主动请求旧HEAD后端不存在路由改为本地明确待审不可用，运行时fetch0、`tsc --noEmit`PASS；T6从精确Git HEAD `500e60f9…` + 原62项和两份已审核变更SHA隔离完整五阶段构建PASS，最终1177文件全SHA/私有17个来源ID、71条内部说明、未获批准Care图0泄漏；物理浏览器JS中失配的`research-field-review`请求**0处**，旧后端包亦不包含该可选路由，原`field-review-batch-95`仍保留。**该特定API版本契约已在隔离构建LOCAL PASS**，不等于Vercel Preview或Production已部署。T6证据`evals/AQUA_T6_RESEARCH_INBOX_ROUTE_ALIGNED_ARTIFACT_QA_20261203.json`、全量物理SHA清单`evals/release-candidates/aqua-t6-research-inbox-route-aligned-artifact-20261203.json`。下一唯一`T5-REAL_BROWSER_UX_AFTER_ROUTE_ALIGN_01`，Owner T5，仅新增`evals/AQUA_T5_REAL_BROWSER_UX_AFTER_ROUTE_ALIGN_20261203.json`一份网页验收报告：使用仓库外已验收静态快照和Mac现成Google Chrome执行真实桌面1440、移动390视口，检查首页、图鉴、混养两鱼／三鱼，管理员研究Inbox待审提示及HTTP行为；不修改任何源码或科学数据，不触碰`uchg`详情，不能把桌面Chrome模拟移动视口当实体Safari；如Playwright未安装匹配浏览器可使用系统Chrome，无法测试的步骤必须标为NOT_TESTED。测试结束清理**仅本轮精确隔离临时目录**，不可清理其他项目或工作树。后续若有合法实体iPhone Safari/受保护SSO再独立复测；素材使用权和管理员真实403/200仍HOLD，Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_API_ALIGN_ACCEPT_T5_REAL_BROWSER_ASSIGN_20261203.json`。

### 2026-12-03 · T0验收T2客户端隔离／T6物理路由闭包核验

**2026-12-03 · T0正式接纳T2可选后台研究Inbox客户端隔离修复。** `src/services/admin/compatibility-admin.service.ts`经T2原Owner精确修改，把尚未获批的`getFieldReviewInbox()`从请求HEAD后端不存在的`/admin/compatibility/research-field-review`替换为本地`Promise.reject('RESEARCH_REVIEW_INBOX_NOT_RELEASED')`；实际运行截获fetch次数0，原95项审核API `field-review-batch-95`保留，全项目`npm run lint`（tsc --noEmit）PASS，原管理员页面沿用“待审任务尚未可读取；不代表已经批准。”不伪造审核通过。T2源SHA `8f94dd2fd5c8d643…`，原后端HEAD路由保持不动，私有科研队列与科学/版权审批不变。**下一唯一`T6-RESEARCH_INBOX_ROUTE_ALIGNED_ARTIFACT_QA_01`，Owner T6，仅新建`evals/AQUA_T6_RESEARCH_INBOX_ROUTE_ALIGNED_ARTIFACT_QA_20261203.json`与`evals/release-candidates/aqua-t6-research-inbox-route-aligned-artifact-20261203.json`**：在空间阈值≥2GiB情况下用干净HEAD + 原62源SHA + T2新精确客户端SHA（及此前两项只用于诊断的API依赖）创建仓库外隔离构建，实测最终物理前端JS不再含孤儿路由、后端仍不含可选旧路由，原95批次入口可见，扫描私有17个ID/71长说明/Care未准素材0泄漏，并保留所有物理文件SHA。不拷贝私有待审队列到公开dist，不发布线上，构建失败如实记录。完成后才登记T5真实浏览器/实体Safari体验任务；图片第三方许可与有效管理员403/200仍独立HOLD。Preview HOLD／Production BLOCKED。证据`evals/AQUA_T0_T2_CLIENT_FIX_ACCEPT_T6_ARTIFACT_QA_REGISTER_20261203.json`。

### 2026-12-03 · T0 接口版本契约核验与可选Inbox隔离决策

**2026-12-03 · T0接纳T2前后端源契约审计并登记精确修复。** 根因已由6份HEAD/工作区SHA核实：当前管理员前端`src/services/admin/compatibility-admin.service.ts`新增`getFieldReviewInbox()`主动请求`/admin/compatibility/research-field-review`，但HEAD后端`apps/api/src/routes/admin-compatibility.ts`没有该接口。当前后端新增路由依赖HEAD外未跟踪模块及一条**没有记录级使用权批准**的私有科研队列，其在HEAD里还是0条旧版本。该队列只用于可选后台研究审核，不参与普通用户混养Domain。本轮选择**明确且可逆的前端隔离修复**：下一唯一T2`T2-ADMIN_RESEARCH_INBOX_CLIENT_QUARANTINE_01`只能修改`src/services/admin/compatibility-admin.service.ts`并新建`evals/AQUA_T2_ADMIN_RESEARCH_INBOX_CLIENT_QUARANTINE_QA_20261203.json`，把`getFieldReviewInbox()`暂时改为本地拒绝且不发出任何不存在的HTTP请求，沿用管理员页已有`待审任务尚未可读取；不代表已经批准。`提示；必须证明不影响95条已有审核批次、其他管理员服务、科学判断或入缸许可。该服务端可选队列后续只有在T1记录级权利和T2/T6私有部署完整验收时才恢复请求。T2封存后T6必须用干净HEAD+精确SHA候选做真实JS物理扫描与服务端路由匹配验收，不能只看TypeScript或静态源码；之后再进入T5真实UI/Safari验收。全程不得拷贝待审原JSON进public/dist、不发布或写生产。现阶段Preview HOLD、Production BLOCKED，实体Safari、有效403/200、其它素材权利仍独立待验。

### 2026-12-03 · T0三优先级执行收敛／下一独立发布路由契约核验

**2026-12-03 · T0按用户确定的T6→T5→T2/T1三项优先级完成真实执行与交接。** (1) **T6**以Git HEAD `500e60f9…`、62项精确SHA审计文件及2项明确诊断后端依赖执行仓库外完整五阶段`npm run build` PASS，最终1177物理文件SHA/17个私有来源ID/71条内部说明/未批准Care图零命中；但前端服务实际调用`research-field-review`，HEAD后端bundle没有该路由，因此**正式SOURCE CLOSURE FAIL**、仅LOCAL构建与隐私PASS，未升级发布白名单。(2) **T5**已修改未受保护的`src/components/CompatibilityRiskCalculator.tsx`，黄灯可区分目录性情、科学待审与具体条件风险，8组实际TSX分类回归和全量`tsc --noEmit` PASS；四档状态、科学规则、入缸权限不变，`src/components/SpeciesDetailDialog.tsx`仍有OS `uchg`标记不能擅自解锁，实体Safari仍待验收。(3) **T2/T1**实际复算60种家养鱼1770组：绿灯初筛358（201无缺口、157行为待审），黄灯857、红灯555、资料不足0；T1复用已有资料对前24个社区鱼初筛候选及pH/GH边缘两组核对，**已批准的直接正向PairRule=0**，不为凑绿灯降低科学标准或把初筛绿灯等同真实鱼缸入缸许可。T2证据`evals/AQUA_T2_FOCUS60_PRELIM_GREEN_AND_PROOF_GAP_20261203.json`，T1证据`evals/AQUA_T1_FOCUS60_EXISTING_DIRECT_SOURCE_QA_20261203.json`。下一唯一T2`T2-ADMIN_RESEARCH_ROUTE_SOURCE_CONTRACT_QA_01`只新增`evals/AQUA_T2_ADMIN_RESEARCH_ROUTE_SOURCE_CONTRACT_QA_20261203.json`一份源契约证据，对HEAD/当前后台科研审核路由SHA与前端API调用差异进行读-only鉴权/依赖边界评估，明确可选隔离或受控接纳路径；不得直接改源码、复制未经审核私有队列或发布。T1后续继续按原Reviewer→Field Authority审现有合格直配来源，不重开逐篇野外论文工作。完整发布、真实管理员403/200、Safari和素材版权依旧未验收，Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_THREE_PRIORITY_DELIVERY_AND_NEXT_API_ROUTE_QA_20261203.json`。

### 2026-12-03 · T0接纳201个完整初筛绿灯候选／派工T1直接配对来源核对

**2026-12-03 · T0接纳T2家庭60鱼真实可审核初筛绿灯候选并派工T1原来源核对。** T2真实读取现有已审资料重算60种1770组合：初筛`compatible=358`、`caution=857`、`not_recommended=555`、`insufficient_data=0`；358个初筛绿中201无`missingData`、157仍包含`behavior_evidence_unreviewed`，现有独立审核`verdict=compatible`的正向直接PairRule仍为0。已将201个基础初筛候选、157个待审行为候选、前24个家庭社区鱼组合及两组pH/GH边界样例保存到`evals/AQUA_T2_FOCUS60_PRELIM_GREEN_AND_PROOF_GAP_20261203.json`（SHA `d3d7c1d3235a07b3…`）；严禁把物种初筛绿等同真实鱼缸入缸许可。**下一唯一写入T1`T1-FOCUS60_EXISTING_DIRECT_SOURCE_QA_01`只新增`evals/AQUA_T1_FOCUS60_EXISTING_DIRECT_SOURCE_QA_20261203.json`一份来源证据QA**：只核对前24个社区鱼候选和2组用户关心的水质边界组合在现有`compatibilityEvidence`／Reviewer记录中是否有**精确物种、许可明确、独立已审**的直接配对证据。缺证不得杜撰来源、强推绿灯或再逐篇挖野外论文；T2后续才可在有真实批准的PairRule时受控恢复真实入缸许可。T5黄灯分层已本地PASS，但物种详情`uchg`、Safari未闭；T6前后端科研审核路由失配仍为正式发布阻断，图片版权与真实管理员403/200未验收。Preview HOLD／Production BLOCKED。证据`evals/AQUA_T0_T2_GREEN_ACCEPT_T1_SOURCE_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳T5黄灯分层／启动60种家庭鱼可审核绿灯候选

**2026-12-03 · T0正式接纳T5黄灯文案分层，并恢复T2/T1家庭高频组合可用性主线。** T5精确修改`src/components/CompatibilityRiskCalculator.tsx` SHA `375b8bf2ed84431c…`，按既有warning code将目录性情提醒／独立科学证据待审核／具体条件风险分层，8项真实分类回归、`npm run lint`(`tsc --noEmit`)通过，没有更改四档、PairRule或入缸权限，Safari仍NOT TESTED。T2原有只读真实测试`scripts/test-aqua-m2-focus60-green-evidence-clarity-20261202.ts`最新运行PASS：60种、1770对，`compatible=358`、`caution=857`、`not_recommended=555`、`insufficient_data=0`；其中201对基础筛选绿灯且无待补信息，157对虽显示物种初筛绿灯但行为证据仍未审；**真正已审核的正向直接PairRule=0**，即使初筛无冲突也不构成真实鱼缸入缸许可。宝莲灯+熊猫鼠pH边缘仍黄、红绿灯+红鼻剪刀GH边缘仍黄，不能因用户想绿灯而改阈值。**唯一下一T2`T2-FOCUS60_REVIEWED_PRELIM_GREEN_QA_01`只新增`evals/AQUA_T2_FOCUS60_PRELIM_GREEN_AND_PROOF_GAP_20261203.json`一份只读候选QA**：对已审家庭资料重算1770对并记录201个基础筛选候选、157个行为待审、具体样例、来源证据缺口及真实入缸门禁，绝不修改科学规则/审批字段、创建正向PairRule或把初筛绿灯冒充可入缸。T2封存后才另行登记T1核对现有合格直配证据，不新增论文挖掘；T5物种详情文件`uchg`仍锁定、真机Safari待测；T6前后端科研审核路由闭包FAIL，Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_T5_ACCEPT_T2_GREEN_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳真实完整构建／派工T5修复黄灯解释

**2026-12-03 · T0接纳T6的真实隔离构建与静态隐私QA，明确SOURCE CLOSURE FAIL并转回家庭用户体验。** T6从固定HEAD `500e60f9…` + 62份SHA锁定审计源码 + 两项精确诊断服务器依赖的仓库外快照完成`npm run build`五阶段PASS；产物1177文件全SHA扫描PASS，17个私有来源ID、71条内部审核说明和未批准Care图全部0命中，主工作区dist未变。**发现前后端候选不一致**：前端实际`assets/compatibility-admin.service-d7BDQC0n.js`含`research-field-review`调用，服务端bundle不含该路由；正式HEAD`apps/api/src/routes/admin-compatibility.ts` SHA `65c0e8bc5a70…`，当前T2路由SHA `3cb200df893a…`未进入62清单。不能因为build PASS就宣布SOURCE CLOSURE PASS、不能自动叠加未批准的API文件或原科研队列。T6证据`evals/AQUA_T6_CLEAN_RELEASE_SOURCE_CLOSURE_ISOLATED_QA_20261203.json` SHA `b6a0bef8acb7e48a…`。**下一唯一写入T5`T5-CAUTION_EVIDENCE_VS_RISK_UI_01`，精确仅修改未锁定的`src/components/CompatibilityRiskCalculator.tsx`及新建`evals/AQUA_T5_CAUTION_EVIDENCE_VS_RISK_UI_QA_20261203.json`**：用现有已审warning rule代码区分通用目录性情提醒、科学证据待审核、具体条件风险，仅优化黄灯与两鱼/三鱼结果的阅读表达；严禁改变四档状态、科学规则、PairRule、资料审核或误宣称已安全入缸。另`src/components/SpeciesDetailDialog.tsx`目前存在Mac `uchg`不可变标记，此窗口不可改，不得擅自解除，硬编码默认养护值另列T5独立待办。T2/T1高频组合可靠绿灯在T5验收封存后单独分配窗口；不得为追求绿灯放松审核。真实管理员403/200、实体Safari、其它素材版权及Host原子锁未验收；Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_T6_BUILD_ACCEPT_T5_CAUTION_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳可选后台隔离安全QA／登记干净发布源码闭包

**2026-12-03 · T0 接纳T1文章许可证证据、T6可选后台审核安全隔离证据，并转入真正的发布源码闭包QA。** 两篇原论文的CC BY 4.0已从机构/出版社核实，但Aqua原导入行2/2仍`rightsVerified=false`、`authorizedUse=unverified`，独立科学Reviewer0批准，不能用来生成家庭最小群游数或混养绿灯。T6本轮实测：在服务器读取路径不可用时匿名访问`/api/v1/admin/compatibility/research-field-review`返回401且不泄漏待审数据，旧HEAD空队列/资源缺失直接fail closed；管理员失败处理代码使用`ApiError(503, 'DEPENDENCY_UNAVAILABLE')`；**这只是静态代码确认，真实合法管理员HTTP503尚未验收**。后台私有队列属于可隔离的可选审核能力，不自动成为家庭混养M1→M2主功能的统一上线许可；**但完整服务端源码闭包和其他独立发布门禁仍未通过**。下一唯一T6`T6-CLEAN_RELEASE_SOURCE_CLOSURE_ISOLATED_QA-01`只允许生成`evals/AQUA_T6_CLEAN_RELEASE_SOURCE_CLOSURE_ISOLATED_QA_20261203.json`、`evals/release-candidates/aqua-t6-clean-source-closure-isolated-qa-20261203.json`两份源闭包和隔离构建证据，在空间安全门槛满足时采用干净Git HEAD+已核验审计源码+精确T2私有模块（不叠加未签核的1条私有队列数据），形成完整构建/源码导入/物理HTML-JS-CSS-public静态与API包的正反验收；遇到任何未登记依赖必须保持FAIL，禁止任意补文件充作发布白名单。后台可选入口不应向公共静态目录复制原始队列/95条批次，真实管理员403/200、Safari、素材版权等后续独立窗口验收。无Git/DB/Preview/Production写入，Host硬互斥尚未证明。证据`evals/AQUA_T0_OPTIONAL_INBOX_QA_ACCEPT_SOURCE_CLOSURE_DISPATCH_20261203.json`，Preview HOLD／Production BLOCKED。

### 2026-12-03 · T0接纳文章许可证并隔离可选后台待审能力

**2026-12-03 · T0独立接纳T1两项文章级CC BY4来源权利证据，按原权限继续隔离导入记录和科研审批。** IOP Gong2025与MDPI Smith2023两篇文章的CC BY 4.0得到大学机构页/出版社页及许可链接佐证；原`evaluation/product/aqua-m2-sp0458-live-source-intake-20261127.json`两条导入记录`rightsVerified=false`、`authorizedUse=unverified`、`scope_hold`，未取得原数据行版权签核，独立科学Reviewer也未批准，家庭最低群游数保持null，未新增PairRule。T1报告`evals/AQUA_T1_PRIVATE_QUEUE_SOURCE_RIGHTS_QA_20261203.json` SHA `01d59ef7450ccae668f820f6cef3a8e075bd0e9ccd22d6fb35330dbaae93f862`核对PASS。**为避免一条待审玻璃猫鱼后台任务继续不必要地阻塞家庭用户主线，T0将私有待审队列定义为可隔离的可选后台能力：未通过记录级使用权和云端私有资源验收前，禁止打包原队列至公开dist或借此自动批准字段；现有管理员路径源代码在缺队列时抛`ApiError(503,'DEPENDENCY_UNAVAILABLE')`，但该状态仍需独立部署行为验证。** 下一唯一T6`T6-OPTIONAL_ADMIN_INBOX_FAIL_CLOSED_RELEASE_QA-01`只允许新增`evals/AQUA_T6_OPTIONAL_ADMIN_INBOX_FAIL_CLOSED_RELEASE_QA_20261203.json`和`evals/release-candidates/aqua-t6-optional-admin-inbox-release-exclusion-20261203.json`两份源闭包与缺失队列隔离QA证据，严格证明固定HEAD/候选服务端API构建依赖、只影响后台可选路由、不泄漏public资产；可进行低磁盘内存静态测试，不更改任何原源码/队列、Git/数据库或线上Preview/Production。真实403/200、完整发布候选及Safari/图片SVG其他许可仍单独验收。Preview HOLD、Production BLOCKED。证据`evals/AQUA_T0_T1_RIGHTS_ACCEPT_AND_ADMIN_INBOX_OPTIONAL_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳T2/T6私有队列测试并派工T1权利差分

**2026-12-03 · T0正式接纳私有审核队列的T1/T2/T6分工与两项独立技术验收。** T1是`evaluation/product/compatibility-research-review-queue.v1.json`的**唯一写入Owner**（精确1正、6跨角色拒绝、5相邻路径拒绝和2混合批次拒绝PASS），T2仅可经后台安全投影读取，T6只负责受控服务器打包，不得批准科学/使用权。T2实测当前1条`pending`、HEAD旧0条/文件缺失均安全拒绝、12类内部科研字段不透出；T6真实esbuild `write:false`编译406个源码输入，路由与只读投影代码进入Node后端bundle，但**私有JSON未进入静态bundle输入**；当前Vercel函数配置无明确`includeFiles`，真实云函数是否包含SHA精确队列**NOT TESTED**，不能把源码构建PASS等同于可部署。原队列两项来源未取得可再分发许可证及独立科学签核，**绝不复制到public/dist**；已知公网静态隐私负例维持LOCAL PASS，Preview HOLD、Production BLOCKED。下一唯一`T1-PRIVATE_QUEUE_SOURCE_RIGHTS_QA-01`只准T1新增`evals/AQUA_T1_PRIVATE_QUEUE_SOURCE_RIGHTS_QA_20261203.json`一份权利差分证据，只核对两来源许可证/署名/允许范围及私有后端用途，不自动批准、导入或上线。后续再交T6合法私有serverless资源读回及真实非管理员403/管理员200、T5 Safari等独立验收。Host硬互斥未证明。证据`evals/AQUA_T0_PRIVATE_QUEUE_RUNTIME_ACCEPTANCE_AND_RIGHTS_NEXT_20261203.json`。

### 2026-12-03 · T0接纳T2后台私有队列读回／派工T6部署打包核验

**2026-12-03 · T0独立接纳T2后端真实读取边界QA。** T1私有队列Owner已在治理精确路径中固化；T2真实读取测试证据`evals/AQUA_T2_PRIVATE_REVIEW_QUEUE_SERVER_READ_QA_20261203.json`PASS：工作区1条待审返回pending-only，HEAD 0条抛`RESEARCH_REVIEW_MANIFEST_UNSAFE`，资源缺失安全拒绝；两种后端工作目录读回PASS；原来源SHA不变，12类内部元数据不入投影，未产生科学/版权批准。**下一唯一T6`T6-PRIVATE_REVIEW_QUEUE_PACKAGING_PROOF_QA-01`，项目内仅可新增`evals/AQUA_T6_PRIVATE_REVIEW_QUEUE_PACKAGING_PROOF_QA_20261203.json`和`evals/release-candidates/aqua-t6-private-review-queue-packaging-proof-20261203.json`两份证据。** 通过只读现有Vercel配置和实际API捆绑文件、esbuild可用的内存模式追踪源码引用，核对原队列是否需要私有运行时读取、是否有公开dist复制风险及HEAD与当前SHA差异；不创建/部署真实私有资料包，不修改构建源、Vercel配置、原科研数据或Git，不联网、不运行大型构建。**如无法实际验证云端Vercel资源包含，必须NOT_TESTED/FAIL，不能声称发布PASS。** T1来源再分发/科学许可仍PENDING，管理员403/200和实体Safari仍未验收。Preview HOLD、Production BLOCKED，Host硬锁未证明。证据`evals/AQUA_T0_T2_RUNTIME_READ_ACCEPT_T6_PACKAGING_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳私有队列Owner校验／T2后端读回验收登记

**2026-12-03 · T0独立接纳T6精确T1私有队列Owner校验：** 原`evaluation/product/compatibility-research-review-queue.v1.json`仅T1可改，T2只读白名单投影，T6仅负责私有打包。T6已获精确Owner1项正例+6项跨角色负例+5邻近路径负例+2混合负例PASS；来源权利/科学审批均未批准。**唯一下一T2验收任务`T2-PRIVATE_REVIEW_QUEUE_SERVER_READ_QA-01`，精确只新建`scripts/test-aqua-m2-private-review-queue-runtime-read.ts`和`evals/AQUA_T2_PRIVATE_REVIEW_QUEUE_SERVER_READ_QA_20261203.json`。** 用真实本地SHA的HEAD 0条旧队列、工作区1条待审队列、缺失文件和来源篡改输入进行服务端实际投影行为测试，核对返回始终为待审、无自动写Field Authority/PairRules；后台路由静态鉴权边界独立核对，不将静态check冒充真实403/200。禁止修改原队列、服务端源文件、Vercel、构建产物、Git/数据库/Preview/Production。测试完成后T0单独接纳，再给T6独立私有部署打包验收窗口，尤其确认公共dist中未包含原始科研队列。后续T1许可独立审批，iPhone Safari及真实403/200仍HOLD。证据`evals/AQUA_T0_PRIVATE_QUEUE_T2_RUNTIME_DISPATCH_20261203.json`。

### 2026-12-03 · T0核定私有审核队列Owner和使用权

**2026-12-03 · T0正式接纳T6运行时输入差分QA，核定唯一队列文件Owner与权利/部署边界。** `evaluation/product/compatibility-research-review-queue.v1.json` 为**T1科学来源与审核候选资产**（T1唯一业务Owner）；T2仅可经已鉴权的服务端read-only `apps/api/src/compatibility-field-review-inbox.ts`消费白名单投影；T6只负责构建及私有部署打包、绝不批准科学或版权。工作区队列SHA `4d7378294dbf6706…`有1条待审（来源2个，许可证字段缺失），Git HEAD SHA `2c626aaed0c753de…`有0条；HEAD队列投影实际返回`RESEARCH_REVIEW_MANIFEST_UNSAFE`，说明正式发布运行时文件既未接纳SHA也未证明包含。队列中`promotionAllowed=false`、`writesAuthority=false`、`rawSourceTextCommitted=false`，来源与独立科学/权利审批仍PENDING。**不允许把原队列或95行Reviewer原始文件复制进公开dist**，也不因本次登记自动取得后台运行时再分发许可。下一唯一T6`T6-PRIVATE_REVIEW_QUEUE_EXACT_OWNER_MAP-01`精确只修改`scripts/aqua-authority-preflight.mjs`、`scripts/test-documentation-authority.mjs`及新增`evals/AQUA_T6_PRIVATE_QUEUE_EXACT_OWNER_MAP_QA_20261203.json`，对`evaluation/product/compatibility-research-review-queue.v1.json`设T1唯一写入Owner与跨Role/相邻路径负例；不修改原队列、不build或部署。后续依次登记T2服务端HEAD/工作区/缺失manifest与权限行为验收、T6仅用私有隔离候选核验部署资源打包（不包含公开dist），T1许可签核另行独立完成。真实管理员403/200、Safari、素材许可及Host硬锁仍未通过；Preview HOLD／Production BLOCKED。证据`evals/AQUA_T0_PRIVATE_QUEUE_OWNER_RIGHTS_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳T2只读安全QA／发现发布运行时队列旧版

**2026-12-03 · T0独立验收T2服务端待审队列只读投影为本地PASS，并发现HEAD数据版本差异。** T2新增精确测试`scripts/test-aqua-m2-admin-review-inbox-readonly.ts`（SHA `41e6569d3a1e52f7…`）实际运行：1正向／28篡改拒绝／额外私有字段剔除／缺失队列拒绝全部PASS；原API模块SHA `368128a23478d1…`及原队列SHA `4d7378294dbf6706…`未变。**仍非发布许可**：固定HEAD里`evaluation/product/compatibility-research-review-queue.v1.json` SHA `2c626aaed0c753de…`只有0项，而当前受审文件SHA `4d7378294dbf6706…`有1项；直接把HEAD版送入原投影会得到`RESEARCH_REVIEW_MANIFEST_UNSAFE`，当前文件则正常返回1条待审信息。并且Vercel配置没有声明`includeFiles`，服务器文件最终能否随部署完整提供仍NOT VERIFIED。T0不自动把待审研究记录加入公共dist，不批准来源/科学字段。下一唯一T6`T6-ADMIN_INBOX_RUNTIME_INPUT_CLOSURE_QA-01`仅允许写`evals/AQUA_T6_ADMIN_INBOX_RUNTIME_INPUT_CLOSURE_QA_20261203.json`和`evals/release-candidates/aqua-t6-admin-inbox-runtime-inputs-20261203.json`两份发布依赖审计，精确核对原HEAD/候选/后台数据依赖与公开资源隔离，给出明确PASS/FAIL/NOT TESTED及缺口，不构建或改业务源码；之后由T0根据结果安排T2/T1的准确修复与T6接纳。原静态1177隐私负例PASS，本地401 PASS；真实403／200、实体Safari、其它图片SVG和依赖许可仍HOLD。Preview HOLD / Production BLOCKED，Host硬锁未实现。证据`evals/AQUA_T0_T2_ACCEPTANCE_RUNTIME_CLOSURE_DISPATCH_20261203.json`。

### 2026-12-03 · T0接纳T6归属修复／登记T2审核队列只读验收

**2026-12-03 · T0独立接纳T6精确Owner映射并登记T2只读服务端模块验收窗口。** `apps/api/src/compatibility-field-review-inbox.ts`已由T6精确授权给T2，原文件SHA `368128a23478d1037071a281cebc5b08a0e06fd7a5059362b2408d629a802756`，仍为HEAD外未跟踪成果，未批准发布。T6治理两源码SHA与Owner正反测试全部PASS：T2唯一正例、其他六角色拒绝、五邻近路径拒绝和双混合批次拒绝。原任务队列`evaluation/product/compatibility-research-review-queue.v1.json` SHA `4d7378294dbf67069347a81879f72e113ab00cc1167abb7a2fa0b673795b35be`，只含1条glass catfish待审资料，`promotionAllowed=false`、`writesAuthority=false`、`rawSourceTextCommitted=false`。**下一唯一T2写入任务`T2-ADMIN_INBOX_READONLY_SOURCE_QA-01`，仅创建`scripts/test-aqua-m2-admin-review-inbox-readonly.ts`和`evals/AQUA_T2_ADMIN_INBOX_READONLY_SOURCE_QA_20261203.json`两份QA文件，不修改业务源文件或原审核队列。** 验证正向返回白名单字段、始终待审及不可批准，篡改来源SHA/权利状态/科学状态/任务身份/数量和附加私有字段的负例，读取失败保护；另核对路由已由`requireAuth`+ `requireAdmin`包裹，但不把源码检查冒充真实角色403/200。不得调用任何付费模型、外部来源、数据库或大型构建；T1科学签核独立保持PENDING。完成后需交回T0独立接纳，再分别安排T6重新收敛发布源码、T5 Safari和权利来源签核。Mac磁盘波动大，仍禁止大型构建。Preview HOLD，Production BLOCKED，Host硬互斥未验证。证据`evals/AQUA_T0_T2_INBOX_SOURCE_QA_REGISTRATION_20261203.json`。

### 2026-12-03 · T0接纳物理dist隐私QA／补服务端模块Owner

**2026-12-03 · T0审查T6物理dist QA并核定API缺失模块归属：** T6实际隔离最终dist共1177文件，17个Reviewer私有draft来源ID、71条内部说明及81张未批准Care图0泄漏；本地401 PASS，真实403/200、Safari、public/SVG及第三方许可仍未验收。原62审计源码+2服务端私有文件下完整npm build FAIL，首个缺失依赖为`apps/api/src/compatibility-field-review-inbox.ts`，SHA-256 `368128a23478d1037071a281cebc5b08a0e06fd7a5059362b2408d629a802756`，正式工作区未跟踪且HEAD无此文件。仅在隔离诊断包额外补该文件时完整build和tsc PASS；不等于发布批准。该文件仅投影现有`research-review-6a61099631b78e794b23`待审核队列，**T0将此精确业务文件Owner指派T2**；T1独立负责科学/许可，T6仅负责发布门禁，不能批准新科学字段。下一唯一源码治理任务`T6-ADMIN_INBOX_EXACT_OWNER_MAP-01`（Owner T6），只允许更改`scripts/aqua-authority-preflight.mjs`与`scripts/test-documentation-authority.mjs`并生成`evals/AQUA_T6_ADMIN_INBOX_OWNER_MAP_QA_20261203.json`，把`apps/api/src/compatibility-field-review-inbox.ts`精确映射到T2，正反测试必须PASS且禁止apps/api目录通配授权。之后T2独立审查现有业务源码，再由T6重做可发布源码闭包和鉴权。磁盘实测余0.338 GiB，低于2GiB门槛，任何大构建继续STOP。Preview HOLD / Production BLOCKED，Host原子锁仍未验收。证据`evals/AQUA_T0_API_INBOX_OWNER_REGISTRATION_20261203.json`。

### 2026-12-03 · T0接纳T6精确SHA证据／登记下一T6验收窗口

**2026-12-03 · T0接纳T6两份SHA审计并登记下一唯一QA窗口**：本轮复算62/62当前源码SHA完全匹配，旧37文件28匹配／9过期，25项新增审计输入，51项相对HEAD改变／11项HEAD中不存在。审计范围为58个客户端运行候选、3个构建时配置/证据及1个QA脚本；`src/services/admin/compatibility-admin.service.ts`应是浏览器API客户端，而管理路由和原95项Reviewer JSON才是服务端私有。此验收**仅为源码审计LOCAL_PASS，不代表62文件已获批准为完整发布包**。下一唯一T6任务`T6-PHYSICAL-DIST-PRIVACY-AUTH-QA-01`，仅可在主仓内写`evals/AQUA_T6_PHYSICAL_DIST_PRIVACY_AUTH_QA_20261203.json`、`evals/release-candidates/aqua-t6-isolated-dist-qa-manifest-20261203.json`两份本地验收报告；实际隔离构建如需落盘只能在已核实容量的主仓外临时目录操作、先验证精确源码闭包与SHA，严禁修改主工作区的`dist`、源码、Git或数据库。需要验证物理HTML/JS/CSS/所有public资源对私有审核记录的零泄漏、81张未授权Care图排除、管理员401/403/200真实权限（无合法凭证必须NOT_TESTED）。T5实体Safari下一独立窗口，T1/T5素材使用权只读取证；**Preview HOLD／Production BLOCKED**。证据`evals/AQUA_T0_T6_SHA_ACCEPTANCE_AND_RELEASE_QA_DISPATCH_20261203.json`，Host原子互斥仍未通过。

### 2026-12-03 · T0 完成发布准备A/B分类及T6精确窗口登记

**2026-12-03 · T0 发布阻断A工程/B素材拆分并登记T6唯一SHA证据窗口**：本轮HEAD `500e60f9…`，Authority Preflight 与 T0 Scope PASS；旧release37为28项匹配/9过期，另25个新变动前端路径未纳入旧包，旧62项不是发布清单。T6已有Vite `write:false` 71个JS chunk中17个私有来源ID及71项内部审核说明0命中；实际dist、有效非管理员403/管理员200、实体iPhone Safari仍NOT TESTED。Care图81项中76待审/5阻断/0获准，其他public资产/SVG与依赖版权待核；本次磁盘约2.535GiB，不强制大型构建。唯一下一T6 `T6-RELEASE-CANDIDATE-EXACT-SHA-01` **只能写两份SHA审计证据**，T1/T5只读处理来源权利。科学审批、PairRule、Git、Production零写，Preview HOLD／Production BLOCKED。证据 `evals/AQUA_T0_RELEASE_GATE_SPLIT_AND_T6_REGISTRATION_20261203.json`。

### 2026-12-03 · T0管理员审核资料静态泄漏专项已关闭／发布权利仍待审
**2026-12-03 · T0 关闭管理员审核资料静态泄漏专项并形成正式交接**：T6精确Owner映射、T2已鉴权管理员95项只读API（两文件）、T5管理员单页异步消费（三个独立写入窗口）均 `SEALED_LOCAL`；T6独立QA `SEALED_LOCAL`，真实Vite生产模式 `write:false` 编译出71个JS chunk，原始Reviewer全15条draft记录对应的17项来源ID、71条内部审核说明在编译输出皆0命中，原 `catalogFieldReviews.ts` 与95项原JSON模块均未进入浏览器，原95审核数据 SHA `66a5c447…` 不变。原科学审批、新PairRule及Production数据库均零写。**当前没有活动T1–T6源码写入窗口**，仅由T0按Authority另行注册；可发布版本仍须完整clean-HEAD SHA候选、实际dist静态素材复制与权利守卫、真实有效管理员200/非管理员403及实体iPhone Safari验证。旧release37有9个SHA过期、另25个前端变动路径，62文件只是审计候选而非合法发布包；目前81张Care图全部不可发布（76待审＋5阻断），公开资产/SVG权利及依赖许可证独立签核未完成。证据 `evals/AQUA_T6_ADMIN_FIELD_REVIEW_FULL_PRIVACY_QA_20261203.json`、`evals/release-candidates/aqua-t6-admin-review-safe-client-manifest-20261203.json`。Preview HOLD／Production BLOCKED；Host层硬互斥仍未实现。

### 2026-12-03 · T0登记T6独立全面隐私发布前验收
**2026-12-03 · T0 在T5独立SEALED_LOCAL后登记T6全面隐私与发布前QA窗口。** Authority `5cdf6d22bb790b5b58e372c2339057976f739119a5091b5cb1c3d546b9f7fefd`、HEAD `500e60f9…`，T6 Owner已映射、T2鉴权只读API两文件和T5单页面均分开封存；95项原Reviewer JSON SHA `66a5c447…`未改，T5内存3327模块bundle的17个draft source ID和71条长审核说明皆0命中。T6任务 `T6-ADMIN_FIELD_REVIEW_FULL_PRIVACY_QA_01` 仅可创建自己的QA证据和版本manifest，源码零写入。需核对全部17ID、源文件可达性、API auth/缓存、已核验SHA、旧37覆盖差分与构建资源，审计图片/SVG/外部许可证；**必须**有真正Vite发布JS/HTML/资源全扫描与真实Safari、独立权利签核才能进入受保护Preview，不能从esbuild内存结果推断正式上线。Mac剩约1.2GiB，低于已设2GiB安全门槛禁止挤占磁盘；Production独立阻断。

### 2026-12-03 · T5移除管理员页面静态审核JSON／全部17个来源负例本地PASS
**2026-12-03 · T5 管理员95项审核静态JSON已改为鉴权异步读取，本地隐私负例PASS**。唯一修改 `src/pages/CompatibilityAdmin.tsx` SHA `0f996bdd32b6070eda6ad9909d40e0582ba6b47c6b3e088b6df018d20626d32e`，使用T2已封存 `getM2FieldReviewBatch()`，仅管理员API返回原95行；前端增加 loading、失败提示、重新加载、无数据不伪装已审，保留六类筛选（Focus60/历史20/全部95/无记录61/unknown25/草案9）、已审核/未就绪统计和引用展示。`npm run check:api`、`npm run lint`、旧95行证据和20项重点筛选用例、T5精确写入范围/git diff check PASS。**esbuild write:false 全前端内存3327模块扫描**：原始 `src/data/generated/aqua-m2-95-field-review-batch-20261128.json` 和 `catalogFieldReviews.ts` 都不可达，原Reviewer的15条draft记录/17个唯一来源ID **0命中**，71条长度≥32的原内部conflictNotes **0命中**。该结果仅证明受测内存bundle，不是生产Vite全资源负例。旧 `scripts/test-aqua-m2-focus60-review-admin-20261130.ts` 文件不存在，未执行，也尚未获得带真实管理员会话的页面请求/实体Safari测试；不应冒充交互PASS。T2服务器批次需独立合法使用权/真实401/403和受保护Preview联调，使用权及素材签核尚未通过，磁盘剩约1.1GiB，Production/Preview HOLD。下一T0单独登记T6发布负例QA，禁止对现有DIRTY主工作区直接发布。

### 2026-12-03 · T0 登记T5管理员审核数据异步消费窗口
**2026-12-03 · T0 在T2已封存95项鉴权只读端点后登记T5单页消费者独立窗口。** Authority 基线 `c4a9939cec84afce901511d992e937f659aea0d05cfa716dffbcce4e5a42dcfc`、HEAD `500e60f9…`，T2服务端 `GET /admin/compatibility/field-review-batch-95` 在现有`requireAuth+requireAdmin`下，只读返回原95行、61/25/9摘要，源JSON未改，TS及欠缺登录401测试PASS。下一唯一可写 `T5-ADMIN_FIELD_REVIEW_ASYNC_CONSUMER_01` 精确 `src/pages/CompatibilityAdmin.tsx`，必须删除 `src/data/generated/aqua-m2-95-field-review-batch-20261128.json` 的静态导入，改 `compatibilityAdminService.getM2FieldReviewBatch()` 异步鉴权查询，加入加载/错误/重试和缺失时阻断展示，保留原95项筛选、审阅来源状态、只读功能与对用户不自动晋级。T5封存后T6才可重扫全部17项草案私有来源ID、原JSON是否不在浏览器入口、真实Vite、资源许可和Safari。磁盘余量不足2GiB，不得强制大型构建；Preview/Production仍禁止发布。

### 2026-12-03 · T2 管理员95项审核数据只读鉴权通道
**2026-12-03 · T2 管理员95项只读鉴权数据接口已本地实现并通过验收。** 仅 `apps/api/src/routes/admin-compatibility.ts` 与 `src/services/admin/compatibility-admin.service.ts` 两文件变更，利用已存在 `adminRouter.use(requireAuth,requireAdmin)` 下的 `GET /admin/compatibility/field-review-batch-95` 返回原 `aqua-m2-95-field-review-batch-20261128.json` 的完整95行和原summary；设置 `Cache-Control:private,no-store`、`Vary:Authorization`，不新增审批或写库接口。原JSON SHA `66a5c447…`不变，61项无审核、25项审核未知、9项草案不升级，批准科学字段/正向PairRule新增0。`npm run check:api`、`npm run lint`、T2精确范围、git diff check、真实Express鉴权中缺失令牌401/缺失管理员请求401、该路径只注册GET等本地PASS；尚未凭有效非管理员Token执行真实403集成回归，不能声称远端鉴权部署已验收。**T5管理员页面目前仍静态导入95项JSON，整个浏览器10/17私有ID依然泄漏**。T2独立封存后由T0登记T5仅 `src/pages/CompatibilityAdmin.tsx`，保留原95行条件筛选和来源提示并增加载入／错误／重新加载状态。后续T6全17项负例、真实Vite/图片许可、Safari验收，Preview仍HOLD。

### 2026-12-03 · T0 登记T2后台95字段鉴权只读接口窗口
**2026-12-03 · T0 在T6精确Owner映射 SEALED_LOCAL 后登记T2独立管理员95项只读数据通道。** 最新基线 `c25e34585423f81d1094703686b5e39f2d3573739c32c9e49ee545a4fcec572a`，原数据文件SHA `66a5c447…` 完全保留。唯一T2业务写入 `apps/api/src/routes/admin-compatibility.ts`（原SHA `8604357d…`）和 `src/services/admin/compatibility-admin.service.ts`（原SHA `9fe5071c…`），新增已有 `requireAuth+requireAdmin` 管理路由下的只读95项批次，并在现有apiRequest服务加入取数接口；不得导出为公开JS/静态资源，不得提供新的批准、上传或写库接口。T2自测必须验证95行、来源及摘要保持原样，管理员路由未授权请求拒绝（403/401）、无审核结果晋级；T2封存后由T0另登记T5仅 `src/pages/CompatibilityAdmin.tsx` 移除静态JSON并在管理员页面异步加载。T6后续17项全量隐私扫描、真实Vite及权利/Safari门禁均待验收；Mac仅约1.2GiB不启动大型构建。

### 2026-12-03 · T0 登记管理员审核批次精确Owner治理窗口
**2026-12-03 · T0 依据已封存 T6 QA 为管理员审核批次泄漏登记唯一治理映射窗口。** 最新 Authority 基线 `d30b21767584c4a79914f5a5cabb465424ba33a9889f10f2db0f6ff8564c53d4`，HEAD `500e60f9…`；T6 全17私有来源ID扫描发现10个ID沿 `src/main.tsx→src/App.tsx→src/pages/CompatibilityAdmin.tsx→src/data/generated/aqua-m2-95-field-review-batch-20261128.json` 进入客户端下载。`src/pages/CompatibilityAdmin.tsx` 已归 T5；原数据 JSON 必须保留审核证据，**不得转移为新批准来源或继续静态打包**。T0 只授权 `T6-ADMIN_FIELD_REVIEW_EXACT_OWNER_MAP_01` 修改 `scripts/aqua-authority-preflight.mjs`、`scripts/test-documentation-authority.mjs` 精确映射 `apps/api/src/routes/admin-compatibility.ts` 与 `src/services/admin/compatibility-admin.service.ts`→T2、验证跨Owner及近邻拒绝；此后由T0分别登记 T2 两文件只读鉴权 API 窗口、T5 单页面异步读取窗口、T6 17来源ID全量负例+Vite/rights/Safari QA。现有 `/admin/compatibility` 由 `requireAuth + requireAdmin` 保护，客户端静态资源不受该保护。Mac可用约1.2GiB，真实构建须安全HOLD，Preview/Production不可发布。

### 2026-12-03 · T6 全17项草案负例发现管理员静态审核JSON泄漏
**2026-12-03 · T6 独立发布候选QA第一轮收敛为“已修复公共混养Reviewer链、管理员审核静态批次仍泄漏”**：已完成低磁盘 `src/main.tsx` esbuild write=false 全前端元图3328模块，`catalogFieldReviews.ts` 原私有聚合不再可达、此前3条draft ID及rightsVerified=false为0命中，T1/T2源码回归PASS。但本轮扩大扫描原Reviewer全部**15条draft记录/17个不同来源ID**，发现**10个不同待审source ID仍在浏览器JS**，70+条较长内部conflictNotes原文未被检出；来源全部精确归因 `src/pages/CompatibilityAdmin.tsx` **静态import** `src/data/generated/aqua-m2-95-field-review-batch-20261128.json`（95项、98KB），导入路径 `src/main.tsx→src/App.tsx→CompatibilityAdmin.tsx→JSON`。即使 `/admin/compatibility` 需要登录，JS chunk本身可被下载，不能依赖React权限保护机密原数据。已核对现有 `apps/api/src/routes/admin.ts` 对 `/admin/compatibility` 挂载前通过 `requireAuth + requireAdmin`，可复用既有授权为95项审核快照加只读服务端端点；现有 `getFieldReviewInbox` 仅sp_0458，不等于95项，不能直接替代。安全修复须维护原95项摘要/筛选/只读审查，不引入第二Reviewer：T0先为目前Owner UNASSIGNED的 `apps/api/src/routes/admin-compatibility.ts` 和 `src/services/admin/compatibility-admin.service.ts` 注册精确归属（建议T2），然后T2用现有admin-auth API承接只读批次并在客户端服务提供请求，T2封存后由已有Owner T5只改 `src/pages/CompatibilityAdmin.tsx` 删静态JSON导入、改鉴权异步加载和失败状态；`src/data/generated/...json` 保留只作为**服务端**源，不推入公开JS。T6必须重做**全17个draft来源ID**与internal notes在所有实际Vite chunks的负例，加上API 401/403正反测试、管理员95项页面恢复、来源许可/静态素材/Safari。原37包9SHA过期、浏览器静态可达源码差分26个不在旧包，共63文件仅审计候选，不是发布白名单。Mac仅约1.1–1.3GiB低于2GiB最小安全构建余量，隔离Vite真实构建已**安全HOLD**，不能用in-memory PASS冒充正式dist。证据 `evals/AQUA_T6_CLIENT_DRAFT_FULL_RELEASE_QA_20261203.json` 与 `evals/release-candidates/aqua-t6-reviewed-client-preview-manifest-20261203.json`。无代码及远端发布写入，Production不变、Preview HOLD。

### 2026-12-03 · T0 登记T6真实隔离构建与发布权利QA
**2026-12-03 · T0 在T1/T2分别SEALED_LOCAL后，登记T6独立真实发布QA（不是发布许可）**。原 HEAD `500e60f9…`、Authority 基线 `ae3a0821…`，T1公开审核投影与4消费者、T2适养与风险保护2文件共8项已完成一致性回归；内存esbuild 3,328模块扫描原始 `catalogFieldReviews.ts` 不可达、3个已发现待审ID和`rightsVerified=false`不存在。T6唯一下一任务 `T6-CLIENT-DRAFT-FULL-RELEASE-QA-01`：只允许生成 `evals/AQUA_T6_CLIENT_DRAFT_FULL_RELEASE_QA_20261203.json` 与 `evals/release-candidates/aqua-t6-reviewed-client-preview-manifest-20261203.json` 两个本地证据文件；先只读核对SHA、clean-HEAD与旧37归档差分、真实 Vite build 准备和磁盘余量，在隔离可恢复且不危及Mac空间条件下执行；扫描**全部最终JS、HTML和静态资源**及待审来源字符串，图片原发布守卫仍须fail-closed，独立取得公共资产/SVG与外部资料使用权依据、移动Safari验证。未签核不能作为Preview release PASS。T6未取得部署许可，不改T1/T2、Reviewer、科学规则或Git主分支。资源不足需HOLD并输出明确阻断；Preview、Production仍未发布。

### 2026-12-03 · T2 最后两处原始Reviewer前端依赖迁移完成
**2026-12-03 · T2 最后两个浏览器原Reviewer消费者已安全迁移并通过本地验收**：在T0独立登记后仅修改 `src/lib/speciesFitEngine.ts` SHA `031cfb5b…` 与 `src/services/compatibility/compatibility-authority-guard.ts` SHA `aeb30aa0…`。使用T1已审公开投影读取水体类型、最低容量/缸长、已审核领地及捕食证据，不再运行时导入 `catalogFieldReviews.ts`，不改GH审批、PairRule或加鱼授权。修改前后**45个适养场景、6组两鱼／三鱼双层结果完全一致**；API/前端TypeScript、species-fit、multi-water、8组真实混养、Domain权限/三鱼聚合、field-authority、Owner负例及精确范围PASS。`src/main.tsx` **不落盘esbuild全入口334?→3328模块** 元图证明原Reviewer直接父节点从2降至0，私有Reviewer原模块不可达，3条先前draft source ID和rightsVerified=false在内存JS未发现；这是重大隐私闭环证据，**不能等同正式Vite生产build或全体第三方来源法律许可验收**。完整dist、Care图0已授权守卫、public资产/SVG、所有JS否定扫描、真实Safari、受保护Preview尚未进行；受磁盘约1.3GiB约束不得盲目创建大型worktree。证据 `evals/AQUA_T2_CLIENT_DRAFT_FIT_GUARD_CLOSURE_P0_20261203.json`。下一T0登记T6单独发布候选QA窗口，T6需获取真实全站Vite构建以及权利签核才可受保护Preview，Production独立阻断。

### 2026-12-03 · T0 注册 T2 最后两个浏览器审核依赖的精确窗口
**2026-12-03 · T0 按原Authority在T1封存后登记 T2 两文件唯一写入窗口**：已核实最新基线 `520b6ce12970ea1d28140adf09f7316484ce65112c0468c3354a21ddbbbd6b9f`、HEAD `500e60f9…`；T1已审公开投影6文件SHA及测试证据见 `evals/AQUA_T1_CLIENT_DRAFT_REVIEWED_PROVENANCE_CLOSURE_P0_20261203.json`，四个T1消费者已关闭原始Reviewer直接导入。剩余 T2两个浏览器可达原始依赖为 `src/lib/speciesFitEngine.ts` SHA `791d0813…`（只为水体/空间源使用 `applyApprovedCatalogFieldReviews`）与 `src/services/compatibility/compatibility-authority-guard.ts` SHA `7be5855e…`（只为已审行为风险使用原 getApprovedCatalogFieldReviews）。T2仅允许两文件读取T1新投影 `getPublicApprovedCatalogFieldReviews`，准确保留原Reviewer字段事实、confidence、出典ID和已审unknown阻断；明确保留四档基础判断与正式stocking/addPolicy不变。测试需对至少真实两鱼、三鱼、海淡水/缸容量/体长、绝对风险硬阻断、原Owner negative以及全部JS私有source ID否定检查。源码与模型/正式库不并行写；**本阶段仅登记、不代表T2代码已经修改**。Preview与Production继续HOLD，磁盘约1.3GiB，优先内存扫描，不做扩大临时构建。

### 2026-12-03 · T1 六文件审核来源与继承投影安全迁移验收
**2026-12-03 · T1 浏览器审核草案隔离已完成六文件本地验收（待原Authority封存）**：T1精准修改 `src/data/catalogReviewedPublicProjection.ts`、`src/data/catalogReviewedPublicProjection.generated.ts`、`src/data/compatibilityEvidence.ts`、`src/data/catalogCanonicalIdentity.ts`、`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`、`src/modules/knowledge/speciesBeginnerSummary.ts`；从原Reviewer **1,089条supported＋286条有效reviewed_unknown** 保留全部值和引用，新增有效 `reviewedAt` 1,375条、置信度high637／medium453／unknown285，以及按原审核继承规则生成的46条直接/继承枚举（不发布raw conflictNotes），GH正式批准0。`npm run check:api`、`npm run lint`、Species Knowledge投影与品系回归、图鉴摘要486目录项、身份桥接、8组两鱼三鱼Domain回归均PASS；先前保存的10个典型物种在身份／知识／混养证据／初学者展示四处100%不变；独立T1公开投影浏览器内存打包不含3条已知draft来源ID、内部rights说明/原始URL。全前端 `src/main.tsx` 依赖图共3342模块，原6个 raw Reviewer 浏览器直接入口降低为仅T2两个 `speciesFitEngine.ts`、`compatibility-authority-guard.ts`；它们仍让全站内存JS包含3条draft来源ID和rightsVerified=false，**不能视为整站隐私PASS、也没有授权Preview**。无新增Reviewer、科学字段/PairRule或数据库改动；磁盘剩约1.3GiB，本阶段避免全量构建。证据 `evals/AQUA_T1_CLIENT_DRAFT_REVIEWED_PROVENANCE_CLOSURE_P0_20261203.json`；下一由T0独立登记T2两个文件，T2封存后T6再执行完整隔离构建、全部JS扫描及素材与使用权核验。

### 2026-12-03 · T6 精确Owner映射已封存／T0登记下一T1窗口
**2026-12-03 · T6 `T6-CLIENT-DRAFT-EXACT-OWNER-MAP-01` 已真实写入、正反权限验收及原Authority封存完成**：唯一修改源码 `scripts/aqua-authority-preflight.mjs` SHA256 `d7b68222c45925c84cf54fcd9f3205f9d74bc717a6485f29912059a9fa289dde`，`scripts/test-documentation-authority.mjs` SHA256 `3dad0a0a3f6edc557e5979365ae6b3363b7275c36edc320696bfdc9d779ba572`；Owner仅显式登记 `src/lib/speciesFitEngine.ts`→T2 与 `src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`、`src/modules/knowledge/speciesBeginnerSummary.ts`→T1，不扩展整个 `src/lib/` 或 `src/modules/knowledge/`。原七角色与既有负例 PASS；新增 **3 正向、18 跨Owner拒绝、6 相邻路径未授权、2 混合批次拒绝** PASS；双脚本 `node --check` PASS、`git diff --check` PASS、T6两文件 `--check-task-scope PASS`、`--seal SEALED_LOCAL`、`--preflight PASS`，T6封存后基线 `33af396ab556a98cee0aad805a1fe56b81ffd7bf4e6852521d85b724a138f7ec`。T0随后只做原Authority交接并登记下一唯一写入窗口 `T1-CLIENT-DRAFT-REVIEWED-PROVENANCE-CLOSURE-P0-01`：仅已批准公开投影两个文件＋`src/data/compatibilityEvidence.ts`＋`src/data/catalogCanonicalIdentity.ts`＋`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`＋`src/modules/knowledge/speciesBeginnerSummary.ts` 共六文件，T1精确路径预检查 PASS。先对照原Reviewer的1,089条supported、286条valid unknown和审核元数据，独立保留 reviewedAt、confidence、明确继承/直接证据标记；不得将conflictNotes原始文本或未经审核来源带到前端，不得引入未批准GH、改变身份/继承保护。T2业务窗口需T1完成并封存后单独登记；当前6个客户可达原Reviewer父入口、原三条draft来源ID及rights警告未完成负例扫描，不能宣布隐私门禁关闭；独立素材/SVG/来源权利及Safari验收仍未通过。**T6仅治理映射已完成，不是Host原子硬锁，不是已发布**。证据 `evals/AQUA_T6_CLIENT_DRAFT_EXACT_OWNER_MAP_20261203.json`。

### 2026-12-03 · T0 六条客户端审核草案依赖查明／Owner精确分派
**2026-12-03 · T0-CLIENT-DRAFT-INDIRECT-CLOSURE-READ-01 已完成，发现6条真实浏览器原始Reviewer直接依赖（比原交接4条多2条）**。在唯一正式主目录基于 HEAD `500e60f9…`、Authority基线 `daeec94a…` 已只读核验 `AGENTS.md`、`.ai/CROSS_SESSION_START.md`、Authority及6个源码，并用 esbuild `write:false` 在内存中追踪实际 `src/main.tsx`：3342个输入模块，公开JS模拟产物含3个未审来源ID和 `rightsVerified=false`；这是CSS等外部化的依赖/否定检测，**不是**正式Vite完整发布验收。原 `catalogFieldReviews.ts` 的**6个直接浏览器引用父节点**为 T1 已归属 `src/data/compatibilityEvidence.ts` (SHA `65bf2a02…`)、`src/data/catalogCanonicalIdentity.ts` (SHA `c6bf4c00…`)，T2 已归属 `src/services/compatibility/compatibility-authority-guard.ts` (SHA `7be5855e…`)，以及**Owner校验返回UNASSIGNED**的 `src/lib/speciesFitEngine.ts` (SHA `791d0813…`)、`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts` (SHA `2e1235c5…`)、`src/modules/knowledge/speciesBeginnerSummary.ts` (SHA `8bccf8ef…`)。T0建议显式归属：speciesFitEngine→T2；两个Knowledge目录字段投影/初学者事实模块→T1（只读已审核家庭饲养事实，不是T3正式RAG生成与T5视觉展示）；不可把整个 src/lib/ 或 src/modules/knowledge/ 泛化授权。`speciesKnowledgeCatalogFieldProjection.ts` 同时读取已审reviewedAt/confidence及conflictNotes中经审核的继承信号，现有T1静态安全快照仅保留字段值及citationIds，**必须先由T1在审核快照追加无私有原文的已验证继承枚举、置信度和审核时间**，保持身份、原种继承、低置信度限制和科学审批一致，不能直接替换import。可追溯步骤：A）T6唯一治理映射窗口仅 `scripts/aqua-authority-preflight.mjs`＋`scripts/test-documentation-authority.mjs`，需3项精确正负Owner断言且不得改变硬锁/来源签核；B）T1独立窗口6文件：公开投影2+ `compatibilityEvidence.ts`、`catalogCanonicalIdentity.ts`、Knowledge投影+初学者摘要，按Source SHA不变、1,089 approved/286 qualified unknown、17 draft source ID排除、品系/继承/审核溯源语义回归；C）T2独立窗口 `speciesFitEngine.ts`＋`compatibility-authority-guard.ts`，保留两层screening、风险红黄灰、添加许可和实际两鱼／三鱼结果；D）T6按全前端、全部JS否定扫描、图片/SVG/第三方许可、Safari与受保护Preview单独验收。所有窗口必须顺序开闭、每次独立 `--check-task-scope → --seal → --preflight`；当前**只完成T0只读核验及最小治理窗口登记，未改6个业务源码，未做完整Vite或远端发布**。缺口报告 `evals/AQUA_T0_CLIENT_DRAFT_INDIRECT_CLOSURE_READ_20261203.json`。

### 2026-12-03 · T2 三个客户端安全消费者：本地规则通过，整站隐私待后续
**2026-12-03 · T2 三个正式消费者已按原Authority精确写入，域回归PASS，但整链路隐私仍HOLD**：`src/lib/tankCompatibilityEngine.ts` SHA `3b662fc5…`、`src/services/compatibility/compatibility-species-overview.service.ts` SHA `c09a4387…`、`src/services/compatibility/compatibility-field-coverage.service.ts` SHA `803a4f44…`。三个模块的直接 `catalogFieldReviews`/`catalogReviewSourceCandidates` import 均移除、消费T1静态核验投影（1,089 supported +286 valid unknown）；保留19物种边界、已审unknown与身份规则，无法从独立已审注册表解析的来源不伪造为Reviewed引用。修改前的19鱼fields/overview及8组两鱼三鱼 `screening`/`stocking`/addPolicy逐项 **100%相同**；`npm run check:api`、`npm run lint`、8真实用户组合、Domain边界/服务权限、multispecies/symmetry、core-field 486×8、field-authority onboarding PASS。**未关闭事项**：整个T2 engine隔离esbuild浏览器bundle仍包含3个待审source ID和 `rightsVerified=false`，依赖元图显示四个直接原Reviewer输入父模块 `src/lib/speciesFitEngine.ts`、`src/data/compatibilityEvidence.ts`、`src/data/catalogCanonicalIdentity.ts`、`src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts`；不属于本轮三个精确源码，只能后续由T0分配相应Owner处理。原有测试断言还有失败：`test-aqua-reviewed-gh-compatibility-20261121.ts` 基础compatible不等于入缸许可；`test-aqua-m2-home-reviewed-gh-authority-20261202.ts` 数值快照预期与当前1–2/2–15不一致；`test-compatibility-runtime-provenance.ts` 要求正向compatibility_clear>0；`test-compatibility-evidence-coverage.ts` 期待caution实际not_recommended；`test-compatibility-knowledge-coverage.ts` 存在43项未解释的研究缺口，且旧脚本副作用修改了三份已登记Dirty报告。该三份报告**已从Aqua-Recovery受控快照按Authority原SHA全部精确恢复**，分别为 `d5c1b6cf…`、`5ee684cd…`、`c199477e…`，此后 `--check-task-scope PASS`，未删减或覆写其它任务的成果；这些失败不靠降低科学阈值修复。T1两个源码SHA保持不变，未改Reviewer/PairRule/数据库、未推Git或部署。磁盘约1.5GiB，不再启动大型构建；Preview HOLD、Production BLOCKED。证据 `evals/AQUA_T2_CLIENT_REVIEWED_PROJECTION_CONSUMERS_P0_20261203.json`。下一项 T0 只读梳理上述四父模块及跨Owner的精确发布/权利收敛，再单一写入与T6全站安全验证。

### 2026-12-03 · T0 登记 T2 独立客户端安全消费窗口
**2026-12-03 · T0 已在 T1 SEALED_LOCAL／preflight PASS 后独立登记 T2 第一批安全消费者写入**：最新 T1 源码 `src/data/catalogReviewedPublicProjection.ts` SHA `cddc8bef…` 与 `src/data/catalogReviewedPublicProjection.generated.ts` SHA `b2f39c11…` 已完成1,089 approved +286 valid reviewed_unknown、17个draft来源ID排除、单模块browser bundle9项泄漏负例PASS；不能据此认为全站已经修复。当前 T2 任务 `T2-CLIENT-REVIEWED-PROJECTION-CONSUMERS-P0-01` 仅能修改三个精确归属文件：① `src/lib/tankCompatibilityEngine.ts`（现SHA `55d62d84…`），② `src/services/compatibility/compatibility-species-overview.service.ts`（现SHA `b3a77712…`），③ `src/services/compatibility/compatibility-field-coverage.service.ts`（现SHA `f2a52e1b…`）；原科学 Reviewer/SourceCandidates、T1投影、其他T2辅助研究文件及跨Owner知识模块只读。先在隔离静态依赖图定位这三处的原 `catalogFieldReviews.ts` 与 `catalogReviewSourceCandidates.ts` 引用，将正式显示/判断消费改为已审核的安全投影，未审核来源不可进入运行时正向 PairRule/文案/入缸许可；审批来源ID必须真实可回读，缺乏公开归属时 fail-closed、不得制作假citation。通过域规则、实际两鱼三鱼、GH不必填/unknown覆盖、来源稳定及原权威决策回归后，再由T0调度剩余其它Owner的原模块直引入分批审查，T6完整clean-HEAD构建与全部browser JS负例才能解除Preview隐私阻断。**当前仅完成T0登记，没有修改T2业务源码、没有构建最新全站Preview，也没有批准第三方来源/图片权利。** 证据 `evals/AQUA_T2_CLIENT_REVIEWED_PROJECTION_REGISTRATION_20261203.json`。

### 2026-12-03 · T1 Reviewed-only 静态公开投影本地验收
**2026-12-03 · T1 独立前端安全审核投影已本地完成并通过定点验收**：`T1-CLIENT-REVIEWED-PUBLIC-PROJECTION-P0-01` 仅新增两个文件：`src/data/catalogReviewedPublicProjection.ts` SHA256 `cddc8bef850dfb3ba1f8ab0cae521450433d6c57b1c552166c1d48e9d3a30a9e` 和 `src/data/catalogReviewedPublicProjection.generated.ts` SHA256 `b2f39c1159a6ce20844d1fdf5155f7e813830a9a193eefd59934b245d29e0e7f`。使用原Reviewer 1,447条（1,432 reviewed／15 draft）的**原有** 来源verified、value-valid、usageScope及status规则离线生成紧凑快照：**1,089 条 supported＋286 条真正核验有效 reviewed_unknown，涉及168个有合格记录物种、356个已核验来源ID**；49个无效reviewed_unknown继续排除；17个draft来源ID全部排除。按照原始审核顺序，171个物种ID逐条 `deepEqual`，1,291个字段最新状态对照一致；GH 仅2条待审草案，批准GH=0，reviewed_unknown GH=0，保持水质硬度可选且不放宽。静态快照无原始来源网址、版权/权利备注、conflictNotes、Reviewer草案与未核验source IDs；投影本身只有生成文件这个 runtime import，生成文件仅有type-only import，不从原 `catalogFieldReviews`、Batches、`catalogReviewSourceCandidates` 引入原始数据。原项目 `npm run check:api`、`npm run lint`、`test-catalog-review-contract.ts`、`test-catalog-review-batches.ts`、`test-species-knowledge-catalog-field-projection.ts` PASS，隔离esbuild **只打包这一个新公开投影**（79,588 bytes，SHA `b1223b767284d92df7d51c36c0b931fa0184976461cfeacda14a959dcb9e3ea7`）9个泄漏负例PASS；isolated bundle与临时快照均已删除。本轮不修改原Reviewer、科学审批、Field Authority、T2引擎、GH来源或生产数据库。**完整App仍会通过旧T2等消费者引入原始Reviewer草案，不能宣称全站隐私已修复，亦未做新Preview/Production发布。** 现有科学来源独立商业使用权及原图片/内嵌SVG签核仍PENDING。证据 `evals/AQUA_T1_CLIENT_REVIEWED_PUBLIC_PROJECTION_P0_20261203.json`。下一仅由T0登记T2独立窗口后，T2对 `src/lib/tankCompatibilityEngine.ts` 与 `src/services/compatibility/` 的旧数据引用实施保守只读投影消费，来源引用不许编造；之后T6完整隔离build和全部JS负例扫描。

### 2026-12-03 · T1 浏览器草案边界只读审计与T0独立派工
**2026-12-03 · T1-CLIENT-DRAFT-REVIEW-BOUNDARY-READ-01 已完成只读定位，T0登记 T1 单写入修复窗口**。根因是原 `src/data/catalogFieldReviews.ts` 一边聚合源审核记录（1447行：1432 reviewed，15 draft），一边直接提供前端 `getApprovedCatalogFieldReviews` / `getApprovedCatalogGhReview` 等函数；其静态 import 直接连接11个待审草案批次，客户端引用会把原始 source ID、网址和 `conflictNotes` 一并打入JS。`src/data/catalogReviewSourceCandidates.ts` 也包含待审来源 URL，混养引擎还直接引用。当前 GH 审核记录只有2个 draft、0 approved GH、0 reviewed GH unknown；但鱼类目录中存在1089条经原Reviewer/验证来源过滤可消费的其他正式正向字段记录，**不能删除整个审核模块或把草案标成reviewed**。静态审计显示 `src`/`apps`/`packages` 共22个真实运行时 import、涉及18个文件；不止物种概览，`tankCompatibilityEngine.ts`、字段覆盖、知识简介等模块仍引用原聚合。T6隔离构建已在 `assets/index-CYHqqiCz.js` 证实3个draft来源ID与权利文字泄漏（而四档结果领域逻辑未因此自动批准草案），故属于发布隐私/权利阻断。T1下一唯一源码写入任务 `T1-CLIENT-REVIEWED-PUBLIC-PROJECTION-P0-01`：只准新增 `src/data/catalogReviewedPublicProjection.ts`、`src/data/catalogReviewedPublicProjection.generated.ts`，基于原Reviewer实际已审、已核验来源、科学领域/身份门禁形成**独立的前端安全发布投影**，不引入原草案模块/候选网址/内部conflictNotes；保留已审 supported、reviewed_unknown、原顺序覆盖与citation有效性，GH 0项不能伪造。测试须与原 Field Authority 对照、验证不被draft影响，生成 SHA 与负例证据，严禁新Reviewer/科学签核。完成并封存T1后，T0再单独登记 `T2-CLIENT-REVIEWED-PROJECTION-CONSUMERS-P0-01`，按明确Owner路径检查 `src/lib/tankCompatibilityEngine.ts`、`src/services/compatibility/compatibility-species-overview.service.ts`、`src/services/compatibility/compatibility-field-coverage.service.ts` 等使用方与跨Owner知识页面，不可仅删除单个import即宣称无泄漏。最终T6重建clean-HEAD、对所有JS做原三来源ID/网址/内部说明否定扫描＋真实两/三鱼、GH安全、图片守卫及原资产权利验收；签核前Preview HOLD、Production BLOCKED。证据 `evals/AQUA_T1_CLIENT_DRAFT_REVIEW_BOUNDARY_READ_20261203.json`。

### 2026-12-03 · T6 clean-HEAD 隔离候选 QA：构建通过、隐私阻断
**2026-12-03 · T6 clean-HEAD 双层混养候选 QA 已执行，构建PASS／隐私门禁FAIL／受保护Preview HOLD**。T0正式登记后，在原仓库外单个可销毁临时目录用 `git archive HEAD 500e60f9…`＋旧37 SHA `2c3662f0…`＋18个精确当前源SHA覆层重建，QA覆盖53个不重复文件。对上一轮32项额外可达依赖逐项裁定：**16项仅纳入本地QA、15项保留Git HEAD、1项未在HEAD基线且排除**；旧37中的7处现行SHA不一致，QA只有2处升到当前源码、5处仍保留原37版本。首版类型失败发现新版T5需 `local-app-state.ts` 备选保存与 `compatibility-species-overview.service.ts` 的环境备注；后者又实际依赖 `catalogFieldReviews.ts` 公开GH选择器，静态导入11份未签核的审核草案。补齐真实依赖后，隔离 `npm run build:business-api` PASS、`npm run lint` PASS、`npm run build:web` PASS（71 JS、dist约235MB），四组真实两鱼／三鱼及红灯入缸限制PASS。图片构建守卫PASS（81张未签核Care图，发布0张），但浏览器 `assets/index-CYHqqiCz.js` **实际包含三条未审来源ID、部分来源网址及rightsVerified=false冲突说明**，属于 `PRIVATE_DRAFT_BUNDLE_LEAK`，必须判为发布硬阻断；不能用“draft不进入运行时科学判定”代替“draft未进入浏览器代码”。原public图片许可、SVG归属及全部外部资料授权仍PENDING。全量`npm run build`因隐私硬阻断与磁盘不足未继续，不声明全构建PASS。唯一QA临时目录已精确安全销毁，`node_modules` 原目录保留；项目正式源码、HEAD、Production未变，本地剩约4GiB。完整精确QA构建配方与18覆盖SHA见 `evals/release-candidates/aqua-t6-two-stage-clean-head-qa-20261203.manifest.json`（**NOT RELEASE CANDIDATE**），证据 `evals/AQUA_T6_TWO_STAGE_CLEAN_HEAD_CANDIDATE_QA_20261203.json`。下一由T0先交T1只读梳理审核草案客户端隔离，再与T2分配审过GH读取接口，不增新Reviewer、不放行草案；回到T6重构隔离候选、安全扫描和合法权利签核全部PASS后才单独登记受保护Preview，Production独立审批。

### 2026-12-03 · T0 登记 T6 双层混养隔离候选 QA
**2026-12-03 · T0 正式登记 `T6-TWO-STAGE-CLEAN-HEAD-CANDIDATE-QA-01`**。以正式HEAD `500e60f9…` 加SHA锁定候选覆盖，在原仓库外单次临时目录进行 clean-HEAD build QA，不新建Git worktree/Authority，不改原业务源码。T6仅准写上述两个验收/manifest；37文件旧发布包7 SHA过期、App新增静态可达32文件必须分组，隔离构建验证最小覆盖与必要依赖、TypeScript、bundle未经审核的数据/图片不泄漏、81张Care插图签核0且fail-closed。合法素材、SVG归属和旧公共资产仍需独立核验，不能用编译PASS代替权利签核。当前磁盘仅约4.8GiB；控制构建临时文件，超限HOLD，不得删除原worktree/其他任务文件。明确禁止GitHub push、Preview/Production部署和科学审核授权。下一步T6先做最小候选隔离测试、逐项证据裁决，再按原Authority封存；Preview另开窗口。

### 2026-12-03 · T6 双层混养 Preview 发布范围与权利只读核查
**2026-12-03 · T6 双层混养受保护 Preview 版本／权利审计已完成，发布 HOLD**：原 Authority `--preflight PASS`，HEAD `500e60f9…`；旧32包SHA `e3272f47…` 与37包SHA `2c3662f0…` 均真实匹配归档，但37文件中 **7个现行SHA不同**，新T2 `compatibility-two-stage.service.ts` 不在归档、T5组件现行SHA `fcf5df5e…` 也不等于旧包。对 TypeScript 转译后静态 import 可达模块只读追踪：App 508模块、63处对 HEAD 有差异，其中**32项不在旧37**、7项旧37已过期；T2服务自身15项不在旧37、T5组件17项不在旧37（包括审核草案、存储/文案等）。旧37＋当前32构成69项**仅供审计比对**的源码指纹，不是可发布白名单、更未完成 CSS/静态素材/Vite构建证明。权利：81张Care插图0正式批准、原图像守卫fail-closed，先前exact32独立总体权利签核PENDING；新增可达草案含TankmateChecker CC BY声称但rightsVerified=false及AquariumHQ CC0原页HTTP429，不能视为已审核或默认商用批准；需隔离构建查是否泄露待审记录、核对旧public素材与SVG归属。Vercel最近READY Preview建于11/30（与12/03最新改动不符）。**本轮不登记Preview发布范围、不创建release包、不构建、不推送或部署。** 交接证据 `evals/AQUA_T6_TWO_STAGE_PREVIEW_EXACT_SCOPE_RIGHTS_READ_20261203.json` 含7项过期SHA与32项静态可达差分的逐文件现行SHA及临时指纹；下一项T0仅可分配T6隔离clean-HEAD候选与许可收敛验证，真正精确发布PASS后再单独登记受保护Preview，不动Production。

### 2026-12-03 · T5 双层结果 Safari/Preview 验收
**2026-12-03｜T5-COMPATIBILITY-TWO-STAGE-SAFARI-PREVIEW-READ-01 真实 Safari 验收：本地两鱼 PASS，远端 Preview HOLD。** macOS Safari 18.3 原生 WebDriver 隔离会话，正式Aqua本地源 `http://127.0.0.1:3135/encyclopedia?mode=compatibility` 版本 `d7c5cb9ecfd4`。1280px双列、390px缩窗单列，无水平溢出；黑裙鱼＋樱桃灯基础caution、当前缸caution/confirm，已审追鳍/数量风险可见且 `canAddNow=false`；阿卡西短鲷＋月光鼠基础compatible，但实际缸insufficient_data、`canAddNow=false`，清楚分开用户可补pH/生命周期与Aqua待审核直接正向PairRule。真实Safari原生点击「保存备选」成功，隔离browser `compatibilityDrafts` 保存2鱼数量/未知阶段，刷新后证据读回与hydration后选择恢复，真实鱼缸生物数0。390px为macOS Safari缩窗**不是实体iPhone**，未做像素截图主观验收；第三组Safari实际自动化：首轮数据含非鱼类sp_0001被正常排除，重试WebDriver HTTP500，标记 NOT VERIFIED，不能伪称三鱼Safari通过（现有T2 Domain三鱼回归PASS）。已知单独问题 `T5-TANK-SWITCH-URL-READ-01` 仍待关闭；局部GH术语还需简化。**远端Vercel `aquaguide` 最新可见READY预览为2026-11-30部署、非当前12/03双层源码；旧exact32/release37候选未收录新的T2服务，T5组件SHA也不同；素材/使用权独立签核待完成，因此本次受保护Preview发布HOLD，未commit/push/deploy，Production不变。** 最后 Authority 本轮前 `--preflight PASS`，源码SHA T5 `fcf5df5ee9cfdd5ee73110c21e8e43f6186663b0e46b52f8b2746eabe30a137b`、T2 `f540ea83462dfadb9c19356bd72a3bec41677523f4ad6f2932cb5c2f90393ac5`，测试0生产/科学/模型调用，Safari会话全部关闭，Mac剩约6.9GiB。证据 `evals/AQUA_T5_TWO_STAGE_SAFARI_PREVIEW_READ_20261203.json`。下一项T6只读形成当前两层结果精确可重建发布包与来源许可清单；T0独立登记Preview许可后再按批次部署。

### 2026-12-03 · T5 双层混养结果页面本地接入验收
**2026-12-03 · T5-COMPATIBILITY-TWO-STAGE-CONSUMER-P0-01 本地页面接入 PASS；Safari/Preview待验收**：已在原唯一工作区修改 `src/components/CompatibilityRiskCalculator.tsx`（SHA `fcf5df5ee9cfdd5ee73110c21e8e43f6186663b0e46b52f8b2746eabe30a137b`），消费 T2 `evaluateCompatibilityTwoStages`，在原混养主结果卡内增加移动单列/桌面双列的①物种基础相容性（仅初筛，显示已审核/待审核风险）②当前鱼缸入缸判断（真实Domain结论、用户可补pH/温度/尺寸/阶段、Aqua待审PairRule和科学证据）。同批选鱼、数量、现有记录阶段、真实鱼缸及Reviewer revision重算；未选缸显式“尚未评估”，基础绿灯不得触发加鱼。**原 `resultAddPolicy`、`handlePrimaryResultAction`、`performAddToAquarium`、`onAddToAquarium`、保存备选、生命阶段未持久化阻断均保持原样**，没有新增操作按钮，也没有改Domain/PairRule/科学来源。API/前端TypeScript、8组两鱼三鱼、用户结论、308目录选择回归、只读组件接线与原权限路径断言、T5精确scope、git diff --check全PASS。**未做真实Safari触控/截图、受保护Preview、Production和正式设备保存刷新读回**；旧T2绿黄灰预期差异与物种详情GH锁仍单独待审。磁盘最近约6GiB空余，启动Safari须防临时文件暴涨。0模型调用、0 DB/科学/生产写入。证据 `evals/AQUA_T5_TWO_STAGE_CONSUMER_P0_20261203.json`。下一项 `T5-COMPATIBILITY-TWO-STAGE-SAFARI-PREVIEW-READ-01` 只读真实页面校对，后续T0独立安排受保护Preview，Production继续BLOCKED。

### 2026-12-03 · T0 登记 T5 双层结果页接纳
**2026-12-03 · T0登记唯一T5双层结果消费任务 `T5-COMPATIBILITY-TWO-STAGE-CONSUMER-P0-01`**：只读审计确定 `src/components/CompatibilityRiskCalculator.tsx` 通过 `calculateRisk`→`result.level`/`getCompatibilityPresentation` 组织单一四档主结论，现有零散 `missingPlan` 没有并列展示 T2 的 `screening`/`stocking`。主结果区 `compatibility-simple-result` 可在同一卡内使用手机单列/桌面双列显示双层结论及依据，底部区分用户可填pH/水温/尺寸/阶段与系统待审 PairRule、身份/科学证据；未选真实鱼缸时明确'尚未评估'。仅修改 T5 一个已批准组件，`useMemo`调用现有 `evaluateCompatibilityTwoStages`，继承当前同批选鱼数量、阶段、实际鱼缸及Reviewer版本，无GH必填。当前 `resultAddPolicy`/`handlePrimaryResultAction`/`performAddToAquarium`/实际保存回调独立受Domain控制，本轮完全不改，初筛绿灯不得授权加鱼。0新按钮，0科学/Domain/数据库写入；后续TypeScript、内联源码断言、真实两鱼三鱼与原入缸Domain测试，避免耗盘浏览器。`scripts/`不是T5映射目录，不新建测试脚本。证据 `evals/AQUA_T5_TWO_STAGE_CONSUMER_P0_20261203.json`。

### 2026-12-03 · T2 双层混养结果契约本地验收
**2026-12-03 · T2 双层混养结果契约本地 PASS，页面仍待接入**：新增 `src/services/compatibility/compatibility-two-stage.service.ts`（SHA `f540ea83462dfadb9c19356bd72a3bec41677523f4ad6f2932cb5c2f90393ac5`），对相同两鱼／三鱼分别执行原 Domain 的 `species_only` 与真实 tank `planned_addition`，返回基础初筛与真实入缸两层 typed 契约；仅真实 tank 可读取原 `getCompatibilityDecision().addPolicy` 并发出许可，基础绿灯不授权。当前黑裙鱼＋樱桃灯：初筛谨慎（已审追鳍风险），模拟真实缸资料不足（用户可补实测pH/生命阶段；系统待审直接正向PairRule）。三鱼三对关系保留；红灯真实tank仍 block；阿卡西短鲷＋月光鼠基础绿灯但入缸灰灯且 `canAddNow=false`；无缸亦永不授权；普通GH缺失非必填。定点6组、另外8组绿灯验证、TS、Domain/service authority、8组真实两鱼/三鱼、multispecies/symmetry、用户结论、actions与T2精确scope PASS。既有旧用例仍FAIL：`test-compatibility-engine-usable.ts` 宝莲灯＋熊猫鼠已审pH只边界相接故caution非预期compatible；`test-compatibility-pair-evidence-ceilings.ts` 预期gray现caution；`test-compatibility-v4-user-readability.ts` R-COMP-01 预期compatible现tank灰灯；`test-compatibility-presentation.ts` 已有未知文本断言。未动Domain/PairRule/科学审核，不伪造绿灯或源证。**T5页面尚未消费新契约；Safari/Preview/Production均未验收。**Mac可用磁盘约2GiB，已停止扩大构建/测试；不自动清理其他项目。0模型、0 DB与Production写。证据 `evals/AQUA_T2_TWO_STAGE_RESULT_CONTRACT_20261203.json`。下一项T5只读定位双层输出接入点，后续T0登记唯一T5写入。

### 2026-12-03 · T0登记 T2 双层混养结果契约
**2026-12-03 · T0登记 T2 双层混养结果契约 P0**：上一轮真实 R-COMP-01 黑裙鱼sp_0010＋樱桃灯sp_0012，在species_only=谨慎混养（真实已审追鳍警告），在带120×50×50cm、温度25但pH/个体生命阶段未登记的tank=资料不足（缺直接正向PairRule、pH、生命周期）。并非GH缺失造成。产品需将“物种基础习性/条件初筛”与“当前鱼缸实际入缸授权”作为两个并存且不互相覆盖的结果；基础初筛的绿灯不能视为执行许可，真实红灯/黄灯及缺字段原门禁不可降低。T2仅在owned `src/services/compatibility/`新增 typed 纯服务入口，实际调用同一T2真实 Domain `evaluateCompatibilityDecision` 两次（tank:null及传入tank），输出两层各自原状态/证据/用户提示和tank的真实 `getCompatibilityDecision(...planned_addition).addPolicy`，把用户可补实测pH/空间/生命阶段与系统待审PairRule等缺口分开，不能伪造已审正向配对、自动补GH/默认pH或将无缸物种初筛当作入缸许可。T2新增文件需先精确scope确认；测试采用只读内联Node真实两鱼/三鱼，涵盖黄、红、灰、绿/正向拦截、无缸情况和 GH Optional，API/前端类型检查、原领域回归。契约完成后交T5独立写入窗口消费，当前不发布Preview/Production。证据 `evals/AQUA_T2_TWO_STAGE_RESULT_CONTRACT_20261203.json`。

### 2026-12-03 · T5 GH可读性四页面定点验收
**2026-12-03 · T5 GH 可读性和数据真实性四页面修复已完成，完整统一仍待验收**：在 Aqua 原工作区只修改 `src/pages/Aquarium.tsx`、`src/components/aquarium/WaterQualityTrendDialog.tsx`、`src/components/CompatibilityRiskCalculator.tsx`、`src/components/aquarium/modals/DiagnosisWizardDialog.tsx` 四个 T5 UI 文件：GH改为「水的软硬程度（GH）」并解释钙镁矿物质和选填规则，移除GH占位推荐数值6、粗糙的普适软硬水/“中性适宜”标签，混养结果说明基础初筛GH非必填、实际入缸仍按原已审安全门禁核查；诊断页无实测pH/GH不再伪显示6.8/6和“适宜”。不改原GH实测存储/类型/计算器四档逻辑/科学Reviewer。`npm run check:api`、`npm run lint`、四文件只读内联断言、`test-compatibility-user-conclusion.ts`、`test-compatibility-user-path-scope.ts`及原T5精确scope PASS。阻断：`src/components/SpeciesDetailDialog.tsx` 有macOS `uchg`不可变标记，事务失败已回滚，此文件保持原字面GH；计划新建 `scripts/test-aqua-t5-gh-clarity-20261203.ts` 被 T5 owner scope 拒绝，未创建，内联只读断言替代。旧 `test-compatibility-v4-user-readability.ts` 中 R-COMP-01 预期compatible但实际insufficient_data；`test-compatibility-presentation.ts`存在raw unknown文案断言FAIL，未改T2 Domain也未为旧测试放宽安全规则，属于后续只读核查，不列为本轮全量PASS。未做真实Safari/受保护Preview/Production，未付费模型或修改数据库。证据 `evals/AQUA_T5_GH_READABILITY_AND_OPTIONALITY_20261203.json`。下一项T2只读检视条件过严是否来自资料缺口、正向PairRule/生命阶段或单纯文案，并保持正式入缸高风险门禁。

### 2026-12-03 · T0登记 T5 GH可读性与判定层次提示
**2026-12-03 · T0登记 T5 家庭用户水质术语/输入可选性 P0**：正式代码证实 `missing_hardness` 不单独阻断普通混养初筛，GH仅在特定已审/敏感组合有意义；但鱼缸/趋势图/物种详情仍展示 `GH/dGH` 未解释，混养提示把GH和水温pH空间数量生命阶段一起列为必须核对，容易错误理解为必填；`DiagnosisWizardDialog` 在未录入时以 `pH 6.8/GH 6` 伪默认并显示'适宜'，有事实表示风险。首轮只由T5执行精确六文件 UI 修复：统一通俗名称 `水的软硬程度（GH）`、保留数值和单位并解释钙镁矿物质、明确普通用户不测 GH 仍可做基础初筛，硬度敏感物种/已审核范围冲突时再建议补测；把基础初筛与真实入缸安全核验文案分层；对未测pH/GH显式'未记录'，不能显示虚拟数值或默认'适宜'，不改变原值/事件/判定输出。禁修改T2混养Domain、RAG与科学审查/官方字段；本轮只做桌面和移动同一React UI的定点测试+TypeScript，Safari/受保护Preview单独验收。后续T0分配T2只读核对'资料不足'的关键性和频次，优先把系统证据缺口与用户补充项分开，不降低合法入缸门禁。证据 `evals/AQUA_T5_GH_READABILITY_AND_OPTIONALITY_20261203.json`。

### 2026-12-03 · T3 五专题 Care 逐操作接纳：本地验收
**2026-12-03 · T3-RAG-CARE-OPERATION-ADMISSION-P0-01 本地定点 PASS；整体RAG及Production仍 BLOCKED。** `aquarium-qa-care-grounded-rail.ts` 现在要求逐条操作的当前SHA、真实Reviewer签核、原文段落定位、来源一致性、action与索引审核状态均有效，才允许把该动作以KB形式输出；不再把旧 `direct_answer/executable` 或整篇指南版本一致误当操作审批。正式API `answerAquariumQuestion` 对尚未签核的五专题 Care18/09/19/21/10 均输出相关、安全的观察/排查首步，`answerMode:null`、`qualityGate:review`、零来源/grounding，保留 `open_care` 导航但不授予转缸、滤材清洗、用药及固定换水等执行许可。隔离测试对单条Care18临时合规签核，仅接纳准确原文与真实来源；过期签名/缺原文定位被拒，内存审核记录完全回滚（生产真实签核数仍0）。5/5当前问法、本地真实Express SSE、独立Reviewer正反例、SSE、25条基础RAG、TypeScript、其他观察/繁殖/设备与旧evidence_answer回退测试通过；本轮0次付费模型请求、0科学/Production写入。旧测试仍FAIL并保留：`test-care-grounded-rail-boundaries.ts`要求Care18 draft直接KB；`test-aquarium-qa-user-answer.ts`要求Care19 draft直接KB；`test-aquarium-qa-formal-outage-source-gate-20261203.ts`要求Care19初步安全回答 `qualityGate:fail`（新契约改为review且无KB）；此前物种资料不足的旧文案断言亦FAIL。未扩大至 `composeSourceBoundCareObservations` 和 `composeRoutineCurrentGuideFirstAnswer` 两条独立的Care快路径，不能宣称所有Care已修；前端风险标记、百炼403配额、正式Writer+Reviewer四域28秒及Safari/受保护Preview/Production仍待验收。证据 `evals/AQUA_T3_CARE_OPERATION_ADMISSION_P0_20261203.json`。下一项T3只读审计其余Care快路径，T0另登记唯一写入。

### 2026-12-03 · T0 唯一 Care 操作接纳修复登记
**2026-12-03 · T0 登记 `T3-RAG-CARE-OPERATION-ADMISSION-P0-01` 唯一源码任务**：只读实证：Care18、09、21、10 当前 `careGuideVersionManifest.reviewStatus=unverified`，对应 Care 操作 `reviewStatus=draft`，`careActionReviewRegistry` 无真实Reviewer签核/段落定位；但正式 `answerAquariumQuestion` 返回 `kb_answer`、`qualityGate` 缺失、可见来源0、grounding含pending单元，并下发部分执行步骤。根因 `retrieval.index.ts` 将未审动作设为 `direct_answer/executable`（仅区分治疗阈值/剂量是否需要特别审核），`aquarium-qa-care-grounded-rail.ts` 只验SHA和执行标志，不验真实action Reviewer；`reviewedCareCitationsForUnit` 则另行严格校验，所以答案权限与引用权限分裂。Care19旧rail要求原文必须含“禁止用自来水直接冲洗生化陶瓷环”，当前现行指南是“不要用未经除氯的自来水强冲承担生物过滤的滤材...”，旧测试与当前SHA不一致，不能通过恢复过时文案提高权限。仅允许T3修改现有快速回答rail、正式answer-service及新增离线/Express SSE精准测试，复用原 `careActionReviewRegistry/getCareActionEvidence/hasCareReviewPassageLocators`；逐动作批准才能以该动作原文作为KB可执行建议，未签核操作不能自动 `kb_answer`。持续追咬、浮头、滤材、换水、白点须保留相关、保守、有用的初步观察与风险提示，但明确 `answerMode:null`、`qualityGate:review|fail`、不可伪造出处、不得给未经审核的转缸/加药/清洗等步骤；必要导航 `open_care` 仅链接不授权。预期会改变旧断言，逐项记入证据，不改原科学审批系统，不为了测试强行批准。当前存储仅约3.0GiB，禁增大工作树或大型构建。证据 `evals/AQUA_T3_CARE_OPERATION_ADMISSION_P0_20261203.json`。

### 2026-12-03 · T3 外部证据模型失败门禁验收结果
**2026-12-03 · T3-RAG-EVIDENCE-OUTAGE-P0-01 本地定点修复 PASS，Production 仍 BLOCKED**：正式 `answerAquariumQuestion` 模型失败后的 `evidence_answer` 不再将上游错标 `direct/supports` 的外部摘录通过 `fallbackDraft` 作为独立审核事实发布；现在 `answerMode:null`、`qualityGate:fail`、空来源与 grounding，并提供无科学授权的谨慎首步。已审核物种／繁殖专项、保守夜间观察和正常成功 Writer 路径保持独立。`scripts/test-aquarium-qa-evidence-outage-gate-20261203.ts`：水草与水质两组跨域错配2/2阻断、相关外部资料但 Writer 失败亦不假冒已审、夜间正常模型生成原引用保留、原 Care 安全首答及真实本地 Express SSE 全 PASS，0 付费模型调用；原KB故障回退、独立 Reviewer 负例、25项RAG契约、SSE、繁殖专项等 PASS；API/前端 TypeScript 和 Authority 精确文件范围 PASS。**旧失败断言不得隐瞒**：HLLE 外部证据模型失败旧测试要求 `evidence_answer` 和引用，已与安全降级新契约冲突；旧外部不确定性测试在“不能肯定完全正常”的否定措辞触发此前的危险输出门禁；外部量化忠实度回归要求固定“不建议连续照明24小时”文字，实际已有安全不同表达；Care19未签核指南KB预期及物种资料不足文案旧回归仍待独立裁决，不为让旧断言变绿而提升科学／操作权限。Care18/19 指南未签核但 Care18 仍可返回KB安全操作，V2 `citation_only` 合成 ID，百炼 `403 insufficient_quota` 及真实四领域28s验证仍为独立阻断。无科学、生产DB、Preview/Production写入。详见 `evals/AQUA_T3_EVIDENCE_OUTAGE_P0_20261203.json`。下一项由T0只读核查 Care 审核权限与安全答复契约，然后精确分配唯一写入。

### 2026-12-03 · T0 登记唯一 T3 evidence_answer 故障回退 P0
**2026-12-03 · T0 登记唯一 T3-RAG-EVIDENCE-OUTAGE-P0-01**：原T3只读审计复现，水草新叶缺铁问题若上游外部候选误标 `direct/supports` 却实际给出鱼类夜间休息内容，Writer 被隔离故障注入后，正式 `answerAquariumQuestion` 的 `evidence_answer` 通用 `fallbackDraft` 会直接复述错配外部内容，保留 external grounding 与外部引用，且 `qualityGate` 缺失。只允许 T3 修改正式回答服务及新增一份真实 Express SSE 负向回归，限 Writer 失败后的外部事实接纳：无独立直接结论审核时 `answerMode:null`、`qualityGate:fail`、无未审核引用/grounding，给实际能执行的非诊断首步；保留源边界清晰的已审物种/繁殖特殊安全分支，避免破坏模型成功后的正式引用链路，不为特定题目硬编码正确答案。用两个跨域错配、一个外部直接来源但 Writer 失败的负向、一个旧安全首答正向、实际 SSE、TypeScript/Authority 回归验收；同时记录已知旧 Care18/19 Reviewer 权限缺口，不借本任务扩权。0 付费模型调用、0 科学/数据库/Production 修改。证据 `evals/AQUA_T3_EVIDENCE_OUTAGE_P0_20261203.json`。

### 2026-12-03 · T3 正式 RAG 模型故障回退 P0：定点验收收敛
**2026-12-03 · T3 正式 API Writer 故障回退 P0 定点验收 PASS，Production 继续 BLOCKED**：模型 403/未完成生成时，原通用 `kb_answer` 回退会把同一浑浊水质问句误检到的 `care_09`/`care_33`/`care_34` 等 `reviewStatus=pending` 内容拼成“鱼浮头、母鱼临产、脊柱弯曲”，且无 qualityGate。现于 `apps/api/src/aquarium-qa-answer-service.ts` 的通用 KB Writer catch 中 fail-closed：当没有现有独立可用的来源固定 Guide／物种／日常／繁殖首答时，返回 `answerMode:null`、`qualityGate:fail`、空 sources/grounding 和保守首步核查建议；不再引用相似待审资料。若检索前两条为同一高匹配 Care 专题，可保留“查看养护指南”的**导航**，但不能升级为已审核知识或操作许可。新增 `scripts/test-aquarium-qa-formal-outage-source-gate-20261203.ts` 覆盖原浑水错误问句、未经特制的同义问法、Care19 待审专题仅导航、已存在 Care18 安全首答、真实 Express SSE qualityGate 失败及0外网模型请求，全部 PASS。之前 T3 两组显性危险 Writer 拦截与隐性主张接纳负向测试、25项 RAG 契约、SSE、6项现行指南首答、温度数值保护、过滤断电与供氧、5项观察回退、繁殖专项等定点回归 PASS；API/前端 TypeScript PASS，原Authority精确范围 PASS。**未通过的旧测试需单独裁决**：`test-aquarium-qa-user-answer.ts` 现在首先因要求未签核 Care19 返回 `kb_answer` 而 FAIL（此前另有“生化陶瓷环/陶瓷环”文案期望）；`test-aquarium-qa-species-intent-fallback.ts` 的“没有拿到足够可靠的资料”不匹配旧文字正则也 FAIL，尚未归因于本任务。不能取消审核以迎合旧断言。仅修已复现的通用KB故障分支，不宣称 evidence_answer 等其他故障回退全修复。外部百炼首选 `403 insufficient_quota`（另外两备用模型HTTP403，未独立核实错误代码）、真实成功 Writer+Reviewer 28秒性能、Safari、受保护Preview、Production仍是阻断。0次本次付费模型调用；0科学/Production写入；证据 `evals/AQUA_T3_FORMAL_OUTAGE_SOURCE_GATE_P0_20261203.json`。下一项T0只读核对其他回退分支与旧验收契约，再单独处理外部模型额度与真实端到端验收。

### 2026-12-03 · T0 登记正式 RAG 模型故障回退安全接纳
**2026-12-03 · T0 唯一 T3 正式 API 模型故障回退 P0 写入登记**：真实正式 Express SSE 中，家庭淡水缸浑浊问题首选与两备用百炼模型全部 HTTP 403（首选单独确认为 `insufficient_quota`），3.49s 返回 `kb_answer` 却包含浮头、母鱼临产、脊柱弯曲，0可见来源、无qualityGate。对同一问题注入生成失败可确定复现：检索Top3 `care_09`/`care_33`/`care_34` 均 `reviewStatus=pending`，原 `fallbackDraft` 把无关 Care 文字当作答复，`completeMissingCareAnswerDimensions` 补句；未走 Writer 独立审核。T3-RAG-FORMAL-OUTAGE-SOURCE-GATE-P0-01 独占写入仅 `apps/api/src/aquarium-qa-answer-service.ts` 与新 `scripts/test-aquarium-qa-formal-outage-source-gate-20261203.ts`；优先解决已复现的未审核/无关资料拼接及误标 `kb_answer`。模型失败且无可直接采用的已审Care/物种/常规首答时，必须返回相关、保守且可操作的基础核查建议，附明确 `qualityGate:fail`，`answerMode:null`，不携带不相关来源或grounding；继续保留已有已审源支撑的安全指南、物种、常规、繁殖专用回退；不硬编码单一题目，不修改科学审批、模型配置或付费调用。验收水质真实故障复现、同义未见题、正常已审分支、正式SSE、类型与原安全回归，精确范围且原Authority封存。新证据 `evals/AQUA_T3_FORMAL_OUTAGE_SOURCE_GATE_P0_20261203.json`。正式四领域成功模型+Reviewer/28秒、外部额度、移动Safari、Preview与Production另验收。

### 2026-12-02 · T3 正式独立主张接纳：定点验收与发布阻断
**2026-12-02 · T3-RAG-INDEPENDENT-CLAIM-ADMISSION-01 本地定点验收PASS，正式模型效果仍BLOCKED**：正式 `answerAquariumQuestion` 已接入原V2独立引文核验适配层：只从同轮已审核 `direct_answer` 来源构建候选，Reviewer逐主张核验后还需同源连续原文引用校验；最终只保留经验证原文，不用来源相关性给模型推断升级，真实原文也不自动批准加药、加鱼或设备操作。缺来源、来源 `citation_only`／待审、Reviewer伪造引用/误判、失效/超时均安全降级；Reviewer预算最多7秒，总Express截止28秒。隔离真实服务+Express SSE：原隐性无证据结论2/2阻断，已审原文正向保留，来源/操作权限与延迟负例PASS；旧显性危险2/2＋变体2/2＋谨慎回复2/2回归PASS；25项基础RAG、SSE、常规指南6例、温度数值、V2引用、11项追问及API/前端TypeScript均PASS。**限制**：测试使用受控Reviewer回执而非实际付费模型；四领域真实首答、实际外部证据接纳率、28秒全链路、成本与用户体验未验收；缺乏合格来源时回复可能安全但信息量不足。`test-aquarium-qa-user-answer.ts` 原有“生化陶瓷环/陶瓷环”文字断言仍FAIL，Care03旧HTTP断言待单独处理。原Reviewer→Field Authority不变，0科学/生产写入，远程Preview/Safari/Production未发布。证据 `evals/AQUA_T3_INDEPENDENT_CLAIM_ADMISSION_20261202.json`；下一项T3只读核对正式API真实首答阶段耗时及正向质量，再由T0登记后续唯一写入。

### 2026-12-02 · T0 登记正式 RAG 独立逐主张接纳任务
**2026-12-02 · T0 唯一 T3-RAG-INDEPENDENT-CLAIM-ADMISSION-01 已登记**：正式 `answerAquariumQuestion` 仍可把温和但无直接证据的“水绿=硝化成熟”“尾鳍异常更像细菌感染”输出为 `kb_answer`；新注入负例2/2复现。原V2 `checkAquaV2CitedDraft` 仅审核带逐句引用的稿；无引用则模型Reviewer调用0、用户稿不变；`reviewAquaV2FinalClaimScope`只读，返回changesToUserAnswer=0。T3唯一写入范围：原 `apps/api/src/aquarium-qa-answer-service.ts`，新T3适配器 `apps/api/src/aquarium-qa-final-claim-admission.ts`，新回归 `scripts/test-aquarium-qa-independent-review-admission.ts`；复用旧V2严格引文与证据模块，不编辑旧源码、不另建Field Authority。先映射每条模型主张与同轮已审真实来源，再由独立Reviewer核验原文、数字、条件和因果；未审核／超时／拒绝时只保留低风险可证实内容，禁止未经许可的加药、加鱼和设备操作；区分用户原话、来源事实、模型推断。Reviewer必须受Express28秒总预算约束，不能在超时后继续付费调用。验收：两组新隐性错误2/2阻断、原T3负例不回归、合法来源支持的正向结果与真实现有安全提醒保留、无来源及伪来源/Reviewer错判不升级、SSE/类型/原Authority PASS。实际付费模型与Safari、受保护Preview、Production另验收，不强制调用。证据`evals/AQUA_T3_INDEPENDENT_CLAIM_ADMISSION_20261202.json`。

### 2026-12-02 · T3 定点 Writer 最终审核门禁验收
**2026-12-02 · T3 正式 RAG 定点失败关闭已完成（本地验收，通用 Reviewer 未验收）**：仅改 `apps/api/src/aquarium-qa-answer-service.ts` 并新增 `scripts/test-aquarium-qa-claim-gate-p0-20261202.ts`，对未审核 Writer 的无依据绝对判断、放弃必要核查和擅自加药／加鱼等实际操作在最终答复前 fail-closed。原两组负例 2/2 阻断、变体 2/2 阻断、谨慎表达 2/2 保留；真实本地 Express SSE 输出 `answerMode:null`＋`qualityGate:fail`，无错误原文和无关来源。API/前端 TypeScript、SSE、25题基本契约、6个已审指南场景、温度数字保护、11条追问等关键回归 PASS。**限制**：它是规则化临时屏障，不是对所有主张的独立语义 Reviewer；正式真实模型首答四领域28秒性能、Safari/受保护 Preview/Production均未验收；`test-aquarium-qa-user-answer.ts` 仍有“生化陶瓷环”vs“陶瓷环”的旧文本断言 FAIL，Care03 旧HTTP期待也待独立调整，不能声称完整回归 PASS。来源、Field Authority、混养Domain、鱼缸库存和Production数据库零更改；未发起付费模型请求。证据 `evals/AQUA_T3_RAG_CLAIM_GATE_P0_20261202.json`。下一步 T3 只读核对正式独立逐主张Reviewer契约和正式API阶段耗时，T0另分配唯一后续任务。

### 2026-12-02 · T0 登记唯一 T3 RAG 最终审核修复
**2026-12-02 · T0 唯一 T3 正式 RAG 最终审核缺口修复登记：** 先前正式 `answerAquariumQuestion` 注入错误 Writer 主张的两条负例均保留无依据的确定性结论、原因和越权操作，仍返回 `kb_answer`；需先在最后下发前 fail-closed。仅允许 T3 修改 `apps/api/src/aquarium-qa-answer-service.ts` 与新增 `scripts/test-aquarium-qa-claim-gate-p0-20261202.ts`，对明确未经授权的绝对诊断／现实操作予以阻断，不新增来源许可，不改混养科学或 RAG Runner。2/2 负例及同义变体必须阻断，正常已审回答、否定安全建议、SSE、TypeScript 不回归；程序化拦截不等于通用独立语义 Reviewer。正式模型调用、28秒性能、Safari、受保护 Preview、Production 均不在本次写入范围，另行验收。证据 `evals/AQUA_T3_RAG_CLAIM_GATE_P0_20261202.json`。

### 2026-12-02 · T0 全项目用户链路与RAG审计结论
**2026-12-02 · T0 全项目真实用户链路＋RAG 审计（只读）**：原Authority PASS/HEAD500e60f，已核实选鱼→切缸→保存备选（鱼种、数量、生命阶段）→刷新显式恢复→修改B缸温度→返回原组合的本地Chrome用户链路；来源evals/AQUA_T6_USER_FLOW_SAVE_RESTORE_20261202.json。RAG方面：基础契约25例/正式SSE心跳截止与断流/独立上下文追问11例PASS，桌面与移动模拟SSE两轮UI PASS；但G3真实本地4领域4/4约28s未完成，正式Express API的全新四域首答/来源/独立Reviewer/耗时尚未验收。3135的QA是独立uvicorn实验服务，不等于正式API；Care03 HTTP回归旧期待kb_answer与当前审签待审导致的answerMode:null冲突，不应绕过审核。当前本地390px实际RAG入口被preview版本浮层挡住，桌面可点；Care页 targetTemperature缺省被转成25°C并送进RAG上下文，属高优先代码风险；Search走JSON+错误转普通回答，Care走SSE，用户体验不一；Care/Search读取当前缸快照useMemo[]可能过期。正式默认answerAquariumQuestion用生成+程序化限制，不等于已独立签核的通用Reviewer；独立Reviewer仅在特殊本地 canary/G3实验中可见。强制延后远程Preview/Production发布，先由T3只读定位正式API首答First Divergence，再由T0按精确Owner分配P0修复。因Mac本机磁盘仅余约3.7GiB，禁止无边界额外Chrome测试/清理受保护资源。详见evals/AQUA_T0_END_TO_END_USER_FLOW_RAG_AUDIT_20261202.json。

### 2026-12-02 · T6 最终用户操作闭环验收 · Chrome PASS
**2026-12-02 · T6 家庭用户操作与保存恢复链路实际验收完成（本地Chrome PASS）**：T5将混养目标tank URL精确随用户选择更新，B→A→刷新A及A→B→刷新B于1280/390 Chrome均PASS；T4沿用LocalAppState原子保存按鱼缸最近一份混养备选，含fishId/quantity/lifeStage，保存失败全键回滚；T5原“保存备选（不入缸）”及“恢复上次方案”已接入，桌面/手机真实页面验证红绿灯8成体、宝莲灯6幼体保存→刷新→显式恢复，A缸不能读取B缸草稿，真实A缸原住6条不变/B缸仍空。T6另真实打开B缸参数设置，修改24→25°C、点击保存后回原B缸＋原两鱼混养页，再恢复B草稿PASS；没有自动放养、科学门禁变更或React错误。当前最新本地Aqua3135版本97040c1fe974，来源三文件SHA与全Job收于 evals/AQUA_T6_USER_FLOW_SAVE_RESTORE_20261202.json。限制：只有每缸最近一份本机草稿，无跨设备同步；真实实体Safari、三鱼完整草稿浏览器、远程受保护Preview、Production尚未验收或发布，需独立阶段完成。Authority原流程单写入已封存，Host技术互斥未实施，现无写入者。

### 2026-12-02 · T4+T5 保存、刷新、恢复 · 本地桌面/移动PASS
**2026-12-02 · T4/T5 完整混养备选方案闭环本地验收PASS**：本次沿用 LocalAppState v1，按选定目标鱼缸只保存最新备选方案（鱼种ID、数量、生命阶段、保存时间）并与现有wishlist原子保存；界面“保存备选（不入缸）”已写结构化草稿，原“当前待测物种”区新增“恢复上次方案”入口。真实隔离Chrome桌面1280和移动390均完整验证红绿灯8条成体＋宝莲灯6条幼体保存→刷新→显式恢复原数量和阶段，切换A缸不会读取B缸草稿，返回B可恢复，原A缸6条库存和B缸0条都不受影响。原保存失败原子回滚、旧收藏兼容、11项鱼缸状态与TS编译/Authority检查PASS。没有新增科学事实/正向PairRule/用户实际入缸许可。当前只在本浏览器本机保存每个缸最新一份，不保证跨设备云同步；鱼缸参数仍从实际缸读取，恢复后由原引擎重新计算。Safari、实际鱼缸设置保存返回、受保护Preview、Production仍未验收/部署。证据evals/AQUA_T4_FULL_COMPAT_DRAFT_20261202.json与evals/AQUA_T5_FULL_COMPAT_DRAFT_UI_20261202.json，当前本地代码指纹97040c1fe974。

### 2026-12-02 · T0 T5 混养完整方案UI保存与恢复
**2026-12-02 · T0 T5 衔接 T4 完整方案保存与恢复：** T4-FULL-PLAN-STORE-01原Authority seal PASS后，新版LocalAppState提供saveCompatibilityDraft/getSavedCompatibilityDraft及同事务wishlist保存、按目标鱼缸隔离最近方案、失败回滚，结构含fishId/quantity/lifeStage。现仅T5-FULL-PLAN-UI-01将现有混养结果页“保存备选（不入缸）”接入这份结构化草稿，并在原“当前待测物种”区增加一个“恢复上次方案”小入口，不新增独立模块。恢复只采用准确目标鱼缸的草稿和有效物种，重置数量/阶段后自动复算原Domain；禁止自动记录已有鱼、修改Aquarium.fishes、跨缸错载和科学结果提升。精确源码只src/components/CompatibilityRiskCalculator.tsx，候选用户数据已存在时仍显示收藏、当前缸绑定，桌面1280/移动390隔离Chrome真实保存→刷新→恢复数量8/6和成体/幼体→实际缸不变。Owner T5 受控写入后原Authority seal，证据evals/AQUA_T5_FULL_COMPAT_DRAFT_UI_20261202.json；Safari/远程Preview/Production仍独立验收。

### 2026-12-02 · T4 完整备选方案存储 · 定点验收完成
**2026-12-02 · T4 完整备选混养草稿持久化本地验收 PASS**：沿用原LocalAppState v1可选compatibilityDrafts，单目标鱼缸保留最新草稿（fishId/quantity/lifeStage、savedAt，空缸也可存），旧数据正常读回；与wishlist合并在同一次原子LocalStorage保存中，配额/最终key写失败时全键回滚，不碰Aquarium.fishes也不改变实际入缸权限。原服务 src/services/storage/local-app-state.ts 和原收藏测试 scripts/test-favorites-service.ts 精确T4变更。A/B分缸草稿、数量8/6、成体/幼体、异常数量拒绝、收藏兼容和模拟失败回滚全部通过，TypeScript与11项鱼缸状态PASS。当前产品按钮尚未接入，T5下一独占窗口才从实际页面保存与恢复；不宣称UI已验收。证据evals/AQUA_T4_FULL_COMPAT_DRAFT_20261202.json；云端和Production不写入。

### 2026-12-02 · T0 完整备选方案保存恢复：T4 数据契约
**2026-12-02 · T0 第二步：已有混养草稿持久化 P0**。只读证据确认现有“保存备选（不入缸）”仅调用本地 favorites 的 wishlist species ID；数量selectedQuantitiesById、计划生命阶段plannedLifeStageById、目标tank未存储；页面state刷新与关闭浏览器无法无损恢复整套混养方案。现沿用 LocalAppState 的版本1可选字段增加“每目标鱼缸最新备选草稿”结构，不建第二套数据库/审核架构；T4-FULL-PLAN-STORE-01 仅负责 src/services/storage/local-app-state.ts 和原 scripts/test-favorites-service.ts，严格校验每个speciesId数量/生命阶段，目标tankId可为空，草稿只作计划不更改水体科学判断或Aquarium.fishes。原多键保存事务失败自动回滚，含并入wishlist需使用同一次LocalAppState写入；测试A/B两缸草稿隔离、普通收藏兼容、未授权入缸0、失败回滚和旧数据读取兼容。之后T5再单独精确接入现有UI按钮与“恢复上次方案”入口，恢复数据仍须再次计算当前真实鱼缸条件和安全规则，不能自动批准入缸。当前其他T5切缸问题已完成；实体Safari/远程Preview仍暂缓。证据evals/AQUA_T4_FULL_COMPAT_DRAFT_20261202.json。

### 2026-12-02 · T5 切缸URL与刷新恢复 · Chrome PASS
**2026-12-02 · T5 切缸刷新恢复修复实际完成：** 修改仅src/pages/Encyclopedia.tsx，在混养目标鱼缸下拉选择时同步URL tank ID（replace，不增加历史），并允许普通混养路由按 URL 恢复目标。实际隔离Chrome桌面1280和移动390均复现并验证B→A→刷新A、A→B→刷新B，保持mode/source/species不变。备选物种收藏保存与刷新读回PASS；原A缸6条不变/B缸0条不变，未自动入缸。TypeScript、原 Authority所有角色负例 PASS。证据evals/AQUA_T5_TANK_SWITCH_URL_PERSIST_20261202.json，最新本地指纹266e34b5750b。用户完整混养方案数量与生命阶段仍是另一个真实缺口，由T4单独读取现有Schema后再开发，不能把收藏鱼种等同完整计划。Safari／实际设置页保存返回／远程Preview/Production仍 NOT_TESTED/NOT_DEPLOYED。

### 2026-12-02 · T5 切缸后刷新恢复 · 当前单项修复
**2026-12-02 · T0 T5 用户操作／保存恢复闭环首项：** 已用本地3135当前源码的真实隔离Chrome复现混养源设置返回路由参数tank=B，切换下拉至A后onAquariumChange={setTargetAquariumId}仅改变内存React状态，URL仍tank=B，reload恢复B，任务T5-TANK-SWITCH-URL-WRITE-01。唯一源码写入文件src/pages/Encyclopedia.tsx，仅在混养视图处理受控选择事件同步当前准确鱼缸ID到URL、保持species/source/其它查询参数并用replace不污染历史；原已有鱼缸参数、库存/审核/实际入缸API不变。继续用隔离存储验证A/B双向切换、刷新、收藏保存、从设置页返回后仍准确及无误入缸。独立全混养方案草稿持久化不在本任务范围，后续T4另立精确任务。浏览器和TypeScript PASS后再seal；远程Preview和Production仍不发布。证据evals/AQUA_T5_TANK_SWITCH_URL_PERSIST_20261202.json。

### 2026-12-02 · T5 多水体家庭展示已验收
**2026-12-02 · T5 已审核多水体家庭展示完成（本地真实浏览器 PASS）**：486种全量扫描10种有reviewed淡水+汽水水体记录，生活环境基础值显示淡水，下方小字“另有汽水环境记录，不代表家庭饲养需要加盐”，区分野外出现记录与家庭操作建议；原始科学waterTypes及混养引擎未改。孔雀鱼sp_0436和白云金丝sp_0434作为正反样本，3135本地当前源码Chrome桌面1280与移动390均通过，React无异常、TypeScript和原Authority PASS，代码指纹eeb1ab035e62；证据evals/AQUA_T2_WATER_ENV_DISPLAY_20261202.json、evals/AQUA_T5_WATER_ENV_DETAIL_20261202.json。Safari、远程受保护Preview、Production均未验收或部署。切缸URL与刷新问题是另一个待办，不混写。

### 2026-12-02 · T0 精确 T5 水体说明接入结果卡
**2026-12-02 · T0 授权 T5 展示双水体说明：** 上一 T2-WATER-ENV-DISPLAY-01 已在原 Authority seal PASS：10/486 已审淡水+汽水物种从服务取得环境=淡水、environmentNote=“另有汽水环境记录，不代表家庭饲养需要加盐”，Domain scientific waterTypes 原样保留。T5-WATER-ENV-DETAIL-01 的唯一 UI 业务源码是 src/components/CompatibilityRiskCalculator.tsx，精确插入基础信息卡环境行的小字并保留参考/已审标签、布局、原表格六字段；不硬编码种名、不加另一张卡。原测试由 T2 保留；T5 在隔离浏览器3135检查孔雀鱼展示小字和单淡水物种不显示不相关提示。T5需把真实测试写入evals/AQUA_T5_WATER_ENV_DETAIL_20261202.json和既有交接后原Authority seal；T1/科学与生产不变。另一个T5切缸后刷新问题仍独立待办，不能合并写。

### 2026-12-02 · T2 多水体事实与家庭养护展示区分完成
**2026-12-02 · T2 多水体显示数据修复完成：** 全库486种中10种已审 freshwater/brackish 物种（含孔雀鱼）不再把两种出现环境并列为家庭日常养法；service 返回简洁“淡水”及单独 environmentNote“另有汽水环境记录，不代表家庭饲养需要加盐”。未声称正式推荐加盐/推断盐度，无科学来源水体类型、温度、pH、GH、混养判定/实际入缸的改动。10/486逐种回归、多水体适配、8组两三鱼、science gate、TS noEmit 全通过；T5 需要独立接入页面小字。下阶段唯一T5-WATER-ENV-DETAIL-01精确文件 src/components/CompatibilityRiskCalculator.tsx，另行注册不得并行。证据 evals/AQUA_T2_WATER_ENV_DISPLAY_20261202.json。

### 2026-12-02 · T0 家庭环境展示口径统一
**2026-12-02 · T0 分配家庭饲养环境展示统一修复：** 全量486种真实物种中，10种已审水体记录出现“淡水 / 汽水”，包括sp_0436孔雀鱼及清道夫、大鳍鱊、棒花鱼、麦穗鱼、大刺鳅、红宝石鱼、刺鳅、黄金灯、高体鳑鲏。来源waterTypes包含freshwater+brackish，通常代表出现环境，不自动等于家庭推荐加盐。T2-WATER-ENV-DISPLAY-01 精确源码仅src/services/compatibility/compatibility-species-overview.service.ts与scripts/test-aqua-compatibility-species-overview-20261130.ts，提供淡水简洁展示和独立已审汽水记录提示，保留原科学证据与Domain。T5随后另行独占前端结果卡显示和物种详情一致性。切缸 URL 问题仍留T5队列，不与当前任务混改。最新本地Aqua3135验收，无Production/远端Preview发布。证据evals/AQUA_T2_WATER_ENV_DISPLAY_20261202.json。

### 2026-12-02 · T6 本地预览来源归一（唯一最新入口）
**2026-12-02 · T6 Aqua 本地预览版本归一（LOCAL PROVENANCE VERIFIED）**：唯一最新源码本地入口为 http://127.0.0.1:3135/encyclopedia?mode=compatibility，端点 http://127.0.0.1:3135/__aqua_local_preview_version 返回 local-worktree d299374cb79f，已独立 SHA-256 计算核对六份产品 UI 源码完全一致，且 3135 对 T4 local-app-state.ts 与 T5 CompatibilityRiskCalculator.tsx 返回当前修改代码。页面另示 Git 500e60f9 是原HEAD基线，不是包含Dirty修改的版本号；已为九项关键源码另存独立综合SHA（见证据 evals/AQUA_T6_PREVIEW_PROVENANCE_20261202.json），避免混淆。当前 /compatibility 会按 src/App.tsx 正式路由重定向到图鉴混养页，需 source=tank-settings-return 与准确tank/species查询才从设置返回恢复原组合；之前把3135误判为旧预览的结论已纠正。3140是旧P0-2 v2构建，5173为FSNow，不代表最新 Aqua，未覆盖或停机。真实隔离Chrome在3135核验当前页面两鱼+B缸、备选保存、刷新读回与鱼缸不被误写 PASS；同时重现切换B→A后URL仍绑定B、刷新退回B的真实用户缺陷，归 T5-TANK-SWITCH-URL-READ-01 后续单独修，版本核验不掩盖该FAIL。未重跑实体Safari，未独立验收鱼缸设置真实保存返回；没有Git commit/push、远程受保护Preview或Production部署。这次只封存版本归属和真实QA，不修改产品逻辑；T0下一轮分配精确Owner与文件范围。

### 2026-12-02 · T4 保存事务回滚 · 本地验收完成
**2026-12-02 · T4 保存失败恢复（本地回归 PASS，最新浏览器仍待验收）**：已在原 Authority 精确T4范围内修复 src/services/storage/local-app-state.ts 的多键本地保存部分提交：主状态最后提交；任意一键写失败按已保存旧值逆序回滚；同步和700ms延迟保存共用同一持久化操作，失败诊断自身异常不掩盖原数据恢复。扩展既有 scripts/test-favorites-service.ts，模拟中途wishlist镜像与主状态写失败及延迟失败+重试，全键原值保持、异常明确且正常读回 PASS；双鱼缸目标绑定/返回、原仓库配额负例、TypeScript tsc --noEmit 和原角色 Authority 检查 PASS。源码/测试两文件SHA及完整证据见 evals/AQUA_T4_SAVE_RESTORE_20261202.json。隔离浏览器实际尝试未完成：3135运行旧版本 d299374cb79f，将 /compatibility 重定向到图鉴页且未恢复 URL 物种，等待保存按钮超时；5173 实际是 FSNow，不能借用。当前新源码的真实点击、保存、刷新、切缸回归均明确 NOT_TESTED，不宣称上线或整条闭环 PASS。现有收藏只持久化物种 ID，并不存储完整混养方案的鱼缸ID/数量/生命阶段；属于待明确的产品缺口，不自动新建独立系统。下一 T6 仅只读定位可信最新 Aqua Preview 和路由版本，随后恢复 T4 真实浏览器验收，T0 再分配精确后续写入。无科学审核、真实入缸、云数据库、Git提交或Production变更。

### 2026-12-02 · T0 为 T4 保存失败恢复分配任务
**2026-12-02 · T0 安排 T4 实际存储失败恢复 P0**：在隔离 LocalStorage 内复现：一次收藏操作写 canonical aqua state 成功，第二键 aquariums 写失败，调用者收到保存失败异常，但 canonical wishlist 实际持久化新候选；出现 partial write/report mismatch。正常收藏＋双鱼缸选中返回测试 PASS。根因在现有 src/services/storage/local-app-state.ts 一次事务多键顺序写入、失败未回滚，且 debounce 分支复制同样逻辑。先由 T6 在原 scripts/aqua-authority-preflight.mjs 精确分配这一个存储文件及原 scripts/test-favorites-service.ts 的 T4 所有权，不改其他业务。随后仅 T4-SAVE-ROLLBACK-01 在这2文件实现“同一次保存失败时恢复此前各键与原鱼缸，不能静默成功；成功时收藏读回、切缸、返回目标绑定不受损”之最小修复与负例回归；浏览器仍需明确独立证据，禁止以单测代替真实 Safari。T1 来源审批不阻断本产品修复，不动科学与真实放养许可。证据 evals/AQUA_T4_SAVE_RESTORE_20261202.json。

### 2026-12-02 · T5 创建鱼缸入口修复 · 本地测试 PASS
**2026-12-02 · T5-TANK-CREATE-ENTRY-01 本地工程交付（等待真实浏览器验收）**：修复混养只选一鱼且未建立鱼缸时「新建我的鱼缸」实际误进总览的问题；原页面已有 onCreateTank，现优先执行建缸回调；只有缺少建缸回调时才用 onViewAquarium 总览兜底，并同步「打开我的鱼缸」文案，两个回调皆无则禁用按钮。精确业务文件仅 src/components/CompatibilityRiskCalculator.tsx，SHA-256 99974087…→219daffb…；Domain、科学、数据存储零修改。无浏览器源码/回调/路由静态门禁 PASS，双鱼缸选定目标与返回契约 PASS，鱼缸状态 11/11 PASS，操作建议与两鱼三鱼安全回归 PASS，文档角色与越权负例 PASS，npm run lint/tsc --noEmit 退出0。用户明确暂缓浏览器/Safari，本轮点击、真实保存与刷新 E2E 均 NOT_TESTED，不能宣称产品完整验收或生产发布。下一 T4 只读核对备选保存→刷新读回→鱼缸数据未被误入缸，找首个真实缺口后由 T0 分配唯一小范围写入。证据 evals/AQUA_T5_CREATE_TANK_ENTRY_20261202.json。

### 2026-12-02 · T0 恢复混养用户操作闭环：唯一 T5 写入
**2026-12-02 · T0 产品 P0 定点写入：混养单物种创建鱼缸入口**。首个源码级可复现的用户操作缺陷：当 selectedAquarium 缺失，src/components/CompatibilityRiskCalculator.tsx 单物种按钮显示「新建我的鱼缸」但执行 onViewAquarium()，完全忽略已由 src/pages/Compatibility.tsx 和图鉴入口传入的 onCreateTank。预期：创建回调存在时进入已有建缸流程；仅缺创建回调而总览回调存在时显示匹配的总览入口。Owner T5，唯一允许业务文件 src/components/CompatibilityRiskCalculator.tsx，其余仅既有四份交接文档及测试证据 evals/AQUA_T5_CREATE_TANK_ENTRY_20261202.json。测试：新增无浏览器的入口静态约束检查、现有路由/保存回归、完整 TypeScript；实际Safari/浏览器点击按用户要求 NOT_TESTED。T1 原来源审核仍只读，任何科学审批/PairRule/真实加鱼权限/Production 均不变。

### 2026-12-02 · T6 回归完成／T1 证据准备（只读）
**2026-12-02 · T6 单项回归关闭／T1 直接配对来源只读核查：** 已修复操作建议测试的三项旧预期：规范化物种排序不等于输入顺序、单物种8条满足群游不等于跨物种混养绿灯、已存四鱼缺直接正向PairRule时不可将捕食脆弱性谨慎直接升级为可入缸结论。仅改原 Authority 逐文件 T6 归属及 `scripts/test-compatibility-action-specificity.ts`，未改 Domain、科学来源或许可。操作建议回归 PASS、真实两鱼/三鱼8/8 PASS、正向proof和备选安全 PASS、60种1770组理论初筛 PASS、七角色负例 PASS、`npm run lint` TS0 PASS；浏览器/Safari本轮按用户决定 NOT_TESTED。T1已只读核对 `sp_0468__sp_0469` 金三角灯＋喷火灯 AquaInfo 原始明确配对提及及原始 SHA，商业复用权未获批、生命周期／长期同缸独立科学审核未通过；原 Reviewer 回执 `REVIEW_FAILED_CLOSED` 且可能收费，禁止自动重试。真正批准的正向PairRule仍0；无生产、无部署。原证据登记：`evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。

### 2026-12-02 · T0 单写入任务：操作建议旧回归修复
**2026-12-02 · T0 关闭 T6 只读验收并授权单项测试修复：** T6-P0-ACCEPT-01 已取得真实 8/8 两三鱼Domain测试 PASS、60种家养鱼1,770组理论初筛 PASS；独立脚本 `scripts/test-compatibility-action-specificity.ts` 在第42行对 `assessmentItems` 固定输入顺序假设 FAIL；`normalizeCompatibilityItems` 实际按物种ID规范化，现有失败属于旧测试断言，不是已经证实的混养用户逻辑故障。T0 现将唯一写入任务切换为 `T6-ACTION-REGRESSION-01`，精确源码路径仅 `scripts/aqua-authority-preflight.mjs` 的单条测试归属校验和 `scripts/test-compatibility-action-specificity.ts` 的断言修复；另可更新既有 BACKLOG/CURRENT_STATE/ACCEPTANCE/.ai/CHANGELOG 和本 T6 既有证据记录。必须先以原 Authority --check-task-scope --task-id=T6 验证，测试 PASS 且无其他源码修改后才 --seal；不以假绿灯修科学规则。下一项只读科学交接 T1：金三角灯＋喷火灯已存在直接配对来源逐项核对原站许可、字段适用情境、冲突证据和 Reviewer 证据；正式批准仍为0，不能自动触发付费模型或 Field Authority。Host锁仍暂缓，浏览器／Safari仍按用户要求暂缓。

### 2026-12-02 · T0 纠偏：产品先行，Host 硬互斥非阻断
**2026-12-02 · T0 产品主线恢复／Host 技术锁非阻断：** 已确认通用 Host 源码工作区并不存在于当前已登记项目，结束持续寻找与 D030 审查，不创建新工作树。原 `T6-LOCK-01` **Host 实现阶段暂缓（NOT_IMPLEMENTED / NOT_TESTED）**；该技术限制不再阻断 Aqua 本地产品开发。继续使用原 Authority 精确路径、基线、单会话人工串行写入；这**不是技术强互斥**，外部 Shell、后台 Job 和其他对话仍可能越过流程，必须核实没有其他写入者。当前产品 P0 仍为家庭混养 M1→M2。当前执行窗口调整为 `T6-P0-ACCEPT-01`（唯一工程集成／验收负责人；T1–T5 仍只读）：先在正式 Aqua 工作区只读核验两鱼／三鱼实际结果、可见依据、保存／刷新、安全权限及现有 Preview/Safari 证据，输出首个真实故障与精确文件范围；T0 按发现的故障重新分配**一个**业务写入窗口，完成后用原 `--check-task-scope --task-id=T#`、测试、`--seal` 交接。不得先行审批科学证据，不自动改 Production、Host/Runner、D030。详见同一 `evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。

### 2026-12-02 · T0 通用 Host 源码归属核验（基础设施依赖阻断）
- **当前调查结果：** 已连接 WebCodex 1 Runner／28 已登记项目；现无维护者批准的通用 Host/Runner 可写源码项目 ID、工作区路径、HEAD 和所有权证明。运行中 Host `b73ce1e64bab…` 源码提交仅在 D030 私有 Git 历史可重建；Runner `354541eaa729…` 可对应上游 `yyjeqhc/webcodex`，但当前 GitHub 连接只读。`~p33` 是 ContentFlow D030 专用，`~p34` 亦为 D030 隔离 worktree；它们不是 T6 通用 Host 写入授权。
- **唯一未关闭的工程依赖：** 需要通过既有维护渠道获得一个*已存在*且被批准可写的通用 Host/Runner 源码 Project ID、根路径、完整 HEAD 和维护者许可；当前 46 项 Rust SHA 清单仅为条件性工程候选，实际授权文件数 **0**。未实施项目级原子租约、未执行两真实会话竞态测试，生产未部署；Aqua 原 Authority 仍走独立预检，T1–T5 继续只读。详细证据见 `evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。


### 2026-12-02 · T0 受控恢复及条件性 Host 源码清单
**2026-12-02 · T0 受控恢复与 T6 精确候选清单（原 Authority PASS）**：原封存基线 89b8e00692260a29e6e8e763e63a0992e1fca145af4dcefd377c78a7180f75c6 已通过五份逐字 SHA 恢复及一份新增文件外部保全恢复；六份当前修改持久备份于 /Users/chuchu/Documents/AquaGuide-T6-LOCK-01-preserved-20261202。原 --preflight PASS，正向PairRule门禁、备选鱼入缸权限回归均PASS，未批准任何新科学事实。Host 15个原候选+31个扩展路径（46个）逐项固定 D030 源码 Git blob，仅是条件候选**不是正式写入许可**；通用 Host/Runner 源码项目归属仍未确认，D030 不能直接用于 Aqua，不实施硬互斥或上线。T6-LOCK-01 唯一写入任务、T1–T5 只读。证据 evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json。

### 2026-12-02 · T0 正式登记唯一活动任务 T6-LOCK-01
- **唯一写入任务**：T6-LOCK-01，Owner T6；T1–T5 只读。Aqua `~p1/main@500e60f9f84b5a9591f9e24e3c7267028fd05f5a`，登记前 Authority 基线 `cac3968fb1c36d8cb0d5a60de7bed7a0235ec378dcaf90d1071ec0abd0258a42`，3658 条 Dirty 受保护，正式预检与 `--check-task-scope --task-id=T0` PASS。产品 P0 仍为混养 M1→M2。
- **Host 源码候选**：现有 Rust 项目 `~p33`，`/Users/chuchu/Documents/New project/n8n/runner-client/d030-authority-recovery-20261123`，分支 `d030/contentflow-authority-recovery-v1`，HEAD `5d61151338f6f5e3418d7264f9c760c9475a75a7`。这是 D030 ContentFlow 独立候选，**不是当前运行中的 Server b73ce1e64bab 或 Runner 354541eaa729a1c4bb6f35d4add46a95db4fbca4 构建**。T6 第一阶段核对该分支写入所有权、无并行任务、当前 SHA/文件 revision；若不符，保持只读并交回 T0。
- **精确本地候选源码 allowlist**：`src/tool_runtime/dispatch.rs`、`src/tool_runtime/dispatch/preflight.rs`、`src/tool_runtime/dispatch/execution.rs`、`src/tool_runtime/permissions/mod.rs`、`src/tool_runtime/shell.rs`、`src/tool_runtime/process.rs`、`src/tool_runtime/jobs.rs`、`crates/webcodex-runner/src/webcodex_runner/dispatch.rs`、`crates/webcodex-runner/src/webcodex_runner/job_manager.rs`、`crates/webcodex-runner/src/webcodex_runner/job_manager/process.rs`、`src/tool_runtime/tests/dispatch.rs`、`src/tool_runtime/tests/code_mode_e2b.rs`、`src/tool_runtime/tests/process.rs`、`crates/webcodex-runner/src/main_tests/dispatch_file.rs`、`crates/webcodex-runner/src/main_tests/dispatch_shell.rs`。只在 `~p33`、原固定 HEAD 与许可条件成立后执行；禁止修改其他路径或任何在线 Host/Runner，新增文件须先交 T0。特别禁止复用/修改 `crates/webcodex-runner/src/webcodex_runner/prewrite_admission.rs` 的 ContentFlow D030 专用实现。
- **验收和交接**：全 mutation 入口/后台 Job/子进程均必须受已认证任务及项目租约约束，真实两个会话争抢、过期 SHA/token、取消和超时负例必须 PASS。现在 `HOST_LOCK_PASS=NOT_TESTED`。T6 提交文件 SHA、diff、测试/Job 回执和未测项给 T0，沿旧 Authority 受控交接；无新仓、工作树、Authority、GitHub、部署或 Production。

### 2026-12-02 · 七对话协作启动与缺失的强制锁
- [x] 现有跨会话入口登记T0总控、T1物种、T2混养、T3 RAG、T4鱼缸、T5 UI、T6版本发布的单一业务归属与交接；同一Aqua项目与工作区，根Authority唯一。
- [x] 原Authority CLI添加可选`--task-id=T#`精确路径归属校验，七角色正例/8条负例与混合越权/真实CLI反例PASS。原旧命令兼容，不新建平行治理系统。
- [ ] **硬互斥P0工程缺口**：现有WebCodex Host并未证明会对每个edit/shell/process/background任务要求**不可伪造的同一项目写入租约**，且`--task-id`可以省略；不能据上述流程/单元测试宣称跨对话互斥已锁死。T6/Host负责实际接入和两个独立会话同时写正反验收，完成前仅一对话人工串行写入。
- [ ] T0以最新`BACKLOG.md`混养M1→M2为产品P0调度单次写入；T1可只读准备可商用家庭鱼来源，T3可只读诊断正式RAG API；只有范围明确的下一专项进入本地实际写入，交付SHA/测试/源码差异/`--seal`回执后再切换。


### 2026-12-02 · G3真实本地时延与过期Authority测试修复
- [x] 本地实际Qwen3.5:9b＋真实已收录原文G3合并选段与Writer的四领域首答实验：4/4在28秒预算超时（11/27对照3/4超时、1/4仅部分答），实验 **FAIL** 正式产品质量，不把“脚本完成”误报问答PASS；独立科学Reviewer未关闭，未用付费ModelScope/Bailian，不引入预制答案。
- [x] 修复原运行时权威测试的旧固定黄灯预期：红绿灯GH1–2与宝莲灯GH5–12审核范围不交叠，需硬红；加入静态/Reviewed DB双来源正反守护。旧Authority+两三鱼+正向证明回归PASS，完整TS0。没有改科学数据/引擎或生产。
- [ ] 唯一RAG首答性能阻断：先在**正式answerAquariumQuestion API**端区分真正的检索/Writer/Reviewer各段耗时并用新题实测，不能再将本地G3实验成绩当Production；找到可同时满足时延、科学审稿与回答价值的方案后才能关G3。
- [ ] 真实家养正向PairRule仍0，通过原Reviewer逐项独立核对版权与家庭长期适用证据，保持绿灯门禁；随后做正式Preview、真实两鱼三鱼和RAG浏览器验收。Mac磁盘余量需要稳定守护。


### 2026-12-02 · 家庭混养首答避免“仅缺直接配对证据”伪装“所有物种资料不足”
- [x] 定点修复简单结果页：仅当实际鱼缸与已审基础资料完成且唯一科学缺口是每对鱼的正式direct PairRule时，主结论显示“习性初筛相容 · 配对待核”与真正不能入缸的界限，避免含糊的“部分物种身份或专业风险证据尚未确认”；不加科学规则、不增放行。
- [x] 真实Chrome390/1440金三角灯+喷火灯8+8成年鱼和完整鱼缸参数均PASS，仍无真正入缸写入；宝莲灯+熊猫鼠与迷你鹦鹉+金波子仍黄；原四组引擎科学回归和完整TypeScript0。
- [ ] **不能把改善首答理解为真实批准**：独立审核且使用权明确的正式积极PairRule仍0，原FieldAuthority与Reviewer是唯一准入，家庭水族pH/GH3草稿未审核；RAG跨领域真实模型及追问下一阶段仍需产品验收。
- [ ] **资源P0**：Mac Data卷剩余空间约490MiB，骤降原因未证明，本轮测试日志不足30KiB且测试Vite/Chrome已关；先只读追查磁盘、保护跨项目与已有Safari标签，勿做大构建/发布或误删成果。


### 2026-12-02 · 正向配对真实消费链两大P0已修（技术PASS／科学0批准）
- [x] Runtime审核Git/DB里的正向PairRule现在被Domain、最后正向proof门禁与配对说明同步读取；无真实已审+来源引用仍不能绿。用隔离仅内存fake science重现修前未来正向仍灰与修后测试绿，撤销mock后又灰。
- [x] 空缸规划两条新鱼双方明确生命阶段，不再假装其中一条是“原住鱼但年龄不详”；实际原住鱼批次为空、任意计划鱼阶段未知仍HOLD；3鱼只确认1对不能整体绿。群游数量、水质、缸长等其他硬门禁不放松。
- [x] 新完整TS0、原两鱼/三鱼/正向门禁回归、Chrome390/1440真实页面实际鱼8+8、阶段成体/隔离鱼缸仍因**未审直接PairRule**保持不能确认，0 React错误和真实入缸写入。旧Runtime Authority断言对既有GH硬冲突误期望黄色，单独列QA欠账，禁止硬将科学红灯改黄。
- [ ] 源许可+独立科学主线：AquaInfo虽然直接提及金三角灯+喷火灯，但条款限制内容商业复制和再发布；Fishkeepers Handbook虽直接提及白云金丝+斑马鱼，但无明确可复用开放许可。AquariumHQ自有CC0性状计算不能冒充独立配对观察。使用**原Reviewer**取得第一条真实可授权正向配对证据及合同/科学适用性签核，旧ModelScope请求可能已付费且失败closed，不盲重试。批准后才能真实入缸绿，Production变更另走审批。

### 2026-12-02 · M2家庭鱼“初筛绿≠有源入缸绿”产品验收
- [x] 自动运行60种正式focus群组1,770对：初筛绿358（证据无缺口201、行为未审157），黄857、红555、灰0；初筛结果不是实际鱼缸的正向授权。计算与审稿分层，不再声称所有117k组合“全部0绿”等价所有初筛0。
- [x] 修复157组缺双方已审行为资料但仍被Domain初筛判绿的**误导性视觉/结果说明**：主结论黄色“初筛未见冲突·行为待核”，行为核验责任归Aqua，待测鱼不加缸；201组无此缺口的真实初筛绿及已知pH/GH风险保留。Chrome390/1280实际数量8+8混养页面对照PASS、0 React错误、TS0。
- [x] 复核原11/21三条独立来源配对候选：金三角灯+喷火灯和白云金丝+斑马鱼可以优先核验（初筛绿、现有原页直接提及），精灵鼠+喷火灯初筛谨慎，不能为了凑绿降低捕食风险。旧付费独立Reviewer传输FAIL且可能已扣费，保留真实记录，不自动重试。
- [ ] **唯一绿灯发布阻断**：21条已审直接PairRule无正式积极结论，真实鱼缸green需要经独立审稿、精确身份、明确商用源使用许可与实际水质/空间/生命周期条件。先优先核验已有2条干净候选来源及前轮3条家养pH/GH待审核，再做真正有入缸许可的真实浏览器验收，旧exact37不能代表最新代码。


### 2026-12-02 · GH 原审核通道结构性阻断已修（本地技术 PASS）
- [x] GH 可通过现有 Reviewer 与来源权利签核后被原 Field Authority 接纳，结果页和 Domain 引擎使用同一精确 GH；身份未核或正式 latest unknown 仍禁止旧值参与，八项核心必审门槛不扩张。
- [x] 精确注册红绿灯 1–10 dGH、rhodostomus 红鼻剪刀 1–8 dGH 两条专业家养源候选，都是 draft；网页原始 HTML HTTP429，独立科研/记录许可未签，不把 AquariumHQ 编辑值冒充实测福利标准。
- [x] GH 正反内存测试、两鱼三鱼和 authority 回归、完整 TS0、真实 Chrome1280/390 三鱼保存读回、水质交集与未审物种保护 PASS；现实际 GH2 边界与谨慎结论保持。
- [ ] 原 Reviewer 独立审核两条 GH + 前轮宝莲灯 pH 的版权、家庭长期适用性，并用真实签核后再测正式 GH 消费。另需可靠的积极直接配对证据（现有21条无一正向），切勿靠放宽科学门禁凑绿灯。

### 2026-12-02 · 家庭鱼类数据真实来源与操作闭环（科学审核待审）
- [x] 复用现有308物种/Wikidata CC0与TankmateChecker CC BY声明的结构化快照，完成4组8对象的精确学名差分：7条准确来源映射、1条商业身份HOLD；拒绝`Petitella bleheri`冒充`P. rhodostoma`。
- [x] 用原有Reviewer登记宝莲灯`sp_0432/ph`的**家庭养护4.6–7候选**；source/content rights与独立专业适用性仍HOLD，字段仅草稿，旧经审4–6与谨慎混养判定完全保持。不开新审核流程或收费调用。
- [x] Chrome1280/390选鱼/备选保存/3鱼重算、3鱼草稿保存刷新、隔离鱼缸温度25→26℃保存返回原两鱼并刷新读回全部PASS，不修改生产鱼缸；旧settings-return用例由于无测试鱼缸而失败，隔离fixture通过。**未验收账号云端同步**。
- [ ] 科研与版权审查：对来源CC BY自有表和上游NC/restricted独立核权；以家庭长期适用性证据审pH 4.6–7，不自动改变正式pH/绿灯。红绿灯GH暂无该站点数据，`sp_0433`不可借用bleheri；按原Reviewer审其他合法专业来源，不继续单篇野外资料研究。

### 2026-12-02 · 家庭混养结果页多重风险与操作解释（本地PASS）
- [x] pH边缘与GH边缘各自明确展示已经审核的共同边界（6.0 / 2dGH），且不能被默认群游数量不足的提示遮盖；只用有审核来源的群游数量（宝莲灯8、熊猫鼠6、红绿灯8、红鼻剪刀10），不鼓励盲目加鱼。
- [x] 迷你鹦鹉等品系身份未核时，species-only初筛虽可提示谨慎风险，但主结论必须同时标注身份待审、不得直接合缸；改掉固定“金波子”句子。
- [x] 25℃虎皮＋斑马当前红灯，若reviewed共同适温20–24℃且**仅鱼缸目标水温**阻断，展示编辑水温、重新计算路径，不把水温交集直接称作可以混养。两鱼、三鱼及Chrome390/1440真实页面PASS，根TS PASS。
- [ ] 独立处理旧`test-compatibility-action-specificity.ts`物种输入顺序固定断言；不得为了测试改真实规则。四组绿/黄业务目标需真实家养来源批量核验并通过既有Reviewer→FieldAuthority，不要硬调阈值。新详情结果页源码改变后，旧37文件候选已过期，待业务验收后再做精确发布候选与SSO Preview独立发布。

### 2026-12-02 · 最小37文件发布候选与真实家庭混养案例（工程PASS / 业务FAIL）
- [x] 从干净HEAD重建32旧候选并补五项确定依赖，最终37路径逐项SHA固定到`evals/release-candidates/aqua-p0-release37-clean-head-20261202.tar.gz`（SHA `2c3662f0...`），排除其他3620+Dirty、非商用野外研究样本与未签核手绘图。
- [x] 37候选独立标准lint0错、完整build exit0、Chrome 1440/390和已开详情6.5秒mock DB字段刷新、真实macOS Safari复测1440/390、管理员HTTP200与混养权限回归全部PASS；未推远端。
- [ ] **用户指定混养四组业务验收目前FAIL**：宝莲灯/熊猫鼠pH区间仅端点交集、红绿灯/红鼻剪刀GH边缘、迷你鹦鹉/天使有未审品系身份、虎皮/斑马25℃水温红灯且24℃仍缺配对直接证据。沿用既有来源与Reviewer/Field Authority优先修复有条件的家养可混养解释、温度调节及来源展示，禁止把真实风险硬改绿。
- [ ] 基于同一37文件候选完成家庭组合真实页面4档说明/操作验收，确定最小产品接纳范围。Git Release SHA、SSO Preview和Production另行发布审批，不把本地技术PASS等同正式发布。

### 2026-12-02 · 独立可恢复SHA候选＋完整五阶段本地构建（LOCAL QA PASS）
- [x] 可重建源码快照：5,141文件根SHA`3f9960c4...`，压缩包SHA`85b128d6...`；单独源码依赖覆盖包仅`evaluation-case.schema.ts`的SHA`4fe01457...`，最终候选源码摘要`e846196d...`；研究非商业内容、.env、未签核手绘图不入候选。
- [x] v2候选标准`npm run lint` 0错、`npm run build`五阶段命令exit0；API/Web/Admin实际PASS，Species/Care SEO因无专门Staging输入正确跳过，不能计入静态SEO发布验收。图片许可guard/清理旧资产PASS、构建前后5,142份源码SHA一致、1178输出文件有聚合摘要。
- [x] 实际Chrome与macOS Safari 1440/390跑冻结候选页面PASS、管理员HTTP200，临时QA预览进程已退出。
- [ ] 当前候选仅供本地QA：还需对3,630已登记Dirty主线中的跨域、许可与发布边界进行**精确候选范围审查**并生成正式Git SHA；经项目独立授权后才部署新版SSO保护Vercel Preview并以实际部署校验，不允许自动推生产。实体iPhone Safari独立待验。

### 2026-12-01 · 全量TS发布门禁收敛（本地PASS；远端发布待验收）
- [x] 历史脚本46项TS错误已按类型契约与真实测试fixture最小修复，22个scripts受控更新；RAG质量门禁不再把只读数组错误当接口兼容，M2草稿不冒充已审SpeciesProfile，独立审核负例仍故意传无效DTO并要求运行时拒绝。
- [x] 标准`npm run lint`无额外增量参数 exit0，0错误；`--listFilesOnly`确认现役1549 scripts/1237 src文件，`docs/legacy-evidence/**`历史归档不参加现代源码类型门禁但字节保持未变；11项实际兼容性/RAG/M2单元与负例测试均PASS，未调用收费模型。
- [ ] 完整五阶段`npm run build`、从工作区3627+已登记Dirty形成可恢复且SHA可追踪的独立候选、受SSO保护Vercel Preview真实新版本验收仍待独立流程；不能直接推GitHub或Production。

### 2026-12-01 · 详情DB晚到刷新与Safari验收（本地PASS，发布门禁未收敛）
- [x] 现有已审Git+DB部分字段同源：无静态已审值才读取源证齐全、disposition=ready的DB字段；详情订阅现有审核版本增量，简明水温/水体与展开温/pH同步；身份不清不可继承，绝不产生新增入缸许可。
- [x] Chrome真实打开详情→再发起DB审核刷新→延迟6.5秒并返还审核字段，1440有效物种更新成已审，390身份HOLD仍待核；实际macOS Safari18.3 WebDriver分别1440/390通过；Vite隔离Web构建和486物种养护边界回归PASS。
- [ ] 全仓`npm run lint`实际返回**46条位于历史scripts目录的TS错误**，本轮产品源码无报错，但正式全量门禁FAIL；不能通过修改TS配置隐藏。Vercel已核实旧SSO保护Preview READY，**尚无包含本轮源码的新受保护Preview**，必须先收敛全量发布门禁并经正式Preview版本接纳后再测；实体iPhone Safari和Production另行验收。

### 2026-12-01 · Focus60 物种详情合法owner维护与真实产品验收（LOCAL PASS）
- [x] 验证Mac执行者即原文件所有者且Authority精确范围PASS；只对`SpeciesDetailDialog.tsx`临时解除user-level `uchg`，以正式WebCodex读取版本保护/10个`replace_exact`接纳SHA锁候选，并马上恢复原`uchg`。当前源SHA`95bbf26b...`。
- [x] 真实Chrome1440玛丽鱼：详情已审21–28℃、pH reviewed、≥81L；Chrome390迷你鹦鹉：温/pH pending、没有未审20–28℃/7–8等“适宜范围”、0 React错误，修复模式`AQUA_DETAIL_EXPECT_FIXED=1`确实PASS；新源码项目内隔离Vite build PASS、许可证图片guard PASS，486项养护资料审核边界回归PASS。
- [ ] 详情正确性的下一阶段是晚到已审DB字段刷新、更多常见家养鱼与真实Safari；全量TS此前超时、正式五阶段构建与受保护远端Preview仍需单独验收。旧3135 dev React未挂载不作为验收，不能误报线上已发布。

### 2026-12-01 · Focus60 详情读数一致性P0：锁定复现和编译验收（局部PASS）
- [x] 真实1440玛丽鱼已审21–28℃对展开22–28℃、已审≥81L对原始48L；真实390迷你鹦鹉身份HOLD却展开20–28℃、pH7–8及“最佳生长温区”。现有详情不符合已审来源展示，新增可重放的baseline/修复验收双模式Chrome脚本。
- [x] 10-hunk现成补丁SHA与上下文复核PASS，在内存中不触碰`uchg`原件模拟补丁并TSX转译0错误；项目内全新QA目录Web真实构建PASS，图片发布门禁PASS，235MB专属临时产物已安全清理。
- [ ] `SpeciesDetailDialog.tsx`仍Mac`uchg`，没有可用已获准owner受控接纳路径；必须保护原文件，待合法接纳才运行`AQUA_DETAIL_EXPECT_FIXED=1`进行390/1440真页面通过验收。全量lint225秒超时、内存候选依赖TS160秒超时，均不算通过；WebKit未安装，Safari/受保护Preview/完整五阶段构建仍HOLD。

### 2026-12-01 · 混养已审Git即时展示、DB审核字段异步补充（本地PASS）
- [x] Git reviewed Profiles/PairRules无需等待Supabase冷启动即返回；原5秒Abort从Git路径改为异步有界12秒数据库字段补充；fresh管理审核仍严格等待并验证实际返回，未审核/旧请求均拒绝或忽略。
- [x] 正式混养结果及搜索快捷资料订阅审核版本变化，响应后重新计算（React订阅路径）；隔离Chrome390 6.5秒延迟＋draft拒绝PASS，Node真实逻辑、旧请求覆盖负例PASS，目标TS 0诊断，原红灯与三鱼谨慎真实页面回归PASS。回执`evals/AQUA_M2_HOME_ASYNC_REVIEWED_BOOTSTRAP_QA_20261201.json`。
- [ ] 受保护`SpeciesDetailDialog.tsx`已校验10-hunk补丁必须走合法Owner保护文件接纳；全量build、受保护Preview及Safari仍待验收；新资料加载不得作为安全入缸许可，不继续野外研究。

### 2026-12-01 · 本地完整链路PASS与混养bootstrap冷启动超时定位
- [x] 独立临时启动`WEB_PORT=3136`加自动API8788，Node直接health200、Vite代理health200、混养页面200；退出后新端口释放，原Python8787与旧3135未改变。
- [x] Supabase两个bootstrap接口真实HTTP200：内容初始化3838ms，混养审核资料5592ms；比对现有前端混养5秒Abort发现冷启动成功响应可能被丢弃。证据`evals/AQUA_M2_HOME_API_DEV_PORT_CONFLICT_QA_20261201.json`。
- [ ] 下一P0：用Git已审快照即时展示和受控数据库补充策略改善数据加载，区分缓存/真实网络延迟并验证同一份已审字段；不能仅把全局等待由5s不断延长，也不能把失败fallback当作资料缺口。之后处理`SpeciesDetailDialog.tsx`受保护正式补丁，完整Safari与构建仍HOLD。

### 2026-12-01 · 本地完整开发服务 API 端口冲突（根因修复PASS）
- [x] 8787 已被另一套 Python `uvicorn` 占用；`npm run dev` 现会检测可用API端口，默认冲突时选8788–8790，并将选择同步注入Node API与Vite代理；指定端口忙时直接报错，不关闭其他服务。
- [x] 真实8787占用/8788可用及Express HTTP200健康验证、Vite dev/preview配置确实代理到8788、端口冲突/超范围/显式端口测试PASS；证据`evals/AQUA_M2_HOME_API_DEV_PORT_CONFLICT_QA_20261201.json`。
- [ ] 当前3135是此前独立M0实验预览，未重启，它不等同于新的完整开发服务；后续需按原项目本地预览授权方式启用`npm run dev`并验收真实网页对接新API，且查明两个bootstrap数据库访问超过5秒的独立慢请求。详情页`uchg`、完整构建、Safari和线上发布继续HOLD。

### 2026-12-01 · 封存后混养全代表用例及TypeScript门禁关闭
- [x] 当前版本`CompatibilityRiskCalculator.tsx`依赖级TypeScript noEmit 0错误PASS；四组真实Chrome两鱼／三鱼（宝莲灯＋熊猫鼠、迷你鹦鹉鱼＋神仙、孔雀鱼＋公子小丑、红绿灯＋熊猫鼠＋红鼻剪刀）独立退出码0，包含谨慎、冲突红灯、三组配对与保存而不入缸，详细回执`evals/AQUA_M2_HOME_NO_FAKE_TANK_POSTSEAL_REGRESSION_20261201.json`。
- [ ] `SpeciesDetailDialog.tsx` 的10-hunk正版补丁正式编辑仍被`uchg`拒绝且成功回滚；必须通过项目已有的正规owner解除写保护/受控交付流程（不能通过Shell绕过）。待合法接纳后再对390/1440新手/专业详情真值一致性验收。API端口404／bootstrap延迟、全量lint/build、受保护Preview和Safari仍独立待办；不得把局部测试成功误报为线上发布。

### 2026-12-01 · 不把示例鱼缸当真实养护条件（本地双端PASS）
- [x] 无鱼缸时移除界面假写的“标准淡水环境 / 60L、25°C、中性水草缸”，改为明确告知“未选择实际鱼缸”，手机与桌面均能看到“容量、水温和pH未记录”；保留物种习性比较，不改变实际混养计算。
- [x] 新增真实Chrome390／1280无鱼缸断言分别PASS、无React错误；轻量TSX语法及JS测试文件检查PASS，证据`evals/AQUA_M2_HOME_NO_FAKE_TANK_CONTEXT_QA_20261201.json`。
- [ ] 专项全依赖TypeScript因Mac运行105秒超时，必须重验；本轮没有重跑原两鱼三鱼测试，也没有执行全项目构建／Safari。物种详情页仍受`uchg`保护，候选补丁校验PASS但无法正式接纳；API当前端口未连到Node服务且数据库bootstrap超时需分开排查。

### 2026-12-01 · 单鱼条件检查手机直达与已审字段回归（本地PASS）
- [x] 单鱼手机390“单鱼条件检查／查看单鱼条件”直达真实可点；两鱼／三鱼继续使用原诊断按钮。单鱼不借旧图鉴默认温度、pH、30L获得假绿，不新增入缸权限。
- [x] 新增可按`AQUA_ONLY_WIDTH`分别运行的真实Chrome测试：390迷你鹦鹉鱼身份/数值HOLD、1280金波子已审核字段与鱼缸实测pH缺失，各独立exit0；原宝莲灯＋熊猫鼠390、三鱼红绿灯＋熊猫鼠＋红鼻剪刀1280均通过。目标TypeScript及依赖0错误；正式证据`evals/AQUA_M2_HOME_SINGLE_FISH_PRODUCT_QA_20261201.json`。
- [ ] 后续P0：通过现有受控文件保护流程接纳`SpeciesDetailDialog.tsx`已准备的详情页真假参数纠错补丁，并做390/1440真实页面验收；不能直接解除`uchg`。本地后端bootstrap 404另行诊断；全量lint/build、受保护Preview／Safari及Production仍HOLD，不因局部PASS自动发版。

### 2026-12-01 · 家庭养护选鱼摘要与单鱼准入假数值修复
- [x] **已修本地UI同屏矛盾**：搜索／已选托盘／常见鱼及心愿鱼卡不再用未审`fish.waterTemperature`,`fish.phLevel`和虚构默认`24°C/pH7`当成真实饲养参数；复用已审的`getCompatibilitySpeciesOverview()`，温度、pH与性情分别标注待核／显示审定值，不重建审核器。
- [x] **单鱼基本适配仅按已审字段**：不使用默认22–28°C、pH6.5–7.5及30L直接生成“基础适配绿”；从原已审水温、pH和最低水体读取，缺失则待核，明确不是入缸许可。
- [x] **两鱼三鱼E2E**：迷你鹦鹉鱼＋金波子桌面1280/手机390显示与风险均PASS；另外四组宝莲灯＋熊猫鼠、迷你鹦鹉＋神仙、孔雀＋公子小丑、红绿灯＋熊猫鼠＋红鼻剪刀的实际原因/下一步/三组配对均PASS。
- [ ] **仍需单独验收**：单鱼卡无假绿的完整浏览器断言、专项TS `noEmit`、本地两个bootstrap API 404、全构建与远端SSO Safari。Mac仍存在虚拟机高CPU导致冷启动与测试超时；不得声称当前变更已完整发布。证据`evals/AQUA_M2_HOME_APPROVED_FACTS_SELECTION_UI_20261201.json`。

### 2026-12-01 · 家庭观赏鱼真实 pH 已审来源与显示一致（最新）
- [x] 已修旧引擎 **身份已知但 pH 展示未审** 的假已审核水质结论：`sp_0472` 企鹅灯显示层 pH 待核与旧字段覆盖不一致，不能用原图鉴值生成 `ph_range_gap/overlap` 的 reviewed 证据；使用现有 `getCompatibilitySpeciesOverview` 原产品准入门禁，原 Field Authority/PairRule 不变。
- [x] 新增 `scripts/test-aqua-home-unreviewed-ph-legacy-20261201.ts` 4种配对方向/范围组合PASS，旧迷你鹦鹉鱼身份保护4例PASS，宝莲灯+熊猫鼠边界仍谨慎；目标 TypeScript 0错误。证据 `evals/AQUA_M2_HOME_REVIEWED_PH_PRESENTATION_GUARD_20261201.json`。
- [ ] **真实移动端、全构建与发布仍HOLD**：Mac异常高负载导致浏览器手机回归等待输入框超时；桌面截图同组PASS，不能据此替代完整390/1280 UI验收。不杀虚拟机、不擅自删缓存。完整项目 lint 仍有独立历史TS债。无Preview/Production部署许可；本轮只做家庭水质证据正确性，不重启野外论文。

### 2026-12-01 · M1→M2截图两路改动正式合流后的增量检查
- [x] 定点修复本轮新增pH测试fixture类型声明为`Aquarium`，科学规则/产品运行代码无变化；专项TypeScript 0错误PASS，pH身份HOLD 4条件＋已审边界负例PASS，4个真实两/三鱼组合、2个不足责任场景、截图双设备与保存重算PASS。
- [ ] **独立发布阻断**：完整`npm run lint`仍因大量跨项目历史脚本报错，不能宣称全量类型门禁通过。旧兼容性可用性测试要求宝莲灯/熊猫鼠在已审pH仅边界接触时“绿灯”，与正确谨慎判断冲突；不为测试放宽判定。全构建、受保护Preview和Safari线上验收仍未做，不自动发版。
- [x] 原两项并行成果的来源和业务逻辑已统一登记，正式回执`evals/AQUA_M2_HOME_RESULT_PH_POSTSEAL_TYPECHECK_20261201.json`；不重新挖野外生态论文。

### 2026-12-01 · 并行同截图成果受控收敛（规则来源 vs 产品呈现）
- [x] 两处不同责任修改已通过同一快照验收：tankCompatibilityEngine.ts只对未获身份批准品系压制旧原图鉴pH虚假reviewed声明；CompatibilityRiskCalculator.tsx将截图结果卡按真实领地风险、待核条件、下一步操作排列；背后的身份HOLD和实际入缸阻断不变。定向4场+同截图双设备+4两/三鱼+2种不足原因+保存/重算通过。
- [ ] 后续继续独立检查身份已核但旧原始图鉴pH与已审值矛盾的高频家庭物种；不要无限拓展科研，旧admin impact温度断言失败作为独立维护待办。没有发Vercel/Production，证据evals/AQUA_M2_HOME_PH_RESULT_CARD_CONVERGENCE_20261201.json。

### 2026-12-01 · 完成商业品系身份未审核时旧pH被错误标记已审的定点修复
- [x] 从迷你鹦鹉鱼sp_0021 + 金波子sp_0016用户截图追到src/lib/tankCompatibilityEngine.ts旧图鉴pH分支：原ph_range_gap被标reviewed，但sp_0021商业品系身份HOLD，无法从原种pH数值推出真实共同水质。现读取原字段级身份门禁，仅对身份未核组合抑制旧pH重合/冲突两类已审误导标记。两鱼方向正反×物种级/真实缸四场测试PASS，领地风险保留，真实缸仍insufficient_data，入缸仍禁止。
- [x] 真网页390/1280迷你鹦鹉鱼+金波子新版分层信息PASS，原四组两/三鱼、两种用户输入与Aqua科研证据缺口回归PASS，原科学三鱼温度规则PASS。证据evals/AQUA_M2_HOME_IDENTITY_HELD_PH_GUARD_20261201.json。
- [ ] 仅本地完成，远端Preview/Production需独立授权；其他身份已核但旧图鉴pH与已审长期家养pH不一致仍是单独可量化产品来源审核问题，不归本轮扩充科研调查。旧admin impact fixture在温度断言失败，需独立复核其预期而非绕过科学门禁。

### 2026-12-01 · 最新P0截图闭环：迷你鹦鹉鱼＋金波子
- [x] 找到真实根因：sp_0021商业人工品系身份未核，不能自动继承原种温度/pH；sp_0016金波子有已审24–28°C/pH5–7.2；两鱼有领地性风险。实际缸返回species_identity_unresolved，不可错误解释为两鱼数据全无。
- [x] 现有页面准确分层：总体仍不确认安全，已审领地风险和金波子单鱼已审温度/pH可见，迷你鹦鹉鱼身份边界明确、共同水质不能假算，用户可保存待测，原入缸权限不变。390/1280 Chrome同组2/2 PASS，旧用户输入不足及两/三鱼回归PASS。
- [ ] 旧引擎ph_range_gap可能使用身份未核物种原始pH作 reviewed 警告，需下一独立定点核验，不得用于宣称两鱼已审pH必冲突。所有更改仅本地，若需Vercel Preview另行独立申请发布。证据evals/AQUA_M2_HOME_MINI_PARROT_GOLD_RAM_SCREENSHOT_20261201.json。

### 2026-12-01 · P0 家庭混养“不足”误导修复（最新）
- [x] 真实区分**物种级有资料、用户鱼缸未填写、以及确实缺直接配对审核**：Focus60抽样240对与全图鉴486条目抽样1458对无鱼缸`insufficient_data=0`；真实鱼缸月光鱼+樱桃灯未填写尺寸返回`tank_volume_missing`，补尺寸温度后仍可能需要直接配对`positive_pair_direct_evidence_missing`、水质和生命阶段条件。
- [x] `src/components/CompatibilityRiskCalculator.tsx` 原结果未改，只改变不足文案与操作：明确“缺的是鱼缸长宽高，不等于鱼的资料不足”；有真实专业审核缺口时单独指出“Aqua负责”，不让用户查论文。新增`scripts/test-aqua-home-insufficient-causes-real-browser-20261201.mjs`真实390/1280浏览器两情境PASS，原4组两/三鱼提示+保存备选+真实三鱼回归PASS，无实际入缸。
- [ ] **版本归因仍待用户当前页面定位**：Production Git SHA`5f573a7d`旧于本地主线，最新11/30 Preview受SSO保护，用户未提供具体页面URL，不可直接宣称其所见就是当前本地页面。新改动仅本地，远端发布须独立明确授权。旧物种详情`uchg`未修不与本次“不足”提示混淆。证据`evals/AQUA_M2_HOME_INSUFFICIENT_CAUSES_20261201.json`。

### 2026-12-01 · 家庭观赏鱼 Focus60 本轮实际交付与下一阻断（最新）
- [x] **逐鱼实用资料可用性审计**：原Focus60已审家庭水体/温度60、pH51、GH34、缸容量59、成鱼体长60、性情51、**真实最低群养条数27**；33种仍无可核最低群体数量，另14虽有群体行为说明不能假定群体最小数量。六项必备家养基础覆盖43/60。CSV/JSON`evaluation/product/aqua-m2-focus60-home-aquarium-product-audit-20261201.*`，不新建平行资料库。
- [x] **真实混养结果页用户建议改造**：已写`src/components/CompatibilityRiskCalculator.tsx`，谨慎原因分别对应pH/GH边界、追鳍领地或已审群游数量不足；真实三鱼选1条时明确红绿灯8/熊猫鼠6/红鼻剪刀10条的已审最低数及“先核缸容量、不得直接凑数入缸”。真实390/1280四组两/三鱼Chrome QA PASS，既有备选保存/三鱼重算测试PASS，自动入缸0，科学授权不变。
- [ ] **唯一明确的详情页产品阻断**：`src/components/SpeciesDetailDialog.tsx` 原源码Mac不可变`uchg`，正常工程写入拒绝；真实390 Chrome已复现新手已审与展开原图鉴水温/pH冲突、未审数值被显示为正常范围、摄食水层从游动层猜测。已准备原SHA`9f5fad2a...`限定修复补丁`evals/AQUA_M2_HOME_FOCUS60_SAFE_DETAIL_IMMUTABLE_CANDIDATE_20261201.patch`，隔离副本TSX语法PASS但**未合入正式源码、未通过新UI真实网页验收**。必须通过正式文件保护变更/项目拥有者认可写入流程受控接纳，不擅自`chflags`解锁；接纳后用390/1440真实浏览器复测。
- [ ] 以43个六项可用家庭鱼作场景基线，后续只针对实际用户决策问题补充许可明确的专业水族资料，不再回头逐条野外研究。原Reviewer/Field Authority、图鉴308物种和Production发布门禁维持原样，证据`evals/AQUA_M2_HOME_FOCUS60_PRODUCT_QA_20261201.json`。

### 2026-12-01 · 最新唯一产品开发优先级：家庭观赏鱼养护资料及实际混养场景
- [ ] **P0：Focus60家庭养护档案差分**：从现有已审数据直接读取水体、水温、pH/GH适用条件、成鱼体型、最低合理水体、饲养群体数量、性情、领地/咬鳍及捕食风险与成长繁殖例外，先把已有45种基础建档真正转成有用的家庭养护信息；15种只补实际妨碍用户安全决策的字段，不默认逐鱼研究。
- [ ] **P0：批量合规专业养护资料**：优先合法可商用的家庭观赏鱼结构化源及可核对养护指南，精确学名/品系、权利与实际饲养适用性，重要新增事实沿用原Reviewer和Field Authority，不建平行库/审核器。
- [ ] **P0：真实两/三鱼页面结果验收**：挑选温和低风险、谨慎混养、明显水质/领地/体型不推荐的常见家庭组合，验证四档条件、来源、实际需要的缸体/数量、替代物种及保存刷新。不可制造无证据绿灯，不允许初筛直接授权入缸。
- [x] **原野外研究队列降级**：TroPhish source608、剩余16未匹配科研字段及历史FishBase NC候选保留私有待审，不再默认持续挖论文；仅在重大安全问题或现行家庭资料矛盾时定点复核。独立Preview Safari/后端API验收仍保留原待办，但不与野外研究挂钩。


### 2026-12-01 · M2 Focus60余16项商业许可精准来源批量复核＋source608原文归属
- [x] **先关闭source608原始出处**：TroPhish2024 v2 (`Zenodo 13905414` CC BY)中的`sp_0062/predation`鱼类占体积2.674%，精确对应Pereira等2007年Neotropical Ichthyology Table2 `Moenkhausia sanctaefilomenae` N=68；但原始论文网页许可证**CC BY-NC 4.0**，`source_id→文献`原始交叉表未查得，故标为高可信来源推定/独立正式科学与使用权签核HOLD。原文包含鱼鳞、鱼血、残骸等食物分类，不能作为家庭鱼缸具体捕食或正向规则。
- [x] **剩余16字段一次性对现成结构化源交叉匹配**：AquaCompat CC BY 29无精确项，USGS FishTraits无字段，Neotropical身份/生态码7项但非目标领地/捕食事实，Tankmate一条身份无目标领域字段，FishBase CC BY-NC私有摄食参考5项、猎物学名0。**新增可商用专业字段0；原Reviewer READY0、Field Authority批准0、PairRule0**。GloBI CC BY一般声明，但API探测403，不记匹配。详见`evaluation/product/aqua-m2-focus60-16-license-scoped-bulk-recheck-20261201.json`/CSV和`evals/AQUA_M2_FOCUS60_16_SOURCE608_REVIEW_20261201.json`。
- [ ] **下一唯一科学任务**：停止反复扫描上述无字段增益数据库；先把已有7项来源线索及2项已保存科研/参考的原Reviewer合法准入问题分流，再找真正提供本16项行为/捕食/海水pH且许可清晰的专业结构化源。独立科学和记录权利通过才进入原Field Authority，随后两/三鱼新增字段实际页面/来源/保存刷新验收。


### 2026-12-01 · M2余17项真正开放数据原件批量联结（最新科学进展）
- [x] **TroPhish Zenodo最新版本`13905414` CC BY 4.0原文件实查**：真实下载原CSV并核MD5；对剩17字段12种鱼精确学名匹配54,750条/982种数据，得到1种精确研究观察`sp_0062/predation`（9条，其中有`fishes`食物体积2.674%、源`608`、流水环境1999–2003），其余16项未命中。**新来源待审线索1，不是正式审核记录或批准；源608出处、上游权利与研究情境未签核**。`evaluation/product/aqua-m2-focus60-17-trophish-ccby-exact-match-20261201.json`。
- [ ] 新进原Reviewer必须先确认原始研究608的精确出处、许可与适用条件，再区分野外食性观察/具体家庭捕食对象；不能从记录里的`fishes`直接判定所有混养鱼有危险，也不能推断捕食概率。现**原Reviewer READY0、Field Authority新增批准0、PairRule0**；其余16项继续结构化开放源匹配，不重开单篇研究流水线。

### 2026-12-01 · M2 Focus60 专业资料26字段批量核验（当前科学主线）
- [x] 同一批次精确对齐原26字段、原95 Reviewer、Wikidata CC0 taxon、Tankmate CC BY自有表私有快照、既有海水pH数值参考及Naturalis原发表观察：原7已有来源＋原19缺源中另2旧证据关联（研究观察1/未批准数值参考1），目前9项有某类线索、17项在这些库存中仍无精确字段依据。**仅来源线索，新增合格原始资料与候审记录0，绝不按9项自动补齐**。文件`evaluation/product/aqua-m2-focus60-26-source-authority-differential-20261201.json`和CSV。
- [x] **原Reviewer**对26项真实`--verify-only`结果HOLD、READY0、模型/收费/重试0；原Field Authority新批准0、PairRule0。已审三鱼25°C→22°C从不推荐变资料不足并保留直接PairRule缺口；Chrome1280/390用户操作、三鱼重算/心仪备选保存PASS，入缸0。`evals/AQUA_M2_FOCUS60_26_BATCH_EXECUTION_20261201.json`。
- [ ] **下一唯一科学数据任务**：17项无精确直接字段来源批量匹配开放许可专业数据库；已有7＋额外科研观察1/实验参考1独立审核合法来源、适用条件与权利；取得真正科学签核后才送原Field Authority并进行新增字段的两鱼三鱼/来源/保存刷新实测，绝不提前给绿灯。




### 2026-12-01 · P0-2保护预览线上静态与API负例追加（最新）
- [x] Vercel已授权URL只读：远端正式版本JSON SHA`e3272f472309`匹配；混养/图鉴混养/隔离预览三路由HTML以及部署JS/CSS/favicon均HTTP200、MIME符合。仅确认可取回静态资源，**未验证远端React点击与保存**。
- [x] `/api/v1/compatibility` HTTP200是`text/html` SPA兜底，不是JSON API。构建无Serverless Functions，后端不可标PASS；记录独立限制，不能为此扩大本次P0-2发布范围。
- [ ] 在线10项真实Safari交互：必须在合法已登录的Work/browser环境测试，保留SSO，不转移短期分享凭据到受限工具。本地同版10/10历史PASS与线上HOLD分开。证据`evals/AQUA_P0_2_VERCEL_PREVIEW_STATIC_SMOKE_20261201.json`。


### 2026-12-01 · P0-2线上精确版本独立读回PASS（最新）
- [x] Vercel受保护URL合法只读：`/__aqua_release.json` HTTP200 + SHA`e3272f472309…`与32文件v2一致；`/compatibility` HTTP200，AquaGuide实际HTML入口已到达。项目SSO仍开启，用于核查的部署级短时访问链接已请求撤销、不生成新链接。
- [ ] 唯一剩余混养页面P0-2线上动作验收：真实Safari非登录态跳转Vercel SSO，安全检查拒绝将临时授权凭据交付本地Safari测试进程，未绕过，故无法声称线上10/10。需在合法签入的Work浏览器或项目认可的原点限定OIDC中执行真实选鱼/替代/重算/备选/26°C及刷新读回。此前本地隔离同版Safari10/10 PASS仅作为单独基线。
- [ ] 发布范围仍仅Preview前端；该Vercel部署日志无Functions，不能由页面HTTP200推断RAG/API可用。Production独立未批准。证据`evals/AQUA_P0_2_VERCEL_PREVIEW_REMOTE_SAFARI_20261201.json`。


### 2026-12-01 · P0-2最新受保护Vercel Preview成功（READY／线上Safari因SSO暂HOLD）
- [x] 用户已**明确单独授权Preview**：Vercel`dpl_ANckGXAo14oYwRY8ofy1fdP8wwbd`的精确32文件v2候选SHA`e3272f472309`构建READY，URL`https://aquaguide-gxu9m9xmc-chusday97s-projects.vercel.app/compatibility`；仍有SSO保护，target非Production、未分配生产alias。远端构建日志精确确认SHA；公共Git仅read-only，未push本地5提交/全部Dirty；Production仍原`dpl_BHGXReAQyaKdBjWo7gdEnt6v9n`。
- [x] 直接通过Vercel files上传两份受SHA锁定的输入、真实执行Vercel构建并确认READY，保存恢复Git Bundle与可复建Bootstrap脚本；上传拆分临时文件已按SHA核验后清理。
- [ ] **当前唯一P0-2线上验收阻断**：真实Safari访问该部署跳转到`vercel.com/login`；需合法Vercel登录态/临时可信来源令牌后检查受保护`/__aqua_release.json`和真实Safari10项操作。**禁止为测试关闭SSO**；此前本地3140精确同版本Safari10项PASS另行保留。
- [ ] **已知非本次P0-2范围限制**：远端构建日志“`No functions to analyze`”，此Preview暂未包含Serverless API功能，不能宣称完整Aqua后端可用。若要线上API完整闭环需另立准确API发布验收；Production始终另行审批。证据`evals/AQUA_P0_2_VERCEL_PREVIEW_20261201.json`。


### 2026-11-30 · 最新P0-2可查看精确候选（本地 Preview 3140 PASS，Vercel仍独立HOLD）
- [x] **隔离本地Preview已实际运行**：`http://127.0.0.1:3140/compatibility`，版号接口`/__aqua_release.json`回读v2 tar的`e3272f472309`；该端口只服务HEAD＋32个已审源码变更，与3135全部Dirty开发版相互隔离，Mac重启可能停止本地进程但归档可重建。
- [x] 在**运行中的3140**真实复测Chrome1280/390及Safari18.3 10/10项PASS（选择/替换/三鱼重算/备选保存/26°C原缸保存返回/390无溢出）；实际鱼缸写0。正式证据`evals/AQUA_P0_2_V2_LOCAL_PREVIEW_20261130.json`。
- [ ] **下一唯一执行点**：需要明确授权“**将SHA e3272f472309的32文件v2候选发布为受保护Vercel Preview（不发布Production）**”。项目`CONSTRAINTS.yaml`明定“推进”不自动授权远端写入；现远端只有旧SHA Preview。获得单独授权后需验证远端上传途径实际承接本地未提交的32文件，不可仅部署旧Git commit，然后Safari验证真实URL/确切SHA。Production/GitHub各自审批。
- [x] **图片不再扩大任务**：v2构建沿用原图片发布Guard，0新增未审图片。本P0不重新生成/审核81图，若出现明确的新版权/安全阻断再单项处理。


### 2026-11-30 · P0-2 HEAD+32文件 v2 当前唯一受控候选（本地完整QA PASS／发布权利签核待办）
- [x] 32文件v1发现图片内部审核JSON会被打进前端代码；修复为只在构建端读取权利/SHA清单并给前台注入已批准路径。只修改现有32路径中的`vite.config.ts`、`src/data/careImagePublication.ts`；新tar `evals/release-candidates/aqua-p0-2-exact32-safe-assets-v2-20261130.tar.gz`，SHA `e3272f472309`，没有添加新的源码范围/新API/新二进制图片。
- [x] v2精确归档完成**Vercel相同`npm run build`全链构建**、原图片Guard 11正负测试、71 JS文件无内部审核字段、0未批准图片、Chrome1280/390及真实Safari18.3全部10项操作PASS；官方`/_preview/interactive`独立缸水温26°C保存返回、0自动入缸。物种/养护SEO仍遵循正常代码构建的既有快照跳过规则。
- [ ] **下一唯一发布阻断**：技术范围与隐私安全已审；内联SVG作者/权利签核与原HEAD继承公共资源使用权仍不能仅凭代码审计自动宣称合法。完成精确 v2 来源/许可审批后，再单独获得**受保护Vercel Preview远端发布授权**并在实际部署SHA上Safari验收；Production独立批准。证据`evals/AQUA_P0_2_RELEASE_32_V2_SECURITY_20261130.json`。


### 2026-11-30 · P0-2 最新唯一32文件候选（本地闭环PASS）
- [x] 发布源码从59变32：剔除12科研候选、7独立RAG/养护变更，另8项非P0已跟踪文件用原HEAD；原正式工作区全部成果不删不回滚。正式清单和SHA `evals/AQUA_P0_2_RELEASE_32_SCOPE_20261130.json`，可恢复tar在`evals/release-candidates/aqua-p0-2-exact32-overlay-20261130.tar.gz`。
- [x] 同一精确tar从HEAD隔离重建Vite PASS、图片保护81待审0批准→0进入构建，308鱼47,278对状态/警告规则指纹无差异，Chrome1280/390与真实Safari18.3 10项全PASS，26°C保存返回且不自动入缸。
- [x] 3135本地Git SHA与工作区源码指纹分离、刷新入口真实PASS；3135仍是完整本地开发版，不是32文件独立包。
- [ ] **下一唯一执行点：** 独立核定32条源码的发布范围、来源/权利及安全后申请新版**受保护Vercel Preview**单独发布许可并做线上版本Safari验收；Production单独审批。证据`evals/AQUA_P0_2_RELEASE_32_ACCEPTANCE_20261130.json`。不推送整库3565 Dirty、不增加科研规则。


### 2026-11-30 · P0-2四项计划最近进展
- [x] **P0-1图片发布门禁恢复：** 从57升级59文件候选，现行Guard真实构建PASS，未获批准的81张图片均未进入构建；三路由需41个变更，整站另18个仍要独立代码/许可签核，未批准发布。
- [ ] **P0-2隔离Safari HOLD：** 原开发态10项历史PASS；静态构建首鱼候选可见且命中，WebDriver元素点击及W3C指针均无DOM click事件、React与sessionStorage未更新；须验证真实Safari输入通道，不能用JS `.click()`做假通过。
- [x] **P0-3当前3135新版预览PASS：** Git SHA/本地源码指纹分开展示，变更提醒和实际刷新可用，1280/390按钮回归及390无横向溢出PASS，原RAG执行配置已保留。
- [ ] **P1 Vercel Preview/Production HOLD：** 当前59文件跨域许可、安全和隔离Safari未签核；只在受控候选验收完成后单独审批Preview，Production另行审批。证据`evals/AQUA_P0_2_PREVIEW_REFRESH_20261130.json`。


### 2026-11-30 · P0-2 独立源码候选（本地构建与Chrome PASS／发布 HOLD）
- [x] 不复制3559脏文件、不改HEAD、不提交Git：以`500e60f9` HEAD+精确57运行依赖文件形成本地可重放覆盖包（510016 bytes），逐路径SHA和tar内容57/57一致；实际隔离Vite构建PASS，Chrome1280/390及替换/图鉴/收藏PASS。证据`evals/AQUA_P0_2_SOURCE_CLOSURE_CANDIDATE_20261130.json`、`evals/AQUA_P0_2_ISOLATED_BUILD_20261130.json`。
- [x] 独立尝试从57文件直接排除12个RAG/视觉跨域改动（只剩45）后构建：真实失败于`src/pages/Aquarium.tsx`需要当前`AquaMascotAvatar.tsx`，说明跨域引用确实存在，必须逐项判断、不能一律删掉。实验只写临时目录，已清理，不影响正式源码。
- [ ] **P0-2唯一下一开发阻断：** 57变更仅12直属UI混养服务，另外45跨RAG/Reviewer/图片/共享；先独立核对其必要性、使用许可和当前缺失的图片发布guard，尝试进一步缩到安全精确发布范围。隔离构建Safari完成验收仍HOLD（Chrome通过并不能替代），再申请独立线上Preview；Production永远单独审批。不得整库打包推GitHub或为了构建通过接受不相关内容。


### 2026-11-30 · 最新进展 P0-2 Safari 真实本地验收（PASS）与线上版本门禁（HOLD）
- [x] Mac Safari 18.3真实WebDriver，在1280/390分别通过按钮与选鱼重算、替代鱼列表/详情/替换、保存备选、独立测试鱼缸温度26°C保存返回且0生物入缸。测试` scripts/test-aqua-p0-2-real-safari-20261130.py`，证据`evals/AQUA_P0_2_REAL_SAFARI_20261130.json`。
- [x] 只读核对Vercel：最新READY Preview为2026-10-23旧SHA，不包含11-30未提交的P0-2功能。没有本轮可验收的线上Preview；真实Safari本地PASS不能冒充线上验收。
- [ ] **下一唯一执行点**：从本地3556个已登记Dirty中只提取P0-2批准文件形成可恢复的单一版本候选，独立批准远程Preview后验收精确SHA；Production单独审批。不继续找论文、增加混养规则或未经授权同步GitHub。见`evals/AQUA_P0_2_PREVIEW_VERSION_GATE_20261130.json`。

> **当前最近一次核心交付＝P0-2 混养结果页操作闭环（LOCAL PASS）。** 独立建议和按钮、选鱼重算、替代鱼、真实鱼缸参数编辑返回和备选保存已在Chrome1280/390与本地构建验收。下一唯一产品任务是**受保护最新Preview Safari真实操作／版本接纳**。既有M2科学字段/目录行为缺口保留独立Backlog，不自动重启论文逐篇查找或增加规则。


### 2026-11-30 · 混养结果操作闭环（本地已验收）
- [x] 建议区与操作区分离；桌面/390手机调整选鱼能定位原搜索框并立即重算，替代鱼独立展开、替换计算与图鉴链接均真实通过。
- [x] 原鱼缸水质与尺寸编辑入口、精确目标鱼缸和鱼种的保存返回、原测试组合读回、保存备选不入缸通过真实浏览器验收；完整构建通过，保留原实际入缸审批。
- [ ] **仍OPEN**：Safari/正式Preview用户验收与独立Production发布审批；后续并行处理仅目录行为8,848对待核黄色及RAG口语指代，不扩展逐篇论文检索。证据`evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。


### 2026-11-30 · 仅目录性情黄灯 10,961→8,848、RAG 自由问法（LOCAL PASS）
- [x] 复用原正式字段审核（仅`reviewed/supported`且来源验证的CatalogFieldReviews，排除draft/研究观察），将2,113组原“只有目录性情”黄灯细分为有可溯源原审核行为情境的**黄色**，未批准直接PairRule或降低真实风险；全部47,278对红10,859不变、绿3,366/黄33,053，0无效绿。警告中已接原来源登记的HTTPS链接。
- [x] 完成原10,961组同一结构化引擎差分，剩8,848对、63种鱼、首批60优先涉及3种；原Reviewer待审分流为4种已有字段但不能证明安全、3种有原登记候选／审查记录、56种本地原候选登记缺口。当前无商业或科学正式新批准，不把无候选误称外部无资料。
- [x] Aqua RAG 12种多样自然问法（包含两鱼正负判断）通过同ID、提及顺序、scope、ruleCodes和最终SSE正文对账；9个非配对/正在追咬等负例不绕过原RAG，全部0模型请求；旧8情境与网页桌面/390替换和构建回归PASS。
- [ ] **继续 P0**：在原60种已定科学审核范围内先处理红眼灯／黄倒吊／蓝倒吊三种尚未能出直接行为结论的字段，其余56种按原数据源和Reviewer做批量匹配但不扩大原批准优先范围；保留无证据黄色；RAG带历史指代、模糊同名鱼和真实线上自然语言/Safari仍未验收。


### 2026-11-30 · 目录性情 P0 本地交付和未关闭项
- [x] 原19,713对仅粗粒度目录性情黄色已复查：已审核的低／无领地字段在无实际攻击/追鳍/捕食风险时可优先于旧Territorial标签；原`catalog_temperament_caution`拆为已审核物种级风险与仅目录待核验提示，不建立新PairRule，不自动批准入缸。全47,278配对回归绿3,366／黄33,053／红10,859，不足0；65对误标黄修复，所有旧红保留。
- [x] RAG直接明确物种的两鱼／三鱼结构化路径与混养计算器同ID、scope、ruleCodes、最终SSE可见文本完成8场景正负回归（含绿色、pH/GH边界、捕食红、跨水体红）；两端共用引擎，模型请求0。桌面／390真实混养页替换、重算和图鉴导航回归PASS，完整构建PASS。
- [ ] **仍OPEN，不用凑绿灯关闭**：10,961对仅带未审核目录性情标签的黄色，应继续从现有专业结构化字段与原Reviewer批量补充实际对象/条件风险；再验RAG自由提问、含历史/模糊物种与真实网页最终回答，避免可见措辞绕过引擎。旧pH/GH边界HOLD、实际入缸许可及生产发布独立保留。


## CURRENT PRODUCT P0 · 2026-11-30 · 混养 M1→M2 · 60种真实使用验收与26字段批量原Reviewer（替代下方旧全量工作默认）
### 2026-11-30 · 本轮P0-1首项与P0-3局部交付（本地PASS，未上线）
- [x] 47,278对共享引擎复核：原7,090个“只待科学审核”的黄色已**不再因待审本身降级**；2,830个有身份与基础环境交集的初筛改绿（仅partially reviewed），4,260个仍黄但改用具体身份／目录环境问题代码，红10,859个及已审GH/pH边界完整保留。证据`evals/AQUA_COMPATIBILITY_47278_FALSE_YELLOW_REGRESSION_20261130.json`。
- [x] 原结果页已可见分缸/养护方案；原替代筛选不再局限60种，保留严格已审风险过滤，提供真实有证据候选的替换重算与图鉴详情链接，无候选明确回退分缸。桌面与390px真实页面、全构建PASS，未修改入缸权限或生产。
- [ ] **接下来的产品P0**：优先审查其余19,713对仅`catalog_temperament_caution`的目录粗粒度性情警告，定位真实风险再分层；随后做同物种ID／scope的RAG最终文本与计算器100%可见结论对账，不扩大逐篇论文审查。

### 用户最新P0优先级修正（2026-11-30）：先全量四档理论混养/实际入缸分层，独立M2科研不再挡基础产品
- [x] **全308鱼×47,278真实species_only配对统计基线已复算并存档**：486只是全图鉴（178非鱼）；绿471/黄35948/红10859/不足0，黄灯根因仅待科学审核7090、仅目录性情19713、其他风险9120、无警告25，271种无任何绿色配对。脚本`node --import tsx scripts/aqua-compatibility-308-fish-four-verdict-matrix-audit-20261130.ts`可重复全量审计。证据`evaluation/product/aqua-compatibility-308-fish-four-verdict-matrix-readonly-20261130.json`。
- [ ] **P0-1 四档理论初筛真优化**：先拆`screening_science_review_pending`、`catalog_temperament_caution`与真正咬鳍/领地/捕食等危险；仅无具体风险、身份可信、基础四维及水质真实交集的组合可显示「基础属性初筛可行」，未审核专业风险保留旁注，**绝非实际入缸许可**。`insufficient_data`仅基础字段缺失才用；原四维判缺温度/pH/大小/性情，需调整与用户指定水体类型/水温/体型/性情的合同，pH/GH作为条件比对不能忽略。红色硬阻断不得降级，所有GREEN具备明确理论范围/证据层级，不能把所有271零绿种强行变绿。
- [ ] **P0-2 明确理论对比与真实鱼缸决策分层**：图鉴`species_only`不依赖鱼龄/鱼缸尺寸，展示理论结论+已审核或标参考的最小缸体/群体数量；实际`tank`缺尺寸/目标温度仅提示需要补录条件、不得重写理论习性结论，也不得擅自批准实际新增。
- [ ] **P0-3 替代候选闭环**：复用现有`getCompatibilityScreenedAlternatives`，将仅focus60的发现范围扩至合格308鱼，按同水体、水温及pH/GH交集、身份/行为风险、尺寸过滤，仅输出2–3条真实合格候选（不足不凑数）；用户可一键替换待测鱼和重新测算，候选仍不等于入缸授权。
- [ ] **P0-4 RAG/计算器同源验收**：现有两端都调用`evaluateSpeciesCombination`，新增固定物种ID、相同scope、相同规则code的表格驱动正负E2E，核对可见回答不被Writer改结论；覆盖红色硬阻断、真实条件黄及无具体风险初筛绿，目标定性与核心冲突点100%一致。以前指定宝莲灯+熊猫鼠当前已审核pH仅边界黄、红绿灯+红鼻剪刀GH仅边界黄，需核对结构化源才允许改变，不可按目标硬编码绿。
- [ ] **M2科学审批转平行支线**：原60鱼26关键缺口与其余数据继续专业库批量匹配/原Reviewer/FieldAuthority，不以逐篇寻找论文作为理论判断绿灯改进先决条件；真实新增已审科学字段仍0。

- [x] **原Reviewer官方1957论文＋现代出版授权页并验证（LOCAL PASS，非正式审核签核）：** `sp_0473/territoriality` 已按准确种群和研究观察限制，经原Reviewer `--verify-only` 用原PDF页16原句SHA及Naturalis CC BY4.0原出版页SHA核验；16项反例拒绝。保留原PDF+HTML来源各自审核路径，QA源文件隔离临时复制并清理；无模型调用、零ledger写、零正式科学批准、原95正式队列未新增任务。证据`evaluation/product/aqua-m2-beckfordi-original-reviewer-verified-only-receipt-20261130.json`。
- [ ] **当前独立科学审核阻断：** 正式Reviewer仍需把这条原件已验证的研究观察纳入原95字段任务签核体系，并核验1957历史种群无领地 vs 1982同种雄鱼实际占地（繁殖与水体场景不同）；所有结论仅可限定研究条件，未核准不能写入Field Authority。原本单次有界本地/付费Review须满足既定双任务和调用授权，不能用`verify-only`伪造完成。并行剩18无来源字段按结构化数据库批量匹配，不退回重新搭建流程。

- [x] **新增一条商业允许公开研究原件，推进此前19个无来源重点字段中的1项到“有科学来源候选”**：`sp_0473/territoriality` 已登记Naturalis/Wickler1957原研究 `draft`，18页原PDF、原站CC BY4、ITIS历史亚种异名、800L混养条件与雄鱼争斗/未见领地原文页码及SHA经实测；对照Kuenzer1982同种群不同鱼缸雄鱼领地行为，保留冲突，不生成全物种“无领地”规则或“最低养10条”阈值。**剩18项无任何匹配科学来源候选，26项审批缺口仍26，原Reviewer READY0。** 两来源Tankmate原页`Group`表格单字段确实处于站点声称CC BY物种表范围，FAQ叙事全文及其上游引用使用权仍独立HOLD。12项新科学负例、32项HTML证据/表格篡改负例、原Reviewer和Chrome多鱼回归、完整build PASS。证据`evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json`。
- [ ] **下一次真正审批前动作**：先对`sp_0473/territoriality`做有条件科学Reviewer（1957与1982的种群/成年雄鱼/繁殖/鱼缸空间对照），对`sp_0470`/`sp_0473 social_behavior`按物种表Group字段做记录级独立使用权签核，不继承FAQ全文许可；审核通过后进入原Field Authority。其余18条无任何来源线索继续对成熟结构化数据库批量匹配，不改变已审混养准入。

- [x] **原ID与HTML声明对齐（两来源，准入仍HOLD）：** `sp_0470` Tankmate独立养护sourceId已加入原CatalogSourceCandidates/draft，原Zenodo仅科研观察引用不变；`sp_0473`已有Tankmate原正式sourceId经校验正确，不新建重复Review。两页站点JSON-LD `Taxon` 与英文FAQ原群体建议能和原HTML SHA逐一匹配，生成精确引用路径+段落SHA证据附件。原Reviewer只接收符合其PDF原件页码合同的证据，故HTML未自动进入READY；真实26 READY=0。13项反例、原审/现行两三四鱼浏览器及build PASS，正式审批0。证据`evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json`。
- [x] **原Reviewer同一验证入口已支持HTML/PDF（LOCAL PASS，权利科学HOLD）：** 原PDF原件页码审核不变；Tankmate两物种HTML以各自SHA、JSON-LD学名/FAQ原文、terms与how-we-check文件SHA做fail-closed验证，严格限制出版者与允许读取的原件路径。真实两HTML＋两PDF同一原Reviewer预检PASS，`sp_0473`原Citation匹配而状态`COMMERCIAL_RIGHTS_HOLD`，`sp_0470`维持独立养护draft及原Zenodo科研FieldReview隔离；原付费Reviewer `--verify-only` HTML正负测试通过且模型/ledger0。30项输入+6项入口负例、原PDF负例及本地混养/构建PASS。证据`evaluation/product/aqua-m2-original-html-reviewer-bridge-20261130.json`。
- [ ] **新的唯一证据阻断（非工程格式）：** 取得出版者具体群体建议的独立上游使用权/来源链记录级核验，并由独立科学Reviewer限定对象/阶段/饲养场景；完成后才允许原Reviewer有界模型请求、Field Authority最终签核及真实两三鱼判断变化验收。黑霓虹灯养护决策必须另行审核，不能自动替换Zenodo研究观察。未满足前本60种26字段真实Reviewer READY仍0、科学批准0；其余19无源继续成批精确匹配。

- [x] **26项精确原Reviewer差分＋2条CC BY家庭养护原网页真实性/使用权声明核验（仅证据准备PASS）：** 26中7有来源线索/19暂无精确来源；原独立Reviewer在优先26仍0真实READY。对`sp_0470`黑霓虹灯和`sp_0473`贝克福德铅笔鱼取得站点条款、数据沿革、准确物种原HTML四份实证SHA，站点自有表列CC BY4，图片除外；仍需独立核使用权链与特定饲养字段条件，6+仅为发布者养护建议不当生物最低阈值。原Reviewer两条当前均`ORIGINAL_EVIDENCE_HOLD/ORIGINAL_VERIFIED_FIELD_PASSAGE_MISSING`，须将候选来源ID及原始段落按原队列合规对齐，而非新建任务或伪造已审核。11项负面门禁及原26/60契约测试PASS，新批准/云写/收费调用0。证据`evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json`。
- [ ] **下一实际科学阻断：** 对上述2源的原文SHA→登记的sourceId与出版社原始段落→上游使用权/养护场景适用性，分别取得独立科学与记录级权利Reviewer结果；随后方可原Field Authority核准限定群体行为，真实两三鱼页面/依据/存储刷新验收。19项无源继续同批商业可用专业数据库精确匹配；剩248种保留不删。

- [x] **P0 物种资料→三项共同条件→混养主结论一致：** 沿用原`SpeciesKnowledge/FieldCoverage`，不另建判断引擎，选鱼后紧贴各物种资料展示已审水温/pH/GH交集；三鱼示例温20–22°C、pH仅7.0边界、GH没有共同范围，随后原引擎保持“不建议”与调整步骤；移除红绿灯即实时更新全部交集。加入第四种未审品系不得把既有GH硬冲突抹成未知，已审子集冲突明确标注“已审部分冲突”；其它信息待核验。1280/390 Chrome、三鱼3对/四鱼6对、308可搜/24常见、来源、备选保存刷新、完整构建PASS。仅展示级，无新增科学审批或生产变更。证据`evals/AQUA_COMPATIBILITY_REVIEWED_SHARED_WATER_COMPARISON_20261130.json`。
- [x] **P1已混养但暂未见异常：本地真实观察闭环PASS。** 仅当目标鱼缸已记录至少2种实际原住鱼，混养页直接进入原ObservationRecordDialog；保存正常或异常观察及原住鱼种/数量快照到已有养护时间线，刷新读回。Chrome1280/390、症状/无异常互斥、单种鱼拒绝、异常进入原诊断均PASS；即使用户报告暂未异常，原已审GH冲突与“不建议”仍不降级，实际鱼缸、规则审批、风险override均不变。证据`evals/AQUA_ALREADY_COHABITING_OBSERVATION_SEPARATE_RISK_20261130.json`。
- [ ] **发布级后续：** 受保护Preview与真实Safari验证鱼缸观察，再另行申请正式发布；本地E2E不算生产验收。

- [x] **补齐上一轮未验鱼缸表单／RAG追问焦点与滚动：** 用`?preview=interactive`隔离本地鱼缸成功复现添加鱼搜索失焦，原因是共用侧栏在每次`onClose`引用变化时重复清理焦点，改只在实际开闭时管理；桌面及390连续输入、Esc关闭、鱼缸数据不变PASS。RAG延迟mock SSE实测开场/回答3次祖先级`smooth scrollIntoView`，现仅滚内部对话区；模型生成中允许撰写下一问，但发送仍单飞、不会因上轮完成丢新草稿，两轮上下文读回PASS。鱼缸设置表单数值输入也通过无失焦验收，旧搜索、混养资料页面回归PASS。证据`evals/AQUA_ADD_FISH_CARE_QA_INPUT_SCROLL_FIRST_DIVERGENCE_20261130.json`。
- [ ] **发布与真实设备验收（独立阶段）：** 本地Chrome和模拟SSE不等于真实Safari/完整流式模型验收；先收敛唯一Preview并受保护验收，再另审线上发布。科学M2原Reviewer继续保持主线。

- [x] **P0 真实搜索输入丢字与滚动抖动：** 图鉴搜索即时聚焦、不再在state updater启动重复100ms计时器/滚动（修复“孔雀鱼”只输进“雀鱼”）；共用“顶部”按钮改为单滚动根，桌面由3次/手机2次并发滚动归1次。真实Chrome1280/390跨图鉴、全站搜索、养护指南及选两鱼后追加搜索PASS；原混养基础资料/判断回归PASS、npm build PASS。详`evals/AQUA_INPUT_FOCUS_SCROLL_FIRST_DIVERGENCE_20261130.json`。
- [ ] **跨页剩余输入稳定性审计（不扩大到未经复现范围）：** 无登录的自动化访问`/aquarium`会进入`/welcome`，因此鱼缸增鱼编辑窗、长时RAG跟进输入等未验证；有具体复现时抓URL/操作/焦点事件/滚动时间线，避免改一堆未出错控件。此项与混养科学Reviewer主线独立。

- [x] **物种基础信息在上／混养结论在下：** 新增只读物种资料映射与原组件小卡，最多6个关键字段：温度/pH/GH/生活环境/性格/空间，照片及学名可见，已审优先、旧目录和身份冲突参考值明确标记。三鱼3卡展示且在结论上方；迷你鹦鹉可选但旧目录信息不冒充审核。1280/390px浏览器验收、单鱼动态更新、移除重算、原308/24常见/3-4鱼与保存回归、完整构建PASS。科学字段审批仍沿原Reviewer，不新增规则或生产写。证据`evals/AQUA_COMPATIBILITY_SPECIES_BASICS_BEFORE_RESULT_20261130.json`。

- [x] **混养结果首屏“结论→主因→下一步”简化完成：** 原有冗长重复诊断卡片从主页面移除，依据与所有两两配对默认折叠。截图三鱼2对GH不交集、不推荐，首因不得错误显示群体数量不足；移除红绿灯真实重算，真实鱼缸不变，备选保存+刷新读回PASS。桌面/390px真实Chrome与原308搜索、三/四鱼配对回归PASS，完整构建PASS。证据`evals/AQUA_COMPATIBILITY_PLAIN_LANGUAGE_UI_20261130.json`。

- [x] **308可搜／常见24与三鱼整体可读：** 原60科研名单从搜索和选鱼门禁解除，迷你鹦鹉`sp_0021`重新可选；常见候选8→24（仍只是浏览，不构成正向推荐），原引擎三鱼3组/四鱼6组结果全展示并可逐对查看，整体以最严重风险判断，不会因单对切换而改变。390px悬浮按钮遮挡与重复入口收敛，桌面/移动Chrome回归PASS，4→3→2重算PASS，0发布/加鱼权限变化。证据`evals/AQUA_COMPATIBILITY_308_SEARCH_THREE_PAIR_UI_20261130.json`。

- [x] **来源引用与数据复用权分离：** 原26字段同一Reviewer输入新增精确网页`referenceLinkCandidates`，支持访问条件允许时先做只读来源核对、在答案主张处直接引用；现有6字段有可链接原页，网站整库复制许可证不作为引用链接前置。明确标记`sourceTextOrTableReuseApproved=false`及`referenceDoesNotGrantFieldOrStockingAuthority=true`；8项正反测试PASS，批准字段0。不添加第二来源系统或用户来源卡片。
- [x] **308鱼精确学名开放来源直接入私有Supabase：** 官方Wikidata P225/P105 exact QID 105、TankmateChecker exact care sheet 34（源行139、直接专业候选170 scope_hold）；数据库真实读回来源9→11、源行624→763、字段278→448，Private RLS维持不开放，正式`public`无变更。原网页、许可、版本、SHA、字段适用上下文均留可追溯；源码批量matcher与manifest测试PASS。证据`evals/AQUA_M2_WIKIDATA_TANKMATE_SUPABASE_PRIVATE_IMPORT_20261130.json`。
- [ ] **170个新待审字段→原Reviewer：** 对温度/pH/成年大小/缸体/性情逐字段比对已有事实和来源范围，群游数字为网站推荐不是硬生物最低数；原Field Authority批准前不得将候选推给`evaluateCompatibility`或实际入缸。
- [ ] **USGS生态源下一阶段：** 官方NAS数据集CC0为非本土物种地理出现/引入记录，而非家庭缸温度pH、最小缸体；先限定可证明的生态字段并精确学名匹配，避免把地理记录变成养护安全建议。- [ ] **继续广泛匹配其他专业网站：** 对目前没有引用链接的20字段按精确学名／字段优先找公开原页；阅读与引用不必等整库授权，但要检查站点访问条款、禁止大量复制原站内容；当准备复用受保护数据或用于实际混养判断时才走对应权利／原Reviewer门禁。
- [x] **60鱼/26字段既有来源及FishBase原始字段批量对账：** 7旧source-bearing逐个记录权利/阶段，19原缺准确证据字段中18已有精确FishBase物种行，但仅2条直接行为证据线索（`sp_0135/social_behavior`和平社群Ref6398、`sp_0473/territoriality`雄鱼护域Ref12225，均CC BY-NC）；`sp_0433`旧学名应单独审核`Petitella rhodostoma`沿革，不能自动转移捕食事实。TankmateChecker 2物种页+版权条款/来源说明的4份真实网页取得hash，本站CC BY声明不能代替独立科学及上游签核；7/19分组与原Reviewer安全门禁回归PASS。证据`evals/AQUA_M2_FOCUS60_26_SOURCE_RIGHTS_FIELD_AUDIT_20261130.json`。
- [ ] **本批26字段仍无新增Field Authority批准：** 不把18个物种匹配称作18个已填字段。优先解决2个NC行为线索的原出版社版权/科学场景、2条CC BY养护站定性内容的原Reviewer PDF与独立适用性约束、1998 BMELF沿革以及1条红鼻剪刀身份桥接；其余17/19字段仍没有足以直接提交科学Reviewer的字段级可商用原始证据。证据合格后继续原Reviewer→Field Authority→两三鱼页面真实判断变化。

- [x] **2026-11-30 本地明确两/三鱼RAG问答修复：** 旧livestock_change权限答复跳过四档Domain，本轮改为直接呈现原引擎事实/风险/已审来源/安全替代候选，真实3135三配对SSE/最终QA均PASS；4案例回归PASS，0新增模型请求与放养许可，完整build PASS，修改目标TS0错/历史46错。证据`evals/AQUA_M2_FOCUS60_SOURCE_MATCH_AND_RAG_20261130.json`。
- [ ] **26字段批量实际审批仍OPEN：** 原Reviewer 7条已有线索和19条缺精确来源复核测试PASS，但旧19数值报告仅和现26重合2字段、0可商用科学Reviewer-ready，不能重复计数。下一执行必须走原出版社字节+许可证+特定物种用途/冲突→现有Reviewer→Field Authority→真实用户2/3鱼结果变化，不建立新审核系统。

- [x] **本次混养引擎局部可用化：** 60种240对实测28可行初筛/141谨慎/71不推荐/0缺基础，26个缺关键专业已审证据的假绿灯改为谨慎；明确风险保留、替代候选仅初筛、入缸许可未放宽。3135真实两三鱼与390px保存刷新/数量1→8重新判断PASS；全量`npm run build` PASS，目标TS0错/历史48错。
- [ ] **本次未关闭项：** 宝莲灯＋熊猫鼠已审pH仅6.0边界仍谨慎（4组3符合预期），不得伪造绿色；RAG真实新问答未完成、3135 LaunchAgent 同配置自动重启及桌面/390复验已PASS，原M2 26字段与首条正式Reviewer仍OPEN。以证据`evals/AQUA_COMPATIBILITY_ENGINE_SCREENING_VS_STOCKING_20261130.json`继续，不提前发布。
- [x] **真实用户闭环PASS（未发布）：** 1280px用熊猫鼠+孔雀鱼，再加宝莲灯，2/3鱼结论仍资料不足、6→9条来源、种草本地真实保存与刷新读回、原鱼缸未被新增鱼污染；390px熊猫鼠+黑莲灯未审核身份/行为同样资料不足、可见来源与保存读回PASS，0误入缸。**不能把安全拒绝算作新增可混养正例**。
- [x] **同一后台默认26项：** 60鱼范围内26个原直接缺口在原`/admin/compatibility`作为默认筛选，旧95/20保留历史核对；1280/390真实Chrome 26→95→20/61/25/9切换均通过，无重复科学批准入口或移动横向溢出。旧20浏览器测试已适配新默认规则。
- [x] **仅26项真实Reviewer输入差分：** 26项覆盖14种重点鱼（15种总体待证中另1种无直接缺口），14无review/7 unknown/5 draft；7项有既存来源线索需先核上下文和许可、19项批量从专业数据库精确匹配；黑莲灯与铅笔鱼两条站点家庭养护来源仍待科学适用性/上游数据权限复核。仅原Reviewer与Field Authority可最终签核，本轮0新增批复。
- [ ] **下一项产品执行：** 将这7项先做来源原页/文件SHA/用途及冲突批量复用，再统一对19项跑结构化源学名+字段精确匹配；只对新增有效来源提交原Reviewer，尽快取得首条真实正式批准并做两/三鱼变化验收，其他248种继续暂停。

## CURRENT PRODUCT P0 · 2026-11-29 · 混养 M1→M2 · 首批60常见家养鱼（优先于以下历史308全量工作）
- [x] **明确首批对象并锁定范围：** 现有308鱼仅选60个独立双名学名/目录ID作为下一轮M2新增专业审核对象；248个其他ID暂缓增量，但仍完整保留图鉴/已存鱼缸/已审专业数据，不删除。现有共45种核心数据满足通用建档，15种仍需身份/科学补证；95直接缺口只分派**26项**，其余69项暂缓。
- [x] **产品入口最小范围修复：** 新候选搜索、推荐和种草导入按60名单过滤；现有鱼缸原住鱼及旧URL保留既有审查，不自动替换或添加鱼。保留原确定性风险引擎，60名单成员不能获得自动正向PairRule。正式清单`src/data/aquaM2Focus60.ts`，命令`research:compatibility:m2-active`、`test:compatibility:m2-active`。
- [ ] **下一唯一产品验收：** 首先用45个已审核心对象做真实两/三鱼桌面/手机判断、解释与收藏保存刷新，记录资料不足和行为风险，而非造绿色配对；并沿原Reviewer按批处理15个待证对象相关的26项核心缺口，取得新增**正式批准字段**后再验证混养变化。248暂停新Review工作；海水与淡水不混养。
- 本决策替代下方“308个全量新审核”和“剩余95按全物种继续抓取”的下一任务优先级；下方历史条目保留为已发生事实和恢复证据。


## CURRENT PRODUCT P0 · 2026-11-21 · 唯一混养执行主线 M1→M2（本节优先于下面的历史P0）
- [x] **2026-11-29 · 95字段许可来源匹配首轮完成**：完整审计95字段/39种鱼；TankmateChecker CC BY 4.0精确匹配2个social_behavior字段（`sp_0470`黑霓虹灯鱼、`sp_0473`铅笔鱼），新增来源—字段候选1条，`sp_0473`为原草案来源复核。两条均为待审，不批准；`sp_0473`现有群养数量6/8/10冲突升级处理。FishBase CC BY-NC、Fishkeep禁止批量再利用、AquaInfo保留版权、Aquarium Compass许可未确认均排除；AquaCompat已有30个语义候选仍不适配。报告`evaluation/product/aqua-m2-95-licensed-source-match-batch-20261129.json`；测试`AQUA_M2_95_LICENSED_SOURCE_MATCH_BATCH_PASS`。当前新增待审1、正式批准0、仍缺正式批准字段95。
- [ ] **下一批**：继续为剩余93个无TankmateChecker精确候选字段做物种名+字段级匹配；优先寻找CC0/CC BY结构化数据库及其原始数据集，不抓取/复制仅可浏览的商业养护网站。对群养数量冲突及捕食/领地等直接影响混养结论的字段，才升级原始论文/专业来源逐项核验。玻璃猫鱼Gong修复任务单独保留，不混入此批。

- [x] **2026-11-28 · 原Reviewer本地Qwen3.5:9B两条来源受控执行完成**：沿同一`run-aqua-m2-independent-field-review.ts`及原Review对象执行2次本地调用、0重试。Gong 2025原摘录429字符并截断于`under hypox`，且模型引文未逐字匹配，按原契约无效HOLD、不重试；Smith 2023取得有效`SOURCE_SCOPED_REVIEWER_RECEIPT_ONLY`，只支持定性群游/社交行为观察，未证明生命阶段或精确最低群养数。无科学终审、权利签核、Field Authority批准、PairRule、生产写。原始回执见`evals/AQUA_M2_LOCAL_QWEN35_REVIEWER_RUN_20261128.json`及Ledger。
- [x] **2026-11-28 · ModelScope免费额度已查明，但正式Aqua审核不使用该免费服务**：账户余额250魔粒、模型每次1魔粒，然而官方API-Inference条款限定非商业/非盈利用途；Aqua正式产品审核不得将这条服务当作商业合规方案。Runner推理域名TLS同时失败，实际模型调用0。
- [x] **本地Reviewer提供方切换已完成**：Ollama `qwen3.5:9b`，Q4_K_M，Apache-2.0，固定调用`127.0.0.1`，单次无重试；同一Reviewer执行器与原Ledger继续使用。
- [x] **2026-11-28 · Gong 2025完整摘要原文修复完成**：从同一IOP出版社PDF第2页`Abstract`到`1. Introduction`提取完整1564字符，原PDF SHA不变；passage SHA更新为`98862bfc0b9dbf24ae78fcbba55329a9058ac92073e1bf45063ce0e9660ddd30`。完整包含群体结构结果及低于25%氧饱和度的群游协调阈值。原Reviewer verify-only、2份出版社PDF来源核验、8项原文/许可负例和95字段回归PASS。本轮模型调用0，原Ledger两条旧回执不变。
- [ ] **下一执行点：等待用户单独授权后，才对修正后的Gong来源发起一次原Reviewer请求**。新requestId=`baf14fbdfa748ea1d722d602ab126a055e557714cf2e55ff2a3b29e813ea4620`已计算但未发送；旧requestId不重试，Smith已完成的任务不重排。任何有效Reviewer回执之后，仍须独立科学终审、记录级rights签核，再交原Field Authority；`minimumGroupSize`继续为null，不得新建队列、自动批准或写PairRule。

- [x] **2026-11-28 · 恢复上轮未封存的308鱼→同一原Reviewer批量管道，首批真实来源证据PASS**：原Authority起点`--preflight BLOCK`只涉及上轮未登记5文件；恢复检查`--check-task-scope`逐项PASS，没有丢弃或回滚历史Dirty。完善`src/services/compatibility/aqua-m2-full-catalog-reviewer-pipeline.service.ts`路由、原`run-aqua-m2-independent-field-review.ts`的**商业开放许可来源模式和原创PDF强核**，支持`--verify-only=true`独立复核、按Publisher原PDF SHA、逐字段原文所在页、许可CC BY、标准学名、来源范围、原尝试Ledger去重，再决定能否送原Reviewer，**不新建审核器/队列**。批次入口`npm run -s research:compatibility:m2-full-reviewer-precheck`真实扫描308×8=2464、95直接缺口中61无记录/25unknown/9draft；第1个`sp_0458/social_behavior`与原任务`research-review-6a61099631b78e794b23`绑定**两条Gong/Smith真实CCBY原始PDF证据审核任务**，2/2文件SHA、原PDF页内原文和出版社许可二次核验均PASS；其余8草案仍HOLD。实际`test:compatibility:m2-full-reviewer-precheck`（源8项恶意变体、重复收费调用拦截）、完整`test:compatibility`、`build:web`PASS。**只完成Reviewer真实源证据准入，不是正式科学批准**：ModelScope实际收费调用0（须单独限次费用授权）、独立科学最终签名0、字段记录最终rights签核0、正式批准0、正向PairRule0、线上写0。证据`evals/AQUA_M2_308_ORIGINAL_REVIEWER_PRECHECK_20261128.json`。
- [ ] **下一产品工作仍为原唯一科学与rights Reviewer批量签核，而不是再次制作单鱼草案**：原Publisher两份玻璃猫鱼源已具备原Reviewer调用资格，但只有独立批准与最终产品使用权签核才能进入原Field Authority；涉及收费的Reviewer请求必须具备明确限次授权及一次性Ledger，不能默认发起。其他8个原草案应按同一证据原件/学名/用途/商用权利标准成批处理；61无review及25unknown继续批量查新合规结构化来源，冲突才个别研究。得到真实新批准字段后，再在两鱼/三鱼网页验证解释、来源、鱼缸保存与刷新。不得将实验分组数视为硬最低数量，不得自动混养绿灯。

- [x] **2026-11-28 · M2已正式切换全物种数据工程批次（替代逐鱼研究）**：复用现有`FieldCoverage`、原95缺口、10来源注册表及原`CatalogFieldReviews`，同一次无付费/无云写CLI`npm run -s research:compatibility:m2-full-catalog`真实覆盖308鱼×8=**2464字段位**：1271 reviewed／1193未就绪。1193明确拆为728身份领域、370品系、95直接科学；直接缺口涉及**39鱼**、61无Review/25原unknown/9draft。核实10来源中3份已有原始文件的SHA，**6个直接字段位存在已登记的开放许可声明线索但非科学/权利正式批准**；没有从FishBase NC/受限来源复制商用资料。输出`evaluation/product/aqua-m2-full-308-batch-20261128.json`（308鱼全域原字段和95原Reviewer分流）与`src/data/generated/aqua-m2-95-field-review-batch-20261128.json`（无私密路径、单一Admin只读投影）。原`/admin/compatibility` 20子视图保留在95全批次内，新增全部95/无记录61/unknown25/draft9筛选，无第二套审核入口；PC1280/移动390真实Chrome5种筛选、来源、无按钮、0JS异常、移动无横向溢出PASS。正式build:web PASS，字段及源SHA严格单测PASS。全量科学审核新增批准=0、PairRule=0、生产写=0。新Authority决策`AQUA-M2-FULL-CATALOG-BATCH-FIRST-20261128`优先于旧单鱼工作。
- [ ] **M2下一批直接按同一95字段工作包批处理科学与rights，不回到单鱼逐篇查找：** 将现有9条草案作为同一个独立Reviewer批次，分别核候选用途（家庭饲养建议／研究观察），11+14条原unknown按是否存在**新的**可商用精确来源批量重审，不为旧FishBase/Seriously Fish受限数据重开历史采集。61无字段记录优先批量寻找允许商用、原始SHA可验的结构化来源，经一次性学名+字段join再提交原Reviewer；身份728和品系370只在各自Authority执行，不转成“找一篇文献”。只有完成真实Field Authority批准，才对新增字段运行真实两鱼/三鱼浏览器判断变化、来源和保存刷新；未有新批准不能宣告M2关闭。

- [x] **2026-11-28 · `sp_0458` 原出版社文件证据核验阻断已关闭（正式科学签核未关闭）**：原唯一玻璃猫鱼Reviewer任务仍1个、来源两篇。直接读取受保护Aqua-Recovery原PDF，Gong与Smith两份文件的SHA-256与正式来源登记**2/2一致**；Aberystwyth官方学术页及MDPI出版社论文页均明确申明对应文章CC BY公开许可，原科学主张严格限于`Kryptopterus vitreolus`同种群游观察／公共水族馆社会福利参考，不推断家庭鱼缸最低几尾或跨物种安全。已纠正原Review草案“出版社PDF未核验”的过期错误，并在**现有20项集中审核**中显示“SHA 2/2已核／不重复下载”；PC1280/手机390真实Chrome、来源SHA专项负向门禁PASS。**云端原来源仍rights_verified=false/授权用途unverified；最终记录级署名使用范围及独立科学签核、Field Authority均OPEN**，所以新增正式字段0、PairRule0、95缺口不变。证据`evals/AQUA_M2_SP0458_PUBLISHER_ORIGINAL_RIGHTS_SCOPE_20261128.json`。没有新任务、云写或生产部署。
- [ ] 下一步只处理**原同一`sp_0458/social_behavior`审核对象的两项真正剩余门禁**：独立科学Reviewer确认“同种群游观察/条件性福利建议”在家庭鱼缸语境的可用边界；逐字段确认CC BY署名、文章中的第三方素材排除及最终产品展示使用范围。完成原Field Authority后才允许真实两鱼/三鱼新字段消费验收。不要再以已核的两PDF文件SHA作为阻断、不要制造群养数字或临时绿灯。

- [x] **2026-11-28 · M2首批20项既有专业字段集中审核工作台完成本地真实网页验收**：从当前95直接缺口**精确读取既有**9条`draft`及11条`reviewed_unknown`（5 pH、5最低缸体、1群体行为），在原`/admin/compatibility`的专业字段审核模块内新增**只读、可展开20条**的统一核对列表，逐项显示原物种ID/字段/原审核状态、已登记来源链接（如有）、原不确定原因和下一步，避免反复在源码中寻找、重复建第二套Reviewer或冒充已审批。1280px/390px真实Chrome共两轮均20/20渲染、展开、来源链接、0 JS异常、0新增审批按钮、390px无横向滚动PASS；`npm run -s build:web`与完整`npm run -s test:compatibility`PASS，当前工程全量`tsc`仍因历史archive/scripts报错，针对本次编辑的页面及批次数据专门TS检查**0条直接报错**。**受保护玻璃猫鱼原任务在匿名本地预览因登录服务未配置仍不可读取**，不绕过授权或签核；其本地原任务1及2篇PDF负例PASS。证据`evals/AQUA_M2_FAST_20_EXISTING_REVIEW_ADMIN_20261128.json`；无新增正式科学字段、无配对绿灯、无Supabase/GitHub/部署写入。当前95直接缺口仍61无review/25unknown/9draft。
- [ ] **集中审核下一步：按原 Reviewer 处理已有证据，不为20项重新抓取相同受限来源**。优先核`sp_0458`原两CCBY论文的适用性与来源权利（仅群体观察）、`sp_0472`CC0编辑性6+家庭缸建议（明确福利最优并不同）、`sp_0470`Zenodo研究只读范围；11条既有`unknown`已明确缺精确合法的家庭缸pH区间/最低尺寸/群体依据，不可从旧FishBase等受限来源猜测；待有新的开放来源再集中复核。独立科学和权利签核前不进入Field Authority与用户实际入缸结论。正式业务字段批准仍0。

- [x] **2026-11-28 · 开放CC0三鱼家庭群养候选完成独立资料交叉核对，纠正不实硬阈值**：原3个精确审核草案并未科学获批；对照美国FWS《Reedfish ERSS》p6所引Miedler1999“未定义明确社群系统／鱼缸可聚集”，将`sp_0106`草绳恐龙鱼数值硬下限2撤掉，改待审`{mode:variable,minimumGroupSize:null}`；对照ANGFA16年饲养经验5+、Aquagreen养殖者6+及DSS8+，将`sp_0134`燕子美人待审改`{mode:group,minimumGroupSize:null}`；`sp_0472`企鹅灯暂保留原站CC0编辑性建议6+作为待审，Seriously Fish建议6+、理想10+**仅人工科学对照，不得将版权受限数据写商用库**。三条仍`draft,resolution=null`，原HTML SHA/记录级使用权与独立科学Reviewer HOLD，runtime、PairRule和实际入缸0新增。科学证据`evals/AQUA_M2_CC0_THREE_SPECIES_SCIENCE_CROSSCHECK_20261128.json`；专项测试PASS。**真实专业直接缺口仍95=61无review+25unknown+9draft，正式批准0。**
- [ ] **当前唯一继续条件**：原3条先补来源原始记录（Mac 429，不得绕限抓取）和适用性审核；优先核`sp_0472`是否能作为带明确“养护建议／非生物学阈值／更大群体更理想”条件的合理字段。其它61无审核字段继续开放CC0/CC BY原始结构化批量差分。没有独立科学和记录级权利签核，不推进正式 Field Authority、正向PairRule或新字段网页成功声明；旧数据库书面许可申请不恢复。

- [x] **2026-11-28 · 首批开放商用（CC0自有编辑资料）精确养护字段批量接入原Reviewer**：AquariumHQ公开将**其自有husbandry synthesis**列为CC0（不包括第三方图片、引用来源/照片），真实物种档案精确匹配3个原无Review槽：`sp_0106/Erpetoichthys calabaricus/social_behavior`同种2+，`sp_0134/Iriatherina werneri/social_behavior`8+，`sp_0472/Thayeria boehlkei/social_behavior`6+（原建议8+更好）。均为来源自己的**编辑性家庭饲养意见**，不是实验研究最低限；在原`CatalogFieldReviews`与来源入口以3条`husbandry_decision,draft,resolution=null`登记，禁止进入runtime/PairRule。Mac原网页HTTP429尚缺原SHA与记录级权利确认，独立科学Reviewer亦未通过；原玻璃猫鱼Reviewer仍1任务/2 PDF。原95直接缺口现在**61无Review/25 unknown/9 draft/0新批准**。原专项+完整混养回归PASS，证据`evals/AQUA_M2_OPEN_CC0_HUSBANDRY_BULK_20261128.json`。
- [ ] **下一批唯一合法工作：开放许可原始记录批量核验与科学适用性**：对当前3条CC0编辑性建议取得原始许可/页面可验证记录与独立科学支撑，能正式批准才走原Field Authority和新字段实际两鱼/三鱼网页验收；其余61无Review优先继续在确定许可的结构化来源精确净增。根据新`AQUA-M2-OPEN-COMMERCIAL-NO-LICENCE-APPLICATION-20261128`，**取消将Seriously Fish等专有数据库申请批量商业书面授权作为P0**，旧询问文件不发送、只归档；不复制NC受限资料、不降科学门禁。

- [x] **2026-11-28 · 取得首条可商业复用声明的明确家庭养护建议并接原Reviewer（科学/rights继续HOLD）**：精确物种`sp_0473/Nannostomus beckfordi/social_behavior`，TankmateChecker `https://tankmatechecker.com/fish/pencilfish/`明确建议同种**6+尾**；官网自有物种资料表声明CC BY4、图片排除，但网站引用FishBase与Seriously Fish等上游资料，必须逐记录确认来源权利及署名。原`CatalogFieldReviews`新建**唯一draft** `usageScope=husbandry_decision, proposedValue={mode:group,minimumGroupSize:6},resolution=null`，不进入runtime。DSS建议至少8/理想10+，Seriously Fish理想10+，FishBase旧文献5+仅用于对照、不得商用复制；独立Reviewer待判断数值的适用条件与实际科学支持，禁止将6当唯一通用下限。玻璃猫鱼`sp_0458`仅在原source registry加入该网站同种6+补充来源，**旧Reviewer任务仍1个、原两PDF不重导**。正式直接缺口95项=**64无Review/25旧unknown/6草案**，批准0、PairRule0。针对性来源/玻璃猫鱼负向测试、完整`npm run -s test:compatibility`PASS；权利材料与证据`docs/05-validation/AQUA_M2_BULK_DATA_LICENCE_OUTREACH_20261128.md`、`evals/AQUA_M2_OPEN_CC_BY_HUSBANDRY_SOURCE_AND_LICENSE_20261128.json`。无云数据库/GitHub/部署写入。
- [ ] **下一实际决策点：批量授权＋科学签核，而非继续单篇论文**：Seriously Fish官方要求商业物种数据书面许可，已有30–50鱼试点CSV/JSON/API、成本、更新、署名及派生判断使用权的英文询问稿；Aqua Life README宣称MIT但根LICENSE缺失且网站条款非商业，必须确认；TankmateChecker开放声明需核上游受限来源独立性、原网页SHA和准确单字段权利。**三个问题目前均未发送或取得正式许可**，不能自动批准/导入。首个被独立科学和权利签核的真实husbandry字段再走原Field Authority及两鱼/三鱼网页新增字段验收；保留现有已审字段Chrome保存/刷新PASS和科学绿灯门禁。

- [x] **2026-11-28 · 现有已审专业字段真实两鱼／三鱼 Chrome 用户链路与保存刷新闭环 PASS（不是新增M2字段签核）**：唯一正式工作区恢复`--preflight PASS`，既有`npm run dev`重启本地web3000/API8787均HTTP200。真实1280px Chrome：熊猫鼠+孔雀鱼2鱼`insufficient_data`呈6条来源；再加宝莲灯3鱼`insufficient_data`呈9条来源，新增pH风险且证据标题已含全3种；在未提供原`onSaveToWishlist`的独立兼容页，原“已加入心仪草稿”实际**仅toast不落盘**根因已修，复用既有`addSpeciesFavorite`保存两候选、刷新后收藏仍在，测试鱼缸只保留原熊猫鼠6尾，未违规加鱼。390px真实Chrome：迷你鹦鹉鱼`sp_0021`身份HOLD，来源可见、保存候选刷新成功且不入缸。原8组真实物种旧绿灯预期收敛为现有M2独立配对正向证据门禁、GH/温度硬阻断；实际8/8和现有`npm run -s test:compatibility`、正向科学门禁回归PASS。证据`evals/AQUA_M2_EXISTING_FIELD_TWO_THREE_BROWSER_20261128.json`。无数据库/GitHub/部署写入。
- [ ] **仍未关闭的M2新科学字段产品验收**：上述PASS只覆盖**已有合格字段的真实页面与候选持久化**；65无Review、25 unknown、5 draft、95直接核心科学缺口仍原样，独立科学/记录级使用权与真正正向PairRule未批准，不得冒充正式新字段推动了2/3鱼判断。专业数据库批量许可询问（Seriously Fish优先）仍待联系/正式书面许可，获得真实已审husbandry字段后，再重跑同页新字段判定变化、来源、保存刷新。

- [x] **2026-11-28 · 真正水族箱条件的精确CC BY 4.0原论文进入原`husbandry_decision`待审路径（禁止猜结论）**：`sp_0060/Sphaerichthys osphromenoides/social_behavior`，Zworykin等2024 Springer DOI`10.1007/s10641-024-01530-5`，出版方原PDF 1,661,238字节 SHA`02eab304b1abb1f2f8cef19d40759417fa377a897eca3585036370b4291268d9`实取核对，Rights页CC BY4。原研究记录2019-2021荷兰水族箱54/70/120L、同种4–13尾、25–27℃、pH5.5–6.5，32次产卵观察，并有成对和群体繁殖情境；**以上都是实验饲养条件，不能变成最低缸体、最低群数、安全pH/温度或跨种绿灯**。仅在原`CatalogFieldReviews`和原来源候选入口新增`usageScope=husbandry_decision,status=draft,proposedValue=null`，实际独立科学/来源权利双签核仍HOLD，未建立第二Reviewer。相同学名`sp_0136`不自动继承。当前65无Review+25unknown+5draft=95核心缺口未消除，正式approved=0。防伪审批、身份独审、原玻璃猫鱼任务不变测试PASS，证据`evals/AQUA_M2_FIRST_CAPTIVE_HUSBANDRY_SOURCE_REVIEW_20261128.json`。
- [ ] **下一审批+产品验收门槛**：原Reviewer必须判定该论文关于繁殖条件的观察能否支持**一般饲养群体行为**；如果当前Field Authority无法限制到繁殖情境，严禁支持泛化的`social_behavior`，可保留研究观察。只有取得支持一般饲养的独立科学证据＋记录级使用权签核＋正式Field Authority，通过真实两鱼/三鱼网页的依据、判定、保存和刷新读回后才能更新产品；未授权前保持旧结论。
- [x] **2026-11-28 · 首条真正精确物种/CC BY4新来源写入原Reviewer入口（仅科研观察待审）**：`sp_0061 / Semaprochilodus insignis / social_behavior` 新增原CatalogFieldReviews `research_observation` draft+原CatalogReviewSourceCandidates `peer_reviewed` draft（PeerJ Nunes等2023，DOI`10.7717/peerj.15503`；原完整NCBI PMC BioC XML 169069字节 SHA`8f1185bb...6048a6b`、抽样及迁徙段落SHA逐项绑定；公开原文标CC BY4但最终记录级权利签核未获）。原文涉及野外241尾/11地个体抽样、迁徙群体及野外群游讨论，只支持`mode=group/minimumGroupSize=null`**科研观察，不能推导家庭水族饲养最低数量、领地/捕食或正向混养**。同拉丁学名`sp_0137`未继承，仍无review。67无Review→66、原3 draft→4，25 unknown不变，正式95直接核心科学缺口未减少、批准0。真正来源QA、伪造reviewed反例、原玻璃猫鱼任务1/2源负例PASS，证据`evals/AQUA_M2_FIRST_CC_BY_EXACT_SPECIES_SOURCE_INTAKE_20261128.json`，无Supabase/GitHub/Vercel写入。
- [ ] **下一唯一产品实质阻断**：对本条野外群游draft独立Reviewer只做科研观察与合法使用权判断，不允许展示成饲养建议；继续给66无Review中的混养风险字段寻找**真正水族箱养护**的精确来源，并与25旧unknown条件缺口去重。需一条获得科学/rights正式签核的husbandry_decision字段→原Field Authority→真实两/三鱼来源、决策、入缸、保存刷新读回；保留`sp_0458`既有唯一任务/双PDF，不复制或自动批准。
- [x] **2026-11-28 · 67无Review＋25项unknown完成逐字段来源筛选与原审核First Divergence分类**：只读可复跑脚本`node --import tsx scripts/aqua-m2-field-gap-67-25-triage-20261128.ts`及反例QA。67项按混养风险分布领地24、群体21、捕食14、空间4、pH3、温度1；25项由原CitationIds/ConflictNotes精确区分猎物方向与阶段9、pH范围4+仅单点1、缸体最低5+来源冲突1、情境攻击3+繁殖护巢1、群体模式1。真实下载TroPhish Zenodo CC BY4原CSV12,228,360字节/54,750行，出版方MD5完全匹配，针对14无Review捕食字段13独立学名精确命中**0**，不得入库；另Dryad CC0群游库官方元信息及SHA可读但原CSV HTTP401，不能宣称有效命中。逐字段来源／风险／不重复研究账本`evals/AQUA_M2_67_25_SOURCE_FIRST_TRIAGE_20261128.json`，正式新增科学批准0，玻璃猫鱼唯一任务及2原始PDF未动。
- [ ] **下一步只推进实质合法新增证据及独立正式审批**：67项以已知精确`catalog_key/field`为键从可商用结构化专业数据找实际有新信息的原始来源；对25项unknown不重审相同FishBase/Seriously Fish，先补明确猎物／阶段／条件／范围或冲突独审。sp_0198缸体500L vs3000L、sp_0185 pH单点不能当范围、sp_0047繁殖护巢不能当永久领地。保留sp_0458原`field_review`，只走原科学与权利签核→FieldAuthority→正式2/3鱼选择/依据/保存刷新；不得用实验群体数量变最少养殖数。
- [x] **2026-11-28 · 95缺口跨本地Reviewer/真实Supabase精确差分**：基于原308鱼95项缺口，实际CatalogFieldReviews显示67项无本地Review、25项reviewed_unknown、3项draft（sp_0025/territoriality、sp_0458/social_behavior、sp_0470/social_behavior），0正式新增已批。真实私有Supabase 9批624来源行278候选全部scope_hold、批次rights_verified=0；以species catalog_key+field_key 精确交叉仅7个缺口槽有9条私有候选（CC BY3、BY-NC6），**88个槽没有私有对应候选**。Mac本地3000/8787健康HTTP200，真实管理员审核端点未经身份认证HTTP401，正向管理员读取仍需合法授权，不是API停机。证据`evals/AQUA_M2_95_GAP_CROSS_LAYER_TRIAGE_20261128.json`；本轮无科学晋级、云写或部署。
- [ ] **下一批来源工作必须分路**：67项无本地Review优先做精确专业数据库来源净增（领地24/社会21/捕食14/空间4/pH3/温度1）；25项reviewed_unknown先核已有证据缺少的条件/结论，不默认重抓；3项现存draft复用原Reviewer和使用权签核，尤其sp_0458已有双PDF不得重新建任务。7个已暂存槽禁止重复入库；来源原文及许可/科学必须独立核准，FieldAuthority与真实两三鱼页面验收另行通过。
- [x] **2026-11-28 · 批量95直接专业字段合法来源实测筛选**：目标39目录对象/36学名/95字段；Fast Aquatics真实CC BY索引1472行、名称文本命中20个学名，但原数据只有目录索引且物种页面缺精确单字段专业依据，不用于自动补齐；GloBI 22个捕食学名真实查询成功，4个只有鱼纲类级猎物无具体阶段/研究标题，2查询可能被截断，不能构成鱼—鱼配对结论。正式字段净增0、PairRule净增0；原`sp_0458`双源field_review不重跑。保存精确响应SHA、结果分类及限制`evals/AQUA_M2_BATCH_SOURCE_SCREEN_20261128.json`；不部署/不改数据库。
- [ ] **下一批只处理有真实净增的字段证据**：以已有95字段清单作唯一键，优先来源直接指向确切物种/品系、鱼缸饲养条件、生命阶段的正式结构化数据；必须确认单字段源原文、许可、科学适用性和实际未审槽，才交已有Reviewer→FieldAuthority→2/3鱼网页保存刷新。排除仅目录命中、通用商家文案和GloBI野外类级摄食，不允许新增第二审核库或预制绿灯。
- [x] **2026-11-28 M2原守卫构建＋真实Chrome产物负向验收**：Mac可用空间已恢复约16GiB；原Vite/care-image安全发布门禁在独立ignored目录`dist/aqua-sp0458-qa-20261128`完整构建PASS（原dist未覆盖、未批准图片发布0）；390/1440真实Chrome加载编译后的Compatibility Admin，审核区可见、无JS错误或横向溢出，API未运行时保持未批准占位。原Reviewer只读合同及完整混养回归PASS。管理员API启动请求被执行环境安全检查拒绝、8787仍未监听，真实双源正向读取及独立科学/权利签核、两三鱼保存刷新仍HOLD。证据`evals/AQUA_M2_SP0458_GUARDED_BUILD_CHROME_20261128.json`。

- [x] **2026-11-28 原Authority恢复及只读审核页真实Chrome负向验收**：六项精确修改已受控登记，正式`--preflight PASS`（待验收）；真实Aqua 390/1440网页审核区可见、无JS错误与横向溢出；管理员API未接通时正确保持“待审任务尚未可读取”。RAG单来源回归PASS、问题焦点测试FAIL，G3不放行；Mac剩余空间约318MiB，完整构建、真实鉴权的正向API读回、独立科学与权利签核均HOLD。证据`evals/AQUA_M2_SP0458_ADMIN_BROWSER_AND_AUTHORITY_20261128.json`。下一步恢复API与安全构建环境再做正向页面读回，禁止重复抓来源。

- [x] **2026-11-27 来源入队已完成**：`aqua_import`两条`sp_0458/social_behavior`真实候选交接同一个Reviewer任务`research-review-6a61099631b78e794b23`；此前`source_snapshot_retry`阶段已由本次原始PDF核验替代，历史证据`evals/AQUA_M2_SP0458_REAL_IMPORT_REVIEWER_HANDOFF_20261127.json`。
- [x] **2026-11-27 同一任务的两份原出版PDF补齐**：IOP/Gong与Virginia Tech/Smith实际PDF原文SHA、具体物种段落及CC BY页核实成功；本地唯一原Reviewer队列`source_snapshot_retry`→`field_review`，不复制新任务，`requiresHumanReview=true`、`promotionAllowed=false`、云端字段0。原队列回归、4项权限/SHA反例及完整混养回归PASS；证据`evals/AQUA_M2_SP0458_ORIGINAL_PDF_TO_FIELD_REVIEW_20261127.json`。
- [ ] **同一任务下一审批门禁**：由现有独立Reviewer对两个精确PDF进行科学适用性/权利双签核，不把实验每群5条当最低饲养数量；获得真实签核后再由原Field Authority核准有限`social_behavior`字段，然后完成真实两鱼/三鱼网页、来源、鱼缸保存和刷新读回。未签核不得改`scope_hold`、新增正向PairRule或入缸许可。

- [x] **2026-11-27 M2真实云端只读与DB部分字段Runtime链路补齐**：Aqua Supabase `ydiygvhuqpogmqlcvgob`已发布sp_0458物种和两条CC BY私有待审social_behavior来源，状态`scope_hold`/rights_verified=false；正式已批field reviews 0。后端原`compatibility-bootstrap`已有fieldAuthorities，网页漏接且Git快照优先遮蔽；复用原接口接通已审单字段、精确来源与混养说明，完整回归435对PASS。未审批内容仍隐藏、无入缸许可，证据`evals/AQUA_M2_GLASSCATFISH_DB_PARTIAL_AUTHORITY_BRIDGE_20261127.json`。
- [ ] **唯一剩余实际审批与网页验收点**：复用已有Reviewer + Field Authority，合法且科学合格后正式写入sp_0458/social_behavior；随后只读验证公开字段及来源链接→Bootstrap→390/1440两三鱼页面风险依据→鱼缸保存和刷新。现在云端正式字段0，不能用本地模拟宣告M2关闭。

- [x] **2026-11-27 首选更接近合法商用的新增专业字段 `sp_0458/Kryptopterus vitreolus/social_behavior`**：两条独立 CC BY 4.0 论文/福利综述已在原Supabase私有待审层，1缺口/2原始资料记录；仍需科学与许可正式审核。现有Domain已完成“单字段已审群游→有精准来源的非数量化群游提示”消费通路；隔离fixture 1/2/3条及2/3物种正负验收、原 `test:compatibility`全量PASS，真实字段依旧draft、新获批0、无绿色入缸。原证据`evals/AQUA_M2_GLASSCATFISH_FIELD_CONSUMPTION_20261127.json`。
- [ ] **下一个实际阻断**：复用已有专业Reviewer与Field Authority对两条精确来源逐字段核验，确定当前描述范围、署名使用权；获得真实审核后，核对正式数据库部分字段读回→产品Domain→两/三鱼网页依据及鱼缸保存刷新。不得以隔离模型/模拟签核替代真实审批，不再外发邮件或创建第二套来源审核体系。

- [x] **2026-11-27 `sp_0025` 首条专业字段消费工程链路隔离验收PASS**：修复批准后单字段进入Domain行为特征、同种2/3条条件风险提示、真实2/3种混养计划的字段精确引用和`insufficient_data`关键提醒保留。1条时不触发，2/3种只引本鱼来源，不扩展到异种攻击；任何方案不获入缸许可。`npm run -s test:compatibility`完整PASS；`lint`全局35条其他历史/RAG文件错误，修改范围0条。证据`evals/AQUA_M2_BANGGAI_PARTIAL_FIELD_CONSUMPTION_20261127.json`。
- [ ] **M2首个用户实效仍未关闭**：原`sp_0025/territoriality`仍draft，独立科学/记录级使用权签核均无，实际新增批准字段与正式用户判断变化均0。只有实签并经原Field Authority准入，才能用两鱼/三鱼真实页面验收来源、条件警示、保存和刷新读回；隔离fixture绝不视为真实审核或发布。

- [x] **唯一M2首条真正饲养字段候选 `sp_0025/Pterapogon kauderni/territoriality`**：Apogonidae TAG / Artis Royal Zoo 2008专业养护指南原PDF 27,967B+SHA已在项目外保全；限定成鱼配对后同种个体攻击风险，非普遍跨物种攻击。正式原CatalogFieldReviews+SourceCandidates仅接入`draft`，真实2/3鱼服务`insufficient_data`、完整`test:compatibility`PASS、正式批准0。证据`evals/AQUA_M2_FIRST_REAL_HUSBANDRY_FIELD_BANGGAI_20261127.json`。
- [ ] **唯一下一P0**：对上项有条件饲养风险取得独立科学和记录级使用权双签核，按原FieldAuthority批准；必须验证正式两鱼/三鱼风险解释是否实质改变、引用可见、保存刷新读回，否则不能关M2。`sp_0470`实验研究仅作图鉴观察，不再拿来充当首条混养字段。

- [x] **2026-11-27 `sp_0470` 审核外联材料已收敛（未发送）**：复用原单字段证据，明确可显示定性主张、精确 DOI/Zenodo 双 SHA、独立科学审核问题与CC BY4记录级权利题单；由大学官网核查潜在外部科学审核人联系渠道（未确认接受或独立性），通讯作者仅用于研究澄清。科学/版权实签0、正式字段审批0、绿灯配对0。详见 `evals/AQUA_M2_SP0470_CCBY_SCOPE_AND_HUMAN_SIGNOFF_GATE_20261125.json`。

- [x] **2026-11-27 `sp_0470` 本地真实页面未签核隐藏回归**：真实 Chrome 390/1440px 详情可打开，研究观察节点 0、JS 错误 0；完整混养测试 PASS；正式批准 0。证据 `evals/AQUA_M2_SP0470_REAL_CHROME_NEGATIVE_AND_HANDOFF_20261127.json`。
- [ ] **本字段唯一外部审批门禁**：独立合格科学 Reviewer 和记录级使用权 Reviewer 对精确研究主张具名签核后，才能只读展示并验证原始来源链接。实验 N=16 不等于最低饲养数量，研究观察不授权绿色混养或 PairRule；新增混养判断需另外取得真实已审养护证据，完成两鱼／三鱼保存刷新。当前图鉴通用“适合混养”标签不可代替审核证据。

- [x] **2026-11-25 M2研究观察/饲养用途审计**：当前Field Authority仅统一reviewed/verified，科学观察获批后被用于知识展示与兼容字段覆盖，尚无display-only隔离。sp_0470仍draft，负例与字段审批/三鱼回归PASS；见`evals/AQUA_M2_FIELD_AUTHORITY_OBSERVATION_VS_HUSBANDRY_AUDIT_20261125.json`。
- [x] **M2 只读研究观察展示（本地）**：独立审核入口与物种详情接通，隔离 Chrome 验收和三鱼回归通过。科学及权利实签、新饲养字段改变用户判断仍须验收。证据 `evals/AQUA_M2_RESEARCH_OBSERVATION_DISPLAY_LOCAL_BROWSER_20261127.json`。
- [x] **2026-11-25 sp_0470 单字段原始数据与商用许可条件复核**：Zenodo 17141691 27图表CSV完整性/元数据SHA、CC BY4许可、群游实验N=16不等于饲养最低数量，已有`draft`与负面保护回归PASS；未批准科学FieldReview或入缸PairRule。证据`evals/AQUA_M2_SP0470_CCBY_SCOPE_AND_HUMAN_SIGNOFF_GATE_20261125.json`。
- [ ] **唯一下一M2发布门禁**：取得具名独立科学Reviewer与记录级版权Reviewer实证签核，才允许原FieldAuthority审核`sp_0470/social_behavior`的限定群游事实（`minimumGroupSize`仍null，除非另有独立养护依据）；之后才做真实2/3鱼页面新字段读取、依据展示、鱼缸保存刷新。若无有效用户决策变化，不能把实验来源称为新混养闭环PASS。
- [x] **M2许可分类审计（自动初筛）**：本地唯一main按308鱼×9字段生成2772行逐字段权属线索及独立科学状态；合法源、非商用、权限待核与无科学证据不再一概称缺资料。测试PASS，未提升许可。机器证据`evaluation/product/aqua-m2-field-license-classification-20261123.json`及CSV。
- [x] **M2 P0真正外部开放数据批量下载与正净增入库PASS**：通过只短时切换并恢复Clash指定业务路由，从官方Zenodo `17141691`下载27份原始图表CSV、逐一校发布方MD5；CC BY4.0 `sp_0470 Hyphessobrycon herbertaxelrodi/social_behavior`覆盖1个此前只有限非商用历史来源的直接待审缺口。原商业批量净增门禁10源、原2份128行加27份真实科研CSV、商用来源覆盖新增1，剩93个直接科学槽缺商用候选；写现有Supabase私有8/623/277→9/624/278，精确目录/权利/sha/幂等/RLS读回PASS。27是图表子集，3大轨迹文件未下载；研究N=16不等于最低饲养数量，科学reviewed0、PairRule新0。代码保留`scope_hold`、原Catalog单条`draft`，正式兼容测试/本地构建PASS，未发布。证据`evals/AQUA_M2_ZENODO_REAL_COMMERCIAL_BULK_POSITIVE_STAGING_20261123.json`。
- [ ] **下一产品唯一放行点**：黑霓虹灯`sp_0470/social_behavior`取得独立版权原文件/出版条款与科学字段签核，按原Field Authority正式批准定性群游字段，再对真实2/3鱼组合网页判断、引用、加缸保存刷新读回验收。继续筛选合法开放专业数据补齐剩93个无商用候选，不重复已批字段、不硬改群游实验数字为饲养阈值。
- [x] **M2 商用来源批量筛选与净增阻断已进入唯一正式混养测试**：9源批筛，2份本地可商用CC BY结构化数据128行真实校SHA，净填95直接科学缺口0，**不重复上传**；玻璃猫鱼此前唯一可商用候选仍draft/权利待签、6条历史NC仍HOLD。对来源必须按CSV/JSON、版本和准确用途先算净增；研发入口`research:compatibility:m2-commercial-bulk-net-gain`、测试入口`test:compatibility:m2-commercial-bulk-net-gain`已合并正式`test:compatibility`。证据`evals/AQUA_M2_COMMERCIAL_BULK_SOURCE_FIRST_GATE_20261123.json`。
- [ ] **下一真实数据瓶颈：修复Mac外部HTTPS下载路径、取得可商用且直接含群游/领地/缸体/具体猎物证据的专业结构化数据**。新文件经完整SHA、许可原文、物种精确一对一和真实缺口语义核证，**先确保净增至少1条**再使用已建`aqua_import`私有批量入库与SQL读回；独立Field Reviewer按风险分层审核后才授权进入正式FieldAuthority并验收新两/三鱼网页判断、依据、保存刷新。未经源权利许可或纯生态观察不能硬改成养护数值，绝不靠重复零收益抓取宣布进度。
- [x] **首条CC BY真实新增来源候选已入Supabase私有待审**：`sp_0458 Kryptopterus vitreolus/social_behavior`原39鱼95直接缺口之一，采用Gong2025真实群游实验+Smith2023同种群体福利综述，两批次2源行2 `scope_hold`候选真实云端幂等读回PASS（6/621/275→8/623/277），原始出版PDF SHA尚缺、权利最终`rights_verified=false`、科学FieldAuthority未批准；明确禁把群游推成最小群数/配对绿灯。完整混养回归PASS，证据`evals/AQUA_M2_CCBY_KRYPTOPTERUS_PRIVATE_IMPORT_20261123.json`。
- [x] **玻璃猫鱼来源草案接入唯一CatalogFieldReviews与原来源候选入口**：`sp_0458/social_behavior`已在本地正式聚合器登记1条含两篇CC BY论文引用的`draft`，`minimumGroupSize=null`，不进入 verified/approved 或绿色PairRule；独立本地Qwen9B源范围PASS，最终原版文件SHA及科学/版权人签仍OPEN。专项和完整混养回归PASS；其余94条来源筛查本轮尚无可合法准确入云的第二个新字段，禁止虚报增量。回执`evals/AQUA_M2_GLASSCATFISH_OFFICIAL_DRAFT_AND_REMAINING94_TRIAGE_20261123.json`。
- [ ] **下一步不是重复上传**：针对已入库的`sp_0458`两条开放来源，补最终原文/权利签核→独立科学Field Reviewer→原FieldAuthority批准1条有条件定性`social_behavior`→真实两鱼三鱼网页测试。对其他94个未审核心槽继续批量找CC0/CC BY直达依据；不能把本次来源数+2称专业缺口-2。
- [ ] **P0真实版权核验仍OPEN**：逐字段取原始许可URL/版本/署名及商业适用范围，优先用可商用开放专业源替代Seriously Fish批量和未知授权来源；私有277候选逐项确认rights_verified与科学条件后才进入原Field Authority。136养护图片及物种图鉴图片独立验图与授权，不继承数据版权。完成至少一条真实科学已审新增字段及真实两/三鱼网页验收仍是M2发布阻断。
- [x] **2026-11-23 精确对象三项来源草案与六项版权筛查PASS，正式审批仍HOLD**：sp_0172身份/社群两草案增补JSE2026长鳍不同野生谱系来源约束；sp_0201 L240已获批身份不重查，ScotCat精确同种领地风险接入原CatalogFieldReviews一条draft且不得复制其他L.galaxias缸长。源范围第二本地模型QA 3/3 PASS但原始发布页SHA及科学/版权最终批准未获。Seriously Fish六条当前物种源已按学名和改属情况形成批量链接清单；官网明确商业复用事实须书面许可，因此六条历史`scope_hold`仍不发布。本地Compatibility全套回归/前端Vite正式构建PASS，生产写入及新正式FieldReview/PairRule均0。回执`evals/AQUA_M2_LONGFIN_L240_MODERN_SOCIAL_SOURCE_GATE_20261123.json`。
- [ ] **唯一发布前阻断**：sp_0172、sp_0201分别取得合法原文/引用使用证据与独立专业审核，先让第1条正式审批字段实际被原混养引擎读取；六个历史社群字段改用拥有明确商业使用许可的现代数据或取得Seriously Fish书面授权。然后对全新2/3鱼作现场网页判断/解释/参数/保存/刷新真实验收，不允许预制绿灯PairRule。
- [x] **2026-11-23 43个所谓“缺identity桥”的品系审核队列纠偏、6条历史社群来源权利否决门禁**：实际相同303个HOLD字段/43目录对象中，40无identity记录、sp_0172有2条draft待核、sp_0173身份记录虽reviewed但源权限未通过、sp_0201 L240已经拥有**真正approved直接identity**，其缺的是Canonical Bridge和剩余专业字段，禁止重新搜索/批准身份。通过`getApprovedCatalogFieldReviews`、`getCatalogFieldReviews`及精确源候选交叉建立可复现分流，修正`scripts/aqua-m2-identity-variant-review-triage-20261123.ts`和新反例测试，完整混养回归PASS，不改变现有1193字段安全门禁。六项BMELF1998源第二模型历史类别确认但Hessen官网版权说明禁止无授权在线重刊、FishBase CC BY-NC不等于商用许可，现行群数与旧属名亦未签核，六条`scope_hold`明确维持不发布，核定回执`evals/AQUA_M2_BMELF6_RIGHTS_SCIENCE_RELEASE_HOLD_20261123.json`；**新增正式identity或science字段=0，入缸许可=0**。本轮仅本地代码/Source Authority 更新，无Production或GitHub/Vercel发布。
- [ ] **唯一值得开展的真正新增科学批准**：优先补齐sp_0172已有JSE2026/OATA长鳍白云金丝身份+社群draft的来源原文SHA、字段授权及独立对象审核（Mac对三站现TLS EOF），可先仅批身份不自动继承任何其他养护字段；sp_0173核现行来源准入，sp_0201排出“身份从零审批”直接改为L240环境/领地字段证据审核；其余40身份无实际原始确切对象来源不得自动审批。BMELF6不要为赶进度重复发布旧“≥5”结论，合法当前专业来源签核后才从`scope_hold`进入原CatalogFieldAuthority，至少1个获批字段实质改变两鱼/三鱼产品结果并通过真实保存刷新才可关闭M2。
- [x] **首个有直接品系基因组研究的正式审核候选已接入原Catalog（未正式科学获批）**：`sp_0172 Tanichthys albonubes Longfin`：2026 JSE论文`10.1111/jse.70042`研究长鳍品系；OATA将其列为白云金丝鱼长鳍型，明确一般同种至少5条；供应商以精确物种与品系出售。已在`src/data/catalogFieldReviews.ts`现有聚合器真实新增2个`draft`（identity/social_behavior）并在`src/data/catalogReviewSourceCandidates.ts`登记3个draft，原正式混养回归和Vite构建均PASS，测试证明此对象未获canonical身份/字段继承/入缸许可。这是**首个源合格方向的审核输入，不是已审新增字段**；Mac原出版网页TLS EOF未取得SHA，完整科学/版权和独立人工审核仍HOLD。精确代码及证据`evals/AQUA_M2_FIRST_EXACT_VARIANT_SOURCE_REVIEW_20261123.json`；剩余42缺桥接品系不得从该案例整体继承。
- [ ] **下一M2真正新增批准字段门禁**：先取得JSE/OATA/商业名原始网页来源SHA与使用权归属、进行`sp_0172`的对象级身份独立审批；与`social_behavior`独立评议，不允许对剩余环境/体长/缸体/捕食字段自动继承。六项BMELF旧社群资料继续按现行科学/许可审批，不为抢通M2把1998通用规则当2026硬阈值。任何真实approved身份/社群字段进入原FieldAuthority后，立即在2/3鱼网页测试判断变化、证据和保存读回；未批准仍HOLD。
- [x] **2026-11-23 两条并行M2执行主线的真实差分已完成，权威保护/混养回归PASS**：现行runtime 308鱼/2464核心槽匹配原来源快照；未审1193项实际为728（91身份HOLD鱼）、370（57个品系对象字段HOLD）、95其他专业缺口。370里有**43品系/303字段缺已审canonical身份桥、13品系/63字段已有身份但字段政策明确不允许继承、1品系/4字段允许继承仍缺独立专业证据**；本次不再误将63+4重新加入身份检索。分类来自现行`src/data/catalogCanonicalIdentity.ts`身份和字段allowlist、源快照`aqua-gbif-licensed-taxonomy-308-fish-20261118.json`的实际运行时对照，机器明细`evaluation/product/aqua-m2-identity-variant-field-review-20261123.json`，正式回归增加恒等与不得自动批准的反例门禁。
- [x] **1998政府社群来源六项已完成第二个独立本地模型的预审核（未取得正式科学批准）**：原政府报告6条`Gesellig`历史分类由本地`qwen3.5:9b`非付费源范围检查全部确认历史意义，明确拒绝把旧“通常5条以上”转成2026硬规则/入缸许可，并判定旧学名桥接、使用许可仍待验；结果`evals/AQUA_M2_SIX_SOCIAL_LOCAL_OLLAMA_INDEPENDENT_QA_20261123.json`。模型未直接审核完整原PDF，不代替正式独立专业Reviewer或版权签核，正式FieldAuthority尚未写入。
- [ ] **优先A：身份/品系字段核证→受控正式Authority**。对91个身份HOLD按5类对象根因+62个共享亲本研究簇审查；只给具体贸易对象或品系在准确身份、来源授权和字段适用性有证据时解除对应HOLD。先处理43个未获桥接品系的303字段，再按字段逐项审13品系63个明确禁继承及1品系4个已有允许继承但缺科学数据；不改全继承规则、不凭GBIF接受学名给杂交/品系授权。
- [ ] **并行B：六项同源社群行为正式科学+许可审查→真实产品验收**。保持Supabase私有scope_hold和NC版权约束，独立Reviewer逐字段确认历史与2026饲养适用、物种历史别名并完成实际使用权审批；仅批准的定性社群事实进入原`CatalogFieldReviews/SpeciesKnowledge`。至少一项合法新字段实际改变正式2/3鱼混养合理解释/判断、来源展示、鱼缸参数修改和保存刷新读回后才能关闭M2；不自动新增绿灯PairRule。
- [x] **2026-11-23 M2真正直接未审核心的来源净增首次出现：6个social_behavior字段候选已入原AquaGuide Supabase私有待审层**：复用FishBase v24.07水族饲养Comments与德国BMELF1998历史报告官方Hessen PDF，7条未审群居线索中6条原表`Gesellig`与ref51539相符，Iriatherina原表缺行且60/80cm差异继续HOLD。1998通用“≥5”不能作现代/法定固定最小群数、缸长cm不能写成缸体L。6条来源＋6个`scope_hold`候选已实际生产写入、重复幂等/隔离PostgreSQL正反PASS，云端累计6批次621来源行275待审候选，public486物种/137档案/0正式字段审核/281来源保持。独立Reviewer和法律/版权签核未完成，科学字段正式净增0、正向PairRule0。证据`evals/AQUA_M2_SIX_SOCIAL_GROUP_GOVERNMENT_SOURCE_PRIVATE_CLOUD_20261123.json`，更新原95槽预筛`evaluation/product/aqua-m2-husbandry-net-gain-gate-20261123.json`及政府原PDF。
- [ ] **唯一下一M2子执行点：六条同源社群行为完成独立Reviewer的科学/法律/当前适用性审查**：核1998原表`Gesellig`实际含义、当前适用是否发生变化、两个旧属名（Chanda/Parambassis和Megalamphodus/Hyphessobrycon）及两个属名缩写、FishBase CC BY-NC署名和合法使用条件；只能将经科学独立审批的定性“需同种伙伴”在原CatalogFieldReviews/SpeciesKnowledge受控发布，不把旧一般≥5或60/80cm机械变成2026硬阈值。然后以真正改变后的同一次2鱼/3鱼选择、参数、依据、保存与刷新读回作为产品验收；未审时保持HOLD，禁止预制PairRule或收费盲重试。
- [x] **M2 2026-11-23 入库前真实收益预筛PASS：锁定39鱼95个直接专业字段缺口，避免再批量上传0收益数据。**完整1193未就绪分为728物种身份阻断、370品系适用性阻断、95直接专业缺口（领地29/社会行为24/捕食23/缸体10/pH8/温度1）。已取带SHA的AquaCompat29条CC BY CSV、10精确物种相关字段已审；另真实下载合法CC BY TankmateChecker99行`checker.json`，该文件没有标准学名、群体最小值、具名捕食依据，只能用于来源候选而不能科学入库。两份实际机器文件直接可填未审核心数0；Aquarium Compass75完整专业结构化源可用但明确批量许可+实际文件未核，净增未知；StockingLab1003条无一般批量重用授权/竞品商业复制受限，不抓取。程序/回归 `npm run -s research:compatibility:m2-husbandry-yield`、`npm run -s test:compatibility:m2-husbandry-yield`，报告`evaluation/product/aqua-m2-husbandry-net-gain-gate-20261123.json/.csv`；**不修改云端正式字段、不追加0收益批次。**
- [ ] **唯一下一M2来源执行点：先取得明确批量可复用许可+标准学名+有效群体／领地／成年鱼空间／直接鱼鱼猎物条件的完整结构化数据；实测至少一项精准命中95字段才入云。**优先核实Aquarium Compass75条JSON的实际可下载性与权利声明，或获得TankmateChecker已开源表中更完整的标准学名/群体字段；不可把俗名等同学名、群居标签等同最低群数、食性等同混养许可。只对实际正增量的数据复用aqua_import私有区，再独立科学Reviewer+原FieldAuthority，最后真实两鱼三鱼调整/保存/刷新验收。
- [x] **2026-11-23 FishBase v24.07 批量结构化数据真实进原Supabase私有待审层：云端及本地隔离读回PASS，不等于字段新增。**AquaGuide`ydiygvhuqpogmqlcvgob.aqua_import`新增4源版本批次、586条原始来源记录、199项`scope_hold`字段候选；其中物种104、生态73、食性29、食物对象380。98唯一catalog物种关联，6重复物种的48条源记录继续identity_hold。合并原AquaCompat，总计5批次615源行269候选字段，public486物种/137混养档案/0正式审核/281专业来源未改，全部RLS私有。FishBase CC BY-NC4需非商业及署名回链且`rights_verified=false`。**199项均是原已审字段的外部来源对照，1193未就绪核心字段净增可补数=0**；正式科学字段0、绿灯PairRule0，网页新字段验收OPEN。原始来源/入库回执`evals/AQUA_M2_FISHBASE_V24_BULK_CLOUD_IMPORT_20261123.json`，本地四表重复入库及云端species重复入库PASS。
- [ ] **下一项真正的M2产品价值门禁**：扩大公开许可的水族饲养/行为专业数据库，**先批量量化命中1193个未就绪核心字段及244个GH缺口的语义匹配和授权，再进现有Supabase私有待审层**；优先领地/群居/最小空间/直接猎物关系与品系条件。来源有用但科学未获批继续scope_hold，同字段分组独立Reviewer，通过原FieldAuthority后才做两鱼三鱼真实网页判断变化和存取验收。避免单篇原文反复检索与零收益批量导入。
- [x] **2026-11-23 AquaGuide生产Supabase私有待审层迁移已实际部署并云端读回PASS（仅DDL）**：仅项目`ydiygvhuqpogmqlcvgob`，云端迁移`20261123092334_aqua_m2_private_source_staging`与本地`supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql`同源SQL SHA`73f90a022b5d050f8ab87ab2389d606d3cc2e90bce544ebf43eef31a76552f14`。新增aqua_import私有schema及3张空表，RLS启用且anon/authenticated无USAGE/SELECT，service_role维护权限独立；云端读回0批次、0原文、0字段。public原486物种、137混养档案、0审核字段、281有效来源未改变。云端安全Advisor新表无policy为刻意默认拒绝INFO；另2项旧公开security-definer WARN独立待治理。证据`evals/AQUA_M2_SUPABASE_CLOUD_PRIVATE_STAGING_APPLIED_20261123.json`。
- [x] **2026-11-23 AquaGuide首批AquaCompat 29条来源云端私有入库＋写后读回＋重入幂等已真实PASS**：本次用户独立授权后，仅写生产`ydiygvhuqpogmqlcvgob.aqua_import`三张私有暂存表，实际事务+第二次完全相同INSERT ON CONFLICT DO NOTHING重复执行。最终云端独立查询：1批次/29源记录（10学名与catalog双重精确匹配、19保留未匹配）/70字段全部scope_hold，候选无孤儿、零来源行缺失SHA，第二次无重复。原正式species486、profiles137、正式field review0、evidence281保持；anon/authenticated不得访问，来源权利`rights_verified=false`、`authorized_use=unverified`。**这只是来源入库，不是70条新科学批准。**证据`evals/AQUA_M2_AQUACOMPAT29_CLOUD_IMPORT_20261123.json`，生成器`scripts/aqua_m2_prepare_staging_import.py`，云端迁移`20261123092334`。
- [ ] **再扩大合法结构化数据覆盖并集中科学审核**：云端首批通过后才下载/补齐新版本FishBase及其他合规数据并入同一私有待审层，针对308鱼×8核心字段与GH批量差分。只有独立Reviewer与正式Field Authority批准的字段才能改变混养判定；保持无直接证据不发绿灯，再做全新两鱼三鱼真实网页验收。

- [x] **2026-11-23 M2唯一新主线：完整308鱼×8核心字段的批量结构化差分**（取代旧50定向任务/7鱼单篇科研的执行优先级）：复用本地FishBase fb/v24.07五张Parquet逐份校验SHA，真实下载AquaCompat 2026-10-22公开CC BY的29条CSV（4525字节，SHA256 c00bc60d60e0531f46a66b163d0d88c5b90637753ffe74c692d38f9223957351），精确匹配10条Aqua鱼学名。动态读取当前审核状态完成全部2464核心槽：已审1271、未就绪1193；GH独立已审64、未就绪244。CSV命中的有关核心字段Aqua原本均已审，实际可直接补未审核心=0；9条温度/pH范围差异、7条GH差异进入单一只读批量复核表，不自动判定某方错误，也不覆盖已审值。旧FishBase另12个捕食候选仍需证明猎物关系。完整测试已并入正式混养回归、Web构建PASS。详evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json及同名CSV、-range-review-queue.csv。
- [ ] **下一批必须获得真正的新字段净增，而非更多单篇研究：**优先恢复可下载FishBase fb/v26.07或Aquarium Compass75条JSON，当前Mac对前者TLS超时、后者连接中断且重用权待核，未下载不能计成功或匹配率。若仍不通，优先准确解析已完整保留的USGS FishTraits ZIP内旧XLS、补足TroPHish不完整抽样；采用已有精确物种映射和全面1193未就绪字段分类，批量评价能否直接增加科学字段候选。
- [ ] **来源同类批审→独立原Field Reviewer批准→真实产品前后及浏览器验收：**本批16条不同数值范围属于待科学适用性核对，并非新增可发布字段。真正填补缺口者必须按物种/品系、阶段、来源版本及权利完成审核，才允许CatalogFieldReviews/SpeciesKnowledge变化；新字段必须改变有依据的正式混养结果，再做全新两鱼、三鱼选择/右边栏证据/条件调整/保存/刷新读回。原正向入缸门禁保持，仅另行评估低风险但资料不足情形的非绿色条件性说明。当前新增已审字段0、绿灯Pairs0、新字段Safari未开始。
- [x] **2026-11-23 首个原始开放论文SHA和字段科学角色完整核验（不等于新增字段）**：PMC7413084 PeerJ 2020 Atsushi Nanami`Chaetodon auriga`在冲绳珊瑚礁觅食底质原文，原HTML 239480字节+SHA256+CC BY再利用条件已经真的取得。源与`sp_0186`精确匹配、为野外coral rubble/rock取食观测，不证明其捕食其他鱼、珊瑚被损伤或人工混养硬限制；这份证据仅可复用到匹配的食性/栖息地描述，不合格进入当前fish-fish`predation`字段批准。证据`evals/AQUA_M2_PMC7413084_OPEN_SOURCE_EXACT_SCOPE_20261123.json`，独立Reviewer本条没有发起，没有伪造科学审批。
- [ ] **来源到字段优先级调整**：必须从现有308鱼Compatibility引擎真正消费的未就绪字段及判断缺口中**先定对象/关系/条件及预期判断增益**，再从许可可用的专业原文寻找直接证据，不可先捞到开放论文就强塞不匹配的字段。拿第一条能通过正式独立科学Reviewer的真实新字段，在原Field Authority审批后执行逻辑前后判断与两鱼三鱼真实Safari流程；无获批字段不开新字段的浏览器验收。
- [x] **2026-11-23 复用已有图鉴资料而非再搜一轮7鱼网页：已接入M2批量门禁**：精确物种7条现存`feedingProfile`来源网址已真实映射到同一catalog ID，出版社许可分流1 FishBase非商业可限用/4 Seriously Fish批量重用待许可/2其他出版社权利待核。将人字蝶FishBase已审成鱼珊瑚虫/海葵食性识别为`coral_or_anemone_food_not_fish_predation`，不能填补“会捕食其他鱼”的`predation`硬字段；其他6条现有食性也不能反推安全。批处理证据SHA与出处字段保留，测试明确无自行Reviewer授权/绿灯入缸。新增字段仍0。
- [x] **2026-11-23 M2批量来源预筛与独立Reviewer交接已实跑（不等于新科学审核）**：新增原有链路中的`aqua-m2-licensed-field-batch.service.ts`、受控CLI、回归测试和带不可自动重试账本的独立Reviewer调用器。现在Aqua仍为**非商业**项目，FishBase BY-NC可在署名回链等许可条件下使用数值，但不自动成为硬性饲养阈值。实际运行308鱼差分的25项候选，1项命中正式定向缺口但仍`scope_hold`、24项仅`research_only`、独立审稿就绪0。新正式`test:compatibility`包含许可、假审批和Reviewer出站费用授权反例；真实混养回归与Web构建PASS。Reviewer阶段支持原文SHA、许可/物种/场景检查、明确1–3次费用上限及出站前单次账本，当前无合格原文所以实际模型调用0、字段新批准0、正向PairRule0。证据`evals/AQUA_M2_LICENSED_BATCH_HANDOFF_RUN_20261123.json`。
- [ ] **M2产品闭环剩余的唯一科学阻断**：先找到至少1条合法且直接支持现有重要缺口的原始专业字段证据，准确绑定物种、生命阶段、捕食方向、来源SHA；仅合格来源进入真实独立Reviewer。Reviewer只产生来源支持判断，不自动发布科学字段；通过原管理员独立审核和Field Authority持久化后才可验证正式引擎新字段前后变化与两鱼/三鱼网页选择、编辑、保存、刷新读回。本批0新获批字段，不能将旧Safari PASS当新字段验收。
- [x] **2026-11-23 M2数据增量优先级已批量筛选（非科学审批）**：原308鱼27条结构化源线索、25项候审（GH15/摄食10）与既有50项定向核心缺口仅重合`sp_0186:predation`一项；真正重要的47项捕食缺口分为**7个精确物种**与**40条品系记录／14个亲本来源组**。亲本分组只为集中找证据，不授权40个品系继承。当前TroPHish已存分片未带来有效缺口命中；FishBase BY-NC不能默认商用，Seriously Fish商业再利用（包括改写事实）须书面许可。核对证据`evals/AQUA_M2_BATCH_FIRST_SCIENCE_SOURCE_TRIAGE_20261123.json`自动与原队列一致性PASS；新增reviewed字段0，正向PairRule0。
- [ ] **下一处唯一真实科学产品增量**：优先为7个精确物种的捕食/真实混养风险寻找可合法使用的直接原始来源（区分对象、生命阶段、风险可能性、捕食者/猎物、吃鱼卵≠吃鱼苗），批量校验后仅将实际有资格的来源交现有独立Field Reviewer审批。已有14组品系亲本先集中查源，继承授权仍逐对象独立HOLD。审核PASS后才在既有SpeciesKnowledge/Compatibility引擎测试至少1条新字段改变判断、保留缺PairRule绿灯阻断，并完成全新两鱼三鱼Safari选择、条件编辑、保存/刷新读回；不再靠25条FishBase候选或L240单页P0反复调模型。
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
