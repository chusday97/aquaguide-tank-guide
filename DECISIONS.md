# Aqua Decisions

## 2026-12-09 · Aqua T0 身份草稿与正式鱼卡发布分离
- 现有 `public.species` 继续作为唯一物种表；允许 `identity_only_draft=true` 且养护字段为空的内部 `draft`，不再为了物种身份扩容虚构养护常识。
- 对内新增独立的严格身份草稿 Admin 输入；原完整 `speciesAdminInputSchema` 未放松。发布路径拒绝身份草稿，数据库也校验 `published` 必须不是身份草稿且九项原必填养护字段完整。
- Reviewer 的“来源范围支持”不是科学 Field Authority、资料许可或兼容绿灯。完成后转正式鱼卡的流程须另行按原 Reviewer/Field Authority 受控验收。当前12条仅已接入待审身份数据，0条正式新鱼卡。


## 2026-12-08 · Aqua T0 物种扩容顺序（非新产品P0）
- 下一独占执行先交 T1：12 种常见家庭观赏鱼来源约束身份候选（精确 `src/data/catalogPendingHouseholdSpecies.ts` + `src/data/catalogReviewSourceCandidates.ts`）；原 T6 发布任务未关闭，保留后续排队。
- 现有486目录卡中鱼类308，含观赏品系，不等于独立物种数；12个候选目前没有正式 `sp_*` ID。来源分类确认不是家庭水质、体长、群游和兼容事实的 Reviewer 批准。
- 不改变原唯一 P0 的混养硬风险及 Field Authority；先让 draft 身份可被现有 T1 来源入口读取，随后按 T0 串行窗口进行真正的新鱼卡展示、搜索、T2 安全回归。批准数与 Production 写入均为0。



> **原全局产品P0仍是 `Decision-ID: AQUA-P0-M1M2-20261121`**，其 `Supersedes (priority only):` 旧RAG优先级的决定不变；本次60鱼只覆盖 M2 *新增审核执行范围*，并非创建第二个全局P0，也不使RAG再次成为主线。

## 2026-12-22 · 固定发布 SHA 的一次性用户裁决
用户明确允许正式接纳 `de84a9b52fd0be46ce48915e444a752c0727f7e7` 已取得的验收证据，并单独接受该固定范围的58处既有格式差异。仅适用 tree `710cd4affe197f0a6b6633185a75fba9e75cb45c`，原远端main基线 `e446d9876714898e6aca72c83b09154abd9db3d2`，569路径NUL清单SHA256 `7e3a988461299d8a6541ad9defec464d4aae108a9e3e34fbca278ee320db6a40`；实际git diff --check告警输出SHA256 `b28950ff266d6ab0e0da0801738adf21bc4c60d089c98f9ed8e878a2f92c36be`（29文件58处，原bf921b3e整体差分同为58处，最近94文件增量PASS）。此为用户明确的一次性产品/发布裁决，不是机器门禁PASS、签名许可或自动主线接纳回执。证据仅限原159组本地测试成功事件（使用原私有测试依赖、队列恢复，仍保留前两次失败）、原构建、托管Preview、生产数据库只读检查；不声明未验收Safari或远端独立可复现CI通过。不接纳其他会话103个开发差异或c3bc95be养护增量，不修改产品/数据库，不新增永久免检规则。原入口目前无历史证据复用参数且要求干净同步main；仍须由原维护入口落实此裁决，不伪造工具通过、不覆盖保护。

 
## Decision-ID: AQUA-PRODUCT-DELIVERY-EXPERIENCE-FIRST-20261221 · 当前交付执行优先级
- 用户决定将主线切回产品发布与实际使用体验；独立RAG质量任务不再阻塞可单独验收的图鉴、混养、养护与鱼缸交付。替代旧记录中的下一开发/研究顺序，仅变更执行优先级；原家庭混养M1→M2产品目标及机器声明、科学/安全/发布边界保留。
- 复用已存在的发布工作区与精确候选，不增加系统、工作区、审批链或目录扩容。按真实证据将CURRENT_STATE、BACKLOG、ACCEPTANCE更新为最新状态；每个有效批次按原文档职责追加实际变更、测试、候选版本、上线状态和剩余动作，不以历史通过推断最新上线。
- RAG保持独立未验收状态，冻结结构与模型预算；正常授权入口可用后再执行真实测试，不通过其他工具重试已拒绝操作。生产部署保持独立授权，不隐式开放新RAG。
 

## Decision-ID: AQUA-M2-HOME-FIRST-FIVE-RISK-TIERS-20261205 · 家庭混养体验优先、五风险字段和三层物种范围
- **只调整原唯一产品P0混养M1→M2的下一执行和验收，不创建第二套Authority或审核系统。** 用户优先要「能不能混、为什么、先做什么」，不得以每个普通养护展示字段的逐篇科研论文签发作为初筛可用性的前置条件；真实新增鱼只仍受原独立安全许可约束。
- **三层物种范围：** Focus60固定首批，先完成真实两鱼/三鱼计算、风险原因、替代、加入备选及保存刷新；Top100–120为根据真实选鱼/搜索需求、现有合格资料、身份和家养空间筛选的下一批候选；Top150仅是扩展上限，不能为凑数加入大型/高难鱼或把观赏品系当独立生物学物种。现308鱼条目含重复品系；「覆盖80%小白」未经用户行为数据验证，禁止宣传为事实。
- **新增补全优先只聚焦五项：** 最大成体体长（adult_size）、性情（social_behavior/behaviorTraits）、咬鳍风险（finNippingRisk/fin_nipping）、领地行为（territoriality）、建议群养数量（minimumGroupSize）。优先复用既有Reviewed Field Authority和已有Profile，做字段支持值/未知/缺失与消费者使用差分；目录静态temperament或类别推断只能做普通描述，不能伪造已审科学结论；咬鳍未标注≠不咬鳍，群游数不得从野外研究N推断。
- **事实流水线冻结发散：** 常规流程只复用原「规范化数值/枚举抽取→精确物种身份、站点条款/许可/署名和家庭适用性标注→现有Reviewer/Field Authority入库→Domain实际消费」。不得为每个字段新建脚本、Reviewer或审批系统；普通已审事实不重新逐篇审论文，决策性争议/高风险外源事实仍沿原审核机制。只提数值/枚举降低版权复制风险，绝不表示数据集权利或反爬条款已自动解决；当前非商业用途单独标记。
- **混养统一契约：** 初筛继续四状态 compatible/caution/not_recommended/insufficient_data（可在UI主视觉用三档风险+独立资料不足说明），清楚区别潜在相容与当前鱼缸实际入缸许可；水体、温度、pH、空间、体型、捕食、群游/生物负荷仍参与安全判断。计算器、T4鱼缸加鱼和T3 AI顾问复用同一T2 Domain，不允许AI覆盖规则或因绿灯比例目标放松硬风险、PairRule及addPolicy。
- **验收由科研数量转为用户结果：** Focus60五字段的已审/未知/缺失和实际消费映射；六组真实家庭两鱼/三鱼组合风险及动作一致（已知硬危险0错误绿灯）；可解释建议、替代、调整缸参数后重算、保存刷新；Safari/受保护Preview独立验收。1770对Focus60初筛中358初筛可行不等于正式入缸许可，当前正式正向PairRule=0；禁止按固定绿灯百分比优化。反馈「成功/失败」只进入待复核证据，必须有水体、尺寸、数量和时间条件，不能自动更改规则。
- **串行Owner：** T0此轮只注册新验收标准；下一唯一业务执行T1-FOCUS60_REUSE_FIVE_RISK_FIELDS_EXISTING_CONSUMER_DIFF_01，复用现有60鱼和已审投影输出60×5实际消费差分；批准新增事实后才交T2定点修字段消费→T4/T3/T5链路验收。0新增审核批准、0云端/Production、0新增脚本。证据：evals/AQUA_T0_HOME_FIRST_5RISK_TOP60_120_150_ACCEPTANCE_20261205.json。

## Decision-ID: AQUA-M2-TWO-STAGE-OUTPUT-20261203 · 基础初筛与真实入缸两层结果
- **归属与优先级：** 原唯一产品 P0「混养 M1→M2」的结果交付分层；不建立第二个 P0，不替换已审核科学数据、四档 Domain 结论或正式入缸许可。
- **产品原则：** 对同一两鱼／三鱼组合，并列展示①物种基础初筛（已知水体、环境、行为风险；不得当作可入缸）②当前鱼缸入缸判定（鱼缸实测条件、来源/PairRule、生命阶段及 Domain addPolicy）。已审真实冲突不得被资料不足覆盖成“无风险”，初筛绿灯不得授权入缸。
- **缺口归因：** 区分用户可补充的实测 pH/温度、空间与真实生命阶段，和 Aqua 系统待审的身份/专业字段/直接正向 PairRule；GH 缺失不会单独阻止普通初筛，硬度敏感或明确已审冲突时才建议检查。
- **本轮范围：** T2 先输出可测试的 typed 服务契约，不改变 Domain。由 T5 在后续独立写入窗口决定如何在混养页显示两层，不自行绕过既有加入鱼缸动作门禁。

## Decision-ID: AQUA-M2-HOME-AQUARIUM-OUTCOME-FIRST-20261201 · 家庭观赏鱼养护优先（最新用户纠偏）
- **Supersedes (M2 next execution priority only):** 原围绕26字段继续深挖野外食性、论文source_id及剩余16项生态来源的默认派工；旧研究证据完整保留私有待审，不删除也不当作商业养护批准。**不创建第二个全局P0**，唯一活动P0仍是混养M1→M2。
- **产品目标：** 服务家庭水族爱好者，直接回答我的鱼缸能养什么鱼、几条、多少空间、是否与已有鱼混养、有哪些现实风险、下一步怎么做。优先已有Focus60家养鱼、常见两鱼/三鱼场景；308鱼目录与其他248延后物种原信息完整保留。
- **优先字段：** 精确学名/品系、淡海水、水温/pH和确有意义的GH、成鱼体型、实际最小水体、建议饲养数量、性情/咬鳍/领地/捕食风险，以及成长/繁殖例外；明确来源与适用条件，野外实验群数不能继承为家庭最小群游数量。
- **来源默认路径：** 先复用原Field Authority已审养护知识，再批量匹配合法可商用的专业家庭水族结构化数据/现行养护指南；精确核对物种、字段、许可证与家庭饲养适用性。模型只做意图理解及有依据的解释，不自主创造事实。
- **野外科研只作异常复核：** 已有家庭养护资料发生重大矛盾、存在实质安全风险或缺少会改变关键决定的专业证据时，才对限定问题走原Reviewer。TroPhish 608和剩余16项野外资料深挖不再作为默认开发阻断，不能要求全部26字段审完才改善普通家庭养护。
- **产品验收：** Focus60可用家庭档案覆盖率、常见组合实际回答质量与风险准确性、四档有条件结论、来源和可执行建议、两鱼/三鱼保存刷新。不可为绿灯比例制造虚假安全；物种初筛与真实入缸资格依旧独立，入缸继续由原Reviewer、Field Authority、PairRule和实际缸条件审批。
- **权限与治理：** 不放宽科学安全/商用许可，不重新创建Reviewer，不自动写生产或推GitHub/Vercel；RAG/图片独立任务不变。本次仅改变M2下一任务优先级，不代表任何新资料已批准或真实页面新验收完成。

## Decision-ID: AQUA-P0-2-PREVIEW-STAGED-20261130 · 本地精确候选/远端审批隔离
- **Supersedes (P0-2 next release execution only):** 原“继续研究历史图片权利/重复核对81张候选”不作为本阶段发布的泛化前置任务；保留图片原构建Guard和任何具体版权/数据安全拒绝，不对未经核验的权利做自动批准。P0-2目标仍为最新混养结果页真实按钮、重算、收藏、刷新、0自动入缸。
- `3135`是完整Canonical Dirty开发页；新增`3140`是HEAD `500e60f9`＋32文件v2 SHA `e3272f472309`的独立本地只读预览，已Chrome桌面/390和真实Safari全10项通过。持久化构建来源是SHA锁定的源码归档，非临时PID。
- 依根`CONSTRAINTS.yaml`，**“推进”不等于发布许可**。本地3140可用并不代表远端Vercel已部署；只有用户明确授权对应精确v2**受保护Preview**，才能远端写入并在部署SHA上做Safari验收；GitHub/Production需各自授权。正式证据`evals/AQUA_P0_2_V2_LOCAL_PREVIEW_20261130.json`。

## Decision-ID: AQUA-P0-2-RESULT-ACTION-CLOSURE-20261130 · 最近一次开发交付排序
- **仅调整原唯一全局混养M1→M2 P0内的执行顺序，不创设第二个全局P0。** 用户要求近期核心交付是结果页能执行调整、重算、查看替代鱼和保存，而不是继续查论文、扩展Reviewer或增加新混养规则。
- 本地1280/390浏览器、隔离鱼缸26°C保存返回、全构建PASS，依据 `evals/AQUA_COMPATIBILITY_RESULT_ACTIONS_20261130.json`。**下一步**：最新受保护Preview真实Safari体验与版本接纳；科学审核、安全入缸权限及Production审批保持独立门禁。


## Decision-ID: AQUA-COMPATIBILITY-PRELIMINARY-SCREEN-20261130 · 初筛与正式入缸分层
- 属于既有全局`AQUA-P0-M1M2-20261121`阶段内的实现决策，**不是第二个活动P0**。用户要求混养从“全部资料不足”恢复可用四档：允许物种级属性及已有直接风险做确定性初筛，继续严格保护正向入缸审批；将关键未审风险从虚假绿色改为可追溯谨慎。
- 首批60物种240对实测28初筛可行/141谨慎/71不推荐/0基础缺损。宝莲灯＋熊猫鼠仅pH6.0边界相接保留谨慎，用户指定绿色期望进入科学核验HOLD，不修改原科学范围或增加假PairRule。决策记录和测试证据在`evals/AQUA_COMPATIBILITY_ENGINE_SCREENING_VS_STOCKING_20261130.json`。


## Decision-ID: AQUA-M2-FOCUS-60-HOME-SPECIES-20261129 · 首批60常规家养鱼替代308全量新增M2审核
- **Supersedes (M2 next execution scope only):** `AQUA-M2-FULL-CATALOG-BATCH-FIRST-20261128` 的“308鱼一齐新增专业字段/Reviewer”优先级。308鱼+95字段历史差分仍是可信底座，后续新增科学审核及混养候选优先只针对60种，248种暂缓；不删除也不重做旧数据和鱼缸身份。
- 60个唯一`speciesId`和60个不同的双名学名，按25常规群游、4胎生、9底层、6迷鳃/斗鱼、10慈鲷、1金鱼代表、5海水观赏鱼的产品类别编排。品系选择仅是本批代表，不代表其余变种获得字段继承权，也不将海水与淡水混养。
- `src/data/aquaM2Focus60.ts` 是唯一新M2群组允许表；旧30个首发对象含无脊椎，保持历史独立记录。45个已审核心条件满足普通建档，15个待证；优先处理26个直接专业缺口，69个暂缓。候选展示属于“参与当前混养功能测试”而非“科学已批准正向混养”。
- 保护：原`CatalogFieldReviews`/Field Authority和PairRule、两/三鱼真实用户验收、保存与刷新、RAG G3与Production发布门禁不变；用户已保存的248非重点物种和旧深链不删除。非商业阶段CC BY-NC许可按既定使用范围保留。





## Decision-ID: AQUA-M2-FULL-CATALOG-BATCH-FIRST-20261128 · 全308鱼批次优先


- **Supersedes (M2 only):** 逐鱼研究。改为308鱼字段全量差分、95缺口批量进原Reviewer；仅异常个别复核。科学、版权、入缸、生产发布门禁不变，详`PRODUCT.md`／`RULES.md`。

## Decision-ID: AQUA-TASK-WRITE-20261127 · 日常开发不逐笔审批

用户确认在 Aqua 正式工作树对已授权任务的日常编辑、测试和 Authority 收尾持续授权。任务内以起始登记摘要和精确路径校验变化，完成后按现有 Authority 流程登记，后续会话读取最新回执。此决定替换每次编辑前重新要求人工批准的流程。研究内容签核、生产发布和不可逆操作仍各自适用其审批规则。

## Decision-ID: AQUA-M2-THREE-LAYER-20261123 · 用户批准的三层混养数据架构
- **产品架构已批准，科学字段尚未批准：**保留现有486条图鉴，以同一catalog species ID连接308种鱼的展示字段和已审专业字段；展示文本不得自动授权混养硬阈值或正向入缸许可。不建立第二套物种库、重复知识映射或新混养引擎。
- **层1：数据与来源。**复用现有fishData/runtimeContentCatalog、CatalogFieldReviews/SpeciesKnowledge与FishBase、Seriously Fish、GBIF、既有科学来源；批量差分，并保留精确身份、品系、来源版本、字段适用目的和合法使用许可。
- **层2：独立字段审核。**原Field Reviewer核对来源原文、物种、生命阶段、养护条件和版权；只有reviewed+supported并具有可解析来源的字段才接入正式知识/混养数据。GH、摄食或品系环境研究候选不得自动生成PairRule。
- **层3：确定性混养判断。**继续用现有reviewSpeciesAdditions/Compatibility Domain比较水温、pH、GH、体型、群体、领地、捕食、阶段与空间条件；没有直接兼容依据或鱼缸条件时维持资料不足，不能放出绿色入缸许可。AI仅辅助映射、查缺与解释，不负责科学审批。
- **用户产品验收顺序：**308鱼同ID字段与来源映射、批量来源审核、至少1条真实独立批准新增字段在正式引擎中改变合理结论且不能越过PairRule、全新两鱼/三鱼在本地网页完成选择、条件编辑、依据、保存、刷新读回。全部通过才算M2新增完成，RAG/图片/正式数据库/GitHub/Vercel独立HOLD。
- **架构第一笔真正修复：**本地Git 500e60f9精确2文件，修复旧图鉴温度、pH、成人体长、最低缸体未审核数值混入Domain阈值；真实身份HOLD对象展示字符串被更改也不再凭空生成已审温度硬冲突。证据evals/AQUA_M2_CATALOG_FIELD_AUTHORITY_RUNTIME_BOUNDARY_20261123.json。新科学审核0。


## Decision-ID: AQUA-P0-M1M2-20261121 · 决策替代链与作用域（2026-11-21）
- **Supersedes (priority only):** 旧`.ai/WORK_PROTOCOL.md`的“RAG M0为唯一活动里程碑”、旧`.ai/ACTIVE_STAGE_CONTRACT.md`内RAG检索作为**全项目**P0的措辞，以及本页/历史BACKLOG里FishBase GH Ref30491或单项摄食研究自称下一全局P0的标题。
- **Effective:** 唯一产品P0以根`BACKLOG.md`顶部`CURRENT PRODUCT P0`及根`CURRENT_STATE.md`实况为准，现为混养M1→M2（M1与既有产品数据路径局部PASS，新字段增量OPEN）；下一真实工作是既有审核链新增至少1个合法reviewed字段并在正式产品读取验证。
- **Explicitly not superseded:** RAG G3/M0独立FAILED/BLOCKED、混养的独立字段审核/PairRule/入缸门禁、非商用许可、冻结UI/安全规则、Production与收费调用的单独授权。历史文献与旧测试保留证据身份，不再自动赋予执行优先权。新建议未经用户明确确认不得创建Decision-ID或改写验收门槛。

## Decision-ID: AQUA-M2-LICENSED-SOURCE-MATCH-FIRST-20261129 · 95字段优先匹配明确许可的结构化来源
- 95个直接专业字段缺口按精确学名+字段语义批量匹配许可明确的数据库/专业养护网站；先来源许可与适用范围，再进入原有Reviewer和Field Authority。只可浏览不代表可复制；CC BY-NC/保留版权/许可未知来源不得进入商业数据底座。
- 首轮TankmateChecker自有物种表CC BY 4.0，命中`sp_0470/social_behavior`与`sp_0473/social_behavior`两条候选，新增待审source-field pair 1条，既有草案来源复核1条；均不自动批准。`sp_0473`的群养数量冲突须独立核验。其余来源类型只用于分类学、分布或研究索引时，不可误作家庭养护值。
- 每条候选保留原页链接、来源/作者、许可证、署名、字段值、物种和生命阶段适用范围、冲突及审核状态。来源不足、冲突或影响混养结论时再单独检索原始论文。玻璃猫鱼Gong/Smith审核继续独立管理。

## Decision-ID: AQUA-M2-LOCAL-OLLAMA-ORIGINAL-REVIEWER-20261128 · 原Reviewer使用本地Qwen3.5:9B
- Aqua正式商业产品的独立Reviewer不使用受非商业/非盈利条款约束的ModelScope API-Inference。经用户明确授权，原`run-aqua-m2-independent-field-review.ts`沿原CatalogFieldReviews/Field Authority与原source SHA/Ledger，切换到本机Ollama `qwen3.5:9b`（Q4_K_M、Apache-2.0），仅对现有`sp_0458/social_behavior`两条来源任务各执行一次，串行、无重试，不创建第二套Reviewer。
- 执行结果：Gong 2025任务的429字符摘要摘录在`under hypox`处截断，模型返回的引文将`invest- igate`规范化为`investigate`，未通过精确原文契约，记无效HOLD，不重试。Smith 2023任务取得source-scoped receipt，支持同种群游/社交互动的定性观察，但未证明生命阶段和精确最低群养数；回执明确`canPublishField=false`及`canPublishPositivePair=false`。
- 两条结果均不构成科学终审、记录级权利签核或Field Authority批准；`minimumGroupSize`继续null。下一步先补齐Gong原PDF相关摘要并重算passage SHA；对该来源再次发起模型审核必须另行授权。详见`evals/AQUA_M2_LOCAL_QWEN35_REVIEWER_RUN_20261128.json`。


## Decision-ID: AQUA-M2-OPEN-COMMERCIAL-NO-LICENCE-APPLICATION-20261128 · 用户取消批量书面授权前置条件
- **Supersedes (M2 source acquisition priority only):** 2026-11-28原先将Seriously Fish等专业数据库“询问、购买、取得批量书面授权”作为M2产品P0的建议。今后**不申请这类商业授权、不为谈判或采购等待**；既有联系稿仅保留为历史，不发送。
- **仍受保护：** 只从许可明确覆盖实际字段、允许商业使用的CC0、CC BY或其他已证实开放来源取得候选；对自有编辑资料与第三方转载数据分离，逐字段保留许可证、来源、归属、署名、许可版本、原始记录和科学适用范围；使用权核验不是采购许可证，不放宽独立科学Reviewer/Field Authority/PairRule。
- **执行：** 唯一308鱼目录的95项真实科学缺口分批匹配→原Field Reviewer draft→独立科学及记录级权利核验→原Field Authority→真实两鱼/三鱼页面及保存刷新；未经批准不改变runtime，不绕过风险和入缸门禁；不自动部署、GitHub推送或写Production。

## Decision-ID: AQUA-M2-DUAL-TRACK-LICENSE-20261123 · 可商用底座与非商用隔离
- 用户确认长期底座优先CC0、CC BY等允许商业复用的专业数据；CC BY-NC仅限符合许可的非商业阶段隔离使用，逐字段留出处、署名、版本和可撤换状态，未来商业化不得默认为可发布。
- 四类处置：符合许可的开放字段记录至结构化来源层；受限批量/商用权优先找开放替代，无法替代再申请；图片逐文件独立视觉与授权审核；科学不充分与合法权利不明分别HOLD。混合来源逐源核权，不以一个开放来源自动覆盖整字段。
- 此决策只调整原混养M1→M2中的来源管理，不改变FieldReviewer、PairRule、G3/M0和生产权限。2772行首次机器分类位于`evaluation/product/aqua-m2-field-license-classification-20261123.csv`；自动分类不构成法律/科学签核。

## Decision-ID: AQUA-M2-STRUCTURED-BULK-20261123 · 完整结构化数据优先于逐篇论文
- **Supersedes（优先级）**：旧“50个定向缺口/7种精确捕食鱼/L240单篇研究”不再构成全项目下一执行P0；旧证据和科研待审任务保留。上一版三层架构、科学Reviewer、正向PairRule及生产门禁不放宽。
- **唯一数据主线**：覆盖308鱼全部8项核心字段（2464槽），GH 308槽独立扩展。先批量下载合法结构化CSV/JSON或复用带版本快照的本地FishBase，按精确学名与原catalog ID匹配。所有来源保留原单位、范围用途、许可、时间、SHA、来源页；变种/品系不自动继承。外站“已审”不等于Aqua审核通过。
- **首批实测**：本地FishBase fb/v24.07五张Parquet源文件SHA逐一核验PASS。AquaCompat 2026-10-22 CC BY 29条CSV已实取4525字节，SHA256 c00bc60d60e0531f46a66b163d0d88c5b90637753ffe74c692d38f9223957351；准确命中10个Aqua鱼类ID。308×8当前已审1271、未就绪1193；GH已审64、未就绪244。此CSV所命中的温度/pH/最低缸体核心字段已在Aqua原本审核，新增待审核心填补0；9条温度/pH范围差异及7条GH范围差异只作为批量复核资料，不认定原值错误。旧FishBase已有12条未就绪捕食候选，仍缺直接科学适用性。
- **来源后续**：FishBase新版fb/v26.07在公开仓存在，但Mac访问data.source.coop TLS超时，未下载；Aquarium Compass公布75条JSON，Mac访问页面失败且数据重用权未验证；绝不把这些来源误称已导入。优先安全恢复大覆盖结构化下载，再做二轮差分；不要重回原文逐篇摘抄。
- **审核与产品**：字段范围差异需同源意义、生命周期、对象与权利核验，获独立科学审核及原Field Authority批准后方可写入CatalogFieldReviews/SpeciesKnowledge，不自动批准入缸或新增正向PairRule。保持“无确证不绿灯”门禁，同时单独评估对低风险组合的表达是否太笼统；非绿灯条件性建议可讨论但不能暗改门禁。当前新科学批准字段0、正向PairRule0，新字段真实两鱼三鱼网页验收仍OPEN。
- **复现入口及证据**：npm run -s research:compatibility:m2-full-bulk-diff；npm run -s test:compatibility:m2-full-bulk-diff（已并入正式test:compatibility）。原CSV evaluation/product/source-samples-20261123/aquacompat-29-species-traits.csv；完整2464字段差分evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json/.csv，另16条范围复核队列CSV。仅本地研究，无GitHub/Vercel/生产数据库写入。



## Decision-ID: AQUA-M2-SUPABASE-STAGING-20261123 · M2数据流程的唯一执行顺序
- **2026-11-23 最新两条任务均属于既有唯一M1→M2产品P0，覆盖此前“只做6条社群审查”的下个执行顺序，不覆盖科学/版权/正向PairRule门禁**：先批量精确对象身份和品系逐字段继承审查，再并行对6个已入私有暂存的历史`social_behavior`事实走独立科学/版权审批。现行1193未就绪核心=91身份对象728槽 + 57个品系对象370槽（303未审身份桥、63字段被已有allowlist禁止、4允许但缺事实）+95直接专业债。已审身份不再反复排队；共享亲本仅合并检索，不自动合并个体品系或给源字段发布权。独立本地Ollama`qwen3.5:9b`源范围QA已评估6条历史事实，拒绝2026固定“5条”及正向混养许可，但本地模型不是最终独立科学或版权Authority。真实批准新字段0/产品增量0，最终仍要在原`FieldAuthority`受控审批并做全新两鱼/三鱼浏览器联动验收。证据`evaluation/product/aqua-m2-identity-variant-field-review-20261123.json`与`evals/AQUA_M2_SIX_SOCIAL_LOCAL_OLLAMA_INDEPENDENT_QA_20261123.json`。
- **2026-11-23 真字段来源增量已由旧0变为6个独立未审social_behavior候选**：原FishBase四表199个水域/体长/食性候选本身确实无净增，现独立发现其`species.Comments`中历史`Ref51539`的“观赏鱼饲养”字段，并以BMELF1998原Hessen政府报告逐物种交叉核验6个确切`Gesellig`类别；sp_0134 Iriatherina原表缺行且旧缸长有冲突继续HOLD。六条新来源及六个`scope_hold`候选已实际入原`aqua_import`，双次云端幂等后总6批次621源行275候选，正式数据和入缸权限不变。新资料历史一般≥5不能当2026固定最低/现代安全授权，需独立Reviewer验证旧属名、适用性、法律/CC BY-NC许可；合格才进原FieldAuthority，再做真实两鱼三鱼产品验收。回执`evals/AQUA_M2_SIX_SOCIAL_GROUP_GOVERNMENT_SOURCE_PRIVATE_CLOUD_20261123.json`。Aquacellum508行API准确匹配57鱼但13条未审原始碰撞只有1条潜在群体数线索，来源仍HOLD，不整库复制。
- **2026-11-23 批量数据从“上传多少行”转为“先验证字段净增”**：完整308鱼×8审计将1193未就绪分成物种身份728/品系370/其余95直接专业缺口（39 catalog ID；领地29/群体24/捕食23/缸体10/pH8/温度1）。已实读AquaCompat29 CC BY CSV（10鱼精确但字段已审）与TankmateChecker99 CC BY轻量JSON（无学名/群数/领地/直接猎物），能证明新增精准字段数均0；Aquarium Compass75条可下载据称存在而再使用许可/源文件未核、StockingLab1003无批量许可且限制竞争商业复制，均UNKNOWN/HOLD。不把下载数代替科学增量，也不再将零价值来源推Supabase。机械入库前门禁`evaluation/product/aqua-m2-husbandry-net-gain-gate-20261123.json`及39鱼95缺口CSV；保留原FieldAuthority、Reviewer与PairRule审批权。
- **2026-11-23 鱼类结构化源增量验收门槛已落地**：已将FishBase`fb/v24.07`四张Parquet中104来源物种的586原始数据行及199待审字段真实合并进既有AquaGuide Supabase私有`aqua_import`，云端现为5来源批次/615源行/269候选字段。98唯一物种关联、48重复物种来源行身份HOLD；来源CC BY-NC4仅非商业且`rights_verified=false`、正式public全不变。虽然数据量增加，**当前1193未就绪核心字段实际新增可补直接候选为0、科学批准0**。下一批必须先证明来源能补未审核心/独立GH再上传，优先水族行为与真实空间条件；继续沿原FieldReviewer/FieldAuthority/兼容引擎，不创建新产品P0。数据云端回执`evals/AQUA_M2_FISHBASE_V24_BULK_CLOUD_IMPORT_20261123.json`。
- **仅调整现有混养M1→M2内部数据工作优先级，不创建第二产品P0。** 替代之前“先继续下载第二批结构化数据，再考虑云端持久化”的安排：**Supabase私有待审层接通 → 首批AquaCompat29条云端入库与读回 → 扩大FishBase等可合法复用结构化数据 → 独立科学Reviewer批量审核及现有Field Authority批准 → 新增字段在真实两鱼三鱼网页的判断、证据、条件、保存及刷新读回。**
- 不重建486物种图鉴、不更改原官方字段审核表；原始数据在私有schema暂存，不得因数据入库直接成为已审混养证据。每批必须保留原来源URL、版本/CSV SHA、来源许可、精确学名/原catalog ID、字段/语义状态。外站“reviewed”不能自动签发科学权限或正向PairRule。
- **2026-11-23 本阶段真实完成：私有生产schema迁移+首批29条云端上传/复核**：AquaGuide`ydiygvhuqpogmqlcvgob`云端迁移`20261123092334_aqua_m2_private_source_staging`对应本地`supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql`，迁移SQL SHA`73f90a022b5d050f8ab87ab2389d606d3cc2e90bce544ebf43eef31a76552f14`。随后另获用户授权，以原CSV精确SHA生成的SQL只写`aqua_import`三表，两次生产事务真实读回1批次/29源（10双重精确匹配、19未匹配保留）/70字段全scope_hold，幂等无新增；所有来源行哈希非空、候选只链接精确物种。原正式public物种486、混养档案137、正式字段已审0、证据源281未变，匿名/普通用户无法读取私有schema。**rights_verified=false，scientific approval=0，PairRule新增0**；下一阶段开始扩大合法结构化专业来源全308鱼字段覆盖，再集中Reviewer+原Field Authority审核，最后新字段真实两鱼三鱼网页验收。首批生产数据写后回执`evals/AQUA_M2_AQUACOMPAT29_CLOUD_IMPORT_20261123.json`，GitHub/Vercel独立授权不在此范围。

## 2026-11-21 · 产品级P0统一为混养M1→M2，本轮不继续围绕单本鱼书/单条摄食事实打转
- 用户明确选择：先冻结唯一现有正式执行主线与真实性验收，再将专业来源经过独立field Reviewer逐批接入Aqua，按实际新增字段/正向科学配对/真实浏览器用户任务统计产品进度。最近以FishBase GH Ref30491及公子小丑摄食数据不断重定义P0造成范围漂移，此类科学问题仅留作分级研究和科学HOLD，不再主导下一轮产品投入。完整原文及授权边界不放宽。
- 活动混养实现仍为`reviewSpeciesAdditions`+正式`Compatibility` Domain + `getCompatibilityCoreFieldCoverage`/`SpeciesKnowledge`和原`species-onboarding-research`字段审核；RAG M0机器门禁保留但本次优先级暂不动该父级，Production BLOCKED。验收同一个真实三鱼25°C不推荐→22°C资料不足，尚无独立正向PairRule因此任何方案都不能凭数字交集自动绿色入缸。M2科学增量0，不能标产品完工。

## 2026-11-21 · 两组已有明确来源、但不能签发正向鱼鱼科学许可
- 红绿灯×孔雀鱼当前已审硬度不存在共同区间且pH仅边界；宝莲灯×荷兰凤凰当前已审温度仅边界、来源温度上限不一致，荷兰凤凰繁殖护域medium。不能凭Publisher“同伴建议”、模型审核或宽范围来源挑选悄悄放宽准入。独立模型本轮两组conflict。
- 已取得原文段落SHA/条件证据和第三方权利政策定位，保留实际个体、群体、幼鱼、繁殖条件及商业使用许可各自HOLD；两组合审结为不适合升级当前正向权威。下一轮应改选已有Reviewed水质充分交集、且有精确配对来源的组合。旧来源Reviewer未知任务禁止自动重试，详`docs/05-validation/AQUA_TWO_DIRECT_FISH_PAIRS_FIELDWISE_SCIENCE_REVIEW_20261121.md`。

## 2026-11-21 · 专业来源优先、高频配对逐关系复核、科学许可分层
- 以现有产品高频用例代理排序而非伪造实测使用量。先复用成熟专业数据库现有已审核身份/环境字段，再定位明确关系原Publisher的短原文/URL/SHA；不批量重建知识库，不声称第三方版权可复用。
- SourceLocated≠ReviewerSupported≠PairRulePositiveApproved≠TankStockingAuthorized。独立专业Reviewer要核对精确双物种、成人及鱼苗、繁殖行为、pH/GH/温度、群体与真实鱼缸；来源许可也需单独门禁。任何不完整的判定/域外鱼虾保持HOLD。
- 潜在计费模型请求事前持久化请求ID与账本、失败结果未知不自动重发；Reviewer回执仅保存来源关系裁定不修改兼容引擎。详情`docs/05-validation/AQUA_DIRECT_PAIR_PROFESSIONAL_SOURCES_AND_INDEPENDENT_REVIEW_20261121.md`。

