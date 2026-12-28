# Aqua G3 · 动态解释 ↔ 来源条件区分 ↔ 安全只读下一步 · LOCAL 真实验收（2026-11-19）

## 用户确定的范围和决策
以合法授权的结构化物种事实、现有Reviewed专业Care知识为事实权威；Qwen针对当前问题与USER新的观察动态产生新关系；独立Reviewer只审核新关系和操作许可。**不再默认逐篇搜索/摘录，不新增事实库或特定鱼病预制答案，也不把既有Reviewed字段重复逐次全文送审。** 本次只有LOCAL G3 opt-in，未push/deploy/Production写入。

## Expected → Observed → 首次失败归属
用户询问「怎样区分两种条件？接下来观察什么？」应该获得事实支持的条件差异、必要时一个能带来新信息的纯观察步骤，同时避免把短暂追逐或持续攻击反推为「必然拥挤」、或未经授权使用隔板。
先前真实SSE测试中，已审 Merck、Aqueon 的2个条件原子事实已检索到，真实Qwen的新解释也能经独立Reviewer PASS，但最终Task QA仍报 `no_independently_admitted_discriminator`。字段级追踪揭示：
- **已证实的最早代码偏差1**：`parseAquaG3NewClaims` 曾要求单条新解释强制包含≥2个来源ID，Qwen对Merck的一条直接条件解释、对Aqueon的一条风险说明却分别只引一条；旧契约在Reviewer前将合理提议整组拒绝。修为每个新claim 1–4个确切已审ID、整条Care综合答案需要覆盖≥2不同已审事实。仍由真正独立Qwen Reviewer逐项决定，不额外签核老字段。
- **已证实的最早代码偏差2**：Task QA将「源文本明确支持正反条件」和「Qwen新生成只读观察」混在一个布尔位：模型已经说明“短暂追逐已停/持续攻击”，但没有独立`read_only_check`时必然失败；又不应该仅因句子有“观察”就认定有效。新增两条**不扩权**的通道：（a）经过Reviewer批准的新关系＋原审核Professional source的原句可供`已核对的区分依据`；（b）如果USER明确索取“接下来观察什么”，只能由**现有已审来源的正反条件**导出一个纯自然观察的比较请求，经原有`admitAquaG3DiscriminatingCheck(...,{requireSourceOrTimeline:true})`与`admitAquaPassiveObservation`二道机器门禁才可在`下一步（只读核对）`显示。不得编造额外症状/时间窗/诊断/操作。
- **已证实的最早代码偏差3**：独立Reviewer在Qwen Writer已安全剔除部分候选后，偶尔附加一个无关`unsupported`决定，整个合法审核矩阵被删除。仅当预期全部index齐备时，忽略有界(≤3)的额外`unsupported`；任何额外`supported`、重复index、缺失index、伪Source ID和新主张越权仍FAIL CLOSED。Reviewer独立Qwen调用未被移除。
- **已证实的验收脚本偏差**：陌生问题变体首轮命名不等于固定`first_brief_stopped`，旧Harness把首轮当追问错误统计为FAIL。改按实际turnIndex===0判断首轮，其他USER history仍真实传入。
- 原已审事实只有SourceRegistry核验，Reviewer审的是新关系；严重物理操作依旧独立HOLD。来源对比完全来自已审Merck（攻击持续才可考虑透明隔板；短暂追逐不足以触发）与Aqueon（拥挤增加争斗概率，但个别冲突不能证明当前缸拥挤），不是新摘Publisher原文。

