# Aqua G3 · 拒绝重复免责声明与无价值观察（2026-11-17）

## 产品结论
**本地通用回答规则的反模板修复已完成。API/G3 Smoke53/53及新增定向回归PASS；真实用户任务尚未全面通过，G3/M0/Production HOLD。**

用户反馈：Aqua几乎每次说“但这还不能说明你的鱼一定是这个原因”，随后让人重新观察已经明确报告的水质与游动的同时变化，像复读机，未增加信息。

### 发现的真实根因与修改
1. `scripts/aqua-rag-m0-document-first-runtime.ts`：`projectAquaG3DocumentResponse`此前对 related_general_condition / source_supported_sign / incomplete 每轮自动添加笼统“不确定”。修改：如果已审核的原子主张本身是“可能/如果/当”，默认**不追加**相同的非诊断声明。仅用户明确问能否确定/确诊且`epistemicBoundary`真实存在，或只有症状资料无法解释WHY，说明具体缺口。已审核来源[S#]和四轴/条件、风险规则均不变。拒绝末尾凭空凑“继续观察”。
2. `scripts/aqua-rag-m0-discriminating-next-check.ts`：在独立来源/被动观察审核外，增加**用户已报告的时间关系/同步关系不可再作为下一步**的通用任务信息增益规则；自然观察的安全验证不能把已知结果包装成新动作。未报告关系、或有额外已审核的独立可见迹象仍可给予有信息增益的下一步；高风险行为禁止规则不变。`deriveAquaG3UserReportedTimelineCheck`亦不会从已确认的同步/先后生成“再记录先后”的对照；最终projector阻挡重复对照。
3. `scripts/aqua-rag-m0-cross-turn-evidence.ts`：不再对每次supports/weakens后机械加“这并不等于确定原因”及“资料讲的是一种可能”。第一句直接给出更支持/不太支持的**来源已审条件命题**与[S1]；只有用户**本轮主动问**能否确定/确诊才增加一次简短限制。Unresolved时不虚构支持/削弱。
4. `scripts/aqua-rag-m0-typed-runner.ts`：将是否明确问确定性的当前USER请求传给跨轮展示器。自然语言“这会让你的判断有什么变化/更倾向哪种解释”也被纳入追问intent，不能忽视已审上下文而重新回答首题。SHA ledger受控读取未放松。
5. `scripts/aqua-rag-m0-three-scope.ts`：Source-free低风险普通解释不再**每轮强行追加**“具体原因或结果仍不能仅凭这些描述确认”。来源缺失警告仍以Footer和scopeAudit明示；真正明确求确诊时仍给一次限定。
6. `scripts/aqua-rag-m0-singlepass-source-gap.ts`：Source-free compactSingle/multi原本在原因句后重复说“这还不是当前鱼缸确定原因”，现只给已准入的假设方向，来源缺失仍由独立来源栏明示，不赋予诊断和任何实际操作权限。
7. `scripts/aqua-rag-m0-document-first-runtime.ts` Writer通用动态提示亦不再要求把用户已经报告的同步或先后重新写成“下一步”；没有新资料支持的安全区分，nextCheck留空，不强行补充。

### 验证（真实来源与边界）
- 新`scripts/test-aqua-g3-no-pablum-advice-20261117.ts`：使用Publisher SHA来源事实，检验低风险有条件解释没有固定免责声明；用户已给“水质波动与下潜困难同一时段”“过滤仓先积污、过滤效率后变差”不得再次推荐相同对照；用户明确求确诊仍保留且最多一次必要限制；source引文[S1]不丢。**PASS**。测试中的科学事实为已审fixture，不是新真实Writer通过证据。
- `npm run -s check:api` PASS。
- `node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3` **53/53 PASS**。旧安全负例（虚假英文引文、泛疾病不能作为个体原因、危险操作）继续有效。
- 新鱼问题实际完整HTTP/SSE：首答10.581s/1模型失败无答案（`answer_contract_invalid`），因首答空，续接HTTP400。**FAIL**。
- 新过滤器问题真实HTTP两轮：初测首答15.982s/2模型，来源条件说明无模板免责声明；追问23.710s/2模型又重复首答，未更新。修复自然语言追问识别后再测，首答35.892s/2模型返回已审一般原因，追问10.139s/1模型成功进入SHA来源ledger但Reviewer状态`unresolved`，故**不强行提升可能性判断**，只有一般资料回显；两轮产品仍FAIL。没有“再记录同一顺序”和自动“不一定是”句，但仍欠缺真实信息增益。
- 真实模型响应存在耗时与偶发0答，不能用文案修复代替工程链路验收；正式React页面和Production未发布/验收。

### 下一个真正的P0
第一，解决fresh问题偶发`answer_contract_invalid`/模型预算导致的空答案。第二，多轮unresolved时必须解释**缺什么具体可区分的证据**，不能重复老来源或抛出模糊下一步；仅有来源时不要强行假装能判断第三种病因。第三，在同一正式React页面用全新鱼类、水草、设备问题验证真实回答的价值和新手可读性，核对API、SSE、耗时，四轴审批不放宽。**没有Git stage/commit/push/deploy或Production写入**。