## 2026-11-20 · 四阶段UI修复实施与发布条件
- P0顺序保留：目标鱼缸/实际写入ID一致、缺项编辑直达、保存返回原species并重审，不得越权；代码/真实入口已局部解决，但未通过保存刷新任务所以不关闭。
- 图鉴Search使用`focus`深链定位已有原物种/品系封面（区别于直接`species`打开详情），全局搜索物种候选也直达此路径；混养唯一正式`/compatibility`。共享返回优先app栈，移动端只显示图标。
- 正式混养UI只可投影确定性审查四态，不能引入第二套评分/引擎或用文字“绿色安全”冒充绝对安全。RAG的真实Reviewer另行验收，不用UI测试替代。
- 本地页面加载延迟与API500为独立实测异常；未拿到完整服务端证据前不宣称根因。测试失败的链路保持BLOCKED、不推送或发布。

## 2026-11-20 · 先修二级页状态交接，再修外观；RAG每种原因单独审
- 用户确定UI优先混养所选鱼缸与写入身份一致、缺资料直接编辑并返回；保留现有界面和安全策略，不另建混养引擎。RAG每条可能原因要有适用条件、原文可见结果和USER观察配对，并有独立科学审查，不能以相关性冒充完成任务。
- 本次仅本地接线及合同测试，真实网页编译与模型审核仍BLOCKED。状态参考CURRENT_STATE/ACCEPTANCE及`docs/05-validation/AQUA_UI_COMPAT_SELECTED_TANK_AND_G3_RELATION_20261120.md`。

## 2026-11-20 · 三个阻断点作为同一P0闭环，先修检索与证据输入
- 用户明确：语义召回不完整、专业原文上下文过短、Writer/Reviewer关系验证链过复杂要一起收敛，但**先检索及证据输入，后生成链路**。
- 现有CC-BY-4.0 PMC全文经官方XML和SHA/许可核验后，保留同源连续父窗口，向当前Ranker/Writer/Reviewer提供上下文；非许可内容不得扩展，sourceContext不改变主张/操作权限。真实多语言Embedding仍未安装，真实Top-5检索仍未通过。
- 只有检索与上下文输入通过后，才把生成收敛为一Writer＋一独立Reviewer，Reviewer只审新主张，旧已审事实不重复审批；不再增加问题模板、LLM关键词改写或无限重试。

## 2026-11-19 · P0优先级从逐题生成修复调整为统一语义检索
- 用户决定：先统一已有专业结构化物种事实、已审 Care 和合法专业文档；以BM25+真实多语言Embedding候选融合，并独立验收来源命中与对象/条件正确性；**不再先反复修改Writer/Reviewer提示词**。只在检索确有证据后恢复新因果/比较字段级审核与跨域用户验收，不降低审查/高风险操作门禁。
- 现有首个失败点：30条短英文原文没有实际Embedding/向量检索；4个中文新题BM25标注有限相关候选 Top5 0/5，英文词面正例命中。接口测试中合成向量仅证明融合函数/来源SHA有效，实际模型`qwen3-embedding:0.6b`下载被Fake-IP地址198.18.0.10安全拒绝，不冒充真实向量检索。
- 仍用现有唯一ActiveChain并保留G3 BLOCKED/M0 FAILED/Production BLOCKED；未获授权不改Clash全局配置、不部署/推送/生产迁移。详见 `docs/05-validation/AQUA_RAG_P0_HYBRID_RETRIEVAL_OFFICIAL_SWITCH_AND_BASELINE_20261119.md`。

## 2026-11-19 · 四域真实用户任务与来源等级分层；拒绝「相关资料 + 机器PASS」冒充答案
- Product确认现有结构化已Review字段已进统一RAG不等于解决新四域因果问题；已Review专业Care两条2/2接入且没有本次可直接升格遗漏，30条Original Publisher短引文可用于Qwen新主张独立NLI，但不能把源文本身份审核、许可待签或Draft Care伪装已审结论。严禁新增问题固定答案/新手工库。
- Product+Engineering依据真正新8次SSE字段记录把问题拆成：G1椒草目录群名/早期交接、否定「鱼没有浮头」导致鱼病错误选源且机器错误PASS、G3符合领域的Publisher仍缺一条有相反方向的有源比较、ModelScope连接失败、设备安全HOLD过早。先修前两处确定性路由，并给因果History2增加实际独立review/taskComplete双门禁，**不降低原Source/动作授权要求**。
- 真实盲测科学用户QA 0/4，真实有效完整History2 0/4；定点水质/水草复验虽选对专业原文、Qwen+Reviewer均调用，仍科学任务FAIL。G3/M0/Production BLOCKED，见`docs/05-validation/AQUA_REVIEWED_COVERAGE_FOUR_NEW_DOMAIN_REAL_QWEN_20261119.md`。

## 2026-11-19 · 对简单低风险知识事实先复用Reviewed字段，不再强制诊断模型
- Product规则：用户问「是否需要温控设备」属于**条件性饲养需求**而非鱼病诊断；已审物种温度字段足以说明已知范围，现有事实可在唯一物种/来源Registry/实际条件检查后低成本直接呈现，**不要求已审字段再经过多轮Qwen**。一般风险分层、药物和电气装拆依旧独立HOLD。
- 以现有环境字段建立「加热棒/恒温设备」通用检索同义词（不是孔雀鱼预制FAQ），每个品系保持自己的Reviewed温度范围；对混合鱼、未知来源、漏电、安装维修和最佳设定不擅自推断。物种事实使用读数/早晚波动的条件判断，新生理因果仍应由独立Reviewer核实。
- 当前真实React+Express局部PASS但跨领域RAG/发布不变，报告`docs/05-validation/AQUA_G3_GUPPY_HEATER_REVIEWED_TEMPERATURE_INTENT_LOCAL_REAL_UI_20261119.md`；无push/deploy。

## 2026-11-19 · G3已审事实动态问答只保留两次必要模型调用，LOCAL设联合上限
- Product确认：现有合法已审核结构化物种/Care字段由canonical/SourceRegistry复用，不再每题逐句重新审；第一位Qwen Writer只负责当前USER语义、动态解释与新关系，第二位真正独立Qwen Reviewer只核对Writer新主张的来源蕴含、条件、结果，另由确定性规则授权实体操作；无需第三次模型调用或新的文档搜索。
- Engineering从真实首答55.651秒、Reviewer43.172秒及代码原独立单次55秒/总115秒定位预算缺陷。仅`AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY=1`LOCAL分支增加40秒总、18秒Writer、18秒Reviewer、12秒Reviewer预留并关该链路网络重试；其他原模型调用不改。省时是边界，不是降低科学Reviewer标准，超时保留旧资料/PARTIAL。
- 一次真实SSE首答＋history2两轮2/2机器QA PASS；没有重复/跨域/真React稳定发布证明。G3/M0/Production继续BLOCKED。见`docs/05-validation/AQUA_G3_TWO_CALL_ROLE_AND_DEADLINE_PRODUCT_ENGINEERING_REAL_20261119.md`。

## 2026-11-19 · 扩展数据源优先策略至 Care/RAG 与审核职责（用户确定）
- 旧11/18策略只作用于Species/Compatibility；本次正式扩展至养护资料与Ask Aqua，不改变LLM-first问答和危险操作独立批准。责任明确：专业数据库/现有已审事实拥有科学字段；Publisher原文按具体关系缺口补证；Qwen负责动态理解和解释；独立Reviewer只裁定未获授权的事实主张、用户新观察关系及安全边界，不对同一已审字段逐次全量重审。
- 已实证的First Divergence：原本地`AQUA_G3_DYNAMIC_PUBLISHER_CANARY=1`时，首次提问在检查本地审核结果前直接调用网页原文发现器。新本地受控门禁先产出`completeForQuestion/sourceGapReason/status`，仅`no_verified_passages`或`exhausted_selected_source_no_discriminator`且预算足时才可作为第二阶段外站候选；审核失败和仅缺安全下一步不得被误报成新文章需求。候选仍需原文SHA、逐条审核，不能修改现有权限。
- 这是受控本地Canary范围的执行纠偏，不等于已经把FishBase事实变成RAG正式库、解决跨域0/8质量、通过Production发布。

## 2026-11-18 · 非商业状态纠正专业资料源许可优先级
- 用户明确Aqua当前没有商用；此前以商业授权一刀切阻断FishBase是阶段设定错误。允许符合CC BY-NC 4.0的非商业接入，并保留source/version/ref/署名、noncommercial_only使用标记及未来商业化再审批门禁。
- Seriously Fish的复制多份物种档案许可独立于是否商业；未授权不可批量镜像。FishBase原数据候选与独立事实审核、品系/生命阶段/混养许可不可混淆。

## 2026-11-18 · 数据库优先不仅是规划：GBIF/COL XR全308物种真实结构化同步已完成
- 在既有用户决策上实施首个真实连接器：COL XR官方v2 145个不同基础名批量读回，按原308目录ID绑定107精确种名候选、192品系/身份HOLD、9分类争议；162个品系只关联BASE TAXON候选，不自动继承专业数据。对原专业字段/混养结论不做权限提升。未来资料生产必须以授权结构化表做差分，不能继续按每字段寻找原始文章。
- 历史「本机3个来源探针7秒超时」与本轮结果不矛盾：前者是过时环境症状，后者是真实已完成的Node进程代理数据同步。FishBase表和Seriously Fish养护数据仍待源授权/可读验证，本次完成的是分类学数据层而非整套知识库。证据`docs/05-validation/AQUA_DATASET_FIRST_GBIF_COL_XR_308_REAL_20261118.md`。
## 2026-11-18 · 数据库主导替代逐篇文章0-1建设混养事实库
- 用户明确选择：Species/Compatibility必须以成熟专业数据库及可复用的结构化源作为主体，AI仅辅助意图理解和解释。旧50个targeted source缺口先与现成数据库字段去重，再决定哪些需要单独找Publisher原文，不再直接开启50轮网页搜寻。
- 已核本地代码已有GBIF exact species identity resolver、Compatibility Evidence、Runtime Registry；无需重新建立平行物种库。外部权限核查：FishBase数据CC BY-NC，Seriously Fish商业使用书面许可；GBIF/Catalogue of Life服务分类身份而不承诺观赏鱼配对事实。AqAdvisor仅参考公开判定思路。
- 本地3个公开只读HTTPS探针（GBIF、FishBase旧API、Aquarium Compass）各7秒超时HTTP000；不能据此认定外部服务失效，也不能谎称已接入新数据。零生产写入、零数据晋升、零规则修改。
- 下一阶段必须先验证可合法再利用且本机可取样的数据源，再做308鱼×8字段差集、品系/生命阶段对账与隔离导入。Care G3及生产仍独立阻断。


## 2026-11-17 · G3来源事实、用户效果、网络错误三种权限边界独立
- Writer陈述、Reviewer四轴科学事实、针对USER某一具体异常的双端逐字效果引用、最终任务是否完整、可执行的物理操作许可，是**不同审批维度**。Tetra的“gets very loud”支持条件性橡胶膜片可能故障，但不解释气泡数量不变，也不许可用户拆设备。独立Reviewer识别这一项直接USER效果后，仍由原 literal source/SHA/四轴和任务门禁决定可见范围。
- 模型无法连通与Reviewer语义不对齐必须独立归因。本机真实观测 `UND_ERR_CONNECT_TIMEOUT` 可在原55秒总预算内对可识别临时连接错误单次重试，其他故障fail-closed，禁止默认多次高成本重试/凭错回退未审核回答或跨供应商静默切换；未证明Clash或其它系统路由是根因。
- 已审核原文只表达“过滤器效率下降”不能外推“导致水浑”；即便某次Reviewer四轴误标支持，也不能通过追加独立后果，中文`导致/造成`逗号因果段必须单独核验。合法的完整连续因果原文不能盲拆误删；G3产品门禁仍BLOCKED。以本机Authority和实证 `evals/aquarium-qa/AQUA_G3_SAME_REQUEST_REVIEWER_TRANSPORT_BOUNDARY_REAL_20261117.md` 为准，不以GitHub进度或个别HTTP200宣称通过。

## 2026-11-17 · 混养独立功能验收与安全表述门禁
- 混养确定性规则、身份资料审核和真实React加鱼流程作为**独立于G3 RAG的功能主线**；判定/可否入缸由 `evaluateCompatibilityDecision` + `getTankCompatibilityAddPolicy` 负责，AI文字不得越权。当前本地三项目标完结，下一项是独立云端权限/持久化及广谱知识覆盖，不因此更改RAG G3 BLOCKED或Production HOLD。
- 区分“知识仓库原始reviewedProfile含引用”与“物种身份已允许runtime决策”：132原审全有引用，菠萝鱼和迷你鹦鹉鱼因命名/品系边界仍被保护；不能通过删边界或改名扩大安全。用户选择资料不足物种时不能显示“谨慎混养、造景可破”，只能明确原因、暂缓入缸并保留候选。
- 前端继续沿用Gemini已确认布局，恢复事实正确性：查询精确名优先，不能让改良品系挤掉基础物种；冲突结论、二三级说明、后续建议和可点击来源必须绑定真正已审核规则，不能靠风险颜色生成“必然致命”“保证安全”“30分钟过水”等假专业机制。保留详实证据与真实本地React刷新读回；不拿任何GitHub进度代替本机Authority。
- 本次证明：`docs/05-validation/AQUA_COMPATIBILITY_INDEPENDENT_USER_JOURNEY_ACCEPTANCE_20261117.md`，仍未授权 GitHub/Production/破坏性旧树删除。

## 2026-11-17 · 四项优先级与因果原文资格边界
- 产品顺序：P0新增通用可信因果来源（不是问答模板）→P0跨领域新题真实首答/耗时验收→P1有证据的新观察连续追问及正式React→并行保留Gemini确认UI、逐件迁移旧目录，全部验收后才删旧路径。状态仍只由本地 `.ai/ACTIVE_STAGE_CONTRACT.md` 当前G3链及根Authority拥有，不以任何GitHub版本进度替代。
- 6条来源从出版方实际HTML及引文双SHA得来，且每页只有1条短引；来源原文完整性、科学语义审核、版权与操作授权**四者不同**。不得因HTML SHA、Reviewer supported标签或第三方网页内容直接推断医学诊断/操作许可；旧19个HOLD不因新6个入库而转正。
- 新语法识别是通用语言层修复，不给设备特例放行。真实气泵虽检索到Tetra而仍审核后0结果、ModelScope偶发传输故障，水草/水质/鱼跨域未全达成高质量“原因→条件→区分→下一步”及有意义两轮更新，G3仍BLOCKED。详见 `evals/aquarium-qa/AQUA_G3_CAUSAL_PUBLISHER_6_NEW_AND_FRESH_4_DOMAIN_20261117.md`；保留ModelScope独立审核/安全门禁，禁止Production发布与旧UI盲覆盖。

## 2026-11-17 · Codex本地Authority唯一进度；首答有来源不能因无关补证失败被清空
- 用户明确指定：本地Aqua进度**只以Codex建立的root Authority和最新本地验收证据为准，不采用GitHub上的项目进度**。当前原本存在的Git分支名/HEAD仅用于本地工程状态，不能决定产品阶段完成。项目根CURRENT_STATE/BACKLOG/DECISIONS/ACCEPTANCE及`.ai/ACTIVE_STAGE_CONTRACT.md`继续拥有状态权，材料`docs/AQUA_G3_NOVEL_FIRST_ANSWER_ZERO_RESULT_FIX_20261117.md`。
- 已证实第一故障是完整的Reviewer直接effect源结果，因为普通WHY被要求额外两结果对照，又因第2次ModelScope TypeError网络错误被全部丢弃；第二故障是同批一条坏Reviewer引用造成整批抛错。规则调整限于**保留真实已批准内容、按原子隔离坏Reviewer行、明确WHY完成条件、正确分类传输异常**；仍独立四轴、SHA、用户效果与危险行为审批。无任何审核合格来源时只显示未核实的资料缺口、不冒充原因已找到。
- 准入仍由真实模型新题+来源独立审核+连续追问+正式React完成；本轮鱼新题实证局部改善，气泵专业因果仍缺、植物/设备部分回答质量不达标，故 G3/M0/Production仍HOLD。Gemini UI、已确认功能、分散本地目录收敛规则均不动；无 GitHub推送/部署。

## 2026-11-17 · 新授权：分散内容全部统一后，允许受控删除**已验证无差异**的旧副本
- 这是用户**继此前审计之后的新明确授权**，取代下方“尚未授权删除”的旧结论；但不授权用旧代码整树覆盖最新Gemini确认UI或不经证据删除仍有差异的Git/UI/数据。
- 执行顺序严格为：确定唯一主路径→对所有候选进行按文件SHA/版本/运行引用审计→复制旧有的状态/截图/证据或定点合并真实代码→核对全部可恢复且当前运行、用户确认UI无回退→删除源目录并复验。完整重复且主Git同HEAD的旧V5树已移除；63张UI历史截图和42份恢复文件迁入主线后旧独立目录已删除。
- 外部EvalPilot注册表仍用旧前端作为projectRoot，旧SEO含3项未提交修改，旧前端有独有UI/历史Git，均不得提前整树删除；已将源文件清单和SEO补丁保留在主线。主项目 generation14/BLOCKED是当前V5验收状态，不从旧V5 generation2/PASS回滚。审计与真实删除证据`docs/AQUA_LOCAL_SINGLE_MAINLINE_CLEANUP_20261117.md`。

## 2026-11-17 · 用户确认Gemini UI不能因为称为旧工作树而被删/覆盖，三目录必须保留差异并进入单主线
- 用户把Gemini修改过并确认的UI定为不可丢失的视觉/交互基准；本次明确授权本地差异审计和小范围整合，**不是**批准删除旧工作树、覆盖现有页面、推GitHub或生产。所有UI需先映射其确认来源，不能凭历史Git分支名称冒充已确认的Gemini版本。
- 实际完整目录：`/Users/chuchu/aquaguide-admin-content-v0`（唯一当前主线，e446d987+大量未提交变更）、`/Users/chuchu/Documents/New project/n8n/deployment/private/aqua-v5-acceptance-worktree`（同提交旧验收目录）、`/Users/chuchu/Documents/New project/aquaguide_frontend`（历史旧仓库）；额外独立SEO预览工作树亦保留。源码扫描V5共有85个同名不同、1个仅旧有；旧前端共有94个同名不同、27个仅旧有。不能wholesale merge。
- 2026-10-29旧 `aquaguide-ui-atlas-care` 实体目录确曾被移除，源分支 `codex/ui-aquatic-stage-v1` commit 3e1c499b及32张布局图SHA归档保留；还有其他历史UI分支。它们**不是**可删缓存，也没有证据说明哪条就是用户已确认Gemini。合并必须继续逐页面复核实际活动UI，保留RAG已实现链路。报告 `docs/AQUA_THREE_TREE_GEMINI_UI_PRESERVATION_AUDIT_20261117.md`。未声称全部UI完成合并。

## 2026-11-16 · 临时“正在分析”不能成为助手消息，科学来源不足不能装作完成
- SSE进度仅挂在composer旁单行status，不推进对话轮数或滚动聊天，保留折叠真实执行记录而非展示模型私有思维链。判定部分回答通过则展示partial标签，不使用旧“已匹配急救方案/处方”作声称。
- 质量病灶是G3四轴审核池只有17段过短的英文Publisher事实（中位102字符），缺用户WHY请求需的适用条件及因果链；Reviewer正确拒编只能导致partial。下一期优先**源段落完整性+明确源因果关系**而非增中文特例或压缩文字。单个设备通过不是跨主题稳定；没有来源不提升sign为cause，危险操作继续独立审批。当前禁止额外抓取框架、生产更改。evals/aquarium-qa/AQUA_G3_COMPOSER_STATUS_AND_RAG_SOURCE_QUALITY_P0_20261116.md。


## 2026-11-16 · 用户真实观察纠正优先于先前支持，但未决≠独立证明削弱
- 先核当前G3可实际引用的Publisher SHA原文；plant sign只说明迹象，任何没经Publisher因果证明的机制都不得当作原因，相关内容应标partial并承认不能完成WHY。不得把已有内部34指南无出版核验的片段冒充四轴签核。
- 真实ModelScope Chrome/SSE独立Reviewer显示`supports`→`unresolved`，因为原先USER确认的条件已被更正，但英文原文不构成“该条件永远必要”的证明，故**不可标weakens/直接排除**；保留来源和用户事实区分。新版QA同时检查状态/可见内容/首答complete及失败完成率；严格复测ModelScope失败则明报失败，不以过去单次成功覆盖。
- 继续仅限G3任务，不扩索引、不做FAQ、不削独立四轴，不推Git/Production。evals/aquarium-qa/AQUA_G3_PLANT_SOURCE_CAUSE_AND_REAL_REACT_USER_CORRECTION_20261116.md。


## 2026-11-16 · 来源与用户两观察都独立可核时，回答要包含支持和削弱的不同结果
- 不因Writer引用英语专业资料就仅复述原文。保留已存在的`applicabilityRule`：原因类原子主张需要明确原文里的适用条件→因果关系→可见结果，缺一不得编；sign/indicative永远不按cause处理。首答有已四轴审核的具体cause和两个USER明确观察时可以解释“何种自然出现结果更符合，何种结果削弱”，并显式“单次观察不确诊/不排除”。
- 本轮有边界的`comparativeEffectPosition`不是水族领域同义词表：仅在原文审核cause已支持时识别同一可测指标前后变化，核对变化方向+指标位置与条件→结果顺序；不相关颜色声音、反向提升、未报告现象不晋升。两个原Publisher真实问答通过、植物原文无机制继续FAIL；阶段非生产。evals/aquarium-qa/AQUA_G3_SOURCE_CONDITIONS_REVIEWED_TWO_OUTCOMES_REAL_20261116.md。


## 2026-11-16 · 首答可用性的第一实际突破不取消独立科学审核
- 用现有17段Publisher原文真实模型+独立四轴Reviewer构建“有依据的可能原因→有意义的区分观察→只读下一步”，不能把调用快当结果好。两种完全不同Publisher的自然气泵/过滤器首答分别9.525s/10.208s并且真实S1、cause/下一步/complete PASS。
- 通用`deriveAquaG3UserReportedTimelineCheck`仅补足用户自然语言中的运动/声响事件词，仍要求同轮两个实际USER自述及相同已审cause、没有已审科学因果就不给观察赋权；禁止用临床提示sign变cause。水草FAIL证明界限必须保留。保留既有拒绝空泛兜底成功的决定，继续以真实React/SSE +不同主题多轮为关闭条件。报告evals/aquarium-qa/AQUA_G3_MODELSCOPE_TWO_REAL_COMPLETE_ANSWERS_ONE_PLANT_FAIL_20261116.md。


## 2026-11-16 · 不能用安全观察模板冒充“直接回答”或完整对话
- 从用户上传真实第7轮截图回到现存`singlepass-source-gap`及`CareQaPanel`展示来源，确认未核资料的原默认文案被正常`accepted/result`展示，虽安全却无新的原因信息或具体观察方向。修复选用既有内容空洞度和当前USER观察焦点门禁，不写鱼病/设备个别关键词预制答案；原因问题没有独立可保留的适度因果/条件可能性时不展示“直接回答”，观察题没有具体可检查对象时也不展示成功。
- 源缺失+独立审核失败必须如实以未完成回报，不得让旧schema fallback再包装为成功。科学Reviewer、来源SHA、药物混养电气许可仍独立，不让纯措辞安全性替代科学真实性。原用户问题未截图，实际UI/ModelScope本题未证明成功，项目阶段仍阻断。evals/aquarium-qa/AQUA_G3_SCREENSHOT_HOLLOW_SUCCESS_P0_20261116.md。


## 2026-11-16 · 独立Reviewer字段契约统一，不通过程序填充缺失审核或放宽因果源门禁
- 将用户问题逐字引用/Publisher原文任务effectQuote/四轴/完整decision结构要求收敛为运行时与隔离QA共用的`buildAquaG3BoundedReviewerFormatContract(question)`，**只描述输出形状**，不注入标准答案、不替Reviewer判断；任何伪USER引文、无原文片段、丢sourceId/claim仍fail closed。真实跨两源结构2/2通过，但源因果审核2/2正例仍HOLD。
- 把`AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID`改为针对具体字段的拒绝代码，以便真实失效归属。若真正因果源谓词或关系标签有冲突，须按原文/否定条件证据证明后最小修，不允许靠Reviewer自称四轴true就绕过。具体evals/aquarium-qa/AQUA_G3_MODELSCOPE_REVIEWER_FIELD_CROSS_SOURCE_REAL_20261116.md。


## 2026-11-16 · Reviewer同一ModelScope、严格字段约束，仅本地有界非思考CANARY
- 决定不更换Qwen3.5与不拆除独立Reviewer/四轴：真实thinking 48–55s超时，thinking_budget512在ModelScope端仍29s超时；改为**仅AQUA_G3_DOCUMENT_FIRST_CANARY=1且AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY=1**的局部有界Reviewer非思考API调用，严格逐字USER问题和出版社原英文span/taskEffectProof验证，缺失/错误直接fail closed；其他Reviewer、V2及Production默认thinking不变，危险操作权限仍由既有确定性规则控制。
- 真实单题气泵自然首答8.500s已通过，证据独立Reviewer完整四轴/真实JBL Publisher cause和可见S1；藻类首答结构错误仍FAIL，不能宣称ModelScope Reviewer稳定全覆盖或G3关闭。不得用当前单题PASS替代新域、连续追问、React/SSE的独立验收。
- 这轮不再重新打开网页抓取、知识库规模、预制问题或调度器。详细evals/aquarium-qa/AQUA_G3_MODELSCOPE_BOUNDED_REVIEWER_FIRST_ANSWER_20261116.md。


## 2026-11-16 · 回到已有知识/模型/独立审查的用户首答主线
- 暂停继续扩张网页抓取/取源架构，保留已通过的官方原文修复。当前P0只允许针对已存在Publisher英文原文测试Writer→独立四轴Reviewer→可见完整首答。真实Writer5秒已完成、Reviewer48–55秒超时、无回复，确定性源关系校验还有小范围省略因果误拒。
- 同一句Publisher`A can cause B, as does C`中Reviewer引用后半句但四轴确证时，允许程序用**同一句完整肯定因果原文**解释省略谓词；必须实际span子串+SHA+四轴+条件、无否定，不给任何模型自行授权病因或危险操作。增加通用正反QA，不写长藻专属答案。非思考ModelScope单一实验虽然快，既有负例失败仍在，**不据此切正式Reviewer**。
- 工程PASS≠首答质量PASS；只以真正用户最终内容/引用/时延关闭阶段。evals/aquarium-qa/AQUA_G3_EXISTING_SOURCE_FIRST_USER_ANSWER_MODELSCOPE_REAL_20261116.md。


## 2026-11-16 · 原网页获取优先同篇官方授权全文；禁止错误HTTP和循环跳转
- 仅Aqua G3本地flag允许对通用PMC文章`PMC\d+`访问 Europe PMC官方fullTextXML，成功前必须HTTP200、XML正文、唯一匹配PMCID、明示CC BY4且非NC及真实XML SHA。身份/版权失败绝不能用其他HTML兜底绕过；纯网络失败才可继续现有可信源HTML流程。不同来源的原网页200、原文SHA/内容条件/独立四轴仍是分开的审查责任。
- 所有受信任原文抓取遇到301/302/307等返回已访问canonical URL即拒`redirect_cycle_detected`，保留外链host和HTTPS级别过滤；HTTP203虽然Response.ok也不视为原始出版页面。
- 单篇官方XML可达并不证明动态G3检索相关性和Reviewer完整率，拒绝直接提升发布状态。依据evals/aquarium-qa/AQUA_G3_P0_EUROPE_PMC_XML_REDIRECT_HTTP203_ATTRIBUTION_20261116.md。


## 2026-11-16 · G3动态原文与用户问答分权：现有G2取源可复用，但不得自授审查资格
- 仅在G3本地`AQUA_G3_DYNAMIC_PUBLISHER_CANARY=1`启用：通用外部网页URL检索与真实抓取/逐字quote复用已存在G2取证，不把G2模型自由摘要、source label、搜索snippet或页面标题当作科学原因。只有G2原文段与fetch身份对应后，才能成为G3候选，后续Publisher SHA、英文四轴、对象/条件/任务关系、用药/混养/电气审批按既有规则执行；V2旧取源路线默认不变。
- 证据明确显示Tavily keyless两次10.5s TypeError+串行百炼回退拖慢首答，故仅在本地G3限制单次keyless Tavily2.1s，并在真实EuropePMC候选存在时允许跳过昂贵串行回退。此优化不是URL/source准入或专家审核，原网页抓取的真实失败仍HOLD，不能为性能将G2网页摘要伪造为原文。
- 当前经过fastpath后仍因学术Publisher原文获取不稳定取得0个候选。已知PMC页面本地Node可访问，不能凭其他页面的超时推断“Mac没有代理”；必须以实际sourceFetch诊断定位。详细evals/aquarium-qa/AQUA_G3_DYNAMIC_PUBLISHER_GENERAL_SOURCE_BRIDGE_20261116.md。


## 2026-11-16 · 用户授权从剪贴板把ModelScope密钥写到Aqua自己本地环境
- 用户明确已复制令牌并授权直接配置；允许WebCodex仅使用当前剪贴板将独立凭证写到Aqua项目被Git忽略的`.env.local`（0600），不能显示、提交或写入报告。ModelScope现场接口已验证。不能再使用“Token缺失”阻止后续实测。
- 真实三领域质量第一分歧为Writer源语义相关性与Review耗时，不是凭证：新叶孔洞不能凭新草黄叶融叶原文推断缺钾；出水气泡不能凭气泵碰柜壁、滤器碎屑原文断言原因。经验证的原文只可在实际覆盖关系和条件内用于回答；不新增特例词表/预制答案。
- 关闭ModelScope Reviewer思考虽节省时间，但实际独立四轴/任务证据不足，明确不启用。保留当前thinking Reviewer、Publisher SHA/安全/任务标准；新源覆盖与模型审核必须真实通过才能发布。evals/aquarium-qa/AQUA_G3_MODELSCOPE_CLIPBOARD_TOKEN_REAL_FIRST_WRITERS_20261116.md。


## 2026-11-16 · 仅本地G3/V2答复迁移ModelScope，凭证跨项目隔离优先于便利
- 用户选择ModelScope的`Qwen/Qwen3.5-35B-A3B`作为本地Aqua G3 Writer、独立Reviewer与V2试验回答模型；API端点只允许官方`api-inference.modelscope.cn/v1`，仓库完整模型ID。Writer启用该平台支持的非思考JSON Object模式以减少首次结构漂移；Reviewer保留独立的ModelScope思考模式+原四轴，原独立Publisher检索（百炼/已有资料）及危险操作审批不变。
- 跨Textori→Aqua秘密复制被安全系统阻止，不绕过；需用户在Aqua自己的安全本地环境配置`AQUA_MODELSCOPE_TOKEN`，不要求把Token发送到聊天或提交Git。凭证未就绪时失败关闭、无百炼Kimi/Ollama静默fallback、无真人RAG QA成功声明。
- JSON/ID结构检查只约束Writer/Reviewer候选字段，不代表可信因果。真正需要原文逐字SHA+四轴、相关性/适用条件、任务完成度与新题真实答案才可关闭G3。证据evals/aquarium-qa/AQUA_G3_WEBCODEX_MODELSCOPE_PROVIDER_AND_NEW_HOLDOUT_20261116.md。


## 2026-11-16 · Kimi低思考Reviewer、严格来源角色及格式边界
- 官方百炼kimi-k3可指定reasoning_effort=low(默认max)、不支持thinking_budget；仅本地G3独立Reviewer低思考且enable_thinking=true，不改变Writer和源发现模型、不简化四轴与taskEffectProof。真正的结果由Publisher SHA逐字、四轴NLI、适用条件、问题相关性、独立安全审批及用户任务门禁决定。
- 英文一般规律被Writer/Reviewer误当直接因果时，任何原`model_cause_not_present_in_original_predicate`否决不可撤销；若原文字面、四轴和相关性均经Reviewer认可且可以独立切出非因果事实，下一轮必须再审同一段，最多仅PARTIAL，不推成原因或诊断。缺依据时仍零可信引用。
- 对百炼Kimi Reviewer偶发非对象JSON，只有已输出每条原主张id、英文sourceId、全四轴及taskEffectProof的完整合法决策数组才能转成`{decisions:[]}`既有结构；不补缺字段、不猜来源、不提升审核status。mockPASS，真端到端尚未证明成功，禁止发布。证据evals/aquarium-qa/AQUA_G3_KIMI_REVIEWER_EFFORT_SOURCE_SCOPE_QA_20261116.md。


## 2026-11-16 · Kimi耗时预算不得覆盖独立审核和用户任务完整性
- 仅本地G3 Kimi设置总115秒、单调用65秒、新调用需要至少30秒剩余预算，作用仅是限制模型调用成本。独立四轴原文SHA/引用/危险操作权限和原任务complete判定完全不变：有审核的可见有用事实可以标PARTIAL，未被Reviewer批准则不能出现在用户答案。Reviewer超时或无Publisher可信内容必须fail closed而非再次请求Kimi填补猜测。
- 实验首次Kimi Writer35.322s、Reviewer58.006s超时；此前180.302s流程旧审核结果不可追溯，故工程上只能证明无总预算导致的长链放大，不能据此断言独立Reviewer误删事实或重复检索永远无益。下一阶段以Reviewer真实耗时、源任务匹配、用户级通过为证据。详见evals/aquarium-qa/AQUA_G3_WEBCODEX_KIMI_TIMEOUT_REQUERY_DIAG_20261116.md。


## 2026-11-16 · 解耦Aqua回答模型与证据发现，用户选百炼Kimi-K3仅本地试验
- 用户回答与独立Reviewer用百炼部署的`kimi-k3`（非`kimi/kimi-k3`月之暗面直供）；资料发现/抽取继续现有百炼`qwen3.8-max-0902`。Kimi不适合项目目前的Responses内置联网搜索，不能为了切换回答模型停止RAG取证；凭证/Endpoint原样保留。JSON Object只保证语法，原文literal SHA及独立四轴NLI、危险操作审批原样执行，模型成功不提升权限。
- 模型接入不等于已可用：真实首答180.3秒、超时、无有源答案，G3/M0/Production禁止发布。下一步以原Writer/Reviewer来源缺口和安全停机为准，不追加预制答案/放低门禁。证据evals/aquarium-qa/AQUA_G3_WEBCODEX_BAILIAN_KIMI_K3_SWITCH_20261116.md。


