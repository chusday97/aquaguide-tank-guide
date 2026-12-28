# Aqua RAG P0 正式转向 · 数据联邦接线 / BM25＋Embedding 混合检索 / 检索独立验收

日期：2026-11-19；作用域：本地 Aqua 主项目；状态：**正式产品决策已写入唯一 Active Stage；检索工程局部通过，真正多语言向量召回未通过；G3 / M0 / Production BLOCKED**。

## 决策与执行顺序
1. **统一知识接线**：现有可依法复用的结构化物种字段优先精确查表；已审核 Care 条件事实与独立Publisher短原文按原 source ID/SHA/许可/版本联合检索。237 pending Care与源版权/科学关系未批候选不得升级为Reviewed，也不得为每一题新建事实库或逐篇摘原文。
2. **混合检索**：对开放专业文档使用现有分段/来源快照、BM25 候选召回＋真实多语言 Embedding 余弦语义召回，采用有界 RRF 联合排序；关注用户提到的对象/条件/结果/否定信息；保存 source SHA＋模型身份作为向量版本边界。原稿或内部Guide的检索提示不能成为Science Evidence/电气、用药、混养操作权限。
3. **检索独立验收先于生成**：不调用Writer/Reviewer先检查四域真实中文问题的Top-5是否命中**相关且对象正确**的来源、漏召与误召、来源事实是否足以支持比较；资料没有则标 SOURCE_GAP。之后才恢复Qwen Writer＋独立Reviewer（只审核新主张），字段级 subject/condition/relation/outcome/polarity/contrasting-result/readonly-check；单次默认两必要模型调用、共享预算与超时分类，不通过反复模型重试到一次绿灯。
4. **发布继续阻断**：检索段落命中或真实检索QA PASS≠语义因果/实际操作许可；新四域真实首答→USER新观察History2→实际React390/1440须分别验收。未经批准不推GitHub/Vercel、不迁移Supabase生产、不修改Mac网络代理。

## 本地架构现况（逐代码核对）
- `src/modules/knowledge/retrieval/retrieval.index.ts`：约1715 canonical单元；Species Reviewed819，专业Care Reviewed关系2，237 Care待审；精确字段匹配可以回答孔雀鱼温度，但不是跨源语义检索。
- `scripts/aqua-rag-m0-real-guide-documents.ts`：34内编指南，按行切出306双语段落；`rankAquaRealCarePassages`基于中文分词、双字gram和IDF，只是 **editorial context**，不能独立支持专业因果。
- `scripts/aqua-rag-m0-document-first-shadow.ts`：对已核Publisher原句/段落做SHA/URL校验和至多1200字符的句段切分（超过时约380字符子句）；目前`buildAquaG3DocumentCorpus`共30短原文，**30段**，字符中位数112。文档正文原有缺失适用主语/条件时不是向量可自动补足。
- `src/modules/knowledge/retrieval/retrieval.baseline.ts`：关键词字词及别名分数排序；`scripts/aqua-rag-m0-document-first-runtime.ts`：当前开放文档排序主要靠Qwen JSON选段，然后Writer生成，再由独立模型+机器权限审核。**运行路径未发现实际Embedding、pgvector/HNSW向量查询或专用Embedding模型**，因此以前多次模型调用并非标准高召回的语义检索。
- 本地Ollama现有`qwen3.5:9b`、`qwen2.5-coder:7b`，都不是专用 Embedding 模型；本次正式下载尝试`ollama pull qwen3-embedding:0.6b`受网络Fake-IP`198.18.0.10`阻断，报`redirect target not allowed ... resolves to non-public`，**未安装**、未改Clash/TUN/全局代理，不重新无限重试。
- Mac filesystem仅约12 GiB空闲(98%已用)，P0不能默认下载更大型4B/8B模型或复制庞大向量库。

## 本轮新增真实可复验的检索工作
- `scripts/aqua-rag-g3-hybrid-original-retrieval.ts`：来源哈希承接已核原文的**BM25 + 可选真实 embedding 向量**RRF接口；可证明无向量时只报告`lexical_only`；同模型版本、textSHA才接纳向量，维度/NaN/非法数据拒绝。**当前不接用户线上问答链，未宣称正式启用向量检索**。
- `scripts/aqua-rag-g3-local-ollama-vector.ts`：仅localhost Ollama，必须确实列有`qwen3-embedding:0.6b`才请求`/api/embed`；计算每个真实Publisher Passage的向量并按ID/SHA回绑。真实模型未安装就 fail-closed。
- `scripts/test-aqua-g3-p0-hybrid-retrieval-baseline-20261119.ts`：从现有30原文生成**四个全新中文问题、5条人工标注“有限相关/背景候选”**（鱼健康1、植物1、水质3、设备0条无直接专业原文）；中文BM25本轮**Top-5候选召回0/5**，而英文查询可召回Aqueon已建缸乳白浑浊原文。**0/5只是该新的无语义BM25基线，不是当前Qwen选段器、生产RAG或真实混合检索结果。5条候选也不等于5条直接因果证明。**
- `scripts/test-aqua-g3-local-ollama-vector-20261119.ts`：模拟Fetch/vector合同测试PASS（附sourceSHA、模型身份、localhost-only、不静默回退、无模型时拒绝）；所有模拟向量明确`SYNTHETIC_UNIT_TEST_NOT_REAL_EMBEDDINGS`，不得宣称语义实际效果。
- 原始报告：`evals/aquarium-qa/AQUA_G3_P0_RETRIEVAL_ONLY_BASELINE_20261119.json`；无Qwen Writer/独立Reviewer云调用、无网页抓取或数据库写入。API类型检查PASS。

