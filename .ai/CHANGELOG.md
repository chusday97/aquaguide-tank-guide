# Project Authority Changelog

**2026-12-09 · T1｜原Reviewer真实两次本地来源审核均supported，且复用一方向尝试账本。** 14种家庭鱼对应14份Seriously Fish原件现已在既有SpeciesBatch私有归档，14/14学名及温度/pH/GH/SL数值均核对、13/13有来源缸底数值与9/9明确群体数量来源均验证；全部92条家庭数值/枚举参考不需再抓取。按原12种既有36条水质来源审核回执去重，剩余56条任务：其中37条已审核身份可入原Reviewer、19条因4种鱼身份尚未审定而HOLD。新增T0一次性≤2次local qwen3.5:9b授权后，原`scripts/run-aqua-m2-independent-field-review.ts`真实调用2次（零重试），辣椒灯`sp_0487`群游来源建议至少8尾、Boraras maculatus`sp_0488`标准体长25mm SL 均得到sourceSupport=supported / exactSpecies=true，原始回执SHA `dc7df0c77…`，一次性账本由51→53、SHA `660817a8…`，**新增科学Field Authority批准仍0、生产写0、混养正向许可0**。因此目前原来源审核合计38条，本批剩余可审核35条，身份待审阻断19条。本轮没有尝试Vercel SSO认证态绕过；线上Preview仍只完成匿名302和本地隔离Chrome4/4。证据`evals/AQUA_T1_CATALOG14_ORIGINAL_REVIEWER_TWO_FIELD_ACTUAL_RECEIPTS_QA_20261209.json`。

**2026-12-09 · T6｜Aqua 14种私有鱼卡、92条来源参考的四文件受保护 Preview 已 READY。** 复用原 Vercel SSO Preview Git base `d9660e08`，在仓库外Git archive隔离构建并仅合入`src/pages/Encyclopedia.tsx`、`src/data/catalogPendingHouseholdSpecies.ts`、`src/data/catalogHouseholdCareSourceReferences.ts`和`src/components/encyclopedia/HouseholdIdentityDraftReferences.tsx`四个路径，完整npm build/TS和Chrome 390/1440真实四场正负例PASS；独立Git提交`79533887f2e35d127f43aa052029151116ee1b8e`、branch`release/aqua-t6-catalog14-sso-preview-20261209`，远端只新增Preview分支，main SHA未变、本地正式HEAD未变且无其他Dirty混入。Vercel**部署`dpl_22dv2Ygkd956Dt2eJRezZ5y5wDYB` READY**，`https://aquaguide-mus25vai2-chusday97s-projects.vercel.app/encyclopedia?mode=browse`；匿名访问图鉴及API均302→Vercel SSO，SSO保护完整；同SHA重复手动部署已取消以节约成本。**仍需登录态真实Preview页面及Safari核验**（不可把匿名302视为页内验收），14条身份草稿依旧私有、92条来源值均非科学批准、混养0、Production写0；既有33鱼132源字段尚不在本次四文件Preview范围。证据`evals/AQUA_T6_CATALOG14_PROTECTED_SSO_PREVIEW_DEPLOY_QA_20261209.json`。

**2026-12-09 · T1→T5｜14种新增鱼七字段来源参考已在真实Chrome＋Safari完成用户页闭环。** 现有14条私有身份草稿在图鉴搜索可找到，已有14×水温/pH/GH=42个数值来源参考；新增标准体长14、缸底建议13、有明确最低群体数量9、行为提示14共50个来源参考（及3个带明确情境的示例升数），统一展示在当前`src/pages/Encyclopedia.tsx`既有候选卡内。来源数据显示SL标准体长而非尾鳍总长，缸底长宽/情境升数**不等于已科学签核最低容积**；未明确群体数目保留未知。Chrome 390/1440 **5/5 PASS**，Safari18.3 390px **4/4 PASS**；旧三字段、来源链接和所有兼容性禁止标记保留，页面无JS异常/横向溢出。TS及Vite构建PASS，T1/T5各自有精确文件范围；**0 Field Authority新批准，0正式图鉴新公开物种，0Production写入，SSO Preview/Production待单独发布**。证据`evals/AQUA_T5_CATALOG14_EXTRA_HOUSEHOLD_REFERENCE_CHROME_SAFARI_QA_20261209.json`。

**2026-12-09 · T1｜14条私有新鱼的家庭养护剩余四字段来源批量接入。** 基于现有Seriously Fish14个专业养护来源页，继续复用原`catalogHouseholdCareSourceReferences.ts`而非新系统，新增**14条标准体长SL、13条建议缸底长宽、9条有明确来源的群体数量、14条来源行为标签**共**50个参考字段**；三场来源中给出特定社群/配对示例升数也已独立存为示例（不等同最低水体）。其余未找到明确数值保持null，不推断最小升数，来源网页动态SHA只记录本次观察；所有新增字段independentSourceReview=pending、Field Authority批准0、T2消费0、Production写0。原14鱼温度/pH/GH的42个字段及既有审核状态不变；TS和14×安全字段门禁检查PASS。**T5展示与浏览器尚未做这一批的新四项验收**。证据`evals/AQUA_T1_CATALOG14_EXTRA_HOUSEHOLD_SOURCE_REFERENCE_QA_20261209.json`。

**2026-12-09 · T5｜图鉴14种新增鱼来源分级显示已完成真实Chrome/Safari回归。** 在已有12种身份候选上仅增两种`Poecilia wingei`、`Trichogaster lalius`的原来源温度/pH/GH，均明确`pending`未审核；T5修复旧组件将温度一律标成已核对的误导，按三字段独立状态显示。真实本地Chrome390px与Safari18.3 390px均测试安德勒孔雀鱼、丽丽鱼、辣椒灯对照**各3/3 PASS**，新增两种6/6个状态正确为`pending`，来源链接正常，原12种既有supported/partial不退化；TypeScript、Vite构建均PASS。现有14条私有身份草稿仍未公开，前端14种身份搜索+42参考数值**只在本地构建**，没有Field Authority新增批准，也未改变T2或Production。下一步T0独立批准SSO Preview发布；T1针对14种继续补四个家庭养护字段，并走原 Reviewer/Field Authority。证据`evals/AQUA_T5_CATALOG14_SOURCE_GRADE_CHROME_SAFARI_QA_20261209.json`。

**2026-12-09 · T1｜14条正式私有身份草稿与前端候选差分关闭。** 只读Production查询证实`sp_0487`~`sp_0500`共14条draft，旧前端仅12条；按已有GBIF身份来源将`Poecilia wingei`/安德勒孔雀鱼和`Trichogaster lalius`/丽丽鱼作为候选13/14追加进原数据文件（12条既有key不变）。原Seriously Fish两页实取原始HTML并记录SHA，新增水温/pH/GH共6个来源参考范围（两种的三字段均`pending`，无原Reviewer/Field Authority批准），因此前端**14条身份候选、14条带出处的家庭数值参考、42个参考值**。Chrome真实390px按中文搜索两种及原辣椒灯3/3通过，原型/混养/公开目录/生产均未改，TypeScript PASS。下一步T5把3个字段的显示标签按`sourceSupport`区分“待审核”，Chrome/Safari回归。证据`evals/AQUA_T1_CATALOG14_LAST_TWO_HOUSEHOLD_SOURCE_REFERENCE_QA_20261209.json`。

**2026-12-09 · T5｜Safari 18.3 本地图鉴真页面与返回操作通过。** macOS 系统 Safari WebDriver 实际打开 Aqua `127.0.0.1:4173` 本地正式 Vite 构建：390px 月光鱼partial四字段、1440px 宝莲灯pending四字段、390px 黑裙鱼insufficient隐藏数值、1440px身份HOLD不出现参考卡，**4/4 PASS**；来源与许可URL/新窗口属性核对、移动端无横向溢出。真实 Safari 点击“返回”后弹窗关闭并返回`/encyclopedia?mode=browse`。与已完成Chrome4/4一起验证了T5的本地显示和来源边界，不修改科学资料和混养。**真实 iPhone Safari、SSO Preview及Production仍未验证/发布**。证据`evals/AQUA_T5_ATLAS_SOURCE_REFERENCE_SAFARI_NAVIGATION_QA_20261209.json`。

**2026-12-09 · T5｜实际 Chrome 390/1440 图鉴来源参考面板 4/4 验收通过。** 使用本地正式 Vite 构建的隔离 Preview 与系统 Google Chrome，逐个打开真实`/encyclopedia?mode=browse&species=`详情：`sp_0011`月光鱼移动端partial四字段展示、`sp_0432`宝莲灯桌面端pending四字段展示、`sp_0010`黑裙鱼移动端insufficient原值隐藏、`sp_0056`身份HOLD桌面端参考卡不出现；4/4均PASS、页面JS异常0。原source-only投影33鱼132字段/当前30鱼120项参考数值，T2无消费，Field Authority批准0；真实Chrome验收不代表Safari、受保护SSO Preview或Production发布。证据`evals/AQUA_T5_ATLAS_BATCH33_REFERENCE_PANEL_QA_20261209.json`。

**2026-12-09 · T1→T5｜33种鱼132条来源数据已接入当前真实图鉴抽屉的本地源码。** T1已单独封存已核对来源SHA的只读投影；T5将其接入当前`src/pages/Encyclopedia.tsx`的`selectedGroupVariant`档案，而非受macOS `uchg`保护的旧`SpeciesDetailDialog.tsx`。展示原始单位、来源链接、来源方CC BY声明与科学未批准标记，原已审标尺与T2不变。运行目录33/33学名一致，排除两条identityHOLD (`sp_0056`,`sp_0127`) 后**31种有来源参考卡，其中30种展示四项参考数值（120项）**；黑裙鱼sp_0010回执insufficient，禁止显示其数值。来源逐项匹配、T2隔离、Web TypeScript和Vite build均PASS。独立科学Field Authority新增0、Production写入0；**真实Chrome/Safari、Preview和Production网页发布仍未验收**。证据`evals/AQUA_T5_ATLAS_BATCH33_REFERENCE_PANEL_QA_20261209.json`。

**2026-12-09 · T1｜第二组真实 Reviewer 4字段结果接纳。** 新T0精确许可、唯一工作区Authority PASS后，原Reviewer本地qwen3.5:9b对月光鱼`sp_0011`真实执行**1次模型调用**，取得成体体长/pH/最低水体/温度**4/4有效字段级回执**，全部`partial`、物种来源关联`exactSpecies=true`、原文引用核验PASS；与首组黑裙鱼4项均insufficient形成清晰差分。两组累计**2次模型调用／8条有效回执**、原账本43→51、0重试、**0 Field Authority批准／0新公开鱼卡／0 Production**。下一阶段以家庭养护为准：T0为T5登记已有合法来源的参考级字段展示，不将`partial`自动批准或传给T2绿灯；T1仅针对影响真实风险的缺口追加独立科学签核，继续14种私有身份补养护。证据`evals/AQUA_T1_GROUPED_SP0011_POSTFIX_FOUR_FIELD_REVIEW_QA_20261209.json`。

**2026-12-09 · T1｜真实模型Badcase后的原Reviewer最小修复。** 上一组黑裙鱼四字段回执均insufficient且要求独立物种科学证明，尽管原来源页SHA/JSONLD已核实。现仅修复原Reviewer输入语义：`exactSpecies`检查原始发布者来源与物种关联，`sourceSupport`检查原文是否明确支持数值/家养语境；两者**均不代表Field Authority已科学批准**。保留原始来源可核验引用、4字段逐条结果及发布标记永久false；既有sp_0010调用严格不重试。Web TypeScript及原Focus9/迷你鹦鹉/132字段来源回归PASS，0新增模型、0批准、0Production。原 Reviewer SHA `eb41bea23526…`；下一项T0单独登记sp_0011最新源码+账本范围后才能真实调用。证据`evals/AQUA_T1_GROUPED_SOURCE_SUPPORT_VS_FIELD_AUTHORITY_SEPARATION_QA_20261209.json`。

**2026-12-09 · T1｜真实四字段本地 Reviewer 单次审核已执行。** T0 已按原Authority独立登记黑裙鱼sp_0010原始网页SHA、原代码SHA、132原始来源和单向账本的精确一次性许可；原Reviewer通过本地qwen3.5:9b真实发起**1次模型调用**，得到成体体长/pH/最低水体/温度**4条格式有效且原文引用匹配的回执**，模型均判`insufficient`并将exactSpecies判为false，因此**科学批准0、正式图鉴0、Production0**。账本由43→47且旧任务未重放。已确认第一偏差：模型将已由原网页JSONLD+SHA独立核对的“来源关联”与最终科学批准混同，后续只在新来源任务上调整原Reviewer源支持与科学签核分层；不得重试sp_0010的4条请求。证据`evals/AQUA_T1_GROUPED_ORIGINAL_REVIEWER_REAL_SP0010_RECEIPT_QA_20261209.json`。

**2026-12-09 · T1｜原 Reviewer 四字段单次本地模型审核入口代码已验收。** 基于33个真实来源单元、132条来源字段，原 `run-aqua-m2-independent-field-review.ts` 接入精确T0一次性许可的四字段单次 Ollama Reviewer 分支；原来源逐字段SHA核验、每字段独立回执解析、同一单向账本调用前登记、失败不重试均保留。TypeScript与Focus9/迷你鹦鹉/132组来源回归PASS；未登记scope时精确阻止模型调用，原账本SHA不变。本阶段0实际模型调用、0科学批准、0发布。下一步 **T0独立登记sp_0010精确源版本的单次本地调用许可→T1真实4字段回执**。证据 `evals/AQUA_T1_ORIGINAL_REVIEWER_FOUR_FIELDS_ONE_CALL_CANARY_IMPLEMENTATION_20261209.json`。

**2026-12-09 · T1｜原 Reviewer 的 132 字段来源归并已本地执行与测试。** 在当前唯一 T1 文件范围内，将33种淡水鱼的132条已核验原始来源字段按同一网页SHA/学名/URL归为33个来源审核单元；132/132完整原文检验PASS、原T1 Focus9及迷你鹦鹉回归PASS、3/3非法模型派发拒绝、Web TypeScript PASS。单向账本真实检出4条既往尝试字段、涉及2个来源单元，不重放；0模型新调用、0科学批准、0Production。**这是分组来源预检，不是已实现多字段模型批量审核/科学签发。** 后续由原T0精确准入多字段真实 Reviewer 回执（保留每字段独立结论、失败隔离），再由 Field Authority 批量签发并交图鉴/T2同版读回。证据 `evals/AQUA_T1_GROUPED_ORIGINAL_SOURCE_REVIEW_PRECHECK_QA_20261209.json`。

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

**2026-12-07 · T0登记独立精确ModelScope一次新Reviewer请求 `632802fe9a30646e5f71267c9f7a0575c15066dac9c84e3d8df5217b6a4c4942` 及T1唯一写窗。** 源验真PASS，ledger重复0，用户直接指令，最多1次、失败/未知不重试、可能计费，仅source-scoped；0本轮模型/科学/Production写入。下一T1 `T1-CARDINAL_PH_NEW_ONE_SHOT_SOURCE_REVIEW_01`，证据evals/AQUA_T0_CARDINAL_PH_ONE_SHOT_REVIEWER_REGISTRATION_20261207.json。

**2026-12-07 · T6为cardinal pH新requestId添加单一来源Reviewer回执Owner映射，原治理测试通过。** 1 T1正例、6错Owner、3邻接拒绝，不扩大目录权限，无模型/科学/Production变更。下一T0 T0-REGISTER_CARDINAL_PH_NEW_ONE_SHOT_REVIEWER_WINDOW_01 精确一次请求登记。证据evals/AQUA_T6_CARDINAL_PH_EXACT_RECEIPT_OWNER_QA_20261207.json。

**2026-12-07 · T0登记宝莲灯pH新一次ModelScope来源审核回执的精确T6所有权。** 读回新requestId不在4条账本、ModelScope已配置、本地Ollama需2任务不用于单条；新receipt无人拥有，已登记T6唯一精确脚本窗口。无付费调用、无审批或Production。下一T6-CARDINAL_PH_ONE_SHOT_RECEIPT_EXACT_OWNER_MAP_01，证据evals/AQUA_T0_CARDINAL_PH_EXACT_MODEL_RECEIPT_OWNER_WINDOW_20261207.json。

**2026-12-07 · T1将宝莲灯pH多来源科学适用性问题编成原Reviewer精确请求包，尚未派发。** 已确认新requestId在原账本0重复，0模型/科学/Production；旧源核验与独立家庭长期科学终审分开，pH6.5–7慎养不擅自改判。下一T0 `T0-CARDINAL_PH_REVIEW_DISPATCH_SCOPE_DECISION_01`核准新一次性范围。证据`evals/AQUA_T1_CARDINAL_PH_INDEPENDENT_REVIEW_REQUEST_20261207.json`。

**2026-12-07 · T0接纳家庭pH科学场景差分QA。** 实测现有已审4–6对pH6.5–7报caution，独立家养参考4.6–7与4–7.5提示需审生活场景，未直接改Domain。下一T1 `T1-CARDINAL_PH_APPLICABILITY_REVIEW_REQUEST_01`准备原Reviewer精确独立审核而不付费派发。0科学签核/PairRule/Production。证据`evals/AQUA_T0_ACCEPT_CARDINAL_PH_SCIENCE_SCOPE_20261207.json`。

**2026-12-07 · T1对sp_0432/ph执行精确科学场景差分：** 已审核FishBase 4–6与Tankmate4.6–7/AquariumCoOp4–7.5/SeriouslyFish3.5–7.5分角色对照；pH6.5–7.0确会触发当前引擎tank_ph_conflict，但并非正式错判结论。仅登记Reviewer进一步独立审核上下文，0源码/模型/审批/生产。下一T0`T0-ACCEPT_CARDINAL_PH_SCIENCE_SCOPE_AND_REVIEW_WINDOW_01`，证据`evals/AQUA_T1_CARDINAL_PH_INDEPENDENT_SCIENCE_SCOPE_20261207.json`。

**2026-12-07 · T0接纳T1宝莲灯pH真实页面来源预检。** 原Reviewer一来源zero-dispatch PASS、三HTML原件SHA读回与类型检查PASS，来源许可声明和科学使用权保持独立HOLD；下一T1 T1-CARDINAL-PH-INDEPENDENT-SCIENCE-SCOPE-01 准备科学与权利审核，暂不调度付费模型。原4–6不变。证据evals/AQUA_T0_ACCEPT_CARDINAL_PH_SOURCE_PRECHECK_20261207.json。

**2026-12-07 · T1宝莲灯真实publisher原件归档+原Reviewer零模型调用准入。** 新当前HTML/条款/来源3原件独立Aqua-Recovery快照及SHA读回，原308 SHA差分保留；精确scoped原Reviewer接纳`sp_0432/ph`单条真实来源并通过verify-only，旧群游通道亦通过，TS和Scope PASS。未申请科学批准/权利放行或付费模型，当前已审pH4–6未改。下一T0`T0-ACCEPT_CARDINAL_PH_SOURCE_PRECHECK_AND_REGISTER_SCIENCE_REVIEW_01`，证据`evals/AQUA_T1_CARDINAL_PH_REAL_ORIGINAL_SOURCE_INTAKE_QA_20261207.json`。

**2026-12-07 · T2精确扩展现有原HTML验证器支持cardinal-tetra/ph表格，保留原群游分支及源/许可SHA、学名和安全门禁。本地源证据：旧真实1正例、新pH模拟1正例、8反例、Web/API TS PASS。真实新HTML、Reviewer、Field Authority及Production未完成；下一T1 T1-CARDINAL-HOUSEHOLD-PH-ORIGINAL-SOURCE-INTAKE-01。证据evals/AQUA_T2_CARDINAL_PH_HTML_VERIFIER_QA_20261207.json。**

**2026-12-07 · T6已在原治理脚本内增加两条宝莲灯pH source packet精确T1 Owner，验证2正例、12错Owner、3相邻拒绝且原Authority测试PASS。下一T2修原HTML验证器，原science/rights/Production仍HOLD。证据evals/AQUA_T6_CARDINAL_PH_EXACT_SOURCE_OWNER_MAP_QA_20261207.json。**

**2026-12-07 · T0已登记唯一T6精确cardinal家庭pH来源包Owner映射T6-CARDINAL-PH-SOURCE-PACKET-EXACT-OWNER-MAP-01。无仓库来源数据包写入、无Reviewer调用、无生产改变；此阶段只修改原owner映射脚本，封存后才切换T2原HTML校验。证据evals/AQUA_T0_T6_CARDINAL_PH_SOURCE_PACKET_OWNER_WINDOW_20261207.json。**

**2026-12-07 · T0正式接纳T2已批准pH三消费者本地QA。** 以真实封存和原预检PASS接纳四文件SHA，3种身份已审核原种6条件一致、另2身份HOLD、7条历史公开unknown晚到的SpeciesKnowledge仍有效；1770对/42调用/TS通过，零非法自动加鱼。T4、Safari/Preview/Production未验证，不等同发布；下一T1`T1-CARDINAL-HOUSEHOLD-PH-REVIEW-READINESS-01`仅核原Reviewer与来源权利，未获审核则HOLD。证据`evals/AQUA_T0_ACCEPT_APPROVED_PH_PARITY_20261207.json`。

**2026-12-07 · T2已批准pH三消费者精确修复PASS。** 原Authority允许的四个源码/现有测试修改；三种已审身份6个pH条件0跨消费者分歧、两种身份HOLD、七个public旧unknown保留后续独立审核来源。原1770对/7组42调用、Web/API TS PASS，没有新脚本/PairRule/科学签核/Production。T4平台拦截及Safari/Preview待验。证据`evals/AQUA_T2_APPROVED_PH_THREE_CONSUMER_PARITY_QA_20261207.json`，下一T0`T0-ACCEPT_T2_APPROVED_PH_THREE_CONSUMER_QA_01`。

**2026-12-07 · T0接纳T2 GH旧测试真实PASS，并登记pH三消费者精确窗口。** 原回归7组42次、Focus60 1770对、0自动非法入缸已`SEALED_LOCAL`及预检PASS，GH全产品仍HOLD。发现5种已批pH与页面/Domain不一致、7种最新公开`unknown`仍展示旧范围；三个消费者旧环境优先。下一T2`T2-APPROVED-PH-THREE-CONSUMER-PARITY-01`仅准改Overview、Domain、鱼缸适配三个精确消费者和现有两阶段测试文件，不新增审核系统。身份HOLD `sp_0134`、科学未知、GH/入缸保护不降级。证据`evals/AQUA_T0_ACCEPT_T2_GH_REG_AND_REGISTER_PH_CONSUMER_20261207.json`。

**2026-12-07 · T2 GH旧neon_rummy测试修复完成，原回归PASS。** 精确修改`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`单文件：计划入缸预期改为`insufficient_data`，新增群游数量不足、未批正向PairRule、红鼻剪刀`predation`未审核、禁止自动入缸断言；旧测试真实exit0，7组42次、Focus60 1770对同条件0差异、19个空间可操作提示、0非法加鱼，Scope和`git diff --check` PASS。未修改领域引擎/科学规则/数据库，T4原专项及额外数量诊断被平台拦截未重试，Safari/Preview/Production未验；证据`evals/AQUA_T2_GH_LEGACY_TWO_STAGE_EXPECTATION_QA_20261207.json`，下一唯一T0`T0-GH-LEGACY-QA-ACCEPT-AND-PH-PARITY-SCOPE-01`。

**2026-12-07 · T0 GH旧neon_rummy断言First Divergence确认及T2单文件登记。** 原Authority及双方精确Owner范围PASS；原测试8+8数量低于红鼻剪刀已审最低10，且缺直接正向PairRule与已审捕食风险，`screening=caution`与`stocking=insufficient_data`不矛盾。只分配T2`scripts/test-aqua-m2-two-stage-space-input-20261204.ts`，待其修正旧预期并补审计负例；不自动放宽Domain、不审批新科学数据，平台安全拦截原测试不换工具重试。证据`evals/AQUA_T0_GH_LEGACY_NEON_RUMMY_EXPECTATION_SCOPE_20261207.json`，正式下一任务`T2-GH-LEGACY-TWO-STAGE-EXPECTATION-01`。

**2026-12-07 · T2 GH双消费者原Owner精确修复。** 保留先前全部Dirty基础，只修改`src/lib/tankCompatibilityEngine.ts`和`src/lib/speciesFitEngine.ts`；历史SpeciesKnowledge GH不再产生未批硬度红灯/黄灯/匹配加分，经专用Field Authority批准且来源有效的GH仍可判定。范围检查PASS，1770对及5鱼/6组三鱼专项QA PASS，Web/API TS完成。原neon_rummy断言FAIL、T4专项平台检查拦截、无浏览器/Production；证据`evals/AQUA_T2_GH_TWO_CONSUMER_REAL_QA_20261207.json`，下一`T0-GH-QA-EXPECTATION-SCOPE-01`。未动Reviewer/PairRule/数据库。

**2026-12-07 · T0受控切换唯一下一任务至T2 GH双消费者。** 在原正式Authority恢复`--preflight PASS`并检查现有目标文件SHA/Owner映射后，登记`T2-FOCUS60-GH-TWO-CONSUMER-AUTHORITY-01`，只限`src/lib/tankCompatibilityEngine.ts`和`src/lib/speciesFitEngine.ts`（两者原Owner=T2）；T1三身份独立Reviewer 0/3 仍HOLD。原有4059份登记Dirty保留；本次仅更新交接Authority与新增`evals/AQUA_T0_T2_GH_TWO_CONSUMER_WINDOW_20261207.json`，尚不修改业务源码、不声称GH生产修复通过。T2需经精确scope验证、真实1,770对与入缸回归、单独seal/preflight；Production与独立科学签核均禁止。

**2026-12-06 · T0接纳T2 Focus9身份API防护，完成五差异登记封存。** 原五处`UNREGISTERED_DIRTY_CHANGE`经准确基线范围检查与原入口封存恢复`--preflight PASS`；T2在唯一Owner范围内写入`apps/api/src/routes/admin-compatibility.ts`，加入精确目录身份已审快照门禁、阻止伪造新身份及幂等回执重放，受控封存后再次PASS。证据`evals/AQUA_T0_ACCEPT_T2_FOCUS9_IDENTITY_API_QA_20261206.json`；类型检查exit0、持久化回归PASS、133历史身份+3草案+幂等负例通过。来源快照非加密签名，T1独立身份签核仍0/3，未生产发布。下一T1原Reviewer，需T0精确写窗。

**2026-12-06 · T0登记T2精确API窗口，T6 DB专项另行排队。** T0已完成跨Owner任务登记：三条Focus9身份来源3/3已核验，但原Identity Reviewer/Field Authority签核0/3。现有`/onboarding/approve-fields`仅在`packet.identityStatus=verified`及GBIF重新匹配后发起写入，原数据库RPC会将identity直接置`reviewed`，两者不能代替独立身份审核；T1检查API源码归属为T2、旧SQL为UNASSIGNED。**下一个唯一写入任务：`T2-FOCUS9_IDENTITY_REVIEW_RECEIPT_GATE_API_01`**，仅允许T2修改`apps/api/src/routes/admin-compatibility.ts`，对三种Focus9身份缺少/不匹配原独立Reviewer签核的请求阻止RPC，不能将GBIF匹配视为审批；保留历史已审物种行为，并做正负例及类型回归。旧SQL不得回改；T6数据库前滚门禁只排队、须另获T0窗口。当前未修改T2源码或数据库、未进行科学批准和Production写入。登记依据 `evals/AQUA_T0_FOCUS9_IDENTITY_CROSS_OWNER_HANDOFF_20261206.json`。

**2026-12-06 · T1 Focus9来源登记精确修复。** 已将`sp_0135 / sp_0467 / sp_0113`对应的3个GBIF身份来源ID登记至原`catalogContentVerifiedSourceIds`，补齐既有来源准入缺口；只基于2026-11-18归档GBIF原件，SHA `5d9314c4…b5a69830d2`，CC BY 4.0需署名，非当日联网重验。独立Identity Reviewer签核0/3、Field Authority批准0/3，原身份草案仍`draft`、三个`unreviewed_new_object`原样，不产生PairRule或Production写入。原身份回归、Web/API TypeScript、3/3来源登记与不误批检查PASS。下一唯一事项仍是原Identity Reviewer真实签核+Field Authority；未获回执则HOLD。证据`evals/AQUA_T1_FOCUS9_IDENTITY_VERIFIED_SOURCE_ADMISSION_20261206.json`。

**2026-12-06 · T0接纳T1三种原种的正式身份Reviewer草案队列，下一唯一任务T1-FOCUS9_THREE_IDENTITY_INDEPENDENT_REVIEW_AND_FIELD_AUTHORITY_01。** 已复用既有`src/data/catalogFieldReviews.ts`注册3条精确`identity`草案，分别是霓虹燕子`sp_0135`↔GBIF 2411765、黑尾大勾`sp_0467`↔GBIF 2354646、斑节鳉`sp_0113`↔GBIF 2348780；所有草案的`status=draft`、`reviewedAt=null`、`confidence=unknown`，只引用已登记的GBIF原件记录并保留CC BY 4.0署名。已有 CatalogEvidenceSource 6条候选，其中3条身份来源、3条家庭养护来源均仍draft。运行时3条仍`unreviewed_new_object`，正式已批identity=0，5条已备社会/领地事实仍待独立科学审核，**不得把GBIF接受学名等同于Aqua对象经独立签核的Identity Authority**。原身份架构、身份品系审计、T1来源核验、T2六组混养、T4入缸五组安全回归全部PASS。没有模型调用、没有Field Authority或canonical bridge写入、没有正向PairRule/Production。下一个T1仅在**原Identity Reviewer及Field Authority**中独立验收3条原种身份关系并记录真实签核；如无可用合格审核回执则明确HOLD，不能自签或通过代码假装审核通过，也不重放此前ModelScope失败请求。证据 evals/AQUA_T1_FOCUS9_THREE_DIRECT_SPECIES_IDENTITY_REVIEW_20261206.json。


**2026-12-06 · T0接纳T1三种Focus9物种的既有来源目录接入，下一唯一任务T1-FOCUS9_THREE_DIRECT_SPECIES_IDENTITY_REVIEW_01。** T1在原`src/data/catalogReviewSourceCandidates.ts`精确新增 **6条draft来源卡**：霓虹燕子`sp_0135`、黑尾大勾`sp_0467`、斑节鳉`sp_0113`各一条GBIF分类身份和一条已SHA核验的家庭养护来源。GBIF使用**2026-11-18已归档真实API快照**，三个学名均为`ACCEPTED/EXACT/99`、usageKey分别为2411765、2354646、2348780，底座**CC BY 4.0须署名**；当天网页HEAD返回403，不能假称已重新验真。现有CatalogEvidenceSource结构测试、Identity Canonical架构、身份品系审计、Focus60优先级、原Reviewer负例和T2六组风险回归PASS。**三种正式identity状态仍全部`unreviewed_new_object`，原reviewed identity=0，五条事实源仍未获科学批准/授权公开原文。** 下一T1仅沿用原 Identity Reviewer 精确处理三种非品系原种的GBIF identity证据与Aqua catalog object关联，完成合法审核后才让五条已结构化社会/领地事实进入原独立科学Reviewer；不自动继承野外习性、不根据分类身份放行配对。旧ModelScope一次终态请求不重发，新增模型调用0、科学批准0、PairRule0、Production0。证据 evals/AQUA_T1_FOCUS9_GBIF_IDENTITY_AND_HUSBANDRY_REVIEW_SOURCE_INTAKE_20261206.json。


**2026-12-06 · T0接纳T1 Focus9五条事实型Reviewer准备包。** 已对4种来源/7个行为字段的审核预备结果完成原件SHA和字段映射验证：其中5条适合在原Reviewer中继续做条件明确的独立科学审核（霓虹燕子群游建议、黑尾大勾群游方式/雄鱼领地、斑节鳉群游建议/求偶期雄鱼局部领地），2条保持HOLD（展示性争斗≠领地性、钻石灯属名异名待身份桥接）。将编辑性推荐群游数量保留为`editorialRecommendedGroupSize`，并将`mandatoryMinimumGroupSize`留空；领地行为不擅自填写严重度。事实摘要不复制出版者原文；原HTML仅私有归档，来源使用与独立科学审核相互分离。原T1 Reviewer `independentReviewerWork=[]`、`mayDispatch=false`，0模型调用、0科学批准、0新增PairRule、0 Production写入。**下一唯一任务：T1-FOCUS9_FIVE_FACT_ONLY_INDEPENDENT_REVIEW_ADMISSION_01**，在不复用旧ModelScope终态请求的前提下，使用现有Reviewer核实事实型输入能否进入独立科学审核，并保持原Field Authority、来源署名/用途门禁；没有真实批准不能向T2报完成。证据 evals/AQUA_T1_FOCUS9_FIVE_FACT_ONLY_REVIEWER_PREP_20261206.json。


**2026-12-06 · T0接纳T1七条来源候选的科学语境分级，继续沿用原Reviewer做五条事实型审核准备。** 已有4份原件/7条字段片段经SHA、精确学名和来源字段校验PASS；其中5条可表述为有条件的家庭养护事实（霓虹燕子群养建议、黑尾大勾群养方式及雄鱼局部领地、斑节鳉群养建议与求偶期雄鱼小领地）。另外2条保持HOLD：霓虹燕子的雄鱼展示性争斗不等于已证实领地性；钻石灯Makunaima/Moenkhausia pittieri异名需原身份Reviewer确认。四篇文章来源均无本次可证的整篇养护文章开放许可；不能因网页中出现CC BY的图标/转载标注推断正文许可。**应区分公开事实的独立摘要与受保护文章原文的复制；不以‘找不到整篇CC许可’直接判定鱼类事实不可研究，但不允许复制传播原文。** 原Reviewer worklist仍为空，7条均`licenseVerified=false`与`mayDispatch=false`，0模型/科学批准/PairRule/生产写入；原核验与16项反例、2项禁派发、T2六组安全回归PASS。下一唯一任务T1-FOCUS9_FIVE_FACT_ONLY_CANDIDATES_ORIGINAL_REVIEWER_PREP_01，使用现有Reviewer/Field Authority，准备5条事实摘要和原始来源引用，不发模型、不过度推断最低群游数、不变更加鱼绿灯。证据 evals/AQUA_T1_FOCUS9_SEVEN_SOURCE_ONLY_REVIEWER_READINESS_20261206.json。


**2026-12-06 · T0正式接纳T1原 Reviewer 的7字段原始来源核验代码修复。** 复用既有`scripts/run-aqua-m2-independent-field-review.ts`与原测试，不新增脚本/第二审核系统；新增`--verify-only=true --verify-source-only=true`受限模式，对4个家庭水族来源/7个行为字段校验私有原件、当前SHA、精确学名、出版者段落及上一轮登记字段范围。受版权与科学审核限制，7条均标记为`source_only_rights_unverified`，原独立Reviewer worklist保持空：**仅完成合法的来源候选核验入口，不自动模型调用、批准字段、增加正向PairRule或放行加鱼。** 既有8项负例＋新增8项负例＋两种模型派发绕过全部PASS；原独立Reviewer输出契约11项恶意反例PASS；T2六组和T4五组安全回归PASS；原attempt ledger SHA保持`be62dfe6…`。旧`test-aqua-m2-original-reviewer-html-pdf-integration-20261130.ts`单项因缺失`/tmp/aqua-m2-tmc-terms.html`临时夹具ENONENT，**未通过，不等于生产流程故障**；不伪造PASS。下一唯一工作T1-FOCUS9_SEVEN_SOURCE_ONLY_CLAIMS_REVIEWER_READINESS_01：复用原审核路径，逐条核对7候选家庭语境和来源权利，把可用的继续交原Reviewer；不补建系统，不重试旧ModelScope requestId，不扩大至全部60鱼。完整证据 evals/AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_SCOPED_SOURCE_INTAKE_SUPPORT_20261206.json。


**2026-12-06 · T0接纳T1 Focus9现有来源原件SHA与字段级差分，下一唯一T1-FOCUS9_ORIGINAL_REVIEWER_SCOPED_SOURCE_INTAKE_SUPPORT_01。** 对已有5条审核草案与15条无草案字段逐一分组，新发起9次单次只读原来源GET：7份HTTP200原件与精确学名一致、已记录原始字节SHA；另外2份虽返回HTTP200却不包含目标学名/捕食内容，确认为假阳性。15条中7条有匹配来源的明确家庭养护字段主张（霓虹燕子群游/雄鱼争斗、黑尾大勾群游/雄鱼领地、斑节鳉群游/雄鱼繁殖领地、钻石灯群游），2条需限定行为语境，3条当前来源不足以支持字段，3条保持旧HOLD；原5条草案无新批复。未保存第三方网页或图片、没有模型请求、没有科学批准、没有Field Authority/PairRule/Production写入。**工程第一偏差：原`scripts/run-aqua-m2-independent-field-review.ts`的noncommercial HTML分支硬编码唯一TankmateChecker源，7条有原件SHA的新候选无法直接进入该审核入口；代码文件及原batch/manifest由T1精确Owner管理。** 下一T1仅在原Reviewer里做严格限定4来源/7字段的事实型输入支持和旧版测试扩展，原文与许可核验独立、先verify-only、禁止自动触发模型/科学批准或改变混养入缸许可；来源权利不明的不得伪造CC许可或公开复制文本。旧ModelScope失败requestId不可重发。证据 evals/AQUA_T1_FOCUS9_EXACT_SOURCE_CLAIM_SHA_DIFF_20261206.json。


**2026-12-06 · T0接纳T2 Focus60实际Domain判定和六组安全回归，恢复T1九鱼定点证据主线。** 相同270L示例淡水缸（熊猫鼠8＋候选8）：9种判定未就绪鱼逐一经过two-stage Domain，8种species-only初筛compatible但reviewed readiness=partial且明确提示行为未审；正式入缸8种insufficient_data/complete_information、0可加鱼，Aqua需补物种档案；第9种泗水玫瑰与淡水冲突，正式not_recommended/block。另3组已知对照：宝莲灯＋熊猫鼠和红绿灯＋红鼻剪刀保持caution、缺正向PairRule只能备选；红绿灯＋宝莲灯在固定水质下为not_recommended/block。原T2六组和T4入缸原子/失败重试测试均PASS。**没有发现本轮可直接解除的Domain误拦；不得人为制造绿灯或扩大审批。** 下个唯一任务T1-FOCUS9_IDENTITY_BEHAVIOR_EXISTING_SOURCES_DIFF_01：只对这9个已知身份/行为缺口检查现有合格来源与旧Reviewer证据，形成可批次审核与真实HOLD清单；旧ModelScope ECONNRESET requestId终态不可重试，不发新模型请求，不重找全部60种或新增脚本。详见 evals/AQUA_T2_FOCUS60_NINE_GAPS_DOMAIN_CONSUMER_QA_20261206.json。


**2026-12-06 · T0接纳T1 Focus60已审事实到运行时覆盖实测差分，下一唯一T2-FOCUS60_READY_FACT_TO_DOMAIN_CONSUMER_PARITY_01。** T1直接对60×8核心字段执行覆盖查询：最新公开字段已支持但覆盖层未就绪 **0**；判定资料就绪51/60，未就绪9/60（领地缺9、社会行为缺8、捕食缺2；9种均为unreviewed_new_object身份，不得自动继承或假绿）。另有168个覆盖就绪但最新公开投影未支持的槽位：166来自既有Species Knowledge、2来自受控原种继承，均有证据ID；仅证明覆盖，不等于Domain消费和权利签核。6种判定就绪但通用资料不完整，仍披露风险证据缺口；Focus60直接PairRule仅3条风险，正向0。原T2六组/原T4加鱼门禁回归PASS。**T2只读核对toDomainSpeciesFact到真实Domain verdict/规则、数量条件和PairRule，形成消费者差分；不得新增脚本、审批科学字段、调用模型或放宽混养门禁。** 如需代码修复由T0另行登记精确写入范围。证据 evals/AQUA_T1_FOCUS60_APPROVED_FACT_TO_RUNTIME_COVERAGE_DIFF_20261206.json。


