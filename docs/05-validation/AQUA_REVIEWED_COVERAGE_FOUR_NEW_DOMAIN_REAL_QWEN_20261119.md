# Aqua G3 · 已审知识覆盖 + 四领域新问题真实 Qwen / Reviewer 验收（2026-11-19）

## 范围与结论
**只做既有数据库/知识源与运行链路连接，不建新知识库、不手工逐篇摘录，不晋升待审事实。** 本地项目 `/Users/chuchu/aquaguide-admin-content-v0`；当前main脏工作区须保留。全新 4 领域问题分别首次做 1 次 ModelScope Qwen/Express SSE；首答未被有效认可时，后一条用户新观察仅以先前 USER 原句作为诊断上下文发送，**不伪造已通过的 assistant 历史**；正式有效 History2 **0/4**。后仅对有明确证据的G1/检索路由修改进行一次针对性复验（不是随机抽到PASS）。
- **真实产品质量**：新题首次 0/4 有效首答；有效多轮 0/4。水质首次机器QA曾误报 PASS（错用鱼病原文），经Product source-to-task审核判 FAIL，此为严重误报证据。
- **实测**：四个领域均执行了首答与新观察诊断（4+4次）；修后水质两轮、水草两轮另各一次。所有非正式连续对话诊断必须带标记。
- **科学授权边界**：Reviewer只批准新生成主张的实际来源支持与条件，设备实体动作另行HOLD；Source已核URL或摘要相关性不是专家签核或因果支持。

## 1. 已有事实与检索的真实覆盖盘点
| 源层 | 数量 | 当前权限/缺口 |
|---|---:|---|
| canonical统一RAG索引 | **1715** | 其中1478 `reviewStatus=reviewed`包括用途不同的已审物种字段/兼容支持/引用，不可当成1478条专业养护因果 |
| 物种`species_fact`已审字段 | **819** | 已在统一索引（如水温pH/成长/行为；单字段≠疾病因果） |
| 已Review专业Care原子关系 | **2** | Merck持续攻击条件、Aqueon拥挤争斗风险；都已在canonical `care:professional:`并以原短引文接入DocumentFirst；**已审且可直接接线的遗漏项0** |
| pending Care action+guide | **237** | 203动作+34指南摘要；不可作为已审事实直接生成因果或操作建议 |
| 当前DocumentFirst已核英文短原文 | **30** | 4 staged audited/expert pending +16 publisher-captured +8 original-atom source-bound +2原Reviewed Care；**除2条Review Care外其余来源的身份/摘录核验不能升级为专家科学结论** |
| 原`CHECKED_GENERAL_FACTS`事实候选 | **31** | 现8条具既有atomic proof被文档池选入；**23条缺独立关系证明**。全部原`expertSigned=false`、`licenseReviewed=false`、`actionPermission=false`；绝不批量晋升 |

**分领域**：鱼健康、水质、水草、设备在30条现有原文中有相关候选，但本轮盘点没有找到遗漏在统一数据层之外、已经完成科学关系审核并具备来源/权限凭据的直接Care事实。因此新增Approved事实数=0，本轮唯一有证据的工程目标是确保*已有来源确实被正确路由、选段与审核*。无网络Publisher抓取、新知识库或逐题人工事实模板。

## 2. 四个全新自然用户问题（真正ModelScope/Qwen3.5-35B-A3B）
所有数字是实际Express/SSE耗时，不是理论限时。

