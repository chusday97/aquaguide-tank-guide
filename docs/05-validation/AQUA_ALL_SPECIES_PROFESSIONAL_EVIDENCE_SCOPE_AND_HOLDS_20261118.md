# Aqua · 全物种专业混养证据覆盖审计与可执行 P0 队列（2026-11-18）

**本地只读审核，不是全物种科学签核完成。** 状态：FULL-CATALOG INVENTORY PASS；现有专业事实继续按各自既有 Authority；新增来源只做到原文片段SHA候选，不符合完整原文SHA＋独立Reviewer的提升门禁。**新增 REVIEWED 0、Runtime 改动 0、Production 写入 0**。不改变之前 G3 BLOCKED / M0 FAILED / Production BLOCKED。

## 一、完整目录：486 对象，现有混养 Domain 只处理 308 鱼
- 合计486：**308 fish**；另有 **48 invertebrate（虾螺等）/ 66 plant / 43 coral / 10 reptile / 11 hardscape**，共178。现有 `isCompatibilitySupportedLifeType` 仅 `fish`，所以**不能把178个其它对象当“已通过鱼鱼混养规则”**；尤其鱼×虾、虾苗/鱼苗需独立捕食/生命周期规则与来源。植物/珊瑚等同样需要独立领域能力，硬景本身不是鱼。
- 308鱼 × 8核心字段（水体、水温、pH、成年体型、最低空间、社会行为、领地、捕食）= **2,464字段状态**。
- **1,271** 具有已审 `reviewed_supported` 或 `reviewed_neutral_or_negative` 状态；**1,193** 保留待补/身份或领域限制（含持久HOLD，不等于全部能继续自动检索）。此“已审状态”基于当前Authority，**本轮未取得2,464份出版社原始字节SHA及完整独立Reviewer重审**。
- 核心8项全部有审核状态的对象**121**；独立已审Profile**132**，含受控继承/字段归并后运行时有效Profile**148**；`decisionReady`**144**，身份HOLD**91**。这些为不同定义的指标，不得相加声称全部通过。
- 捕食字段：已审支持106、已审中性/否定39；身份HOLD91、 reviewed_unknown25、active needs_research47。领地字段：已审支持92、已审中性/否定51；身份HOLD91、reviewed_unknown73、active needs_research1。社会行为字段未就绪159（含身份HOLD91）；最低空间未就绪151（含身份HOLD91）。
- 独立 `stageRiskProfiles` 当前只有 **1 条** life-stage 专项记录。其余对象不代表不可能有捕食风险，只代表**此专门索引中无完整生活阶段风险审核**。本轮将life-stage单列信息，不拿`predationTargets:[]`臆断「安全」。

## 二、能执行的源研究队列 vs 暂不可重复检索的 HOLD
- `evaluation/product/aqua-compatibility-active-professional-evidence-queue-20261118.json` 记录**50个**符合现有`targeted_source_expansion`条件的活动字段：**47捕食、1领地、1群体/社会行为、1空间**。每条绑定确切 `speciesId/scientificName/field`，原先来源候选只作lead，专门标明`fullOriginalRawTextSHA256:null`、`independentReviewerDecision:null`及`HOLD`，不会自发写入Authority。
- 其余1,143个未就绪字段处于身份限制或其他研究保留状态（包括已有耗尽策略）；禁止为了制造覆盖率一次又一次重做已耗尽的检索。
- 91个身份HOLD另列原始分类疑义（品系/杂交/学名/交易名）；不能让基础种的资料通过字符串相似自动继承。
- 178非鱼适用对象单独进入`outsideFishScopeWorkQueue`，重点新增鱼虾、鱼苗与观赏虾/螺的生命周期捕食范围；**不能把这些对象视为“已做鱼鱼兼容”**。

## 三、配对规则专业证据：有21条规则，不等于21份直接研究
- 完整 `ReviewedPairRule` 21条，其中**18条 basis=rule_inference、3条 basis=pair_rule**，均reviewed。21条也不能称作21篇直接两物种实验研究。
- 308鱼域内双方适用的19条：**16条rule_inference、3条pair_rule**。
- 鱼鱼无序理论配对数`308×307/2=47,278`。未记直接专门配对规则的**47,259**，不能逐条自动填`compatible`。这不是说它们都危险；是指需依靠审过的**物种×对象×条件**通用门禁，并优先挑高危组合要求明确配对资料。
- 实际高风险配对研究起点（都是HOLD候选，不是新结论）：
  1. 阿卡西短鲷`sp_0017` × 孔雀鱼`sp_0436`，差异水质、繁殖期护域、鱼苗捕食与共同水层空间；在现有19条中无专门配对规则。
  2. 阿卡西短鲷 × 熊猫鼠`sp_0443`，底层空间／繁殖期；无配对资料许可。
  3. 地图鱼`sp_0451` × 孔雀鱼（大小/捕食对象需准确核对）；
  4. 神仙鱼`sp_0446` × 孔雀鱼（体型/长鳍及捕食阶段需核对）。以上任务均须真实Publisher原文→SHA→独立Reviewer；有某条通用捕食资料不等于已确认实际个体会吞食。