**2026-12-06 · T0接纳T1 ModelScope传输只读诊断，关闭本次排障写入并恢复Focus60现有事实主线。** DNS与TCP正常，目标域名在本机解析至特殊用途`198.18.0.29`并经`utun4`路由；Clash Verge/mihomo进程运行，macOS HTTP/HTTPS/SOCKS代理均已启用。Python TLS 7s超时、curl 5s超时；将curl连接预算放宽后TLS约6.24s成功，不计费的Node HEAD约3.2–8.2s得HTTP404，说明目标HTTPS可达但握手波动明显。**不能证明最初ModelScope POST ECONNRESET必定是Clash造成，也不知道是否计费。** 原一次请求账本终态不可重试，新增调用0、源码0、科学批准0、PairRule0、Production0。不修改代理/VPN设置或凭据。后续如需新模型调用须单独取得授权；现在回到T1已审核Focus60事实差分→T2既有混养规则消费，不因传输故障继续空转。证据`evals/AQUA_T1_MODELSCOPE_TRANSPORT_ECONNRESET_NETWORK_DIAGNOSTIC_20261206.json`。


**2026-12-06 · Focus9单次ModelScope原Reviewer调用封存：传输层ECONNRESET，无有效回执。** T0注册、T6精确Owner map、T0/T6/T1 task scope、seal及root preflight均PASS。requestId `3a04a39b852d8e7fc7e1e8119e3e56b30775acc3fe6b8fea707ad79d9c8363a3` 仅发出1次，ModelScope连接重置，未收到原始响应，request receipt不存在；原attempt ledger新增唯一一条终态记录，`retryAllowed=false`，没有自动/传输重试。无科学批准、权利最终签核、Field Authority、PairRule、Production写入或部署。不得重试/重放；下一步仅只读诊断传输问题，任何未来调用需新用户授权。证据 `evals/AQUA_T1_FOCUS9_SINGLE_MODELSCOPE_REVIEW_DISPATCH_20261206.json` 与 `evals/AQUA_T0_ACCEPT_FOCUS9_SINGLE_MODELSCOPE_DISPATCH_OUTCOME_20261206.json`。
**2026-12-06 · T0接纳T6原始Chrome 390/1280真实页面证据并纠正首次挂载根因。** 原QA显示`/welcome`是无onboarding状态时的预期路由；此前自动化在首次导航后才写localStorage并reload `/welcome`，错误地把未找到鱼缸入口当成React挂载失败。首次导航前`addInitScript`并直达`/aquarium`后，两视口均完成候选评估、保存备选、刷新读回；候选保留、原熊猫鼠6条不变、0页面错误。Vite-only 3135代理500的独立原因是API进程未启动；复用原`dev-with-api.mjs`同端口后两个API bootstrap HTTP200。仅LOCAL Chrome验收，不代表Safari/SSO Preview/Production；0源码、0新脚本、0科学审批、0PairRule、0生产写。下一T1沿原Reviewer继续，真实调用需独立核对预算和一次性授权。证据`evals/AQUA_T6_CHROME390_1280_PLANNED_CANDIDATE_RELOAD_QA_20261205.json`。


**2026-12-05 · T0实查Vercel同版本Preview资格：latest READY 11/30 `dpl_ANckGXAo14oYwRY8ofy1fdP8wwbd` SSO enabled, Git SHA absent,旧32包不覆盖12/05新修复；全链QA HOLD。T6精确映射旧动态测试给T2通过并封存，T2已改双层验收断言与TS PASS，但最终脚本未运行（工具安全检查拦截），不得假报PASS；旧源权利/发布Guard仍拦新Preview，下一T6只读SHA和合法构建候选准入。** 无新脚本、Preview或Production写入。证据：evals/AQUA_T0_SAME_PROTECTED_PREVIEW_SOURCE_AND_SSO_GATE_20261205.json。


**2026-12-05 · T0汇总Aqua动态初筛和计算器/鱼缸/AI三入口本地实际页面QA：Chrome390/1280、缓存WebKit390判断与无误入缸、种草刷新PASS；T5本地版本浮层点击干扰已定点修并封存；AI仅模拟SSE导航、正式RAG及受保护Preview/Safari.app未验。** 121动态组合中49为正式runtime Profile门禁，现行两层投影符合初筛/入缸隔离；旧测试断言单独Owner修订，无新增脚本/生产写。证据：evals/AQUA_T0_DYNAMIC_TWO_STAGE_THREE_ENTRY_REAL_UI_ACCEPTANCE_20261205.json。

**2026-12-05 · T0接纳T2已封存的黄灯建议与入缸许可一致修复，登记T6为旧用户结论测试做单一文件Owner映射，再交T2更新过时断言，不新增脚本。** 保留真实missingData和独立PairRule门禁，不改科学事实；6真实两/三鱼QA和TS PASS。证据：evals/AQUA_T2_FOCUS60_COMPATIBILITY_ACTION_PARITY_20261205.json。


**2026-12-05 · T0按用户优先级正式切换M2为Focus60家庭混养体验＋五风险字段现有源消费复用，停止科研论文数和单项新脚本导向；下批100–120候选、150有需求才扩展；依原四态 Domain 和独立加鱼许可。** 之前T3/T5三路径经精确SHA/旧回执/源码外部备份及六项测试完成完整性接纳，Authority恢复PASS（不代表产品验收）。T1下一个唯一任务只做60×5已有事实与T2消费者差分；T2/T4/T3/T5串行。证据：evals/AQUA_T0_HOME_FIRST_5RISK_TOP60_120_150_ACCEPTANCE_20261205.json。


**2026-12-05 · T1复用原独立Reviewer验证器为非商业当代TankmateChecker精确HTML来源补上单物种准入：1条source-only PASS、8负例PASS、两条旧队列PASS；ABWAK原PDF因权利不明HOLD。** 已封闭原文和输入SHA；不触发实际Reviewer收费模型、科学签核或Field Authority，不修改T2/Production。证据：evals/AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_INTAKE_20261205.json。


**2026-12-05 · T6为当代家庭养护原Reviewer精确分配3条T1源文件Owner并加入正反门禁，不扩展目录通配；后续独立T1窗口入队。** 本次不修改原Reviewer科学逻辑、审批记录或Production。证据：evals/AQUA_T6_FOCUS9_REVIEWER_INTAKE_OWNER_MAPPING_20261205.json。


**2026-12-05 · T0以原Authority正式登记T6三个精确Reviewer入队路径Owner映射，再串行交T1两条当代家养原来源；只追加原项目T0调度证据，不修改科学字段或现有Review机制。** T6/T1未执行、Reviewer结果0、Production0。证据：evals/AQUA_T0_REGISTER_T6_T1_REVIEWER_HTML_INTAKE_20261205.json。


**2026-12-05 · T1实测原Reviewer商业来源批次1条非目标鱼、非商业来源批次7条中6条Focus9但均只属历史观察；两种原有验证器--verify-only均PASS，旧sp_0134失败NO_RETRY与11项schema反例验证通过。** 定位下一独立可执行写入为T0先注册当代原件受控Reviewer输入及原非商业HTML验证入口，而非新增审核系统或偷偷把历史群游数当家养阈值；本轮只更新获批5文件，0审批/0模型新调用/0Production。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。


**2026-12-05 · T1承接九鱼二十行为字段：三份现有原件Mac HTTP200并按字节SHA核对，Zenodo API CC BY、Tankmate 原页+terms/how、ABWAK PDF hash重复命中；AquariumHQ企鹅/燕子2份429未重复强取。15条新增参考链14/15 URL 200，1/15 429，均未自动批准科学字段。** 本次仅更新既有证据包与根Authority，0 Reviewer/Field Authority批准、0 T2新结论、0上线。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。


**2026-12-05 · T1在原正式目录受控登记九鱼二十字段差分：5既有Reviewer草稿复用核对，15缺失Review字段精确物种来源线索全部映射（15/15），同时标注原始SHA/授权/独立审核未就绪；科学批准与Production均0。** 不修改Domain、已有Reviewer状态、Field Authority或实际入缸许可；优先完成真实原件审核后再交T2六组混养复算。证据：evals/AQUA_T1_NINE_BEHAVIOR_REVIEWER_SOURCE_DIFFERENTIAL_20261204.json。


**2026-12-04 · T0接纳T2真正的入缸建议/许可一致性修复，按T1 60×7差分定点提取9鱼20个阻断行为字段：5已有待审草稿、15无原Reviewer候选，登记原T1批量复用+补候选窗口，禁止自动批准。** 证据：evals/AQUA_T0_ACCEPT_T2_REGISTER_T1_NINE_BEHAVIOR_QUEUE_20261204.json。

**2026-12-04 · T2实际修复planned_addition黄灯缺正向PairRule时beginner Action误给add_with_conditions的问题，保持risk caution与真实addPolicy一致，六组+八组+Focus60 1770及T4 API/客户端回归PASS。** 证据：evals/AQUA_T2_PLANNED_PAIR_PROOF_ADVICE_PARITY_20261204.json。

**2026-12-04 · T0接纳T1 Focus60 420状态差分并为T2唯一分配planned_addition缺正向PairRule的action建议修复窗口，保留既有risk/Reviewer/addPolicy语义。** 证据：evals/AQUA_T0_ACCEPT_T1_REGISTER_T2_PLANNED_ADVICE_20261204.json。

**2026-12-04 · T1完成60种重点鱼420个家庭养护字段已审／Reviewed Unknown／缺失分类，并发现9种已有温度pH体长但因群游领地审核缺失未生成兼容性Profile、25种反向存在来源差异，交原Reviewer和T2定点消费。** 证据：evals/AQUA_T1_FOCUS60_SEVEN_FIELD_APPROVED_TO_CONSUMER_DIFF_20261204.json。

**2026-12-04 · T0原任务安全接纳之前T6已测试的五项未登记成果，原Authority预检恢复PASS；重新分配唯一T1 Focus60七字段已审→T2实际消费者差分作为产品P0。** 证据：evals/AQUA_T0_ACCEPT_T6_ASSIGN_T1_FOCUS60_CONSUMER_DIFF_20261204.json。

**2026-12-04 · T6隔离QA查实最小可信39路径API可打包，Web/API严格类型因GH不属于旧factEvidence字段而拒绝，保护了独立GH审核语义；临时副本已清理。** 证据：evals/AQUA_T6_OLD32_PLUS39_PUBLIC_FIELD_LOCAL_QA_20261204.json。

**2026-12-04 · T0接受T2原引擎移除内部审核快照后全部回归PASS，并登记T6可信39路径候选独立原守卫构建，不开放Vercel/Production。** 证据：evals/AQUA_T0_ACCEPT_T2_REGISTER_T6_SAFE_PUBLIC_FIELD_LOCAL_BUILD_20261204.json。

**2026-12-04 · T2单文件删除内部专用Profile/Citation/ById快照的浏览器导入，完整Profile仅从原后端Reviewed runtime bootstrap取得、已审字段继续公共Field Authority消费，TypeScript+T2/T4+Focus60回归PASS。** 独立发布QA未完成。证据：evals/AQUA_T2_PUBLIC_REVIEWED_COMPATIBILITY_CONSUMER_QA_20261204.json。

**2026-12-04 · T0正式接纳T1对170 Profiles/287 Citations及1375公共字段的source/rights核对，登记T2仅引擎文件移除内部-only编译依赖并保持原Field Authority消费。** 证据：evals/AQUA_T0_ACCEPT_T1_ASSIGN_T2_SAFE_PROFILE_CONSUMER_20261204.json。

**2026-12-04 · T1完成非商业场景原Field Authority reviewed Profile/Citation与已有公共字段差分，确认无新增Science/rights签核，指定T2以公共字段替换内部-only快照直接导入；不扩充目录或新Reviewer。** 证据：evals/AQUA_T1_BROWSER_SAFE_REVIEWED_COMPAT_PROJECTION_RIGHTS_DIFF_20261204.json。

**2026-12-04 · T0接纳T6最新最小37个源文件严格构建阻断，登记T1非商业家养鱼reviewed数据公开投影权益差分，保留原Field Authority，不以商业用途预审扩大科学资料阻断。** 证据：evals/AQUA_T0_ACCEPT_T6_REGISTER_T1_BROWSER_SAFE_REVIEWED_PROJECTION_20261204.json。

**2026-12-04 · T6精确重建HEAD＋旧32＋8最小候选，定位缺少T1 generated内部投影，确认元数据explicit allowedInPublicBundle:false/publicReleaseApproved:false，未绕过许可或编译门禁，清除所有临时源码，交T0先T1公开审核投影后T2消费。** 证据：evals/AQUA_T6_OLD32_PLUS8_STRICT_QA_20261204.json。

**2026-12-04 · T0接纳T5一行ToastTone.info错误修复，登记可信HEAD+旧32+精确8当前依赖的37路径源码候选与T6真实严格隔离QA；Vercel/Production无写入。** 证据：evals/AQUA_T0_ACCEPT_T5_REGISTER_OLD32PLUS8_COMPAT_20261204.json。

**2026-12-04 · T5精确修复src/pages/Aquarium.tsx的ToastTone.info→success单行类型错误，恢复真实当前源码npm lint PASS且T4计划入缸与T2回归PASS。** 证据：evals/AQUA_T5_WISHLIST_TOAST_TONE_QA_20261204.json。

**2026-12-04 · T0确认T6可信来源35路径完整构建成功但严格类型不合格，注册T5单行ToastTone修复后重做精确隔离候选QA，不改T1/T3 Reviewer草稿也不发布。** 证据：evals/AQUA_T0_ACCEPT_T6_MIN_SOURCE_AND_ASSIGN_T5_TOAST_20261204.json。

**2026-12-04 · T6真实构建HEAD+old32+5最小候选成功，无T1/T3待审来源标记和外部写入；独立TypeScript查出本地ToastTone.info、旧Settings嵌入Props、T2新版lifeStages类型与旧测试脚本错误。** T0先分配T5精准一行修复，再安排T6精确兼容补源复测。证据：evals/AQUA_T6_OLD32_PLUS5_RECONSTRUCT_QA_20261204.json。

**2026-12-04 · T0发现旧Preview bootstrap的精确可信来源链和SSO匿名保护，生成HEAD＋旧32覆盖包＋新5项业务源码的最小候选来源SHA及631模块静态导入证据，登记T6隔离构建任务（不部署）。** 证据：evals/AQUA_T0_OLD32_PLUS5_SOURCE_RECONSTRUCTION_20261204.json。

**2026-12-04 · T6按原T0精确授权修复11项Runtime Dependency的Owner判定，新增156项正反治理断言和原治理套件回归PASS；无目录通配符及Production写入。** 下一T0核服务端Bundle私有资料分发边界与可恢复发布来源。证据：evals/AQUA_T6_EXACT_11_RUNTIME_OWNER_MAP_20261204.json。

**2026-12-04 · T0完成11条UNASSIGNED源码精确Owner分配登记，T1/T3 33条Web/API审计及Vercel业务API no-write esbuild实际构建（409模块、5.84MB）PASS。** API内仍有私人审核引用文字，发布权不因此获批；T6下一执行原2治理文件精确Owner映射，不开放API/科学目录。证据：evals/AQUA_T0_RELEASE_91_OWNER_AND_API_BUILD_APPROVAL_20261204.json。

**2026-12-04 · T6受控构建71 JS并检查未批家养pH草稿的精确引用与冲突文本，没有发现该批文本进入公开bundle；仅研究队列相对路径字符串命中1个chunk，完整发布权审核仍待T0/T1/T3。** 清理临时产物无部署。证据：evals/AQUA_T6_COMPILED_WEB_DRAFT_SCAN_20261204.json。

**2026-12-04 · T0登记Web静态import到m2-home-cardinal-ph-20261202未审草稿的暴露风险差分，分配T6原守卫本地compiled JS标记扫描；原Reviewer与Vercel发布仍受独立门禁。** 证据：evals/AQUA_T0_PRIVATE_REVIEW_IMPORT_PATH_AUDIT_20261204.json。

**2026-12-04 · T6按T0原Owner许可在项目内独立执行完整Vite生产模式构建，源码全门禁无绕过、0张未签核care图片带出，临时构建产物235MB已精准删除，未发布Preview/Production。** 下一T0清理91个运行时Dirty依赖的可发布性与Owner风险。证据：evals/AQUA_T6_ONE_TIME_INROOT_BUILD_RESULT_20261204.json。

**2026-12-04 · T0实测当前Web/API运行时代码依赖：91个Dirty源码、11个UNASSIGNED Owner，输出逐文件SHA与入口关系；正式登记T6受原图片Guard约束的项目内一次性临时Vite构建（无Preview或Production发布授权）。** 证据：evals/AQUA_T0_EXACT_RELEASE_CANDIDATE_DEPENDENCY_CLOSURE_20261204.json。

**2026-12-04 · T6只读确认Vercel最新READY Preview仍为11月30日旧部署且无Git SHA、SSO保护有效；项目Vite发布版权守卫禁止在根外隔离构建。** 不绕过版权门禁、不扩大Dirty，不变更Vercel部署，下一T0规范最小构建候选。证据：evals/AQUA_T6_PREVIEW_BUILD_PARITY_20261204.json。

**2026-12-04 · T0验收T5 Aqua计划入口Chrome真实点击/刷新与系统Safari WebDriver局部保存读回，精确标记Safari风险呈现未验收、Preview未部署；登记T6只读构建与Preview SHA 差分。** 证据：evals/AQUA_T0_ACCEPT_T5_CHROME_SAFARI_LOCAL_QA_20261204.json。

**2026-12-04 · T5在唯一Aquarium.tsx主操作坞加可见的“规划想养”按钮，保留事实登记入口。** 用已安装Chrome 158真浏览器完成390/1280两视口点击与实际黑裙鱼保存、规划月光鱼资料不足、刷新名册不误写的验证；保留Safari/受保护Preview独立验收。证据：evals/AQUA_T5_VISIBLE_PLAN_ACTION_CHROME_QA_20261204.json。

**2026-12-04 · T0接纳T5局部planned/record_existing分离，并执行Chrome 158移动端真实创建鱼缸→已养鱼登记→刷新名册读回，确认无JS报错；发现主操作坞计划新增入口不可见，派发T5单文件最小可见性修复。** 证据：evals/AQUA_T0_ACCEPT_T5_BROWSER_GUEST_FIRST_DIVERGENCE_20261204.json。

**2026-12-04 · T5在唯一Aquarium.tsx页面修复两条真实规划入口使用planned_addition、保留两条现有生物事实记录，未审PairRule保存到种草清单。** TypeScript及T2/T4测试通过；Safari/Preview尚待真实验收。证据：evals/AQUA_T5_AQUARIUM_PLANNED_ACTION_INTENT_QA_20261204.json。

**2026-12-04 · T0接纳T4独立planned_livestock并纠正T5误扩大范围：单独授权Aquarium.tsx两条真实规划入口，保留Compatibility和Encyclopedia实际已有鱼记录的原record_existing语义。** 证据：evals/AQUA_T0_ACCEPT_T4_PLAN_CLIENT_ASSIGN_T5_AQUARIUM_20261204.json。

**2026-12-04 · T4新增独立planned_livestock客户端保存服务，分离事实记录与计划入缸并完成五项模拟/TS回归。** 三个现有UI规划入口尚未修改，T5按单Owner窗口接线。证据：evals/AQUA_T4_PLANNED_LIVESTOCK_CLIENT_TRANSPORT_20261204.json。

**2026-12-04 · T0验收T4服务器addPolicy拦截并单独分配T4计划新增客户端服务范围。** 不允许修改T5页面或复用record_existing意图，独立service QA后再安排T5 UI。证据：evals/AQUA_T0_ACCEPT_T4_API_ASSIGN_PLANNED_CLIENT_20261204.json。

**2026-12-04 · T4在单路由精确Owner范围内接入服务器端addPolicy强制校验（planned_addition only），新增内存5场景和原API回归PASS。** RPC前拒绝无直接正向PairRule的黄灯入缸；record_existing保留，前端入口待T4/T5分别修复。证据：evals/AQUA_T4_PLANNED_STOCKING_API_POLICY_20261204.json。

**2026-12-04 · T6按原T0分配精确授予T4对apps/api/src/routes/aquariums.ts的源码所有权，并加入正反治理测试。** 原API入缸保存仍未修；下一T4服务器执行addPolicy。证据：evals/AQUA_T6_EXACT_AQUARIUM_API_OWNER_MAP_20261204.json。

**2026-12-04 · T0接纳T2已测试planned_addition Domain门禁，登记T6 API单文件Owner修复任务。** 当前API尚未执行addPolicy，后端入缸许可未端到端修复；先映射T4精确owner再独立开发。证据：evals/AQUA_T0_ACCEPT_T2_DOMAIN_ASSIGN_T6_API_ROUTE_OWNER_20261204.json。

**2026-12-04 · T2按原Owner范围修复混养Domain的planned_addition黄灯正向证据准入，并运行两黄/红灯/空缸/已养/初筛、8组及Focus60 1770回归。** 后端存储仍仅验status，需T0/T6映射API路由Owner后T4/5端到端修复；不批准科学数据、不修改Production。证据：evals/AQUA_T2_PLANNED_STOCKING_PROOF_POLICY_20261204.json。

**2026-12-04 · T0接受T1六项专业家养参数替代来源差分并切换唯一活动任务至T2真实计划新增鱼放行门禁。** T1科学批准0、Production 0写，T2仅原混养Domain独立Owner代码窗口，T4/T5持久化和页面之后分阶段。证据：evals/AQUA_T0_ACCEPT_T1_ALTERNATE_FIELDS_ASSIGN_T2_STOCKING_20261204.json。

**2026-12-04 · T1登记三替代原家庭养护源的6字段水质范围与权利差分。** 1范围一致5范围较宽，3条Wikidata CC0仅为物种身份候选，不能替代原科学Reviewer；Saltcorner缓存明确受限、Seriously Fish全文复用许可未核，保持全部数字不变、0发布0生产写。T0后续优先T2真实新增/已养鱼操作风险。证据：evals/AQUA_T1_FOCUS60_ALTERNATE_HUSBANDRY_THREE_SOURCE_FIELD_DIFFERENTIAL_20261204.json。

**2026-12-04 · T0接纳Fishipedia 403来源阻断与三替代可访问养护来源差分并转交T1精确字段/权利核查。** 比对6字段其中1项相等、5项宽范围，不自动放宽温度或pH；原Reviewer零派发零批准、Production零写，版权原文不复制，证据evals/AQUA_T0_ACCEPT_T1_ORIGINAL_SOURCE_403_ALTERNATE_ROUTE_20261204.json。

**2026-12-04 · T1完成Focus60三个Fishipedia来源原件可用性差分。** 网页索引核对数值6/6，Mac原站3/3 HTTP403，原文件SHA缺失；保留原Reviewer安全准入，0审批/0Production写，下一定向取得合法来源原件。证据：evals/AQUA_T1_FOCUS60_THREE_SOURCE_ORIGINAL_EXCERPT_SHA_ACQUISITION_20261204.json。

**2026-12-04 · T0正式接纳T1 Focus60六项家庭参数的原Reviewer候选队列并交接下一T1原文归档查验。** 核对6候选数值+Thayeria pH HOLD；原Mac抓取原Fishipedia三个出版社源页均403，原文SHA仍不可伪造，故待审状态不变、Production零写。证据：evals/AQUA_T0_ACCEPT_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_REVIEWER_QUEUE_20261204.json。

**2026-12-04 · T1登记Focus60原Reviewer六字段候选与Thayeria pH单独HOLD。** 采用原字段审核/原Field Authority，不改科学规则，原页数字匹配3鱼6字段；无原文验签不得正式派发，科学新增审核0、Production 0写。证据：evals/AQUA_T1_FOCUS60_SIX_PRIMARY_HUSBANDRY_ORIGINAL_REVIEWER_QUEUE_20261204.json。

**2026-12-04 · T0一次性接纳T3/T5两已知源码SHA的完整性，解除原Authority双Owner未登记阻断；正式preflight PASS。** 已完成旧baseline/receipt及原业务源码仓库外备份，受控生成T0审计证据并保留全部旧Dirty，当前仍待产品验收、Production零写、原T1任务唯一有效。详情 evals/AQUA_T0_EXACT_T3_T5_OWNER_INTEGRITY_RECOVERY_20261204.json。

**2026-12-04 · T0接纳T1家庭鱼原来源6/7直接水族建议匹配和Thayeria pH自然环境/家养语义冲突1/7，分离提交原Reviewer批次与冲突HOLD。** 不新建审核、不改科学/生产；真实Auth/Admin独立受控入驻。`evals/AQUA_T0_ACCEPT_T1_FOCUS60_PRIMARY_HOME_SCOPE_ROUTE_ORIGINAL_REVIEWER_20261204.json`。


**2026-12-04 · T1对4鱼7数字做原Fishipedia/SeriouslyFish家养适用性差分：6/7专业家养建议直接相符、1/7 `sp_0472/ph`混同自然环境6–8和家庭建议6.8–7.2，独立Reviewer HOLD；全文不可取的SeriouslyFish仅旧SHA待复核。** 非商业产品只保留引用/署名、0生产写，下一T0交原Reviewer。证据`evals/AQUA_T1_COHORT_B_FIVE_SOURCE_PRIMARY_CLAIM_REVIEWER_PACKET_20261204.json`。


**2026-12-04 · T0接纳T6生产首次真实Owner和角色路径只读安全审计；T1转入家庭鱼5原专业来源的原始字段证据复核。** 不将Auth为0误视为不能做科学数据准备，不绕过独立Reviewer或生产Admin。QA`evals/AQUA_T0_ACCEPT_T6_REAL_AUTH_REGISTER_T1_FOCUS60_SOURCE_20261204.json`。


**2026-12-04 · T6生产Aqua Auth/Auth Trigger/Role RLS/管理员入口核验完成：真实用户0，admin0；默认user且不存在匿名提权。** Staging角色脚本精确真实UID和邮箱、拒绝Production合同PASS；7迁移使Staging readiness安全失败关闭，非生产Owner入驻根因。首个真实Owner只能独立受控开户和授予权限；T1来源工作可只读继续。QA`evals/AQUA_T6_REAL_AUTH_FIRST_OWNER_ADMIN_LEGITIMATE_BOOTSTRAP_AUDIT_20261204.json`。


**2026-12-04 · T0接纳T1真实FieldAuthority原子SourceKey/GBIF identity/numeric来源链；转T6认证首位真实Owner安全只读审计。** 真Auth/Admin 0、独立Review未完成，禁止生产假账户/后门/RPC写入；具体入口梳理后交总控。证据`evals/AQUA_T0_ACCEPT_T1_ATOMIC_SOURCE_REGISTER_T6_REAL_OWNER_AUTH_READONLY_20261204.json`。


**2026-12-04 · T1深入真实Aqua生产RP C/现有Admin接口：五缺失数值SourceKey无需额外来源预入库，原Field Authority RPC会在真实管理员Reviewer授权下一次事务内upsert证据/GBIF Identity/Fields。** 当前确凿门禁是无真实Auth/Admin actor及独立来源审核，零云写、未派模型。原T0下一登记真实安全首位Owner引导、T1沿用Reviewer。QA`evals/AQUA_T1_COHORT_B_ORIGINAL_REVIEWER_FIVE_SOURCE_INTAKE_PREFLIGHT_20261204.json`。


**2026-12-04 · T0正式接纳T5水体+尺寸Chrome/WebKit本地实页2/2通过；结束UI局部循环转唯一T1 60鱼原Reviewer来源批量预检。** 正式Auth/Admin/FieldAuthority/5源云缺口仍是T1独立阻断，不能将本地Reviewed变成生产批准。证据`evals/AQUA_T0_ACCEPT_T5_WATER_SPACE_REAL_REGISTER_T1_REVIEWER_20261204.json`。


**2026-12-04 · T5 Chrome/WebKit本地真实页面双缺口复测2/2 PASS。** 两项「你可以补充」中文可见、误归系统0、直接加鱼false；第一轮等待超时如实记录、重试经过真浏览器通过；截图外置并SHA校验，Vite已停。下一T0接纳并优先返回T1家庭养护Reviewer、发布仍HOLD。QA`evals/AQUA_T5_TANK_WATER_TYPE_AND_SPACE_REAL_BROWSER_RECHECK_20261204.json`。


**2026-12-04 · T0接纳T2水体类型最小分类修复并登记T5双浏览器可见性复核。** 18水体/42尺寸及原Domain/Tank/TypeScript全部PASS，零生产写；T5只读复测用户水体＋空间提示。见`evals/AQUA_T0_ACCEPT_T2_WATER_TYPE_FIX_REGISTER_T5_REAL_BROWSER_20261204.json`。


**2026-12-04 · T2两阶段缺水体类型用户提示修复本地PASS：18组原Domain校验10可填/8精确码，旧42空间与Domain/Tank+TS回归全PASS、0越权。** 保留Reviewer/PairRule真实系统审核，下一T0交T5本地真实浏览器回归。证据`evals/AQUA_T2_TANK_WATER_TYPE_USER_INPUT_MAPPING_FIX_QA_20261204.json`。


**2026-12-04 · T0接纳T2 18组原Domain水体类型缺失码差分，独立T2仅注册缺水体类型提示最小修复。** 用户可填与系统审核分流严格分开，原四色/放养规则及正式来源权限不变。证据`evals/AQUA_T0_ACCEPT_T2_WATER_TYPE_REGISTER_MIN_FIX_20261204.json`。


**2026-12-04 · T2只读18组原Domain两阶段水体类型归属核验，确认用户可补缺水体类型被误判系统待审。** 首异点为two-stage `classifyUserInputs`未消费实际 `missing_water_type/tank_water_type_missing`，正式身份/PairRule仍属系统独立审核。T0下一个精确修复注册，不动原Domain和Production。证据`evals/AQUA_T2_NEW_TANK_WATER_TYPE_GAP_ORIGINAL_REASON_CODE_READONLY_QA_20261204.json`。


**2026-12-04 · T0接纳T5两个真实浏览器上的两鱼尺寸提示／尺寸保存／刷新闭环，登记T2水体类型用户输入与系统证据分流只读QA。** 本地WebKit不等于真实iPhone；Production/正式API与科学Reviewer未执行。证据`evals/AQUA_T0_ACCEPT_T5_REAL_BROWSER_REGISTER_T2_WATER_TYPE_20261204.json`。


**2026-12-04 · T5真实浏览器Chrome/WebKit实际建缸→两鱼混养→尺寸编辑→保存→返回→刷新已本地PASS。** 手机390px WebKit诊断提示可见且无横向溢出；未操作生产，API未运行。T0后续应验收并让T2核对未记录水体类型的用户/系统缺口分类，不能以本地WebKit代替实体iPhone。证据`evals/AQUA_T5_TWO_STAGE_SPACE_ISOLATED_CHROME_WEBKIT_REAL_UI_QA_20261204.json`。


**2026-12-04 · T0接纳T5两阶段UI静态8项原React消费核对，登记真实Chrome/WebKit本地隔离可见性QA窗口。** 仅回环Vite和工作区外临时缓存/截图，不发布生产、不修改科学或开发源码；所有真实浏览器项目须明确证据。T0证据`evals/AQUA_T0_ACCEPT_T5_STATIC_REGISTER_ISOLATED_WEBKIT_20261204.json`。


**2026-12-04 · T5只读检查两阶段缺尺寸提示实际React消费链8/8通过。** 无活跃本地预览服务，已装WebKit但浏览器未运行实页，T2修复还未进入Preview；T0下一仅登记隔离预览及Chrome/WebKit实页验收，Production不动。证据`evals/AQUA_T5_TWO_STAGE_SPACE_ACTIONABLE_UI_SAFARI_READONLY_QA_20261204.json`。


**2026-12-04 · T0正式接纳T2两阶段缺鱼缸长宽高分类修复（42调用/19提示/0误放行、TS+Domain/TankPASS）。** 独立T5只读检查真实页面与Safari可用性，Production/Reviewer继续隔离。证据`evals/AQUA_T0_ACCEPT_T2_SPACE_FIX_REGISTER_T5_UI_SAFARI_20261204.json`。


**2026-12-04 · T2两阶段tank_volume_missing缺尺寸误归系统证据已修复并取得42项本地引擎PASS。** 19个缺尺寸用户提示恢复、0入缸许可越权，温度冲突红灯继续优先，真实PairRule与Identity缺口保留；tsc、Domain、Tank、家庭pH回归PASS。T0下一接纳并给T5 Safari真实页面检查，不改科学/云数据。证据`evals/AQUA_T2_TWO_STAGE_MISSING_TANK_SPACE_CLASSIFICATION_FIX_QA_20261204.json`。


**2026-12-04 · T0接纳T2六重点+绿灯对照28次真实两阶段QA，分派T2精确缺尺寸用户提示修复。** 7个原`tank_volume_missing`被错误列系统待证据，安全拒绝入缸28/28正常；独立源码窗口只映射用户可填space，不触及科学或云数据库。证据`evals/AQUA_T0_ACCEPT_T2_REGISTER_TWO_STAGE_SPACE_INPUT_FIX_20261204.json`。


**2026-12-04 · T2真实28调用安全PASS且发现唯一用户可修复空间字段误分类。** Domain返回缺体积资料不足正确；两阶段服务未认`tank_volume_missing`造成`pendingSystemEvidence`误导，T0下一精确登记T2修复；正式云数据0写，T1 5源待Original Reviewer。证据`evals/AQUA_T2_FOCUS60_SIX_HOME_TWO_STAGE_TANK_GATE_QA_20261204.json`。


**2026-12-04 · T0接纳T1 Cohort B四种鱼真实GBIF exact ID和五个原Reviewed数值来源候选；切换唯一T2六组家庭混养实际缸与入缸门禁QA。** Local 7字段审核不等于生产已批准，Auth0/FieldAuthority0保持Production HOLD；T2只测不改科学，不虚构绿灯。见`evals/AQUA_T0_ACCEPT_T1_GBIF_REGISTER_T2_HOME_TWO_STAGE_20261204.json`。


**2026-12-04 · T1第二批四鱼GBIF真实精确物种身份4/4 PASS、五原Reviewed数值来源完整还原。** 原Resolver和负例测试通过，四GBIF ID/五SourceKey/七字段构成原Reviewer候选，未改科学数据或Production；原行为Reviewed不冒充数值证据，交易品系继续fail-closed。T0下一安排T2真实两鱼三鱼两阶段风险回归，原T1云来源/身份批准待独立Owner窗口。证据`evals/AQUA_T1_COHORT_B_4FISH_5SOURCE_GBIF_REVIEWER_CANDIDATE_20261204.json`。


**2026-12-04 · T0接纳T1第二批4鱼7字段真实库来源/Identity缺口，登记唯一T1现有GBIF/Reviewer候选。** 4鱼学名正确、7已本地审核，5个精确数值源键及4直接身份批准缺失；新任务只整理旧证据/真实匹配并标记未核，不生产写、不放宽混养。证据`evals/AQUA_T0_ACCEPT_T1_COHORT_B_REGISTER_SOURCE_IDENTITY_REVIEWER_20261204.json`。


**2026-12-04 · T1第二批4鱼7已本地Reviewed字段真实Supabase差分完成。** 4/4学名和已发布身份精确匹配、7/7本地数值Reviewed，但5个原精确EvidenceSourceKey均缺、4种鱼缺原直接审核身份；有2条行为Source已Review但不能升格为数值审批。转T0安排原Reviewer最小来源+GBIF身份桥，生产后台管理员仍0不可发布。证据`evals/AQUA_T1_COHORT_B_4FISH_7FIELD_SOURCE_IDENTITY_READONLY_20261204.json`。


**2026-12-04 · T0接纳T6生产Schema只读核验，独立登记T1第二批4鱼7字段Identity/Source缺口。** 真实库仍有527条发布快照（486物种中英快照、41文章），原Auth用户、角色、管理员均为0，正式发布HOLD。T1仅在原Reviewer候选层核对已有身份和来源证据，不新增审批系统、不绕过账号授权。证据`evals/AQUA_T0_ACCEPT_T6_REAL_SCHEMA_REGISTER_T1_COHORT_B_20261204.json`。

**2026-12-04 · T6真实Aqua Supabase只读Schema核验发现发布Actor源头P0。** 527实际快照/486双语/版本一致、81迁移及49后续已应用、核心Schema和RPC ACL核实；正式`auth.users/user_roles/admin`全部0，`AdminLogin`只登录既有用户。SQL本地候选不等于生产发布，转T0安排官方、安全的管理员创建/验证路径，禁账号伪造或提权。证据`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_REAL_SUPABASE_SCHEMA_READONLY_QA_20261204.json`。


**2026-12-04 · T0正式接纳T6 forward-only内容审计本地SQL/PG17候选，登记真实Supabase只读Schema核对。** 527模拟历史快照重复回填、admin/RLS/CAS/归档通过；生产结构和49后续迁移尚未全面实测，下一T6精确单QA只读，数据库/Reviewer/客户端仍不写。证据`evals/AQUA_T0_ACCEPT_T6_FORWARD_AUDIT_SQL_REGISTER_REAL_SCHEMA_20261204.json`。


**2026-12-04 · T6隔离PG17向前审计迁移SQL补丁PASS，正式DB未写。** 新精确Migration保留旧202609 SQL且加入baseline唯一索引+冲突忽略和NULL/非admin actor校验；527模拟快照三次执行保持baseline527，service_role/RLS/双语/CAS/归档回滚PASS，临时PG删除。后续49迁移及真实ProductionSchema未全复验，转T0接纳及真实库只读差分。证据`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_ONLY_SQL_PG17_QA_20261204.json`。


**2026-12-04 · T0接受T6准确Migration Owner PASS并登记单一SQL+PG17验收窗口。** 精确授予T6`supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql`及独立QA，只在本地解决旧审计重复基线和NULL审核员问题；原9月SQL、Production、Field Authority及双语正式快照不动。见`evals/AQUA_T0_ACCEPT_T6_OWNER_REGISTER_FORWARD_SQL_PG17_20261204.json`。


**2026-12-04 · T6单文件Forward审计Migration Owner映射PASS。** 两治理脚本精准接纳`20261204143000_content_publication_audit_forward_reconciliation.sql`仅T6可写，六角色/历史旧SQL及邻近名字拒绝，完整Authority测试PASS。此轮无新SQL、云或Production写，转T0登记精准源码任务。证据`evals/AQUA_T6_CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_QA_20261204.json`。


**2026-12-04 · T0接纳T6隔离PG17审计迁移诊断：527模拟基线、RLS/权限/CAS PASS，但原SQL重放基线527→1053且NULL审核员未拒绝。** T6目标新SQL的Owner目前UNASSIGNED，唯一下一任务`T6-CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_01`先限定两守卫脚本+QA精确配置，尚未授权任何Migration或Production写。见`evals/AQUA_T0_ACCEPT_T6_AUDIT_PG17_REGISTER_FORWARD_ONLY_FIX_20261204.json`。