## 尚未完成，不能宣称P0关闭
- **P0.1** 真正多语言Embedding可用且模型版权/体积/磁盘/网络可控；不能绕过Ollama非公网地址安全限制，需明确恢复网络路径或改用已经可靠且合法的云Embedding（成本和限额独立确认），再计算30已核原文与查询的真实向量。
- **P0.2** 把SourceVerified/Reviewed/pending/license/对象／条件／量纲的权威元数据在一个检索合同表达，先验证30原文的真实中英Top5、负例对象错配率，再逐步扩充已许可、完整上下文的既有专业结构化材料；不能把30条短摘要冒充全域知识库。
- **P0.3** 稳定证据检索通过后，才让Writer输出`claimId/evidenceIds/subject/applicability/relation/outcome/polarity/userObservation`，Reviewer逐主张审新增条件、结果方向、信息增益及风险操作；保持最多必要两阶段预算、ModelScope传输错误PARTIAL，而非反复修prompt。
- **P0.4** 四域真实盲测Top5候选召回目标≥90%（仅在确有相关可信来源的题上统计；分母不足不能宣称达到阈值），错对象来源不能获得因果签核，四域首答/真实新观察、React/尾延迟另行验收。

## 唯一权威指针
已在`.ai/ACTIVE_STAGE_CONTRACT.md`原`AQUA_RAG_M0_ACTIVE_CHAIN_V1`内原地更新`nextTask.action`及`nextTask.acceptance`，**没有另起第二套状态系统**；`activeGate=G3_GROUNDED_GENERATION`和`parentStatus=FAILED/productionStatus=BLOCKED`保持原值。它是正式P0切换决策，不等于混合检索已上线。
 
## 同日恢复执行补充（WebCodex原会话，不另起工作树）
- **连接恢复**：重新附着原`wc_sess_xuo5flEKGV2Fqded`/main HEAD `e446d9876714898e6aca72c83b09154abd9db3d2`，保留约1,920项原有未提交变更，没有reset、clean、checkout或push。
- **Authority一致性**：此前WebCodex中断时未写入的7个根文件（PRODUCT/RULES/CURRENT_STATE/BACKLOG/DECISIONS/ACCEPTANCE/.ai/CHANGELOG）已实际更新，同唯一ActiveStage一致。第一次`chain-audit`因完整结构化合同字符数超过16,000失败（`ACTIVE_CHAIN_TOO_LARGE`）；不删任何历史gate或已测证据，仅将`nextTask`缩为简短P0指针，细节保留本报告，实测`AQUA_RAG_M0_CHAIN_CHECK=PASS`，M0 FAILED/Production BLOCKED仍由治理器报告。
- **真正的本地Embedding就绪负例**：直接调用`createAquaG3OllamaVectorIndex`并读取Ollama实际`/api/tags`，返回`AQUA_G3_EMBEDDING_MODEL_NOT_INSTALLED:qwen3-embedding:0.6b`；真实向量不可用，已验证不落入模拟向量兜底。
- **网络最小复测**：本地代理127.0.0.1:7897已监听、仓库根路径可返回HTTP；只对单条`ollama pull`命令临时设HTTP(S)_PROXY/ALL_PROXY，无系统代理修改；Cloudflare模型二进制URL仍被Fake-IP `198.18.0.10`解析、安全策略拒绝重定向。**仅一次这类受控复测，不再无限尝试**；即使根路径可访问也不代表大文件下载通道安全可用。Mac最新仍有约13GiB空余、无embedding模型。
- **完整工程回归**：真实30条原文、4领域中文BM25基线（0/5仅有限相关原文）、可选向量接口的mock SHA/维度、Ollama失败安全负例、`npm run -s check:api`、`npm run -s build:web`、根Authority的`git diff --check`、`node scripts/aqua-rag-m0-chain-audit.mjs --check`全部通过。原大量未提交内容不动。无实际向量召回、无生产SSE/React验收，不升级门禁。
- **真实下一阻断**：必须取得可信**公网解析而非198.18/10**的模型下载链路，或独立确认稳定许可/费用的已接入外部Embedding供应商；然后再用30条真实原文先验证中文Top5，未通过就不恢复Writer长耗时问答。
 
## 2026-11-20 · P0第二轮：父级原文上下文接入，生成简化后置
用户明确要求将三项阻断作为一个闭环，但严格按**检索与证据输入先行，Writer/Reviewer简化随后**执行。

