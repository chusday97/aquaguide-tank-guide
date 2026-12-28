# Aqua G3：无法更新判断时指出具体缺少哪条依据（2026-11-17）

## 产品结论
**本地真实修改已完成，代码定向/来源真实性/React SSR/G3 53项回归PASS；真实新题完整用户链路仍未稳定通过。G3 BLOCKED、M0 FAILED、Production HOLD。**

### 证明过的第一故障：无差别的 unresolved
上一版 `assessAquaG3SourceObservationOnePass` 把“资料没有覆盖新结果、来源前提尚未核实、只知道第一次发现不知何时开始、审核结构未通过”压成一条 `unresolved`，再由 `renderAquaG3EvidenceUpdate` 回显来源。这不回答用户“为什么不能更新判断”。

**修复**：在`scripts/aqua-rag-m0-cross-turn-evidence.ts`增加受控`missingEvidence`，只可取`source_condition_unreported`、`observation_onset_unknown`、`source_effect_link_unverified`。同一次独立核验可提出 `missingConditionQuote`，但必须是上一轮已审中文条件事实中的逐字连续片段、包含于条件子句且用户当前/前轮没有原样提供；模型自由散文和伪造条件不能进入答案。来源效果缺口只能引用当前USER字句，不新增诊断或操作。首次“发现/注意到”不会被误认为现象真的在此刻开始；用户明确报告“今天才第一次发现”也识别。跨轮支持判断仍需英文来源原因/结果与新增USER引文逐字可核验，不能为了用户体验将unresolved放宽成supports。

**可见效果**：当确实无法改变判断，默认显示“还差哪条依据”一段而非换一种说法重复“不确定”。三类区别：
- 条件缺口：明确引用上一轮资料的未确认条件，例如「没有清理」；告诉用户这决定资料能否适用，不要求重记已知变化。
- 起点缺口：指出第一次**发现**的时间不等于现象实际**开始**的时间；仅有更早记录才能帮助比较，没记录不推断。
- 原文对应缺口：引用本轮用户新增现象的准确片段，说明缺少的是把它与这个原因作直接对照的专业资料，不能靠重复用户已报告的先后顺序解决。

`src/components/care/care-answer-presentation.ts`与`CareAnswerView.tsx`新增独立的`evidenceGap`展示分段，移动端和普通布局均置于首答下方、默认可见，不藏在折叠原因中。

### 证明过的第二故障：上一轮隐藏的来源污染下一轮
真实本地两个HTTP/SSE：过滤器首答 **30.206s/2模型**使用 Aquarium Co-Op 条件来源，追问 **15.481s/1模型**却引用 Aqueon“新缸细菌尚未建立”的另一条上轮未展示来源。这是错误的跨轮原因对象，不是仅仅模型谨慎。

`createAquaG3EvidenceLedger.put`已收敛为**只保留首答实际展示的逐字已审事实**，保留Publisher URL、英文原句及SHA；隐藏的已审候选不能作为下一轮病因。若Writer把“如果...导致...”误标为observation，只有英文原句和已审中文原子均明确条件→后果时才可作为**一般条件关系**续接，不会升级成个体诊断。纯症状无因果原文不能由此获得因果权威。复用了既有`originalHasCausalPredicate/chineseHasCausalPredicate`双语语法门禁，修正其漏识别中文“变差”；独立来源审核和危险操作限制不变。

**修正后真实过滤器两HTTP复测**：首答 **24.227s/2模型**，来自 Aquarium Co-Op，追问 **7.252s/1模型**在同一来源上审定`supports`，两次都返回HTTP200和引用；用户原本问缺哪项依据，但本轮新信息实际被审查判为足以增强支持，不应强行展示“缺项”。首答机器质量门禁仍记`no_useful_next_step`，测试汇总仍EXIT2（完整验收未过）。

### 明确保留的失败
- 一次新的鱼类“首次发现水质变化”双HTTP实跑，首答 **24.698s/3模型**得到PetMD/Vetofish已审原文，追问 **5.323s/1模型**判unresolved；但当时未覆盖“今天才第一次发现”表达，显示的是来源对应缺口而非“真实开始时间”。现已修复该语义并通过本地定向回归。
- **修复后的鱼题真模型复跑失败**：首答 **32.532s/3模型**仍`answer_contract_invalid`、零可见回答；因此第二HTTP400，没有获得修复后真实鱼题的用户成功证据。不可因测试用mock造出明确缺口，就宣称整条React/SSE产品已完成。
- 真实模型偶发返回无答案，首答耗时24–33秒，部分有因果解释的结果缺少有效区分步骤。用户期望的稳定、简洁高质量首答仍FAIL。

### 验收与位置
- 新`scripts/test-aqua-g3-unresolved-specific-evidence-20261117.ts`：已审来源/用户本轮逐字片段、模型编造缺失条件拒绝、用户已报告信息不重复索取、首次发现≠开始、模型实际可支持时不展示“缺口”、React SSR首屏新增段落，**PASS**。
- 更新`scripts/test-aqua-m0-g3-cross-turn-ledger-20261115.ts`：已审但隐藏的因果候选不得继承、已审且实际显示的条件原子可有界续接、纯症状不得因误分类获得因果权威，**PASS**。
- `npm run -s check:api` **PASS**；`node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3` **53/53 PASS**。
- 本地原始真实网络记录：
  - `/tmp/aqua-g3-fresh-missing-condition-real-http-20261117.jsonl`（历史隐藏来源错位）
  - `/tmp/aqua-g3-filter-final-live-20261117.jsonl`（同源支持更新）
  - `/tmp/aqua-g3-fish-discovery-gap-live-20261117.jsonl`（旧时间语义问题）
  - `/tmp/aqua-g3-fish-first-notice-final-live-20261117.jsonl`（首答失败）
- **未进行Git stage/commit/push、生产写入或部署**。

### 下一个唯一实质门禁
在现有同源SHA/独立审核前提下修复**新题首答的零结果和不稳定耗时**，随后用另一批全新用户问题取得真实React客户端：有用首答→真实新增观察→有支持则更新、不能更新则准确指出一项**来源可核对且未被用户提供过**的条件或独立专业资料缺口；整个过程不要求用户重复观察，也不因安全审核而失去已核实的有用解释。没有此证据不能关闭G3或发布。