|领域|首次USER提问与质量|首答耗时|USER新观察诊断（首答无有效PASS，不算History2）|耗时|
|---|---|---:|---|---:|
|鱼健康|红绿灯鱼仅1条持续收鳍、无白点擦伤、仍进食：ModelScope Writer ~19.175s + Reviewer ~15.196s，检索OATA一般应激原文，但无法区分水环境vs个体结果，**FAIL**|51.424s|已确认不争食仍收鳍；Writer UND_ERR_SOCKET，返回保守PARTIAL，**FAIL**|40.548s|
|水草|椒草新叶发浅变小、老叶完整：被判非水族、无检索与Writer，**FAIL**|0.444s|USER报告邻株正常且旧叶边黄，旧版仍出域，**FAIL**|0.097s|
|水质|成熟缸清理滤棉后淡白浑浊，鱼**没有**浮头：系统把“没有浮头”误作鱼病阳性，引用Aqueon鱼病白点/烂鳍文。**机器QA曾返回PASS但Product来源与问题匹配FAIL**|3.963s|新观察颗粒减少但雾气仍在，旧machine PASS触发错误History2并走超时，**FAIL**|26.821s|
|设备|两只水温计差3°C、加热器灯正常、明确不做带电操作：被powered equipment HOLD捕获，只输出电气警告，未解释如何核对读数；**REVIEW**|0.817s|放一起仍差3°C；意图ModelScope UND_ERR_CONNECT_TIMEOUT、SSE error，**FAIL**|10.517s|

> 真实首次首答有效用户QA为**0/4**，尽管水质旧machine一度给PASS；已否决该误报而非粉饰数据。四个FOLLOWUP均按是否有合格assistant历史区分诊断和正式多轮，本轮有效完整History2 **0/4**。

### 水质路由定点修复＋同题一次复验
**首个根因**：`isDescriptiveAnimalSymptomQuestion`用`/(浮头|...)/`词命中，没有确认这个词在USER实际句子中是**有**还是**没有**；“鱼没有浮头”直接进入鱼病`generic_clinical_source_retrieval`，引用错误页面，机器QA误PASS。

**最小修复**：`scripts/aqua-rag-m0-singlepass-source-gap.ts`对**现有症状模式中每条实际匹配**做局部否定检测；比较/逗号/“但”后的真正阳性症状不继承前一个否定。例如「鱼没有浮头」不进入鱼病，「鱼没有浮头，但呼吸急促」仍进入临床。没有加疾病关键词特例或放宽原文科学审查。正反`scripts/test-aqua-g3-crossdomain-negated-signs-and-plant-g1-20261119.ts` PASS。

**真实复验**：用户原水质题 **26.175s FAIL**，但已选到真正水质来源 **Aqueon Cloudy Water / Aquarium Co-Op Cloudy Tank / Seachem Cloudy Aquarium Water**，Qwen Writer 10.757s + 真独立Reviewer 15.184s；已有来源能提出异养细菌与细颗粒方向、沉降条件，但**没有获Reviewer批准足以区分两类来源的证据关系**，`no_independently_admitted_discriminator`，不能显示PASS。USER新观察诊断再用 **46.380s** 出现其他模型调用及两次`UND_ERR_CONNECT_TIMEOUT`，最终SSE `error/answer_contract_invalid`，0个有效答案，不算History2。文件 `evals/aquarium-qa/AQUA_NEW_WATER_POST_G1_FIX_REAL_SSE_20261119.json`。

