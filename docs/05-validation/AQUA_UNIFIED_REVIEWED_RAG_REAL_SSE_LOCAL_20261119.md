# Aqua · 已审物种与专业养护事实共用 RAG 索引：本地真实 SSE 接线与边界验收（2026-11-19）

## 产品结论
**局部真实 LOCAL PASS：3/3 新问句（2物种水温，1专业行为事实）进入同一已审权威检索通道，引用通过原有注册来源回绑，HTTP200且本地产品质量门禁3/3 PASS。** 该通道当前为明确开启的 G3 LOCAL canary；不证明普通用户开放式四领域 RAG 或完整跨物种组合回答。**G3 BLOCKED / M0 FAILED / Production BLOCKED**，此前跨领域首答/追问 0/8 QA PASS 不变。

## 实际最早分歧
项目已存在 `canonicalAquariumRetrievalIndex`，实际含1715个索引单元（819条已审 species_fact、2条已审专业行为原子事实以及待审Care/混养/evidence）；已审CatalogFieldReview已投影到Species Knowledge（在已有身份/来源门禁允许时），并非需要重新抓文章建库。但G3 document-first LOCAL路径只优先加载Publisher英文节选和34指南的**仅提示**内容，已审结构化物种字段无法作为这个路径的独立答案来源。

本轮新增 `scripts/aqua-rag-m0-unified-reviewed-retrieval.ts` 是**同一现有索引的适配器**，不是新的知识库。它仅接纳与USER本轮单一字段完全匹配、在原当前KnowledgeSource注册且reviewed/direct_answer的现有已审字段；专业养护仅限原Aqueon源中已独立核过的非操作性一般因果条件事实。程序重新调用现有`validateSource`和正式SSE转换器原有的canonical身份/来源回绑。不把现有FishBase数据候选、仅taxonomy匹配、未审Care指南、混养Supporting或普通跨域数据当成Review已通过。

## 代码
- G3 runner实验开关：`AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY=1` 开启已审字段优先检索；无命中则保持既有Publisher Writer + Reviewer因果链，避免失去未覆盖事实的提问能力。`AQUA_G3_UNIFIED_FACT_WRITER_CANARY=1` 仅用于试验Qwen组织措辞；如果严格原子审查不接受模型输出，保留原已审陈述，不用不可靠改写覆盖事实。不为同一Reviewed字段重新走科学全文审核，不授权动作。
- 真实输入识别`增加鱼之间争斗`并非`加鱼`，同时新增`新增三只鱼`仍标`livestock_change`，保留真正加鱼/药物/电气门禁。若用户问是否可以混养、增加鱼、调整设备，当前共用事实捷径不运行。
- 回答质量QA修复：对真实`kb_answer`、全部规范Review来源和纯`fact`问题，不要求人为添加一条“下一步操作”。因果、区分和操作任务仍要求有效区分/下一步，原有通用冒充来源/假观察负例不放宽。

## 本地新题真实服务结果
`scripts/assay-aqua-g3-unified-reviewed-real-sse-20261119.ts`，本地Express /api/v1/aquarium-qa/ask/stream，原ModelScope Qwen3.5-35B-A3B提供者；真实模型调用，不是mock答案。收到：
1. **黑裙鱼适合的水温区间是多少？** 已审字段20–26℃、Seriously Fish/FishBase注册源、HTTP200、约10.5s、真实qa PASS。
2. **想确认月光鱼的水温范围，已审核的物种资料记录多少？** 已审字段20–26℃、原注册双来源、HTTP200、约9.8s、真实qa PASS。
3. **鱼缸拥挤会不会增加鱼之间争斗的可能性？** 已审Aqueon条件性一般风险事实、HTTP200、约3.8s、qa PASS；不是当前缸已拥挤或现有鱼已被确诊。
三题均记录`g3_unified_reviewed_retrieval.status=reviewed_direct_fact`、最终事实出现、真实sourceLinks和`noExternalPublisherLookup=true`。按可靠产品策略回退为**程序保留原Reviewed事实**，试验Qwen改写稿实际0/3得到严格句级审查认可，不得冒充模型自由改写已验收。试验care单题诊断：Qwen输出确为合法`answers/readOnlyNext` JSON，但改写不满足事实逐句包含式审计；不放宽引用支持规则。

## 降低无价值模型调用的同一路径复验
将实验性自由改写开关显式关闭，复测同三道新题；仍由原本地Express/SSE真正处理、每题重新完成SourceRegistry回绑及机器质量评分，**3/3 PASS、三题来源和事实一致**，耗时分别约**51ms、8ms、170ms**。这组三题没有进行LLM生成，也没有外部搜索；仅可作为**已经审过且问题字段足够明确时**的快速事实查询延迟样本，不可以推断复杂RAG latency或模型生成质量。默认配置已经不启用额外Writer，避免把10秒延迟引入简单事实查询。

## 本地正反测试
- `test-aqua-g3-unified-reviewed-retrieval-20261119.ts`：两种鱼、同一专业行为原子事实及11类危险/上下文HOLD；原现有canonical源验签。
- `test-aqua-g3-reviewed-fact-task-qa-and-stocking-20261119.ts`：审过的直接事实QA PASS；同资料被冒充病因、非canonical引用、普通无下一步因果仍FAIL；实际新增鱼仍须权限规则。
- `test-aqua-m0-universal-quality-gate-20261112.ts` 与 `test-aqua-m0-universal-adversarial-quality-20261112.ts`：原先原因/设备/高危动作/历史上下文正反测试保持。
- `test-aqua-g3-data-first-publisher-gate-20261119.ts`：只有明确来源关系缺口才允许Publisher新原文候选。
- 另外执行API TypeScript和前端build、M0治理、Git定向差异验证，结果以本轮实际执行日志为准。

## 尚未完成
1. **专业结构化数据层**：已取得FishBase非商业研究数据表并非等于所有字段已合法、按对象/阶段和条件专业晋升；这次没有向runtime或生产增添任何未核FishBase字段。Seriously Fish批量复用仍需许可。
2. **开放式RAG**：已有已审结构化事实直接问答已局部打通，但“陌生问题需要多个事实合并解释 → 用户补充观察结果 → 真实Reviewer正确判断变化方向 → 安全且有信息增益的下一步”仍未验收。已知四领域8轮真实QA 0/8。
3. **效率与模型**：本次三个请求曾尝试额外Qwen措辞，审查0/3接受，用户仍得到可靠内容；默认应避免让单字段查询无谓等待额外模型。低风险开放式解释才值得模型动态生成；不可为使校验变绿而放宽科学审核。
4. **发布**：没有受保护Preview、真实React 390/1440新路径完整回归或正式生产权限/发布。未GitHub push、Vercel部署或Production写入。
