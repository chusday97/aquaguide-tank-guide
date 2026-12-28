# Aqua · 已有资料联合检索覆盖＋四个陌生领域真实 SSE 评测（2026-11-19）

## 用户限定边界
只复用当前合法可重复利用的结构化物种数据、原有已审核专业原子事实及已核对出版社原文候选。不得从文章0→1制作新事实库，不得把SourceVerified、pending或未授权许可字段冒充「Reviewed」，Qwen只分析新用户提问，独立Reviewer审核新增主张和有条件操作。LOCAL only；不push/deploy/Production写入。

## 一、可复算的实际索引、身份及授权盘点
原`canonicalAquariumRetrievalIndex` **1715** 单元：**819**已审物种字段，**154**已审支持性混养单元（不是直接批准混养），**503**引用用证据单元（citation_only），**203** pending Care actions + **34** pending Care Guide摘要，**2** Reviewed 专业Care行为关系Merck/Aqueon。总计**1478** metadata.reviewStatus=reviewed（其中绝大多数并非通用Care病因），**237** pending。不能把care_01...care_34中metadata.authorityUse=direct_answer但reviewStatus=pending的资料拿作科学结论。
`CHECKED_GENERAL_FACTS`共有**31**条既有、标识出处和短原文的原子候选；原全部`expertSigned=false`、`licenseReviewed=false`、`actionPermission=false`，不具备批量升格为完整Reviewed科学事实的资质。经现有`resolveAquaRegisteredAtomicProof`与条件型审核明确通过的仅**8**条已原样进入`buildAquaG3DocumentCorpus`作为`original-atom:`文档，其余**23**条尚无可直接升格的独立原子关系证明，不得为数字好看而放行。
原G3文档检索**28**条Publisher独立已核源片段/快照（涵盖鱼健康、植物、水质和设备），已经可被DocumentFirst流程召回，但**这28条来源身份核验不等于28条完整科学因果签核**。此次把**原已Reviewed Care的Merck与Aqueon仅两条短原文**（SourceRegistry已reviewed、原URL一致、原始Quote SHA一致、单短引文上限185字符）以动态`original-reviewed-care:`源投影加入**同一个**`buildAquaG3DocumentCorpus`，不是数据库/第二知识库；旧28→**30**；Reviewer仍只批新Writer主张，物理操作单独HOLD。该两条之前只可在canonical已审行为子链复用，进入完整G3 DocumentFirst现可检索。
鱼健康/水草/水质/设备：除旧Merck/Aqueon行为外，**无本轮新晋升的完整Reviewed专业因果字段**。已核原文候选存在，但不能跳过原有证据审核或源权利问题。FishBase许可证及GBIF身份映射不在本次作新的字段晋升。

## 二、四个从未预制的自然问题 × 首答与USER新观察（真正ModelScope＋Express/SSE）
新测试脚本`scripts/assay-aqua-g3-new-four-domain-coverage-20261119.ts`，问题与既有11/19四题不同（新鱼昼夜隐藏+急促呼吸 / 水榕旧叶发黄针孔 vs 新叶 / 成熟缸乳白雾 vs 可见悬浮颗粒 / 过滤器柜体嗡鸣 vs 内部异常）。未联网追加新文章，已有文档和本地ModelScope Qwen3.5-35B-A3B。每一轮均记录真实HTTP/SSE、实际Reporter结果、引用URL、来源/Reviewer trace与模型时延。只做首次盲测一次，失败不自动重复到绿色。

| 领域 | 新首答真实结果 | 耗时 | 后续「新用户观察」 |
|---|---|---:|---|
| 鱼健康 | HTTP200但最终SSE为`error/answer_contract_invalid`，**无有效回答或来源**；多次模型步骤中出现`UND_ERR_SOCKET`传输失败，不能归结为生物事实不足 | **65.031 s** | 因首答无实际正文，**未测试**；不能编造有效历史 |
| 水草 | 错判为「非水族养护话题」，**无RAG/无来源**；这是G1路由问题 | **2.201 s** | 旧脚本误把失败的非水族首答传给追问，得到`PARTIAL`／`UND_ERR_SOCKET` **40.304 s**，只归为诊断实验、不是有效多轮 |
| 水质 | 首轮进入DocumentFirst，但ModelScope`UND_ERR_CONNECT_TIMEOUT`，保守返回`PARTIAL`、来源0、QA FAIL | **10.509 s** | 旧脚本错误携带PARTIAL原文，另一次连接超时**10.561 s**，不是合格多轮 |
| 设备 | 文档中误选Tetra气泵膜片故障，用户问的却是过滤器/柜体传振。独立任务门禁认定现象相关但不支持用户要区分的对象/因果，来源虽可显示但QA FAIL | **43.719 s** | 旧脚本携带不合格首答，再经独立Reviewer将air pump≠water pump/filter及新的柜体观察归为**unresolved**，约**14.143 s**，QA FAIL |