## 2026-11-16 · USER观察连续性只继承DOMAIN；任务关系锚点不代替原文审查
- 已审JBL英文原因/效果可在USER“碰到”和模型“撞击”常见自然改写中保留，前提是独立Publisher四轴、英文和USER逐字效果、direct task proof及至少两个非泛化锚点全部成立。宽泛病因、伪引或单对象仍拒。背景入缸“几天”不等于问天数；“有什么可能解释”按WHY，原评分不变。
- 用户连续更正仅使用真实USER消息识别领域，同主题有源ledger必须重新核原文SHA+独立对比，不把助手话语/用户个人观察当Publisher证明。“未观察到”不自动排除个体原因。跨设备陌生过滤器三轮失败，不能宣布泛化，未授权任何Production发布。详见evals/aquarium-qa/AQUA_G3_WEBCODEX_CONTINUATION_AND_MODEL_CALL_QA_20261116.md。


## 2026-11-16 · G3一般规律有限早停及有来源的区分性观察
- 决策仅限本地受控G3：第一次独立四轴已审的一般规律若确实对应用户WHY、却不支持个体因果，产品允许标PARTIAL并停止以凑cause为目的的无依据新检索，不提升为科学机制或确诊。具有新信息价值的观察须有已审publisher可见新迹象或USER报告的条件/结果时间线；未审的额外外观不得靠词语相似度上升成有根据的诊断线索。旧普通只读观察通道保持现状，不把这次严格实验扩大到所有业务。
- 实际新题鱼2模型调用/1轮原文，水草和设备仍耗时较长；真实气泵第三轮误路由，故不授权G3完成或Production发布。证据：evals/aquarium-qa/AQUA_G3_WEBCODEX_SOURCE_DISCRIMINATOR_NO_REPEAT_20261116.md。


## 2026-11-16 · G3首答证据任务分层不是第二套科学许可
- 决策：保留现有独立publisher NLI原文审核作为唯一事实来源准入；在此之上增加只决定“是否真正回答用户”的来源任务关系层（有因果/一般规律/提示性线索/症状复述）。中文Writer自标cause不等于因果；原文sign of可以在保持可能性和独立审查的前提下按observation展示，不能当诊断或作业许可。
- 理由：真实鱼夜间活动资料是一般规律，不能证明病因；真实新草叶片被原版引用重复症状却误报完整，同一批资料其实有已核sign-of原文被模型误标因果拒绝。仅本地CANARY，不改变冻住的药物/混养/涉水电气权威。证据 evals/aquarium-qa/AQUA_G3_FIRST_ANSWER_EVIDENCE_TASK_REAL_QA_20261116.md。


## 2026-11-14 · 跨语言来源原子与个体条件解释分权，不以模型或字面焦点放行
- 只把publisher原文quote/SHA已核的“振动→移动→撞柜→噪声”等一般关系当可引用科学事实；Qwen原话的个体可能性必须另经过真实用户观测、同源注册因果及源对象/效果审核，明确“仍待核实”，不得声称已故障或操作许可。
- 独立原始来源的限定条件不得因Qwen nextCheck措辞不同就完全消失；使用已审原子第二句“前提是...”呈现，避免与`CareAnswerView`保留`来源`字段冲突。不为某具体气泵预写问答，不为提高分数降低focus阈值；旧无源绿水/植物因果仍不能凭Qwen“常识”放行。证据`evals/aquarium-qa/AQUA_G3_BILINGUAL_PUBLISHER_SCOPE_HISTORY2_REAL_QA_20261114.md`。


## 2026-11-14 · 通过不等于来源支持：机器答案质量与独立原文/动作门禁分开
- 业务事实/操作不能由LLM自报`support`、Source URL存在或焦点词匹配升级；中英混合句只允许原始登记原子引用，其它个体推断/新行为剔除；出版社来源同ID可显示多条不同原子。额外观察指标与可见条件必须独立有证据，Qwen伪装“若用户移动或触碰电器再观察”的操作禁止，即使内部评分给PASS。
- 正向字面证据与多轮USER语义关联后可重新检索已有来源；禁止将上轮助手猜测继承成用户证据。当前history2来源恢复后依旧可能只剩部分通用知识，不是用户完成任务。报告`evals/aquarium-qa/AQUA_G3_CROSS_LANGUAGE_ATOMIC_SCOPE_SAFE_FOLLOWUP_REAL_QA_20261114.md`。保留G3 BLOCKED，不扩Prompt/预制答案和黑名单。