## 四、本轮新增的4条专业来源候选与相互矛盾处
证据文件`evaluation/product/aqua-compatibility-publisher-source-candidates-20261118.json`；
**4个来源仅 SHA 锁定从专业网页实际阅读的短摘录**。本机通过进程级网络尝试原始Publisher网页2个和PDF1个，各请求9.5秒均连接超时；因此**完整原文文件的SHA仍为空、独立Reviewer尚未实际运行**。保持`draft/HOLD`，新建候选不写入`src/data/compatibilityEvidence.ts`、`speciesKnowledge.ts`或`pairRules`。

1. **Seriously Fish—Apistogramma agassizii**：单对缸底约60×30cm，群体更大；野采/人工繁育混养条件不同。Publisher：https://www.seriouslyfish.com/species/apistogramma-agassizii ，候选字段`tank_size/territoriality/social_behavior`。必须按单对/群体、来源环境分类，不自动套所有品系。
2. **Aquarium Industries—A. agassizii**：一页专业care sheet在浓植环境提90cm最低缸长、强调雄鱼护雌/幼仔；Publisher：https://www.aquariumindustries.com.au/wp-content/uploads/2015/03/Cichlid-Agassizis-Dwarf.pdf 。与Seriously Fish的60cm**不同使用条件和依据，单独开`CONFLICT_HOLD`**，不可自动覆盖最低空间。
3. **Seriously Fish—Poecilia reticulata**：长期更适合中等硬度及更高硬度的水；成体会吃同种幼鱼；不适合与追咬长鳍的鱼混养。Publisher：https://www.seriouslyfish.com/species/poecilia-reticulata/ 。`adult consumes own fry`只说明生活阶段风险，不能给所有外种成鱼自动标为同类捕食对象。
4. **Aquarium Co-Op—Apistogramma spp.**：属级提示小型虾与幼鱼被猎捕风险；Publisher：https://www.aquariumcoop.com/blogs/aquarium/apistogramma-dwarf-cichlid 。属级资料不能替代`Apistogramma agassizii`/特定观赏品系的独立精确物种事实，更不能自动声称捕食成体孔雀鱼。

**必须保留的三个互相独立的门禁**：Publisher存在 ≠ 与目标字段有关；字段原文支持 ≠ 某个品系/生活阶段适用；两个物种各自真实 ≠ 它们可长期混养。若没有可访问完整原文与真实第二独立Reviewer，这4项继续draft。

## 五、现存新成果和可验收范围
- 可复算：`scripts/audit-aqua-compatibility-professional-evidence-all-20261118.ts`生成全部486个对象，308鱼×8字段和178跨域对象，以及50个真正可行动研究字段＋4个明确高风险配对研究任务；全部对象和缺口均可找到ID与项目当前Authority状态。
- 新增`scripts/build-aqua-compatibility-reviewed-source-leads-20261118.ts`生成带Publisher URL、引文片段SHA和不可提升原因的4条独立候选。**名字包含“reviewed-source-leads”不意味着科学Reviewer已通过，以JSON`reviewStatus=draft`和`independentReviewer.NOT_RUN`为准。**
- `scripts/test-aqua-compatibility-all-professional-evidence-matrix-20261118.ts`独立反向验收：验证每对象8字段、正式用fish Domain与非鱼范围分离；无任何未经来源批准升reviewed、仍保持原始SHA/独立review缺失字段、直接配对缺口不被单体Profile替代、候选片段SHA一致。PASS。
- 原混养`test:compatibility-coverage-scorecard`、阿卡西×孔雀鱼鱼缸缺尺寸正负测试和`check:api`保持PASS。运行时未加任何自动放行或品系强制继承。

## 六、实际未完成及后续 P0
1. **全范围专业事实签核仍INCOMPLETE**：要拿到完整原始文档／PDF稳定抓取、原文+SHA，独立Reviewer逐字段判断对象、生活阶段、条件、结果；不得靠URL或摘录hash当完成。优先50个当前可研究字段，抓不到原文时写具体FAIL/HOLD，不得升为reviewed。
2. **身份核验91**：优先用户常见/高危品系；对难证的商业名、杂交、体形改良，必须保留terminal HOLD，不重复空耗模型成本。
3. **配对直接资料**：以上4组高风险组合先检索真配对范围或双方确切条件与风险相交，单体真资料只能产出有条件caution，不构造「推荐混养」榜单。不同水硬度/性成熟/繁殖护域/缸底面积均要真实验证。
4. **178非鱼对象**：鱼虾、虾苗与底栖捕食，以及水草/珊瑚等分类要用独立范围，不套用fish-only混养结果。
5. **真实产品发布门禁**：真正鱼缸账户读取、计划/添加/保存/刷新、引文点击及新版390/1440跨物种先本地完成；未经授权不推GitHub／Vercel，不碰Production。**Aqua G3仍另属BLOCKED**。

**根因导向验收句：No original publisher bytes + no independent reviewer -> no reviewed fact. No exact life-stage/space risk evidence -> no automatic pair approval.**
