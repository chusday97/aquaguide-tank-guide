# Aqua · 2026-11-18 G3 真模型连接阻断与物种已审字段显示修复

## 同日最新增量 · Scoped proxy恢复 / 双Reviewer真实结果 / 高风险物种原文SHA与独立云审 / 双视口

**状态：网络可通过Aqua单进程代理执行真实ModelScope，但偶发连接超时尚未消除；G3的双Reviewer链路已实际执行，科学用户任务仍FAIL；高风险物种3来源12原句的SHA/独立字段云审核完成、正式0字段提升；Production BLOCKED。** 以下为在前面历史失败记录之后的实测新增结果（保留旧错误作为回归证据）。

### 网络最小恢复，不改Mac全局代理
- Mac `/usr/sbin/scutil --proxy` 显示系统HTTP/HTTPS/SOCKS `127.0.0.1:7897`，Clash Fake-IP `198.18.0.x`。先前直连及系统代理ModelScope域TLS超时，后续HTTPS HEAD重测出现HTTP404，证明握手阶段可用、404只是未登录的GET/HEAD路径而非模型API失败。不能推断ModelScope长期稳定。
- 实际本地服务以 `NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:7897 HTTP_PROXY=http://127.0.0.1:7897 NO_PROXY=127.0.0.1,localhost` 启动；仅作用于本次实验进程，密钥仍在Aqua已有环境、未读取其他项目密钥、未改系统代理/Clash规则、未替换Provider/撤Reviewer。
- 首次真实新水质 HTTP/SSE 首答23.986s（2模型+2原文）、追问10.334s（1模型，2项unresolved），QA仍双FAIL。日志 `/tmp/aqua-g3-proxy-restored-true-two-turn-20261118.log`。
- 另一正式水质对照案例 `cloudy_water_new_contrast_sources` 首答**51.961s**（2 Qwen，独立Reviewer重试一次`UND_ERR_CONNECT_TIMEOUT`后完成），history2追问**25.749s**（1多源Reviewer＋1真实独立Outcome Reviewer），Publisher原文3篇(Aqueon/Coop/Seachem)SHA重验；**supports1 / unresolved2 / weakens0**，没有由缺席乳白反推排除细菌原因，QA均FAIL（低增益/不完整差异判断）；日志`/tmp/aqua-g3-real-complete-source-contrast-pairid-20261118.log`。**证明真实Reviewer接线，不证明稳定有用。**

### 结果对应误拒修复，真实正反两题PASS（独立二审隔离）
- 前一版第二Reviewer在Seachem粉尘沉降上，七项语义轴全部true，但它重新抄错`userNewOutcomeQuote`，程序误降unresolved。固定已有第一Review已逐字检验的英文结果与USER当轮真实观察，服务器用SHA256(index,sourceEffect,userEffect)前20 hex生成不可变`pairId`，第二Reviewer只能对这个pairId的结果语义打七轴，不能替换另一条USER结果；pairId不对或语义不满足全部降unresolved。保留英文Publisher引文逐字、SOURCE SHA、必要条件weakens和安全动作权限。代码 `scripts/aqua-rag-m0-cross-turn-evidence.ts`，新反向回归验证伪ID拒绝。
- 真实ModelScope Qwen3.5-35B-A3B独立结果Reviewer两次：Anubias旧叶叶柄脱落**不能支持新叶仍直立**，unresolved（5.242s）；Seachem英文明确粉尘沉降与USER报告沉底匹配，supports（4.795s）；**2/2预期通过**。本隔离测试第一Reviewer输出为测试注入，因此不算真实全链路科学QA。JSON `evals/aquarium-qa/AQUA_G3_LIVE_SECOND_REVIEWER_SEMANTIC_TWO_SCENARIOS_20261118.json`。