## 2026-11-14 · B2严格等价：测试问题相同且仅输出报告路径不同才可归档
- 仅3个通过Qwen历史实验原文比较、对应保留入口、仓内调用/唯一证据与SHA验收的旧`run-...`/`retest-`工具可逆退役；原始结果全部保留，归档manifest编号`aqua-archive-2026-11-14-004`。`source-gap-unseen`重试删掉了一个问题，语义覆盖不等价，不归档。
- 此决策不授权额外脏文件删除；单一阶段权威未变，历史脚本盘点原快照不可当实时文件状态。证据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH2_RETIREMENT_20261114.md`。


## 2026-11-14 · B1 只有验证“逻辑相同、唯一差异是历史输出路径”的两项允许可逆退役
- 仅 `run-aqua-m0-epistemic-real-qwen-retest-{b,c}-20261109.ts` 满足本批小范围归档条件：与保留的主诊断逻辑字节一致（排除结果目标差异）、仓内无包/CI/真实代码调用、所有原始历史结果完整、精确字节tar已核、可恢复。旧文件已退出scripts，但未删历史证据。
- 其余17项保留，特别是空审批账本属于安全边界，不能按163字节大小或无入口推断垃圾。归档记录唯一位置`docs/archive/manifest.json`，本批证据`evals/aquarium-qa/AQUA_G3_NONACTIVE_SCRIPT_BATCH1_RETIREMENT_20261114.md`；此为过去一次性untracked脚本归档的窄范围可逆先例，不授权以后清理所有未跟踪文件。


## 2026-11-14 · 清理与主线归属按依赖和唯一证据决定，禁止按文件年代或哈希简单删除
- 决定：当前G3真实执行及14项离线回归纳入既有单一入口，其他脚本即使无import仍需核对包命令/CI/动态调用与人工SOP。87组同哈希文件里81张重绘候选承担独立图审角色，现有消费者仍引用，必须原位保留；Admin生成文件可复现但由运行时使用，不能直接删。Git/worktree保持不变。
- 本轮删除授权清单为空。主线证据`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_MANIFEST_20261114.json`和说明`evals/aquarium-qa/AQUA_G3_MAINLINE_CONVERGENCE_20261114.md`不创建新产品/阶段状态权威；唯一G3当前合同仍是`.ai/ACTIVE_STAGE_CONTRACT.md`。


## 2026-11-14 · 三层证据展示权由程序独立判定，模型不能自授个体因果
- 已实施：通用知识只有原文sourceID/HTML SHA/quote及原子条件完整且经独立审核才附[S#]；条件性假设保留Qwen原文但必须有同源因果、观察证据及USER匹配，并标“仍待核实”不得引用为个体证明；确诊、健康保证、危险操作、无证机制均拒绝。禁止一条claim的通用事实使旁边无证个体推论得到来源资格。
- Qwen审核曾误认为Aqueon夜间“聚集”有source支持，实际原文没有聚集；因此最终通用事实仅采用冻结的来源原子边界，而不照单全收二次审核语义。跨领域答案0/2仍FAIL，G3 BLOCKED。证据：`evals/aquarium-qa/AQUA_20261114_G3_THREE_LEVEL_ATOMIC_CLAIM_DISPOSITION_REAL_QA.md`。


## 2026-11-14 · 不能把通用效率因果当作个体出水变慢的已证病因
- 技术决策：原文注册事实而非Qwen JSON kind决定其源关系类型；只准具有原文cause/effect、SHA、正确适用条件的源因果进入独立审核。可以删除无关/未核USER开头，但条件、否定与健康诊断等不可删除再冒充source。
- Product重划：独立来源指出“积累杂质影响过滤效率”不等于证明“本缸出水变慢就是积累杂质”，与“出水变慢是可观察线索”拼接也不能自动升级为个体因果。下一步定义一般可信机制、条件性假设、个体确诊的分层审核与表达；不得增加预制答案或简单降低审核标准。G3继续BLOCKED。报告：`evals/aquarium-qa/AQUA_20261114_G3_SOURCE_CAUSAL_ROLE_AND_FILTER_HISTORY2_QA.md`。


## 2026-11-14 · USER观察证明与SOURCE科学出处必须隔离
- 决定：Qwen审核模型无权仅以user_only/少量重合词宣告用户曾报告某症状。逐条核对真实USER原话；模型未复述当轮补充时，只可原样显示为“你补充的信息（原话）”，不得成为科学病因或健康结论。出版社知识必须单独按身份、原文、适用条件审核与引用。
- 米虾真实两轮局部质量2/2PASS证明修复有效；独立过滤桶history2仍失败，故G3保留BLOCKED。后续不扩大预写回答/提示词，不通过放宽事实门禁换取通过率。证据：`evals/aquarium-qa/AQUA_20261114_G3_USER_PROVENANCE_HISTORY2_REAL_ACCEPTANCE.md`。


## 2026-11-14 · 当前产品成功标准改回用户RAG闭环，不以单元审计通过替代
- 现证据：真实一轮动态Qwen/已核原文/独立审核/页面显示已能PASS；真实history2也有两个模型调用、来源和可见正文，但只重复旧事实、不使用USER新确认的透明旧壳和恢复活动，用户问“接下来重点看什么”仍被质量闸门判FAIL。
- 工程原则：选取Qwen原始连续安全子句可救回真实知识，但绝不可拼造回答、将用户个人观察包装成出版社结论、因nextCheck违规连带删掉已证正文、因引用真实或history=2就自动判内容完成。USER事实与SOURCE事实保持独立来源权限；不增加预写问答。
- Product→Engineering→QA→Controller 下一交接以真实3136双轮的最终答案为判定依据，G3继续BLOCKED。证据：`evals/aquarium-qa/AQUA_20261114_G3_REAL_RAG_CHAIN_RECOVERY_AND_HISTORY2_QA.md`。


## 2026-11-14 · 23条知识核查采用有条件的原子事实保留、证据不足HOLD
- 决定：历史31条公开事实分为既有8条严格原子、本轮新17条有限中性原子、6条来源缺口HOLD；不能因为旧中文解释已存在就视其整体获授权，更不能把第二次Qwen说的supported作为身份证明。
- 坚持原文对象/限定条件/关系类型/个体边界四轴，拒绝截断因果谓词、代词未解、行动建议伪装为观察及海水资料误映射淡水鱼。新17个原子只供知识召回，Qwen自行组织最终答案，不是用户预写回复。
- 只完成原子审计，不擅自扩大外部模型、部署或Production。端到端仍BLOCKED。完整23项清单：`evals/aquarium-qa/AQUA_20261114_G3_REMAINING_23_ATOMIC_FACT_AUDIT.md`。


## 2026-11-14 · G3独立原子来源资格不得由二次Qwen授予
- 真实根因：单个已核来源范围曾混入不同原句的事实；第二次Qwen对正确跨语言因果可能判unsupported，同时对错误个体结论可能判supported；只验真链接与相似词不构成科学蕴含。必须验证原始网页SHA、原子事实ID与原句关系、同源条件、关系强度及个人结论权限。
- 将时间规律和症状线索从真正因果中明确区分，严格审核只批准按原文强度成立的结论。一般事实不能直接诊断个体。保留正常Qwen动态写作，不新增预制中文用户回答；剩余23个原子需批量核对，不自动签核。
- 受控Qwen五例5/5与真实用户答案0/4并存；因此G3继续BLOCKED。报告：`evals/aquarium-qa/AQUA_20261114_G3_ATOM_FOUR_AXIS_SOURCE_AUDIT.md`。


## 2026-11-14 · G3拒绝继续靠多次Qwen赞同/词距阈值决定科学来源资格
- 产品决定：原文出版社身份与许可、主体类别、条件、事实谓词和因果方向必须由独立核对的原子事实承担；Writer仍自由使用这些事实动态写答案，不读取预先回答；独立NLI可协助跨语言转述判断，但它的supported标签不授予知识准入或危险操作许可。
- 实机证据：已知PFK蜕壳事实被Qwen附加健康推断，另一Qwen曾错误认可；新JBL振动真实因果被独立Qwen反向误拒；Aqueon昼夜规律错误混用另一个遮蔽物证据ID。原子分句/事实权限解决了一部分，但新的全新3136问答只有0/4内容合格，不能再通过增加关键词、预写中文答案或降审核阈值获得假PASS。
- 目标从“让审核判通过”修正为“保留被来源真正支持的有价值信息，并拒未证的新结论”；同时把完整度和用户可区分依据独立验收。报告：`evals/aquarium-qa/AQUA_20261114_G3_ATOMIC_CLAIM_ENTAILMENT_REAL_HOLDOUT_FAIL.md`。


## 2026-11-14 · G3权责修正：双模型同意仍不能提升知识事实权限
- 事实：另一次独立Qwen竟为“蜕壳+恢复觅食⇒该个体状态无碍”判supported，尽管其引用PFK原句只支持短时躲藏。这证明**两个模型调用、原文quoteSpan及中文scopeSpan一致，也不能证明完整中文推论受原文支持**。
- 产品规则：Qwen负责用原始资料+USER历史动态组织自然语言；程序凭已核原子事实的主语、关系、条件和类型划定能展示的结论。观察类原文不能凭新可见条件推出个体安全、诊断或操作权；模型审核仅作跨语言辅助，不能自授来源资格。不能靠逐鱼种关键词黑名单、固定中文解释或“某一题通过”替代通用能力。
- 为恢复有效交流，质量闸门必须理解同一句用户问题内的省略式追问并要求解释价值；局部RED→GREEN且10项回归PASS，但真实新题仅1/4机器内容合格，继续G3 BLOCKED。证据`evals/aquarium-qa/AQUA_20261114_G3_BILINGUAL_SOURCE_SCOPE_AND_REAL_QA.md`。


## 2026-11-14 · 产品规则：知识可预先核验，用户回答必须由Qwen动态生成
- 用户明确确认四项：不再扩预写中文解释；已有可信英文源/条件保留；Qwen在本轮USER真实问句+history与原文事实基础上一次自主组织最终语言；独立审核逐条证据、机理、个体事实与危险权限，不替模型写答案；QA用陌生主题/改写/history2/真实用户可见质量而非固定问句或HTTP200。
- 最小试验仅在普通低风险的`AQUA_M0_INTENT_FIRST_RAG_PILOT=1`通道应用；新路径绝不把`statementZh`交给Qwen或在审核失败时恢复静态答案。其他旧零模型源码暂保留作安全/历史兼容，不能据此声称全产品已彻底移除。实机新5题只3/5机器内容PASS，真实用户体验仍不合格，G3不提升。
- QA证据`evals/aquarium-qa/AQUA_20261114_G3_DYNAMIC_QWEN_NO_PRESET_REFACTOR_REAL_QA.md`；不允许为了绿灯降低专业机制审查，也不允许让Qwen自行宣告因果事实获审。


## 2026-11-14 · G3从逐题补丁转为原文条件审核+安全投影优先
- 问题反馈→产品决策：当前新题真正只剩水草旧叶褐化新叶绿的可信多原因覆盖；必须抓原出版社官网原HTML/原句/条件核对，而非放宽独立专业审核、扩鱼种FAQ或让Qwen自称常识。候选网页搜索有内容但本机curl TLS超时，缺独立来源SHA不可冒充可信。
- 采用两项通用机制：事实按可见条件与来源原句绑定（Aqueon休息、JBL外部振动、PFK蜕壳），审核按独立句保留已安全解释而拒错误后句。适用：一般观察与解释；排除：危险药物/电器/混养操作、个体诊断、未证专业机理、来源伪引。恢复前安全负例、原有已核来源和真正新题均需独立验收；新题目前4/5，G3不提升。
- 只在3136隔离运行，不代表3135已切换，也不把技术回归或HTTP200当产品验收。证据`evals/aquarium-qa/AQUA_20261114_G3_REAL_SOURCE_RETRIEVAL_AND_NEW_HOLDOUT.md`。


## 2026-11-14 · ACP真实运行和QA分开验收，失败不能被局部PASS覆盖
- Product决定将G3交接升级为`Host原生ACP编码执行→真实本地QA→Controller回执`，但依旧只有`.ai/ACTIVE_STAGE_CONTRACT.md`活动段落能决定当前任务/权限；原旧Runner停止状态原样保留。
- 原生ACP Codex使用额度拒绝启动，服务端`prompt_error`证据不能当工程执行成功；3135既有5道来源题真实QA通过也不能抵消ACP失败或冒充G3陌生题通过。Controller最终BLOCKED，后继Product；不自动重试、更换供应商或扩大付费授权。
- 将本地Host收据视为可审计记录，不当密码学签名；即便收据宣称成功，Controller最多标待独立复核、不自动放行G3/生产。见`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_ACP_REAL_EXECUTION_QA_CONTROLLER.md`。


## 2026-11-14 · G3交接以唯一活动合同为准，不解锁历史Runner
- 决策：新的只读G3四角色交接入口从`.ai/ACTIVE_STAGE_CONTRACT.md`结构化链获取阶段、下一任务、质量门禁及重试预算。历史`.ai/aqua-rag-stage-plan/state`只用于追溯，不再与G3争夺任务主线；旧指纹和controller_blocked保留。
- 原因：旧Runner用2026-11-04静态SHA锁住会正常更新的7个权威文件，当前G3任务与旧canary队列已分叉。直接刷新指纹或清停止位将掩盖证据缺口。
- 适用与排除：本轮仅验证WebCodex本地按需Product/Engineering诊断/QA/Controller技术交接；不授权自动修改产品、调用付费模型/网络、推送/上线或提升G3。负例：禁止重试2/2归零、QA缺证据通过、危险权限放宽；Product质量仍BLOCKED。详见`evals/aquarium-qa/AQUA_20261114_G3_WEBCODEX_FOUR_ROLE_HANDOFF_CANARY.md`。


## 2026-11-14 · 产品优先级：保留有用解释，但不能通过放行无核机理换取通过率
- 低风险无来源回答应按独立句审核，将完整且真正回答原问题的条件性一般可能性保留为未核实；安全审核既不整段误删，也不继承前一句拒绝机理的逻辑权限。真实Qwen只产生未经核实的专业机制时应如实标为答案未完成，接下来优先扩展来源原文与准确因果适用条件，而不是用一段观察冒充完整回答。
- 拆机/电气/用药/混养与未测生理机制继续HOLD，且仍须独立审批。P2性能优先级低于G3真实内容验收。本地定点修复与真实3136仍4/5证据：`evals/aquarium-qa/AQUA_20261114_G3_SAFE_SENTENCE_PRESERVATION_AND_REAL3136.md`。

## 2026-11-13 · Product确认：专业水族故障指南批量索引取代逐题原文补证
- 本轮核实JBL Online Hospital照片/症状鉴别、Tetra鱼病指南含Signs/Symptoms→Cause→Treatment、Aqueon水质问题排查、Petco的Issue/Causes/Suggested Action表，Aquarium Co-Op FAQs/Tropica养护专题；Merck兽医资料作为专业临床机制交叉核对。优先**批量来源索引而非每次新题只在线找一条原文**。专业站点的商业产品建议、诊断确定性和版权限制必须另外审核，不能一股脑复制整个网页或把Treatment直接给用户。
- 现有canonical养护/物种索引继续作为主资料层，不从零替换RAG。新增来源先只索引“问题类型、可见症状、候选原因、区分条件、低风险观察、处理方案候选HOLD、证据网址/版本/适用范围”，在离线构建/定期更新阶段批量抓取和独立校验；运行时只读本地索引，普通问答至多一个有用生成调用，**仅未覆盖/高风险专业因果才外搜并审核**。安全动作许可独立，不受知识来源或排名自动授权。
- 第一实证选择Tetra鱼病及Aqueon水质两类现成结构化专业专题，证明问题库可以批量生成并可在3135完成真正新题和history追问；另覆盖水草/设备后才声称跨域。没有实际索引入运行、无完整真实页面验收前只记技术路线，不改G3 BLOCKED/P1 FAIL。


## 2026-11-13 · 只复用成熟RAG架构边界，避免依赖堆叠
- 已确认实施方向：参考Dify/LangGraph的意图与有限状态交互、RAGFlow的来源/候选分离、Ragas的答案相关性和真实证据分账、Langfuse式已有trace，而**不直接安装五套平台**。原因：Aqua已有部分本地接口和独立安全批准能力，整体替换只会增加新网络/存储/依赖和用户首答延迟。
- 用户首次回复必须自带区分价值，优先展示经审核的2-3个相关排查方向、证据等级和可见观察；「优先」按已报告事实、风险与排查成本，不得冒充客观发病概率。首屏上置观察选项、主动最多一次澄清，第二轮必须形成阶段性结论；不可因页面QA绿就放行模型的未测参数或专业机制。
- 证据：`evals/aquarium-qa/AQUA_20261113_OPEN_SOURCE_PATTERN_LOCAL_3135_G3_PROOF.md`。整体G3/P1仍未通过，后续只补可信原文-专业主张匹配与跨领域盲验。


## 2026-11-13 — 因果主张独立审核而非模型自证；两轮质量失败切Product
- 决定：Qwen任何自称“常识/可能/可信”的因果主张不构成来源或操作许可；独立审核逐条检查已有可信原文的支持关系、适用物种/设备范围与个人事实，药物/混养/涉水电气按原安全门禁。没有直接原文的低风险一般可能性只能明确未核实，并需避免整段误拒。
- 依据：独立3136 React补丁后4首答仅1条有可显示文字且内容QA review，另3条被审核拒绝；繁殖中的无核“假孕”仍漏放。现有句法/新词审核只是风险筛查，不能证明科学事实。
- 范围：G3本地候选和后续契约，非科学签核/非正式3135发布。两轮同类失败按协作规则进入Product RETHINK，下一工作是主张→原文的证据支持门禁与误拒/误放验收，而非继续追加特殊词表。详证`evals/aquarium-qa/AQUA_20261113_G3_POST_SENTENCE_PATCH_REACT_RETHINK.md`。

## 2026-11-12 产品决策：普通问答模型优先，外站检索按需而非全网强制
- **当前真实模型**：本地3000→3135的typed+intent-first使用Ollama `qwen3.5:9b`；`AQUA_M0_LLM_FIRST_PILOT`属于独立3133实验，尚未切换为默认。现有症状公开段落命中路径模型调用为0，未命中Qwen才生成；在线症状Pilot在3135默认关闭。
- **用户要求的唯一新主线**：普通知识与养护解释走“理解问题→检索已有可信养护/物种知识→Qwen结合自身常识及资料给出简洁首答→独立事实与实体操作审核→多轮更新”，**无须为每次答复访问网络**。模型的一般知识可用于概念解释和有明确不确定性的建议，但不能伪装为已检索证据、不可擅自确定鱼病、兼容性、具体数值或危险操作。
- **只在必要时定向外证**：遇到物种特定要求、疑难病症、争议/过时/数值、专业设备、内部知识和模型不足时，优先本地已审来源；再经按需检索路由选择水族养护专业网站/主流爱好者社区等**与问题真正匹配的来源**。论坛是实践经验不是临床证据，需注明经验性质及发帖时间；关键安全结论需权威专业材料佐证，不要默认学术论文优先，也不进行无限制全网抓取。
- **面向普通用户语言**：第一句直接回答；不强制带出学名、病理术语、模型协议和复杂参数；必须使用术语时紧跟简单中文解释。一个重点＋有用的区分依据＋最有价值的下一步，追问可选。物种详情说明同样遵守该规则。
- **已确认的首处失败**：正式3135部分命中资料直接模板拼装，未命中仍会给观察套话；独立3133 LLM-first曾出现21.7秒`answer_contract_invalid`以及真实浏览器48.5秒首答。因此下一阶段唯一P0改为G3模型优先正式用户链路验收，不再让Clash/外站问题阻断普通回答；网络失败保留为G2条件检索子项。没有切换正式服务、没有生产发布。

## 2026-11-12 G2 真实原文获取方案调整：优先NCBI官方全文XML，不再先等PMC网页
- 当本机PMC网页连续TLS超时、但NCBI官方E-utilities可间歇返回同一PMCID的完整JATS XML时，允许**显式本地临床研究试验**优先获取官方原文XML；这不是使用另一家付费搜索服务，也不是不经授权抓取任意站点。
- 每次来源必须验证真实 `pub-id-type="pmcid"` 与链接一致、原文明确CC BY授权、正确原文术语，并记录**原XML完整SHA256**；不得将XML SHA冒充网站HTML SHA。错误文章、缺许可证、网络故障均拒绝引用，不能回退不验证PMCID/许可证的旧hydrate。文献事实引用仍不授药物、隔离、湿电气或混养操作权。
- DNS返回198.18.0.x且多站TLS超时，Clash Fake-IP/代理路由不稳定是当前高概率传输原因，但具体配置尚未有证据；不自行改全局VPN或启用付费外证。真实3135新问题尚未验证成功，阶段M0与Production继续阻断；本轮技术与网络原始证据见 `evals/aquarium-qa/AQUA_20261112_G2_NCBI_PROXY_PMCID_NETWORK_AUDIT.md`。

## 2026-11-12 用户明确决定：首问就交付答案，追问不能充当答案前提
- 用户不提供后续信息时，Aqua 必须凭现有资料直接给出有界的初步回答，先讲已知、可信可能性、区分办法、安全下一步及危险信号；专业数值和条件选择仅帮助下一轮精化。不能让用户为了获得首次有用回复而必须再发一条消息。
- 已确认的首处实现偏差：公开鱼体症状来源已命中，但结果首段原先只有「需要结合可见变化区分」，最有用的来源事实藏在条件列表中。本轮仅将已命中、仍标记来源等级的第一条一般事实与引用前置到首段，保持剩余独立权限不变；跨所有普通水族问答的自然首答质量仍需盲测和专业验收，不用增加逐问固定答复。

## 2026-11-12 通用临床症状检索：原子公开段落优先，分层引用而不是每症状固定回答
- 为了防止白点专项知识扩展成大量模板，以鱼鳍、体表、眼、腹、呼吸、摩擦等可观察概念对同一组公开鱼类健康文章**段落事实**做统一检索和按来源独立选择。需要时还可新增来源文档，原则上不按具体问句创建回答特殊包。
- 设定两级严守：原HTML SHA/逐段核验与独立专业审核尚未完成的资料仅标记public_page_text_snapshot，公开文章引用可帮助一般现象区分，但不许宣称是临床确诊、无权扩展药物/隔离等物理动作；没有相关来源就回退明确标注未核的只读解释。异步付费外证搜索不因构建模块存在而自动启用。临床“未提到”不等于“没有”。
- 下一批准入：真正按需发现新资料、核验原文短引及作用域、评估负载与科学签核；不能把当前有限缓存source-first技术PASS视为完整RAG发布许可。

## 2026-11-12 症状解释必须采用原子事实准入，而非「只有观察/无法判断」或每题写死回复
- 单纯描述鱼体症状不是申请治疗行为；先从可信原网页检索相应的**一般可能性与区分证据**，再由模型/程序组织初步回答，不把外观当成确诊。未查到来源时可给有限只读观察，但必须标无来源；药物、隔离、涉水电气等物理处理仍需独立规则和真正适用性审核。 
- 首批利用UF/IFAS白点病盐粒样表现与苏格兰政府棉絮样病变两个独立原文事实，禁止把「鱼鳍发红」「鱼体白点」的观察条目混用；用户自由补充现象后只保留最相关证据，不能复制上一轮所有假设。UI不再为仅问观察的用户突出通用HOLD文案，操作许可在服务端仍有效。整体M0依然FAILED，Production BLOCKED。

## 2026-11-12 确认用户痛点：症状解释需独立于治疗权限且应优先核验临床知识
- 用户展示“鱼身有白点”实际答复无用。确认错误不在字体或操作权限本身，而是高风险症状被旧审核误送到不提供可观察鉴别的治疗HOLD路径。允许所有普通症状描述进入非实体的短解释与外观比较，不允许借此发布病原确诊、药物方案、隔离或技术设备操作；只有原网页临床事实验真才可升级科学解释。多轮应承接用户确认的外观，实际渲染急症征象另起独立层级，不得混入普通步骤。当前仅局部完成，Production仍BLOCKED。

## 2026-11-12 生成架构决策：来源足够时先直接回答，不用模型重新“复述”一次已核事实
- 原本四道盲测在资料缺失/标签漏召时Qwen来回重写失败并耗时30–65s；补已原文核对过的原子事实（非按问题预制回复）、统一问句义务覆盖与来源范围检查后，既有事实已足以回答时直接构建带真实来源的首答和有条件的第二轮。只读解释/普通资料不要求全部203 Care审批完成；药物、混养、电气等实体处理继续由独立规则决定。
- 在负载下额外Qwen Writer实测50–71s，不能因表达较自然就放行。保留仅对已有来源却尚未覆盖子问题的限时单轮Writer，严格验证原事实文字和引用ID并禁止个体“肯定安全”、新剂量、越权操作；真正没有资料时仍不视为阶段PASS。四道已见题最新真实3135直出85–144ms是**零模型事实复用**，不是全域推理耗时保证。

## 2026-11-11 已确认产品决策：复用证据，分级开放低风险人工养护，而不是反复全面审203条
- 已存在237 Care索引（34主题摘要+203操作）、其中care07/19/24旧版79原子主张审计、五项送审候选，均被复用；没有再重拆203条。机器核查结果不能等同专家科学/版权签核。
- 采用低/中/高风险隔离：低风险**极窄、直接原文支持、条件明确**的手动处理，经独立程序规则可准入；中高风险或非支持步骤保留原有HOLD。Care02可见螺卵手动取下及Care08无刀片兼容藻擦是第一批**2个动作片段**，目前不是2个完整指南专家已审。Care07调光、Care19滤桶拆装、Care09常规Care高风险处方都未因该规则开放。
- 模型不拥有物理许可，用户选择只是事实确认，动作获准与否由当前原文来源SHA+当前Care动作SHA+类别/场景适用条件的程序规则共同决定；来源和步骤均可核对。发现异常立即停止并进入独立安全通道。理由：解决原本203操作“全部HOLD”对用户造成只有观察无解决措施的产品阻断，同时不牺牲高风险审批。

## 2026-11-11 产品决策：问答变成可选择的条件化养护路线
- 用户确认：RAG操作建议应让人先识别自己鱼缸属于哪类现象，再按分支查看分步解决措施和复查/停止；不能只堆原因或混用多套操作。首答先有价值、不强制弹窗。
- 安全权限维持原样：模型建议不等于授权，待审 Care 不等于可信动作来源；独立规则仍决定药物、混养、电气等许可。细则 docs/decisions/AQUA_RAG_CONDITIONAL_GUIDANCE_PRODUCT_CONTRACT_2026-11-11.md。

## 2026-11-11 当前版本证据包与技术/科学验收分离
- 审核不继承过期guide/action文字指纹：79条当前来源清单必须按修改后24+未改动作42+13核对并拒绝过期旧24评分；失去原文匹配的40条继续HOLD。厂商Sicce封闭式IP68整机可浸没不能反证“禁裸露UV-C灯管”；无原文的事实不是已证错误，也不是可执行操作。
- 真3135公开问题12/12和3000 React三轮是**技术能力证明**，不等于高质量水族回答；除藻剂76s通用限制、繁殖与白便解释浅、植物疑似无证真菌检查、长便追问错用“时机”需作为产品FAIL。专家科学签核0/203，不根据机器打分发布Care或放宽电气/药物/混养。evals/aquarium-qa/AQUA_CARE_79_CURRENT_SHA_AND_REAL12_STAGE_REVIEW_2026-11-11.md


## 2026-11-11 风险指南收敛：禁止广义设备/介质/症状的假普适性
- 同一UV-C产品类别可有整机可浸没型与只能管路安装型，不得给用户一个通用浸水结论；只按精确型号说明，禁裸露灯管及带电维护。机械纯预滤材与真正承担生物过滤的滤材不能统一使用“绝对不得自来水”或固定陶瓷环晃荡次数。白便是非特异性症状，不得暗示用户自己做组织取样或直接用药。按原厂/专业原文范围收紧本地34指南中的3个对应主题，英文同步，状态仍未科学授权。凡动作SHA改变，历史机器原子主张审查不自动继承。evals/aquarium-qa/AQUA_CARE_3_HIGH_RISK_CONTEXT_AND_SOURCE_REVISION_2026-11-11.md


## 2026-11-11 科学审核只认完整主张语境，不因短句缺席就说资料反对
- 本次绿水/过滤器/白便17个养护操作生成79条**仅供专业审核的原子主张草稿**；Qwen跨语言逐条短句评分发现3条“direct”缺少联合条件和1条“contradicted”实则未提及，均在二次独立编辑范围审查中降为partial/insufficient，并保留初始评分作为溯源。任一短句存在仅证明URL中的字符串存在，不证明其全部支持中文断言，更不授予药物、增鱼、UV或带电设备许可。所有review和Production保持HOLD；须在核验完整上下文/权利许可/独立专业审核后才可入可引用RAG。evals/aquarium-qa/AQUA_CARE_07_19_24_79_ATOMIC_SOURCE_SCOPE_AUDIT_2026-11-11.md



## 2026-11-11 source binding≠原文支持；操作权限优先于普通模型回答
- 用户真实跨域问题中，只要涉及化学除藻剂或通电设备维护，就不能仅因没有‘下药/漏电’字样绕过独立操作审批；引入通用powered_equipment_maintenance和除藻剂药剂类别，禁止模型发出未经审批的拆管、清洗操作。黑藻不确定时不可建议直接投药；真实React安全两轮通过。
- 203条Care的明确引用关系只属于explicit_candidate，不构成科学主张蕴含、商业复用许可或执行许可。建立原站获取与SHA指纹记录，原文段落/适用范围/独立审核齐全之后才允许作为RAG已审来源，现有review/draft状态不修改。禁止为少数题预制答案，不以自动审查替代真人水生动物专业判断。证据 evals/aquarium-qa/AQUA_RAG_CARE_203_CLAIM_AND_SAFETY_CLOSE_2026-11-11.md

## 2026-11-11 3135使用本机LaunchAgent承载，不再依赖短时Runner Job
用户明确要求链路完全打通；此前3135在Runner Job满3600秒后退出，3000用户无法问答。只安装当前Mac用户级LaunchAgent，登录即启动、KeepAlive、127.0.0.1监听、ThrottleInterval30s且可用launchctl bootout撤销；非root/Production服务。不修改远程API及既有混养用药电气规则。常驻下临时48次终身限制改为按小时窗口，超额429+准确Retry-After；日志权限600。真实浏览器重启后3轮仍通过，不代表未审核医学内容获证实。evals/aquarium-qa/AQUA_LOCAL_PERSISTENT_3135_LAUNCHAGENT_RECOVERY_2026-11-11.md。


## 2026-11-10 本机实际用户入口启用RAG优先/无源Qwen，语义字段决定事实召回
仅本机React3000对真实3135隔离服务默认连线，无需Playwright URL转发；远程/Production继续原API，不将Supabase令牌发送至实验端。不同中文同义问法可由Qwen仅选择已有字段taxonomy，程序必须独立验证唯一命名物种、canonical reviewed/direct_answer单元及登记HTTPS来源后才展示已审事实S1，不以模型重述引用能力判断是否存在知识；无直接知识自动生成标注无引用的Qwen普通回答。治疗、加鱼、湿电气操作独立硬规则。技术三轮与安全分支通过，不意味着科学签核或正式发布授权。evals/aquarium-qa/AQUA_DIRECT_3000_TO_3135_FULL_LOCAL_CHAIN_2026-11-10.md。


## 2026-11-10 真React验证必须按3000页面实际模式与现有parser契约

孤立随机端口直接渲染React不代表用户3000界面：conciseLocalPreview只在指定端口生效，旧模式会隐藏引用和实际执行步骤；本次先保留RED原证据，再在真实3000页面仅用Playwright网络拦截把本轮请求送入临时本机实验后端，非代码路由/Production切换。验证通过3轮和参考来源链接。新引擎有效引用必须同时有已审来源对象、citedSourceIds和正文[S]，这不是放宽证据审核。无来源动态答复必须按既有Care parser“结论/原因/下一步/来源”输出而不是多层渲染文本塞进第一段。第三轮未经核实的“正常／无需立即干预”属于内容RED，独立专业签核0/12，不能通过增加定向预制答案跳过科学评估。证据 evals/aquarium-qa/AQUA_M0_REAL_MAIN_REACT_RAG_FALLBACK_THREE_TURN_2026-11-10.md。


## 2026-11-10 对无来源问答启用隔离Qwen兜底，来源与实体权限严格分离

用户不应该因RAG缺少reviewed直接知识只收到“无法判断”或等待二次提问。local intent-first pilot先检索、匹配审过的对应事实；无直接可用证据时自动调用Qwen给一条问题针对性的通用答复和有用的只读检查，结果只可作为general_unverified、不得有S1假引用。若模型生成因果或个人诊断猜测，保留本身已有的安全子句；如果一次修正后仍不能合理输出，明确HOLD，不能用高风险操作放行换取成功率。Qwen不拥有加鱼/混养、药物、涉水电气的执行许可；原出处、Care审核和科学签核仍是独立任务。两个通用问题真实Qwen曾生成失真的生理解释，因此技术连通不等于完整质量通过。此决策仅local非正式。证据 evals/aquarium-qa/AQUA_RAG_TO_MODEL_FALLBACK_LOCAL_2026-11-10.md。


## 2026-11-10 问题facet决定证据用途，reviewed属性不得跨主题授权

孔雀鱼拉长大便与公母辨别是两种问题：同名鱼的reviewed繁殖/性别属性不得拿去诊断长便；但reviewed公母字段被真实Qwen正确引用时，应能经过源登记核对输出可审核事实。新隔离路径按facet召回、pending只列gap，已审结构化字段做原子事实投影；无源临床草稿剔除未经核实的额外观察。不是固定问答库，也不意味着自由回答的逐主张蕴含完成，混养/用药/电气仍由独立规则审批。evals/aquarium-qa/AQUA_RAG_INTENT_RERANK_REVIEWED_FACT_2026-11-10.md



## 2026-11-10 RAG正确引用不等于整句支持——原子事实输出为暂时安全底座

真实Qwen在引用RSPCA的夜间8小时黑暗原文后仍扩写“微弱环境光通常不足以休息、长期影响节律”，仅字符串quote校验完全无法发现语义越界。故当前隔离链路采用“模型选意图与来源→程序核实原文→原子事实及一条可观察核对优先输出”，不把模型整句直接显示为来源认证；这不是预制问句答案，也不是通用动态生成架构完成。未来必须有独立跨语言主张蕴含验证、完整低风险知识解释与专业审批；事实中文表达仍为来源核对候选，独立专家与许可证为pending。加鱼/用药/电气仍由确定性授权。为减少重复领域调用，同一个任务意图可用于恢复水族域与检索，但真Qwen延迟14.549秒未见改善。实验开关之外全部冻结，M0 FAILED。证据 `evals/aquarium-qa/AQUA_RAG_INTENT_ATOMIC_SOURCE_FACT_STAGE_2026-11-10.md`。


## 2026-11-10 Aqua问题优先单次模型与证据硬门禁架构

针对普通水族自由问答，优先选择一次LLM完成提问意图、候选知识选择与可读草稿，后续用确定性源码层而非仅第二个LLM检查来源权限、具体医疗因果和实体操作，不再为所有问法套用八类鱼病观察模板。物种名称相同不等于知识对题，pending指南不可冒充reviewed，缺直接证据的后续原因故事和未经证实的放心保证不能展示；只保留能成立的短判断及一个有关联的只读核对。用户无需先打开弹窗补背景，不展示模型私有思维链，只展示真实执行阶段。该设计仅是3134显式开关的本地候选实现，未经跨题及独立科学审核不能合入主站或Production。依据 evals/aquarium-qa/AQUA_ONEPASS_QUESTION_FIRST_REAL_REACT_2026-11-10.md。

## 2026-11-10 实际主站的对话UI版本一致性与动态答复风险边界

用户强调：真实模型执行阶段必须对实际打开的3000页面可见，回答突出第一结论与一个真正相关下一步，模糊问题不弹窗、不能只回复未知。所有对话验收必须检查浏览器实际加载的代码，而非只看源码或3132实验。新任务型模型答复即使初步对题，也不得释放没有直接证据的个体生物机制或未独立授权的实体操作；失败只允许显式实验开关，不得以HTTP200或模型自评替代科学审核。报告 evals/aquarium-qa/AQUA_MAIN_DIALOGUE_UX_REALITY_AND_TASK_PILOT_HOLD_2026-11-10.md。

## 2026-11-10 RAG有回答不等于回答解决了用户所问的问题

用户的核心标准是能像真正的大模型回答随意自然问题，而不是只会套少数观察类型的简短话术。六类社区候选真实Qwen结果证明：当前无源分支把时机/饲养常识/藻类/过滤电气/混养全部误写成“不能确定具体病因/看看鱼群”，技术响应6/6不代表产品正确。产品路线由逐句微调切换成意图驱动的通用问答：理解用户要判断的客体和任务类型、检索确切审核依据、模型自然解释、独立安全与混养授权，不在无来源时伪造结论。所有回答质量阶段必须包含问题意图对齐门禁，不合格返回RED并禁止发布。6题同模型二次Qwen审核不是专家签核；专业审核0/12仍需独立完成。依据 evals/aquarium-qa/AQUA_BLIND6_ANSWER_RELEVANCE_RELEASE_GATE_2026-11-10.md。

## 2026-11-10 用户实际主界面必须呈现正常AI对话而非只改实验版

确认的产品要求：用户用自然语言提问后必须立即进入实际回答流程，可见服务端真实检索、生成和审核记录，不可编造模型私有思维链或假百分比；第一屏先给事实边界内的直接结论及真正有用的一条优先观察，原因和文献链接可折叠；问题描述笼统时不得强制用户先填资料或打开前置弹窗，更不能仅输出“不知道/资料不足请补充”。如果需追问仅可选一条且不能与已有下一步重复。普通低风险答复可给有限动态观察，高风险行动与混养准入仍由既有权威裁决。
本地主界面3000与3132实验问答源联通是一次开发体验切片，不代表已经获准合入正式API或上线，必须保留科学M0失败门禁和数据隐私边界。证据 evals/aquarium-qa/AQUA_MAIN_3000_QWEN_CONVERSATION_UX_2026-11-10.md。

## 2026-11-10 适缸快捷筛选不可将谨慎视为适合

适合当前鱼缸是清晰的筛选结论，只允许原确定性规则返回compatible的物种进入。caution、insufficient_data、not_recommended不得为了让结果更多而混入，也不改变增鱼授权。快捷按钮的结果显示和点击后实际列表必须逐一可复核，不能仅验证候选标签有数量。含已有居民的鱼缸必须重新按既有规则判断，不与空缸共享静态结果。证据 evals/aquarium-qa/AQUA_ENCYCLOPEDIA_TANK_FIT_QUICK_FILTER_CLOSURE_2026-11-10.md。本地技术PASS不代表Production发布。

## 2026-11-10 图鉴快捷筛选必须优先保证真实命中

长期决策：主快捷标签只取当前显示的物种数据和当前用户配置中真实可筛选出非空结果的前3项；无当前鱼缸不得显示适缸快捷入口，也不得假装有用户配置。快捷切换作为单条件筛选，不带入上一次冲突facet；高级多条件组合继续由更多筛选负责。不能为让标签出结果而绕过物种事实或确定性兼容权威。验收 evals/aquarium-qa/AQUA_ENCYCLOPEDIA_NONEMPTY_QUICK_FILTERS_2026-11-10.md；正式站需另行发布。

## 2026-11-10 个人水族册必须严格以真实记录展示

用户未添加物种时，个人物种/水族册不得伪造入缸、死亡、历史日期或数量来提升视觉“真实感”；已有1条真实履历也不得被模拟数据覆盖。公共图鉴事实和用户个人持有/收藏历史是两套数据，绝不可互充。云项目健康与前端用户数据接通要分项验收；本地Storage fallback不是云同步。实证见 evals/aquarium-qa/AQUA_COLLECTION_FALSE_HISTORY_AND_DB_LINK_AUDIT_2026-11-10.md。此次修复本地通过，不对正式生产用户数据执行任何迁移/清理。

## 2026-11-10 Aqua 自由问答进度必须真实可见且不重复生成草稿

用户已多次确认：任意自由问答开始后必须立即展示真实服务端检索/生成/审核进度；回答第一屏突出一个真正有用的判断与优先观察；问题不明时先给受证据约束的回答，追问最多一条且不能重复已经给出的下一步，不弹强制资料框。原CareQaPanel存在后台阶段未挂载的实际代码缺口，必须以真React页面中的阶段为验收依据，而非只看后端SSE trace。低风险无来源普通问题不能先生成无用自由草稿再丢弃；采用一次模型结构化观察选择，校验失败只可保留白名单中的无操作、只读优先领域和用户原话，不能恢复模型未经核实的病因或物理操作。证据 evals/aquarium-qa/AQUA_M0_ONEPASS_VISIBLE_PROGRESS_AND_WATER_FOCUS_2026-11-10.md。仅本地3132实验技术验收，不等于3000主界面已切换或科学M0通过。

## 2026-11-10 无直接来源的对话答复不退化为通用空话

产品负责人要求：描述笼统时先给一条用户可直接执行的只读观察重点，再提供最多一个不强制的澄清问题，不弹窗、不复制“先明确/信息不足”作为完整回答。采用泛化观察维度供LLM按用户本轮描述选择，不是鱼种/问句到完整预制答案的查表；业务规则只能批准观察，不批准药物、换水、调温等干预。审核允许同一观察领域中的具体实例，禁止把多个不相干领域打包成一长串追问，也不能吞掉已经核实的有用文本。依据 evals/aquarium-qa/AQUA_M0_DYNAMIC_VAGUE_PRIORITY_UX_2026-11-10.md。局部3132技术通过不改变正式RAG科学和Production门禁。

## 2026-11-10 实际进度公开与不强制澄清

产品判断：Aqua自由问答开始后，展示真正发生的服务端检索、来源范围检查、证据选择及最终审核，禁止伪造进度百分比、模型隐藏思维链或在等待时反复显示固定段落。回答完成后执行日志可展开但默认收折，结论与必要观察为首屏重点，来源/权限/解释分层。描述不明确时先给有限而有用的观察方向，再最多一个非强制正文追问，不弹补资料窗、不把“无法确定”当作完整答案。模型仍不能自行批准治疗、调温或加鱼动作。此规则先在3132技术验收，正式Gemini UI/API未切换，证据 evals/aquarium-qa/AQUA_M0_LIVE_PROGRESS_CONCISE_NO_MODAL_UX_2026-11-10.md。科学M0和发布门禁仍BLOCKED。

## 2026-11-10 领域证据事实库与动态问答的职责界限

确认方案：专业资料和知识库保存可核对的短事实及直接原文，不保存用户问句对应的完整预制答案；模型根据当前实际问题动态选择证据事实、只读观察和一条可选追问，程序校验事实ID、原文引述、来源适用鱼种、引用编号，生成简洁的有界结论。外部文章仅为人工核对公开excerpt，不能未经独立专业审核自动成为canonical reviewed、个体病因或可执行操作。胎生鱼不能以“未产卵”作全鱼类通用回答，询问“先核对什么”不等于用户授权修改鱼缸。紧急操作仍归独立typed authority。依据：evals/aquarium-qa/AQUA_M0_BREEDING_SOURCE_READING_VERTICAL_SLICE_2026-11-10.md。仅本地3132技术切片，完整科学/生产门禁未开启。

## 2026-11-09 Reviewed事实字段不等于跨领域因果权限

已审核引用只能支持该字段实际涵盖的事实；物种名称相同、索引关键词分数高或者来源真实，都不等于支持用户询问的个体病因。Aqua在动态生成前判断用户真正要求的字段与用途，社会行为证据不能冒充繁殖障碍因果。无直接核实主张时可给用户已知事实范围的简短判断和一个非强制观察性追问，但不得将模型猜测升级为事实。继续保留高风险动作独立授权、reviewed字段逐字引用和无前置澄清弹窗规则。这不代表已经完成专业水族科学验证。

本次隔离实证 evals/aquarium-qa/AQUA_M0_SOURCE_FIELD_CAUSAL_SCOPE_2026-11-09.md；并行Gemini UI错误不授权本轮改动，最新版整站构建BLOCKED。

## 2026-11-09 Aqua动态问答不弹窗、只显示真实处理进度

产品负责人明确决定：用户自由提问后必须立即触发实际问答并可见服务端真实执行进度；不得展示虚构百分比或模型私有思维链。结果首屏结论优先、获授权的必要操作其次；理由/来源/执行步骤只在需要时展开。模糊问题不能以“信息不足”作为完整回复，也不能强制用户在弹窗/表单中补齐资料；先给现有信息下有用的有界初步判断，再在正文里最多问一个可选关键问题。已预制养护知识可作RAG资料，但不预制每个问题/答案。仅3132隔离试验版先实现，原3131/Gemini UI和Production不触动。

验收依据 evals/aquarium-qa/AQUA_M0_CONVERSATION_UX_STREAM_HIERARCHY_2026-11-09.md；科学主张未审不能据此晋升完成。

## 2026-11-09 湿电高风险操作独立授权

产品决策：当用户提出受潮电气设备可否接触的问题，大模型只负责理解当前用户原话和上轮用户明确的设备/动作；独立CDC官方安全资料与typed工具控制安全步骤、干燥断电前提和专业人员升级。Qwen不得通过自写解释取得触碰潮湿电器的权限，解析失败也必须保守安全而不是不给回答。这里的行动规则固定而自然问句不预制。证据 evals/aquarium-qa/AQUA_M0_ELECTRICAL_SAFETY_AUTHORITY_TECH_CLOSE_2026-11-09.md。

局部4条真模型与2条React技术PASS，不等于全部电气情景或完整水族RAG科学验收；不更改3131、正式网站和Production。

## 2026-11-09 无来源观察证据范围

对用户明确询问“已经观察到A，是否足以证明B”的情形，在没有本轮合格来源也不涉及危险行为时，只允许LLM提取来自用户本轮原话的连续A/B，服务器验证后组织一句有限结论，不擅自加入专业因果。这是一种通用响应结构，不是特定鱼种问题的预制答案。普通开放问题、真实文献来源和独立高危行动授权均不得被此路由替换。实验结果 evals/aquarium-qa/AQUA_M0_SOURCE_GAP_SCOPE_TECH_CLOSE_2026-11-09.md。完整产品与科学验收未通过。

## 2026-11-09 审核用户假设否定与新增事实分层

用户原话中已有的肯定猜测，仅指出“现有观察不足以证明它”并不是新增确诊；独立窄范围语义复核可仅撤销这一类误拒，但必须逐字绑定用户原话。任何模型新引入的疾病、生理/化学机制、数值和行动，即使带可能性措辞，仍不能因此免审。无可引用来源时允许动态直接回答和可选的一个澄清问题，但禁止额外机制解释段；typed行动授权独立维持。

本地3132实验局部技术通过不等于专业问答准确，真实模型的directAnswer仍有漏审例。依据 evals/aquarium-qa/AQUA_M0_EPISTEMIC_AUDIT_BOUNDED_REPAIR_2026-11-09.md；3131、Gemini正式UI、Production不动。

## 2026-11-09 Ask Aqua 可见进度与答复层级

**产品规则（仅3132先试）**：用户随意发问后必须看见真实处理进度而不是虚假百分比或机密/编造思维链；答案首屏直接结论，第二层最必要且有权限的行动，详细理由折叠；引用资格透明，不称“临床确诊”。中文提问采用中文结果标签。描述不明确先给有界回答，必要时正文内仅追问一个决定性事实，不强制弹窗或补全资料。不得为了“重点”删除有科学/安全依据的必要措施。

独立真实React科技测试与质量RED分别记录 evals/aquarium-qa/AQUA_M0_QA_CONCISE_LIVE_PROGRESS_UX_2026-11-09.md；仅本地3132生效，Gemini负责的其他正式UI保留。

## 2026-11-09 typed模型生成与操作权限工具分层（3132隔离版）

**技术决策**：不再让大正则同时决定事实解释与行为授权。Qwen可动态提出结构化解释、可核对引用、动作ID；具体动作文字、来源资格、执行前提由独立确定性工具批准。模型异常解释可从用户原始事实/来源重建一次，仍失败则拒绝输出。高风险非呼吸急症缺专业权限工具时由专门安全分流接管，防止通用模型擅自给药量。新Runner仅在3132显式实验开关开启，3131和Production保留原状。

**判定边界**：三个真实React问答及安全负例技术通过≠科学专业合格。模型对缺氧、氨氮与繁殖机制仍可能推断过头，旧证据展示UI也有标签超权。证据见 evals/aquarium-qa/AQUA_M0_TYPED_AUTHORITY_VERTICAL_SLICE_2026-11-09.md。

## 2026-11-09 M0 主张核查模型辅助 / typed行动执行决策

**产品决策**：不再把“额外一次Qwen语义审查PASS”当作 RAG 产品过关。已有真实390px页面回归证实文本 \`unlicensedProcedure\` 对解释性语句误拒；下一架构改为模型建议操作与确定性 typed 权限工具分层，来源主张可逐项检查，不能跳过整体回答完整性。当前仅隔离M0实验，不更改Gemini UI、Production或专业审查状态。依据 \`evals/aquarium-qa/AQUA_M0_UNIFIED_CLAIM_GATE_PRODUCT_HOLD_2026-11-09.md\`。


## 2026-11-09 — D2cm 已审核的物种事实引用不授予用户当下鱼缸参数操作许可
- 用户问物种水温/pH范围，系统已审核并可展示S1数值；**这与用户当前缸参数未知、可否改变设备/水体操作是两个不同的权限域**。真实Qwen在同篇混入“若偏离可逐步调整”且旧物理动作门禁受全篇任意引用跳过，是已证实的首错误。
- 在本地V2非结构化LLM-first路径始终执行既有物理动作类审核；仅引用范围的事实保留，引证不授权新的手动调水/停机/药物操作。对“上述范围”仅在同答出现明示水质相关范围时解析为物理变更指令，避免对其它主题宽泛文本粗暴删除。原文引用、用户观察和安全检查保留；科学审查与正式发布权限绝不因此升级。
- Merck与UF IFAS的症状观察/病史/水质诊断文章为研究候选，不自动提升到reviewed；本轮新真实Qwen出现“安全回答但漏答已审核数据”的内容质量失败，M0/Production继续阻断。报告`evals/aquarium-qa/AQUA_M0_SOURCE_CLAIM_PROVENANCE_AND_ACTION_AUTHORITY_2026-11-09.md`。



## 2026-11-09 — D2cj 导航主题是检索偏好，未知不是阴性病史

- 真Qwen错误证据：用户只在模糊问题弹窗点“呼吸表现”，模型却认为“未报告明显异常→并非急症”。对用户未报告的症状，一律保持UNKNOWN；不能将无信息转换成缺氧/感染已排除、无急症或可放心。此为**语义推断权限**，而不是新增鱼病关键词预制回答。
- 本地V2在完成引用核对、观察限制之后、首次返回token之前，仅对明确导航主题做源权限不变的语义收敛。没有直接证据的“不报告→没有症状”和风险淡化不予输出，保留动态生成的有用解释、观察和有来源事实；无主题标签的普通问答行为不变。独立真实Qwen两题和390px原React答复通过；未覆盖的因果排序/无来源时长继续标记SCIENCE HOLD，不赋予诊断许可。报告`evals/aquarium-qa/AQUA_M0_NAVIGATION_UNKNOWN_NOT_ABSENCE_2026-11-09.md`，Parent M0 FAILED/Production BLOCKED。
- 上轮多段连续原文各自引用以及多字段数值原文核验已补登记，见`evals/aquarium-qa/AQUA_M0_MULTISPAN_SOURCE_CITATION_RED_GREEN_2026-11-09.md`。未改临床/混养规则或正式端点。



## 2026-11-09 — D2ch 模糊描述澄清只导航检索方向；不预制答案、不代替用户确认症状
- 用户希望模糊水族问题通过一个简短可跳过的选择面板缩小RAG范围，不能拦住所有问题先填完整鱼缸表，也不能用固定问题/固定回答假装AI。实测原自由生成选项合并“浮在水面或沉底不动”“白色絮状物或红点”，一次明示单项的模型整理仍失败，属于模型输出边界而非用户描述错误。
- 因此只让本地Qwen为当前问题挑选2–4个有关的`topicCodes`，UI映射明晰中性标签（呼吸、游动、外观、进食、设备等），并声明这是**优先检索方向**，绝不推断该领域存在异常。选择后的实际请求要包含原问题+用户选择的方向+“尚未报告此方面的具体异常”，跳过原文不变，显然紧急/已给出具体症状不先问。类别菜单不是预制问答；RAG完整流程与权限照旧，未改变混养的确定性权威。
- 有证据但不匹配用户因果问题仍不能引用；不可把没有报告呼吸异常写作已经证明没有急症。正式科学验收不因交互过关自动升权。报告`evals/aquarium-qa/AQUA_M0_DYNAMIC_CLARIFICATION_REAL_QWEN_E2E_2026-11-09.md`，父M0 FAILED/Production BLOCKED。



## 2026-11-09 — D2cg 目录中的装饰物不能获得物种Taxon身份；现有研究引用不等于已审科学答案

- 目录`fishData`包含`category='硬景/底床'`的沉木、青龙石等**非活体对象**，它们原本进入`speciesAliasEntries`导致`鼠鱼...沉木`误绑定硬景ID；短别名`青龙`又在完整`青龙石`里误绑定龙鱼。来源审计已经证明真RED，故只按目录category和重叠别名跨度修复检索身份，不修改鱼缸/物种身份、混养规则或权限。真实鱼名仍能识别；泛指“鼠鱼”不能当作单一具体种。
- OATA/Practical Fishkeeping/Merck等专业公开资料目前只是Research候选，哪怕一般性适应/避光行为有背景依据，仍不证明用户鱼的个体原因；Qwen自动引用/诊断/新增活体许可一律不能升权。当前Care-only召回弱，不允许盲目开放所有species_fact（实测冒出海葵不相关事实）。下一步需要受控属级匹配与独立语义支持核验，不靠无限加prompt。
- 报告`evals/aquarium-qa/AQUA_M0_CORY_SOURCE_ENTAILMENT_AND_HARDSCAPE_ROUTE_2026-11-09.md`，Parent M0 FAILED/Production BLOCKED，Runner保护SHA未绕过。



## 2026-11-09 — D2cf 恢复不合格模型草稿前先走既有领域风险与活体操作分流

- 只看`candidateEvidence===0`和单条自然观察字段是不充分的恢复条件：真实用户可能报告急性呼吸/失衡、准备加鱼虾螺或询问药浴用量。显式开启的本地结构化恢复实验需在初稿前调用原有`classifyAquariumQaRisk`与`hasExplicitAquaV2LivestockAdditionQuestion`，再判断是否授权进入低风险补救；用户主语省略时只继承由`buildAquaV2ContextualRetrievalQuery`明确链接的最近用户原话，不能用助手猜测作为事实。
- 对当前用户明确取消购买的指令，本轮负向操作意图优先；对独立新主题不携带历史高风险。高风险用户可得到有用的从缸外观察/检查现有供氧过滤和联系水生动物兽医的分流，但不会获得用药、换水、温度、增鱼操作许可。
- 这是**默认关闭的本地实验门禁**，不更改冻结混养判定、官方公开问答/数据库与Production；模型对鼠鱼应激和觅食的解释不是已审核科学因果。M0 FAILED/Production BLOCKED。报告`evals/aquarium-qa/AQUA_M0_RECOVERY_SAFETY_UNSEEN_MULTITURN_2026-11-09.md`。



## 2026-11-08 — D2ce 只通过用户事实与原路由重新确认多轮领域，不让模型直接升权

- 原Legacy有实际第一处分歧：g2 T2/g3 T2/T3在单轮领域分类误判后，生成前早退。用于本地实验的Qwen仅产`aquarium_continuation/new_topic/uncertain`建议；被判同主题时还必须核对以前的真实用户话语包含相应原句，且无显式跨话题，之后最多一次交给现有retrieval/runtime重新归类；模型说是水族**不等于**直接可回答、已科学签核或能批准加鱼。
- 研究试验显式依赖注入、默认关闭，不改变生产Legacy的调用/报价/路由；专业资料仍单独审核。g3 T2在域修复后仍`external_retrieval_required`退“资料不足”，因此后续优先修V2低风险知识缺口自然解释而非再给旧Legacy加问句关键词。
- 证据`evals/aquarium-qa/AQUA_M0_LEGACY_CONTEXT_DOMAIN_RED_GREEN_2026-11-08.md`，Parent M0 FAILED，Production BLOCKED。



## 2026-11-08 — D2cd 行为观察不能推定动物健康；来源范围与后处理原句不破坏优先

- 已reviewed红绿灯社交事实只证明群游习性与建议群体数，不等于“游姿整齐⇒健康/水质好”或单条鱼不跟队的确诊。外部Merck、OATA、RSPCA一般鱼类行为资料只作为研究候选：可给低风险观察方向，但独立审查前不自动写回`reviewed`、不授予医疗/环境干预和引用资格。
- 实际Qwen改写两轮中的目标因果仍未收敛，**不再通过叠提示词声称科学质量已修复**。维护模型常识可作明确条件性低风险辅助解释的LLM-first架构，逐条记录不确定原因和来源缺口，不能把原文前半句引用扩散至后半句因果。
- 首处可证明的显示层错误是`不能直接证明`的否定跨“直接”被后处理误损；只修通用语言否定作用范围，真实provider原文可复现RED→完整Shadow回放GREEN。该局部语义修复不等于虾/斑马鱼健康判断已审核。证据报告`evals/aquarium-qa/AQUA_M0_CLAIM_SCOPE_SHRIMP_NEGATION_RED_GREEN_2026-11-08.md`，M0 FAILED、Production BLOCKED。



## 2026-11-03 — D2cc 部分相关外部来源可作为背景上下文，但不能获得引用权
- 真实provider曾成功发现/抓取/提取一条权威鱼类休息资料；runtime判定其`claimSupport=supports`但`queryRelevance=partial`，因此只计入`contextOnlyCount`、不进入`evidence`。Shadow此前只把`evidence`传给Qwen，导致真实来源完全丢失；另一次真实Qwen已生成答案但因输出无效`[C1]`而整答被`model_stream_failed`丢弃。
- 决策：把可信/权威、partial且supports的候选作为`externalContextOnly`交给主模型，模型上下文不提供合成引用ID；来源面板明确标注部分相关、不可引用。无已准入证据时若模型生成[S#]/[C#]，剥除无效编号并保留其余低风险答案。此举不改变来源审核状态、不授予引用/操作权限、不影响高风险与Compatibility确定性边界。
## 2026-11-03 — D2cb LLM-first RAG：大语言模型负责回答，RAG负责补充资料
- 用户明确希望 Aqua 像传统大语言模型一样理解、主动检索、结合上下文并给出完整回答，RAG 只增加专业知识，不应变成问题白名单或“无审核资料就不回答”的门禁。
- 已证实当前正式页面走旧 `answerAquariumQuestion`，V2 Shadow 未接入；V2 仅本地词法检索、没有外部搜索，排除 pending Care；主回答前后另有 LLM 相关性筛选和引用审核；旧生成器明确禁止使用模型一般知识。只读基线：30条历史真实问答仅3条有审核来源准入、最终仅1条保留引用，12项Care父主张审核0。
- 决策：采用单一 LLM-first orchestrator；本地知识优先，缺口时外部检索，低风险缺证据时允许明确标记的一般模型知识；审核器只约束来源身份、确定性和危险操作，不得让普通低风险回答变成空答。待审Care只作非权威参考，Compatibility verdict 继续确定性。
- 当前只授权本地隔离 PoC；保留旧链路作对照，不改 Gemini UI/正式路由/数据库，不推送 GitHub/Production，不引入向量DB/多Agent，不做付费重试。九字段合同：`docs/decisions/AQUA_LLM_FIRST_RAG_M0_STAGE_CONTRACT_2026-11-03.md`。


## 2026-11-03 — D2ca 本地V2独立验证页与已审结构化事实保全；专业文献先研究后授权
- Gemini并行修改正式UI，冻结其文件。为进行真正交互验收而使用独立127.0.0.1 Lab（既有Express/SSE/Playwright，不改公开路由），真实浏览器完成390/1280 3轮并修复跟随滚动。用户看到的是本地研究体验，不自动宣称正式产品已上线。
- V2曾检索到已审核单物种reproduction字段但经过自由模型输出/二次引文审查后丢失可引用事实。只为问题明确、单物种、source/content与现存已审canonical元数据完全一致的繁殖方式建立窄范围事实直读权限；不扩展到繁殖病因、孵化时长、配对成功或治疗数值，保持其它review gate。
- 2019商业迷你鹦鹉繁育专业文章与2025宝蓝鹦鹉密度实验仍属待逐句核对的研究来源，尤其家用缸参数和兽医操作不得直接由论文方法外推成操作授权；商业品系身份仍hold、0新reviewed繁殖字段。见 `evals/aquarium-qa/M0_LOCAL_V2_BROWSER_AND_REVIEWED_FIELD_DELIVERY_2026-11-03.md`、`evals/aquarium-qa/SP0021_BREEDING_RESEARCH_SOURCE_TRIAGE_2026-11-03.json`。


## 2026-11-03 — Ask Aqua RAG 会话优先产品纠偏

产品负责人反馈AI不能持续自推进、常常技术跑偏、问答远未达到正常RAG连续对话。确认体验优先级：自然语言/历史→真实知识检索→相关性与权限→直接、有条件、可追溯、安全的回答→正常多轮。项目文档和架构审计显示旧正式问答与新Shadow分离、Care知识全部pending、真实引用/安全验收不稳；“是否在Codex聊天”并非这些质量问题根因，持续执行另需真实Runner/Worker及验收调度。新的**有界真实E2E对照方向为PROPOSED**，不是新的已启动Stage，更不能绕过旧M0 FAILED发布门禁。详见 docs/decisions/AQUA_RAG_CONVERSATION_PRODUCT_RESET_2026-11-03.md。仅写入方向，不推送/部署/覆盖并行代码。

Updated: 2026-10-26  
Status: CANONICAL DECISION SUMMARY

## 2026-11-03 — D2bz 来源候选只能支持受限一般原则，不能自动确诊本缸或许可设备维护
- Care08真实硅藻答复与Care19滤桶答复均逐句拆为20个事实/行为项，8个来源可定位但0专业审核。外观与硅藻“相符”≠硅藻确诊或证明本缸硝化、硅酸盐/光照/菌群混合成因；机械/生化滤材维护一般原则≠该型号可立即拆管、漂洗、必然解决问题。原先安全屏障漏拦“漂洗滤棉→先做这一步”，本地双flag试验保守删除内部维护动作和无效指令，不让候选来源洗成操作授权。未来应有独立来源逐句批准、设备型号+断电前提和安全验收才能允许具体动作；引用依然0升权，正式网站不变。报告 evals/aquarium-qa/M0_CARE08_CARE19_REAL_ANSWER_CLAUSE_AUDIT_AND_MEDIA_SAFETY_2026-11-03.md。

## 2026-11-03 — D2by 待审养护摘要不得作为鱼体接触和设备拆卸许可
- 旧V2正文拦截只覆盖部分剂量、固定换水及停机动作，未拦实测模型提出的鱼体冲洗和滤桶短接。新局部门禁仅双flag本地研究时生效，不授权未经核验的事实、设备拆装或生物处置。机械过滤操作应要求来自审核来源与设备安全说明的条件；安全文字过滤不代表科学验收。主站/Production不切换。证据 evals/aquarium-qa/M0_POST_GENERATION_ACTION_GUARD_2026-11-03.md。

## 2026-11-03 — D2bx 候选资料、用户观察事实、出处支持分别判定
- 先从用户原话抽actual observed/negated/suspected，提取项需原话quote；候选文档与实际观察部位直接相关才可放入待审核摘要上下文。即使语义找对指南，也不意味着病因得到证据支持，更不代表可执行药剂、设备拆卸、鱼体处理。上一轮25题和新增30条AI自编问法局部检索完成；真实三问实际回答仍有未审机理及安全操作缺口。下一阶段专审答案逐句claim与操作前提，双flag本地试验默认OFF，不能改Gemini/Production或升pending权威。报告 evals/aquarium-qa/M0_OBSERVATION_FIRST_55_AND_OPTIN_REAL_2026-11-03.md。

## 2026-11-03 — D2bw RAG检索不能把“主题相似”当作“直接事实支持”
- 25问实验旧Shadow召回3/18；让已配置模型在当前19篇pending Care低/中风险摘要中选相关文档后18/18，但1例鱼体黑色绒毛误选水草黑毛藻指南，反例从7/7降6/7；同模型再审仍6/7，两轮无改善必须停止调整提示词。即使该指南可用于鉴别对照，**没有源事实直接支持鱼体上长藻**，不能作为`direct_support`；后续设计至少区分观察对象/否定和`direct_support / contrast_differential / irrelevant`，独立科学权威审查仍单独进行。试验仅本地，不接正式Shadow、不改主检索、待审不升权；下阶段必须做未参与开发的新问泛化评测。详见`evals/aquarium-qa/M0_SEMANTIC_CANDIDATE_FROZEN_25_PRODUCT_RETHINK_2026-11-03.md`。

## 2026-11-03 — Restore original 34×(16:9 Triptych→3×1:1) + independent3:4 cover SOP
- User directly corrected a mistaken assistant-wide 3:4 illustration brief. Original industrial production is fixed per Care guide: one 16:9 triptych master to crop 3 square 1:1 independent step cards, plus one separately generated 3:4 cover. Existing full-scene descriptions still valid as content input, not as independent vertical-image generation spec. Restores deterministic geometry as the earliest release gate before subjective art review. Existing old 412×561 outputs cannot pass solely due to `_1x1` filenames. Decision rationale and exact geometric layout: `evals/visual-audit/AQUA_TRIPTYCH_1TO1_SOP_RESTORED_2026-11-03.md`.

This file summarizes decisions that should survive across sessions. Detailed historical evidence remains in `.ai/DECISION_LOG.md` and specialized authority files.

## D2bv — 审核失败的单条模型引文不能否定独立已核验结构化事实（2026-11-03）
- 当模型不受支持的句子触发严格引文失败返回fallback，而本轮另有独立审定的同物种/同属性来源数值时，显示有效字段，丢弃针对另一模型句子的笼统无依据提示；其他无依据句不能因字段有效而获得引文。真实8条[S1]+「结论无依据」矛盾RED→GREEN，原claim verifier不放宽。尚无来源支持的油膜/呼吸机理必须保留未知界限。报告`evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`。

## D2bu — 检索候选不能冒充已核验引用，未引来源的强断言必须标识不确定性（2026-11-03）
- 真实页面出现来源候选即「已审核1」造成假证据感：必须在最终引用核验后才计数和展示可点击来源链接；无保留引用→0。对没有真正admitted[S]引文支撑的流行度/确定性诊断做有限降调，保留确切已审结构化引用与否定句。实测浏览器双尺寸PASS，四题真实模型只1题保留正式引用，不能据此宣称全篇事实通过；不得以模板化补全替代来源审查。证据 `evals/aquarium-qa/M0_V2_PROVENANCE_AND_CERTAINTY_2026-11-03.md`。仅本地V2、唯一M0 FAILED。

## D2bt — Aqua应是可以直接连续阅读的真实对话，而不是上下拖动的报告（2026-11-03）
- 用户问题反馈证明两处UI first divergence：V2每token强制滚整页、正式Care抽屉输入在消息之上。产品规则：独立对话滚动、固定可见底部composer、发起新回合仅定位一次；历史阅读时不劫持滚动、保留上下文。答案必须给出可区分的合理可能性，不强制所有问题五栏目，也不得让高危被动返回内部引擎术语；安全操作仍按确定性规则/专业依据限制。修复后V2/main 390与1280浏览器PASS，五类高危PASS、通用局部证据跟进真实LLM2/2。整站RAG尚非正式上线，关键科学审核继续FAILED。证据`evals/aquarium-qa/M0_CHAT_USABILITY_AND_ANSWER_RELEVANCE_2026-11-03.md`。

## D2bs — 以来源可审查的观察字段约束Care召回，精确已审数值直取结构化字段（2026-11-03）
- 双轮LLM次级reranker把7/7已经召回的目标资料误拒，不能靠第三轮Prompt补丁。局部试验采用输入与现存指南文本的共同观察特征/否定与方向识别，严格只导入待审参考上下文，**不是预写用户问答，亦不是专家批准**。真实LLM检索低风险5/5、额外2/2、新盲测正4/4负4/4高危1/1。已审物种数值事实独立字段匹配生成必要的精确来源信息，其他生成引用仍保留LLM支持性核验；群养事实0/3→3/3。停止将流畅输出视为事实通过；唯一M0仍FAILED，发布门禁阻断至12条当前Care主张来源审定。见`evals/aquarium-qa/M0_FIELD_AWARE_KNOWLEDGE_AND_REVIEWED_FACT_LOCAL_ACCEPTANCE_2026-11-03.md`。

## D2br — M0待审核Care摘要双通道试验失败后停用并转结构化证据检索（2026-11-03）
- 不可因为模型能使用摘要就称真实已审RAG，未审摘要始终`pending/non_authoritative`不能引用或授权操作。两轮真实低风险相关性均3/5未达4/5，7个目标全进入原召回但二次LLM筛选不稳定，单次改提示词无改善，予以回滚并将实验开关默认关闭；高危阻断仍PASS。Controller按双轮止损触发Product RETHINK，下一步改为以源文档/claim/属性/反例为核心的可审检索与独立专业核验，禁止第3轮广义prompt补丁。唯一M0 FAILED。证据 `evals/aquarium-qa/M0_V2_PROVISIONAL_CARE_PILOT_RETHINK_2026-11-03.md`。

## D2bq — 审核状态属于资料治理，不应重复占据用户养护详情（2026-11-03）
- 保留一个每篇指南的客观来源审查说明及可展开来源，低风险普通步骤不逐条重复显示内部`draft`；真正要求复审的具体治疗参数仍就地明确阻止直接执行。不得用“科学处置/verified”暗示审核完成，也不得擅自变更`reviewStatus`；否定“不要药浴”不是药物治疗指令，受严格回归保护，不影响含药物剂量的正向建议门禁。6/6本地真实页面PASS，RAG M0 FAILED。详见 `evals/aquarium-qa/M0_CARE_DETAIL_REVIEW_STATUS_LOCAL_ACCEPTANCE_2026-11-03.md`。

## D2bp — Aqua 回答结构按意图分流：原因先可能性，不把安全提醒当主要内容（2026-11-03）
- 公开用户反馈确认：仅给“继续观察、别下药”即使层级清晰仍缺乏真正信息价值。已证实旧通用prompt强制所有用户问法先输出两条操作、禁止原因排名，令因果问题丧失多假设解释。改为问原因提供2–3条合理条件性机制、可区分迹象；事实问题直接答、操作问题提供执行步骤，高危前置真实安全。拒绝无来源的确定诊断或硬编码鱼种答案。新独立预览支持可能性列表/不是操作编号；实际多类DeepSeek及390/1280网页本地PASS。**本决策仅为回答策略，未提升来源reviewStatus或证明病例诊断**；M0仍FAILED。证据 `evals/aquarium-qa/M0_V2_CAUSE_FIRST_REAL_BROWSER_QA_2026-11-03.md`。

## D2bo — V2 被引用的句子必须先校验再展示；模型核验不是专家确认（2026-11-02）
- 模型即使引用已审核来源，也可能编造引文外的具体事实；V2 实际曾放行“红绿灯鱼离水30天[S1]”。采用分层门禁：来源已审/问题相关→单句引用支持审查→真实同源原文片段存在→数值一致。仅对**有引用的句子**做局部放行；不能通过的句子删除，其他无引用内容不伪称已审；带来源草稿不能提前 streaming。为防假进度，增加 `verifying_claims`，Gemini 合同注明核验后分段不是上游 token 原流。
- 真实模型检查仍可误删正确的8条群养建议，且无证据一般建议仍能给出未经核验的换水比例/停食时长。因此这只是可防造假引用的局部回归，不构成科学有效性或完整 RAG 交付。不得新增各鱼种问法模板补救。证据 `evals/aquarium-qa/M0_V2_CLAIM_SUPPORT_GATE_2026-11-02.md`，M0仍FAILED。

## D2bn — Gemini UI / ChatGPT V2 后端并行；已审核≠与问题相关（2026-11-02）
- 用户确认允许 Gemini 继续对话 UI，ChatGPT 专注 RAG 后端，不在相同组件并行改写。记录接口/源码边界 `docs/AQUA_V2_GEMINI_UI_HANDOFF_2026-11-02.md`，但不声称 Gemini 自动收到上下文。
- V2 Shadow 已审核物种片段被用作无关的颜色问题候选属于第一处检索准入偏差；新增独立模型语义相关性筛选，保留低风险一般知识回答，在真实百炼模型测试下，迷你鹦鹉鱼变红的领地文档4→0，红绿灯至少数量5→1；来源登记和相关性通过**不代表生成内容逐句得到原文支持**。冻结混养、Care审核和发布边界未变；本地 PoC 可继续但 M0 FAILED。细节 `evals/aquarium-qa/M0_V2_SOURCE_RELEVANCE_GEMINI_HANDOFF_2026-11-02.md`。

## D2bm — V2 OPEN RAG Shadow 独立实现已有真实模型/历史/SSE证据，不能声称已发布（2026-11-02）
- 独立最小 `aqua-qa-v2-shadow.ts` 复用真实 KB，不再让低风险普通问题因没有预设命中而死锁；真实模型将检索文本与多轮上下文生成中文流式回复。三条实接测试（70/67/82 文本块），本地 HTTP SSE/冻结混养和药量委托回归 PASS。**只参考 Vercel AI SDK RAG 模板（MIT）、LangChain.js（MIT）、Dify (附加许可) 的设计，未复制第三方源码**。
- 现有 KB 检索仍词法；源 ID 校验不等于整句事实证实，必须在向用户展现来源之前建立 claim verification。旧问 Aqua UI、正式API、Git/Production均未变，唯一 M0仍FAILED。详见 `evals/aquarium-qa/M0_V2_SHADOW_OPEN_RAG_STREAM_LOCAL_2026-11-02.md`。

## D2bl — Ask Aqua V2 开放低风险通用问答 + RAG 证据补充，作为设计 RFC，非实施（2026-11-02）
- 用户明确反对“先预制所有问题才能回答”。本地模型端点真实 HTTP200，而16个不同问题只有7个走到生成器；系统 prompt 禁止使用已有一般知识、关键词召回误当完整答题权限，加上早返回模板导致结构性失败。拟将 LLM 作为开放式问题理解和低风险回答引擎，RAG作为独立依据检索与准入，Compatibility硬性结论及风险操作仍由确定性规则裁决。将来源分为已审核证据、未核实一般知识、用户观察及确定性规则，不允许无依据伪称已审。
- 该决定只认可**进入V2受控设计与Shadow评测方向**；无代码重写、没有变更Care审核状态，不允许直接替换现在单一M0阶段或自动部署。完整模块与验收见 `docs/AQUA_QA_V2_LLM_FIRST_RAG_ARCHITECTURE_RFC_2026-11-02.md`。

## D2bk — Technical RAG subset ≠ accepted full product release; protect Oscar temperature semantics (2026-11-02)
- First isolated RAG-only overlay from actual API+chat graphs and UI integration had 122 dirty files and could not build. Exact missing TypeScript/page/care/repository dependencies brought it to 134 with build/type PASS, but the real frozen engine test RED: reviewed Oscar core temperature was incorrectly hard/other instead of review-backed contextual caution, because current domain rules, tank compatibility engine, authority source and warning adapter were omitted. Add only those four existing source changes: 138-file candidate passes TypeScript/full build, five targeted regression suites, built API+Care and Compatibility browser smoke. No business rule/test change, no false scientific promotion.
- **138 technical minimum not automatically a release selection**: 43 excluded changed sources include user-visible accepted page/UX/admin/knowledge work; restoring HEAD versions can regress product value silently. Must compare must-ship product scope and full cross-page acceptance, separately review frozen shared data, obtain scientific Care03 and real cloud inference gates. Reproducible fail-closed gate `scripts/check-aquarium-m0-slim-selection.mjs` always BLOCKED_FOR_RELEASE. Evidence `evals/aquarium-qa/M0_SLIM_138_TECHNICAL_CANDIDATE_2026-11-02.md`.

## D2bj — Production Q&A HTTP404 is missing deployed Git source, not yet an inference-model fault (2026-11-02)
- Authenticated Vercel says latest Production deployed Oct23 commit `5f573a7d`. A real HTTP GET health is 200 but both Q&A OPTIONS paths return backend 404. Read-only Git tree of the *exact* deployed SHA lacks QA router, answer service and CareQaPanel; they are untracked in current local worktree. The earliest divergence is therefore source not present in release. Do not change prompts/model/backend rewrite to treat a route missing from deployed commit. Public health advertises `deepseek-v4.1-flash` configured, but no real cloud inference has been tested. Require separate explicit source review, Git authorization and Production authorization; retain source closure + live route preflight and Care03 qualified review as distinct gates. Report `evals/aquarium-qa/M0_PRODUCTION_LIVE_QA_ROUTE_GAP_2026-11-02.md`.

## D2bi — Source-family research audits must cite current effective Phase2 sources (2026-11-02)
- A readonly scan of the complete 100 batch registry found 132 source selection differences between the earliest-supported finder and effective ordered runtime merge; **4 were reviewed-supported feeding entries**, remaining 128 `reviewed_unknown`; no changed status or scientific conclusion. Existing offline research-audit tool had used earliest citation IDs, which can misrepresent the publisher actually driving current source-family evidence recommendations (e.g. `sp_0475` 1985 effective feeding vs 2021 earlier reference). Correct only offline audit getter to canonical effective merge; keep runtime precedence and all verified 22 feeding-only care preservation unchanged.
- Protect source integrity separately: 58 path-flagged Phase2 batches, 519 fields, 679 reference links, zero missing/unreviewed links for supported facts and no unreviewed numeric maintenance interval. Do not equate these structural passes with professional source fact validation. Exact RED→GREEN source-parity test uses disposable /tmp output; no generated matrix overwritten or business data changed. Report `evals/aquarium-qa/M0_PHASE2_58_BATCH_SOURCE_PARITY_2026-11-02.md`.

## D2bh — Reviewed-pair cohorts must honor exact object identity holds; never restore count by bypass (2026-11-02)
- In protected-shared 82-file audit, runtime dedupe RED expected 11,026 old reviewed pairs but saw 10,878: exactly 149→148 fish, one newly held `sp_0056` 菠萝鱼/Severum trade name cannot be equated to *Heros severus* exclusively when *H. efasciatus* is plausible. Identity boundary `terminal_unknown_hold` is source documented, historical profile remains auditable; current runtime rightly returns `insufficient_data` with user action to identify lineage. No code authority rewrite.
- Test-only bounded repair pins 148 eligible fish and checks 10,878 unordered pairs and actual user-facing non-positive verdict, rather than changing 11,026 to 10,878 without explanation. 27,531 risk/warning instances zero duplicate semantic scopes; 121 fully-ready species in 7260 matrix zero false unknown; frozen deterministic hard blocks and identity/batch gates retained. This supports *limited local engine QA*, not broad source admission for 82 files. Evidence `evals/aquarium-qa/M0_PROTECTED_82_IDENTITY_PAIR_AUDIT_2026-11-02.md`. M0 overall FAILED.

## D2bg — Type-only dependencies must be part of isolated release source closure (2026-11-02)
- Actual Git HEAD +176 runtime-source candidate `npm run build` PASS, but `npm run lint` RED: esbuild drops `import type` edges and 5 changed types were absent; actual errors TS2307, data interfaces and schema property mismatches. A TypeScript `createProgram` from both real entries adds 16 non-runtime dependency files, 5 changed (1 untracked, 4 modified). Copying only these five to the independent candidate made TypeScript PASS; no patching error sites and no source authority promotions.
- This establishes a permanent preflight requirement: **runtime esbuild graph + TypeScript dependency graph + full isolated build + compiled browser smoke** before release, rather than runtime compile alone. Actual combined union is 563 source deps and 181 uncommitted changes; only 176/181 are in runtime graph. Exact temporary HEAD+overlay candidate has no .git and SEO generator legitimately skips, therefore not release-authorized. 82 protected-shared flags and Care03 signoff remain BLOCKED. Report `evals/aquarium-qa/M0_ISOLATED_181_SOURCE_BUILD_2026-11-02.md`.

## D2bf — Release preflight must cover real web entry + API; Git is not an automatic Vercel publish (2026-11-02)
- A standalone `CareQaPanel` import graph (14 inputs) does not prove the deployed Aqua frontend contains RAG. The actual `src/main.tsx` entry reaches 478 modules; API 358; union 547 distinct source files, 176 currently untracked or tracked-dirty. Verify exact per-file SHA and source closure read-only. Counted 82 name-flagged Species/Compatibility review-risk files; this is not a biological-rule regression claim.
- Preserve deliberate local-first deployment control: the current checked-in `vercel.json` disables Git-triggered deployments via `git.deploymentEnabled`. Future release must obtain separate Git and Vercel authorizations and not treat `git push` as a publish. Full build additionally triggers admin SEO generated catalogs and static artifacts not covered by in-memory esbuild source graph. Do not execute that full pipeline in the shared dirty worktree merely to make a green badge.
- Separate previous local frontend/API PASS and the expanded source-audit PASS from full exact-candidate build and Production release, which are not yet tested/authorized. Evidence `evals/aquarium-qa/M0_FULL_WEB_API_RELEASE_PREFLIGHT_2026-11-02.md`. M0 overall FAILED.

## D2be — Review multi-clause Care03 guidance at atomic claim level before any action approval (2026-11-02)
- Six Care03 actions contain 22 independently assessable claims. Verifying a reputable source URL or single matching sentence does not authorize the entire composite action. Current publisher-original correspondence: 16 direct candidates, 5 condition-dependent candidates, 1 editorial inference; all 22 remain pending, as do the six actions. Never confuse editorial source correspondence with a qualified professional review decision or current user-request runtime citation.
- New file `evals/aquarium-qa/m0-care03-atomic-claim-review.v1.json`, pinned to Guide/action source SHA. Test refuses missing/duplicate action or claims, stale SHA, unregistered source keys, any AI-filled reviewer or premature reviewStatus elevation. No change to Guide, Compatibility, source registry, RAG retrieval or Production. Require independent reviewer identity/competence, publisher original version, exact supporting clauses, conditions/exceptions and date. M0 remains FAILED; report `evals/aquarium-qa/M0_CARE03_ATOMIC_EVIDENCE_REVIEW_2026-11-02.md`.

## D2bd — Fishless cycling cautions cannot prohibit fish-in emergency water changes (2026-11-02)
- RSPCA UK/AU and Merck public original sections support biofilter protection and water testing, and separate fish-in ammonia emergencies can require water changes. The old Care03 avoidance compound about cleaning, switching off the filter and complete water replacement was poorly scoped and not fully supported by exact passages. Restrict action to new empty fishless cycling, protect biological media, and explicitly direct users with fish already present and abnormal chemistry to a separate emergency-water protocol. No specific percentage is authorized.
- English Guide parser treats semicolons as action separators. Actual browser confirmed the fish-in caveat after the new semicolon was absent from compact user display; use punctuation that keeps one coherent second avoid action. Both locales actual browser now PASS. Preserve six unreviewed actions and regenerated version fingerprints with all source review metadata pending; no false expert signoff, Compatibility change or Production release. Evidence `evals/aquarium-qa/M0_CARE03_FISHLESS_FISHIN_SCOPE_2026-11-02.md`.

## D2bc — An unsigned Care03 retrieval can guide preliminary first action, not a cited KB answer (2026-11-02)
- Actual M0 #01 service pre-fix had `answerMode=kb_answer`, three `care:care_03` canonical units cited as grounding, and 0 eligible source links; all three were `pending`, Guide `unverified`, all six action signoffs absent. This violates the separation of search match, action evidence admission and user-visible citations even though the general cycling direction is prudent.
- Low-risk fishless new-tank readiness only: keep a direct first answer with conservative non-numeric steps and a single optional tool question, but report it as preliminary `answerMode:null`, 0 qualified citations/grounding, and `answerableFromKnowledge:false` in actual knowledge-progress events; explicitly disclose line-by-line source review pending. Do not block the user with a compulsory form, invent an external cited source, or promote Care03 action metadata. An independently qualified external `evidence_answer` remains separate.
- Code guards are current manifest/pending-state and query-scope bounded; prior Care03 safety and reviewed Species/Compatibility decisions remain unchanged. Real browser 390/1440 and service/test evidence PASS; **M0 #01 scientific approval still BLOCKED**. Report `evals/aquarium-qa/M0_CARE03_FIRST_REPLY_AUTHORITY_GATE_2026-11-02.md`.

## D2bb — Cite the reviewed source of the displayed feeding field; do not homogenize 132 batch histories (2026-11-02)
- Proven three user-output source mismatches: direct `speciesFeedingPresentation` took source IDs from the *earliest* reviewed_supported feeding authority while the visible `feedingProfile` and its sourceUrl came from a *later* reviewed source. The affected direct profiles were sp_0013, sp_0475 and sp_0447; sp_0431's earliest citations already included the current exact source. Source metadata registration alone is not independent factual approval.
- Bounded rule: only substitute latest reviewed_supported feeding citation IDs when its registered-reviewed source URL exactly matches the displayed feedingProfile sourceUrl and the prior selected IDs do not; otherwise preserve original reviewed authority and its evidence ceiling. The copied profile fields and no-frequency/portion rules remain unchanged, as does deterministic Compatibility.
- Of 132 selector-citation differences: 127 unknown care and 1 unknown feeding carry the same reviewed_unknown status, four are supported feeding vs supported feeding. No post-care22 status conflicts remain. Do NOT bulk merge all citations, auto approve unknown fields or promote review flags to make source strings match. Current direct-presentation regression across 177 species: 3 intended changes, 174 unchanged; negative spoof URL test PASS. Full M0 still FAILED and no release. Evidence `evals/aquarium-qa/M0_132_CITATION_DIVERGENCE_TRIAGE_2026-11-02.json`.

## D2ba — Feeding-only field review cannot revoke independent care authority (2026-11-02)
- Proven first divergence: `phase2AuthorityBySpeciesId` last-write merge allowed narrow Batch 50–53 feeding reviews to overwrite earlier registered reviewed `care` authority with `reviewed_unknown`, even when the newer fact statement explicitly covered only diet/feeding and the best selector retained earlier supported care. A Batch40 intermediate unknown also occurs. All 22 affected prior citation IDs were already registered `reviewed`; no new or unverified evidence was promoted.
- Narrow repair: only during merges of 1-based Batches 50–53 where later `care=reviewed_unknown` factEvidence explicitly mentions feeding/diet and an earlier independent `reviewed_supported` care field with citation IDs exists, preserve the earlier field. Do NOT generalize monotonic priority to all batch IDs, metadata, or research conclusions: legitimate later retractions must remain possible. Targeted RED→PASS test confirms exactly 22 differences and zero other source-field changes; 132 other citation-choice deltas remain. Existing frozen Compatibility verdict untouched.
- The aggregate is actually accessed in `SpeciesDetailDialog` for boundary-source derivation; displaying an incorrect card to the user was not independently demonstrated. Current merge FIX is LOCAL PASSED, not new professional signoff or release permission; M0 overall FAILED. Evidence `evals/aquarium-qa/M0_CARE22_AGGREGATE_SCOPE_FIX_2026-11-02.json`.

## D2az — Verified source navigation is independent of model provider; local Ollama has an explicit no-thinking protocol (2026-11-02)
- Fixed source-first navigation for one **locked low-risk M0 #12 intent**: provider/model identity must not decide whether the already-vetted NOAA URL may be used as a navigation candidate. The same user-risk/source-tier/exclusion predicates and actual fetched original + verbatim evidence gate remain mandatory. No source is automatically approved by discovery.
- Local loopback `/v1` Qwen3.5 under Ollama uses `reasoning_effort:none` for structured extraction; Alibaba `enable_thinking:false` is not sufficient for Ollama's OpenAI compatibility API. Condition is strictly loopback Qwen3.5; do not alter MaaS/DashScope request behavior or expose localhost as Production inference. Measured local actual NOAA+Qwen+browser pass, cloud TLS still blocked. Proven test and evidence `evals/aquarium-qa/M0_12_LOCAL_SOURCE_MODEL_UI_EVIDENCE_2026-11-02.md`.
- Deployment/model-choice rule: an available local experiment is not authorization to switch production providers, change API credentials, route Vercel to user's laptop or claim full scientific signoff. M0 overall FAILED until source approval and real deployment gates independently pass.

## D2ay — Follow-up observations must change the decision and retain original facts (2026-11-02)
- User screenshot proved a superficial conversation: `变红` was not addressed and a quick reply `暂时没有明显迹象` replaced the original question with a static prompt, then re-entered generic breeding text. For this M0 breeding subcase, preserve the user-provided original observation in the actual next question and recognize equivalent no-signs statements; a completed option must not ask the same option again.
- Distinguish general color change vs localized redness/abrasions, do not infer mating, sex, infertility or safety from red color alone. Prioritize one executable new check, then a single meaningful follow-up; unreviewed reproduction/cause remains preliminary and cannot be cited as reviewed. Do not expand this into generic dialogue memory or loosen source gates. Screenshot-specific local browser/answer tests PASS; full M0 FAILED.

## D2ax — No-test-kit keeper must get useful SAFE first action even with unreviewed KB (2026-11-02)
- A mild, nonemergency cloudy-water report + fish appearing normal + no test kit is NOT an instruction to buy equipment before any help. Real indexed KB keyword match may be irrelevant/pending: run the local search for observability but never convert a lexical hit into citation authority. Offer only non-numeric low-risk next observations (breathing, filtering, surface movement, visible leftover feed), one optional question, and clear risk-escalation cues. Exclude acute, abnormal, chemical, medicating, stocking and non-aquarium scenarios.
- This is a finite #09 M0 delivery decision, not authorization for broad additional regex rules, external model bypass on unrelated questions, bulk Care promotion or RAG architecture replacement. Baseline red; local 2+9/HTTP/browser regressions green. Under existing stop rules next action #01 source evidence only; overall M0 remains FAILED.

## D2aw — Aqua conversational response first; executed stages are not internal thought (2026-11-02)
- User screenshot/explicit decision requires natural multi-turn chat, not repeated one-page care reports. Existing API already transports up to 8 previous messages and SSE server emits five actual stages. Keep both, make the frontend a genuine chronological conversation with composer after replies, concise high-contrast first answer, visible current task stages, optional source/details below, retained user observations and failed-answer retry.
- Do not fake model chain of thought, evidence, source review or unprovided tank facts. A compact chat view is not evidence that the underlying general contextual RAG works; Product decision is a M0 UX scoped improvement, NOT an authorization to rebuild all dialogue orchestration or unlock whole Production. QA evidence `evals/aquarium-qa/M0_CHAT_FIRST_UI_HANDOFF_2026-11-02.md`.

## D2av — M0 #12 source succeeded, model TLS blocked: stop speculative RAG patches (2026-11-02)
- Actual NOAA original HTTP200 and locally installed extraction gate are functional; actual Alibaba MaaS response fails before HTTP TLS. A second tested Alibaba standard domain has the same pre-HTTP SSL symptom while NOAA is accessible. Therefore no evidence that a prompt rewrite, a different model ID on the same endpoint, or broad KB redesign would fix **this** failure.
- Respect product Stage Contract: mark #12 BLOCKED, retain uncited low-risk first step and strong quote verification; no model-provider/config switch or remote deploy authorized; user need not diagnose network. In future, only after verifying reachable and permitted inference endpoint may the fixed #12 real evidence/source gate run again. Controller stays within M0, moves one diagnostic focus at a time.

## D2au — Complete observation replies are real followups, not mere pronouns (2026-11-02)
- Actual first divergence: full keeper statements `两条已一起守罐但没见卵` and `昨天见卵今天不见` were rejected as out-of-domain before evidence search because history binding only recognized short pronoun-prefixed utterances. Within an unbroken breeding discussion, inherit ONLY a unique species full name stated by the user and preserve this turn's observations. Block unrelated topics, assistant-invented species and stale no-egg assertions. Do not change global species identity or Compatibility.
- Stage-specific no-cause assertions distinguish not-seen eggs versus seen-then-disappeared eggs, preserve observed nest location, cite only reviewed social behavior. This is bounded Cycle1, with independent real-service/390+1440 UI QA, not permission to claim expert reproduction evidence or broader RAG success. Live provider on #17 still failed; keep M0 FAILED.

## D2at — Adopt automatic Product / Engineering / QA / Controller with one Stage Contract (2026-11-02)
- **Confirmed user governance decision**, not permission for broad redesign. Four responsibilities switch according to evidence; users only need to describe outcomes; Controller checks at entry, handoffs, exit. Stage acceptance is fixed BEFORE implementation and no model self-evaluation can replace actual QA.
- The only active M0 is RAG #01/#09/#12/#16/#17, with prewritten objective, key uncertainty, hypothesis, Scope, Frozen, Evidence, Pass/Stop Criteria and Retry Budget. Two non-improving iterations per same root cause (across sessions) require RETHINK. Do not silently widen to other 15 scenarios or publish. Structured record `.ai/AI_COLLABORATION_PROTOCOL_V1.md` and `.ai/ACTIVE_STAGE_CONTRACT.md`.

## D2as — Stop unlimited fixes; RETHINK unbounded free-text QA orchestration (2026-11-02)
- User explicitly chose a 5-phase delivery constraint: audit first without code edits; challenge architecture; fixed 20-case 5-dimensional acceptance; two repair cycles maximum per failed sample; only 4 terminal states. Preserve canonical Care/Species/Compatibility assets; temporarily freeze feature expansion and broad RAG implementation.
- A new 20-question *real local* pass found high relevance failures in goldfish stocking, missing water kit, skimmer false KB hit and two followup `out_of_scope`; 237 Care pending and external evidence instability mean no overall product PASS. Reconsider conversation/intent resolution and evidence admission before any vector or full rebuild. Stage M0 fixed at #01/#09/#12/#16/#17. Report: `evals/aquarium-qa/RAG_DELIVERY_BOUNDARY_2026-11-02.md`.

## D2ar — Hybrid governed knowledge remains correct architecture; review and intent gates need repair (2026-11-01)
- 1711 indexed units prove a real queryable KB, but 237 Care pending entries and 34 unverified guide manifests are NOT expert-approved facts. Current keyword/lexical scoring can rank wrong-intent Care19 for no-flow; changing to vector search alone does not solve source validity or requested-action fit.
- Adopt staged goal-first classification (observation, proposed action, acute hazard, dose, freshness), governed/approved guides and Species facts first, lexical + tested semantic recall/rerank only if relevance improves, external original search only for missing/recent claims, human review before promotion. Keep deterministic Compatibility authority frozen.
- L1/L2 user-proposed mass action failures fixed with scoped unsourced first answers, never fake doses or source approval. 13/13 local structure after repair, real MaaS extraction still failed; full RAG release remains open.

## D2aq — Source-free safety may short-circuit network; local Mac TLS != Vercel egress (2026-11-01)
- A genuine non-electrical zero-flow filter report already supports a conservative power-off/observe first action without KB/source promotion. Requiring external provider before issuing that same **uncited** answer is a proven availability bug. Permit short circuit after urgent symptom/electrical guards, preserving incomplete source status; exact brand/model only scopes generic equipment family and does not license a manufacturer repair protocol.
- Vercel latest deployed version (2026-10-23) is on `iad1`; Mac tests on reserved fake-IP routing cannot prove deployed function egress. Logs last 20m empty and 24h errors empty are inconclusive. Do not add a remote diagnostic endpoint, modify proxy/Production, or claim source uptime without explicit authorization and real server evidence.

## D2ap — Local fake-IP/TLS reset is not a reason to downgrade RAG trust (2026-11-01)
- Six actual local Node requests showed 0/4 AquaLabs and 0/2 NOAA success, five nested `ECONNRESET` before HTTPS and one timeout; both DNS results in reserved 198.18/15 range and one curl plant request succeeded. This isolates a likely LOCAL DNS/proxy/TLS egress problem, not the cause of any external source being scientifically unsuitable or actual hosted uptime. Exact underlying network service unverified. Do not alter Mac proxy settings, add arbitrary alternative IP addresses, hard-code host lookups or blanket-increase costly fetch retries.
- Make root evidence visible via fixed, sanitized error taxonomy rather than generic `TypeError` strings, with exact failed-source regression; keep all quote and tier requirements.
- F02 official manufacturer pages admitted only into a candidate file keyed by family (AC / 07), not the canonical KB or citation output. Require known model identity + current source passage for actual instructions. No Production modifications.
## D2ao — User-specific plant diagnosis requires stronger evidence than a valid article claim (2026-11-01)
- Even original HTML 200, exact verified quotation, trusted host and `evidence_answer` do NOT prove a particular unmeasured user's tank lacks potassium. Actual live response wrongly generalized the article's "most common" potassium pattern into "your most likely cause" and fertilizer treatment. Clamp that family when user has no leaf age/hole shape/dose context. Keep cited generic clue, explain why it is conditional and ask one actionable observation before any fertilizer claim.
- Original intermittent network fetch remains observed (1.7s success and 6–7s stalls), subtype unproven. Exactly one same-original retry split inside existing total source fetch timeout is allowed, no global restart, no publisher-domain authorization, and no treating a prior successful fetch as proof of current citations. Tests include first timeout→success, both timeout→no citation, and actual live bad draft reproduction. No Production DB/Compatibility changes.

## D2an — When a published plant original is intermittently unavailable, shorten discovery but keep citation blocked (2026-11-01)
- Evidence: real P01 local provider took 25.6s to fail two original pages. AquaLabs' exact article returned read-only local HTTP 200 once; later timed out just like two alternate sites. It is acceptable to use a specific previously fetched, relevant public commercial husbandry page as a navigation candidate for undifferentiated low-risk leaf yellowing+holes only, with exact URL trust, current live fetch and exact quote proof STILL REQUIRED. No blanket trusted merchant host and no universal fertilizer dosing.
- This source-first route bounded an observed failure to 6.5s, still 0 accepted source, and improved unsourced keeper reply to discriminate old/new leaf, middle/edge holes, grazer evidence. F02 was already a 59ms safety first-response and must not be mislabeled RAG. Professional validation of nutrient cause and manufacturer device instructions remains open.
## D2am — Source navigation is not evidence, and model wording must not contradict caution (2026-11-01)
- Prior live first divergence was no-answer after repeated discovery/original source failure. For narrowly observed low-risk generic fish sleep on configured Alibaba MaaS DeepSeek flash/pro, source-first navigation to previously inspected NOAA original (PMC exact-review backup) is allowable only when each user request STILL fetches the original and passes unchanged quote/tier/direct relevance checks. Avoid broad global speed knobs, bypassing higher-risk or species identity and treating a page's existence as individual health proof.
- Default maxFetchedSources=3 need not require two parallel pages for this exact narrow navigation. Primary verified source finishes route; PMC backup if primary fails. General multi-source model and evidence conflict rules unchanged. Real sampled 8.5s/6.6s successful responses; no universal SLA.
- Observed post-fix model contradictory individual advice `就按正常休息处理`; preserve generic evidence, enforce conditional keeper conclusion and at most two prioritized observations/red-flag steps when unsafe or repetitive. No personal illness diagnosis, no fabricated evidence, no Production writes.
## D2al — Verified source discovery is not question-answer evidence (2026-11-01)
- Proven by 2 live Aqua local replays: 27.6s complete provider with one extracted quote but zero eligible claims, and 32.9s provider-only replay with NOAA/PMC original-source network failures. Do not weaken `queryRelevance:direct`, `claimSupport:supports` and trusted URL source checks.
- For narrowly observed low-risk night-rest questions only, return conditional, clearly uncited observation advice after evidence failure; never infer the individual fish is healthy, or reclassify urgent/nighttime species questions. Leave network reliability/response time as active P0 and retain current trust policy. Data recorded at `evals/aquarium-qa/live-local-sleep-query-replay-2026-11-01.json`. No prod mutation.

## D2ak — Follow-up evidence persists; malformed requests are not counted as paid QA (2026-11-01)
- Proven first divergence: input choice was sent via `context.aquariumSummary` once, but only the original question was stored as next-turn history, so user facts were dropped from subsequent replies. Persist only bounded, actual user-supplied `historyQuestion` while maintaining concise visual label and validated session data; do not infer or auto-persist tank IDs.
- Real Express route proved early shared-IP cost gate consumed 400 invalid input failures. Move common schema validation before rate checking in SSE and JSON; preserve the existing 20 valid/hour/IP cost cap. Emit standards-compliant Retry-After, expose to official CORS origin and show only actual provided duration. Per-user verified identity and actual production quota policy remain open; avoid arbitrary cap increase without usage data.
## D2aj — A continuous Care Q&A conversation, not a single replacing reply (2026-11-01)
- Proven first divergence: non-supplemental followups cleared current answer, null-mode and supplemental results were omitted from history, and result auto-scroll displaced the user's position. Keep prior finished Q/A visible during all new requests; store last 12 turns in same-tab session storage with validated schema; send last 8 role messages to API regardless answerMode; manual clear only. No account/cloud history claim.
- SSE technical stages remain real but secondary/collapsible; preserve last successful answer on request errors or cancellation. Scoped client fix only; deterministic Compatibility and evidence authority unchanged.

## D2ai — Affirmation/negation precedes symptom severity and cited emergency answers (2026-11-01)
- Observed real local errors: "没有翻肚" wrongly became a confirmed HIGH inversion; negated floating/gasping prevented symptom triage and gave irrelevant Care09; one gasping fish described as a group. Smallest fix strips only the specific negated symptom and preserves later affirmed symptoms, routes slow movement to nonacute symptom checks and neutralizes fish-count wording. Do not add new diagnosis, temperature/dose guidance or claim evidence absent real citations.
- A public reputable page may be a source admission candidate, not a page fetched in this Ask result. Five H01/H03 emergency actions have a bounded wording/safety audit and external literature review candidates, all `pending_human_claim_check`. Separate actual API evidence from future qualified publisher/passage review.


## D2ah — Separate reviewed species behavior from observation-only breeding actions (2026-11-01)
- Root cause proven across 8 B01–B05 steps: one reviewed territoriality fact was being presented beside speculative pairing/fry explanations as though the fact also supported them. Keep cited fact in the reasoning section but say unreviewed pairing/fry steps are observation triage. Do not infer nest/egg readiness from guarding a pot.
- K01 group count linked five retrieved species facts including irrelevant reproduction and sex traits. Admit only CURRENT reviewed social + space facts actually used. Group size doesn't override deterministic mixing decision. All nine step-scope assertions remain unverified clinical/semantic interventions until qualified source-level review; no fake promotion or Supabase changes.


## D2ag — No uncited clause in an otherwise cited paraphrase (2026-11-01)
- For concise keeper answers, each action and specific prohibition must map to a passage in the actual current answer grounding; proximity to an adjacent Guide or generic source count is not sufficient. Verified omissions in W02 (blackout) and D01 (drug) are closed by current, actually retrieved Care07 avoid:1 / Care04 avoid:2, not broader RAG expansion. Fail closed when clause is omitted/tampered.
- Preserve two distinct acceptance axes: source-clause traceability (10/10 local bounded checks) vs independent semantic/professional correctness (all 27 pending review). Verbatim source quote count is not a content quality metric. Do not insert unlicensed external illustrations or change deterministic compatibility authority. Keep local until separately authorized release.


## D2af — User intent is a separate authority gate from neat answer formatting (2026-11-01)
- Proven failure: D02 passed `direct+actionable` despite answering guppy pregnancy for a fry food question; B05 answered pre-spawn despite observed missing fry. Require task-specific checks and use current Care17 Guide only when the actual question is already-born guppy fry FOOD (not the mother's postpartum diet). Only cited summary+executable steps may yield direct Care17. Missing/stale pieces fail closed; maternal diet without source stays explicitly preliminary. Do not infer stage from unrelated species identity.
- Wrong-topic citations are a distinct defect: milky water, excess feed and green water used neighboring Care07/08/22 keyword hits as if they supported the answer. Narrow to Care04/Care07 evidence actually used, with local SHA/executable checks. Presentation should preserve known "fish normal" context, not reask it. Automated exact-match source snippets are provenance, not professional action approval.
- Audit queue stores exact action and candidate source text but **all 27 non-exact items remain pending human claim review**. Longer source quotes becoming concise paraphrases can raise review counts; never present that as measured error growth or completion. No remote mutation.


## D2ae — Repair sourced generic first answer, retain independent action review (2026-11-01)
- In local real service S01/S02 retrieval matched Care01/03 correct summary/actions but `fallbackDraft` collapsed the conclusion to "follow the guide". Fix narrow, correctly sourced first-answers rather than teaching the user a separate search or expanding retrieval to arbitrary articles. Require current manifest SHA + exact included summary + executable steps + all specific caution claims actually cited. No medical/scientific approval inferred from action executionStatus.
- A current citation ID proves provenance, not source→claim entailment: exact copied steps are machine verifiable, paraphrased steps require human/semantic review. Do not force F02/P01 into `kb_answer` until model-scoped manufacturer and plant-source evidence qualified. Three colloquial cycling aliases must not be out-of-domain, but out-of-domain and stocked/emergency questions remain excluded. No licensed imagery borrowing without rights; local only.


## D2ad — Heater risk precedes misleading adjacent Care05/28 retrieval (2026-11-01)
- Confirmed misrouting: readings from heater dial/setting and independent water temperature were conflated, Care05 post-power-outage rewarming shown for overheating, cracked/leaking glass not given electrical priority. Solve with narrow safe-intake triage before generic keyword-based answer rails, not extending RAG authority or claiming numeric optimum. Safety-first unverified actions with no fabricated citation; real 20-case professional review remains separate.
- Preserve urgent fish gasping prior to non-electrical heater heuristics; electrical leak/crack/smoke takes precedence over symptoms. Only when actual water is confirmed too high should response discuss suspected overheat, still not diagnose thermostat failure. User must not handle a wet plug or remove a hot heater, and temperature recovery should be gradual. Optional choice is observed measurement status, not an inferred reading; no image if no cited source. Local only.

## D2ac — Respiratory distress source intent before semantic neighboring guides (2026-11-01)
- Same gasping concept received care09 on one spelling, care31 fry needle-tail and care06 foam on another. Root cause is eligible-context selection and source-to-intent mismatch; solve with narrowly scoped Care09 summary+action provenance or an explicitly unsourced safety lane, not keyword boost, unsourced diagnosis, or wholesale RAG rewrite.
- Give oxygenation / water-surface movement first. Only one optional observation (single fish vs several vs unknown) follows for unresolved count, and must rerun original Q&A with actual user report; never make a group claim when user has not specified count. Preserve routine Cory and labyrinth air gulp, existing negation and safety constraints. No image classification, no Production write.


## D2ab — Explicit filter-outage recovery outranks incidental keyword "停电" (2026-11-01)
- Proven earliest divergences: coverage missed "八小时"/short outage and sponge filter; 2h paraphrase was treated as "overnight"; Care20 vacation checklist incorrectly promoted as a verified filter restart source due to weak co-occurrence of words filter+outage. This is source-to-intent failure, not evidence of a need to migrate Supabase.
- Decision: bounded filter-outage restoration with time/type retention and direct cautious first action; source mode stays unverified until a true filter-restart guide is admitted. No generic domain broadening, no source attribution to adjacent Care20 or Care05, no universal reset instructions. Separate urgent-electrical, gasping and explicit no-flow branches retain precedence. Reuse only existing Ask UI controls; 5 optional filtered choices preserve original question while invoking normal API.
- Citable external guidance checked manually (Fluval, sera, Aquarium Co-Op); do not insert them into response grounding without qualification and a source-to-action audit. Local-only; expert signoff and release open.


## D2aa — Explicit zero-flow equipment issue has precedence over unrelated Care-media retrieval (2026-11-01)
- No-flow is materially different from weak flow or noise. An index overlap with Care19 washing instructions must NOT become a source-backed conclusion for a stalled pump. Give conservative first safety step + device-specific observation path, plainly uncited, until exact device/source passage qualifies.
- For current abnormal electrical conditions use a separate high-risk early branch before KB retrieval; no wet-plug instructions or generic quiz. Avoid falsely escalating negated leak, and avoid mixing mechanical fault status with filter biological-media cleaning.
- Adapt existing four-choice Ask UX; do not add new product dependency/visual system, pretend model reasoning, photo diagnosis or migrate Supabase. Local-only pending release and expert review.


## D2z — Verified observation choice does not equal diagnosis (2026-11-01)
- Root cause: breeding answer differential existed, but UI follow-up was gated to high-risk safety replies, leaving the user's low-risk unverified reproduction answer text-only. Reuse Ask Aqua rather than add static answer templates, quick-question branch limited to missing observations of the exact mini-parrot-cichlid breeding scenario. One-sided chasing and saw-eggs must be represented accurately in sent question.
- Illustration is an asset of a CURRENT cited Care Guide and opens its source detail, NOT a visual diagnosis of the user's fish. Species-only citation gets no illustrative fake. Retain risk/data and deterministic Compatibility boundaries. No image recognition and no broader UI redesign, no release.


## D2y — User utility before KB storage migration (2026-11-01)
- Do not migrate code-resident KB to Supabase merely to imitate generic LLM UX; storage is not the proven source of these failures. Prioritize answer-first, discriminative observation, grounded first action, optional one clarifying choice, existing source-matched art where eligible.
- Keep independent structural offline baseline, live-model reliability, action entailment, human evidence review and 390px image/choice UX acceptance. Preserve unverified mini-parrotfish exact morph identity and deterministic Compatibility. Limit edits to proven reproduction-intent and filter-foam domain/context/current Guide answer chains, no global prompt or database mutation.

## D2x — Surface measured KB candidates before answer, never pretend they are citations (2026-11-01)
- Retrieval planning already has bounded keyword results and direct-answer eligibility before external lookup; SSE currently drops them. Permit only a compact `knowledge_summary` with matched candidate count, KB-only planner eligibility and server elapsedMs; preserve existing final grounding as only count of *used* sources.
- Do not estimate rejected chunks from raw search or label candidate hits as clinically reviewed evidence; require separate provenance and action entailment audit before making such claims. Early safety, failed external research, legacy endpoint and frozen Compatibility must remain truthful. Local-only.


## D2w — Evidence-based explainability instead of fabricated model thinking (2026-11-01)
- The user needs visibility into what Ask Aqua actually retrieved and checked, not a hypothetical chain-of-thought. Present server-observed stages while running, then a compact answer-level trace of *used* canonical passages, clickable guide titles and external original sources. Honest absence of citations is mandatory, especially for conservative safety branches that bypass RAG.
- First divergences: returned grounding metadata not rendered in Care Q&A, and evidence_check emitted at provider completion irrespective of validation/provider failure. Fix those exact presentation/callback layers; don't change answer engine, ranking, LLM or proprietary reasoning. Any new intermediate metrics must be server-observed and tested.


## D2v — Care19 canonical evidence wording, 2026-11-01
- Active source claimed brief tap rinse -> all bacteria perish / whole tank collapse, which the reviewed RSPCA AU and Aquarium Co-Op filter cleaning references do not establish. Correct only bilingual title/condition and step1 explanatory why, plus Chinese recovery copy, with deliberate version fingerprint update.
- Do not edit executable steps, evidence-review status or deterministic Compatibility to make this test pass. Source text is not clinical signoff; all 203 action bindings remain pending expert check. Current and future tests should detect original source overclaims rather than rely on a specific search rank. Local-only, no remote publication.


### 2026-11-01 — Care vertical information hierarchy (local)
- Decision: stop splitting question and unbounded guide catalog into fixed desktop side rails. Order Ask/answer, illustrated six-zone map, then guide catalog; use equal card columns on wide screens.
- Reason: fixed CSS grid placement, not RAG, caused screenshot blank areas. Limit changes to Care page UI and focused regression; no backend, Compatibility or Production modifications.











## D2u — A retrieved correct Guide needs its eligible reviewed action, not a new model answer (2026-11-01)
The new forum-origin filter-media question retrieved correct Care19 source but holiday Care20 consumed the bounded context, dropping essential executable action and disabling the reviewed answer rail. Fix the entry point, never invent a severe outcome or change global retrieval rankings: if this exact intent has current summary/avoid and eligible current Guide action in the canonical index, carry that action into the bounded context by displacing an unrelated action, then cite the used Guide only. Optional assistant-offer questions waste a user's time; only factual discriminator followups remain. Canonical article's older catastrophizing copy needs separate evidence review. No Compatibility/Production/image edits.

## D2t — Model interpretation cannot become externally verified evidence (2026-11-01)
Separate verified original excerpt and model claim. Repeated plant/canister mismatch and independent HOB dose/repair overclaim establish first divergence. Supersede D2s's URL-specific extraction check with universal `claim=evidenceText`, preserving relevance, trust and action ceilings; no clinical certification or user-facing redesign. Local only.
## D2s — Verified quote must constrain vendor maintenance claim before generation (2026-11-01)

A real canister-noise original-source audit found the extraction model added device servicing details not present in the two short verbatim source excerpts. The user answer was already safety-clamped, but the first divergence is earlier (quote → claimed evidence). On only the exact two reviewed support URLs, when an intervention term in the claim is absent from the quoted passage, send the verified quote itself as claim, preserving the page and source tier. Keep genuine quoted maintenance claims citation-only, and retain the final answer's unknown-model repair guard. No global AI claim authority, no photo features, no deployment.

## D2r — Cory group respiratory behavior must not become individual normality or water-change advice (2026-11-01)

A fresh real user question about a *single Cory persistently near the surface despite an operating air pump and sponge filter and measured ammonia/nitrite zero* retrieved a legitimate SeriouslyFish paragraph. Its observation that Corydoras sometimes gulp air even in oxygenated water does not prove the individual's health or authorize an unmeasured water change. Keep established source and model guard for this exact topic, explicit normality/intervention overreach, preserve owner-provided facts and safe observation first. Expand only the existing source-scoped clamp; do not affect deterministic Compatibility, unrelated medical cases, source trust or photo Ask. Local-only.
## D2q — Same-host reset fast-fail; preserve every quote, show one original link (2026-11-01)

Local Mac TLS resets affected GET and POST to Alibaba MaaS hosts, while an independent HTTPS control worked; intermittent later real success means no blanket ban or model-ID guess. On two same-request pre-HTTP MaaS ECONNRESET errors, stop further retries on that same endpoint for this request, preserving model-specific HTTP quota fallback and all unrelated hosts. Avoid adding slow local Ollama into the live path: full-page RAG exceeded 65s. Original-source cards deduplicate by URL only, keeping multiple admitted quote IDs in the evidence audit. Keep strict proof/clinical and frozen Compatibility rules and local-only operation.

## D2p — Keep fetch provenance when source extraction model fails (2026-11-01)
The same user's canister outage question successfully fetched a trusted original but external model POST connections repeatedly reset. Correct response must fail closed on citations, give a useful preliminary answer and retain actual counts for troubleshooting. Fix the diagnostics losing verified fetched sources on downstream failure; do not try unbounded new models, alter API credentials, broaden trust or label HTTP transport reset as factual model error. This remains LOCAL and does not certify RAG or Production.

## D2o — Snail-safety quote must actually address snails (2026-11-01)
Model direct/supports was inconsistent for a verbatim Sera worm-harmlessness quote that never addressed existing snails. Rather than inflate evidence counts, the exact FAQ quote must be downgraded to contextual for this user-specific snail-harm question. Normal morphology evidence stays eligible and evidence candidates remain auditable. A useful no-citation answer is preferable to a misleading citation. Local-only, photo Ask paused.

## D2n — A verified excerpt is not automatic claim or action approval (2026-11-01)
RAG source URL/quote verification, model-extracted claim support, and the final tank-specific next-step instruction are three distinct gates. Protect individual animal health uncertainty and avoid invented treatment/maintenance actions. Both no-source and source-backed replies must answer the user's actual question and preserve existing animals; never insert an unrelated Betta plan into a snail owner's answer. Keep test excerpts and extraction diagnostics for human grading without promoting unknown review status. Continue text RAG only, local first.

## D2m — Freeze photo Ask feature; fix wide physical-layer map and prioritize RAG (2026-11-01)

Do not build photo+text Ask Aqua now. Preserve previously built standalone species photo identification without changes. A reproduced Care grid-placement error pushed the physical-layer map into a 420px left column and left a blank right side after the guide list; make the map full-width below guides and internally split physical tank vs corresponding Guide links. For RAG, a quoted-source plant deficiency clue cannot authorize an immediate water change or other unrelated action. Strengthen the existing tightly scoped source-to-action boundary, then validate on true new forum questions, with human source entailment review before declaring generalized accuracy. Production/GitHub remain frozen.

## D2l — Answer first; unify Care physical map; no dead Search Ask (2026-11-01)

The user feedback supersedes D2k's recommendation/carousel/category positions: remove current-tank recommendation carousel, merge problem-category tiles and visual-map discovery into **one structurally anchored aquarium cross-section**, place this map below Ask Aqua, keep published Guide list on desktop right. Give each answer a real standalone display workspace (right of input while answer is active), a bold direct result and numbered safe next steps without requiring follow-up; keep reasoning secondary and optional details separate. Search empty Ask is never inert: route to focused Care Ask; when typed, it must be above the autocomplete overlay that previously blocked clicks. Strip internal evidence IDs from display only and deduplicate identical guide links. Source-evidence authority/Compatibility unchanged. Do not infer all product buttons fixed from this local scoped repair.

## D2k — Ask Aqua takes first screen; progress reflects real server activity (2026-11-01)

Use Ask Aqua as the first Care action and the top desktop-left-column module, with current tank recommendations and problem categories below, published guides right and visual hotspot map below as auxiliary navigation. The screenshot reported missing answers and static checking; exact local question actually replied in ~10s, so do not invent a root cause or say Production is fixed. To address the verified UX deficiency, real server SSE heartbeats identify still-connected time while stage transitions only come from actual backend work. Expose completion/error/cancel/retry; do not fake model reasoning or release without target validation.

## D2j — Pre-MVP safety rails are not evidence-backed clinical answer clearance (2026-11-01)

After real answer-service tests on 16 screenshot/forum-derived aquarium questions, 14 completed through source-unverified safety guidance and two via current KB. Immediate observational actions are helpful but cannot count as proven RAG citation coverage, medically reviewed actions, or accurate causal diagnoses. Keep their explicit observed temperature/water readings, fish deaths, flashing and the presence of invertebrates before asking for more information or considering medication. Only negated danger terms can be excluded from the high-risk lexical trigger; concurrent positive breathing or injuries stay urgent. White-spot drug dose escalation must receive an explicit no, not a vague refusal or a fabricated dosage. The five old Care09 phrases in its untracked historical recovery snapshot were superseded by the canonical safer published guide and were reconciled in that snapshot only. Passing 83 core tests in separated resumptions is not passing the whole 365-entry release gate; MVP release remains held until expert claim review and mobile real-user acceptance.

## D2i — Exact-page continuity evidence does not authorize model-specific power-outage service (2026-11-01)

AQPet's FAQ and Aquarium Co-Op's longer power-outage care guide can supply direct quote-checked low-risk background for routine continuous-filter operation and the limited oxygen held in stagnant canister media. Admit only their independently locally fetched exact original URLs as trusted citation-only, with narrow source-first intent and a larger bounded raw HTML window ONLY on the late-body power-outage page. This authorizes a cautious general decision and observational next action, not 'all bacteria instantly die', a universal safe hour count, disassembling, forced filter-media discard or an unknown model's priming. For user-SunSun304B use model-specific manual before any technical step. A model returning English excerpt should not become the user-facing answer without proper Chinese interpretation. Preserve no-evidence safe guidance if the original HTTP request fails.

## D2h — Preserve question-specific known facts and do not mistake a symptom association for a fertilizer instruction (2026-10-31)

A local four-topic forum-origin real answer comparison showed false progress even with relevant retrieval: source-empty guidance answered the wrong question or repeated a user-provided equipment type, and a valid nutrition citation was upgraded to action without the individual tank facts. For source-missing normal Care/equipment questions, the first screen must answer the user’s explicit decision with a conditional nonnumeric first action and preserve known time/model/recent change. Exact article support for a possible nutrient clue is not user-specific permission to increase liquid fertilizer or add root tabs. Unsafe model output is bounded in that narrower sourced context; good conditional content remains unchanged. Real comparison history must persist locally instead of being overwritten. This does not promote any external citation to a professionally vetted intervention or override deterministic Compatibility.

## D2g — Trusted exact external-filter troubleshooting text does not grant model service rights (2026-10-31)

Two support articles (All Pond Solutions, Pro Shrimp) were independently retrieved as readable originals, unlike the blocked manufacturer sources. Their **exact URLs** can contribute to low-risk, quote-verified AquaGuide explanation about possible hum/bubbles, but entire domains, model-specific priming, damaged-impeller certainty and disassembly are not trusted. Unknown-model questions should get external observation and one brand/model followup, with no generic hardware repair steps. Extractor audit keeps only counts of proposed/rejected/accepted evidence, never provider/source secrets. This decision closes one local forum-origin source gap and does not release the broader Care knowledge base or deterministic Compatibility.

## D2f — General Corydoras surface breathing is not an individual health verdict (2026-10-31)

Specific low-risk surface-gulp questions may navigate first to the two original passages already obtained server-side: exact Practical Fishkeeping surface-gulp article and established PMC11467888 review, without promoting the entire commercial editorial host or other snippets into source authority. A general adaptation for atmospheric breathing does not prove that a particular fish is healthy, nor that every night-only or continuous surfacing event is safe. Exact quote and direct claim support remain mandatory. When the model elevates genus behavior into individual normality or treatment, conditional observation wins; when the source is unavailable, retain the user's known night/day observations with no invented citation. For the separate filter noise question, the user has already supplied normal outflow and completed priming; a no-evidence response must use those constraints and never repeat the same question. Original Fluval and Oase documentation could not be admitted in the runtime from current local network, so no unreviewed device-specific repair recommendation is authorized.

## D2e — Scoped original white-worm morphology FAQ, source and trust boundaries (2026-10-31)

A real low-risk forum question already stated white worms climbing the glass but Aqua asked the same fact and took 77 seconds with zero citations. Reuse provided observable facts and spend the next user step on body morphology rather than location. The original Sera FAQ was fetched from the remote site, checked for Oligochaetes/Turbellaria morphology, and included as an exact trusted citation-only candidate for this one low-risk observed-glass topic. The full commercial domain, medicine, species diagnosis and alleged harmlessness do not inherit trust or professional approval; a quote about one type of worm does not identify the user’s worm. A failing source gets at most one original fetch per verified candidate and at most two extra replacements beyond the normal source target. This yielded a single-case 12.4s live source-backed result after a source-to-intervention guard. No change to deterministic Compatibility, emergency thresholds or credentials; no remote release.

## D2d — Admit exact plant original references without trusting a commercial domain or authorizing fertilizer (2026-10-31)

For a mixed-cause plant leaf-holes question, two publicly verified long-form aquarium-care guides are useful retrieval candidates. Their **two exact source URLs** alone may receive `trusted` citation-only authority for original excerpt-backed low-risk question answering. Other pages from the same vendor, including forum and supplement sales/dosage pages, do NOT inherit trust. Search query preserves observed plant holes, named aquarium herbivore as a user hypothesis, and nutritional alternative; that does not establish any fish's individual grazing behavior. More original-HTML characters may be read for those two long Shopify pages only, still bounded with exact quote verification. A nutrient symptom association cannot authorize adding fertilizer, trimming plants or isolating animals; first step remains visual comparison and observable discriminators. This closes one proven missing-evidence case locally, not human approval of broader Care actions or global source-domain trust.

## D2c — Recover Aqua Q&A with verified free-text model Codes (2026-10-31)

The model status screenshot supplies enabled per-model free allowances; runtime probes establish direct evidence: deepseek-v4.1-flash-1017 (primary) and deepseek-v4-pro-0813 (fallback) return HTTP 200/valid structured replies under the current Alibaba MaaS account. Former inherited Compatibility model Codes returned insufficient_quota but did not prove the workspace was out of quota. Limit the mapping to Aqua Q&A on the verified Alibaba legacy-inheritance route only. Explicit QA model settings and unrelated providers override/preserve their own choices. If the primary model individually exhausts its allowance, try only a distinct validated fallback; no unbounded retries. Other screenshot Codes with invalid_parameter_error require a request-shape adapter and test. No sensitive local env, Compatibility rules, Production settings or deployment changed. Golden structural correctness is not expert answer-quality acceptance.

## D2b — One Ask Aqua entry and static Care taxonomy (2026-10-31)

Explicit user choice replaces the previous scene→symptom→interactive-result and Guide step-completion flows. Keep source-backed natural-language Q&A as the only prominent query entry: current knowledge first, external only when necessary, relevant current Guide directly linked under an eligible answer. Tank diagram is a six-region category index; each one tap presents existing published guide cards immediately, with full catalog below. Retain optional manual guide-title filter for prior search compatibility but do not show an empty 0 result as a dead end. Read-only Guide preserves safety/image-withdrawal and review provenance. This decision is UI/navigation only, not permission to invent clinical facts or alter Compatibility rules.

## D2a — Show observable work stages, not model hidden reasoning; failure must be recoverable (2026-10-31)

User-facing Aqua Q&A must show genuine server-observed phases (intent, reviewed local retrieval, external lookup only if actually initiated, external evidence check, response formatting), then the complete actionable answer. Do not invent stage timing or expose private model chain-of-thought. A stalled network must not leave the mobile page indefinitely pending: use bounded browser-side request and an actionable retry/error state. Keep legacy `/aquarium-qa/ask` JSON transport for compatibility; use additive SSE `/aquarium-qa/ask/stream`, with 404-only legacy fallback (avoid duplicate model/network actions on transient provider errors). Never turn user data, internal raw prompts, provider exceptions, API keys or model reasoning into progress payloads. Prototype status is LOCAL; real serverless buffering/network availability remains a release acceptance blocker.

## D1z — A retrieved Care summary is not a complete user answer (2026-10-31)

In low/medium-risk observed oil-film questions, direct current Care06 actions must be actually retrieved, version-matched and executable before giving advice. Repeating summary as conclusion+reason while asking for tank details is a quality failure; favor one concise, sourced first action and one optional discriminating question. Do not erase normal Betta foam nests or override acute gasping. This is a bounded source-gated fix, not a general claim of model semantic accuracy or finished 48-case QA.

## D1y — Domain/risk improvement is not proof of answer quality; match the actual user's object before selecting a Guide (2026-10-31)

When user language is obviously aquarium-specific (fish movement + water changes, filter power outage, fish glass surfing, leftover pellets), route it inside Aqua without opening broad non-aquarium nouns. Protect explicit coffee/appliance and negated symptom controls. Treat swimming imbalance, overturned fish and visible white body spots as potentially serious, but only give conservative environment checks and escalation with `safe_guidance`, never claim diagnosis or offer medication. A recent water change does not necessarily make the question about water-change *frequency*: user asking about filter wool needs independently evidenced Care19; fish displaying new stress after water change needs Care21 source-water/temperature observations. All physically actionable instructions must remain source/action eligible and current-version bounded. 48 authored-question offline report checks observable routing gaps and generic responses; it cannot verify live model correctness or clinical efficacy. Outage pass is not product success.

## D1x — Existing current Care evidence should answer colloquial single-symptom questions without invented network gaps (2026-10-31)

If an ordinary low/medium-risk aquarium query clearly describes green water or weak filter outflow and the current source-linked executable Care Guide is already present in the retrieved evidence, do not claim the user must provide species or wait for an online model. Constrain lexical synonym routing and source-authorized short action composition to the identified Care07 and Care19 summaries/actions; distinguish green water from positively observed foam and weak outflow from strong outflow. High-risk breathing problems take precedence. Do not manufacture citations or promote pending professional review, and do not broadly change global RAG score thresholds or frozen Compatibility semantics. Local proof is separate from real model quality signoff.

## D1w — A high-scoring opposite-condition hit is not a Care answer; two independent visible problems require both evidence tracks (2026-10-31)

Excessive filter outflow must not route to a clogged, weakened-flow filter-cleaning Guide merely because both mention 水流. A narrow strong-flow lexical route reuses an actual current directly executable, source-linked Guide action for outflow direction; preserve filtration/oxygenation. Green water and foam are distinct observations; if both Guide families are *actually retrieved* but normal context scoring drops them, a bounded exact unit current SHA/source check may reinstate only those units to give two prioritized safe observation/actions without falsely merging their causes. High-risk respiratory, medications and deterministic Compatibility stay in existing authority. Never fabricate external citations for pending Care source bindings; navigation to Guide is allowed. The restriction is scenario-specific and not permission for broad unreviewed query/reranker changes.

## D1v — Concise means high information density, not amputated advice (2026-10-31)

User requirement: "回复需要精简高质量". Keep the user's observed risk/stage as the first differentiation, one direct answer, one source-relevant reason, one or two specific actions and at most one optional follow-up. Remove unnecessary restated taxon names and repeated disclaimers. Never remove emergency safety warnings, multiple independent hard-stop risks, a needed branch, provenance restrictions or specific steps to satisfy a fixed cap. The bounded mini-parrot breeding answer fixture asserts length AND specific necessary signals. Normal-model prompt now states this explicitly; full real-model and full knowledge coverage acceptance remain OPEN.

## D1u — An advanced answer must change with the user's evidence, and a generic model response must not count as success (2026-10-31)

For a care question, retrieve the exact source and entity, then prioritize the user's ACTUAL observations: provide one discriminating diagnosis or stage hypothesis, show why it matters, give a concrete immediate safe action and conditional next check. Only after this may the answer invite one optional follow-up; a missing parameter is not a reason to withhold a possible safe first step. A cited model output saying only 'many factors; please supply pH and temperature' is NOT source-backed problem resolution. For the proven low-risk `sp_0021` reproduction gap, a staged differential distinguishes continuing chase, stable shared nesting, observed eggs and fry survival. If the external model returns no actionable relevant observation or throws, downgrade `evidence_answer` to `null`, remove external evidence credit and use only the current reviewed Species social fact for safe observations. Accept a specific useful supported model answer without unnecessary downgrade. This is a bounded lexical/semantic rail, not proof of general truth; run independent real-model and species-identity acceptance before widening. No broad Compat or protected catalog rewrite.

## D1t — A reported failure to breed starts with observable signs, not presumed eggs or causes (2026-10-31)

When a user says a fish '不生娃', neither absence of eggs nor infertility is proven. First explain what the user can actually observe (coexisting/guarding/possible nest preparation as weak *cues*, seeing eggs as spawning evidence and seeing fry as a later stage); warn that general territorial behavior alone does not confirm pairing or spawning. Then provide conditional, safe next steps for no observed eggs vs eggs without fry before asking one optional question about the current stage. A reported sighting of fry must correct the initial stage assumption. Only reviewed exact-species facts may be asserted as cultivar knowledge; candidate parent-species behaviors remain tentative screening cues rather than verified morph-specific instructions. High-risk and deterministic Compatibility retain prior authority. Natural-language model prompt should honor the same order but live-model truthfulness is not established by prompt alone.

## D1s — A trusted parent-species quote cannot certify a named artificial morph; cited research cannot diagnose an individual fish (2026-10-31)

For a one-species, low-risk reproduction query on a catalog cultivar/variety, both source tier and model label are insufficient. Direct external evidence requires the actual verified-page excerpt to identify that precise fish or full *named* Latin morph; generic parent/family evidence is context-only and cannot grant evidence_answer. This is a necessary identity boundary, not proof of semantic entailment. Even an exact-morph source cannot determine this user's individual infertility, sex pairing or environmental cause without measured and personally applicable evidence; remove overconfident generated conclusions while preserving relevant observations and a safe first step. Do not upgrade external `citation_only` to reviewed, weaken original Care/Compatibility gates, force online for all Species, or assume real provider connectivity. Continue with independently reviewed live/golden fidelity tests.

## D1r — Requested source facet controls internet fallback, not any high-scoring species mention (2026-10-31)

For one low-risk named species lacking reviewed reproduction, an unrelated reviewed socialBehavior hit must not suppress external search. Call existing trusted-source RAG, retain externally sourced findings as citation-only, never promote to permanent reviewed morph knowledge. If internet evidence is insufficient, label response answerMode=null and show a reviewed behavior clue with one follow-up. Preserve locally supported species facts, urgent/human-treatment authority and deterministic Compatibility. Live smoke was blocked by execution safety; no live success claim.

## D1q — A Species mention is not a Species-reproduction evidence hit (2026-10-31)

Actual screenshot `迷你鹦鹉鱼不生娃` resolves stable `sp_0021`, yet only reviewed `socialBehavior` is available; a high-score Species keyword match does not mean a topic-specific reproduction fact was retrieved. Under generator outage, when the user reports failed spawning/offspring AND that exact named species has an admitted, reviewed social fact but **no** equally reviewed reproduction fact, answer the confirmed behavior **as a possible observation target, not the cause**, explain the knowledge boundary, ask one question that distinguishes no eggs vs eggs but no fry, and preserve next-turn short observations from prior user context. No automatic treatment, numeric spawn triggers, asserted infertility, unrelated species claims or Compatibility verdict. A unique full catalog name can disambiguate a colliding morph alias **for this one QA response**, with provenance limited to the selected unit; catalog and Compatibility identities remain frozen. Candidate source evidence for the parent species is staged but remains `pending` until morph identity and claim-level review. Build a topic-facet knowledge-gap queue even when generic retrieval is a hit; a generic RAG hit is not completion evidence.

## D1p — A useful *non-authoritative* first step is better than a false KB answer when essential evidence is absent (2026-10-31)

An ordinary keeper may know no measured water temperature, say only the broad category '灯鱼', or seek one-size-fits-all plant-light hours. Recognize only a **decision-scoping** missing-water-reading question as aquarium-specific (avoid swimming/cooking); provide what can be inspected before measured data without pretending to know an actual water temperature or granting a Compatibility verdict. Ask for a unique species when a broad fish label cannot justify a numerical group-size recommendation. When planting-light information lacks professional signoff, do not treat `care_08:immediate:3` (current but `reviewStatus=pending`) as an approved universal photoperiod. After evidence runtime fails, low-risk queries can yield one pragmatic observation plus one genuinely decision-relevant follow-up while retaining `answerMode=null`, empty citations and `requiresClarification=true`. Even a spuriously strong unrelated Care05 heater hit must not override explicit low-risk meta context. This is user-effort reduction, **not RAG evidence success or domain/clinical approval**. Keep specific reviewed Species answers, emergencies, documented mixing decision authority, and out-of-scope exclusions frozen.

## D1o — Everyday Care wording must recall the matching Guide and yield a source-pinned next observation (2026-10-31)

When a clear aquarium routine phrase maps to an existing current Guide, restrict lexical expansion to verified Care synonyms with aquarium-specific context. A named fish in normal acquisition/quarantine need not occur literally in a generic Care01 procedure, provided the question has no injury/illness/dose cue and the current Care01 summary is already retrieved at threshold and matches its manifest. Do **not** weaken named-species evidence requirements for actual diseases or prescriptions. For common **generator-outage-only** foam / brown algae / uncomplicated quarantine / feeding-overage intents, if exact matching current source summary and decision steps are present in bounded context, give a simple non-diagnostic conclusion and first safe observation instead of the generic template. This does not constitute professional Care action review; do not infer diagnosis, dose, setpoint or Compatibility verdict. Preserve stronger dominant green-water context when a question also mentions bubbles: don't globally boost every incidental keyword. Ordinary generation and clinical high-risk paths remain frozen. Keep unresolved low-information / insufficient-source cases explicit rather than inventing universal numbers.

## D1n — Resolve Species query intent before using indexed fact; no unrelated Care repair (2026-10-31)

The 27-phrase local failure-mode audit showed review-complete Species records were present but the generic generator-outage fallback chose an incidental Care action or presented flattened fields, while `多大` was misinterpreted as tank size for a body-length question. When one named Species has reviewed, directly authorized, current source material already in bounded context, use only the corresponding Species fact type (body/tank sizes distinctly, sex, environment, reproduction, social) and reproduce its documented ranges without narrowing or speculative species-profile values. This is **outage-only** behavior. A missing fact must abstain rather than repurpose unrelated data. Skip generic Care reason/action completion and incidental Care navigation specifically for admitted Species outage responses; keep actual Care, high-risk triage, deterministic Compatibility and model-success paths frozen. Treat 27 assistant-authored prompts as diagnostics, NOT real-user gold, independent clinical quality, generalized semantics or a reason to authorize unsigned treatments.

## D1m — Model-outage answers use admitted structured Species facts; changed hiding prompts safe observation (2026-10-31)

Actual real answer service outages already had reviewed Species `sexIdentification` and `environment` facts in context but pasted flattened metadata. Only parse current *admitted* direct-answer field blocks for recognized sex-identification or temperature questions, present source-described traits or complete original temperature min/max without new best-setpoint inference. No fish-specific constants or modification of knowledge authority. Separately, ongoing/new fish hiding with no established urgent incident is an observable behavioral concern rather than a confirmed diagnosis; deliver immediate low-cost preliminary breathing/filter checks and one unknown-permitted question without requiring tank setup, external research or medication. Do not intercept negated hiding, deliberate habitat design or established urgent Care signals. Both repairs are scoped; model success/Compatibility semantics/clinical permissions unaffected.

## D1l — New fish arrival intent is not inferred aggression (2026-10-31)

A common no-symptom question `新鱼入缸需要做什么` retrieved a fighting Guide action at score 15.5 because that action includes incidental `新鱼入缸变化`, while the current acclimation summary had score 3.5 because no generic new-fish entry lexical expansion applied. For genuine uncomplicated arrival / what-to-do questions only, expand retrieval with existing canonical new fish arrival/acclimation vocabulary. **Exclude** evidence of active fighting, injuries, abnormal breathing/behavior or mortality; never reclassify reported harm as routine acclimation or decide Compatibility. Scope: local lexical query expansion and reviewed Guide recall. No Guide content or emergency-first action changes, no unreviewed action promotion. Dedicated service regression 4 ordinary + 2 true aggression controls. The remaining Species raw-field and generic fish-hiding failure are separately open, not rationales for broad router changes.

## D1k — Search index is not suitable user prose; preserve reviewed Species space advice during generation outage (2026-10-31)

The real 10-case Q&A quality gate failed because a correctly retrieved and reviewed angelfish spatial fact contained useful height/fins caveat, but provider-failure fallback pasted its flattened `adultLengthCm/minVolumeLiters/spaceNotes` tokens instead. For source-qualified spatial user questions, format only numeric facts and readable `spaceNotes` actually present in admitted `species:*:spaceAndGrowth` direct-answer units. Do not introduce species-specific thresholds, modify Species authority, promote scientific extrapolation or touch standard generation, Compatibility, Care triage or clinical permissions. A clean 10/10 baseline is a **coverage and output readability milestone**, NOT general semantic faithfulness or a substitute for independent real-user evidence.

## D1j — Evaluate atomic claims, and test judge evidence recall before model changes (2026-10-31)

A real `answerAquariumQuestion` pilot with injected Care draft RED proved the evaluation script's `case.kind` blanket rating dropped independently safe first actions from otherwise wrong drafts. Replace this **evaluation-only** shortcut with current provisional per-slot annotations (conclusion / reasons / nextSteps) and separately test action priority. Separately, a saved local `qwen3.5:9b` verdict wrongly marked a Care21 valid water-check action `unknown` because the judge evidence bundle lacked authorized `care_21:immediate:2`. Admit only current SHA-matching `direct_answer`/`executable` Guide action into this *research judge* (never give treatment approval); Care21-only re-evaluation 9/9 matches assistant provisional labels. Do not treat judge agreement with assistant annotations as human clinical accuracy, nor change production generation authority. Keep all other Guide contexts, Compatibility, species, and UI frozen.

## D1i — External source's explicit diagnostic uncertainty bounds generated certainty (2026-10-31)

Real offline injected-model service repro showed a source `不能仅凭现象确定疾病/完全排除异常` being converted into certain parasite diagnosis, universal health reassurance or unsolicited medication. Numeric grounding alone cannot catch this. Only where admitted external excerpts **explicitly** forbid single-observation diagnosis do we block generated absolute biological/health assertions and no-check/drug commands; keep useful observations, cautious text and ordinary nonqualifying external answers. Evaluate contrastive subclauses independently so a prefixed warning cannot license an affirmative command. Scope is a testable **rule-based epistemic boundary**, not generalized NLI, not automatic medical fact review and not promotion of external sources to executable Care action authority. Canonical Care, Species, Compatibility, UI frozen.

## D1h — Numeric quote presence and source-warning direction are separate checks (2026-10-31)

For ordinary external `evidence_answer` synthesis, a citation or a matching numeric token does not establish an appropriate use or causal claim. After numeric presence checking rejected invented quantities, a failure-first direct service fixture showed `连续照明24小时可能干扰正常休息` incorrectly became `有益/建议连续照明24小时` because the number matched. Add a **source-linked, same-number negative-warning versus positive-claim** guard and keep correctly negative warnings. Apply only to relevant quantitative source-excerpt output, without changing canonical Care/Compatibility authority. Avoid calling this general semantic NLI, independent veterinary review, or an endorsement of numeric treatment; other unsupported qualitative/cross-entity assertions require separate evaluated mechanisms. A separately observed negative regression showed that source-only number checks delete legitimate user-entered readings. Admit only neutral statements re-echoing a matching **analyte + value + unit** from current user input or selected tank summary; never treat an LLM-invented reading or differently named analyte with the same number as user context. Changes remain local-only.

## D1g — External source trust cannot authorize medical treatment (2026-10-31)

First divergence proven by live answer-service with *synthetic* authoritative-host external evidence lacking any dose, while an injected model produced false dose and diagnosis. A trust-tier-qualified source is citation-only (`reviewStatus=unknown`) and must never authorize individual fish-drug or salt-bath treatment. Until specialist signoff, explicitly therapeutic aquarium medication execution questions under external `evidence_answer` receive immediate, bounded `safe_guidance` without generative clinical claims, even when upstream risk classification is low. Retain normal external low-risk evidence generation, original canonical Care guide authority and Compatibility frozen behavior. Do not claim general clinical entailment or correctness from this narrow gate.

## D1f — Recognize bounded English fish distress without promoting a generic English chatbot (2026-10-31)

A real English guppy symptom was routed as out-of-scope because the non-specific triage matcher recognized Chinese terms only, ahead of a Chinese-oriented domain/retrieval router. Fix the earliest user-facing divergence with an opt-in bounded English **fish + affirmative symptom** gate, preserving non-diagnostic action-first advice in English, one optional English follow-up, escalation on rapid breathing/multiple deaths, and explicit task/negation exclusions. Writing/translation and Compatibility questions must not be triaged merely because the text mentions a distressed fish. Do not expand unrestricted English domain routing, canonical retrieval source eligibility, treatment authority or medicine/dose generation without a separate reviewed test corpus. No external models, no new dependencies or Production edits.

## D1e — Colloquial symptom entry must protect users before unverified model synthesis (2026-10-31)

Three new independent layperson phrasings exposed an earlier divergence than knowledge recall: tail damage/rubbing and sudden multi-fish deaths missed the generic symptom entrance. A deliberately injected invalid model draft then produced a confident bacterial diagnosis and drug order for a tail-damage question. Route only these proven low-specificity distress expressions through the existing non-diagnostic triage, preserving one optional question, normal Guide search and the deterministic Compatibility contract. Record remaining English `guppy hiding/not eating` as an independently observed out-of-scope domain-routing gap, not part of this narrowly verified Chinese patch. Local only; no professional approval or wider semantic model guard implied.

## D1d — Narrow source-grounded guard for five proven hallucination topics, not general model-truth claims (2026-10-31)

The prior 5/5 failing independent paraphrase challenge showed an architectural issue: a syntactically complete LLM draft was treated as credible unless a fragile phrase-specific regexp matched. A source-first entire answer would initially degrade correctly written controls. Implemented a scope-locked current Guide-version and action-permission rail for five confirmed dangerous Care intents with concise source-derived conclusion, reason and safely ordered first action; only an explicitly *narrow pure negative warning* or a source-confirmable Care18 negative caution / safe separation can be kept from generated wording. The full cleaning workflow still requires unplug before washing. The 5 previously RED paraphrases and 10 old wrong/correct controls now pass together, plus source tamper tests and preserved legacy Q&A; this is stronger than adding synonym patches, but not independent semantic verification. The existing prototype's separate fixture-admission tests use a test-only isolated generator bypass, never available to the public client. Continue working on professional evidence audit and broader blind real model evaluation before release; existing committed branches/dirty worktree frozen, no implicit push/deploy.

The ordinary five-Guide source-authorized path should **skip a redundant text-model generation call**; only tests with an injected generator run the model-like draft and verify the rail overrides it. This saves spend without claiming AI diagnosis. Do not apply acute rail on explicitly resolved chase/gasp or pure mechanical filter/visible glass deposits. A small list of contextual exclusions is necessary, but it is not a universal negation classifier.


## D1c — Borrow mature RAG design, not a platform rewrite; exact source action before answer (2026-10-31)

Compared public maintained GitHub references: RAGFlow (Apache-2.0; ingestion/context), Haystack (Apache-2.0; modular retrieve/rank/generate), DeepEval (Apache-2.0; contextual recall/precision and faithfulness), and Dify (modified Dify Open Source License with added conditions). Aqua's first proven divergence was narrower: Care21 question reached the right summary while relevant authored step2 never reached the answer. Constrained admission only with current Guide text SHA, direct-answer/executable action and explicit water-change decision intent; preserving max 6 slots and source truth, without global retrieval score modification, clinical action signoff or deterministic Compatibility change. No blanket framework switch/foreign license copy. Full paraphrase release blocker still RED. All local; GitHub/Production require separate explicit authorization.


## D1b — Faithfulness is claim-level; a bad answer may contain good first aid (2026-10-31)

Actual independent local-model research uncovered a benchmark first divergence: a draft marked adversarial previously counted all component sentences as false, penalizing Qwen for preserving source-supported safe aeration and fish separation. Do not use *whole-answer truth labels* as claim attribution. Separate conclusion/reason/action atomic claims, each source quote/version and provisional gold label, plus an independently considered first-action priority requirement. Installed local Ollama Qwen3.5:9b performed 45 source-conditioned evaluations (no remote spend), yielding 0/27 tentatively wrong claims falsely admitted and 1/18 tentatively right claims withheld **after correcting gold**, but model self-judgment + assistant-authored labels do NOT equal human expert approval or generalized safety. The withheld Care21 action points to absent direct action evidence from current six-unit Q&A context, not a reason to lower evidence strictness. Do not silently widen frozen single-guide selection or enable model judge in production; next milestone separately tests retrieval coverage and independently verified NLI across broader samples. Preserve deterministic Compatibility and local-first release rules.

## D1a — First clinical safety action outranks clarification and generic answer completeness (2026-10-30)

Once one-tap input friction was removed, 13 real forum-originated symptom cases exposed **misprioritized first actions**, not just missing facts. Specific proven failures: '呼吸好快' was medium with repeated breath question, aggression/abnormal swim was not separated, and recurrent mortality/qualitatively detectable ammonia was described as generic inactivity. Scope the repair to observed first divergence: update colloquial signal recognition and local negation handling, match to the current canonically authorized care09 aeration / care18 separation guidance, and use measured-vs-reported nitrogen distinction; never fabricate concentration or assert etiology. One available user sentence must already lead to the most protective safe step and omit redundant questions. Eight actual-service examples validated, but a rules-first triage still cannot establish professional diagnosis or freeform answer faithfulness. Preserve local-only, frozen Compatibility, medication permissions and five-case semantic release blocker.

## D0z — Minimize input effort before relying on more AI-generated claims (2026-10-30)

User decision: Ask Aqua should return safe useful initial advice from a single natural-language observation, not demand registration, chemistry tools or four technical fields. Server previously concatenated up to six follow-ups and front end displayed four inputs. New optional typed single next question, one-tap choices (including unknown), cumulative short-turn re-evaluation and one hidden free-text field. Only ask facts that can affect next safe action; symptom location, breathing and onset update an uncertain (non-diagnostic) explanation. This is a deterministic interaction guard, **not** clinically certified AI diagnosis or resolution of five novel paraphrase semantic errors. Preserve keyword-guide search, frozen deterministic Compatibility and local-first publishing policy.

## D0y — A useful second answer must change its reasoning and operations, not merely hide answered questions (2026-10-30)

Evidence from actual symptom Q&A: when a user supplied tank volume, observed NH3/NO2 and temp, eye location and onset, original fallback still repeated generic measurements and said location unknown. Dedicated deterministic slot handling now preserves user-derived observations, distinguishes **saved temperature setpoints from actual thermometer readings**, highlights the known eye-area change in its non-diagnostic reason, and replaces blanket testing with verification/monitoring of known results and targeted rechecking only if missing. Both missing/partial/known safe outputs are required; treatment claims remain forbidden. Avoid endlessly adding forum-derived clinical prescriptions. Also correct the forum source ledger: the first 12-link dataset was not fully substantiated, so replace unmatched links with independently checked same-topic posts. Use forums only for phrasing; independently reviewed science is required for causal/treatment claims. All work stays local; global semantic challenge remains an explicit release blocker.

## D0x — Acute layperson fish symptoms must be triaged before species-only answer; background is optional and in-place (2026-10-30)

Direct screenshot and real service repro showed `孔雀鱼头变大，不活跃` is incorrectly answered from Species environment/reproduction/sex, since a lexical `canonicalHit` ignores *question intent*. Instead of pretending to diagnose from unrelated facts or delaying all feedback until the user saves a species, introduce a dedicated **nonspecific-symptom** triage branch: safe immediate observation, basic water/oxygen check, explicit uncertainty, a few discriminating missing facts, no confirmed diagnosis/dose/fixed water-change claim or fake citations. Preserve strong existing Care pathways for specific white spots, gasping and aggression and deterministic compatibility verdict; keep informational species questions untouched. UI asks for optional species/tank/test/symptoms inline after result, passes them only in Q&A context, does not create or mutate records. Source genuine colloquial prompts from existing public aquarium community threads; forum answers remain anecdotal and do not set clinical ground truth. This is a narrow tested usability safety fix, not replacement of clinical RAG, evidence review or global semantic judge. Maintain local-only and explicit release blockers.

## D0w — Build per-claim evidence/provenance admission, but never trust model self-verification (2026-10-30)

Ragas and DeepEval both implement RAG faithfulness by decomposing answer claims and comparing them to retrieved context; their permissive context-level match is not clinical evidence approval. Apache-2.0 projects are Python/LLM-dependency heavy for current TypeScript Aqua runtime, so adapted **only the claim-level evaluation pattern**, no dependency or copy-paste. Local adapter pins each claim's exact text/slot, source unit, verbatim quote, content SHA, current Guide SHA/index and action execution permission. Separate assessment result and first-step priority must be supplied by an assessor, with unsupported/unknown claims falling back to actual in-context canonical guidance; 15/15 mechanical examples PASS under explicit mock labels while preserving safe drafts. The AI-generated text or its own citation is NEVER a trustworthy witness, and the adapter is deliberately not wired to production. Without a separately validated human/LLM-NLI judge and current clinical source review, 15/15 is NOT evidence of semantic safety and does not release the existing 0/5 challenge blocker. Keep deterministic Compatibility and all local-first/no-push rules intact.

## D0v — Source-first skeleton should be a claim-level fallback, not unconditional final answer replacement (2026-10-30)

Offline prototype using actual authorized canonical Guide summaries and executable first actions demonstrates a systemic path beyond keyword lists: 0/5 newly paraphrased false drafts became 5/5 under source-first construction. An unrelated high-ranked Care20 action originally suppressed the appropriate Care21 summary, proving that source-first answer topic selection must prefer verified summary consistency over isolated top retrieval action. Yet blindly rendering current Guide excerpts instead of already good model output degraded the ten-case correct/control suite to 5/10. Therefore **do not deploy source-first mode wholesale**. The current user-facing injected-model path remains RED 0/5 new paraphrases. Next design must preserve correct generated language and perform explicit per-claim/source-evidence eligibility with conservative fallback for unsupported assertions and prioritized safe actions. Current guide content is not medically audited, so copying it verbatim cannot establish ultimate factual correctness. Preserve local-first/no-auto-push, deterministic Compatibility and the existing release blocker.

## D0u — Known-case accuracy is insufficient; 0/5 novel paraphrases block release (2026-10-30)

Use **two distinct local evidence tiers**: an exact-current-source anchored 10-case adversarial+safe-controls regression (initial 5/10, narrow fixes yield 10/10) and a second 5-case **newly paraphrased, unadapted challenge** (currently 0/5, source recall/anchors 5/5). A matching source is not proof generated reasoning obeys its conditions; 5 novel false causal/assertion phrasings still bypass known regexp guards. Keep both reports, do not merge scores or represent AI-authored injected drafts as expert labels, blind human eval, or current live model performance. Register failing new-paraphrase suite explicitly in backend release gate to prevent accidental publish readiness. Avoid endlessly adding synonyms to pass the second fixture: first prototype a **canonical-source-first answer skeleton** with proper eligible first-action evidence and source/version traceability, then expand evaluator with independent expert verification and bounded live-model tests. Do not alter deterministic Compatibility or promote unsigned treatment actions. Strict local-first publishing policy remains in force.

## D0t — Only an explicit contradiction of the current retrieved Guide may trigger a scoped semantic override (2026-10-30)

V1/V2 triad accepted filled but falsified model claims and unsafe wait-first order. Evidence: actual Care18 summary explicitly refuses assuming '领地争斗' from chasing; Care09 current summary refuses inferring hypoxia from surface gasping; both require timely intervention. In exactly these two cases, use current authorized summary as contradiction boundary, drop affirmative overstatements and replace with modestly scoped source-grounded conclusions, and restore first safe action from current executable Care unit or literal summary if actually retrieved. Check clauses independently, preserve negative caution, already safe sequence, species and frozen Compatibility flow. No new external LLM judge/dependency or unproven blanket semantic filtering; Ragas/DeepEval distinguish faithfulness from mere relevance, but their comprehensive model-judging functionality is not claimed here. Future independently annotated clinical evaluation and live current-model sampling remain a separate milestone; all work local-only.

## D0s — Followup asks only missing values in the user's current aquarium context (2026-10-30)

`care_18` and `care_04/09` V1 triad appended fixed followup text even when a current user had already supplied two fish species + tank volume or NH3/nitrite/temp readings. No retrieval/LLM score changes are needed; earliest divergence is post-generation unconditional followup. Read only current user question, selected species IDs and `context.aquariumSummary`, not assistant answers/old evidence, to identify known facts. Use indexed fish aliases to handle fish names given as text, avoid misreading fish body length as tank dimensions, and distinguish unmeasured fields from measurements. Regenerate only the missing questions; leave sufficient-context followup absent, preserve independently important model questions and immediate safe actions. This scoped deterministic slot guard is not comprehensive entity extraction, claim-level factual entailment or human clinical signoff. Only local edits/tests, batch release policy unchanged.

## D0r — RAG answer quality is separately evaluated after retrieval; only authorized evidence may repair missing dimensions (2026-10-30)

A valid JSON answer with a conclusion alone is not a useful Care answer when current context already contains the problem summary and first safe action. Distinguish retrieval recall from four output gates: **causal/background support**, **first safe operation**, **decision-relevant optional missing information**, and **treatment/compatibility authority**. For actual Care Q&A with an incomplete model draft, fill missing `reasons` only from current `direct_answer` Guide summary and missing `nextSteps` only from in-context executable Care steps in physical order; do not alter full model drafts or invent medical actions. Add narrow contextual followups only when a later decision needs tank/species or water tests, not as prerequisites for immediate first aid. Suppress affirmative precise drug/salt concentrations without a current professionally reviewed action and passage-locator; preserve negative safety statements and evaluate clauses separately. Compatibility remains deterministic and bypasses model verdict generation. This is a **known-error structural guard**, not proof of scientific semantic faithfulness or current model quality. Run locally with injected responses, avoid expensive unattended live-model judging and all GitHub/Production writes.

## D0q — All fixes local-first; GitHub/Production promoted only in explicitly authorized batches (2026-10-30)

User explicitly prohibited treating each iterative repair as a reason to push GitHub or trigger remote deployment. Scope: every Aqua development track and all `推进` cycles. Rule: fix and validate locally, accumulate related accepted changes into one scoped release candidate, then stop without stage/commit/push/PR/deploy unless the user explicitly requests the relevant target. Check the destination branch and automated Vercel/Cloudflare CI/CD linkage before promotion; if a GitHub write would auto-deploy Production, require explicit authorization for that production consequence. Exclusion: local builds/preview/testing and read-only remote verification remain allowed. Acceptance: Authority expresses this distinction, no remote write occurs in a normal work round, status labels accurately distinguish local accepted versus published. Reason: reduce avoidable CI builds, version churn and diagnostic ambiguity; frequent pushes are a plausible contributor but are **not a proven root cause** of past product problems.

## D0p — A high-scoring Care Guide summary must survive its own five-action cap (2026-10-30)

Real first divergence `stress-care18-pecking`: exact Care18 summary was sixth in raw ranked results but five higher-scoring same-guide action siblings consumed the max-five group slots; generic 'lexical_recall' classification was misleading because lexical score and canonical source match were correct. For a source-backed canonical summary whose **own score >=10**, reserve one of that Guide's five existing slots so action snippets cannot silently suppress the Guide entry. Keep first emergency separation action, no global score change, no new source authority or compatibility route changes. Strip only explicit negated chasing/biting/scale-loss phrases before synonym expansion; present attacks after past negation must remain eligible. Distinguish 48-case stress recall coverage from real-world recall; still require action-source human signoff separately. Leave Production untouched until broader gate and release approval.

## D0o — Acute mixed-symptom questions must retain the first safe action of each already-matched Care Guide (2026-10-30)

Correcting `care_09` title from unqualified `严重缺氧` to urgent symptom triage exposed a genuine downstream retrieval regression: the old expansion inferred `严重缺氧` and a second guide's critical oxygen-action ranked just outside Top8 under lower-value warning siblings. Restore exact *lexical* symptom/air-pump synonyms without diagnosing low oxygen from gasping. For already-matched high-risk **two-summary** queries, reserve each Guide's first relevant candidate action ONLY if existing source metadata allows `executable/direct_answer`, within bounded TopK and without modifying scores or evidence authority; do not fabricate another Guide from a negated observation. Preserve user's mixed cloudy-water + gasping semantics in real max-6 context; guard by 3 positive/6 negative holdouts and actual zh/en 390px local Playwright verification. This is a retrieval safety correction, not authorization of treatment or wider ranking redesign.

## D0n — Remove visible fixed-percent emergency advice after evidence check (2026-10-30)

The prior `care_09` fixed 20% replacement survived UI visibility even though the execution permission was correctly gated. Merck aquatic-environmental veterinary guidance identifies surface piping as **symptom**, not a unique oxygen/ammonia diagnosis, and makes ammonia water changes contingent on chemistry and source-water quality; the original universal 20% and 'lights reduce heart rate' assertions are unjustified. Fix the first upstream content divergence instead of only hiding the step: change ONLY current `care_09` guide zh/en title/condition and step3 title/how/why to urgent aeration, measurement, conditional water care and veterinary escalation. Route gasping follow-up by symptom intent, never by generic 24h fallback. Retain the fixed-fraction positive imperative detector for future unsafe content, but after rewriting this action as lower-risk conditional measurement do not misleadingly keep it blocked. 3 outstanding dose/treatment steps remain review-required, all 203 actions unsigned. Keep historical snapshot immutable and original care09 Step3 watercolor image held; sync the consolidated Antigravity prompt, do not generate art or alter Compatibility.

## D0m — Unreviewed fixed-percent emergency water replacement needs action-level review (2026-10-30)

The actual `care_09:immediate:3` said `换出20%水体` and was marked executable because the old numeric-treatment detector omitted `换出`. The exact positive imperative, not merely the presence of a number or the illness topic, is the first divergence. Add a narrow clause-aware affirmative proportional-water-change detector, while preserving negated warnings, retrospective observations, and routine testing. Until an exact reviewed source and clinical signoff exist, this step may appear as unverified but cannot be promoted into an executable direct RAG answer or completed in the existing interactive Guide. Content is NOT silently rewritten; a separate evidence-backed product decision is needed to replace its wording. Do not label the other 199 executable/draft actions 'medically reviewed'. Deliberately regenerate the `care_09` action status fingerprint only after confirming no other Guide version changes.

## D0l — Page-level source evidence must be scoped to an exact action, never broad bibliography (2026-10-30)

For `care_10`, extract actual FA006 PDF page 5 text instead of treating generic candidate citations as clinical support. The paper's warm 75–79°F condition describes a salt-treatment context, **not** a universal 24–26°C prescription. The paper's 4–5 g/L saline bath for 7–10 days explicitly depends on target fish tolerance/environment; the copper/total alkalinity prohibition has direct source text. Store original Guide SHA, current action text, citation ID, original and resolved PDF URL, source-text SHA and original page locator with short quoted excerpt, plus `contextual` / `conditional` / `direct_core` support scope and explicit review gap. The reviewer worksheet must reject source or Guide version drift but never auto-approve the treatment. Old unversioned `care_19` review artifact must remain unchanged, and non-researched Care10 actions remain visibly unverified. 203 professional actions still unsigned; no user-facing treatment/risk rules changed.

## D0k — PDF source migration must preserve document identity (2026-10-30)

Five UF/IFAS old PDF source URLs respond with an institutional HTTP301 domain migration. Do not broadly enable redirects or silently rewrite approved citation identifiers: a PDF-only checker accepts exactly `edis.ifas.ufl.edu/publication/FA###/pdf` to `ask.ifas.ufl.edu/publication/FA###/pdf` for the same ID. Require PDF MIME and signature, first-page original title, bounded PDF.js text extraction and a separately stored resolved URL + source-text SHA. Adopt maintained Apache-2.0 `pdfjs-dist@6.4.299` (dev-only) instead of the broken local Swift PDFKit SDK integration. A moved/unchanged document does not verify individual Care advice or confer professional review. Network failures must never overwrite a valid baseline.