**严谨成绩**：首次四题**0/4**用户质量PASS。旧脚本确实执行了另3个追问，但首答都没有产品QA PASS，追问只是诊断调用，**0条合格连续对话路径可验收**。鱼健康追问从未执行。不能错误对外说「4域8轮都已按真实有效历史完成」。

## 三、按照首轮根因最小修复，并非增加预制答案
1. **已有Review来源检索岛连接**：`scripts/aqua-rag-m0-document-first-runtime.ts`只把两条已经Reviewed、短引文+SourceRegistry吻合的Care原子引文回接现有Publisher检索池。SOURCE引用和审核边界未升级；总文档核验视图30条，实际Source hash/alias/provenance测试PASS。
2. **G1水草泛化**：`scripts/aqua-rag-m0-typed-runner.ts`让已有Catalog中类别为「水草」的植物命名（含品系通用名称后缀）与「旧叶/新叶/根/茎」等植物形态语境，仅用于**识别询问水族领域**；并支持USER话语中植物叶片在前、`同缸`在后的顺序。原模型因「水榕」没有「水草/鱼缸」便拒答；现无需为“水榕针孔”预制原因或新专业来源。经非水族盆栽/投资话题负例证明不会把无关话题纳入 Aqua。仅LOCAL启用原`AQUA_M0_FOCUS_COVERAGE_PILOT=1`；仍受科学与高风险操作 Reviewer 约束。
3. **真实针对性复验一次（因为路由变更，不是多次抽卡）**：相同水草首答**8.588 s**，确实走到Aqua模型并给出原因候选，但**没有可信来源**，文本也承认只是模型假设；质量FAIL（missing_bounded_explanation/no_useful_next_step）。同轮真实追问**33.098 s**，模型找到了Aquarium Co-Op+Buce Plant两个现有来源并调用真正独立Reviewer，但未解释用户最新「另一株旧叶泛黄无孔洞」的分歧，仍PARTIAL/FAIL。由于首答未达到QA PASS，这对也只能归诊断，不可计完整多轮。说明G1已定位修、G2在追问可命中原文、G3科学任务仍不完整。
4. **测试合同修正**：旧SSE验收脚本`if(firstAnswerText)`即便首答为“非水族”或PARTIAL也把它作为历史，污染下一轮。`scripts/aqua-g3-crossdomain-acceptance-gate.ts`明确只有HTTP200、结果event完成、无error、`qualityStatus=pass`、可核sourceURLs且用户答案非PARTIAL/话题误拒才允许作为验收追问历史。`scripts/test-aqua-g3-crossdomain-acceptance-gate-20261119.ts`正反测试PASS；以后不再将带失败历史的追问算正式多轮。

## 四、安全、编译与尚未完成
- PASS：`scripts/test-aqua-g3-existing-reviewed-source-federation-20261119.ts`（28→30，经原registry/SHA/Review核对、不新增数据库、237 pending仍HOLD、通用G1水草正负）、`scripts/test-aqua-g3-crossdomain-acceptance-gate-20261119.ts`、原三源独立Reviewer来源拒绝回归、已审物种事实和Care多轮、安全对抗测试、Provider预算、`npm run -s check:api`与`npm run -s build:web`、scoped `git diff --check`、`node scripts/aqua-rag-m0-chain-audit.mjs --check`（治理仅）。
- **仍未完成**：四领域可信因果与USER新观察组合首答+追问；当来源实际在文档库时的可靠中文检索排序、对象一致性及独立Reviewer逐条source×USER比对；ModelScope网络的连接/传输长尾；第三轮反向观察、正式React 390/1440路径。无法把科学审核尚未通过的23条原子候选“作为数据接线”直接放行。**G3 BLOCKED、M0 FAILED、Production BLOCKED**。
- 本次没有Git提交/push、Vercel/生产部署、Supabase写入、其它项目修改或增加额外收费联网搜索。

## 下一步唯一执行优先级
先针对已取到的字段级失败，处理 **G2/G3“当前USER问题对应的已存在原文源排序与对象一致性”**，如设备问的是过滤器却选择气泵膜片原文，以及水草首答不调用已存在的水草营养原文；由现有已审核原始来源检索通道复用并限制比较关系，**不创建新库、不硬写每题答案**。之后使用同一个严格「首答QA PASS才入history」合同重新跑新的四领域真实盲测，监测来源完整性、Qwen Writer/独立Reviewer时延和成功率。真实React验收留到G3首次达到稳定质量后。 