### React 390/1440真Chrome与可点击来源
| 宽度 | 真实首答 | 真实追问 | 内容验收 |
|---|---|---|---|
|390px 水质 | 29.314秒，真实2模型，Co-op＋Seachem两份网页可点击来源，机器QA PASS、有原文的颗粒沉降观察 | 11.837秒，history2，1独立多源Reviewer，虽明确SOURCE缺口但判2 unresolved，QA FAIL | **整条任务FAIL**；无横向溢出 |
|1440px 设备修复前 | 27.302秒，2模型仍空SSE result、无来源、提示重新提问 | 不能正常继续 | **FAIL**；无横向溢出 |
|1440px 设备修复后 | 23.324秒，2模型、Co-op+Aqueon两原文可点击，QA FAIL（无有用下一步） | 39.313秒，history2，4模型，Co-op过滤清理原文，明确不能凭碎屑判断堵塞，QA FAIL | **用户答复恢复而科学效率FAIL**；无横向溢出 |
- 最早分流缺陷来自 `scripts/aqua-rag-m0-typed-runner.ts` 的裸`/拆机/`禁止词：USER明说“**先不拆机**”也触发禁止动态G3。现只在该READ-ONLY路由门禁上去掉明确否定的设备维护操作片段，正向拆机、带电维修、漏电、药物、放鱼/混养仍受原限制；`scripts/test-aqua-g3-negated-equipment-work-route-20261118.ts`正反安全回归PASS。真实1440px原样问题证明从空答升级为可见来源答案和完整history2交互，但没有掩盖质量FAIL。
- 浏览器log：`/tmp/aqua-g3-real-react-after-pairid-mobile390-20261118.log`、`/tmp/aqua-g3-real-react-after-pairid-desktop1440-20261118.log`、`/tmp/aqua-g3-device-negation-fixed-1440-20261118.log`。HMR WebSocket关闭消息与模型语义FAIL分开记录。无账号隐私库读/Prod写。

### 物种来源3件12原句，真实云Reviewer字段审核，全部继续draft
- SeriouslyFish `Betta splendens`（`sp_0259`半月斗鱼、`sp_0260`狮王斗鱼）HTML原始字节`107927`、SHA256 `058a612e804a89417e965bf7c3d2b8cceacae977441db2c237159df247517640`；候选identity/领地/独居/食性。物种原种行为不得直接升级两个商品品系。
- 美国USFWS `Amatitlania nigrofasciata`官方31页PDF（`sp_0147/0148`相关人工品系身份HOLD），`1077003`字节、SHA256 `a2e7c29c24c183a9154e03e6f8ad19c897a8dcd5417f7eeb8b6665f96236c252`；第9页（PDF1基）4原文：人工颜色品系、领地、幼鱼仅短时亲代依赖期群集、食性含鱼。仅为基础物种，不核实商业名映射。
- ScotCat `L240 Leporacanthicus cf. galaxias` `sp_0201` HTML `37613`字节、SHA256 `60ac7e0f2d2cfdc00c4e5ede677a3f343c729f5567d027340ccf954f2483ca8d`；同类领地/大小25cm/食虾贝原句；`cf.`未确定分类，不证明捕食活体小鱼。
- 共3原文件×4来源片段=**12 exact-source excerpt+quoteSHA**保存在`evals/aquarium-qa/AQUA_HIGH_RISK_PUBLISHER_CAPTURE_SHA_20261118.json`；并由真实 ModelScope 云端**独立字段Reviewer**32.070秒审12项，`base_taxon_supported=5`/`exact_identifier_supported=3`/`insufficient=4`，**全部`variantBridge=unverified`且`promotion=HOLD`，0字段/0身份/0混养升级**。这里的exact_identifier_supported只表明原种研究对象，不能扩大为商品名已签核。字段审核`evals/aquarium-qa/AQUA_HIGH_RISK_FIELD_INDEPENDENT_REVIEW_20261118.json`。
- 新`scripts/test-aqua-highrisk-source-snapshot-and-review-no-promotion-20261118.ts`逐项对原原句哈希、模型来源绑定、五个catalog对象权限，PASS。仍需通过真正**品系身份桥接＋反向来源审查＋本领域最终科学签核**才能从draft变为reviewed，不能因ModelScope给positive就自动转正。

### 仍需解决的P0
1. G3真实新鱼、水草、水质、设备首答+history2按任务分别独立 QA：首答真正解释原因，追问新增结果确实改善判断；有可依据的高价值下一步，没有则精确PARTIAL；不能用HTTP200或机器QA结构PASS覆盖质量FAIL。
2. 性能与连接稳态：当前G3实测首答23.986–51.961秒（其他域23–29秒），设备追问39.313秒4模型；曾UND_ERR CONNECT TIMEOUT并重试，样本不足判长期失败率/P95。必须减少无价值重复Writer调用而不撤独立Reviewer、评估第二Reviewer成本。真实React两端虽然无横向溢出，但RAG内容FAIL，不能生产发布。
3. 高风险物种：Betta、Convict等两个商用品系均需单独ID桥接，L240领地/成年空间/捕食范围还不能凭原句断言同缸安全。三源12字段都有原始文本与云模型审核，但**无任何最终授权字段**，混养系统保持原冻结决策。