### 水草领域识别+执行顺序定点修复
**首个根因一（已修）**：现有水草目录登记「绿温蒂椒草／大蜻蜓椒草」，简称「椒草」未直接命中原目录品系全名。使用至少**两个已有Catalog水草名共同拥有的2–3字后缀**加上叶/茎/根等实际植物形态语境来做**domain routing**，不把Catalog描述当专业因果事实，也不为某种水草写固定答案。非水族盆栽/投资负例PASS。
**首个根因二（已修）**：原目录水草身份纠正位于`dynamicOrdinary`分支选择**之后**，导致虽显示“已识别水族”，实际却掉进无原文的`source_gap_singlepass`。在`scripts/aqua-rag-m0-typed-runner.ts`的route初始阶段，只在原local G3/doc-first和低风险只读条件下提前纠正domain，源文章、条件/结果、Reviewer和实体操作权限仍由原链核验。
**验证**：无云stub追踪明确`catalog_plant_domain_before_dynamic_rag → g3_multi_reviewed_retrieval → document_first_real_knowledge_catalog → document_first_phase`，不再`source_gap_singlepass`。
**真实复验**：椒草同题 **41.825s FAIL**，但Qwen Writer和独立Reviewer实际执行（第一组9.3s/9.68s，后续一次Writer5.92s/Reviewer16.75s），召回 **Buce Plant / Aquarium Co-Op** 的专业水草养分原文。动态文案提出“新种植物融叶比缺素更可能”，但**实际USER没有说刚种**、原文不能证实此比较关系；Reviewer只接受有限的来源迹象，`independent_source_task_incomplete`→PARTIAL，不能把此排查方向当已证实结论。新观察诊断 **10.215s** ModelScope连接超时，FAIL；不是有效History2。文件 `evals/aquarium-qa/AQUA_NEW_PLANT_POST_EARLY_G3_FIX_REAL_SSE_20261119.json`。

## 3. 自动QA假PASS的独立门禁
旧`isAquaG3AcceptedFirstTurn`只要求HTTP200/机器`status=pass`/有来源/非PARTIAL，**没有要求新因果/比较结果经实际独立Reviewer审核并判“回答用户问题”**，导致水质错答被当作完整首答送入history2。
- 新增`isAquaG3AcceptedCausalFirstTurn`：对跨领域因果/比较验收必须同时满足**基础SSE PASS + 独立新主张Reviewer确实执行 + 已审核的当前用户任务完整性（或已审新关系admitted）**。
- `scripts/assay-aqua-g3-novel-four-domains-20261119.ts`现在记录`machineUtilityPass`与`userTaskCompleted`的差异；只有后者方可作为合法assistant历史；拒绝重复错误，把其他追问标记为`DIAGNOSTIC_USER_CONTEXT_ONLY_NOT_VALID_HISTORY2`。
- 该门禁**用于科学/因果动态四域QA**，不使已Reviewed单字段如孔雀鱼温度无理由再次调用云Reviewer；不取代科学独立Reviewer。

## 4. 质量门禁和产品剩余 P0
**修复局部PASS**：水草已进DocFirst、USER否定的鱼病特征不再劫持水质问题、假PASS无法计为有效causal多轮、SourceRegistry与本文原文权限保留，无新知识库。测试`test-aqua-g3-crossdomain-negated-signs-and-plant-g1-20261119.ts`、`test-aqua-g3-existing-catalog-plant-early-rag-route-20261119.ts`、`test-aqua-g3-existing-reviewed-source-federation-20261119.ts`以及原reviewed two-call budget、source isolated universal Reviewer、care multi-fact history2、`check:api`、`build:web`和治理PASS（详见命令输出）。

**未通过**：四域实际首答质量、任何一条真实连续USER/Assistant/USER的合格完整History2、ModelScope网络稳定性与DocumentFirst多调用长尾；设备的否定性「不做带电拆装」仍被独立电气安全规则当作涉及物理设备操作，不应未经单独负面安全回归随意松绑；新Reviewer虽能拒绝无来源因果，仍无法稳定构造完整有增益的对照关系。四域React 390/1440真实用户页面此次**没有重新验收**，上轮孔雀鱼单字段React成功不代表此次四域通过。

**唯一后续P0**：先在真实G3 Source×USER对象/条件/结果任务中打通「已选原文→可见条件结果→Writer新比较→独立Reviewer确认正反方向→信息增益下一步」的字段级交接；并对DocumentFirst单题4次模型调用长尾和网络失败做不绕过审核的预算收敛。之后再全新4领域各首答＋有效History2和真实React；不要继续造数据库、文章FAQ或降审绕过。当前`G3 BLOCKED / M0 FAILED / Production BLOCKED`，本轮仅本地修改，没push/部署/生产写入。