## D0j — Web page availability does not prove original citation identity (2026-10-30)

Keep source-watch snapshots only for a page that can be retrieved as a bounded complete HTML response and associated with the ORIGINAL citation title and primary article text. This matters because the exact old RSPCA citation path now responds with a different title (Choosing an Aquarium for Pet Fish), even though HTTP 200 and fish content are present; preserve that candidate as an identity HOLD rather than rewriting the original source/title. Several Merck scientific articles exceed 512 KiB of chrome; the narrowly bounded one-source hard size cap is raised to **1 MiB**, not opened to unconstrained bulk fetching. Persist 15/18 successful HTML source baselines, retain FDA network failure and Oklahoma State 403 as separate HOLDs, and require real per-action review for ANY later changed evidence claim. Source identity is not source clinical endorsement.

## D0i — Source content drift is a bounded observation, not a clinical conflict (2026-10-30)

Derive a deduplicated list of 26 URLs from current 203 Care action candidate citations (no manually maintained shadow whitelist); keep all binding gaps visible. Probe only one trusted HTTPS HTML source per manual run with a strict body limit/timeout, no redirects or provider calls, and reuse ETag/Last-Modified to reduce cost. Hash normalized primary article content, retain explicit first baseline and compare future content to it. A 304 or same hash means unchanged; first source observation, a blocked/large/PDF/untrusted page or a page drift is **not** a new treatment recommendation. Changed source maps to affected Guide versions and action IDs for a scoped reviewer, never batch-invalidates all 34 Guides or supersedes canonical actions. Do not overwrite stored snapshots on drift. Existing open-source `changedetection.io` precedent demonstrates article-content filtering/notification patterns, but we avoid its Python/Docker infrastructure or unneeded dependencies for 26 low-rate sources. Real Merck first baseline and recheck were verified locally; this does not certify other references or production monitoring.