**本地验证**：`node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3` **53/53 PASS**、新设备否定语境/第二Reviewer pairId负例/12字段不升级/Modelscope JSON请求格式测试PASS、`npm run check:api` PASS、`npm run build:web` PASS（已知大包警告）。治理`node scripts/aqua-rag-m0-chain-audit.mjs --check`只认证结构；G3持续BLOCKED、M0 FAILED、Production BLOCKED。禁止Git提交/推送/Vercel部署/生产DB写入与Gemini UI覆盖。

---


## 总状态
**物种已审核资料展示 LOCAL PASS；混养数据和授权逻辑保持原 Authority；G3 真模型双轮 FAIL / BLOCKED；M0 FAILED；Production BLOCKED。** 只修改本地工作树，未 commit/push GitHub，未部署 Vercel，未写生产数据库，未调整用户认可的 Gemini UI 结构。改后科学模型多轮仍缺真实有效证据。

## 一 · 本轮真实 G3 模型调用（不是注入模拟）
试题：`p0nov18_water_visible_particles`，首轮底砂扬起细颗粒、追问粉尘部分沉底/悬浮减少。通过同一真实后端本地 `/api/v1/aquarium-qa/ask/stream`，实际 ModelScope Qwen/Qwen3.5-35B-A3B：
- **首答 21,036ms / HTTP200**；ModelScope 第1连接10,426ms `UND_ERR_CONNECT_TIMEOUT`；第2连接20,920ms `UND_ERR_CONNECT_TIMEOUT`；Writer与第一独立事实审核均未成功，SSE真实显示 `PARTIAL · 本次核验服务连接失败`；机器QA FAIL，0可核来源。
- **history=2 追问 21,025ms / HTTP200**；第1连接10,441ms `UND_ERR_CONNECT_TIMEOUT`；第2连接20,944ms `UND_ERR_CONNECT_TIMEOUT`；未进入双层Reviewer，SSE仍为服务连接失败；机器QA FAIL，0可核来源。
- **必须独立表述**：HTTP200只说明SSE本地响应成功，不是模型内容成功；这次不是“Reviewer拒绝正确原文”，而是模型连接未成功。无权统计新增Reviewer实际耗时或真模型支持/削弱准确率。
- 本地直连 `https://api-inference.modelscope.cn/v1/models` HTTPS未完成TLS，显式 `http://127.0.0.1:7897` 代理和 SOCKS5h 访问ModelScope推理/网站域均SSL timeout；同一HTTP代理访问 `https://example.com` 得到HTTP200。Mac系统代理配置HTTP/HTTPS/SOCKS 127.0.0.1:7897，Node程序未显式使用该代理。**已证实ModelScope域当前链路不可用、普通HTTPS代理可用；尚无证据断定单一DNS/Clash规则/服务提供方根因**。没有自动更换网络路由、密钥、服务商或静默绕过独立Reviewer，也不额外无成本边界重试。
- 日志路径（仅本地）：`/tmp/aqua-g3-outcome-real-water-20261118.log`。该命令采用本地shell `exit 0` 保留实际 `WATER_LIVE_G3_EXIT=2`、QA FAIL和错误码，不得从Runner Job退出码0误判模型通过。

## 二 · 找到并修正第二独立Reviewer提供方的静态接线错误
在本次真实调用前，上轮新增 `AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW` 只在运行器中标注了新阶段，但ModelScope provider的 `independentReviewer` 和 `isDocument` 分类**没有**识别这一新指令：第二次审核一旦真正触发，可能按普通Writer执行、缺少JSON结构化约束。
- 定点修改 `apps/api/src/aquarium-qa-modelscope-provider.ts`：将Outcome Reviewer明确纳入 `independentReviewer` 和 `isDocument`；在原始Reviewer系统消息中添加 `AQUA_G3_REVIEW_USER_FOCUS_VERBATIM`，沿用已有局部bounded独立审核令牌与JSON约束，**没有改变审核语义/阈值**。
- 新回归 `scripts/test-aqua-g3-modelscope-outcome-reviewer-request-20261118.ts` 使用注入fetcher，验证真实provider发出的 `response_format:{type:'json_object'}`，`independentReviewer=true`，限定 `max_tokens=2100`，无效JSON明确拒绝；**LOCAL PASS，不是线上请求**。
- 原来源关系、Seachem严格逐字原文片段编号、Anubias新叶误支持拦截等已存注入回归再次PASS。ModelScope真连通时仍须重新验证并评估额外Reviewer延迟成本，不以这些单测替代真实发布门禁。

## 三 · 物种“待核验”大量属于已审来源未接入新手显示
初始本地交叉核对：486目录对象中，有既有 `getApprovedCatalogFieldReviews(fish.id)` 的经过来源认证、结构合法的reviewed-supported字段，但 `buildBeginnerSpeciesSummary` 仅从另一套 `speciesKnowledge` 读取：
- **21个温度字段**之前显示待核；
- **29个鱼缸空间字段**之前显示待核；
- **83个群体字段**已有已审字段但摘要未显示数值/行为（其中有无固定数量或仍无确定结果的情况）。
这和“知识库没科学证据”是不同的故障。