### 本轮已完成的证据输入改造
- `apps/api/src/aquarium-qa-external-evidence-provider.ts`：新增`queryFocusedContextWindows`。检索词优先多词/高特异性概念，避免宽泛单词（例如night/water）把窗口拉到无关段落；查询抽取文本与传给G3的父窗口使用同一组选段。最多3个连续窗口，单窗≤2400字符。
- **仅许可CC-BY-4.0全文**可携带父级窗口；必须同时保留原始XML SHA、窗口SHA、官方表示URL、窗口起止偏移、许可证和PMC源URL。只接受PMC来源配NCBI EFetch或Europe PMC官方表示端点。非CC-BY、许可证不明、quote不在窗口、SHA/格式/URL不匹配、错误主机均回退到原有精确短引文，绝不扩展上下文权限。
- `external-evidence.runtime.ts`：校验来源/许可/窗口元数据；完整上下文是服务端非枚举字段，普通API序列化不会输出全文。
- `aqua-rag-m0-dynamic-publisher-corpus.ts`：只有外部原文fetch诊断、许可证、来源SHA、表示URL及窗口hash全部一致时，才将连续窗口加入当前查询的临时G3文档；它仍是证据候选，不是审核通过主张。
- `aqua-rag-m0-document-first-shadow.ts`：保留child passage ID/offset和parent window SHA/全文SHA/许可证/表示URL/文本偏移；非许可文档的`contextText`严格等于短摘录。
- `aqua-rag-g3-hybrid-original-retrieval.ts`与Ollama适配器：BM25/向量只使用有`cc_by_4_0_fulltext_window`权限的parent context；普通摘录不因携带额外字段而扩大召回。向量仍须绑定文本SHA和模型ID。
- 当前Ranker、Writer、独立Reviewer均收到同一来源的`sourceContext`；Reviewer的`originalSpan/originalEffectQuote`可在同一父窗口内逐字引用，仍须通过原有独立四轴和操作门禁。内部Guide的中英文完整段落也传给模型，但仍只是editorial hint，不升格为专业证据。
- **未做**Writer/Reviewer调用链简化、删除Reviewer或放宽审核；这些明确后置到真实检索PASS后。

### 本地可复验结果
- `test-aqua-m0-g2-ncbi-machine-original-first-20261112.ts`：原NCBI机器可读全文许可/SHA/短摘录测试PASS，并确认窗口元数据随原文返回（mock fetch，不代表本轮真实联网下载）。
- `test-aqua-g3-licensed-parent-context-20261120.ts`：PASS。1个连续1866字符窗口索引为20个子段；child 99字符、Reviewer取得完整父窗口、从同一窗口引用原文、四轴审核接受1项；非CC-BY、错SHA、错误表示主机全部拒绝。该测试使用固定fixture，未做真实Publisher网络抓取或真实Embedding。
- 原30条文档的四领域中文BM25有限相关候选Top-5仍为**0/5**；英文正例通过。真实Embedding未安装，真实语义召回仍NOT READY。模拟向量只验证接口合同，不计准确率。
- 本轮NCBI/provider、父窗口/Reviewer、BM25基线、Ollama adapter合同和`npm run -s check:api`回归通过。完整Web构建与治理检查需在最终回归单独确认。

### 下一阶段顺序（唯一P0）
1. 先恢复真实多语言Embedding模型可用性；不改全局代理、不把LLM关键词扩写冒充Embedding。
2. 在真实原文与合法上下文上做四领域Top-5盲测：有效来源存在时召回目标≥90%、错对象0；无直接来源时SOURCE_GAP明确。
3. 只有检索和证据输入通过后，才把生成收敛为**一次Writer＋一次独立Reviewer，仅审新增主张**；已审事实不重复全文审批，不通过后无限重试。之后再做四领域首答、用户新观察History2及正式页面验收。

状态：**父级上下文输入局部PASS；真实语义召回未通过；Writer/Reviewer简化未开始；G3/M0/Production继续BLOCKED。**
 
### 最终本地构建与资源状态
- `npm run -s check:api`、完整`npm run -s build`、External Evidence Runtime/百炼网络Provider/RAG契约/Rerank契约、NCBI provider mock、licensed parent context、BM25 baseline、Ollama vector adapter合同、`aqua-rag-m0-chain-audit --check`、CONSTRAINTS YAML解析及`git diff --check`均PASS。
- 本地构建只有代码编译/测试通过，不代表实际模型运行、真实Publisher网络抓取、语义Top-5或正式用户问答通过。未push/deploy/写生产。
- 最新只读审计显示Mac可用空间约**2.9 GiB**；`/private/tmp`约**1.7 GiB**，Aqua本次`dist`约74 MiB、`build`约1.1 MiB。该临时目录含多项目浏览器配置、临时目录和日志，未判断归属前不删除。已暂停Embedding下载；下一步先只读审计具体目录/进程，只清理确认安全且已结束的临时产物，不删除项目、数据库、历史记录或验收证据。