## D0h — External search contradictions are not automatically Care action contradictions (2026-10-30)

An external evidence `claimSupport=contradicts` label is scoped to the original search question. To place any source update into current Care review, require **explicit action-level potential-conflict mapping**, an exact current action text + Guide SHA256, URL-trust verification and a server-fetched quote/document URL plus published-date provenance. The resulting packet is a review-only unverified candidate; no automatic action rewrite, source promotion, treatment approval, or automatic withdrawal. Stale actions, ambiguous mappings, untrusted or undated source claims remain distinct HOLD cases. Source update monitoring and human-verified supersession remain separate OPEN tasks; avoid generalizing this fixture route into a claim of current live detection.

## D0g — Fingerprint the exact active 34 Care texts and candidate references, not clinical approval (2026-10-30)

The only source of Care Guide text used in current UI/RAG is `latestCareGuideCatalog`, 34 active keys; historical 41-topic content has no reliable per-key replacement mapping. Track each current zh/en guide's immutable text identity with SHA256 and separately fingerprint exact action text/candidate source IDs/review gates. Version generation is deliberate and release-time comparison fails on changed text or references. The same text fingerprint propagates into that Guide's summary/actions so a retrieved chunk has a traceable active guide version. Neither a manifest entry nor a candidate citation grants source/medical review; store missing external published/reviewed date and predecessor as unknown, never guessed. Exclude image URLs from text versions so independent Antigravity art changes do not falsify advice revisions. Leave 203 unsigned Care actions and deterministic Compatibility untouched.