本轮在 `src/modules/knowledge/speciesBeginnerSummary.ts` 中只在来源已审核、SHA关联引用合法、该物种 `getCompatibilityCoreFieldCoverageRow` 对应字段 `disposition==='ready'` 且没有身份边界阻断时，读取已经存在的reviewed-supported数值：温度min/max完整、tank_size正数Liters/lengthCm、social_behavior有经审核的group最小数量或明确的独居/成对/可变等行为类型。群体行为已审核但无数量时不捏造“至少X条”；`mode='unknown'`继续显示待核验。混养风险仍由原独立计算器授权，新增来源候选 `draft` 不可参与。

**经原养护Knowledge和改后显示逐条对照：恢复21温度、29空间、82社会行为字段，共132处原有已审事实的显示；不等于132个不同物种，也不意味着新增132份科学签核。** 剩余一条有社会相关reviewed记录但没有可用确定数量/类型，正确保留待核。
- 示例 `sp_0013 小精灵`：已审空间≥60L、至少6条恢复；`sp_0016 金波子`：已审缸长≥60cm，成对行为只作已核类型描述，不编“必须2条同缸”。
- `scripts/test-aqua-beginner-approved-field-projection-20261118.ts` 已验证全部486条来源准入与代表性个案；`scripts/test-aqua-species-beginner-all-catalog-20261118.ts` 486条无伪预设回归PASS。
- **实际Chrome React本地预览** 390px、1440px × `sp_0431`已核、`sp_0021`身份HOLD、`sp_0013`新恢复已审字段，共 **6/6真实浏览器操作PASS**：四项摘要、专业内容默认折叠/点击展开、无遮挡横向溢出、Gemini容器保留。只在隔离浏览器localStorage操作，不代表Production使用量或专业审核。

## 四 · 风险最高的物种原始来源候选落到正式后台候选入口
`src/data/catalogReviewSourceCandidates.ts` 增加5个catalog ID的3条领域资料线索，只标 `reviewStatus:'draft'`：
- `sp_0259/sp_0260` Betta splendens SeriouslyFish基础物种/观赏品系背景。URL `https://www.seriouslyfish.com/species/betta-splendens`。不能让基础种雄鱼领地性推断所有商用形态的已知混养安全。
- `sp_0147/sp_0148` U.S. Fish and Wildlife Service 于2025年的 *Amatitlania nigrofasciata* 原种综述。URL `https://www.fws.gov/sites/default/files/documents/2025-06/ecological-risk-screening-summary-convict-cichlid-june-2025.pdf`。PDF对幼鱼暂时形成群、成年领地、摄食鱼类有相关来源，但**不自动证明“蓝宝/雪玉”具体商品品系身份，也不代表所有其它缸友必被捕食**。
- `sp_0201` ScotCat L240 `https://www.scotcat.com/loricariidae/leporacanthicus_sp_l240.htm`，精确对L240的同类领地性、空间与饮食。吃无脊椎食物≠证实吃同缸活鱼；保留既有 `predation` terminal HOLD。
- 候选引用均未进入已审核字段、`catalogContentVerifiedSourceIds` 或混养许可。没有本地Publisher SHA+独立字段Reviewer，不得自动从draft转reviewed。新 `scripts/test-aqua-risk-species-source-candidates-no-promotion-20261118.ts` 5/5候选读取、权威状态及readiness不提升回归PASS。
- 既有物种基线仍为486目录、308混养鱼类、144决策Ready、164未就绪、91身份/域阻断、50个targeted字段研究机会（47捕食）；严禁假装全物种资料已完成。

## 验收门禁与下一优先
- 已验：API类型检查、Web构建、真实Chrome 6次、审批字段投影与反向/Provider请求格式安全回归 PASS。大bundle仅既有warning。
- **未验：** 真实ModelScope两轮新Outcome Reviewer、真实科学答复有用性、双视口 G3 2-turn、生产p95与连接可靠性；G3仍BLOCKED。
- 最短下一执行：先恢复/替换明示的本地ModelScope网络路径（只在用户授权的接口配置，不擅改系统代理），以独立审核器额外调用1次、受控小说样做真正新USER效果支持/削弱/unknown和质量验收；再结合已有独立品系身份及逐字段原文审批签核首批5个对象。若连接仍阻断，保持确切报错和PARTIAL，不通过空答或切断审核充数。
