# Aqua G3 · 跨领域 Publisher 条件 × USER 新结果 × 双 Reviewer · 分源审核与真实验收（2026-11-19）

## 发布结论
**G3 BLOCKED / M0 FAILED / Production BLOCKED。** 本轮仅在唯一 Aqua 本地主项目修复和验收，未 push GitHub、未部署 Vercel、未操作 Production Supabase。跨领域还没有达到用户任务完成标准，不以 HTTP200、检索到来源或局部 Reviewer supports 代替产品 PASS。没有为任何鱼病、水草、水质、设备问题添加预制回答、专用事实规则或其他药物/混养/电气操作许可。

## 三层原文到输出追查
1. **Publisher 原文的条件和结果**：复用现有 SHA-verified 源与 server-side sourceSpanChoices。Reviewer 不能用“同主题”偷换观察结果；原文只说明发生不能推导改善；只有显式必要条件的否定才可以弱化。
2. **USER 本轮新观察**：只有真实用户文本中的条件与实际可见结果能够进入审核。每个结果独立检查对象、属性、时间和变化方向；不能把用户做过的操作当成结果，不能把 assistant 文字变成用户事实。第一道 Reviewer 的 secondary 结果不再因不是主 userEffect 就被提前丢掉，但主 userEffect 必须仍获自身证据；只有第二道 Reviewer 对同一个 SOURCE/USER result 再次同意才能展示为 supports/weakens。
3. **Reviewer 的原始拒绝原因**：使用现有 onDispositionAudit 和 onSecondDispositionAudit 字段的失败码、原文与 USER 对齐证据，保留原始失败不改判。真实局部独立 Reviewer 四领域测试证实：鱼类第一审 per-result sourceCondition/sourceOutcome 漏写导致 FIRST_REVIEW_OUTCOME_AXES_CONTRADICT_STATUS；水草同 index 两条 decisions、缺用户条件导致 REVIEWER_SOURCE_ROW_COUNT_MISMATCH；设备用户条件为空导致 USER_CONDITION_OR_RESULT_NOT_LITERAL；水质真实先得某源双审认可而其它源仍缺行。不能将这些模型提议替代最终程序准入。

## 本轮局部工程更改
- `scripts/aqua-rag-m0-cross-turn-evidence.ts`：保留第一道 Reviewer 的所有逐项获审结果供第二审核，但 `initialPrimaryProved` 必须包含首道所选的 primary USER 结果；没有独立第二审的 secondary 不被放行。新增显式本地开关 `AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY=1`：如果一次最多3条源却多源 Reviewer 漏行，复用同一严格的双审函数逐个来源提交，最终合并原顺序、原 source identity、独立审计 index。每源一条完整结果，最多3源、最多6模型调用，失败即 unresolved、无重试补造、无降低任何审核条件。
- `scripts/aqua-rag-m0-typed-runner.ts`：`AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY=1` 时单一已核 source 的多结果追问也走通用矩阵，不再退到只处理一条结果的旧路径；审计真实 Reviewer 调用数及 per-source 模式，以免多源分批仍显示“调用1次”。
- `scripts/aqua-rag-m0-safety-intent.ts`：修复 generic `入鱼` 子串错误命中 `转入鱼缸`（水草）导致误入加鱼权限流程；真正 `加鱼`、`新鱼入缸`、`入鱼`、用药等风险提问继续独立拦截。
- `scripts/test-aqua-g3-source-isolated-universal-review-20261119.ts`：注入伪 Reviewer 3源、3原 index、全部 unresolved 的失效测试；绝非真实模型 PASS 证据。