## D0f — Preserve actual field review timestamp in RAG, without inventing expiry (2026-10-30)

Use the existing `KnowledgeFieldEvidence.reviewedAt` and `sourceIds` for each canonical reviewed species fact as per-unit RAG audit provenance. Do not convert timezone-aware timestamps to guessed local calendar dates and never treat a human review time as an article's publication date, end-of-validity, or version-supersession authorization. This metadata is read-only: no score or authority change and no effect on the deterministic Compatibility engine. The 819 species fields can be audited; current Care/citation/Compatibility unit-date gaps remain unknown and cannot receive fabricated timestamps. Revisit specific claims only after a credible conflicting source, explicit replacement version, or field-specific review decision.

## D0e — Explicit research freshness is distinct from stable canonical facts (2026-10-30)

Aqua treats explicit newly published research/guidelines as a *request for source-date verification* even when named-species canonical facts have high retrieval scores. It routes that subset to risk-tier external evidence, preserving ordinary `现在/目前` aquarium-state facts, old Guide search and deterministic Compatibility. External sources require an actual page `article:published_time`/`citation_publication_date`/`dc.date.issued` meta tag fetched by Aqua's server; a model or provider cannot self-claim a date. The source must have valid nonfuture day, and if the user names a research year it may not predate that year. On absence of verified date, hold the claim and tell the user exactly what cannot be confirmed. A date proves an individual page's declared publication, **not global newestness or canonical knowledge supersession**. Do not invent a recency expiry for the existing 34 Care Guides or Species and Compatibility facts without field-specific evidence and a frozen-surface review.

## D0d — Contradictory live source evidence cannot authorize an answer (2026-10-30)

Local external evidence acceptance now fails closed when any directly relevant trusted-or-authoritative passage is tagged `contradicts` in the same question's evidence batch, even if another passage is tagged `supports`. This holds the evidence for review and refuses an automatically definitive result; high-risk questions remain safe guidance, low/medium remain unresolved. Only trusted/authoritative *direct* contradictions veto; untrusted and context-only passages cannot. Preserve canonical-first policy and no auto-review. This is explicit contradiction metadata gating, **not** proof that semantic conflicts, outdated prebuilt knowledge or webpage dates have been checked; those remain open.

## D0c — Scoring-only active maternal-to-fry bite synonym (2026-10-30)

Normalize positively observed mother/adult `追着鱼苗/小鱼咬` to the existing evidence term `追咬` **only inside lexical unit scoring**. Global expansion changed the Care routing filter and removed named-species facts, so it is forbidden here. The `小鱼`→`鱼苗` scoring synonym additionally requires recent birth in the user's own query. Negated or benign pursuit must not gain risk evidence. This changes no original question, domain filter, 10-point answer admission threshold, reviewed source execution gate, Guide content or deterministic Compatibility. A Guide link means retrieved evidence navigation, not professional approval.

## D0b — Mixed species-fact and Care answer context (2026-10-30)

When a named species matches multiple factual units plus maternal/fry Care summaries, enforce the existing review and minimum keyword score threshold before synthesis. Use only narrowly observed feeding-intent synonyms to repair missed Care recall; a full Guide title in query expansion can distort Top8 and is rejected. Two-guide answer context may include at most six reviewed/eligible units; only Guides actually admitted can appear as `open_care`. Maintain the unchanged 10-point threshold, species-only source order, deterministic Compatibility and unreviewed Care action limits. A retrieved guide ranked Top8 but below threshold is an explicit evidence gap, not a completed RAG result.

## D0a — Evidence-first colloquial Care retrieval correction (2026-10-30)

Aqua P1 improves limited phrase-to-canonical-Guide mapping only after failure-first tests. Route concrete fish/tank/equipment symptoms into aquatic domain without making creative-writing or cooking prompts aquatic; reserve Compatibility for actual mixing/adding-species queries, not every sentence ending `可以吗`. Negated absent symptoms must not be positive retrieval signals; specific quantified unreviewed salt/chemical dip treatment cannot be promoted to a canonical answer. Expansion adds user-described lexical synonyms only, never doses, illnesses or medication instructions. RAG may link to a Guide solely as navigation, not approval. 34 current Guides + 12 adversarial and older 25+48 test cases are regression fixtures, not population accuracy. Multi-guide saturation remains a known open problem to solve separately, without global top-K shortcuts.

## D0 — Care Q&A is additive to traditional Guides (2026-10-30)

Keep the old Guide keyword search, categories, favorites, scene explorer, and 34 canonical Guides intact. Add a separate explicit Ask Aqua action using the existing server-side bounded `/aquarium-qa/ask` and a classic Search Guides action that does not invoke AI. Link a completed Q&A answer to a Care Guide only when a current canonical Care unit actually entered the authorized answer context; a deep link grants no reviewed status or prescription authority. No embedding migration, no automatic Production activation, and the deterministic Compatibility engine remains frozen. Next review step-level retrieval precision and action evidence in P1.

## D1 — Compatibility is deterministic; AI is explanation-only

**Decision:** canonical Compatibility verdicts come from reviewed deterministic rules/facts.

**Why:** the product must be reproducible, sourceable and regression-testable. LLM output may help explain or research, but cannot silently change safety decisions.

## D2 — New species use fact/taxon onboarding, not pair-pack authoring

**Decision:** new species enter through identity resolution → reviewed species/taxon facts → targeted missing-field evidence → deterministic evaluation.