**2026-12-04 · T0接纳T6本机真实PG17原Field Authority RPC 正反5/7通过与最新真Supabase缺`content_publication_events`和`publish_content_snapshot_audited`（9月审计迁移未应用，49更晚版本已在正式库）。** 下一唯一T6`T6-FOCUS60_CONTENT_AUDIT_FORWARD_MIGRATION_RECONCILIATION_01`仅隔离验原历史审计流程可前向兼容，不擅自Production写/跳过原Reviewer。证据`evals/AQUA_T0_ACCEPT_T6_REAL_AUDIT_MIGRATION_GAP_REGISTER_FORWARD_RECONCILIATION_20261204.json`。

**2026-12-04 · T0接纳T6原Production Field Authority函数在本机真正PG17成功执行五鱼七字段正反回归（5身份、7字段、7来源链接；旧双语快照不变，PG环境LC_ALL修正并清理），登记唯一T6`T6-FOCUS60_COHORT_A_REVIEWER_AND_FOUR_SNAPSHOT_PRODUCTION_PREFLIGHT_01`验正式Reviewer、一次性生产范围和旧发布双语快照CAS，禁无审批Production变更。** 证据`evals/AQUA_T0_ACCEPT_T6_ORIGINAL_RPC_PG17_REGISTER_PRODUCTION_GATES_20261204.json`。

**2026-12-04 · T0接纳T1五鱼七字段原Reviewer/GBIF/已审来源RPC精确候选，登记T6`T6-FOCUS60_COHORT_A_ORIGINAL_RPC_ISOLATED_PG17_INTEGRATION_01`新建并清理一次性PG17真RPC事务回归。** 重点核字段审核与4个旧双语发布值不会自动同步，禁Production写。证据`evals/AQUA_T0_ACCEPT_T1_RPC_CANDIDATE_REGISTER_ISOLATED_PG17_20261204.json`。

**2026-12-04 · T0接纳T1第一批5鱼7字段精确原审核及5已审身份/字段来源，GBIF 5/5严格验证、云端UUID和本地确定性映射一致；登记T1`T1-FOCUS60_COHORT_A_5FISH_7FIELD_EXISTING_RPC_DRYRUN_01`只生成原RPC未执行候选，4旧版数值差异列为上线读回要点。** 证据`evals/AQUA_T0_ACCEPT_T1_COHORT_A_GBIF_REGISTER_RPC_DRYRUN_20261204.json`。

**2026-12-04 · T0接纳T1 14/14本地数值与真DB0正式FieldReview、5/9直接Identity及9/9发布身份差分；最新真实证据表明原10来源键5在Aqua DB已审、5缺失。** 唯一T1`T1-FOCUS60_REVIEWED14_SOURCE_IDENTITY_EXACT_RECEIPT_READ_01`精确追溯原审核来源和身份桥，禁重复审批与云写。证据`evals/AQUA_T0_ACCEPT_T1_REAL_14_FIELD_SOURCE_IDENTITY_NEXT_20261204.json`。

**2026-12-04 · T0接纳T6真实Aqua Supabase 137 Reviewed Profiles/21 PairRules/1 StageRisk符合后目标安全发布代际，真实DB FieldReviews=0，本地已有14已审核事实；登记T1`T1-FOCUS60_LOCAL14_REAL_DB_FIELD_AUTHORITY_GAP_01`最小差分，不做Production变更。** 证据`evals/AQUA_T0_ACCEPT_T6_REAL_DB_REGISTER_T1_14_FIELD_GAP_20261204.json`。

**2026-12-04 · T0接纳T6隔离Express实际HTTP 200/200/409（空数据库触发预期代际门禁）及端口清理，分配唯一T6`T6-FOCUS60_REAL_SUPABASE_REVIEWED_AUTHORITY_READONLY_01`真实Supabase仅限Aqua项目已审字段覆盖的只读查询。** 证据`evals/AQUA_T0_ACCEPT_T6_ISOLATED_HTTP_REGISTER_SUPABASE_REAL_READONLY_20261204.json`。

**2026-12-04 · T0接纳T6前端Vite-only造成API 8787 ECONNREFUSED的真实First Divergence，登记唯一T6`T6-FOCUS60_ISOLATED_LOCAL_BOOTSTRAP_API_HTTP_READBACK_01`受控隔离本地HTTP两路由验收，禁止密钥和外网。** 证据`evals/AQUA_T0_ACCEPT_T6_LOCAL_API_REGISTER_T6_ISOLATED_BOOTSTRAP_20261204.json`。

**2026-12-04 · T0接纳T5当前T2源码WebKit四场和三鱼移除重算PASS、浏览器临时服务清理；登记T6`T6-FOCUS60_LOCAL_BOOTSTRAP_API_FIRST_DIVERGENCE_READ_01`只读定位本地API bootstrap ECONNREFUSED，不把fallback当真Supabase。** 证据`evals/AQUA_T0_ACCEPT_T5_POST_T2_REGISTER_LOCAL_API_FIRST_DIVERGENCE_20261204.json`。

**2026-12-04 · T0接纳T6 T2 Profile客户端源码新依赖及App 508模块真实内存编译，分配唯一T5`T5-FOCUS60_POST_T2_PROFILE_CONSUMER_REAL_WEBKIT_01`进行真实WebKit二鱼三鱼/移除重算。** 其它原始来源ID仍存在，不以ID当法律发布阻断，Production/Preview未改。证据`evals/AQUA_T0_ACCEPT_T6_FULL_CLIENT_IMPORT_REGISTER_T5_REAL_WEBKIT_20261204.json`。

**2026-12-04 · T0接纳T2已审Profile读取第一段源码拆分及6例GH风险验收，分配唯一T6`T6-FOCUS60_POST_T2_SANITIZED_PROFILE_FULL_CLIENT_IMPORT_AUDIT_01`原客户端打包内容只读核验。** 尚不宣称全部知识来源模块已移除或具商用再使用权。证据`evals/AQUA_T0_ACCEPT_T2_PROFILE_CONSUMER_REGISTER_T6_BUNDLE_AUDIT_20261204.json`。

**2026-12-04 · T0接纳T1 170 Reviewed Profile/433 Citation/130 byId三份原审核精确投影，登记唯一T2消费者最小源码改造`T2-FOCUS60_ORIGINAL_REVIEWED_PROFILE_CLIENT_CONSUMER_REPLACE_01`及真实Domain回归。** 不赋予商用授权。证据`evals/AQUA_T0_ACCEPT_T1_THREE_PROJECTIONS_REGISTER_T2_CONSUMER_20261204.json`。

**2026-12-04 · T0接纳170 Profile+433引文最小精简投影，识别byId130与byFish170科学授权差异，唯一T1`T1-FOCUS60_REVIEWED_PROFILE_BYID_ENTITLEMENT_SNAPSHOT_01`补原审核byId ID白名单，避免扩大授权。** 证据`evals/AQUA_T0_ACCEPT_T1_CITATIONS_REGISTER_BYID_ELIGIBILITY_20261204.json`。

**2026-12-04 · T0接纳T1 170/170 Reviewed Profile及33继承真实快照，登记T1精确433引用最小元数据校对，避免9缺64异直接替换引发来源丢失。** 证据`evals/AQUA_T0_ACCEPT_T1_170_PROFILE_REGISTER_CITATION_METADATA_20261204.json`。

**2026-12-04 · T0纠正T1生成的原Reviewer Profile快照路径为既有catalog前缀Owner归属，未改Guard和业务规则。** 证据`evals/AQUA_T0_T1_COMPAT_PROFILE_SAFE_CATALOG_PATH_CORRECTION_20261204.json`。

**2026-12-04 · T0接纳T2已审Domain保留/原始导入First Divergence与六例测试，原170真实Reviewed Profiles需可追溯精简快照而非删除以伪装隐私净化。** 唯一任务T1`T1-FOCUS60_ORIGINAL_REVIEWED_COMPATIBILITY_PROFILE_PUBLIC_PROJECTION_01`建立原Reviewer Profile无正文/URL数据投影与SHA证据，非商业发布授权。证据`evals/AQUA_T0_ACCEPT_T2_SOURCE_GRAPH_REGISTER_T2_MINIMAL_SANITIZED_BOUNDARY_20261204.json`。

**2026-12-04 · T0接纳T6内存编译2/2和10来源ID/15内部源模块打包链证据，正式将第三方资料的内容发布权利与代码构建许可拆开。** 登记唯一T2`T2-FOCUS60_CLIENT_RAW_SOURCE_IMPORT_BOUNDARY_READ_01`只读科学规则兼容下的原始资料前端导入隔离方案，尚不改源码。证据`evals/AQUA_T0_ACCEPT_T6_IMPORT_LEAK_REGISTER_T2_CLIENT_BOUNDARY_20261204.json`。

**2026-12-04 · T0接纳T1已审14字段对应10第三方来源权利定点差分，保留资料商业再使用风险但解除无关代码/本地隔离编译全局阻断。** 唯一T6`T6-FOCUS60_CODEONLY_IN_MEMORY_BUILD_WITH_SOURCE_RIGHTS_SEPARATED_01`进行不落盘编译与受限源渗漏核验，不能部署。证据`evals/AQUA_T0_ACCEPT_T1_RIGHTS_SPLIT_REGISTER_T6_CODEONLY_BUNDLE_20261204.json`。

**2026-12-04 · T0接纳T6权利门禁定点分类，明确科学已审≠商业授权，源码/本地模拟资料测试可独立推进，真正的第三方资料再利用仍逐源核。** 登记唯一T1`T1-FOCUS60_APPROVED14_SOURCE_RIGHTS_USAGE_SPLIT_01`仅14字段10来源现有权限/替代差分，无新审批。证据`evals/AQUA_T0_ACCEPT_T6_RIGHTS_SCOPE_REGISTER_T1_14_RIGHTS_DIFFERENCE_20261204.json`。

**2026-12-04 · T0接纳T2安全文案当前SHA与T5真实WebKit手机桌面3/3、三鱼移除重算PASS，登记唯一T6`T6-FOCUS60_APPROVED14_FINAL_GUIDANCE_PREVIEW_CANDIDATE_GATE_01`最新14字段+安全提示Preview候选准入只读审计。** 版权/SSO/正式API门禁仍独立。证据`evals/AQUA_T0_ACCEPT_T5_REAL_WEBKIT_REGISTER_T6_CANDIDATE_GATE_20261204.json`。

**2026-12-04 · T0接纳T2最终species_only文案一致性单源码与6/6 Domain真实测试，登记T5`T5-FOCUS60_SPECIES_ONLY_GUIDANCE_REAL_WEBKIT_01`本地真实WebKit验收窗口。** 未触云或科学数据修改。证据`evals/AQUA_T0_ACCEPT_T2_GUIDANCE_REGISTER_T5_WEBKIT_20261204.json`。

**2026-12-04 · T0接纳T2原Domain真实六例以及虎皮＋斑马First Divergence并登记单一T2最小物种初筛建议文案一致性修复。** 科学阈值、Reviewer、鱼缸权限不变。证据`evals/AQUA_T0_ACCEPT_T2_FIRST_DIVERGENCE_REGISTER_FINAL_GUIDANCE_FIX_20261204.json`。

**2026-12-04 · T0接纳T1九鱼14已审公开字段与原Reviewer一致且10科学源ID可追溯，但商业许可仍HOLD；登记唯一T2`T2-FOCUS60_APPROVED14_GH_DOMAIN_SOURCE_CONTRACT_PARITY_01`只读真实Domain安全和旧新版源合同验收。** 证据`evals/AQUA_T0_ACCEPT_T1_APPROVED14_REGISTER_T2_DOMAIN_CONTRACT_QA_20261204.json`。

**2026-12-04 · T0接纳T6干净源合同19条SHA/Owner判定并登记唯一T1`T1-FOCUS60_APPROVED14_PUBLIC_PROJECTION_SOURCE_PARITY_01`核9鱼14原已审字段公开投影与来源/许可。** 7当前候选、11跨Owner/1 storage、21其他App默认旧，零发布权限。证据`evals/AQUA_T0_ACCEPT_T6_CLEAN_SOURCE_REGISTER_T1_PROJECTION_QA_20261204.json`。

**2026-12-04 · T0接纳T6静态520源码中的40条已核SHA Owner候选分层：8物种概览、11计算器附加、21其他App；设置唯一T6`T6-FOCUS60_APPROVED14_CLEAN_OVERLAY_SOURCE_CONTRACT_01`做干净旧基线＋已审14字段必要依赖精确源合同，只读，不构建/部署。** 证据`evals/AQUA_T0_ACCEPT_19_SCOPE_OWNER_TRIAGE_REGISTER_CLEAN_PREVIEW_QA_20261204.json`。

**2026-12-04 · T0接纳T6已封存520源码静态闭环和40条当前/旧Exact32 SHA差分（9旧SHA+31外部修改），图片81项0准发，发布HOLD。** 登记单一T6`T6-FOCUS60_APPROVED14_SOURCE_OWNER_MINIMUM_OVERLAY_TRIAGE_01`仅SHA与Owner候选范围分类，不构建、不部署。证据`evals/AQUA_T0_ACCEPT_40_PATH_DEPENDENCY_HOLD_REGISTER_SOURCE_CLASSIFICATION_20261204.json`。

**2026-12-04 · T0接纳T6受保护Vercel Preview最新Ready旧32源包与当前14处已审字段源码不一致的精确证据，登记T6`T6-FOCUS60_APPROVED14_PREVIEW_CANDIDATE_DEPENDENCY_CLOSURE_01`为唯一只读发布候选依赖闭环。** 仍不得发布。证据`evals/AQUA_T0_ACCEPT_PREVIEW_SOURCE_DIFF_REGISTER_NEW_CANDIDATE_CLOSURE_20261204.json`。

**2026-12-04 · T0接纳T6真实Vercel项目/受保护Preview版本核验，明确最新READY预览源包P0-2 exact32 v2且缺Git SHA，不能证明12月3日14字段修复上线，登记只读T6`T6-FOCUS60_PREVIEW_SOURCE_CONVERGENCE_READINESS_01`受控发布源码范围差分。** 不作云端更改。证据`evals/AQUA_T0_ACCEPT_VERCEL_PREVIEW_VERSION_AND_REGISTER_SOURCE_CONVERGENCE_20261204.json`。

**2026-12-04 · T0接纳T6原API内存隔离9/14 reviewed FieldAuthorities HTTP正向映射和两权限负例（3/3），登记唯一T6正式Vercel/SSO/数据库只读来源核验QA。** 不新建项目、不得云发布或碰Production。证据`evals/AQUA_T0_ACCEPT_ISOLATED_14_REGISTER_PROTECTED_PREVIEW_READ_ONLY_20261204.json`。

**2026-12-04 · T0接纳T6原Bootstrap隔离Express HTTP四案4/4真实PASS，登记唯一T6`T6-FOCUS60_APPROVED_14_API_FIELD_AUTHORITY_ISOLATED_QA_01`九鱼14项已审字段后端序列化与负例隔离QA。** 不加载凭据、不触真实数据库、生产/Preview均未更改。证据`evals/AQUA_T0_ACCEPT_ISOLATED_HTTP_REGISTER_FIELD_AUTHORITY_API_QA_20261204.json`。

**2026-12-04 · T0接纳T6真实本地API 8787连接失败证据，登记唯一T6 `T6-FOCUS60_ISOLATED_BOOTSTRAP_REAL_ROUTER_HTTP_QA_01` 内存原Express Router安全隔离HTTP测试，单QA，不加载真实.env/连接生产。** 原审核权限、14处前端真实WebKit PASS、科学阈值均不变。证据 `evals/AQUA_T0_ACCEPT_API_PORT_DIAG_REGISTER_ISOLATED_HTTP_ROUTE_QA_20261204.json`。

**2026-12-03 · T0接纳T5当前源码WebKit9种鱼14个已审核概览字段网页数据与标签全PASS，登记独立T6`T6-FOCUS60_API_BOOTSTRAP_FIRST_DIVERGENCE_READ_01`仅本地API bootstrap入口First Divergence只读证据。** 继续保护科学Source/Field Authority及生产数据库；SSO Preview/设备Safari仍未执行。证据`evals/AQUA_T0_ACCEPT_T5_14_WEBKIT_REGISTER_T6_API_BOOTSTRAP_DIAG_20261203.json`。

**2026-12-03 · T0接纳T6当前源码WebKit移动／桌面3场旧GH冲突真实用户验收，登记T5`T5-FOCUS60_APPROVED_CATALOG_14_WEBKIT_FIELD_MATRIX_01` 9种鱼/14项已审字段浏览器矩阵。** 当前只允许单一QA及限定临时缓存，禁止云发布和新增科学批准。证据`evals/AQUA_T0_ACCEPT_T6_WEBKIT_REGISTER_T5_14_WEB_FIELD_QA_20261203.json`。

**2026-12-03 · T0验收T5旧P0-2v2真实WebKit结果并登记T6本机当前源码唯一临时Vite/WebKit QA。** 旧版存在已审GH硬冲突红灯及单鱼空间口径不同，旧Preview不能替代最新源码；任务精确QA和临时可清缓存，不得云/生产或科学资料写入。证据`evals/AQUA_T0_ACCEPT_T5_WEBKIT_REGISTER_T6_CURRENT_BUILD_READINESS_20261203.json`。

**2026-12-03 · T0接纳T1四家养鱼GH/pH候选许可核对HOLD，原Field Authority无新增批准，登记T5`T5-FOCUS60_APPROVED_CATALOG_OVERVIEW_REAL_WEBKIT_READ_QA_01`仅用户真实WebKit/浏览器已批准字段14项展示验收QA。** 未授权来源不批量引入、未审数值不进混养，真实网页与CLI区分。证据`evals/AQUA_T0_ACCEPT_HOME_HUSBANDRY_SOURCE_HOLD_REGISTER_T5_WEB_REAL_QA_20261203.json`。

**2026-12-03 · T0接纳T1 FishBase species/stocks四物种原始身份Join QA，双SHA及真实字段PASS，注册T1`T1-FOCUS60_HOME_HUSBANDRY_GH_PH_SOURCE_AND_RIGHTS_QA_01`家庭养护来源与许可单QA。** 不再重复野外书目；仅为现有Reviewer形成来源资格候选，无自动批准/域规则变更。证据`evals/AQUA_T0_ACCEPT_SPECIES_STOCKS_REGISTER_HOME_HUSBANDRY_SOURCE_QA_20261203.json`。

**2026-12-03 · T0接纳T1原Reviewer标量GH/pH最小源码修复（TS/源预检PASS、两旧负回执不变），登记唯一T1`T1-FOCUS60_FISHBASE_SPECIES_STOCKS_EXACT_JOIN_QA_01`仅新增跨表身份证据QA。** 原FishBase非商业species/stocks双Parquet SHA和4种SpecCode真实读回；无新Reviewer模型调用和科学授权。证据`evals/AQUA_T0_ACCEPT_T1_SCALAR_REVIEWER_REGISTER_FISHBASE_JOIN_20261203.json`。

**2026-12-03 · T0接纳T6原Reviewer两份源码精确T1 Owner映射与全量负例，Seal/Preflight PASS，登记唯一T1`T1-FOCUS60_ORIGINAL_REVIEWER_SCALAR_SOURCE_PROMPT_FIX_01`最小标量GH/pH Reviewer源身份与问题语义修复。** 不重试已有两sourceSupport insufficient请求、不修改授权或科学阈值。证据`evals/AQUA_T0_ACCEPT_T6_MAP_REGISTER_T1_SCALAR_PROMPT_FIX_20261203.json`。

**2026-12-03 · T0接纳原Reviewer两项真实insufficient并登记T6`T6-FOCUS60_ORIGINAL_REVIEWER_SCALAR_EXACT_OWNER_MAP_01`。** 已证GH资料段无Latin名、原prompt未传学名、通用关系提示词语义不符；T6先对原两个Reviewer源码做精确T1 Owner映射和负例，不放开其它scripts、不修改科学与模型历史回执。证据`evals/AQUA_T0_REGISTER_T6_FOCUS60_ORIGINAL_REVIEWER_SCALAR_OWNER_MAP_20261203.json`。

**2026-12-03 · T0接纳T1原Reviewer两个真实本地源审核`insufficient`负结果，登记T1仅一份GH源上下文与字段语义First Divergence只读QA。** 模型调用2、无收费无重试、新批准0；红眼学名未在原始passage自证、血心下限缺失，须源和契约改进后另行审批，不能假绿或变更科学权限。证据`evals/AQUA_T0_ACCEPT_LOCAL_REVIEWER_2_INSUFFICIENT_REGISTER_GH_FIRST_DIVERGENCE_20261203.json`。

**2026-12-03 · T0接纳T1 FishBase私有非商业Parquet原档与2/2原Reviewer verify-only PASS，注册唯一T1本机qwen3.5:9b限两项原Reviewer一次性调度和精确ledger/两回执。** 不更改Field Authority或Domain、付费模型禁止、失败禁止盲目重试；下一步T1真实来源独立审核。证据`evals/AQUA_T0_ACCEPT_T1_SOURCE_2_AND_REGISTER_LOCAL_REVIEWER_20261203.json`。

**2026-12-03 · T0接纳T1真实FishBase v24.07四物种stock原始字段/SHA证据，登记单一T1安全非商业原档`T1-FOCUS60_FISHBASE_STOCKS_RECOVERY_ORIGINAL_REVIEWER_VERIFY_01`。** 仅原Reviewer允许的Aqua-Recovery精确源位置加既有2 JSON和1 QA，严格不调用付费或生成科学批准；原始Source Cooperative快照SHA/归档/独立readback需PASS。证据`evals/AQUA_T0_ACCEPT_T1_STOCKS_SOURCE_REGISTER_EXACT_RECOVERY_20261203.json`。

**2026-12-03 · T0已验收T6 GH/pH四文件精确Owner映射，文档测试4正/24跨角色/7邻近/2混合PASS，Seal/Preflight PASS，转唯一T1来源合法接入任务 `T1-FOCUS60_GH_PH_VERIFIABLE_SOURCE_INTAKE_01`。** 须新T1 scope PASS；科学审批、来源版权、原Reviewer与发布未获自动授权。证据`evals/AQUA_T0_ACCEPT_T6_OWNER_MAP_HAND_BACK_T1_20261203.json`。

**2026-12-03 · T0确认T1四个`evaluation/product/`精确文件被原Owner门禁拒绝，登记唯一T6`T6-FOCUS60_GH_PH_EXACT_SOURCE_OWNER_MAP_01`。** 不设目录通配、不变更科学审核或外站许可，只允许原Owner脚本、原文档测试与专用QA。T6结束后另由T0给T1新基线和受控窗口。证据`evals/AQUA_T0_REGISTER_T6_FOCUS60_SOURCE_EXACT_OWNER_MAP_20261203.json`。

**2026-12-03 · T0正式接纳T1四字段来源资格HOLD（原Reviewer真实输入目标0/4；1条就绪是别的物种），不冒称独立科学批准。** 下一T1 `T1-FOCUS60_GH_PH_VERIFIABLE_SOURCE_INTAKE_01`精确5文件受控补原始来源与合法批次证据；未经证实使用权不归档受版权HTML、不复制表格、不调用收费模型或更新Field Authority。证据`evals/AQUA_T0_ACCEPT_T1_SOURCE_HOLD_REGISTER_SOURCE_INTAKE_20261203.json`。

**2026-12-03 · T0核验接纳T2已批准Catalog字段混养概览14/14本地修复、6/6原Domain回归、TypeScript PASS并完成SHA读回。** 仅LOCAL_TEST_PASS，未作真实网页Safari/Preview，8处旧已审范围冲突和虎皮黄灯误导文案待独立任务。下一唯一T1 `T1-FOCUS60_GH_PH_ORIGINAL_REVIEWER_SOURCE_CHECK_01`只新增一份四字段原Reviewer源资格QA，不假做科学批准，证据`evals/AQUA_T0_ACCEPT_T2_OVERVIEW_FIX_REGISTER_T1_GH_PH_REVIEW_20261203.json`。

**2026-12-03 · T0独立复跑并接纳T2 approved-only六组真实领域QA（6/6 caution，原QA与三份代码SHA读回一致），仅认定LOCAL_DOMAIN_QA_PASS，不代表真实网页、入缸或发布验收。** 将T2旧单一QA窗口关闭，下一唯一T2 `T2-FOCUS60_APPROVED_CATALOG_OVERVIEW_14_CONSISTENCY_01`，仅修复14处已审pH/温度在概览旧值／未审差异；保留虎皮＋斑马“当前条件可加入”不当提示为后续独立风险事项，不扩大本次Domain。证据`evals/AQUA_T0_T2_SIXCASE_ACCEPT_AND_OWNER_HANDOFF_20261203.json`。

**2026-12-03 · T0接纳T1 GitHub 60鱼7字段差分与Reviewer来源准入；确认13候选缺独立源，批准0，转T2原已审数据两鱼/三鱼实际代码回归，不改规则、不批准新事实。**

**2026-12-03 · T0接纳前60鱼GitHub实差分：17/60有外部养护档案、13字段候选/8种鱼、35处差异、0新审核批准；5实际Domain案例仍黄灯；下一唯一T1复用原Reviewer审证准入，T2后续只消费正式审定字段。** 无科学、混养引擎或生产数据写入。

**2026-12-03 · T0依据用户指令把T1已审家庭鱼资料和T2真实混养提升为最高产品优先级，T3 RAG后移但保留；暂停尚未执行T3任务，登记T1唯一只读事实与页面差分验收。** 不动科学审批、混养阈值、RAG源码、生产数据库。

**2026-12-03 · 用户明确暂停云端和图片开发，T0将下一唯一任务切换为T3正式RAG首答First Divergence只读审计，并排T1家庭鱼已审事实、T2两鱼/三鱼混养网页验收。** 复用现有项目数据和Reviewer，不创建平行审批系统；用户真实可用才算完成。

**2026-12-03 · T0将产品进度标准改为真实用户完整流程，并接纳T4只读云端迁移预检源码（6/6、tsc/disclosure/scope PASS，未上线、未登录读回）。** 下一T5单页面真实入口，不得自动上传；云端跨设备与RAG正式首答仍作为未完成P0。

**2026-12-03 · T0接纳T6 Repository双文件精准Owner和负例，登记T4只读云端迁移预检最小源码窗口。** 仍保留本地数据，生产云端未改；Preview/Production HOLD，媒体许可仅上线门禁。

**2026-12-03 · T0接纳T4八项无损迁移契约，下一唯一T6双Repository精确Owner登记，不修改Repo业务源码。** T5存储位置双视口与TS/隔离build PASS；账号迁移、跨端读回、Safari待验；图片版权仅上线门禁。

**2026-12-03 · T0接纳T5最小存储位置真实UI修复并登记T4无损云端迁移契约审计。** 本机文案双端可见，真实已登录云端存储未验，源码权利Scope仍受保护，无生产数据或图片修改。

**2026-12-03 · T0接纳T4云端分流First Divergence，明确Aquarium.tsx真实T5 Owner，登记精确一个UI状态提示源码窗口。** 不改Repository模式/云数据库/科学数据，云端迁移后续专项。

**2026-12-03 · T0接纳T4真实双视口完整缸/黄灯明确确认/红灯不入缸/刷新闭环，转向云端Repository模式与迁移第一偏差只读QA。** 原素材权利待审不再影响本地P0开发，无科学、UI源码或云DB写入。

**2026-12-03 · T0正式调整优先级：图片来源调查收口归档，下一T4真实鱼缸黄灯/红灯入缸与保存闭环。** 科学审核、图片和生产库不改；只开T4证据写入窗口。

**2026-12-03 · T0接纳T6 postbuild Georgetown Geist OFL许可证附带与1178文件完整隔离build；关闭字体许可证包缺失一项。** 1095旧媒体未变，图片权利保持HOLD，下一T5可审7 Commons和本地源图批次；无Production发布。

**2026-12-03 · T0接纳T6精确postbuild映射并重新登记Geist许可证附带修复。** 之前Owner未映射BLOCK已关闭且负例通过，仅授权既有postbuild一个脚本和QA，其他素材/云端发布继续HOLD。

**2026-12-03 · T0发现真实Guard拒绝OFL postbuild源码路径，停止原任务并登记先修T6精确Owner映射。** 只改Guard及其负例测试与任务证据；不放宽整目录，暂未修改原build脚本或发版。

**2026-12-03 · T0接纳T5家庭鱼60+养护59原图路径与许可证据审计，登记T6独立Geist SIL OFL-1.1许可证包修复。** 53本地图/7 Commons，120衍生图、118养护WebP逐源图路径可追溯，实际著作权审核均未自动批准；当前T6唯一精确脚本和QA，不发布。

**2026-12-03 · T0将T6公共素材源文件SHA审计正式接纳，登记T5重点60家庭鱼素材来源/授权及安全占位方案。** 1095媒体文件全部校验，图片权利仍待独立核验；Geist 3字库有OFL源证但缺发布许可声明；Preview HOLD/Production BLOCKED；无源码、图片或Production变更。

**2026-12-03 · T0接纳T6真实完整构建、前后端可选管理接口隔离和Chrome六组验收，并把下一独占任务定为公开素材授权及排除差分。** 1177文件/1090 WebP、81养护图全部未批准且未出包；SSO仅配置核验，Preview HOLD、Production BLOCKED。

**2026-12-03 · T0汇总T1/T2/T5已审核页面与T4鱼缸真实本地操作验收，登记唯一T6发布资格差分。** 当前无新增科学审批、原混养四档不改，已记录鱼与计划新增按不同权限；T4本地存储和水质完整读回，云端/Safari/真实黄灯Modal另验；T6只读审最终source+rights+SSO，未经批准不发版。

**2026-12-03 · T0接纳T4鱼缸离线存储与已审核规则防护QA，登记水质及真实黄灯确认测试。** 本地建缸尺寸/既有sp_0431保存刷新PASS，计划新增黄需确认红阻断由实际引擎测试；下轮T4仅一证据文件。无生产/源码科学改动。

**2026-12-03 · T0关闭图鉴精确身份错误并交接T4真实鱼缸链。** T6差异原因是红绿灯与长鳍误选，T5精确物种ID搜索Chrome双视口4/4、手动品系切换、两/三鱼混养PASS；登记T4唯一只读闭环测试、按First Divergence列出保存/刷新及审核条件阻断，禁止Domain/科学修改或发版。

**2026-12-03 · T0接纳T6身份First Divergence并登记T5精确组内搜索修复。** 已审数据版本冲突实际为sp_0155与sp_0431对比不同物种，不调整审核字段。下一T5`T5-EXACT_GROUP_VARIANT_SEARCH_01`仅在`Encyclopedia.tsx`精确名称/学名优先匹配，并在真实浏览器校验ID，保留Domain独立。

**2026-12-03 · T0集成T5两个物种详情路径的真实验收成果。** T5先修uchg受保护详情并restore，后按新独立T0窗口修实际图鉴selectedGroup弹窗，图鉴卡片和弹窗都只认原已审温度/pH/水体，不宣称未经证实的加热或默认量；Chrome390/1440四图鉴、两/三鱼回归+TS/disclosure/full build均PASS。本地Browser和Node审核数值仍不一致，登记唯一T6只读版本第一差异QA，Preview/Production HOLD。

**2026-12-03 · T0验收已审核源SpeciesDetailDialog修复并发现第二个真实图鉴P0**：原OS uchg完全恢复，TS/disclosure/full build/Chrome 390/1440两三鱼均PASS；旧`Encyclopedia.tsx`自有详情仍使用原始温度pH和硬编码默认。T5下一唯一`T5-ENCYCLOPEDIA_LIVE_ATLAS_REVIEWED_FIT_01`限该页+QA，不改科学/Domain，实际Chrome搜索入口需作为验收第一优先。

**2026-12-03 · T0 T5受保护物种详情精确写入窗口**：只读QA发现局部原值水质假绿(60种有7温度/9pH未审)、缺范围0–99假匹配、加热/容量文案与披露规范FAIL；登记唯一T5`T5-SPECIES_DETAIL_REVIEWED_FIT_UCHG_CONTROLLED_FIX_01`源+证据，原SHA锁定、仓库外备份、仅单文件临时nouchg/re-uchg，禁止绕过Authority或科学审核。

**2026-12-03 · T0接纳T2/T6接口版本一致性和T5 Chrome真实页面验收**：新版客户端0次调用HEAD缺失接口，物理JS孤儿引用0，五阶段构建/1177隐私PASS；390/1440混养两鱼黄三鱼红、3对分项，管理员待审提示正确，实Chrome无JS错误。真实Safari及云端SSO、科学/图片许可和管理员角色未验。下一T5只读核对物种详情uchg与未审数值。

**2026-12-03 · T0接纳完整构建物理API路由闭包PASS，登记T5真实网页验收。** 原孤儿路由已由T2客户端安全隔离，新隔离构建1177文件检查PASS；T5唯一`T5-REAL_BROWSER_UX_AFTER_ROUTE_ALIGN_01`只写1份Chrome桌面/移动视口真实交互QA，不把仿真当Safari。

**2026-12-03 · T0接纳T2可选科研Inbox禁用请求并派工T6发布产物核验。** 真实fetch0、原95行API保持、tsc PASS；不承诺后台科研Inbox已上线。T6唯一T6-RESEARCH_INBOX_ROUTE_ALIGNED_ARTIFACT_QA_01只写两QA文件，HEAD+SHA受控隔离产物验收后才转T5网页Safari。

**2026-12-03 · T0接纳T2接口契约审计，登记可选研究Inbox客户端隔离。** 旧HEAD API缺`research-field-review`，现有新版接口依赖尚未批准的私有队列。下一唯一T2只改管理员服务一个客户端函数及一份QA，暂不发送缺失请求、保持待审提示；T6物理JS/旧后端契约验证后才进行T5 Safari。无生产/科学数据修改。

**2026-12-03 · T0三重点正式集成阶段交接**：T6完整构建PASS/1177静态文件隐私PASS/API路由闭包FAIL；T5按既有RuleCode分离黄灯三个原因8/8及tsc PASS；T2 60鱼1770组中358初筛绿（201无缺失/157待审），T1 24现成社区组合+2边缘来源复核，直接正向已批PairRule0，无新增科研批准和入缸许可。登记唯一T2`T2-ADMIN_RESEARCH_ROUTE_SOURCE_CONTRACT_QA_01`只读旧/新API契约差分；Safari、受保护物种详情、图片版权、403/200独立HOLD。证据`evals/AQUA_T0_THREE_PRIORITY_DELIVERY_AND_NEXT_API_ROUTE_QA_20261203.json`。

**2026-12-03 · T0验收T2焦点60种鱼真实筛选并派工T1现成来源审查**：1770组合中201初筛绿无缺项、157初筛绿行为待审、直接正向PairRule审过0；复用既有合格资料，不为用户想看绿灯降阈值。T1唯一`T1-FOCUS60_EXISTING_DIRECT_SOURCE_QA_01`只写一份已有24候选+两边界来源核对证据，T2随后独立消费。发布HOLD，T5真机/物种详情、T6 API源闭包与许可证仍未结束。证据`evals/AQUA_T0_T2_GREEN_ACCEPT_T1_SOURCE_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T5黄灯可读性修复，登记T2真实60家庭鱼初筛正向候选审计**：T5改动1源码8个分类场景与tsc PASS；60种1770对：初筛绿358（201完整／157行为待审），审核通过正向PairRule仍0，不能作为入缸许可。T2下一只写`evals/AQUA_T2_FOCUS60_PRELIM_GREEN_AND_PROOF_GAP_20261203.json`，T1后续复用已审核合法证据，不重新挖论文。T6 API旧版闭包和T5真机、受保护详情仍独立阻断。证据`evals/AQUA_T0_T5_ACCEPT_T2_GREEN_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T6完整隔离build与隐私扫描，同时记录前后端路由缺口并启动T5用户可读性修复。** 1177文件0已知私有命中；HEAD旧API缺前端调用的科研审核路由，发布FAIL而非PASS。T5下一唯一`T5-CAUTION_EVIDENCE_VS_RISK_UI_01`限混养结果组件+1证据，只改通用性情／待审／具体风险文案分层，保留四档与科学规则。Source详情uchg未解除，T2/T1绿灯在后续独立窗口。证据`evals/AQUA_T0_T6_BUILD_ACCEPT_T5_CAUTION_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T6可选管理员研究队列隔离QA并登记干净发布闭包验收**：T1 2篇CC BY4文章级证据已确认，但原导入行/科学仍HOLD；T6匿名无令牌401、HEAD旧空/文件缺失fail-closed PASS，真实管理员503及云端文件缺席仍NOT TESTED。下一唯一T6`T6-CLEAN_RELEASE_SOURCE_CLOSURE_ISOLATED_QA-01`仅两份隔离QA证据、不发版不改源码，家庭混养主线不再被单独一项待审研究数据无条件耦合。证据`evals/AQUA_T0_OPTIONAL_INBOX_QA_ACCEPT_SOURCE_CLOSURE_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T1两条文章CC BY 4.0证据，保留导入行/科研审核HOLD，并推进后台队列隔离**：2篇文章版权可查证，不等于2条进口行`rightsVerified`已签核；T6下一唯一`T6-OPTIONAL_ADMIN_INBOX_FAIL_CLOSED_RELEASE_QA-01`限2份内存/只读QA证据，验证可选后台503失败关闭与服务端源码闭包，不向public复制私有JSON。产品P0仍是家庭混养M1→M2，当前不解除Safari/403/200/图片授权发布门禁。证据`evals/AQUA_T0_T1_RIGHTS_ACCEPT_AND_ADMIN_INBOX_OPTIONAL_DISPATCH_20261203.json`。

**2026-12-03 · T0收敛私有队列Owner、后端读取与server-only内存bundle**：T1唯一原队列Owner生效，T2 HEAD0/当前1/缺失拒绝，T6 Node bundle 406输入且原JSON无静态打包、云函数runtime文件未证明。只下一T1`T1-PRIVATE_QUEUE_SOURCE_RIGHTS_QA-01`限1份来源权利QA证据；不批准公开发布或科学字段。证据`evals/AQUA_T0_PRIVATE_QUEUE_RUNTIME_ACCEPTANCE_AND_RIGHTS_NEXT_20261203.json`。

**2026-12-03 · T0接纳T2后端读取闭环并派工T6私有打包验证**：T2 HEAD0/本地1/缺失资源/权限静态检查结果本地PASS，不能代表云端可用。T6下一仅两份JSON证据，内存构建可用但不得复制未批准队列到public或发布；实际Vercel云打包仍须独立读回。T1权利/科学、403/200和Safari未验收。证据`evals/AQUA_T0_T2_RUNTIME_READ_ACCEPT_T6_PACKAGING_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳私有队列T1 Owner正反测试，登记T2运行时读取QA**：T6两治理脚本/13个边界负例PASS，待审来源仍不获许可。下一T2`T2-PRIVATE_REVIEW_QUEUE_SERVER_READ_QA-01`严格新建两个QA文件，实测HEAD0/当前1/缺失文件/权限差别，只读、不得修改原文件或发布。T6打包待后续独立窗口。证据`evals/AQUA_T0_PRIVATE_QUEUE_T2_RUNTIME_DISPATCH_20261203.json`。

**2026-12-03 · T0划定审核队列私有权属**：唯一`evaluation/product/compatibility-research-review-queue.v1.json`归T1来源/权利/Reviewer审核；T2仅后端只读白名单投影，T6仅私有部署技术验收。HEAD0项与本地1项版本差异正式列为发布阻断，来源许可证仍未核实。登记唯一T6`T6-PRIVATE_REVIEW_QUEUE_EXACT_OWNER_MAP-01`精确Owner映射与跨Role负例，不改原始科研记录/科学结论/线上环境。证据`evals/AQUA_T0_PRIVATE_QUEUE_OWNER_RIGHTS_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T2 28项负例本地PASS，并登记T6运行时源闭包核查**：原待审模块+队列SHA锁定，科学/权利保持未审；发现HEAD队列0条但本地队列1条，HEAD直接投影抛`RESEARCH_REVIEW_MANIFEST_UNSAFE`；发布运行时私有文件包含性未证明。下一唯一T6`T6-ADMIN_INBOX_RUNTIME_INPUT_CLOSURE_QA-01`只写两份本地QA证据，无构建、发布或数据改动。证据`evals/AQUA_T0_T2_ACCEPTANCE_RUNTIME_CLOSURE_DISPATCH_20261203.json`。