## 新的真实ModelScope+Express/SSE（非mock）结果：不能用一次PASS充当发布级完成
### 新题 A：明确要求「接下来我应该看什么」
`AQUA_G3_CARE_ASSAY_VARIANT=next_observation AQUA_G3_CARE_ASSAY_MAX_TURNS=2 node --import tsx scripts/assay-aqua-g3-care-reviewed-real-history2-20261119.ts`
- 首轮：`fresh_next_observation` = **HTTP200 / Qwen新关系1/1 Reviewer supported / 本地QA PASS / 13.748s**；有真实Merck/Aqueon URL；真实USER得到“单次追逐无法证明拥挤”＋来源两个条件＋合格纯只读步骤「记录后续自然出现的同类行为每次持续多久，核对更接近攻击持续还是短暂追逐」；无新Publisher抓文、物理操作权限0。
- 第二轮：真实USER反馈“追咬没有停止”，**FAIL**；已审事实与来源保留，Qwen Writer发生 `AQUA_MODELSCOPE_TRANSPORT_FAILURE_UND_ERR_CONNECT_TIMEOUT`，约20.844s后返回PARTIAL，独立Reviewer没有新的可审内容。此为模型传输故障，不能当作科学否决，也不能计作用户任务成功。
### 另一种自然语言题 B：「怎样区分短暂追逐/持续攻击，是否拥挤？」
- 早期一次真正2-turn机器QA 2/2 PASS，但旧Harness误将首轮当follow-up，错误统计成1/2；此已修。
- 使用**修正Harness**再次重复同样真实2-turn：首轮 **QA FAIL** `no_useful_next_step`，虽已审两个事实、源内正反条件、独立新主张1/1认可；独立Reviewer耗时约43.172s，首轮总耗时约55.651s；追问 **QA PASS**，2条新主张2/2独立Reviewer支持、10.623s；真实总体为**1/2 PASS**，非稳定闭环。本轮没有为凑PASS反复重试模型。
- 明确风险：SOURCE条件解释不等于创新因果与安全操作。当前只读step仅LOCAL已审专业Care条件可用，其他领域不自动继承。
### 再早的“短暂→持续→又停止”反向三轮压力回归出现0/3机器PASS，在本次多处定点修复后尚未进行真实全面3轮复验，**保持失败/未测状态**。

## 纯函数安全、类型、构建及治理
以下于最新本地完整串行验证PASS：
`node --import tsx scripts/test-aqua-g3-condition-contrast-review-handoff-20261119.ts`,
`scripts/test-aqua-g3-care-multi-reviewed-history2-20261119.ts`,
`scripts/test-aqua-g3-multi-reviewed-only-new-claims-20261119.ts`,
`scripts/test-aqua-g3-multi-reviewed-modelscope-request-contract-20261119.ts`,
`scripts/test-aqua-g3-reviewed-fact-task-qa-and-stocking-20261119.ts`,
`scripts/test-aqua-g3-data-first-publisher-gate-20261119.ts`,
`scripts/test-aqua-m0-universal-adversarial-quality-20261112.ts`,
`npm run -s check:api`,
`npm run -s build:web`,
本轮改动已有跟踪文件的scoped `git diff --check`,
`node scripts/aqua-rag-m0-chain-audit.mjs --check` **PASS (governance only)**，明确`G3 BLOCKED/M0 FAILED/Production BLOCKED`。Web仍有旧大bundle warning，非本任务阻断。
无用户侧新审核按钮，不新增模型调用次数（既有Writer+独立Reviewer），无GitHub push、Vercel部署或Production DB写入；本地主项目main原有约1886项未提交历史变动原样保留。

## 仍未关闭 / 下一最短改进
**已关闭**本轮限定的分项交接误拒与权威来源条件只读核对程序门禁；明确需要“新观察”的问题已取得一次真实首答PASS，不能扩大到其他领域。
**未关闭**全链路重复真实PASS、跨2→3 turn反向USER观察、独立Reviewer实际延迟（43秒）、ModelScope连线超时与自由Writer不总能保留合格条件/区分步骤。应以Product重新审视模型生成/审核任务契约是否过载，并在现有已审合法数据上新跨主题真实QA；不得“继续重试直到一次PASS”、取消Reviewer、加入预制症状回答或批量抓专业原文。
原四域8轮0/8 QA PASS，仍是有效的未关闭基线；React真390/1440用户路径/正式发布未验。无专家或商业许可签核的来源/操作继续HOLD。