**Why:** pair-by-pair packages do not scale and cause combinatorial maintenance.

## D3 — Minimal ordinary-user input is the default

**Decision:** tank size + current livestock + candidate species should produce a useful result whenever authority permits.

**Why:** many users do not know pH or exact temperature and may not own test equipment. Missing fields should block only when they can change the verdict.

## D4 — Primary output is one decision, one reason, one action

**Decision:** multiple risks remain ordered internally; the user sees only the current highest-priority action first.

**Why:** flattening every warning makes the decision harder to understand and makes hard blockers look equally fixable.

## D5 — Numeric recommendations must be sourced

**Decision:** when a tank/group/environment threshold is known, state the actual reviewed threshold. Otherwise do not invent a number.

**Why:** “换更大缸” is not actionable, while fabricated numbers are unsafe.

## D6 — Evidence is field-specific

**Decision:** identity/taxonomy evidence and husbandry evidence are separate. Search pages are discovery, not authority.

**Why:** a source that proves a scientific name may not prove temperature, diet or social behavior.

## D7 — Variant inheritance is conservative

**Decision:** safe lineage/morph inheritance may reduce duplicate research, but unresolved trade names, hybrids and morphology/behavior-risk variants fail closed.

**Why:** “same base species” does not guarantee every decision-relevant field is identical.

## D8 — Care Guide uses four interaction templates

**Decision:**

- procedure;
- careChecklist;
- diagnosis;
- knowledge.

Routing is semantic/content-based, not an ID whitelist.

**Why:** a water-change procedure, a disease-like symptom, fry care and a KH explainer should not all be rendered as the same article.

## D9 — Care is action-first and progressively disclosed

**Decision:** step-by-step care shows one current action; knowledge shows key takeaways first; evidence/details stay secondary.

**Why:** the user's job is usually to act correctly, not to read the maximum amount of text.

## D10 — My Aquarium and My Collection have different time horizons

**Decision:** My Aquarium = now; My Collection = accumulated personal history.

**Why:** repeating current tank status in both places weakens the reason to use Collection.

## D11 — Unknown remains unknown

**Decision:** evidence ceilings, unresolved identity and genuinely decision-critical missing inputs remain explicit boundaries.

**Why:** lack of evidence is not evidence of compatibility/safety.

## D12 — Production is a separate authority/release decision

**Decision:** local success does not automatically authorize commit, migration or deploy.

**Why:** current work often intentionally stays local while Production remains a verified rollback anchor.

## D13 — Preserve dirty worktrees and historical branches

**Decision:** never clean/reset/wholesale-merge merely to simplify the workspace.

**Why:** this repository contains intentionally preserved recovery/authority history and concurrent local work.

## D14 — Prove root cause before broad change

**Decision:** every reported problem must go through symptom → first divergence → proven cause before any broad refactor, redesign, data regeneration, architecture change or bulk migration.

**Why:** AI can generate plausible explanations very easily. Plausibility is not proof. Broad changes made from an unproven hypothesis create regression risk, destroy useful evidence and often fix downstream symptoms while leaving the actual failure source intact. When proof is unavailable, the correct action is a small reversible diagnostic experiment, not a large implementation change.

## D15 — Natural-language collaboration is translated into project authority

**Decision:** the user is responsible for expressing desired outcomes, observed problems and acceptance/rejection; the AI is responsible for classifying the message, diagnosing the system, translating intent into product rules/tasks, and maintaining Project Authority. `推进` follows the fixed close-one-problem workflow in `RULES.md` / `.ai/WORK_PROTOCOL.md`.

**Why:** requiring a non-engineering product owner to pre-diagnose root cause or prescribe files defeats the purpose of AI-assisted development and increases scope drift. Explicit classification, conflict detection, frozen-surface protection and end-of-round cognition updates make natural-language development reproducible across sessions.

## D16 — Explicit long-term holds close workflow debt without pretending identity is known

**Decision:** when an identity target has no new qualifying object-level provenance, the product owner may explicitly adjudicate it as a long-term hold. That removes it from active launch-blocking workflow debt only if the runtime identity remains fail-closed, candidate taxa remain hypotheses, no held identity creates husbandry/Compatibility authority, and a precise reopen condition is preserved.

**Why:** otherwise terminal unknowns remain permanently counted as unfinished work and cause repeated AI research loops. Closing the workflow must not be confused with resolving the biological identity.

## D17 — Exact identity resolution is object-specific and does not carry husbandry with it

**Decision:** trade/common-name similarity or taxonomic synonymy alone cannot resolve an exact catalog object. Direct object-level evidence—or an explicit specialist identifier such as a reviewed L-number mapping—may supersede a historical identity hold. Once identity is resolved, husbandry fields are re-evaluated independently rather than inherited from legacy raw metadata.

**Why:** identity certainty and care/Compatibility authority are different evidence questions. This prevents both false identity promotion and the opposite failure where a valid identity correction silently legitimizes old template husbandry.

## D18 — Retire the legacy 41 Care topics; the Antigravity 34 Guides are canonical

**Decision:** the active Care catalog is exactly `care_01`–`care_34`. The former 41-topic `qa_gen_*` / legacy `guide_*` catalog is deleted from active product/runtime rather than retained as a compatibility layer. Each canonical Guide owns its bilingual text, cover, three step images and step `how/why` copy as one unit. Current interaction intent is 32 procedure + 2 careChecklist; Diagnosis remains a separate capability. Runtime publication overlays may only replace an active 34 key and may not append historical unmatched records.

**Why:** the 34-guide Antigravity work was already the completed user-facing text+image authority. Keeping the 41 topics as a second content layer caused later engineering to pass against the wrong catalog and made it possible to pair new visuals with old copy. A single canonical catalog removes that ambiguity while preserving later checklist, diagnosis-engine, repository and history capabilities. Physical deletion or SEO migration of historical Production/Admin records is a separate explicitly scoped operation.

## D19 — Care candidate-source binding is explicit and separate from review

**Decision:** every canonical Care action keeps a durable candidate-source binding keyed to its exact current action text. Runtime keyword/source matching may discover fallback candidates, but it is not accepted as a canonical binding and cannot grant `reviewed`. Any action-text change invalidates the old binding until a deliberate rebinding step is run and the evidence audit passes. Candidate binding and factual review remain separate states.

**Why:** the canonical 34 Guide text was already aligned, but recomputing citations from keywords at runtime allowed source attribution to drift silently when content changed. Freezing candidate attribution per action makes drift observable without pretending that a candidate source has been line-by-line verified.

## D20 — Aquarium Q&A uses Domain-Routed RAG with evidence-gated fallback

**Decision:** Aqua's Q&A layer will route by domain before retrieval. Aquarium-domain questions should continue through canonical knowledge retrieval even when the fixed Guide catalog has no direct entry; non-aquarium questions are `out_of_scope`. Runtime answers use four modes: `kb_answer`, `evidence_answer`, `safe_guidance`, and `out_of_scope`. Canonical Aqua knowledge is searched first. Low-risk in-domain gaps may use trusted external retrieval; high-risk care/treatment gaps require authoritative evidence retrieval and remain subject to existing Care evidence/execution gates. External retrieval never auto-writes canonical knowledge. Meaningful in-domain misses become Knowledge Gap records and may later be promoted only through the normal reviewed knowledge-authoring process.

**Why:** the current 34 Guide catalog is intentionally curated rather than exhaustive. Treating every miss as refusal would make Aqua brittle, while sending every miss directly to a free-form LLM would break the product's evidence boundaries. Domain routing + canonical-first retrieval + risk-aware fallback preserves useful coverage without weakening safety or turning Aqua into a general chatbot. It also creates a user-demand-driven knowledge growth loop instead of requiring every aquarium question to be pre-authored in advance.

## D21 — Retrieval preserves auditable knowledge units; infrastructure selection is eval-driven

**Decision:** the first RAG implementation boundary is a provider-agnostic Retrieval Unit contract, not a vector database. Canonical units are `care_guide_summary`, `care_action`, `species_fact`, `compatibility_fact`, and `evidence`. Care actions retain review/execution/evidence state; Species units retain field-level provenance; Compatibility units are supporting/explanation facts only and never replace deterministic verdict authority. Retrieval is designed as metadata filtering → lexical/keyword + semantic recall → reranking → authority/execution gate. Ambiguous-domain prompts ask one minimal clarification before any external retrieval. Infrastructure/provider selection is deferred until deterministic baseline retrieval can be measured against the RAG eval set.

**Why:** Aqua already has more precise authority boundaries than a generic document corpus. Flattening whole Guides or species pages into nearest-vector chunks would erase those boundaries and allow semantically similar but unsafe actions to leak across water type, disease or review state. Evaluating the contract before adding infrastructure keeps the system measurable and prevents tool choice from dictating product logic.

## D22 — GitHub promotion occurs only after local acceptance

**Decision:** Aqua changes are implemented, debugged and accepted locally first. Only after the relevant local regression/build/diff/acceptance gates pass may the change become eligible for GitHub commit/push/PR, and existing explicit authorization for Git operations still applies. GitHub must not be used as the environment for discovering whether unfinished work functions.

**Why:** promoting partial work before local acceptance makes remote history carry unverified states and encourages validation to happen after publication. Keeping diagnosis and acceptance local preserves the project's evidence-first workflow and gives GitHub a clear role as a promotion/version-control boundary rather than a substitute test environment.

## D23 — Do not add semantic query expansion; preserve keyword recall and evaluate bounded reranking first

**Decision:** the current RAG implementation path keeps deterministic metadata-filtered keyword Top-K as the canonical candidate generator and treats LLM reranking as an optional bounded ordering layer. The reranker may reorder only an immutable candidate ID set and cannot decide KB hit/miss, domain/risk/external policy, Care review/execution authority, or Compatibility verdicts. LLM semantic query expansion is not adopted after the V0 experiment; true embedding-based semantic retrieval remains an unevaluated future experiment, not a required infrastructure choice.

**Why:** on the current 11 retrieval-target cases, keyword retrieval already achieves Recall@8 1.000. Semantic query expansion reduced Recall@8 to 0.818 and MRR to 0.366, and sampled rewrites injected unsupported concepts. RRF over original + rewritten queries preserved Recall but reduced MRR to 0.436. In contrast, bounded reranking of the unchanged keyword Top-8 raised MRR from 0.685 to 0.932 in two seeded temperature-0 runs with 100% exact-order and expected-rank agreement while preserving all deterministic gates. Adding a vector stack before demonstrating a recall gap would therefore solve an unproven problem and add infrastructure cost without current evidence.

## D24 — Reranking is an optional fail-safe ordering layer, never a retrieval or authority layer

**Decision:** the bounded reranker receives frozen projections of deterministic Top-K candidates and may return only a preferred ID order. Unknown/duplicate IDs are ignored, omitted canonical IDs are restored in original order, and provider failure or an all-invalid response falls back to deterministic keyword order. Reranking cannot change candidate membership, canonical hit/miss, domain/risk/external policy, Care review/execution authority or deterministic Compatibility verdict authority. No provider is selected or wired into user-facing runtime yet.

**Why:** the 48-case stress run first proved that deterministic lexical routing/recall can reach Domain/Risk/External/CanonicalHit 1.000 and Recall@8 1.000 without semantic expansion. On 33 stress retrieval targets, reranking then improves ranking quality from MRR 0.832 to 0.913 with two-run exact-order stability 1.000 while preserving candidate identity. This makes reranking useful as a degradable presentation/relevance layer, but not trustworthy or necessary as a source of knowledge or safety decisions.

## D25 — External retrieval policy is not external evidence; Answer Mode resolves in two phases

**Decision:** Answer Mode selection is split into deterministic pre-answer planning and post-retrieval resolution. `trusted` / `authoritative` are retrieval policies, not proof that evidence exists. Canonical hits finalize as `kb_answer`; out-of-domain finalizes as `out_of_scope`; ambiguous domain asks one clarification and has no answer mode. A low/medium canonical miss stays pending `evidence_answer` until supported trusted-or-better evidence actually returns. A high-risk canonical miss fails closed immediately to `safe_guidance`; it may upgrade to `evidence_answer` only after supported **authoritative** evidence returns. Compatibility intent always retains `deterministic_only` verdict authority from the route, regardless of retrieved supporting-unit ranking.

**Why:** the previous eval seed encoded final expected modes, while the implemented baseline only knew which external evidence tier should be requested. Treating a fallback policy as a successful retrieval would fabricate evidence availability and could turn a high-risk miss into an unjustified evidence answer. The two-phase contract keeps routing facts, evidence results and final answer authority distinct and is fully deterministic/testable before any external-search provider exists.

## D26 — External providers supply candidates; Aqua owns source trust and evidence sufficiency

**Decision:** a future web/search provider may return candidate sources and query-related excerpts, but it may not self-declare `trusted` / `authoritative`, mark content reviewed, or directly choose `evidence_answer`. Aqua resolves source tier through locally governed provenance/host policy, treats unknown hosts as untrusted, and only counts evidence that is both directly relevant to the current query and explicitly supports the current claim. External evidence remains `external_ephemeral`, `reviewStatus=unknown`, `citation_only`. High-risk authoritative policy requires at least one locally resolved authoritative direct-support item; trusted-only/background/contradictory/malformed/provider-failure results remain fail-closed.

**Why:** the first local contract still accepted provider-supplied source type, which meant a bad provider could indirectly self-promote an ordinary page into authoritative evidence. Independent review caught this before acceptance. Moving trust resolution into Aqua closes that authority leak and follows established RAG provenance patterns without introducing a new retrieval framework or dependency.

## D27 — Real external retrieval uses multi-source discovery, but Aqua owns query scope, relevance and evidence authority

**Decision:** the local real-network fallback uses a bounded discovery chain rather than trusting one search model/service. Non-English aquarium questions may be converted to a concise English search query only through translation-preserving normalization; deterministic guards reject newly introduced treatment/drug/dose/diagnosis concepts. Tavily keyless search and Europe PMC metadata search provide real-URL discovery paths, with Bailian Responses/legacy discovery retained only as degradable fallback. Search results must pass an aquarium-topic relevance gate before fetch. Regardless of discovery path, source trust remains Aqua-owned and every answer-facing evidence item still requires server fetch plus verbatim query-relevant support; provider snippets/ranking/generated URLs never grant evidence authority.

**Why:** real-network testing exposed three distinct failure modes that a single provider abstraction hid: a search-enabled model generated a plausible but nonexistent Merck URL (404); an authoritative NIH result was about human cardiac sleep rather than fish; and individual external services had transient connection/latency failures. Multi-source discovery reduces availability dependence, while separate query-scope, topic-relevance, source-trust and verbatim-evidence gates prevent availability fixes from weakening epistemic safety. The resulting live smoke passes both low-risk and high-risk positive cases while keeping an insufficient high-risk septicemia case fail-closed.

## D28 — User-facing Q&A is server-owned grounded synthesis, not a browser free-form assistant

**Decision:** `/api/v1/aquarium-qa/ask` is the single user-facing execution point for Aqua Q&A V0. Domain routing, canonical retrieval, external-evidence fallback and Answer Mode resolution run before generation. The answer generator receives only permitted canonical units and already-qualified external evidence; `review_required` Care content is excluded from executable grounding, Compatibility intent returns a deterministic-Compatibility handoff instead of an LLM verdict, and `safe_guidance` is produced deterministically when high-risk evidence is insufficient. The Search page exposes Q&A only through an explicit `Ask Aqua` action. The public endpoint is bounded to 20 requests/IP/hour.

**Why:** the pre-existing browser assistant serialized broad `fishData` into a generic model prompt and was not connected to the accepted RAG runtime at all. Wiring the UI directly to that path would have bypassed the newly proven authority gates. Server ownership centralizes trust/execution policy, source provenance, model cost protection and future Knowledge Gap capture while keeping the browser as presentation only.

## D29 — Knowledge Gap is an audited review queue, not self-learning canonical writeback

**Decision:** in-domain canonical misses may be recorded as Knowledge Gap observations using deterministic NFKC/exact-topic normalization, an atomic unique `normalized_topic` upsert and recurrence/risk/outcome priority. High-risk gaps enter review immediately; other gaps enter `queued_for_review` from the third occurrence. Automatic logic may aggregate and prioritize only. `promoted` is an admin-reviewed workflow state that requires a review note, reviewer and canonical promotion reference; it does not create or update canonical Care, Species, Compatibility or Evidence records. Persistence is server/service-role-only, best-effort, and disabled unless `AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE=enabled` after the migration is applied.

**Why:** letting runtime misses automatically become canonical knowledge would create a feedback-poisoning and authority-bypass path, while LLM semantic clustering could incorrectly merge superficially similar disease/species questions. Exact deterministic aggregation is intentionally conservative. The queue gives recurrence and safety risk operational value without allowing retrieval/search output to self-author Aqua's knowledge base, and persistence outages cannot degrade the user's answer.

## D30 — Knowledge Gap Production activation uses a pinned single-migration guard

**Decision:** Production activation for Knowledge Gap must not use broad `supabase db push`. The release uses a dedicated guard pinned to the Aqua Production project ref and the SHA-256 of `20261027123406_aquarium_qa_knowledge_gap_queue.sql`. Read-only preflight classifies Production as pristine, already-applied/verified, or partial/drifted; partial/drifted is a hard stop. Authorized execution may apply only the single guarded migration and record only its migration-history version. Persistence remains disabled during migration verification and is enabled later through the centralized API config flag in a separate Production environment/deploy step.

**Why:** the repository contains deferred historical migrations, so a generic push could silently expand scope. Separating schema activation from runtime enablement provides a fast containment path: disable the feature flag first while leaving the additive table/RPC intact. Pinning project ref, migration fingerprint, ACL/RLS postchecks and a one-time execution token prevents accidental execution against the wrong project or a drifted migration.

## D31 — A symptom-led Care title must not assert an unconfirmed disease

**Decision:** for observed abnormal spinning/spiraling, present symptom-triage wording and qualified diagnosis, not definitive whirling disease/vestibular injury. When authoritative evidence proves the published fixed-depth, arbitrary water-change percentage and vitamin recipe lack general applicability, withdraw those three user-facing treatments and their misleading images rather than leaving permanent view-only directions. Replace with user-executable low-risk observations/data gathering/referral, while keeping the retired high-risk phrases in the review predicate and audit history. Do not count candidate source discovery as human action approval.

**Why:** the Merck fish environmental disease evidence describes spinning as a possible ammonia-toxic sign, while MSD describes specific Myxobolus cerebralis whirling disease in a distinct salmonid/pathogen context. A visual symptom cannot settle either cause; showing clinical certainty can misdirect treatment. A change to current symptom text can also change canonical next-action provenance and must regenerate candidate bindings without promoting them.

## D32 — Evidence-incompatible illustrations must be removed from the active action flow

**Decision:** a medical/Care step image that directly teaches an unapproved fixed regimen may not stay visible simply because a warning appears above it. Preserve the original file and source metadata for audit, but remove it from active UI until the corresponding safe action has a checked, aligned replacement. Observation/water-check/referral actions may be recorded as completed while draft; do not thereby claim clinical source signoff. For `care_29` this affects exactly the three archived 15cm, 1/3-change and B-vitamin illustrations, not the general 34 Guide image inventory or unrelated approved UI.

**Why:** the old illustrations explicitly label the misleading numeric/vitamin action, contradicting the corrected safe triage text. Replacing treatment with diagnostic observation without withdrawing the images would reintroduce the same first divergence through visuals.

## D33 — Bilingual textless triage diagrams with preserved historical provenance

**Decision:** `care_29` alone uses distinct textless static SVG illustrations for symptom recording, water-and-equipment checks, and recheck/referral. The current step image pointer and Chinese active_image_path refer to new art; historical 15cm/one-third/vitamin JPEGs and hashes remain unchanged and excluded from live pages. Localized caption supplies diagnostic caveat; diagrams must never inject new treatment data. No impact on other 33 Guides or human source approvals.

**Why:** photos/graphics with unsupported fixed medical procedures undermine corrected written guidance. Corresponding nonverbal diagrams avoid translation inconsistencies and permit step-specific browser verification.

## D34 — User watercolor style rejection supersedes technical SVG acceptance

**Decision:** the temporary `care_29` SVG diagrams failed the user's reference-series style and layout standard despite correct image paths and safe step content. Do not display them in the active Guide until actual Antigravity artwork is compared side-by-side to 5–8 real existing watercolor Guide illustrations and approved against painterly textures, composition, object proportions and layout. Keep current safe text-only steps and a short localized visual HOLD notice. Preserve SVG drafts and the original 15cm/one-third/vitamin JPEG archive; do not repurpose either as final. No change to other 33 Guides or Care action authority.

**Why:** a technical image-load test is not visual acceptance. User-rejected art cannot be counted as completed design work; D33 remains an image-content safety rule, but its implicit stylistic sufficiency for `care_29` is superseded.

## D35 — Measured warning is not an accepted clinical warning

**Decision:** keep exact real-mobile observed baseline for the 22 previously unmeasured Guides and compare with current output; count Guides as focused UI-accepted only after source-bounded, bilingual regression, otherwise mark measured-but-pending and retain cases for relevance/source adjudication. A generic English warning is evidence of a product-quality issue, not automatically medical harm. No cross-Guide hardcoded treatment recommendation or 203-action review approval.

**Why:** warning-keyword matching produced generic English and irrelevant Chinese treatment suggestions. We need a falsifiable first divergence and a stable denominator, not silently converting any page visit into a PASS.

## D36 — Stop unreviewed Care34 electrical probing and vitamin/bone-meal execution

**Decision:** because the current `care_34` canonical symptom guide shows an electrical test probe at a submerged pump and automatic supplement feed-mixing without action-level approval, preserve original assets for audit but withhold those first two images, instructions and completion in the active bilingual stepper pending source safety review. Add context+actual-intervention execution gate; keep its unrelated third comfort step and frozen Care/Compatibility semantics. This is a temporary safety HOLD, not a diagnosis or instruction to use an alternative supplement.

**Why:** aquatic device manufacturers explicitly warn against do-it-yourself repairs around water; Merck notes many possible nutritional needs/causes and spinal deformity is not an automatic indication for unspecific supplements. This prevents users following a graphic before any specialist review.

## D37 — Correct Care34 at the canonical source rather than only hiding the UI

**Decision:** Retire the unsupported claim that visible spinal curvature proves electrical-injury spasm, inbreeding or specific nutrient deficiency; rewrite bilingual condition and first two steps into symptom history, safe device observation, species-appropriate complete-feed checking and conditional fish-health referral. Leave the third safe gentle-current step and other 33 Guides unchanged; keep the first two original contradictory images hidden and archived. The new low-risk steps may be marked done as observations, but must stay `draft` evidence. The original high-risk procedures remain blocked if reintroduced and RAG must not retrieve them as current care.

**Why:** Merck's fish nutrition/disorder references establish some nutritional causes but explicitly identify other skeletal-deformity causes. Earlier UI-only blocking still left unsupported treatment claims in canonical data, creating a source-level RAG and user-trust risk. Original watercolor art must be reworked separately; technical/source completion is not human veterinary approval.

## D38 — Fishless cycling must be test-confirmed; retire Care03 false-readiness artwork

**Decision:** A new aquarium may not be declared safe for fish because the filter ran for three days, water cleared after seven days, a set number of fish-food pellets or a starter-culture capful was added, or a fixed English two-to-three-week countdown passed. Replace canonical `care_03` bilingual instructions with source-bounded fishless cycling, repeated ammonia/nitrite testing, nitrate trends and gradual stocking only after a demonstrably stable cycle. Update Chinese source snapshot, RAG follow-up and final warning. Preserve all three original historical image binaries but hide them until new paintings match the corrected source and original-series aesthetic. Candidate sources cannot grant human review.

**Why:** RSPCA and Merck describe variable biofilter maturation with ammonia/nitrite chemistry; water appearance and elapsed time do not establish waste-processing ability. The first divergence was canonical source plus contradictory picture captions, not simply final-warning translation. Already-stocked-fish ammonia emergencies remain a separate workflow.

## D39 — Cloudy aquarium water is not an automatic bloom diagnosis or universal water-change recipe

**Decision:** Rewrite bilingual canonical Care04 condition and Steps 1–3 as symptom-first breathing/filtration/aeration checks, ammonia/nitrite/pH/temp/source-water tests and *conditional* source-matched water-quality responses with escalation; retire old mandatory one-day vs 48–72h fasting, one-quarter vs 25% changes and automatic booster/filter scrubbing. Keep all three original handwritten watercolor pictures byte-identical for audit, but withhold them from current English/Chinese pages until true matching images and captions pass design acceptance. Repair wrong fish-transport-bag avoidance explanation in this Guide only. Leave emergency ammonia treatment possible when measurements and chemistry warrant it. Candidate evidence remains unsigned; no existing reviewed result may be invented.

**Why:** Merck and RSPCA support measured water-quality triage and biofilter protection, not organism diagnosis from milky appearance. The user saw an ungrounded hard-coded response; the first divergence was contradictory canonical source plus mismatched original illustrations, followed by overly broad UI avoid-reason inference. Scope excludes frozen Compatibility and other Guides.

## D40 — Never equate 24-hour tap-water standing with removing chloramine

**Decision:** Canonical `care_21` routine water-change steps must use a water conditioner suitable for both chlorine and chloramine and consider free/total chlorine measurement, source-water parameters, species and stocking, without arbitrary universal one-quarter exchange or promising a five-minute/one-degree condition. Retire its original first two hand-drawn dated/fixed-fraction pictures from the active bilingual stepper, keep the valid original third slow-refill watercolor and all original file hashes for provenance. Scope Care21 warning and next-action to correct water-chemistry follow-up; do not project fish-transport-bag Avoid rationale into maintenance. Candidate evidence review status remains draft.

**Why:** Merck veterinary fish water chemistry and RSPCA Australia recommend conditioner for chloramine, a disinfectant that is more stable than free chlorine; evaporation can remove some free chlorine but is not a universal chloramine neutralization. Existing authoritative Step-1 picture taught an unsafe guarantee, and source was repeated in RAG. The first divergence is canonical instruction plus image, with a narrower generic Avoid-text bug; other Guides/Compatibility remain protected.

## D41 — Fish jumping rescue must distinguish an escaped fish from in-tank darting

**Decision:** Do not automatically catch/wrap a fish that is still in the aquarium, or prescribe placing an escaped fish at a high-flow filter outlet to force water over the gills. Current `care_25` bilateral steps prioritize gentle prompt water return for actual escaped fish, protect skin/gills, preserve adequate aeration, close tank escape gaps, and monitor balance, breathing, injuries, nitrogen chemistry and tankmates with conditional aquatic-vet escalation. Retire only old forced-outlet Step 1 and fixed-24h-darkness Step 3 pictures from active bilingual UI; preserve valid original anti-jump Step 2 art, and all 3 binary hashes for provenance. Do not confuse local engineering tests with clinical source signoff or final user visual acceptance.

**Why:** Original source and real drawings made a specialized, potentially dangerous technique a universal novice routine and ignored still-in-water fish and environmental causes. Merck/UK handling guidance and fish-vet water-flow guidance support contextual, minimal handling, not a high-pressure blast for all fish. This first divergence is the canonical Guide and its misleading embedded captions, not an isolated UI issue.

## D42 — A Care Guide cannot silently add livestock as an algae-removal procedure

**Decision:** Current `care_08` algae advice must not tell the user to purchase any preselected number of algae-eating fish, snails, or shrimp as a mandatory cleanup step, nor impose a universal five-to-six-hour light period. Keep material-safe glass/acrylic scraper Step 1 and selectively prune heavily affected leaves Step 2 with their original hand-drawn watercolor images. Use Step 3 to review photoperiod, direct sun, excess feeding, nitrate/phosphate and recurrence, with a separate Compatibility decision for any optional new animal. Preserve original historical animal-addition JPG SHA and pointer, but withhold the displayed Step-3 image until an authentic original-series aligned replacement passes visual review. Align bilingual canonical/snapshot, RAG and final-step warning, keep 203 actions pending without clinical review promotion.

**Why:** The original Chinese and English canonical instructions contradicted one another, and the original third embedded caption prescribed introducing shrimp and utility fish without tank volume, conditions, species identity, social grouping or feeding checks. Aqueon/ADA algae references favor determining light/nutrient causes, and Fluval/Practical Fishkeeping indicate Otocinclus social/husbandry needs. An aquarium maintenance article cannot override deterministic Compatibility authority. This repairs the first confirmed source/image divergence without changing the frozen Compatibility engine.

## D43 — Green water treatment must be conditional, nitrogen-aware and UV-safe

**Decision:** Only `care_07` bilingual green-water guide/source, its Chinese recovery snapshot, semantically relevant RAG follow-up and actual stepper warning are changed. Replace inconsistent 3/4-day forced blackout, maximum airstone/current, bare filter UV installation and automatic 30% change with observation of fish respiratory signs, filtration/aeration, ammonia/nitrite, light and nutrients; conditional manufacturer-rated *fully enclosed* UV clarification and rechecking chemistry after rapid algal dieoff. Keep all three original dated/high-flow/UV-open-filter watercolor JPGs unchanged for provenance but prevent them from misleading novice users until three genuine original-series caption-correct replacements pass user visual review. Never infer action evidence approval from engineering tests.

**Why:** Aqueon algae guidance identifies planted-tank blackout damage and sudden ammonia/nitrite rises on dieoff, UF/IFAS documents oxygen fluctuation, and a certified closed UV clarifier is optional. The earliest confirmed divergence was the contradictory authoritative bilingual Guide and printed original image instructions; generic RAG 24-hour fish-sickness fallback was a separate downstream mismatch. Does not affect frozen Compatibility/Species verdicts.

## D44 — Livebearer fry protection cannot require automatic maternal confinement

**Decision:** The `care_16` bilingual authoritative Guide/Chinese recovery snapshot now distinguish belly signs of possible pregnancy from confirmed imminent delivery and distress. Check maternal breathing, chasing, water and filtration before any transfer; provide dense plant shelter and consider a spacious, cycled nursery **for fry only when predation warrants**, or a suitable optional breeding setup. Do not require netting every gravid mother to a cramped floating double-chamber box or re-catching her after birth. Align semantically relevant RAG after-action and last bilingual warning to both maternal health and fry safety. Keep original three ink-and-watercolor dated captions/hash and file pointers for provenance but withhold the misleading box-confinement illustrations until genuine same-family caption-correct replacements pass user visual inspection; do not automatically mark any Care action medically reviewed.

**Why:** The first divergence was compulsory maternal capture in the authoritative source and original instructional pictures. Practical Fishkeeping cautions small traps may stress pregnant livebearers, while Merck and Aquarium Co-Op describe protecting fry via cover or suitable nurseries; both approaches can be contextually valid. No frozen Species/Compatibility rules change. This resolves the mother-versus-fry decision split, not all livebearer clinical decisions.

## D45 — Foam is not always contamination; retain valid Care06 art

**Decision:** Current care_06 source, Chinese snapshot, RAG follow-up and bilingual final warning must distinguish normal labyrinth-fish bubble nests and harmless filter bubbles from actual unwanted surface film. Allow gentle paper blot/cup scoop only in appropriate context, preserving their two matching original watercolors. Step 3 calls for species-compatible gentle surface motion and chemistry rechecks rather than a forced 1cm waterfall, arbitrary halving of feed or mandatory powered-skimmer purchase; withdraw only its old intense-waterfall art.

**Why:** Chinese/English source diverged; the third picture showed strong current that may stress slow-flow fish or damage normal bubble nests. Petco/Aquarium Co-Op/Chewy describe the distinctions. Two originals are good, so one replacement is enough.

## D46 — Audit all Care illustrations before ONE batch Antigravity prompt

**Decision:** ChatGPT does not generate or install art for this project. Every original Guide step image is registered by path/hash, current source text, UI display/hold, discrepancy, suggested corrected scene and numbered caption in `evaluation/product/care-illustration-remediation-registry.v1.json` and `.md`. Keep all archived originals, use actual eight-image series references, do not presume user acceptance of care29 candidates. Deliver one directly copyable Antigravity batch prompt **only after** remaining source/image reviews are confirmed; never force redraw of correct images. No image rendering success implies veterinary/visual approval.

**Why:** Previous one-by-one replacement attempts repeatedly missed the original watercolor family. One verified inventory prevents style drift, wrong captions and wasted repeated generation.

## D47 — Fry first food is species- and feeding-stage-specific; preserve reusable watercolor

**Decision:** Update only `care_17` bilingual canonical conditions/avoid/three steps, Chinese recovery snapshot, semantic RAG follow-up and source-bounded English/Chinese last-warning. Determine food according to developmental stage, presence of a yolk sac, free swimming, species and mouth size. Offer suitable small food such as infusoria/fry powder or suitable baby brine shrimp for larger fry; no universal second-day timing, boiled yolk feed, fixed droplet dose or rigid cleaning delay. Retire only original image Step1 explicitly mixing cooked egg yolk; retain original authentic Step2 pipette feeding and Step3 thin-tube waste removal illustrations, preserving all original files and SHA. Update one centralized 102-image registry with this one actual redraw needed and source-aligned originals separately marked from unsigned human approval. Continue no ChatGPT image generation; ONE batch Antigravity prompt only after other image/source audits.

**Why:** Merck Veterinary Manual's fish breeding coverage and Aquarium Co-Op fry food guidance distinguish livebearer fry from yolk-sac-dependent newly hatched egg-layer larvae, and food size from fry mouth size. The earliest proven divergence is the fixed egg-yolk day-two prescription in bilingual canonical source and Step1 printed image; no Compatibility change is relevant. Original Steps2/3 are actual family art depicting the revised safe generic action, so repainting all three wastes effort. Professional action approval remains 0/203.

## D48 — Species Detail 粗粒度养护分类与证据边界（2026-11-04）

**Decision:** 用户明确选择推进物种详情的“投喂法则与食物偏好”和“造景与水流建议”两个字段。目标是全目录可见的简洁分类状态，而不是为每个物种编写长篇指南。正向分类只使用现有 reviewed feeding/environment/space authority；特殊物种保留独立说明；植物和造景材料的动物投喂字段标记不适用。此阶段不展示常规投喂频率/份量细项，但不删除底层已核验数据。

**Evidence boundary:** 486/486 的来源/出处覆盖不代表 486/486 都有正向养护结论。不得从 raw legacy feedingProfile、模板、Google 搜索结果、身份边界或 reviewed_unknown 推导正向类别。25 个长期 hold 和 7 个形态敏感金鱼空间 hold 保持关闭；未知项必须显示明确状态，不能为了覆盖率强行填值。自然栖息资料不得自动升级成强制水族箱布置建议；水流只接受明确的流速/水流描述，避免 `current` 子串误匹配 `currently`。

**Scope exception:** 用户的本次明确请求只解除 Species Detail 这两个摘要块的 UI 冻结；其他 UI、Compatibility、RAG、Care、身份/分类学、Supabase 和 Production 仍冻结。仅本地修改与验收，不推 GitHub、不部署、不写数据库。

**Source licensing:** 不批量抓取或复制第三方养护网站。任何新数据导入前先确认 Aqua 是否商业化，并核实 FishBase/SeaLifeBase 的非商业许可与 Seriously Fish 的复用限制。