**2026-12-03 · T0接纳T6 Owner范围修复并登记`T2-ADMIN_INBOX_READONLY_SOURCE_QA-01`**：精确T2路径归属和邻近/混合拒绝PASS，`apps/api/src/compatibility-field-review-inbox.ts`与1条待审队列SHA锁定。下一唯一T2只新建1份可复现测试`scripts/test-aqua-m2-admin-review-inbox-readonly.ts`及1份证据`evals/AQUA_T2_ADMIN_INBOX_READONLY_SOURCE_QA_20261203.json`，不改科研数据、业务源码、构建或发布；原完整源码闭包仍HOLD，角色403/200、Safari、权利签核等待单独验收。证据`evals/AQUA_T0_T2_INBOX_SOURCE_QA_REGISTRATION_20261203.json`。

**2026-12-03 · T0回收T6物理dist QA并登记`T6-ADMIN_INBOX_EXACT_OWNER_MAP-01`**：真实1177静态产物私有来源和未批准Care图均0命中；原发布闭包缺`apps/api/src/compatibility-field-review-inbox.ts`(SHA `368128a23478d103…`)，只在诊断临时包增加该依赖后五阶段build/lint PASS。T0指定此文件T2 Owner，不动内容、不批准科学/来源；T6下一仅精确两个治理脚本和证据。Mac余0.338GiB，构建停止；403/200、Safari、公开素材版权待审。证据`evals/AQUA_T0_API_INBOX_OWNER_REGISTRATION_20261203.json`。

**2026-12-03 · T0 WebCodex恢复并独立接纳T6 SHA审计；登记T6物理dist与鉴权QA窗口**：HEAD `500e60f9…`、Authority `c45fc2f5e2238142…` PASS，62源码SHA证据本地验收PASS；旧37仍9失效、另25新增候选。唯一下一T6 `T6-PHYSICAL-DIST-PRIVACY-AUTH-QA-01`只允许两份本地QA证据，仓库外隔离构建、不得部署。T5 Safari及T1/T5素材许可只读排队；Preview HOLD／Production BLOCKED。证据 `evals/AQUA_T0_T6_SHA_ACCEPTANCE_AND_RELEASE_QA_DISPATCH_20261203.json`。

**2026-12-03 · T0 完成只读发布就绪差分并登记 `T6-RELEASE-CANDIDATE-EXACT-SHA-01`**：唯一T6后续写入限两份本地证据（`evals/AQUA_T6_RELEASE_CANDIDATE_EXACT_SHA_20261203.json`、`evals/release-candidates/aqua-t6-release-candidate-exact-sha-20261203.json`），旧37包9项SHA过期、另25条变动前端路径需精确收敛；素材许可为独立只读支线，Care图81项0获准。当前禁止构建、源码修改和部署，Preview HOLD、Production BLOCKED；凭 `evals/AQUA_T0_RELEASE_GATE_SPLIT_AND_T6_REGISTRATION_20261203.json` 追溯。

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