## 真实 ModelScope 四领域新题首答与追问（本轮第一遍）
`scripts/assay-aqua-g3-unseen-four-domain-real-history2-20261119.ts`，真实本地 Express SSE、ModelScope Qwen3.5-35B-A3B。首答后仅有真实非空 assistant 才传递 history2，不用预制历史。
| 领域 | 首答 | 追问 | 首轮实际失败 |
| --- | --- | --- | --- |
| 鱼类健康（游姿 + 水质） | FAIL | FAIL | 真实来源有水质与鱼鳔条件，首答是 PARTIAL；二审未批准 source/user 同一结果，降回 unresolved |
| 水草（旧叶／新叶） | FAIL | FAIL | 首问“转入鱼缸”误触发新增鱼许可；二轮无有效源结果对应 |
| 水质（灰白 + 粉尘） | FAIL | FAIL | 有 Coop/Aqueon/Seachem 一般来源，首答因果任务 incomplete；追问整体多源矩阵漏行 |
| 设备（气泵敲击 + 气泡量） | FAIL | FAIL | 首答无可靠来源的宽泛机制；追问只拿到膜片相关一般事实而非所问敲柜变化 |
**首答＋追问合计 0/8 产品质量 PASS**，旧失败没有被忽略。此轮只是本地 Express SSE，不代表正式 Production 默认 API 或真实 Chrome 双端验收。

## 修复后真实验证
- **水草同一新题两轮**：修复安全误路由后，真实首答约23.4秒正确进入原文检索，指向 Buce Plant 融叶迹象，不再误报“新增鱼只”；但没有原文证明新旧叶大小/变薄与缺肥的具体对照，首答 FAIL。history2约18.4秒，审核没有因相似话题而自造因果，对四项 USER 子句全部 unresolved；追问 FAIL。
- **水质同一新题两轮，显式单源分批开关**：首答约41.6秒，部分证据、QA FAIL；真实追问约38.7秒，引用 Aquarium Co-Op 与 Seachem 两源。第一来源只描述颗粒导致浑浊，保持 unresolved；Seachem 的粉尘几小时后沉降与用户“细粉沉底、悬浮颗粒减少”两项观察经**第一、第二独立 Reviewer**双审确认为 source-compatible/non-diagnostic，第三项“仍有白雾”unresolved。审计显示第一Reviewer按两源2次 + 第二Reviewer1次，源链接与已审范围不丢失。**整条 QA 仍 FAIL：no_useful_next_step + visible_partial_not_task_complete**；不得凭局部2项 supports 说水质问答闭环。多模型调用会增加延迟，故该模式仍只本地显式实验，不开启默认生产流量。

## 静态及安全回归
- `npm run -s check:api` PASS；`npm run -s build:web` PASS（构建有chunk大小提示，不影响构建成功）。
- `test-aqua-g3-source-isolated-universal-review-20261119.ts`、`test-aqua-g3-two-visible-outcome-directions-20261118.ts`、`test-aqua-g3-cross-turn-literal-why-20261118.ts`、`test-aqua-g3-necessary-condition-weakening-20261118.ts` PASS。缺引用、审核器重复/漏行、没有必要条件就反证、用其他结果替换主结果仍 fail-closed。
- `test-aqua-m0-g3-negated-stocking-routing-20261115.ts`、`test-aqua-m0-g3-followup-stock-intent-20261113.ts`、`test-aqua-g3-negated-equipment-work-route-20261118.ts` PASS；直接6项文本正负例验证植物“转入鱼缸”none、真正入鱼/加鱼/新鱼入缸 livestock_change、下药 medication_or_treatment。
- `node scripts/aqua-rag-m0-chain-audit.mjs --check` PASS 仅代表治理结构，明确输出 M0 FAILED / Production BLOCKED。

## 唯一下一道门禁
用**通用 source-relation coverage 而非关键词或定制答法**来提高首答检索对用户目标结果的覆盖：在引用前检查来源是否真正支持 USER 正在比较的条件、结果、必要性及变化方向，缺少对照资料就明确缺口。再针对真实来源和全新用户四领域四首答/四追问验证 Reviewer2 的逐项双核验可用性、具有信息增益的安全下一步、来源可点击及延迟成本；最后再做 React 390/1440 两端真实回归。分源审核模式在质量提升与时延成本取得充分证据前保持 opt-in，不发布。