### 2026-12-02 · T0 通用 Host 源码归属核验（基础设施依赖阻断）
- **当前调查结果：** 已连接 WebCodex 1 Runner／28 已登记项目；现无维护者批准的通用 Host/Runner 可写源码项目 ID、工作区路径、HEAD 和所有权证明。运行中 Host `b73ce1e64bab…` 源码提交仅在 D030 私有 Git 历史可重建；Runner `354541eaa729…` 可对应上游 `yyjeqhc/webcodex`，但当前 GitHub 连接只读。`~p33` 是 ContentFlow D030 专用，`~p34` 亦为 D030 隔离 worktree；它们不是 T6 通用 Host 写入授权。
- **唯一未关闭的工程依赖：** 需要通过既有维护渠道获得一个*已存在*且被批准可写的通用 Host/Runner 源码 Project ID、根路径、完整 HEAD 和维护者许可；当前 46 项 Rust SHA 清单仅为条件性工程候选，实际授权文件数 **0**。未实施项目级原子租约、未执行两真实会话竞态测试，生产未部署；Aqua 原 Authority 仍走独立预检，T1–T5 继续只读。详细证据见 `evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。


## 2026-12-02 · T0 原 Authority 恢复和 T6 精确候选清单
**2026-12-02 · T0 受控恢复与 T6 精确候选清单（原 Authority PASS）**：原封存基线 89b8e00692260a29e6e8e763e63a0992e1fca145af4dcefd377c78a7180f75c6 已通过五份逐字 SHA 恢复及一份新增文件外部保全恢复；六份当前修改持久备份于 /Users/chuchu/Documents/AquaGuide-T6-LOCK-01-preserved-20261202。原 --preflight PASS，正向PairRule门禁、备选鱼入缸权限回归均PASS，未批准任何新科学事实。Host 15个原候选+31个扩展路径（46个）逐项固定 D030 源码 Git blob，仅是条件候选**不是正式写入许可**；通用 Host/Runner 源码项目归属仍未确认，D030 不能直接用于 Aqua，不实施硬互斥或上线。T6-LOCK-01 唯一写入任务、T1–T5 只读。证据 evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json。


## 2026-12-02 · T0 正式登记唯一活动写入任务 T6-LOCK-01
- 原 `BACKLOG.md` 写入槽指定 T6 / T6-LOCK-01，T1–T5 只读。Aqua HEAD `500e60f9…`、原基线 `cac3968f…` 和 T0 精确范围预检通过。
- 现有 Host Rust 源码候选 `~p33@5d61151338f6f5e3418d7264f9c760c9475a75a7` 为 D030 隔离分支，与在线 Server/Runner 构建不同；固定本地代码 allowlist，排除 D030 prewrite guard 与部署。证据 `evals/AQUA_T0_T6_LOCK01_REGISTRATION_20261202.json`。
- 仅登记，无 Host 实施、真实跨会话硬锁验收、业务源码变更、Git 推送或生产发布。

## 2026-12-02 · T0–T6跨对话职责与原Authority路径所有权保护首批接入
- 修改原AGENTS/CROSS_SESSION_START/WORK_PROTOCOL和现有Authority CLI，建立T0/T1/T2/T3/T4/T5/T6唯一业务模块归属、单写入窗口与SHA/证据交接规范；不新建仓库、流程或第二套权限数据库。
- CLI新增**可选**`--task-id`，将已知核心模块越权文件在`--check-task-scope`/`--seal`时拒绝；7正例、8负例、混合越权和真实CLI正反PASS，原Authority测试PASS。
- Host级项目writer lease/真实跨对话拒绝仍**NOT VERIFIED**。现阶段只可通过总控人工顺序执行，不可宣称硬锁已生效。原活跃混养产品P0不变，报告见`evals/AQUA_CHAT_TASK_ROLE_SCOPE_BOOTSTRAP_20261202.json`。


## 2026-12-02 · 真实本地四领域G3超时First-Divergence与混养Authority过期测试纠正
- 本地真实Ollama Qwen3.5:9b + 既有原始英文来源，启用既有 `AQUA_G3_FUSED_RANK_WRITE_CANARY=1`，疾病/水质/水草/混养 4/4 均28秒超时；与11/27基线3超时1部分答比无改善，明确保持RAG P0未验收。实测对象是本地G3实验非正式API，无ModelScope/Bailian费用、无独立审核降级。
- 只修改`test-runtime-compatibility-authority.ts`测试预期和新增双来源GH硬冲突断言，保护红绿灯GH1–2与宝莲灯GH5–12不被旧温和PairRule降级；真实静态及运行时Reviewed DB、现有正向证明及2/3鱼回归全部PASS，完整TS0。证据`evals/AQUA_RAG_G3_LOCAL_REAL_LATENCY_AND_AUTHORITY_REGRESSION_20261202.json`，仍无新增科学审批、Github/Preview/生产库变更。


## 2026-12-02 · 家庭混养 first answer 仅缺正向配对时给出有用且审慎的结果
- 金三角灯+喷火灯在已审物种和完整鱼缸条件下，原页面误用泛“物种身份或风险缺口”文案；现在仅对唯一positive_pair_direct_evidence_missing无黄红风险的情况，主卡显示“习性初筛相容 · 配对待核”，保留不能批准加入的权限声明。对真正身份、水质、行为未知继续灰，已知黄红保留。
- Chrome390/1440新鱼8+8成年用户链路和宝莲灯+熊猫鼠、迷你鹦鹉+金波子黄灯反例 PASS，React0/真实加鱼0，原正向证明/二三鱼/60种矩阵回归4组及完整TS0，报告`evals/AQUA_M2_HOME_PAIR_SOURCE_ONLY_CONCLUSION_20261202.json`。
- 无新增来源科学/商用许可审批，无模型付费请求、远端发布或正式数据库写入。Mac Data卷硬盘急降至<0.5GiB，本轮安全只读检查未定位具体原因，后续大构建暂停，不能删别的项目。


## 2026-12-02 · 关闭正向配对运行时/静态Authority不同步与计划鱼假原住生命周期拦截
- 真实In-memory审核仿真复现：合法Runtime reviewed-git正向PairRule已被Domain使用，最终proof仍向静态21条规则找，结果误报缺证；兼容性配对说明还错误附“无直接研究”。现在三处同源并保留原reviewed+citations必须条件。仅对模拟合法正向规则测试绿，不修改正式科学数据库。
- 两鱼及三鱼计划比较现在区分“待加入的另一鱼（用户明确选生命阶段）”和“真实已有鱼记录未填生命周期”；两条都是新成体不再被假原住卡住，但真实原住未知/任意一条阶段未知/其他配对未审仍fail closed。Chrome390/1440实际操作及本地模拟QA全部PASS，TypeScript0。
- 旧AquaInfo+Fishkeepers direct pair版权没有开放批准，AquariumHQ自有CC0计算不是直接观察，原收费Reviewer失败回执不重试，真实科学批准0。完整报告和源码SHA `evals/AQUA_M2_RUNTIME_APPROVED_PAIR_FIRST_DIVERGENCE_20261202.json`，无GitHub/Preview/Production发布。

## 2026-12-02 · 家养混养358组初筛绿证据分层与正向PairRule瓶颈核查
- 真跑60种重点家庭鱼1,770两鱼对，绿358(201无欠缺、157仍有`behavior_evidence_unreviewed`)、黄857、红555、灰0。修复157组用户界面把“初筛绿”误表达成真实可混养：主卡黄标、说明仍缺行为、把审核责任归Aqua，保留所有原Domain判定和实际入缸门禁。
- Chrome390/1280设真实待测群游数量8+8复核绿与黄分层、0 React错误；TypeScript根0，旧引擎/GH负例回归PASS。旧3条直接提及配对稿未通过科学/权利签核，有可能计费的Reviewer失败不盲目重发；优先金三角灯+喷火灯与白云金丝+斑马鱼审核，精灵鼠+喷火灯已有捕食脆弱性谨慎不可硬绿。
- 数据/源码SHA见`evals/AQUA_M2_FOCUS60_GREEN_EVIDENCE_FIRST_DIVERGENCE_20261202.json`，仅本地源码/正式Authority记录，未提交/发布GitHub/Vercel/Production。


## 2026-12-02 · 家庭观赏鱼 GH 专业字段真正接入原审核/混养链路
- 定位旧 CatalogFieldReviews 无 GH 的结构性问题；现仅扩展原审核 FieldAuthority/证据键和实际水质计算读写口，GH 可选不要求全目录回填。精确身份、双独立来源签核、最新未知值覆盖旧证据都保留。
- 注册两条正确学名家养 GH 待审候选，来源 AquariumHQ 自有 CC0 编辑声称、原始 HTTP429 和独立科研依据未签核，不改变真实 GH 或混养结论；模拟已签核 GH1–8 在 UI/Domain 一致，内存已恢复。
- TypeScript 全根0错、两鱼三鱼/authority、Chrome 1280/390 真实水质/保存刷新回归通过。完整证据与 SHA：evals/AQUA_M2_GH_REVIEWER_RUNTIME_CONSUMPTION_20261202.json；未提交/上线。

## 2026-12-02 · 家庭观赏鱼结构化许可来源复用与同会话真实保存刷新
- 直接从现有Aquaguide 308物种旧快照抽取7条精确TankmateChecker学名＋Wikidata身份底座；新建仅一条宝莲灯pH家庭养护差异`draft`并接到原Reviewer/SourceCandidates。版权独立审核尚缺（自有表CC BY4、原快照`rightsVerified=false`），不向正式Field Authority升级。拒绝TankmateChecker `Petitella bleheri`替代 Aqua`P. rhodostoma`，无GH可核替代时保留灰/黄事实。
- 现有浏览器二鱼/三鱼操作和草稿保存刷新PASS；旧settings-return依赖失效的预览鱼缸fixture FAIL，独立浏览器创建隔离测试缸后实际25→26℃保存→返回所选虎皮+斑马→刷新读回PASS。未发布，未写生产库，未修改已审混养判定。
- 来源、测试和阻断记录`evals/AQUA_M2_HOME_HUSBANDRY_EXACT_SOURCE_TRIAGE_20261202.json`；当前pH候选仍未审，不能将工程接入当作已批准科学事实。

## 2026-12-02 · Aqua家养混养结果页真实多风险并列及水温条件回退修复
- 定点改兼容计算器结果说明＋可读规则解释，不碰专业底层。已审pH/GH单点交集不再被群游最低数量覆盖；无鱼缸谨慎初筛同步展示未核品系身份；25℃温度阻断若双方有共同已审温区，引导用户通过现有参数编辑修改后重新判断，同时继续阻断入缸。
- Chrome 1440/390二鱼和三鱼浏览器、已有审核字段/群游展示、真实隔离鱼缸25℃红灯/编辑水温入口PASS。TypeScript0、服务authority+二三鱼引擎回归PASS；旧action-specificity硬编码顺序失败单独保留。科学证据缺口不放宽，仍不可声称四组业务验收PASS。
- 证据`evals/AQUA_M2_HOUSEHOLD_WATER_RISK_UI_REPAIR_20261202.json`；旧exact37冻结候选尚未包含当前UI修复，远端SSO Preview/Production没有变更。

## 2026-12-02 · 37文件定点发布候选及M2用户组合业务验收
- 旧32候选4个SHA已变化，且漏新版详情和摘要。采用原HEAD+32精确更新+必要5依赖的真实隔离增量验证：34首构建因无空研究观察保护模块FAIL，35构建PASS但TS有3错误（跨组件设置接口和旧测试fixture），37构建PASS/lint0。37文件只打包SHA明确的源，压缩包约413KB；未改正式主项目代码，零远端/生产数据写入。
- 37实际Chrome、晚到mock DB更新、原生Safari（首次session超时，受控复试PASS）及混养authority回归完成。更重要是四组用户指定家养混养判定仍未达到目标：pH/GH交集边缘、未审品系身份、25℃水温边缘及配对直接证据缺口。下一P0应明确家庭养护适用证据与可执行调节条件，保留科学权限，不能再靠单纯QA构建宣布混养完成。
- 证据`evals/AQUA_M2_P0_RELEASE37_SCOPE_20261202.json`与`evals/release-candidates/aqua-p0-release37-clean-head-20261202.manifest.json`；尚未形成正式Git Release SHA、未部署SSO Preview/Production。

## 2026-12-02 · Aqua正式本地SHA快照与五阶段构建跨浏览器验收
- 在原受控活动主线仅只读打包5,141项源文件/声明依赖，以文件根SHA、压缩包SHA冻结QA源，隔离.env/非商用研究样本/原dist/node_modules/未签核手绘图。首个完整TypeScript发现1个尚未打包的旧测试schema；用独立3.2KB SHA覆盖包补齐，候选v2完整TypeScript PASS 0错。
- 隔离目录最终`npm run build`五段流水线exit0，API/Web/Admin实际PASS，Species和Care SEO无Staging快照按正式契约SKIP，图片版权门禁PASS/0批准手绘图，postbuild旧图清理正常；源码快照5142项完全保持、输出1178文件SHA留证。真正Chrome与Safari 1440/390页面及后台HTTP200 PASS，临时Preview已停。
- 两份打包清单及报告`evals/AQUA_M2_FULL5_LOCAL_RELEASE_CANDIDATE_QA_20261202.json`。这是QA快照而非放行Git SHA；未经独立Release Authority，不创建新版SSO Preview远端部署/GitHub push/Production变更。下一任务精确审查发布边界及Rights再移交Preview审批。

## 2026-12-01 · 旧测试类型契约修复与全量发布TS检查清零
- 22个历史scripts的实际类型修复：旧语言特性Object.groupBy、模型回执新增字段、类型导入、真实SpeciesProfile DTO负例、现有证据质量readonly结构、RAG多轮Literal/类型收敛、混养fixture必填字段和重复属性；没有修改运行时科学引擎或新增知识结论。
- 完整TypeScript root lint由46条→24条→1条→0；唯一归档快照依赖未保存`../types`，通过`tsconfig.exclude docs/legacy-evidence/**`固定现代源码边界，原归档字节未改且scripts编译范围不减；标准clean`npm run lint`exit0。11项零网络付费的真实测试全部PASS。
- 证据`evals/AQUA_M2_LEGACY_TS_DIAGNOSTICS_REPAIR_20261201.json`；后续仍需候选SHA完整发布构建、SSO保护Preview当前源码浏览器/ Safari验收，远端GitHub/Vercel/Production写入0。

## 2026-12-01 · 已打开物种详情的6.5秒迟到审核字段同步、真实Safari、全量类型门禁证据
- 第一处偏差是详情摘要不读取runtime reviewed部分字段，第二处偏差是缺少审核revision订阅；现在仅对通过现有Registry源码/字段审核的temp/pH/tank缺口增加展示，并让详情及简明卡跟随审核版本更新，保留已有已审静态值、身份HOLD、无自动入缸。用户级`uchg`按原Mac owner流程对单文件精确编辑并重新锁回。
- Node合成审核投影PASS；真实Chrome已打开详情→延迟6.5s审核DB刷新PASS，身份held反例PASS；macOS真实Safari18.3 1440/390响应式用户页PASS；Web新源码构建PASS，QA临时产物与进程停机；4组科学负例与486/486养护回归PASS。
- 完整`npm run lint`执行到结束，历史`scripts/`错误共46项，当前修改源码无错误，但仓库发布门禁仍FAIL。Vercel旧Preview已SSO保护/READY，尚未接纳本轮源码，不声称新Preview QA完成；无GitHub/Vercel发布或生产写入。报告`evals/AQUA_M2_HOME_DETAIL_DB_LATE_REFRESH_TYPE_SAFARI_PREVIEW_20261201.json`。

## 2026-12-01 · Focus60 已审核详情被user-level uchg阻断的受控接纳与验收
- 确认文件owner同当前Mac用户chuchu、原保护为`uchg`。经原Authority精确范围PASS和源/补丁SHA固定，用Mac owner标准流程只临时解除一个文件的用户级immutable，正式WebCodex修订版本栅栏应用10个replace_exact、随即恢复`uchg`；新SHA`95bbf26b...`，没有修改其他受保护文件或原科学审核。
- 新源码重新隔离Vite build35.05秒PASS，手绘图版权发布guard PASS；新静态Preview3145真Chrome390/1440已审核与身份HOLD差异验收PASS（0 React错误），486项养护证据边界回归PASS。原3135旧Dev此时无法挂载React，不作为修复成败证据；单独验证的静态构建可信。测试完恢复系统资源并清理隔离QA产物。
- 结果`evals/AQUA_M2_FOCUS60_PROTECTED_DETAIL_FIX_ACCEPTANCE_20261201.json`；需要另做晚到DB字段详情更新、完整TS/五阶段构建、Safari及远端发布审批，不宣称Production已更新。

## 2026-12-01 · 保护详情页面实测矛盾与隔离Web构建验收
- 不触碰Mac`uchg`的`SpeciesDetailDialog.tsx`，已批准候选的SHA/context与内存补丁TSX语法0错误；现有详情展开对玛丽鱼及身份HOLD迷你鹦鹉显示原始/默认温度、pH、容量的实测不一致，Chrome1440/390两端已复现，新增脚本保留当前基线与补丁正式接纳后的通过条件。
- 隔离`vite build`在项目目录内正式PASS，图片发布保护器正确隔离无签核手绘图；本轮新建235MB QA构建目录已核实后删除，原dist/public不变；原完整lint与虚拟patch依赖TS均本机超时不作通过。WebKit与Safari未验。
- 正式证据`evals/AQUA_M2_FOCUS60_PROTECTED_SPECIES_DETAIL_BUILD_AND_UI_20261201.json`，核心详情补丁仍HOLD，未授予新科学字段、入缸权限、GitHub/Vercel/Production写入。

## 2026-12-01 · 混养 reviewed Git 即时启动、DB审核字段迟到接纳
- 精确变更`src/data/runtimeCompatibilityEvidence.ts`先用Git-reviewed基线快速返回（不拖首屏），DB字段补充脱离首屏请求的5秒Abort，并限制为12秒；fresh显式审核语义、独立来源校验及旧请求保护不变/强化。UI混养与快捷事实通过`useSyncExternalStore`感知审核版本并重算。
- Node首返48ms并6.5秒补入成功，Chrome390首返401ms/6.5秒补入且draft拒绝，旧请求不能回写覆盖；TypeScript依赖0问题、红灯两鱼与谨慎三鱼真实浏览器回归PASS。初次浏览器测试时序不正确，已改为加载后主上下文观察并取得最终PASS。
- 证据`evals/AQUA_M2_HOME_ASYNC_REVIEWED_BOOTSTRAP_QA_20261201.json`，无新增科学审批、自动入缸、远端部署；详情uchg及构建/Safari仍独立HOLD。

## 2026-12-01 · 开发启动器修复后独立联调与bootstrap时限证据
- 真正启动`dev-with-api.mjs`临时WEB3136/API8788，Node health、Vite代理、/compatibility真实页面各HTTP200；测试退出后3136/8788均释放，Python8787及用户旧3135服务未被终止。
- 两条Supabase bootstrap真实200：内容约3.84秒、混养约5.59秒；混养前端硬5秒Abort使冷响应可能被丢弃，本轮只核对并留P0，避免未经质量验收直接将等待时间延长。
- 回执更新`evals/AQUA_M2_HOME_API_DEV_PORT_CONFLICT_QA_20261201.json`；完整项目build/远端Safari及保护详情仍HOLD，未发布线上。

## 2026-12-01 · Aqua开发Node API端口冲突根因关闭（不影响已有预览）
- 观察8787正由Python uvicorn占用，Aqua Node API原默认8787与Vite本地proxy同端口，误打其他服务而404；只修改`scripts/dev-with-api.mjs`，新增`scripts/aqua-dev-api-port.mjs`及回归脚本。
- 默认自动跳过被占8787（选择8788–8790），用户显式`API_PORT`冲突拒绝；Node和Vite使用统一端口。专项脚本、实际8788健康HTTP200和Vite官方加载代理映射均PASS，无杀进程或线上改动。
- 当前3135实验预览及独立Supabase bootstrap超时、`SpeciesDetailDialog.tsx` uchg仍未关闭。证据`evals/AQUA_M2_HOME_API_DEV_PORT_CONFLICT_QA_20261201.json`。

## 2026-12-01 · Focus60 本地封存后门禁恢复与受保护详情编辑失败证据
- 先运行原Authority预检、精确task-scope PASS；当前无鱼缸防假值源码未变，专项TypeScript依赖级0错误且Chrome 4组两/三鱼真实回归全部PASS，关闭此前TS超时和配对未复测两个待办。
- 已SHA匹配的`SpeciesDetailDialog.tsx`候选补丁（10 hunks）在项目正式WebCodex编辑器中尝试，返回事务失败且完整回滚；源文件仍Mac`uchg`、不绕过保护、不宣称详情已修；未动科学Field Authority或数据库/发布。
- 回执：`evals/AQUA_M2_HOME_NO_FAKE_TANK_POSTSEAL_REGRESSION_20261201.json`；仍需正规写保护owner受控接纳及详情真实Safari/构建验收。

## 2026-12-01 · 家庭鱼缸缺失状态防虚构默认值
- 修复`src/components/CompatibilityRiskCalculator.tsx`无`selectedAquarium`时展示原固定“60L/25°C”示例的误导性文案，并让手机能看到未记录容量／水温／pH，不改引擎与已审事实；新增`scripts/test-aqua-home-no-default-tank-real-browser-20261201.mjs`独立宽度真实Chrome回归。
- 390/1280真实Chrome均exit0；TSX语法PASS，完整依赖TS检测105秒超时，后续仍HOLD；API代理端口/数据库读取分离诊断，详情页`uchg`保护未绕过。局部证据`evals/AQUA_M2_HOME_NO_FAKE_TANK_CONTEXT_QA_20261201.json`；无发布或Prod写入。

## 2026-12-01 · Focus60 单鱼条件移动直达与防假绿回归
- 依据用户要求优先检查真实家庭养护条件，修改`src/components/CompatibilityRiskCalculator.tsx`：单鱼手机端提供清晰直达诊断入口，沿用已有确定性已审事实；两/三鱼旧流程不变；新增`scripts/test-aqua-home-single-fish-reviewed-conditions-real-browser-20261201.mjs`，支持独立宽度验收。
- Chrome390单鱼身份HOLD、Chrome1280单鱼用户pH缺测、Chrome390两鱼、Chrome1280三鱼均真实PASS；TypeScript scoped诊断0。保留详情页`uchg`、本地API404、完整lint/build、线上Safari与发布门禁，未改变科学授权或生产库。
- 本轮交付证据：`evals/AQUA_M2_HOME_SINGLE_FISH_PRODUCT_QA_20261201.json`。下一步只沿家庭养护产品主线完成受保护详情页资料一致性修复与服务/真实Safari验收，不深挖野外生态论文。

## 2026-12-01 · Aqua家庭鱼选鱼摘要和单鱼假水质适配修复
- 用户连续反馈下方混养结论不好理解，检查到选鱼页三入口仍显示未审核原图鉴温度pH甚至`24°C/pH7`默认值，跟右侧已审共同水质“待核验”矛盾。本轮保持原Field Authority，只改UI显示层：React memo审定鱼类摘要、搜索/已选/常见卡片一套事实；单鱼适配卡只用已审核温度、pH与已批准最低L数，无依据不亮绿、基础适配不等于实际入缸。
- 真实Chrome迷你鹦鹉鱼+金波子1280和390独立PASS，其余4组家庭两/三鱼理由与下一步PASS。测试脚本只调整冷启动等待门限及独立运行索引，保证桌面与手机可分别复测。Mac虚拟机CPU长期高占用，独立单鱼卡断言及TS专项noEmit尚未完成；旧Vite本地content/compatibility bootstrap API404留独立后端任务。未新增审核字段、规则或发布至Vercel/GitHub/Production。可恢复证据`evals/AQUA_M2_HOME_APPROVED_FACTS_SELECTION_UI_20261201.json`。

## 2026-12-01 · M2家养鱼pH证据门禁再收敛（非野外科研）
- `src/lib/tankCompatibilityEngine.ts` 旧pH比较不再仅凭品系身份/核心覆盖字段判定已审，接入原家庭水质展示字段 `getCompatibilitySpeciesOverview().ph.reviewed`，从而排除企鹅灯等“coverage支持但无已核可展示pH”导致的假已审旧图鉴差异。科学原Reviewer/Field Authority/PairRule和真实入缸权限不改。
- 新增4例企鹅灯＋金波子正反/两入口，旧4例迷你鹦鹉鱼＋金波子和宝莲灯＋熊猫鼠已审边界回归通过，专项TypeScript0错误。**Mac虚拟机异常占CPU近10核，负载>60**，Chrome桌面样例通过但手机输入框等待超时，完整UI/构建与全lint不可申报通过。不终止其他用户任务/不删数据，不发布远端。证据 `evals/AQUA_M2_HOME_REVIEWED_PH_PRESENTATION_GUARD_20261201.json`。

## 2026-12-01 · 迷你鹦鹉鱼＋金波子结果卡/pH同步收敛后的专项类型回归
- 严格沿用已封存的两路并行源码SHA，不改变业务引擎和结果卡；仅对新增pH假性reviewed负例测试的缸fixture添加`Aquarium`类型，消除本测试TypeScript TS2322。零新科学批准或真实入缸许可。
- 重新运行截图同组双设备、其他四组两鱼三鱼、两组用户水体/审核责任缺口及收藏/重算，均真实Chrome PASS。专项TypeScript目标依赖检查0错误PASS，pH负例正反入口PASS。`npm run lint`全项目仍FAIL于历史科研/RAG/测试TS错误，旧compatibility-engine-usable以pH边界6.0期望绿灯而HOLD；全构建/远端发布/SSO未验，不得申报Production已完成。
- 正式证据`evals/AQUA_M2_HOME_RESULT_PH_POSTSEAL_TYPECHECK_20261201.json`，原同时合流证据`evals/AQUA_M2_HOME_PH_RESULT_CARD_CONVERGENCE_20261201.json`完整保留。

## 2026-12-01 · 同一真实截图两条并行工程成果统一测试并独立保留证据
- 分开核实并保留engine源规则纠错和UI风险先行卡片优化：商业品系HOLD时不再从图鉴产生虚假reviewed pH冲突/重合；已审领地警告保留且真实缸继续不足；新UI让用户先看到已知风险、未审品系与下一步，主操作换鱼/保存，其他设置折叠。两份来源各留SHA和独立报告，联合回归包含Chrome1280/390截图场景、4两/三鱼、2缺口、保存重算与源授权负例，均PASS；不绕过科学门禁。
- 收敛文件evals/AQUA_M2_HOME_PH_RESULT_CARD_CONVERGENCE_20261201.json；旧admin impact测试在原温度断言失败另行处理；无需再次展开野外研究，没有自动GitHub/Vercel/生产写。

## 2026-12-01 · 家庭混养pH原图鉴假性“已审核”纠错：商业品系身份HOLD
- 处理上一轮真实截图遗留唯一科学证据边界：旧tankCompatibilityEngine直接把迷你鹦鹉鱼商业品系原图鉴pH7–8与金波子范围比较，生成reviewed ph_range_gap；与sp_0021明确的商业品系身份未审核状态冲突。已在旧species_only和tank两处pH分支增加沿用原字段覆盖身份门禁的限域保护，不动真正已审专业pH资料、领地风险、原Reviewer/Field Authority/PairRule及实际入缸权限。
- 新测scripts/test-aqua-home-identity-held-legacy-ph-evidence-20261201.ts：左右物种双顺序×两范围4/4均未再产生假性已审pH结果，旧领地与身份门禁仍在，宝莲灯+熊猫鼠已审pH边界警告不回退。Mac临时ENOSPC后未删文件，重试真实Chrome390和1280截图配对、其它四组两鱼三鱼与两个缺口归因场景PASS，原已审三鱼事实测试PASS。
- 已保存evals/AQUA_M2_HOME_IDENTITY_HELD_PH_GUARD_20261201.json；旧admin impact脚本在第一条温度变更断言失败、与本轮pH判断未直接对应，属于另行定位项；不因本轮产品回归PASS宣称全套构建闭环。无生产、GitHub或Vercel写。

## 2026-12-01 · 截图触发的家庭混养修复：迷你鹦鹉鱼＋金波子
- 已复现真实身份边界：迷你鹦鹉鱼sp_0021商业杂交/品系仍处 identity HOLD，金波子sp_0016水温24–28°C、pH5–7.2已审。现有两鱼territorial_conflict真实风险警告存在；指定鱼缸insufficient_data来自species_identity_unresolved，而非两鱼均无养护资料。
- 修复现有CompatibilityRiskCalculator.tsx的展现信息：主结论保留门禁，解释身份HOLD和已知领地风险，共同水质区展示单鱼已审范围、不得混算，下一步区分用户保存备选与Aqua审核身份。新增Chrome390/1280截图同配对真实测试脚本test-aqua-home-mini-parrot-gold-ram-identity-real-browser-20261201.mjs，两端PASS；原两/三鱼四组、缺鱼缸条件两组与备选保存回归PASS。
- 留下独立raw ph_range_gap来源适用性跟进（不得强行提升或删风险），原Reviewer/Field Authority/PairRule和入缸安全不变，未发远端。验收evals/AQUA_M2_HOME_MINI_PARROT_GOLD_RAM_SCREENSHOT_20261201.json。

## 2026-12-01 · 家庭混养页面“不足”根因按用户鱼缸与Aqua科学责任拆开
- 用户报告“显示物种资料不足”；只读诊断Focus60常用无缸样本240对与fishData486条目1458对无缸物种初筛均未见不足，**不能据此把整个物种数据库认定缺资料**。复现真实鱼缸月光鱼＋樱桃灯：无尺寸→`tank_volume_missing`不足；填尺寸温度后→直接配对证明/水质/生命阶段仍可不足。这是两个不同负责人与门禁。
- **产品修复**`src/components/CompatibilityRiskCalculator.tsx`沿用原`getCompatibilityMissingExplanation`对显示层区分“你可以填写长宽高/水质阶段”与“专业资料由Aqua核验”，没有改原逻辑/科学授权/入缸许可。新增`scripts/test-aqua-home-insufficient-causes-real-browser-20261201.mjs`，两种真实390/1280 Chrome不足场景PASS；原4两/三鱼Chrome和收藏/重算回归PASS。证据`evals/AQUA_M2_HOME_INSUFFICIENT_CAUSES_20261201.json`。
- 线上Vercel Production仍是Oct23旧Git SHA，11/30受保护Preview可能不同，**用户当前URL未知**；本次仅本地候选，不宣称线上已更新，不推GitHub/Preview/Production。详情UI `uchg`独立待受控写入，暂停野外论文主线。

## 2026-12-01 · Focus60家庭养护产品回归真实交付：已审资料覆盖＋可执行混养建议
- 批量读取已审知识和现有图鉴60种，新增`scripts/aqua-m2-focus60-home-aquarium-product-audit-20261201.ts`与逐鱼可复现JSON/CSV，核到水体/温度60、pH51、GH34、成鱼体长60、缸体59、社会行为51、**已审最低群游数字27**，另14仅有群游模式不构成最低数；六项家庭字段43种齐备。没有新增论文、科学审批或第二套数据库。
- **真实业务代码**：`src/components/CompatibilityRiskCalculator.tsx`对已审核原因输出相应家庭鱼缸行动：pH/GH边缘余量、追鳍/领地与最低群游数不足分别说明。三鱼组合各1条时真实显示红绿灯8/熊猫鼠6/红鼻剪刀10已审最低数，提醒先评估容量/不能自动补鱼。新增`scripts/test-aqua-home-mixing-2-3-real-ui-20261201.mjs`，4场390/1280 Chrome真实两/三鱼结果/原因/下一步验证全PASS，原收藏保存/三鱼重算/权限负例也PASS。
- 新手摘要→展开专业详情的旧数据不一致作为**有证据的独立产品Bug**：迷你鹦鹉鱼身份未核却显示旧水温/pH、企鹅灯新手22–28与专业23–28矛盾。正式详情源码`uchg`禁止普通写入；保留原SHA并输出精确`evals/AQUA_M2_HOME_FOCUS60_SAFE_DETAIL_IMMUTABLE_CANDIDATE_20261201.patch`＋JSON，隔离副本补丁和TSX语法PASS、**原页面未改且新UI未验**。不绕过系统锁。
- 无正式新增科学字段、PairRule、Paid模型、GitHub/Preview/Production写。新评测记录`evals/AQUA_M2_HOME_FOCUS60_PRODUCT_QA_20261201.json`；下一步只按合法文件所有者接纳详情源码的精确修复，再测两设备详情来源展示，不重新查野外论文。

## 2026-12-01 · 正式产品方向纠偏：家庭养护与混养用户价值优先
- 用户指出近几轮M2过度围绕野外捕食、论文source_id及许可证深挖，已偏离家庭水族鱼选养和实际混养的原产品目标。将唯一原混养M1→M2 P0内的下一执行优先级正式改为Focus60家庭养护资料可用性、专业家养数据合法批量复用和两/三鱼用户场景闭环，不再默认追踪剩余16野外科研字段或为新参考逐篇找原论文。
- 所有TroPhish/FishBase/608研究记录保留在私有候选，只有重大风险或专业养护资料实质冲突才定点进入原Reviewer；原Field Authority/PairRule入缸门禁、版权、原308物种、Preview/Production审批完整保留。
- 本轮仅更新Product Authority、Decision、CURRENT_STATE、Backlog、Acceptance与Changelog，没有新增科学批准、正式混养规则、网站代码或发布操作。新Decision-ID: AQUA-M2-HOME-AQUARIUM-OUTCOME-FIRST-20261201。

## 2026-12-01 · M2原食物观察608出处/许可核对＋剩余16槽商业源批量重查
- 由原始TroPhish `source_id=608`/sp_0062野外鱼食体积2.674%追溯至Pereira等2007 Neotropical Ichthyology原出版论文Table2（学名、N=68、原期/数值精确对应）；SciELO原论文CC BY-NC 4.0、TroPhish版本数据CC BY 4.0，不能未经独立源ID书目交叉验证和权利审查就继承商业再使用。‘fishes’包括鱼血鳞和残留，不推入家庭鱼缸捕食规则。
- 新增只读、可重跑`aqua-m2-focus60-16-source608-commercial-licence-crosscheck-20261201.py`对16尚无可商用直接字段的物种用精准学名与字段跨AquaCompat/USGS/Neotropical/Tankmate/FishBase旧报告对比，确认5项FishBase NC旧私人食性参考、7项Neotropical身份/生态码、1项Tankmate物种身份但零领域权利获批；可新正式科学字段0。GloBI开放API只读返回403、未获实际记录，禁止计数。
- 无模型、原Field Authority审批、PairRule、业务RAG/图片、GitHub/Preview/Production修改。报告`evals/AQUA_M2_FOCUS60_16_SOURCE608_REVIEW_20261201.json`。下轮改为优先处理已存在7+2字段的审核准入并寻找真正满足家庭水族领域且可商用的字段级结构化来源，不重复低效逐项浏览。

## 2026-12-01 · Focus60余17项 CC BY 4.0 TroPhish原版数据批量匹配（首次新增精确食性来源候选）
- 查明原对TroPhish仅按文章CC BY-NC-ND结论隔离不准确：**Zenodo原数据集最新版本13905414明确CC BY 4.0**；官方API文件MD5已与实际12,354,347字节源CSV一致，持有原文件SHA256但只将命中记录和出处小样写入私有待审JSON，不保留大CSV副本。
- 精确匹配17目标字段（12种鱼）与54,750记录（982鱼），**1种命中**：`sp_0062/predation`/Moenkhausia sanctaefilomenae 9条食物组成，其中源608野外流水环境1999–2003有鱼类食物类别占体积2.674%；其余16字段仍无匹配。原论文出处/版权上游授权与具体家庭水族捕食含义均未审，不能变为已批准规则；Reviewer模型0次、Field Authority0、PairRule0、生产0写。
- 新脚本`aqua-m2-focus60-17-trophish-licensed-source-match-20261201.py`与证据`evals/AQUA_M2_FOCUS60_17_OPEN_SOURCE_SCAN_20261201.json`可复现版本与原始数据摘要。下一步是批量核对源608上游出处及余16字段的其他许可明确数据库，而非逐篇重启鱼类研究。

## 2026-12-01 · M2真实26字段批量证据接入原Reviewer：来源差分与准入HOLD明示
- 复用原308/95/Focus60与许可来源目录，新增小范围只读报告生成脚本`build-aqua-m2-focus60-26-source-reviewer-differential-20261201.ts`及逐字段JSON/CSV：原7有线索19无，额外关联旧历史科研观察1、未获批准实验pH参考1，目前9字段存在不同层级线索、17缺精确字段候选。CC0身份不能替代家庭养护事实，表级CC BY也不能自动发布上游数据或数字最低群体数。
- 真正调用原Reviewer `--verify-only` 对Focus26：结果`AQUA_M2_INDEPENDENT_FIELD_REVIEW_HOLD`/科学证据准入0/模型与费用0/原Field Authority新增批准0/PairRule0。原8条源适用性负例与Focus60 8条保护负例PASS；真实三鱼官方风险回归、Chrome桌面/390保存和重算PASS，0自动入缸。其他科研与Preview/Production/Cloud未写。证据`evals/AQUA_M2_FOCUS60_26_BATCH_EXECUTION_20261201.json`。
- 下一优先级转为剩余17项开放许可专业数据库精确字段匹配及其余9项旧来源观察/数值的科学适用性和原版权/Reviewer审批；只在实际获得审批结果后验证新字段引起的两鱼/三鱼变化。历史论文研究不再默认逐鱼开展。

## 2026-12-01 · P0-2线上资源回归与API假200准确分层
- 使用Vercel原生受保护读（只读）直接验证已READY部署的版本SHA `e3272f472309`、混养/图鉴混养/交互预览3条HTML入口、实际JS/CSS/favicon静态资源均HTTP200且MIME正确。
- 查明`/api/v1/compatibility`是HTTP200 **text/html SPA兜底**，并非JSON API，不能以状态码假称后端可用。Vercel原部署无Functions，不在本次32文件静态Preview业务通过范围。
- 线上Safari仍没有已授权可操作浏览器会话，远端10项保持HOLD；本地同版Safari10项PASS不移作线上。没有新的部署、SSO变更、GitHub推送或Production写入，证据`evals/AQUA_P0_2_VERCEL_PREVIEW_STATIC_SMOKE_20261201.json`。下一执行点转已登录Work/Safari做真正线上UI验收，不重开图片和科研改动。

## 2026-12-01 · P0-2受保护Vercel Preview线上版本实测 HTTP 200
- 连接Vercel应用直接以合法受保护读取执行`/__aqua_release.json`与`/compatibility` GET，均HTTP200；版本JSON源SHA `e3272f472309…`与精确32文件v2归档一致，非旧Git版本。曾在同部署创建限时验收用分享链接并立即请求撤销且不再生成，未修改项目级SSO/Production/GitHub。
- 真实Safari因原始SSO登录保护未形成授权会话；安全检查阻止将临时访问凭据传入Mac测试进程，严格停止，线上实际10项操作继续HOLD（本地同源码Safari10/10已通过）。测试脚本只增加了不含任何密钥的可选同源临时授权入口，未影响32文件v2正式归档。构建中无API Functions仍为独立未闭合范围。
- 完整证据`evals/AQUA_P0_2_VERCEL_PREVIEW_REMOTE_SAFARI_20261201.json`。下一次只在已登录的浏览器/Work等受支持通道完成10项真实线上验收，不开启图片研究/论文与Production发布。

## 2026-12-01 · P0-2精确32文件v2独立Vercel受保护Preview创建READY
- 用户对SHA`e3272f472309`精确32文件v2单独授权Preview，禁止Production及整库GitHub push。只读验证GitHub公开main`e446d987`，把本地尚未推送5个提交打成SHA`03138ea0`的Git Bundle，并与308KB覆盖包以各自SHA-1/Vercel文件API上传；远端只读克隆公开main，验证主分支/Bundle/覆盖包SHA，恢复本地HEAD`500e60f9`＋32源后执行npm ci/正式build。构建日志出现精确覆盖SHA并成功部署。
- Vercel Preview`dpl_ANckGXAo14oYwRY8ofy1fdP8wwbd` READY，URL`https://aquaguide-gxu9m9xmc-chusday97s-projects.vercel.app/compatibility`、target=null/alias=[]、SSO仍启用；Production最新部署`dpl_BHGXReAQyaKdBjWo7gdEnt6v9n`未改、GitHub0推送。SHA核验后临时上传分片已删除，仅保留准确Git bundle及部署脚本供复建。
- 线上Safari探测跳转到Vercel SSO登录，**远端Safari QA待认证而非PASS**；远端日志`No functions to analyze`，P0-2此次静态前端Preview不代表完整API/RAG后端发布，Production不可放行。完整证据`evals/AQUA_P0_2_VERCEL_PREVIEW_20261201.json`。下一步仅以合法登录态验受保护精确SHA与页面交互，禁止降低保护或回到逐篇论文/81图审核。

## 2026-11-30 · P0-2 v2精确源码隔离本地预览端口3140首次可用
- 使用原HEAD `500e60f9`+v2 SHA`e3272f472309`精确32文件在`/private/tmp`受控重建，环境只包含非密钥构建元数据，运行`npm run build`后启动仅绑定本Mac `127.0.0.1:3140`的Vite静态预览。第二次独立HTTP核对`/__aqua_release.json`指纹和兼容性路由200，未动生产/正式用户鱼缸。
- 实际在持续运行的3140 URL上重测Chrome1280/390及真实macOS Safari18.3全10项PASS，水质26°C保存返回原组合，0实际入缸；不同于3135现有完整Dirty预览。证据`evals/AQUA_P0_2_V2_LOCAL_PREVIEW_20261130.json`。
- Vercel项目只读核对仍为旧Ready Preview，无本轮32文件版本；本地Vercel CLI和本地项目link不存在，但Vercel连接可只读访问。项目`CONSTRAINTS.yaml`明确“推进”不自动授权远端部署，故本轮未写Vercel/GitHub。图片Guard继续原样执行；停止为本P0扩散81张历史插图审核工作。下一步仅取得精确v2受保护Preview远端授权并实际发布/验Safari。Production单独审批。

## 2026-11-30 · P0-2源码32文件v2发布隐私修复＋完整Vercel等价构建和Safari PASS
- 对旧32候选的独立审计确认`src/data/careImagePublication.ts`直接import整份81条图片审核清单，导致构建JS泄露非公开的待审字段；只对原32路径的`vite.config.ts`、`src/data/careImagePublication.ts`作最小调整，构建时通过原SHA/Reviewer/权利严格验证后仅注入获准图片路径，不在前台复制完整审核记录。原Guard正反11项PASS，0批准、0未授权图片进入产物。
- 生成新v2 32文件可恢复tar`evals/release-candidates/aqua-p0-2-exact32-safe-assets-v2-20261130.tar.gz`（SHA`e3272f472309`），旧v1 SHA`5162251486fb`与59/57包保留历史。独立执行Vercel正式`npm run build`全链PASS，浏览器71 JS分块未见内部审核字段，0源码map；Chrome1280/390与真实Safari18.3 10项（用`/_preview/interactive`正式隔离播种，26°C存取，0自动加鱼）PASS，无生产/付费网络调用。
- 工程安全与精确32文件范围已核；法律/内容权属并非因为测试成功就自动核准，内联SVG与继承的公共素材授权仍待独立签核。受保护Vercel Preview需要单独许可，Production仍HOLD，GitHub与Git HEAD保持原样。证据`evals/AQUA_P0_2_RELEASE_32_V2_SECURITY_20261130.json`。

## 2026-11-30 · P0-2精确32文件正式本地候选与全量结果/Safari验收
- 原59个前端差分经隔离比对缩到HEAD＋32：12科研候选、7独立Care/RAG源码和8无关 tracked 修改在本次候选不发布（旧版由原HEAD提供），Canonical工作区不回滚不丢成果。包及逐SHA`evals/AQUA_P0_2_RELEASE_32_SCOPE_20261130.json`与`evals/release-candidates/aqua-p0-2-exact32-overlay-20261130.tar.gz`，档案SHA`5162251486fb`。
- 使用精确32文件归档重新隔离构建，现有图片Guard 81记录全部未获批准且0发布；308鱼47,278对状态+warningRuleCodes逐项指纹与正式当前完全一致；Chrome桌面/390与真正Safari18.3全10项PASS，水温26°C保存回原同缸同两鱼、实际生物增加0。此前Safari问题是WebDriver后台输入和侧栏仍在进场动画，未放宽产品科学安全判断。
- 3135本地源码指纹与Git SHA刷新已PASS，但它仍指向Canonical完整Dirty。32文件候选本地验收完成，**远端Preview/Production未部署、GitHub/Git未提交**；等待准确32源码清单的独立范围/权利/安全签核与单独保护Preview审批。证据`evals/AQUA_P0_2_RELEASE_32_ACCEPTANCE_20261130.json`。

## 2026-11-30 · P0-2发布候选Guard与3135版本刷新，隔离Safari输入偏差
- 原57文件候选升级为59（加入现行Vite构建插件与批准清单），隔离构建真实PASS，81项图像未获批准、构建输出0张；三业务路由源差分41，整站另18文件仍待独立审核。
- 复核Safari静态候选：候选按钮可见、命中，WebDriver element.click和W3C pointer actions均没有向DOM传递mousedown/pointerdown/click；选中列表、sessionStorage未变化，定位到自动化输入层；不修改产品混养规则，也不将静态Safari记为PASS。
- 新版3135已加载，展示当前本地源码指纹与旧Git SHA区别，变更提示与刷新交互Chrome实测PASS；保留原RAG环境启动标志，GitHub/Production/Vercel0写。独立完整证据`evals/AQUA_P0_2_PREVIEW_REFRESH_20261130.json`。

## 2026-11-30 · P0-2候选依赖进一步裁剪实验（隔离失败，发布门禁保留）
- 基于原HEAD另建一次临时45文件候选，尝试排除所有8个RAG/care与4个视觉/静态变更；隔离Vite首次失败是`src/pages/Aquarium.tsx`真实依赖较新`src/components/care/AquaMascotAvatar.tsx`，因此跨领域依赖不是可机械删除的噪声。本轮没有修改相关产品源代码或批准其发布；该实验目录安全清理，见`evals/AQUA_P0_2_ISOLATED_BUILD_20261130.json`。

## 2026-11-30 · P0-2 Git HEAD+57运行依赖覆盖包、隔离构建与浏览器检查
- 用户要求推进本轮P0-2新版受保护Preview之前的精确可恢复候选；以HEAD `500e60f9`＋整站518运行模块中的57个Dirty源（40已跟踪更改／17未跟踪）形成510016-byte本地覆盖tar与SHA清单，既不提交、也不复制其他3500+ Dirty。隔离Vite构建和真实Chrome1280/390、替代鱼/图鉴跳转、保存不自动入缸PASS。
- 发现57文件中仅12个直接UI/兼容服务，45个属于共享、RAG、科学证据和图片/静态资源；HEAD旧vite配置不含当前图片发布guard，不能直接做远程Preview。隔离Safari部分步骤通过，但26°C按钮与首鱼选择存在WebDriver可交互/等待不稳定，故隔离Safari及远程发布门禁仍HOLD。正式原本地Safari10/10 PASS保留、不冒称此次隔离版本通过。归档`evals/AQUA_P0_2_ISOLATED_BUILD_20261130.json`与覆盖包清单，下一项只缩窄依赖和复核Safari首处偏差；零GitHub/Production/远端部署。

## 2026-11-30 · 启动预检下一任务读取当前有效交接（防跨会话回退）
- 修正`aqua-authority-preflight`过去将next写死在源代码导致复跑仍显示旧任务的问题。PASS时直接读取已通过SHA/receipt一致性核验的正式`nextExecution`，保留原全局M1→M2产品P0标签及阻断安全校验。当前交接实际next为“本地Safari已通过；最新受保护Preview版本缺失→精确候选和独立Preview审批”，不得误认为还在做科研或未完成本地Safari。证据`evals/AQUA_P0_2_PREVIEW_VERSION_GATE_20261130.json`。

## 2026-11-30 · P0-2 真实 Safari 浏览器验收 + Vercel Preview版本核对（LOCAL PASS／REMOTE HOLD）
- 通过真实macOS Safari18.3 WebDriver（新隔离会话）执行1280／390双宽度10项结果页操作，按钮与建议分离、替代鱼跳图鉴与替换后重算、选鱼调整+三鱼重算、备选保存刷新、独立预览缸26°C保存后返回同缸同两鱼、编辑尺寸均PASS，自动生物入缸0。证据`evals/AQUA_P0_2_REAL_SAFARI_20261130.json`。
- Vercel只读查询项目aquaguide的最新READY Preview（2026-10-23 `5f573a7d`）仍早于新本地功能；不能用旧受保护Preview代表当前版本，本轮未部署、未推GitHub。下一任务仅准备精确P0-2可恢复版本候选，另行获准发布Preview并做真实Safari线上同版本验收；Production仍独立HOLD。证据`evals/AQUA_P0_2_PREVIEW_VERSION_GATE_20261130.json`。

## 2026-11-30 · P0-2 结果页操作闭环成为最近一次开发核心交付（PRIORITY LOCK）
- 用户将最新一轮产品交付优先级正式锁定为 P0-2：建议与操作分开、按钮接原功能、选鱼或鱼缸条件变更后立即重算、保存备选不自动入缸。既有本地Chrome1280/390、隔离鱼缸参数编辑保存返回、完整构建PASS。当前唯一下一用户体验任务是最新受保护Preview的Safari真实交互验收与版本接纳；不将论文逐篇审核、额外混养规则或M2字段读取重新提升为当前P0阻断。
- Root PRODUCT/CURRENT_STATE/BACKLOG/DECISIONS/ACCEPTANCE与启动预检展示的next同步到本优先级；原全局混养M1→M2 P0、科研/入缸/Production门禁未修改。旧科学审核与目录性情8,848对后续待办均保留、未执行。Authority负例回归以及最新Chrome桌面/390按钮E2E PASS；验收依据`evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。无Git提交、Supabase或部署。

## 2026-11-30 · 混养建议与操作分离及实际闭环（LOCAL PASS）
- 把专业建议和替代候选说明保持为只读内容，独立`compatibility-action-panel`提供调整选鱼（桌面定位并聚焦、手机切换）、替代物种展开/替换重算/原图鉴跳转、补充水质和尺寸、保存备选。选择与条件改变均重新加载原兼容性规则；不建立第二套科学规则。
- 原Aquarium编辑保存返回使用`source=tank-settings-return`与精确鱼缸/物种ID；修复Encyclopedia重建时未读取返回地址而依赖sessionStorage的问题。Chrome1280/390、隔离预览缸26°C实际编辑保存返回、替代鱼和三四鱼回归、完整build PASS，科学批准0、实际鱼缸自动入缸0、生产和Git写入0；见`evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。

## 2026-11-30 · 结构化复用已批准行为情境 + RAG自然口语查询（LOCAL PASS）
- 对原10,961对仅目录标签黄实行准确原Reviewer差分，源数据发现21个鱼ID已有正式字段审核但未投射为领域情境。共享species_only分支只接`CatalogFieldReviews`中真正已审且来源核验的正向情境项（例如雄鱼同种争斗、繁殖期领地、鱼苗摄食），以`reviewed_catalog_*_context`标记、附SourceRegistry已有的原来源HTTPS链接；不把traits空数组视为安全，不形成另一种pair证据。2,113对从笼统目录黄→有具体已审情境黄，余8,848对仅目录待核黄；绿3,366、红10,859完全不变，新增科学批准0、真实入缸授权0。
- RAG以显式“能共同饲养”为准认用户自然问法，扩展共缸/搭配/相处/互相攻击等意图，同时排除已发生伤害和外观/饮食主题；按用户提及位置保留对象顺序，避免替代鱼建议弄反。12个不同自然问句、9负例、原8回归实际最终SSE与引擎同ID/scope/domain codes/可见文本，0外部模型调用。原混养桌面/390、替代、完整构建PASS，只有本地Authority封存，无Git/生产/付费动作；见`evals/AQUA_COMPATIBILITY_10961_LABEL_ONLY_BATCH_DIFF_20261130.json`与`evals/AQUA_RAG_FREEPHRASING_20261130.json`。

## 2026-11-30 · 目录性情宽泛黄灯分层及计算器/RAG最终回复对账（本地审查通过）
- 复用现有308鱼结构化目录、已审核`SpeciesKnowledge.socialBehavior`与原混养引擎，移除“所有Aggressive或Territorial目录标签一律当具体配对风险”的错误升级；经独立审核的物种级行为风险用明确领域代码展示，但不冒充直接两鱼科学许可；对未获证据的标签保留谨慎，允许经过审核的低领地事实在无其它已知风险时纠正少量假性黄灯。47,278对绿3301→3366、黄33118→33053、红10859不变；只目录未审核黄10961仍OPEN，新科学批准0。
- RAG明确两／三鱼直接问答沿用同一规则，8组最终SSE结论与calculator status/scope/domainRuleCodes一致，不新增模型调用，修复部分科学待审组合误称“已审核基础条件”的回答措辞。原既有mini、桌面/390 browser、替代鱼跳转、三四鱼GH和build PASS；旧`test-compatibility-engine-usable`留有pH边界旧成功期待，按科学规则不强行改绿。未提交、不部署、不写Production，详`evals/AQUA_COMPATIBILITY_TEMPERAMENT_RAG_PARITY_20261130.json`。

## 2026-11-30 · 用户纠偏产品主线：从逐篇论文回到全308鱼理论混养四档覆盖率
- 全量只读实际执行原compatibility service的308鱼×47,278对矩阵（486目录其他178是非鱼，全部11.7万对不能不分种类作为鱼鱼基线），得绿471/黄35948/红10859/资料不足0；271鱼没有任何绿。黄灯精确拆7090仅科学待审核、19713仅catalog temperament、9120其他风险、25无警告。说明旧0绿/65%永远不足已不成立，现实P0是消除无实质风险的假性黄灯与改善有证据的理论初筛覆盖，而不是强行修改已审pH/GH边界绿或继续按一鱼一篇采论文。已产生可复跑脚本和独立只读证据`evaluation/product/aqua-compatibility-308-fish-four-verdict-matrix-readonly-20261130.json`，未改现有科学判断/入缸许可/生产/RAG回答。下一步骤按4个用户验收指标：四档真逻辑→species_only/tank两级→合格替代鱼可替换→原RAG/计算器同源可见一致，M2专业Reviewer并行不再挡前台理论对比。

## 2026-11-30 · 原M2 Reviewer开始实际接收1957历史原论文的授权页sidecar证据，不伪造已审结论
- 在原Reviewer出版物预检与独立审核器增加**仅限Naturalis/Beaufortia特定原PDF**的官方CC BY4出版物授权HTML侧证；严格hash／原文章名／作者／来源／旧种群身份匹配，旧PDF许可页与新Tankmate HTML合同保持不变。对`sp_0473/territoriality`真实Wickler1957 PDF页16原句做原Reviewer `--verify-only` 1条通过，16项假许可/异名/页码/假批准负例拒绝；无双任务付费或本地模型 dispatch、无attempt ledger写入、无原95正式队列变更、无FieldAuthority科学批准。原QA原始PDF/HTML均隔离复制并清理，原Chrome多鱼及完整build PASS。证据`evaluation/product/aqua-m2-beckfordi-original-reviewer-verified-only-receipt-20261130.json`。

## 2026-11-30 · M2新CC BY一手科研：贝克福德铅笔鱼成年雄鱼领地行为限定源；Group数字授权表格收窄
- 原Naturalis 1957 Beaufortia PDF 18页＋本站CC BY4元数据真实下载SHA，ITIS历史亚种到Nannostomus beckfordi同物异名核对，原 `sp_0473/territoriality` 增一条`peer_reviewed/draft`来源；与1982同种饲养繁殖行为对照时限定雄鱼、种群、800L/24°C及是否出现领地，不发布无领地结论/最低群数，不引用受限文献正文。原19无源重点字段中1项现有**待审主源**，18项仍无匹配候选，正式26字段仍全待审。Tankmate原HTML新增源级Group数据表核验，物种表CC BY自我声明与FAQ正文版权分开；原稿被改且重新算合法SHA的字段反例拒绝。12项科学/32项HTML负例、原Reviewer/PDF保留、桌面/移动多鱼风险和完整build PASS，目标TS0新错；无模型、正式数据库、Git推送或部署。科学与记录级使用权独立审批保持HOLD。证据`evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json`。

## 2026-11-30 · Aqua原M2 Reviewer已同时验证PDF原件与Tankmate HTML，不豁免科学版权门禁
- 新增专用HTML原件字节证明函数并接入**既有**`run-aqua-m2-full-reviewer-pipeline-20261128.ts`与`run-aqua-m2-independent-field-review.ts`；仅为明确站点开放独立HTML类别，严核原文件SHA、JSON-LD唯一Taxon+FAQ exact answer、官网terms及来源沿革SHA；原PDF原文/页码校验不变。两物种4HTML在原95队列隔离测试中验证，sp0473源段落原件证明不再因缺PDF而被拒但仍`COMMERCIAL_RIGHTS_HOLD`；sp0470继续独立养护draft，不能替换已有Zenodo研究观察。原Reviewer真正`verify-only`无模型，30项HTML输入/6项原Reviewer入口篡改反例、原PDF负例、现行多鱼浏览器与完整build PASS。原网页仅临时QA文件并清理；全程批准字段0、模型/费用0、生产库0、正式发布0。证据`evaluation/product/aqua-m2-original-html-reviewer-bridge-20261130.json`。

## 2026-11-30 · M2两来源HTML精确字段/正式sourceId：已登记draft，不抬审科学
- 在原CatalogReviewSourceCandidates给黑霓虹灯登记独立Tankmate养护候选sourceId，保留原Zenodo研究观察仅研究范围不合并；铅笔鱼复核正式来源ID已一致。原4页真实出版HTML SHA + 页面JSON-LD Taxon + FAQ群体建议短段落 SHA 精确入原26 Reviewer预检附件，不将HTML冒充原PDF页码记录，不自行修改原FieldAuthority。新增双源scope分离/虚假sourceId/伪科学/伪群数/伪Reviewer就绪/云写13负例 PASS；现行1280/390混养2/3/4鱼风险解释及build PASS。历史旧固定UI文案测试超时已明确不等于新业务失败。所有待批准字段科学0，模型调用0，生产DB0，部署0。证据`evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json`。

## 2026-11-30 · 60种26字段回归原 Reviewer: 两份CC BY原页实际SHA、源ID差分与禁止误批准
- 只读重建原Reviewer 26项join（7线索/19无源/真实READY 0），与原全95执行器（玻璃猫鱼研究观察READY 1不属于本26）比对，定位真实源原文缺失和候选sourceId/原registry不一致。curl站点4原页真实SHA，黑霓虹灯`sp_0470/social_behavior`及贝克福德铅笔鱼`sp_0473/social_behavior`原页精确学名与站点自有表CC BY4条款确认，图片/衍生权和独立科学用途仍HOLD；只保存版本指纹、原页链接和待核条件作为原队列附件，不复制全网页或启收费Reviewer。脚本`build-aqua-m2-focus60-ccby-publisher-preflight-20261130.ts`及11负例`test-aqua-m2-focus60-ccby-publisher-preflight-20261130.ts`真实PASS，旧26/60负例PASS。新approved0、pairRule0、模型调用0、正式DB0。证据`evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json`。

## 2026-11-30 · 混养 P1：已在养的观察不会洗白专业风险
- 原`CompatibilityRiskCalculator`加入已登记原住鱼的观察入口，经`Aquarium`复用原`ObservationRecordDialog`及care timeline，存储现有鱼种数量快照与正常/异常主观观察。独立路由`action=observe-existing&tank=<id>`支持不同页面进入并消费一次；真实鱼与待测候选严格分开。异常与无异常互斥，前者接原诊断；无论用户如何报告，原GH阻断/“不建议”、科学审批准入与鱼缸存量均不改变。Chrome1280/390、持久化刷新、单鱼负例、异常流、原混养&添加鱼焦点回归，完整build与原Reviewer8负例 PASS；仅本地，无Supabase/Prod/付费模型。证据`evals/AQUA_ALREADY_COHABITING_OBSERVATION_SEPARATE_RISK_20261130.json`。

## 2026-11-30 · P0 混养共同水质条件只读展示打通（三鱼判断不反复解释）
- 在原308可选择、24常见候选、物种基础资料卡/简明结果之上，新增原审核知识数据的只读共同温度、pH、GH区间对照，不参与`evaluateCompatibility`决策或真实入缸授权。已审边界碰触(pH7.0)独立标明，不当舒适交集；当第四物种缺身份审核时，未知不抹掉前三物种可证明的GH冲突。桌面1280/手机390真实选择白云金丝+孔雀鱼+红绿灯GH阻断、移除红绿灯实时转两鱼范围、再加迷你鹦鹉四鱼6对核验PASS；原308、来源、备选保存刷新、完整`npm run build`及60鱼8项审核负例回归PASS，目标TS0新错。无新科学审批、无真实DB写、无正式部署。证据`evals/AQUA_COMPATIBILITY_REVIEWED_SHARED_WATER_COMPARISON_20261130.json`。

## 2026-11-30 · Aqua鱼缸添加焦点／RAG追问输入与对话内部滚动修复
- `ResponsiveSideDrawer`首次确证因`onClose`函数引用随父组件重渲染而重新执行开闭`useEffect`，每个搜索字符清理焦点后聚焦关闭键；改为最新ref回调且只依赖isOpen。Chrome1280/390真实隔离鱼缸增加鱼搜索无blur且Esc恢复焦点，真实鱼缸条目未写。`CareQaPanel`原`messagesEndRef.scrollIntoView`多次触发祖先页面滚动；改只滚内部消息容器，生成期间可预写但不并发发送，答案回来不再清空新草稿。2轮拦截mock SSE、历史上下文、原图鉴/养护/混养回归、完整build均PASS。未执行生产DB、科学批准、线上部署或付费模型请求；证据`evals/AQUA_ADD_FISH_CARE_QA_INPUT_SCROLL_FIRST_DIVERGENCE_20261130.json`。

## 2026-11-30 · 修复真实搜索首字丢失与全局回顶部竞争性滚动
- 通过Chrome捕获First Divergence：图鉴`handleToggleSearch`在React state updater内部排100ms焦点+smooth scroll，StrictMode重复执行，用户开始打字先失去首字，实测“孔雀鱼”→“雀鱼”、滚动2次。改为纯`setIsSearchOpen`与`useLayoutEffect`焦点同步、preventScroll。全局`BackToTopButton`旧并发对workspace/window/document发3或2次滚动，改只滚动有scrollTop的可见容器（退化到document root），支持reduced-motion。Chrome1280/390连打、重新打开搜索、/search、/care、两鱼之后/compatibility输入及回顶部真实测试PASS，原混养页回归PASS；`npm run build`PASS。其他受保护表单未测、未变更科学规则/Supabase/生产/付费模型。证据`evals/AQUA_INPUT_FOCUS_SCROLL_FIRST_DIVERGENCE_20261130.json`。

## 2026-11-30 · 已选鱼基础资料→简明混养判断顺序（本地PASS）
- 用户希望不能仅给判定，应先知每条鱼水温、生活环境、性情。以已有`getReviewedSpeciesKnowledgeForFish`、`getCompatibilityCoreFieldCoverageRow`只做显示映射，审过的温度/pH/GH/生活环境/空间优先，未审目录参考和待核字段明示。原组件在结论卡前加入已选鱼资料，支持1/2/3/4鱼数量变化；每鱼照片、学名、六项简洁字段，下方维持单张结论及折叠来源。白云金丝旧目录14–22与已审18–22冲突使用已审；迷你鹦鹉身份未决不冒用原种。桌面和390手机浏览器、旧三鱼/四鱼与保存回归及完整构建PASS，零新增科学审核/入缸权限/生产写入。证据`evals/AQUA_COMPATIBILITY_SPECIES_BASICS_BEFORE_RESULT_20261130.json`。

## 2026-11-30 · 混养结果精简为实际用户决策（本地PASS）
- 识别截图第一偏差：同一三鱼组合的GH硬阻断被展示为群体数量主因且规则/风险/后续文案重复；没有修科学引擎或重建混养系统。`CompatibilityRiskCalculator`界面简化为一次结论+主要原因+可点击移除冲突物种重算/调整选鱼，三组及11条原来源合并折叠；修复保存备选只包含部分鱼的问题，3种待测鱼保存且刷新读回，真实鱼缸不变。Chrome1280/390、原308/三鱼/四鱼QA、完整build PASS；零新增审批、零生产写。证据`evals/AQUA_COMPATIBILITY_PLAIN_LANGUAGE_UI_20261130.json`。

## 2026-11-30 · 308鱼搜索恢复及三鱼/多鱼诊断聚合界面（本地验收PASS）
- 第一差异：前端误把仅用于字段审核的M2首批60名单当搜索和推荐上限，致目录`sp_0021`迷你鹦鹉无法选；同时已经计算全部n(n−1)/2对的引擎被1v1画面遮挡，整体严重风险结论与单对详情混排。沿原组件与预览服务恢复308鱼选择、现有启动名单扩常见8→24；三鱼3对/四鱼6对卡片按规则原因完整展示、点击切换详情，整体状态和阻断来源始终来自原引擎。去掉移动重复入口和失实的行为/生物物理标签。Chrome1280/390、4→3→2重算PASS，完整构建PASS、变更TS0错/原仓历史46。科学审核/实际入缸/生产均未放宽。证据`evals/AQUA_COMPATIBILITY_308_SEARCH_THREE_PAIR_UI_20261130.json`。

## 2026-11-30 · 用户授权Wikidata CC0与TankmateChecker CC BY物种资料精确308私有Supabase写入（PASS）
- 实查官方Wikidata SPARQL/P225+P105=species、CC0许可和TankmateChecker公开99个sitemap物种页、本站条款（CC BY4）。运行`scripts/aqua-m2-open-licensed-308-source-match-20261130.py`与原308目录交叉，只留学名与`public.species.catalog_key`一对一精确匹配：Wikidata QID105条、TankmateChecker完整养护物种34条；201个目录条目因品系、不完整学名或重复身份不得自动合并。Tankmate 5专业字段共170候选全部写原`aqua_import.field_candidates`并`scope_hold`，QID身份写原`aqua_import.source_rows`，没有复制Tankmate配对判定。
- Aqua Supabase真实事务写入/读回成功，9→11批、624→763来源行、278→448候选，合计139新增源记录覆盖105独立物种；Wikidata现有license枚举无CC0，用OTHER+metadata准确保留CC0-1.0；Tankmate站点表称CC BY4但上游/科学正式使用权尚未签核，因此rights_verified=false。所有新源行身份精确，`public.species`486、profile137、PairRules21、FieldReviews0保持不变，私有schema无anon/authenticated USAGE。USGS NAS CC0确认只覆盖非本土物种出现记录，本轮不强行作为家养条件写入。完整证据`evals/AQUA_M2_WIKIDATA_TANKMATE_SUPABASE_PRIVATE_IMPORT_20261130.json`；原Reviewer/FieldAuthority/入缸安全门禁均未放宽。
## 2026-11-30 · M2 原来源批次：公开网页只读引用与正式库复用授权解耦
- 改原`build-aqua-m2-focus60-26-original-reviewer-intake-20261130.ts`及同一测试：26字段增加`referenceLinkCandidates`，优先把已有公开原页作为可核对、在对应回答处内联引用的候选，不再以整库商用复制授权阻断合法阅读与引用。当前6个字段位可提供精确原页链接；仍禁止复制网站受保护文本/表格、忽略站点条款或自动晋级Field Authority/PairRule。原26分流和既有Reviewer不变，8项负例PASS；0新批准/模型/生产写。用户界面实际内联引用渲染尚需独立验收。

## 2026-11-30 · 60鱼26字段 FishBase Comments / 原页权利 / Main Ref与Data Ref 严格对账
- 在原Reviewer 7条source-bearing与19条待匹配来源基础上，不扩308、不新建审批系统。复用本地FishBase v24.07完整`species.Comments/Aquarium keeping`、`refrens`和既有1998 BMELF差分：19槽对应12/13精确学名与18/19物种行，但真正对应空缺专业字段的直接定性候选只有`sp_0135/social_behavior` Ref6398与`sp_0473/territoriality` Ref12225，二者仍私有CC BY-NC且原出版社条款待核。`sp_0433`红鼻剪刀记录旧学名与现`Petitella rhodostoma`同物种候选，身份签核HOLD。
- TankmateChecker两鱼精确原页、许可条款、来源声明4页都真实读回SHA；本站CC BY4.0与出版物/上游版权、科学适用独立分开，不用群体研究样本数或旧德国建议冒充2026最低入缸数。Banggai护域性别研究仅记录DOI候选。无正式审核批准、无自动Reviewer重试、无生产或Paid API调用。26槽证据检验、原Reviewer越权负例PASS；RAG既有通过状态保持。证据`evals/AQUA_M2_FOCUS60_26_SOURCE_RIGHTS_FIELD_AUDIT_20261130.json`。

## 2026-11-30 · 3135 明确配对 RAG 真实问答 + 26字段原来源交叉差分
- WebCodex原会话恢复、正式预检PASS。找出RAG漏结论根因：明确两鱼的`livestock_change`安全路由未读取混养Domain；修复为仅直接配对问法复用原Domain、已审规则引用和安全替代筛选，保持实际入缸授权独立，不再让通用Writer对结构化风险猜测。真实本地SSE 3组结论/来源/任务QA均PASS，宝莲灯＋熊猫鼠pH边界解释由FAIL修到PASS；候选“保留/替换”明确而不加第三种鱼。合同测试4组＋正向门禁PASS，npm build PASS，编辑目标TS0错/全库历史46。
- 与原Reviewer 26槽、历史19数值、95合法来源三个报告精确交叉：两批19与26仅重合2槽，新可签核字段0；7旧线索/19待匹配原状态保留，FishBase NC及站点上游权利/适用条件未核不能自动批准。RAG其他泛题仍未完整验收、无云端/Production写入。证据`evals/AQUA_M2_FOCUS60_SOURCE_MATCH_AND_RAG_20261130.json`。


## 2026-11-30 · 混养引擎真实四档初筛／入缸分层与3135闭环局部验收
- 复用原Domain/Reviewer/Field Authority，无新增规则引擎。修复`compatibility-authority-guard`：保留明确风险、将26个基础字段有值但关键已审依据未就绪的假绿色配对标成谨慎；修正`positive-proof-gate`不可达分支TypeScript错误。UI提示区分真实风险与待审科学证据；新增240对抽样覆盖断言。
- 结果28/141/71/0，绿色关键审核缺口0；4指定组合3符合预期，宝莲灯＋熊猫鼠pH6.0边界谨慎HOLD。原入缸正向门禁与替代鱼筛选负例PASS，435对顺序一致；完整npm build PASS，目标TS0/历史48；3135桌面、390、1→8数量变更实测PASS。3135 LaunchAgent自动重启及桌面/390复验PASS；RAG真实模型答复未验。科学批准、云/生产写0。证据`evals/AQUA_COMPATIBILITY_ENGINE_SCREENING_VS_STOCKING_20261130.json`。

## 2026-11-30 · 60种混养实际2/3鱼、手机收藏刷新与26字段同原Reviewer批次完成验收
- 本地Chrome真选已审熊猫鼠+孔雀鱼/再加宝莲灯，原不足结论与6→9条来源、候选真实保存刷新、原6尾熊猫鼠保持；390px黑莲灯待审资料不足，来源、收藏刷新、不能入缸均实测PASS。未生成假绿灯。
- 现有`src/pages/CompatibilityAdmin.tsx`默认筛选60重点鱼26项，旧95、20、61、25、9保持历史切换；1280/390真实网页无JS错误及横向溢出。历史20浏览器测试已显式打开旧筛选。按原95目录+来源集生成精确26项待审CSV/JSON：14无记录、7旧unknown、5草案，7项来源适用性未核/19项仍需结构化来源净增；无第二Reviewer、无新科学批准或生产操作。原308批次+本次防越权测试PASS；修改TS错误0，隔离网页build PASS。证据`docs/05-validation/AQUA_M2_FOCUS60_REAL_BROWSER_AND_26_REVIEWER_INTAKE_20261130.json`。

## 2026-11-29 · M2新开发收敛为60个不同常见家养鱼ID，248种暂停
- 执行用户新决策（替代旧全308新增审核默认，不替代历史审计和安全）：显式唯一60种名单，按25群游/4胎生/9底层/6斗鱼迷鳃/10慈鲷/1金鱼/5海水；现有核心45已具备普通建档条件、15需补，原95直接专业缺口本轮仅26优先、余69暂停。创建`src/data/aquaM2Focus60.ts`，原全308/95报告保留。
- 混养页面只在**新候选搜索/推荐/种草**启用60范围，已存原住鱼、旧收藏图鉴/旧链接保留；真实1280和390浏览器PASS。新增活动命令`research:compatibility:m2-active`、`test:compatibility:m2-active`；8项风险/重复变异测试PASS、TypeScript本批目标文件0错误（全仓既存48错误）。不推送、不部署、不写科学字段或Production，0新增绿色PairRule。证据`docs/05-validation/AQUA_M2_FOCUS60_PRODUCT_SCOPE_20261129.json`。


## 2026-11-29 · M2 非商业原Reviewer第一次真实推理与严格格式修复
- 复用原7项FishBase CC BY-NC1998历史社群行为来源，选择历史学名精确的`sp_0134`和`sp_0472`构建原Reviewer两任务输入。仅第一项本地Ollama `qwen3.5:9b`真实发送1次，原始模型科学意见为insufficient；但JSON未包含`canPublishField:false`、`canPublishPositivePair:false`，引用中双空格被压缩，故按原契约记录无效且NO_RETRY，第二项没发、历史玻璃猫鱼旧账本保留。
- 在原Reviewer增补Ollama强制JSON Schema及仅空白可规范化的严格引文验证；数字、单位、连字符更改及权限字段缺失仍拒绝。真实失败回执离线回归与11负例PASS、旧308/95原门禁PASS、3个编辑目标TypeScript错误0；没有将旧失败回执篡改成PASS，0新增FieldAuthority/PairRule/Production写，95科学缺口仍保留。证据`docs/05-validation/AQUA_M2_NONCOMMERCIAL_FIRST_REVIEWER_RESULT_20261129.json`。

## 2026-11-29 · 修复非商业阶段CC BY-NC来源进入原Reviewer的执行口径
- 再次确认既存11/18正式产品决策已授权在符合许可的非商业研发环境中使用FishBase CC BY-NC 4.0，而非要求所有研究资料先取得商业使用权。本轮不创建新许可规则，不更改未来长期CC0/CC BY方向。将原7条BMELF历史同类行为来源固定为原Reviewer的非商业输入包和逐源记录，原Verifier 7/7 PASS、独立DuckDB七条原Parquet逐SpecCode及原文对照PASS；7条均保持未签核/不可变成最低鱼群数或正向PairRule，审批0、模型调用0、正式库写0。商业使用、专有站点批量复制和第三方政府报告全文依旧分别受限。验收记录`docs/05-validation/AQUA_M2_NONCOMMERCIAL_SOURCE_INTAKE_20261129.json`。

## 2026-11-29 · M2 19项基础数值来源真实取值与冲突隔离（待验收）
- 基于原95字段唯一批次针对19项温度、pH、缸体最小值做原物种页的逐字段证据记录，而非网站清单：13条具体网页数值声明覆盖7个字段位、其他12位本轮无精确记录。记录学名、原页、单位、值、适用场景和权利状态，禁止未经授权的正式字段或混养阈值。
- 确认中华花鳅温度两个网站值域与用途不同、方氏拟腹吸鳅缸体声明与推荐区间不同、Chaetodon auriga同一来源有110gal与500L冲突，公子小丑pH来源是繁殖实验非家庭缸容差范围。原FishBase非商业 Parquet 仅11/12目标学名对应且无这三项养护字段，不能当新商业字段。6项越权负例拦截、原95报告回归PASS；新Reviewer就绪0、正式批准0、缺口95、模型/生产写0。证据`docs/05-validation/AQUA_M2_19_EXACT_NUMERIC_SOURCE_CLAIMS_20261129.json`。

## 2026-11-29 · 95字段专业来源第二轮合规分流（受控候选，科学终审0）
- 使用原审核批次和39个物种ID重做95专业字段逐行数据源许可与用途交集，不重复已验证的文献；新增8项来源类别权利/适用范围筛查。检查FishTraits CC BY生态性状、Fishes of Australia CC BY3 AU物种页面、AquariDex禁止批量自动复制、Aqua Life站点条款非商用、TroPhish论文NC-ND与数据许可未签核、Aquareap/Aquarium Compass缺少商业再分发授权、ITIS CC0仅学名；**0条新增可批准养护字段**。
- 原2条TankmateChecker CC BY待审、7条FishBase历史NC来源仅线索、原玻璃猫鱼1条商用原Reviewer观察级待审分别隔离；95字段仍缺95。发现3组学名重复但`speciesId`独立、涉及14字段位，禁止按学名自动跨对象复制审核结论。交付95字段JSON、97条逐来源CSV；6项负向防越权回归PASS，原95批次PASS。未发收费模型、未改生产库/正式FieldAuthority/PairRule。证据`docs/05-validation/AQUA_M2_95_PROFESSIONAL_SOURCE_SCOPE_V2_20261129.json`。

## 2026-11-29 · M2原Reviewer非商业来源真实SHA校验正式本地接入（待验收）
- 使用WebCodex精确来源修复原`run-aqua-m2-independent-field-review.ts`，新增非商业来源实际文件字节、SHA、许可类型、路径、Parquet/PDF格式门禁；商业PDF原审查保持。7条BMELF非商业源+玻璃猫鱼商业PDF真实`--verify-only`均PASS，4负向拒绝及原全308鱼/95字段Reviewer回归PASS。0付费模型、0原Ledger写、0科学批准/PairRule/Production写；Parquet逐物种原文仍需独立核对，95字段未就绪不变。根TypeScript仍存其他48项报错。证据`docs/05-validation/AQUA_REVIEWER_NONCOMMERCIAL_SHA_FORMAL_20261129.json`。

## 2026-11-29 · Aqua全局设置侧栏恢复正式写入（待验收）
- 原主线6项既有未登记UI变更逐SHA核查、外置完整备份、真实Chrome源代码验收，按原Authority精确范围`--seal`为待验收并复跑正式`--preflight PASS`，未重置其他Dirty。
- 使用原WebCodex read_revision保护对`src/App.tsx`、`src/components/common/GlobalSettingsProvider.tsx`、`src/pages/Settings.tsx`完成17处定点正式写入，修正桌面侧栏的`/settings`跳页、反馈子视图和Provider顺序；保留旧路径直达、反馈表单、退出提示。真实Chrome五场景PASS，3个目标文件TS错误0，根项目尚有48项其他类型错误；未推送、未部署、无Production DB写入、无新M2科学批准。证据`docs/05-validation/AQUA_GLOBAL_SETTINGS_FORMAL_QA_20261129.json`。

## 2026-11-29 · 95字段许可来源批量匹配首轮
- 按95个直接字段/39种鱼审计现有候选和许可。TankmateChecker自有species table明确CC BY 4.0，精确匹配黑霓虹灯鱼`sp_0470/social_behavior`和铅笔鱼`sp_0473/social_behavior`；新增来源—字段待审候选1条，既有候选复核1条。铅笔鱼群养数量存在6/8/10冲突，未批准。FishBase NC、Fishkeep bulk reuse禁止、AquaInfo保留版权、Aquarium Compass许可未确认均不导入；AquaCompat此前30条语义不匹配候选不复用。0正式批准、95仍缺正式批准、0模型调用/生产写。报告`evaluation/product/aqua-m2-95-licensed-source-match-batch-20261129.json`。


## 2026-11-28 · Gong 2025完整摘要恢复并通过原始出版社PDF核验
- 从同一IOP出版社原PDF第2页`Abstract`至`1. Introduction`提取完整1564字符；PDF SHA保持`267376ced386d29c647f604fba66334bba73fb3fa1d0478b5b364b6ee407428b`，新passage SHA=`98862bfc0b9dbf24ae78fcbba55329a9058ac92073e1bf45063ce0e9660ddd30`。完整保留群体结构结果和低于25%氧饱和度的群游协调阈值。
- 原Reviewer verify-only、两份Publisher PDF证据核验、8项来源/许可负例与`npm run -s test:compatibility:m2-full-reviewer-precheck`PASS。本轮模型调用0，旧Reviewer Ledger SHA不变、仍2条尝试；修正后的新requestId已生成但未发送，任何新推理须另行明确授权。科学终审0、rights签核0、Field Authority批准0、PairRule0、Production写0。证据`evals/AQUA_M2_GONG_FULL_ABSTRACT_SOURCE_REPAIR_20261128.json`。


## 2026-11-28 · 原Reviewer切换本地Qwen3.5:9B，两条来源各一次无重试执行
- 用户明确授权后，原`run-aqua-m2-independent-field-review.ts`仅切换模型提供方到本地Ollama `qwen3.5:9b`（Q4_K_M、Apache-2.0），保留原Review任务、source SHA、Ledger和Field Authority。2次本地请求、0重试、0外部API/付费调用。Gong 2025任务原摘要摘录429字符截断且引文未逐字匹配，记无效HOLD、不重试；Smith 2023任务通过原契约，仅为source-scoped receipt，支持定性群游/社交观察，不支持精确最低群养数，生命阶段未证。科学终审0、rights签核0、FieldAuthority批准0、PairRule0、生产写0。回执`evals/AQUA_M2_LOCAL_QWEN35_REVIEWER_RUN_20261128.json`。下一步先补齐Gong摘录并重算SHA；再次请求须另行授权。


## 2026-11-28 · 免费额度与条款复核纠偏：ModelScope API-Inference非商业，本地Qwen3.5:9B候选
- 真实余额GET 200：250可用魔粒、冻结0、账号未禁用；模型页标1魔粒/次，但官方API-Inference限制明确为免费、非商业/非盈利服务，故不用于Aqua正式商业产品Reviewer。推理子域名TLS仍失败，未发送POST。原Mac Ollama `qwen3.5:9b`已安装运行、Q4_K_M，Ollama metadata及Qwen模型卡显示Apache-2.0；不静默切换，等待用户决定是否用同一原Reviewer执行器做两条本地质量验证。无模型调用/新审批/云写。详细证据`evals/AQUA_M2_FREE_MODELSCOPE_REVIEWER_RESTORATION_20261128.json`。


## 2026-11-28 · Aqua WebCodex恢复，ModelScope免费魔粒余额已核实，API-Inference TLS仍阻断
- 原Session恢复成功，`main` HEAD `500e60f9f84b5a9591f9e24e3c7267028fd05f5a`，原Authority preflight PASS（baseline `ffa891cbd7a678cf309f194452e5a90c41511ba90c53b45d8d35b2aa95d810c5`），未清理1,992项受保护Dirty。官方ModelScope OpenAPI余额查询真实返回available 250/frozen 0/enabled；模型页Qwen/Qwen3.5-35B-A3B为1魔粒/次；用户仅同意免费通道最多2次。配置精确走API-Inference，无`:DashScope`等Provider后缀。`api-inference.modelscope.cn` TLS从Runner出现ECONNRESET/SSL_ERROR_SYSCALL，因此没有发出模型POST；无Ledger、无模型调用、无字段审批。重新执行全308批量预检与专项负向测试PASS。证据`evals/AQUA_M2_FREE_MODELSCOPE_REVIEWER_RESTORATION_20261128.json`。后续只需恢复Runner网络后重查余额/源SHA，再最多2条串行no-retry审核。


## 2026-11-28 · 原Reviewer未授权收费门禁及308鱼95字段来源主题批量复核
- 使用现有原Reviewer任务、两个出版社原文输入和已保存source SHA测试，不触发任何ModelScope付费调用，校验模型配置就绪、历史尝试Ledger未生成且原`--verify-only`不写库。新增批量`triage-aqua-m2-existing-reviewer-95-source-scope-20261128.ts`与回归脚本，将95原字段直接差分接入已有308批次命令：61无记录、25unknown、9draft；2条已核实的文献主题误配被标作来源／字段范围不符，其余6草案保持原rights/source HOLD，1字段2源具备原独立Reviewer调用资格。未批准任何字段、未创建Reviewer队列、无PairRules或云写。`research:compatibility:m2-full-reviewer-precheck`及对应专项正负回归PASS，最终费用授权待用户明确许可（最多2次，绝不盲目重试）。报告`evals/AQUA_M2_308_REVIEWER_COST_HOLD_AND_95_TRIAGE_20261128.json`。


## 2026-11-28 · 上轮未封存308鱼→原独立Reviewer批量路由恢复，首批2 PDF原文准入真实验收
- 上轮未登记5处Dirty经原`--check-task-scope`确认均属于既有任务。完善旧全量字段匹配路由而未建第二套审批：`research:compatibility:m2-full-reviewer-precheck`一次执行308鱼×8=2464、95缺口分类，复用同1原玻璃猫鱼Reviewer，2篇已保存的CC BY原PDF证据按页提取真实学名/群游描述、文件SHA、许可说明；`run-aqua-m2-independent-field-review.ts`增加严格commercial开放许可合同与`--verify-only=true`PDF复查，默认不发起收费模型、不晋级任何字段。业务批准仍0，1字段2来源已具备独立Reviewer输入资格，其余8草案原文核验仍未关闭。
- 本地测试与回执：publisher PDF 2/2，原模型执行器自身PDF重读2/2；不实原文/许可证/学名/权限状态/文件路径等8项攻击负例PASS，重复请求Ledger保护PASS、完整`test:compatibility`PASS、`build:web`PASS。原正式Authority待本轮单独封存，未改Supabase/生产、GitHub和Vercel。见`evals/AQUA_M2_308_ORIGINAL_REVIEWER_PRECHECK_20261128.json`。


## 2026-11-28 · 全物种308鱼一批差分，95直接缺口同一个原Reviewer入口
- 使用现有308鱼/2464核心字段状态、10来源注册表、原95科学缺口及保留的20优先子批，不另起库/采集器/科学Reviewer。新单次命令`npm run -s research:compatibility:m2-full-catalog`校验本地3源SHA并生成完整308对象的字段表、现有Source Registry预审、95字段来源/权利/科学待审分流和Admin安全投影。基线1271reviewed/1193unready（728身份领域+370品系+95直接科学）、39鱼95缺口（61无记录25unknown9draft），6个字段已有独立开放许可声明但最终商用/科学均未授权。
- 将原管理端20项合入95同批次并保留优先20过滤，不新增审核按钮；1280/390真Chrome 5筛选计数20/95/61/25/9、展开来源链接、0JS异常、0窄屏横向溢出PASS。`build:web`、完整差分单测及原混养回归，安全/权利负门禁继续隔离；审定字段净增0、PairRule0、生产写0。证据`evaluation/product/aqua-m2-full-308-batch-20261128.json`及`src/data/generated/aqua-m2-95-field-review-batch-20261128.json`。


## 2026-11-28 · 原玻璃猫鱼两份受保护原始论文出版源SHA 2/2核验／取消旧阻断
- 复用原单一Reviewer任务及其原2份官方PDF，直接对受保护文件计算SHA-256与原来源manifest核对全部一致，且Aberystwyth University研究记录与MDPI期刊文章页各自声明CC BY。更新原`m2GlassCatfishSocialBehaviorDraft`中过期“出版社原件未核验”描述，不变更状态draft/resolution=null或下载/复制原PDF；在现有20项管理页显示来源SHA已核、不要重复下载、剩余独立科学/记录级Rights签核。PC1280/手机390真实网页及原1任务2PDF否决门禁PASS。
- 源记录最终权益仍`rights_verified=false`，`authorized_use=unverified`，没有自签科学结论；来源仅支持同种群游/条件性福利，不支持最低群数或混养绿灯。M2总95缺口61/25/9，正式批准0、PairRule0、生产和云写0。证据`evals/AQUA_M2_SP0458_PUBLISHER_ORIGINAL_RIGHTS_SCOPE_20261128.json`。


## 2026-11-28 · Aqua M2首批20个既有审核字段集中管理端与真实双尺寸验收
- 在现有`CompatibilityAdmin`专业字段审核入口内，添加从原`CatalogFieldReviews`和`catalogReviewSourceCandidates`派生的**只读20条集中核对列表**；首批包含9条原draft、11条旧unknown（5pH、5tank_size、1social_behavior），各条提供精确物种ID、字段、原引用（可链接时）、原审核状态及下一科学/版权核验动作。无第二套Reviewer、无新审批按钮、无覆盖用户混养判断。
- 真实独立Chrome桌面1280/手机390打开本地`/admin/compatibility`，均20/20、展开/证据链接/零页面异常PASS，390px无水平溢出；Vite正式Web构建、原`npm run -s test:compatibility`、原玻璃猫鱼单任务两PDF防伪回归PASS。全库`tsc`存在既有历史测试/归档错误，针对本次新增TS/页面两文件聚焦检查0新增错误。管理端在无登录配置的本地预览中原保护收件箱仍不可读，不绕过认证。
- 证据`evals/AQUA_M2_FAST_20_EXISTING_REVIEW_ADMIN_20261128.json`。95原缺口保持61/25/9，科学正式批准0、PairRule0、Supabase/GitHub/生产部署写入0。


## 2026-11-28 · CC0来源三鱼数值交叉核对／撤销两个无法成立的硬最小群数
- 原FieldReview草案：`sp_0106`草绳恐龙鱼源站最少2尾缺可信科学阈值，FWS US政府2018 Reedfish ERSS p6引用Miedler1999为无明确社群制度，仅缸内可聚集，故待审mode改`variable`、最低null；`sp_0134`燕子美人编辑8尾与ANGFA5+、Aquagreen养殖6+及DSS8+交叉冲突，待审保留group、最低null；`sp_0472`企鹅灯站方6尾/更好8+与Seriously Fish参考6+/10+吻合，仍仅待审6尾。外部专业版权受限来源只引用供Reviewer对照，不复制内容、未经许可不入库。
- 新字段正式批准/PairRule均0，95缺口61无审核/25unknown/9draft不变；原网页Mac429使原HTML SHA/rights签核HOLD，独立科学Reviewer及新字段2/3鱼网页未通过。原玻璃猫鱼1任务2论文不动，证据`evals/AQUA_M2_CC0_THREE_SPECIES_SCIENCE_CROSSCHECK_20261128.json`；无云写/部署。


## 2026-11-28 · Aqua M2取消授权采购等待、首批CC0编辑性专业养护3物种批量接入
- 依用户新决策取消Seriously Fish等需专有批量书面授权数据库的申请/谈判前置；保持商用许可+科学适用审核双门禁，禁止重新复制FishBase CC BY-NC/受限Seriously Fish到商用库。
- 原95直接科学缺口按准确物种ID在AquariumHQ自有CC0编辑养护来源找到`Erpetoichthys calabaricus` 2+、`Iriatherina werneri` 8+、`Thayeria boehlkei` 6+（较佳8+）三条明确家庭缸群体建议，原`CatalogFieldReviews`一次新增3条`draft`而非3条approved。来源科学置信度/编辑意见及原HTML SHA缺失明确HOLD，不进入runtime/PairRule。原`sp_0458`玻璃猫鱼Reviewer任务1/2论文未重复。差分61无审/25unknown/9draft/正式批准0，完整兼容回归PASS，证据`evals/AQUA_M2_OPEN_CC0_HUSBANDRY_BULK_20261128.json`；未生产数据写入、GitHub推送或部署。


## 2026-11-28 · 首条明确家庭缸群养数字建议字段／专业数据库商业许可申请准备
- 对原65个未建Review的混养专业字段实际来源匹配，新增`sp_0473/Nannostomus beckfordi/social_behavior`原Field Review `husbandry_decision`草案；原站TankmateChecker写出6+同种群体，但DSS 8起/10+理想、Seriously Fish 10+理想，独立科学Reviewer及多源条件判断未完成。公开CC BY4为本站声称的自有物种数据表许可；因其作者还参考非商用FishBase和书面许可Seriously Fish，字段最终版权及上游独立性需确认；原Mac网页TLS异常无法验证原HTML SHA。不能赋予6正式运行权限或新PairRule。
- 原玻璃猫鱼`sp_0458`仅扩充`getCatalogReviewSourceCandidates`同种养护来源，不新建Reviewer、不复制既有2篇PDF；严格负例测试PASS。M2状态由65无Review/25unknown/5draft更新64/25/6，95直接缺口仍95、正式批准0。准备三方商业批量授权英文联系稿，均未发送，未取得报价、正式许可或购买条款。范围及证据：`docs/05-validation/AQUA_M2_BULK_DATA_LICENCE_OUTREACH_20261128.md`、`evals/AQUA_M2_OPEN_CC_BY_HUSBANDRY_SOURCE_AND_LICENSE_20261128.json`。完整混养回归PASS，无云端数据库/GitHub/Vercel写入。


## 2026-11-28 · Aqua正式本地混养两/三鱼真实网页闭环与历史验收断言恢复
- 原唯一工作区WebCodex Session`wc_sess_gBx8TZhizieTyE45`恢复；Authority PASS；本地Vite3000/API8787 HTTP200。定位独立混养页未传`onSaveToWishlist`时多鱼候选点击仅显示“已加入草稿”却不持久化；复用原`addSpeciesFavorite`真正写入原LocalAppState收藏，明确不修改鱼缸；修复三鱼来源证据标题仅前两鱼的错误。
- 原浏览器脚本更正过时的绿灯/直接入缸预期：真实1280px两鱼/三鱼`insufficient_data`带6/9条来源，两个候选实际保存并刷新读回，原鱼缸不变；390px真实身份HOLD品系未误入缸，候选保存刷新PASS。8组真实鱼旧预期已与现有GH硬阻断及直接配对正向证据门禁对齐，完整兼容回归PASS。未扩大专业来源导入、科学或版权审批，M2新增批准字段/PairRule均0，95缺口未变，未云写/部署。证据`evals/AQUA_M2_EXISTING_FIELD_TWO_THREE_BROWSER_20261128.json`。


## 2026-11-28 · 首个实际水族箱研究CC BY4来源绑定原husbandry_decision草案（不预判正式字段）
- `sp_0060/Sphaerichthys osphromenoides/social_behavior`新增原CatalogFieldReviews待审，Springer Zworykin等2024 DOI`10.1007/s10641-024-01530-5`，出版社PDF 1,661,238字节 SHA`02eab304b1abb1f2f8cef19d40759417fa377a897eca3585036370b4291268d9`，版权许可CC BY4（后续单条使用权独签待办）。真实水族箱繁殖观察，但不能把4–13实验群规模、54–120L实验缸容积、25–27℃/pH5.5–6.5实验条件误作最低养殖数/通用安全范围。
- 该科学适用性需要独立Reviewer判定，字段仍`proposedValue=null,status=draft`；相同学名`sp_0136`未继承；原玻璃猫鱼`sp_0458`仍仅1任务2篇PDF；95原缺口现在65 no_review/25 unknown/5 draft，批准字段0、PairRule0。新增防伪科学批准和重复身份来源反例，未推动生产/云数据。证据`evals/AQUA_M2_FIRST_CAPTIVE_HUSBANDRY_SOURCE_REVIEW_20261128.json`。


## 2026-11-28 · 首个真正CC BY精确原始专业研究单字段候选接入原Reviewer入口
- 来源：Nunes等2023 PeerJ 11:e15503 / 10.7717/peerj.15503，CC BY4；真实获取NCBI PMC10289084原完整文章BioC XML 169069B及SHA`8f1185bb...6048a6b`，两处抽样/迁徙段落独立SHA。目标`sp_0061/Semaprochilodus insignis/social_behavior`此前在67个无Review槽中，沿原CatalogFieldReviews和原CatalogReviewSourceCandidates新增**一项research_observation草案**，不建立第二字段库/Reviewer队列。
- 严格禁止将野外遗传群体、迁徙/群游解释成家庭鱼缸最少群数、跨种安全、领地或捕食规则；保持`minimumGroupSize=null`，无自动批准。相同学名`sp_0137`未继承；现场新分流66无Review/25 reviewed_unknown/4 draft，95正式核心缺口不变、科学批准0、PairRule0。原玻璃猫鱼任务和2篇PDF不变；正式科学与记录级使用权签核未获得。证据`evals/AQUA_M2_FIRST_CC_BY_EXACT_SPECIES_SOURCE_INTAKE_20261128.json`，无远端数据库/推送/部署。


## 2026-11-28 · Aqua M2 67/25批量字段来源与旧审核失败关系精确分流
- 新建只读、可复跑`aqua-m2-field-gap-67-25-triage-20261128.ts`及独立负例，动态从原95槽/原FieldReview提取67无审核记录、25 unknown理由/原引用、3原draft；审查缺口按具体猎物方向/阶段、缸体阈值、pH单点、繁殖期领地与永久攻击区分。不会生成新Review或自动授权混养规则，已有sp_0458唯一任务2篇原出版PDF继续field_review。
- 实际取回Zenodo TroPhish v1（CC BY4）完整原CSV12,228,360B/54,750行，发布方MD5`027e93640c88010fc302e161f2dba9a0`严格一致；14个无Review捕食槽对应13独立学名精确匹配0，本次导入0。Dryad2026 CC0群游数据原metadata+文件SHA核验，源CSV HTTP401未下载，净增0。正式证据`evals/AQUA_M2_67_25_SOURCE_FIRST_TRIAGE_20261128.json`，未云写、未发布。

## 2026-11-28 · M2 95专业字段的本地科学审核与真实云端来源跨层差分
- 实跑308鱼95缺口对应的原CatalogFieldReviews字段状态：67无审核记录、25 reviewed_unknown、3 draft，0 approved；再只读查询真实Aqua Supabase 9批/624来源行/278私有候选且全部scope_hold、已核权来源批次0。以stable catalog_key+field_key精确关联仅7槽9候选、88缺口槽无私有对应项，区分3条开放许可候选与6条NC历史候选。
- 实际Aqua本地Web3000/API8787 HTTP200，未经认证GET管理员审核端点401；服务已恢复但授权身份正向读回依然未验。逐字段基线引用和分路记录在`evals/AQUA_M2_95_GAP_CROSS_LAYER_TRIAGE_20261128.json`。无重复来源抓取/云写/Field Authority提升/新PairRule/远端发布。


## 2026-11-28 · M2的95项专业缺口开展两来源批量实测且保留零净增结论
- 正式工作区原Authority `--preflight PASS`，以原308鱼×8差分为基线，39目录对象、36唯一学名、95直接专业缺口。通过原代理真实验证Fast Aquatics目录1472条/491165字节和源SHA，20种学名名称文本命中，但目录索引与商家泛化页面不是可直接用于FieldAuthority的逐字段科学证据。
- GloBI针对22个不同`predation`学名22/22真实API调用成功，其中4个仅泛鱼纲`Actinopterygii`猎物、无特定猎物/阶段及源论文标题；两查询最多取70行，明确不是完整不存在性断言。无可直接批准新字段，不写私有来源/生产、不改变已有`sp_0458` Reviewer任务，不新增正向PairRule。
- 本次有界来源筛选证据`evals/AQUA_M2_BATCH_SOURCE_SCREEN_20261128.json`；后续仅审核明确净增的许可结构化字段并保留科学/版权人工签核。

## 2026-11-28 · Aqua M2 原守卫隔离构建及Chrome 390/1440真实产物负向验收
- 正式Authority起始PASS，HEAD`500e60f9`不变，可用空间恢复约16GiB。原Vite原图片发布Guard在项目内`dist/aqua-sp0458-qa-20261128`构建PASS，产物约277MiB，未批准图片0，旧正式dist未覆盖；Review Inbox原1任务/2来源/9反例与全混养回归PASS。
- 实际Chrome载入编译后的Aqua管理页：390及1440视口HTTP 200、专业待审区域正确显示、JS错误0、横向溢出0，8787未启动时正确展示“待审任务尚未可读取；不代表已经批准”。静态预览Job受控停止；没有伪称已完成真实管理员API正向读取。
- 管理员API启动请求被Host安全门禁拦截，真实鉴权/科学与权利签核及正式Field Authority仍HOLD；未Git提交/推送、未部署、未生产DB修改。机器证据`evals/AQUA_M2_SP0458_GUARDED_BUILD_CHROME_20261128.json`。


## 2026-11-28 · 原Authority PASS与玻璃猫鱼审核入口真实浏览器负向验收
- 原正式预检真实PASS：HEAD`500e60f9`、原6文件SHA准确、3381条本地已登记变更，原回执`待验收`；RAG单来源问题回归PASS，过滤桶异响问题焦点测试FAIL，不能视为RAG质量放行。
- 专用Aqua Vite端口5518在真实Chrome 390/1440视口显示只读审核区域，无页面JS错误或横向溢出，管理员API未运行时拒绝伪造已批准内容；并非已完成真实鉴权正向API读回，Vite QA Job已受控停止，未触碰FSNow 5173。
- Mac仅剩数百MiB可用存储，默认完整构建涉及264MiB public，未冒险执行；保留原图片发布保护、没有Git提交/推送/云写入/部署。科学/权利Reviewer签核、原FieldAuthority审批及两鱼/三鱼保存刷新未验。新证据`evals/AQUA_M2_SP0458_ADMIN_BROWSER_AND_AUTHORITY_20261128.json`。


## 2026-11-27 · M2 玻璃猫鱼同一真实候选进入原Reviewer字段审核
- IOP/Gong 2025、Virginia Tech/Smith 2023 原始PDF已通过本机字节SHA和PDF.js原文页验收，来源留存`/Users/chuchu/Aqua-Recovery/2026-11-27-sp0458-sources`；出版文件 SHA 分别为`267376ced386d29c647f604fba66334bba73fb3fa1d0478b5b364b6ee407428b`和`49e04c475bcceecef4e857e97d5ef4dffde285e9f5bf2dabd3bc73f330b92178`，不再混用导入行SHA。
- 原任务`research-review-6a61099631b78e794b23`唯一保留、现有原队列`source_snapshot_retry`→`field_review`；科学和最终记录权利签核仍HOLD，原`CatalogFieldReviews`草案保持未批、云端两条`scope_hold`及正式reviewed0不变；实验每群5条不得当饲养最低数量。队列回归与4个篡改负例及完整混养回归PASS；未有云端写入、Git推送或正式部署。证据`evals/AQUA_M2_SP0458_ORIGINAL_PDF_TO_FIELD_REVIEW_20261127.json`。


## 2026-11-27 · Aqua RAG 四项未登记修改的精确SHA保全与受控Authority恢复
- 用户明确授权仅处理4个`UNREGISTERED_DIRTY_CHANGE`：`scripts/aqua-rag-m0-typed-runner.ts`、`src/components/care/CareAnswerView.tsx`、`src/components/care/CareQaExecutionTimeline.tsx`、`src/components/care/CareQaPanel.tsx`。原HEAD未动、前后SHA逐一匹配，四份源码、旧基线及回执、tracked diff全部另存项目外`Aqua-Recovery/2026-11-27-rag4-authority-recovery`，无删除、回滚、Git提交、云端写入、发布。
- 现有3项离线测试PASS，正式`PASS_TASK_SCOPE`通过；全局lint当前35条诊断（其中被登记的typed-runner仍2条），CareQaPanel隐藏未核实来源警示／quality不足提示有发布风险，真实双视口浏览器与RAG新题质量仍HOLD。此次只进行**待验收**完整性登记，绝不视为RAG产品完成或科学/操作授权。正式回执证据：`evals/regression/AQUA_RAG4_AUTHORITY_EXACT_SHA_RECONCILIATION_20261127.json`。


## 2026-11-27 · M2 sp_0458 两条Supabase真实待审来源交接原Reviewer任务队列
- 不再更换研究候选。只读核对Aqua云端两条`sp_0458/social_behavior`原始candidate UUID、来源行UUID、导入SHA与精确学名；在**现有**`compatibility-research-review-queue.v1.json`生成1个可恢复、可幂等的真实任务，原队列0→1。
- Mac访问这两条原DOI出版物SSL超时，导入行SHA不得冒充出版原文SHA：任务严格标记`source_snapshot_retry`而非`field_review/reviewed`；验证未授权rights伪造被拒且不产生正式Approval/PairRule/生产写入。
- 正式新字段0、科学Reviewer尚未审核，下一步仅继续同一队列任务的原始来源快照→审核→Field Authority链路。证据`evals/AQUA_M2_SP0458_REAL_IMPORT_REVIEWER_HANDOFF_20261127.json`。


## 2026-11-27 · M2 sp_0458 云端真实读状态与DB部分字段前端桥接
- 已真实只读查验AquaGuide Supabase：sp_0458物种published，Gong/Smith两条CC BY私有social_behavior候选均scope_hold且rights_verified=false，正式Field Authority批准记录0。
- 后端既有compatibility-bootstrap已输出经过发布身份和审源的fieldAuthorities，前端Registry未消费且Git快照优先可能遮蔽DB新增；已沿原链路补齐字段验证、Runtime来源、局部行为风险、版本指纹与Git完整Profile优先下DB部分字段读回，不添加新表或第二套API。
- 本地官方Bootstrap形状正负测试对1/2/3条及2/3物种PASS，伪造未审来源拒绝，仍insufficient_data/不能入缸，原test:compatibility完整435对PASS；项目lint既有其他TS问题35条，本轮路径0条。云端审批/网页390与1440/真实鱼缸保存刷新仍OPEN；无任何云写或发布。证据`evals/AQUA_M2_GLASSCATFISH_DB_PARTIAL_AUTHORITY_BRIDGE_20261127.json`。


## 2026-11-27 · M2 原CC BY私有待审来源→产品单字段消费通道
- 转向具有两篇独立CC BY公开来源与原私有Supabase待审记录的`sp_0458/social_behavior`，而不是让2008未确认权利的`sp_0025/territoriality`成为首条阻断项。
- 修复原Domain对已审但未确定最低群体数量的群游专业字段不显示任何有来源内容的问题。1/2/3条与2/3物种隔离审批fixture均出现两条精确出处且不推广数字最低数量、正向混养或入缸许可；真实draft不显示。`npm run -s test:compatibility`全部PASS、435对对称性不变。
- 实际新增正式批准字段仍为0，独立科学及记录级使用权签核/正式SQL读回/390px+1440px网页保存刷新均OPEN，未作Production或远端写入。机器证据`evals/AQUA_M2_GLASSCATFISH_FIELD_CONSUMPTION_20261127.json`。


## 2026-11-27 · M2首条专业字段的条件性风险消费已打通（仅隔离模拟）
- `sp_0025/territoriality`通过本地暂存的审核fixture时，在正式Domain和产品风险说明中呈现“配对形成后同种攻击可能增加”，可独立于尚缺失的其他核心字段；总体`insufficient_data`与禁止入缸不放宽。
- 修复两处First Divergence：单字段审批后的值未进入Domain行为特征；资料不足时已审条件性风险不进入关键说明。多种鱼场景又发现不相关物种来源混入，新代码限定条件性风险只能挂接本物种字段级受审来源。
- 完整`npm run -s test:compatibility` PASS，35条旧RAG/历史TS错误未变更，5个本轮代码/测试文件0条TS错误。此轮无具名科学与Rights签核、无正式字段提升或真实网页保存/刷新验收；生产、GitHub、Vercel均未写。证据`evals/AQUA_M2_BANGGAI_PARTIAL_FIELD_CONSUMPTION_20261127.json`。


## 2026-11-27 · M2首条实际饲养字段候选 sp_0025
- 锁定`Pterapogon kauderni/territoriality`：2008专业水族养护指南源SHA及精确物种已核，支持有条件同种配对攻击风险；原CatalogFieldReview/SourceCandidate登记`draft`，纳入`test:compatibility`，两鱼三鱼真实服务负例PASS。
- 来源使用权与独立科学Reviewer均未签核，新增正式批准字段和正向PairRule均为0；不更改生产或发布。机器证据`evals/AQUA_M2_FIRST_REAL_HUSBANDRY_FIELD_BANGGAI_20261127.json`。原sp_0470实验观察退出首条决策字段P0。


## 2026-11-27 · sp_0470 独立科学与使用权审核请求材料
- 在既有M2来源签核证据中加入源DOI/SHA绑定、观测结论边界、实签所需问题和公开核验的潜在外部专家联系渠道；另保留原论文作者联系方式作为研究澄清用途，明确非独立Reviewer。
- 未外发邮件；未取得Reviewer同意、签名或正式批准，不产生任何观测发布或混养权限。没有更改业务规则/科研字段或远端部署。


## 2026-11-27 · M2 sp_0470 真实浏览器负例与正式交接
- 按 Aqua `AGENTS.md` 重读正式 Authority；HEAD `500e60f9`，预检 PASS。Chrome 390/1440px 实际图鉴详情可见、未获签核研究观察隐藏，JS 错误 0；保留早期 Playwright 内置浏览器缺失/导航超时记录。
- `npm run -s test:compatibility` 完整回归、研究准入和草稿保护测试 PASS。独立科学及记录级版权实签未取得，新增正式科学字段及正向 PairRule 均 0，M2 仍 OPEN。
- 证据 `evals/AQUA_M2_SP0470_REAL_CHROME_NEGATIVE_AND_HANDOFF_20261127.json`；未改运行时代码、不写生产数据、不提交或部署。


## 2026-11-27 · Aqua 日常开发持续授权

- 增加任务内写入检查。已授权任务使用固定基线和精确文件清单连续开发、测试，任务结束后统一登记。

## 2026-11-25 · M2观察与饲养用途FieldAuthority链路审计
- 正式M2 Session已证明目前单一approved社群字段同时进入SpeciesKnowledge展示和Compatibility字段覆盖，缺少研究观察display-only权限。sp_0470草稿负例、原字段审批/持久化、M1M2三鱼回归PASS；没有实施新分层或授予饲养权限。建议原FieldAuthority不动，新增隔离的观察展示入口，先跑N=16误用和2/3鱼不变负例。证据`evals/AQUA_M2_FIELD_AUTHORITY_OBSERVATION_VS_HUSBANDRY_AUDIT_20261125.json`，原Science/rights签核与Production仍HOLD。

## 2026-11-25 · M2 sp_0470 研究群游与商用许可单字段复核
- 原Zenodo数据CC BY4使用条件、27CSV/SHA/ZIP及论文研究范围重新核验，本地全套混养回归PASS。N=16仅实验规模；没有独立科学/最终权利签核则保留`draft`，已批准字段0、新增PairRule0、新真实网页验收NOT RUN、无Supabase/GitHub/Vercel写入。证据`evals/AQUA_M2_SP0470_CCBY_SCOPE_AND_HUMAN_SIGNOFF_GATE_20261125.json`；下一步正式签核后进行原FieldAuthority与真实两鱼/三鱼网页验收。

## 2026-11-23 · Aqua M2恢复可用HTTPS科研下载，正净增商用来源实际入Supabase私有层
- 定位Clash Verge Fake-IP正常但原选节点对科研域名SSL超时；经只读节点检验和受控临时路由切换恢复官方Zenodo访问，每次恢复原路由。Dryad CC0只取得元数据，文件接口HTTP401/403不重复重试；实际成功下载`zenodo.org/records/17141691` 27份研究图表CSV共1.54MB，官方原始MD5全PASS、CC BY4.0、原元数据和本地重打包SHA有证据，三份总646MB全轨迹未下载。
- 沿原M2批量门禁把第10个来源纳入308鱼95直接缺口真实差分，发现sp_0470群游行为第1条可商用来源净增（此前历史来源FishBase/BMELF为非商用）；该字段仍科学待审，更新缺少商用直达来源数94→93，正式已审缺口95维持。直接对既有Supabase`aqua_import`私有写入并幂等复核9批624行278候选；public486鱼/21PairRule与科学FieldAuthority均未改。
- 独立本地Qwen9B源范围PASS但否定实验N=16最低饲养数/领地/正向混养；原Catalog字段草案登记、专项和完整混养QA、本地Vite构建PASS。正式网页新增科学字段结果需要独立版权/科学审核后另验，GitHub/Vercel未发布。证据`evals/AQUA_M2_ZENODO_REAL_COMMERCIAL_BULK_POSITIVE_STAGING_20261123.json`。

## 2026-11-23 · M2正式启用商用来源批量筛选+净增+风险分层执行入口
- 用户要求不再逐篇找鱼。基于已有308鱼/95专业真缺口，新建唯一数据源注册清单与批量CSV/JSON哈希核对、精确身份/字段语义、非商用隔离/禁止整库来源HOLD、风险预审脚本并接入原`test:compatibility`，未建立第二套物种库或放宽Reviewer。
- 真实运行9源初筛：AquaCompat29与TankmateChecker99共128行合法存量数据，精准新的直接字段0，自动阻止0收益私有上传；前轮玻璃猫鱼CC BY双源只覆盖1个未审核心候选，旧政府6项非商用历史HOLD。生产Supabase只读8源批次/623源行/277待审，public486/137/field reviews0，正式本轮增量0。Mac HTTPS五站超时或重置，远程合法新增大源尚未取得；完整混养QA PASS，真实新字段2/3鱼网页验收OPEN。
- 证据`evals/AQUA_M2_COMMERCIAL_BULK_SOURCE_FIRST_GATE_20261123.json`；用户已授权继续现有项目业务，但本轮无数据库写、GitHub push或生产网页部署。

## 2026-11-23 · M2玻璃猫鱼字段CC BY双源进入Catalog草案审核，非正式签核
- 复用现有2条Supabase`aqua_import`学术来源，沿唯一`CatalogFieldReviews`和`getCatalogReviewSourceCandidates`新增`sp_0458/social_behavior`一条draft与两个同字段引用；无原文出版SHA与独立人签，字段不进已审名单，无最低群数、PairRule或正式鱼缸判断新权限。
- 本地Ollama`qwen3.5:9b`独立源范围QA PASS_NONAUTHORITATIVE，代码反例测试和正式混养回归PASS；其他94缺口本轮只对目标来源许可/作用范围做样本预筛，不把不合法或不相关的材料当可商用补齐。证据`evals/AQUA_M2_GLASSCATFISH_OFFICIAL_DRAFT_AND_REMAINING94_TRIAGE_20261123.json`。未有新云端写入/GitHub/Vercel。

## 2026-11-23 · Aqua M2首条CC BY真实未审核心字段来源成功暂存
- 云端AquaGuide既有`aqua_import`精确插入`sp_0458 Kryptopterus vitreolus/social_behavior`的Gong2025研究及Smith2023综述两条CC BY来源，2批次/2源行/2个`scope_hold`，重复SQL幂等、源SHA/身份/民用RLS读回PASS；正式科学批准0、PairRule0、公开物种/远端部署未变。SHA明确标记为**精简整理后JSON**，不是未取得的publisher原PDF，法律/科学仍待独立签核。
- 用户要求实际补齐入库，本轮完成1个原来无候选的真实专业缺口的来源输入而非一套预制回答；其他94核心槽仍需开放来源。已执行`npm run -s test:compatibility`PASS，证据见`evals/AQUA_M2_CCBY_KRYPTOPTERUS_PRIVATE_IMPORT_20261123.json`。


## 2026-11-23 · Aqua M2字段级许可双轨分类，非商业来源隔离
- 用户明确采纳可商用CC0/CC BY长期正式底座、CC BY-NC非商业独立阶段层及图片独立审核，新增Decision-ID AQUA-M2-DUAL-TRACK-LICENSE-20261123、RULES与ACCEPTANCE；唯一产品M1→M2优先级不变。
- 生成308×9共2772字段的许可线索与科学状态分离CSV/JSON，锁定原始研究快照SHA及回归测试；未自动签发任何商用/科学/图片/PairRule许可，未动生产数据库、远端或旧审核规则。已审结果不等于权利清除，下一阶段为真实来源/逐记录许可核验与领域适用性审批。

## 2026-11-23 · L240领地行为精确source draft与长鳍不同谱系限制、六鱼现代来源商业许可门禁
- 原`sp_0201` L240的直接身份已有正式approved，本次不重做身份研究；以ScotCat专属L240源登记1条`territoriality` **draft**，只描述同种领地冲突可能，不套用其他L.galaxias缸长/跨种攻击/正向入缸许可。原`sp_0172`长鳍白云金丝JSE2026基因组研究明确长鳍来自不同野生谱系，更新原identity草案条件，与OATA明确涵盖长鳍品系的同种≥5条专业建议分离；无盲继承。
- 本地Ollama qwen3.5:9b三条来源范围二审PASS，但原网站字节SHA、专家与使用权签核未完，**没有正式科学审核通过**；回执`evals/AQUA_M2_LONGFIN_L240_SECOND_SOURCE_QA_20261123.json`。另找到Seriously Fish六物种专业链接，现行版权重用政策明确商业项目即使改写物种数据也要书面许可，历史六行在私有Supabase全`scope_hold`，无复制网站正文/图像。`evaluation/product/aqua-m2-six-modern-social-licensed-source-screen-20261123.json`。
- 完整混养回归+Vite本地构建PASS；新正式字段0、新正向PairRule0、正式生产写0、Github/Vercel不动；整体证据`evals/AQUA_M2_LONGFIN_L240_MODERN_SOCIAL_SOURCE_GATE_20261123.json`。后续仅合法来源/最终科学审批→原FieldAuthority→实际两三鱼网页验证。


## 2026-11-23 · 43缺桥对象核实后实际40无身份纪录，L240已有direct approved身份；六项德国旧社群来源正式不放行
- 与上一轮308×8、728身份HOLD、370品系字段HOLD的统计口径一致；进一步用现有`CatalogFieldReviews`源审核状态逐项交叉43个“缺canonical身份桥”对象，确认**40从未有identity审、1个sp_0172为两项draft、1个sp_0173已有reviewed身份但原源核实准入未通过、1个sp_0201 L240已有真正approved的直接身份**。过去把43当作“43全部缺审核身份”的说法不准确。本轮改原本地身份/品系差分CLI和回归断言，按源记录实际状态分流、不改已有生效Catalog身份。
- 独立核查Hessen官网原始版权声明：未经编辑同意禁止将网站内容在其他电子出版物/网页重新发布，下载文档可私存但不得提供网页交互式公开副本；FishBase旧结构化记录仍是CC BY-NC。六项BMELF1998“Gesellig”仅支持历史一般社群型，不支持2026固定最低群数/现代科学签核/绿灯PairRule。为六项建立单独明确的正式准入否决说明`evals/AQUA_M2_BMELF6_RIGHTS_SCIENCE_RELEASE_HOLD_20261123.json`，留在私有暂存，不写公库。sp_0172原三来源Mac现场HTTPS再次TLS EOF，原始网页SHA无法现场取得，其已有两项身份及群居草案不能提升reviewed。
- 现行混养完整回归及原Authority测试PASS；新增正式科学/身份字段0，新增正向PairRule0，没动Supabase生产/私有、GitHub/Vercel。接下来必须拿第一个合法完整原始源加独立审批，再在旧混养引擎和真实2/3鱼网页中验收实际科学增益。


## 2026-11-23 · 首个真实品系直接科研来源接入现有Catalog审核入口，不绕过字段许可
- 43个缺少reviewed CanonicalIdentity的品系中，`sp_0172`长鳍白云金丝找到2026 JSE`10.1111/jse.70042`基因组科研确认`Tanichthys albonubes`长鳍品系，OATA明确含长鳍品系及≥5同种饲养建议，Aqua Imports以长鳍物种名出售；三处独立专业来源登记为`draft`，并非新科学批准。正式`catalogFieldReviews`聚合器接入两条`draft` identity＋social_behavior提议；新独立回归核对3个来源仅候选、0可验证的approved、0 canonical桥、0可继承事实，老GloFish同属品系不能因此自动放行。
- Mac原publisher直接抓取三家网页均TLS EOF，不能伪造HTML SHA/版权使用权签核；旧1998德国BMELF六条仍按版权NC和历史适用性保持scope_hold。正式混养回归+Vite构建PASS；本次未向Supabase的public及私有暂存写入，未提交GitHub/Vercel。依据`evals/AQUA_M2_FIRST_EXACT_VARIANT_SOURCE_REVIEW_20261123.json`。**M2正式新增科学字段仍0、产品增量未验收**。


## 2026-11-23 · M2两主线开始实执行：91身份边界、370品系逐字段治理和6条社群事实第二模型源审
- 实际现行308鱼/8核心2464字段重新读取Runtime和现行Canonical Registry并与之前GBIF 308快照逐项验证；新`scripts/aqua-m2-identity-variant-review-triage-20261123.ts`生成精确队列：身份HOLD91鱼/728槽（58个品系身份、11父物种身份、12学名、7贸易名、3商业杂交），品系57对象/370字段（43对象303无已审canonical；13对象63字段不在allowlist；1对象4字段allowlist已允许但缺科学证据），其他95槽；共享亲本62组仅做审核批次，不自动提升。新回归`scripts/test-aqua-m2-identity-variant-review-triage-20261123.ts`实测无身份自动解除、无不当字段继承，已并入正式混养测试。
- 1998德国政府原版来源6个social_behavior相关历史分类，单次使用Mac已存在本地`qwen3.5:9b` Ollama做**第二模型源范围评估**：历史`Gesellig`支持，现代2026固定群数不支持，杂交/同义名和NC商业许可等仍HOLD；回执`evals/AQUA_M2_SIX_SOCIAL_LOCAL_OLLAMA_INDEPENDENT_QA_20261123.json`，未调用收费云模型、未进行完整独立专业/法律签核。正式已审新增0、入缸绿灯0、云端生产库和私有暂存未写。
- 整体混养回归与本地Vite Web构建PASS，唯一后续M2路径为逐对象身份证据/品系字段审批 + 六项同组独立科学版权审核，取得第一条真正被正式Authority接受的新字段，实际两/三鱼浏览器前后及刷新读回，不能靠新增文档/测试代替产品验收。未提交GitHub/Vercel。


## 2026-11-23 · Aqua M2真实科学缺口候选6条（1998历史社群行为）受控入原Supabase
- 完整1193未审核心包含728身份/370品系/95直接科学缺口；公开Aquacellum API508行/57唯一鱼命中、13条原始未审碰撞中10泛化“温和”、2通用海水pH不构成审核证据，唯一具体Iriatherina8+群体线索待进一步来源，未复制提供者文字到正式库。保留字段源屏`evaluation/product/aqua-m2-aquacellum-508-api-field-gain-screen-20261123.json`。
- 从FishBase v24.07物种表`Comments / Aquarium keeping`追溯同一Ref51539德国BMELF1998历史淡水观赏鱼饲养报告，取官方Hessen PDF原始SHA`cdeeb0ed01ca513869b0bcce3d3b1642d485f4af126d233ecce8fe732430e6e0`。7条未审social_behavior线索中6个原表有`Gesellig`，另Iriatherina原表未找到且60/80cm来源差异HOLD。**历史的一般≥5不是2026法律/现代鱼种硬最低，旧属名仍需独立科学审。**
- 6独立未审social_behavior有真实源类别，原95槽数据门禁现显示6来源候选但科学批准仍0；本地Postgres17双次导入、假approved拒绝、匿名拒读PASS，云端原`aqua_import`六行来源＋六条`scope_hold`字段双次幂等后总6版本批次621源行275候选；公库486物种、137混养档案、0正式字段审核、281有效来源不变。原始PDF仅保存在本地`evaluation/product/source-samples-20261123/bmelf-1998-hessen-official.pdf`，云端仅存具体来源事实及SHA/URL，FishBase CC BY-NC且`rights_verified=false`，无真实独立Reviewer调用、无新正式字段/PairRule、无网页冒险验收。回执`evals/AQUA_M2_SIX_SOCIAL_GROUP_GOVERNMENT_SOURCE_PRIVATE_CLOUD_20261123.json`；下一唯一目标对6条来源进行独立同组审核后有条件写入既有FieldAuthority，并以实际两三鱼浏览器判断变化验收。不推GitHub/Vercel。


## 2026-11-23 · Aqua M2 入库前水族饲养专业数据覆盖率与合法来源门禁
- 实跑现行308×8全字段差分：1193未就绪中728身份、370品系，真正可先直接找证据的95字段/39目录物种；领域29领地、24群居、23捕食、10最小缸体、8pH、1温度。程序和反例回归同时PASS，连同过去AquaCompat29原始CSV，新取得TankmateChecker99条CC BY开放JSON，文件SHA b69a2cc7bcc9eeb651c7e30ad74bad91ddddce3474bd2cb454521e3861c63b73。已下载两源的精准且语义适用的新槽数0，99轻量文件无可直接用的学名与群体约束。Aquarium Compass75条待核权利和下载，StockingLab1003条无一般批量开放许可且条款限制竞争性商业复制，均不允许假定有效。
- 机器来源报告 `evaluation/product/aqua-m2-husbandry-net-gain-gate-20261123.{json,csv}`；注册两个正式CLI及加入主兼容回归。模拟合法精确物种社交/领地/缸体正例仅能交Reviewer、无自动科学批准；许可不明、重复物种ID、字段适用条件缺失均拒绝。此次新Supabase写0、正式科学字段0、新正向PairRules0、真实2/3鱼网页新字段QA未触发。下一步须寻找能合法实际填补上述95精准缺口的完整结构化专业水族数据，再走同一个aqua_import与FieldAuthority，不重复堆积0收益FishBase食性。


## 2026-11-23 · FishBase四表586条源数据实际云端入AquaGuide私有暂存，1193字段净增0
- Mac已有FishBase v24.07四张结构化Parquet源SHA校验+隔离DuckDB解析：species104/ecology73/diet29/fooditems380共586源记录。来源6个重复目录物种的48个记录保持identity_hold，98不同物种真实精确关联，另199字段全部scope_hold（water98/报告最大体长96/命名猎物5）。按来源版本/许可/原始文件SHA各建一个私有batch，不上传整个FishBase全球库，不传播图片。
- 云端`ydiygvhuqpogmqlcvgob.aqua_import`全部四批实际INSERT和独立READBACK PASS；加之前AquaCompat最终5版本批次615源行269候选，全hold、源哈希齐全、无孤儿、RLS和anon/authenticated私有访问拒绝。public486物种、137混养档案、0正式字段审核、281来源全部不变；FishBase`CC-BY-NC-4.0`、`rights_verified=false`，只能限非商业且最终署名回链另行签核。
- 本地PostgreSQL17四源双次幂等PASS、云端species源再次重复INSERT计数不变，其余三源首次事务读回PASS。关键净增：**199来源候选均落在已审字段，1193未就绪核心槽新增直接可补=0**；无独立科学Reviewer费用、无新approved字段、无正向PairRule、新字段Safari两鱼三鱼未开始。今后先筛出可合法实补未审字段的水族行为/群体/空间等结构化源，再走私有暂存→同类审核→原FieldAuthority→产品前后验收。凭据`evals/AQUA_M2_FISHBASE_V24_BULK_CLOUD_IMPORT_20261123.json`、`evaluation/product/aqua-m2-fishbase-v24-private-staging.json`；无GitHub/Vercel操作。


## 2026-11-23 · AquaGuide正式Supabase首批AquaCompat29来源云端入库与双次幂等PASS
- 用户单独授权原CSV 29条入云，仅对生产项目`ydiygvhuqpogmqlcvgob`的`aqua_import.source_batches/source_rows/field_candidates`执行经过源SHA及行数核实的生成SQL，额外设置正式表计数、来源权限和读回数量事务门禁；无正式物种、科学审核、PairRules写入。
- 真实首次生产SQL返回来源批次1、原始记录29、精确匹配10、字段候选70；另19条未匹配原始记录仍保存。相同INSERT再执行一次确认无重复；第三次纯只读独立查验unique row key 29、10独立物种、70字段全部scope_hold、无孤儿/无缺SHA，授权角色不可读私有schema。数据SHA`c00bc60d60e0531f46a66b163d0d88c5b90637753ffe74c692d38f9223957351`。
- 正式486物种、137混养档案、0字段审核、281有效来源与入云前完全一致；数据来源使用权仍`rights_verified=false`，科学新批准=0、正向PairRule=0、页面新字段验收未开始。证据`evals/AQUA_M2_AQUACOMPAT29_CLOUD_IMPORT_20261123.json`。唯一下一执行点切为扩大结构化数据可用来源覆盖完整308鱼×8核心及GH，优先真实可补1193未就绪字段，再同源批Reviewer与正式批准；停止按单篇论文决定全局P0。


## 2026-11-23 · AquaGuide生产Supabase第一次受控私有暂存迁移真正PASS
- 精确限定为AquaGuide`ydiygvhuqpogmqlcvgob`的私有`aqua_import` schema DDL，绝无首批29条导入、正式species/evidence/field-review/PairRule写入。使用Supabase `apply_migration`成功执行生产迁移`20261123092334_aqua_m2_private_source_staging`，按云端登记版本重命名本地SQL为`supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql`，SQL SHA256不变`73f90a022b5d050f8ab87ab2389d606d3cc2e90bce544ebf43eef31a76552f14`。
- 云端写后readback证实三表已创建且RLS全开、anon/authenticated无schema USAGE及任何表SELECT、service_role具有维护权限；三张staging表均0行。正式公开物种486、兼容Profile137、正式字段审核0、evidence281全部原样。Security Advisor新私有三表RLS enabled/no policy为故意拒绝客户端（INFO）；现存公开两个SECURITY DEFINER可被authenticated执行（WARN）独立另案审计，不在本迁移修改。
- 证据`evals/AQUA_M2_SUPABASE_CLOUD_PRIVATE_STAGING_APPLIED_20261123.json`；下次只能在**首批来源数据另行获授权**后上传AquaCompat29原始行、10 exact ID及70仍scope_hold字段，做真实云端两次幂等/读回。未取得新科学授权，正式M2新字段0、绿色规则0；GitHub/Vercel未操作。


## 2026-11-23 · Aqua M2 Supabase暂存优先，首批29条隔离PostgreSQL实际验收
- 按用户明确的五阶段新顺序替代之前“先拓宽第二批结构化数据、后考虑数据库”方案，仅现有混养M1→M2一条产品P0。Decision-ID AQUA-M2-SUPABASE-STAGING-20261123。
- 官方Supabase CLI创建私有schema迁移`supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql`；导入生成器`scripts/aqua_m2_prepare_staging_import.py`仅解析原SHA已验证的AquaCompat29行来源及10精确catalog ID，生成可重入SQL，70候选均scope_hold，不链接正式FieldAuthority/PairRule，私有schema匿名不可访问。
- 真实Mac本地PostgreSQL17.11 Unix socket独立执行迁移、导入两次、读回与正反测试：1批次、29原行、10匹配、19未匹配、70待审字段；无重复、匿名拒读、非法reviewed状态无法写入，均PASS。可复现`npm run -s test:compatibility:m2-private-staging-local`。证据`evals/AQUA_M2_SUPABASE_PRIVATE_STAGING_LOCAL_QA_20261123.json`。
- 生产Supabase只读核验正式486物种/137兼容Profile/0字段审，当前私有schema不存在。未实施任何云端DDL/数据写入/正式发布；生产私有迁移与首批29条云端写入均须**分别**经正式变更审批，真实写后读回及权限测试通过后再扩大批量数据。无新科学批准和正向配对权限。

## 2026-11-23 · M2数据主线切到“完整结构化批量获取与2464字段差分”
- 根据用户明确新要求，Decision-ID AQUA-M2-STRUCTURED-BULK-20261123以优先级替代旧50活动/7个精确捕食鱼/单篇论文作为下个默认M2 P0，但保留原科学、许可、PairRule及发布门禁。已核FishBase fb/v24.07本地五张Parquet源码SHA，下载AquaCompat 2026-10-22 CC BY 29条源CSV(4525B，SHA256 c00bc60d60e0531f46a66b163d0d88c5b90637753ffe74c692d38f9223957351)，精确匹配10鱼。
- 新增可执行完整ETL与独立快检，已纳入正式混养回归：使用当前Aqua308鱼/8核心审核状态与源数据对照，实际生成2464逐项JSON/CSV和另308 GH；已审1271、未就绪1193、GH 64/244。对已审值的外部温度/pH范围差异9条、GH差异7条另生成16条批量待核CSV；**并不认定外源正确、现有错误**。10鱼命中核心字段原已审，新科学填补=0；旧FishBase 12条未就绪摄食证据不是直接鱼鱼捕食。
- FishBase新版fb/v26.07远端Mac SSL超时，Aquarium Compass所称75条JSON目前Mac无法连站且重用许可未审；不把它们算成功导入。完整正式混养回归和Vite Web本地构建PASS，当前新Reviewed字段0/新增正向规则0/新字段网页验收未执行，GitHub/Vercel/生产DB不动。
- 复现命令npm run -s research:compatibility:m2-full-bulk-diff；npm run -s test:compatibility:m2-full-bulk-diff。证据evaluation/product/source-samples-20261123/aquacompat-29-species-traits.csv、evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json/.csv及-range-review-queue.csv。后续优先扩大合法结构化数据覆盖，批量审缺口，再审批入正式产品。


## 2026-11-23 · M2 首条CC BY原文的真实取得与源—字段错配阻断
- PeerJ 2020 Atsushi Nanami的沖縄蝴蝶鱼觅食研究PMC7413084/doi:10.7717/peerj.9666开放CC BY。Aqua Mac实际读取HTML 239480字节，原始SHA256`810e69d7d6d6b49cdb665630c84bf994487fffa99fd63a79820cb90006a2e157`；本地核对作者/许可/doi/原始`C. auriga`在coral rubble、rock觅食的原文PASS。完整原文置于项目外受保护恢复副本目录，准确来源/权属/对象/场景记录于`evals/AQUA_M2_PMC7413084_OPEN_SOURCE_EXACT_SCOPE_20261123.json`。
- 该论文不是人工共缸试验，原始觅食底质不等于鱼鱼捕食/具体猎物/珊瑚被损伤；当前`sp_0186:predation`缺口不能靠此补齐，不能把CC BY混淆为科学权限。字段独立审核未发，新增已审字段0、正向混养0、真实新字段网页验收未启动。下一条来源采用先选正式字段/关系及产品增益再定位原始专业证明的条件匹配路径，而非继续每篇开放研究都制作字段测试。


## 2026-11-23 · M2已有7条物种图鉴来源复用：食性和鱼鱼捕食语义隔离
- 在唯一M2批量来源筛选器内部复用7个精确物种已有feedingProfile的物种学名、原站URL、SourceFields；当前源分类为FishBase非商业可限用1、Seriously Fish大量物种资料复用需独立许可4、其他权利待核2。所有线索只可进入原始资料来源调查，不能自动生成FieldReviewer请求或直接发布任何配对。
- 人字蝶`sp_0186`的FishBase成鱼食谱确实已录入珊瑚虫/海葵/多毛类，但现行鱼鱼捕食字段不能从这项“非鱼类食物”推导，故标记`coral_or_anemone_food_not_fish_predation`。本地FishBase官网直连SSL超时，本轮无原始raw HTML证据SHA；没有绕过独立Reviewer、版权和生命阶段核验。
- 正反测试确认7条只作为已知资料线索复用，Science Reviewer ready 0、批准字段0、正向PairRule0；正式`npm run -s test:compatibility`及`npm run -s build:web`PASS，独立生产/云端发布未修改。批量机器结果`evals/AQUA_M2_LICENSED_BATCH_HANDOFF_RUN_20261123.json`。


## 2026-11-23 · M2批量数据来源预筛+独立Reviewer防重复调用入口已执行
- 保留原308鱼差分/B1B2/50有效缺口及CatalogFieldReviews/SpeciesKnowledge/Domain，新增`src/services/compatibility/aqua-m2-licensed-field-batch.service.ts`、`scripts/run-aqua-m2-licensed-field-batch.ts`、`scripts/test-aqua-m2-licensed-field-batch.ts`、`scripts/run-aqua-m2-independent-field-review.ts`并加入原npm混养回归。非商业FishBase BY-NC4的数值在正确署名回链下不统一封锁，正式科学范围另审；商业/未知使用模式必须许可HOLD。
- 真正运行25既有源审稿：1项仅命中活跃捕食缺口`sp_0186`但FoodItems没有命名鱼鱼捕食证据，scope_hold；24项不属当前50活跃缺口，仅研究；Reviewer准入0，实际模型请求0。Reviewer调用路径已有原文SHA/授权限制/显式1–3次费用边界、原始回执和未确定响应禁止重试；可发请求不等于可发布字段。验证修改候选approved无法伪造科学权限、费用参数缺失不得调用模型、旧Review字段不会改变，全部PASS。
- 完整正式`npm run -s test:compatibility`、308专业来源/B1B2科研差分、`npm run -s build:web`通过；全仓TS43条历史/其他路径错误尚未关闭。批量证据`evals/AQUA_M2_LICENSED_BATCH_HANDOFF_RUN_20261123.json`；新科学字段0、绿灯配对0、新字段真实用户Safari未开展，GitHub/Vercel/生产DB不动。


## 2026-11-23 · 批量来源优先级重排：7精确物种／14品系亲本组，不再逐页反复研究
- 复用原308鱼2772字段审计、25候审与50项有效定向缺口，交集仅1；47捕食缺口为7精确物种及40品系分属14亲本研究组。来源研究可按亲本归组，但现有品系身份授权不自动改变。
- 来源权利逐级筛选：FishBase BY-NC4非默认商用；TroPHish CC BY但现有有限样本当前有效缺口命中0且食物观察≠混养捕食；Seriously Fish 2026-10-12政策明确商业产品改写字段事实也须书面许可。`sp_0037`关于成年潜在小鱼风险的原文已有位置但无商业使用批准及独立科学审核，不能认作已确认硬阻断。
- 真实机器对照`evals/AQUA_M2_BATCH_FIRST_SCIENCE_SOURCE_TRIAGE_20261123.json` PASS，保持真实新增科学字段0、正向PairRule0；接下来只从7精确物种先做合法可审直接风险源入库，再回归实际两鱼三鱼页面。GitHub/Vercel/Production未修改。


## 2026-11-23 · M2 L240 同类领地行为：原发布源定位、独立审核与合法再利用仍HOLD
- 使用既有`aqua-compatibility-active-professional-evidence-queue-20261118.json`中的`sp_0201:territoriality`，没有再从零做全库搜索。实地确认原ScotCat的L240事实页确实指出同类领地性及多只时需要更多空间，精确对象L240；Seriously Fish提示不能与其他L号、已命名`L. galaxias`误合并。
- 保存draft候选`evals/AQUA_M2_L240_TERRITORIALITY_SOURCE_CANDIDATE_20261123.json`（原文23词定位SHA；**原始HTML SHA未取得**、网站版权限制尚无使用许可、独立Reviewer未运行）；未复制完整HTML或发布文字/图像。新增`scripts/test-aqua-m2-l240-territoriality-source-candidate-20261123.ts`检验现有字段科研流程research_pending、0可发布审核字段、实际混养不能因草稿变绿，真实测试PASS。
- **科学M2 0新增字段、0新增正向配对**；本轮没改正式SpeciesKnowledge、CatalogFieldReviews、混养引擎、GitHub、Vercel、生产DB；新字段前后及两鱼三鱼UI验收因缺独立来源/版权签核未启动。


## 2026-11-23 · 三层混养架构第一批修复：图鉴展示与已审决策字段权限隔离
- 用户批准“统一486图鉴/308鱼同ID字段来源 → 批量专业来源与独立Field Reviewer → 原确定性规则引擎 → 全新两鱼三鱼网页验收”；正式决策记录根DECISIONS.md，不新建第二套物种库或混养引擎。
- 原真实缺陷：仅修改身份HOLD鱼sp_0021与红绿灯sp_0431的展示温度字符串，原Domain竟生成附Reviewed来源的温度硬冲突。现在仅在同一字段reviewed_supported、ready、有证据ID时使用原始决策数字；身份/品系未审保持资料不足。新增负面回归验证。
- 本地Git b9efa75b→500e60f9f84b5a9591f9e24e3c7267028fd05f5a，精确2文件52增8删；直接依赖干净，HEAD Transition PASS。正式test:compatibility、308来源差分/B1B2来源审计、Vite构建、旧三鱼Safari保存刷新、真实浏览器486图鉴例子PASS。新科学审批0、正向PairRule0，新字段网页验收仍OPEN。证据evals/AQUA_M2_CATALOG_FIELD_AUTHORITY_RUNTIME_BOUNDARY_20261123.json。


## 2026-11-23 · M2科学字段仍HOLD、已有已审资料Safari两鱼／三鱼实测
- 25项来源候审经只读复核科学新审批0、PairRule0；低重复GH例`sp_0013` FishBase 2–18°dH Ref2059需原书具体养护条件、用途、非商业许可与真实独立Reviewer，未经审核不接入SpeciesKnowledge。
- 真实本地3135隔离Safari两鱼图鉴混养模式GH冲突依据PASS；三鱼保存刷新读回pH/GH、窄屏抽屉、拒绝危险添加PASS。已审三鱼25°C不推荐→22°C资料不足正式逻辑PASS。上述不等于新增M2字段或完整真机用户验收；证据`evals/AQUA_M2_SCIENTIFIC_FIELD_GATE_AND_SAFARI_20261123.json`。RAG/Flow图片/数据库/Production独立HOLD。

## 2026-11-23 · 第二笔本地受控Git：品系环境候选与精确物种研究隔离
- 已将混养候选真正属于品系环境桥接研究的对象，与同组的精确物种研究对象隔离。测试通过非空人工研究任务验证精确物种、混合研究组中的精确物种、无桥接权限、身份未解决及缺Reviewed品系政策均不能进入候选。研究计划原对象不被改写，不签发科学字段/继承/入缸许可，真实研究任务仍0。
- 本地main从`b15f848ecb24a6a392401be889564b9b201442d7`直系提交到`b9efa75bef7f4f8ecac7bdf0796278b756550bc4`，精确提交仅`src/services/compatibility/variant-environment-candidate-review.service.ts`与`scripts/test-compatibility-variant-environment-candidates.ts`（合计76增/6删）。源码直接依赖均为已提交干净版本；严格Git index路径/Blob核验PASS。
- 真实验收：`test:compatibility-variant-environment-candidates`、`test:compatibility`、`test:compatibility-variant-inheritance-audit`、`build:web`及文档Authority测试PASS；全仓`tsc --noEmit -p tsconfig.json`仍有42条其它文件诊断，目标两文件0，故**全仓类型检查没有通过**。当前精确HEAD签收及旧回执项目外备份PASS，Preflight PASS。证据`evals/AQUA_VARIANT_EXACT_TAXON_LOCAL_COMMIT_20261123.json`与Authority回执；M2科学新字段0、正向PairRule0，RAG/图片/生产DB/Production保持HOLD，未GitHub推送/部署。


## 2026-11-23 · 混养M1已审字段防误授权测试：首笔精确Git提交与HEAD Transition
- 本地main由`c351de86f4210ff0d0a2fb6af9fffdf3a1ef4294`直系迁移到`b15f848ecb24a6a392401be889564b9b201442d7`；Git提交唯一文件`scripts/test-compatibility-field-authority-approval.ts`（5增/3删），其6个直接源码依赖均已有Git干净版本。该测试明确部分已审字段在缺`species_runtime_profile_missing`时仍是`insufficient_data/complete_information/decisionReadiness=unknown`，保留`risk_coverage_partial`，不虚构正向配对许可。
- 受控提交前独立M1测试、正式`npm run -s test:compatibility`、文档Authority回归、Git diff/check与Git index单路径/Blob核对均PASS；`--seal-head-transition`确切父SHA、单文件允许清单、证据SHA、项目外旧基线回执保存PASS；随后新HEAD正常Preflight PASS。证据`evals/AQUA_M1_FIELD_AUTHORITY_FIRST_LOCAL_COMMIT_20261123.json`及`.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json`。本地测试及版本完整性成功≠M2增量或正式Product QA；其他Dirty保留。未执行GitHub push、Vercel部署、生产DB/图片审批。

## 2026-11-23 · 3232条受保护Dirty完整冻结与分组验收记录
- 依据当前main精确SHA `c351de86`，Authority preflight PASS；外部恢复目录存3229现存文件的逐SHA归档、3删除路径、完整258引用Git Bundle、tracked补丁、8组独占归属清单；归档成员、Git Bundle验证与冻结前后工作区状态核对通过，所有当前文件保留不动。
- 正式混养回归、308科学来源差分、B1/B2来源作用域三项PASS，**新获批科学字段和正向pair仍为0**。本轮只有外部冻结与项目事实记录，不为尚未审核的RAG、图片、DB、UI建立假完成Git提交；生产、远端推送与图片授权未改变。机器记录：`evals/AQUA_VERSION_CONVERGENCE_20261123.json`。后续仅对准确依赖闭包且经过独立QA的文件组做受控Git提交，并使用现有HEAD transition许可门禁。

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

### 2026-11-22 · Aqua 两项独立门禁（只读审批与本地实现）
- PostgreSQL17 隔离库审核员删除／权限正反回归 24/24 PASS，已批准记录的时间／来源／备注在用户删除后保留；知识缺口迁移仍未应用到 Aqua 云数据库。
- 136张现行养护图片按 SHA 首轮可视化筛查，4个 P0、11个 P1 待复核；缺逐张作者／条款／商业权利证据，正式可发布批准仍为0。
- vite.config.ts 增加正式构建图片隔离，只恢复具独立审核／当前 SHA／许可证据的图；本地 build:web PASS、产物零未审图、负例准入11/11 PASS。DEV草稿、其他public文件保持。
- Authority验收证据 evals/visual-audit/AQUA_PG17_IMAGE_RELEASE_BUILD_GATE_20261122.json；无GitHub、Vercel或生产数据库写入。功能与版权独立签核继续HOLD。


## 2026-11-27 · M2 研究观察展示

- 物种详情在习性与空间页显示已签核研究观察。保留实验条件、适用限制、转述说明、署名、出处及许可。独立审查后修正客户端草稿暴露和转述说明，隔离浏览器及三鱼回归通过。证据 `evals/AQUA_M2_RESEARCH_OBSERVATION_DISPLAY_LOCAL_BROWSER_20261127.json`。


## 2026-11-27 · 正式问答 HTTP 期限与逐字证据

- 正式 JSON 与 SSE 共用 28 秒应用期限。超时和浏览器断开可取消模型与外部查询，部署入口上限仍为 30 秒。外部证据仅准入可定位的原文片段，模型转述另审。API 类型、HTTP、引文及问答合同本地通过。真实百炼和 Preview 待验。证据 `evals/aquarium-qa/AQUA_RAG_HTTP_DEADLINE_LOCAL_20261127.json`。

- 正式问答在发布方直连失败时保留获取失败状态。第三方阅读器回退不再进入发布方已验证证据。新增来源离线负例，修复前失败、修复后通过。


## 2026-11-27 · 本地模型检索基线

- 使用本机 Ollama 的 qwen3-embedding:0.6b 对四领域既有 16 题运行真实向量检索。15 条有标注来源均进入 Top 5，纯关键词命中 0/15。该结果待核对来源适用性。脚本支持指定新输出路径，历史证据按原有独占写入规则保留。证据 `evals/aquarium-qa/AQUA_G3_OLLAMA_LOCAL_TOP5_20261127.json`。


## 2026-11-27 · 本地模型首答实测

- 本机 qwen3.5:9b 在实验问答链实跑四领域首答。疾病、水质、养护三题触发 28 秒期限。混养题约 24.4 秒提供部分有据内容，未完成判断。当前本地生成配置未达正式问答验收。证据 `evals/aquarium-qa/AQUA_G3_OLLAMA_FIRST_ANSWER_SMOKE_20261127.json`。


## 2026-12-10 — accepted local development gate relaxation

User approved ordinary local development relaxation. Canonical policy: `.ai/LOCAL_DEVELOPMENT_POLICY.md`. Default readiness permits ordinary dirty changes and same-repository task worktrees; strict registration remains `--preflight --strict`. Independent Critic and Evaluator ran the real formal entrypoints and the three isolated test suites. Both local checks PASS; FSNow strict, real hook and registrar status PASS; Aqua strict continues rejecting unrelated concurrently generated T1 artifacts without blocking local development. Existing Aqua HEAD-transition regression: 22 PASS. No business implementation, active priority, grant, Production data, push or deployment changed. Ignored environment bytes are not audited; old task worktrees must call the canonical checker by absolute path. Evidence: `/Users/chuchu/Documents/New project/write-policy-relaxation-20261210/`.


## 2026-12-18 — Agent Failure Handling Protocol shared startup

User confirmed Aqua and FSNow only. Existing `.ai/BOOTSTRAP.md` now references the single shared definition in `/Users/chuchu/Documents/New project/AGENTS.md` section17. Exact bootstrap digest registration completed; both existing local preflights and independent document review PASS. No other Dirty sealed, business stage/candidate/grants changed, or existing product fault declared fixed; no runtime tool or permission system added. Existing business next step remains in its canonical authority. Exact integration evidence: workspace `docs/rules/AFHP_BOOTSTRAP_INTEGRATION_20261218.patch`.


2026-12-18 WebCodex 入口恢复：work_on_project(mode=checkout) 已成功打开既有注册项目 agent:webcodex-all-bridge-runner-20260915:aqua-b16a966c-read-integration-20261218-d455de31，路径 .webcodex-worktrees/aqua-b16a966c-read-integration-20261218，HEAD44ae08ce1c7bbd786d99bf82e6106fcd3783b309。保留未跟踪evals证据与node_modules；不重放b16补丁或另建候选。当前 exact-source allowed_root 的内部 .webcodex-worktrees 被 Runner 的禁止源内嵌套检查排除（managed_worktree.rs: managed_worktree_namespace_candidate），并非目录缺失。续办使用现有隔离项目 checkout；顶层根作为 source 的自动创建限制未更改，不声称普遍创建能力已修复。未扩大allowed_roots、重装或发布。

## 2026-12-21 · 产品交付与体验优先

依据用户决定 AQUA-PRODUCT-DELIVERY-EXPERIENCE-FIRST-20261221，已对账既有12月17–21日验收归档与实际发布工作区 HEAD 9cdca31ee56c4a991abcdcc85073b6beba1c2a23，更新根 CURRENT_STATE、BACKLOG、ACCEPTANCE、DECISIONS；写回读回及原预检 PASS。下一动作是原候选版本对账和真实产品关键路径验收；RAG保留独立质量任务，Q04真实复测仍受平台限制。未改业务源码、未新建治理/工作区、未提交发布、未变更Production。

## 2026-12-21 · 固定发布候选实际混养跨浏览器验收

对账 `9cdca31e` 已有 READY Preview 与 `5f573a7d` 正式别名。Chrome 390/1440 及原生 Safari 18.3 390/1440 实际点击两鱼、数量、三鱼、移除重算共16项通过（job `wc_job_A-EQJaLZlXLxo4OQ`、`wc_job_z4kkDhVQWewIELbf`，exit 0）。复用已有 Docker 本地 AquaGuide 容器，Auth/REST/Kong/DB 已启动且 Auth health 200；邮件端口54324冲突、CLI status 无有效本地公开配置，未执行登录用户真实写回。旧断言差异、硬冲突替代、登录保存隔离和完整受保护 Preview 验收仍开放。同步根三份状态/任务/验收文档，不改业务源码、不发起部署、不写 Production。

## 2026-12-21 · 登录与混养交付候选

本地 Docker CLI PATH 恢复后，真实 Auth 两账号与业务 API 创建/保存/重新登录读回/跨账号隔离均通过，测试鱼缸清理。混养硬冲突真实点击通过，红灯摘要遮蔽捕食风险已精确修复（wc_job_HOsAO0pk9kjX6dh3）。同一发布工作区基于9cdca31e新增普通用户已有账号登录/退出、设置入口、本机数据保护与云端换水历史写本地保护，合计6文件本地候选。lint/repository-boundary PASS（wc_job_KFstl1JqVZp1bVed）；本地真实构建及网页登录通过但首轮未完成保存（wc_job_szGVzQ8xsmdYRQa1），修订等待的复测 wc_job_ssrhPsnwc-YWo80G 尚未取得终态。未提交、未部署，0 Production 写入。

复测终态 wc_job_ssrhPsnwc-YWo80G TIMEOUT 180秒，停在本地构建，未启动后续网页保存验收。

## 2026-12-21 · 冻结6文件实际登录验收与Preview提交

复用已成功生成的本地隔离dist，避免再次构建。真实网页创建、保存尺寸、刷新可见摘要、A/B/A账号显示隔离；旧令牌401、新会话读回200、访客记录不迁移及云端不变最终专项wc_job_hSyRr92DVdAjaV42 exit0。前两脚本分别因隐藏输入和旧令牌失败；旧账号清理失败可能留下本地QA记录。源码冻结未变，精确提交940d72a7并推至既有Preview分支，远端main不变。Vercel dpl_D8GdDnmzZ8EX8PS8Z7sRqcysp9yV BUILDING，SSO启用；Production仍5f573a7d READY，无正式数据写入。下一步核对实际托管部署终态和受保护站点验收。

终态：dpl_D8GdDnmzZ8EX8PS8Z7sRqcysp9yV READY（构建64.1秒），SHA940d72a7，匿名/login HTTP302，SSO启用，main/Production不变。尚未完成受保护托管页面真实验收。

## 2026-12-22 · 固定940d72a7受保护托管验收

Vercel授权读取200健康、486物种/34篇、匿名鱼缸401无数据。系统代理Chrome连接中断，独立测试浏览器直连并使用官方短期身份认证恢复；无系统代理/保护配置改动。真实登录显示未配置，环境变量元数据确认Preview与Production缺VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY。剩余托管实际两宽度设置登录入口、硬冲突移除及访客刷新6项PASS输出，零横向溢出/同源HTTP错误/pageErrors（wc_job_DVvnuemN1ZLNpqIs，退出码待核验）；隔离测试阻止非GET及外部资源，未执行托管认证用户读取。未改源码、未改环境变量、未部署、无Production写入。正式别名仍5f573a7d；下一步仅精确配置Auth前端并重建受保护Preview，完成受影响验收后才进入正式发布。

终态补记：wc_job_DVvnuemN1ZLNpqIs exit 0，6项托管专项PASS，Auth配置仍FAIL。

## 2026-12-22 · Preview Auth 前端配置及同SHA重建

已核实Preview与Production共享Supabase，原anon JWT ref和URL一致；仅原release分支新增两VITE公开客户端变量（不记录值）。CLI分支读回一致，Auth settings200/email启用。新Git部署dpl_5maCpbcprny3sGNzedjBmr9q4erV git_info_fail；原成功部署redeploy dpl_3ejEtpBgFMyDMFi328DCARvKZqUx READY，940d72a7，69.807秒。真实Chrome390/1440登录表单启用、无溢出/异常、匿名401及健康200，wc_job_GbvKf4wsK__RbObs exit0。登录后托管只读未验（未登记专用QA账号），未写共享库；Production配置与正式域名5f573a7d、SSO保持。下一步仅既有获准用户会话读回与独立发布范围对账。

## 2026-12-22 · Production 发布范围实际对账

固定940d72a7及正式5f573a7d、main e446d987，预检PASS，releaseAuthorized=false。Production Auth公开URL/anon与Preview完全一致、缺两VITE变量，本轮仅核对。无获准线上QA会话，未执行真实认证读回。累计497文件，src333/API36，无新增迁移或vercel.json差异；普通QA及private-read路由为相对正式版新增，本地canary限制不代表所有RAG隔离。只关闭获准账号读回和未验新问答发布边界后进入独立正式配置/发布；未改源码、环境配置、SSO、正式域名和数据。

## 2026-12-22 · RAG 发布入口最小隔离

既有发布工作区基于940d72a7精确5文件提交cb24923f（23+/14-），非Vercel development/test保留QA、private-read、QA admin，托管/生产不挂载；正式web隐藏问答入口而保留搜索、养护、混养弹层。五种环境路由检查PASS；API/lint/repository-boundary wc_job_GZ1Ve02n_iQMsbJh、build wc_job_lnOQ5_HaSCsf13LX、真实Chrome390/1440 wc_job_OHlZPasE6-qfmilU均exit0。未改RAG架构、未调用模型、未改Auth/数据库，未推送/部署。旧Preview940d72a7和Production5f573a7d不变。下一步固定cb24923f原Preview托管验收；获准账号读回与正式配置/发布仍待完成。

## 2026-12-22 · 固定cb24923f托管验收与正式配置

原Preview分支推送cb24923f，main不变；dpl_9VxCKwf4Gg7H62gRMF8LBaC7882Z READY（81.041秒）。真实托管专项wc_job_zPuIaSvno1XIhUtb exit0：3 QA API 404、匿名401、健康200；390/1440登录表单/搜索/养护/混养共8项通过，问答入口关闭。正式Auth公开URL/anon role/ref核对并仅production新增两VITE变量，等值读回PASS，未触发部署。无获准线上账号会话，实际本人数据GET未验；未写正式业务数据，正式域名5f573a7d不变。后续仅获准账号读回及独立正式候选验收授权。

## 2026-12-22 · 正式公开配置候选本地验收

冻结cb24923f，正式公开Auth配置完整本地build 12.197秒 exit0（wc_job_QMCkH6h_SbywQpjI），编译产物实际API/双尺寸登录专项exit0（wc_job_r8COrpqJ0iayzdsZ）。10项正式私有值不可下载，未尝试取得；无获准线上会话、releaseAuthorized=false，停在本地验收，未创建正式部署、未写业务数据。正式5f573a7d READY。后续仅真实账号读回、独立正式托管候选验收与域名切换，不开发新功能。

## 2026-12-22 · 访客优先发布收口

用户批准普通账号暂缓、不阻塞访客发布。cb24923f基础3文件bf921b3e，正式构建隐藏普通登录及账号入口、固定本机仓库、保留本地DEV账号及后台Auth。lint/repository/API/web wc_job_JniZ9y4kDDQd3Gdn exit0，实际双尺寸本机创建刷新/登录隐藏 wc_job_pF7zYDV2NKLAGdFf exit0。推送原Preview分支，dpl_5xyKL41s8ZVzpoB6dfVbLMnjkpH6 BUILDING；正式5f573a7d未变。普通账号读回独立后续验收，访客版不再受其阻塞，后续仅托管验收与原正式发布入口。

终态：bf921b3e Preview READY（71.006秒），真实托管访客Chrome390/1440 wc_job_c2n7OZaWEXd7Metl exit0，0云端请求/0脚本异常。账号验收不再是访客发布门槛；正式域名未切换。

## 2026-12-22 · 原正式发布入口实际核验

bf921b3e固定候选，Golden Path合同及模拟vision fallback PASS；backend-release-gate止于sp_0196旧unknown/实际reviewed freshwater（assert_species_detail_knowledge.ts:241），独立品系测试身份/8项继承通过后hold总数37/40 FAIL；production-preflight拒绝t6分支，main仍e446d987，DB元数据未执行。仅需裁决现有合同及原接纳入口，不增加功能/规则，不将普通账号重新纳入访客发布。未改源码、未部署，release/production仍5f573a7d。

## 2026-12-22 · 发布历史合同集中裁决

6测试文件本地提交899fd3d9，已按精确审核记录校正物种/品系字段、100批/蜑螺上下文及内容相等合同，三迷你鹦鹉从研究队列迁至终止身份限制而非放行；恢复原缺失生命周期测试字节一致17项PASS。正向配对/替代候选/配对限制区分初筛与实际入缸，专项PASS，435组对称性PASS，lint/check:api exit0。原完整backend前14组通过，第15组停在金波子/熊猫鼠实际结论（test-compatibility-user-conclusion.ts:47），补pH及成年鱼龄仍资料不足且missingData空，未盲改。仅测试提交，未推送/合main/部署，原Preview/Production不变；后续仅裁决该实际缺口及其他同类旧合同，原发布入口不改。

## 2026-12-22 · 剩余队列合同和金波子根因

独立复现phase2-22/23、variant-hold-classification 37/40，精确三条商业杂交身份限制逐字段确认后修订并由原生成器同步快照，三专项PASS；6d8ce0a8四文件本地提交。金波子sp_0016的canonical identity为reviewed_color_morph_policy，allowlist明确包含ph；coverage.fields.ph=reviewed_supported/ready/catalog_field_review，direct review 5–6（batch-02-fishbase-mikrogeophagus-ramirezi），另有品系直接知识5–7.2（aquarium-industries-ramirezi-care-sheet）；熊猫鼠sp_0443 pH6–8直接审核。packages/domain-rules/src/compatibility.ts required_fact_ph_missing针对物种范围非用户测量值。src/lib/tankCompatibilityEngine.ts:1343 phIdentityHeld对所有canonical身份置true（b2aa557b引入），effectivePh为null，导致已审核字段丢失；test:gold-ram-compatibility-authority在54行也FAIL，与test-compatibility-user-conclusion:47同根因。不可简单取消全局保护或随意选范围：下一步仅裁决已审核品系精确pH权威优先级与边界，再由原混养适配层最小修复，未审核/unknown/形态敏感品系仍hold；两原失败测试保留。 未改业务源码，未推送/部署，正式不变。

## 2026-12-22 · 已审核品系pH精确读取

现有coverage权威顺序为exact supported catalog field > allowlisted canonical > knowledge/profile；混养精确字段优先级不变，金波子使用reviewed catalog 5–6（非较宽知识5–7.2），熊猫鼠6–8，实际ph_range_edge_overlap；仅reviewed_canonical_variant+identity reviewed+ph allowlist且非blocked+ready/source匹配的精确审核或canonical继承范围可进入，其他canonical/未知/身份限制继续null，未改变普通物种读取或正向配对规则。 790b25c2三文件；Gold Ram完整PASS，原用户结论中金波子谨慎混养+配对缺证限制通过，未审核球形波子/迷你鹦鹉仍hold，species-knowledge/pair ceilings/Wave28/类型/预检PASS；user-conclusion后续307行红绿灯/熊猫鼠GH断言仍FAIL，两分组实际insufficient_data、三类入缸缺证、GH warning空；保留原断言，下一步仅裁决该项后原发布检查。未推送、未接纳main、未部署。

## 2026-12-22 · GH旧合同与完整发布续验

红绿灯sp_0431描述性GH1–2、熊猫鼠sp_0443描述性GH2–25，getApprovedCatalogGhReview/getPublicApprovedCatalogGhReview均null；原GH专项PASS（已审核合成边界仍caution，真实未审核GH不生成结论）。精确修订test-compatibility-user-conclusion.ts的旧GH断言：合并/拆分均insufficient_data，无GH规则、三缺项positive_pair_direct_evidence_missing/positive_tank_water_unverified/positive_life_stage_unverified、入缸complete_information，保留配对ID与群游合并断言。提交762f2760cfe36bed4d8321b46c6675d4d8ce834a，仅1测试文件19+/4-，无业务源码变更。 user-conclusion完整PASS，backend-release-gate wc_job_9rgYSFcbWZb7Q3Xd exit1，新失败field-authority-approval:137 readiness unknown/partial（status insufficient_data、policy complete_information已过），保留新断言待裁决。预检PASS，未推送/接纳/部署。

## 2026-12-22 · 部分字段权威合同

现有Domain Rules（compatibility.ts:379–420、759–784）区分已确认身份/关键字段+部分风险缺项partial，与身份未决/硬证据上限/无权威旧档案/硬配对边界unknown。原合成测试实际已审核water、temperature、adult_size，decisionReady=true/fullAuthorityReady=false；只读同原fixture输出readiness=partial、status=insufficient_data、policy=complete_information，来源field-authority-source保留，缺项species_runtime_profile_missing及positive_pair_direct_evidence_missing保留。仅修订原test-compatibility-field-authority-approval.ts断言并增加来源/配对缺证/身份非未决检查，原其他安全断言不变，专项完整PASS。7cf7d2e48f062b2b8733d07da4c26617b6b02473（1测试文件6+/1-）。 原完整backend wc_job_M_jCnD9GEucStuZi exit1，下一失败field-authority-persistence:46旧GBIF调用正则；保留断言待裁决。无业务修改、未推送/接纳/部署。

## 2026-12-22 · GBIF身份复核合同

GBIF旧静态调用断言已按743e6478精确目录绑定实现裁决：同一resolver.resolve(species.scientificName)在持久化前重新核验，未verified/缺字段拒绝；既有数字目录绑定核对当前published记录、catalog key/UUID/版本/学名/GBIF ID及响应SHA256，不创建配对或发布物种。原GBIF模拟精确/模糊/同义名/无匹配/503专项PASS，新增1个精确目录接受和12个拒绝场景均PASS；字段权威持久化专项完整PASS。两测试文件提交77856ce250198b738950801267af98c7df213b61（58+/2-），未改业务源码。 完整backend wc_job_dgnrwr50tBEZO-NA exit1，新缺M2原测试及其研究服务依赖；原测试在canonical目录存在，尚未恢复/执行。仅后续核对原测试依赖并续验，无业务修改、未推送/接纳/部署。

## 2026-12-22 · M2离线测试完整依赖集中恢复

原M2 licensed-field-batch测试及9项依赖按原件恢复10文件；离线专项PASS（308鱼、25候选、0 Reviewer eligible、伪造审批/商业使用拒绝、0新事实）。首次完整backend wc_job_UY4ggCWP21ncPKh0 exit2暴露其余缺M2测试；集中扫描原test:compatibility全部入口，恢复另11个原M2测试及31个依赖，合计52个本地未跟踪文件32,778,929 bytes，复测后52/52与canonical原件字节一致，manifest SHA256 fbd6835586bced1692038390fdec3d9ecf371100695a2bf548660ec93855e52d。历史研究数据含非商业来源原件，仅本地离线验收，未加入Git/发布包；HEAD 77856ce250198b738950801267af98c7df213b61，tracked clean。三项Python离线测试全部PASS（2464槽位/原始哈希/养护收益/商业来源）；8项TS集中离线测试2 PASS（longfin-l240草稿边界及glasscatfish-db-bootstrap），6 FAIL：identity-variant-review-triage:45新增身份hold true/旧false；longfin-white-cloud-first-review:24来源候选0/旧3；banggai-first-husbandry-field:21缺来源候选；glasscatfish-first-field-consumption:47 reviewed_unknown/旧reviewed_supported；full-catalog-batch及fast-review-20共用field-gap-67-25-triage:117队列items 0/旧1。M2总6/12 PASS、6 FAIL，全部实际执行，无缺模块错误。完整backend wc_job_9ueuzAZ6qp1hLmEV exit1，前14组及第15组至M2三项Python通过，止于identity-variant-review-triage:45。预检PASS/releaseAuthorized=false。未调用模型/重新研究/修改原测试断言/写数据库/推送/部署。下一步集中裁决这6项（5类根因），避免逐条重复全门禁，并明确离线研究原件不进入正式发布包的接纳方式。

## 2026-12-22 · M2六项合同集中裁决

M2此前6失败集中裁决并全部PASS：历史身份名单精确3条迷你鹦鹉新增terminal_unknown_hold且无canonical桥；sp_0172长鳍白云3条/sp_0025邦盖2条原草稿来源映射从canonical按原记录恢复，不加入verified IDs、不授权字段；邦盖与玻璃猫旧内存review数组变更必须不能改变immutable public projection，原条件风险测试改用已存在的隔离reviewed-db bootstrap fixture（1/2/3数量、2/3物种、精确来源、禁止入缸保留）；原11/27玻璃猫只读审核队列1项/2原PDF在canonical存在，候选10/20快照空，恢复原队列仅供本地验收（含私有记录引用，不纳入Git/发布）；95历史槽位逐项对账仅sp_0047五项学名Pseudobagrus fulvidraco→Tachysurus fulvidraco，现有exact identity来源batch18-fishbase-tachysurus-fulvidraco，五项仍reviewed_unknown，无新增权威。6项专项全过后只执行一次原backend-release-gate wc_job_BeZz1K4b3n09huif exit1，前14组及Compatibility Engine（M2 12/12）、Compatibility Symmetry 435组、Compatibility Regression profile5/25 pair3/3 PASS，下一组Domain Compatibility止于scripts/test-domain-compatibility.ts:551（repository research pending预期caution，实际insufficient_data），未裁决不改。精确5文件本地提交c8124daf9ce9615debf014c7eea749bd939e63ea（1已有来源映射46行+4恢复后修订的原测试）；原队列tracked local dirty未stage，其他恢复研究依赖仍未跟踪，不将工作区门禁证据冒充干净提交的可复现远端验收。预检在提交前PASS/releaseAuthorized=false。无新增科学审批/Reviewer调用/正式数据写入，无产品范围扩张、推送、合main或部署。

## 2026-12-22 · 后142组原发布检查集中审计

原159组backend gate前17组已有PASS（含M2 12/12）。本轮按原顺序独立执行后142组，一次全量收集不停止于首失败，外部fetch隔离、环境去凭证、仅本地临时API测试允许loopback，未改门禁脚本/未调用模型。wc_job_PINyre7agHDRHRDb终态exit1：102 PASS、39断言/依赖等FAIL、1超时（Decision Audit Freshness 45秒诊断上限）。另以原域规则裁决Domain Compatibility:551原fixture缺adult_size→insufficient_data；显式三关键字段ready+optional risk gap→compatible/partial，soft predation ceiling→caution/partial，硬水温ceiling仍unknown/insufficient_data。原domain完整PASS；Wave25原sp_0129捕食断言按743e6478正式撤回，保留territoriality并验证predation unknown/精确旧来源/无small_fish或predatory，专项PASS。2测试文件提交6dd1d2c00109d94f2b05319674c60464aebca6b7，未改业务源码。黄颡鱼原属级测试改为现行Tachysurus后覆盖率通过但实际引擎required_fact_ph_missing，试验性测试改动已精确恢复，继续待裁决。阶段证据累计121/159组通过（17+102+2），38组待关闭（37实际失败+1超时），非单次完整gate PASS。批量过程5份生成审计文件有本地差异保留诊断，旧私有队列及恢复原件仍仅本地，未stage。预检PASS/releaseAuthorized=false。未推送/合main/部署；正式5f573a7d不变。

剩余38组原gate编号/名称（本轮原始40减已闭18、59）：19 Generic Species Onboarding；20 Taxon Onboarding；25 Research Debt Routing；26 Identity Debt Routing；27 Identity Bulk Plan；28 Dynamic Species Onboarding；29 Onboarding Approval；31 Auto Onboarding Blind；35 Core Field Coverage；36 Predation Decision Impact；37 Decision Audit Freshness（超时）；42 Identity Migration Audit；45 Decision Impact Queue；48 Deterministic Resume（缺compatibility-active-completion-batch.json）；67 V4 Shadow Eval；68 V4 Live Canary Contract（测试，不是真实派发）；69 V4 Product Assessment；70 Complex Whole Tank；71 V4 User Readability；72 Result Card；75/76 Stacked Wave04/05；88 Unified Wave16；98 Fully Informed Matrix；99 Release Badcases；100 Real User Pressure（11场景首偏差）；103 Knowledge Coverage（43 unexplained）；104 Unified Next Wave；115 Variant Inheritance Audit；119 Catalog Identity Boundaries；125 Collection Favorite Boundary；126 Collection History Entry；133 Care Guidance（Node import.meta.env.DEV）；134 Core Flow V1；146 Localization Rule Boundary；147 Diagnosis Presentation i18n；150 Aquarium Localization State Boundary；151 Add Fish Compatibility i18n。按关联批次先核实实际用户混养/入缸与字段权威，区分真实缺口和旧合同；集中对账撤回捕食/身份目录统计生成物；核对收藏/养护/i18n当前入口与旧断言；原缺档和超时单列，不新增门禁/功能。













## 2026-12-22 · A/B集中修复pH权威及风险建议

A/B集中修复本地提交936fb69fcd725691a38bfa45128df4d9a89ef710（9文件，4业务+5测试）：区分直接审核品系pH与原种继承，sp_0067珠鳞6.5–8/sp_0065蝶尾6–8/sp_0143红草尾6.8–7.8均实际pH7无缺项、5.5触发tank_ph_conflict，原blockedFacts仅约束继承，未知身份仍hold；属级pH仅接通coverage已选reviewed genus/family且字段来源数值匹配的现有resolver，sp_0047现名Tachysurus测试fixture优先级与越界风险PASS，生产仍reviewed_unknown/terminal_hold，不写入测试数值。混养caution+缺正向配对依据的操作建议、计划和可读结论保留空间/领地等实际调整，始终标明备选方案、不直接入缸；60→100/120cm真实case空间→领地、addPolicy complete_information、action need_information、复评仍需配对证据全部通过。原真实用户压力离线诊断由19/30至21/30（两处调整建议偏差关闭），9处尚待裁决，未修改原压力快照。原动态接入121组批量诊断0 compatible、18 caution、54 not_recommended、49 insufficient_data；其中至少3组pH/档案缺项待进一步裁决，五物种10配对仍需入缸证明；不将该专项标为PASS。wc_job_-7Me33RFReVmPHkR终态exit0；最终wc_job_XBWb6c0HT5iC37-D exit0，12/12（generic、approval、blind、taxon、gold-ram、wave28、pair-ceilings、positive-proof、alternatives、user-conclusion、lint、API types）；替代候选入缸许可0，实际添加false，正式写入0。原159组累计阶段证据由121至125（新闭合19/20/29/31），34组尚未关闭，非单次完整gate PASS；不重复M2。预检PASS/releaseAuthorized=false，五生成审计文件、私有队列和原研究依赖留本地未stage；未推送/接纳main/部署，Production保持。后续优先动态接入及剩余真实用户风险/入缸合同，之后统一历史快照及页面合同。

## 2026-12-22 · 动态接入与剩余九项压力行为集中闭合

## 2026-12-22 · C/D/E发布合同批量收敛

**2026-12-22 · 固定发布源码的Git历史收敛（最新）**：用户明确要求保留两侧历史、集成文件树与de84a9b5完全一致。本轮在原隔离工作区t6/aqua-final-release-check-20261222先验证远端main=e446d9876714898e6aca72c83b09154abd9db3d2、production=5f573a7d1ce7540fbef56b6c3d53e51916171b85；git cherry证明原生产独有5个提交均有等价补丁。原一次性裁决记录位置造成P0_OR_SUPERSESSION_CONFLICT，仅在根工作区DECISIONS.md将原文完整移至原全局P0声明之后，不改检查器/规则，原preflight恢复PASS。随后在既有隔离工作区通过本地双亲历史收敛提交 `d08ecd9e99bff0687fe03b309cc4c50d9b09e21e`，parent1=de84a9b52fd0be46ce48915e444a752c0727f7e7、parent2=5f573a7d1ce7540fbef56b6c3d53e51916171b85，tree=710cd4affe197f0a6b6633185a75fba9e75cb45c与固定候选完全相同，git diff --exit-code原候选→新提交PASS，tracked clean，两侧祖先关系PASS，远端main及release/production均具备FF历史条件，Authority preflight PASS/releaseAuthorized=false。既有159组/构建/Preview证据可按相同文件树追溯（原证据仍使用本地私有测试输入，非新SHA独立验收或机器放行）；不重复测试、不接纳103开发差异或c3bc95be养护增量。未推main/production、未切换canonical、未部署/改数据库；原生产预检与正式接纳仍未完成，不将本地历史收敛称为上线。后续只落实现有正式接纳及生产门禁，不改产品源码。


**2026-12-22 · 固定SHA正式接纳入口复核**：用户已明确授权 de84a9b52fd0be46ce48915e444a752c0727f7e7 为唯一发布输入及原流程生产发布。固定提交、94文件增量diff-check与既有159/159及Preview证据保持；Vercel重新读回 dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY READY/de84a9b5/非生产，正式域名 dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n READY/5f573a7d。远端main e446d987，开发目录main 500e60f9，原发布分支c3bc95be（不接纳10文件养护增量）。本轮新核实原入口 scripts/user-site-release-readiness.mjs 必须调用backend-release-gate、golden-path、vision fallback并要求干净且同步main，没有已有证据输入参数；production-promotion-preflight依赖remoteSynchronized===true。当前根工作区 scripts/project-status.mjs 相对固定SHA另有未提交修改，删除了remoteSynchronized字段（固定SHA保留）；不得混入发布。既有WORK_PROTOCOL要求完整发布范围clean diff-check，远端main→固定SHA仍58处旧格式问题，不能以本轮94文件PASS代替整体接纳检查。原head-transition入口要求已发生合法HEAD迁移、明确committed/dirty清单、证据SHA及原回执，不是绕过主线或发布授权的入口。现有开发恢复包已保全，未重置/清理、未推main/production、未部署或改代码、未重跑159；无新治理。正式发布仍BLOCK：必须由原维护者接纳精确SHA（不合并103开发差异），裁决既有格式差异及干净canonical接纳方式，并按原入口完成其必要检查；若坚持不重跑159，原入口目前无合法复用模式，须明确选择原入口必要运行或由原维护者正式接纳既有证据，不能伪造结果。用户生产授权已具备，不再索要相同业务授权。


**2026-12-22 · 开发修改与固定发布版本隔离（最新）**：用户明确不再逐个修复103个差异文件，未重跑159、未改产品功能、未合入个性化养护。正式根目录原main 500e60f9保持；私有恢复包 `/Users/chuchu/.codex/recovery/aquaguide/development-isolation-20261222-2oe8ei0t/development-changes.tar`（634542080 bytes，SHA256 da2ac73d0d705ef1b3f28b4e0994c8886907405f399e3623a358dcdcd6dd2815）已逐文件及源文件hash/mode核验：5434文件、3删除路径、2暂存路径，原274 tracked dirty与5168 untracked路径（含5嵌套独立worktrees原位保留）及Git index/status未改变；含staged/unstaged binary patch、index/status清单、manifest.json、verification.json。忽略文件留原位，不上传、不入Git；未清理/重置原main，未移动canonical authority。固定发布仅使用现有独立同仓库任务工作区t6/aqua-final-release-check-20261222@de84a9b52fd0be46ce48915e444a752c0727f7e7（4058 tracked文件，tree 710cd4affe197f0a6b6633185a75fba9e75cb45c，tracked clean，94文件diff-check PASS，私有review queue items=0，Authority preflight PASS；49本地测试依赖等不纳入发布）。最新远端release/aqua-atlas486-mvp-preview-20261216已被其他会话快进为c3bc95be59f9dedb0a68ef6a28122e5eed01c8f9（de84a9b5祖先，另31ef9b60个性化养护，10文件+663/-9），明确不纳入本次固定发布，不回退其他会话提交、不使用移动分支HEAD作为发布输入。原独立受保护Preview dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY重新读回READY/de84a9b5/target=null，生产分支仍5f573a7d，远端main e446d987。当前开发资料保全完成、固定发布输入隔离完成；canonical main仍未接纳，不能声称正式预检PASS。原入口仍需合法接纳精确SHA并保留开发资料，解决clean canonical与既有证据复用要求；不合并103个差异、不更改门禁、不新增治理、不重复测试。


**2026-12-22 · 原主线对账与生产预检（最新）**：固定候选de84a9b52fd0be46ce48915e444a752c0727f7e7不变，原159门禁及托管Preview既有PASS复用、未重跑159或修改产品源码。实际Git读回本地main 500e60f9（远端e446d987领先5提交），候选包含本地main全部提交，远端及本地提交历史均可FF；但正式根工作区274个tracked dirty、约5.4k普通dirty路径，两份养护文件有暂存改动（与候选内容相同）。324个候选相对本地main差分，重叠230路径中127字节/mode一致，103不同（87 tracked、16双方新增）。只读git merge-file三方演算：16可文本合并、71冲突、16双方新增不同；原git read-tree -m -u --dry-run HEAD de84a9b5实际拒绝40-DOCS/CHANGELOG.md未同步，不覆盖/清理/重置/暂存其他会话改动。原GitHub发布分支94文件增量diff-check PASS；远端main→候选整体569文件diff-check FAIL（29文件58处既有尾空白/空行，全部已存在于bf921b3e整体差分，非本轮94文件引入；本地main→候选2文件3处历史格式问题），无相对本地main受保护路径差异、无迁移/部署配置新增。Vercel CLI实际核验项目aquaguide、Production Branch=release/production；原只读生产schema脚本（与候选字节一致）wc_job_grwme46PQKYYH8bE exit0：ydiygvhuqpogmqlcvgob READY_CORE_USER_STATE_PARITY，17/17表、6/6 RPC、0 blocker、不读用户行、不写；项目ACTIVE_HEALTHY。原npm run readiness:production-preflight实际exit1，在scripts/project-status.mjs:70因canonical local main != origin/main失败，尚未进入后续user-site/159门禁；现有user-site wrapper要求干净main且内置重跑完整159，不用伪造CI/状态或绕过既有入口。原域名读回dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n READY/production/release/production@5f573a7d，Preview de84a9b5仍有效。未推main/改生产指针/部署/改数据库；普通账号及RAG非访客版阻塞。下一步只需在原接纳入口保全103不同路径及全部其他本地工作，分离开发内容与固定发布源码，裁决既有历史格式差异并使main同步；使用原门禁合法复用既有159证据（若原入口没有复用能力，须明确裁决，不能虚报PASS），随后正式环境候选验收及域名切换。无新增功能或治理。


**2026-12-22 · 固定发布候选完整159门禁及正式Preview验收（最新）**：冻结59a14c39，独立同仓库任务工作区 `/Users/chuchu/.codex/worktrees/aqua-managed/aqua-b16a966c-read-integration-20261218-bbc95f3f`，分支t6/aqua-final-release-check-20261222。仅2文件精确提交 `de84a9b52fd0be46ce48915e444a752c0727f7e7`，高风险底部返回调整接通既有resetAddFishAssessmentState（清除review/product/loading并递增request ID），加强单一清理入口合同PASS；未接纳个性化养护31ef9b60，不改RAG/资料/核心规则/数据库。原完整159组 `wc_job_gsWG8AMBe1hmupKk` exit0，BACKEND_RELEASE_GATE=PASS；复用原本地M2未跟踪依赖、私有cache SHA256 e97b58e5ef6c12e916ef09af0a26b9f7ce509ac072658dba032e18f0844f78d5、历史单条review queue SHA256 4d7378294dbf67069347a81879f72e113ab00cc1167abb7a2fa0b673795b35be，隔离环境禁止外部fetch，仅允许127.0.0.1，队列验收结束恢复原Git bytes，未纳入私有输入/未付费模型调用；不是远端CI可独立复现的声明。原npm run build wc_job_ZnUlkIUlWPJk_Oo8 exit0（已有大chunk警告；正常代码构建SEO staging发布跳过）。本地真实Chrome wc_job_w4Q5VP_KGOOkyl68 exit0，390/1440高风险返回→调整→缺证备选，原鱼缸未变/0 page errors。原Preview分支相对bf921b3e精确94文件路径清单SHA256 11c8d7d7d3948b0a9389dd25e190d76b24acaa8e770a10f3f9b46483f4b0fe4b，git diff --check PASS，无私有队列/受保护配置/迁移差异；wc_job_OMcztdxYJJQcR5oc exit0，远端release/aqua-atlas486-mvp-preview-20261216读回de84a9b5。受保护Preview dpl_22qnFfZB76Jjhd5bUCBPUzRVbNNY READY，https://aquaguide-efd1wzw7f-chusday97s-projects.vercel.app，SHA一致、target=null；真实托管Chrome wc_job_--m9qnpnnIY_XR6_ exit0，390/1440均普通账号暂缓/高风险返回清理/重新评估complete_information/仅备选/原鱼缸未变/0 page errors，API health200、匿名aquariums401、QA my-data404。非实际Safari（本机未安装Playwright WebKit）。正式发布原入口只读实测：canonical main HEAD 500e60f9，远端main e446d987，scripts/project-status.mjs:70明确拒绝不同步；候选相对本地main324路径，其中与本地dirty重叠230（127字节及mode一致、103真实不同），不覆盖其他本地工作；相对本地main无protected path差异，远端main未接纳。Production preflight尚未通过，DB健康/用户状态权限等后续门禁未执行；Production alias及release/production仍5f573a7d（原部署dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n），未改生产、未合main。下一阶段仅通过原入口接纳固定de84a9b5并保全103个不同的本地修改，完成原生产预检及受控正式环境验收与域名切换；不再重复159组/开发功能或增加治理。


**2026-12-22 · 最后五组合同与完整门禁复核**：`5115b66e` 精确7文件提交，#69/70/71/72/99各自PASS；恢复添加生物结果卡原有首要why/howTo、折叠依据、风险标识、行动顺序/复查/停止条件及原权限边界，保留20旧案例并增加3个经审核风险案例，10,440组配对可读性检查PASS，无RAG、物种资料或混养核心变更。原159组门禁在#15先后发现两个历史合同差异；`c96b71fd` 保留sp_0266/0411七字段权威及pH禁止继承、119个完整八字段与144个决策就绪，M1/M2三鱼集成PASS。完整剩余命令批量审计 `wc_job_Go9lNFe_Wbaide0y` 终态，152个独立命令执行（重复#23/24复用），#15/#23字段权威审批、#43身份复核队列、#110 Canonical架构三类真实差异及#138/#140本地HTTP被离线fetch guard误拦截，其余PASS（含最后5组复测、M2余8项、#158/#159）。`59a14c39d5ae73baf165b8893a669b55e667f58d` 精确4文件：#15/#23明确partial权威与正向风险证据缺项、#43原生成器从已裁决身份审计重建98条队列（6新增hold、1已解析退出；0自动研究/写入/晋升；68证据上限、30人工介入）、#110仅对两精确pH hold保留直接档案但禁止满字段授权；三项原测试全部PASS。#138/#140仅允许127.0.0.1 HTTP的原测试PASS，未改API。累计各组均有通过证据，但不同提交的专项PASS不等于固定候选完整159门禁PASS。另一个会话已修改共享Aquarium.tsx及TankRosterDialog.tsx个性化养护功能，本轮不覆盖、不stage、不接纳；高风险底部返回调整原单独清理review问题仍待共享页面冻结后接通既有reset helper，并在真实网页核对恢复的结果卡。原私有研究队列及本地研究依赖未纳入提交。当前发布候选`59a14c39`；停止在本地验收，未重跑最终固定版本完整门禁，未推送/原主线接纳/Preview/Production。下一步仅冻结原发布范围、消除并行工作区干扰、验证原依赖可复现及实际结果卡，执行原159组完整门禁，再经原接纳及受保护Preview流程发布；不增加功能或治理。


**2026-12-22 · 历史发布合同第二批收敛**：固定提交 `911d57c25ef6149fcf6e8ed3ca16a7eadfca55a7`（30个审计报告/测试文件）。本批15/20通过，累计154/159（逐批验证，尚未重跑完整发布门禁）。新增PASS：#35/36/37/42/45/67/68/75/76/88/98/103/104/115/119。47,278组鱼类合成条件配对：0 compatible、3,120 caution、19,077 not_recommended、25,081 insufficient_data；缺口身份23,299、公开证据803、正向入缸证明792、审核字段继承限制187，审计未解释缺口0（不等于资料齐全或许可入缸）。身份迁移98条现行边界，5,503组无旧显式边界的缺口对应46条未审核身份对象，自动迁移0；119种八字段就绪、7,021组矩阵无误发正向许可。Shadow原4例接受1/拒绝1/跳过2、最终判断改写0；Canary离线PASS，无外部模型调用。保留原安全断言，剩余#69 V4产品评估、#70整缸评估、#71可读性、#72结果卡、#99发布Badcase未通过：旧正向预期需按现行证据门禁裁决，结果卡实际缺少旧合同要求的why/howTo与引用/展开动作序列，部分风险详情仍需核对。下一步仅处理这5项，先区分旧断言与真实展示差异，不重开已通过页面、M2、动态接入及压力场景，不新增功能/治理；完成后才统一执行完整发布检查、原主线接纳、受保护Preview及正式发布。本批未修改src/packages/supabase，未写数据库、未推送部署；原私有研究队列未纳入提交。Authority preflight PASS，releaseAuthorized=false。


43761bb0a7c5a0beb1282b9b70cc4def2c1f59ea 本地18文件精确提交（2页面源码、9测试、7生成报告）。在4004d014固定基线独立复查剩余32组（压力历史报告另行审计）；原32组各自失败，不将采集job exit0当成发布PASS。覆盖层旧122→119由sp_0056身份hold及sp_0266/sp_0411禁止继承pH解释，13个对象的字段/身份差分已审计，保持486目录、308鱼域、144决策关键字段就绪、25软风险不全、94鱼身份hold、48可见软研究债（45捕食+3其他）、0可执行普通补全。研究债/身份债/批量身份计划原检查PASS；identity-first157/43自动研究候选/114人工或证据限制不变；129 variant-like、28 exact/unparsed。压力原30 case ID不变、27报告变化审计后使用原生成器，完整原压力门禁PASS。E恢复原历史私有缓存evaluation/reports/compatibility-active-completion-batch.json，源与副本SHA256 e97b58e5ef6c12e916ef09af0a26b9f7ce509ac072658dba032e18f0844f78d5相等，ignored/local only不提交，原deterministic resume 9 jobs 23字段10 supported/13仍待审核、0模型/0重新抓取/0权威写入PASS，生成review与HEAD一致；远程可复现输入仍需原安全交付机制。D: CareEncyclopedia import.meta.env?.DEV === true保证Node无env时关闭草稿图，8养护合同PASS；CollectionHub原统一overview仓储、内嵌history timeline及旧/collection/history重定向保持，修订历史静态断言；care_04替代已退役guide_water_deteriorate测试对象，canonical分类保持；诊断拆分后实际遗漏19项父组件已有状态/回调，恢复原连接，未改诊断规则或新增功能；原17问题类75题变体本地化PASS、观察记录/AddFish policy与核心流程14 Case PASS。lint、Vite build 9.50s PASS（chunk>500k警告，0当前SHA签名养护配图仍按原门禁排除），Chrome本地编译390/1440均旧history路由redirect、内嵌履历可见、诊断答案点击实际选中、0页面错误，未执行诊断模型或云端写入，非真实Safari/正式Preview验收。本轮新关闭13组#25/26/27/48/100/125/126/133/134/146/147/150/151，累计阶段139/159，20待关闭，不是单次完整发布gate PASS。原#37超时复核43.191s得到确切快照过期终态（非超时）；#42 43.475s快照过期；#45旧报告567 system_gap及#103 43 evidence_research未逐对证明分类，不重写为0。剩余#35 Core Field Coverage、36 Predation Decision Impact、37 Decision Audit Freshness、42 Identity Migration Audit、45 Decision Impact Queue、67 V4 Shadow Eval、68 V4 Live Canary Contract、69 V4 Product Assessment、70 Complex Whole Tank、71 V4 User Readability、72 Result Card、75/76 Stacked Wave04/05、88 Unified Wave16、98 Fully Informed Matrix、99 Release Badcases、103 Knowledge Coverage、104 Unified Next Wave、115 Variant Inheritance Audit、119 Catalog Identity Boundaries。下一步按同根因集中核对历史身份/捕食与正向入缸缺证审计分类、剩余V4及报告合同，D页面专项已闭合不重复；预检PASS/releaseAuthorized=false，五份原生成审计差异和私有队列留本地未stage。未推送/合main/部署，Production 5f573a7d为上次已核验正式版本，未本轮查询部署。

### 上一批动态接入原记录


4004d01448de2f6ffaf3a3917de4d848769d0ab1本地精确10文件（8源码/共享规则+2测试）：动态Provider同一已审核fact按原Domain hasDecisionAuthority三关键字段+来源+身份核对进入原档案边界，不再强制静态Profile；121组前诊断的species_runtime_profile_missing归零。sp_0242白子金龙5–8及sp_0257黄金斑马异型6–7.2已审核inherited pH在既有allowlist内恢复，pH7读取、4越界PASS；sp_0266黄金珍珠虎/sp_0411特级蓝宝石雷龙旧phase2明确inherited pH与后来a428a02d空继承清单冲突，维持原blockedFacts及历史审核来源，coverage同步reviewed_unknown/terminal_hold，不新增批准；真实generic-ready 121→119（纠正误计，不删除资料）。原动态专项完整PASS：119组0 compatible/18 caution/54 not_recommended/47 insufficient_data，47缺项全positive_入缸证明，五种10配对及两单独held/两允许继承回归通过。压力原9偏差集中裁决：sp_0039保留身份未决并以现行sp_0063硬公开温度缺证独立复核，species_only初筛与实际tank:null入缸缺输入分开；caution入缸缺证不放行；已知负荷/追鳍/群体风险在仅正向证明缺失的insufficient_data仍提供具体调整和序列；领地优先、明确群游数量优先于软空间保留；多配对hard block优先于正向缺证（addPolicy block不被complete_information覆盖），警告级领地仍deferred；单种退出混养不留旧风险、提示未选择第二物种；填尺寸后pH风险和独立配对缺证保留。原压力30个case ID全部不变，实际全部探针PASS 21→30/30（只读诊断summary failed=0，27场景与历史报告有差异）；原完整压力入口仍仅历史报告deepEqual失败，不冒充整组PASS、不写报告。wc_job_qK1DxDbushSRYdFl终态exit0、14/14（dynamic/domain/generic/approval/blind/taxon/gold-ram/wave28/pair ceilings/positive-proof/alternatives/user-conclusion/lint/API types），未重复M2。累计原159组阶段证据125→126（动态#28闭合，压力#100仅行为闭合、快照未闭合），33组待关闭，非完整gate PASS。预检PASS/releaseAuthorized=false，五份既有生成审计差异、私有队列和恢复的离线研究依赖仍本地未stage；未推送/接纳main/部署，正式5f573a7d不变。下一阶段统一审计原历史快照差异（压力27例输出及126/159剩余统计）、页面合同和其余实际失败，不再次开发已通过动态和压力行为。



## 2026-12-22 — Fixed-tree admission entry repaired (d08ecd9e)
Original registrar installed; local and original WebCodex fixed-tree admission PASS. 19+7 targeted tests and independent Critic/Evaluator six dimensions PASS. Candidate/source tree preserved; no Production changes. Current command, limitations and next step: CURRENT_STATE.md. Evidence: /Users/chuchu/Documents/New project/aqua-release-entry-20261222/RESULT.md
