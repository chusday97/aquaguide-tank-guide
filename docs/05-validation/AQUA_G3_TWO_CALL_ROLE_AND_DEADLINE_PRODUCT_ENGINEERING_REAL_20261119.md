# Aqua G3 · Product＋Engineering 两次模型调用职责与时间边界（2026-11-19）

## 用户授权与不能跨越的产品约束
- 物种事实来自许可可复用专业结构化数据/现有Reviewed canonical；Care优先既有合法专业知识与已审事实；外部Publisher只为具体有证据缺口的因果/条件/安全操作补证。此次**未新增知识库、未联网摘取文章**。
- 仅动态Qwen Writer负责从已有审核事实和当前/历史USER观察提出**新**关系、解释与有增益只读核对；真正**独立**Qwen Reviewer仅核对新关系是否得到提供的sourceId/条件/结果支持；本地机器来源回绑、只读规则与危险实体操作权限另行核对。绝不能用已审核事实每轮重新做多次全文专业审查。
- Production/ GitHub / Vercel都不修改；维持G3 BLOCKED、M0 FAILED、Production BLOCKED。

## Expected / Observed / proven first divergence
Expected：一轮首答+真实连续追问动态生成有来源的新解释，Reviewer独立审查；出错不保留未审核新主张。普通请求应避免无限转圈等待。
Observed：先前真实SSE中 ModelScope Writer连接失败 `UND_ERR_CONNECT_TIMEOUT` 约20.844秒，另一次独立Reviewer43.172秒、首答整体55.651秒；两轮用户QA可一度2/2，也可0/2/1/2。
**PROVEN, code evidence**：
- `apps/api/src/aquarium-qa-modelscope-provider.ts` 原设置每次API `timeoutMs:55000`，两个调用分别获得独立的55秒；仅其自身调用内共享这个上限。
- `scripts/aqua-rag-m0-typed-runner.ts` 两个调用原均使用 `createAquaG3KimiBudget().limitSignal`，但 `scripts/aqua-rag-m0-kimi-budget.ts`的总时限 **115秒**、单次65秒、下一次至少30秒，没有专门给必需的独立Reviewer划分18秒窗口；第一阶段已变慢，第二阶段仍可能阻塞。
- 同时 LOCAL 旧SSE assay开启 `AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY=1`；网络瞬断可发起一次重试，消费同一阶段剩余时间。只是成本/延迟风险，不等于能证明`UND_ERR_CONNECT_TIMEOUT`的网络根因。
- 因此`Reviewer43秒`和`双模型可能超百秒`有明确代码级允许路径。**不能声称单靠缩短超时已经提高生物学回答质量**。

## Product职责不变，Engineering仅限本地opt-in G3多已审事实链
**没有新增第三次模型调用，也没有取消科学审查。**
- `scripts/aqua-rag-m0-kimi-budget.ts`新增 `createAquaG3ReviewedTwoCallBudget`（与原通用Kimi预算并存，旧预算不改）：两次模型调用共享40秒上限；Writer≤18秒，Reviewer≤18秒；起始阶段为独立Reviewer预留≥12秒；任何后续阶段余额不足直接HOLD，不能用未审核新解释换取HTTP 200 PASS。所有上下游 AbortSignal 组合传播。
- `scripts/aqua-rag-m0-typed-runner.ts`只在`AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY=1`的LOCAL动态多已审事实分支内按阶段取Signal；生成 trace: `g3_multi_reviewed_call_budget`（stage、limitMs、remainingMs、transportRetry=false、不重审已审字段）；失败带`failedStage`与安全failureCategory；始终保留已有合规Reviewed facts且`PARTIAL`。
- `apps/api/src/aquarium-qa-modelscope-provider.ts`给单次函数增加可选`allowTransportRetry`；两次调用的Writer/Reviewer统一显式false，其余既有 ModelScope 路径的原重试配置和审查能力保留。独立Reviewer仍使用真正第二次ModelScope调用和原JSON验证。
- 真正高风险操作（隔板、药物、加鱼、湿电气）从不因`scientific_claim_supported`变为执行授权。未放宽schema、SourceRegistry、自然观察增益或用户可见质量门禁。

## 验收证据
### 一次真实ModelScope Qwen3.5 35B-A3B + local Express/SSE，USER history2
`AQUA_G3_CARE_ASSAY_VARIANT=next_observation AQUA_G3_CARE_ASSAY_MAX_TURNS=2 node --import tsx scripts/assay-aqua-g3-care-reviewed-real-history2-20261119.ts`
- 首答（用户问偶发追逐、能否证明拥挤、接下来观察什么）：HTTP200、ModelScope Writer **11.912秒** / 独立 Reviewer **8.976秒** / 整体 **21.070秒**；1/1新主张通过Reviewer；真实Publisher URL为既有Merck + Aqueon；SSE机器QA PASS，含正反条件＋来源绑定的只读观察，不授予物理操作。
- 连续追问（用户确认持续追咬仍未停，更新判断）：Writer **7.394秒** / 独立Reviewer **9.455秒** / 整体 **16.972秒**；2/2新主张通过Reviewer，实际SSE机器QA PASS。
- 两次trace分别确认Writer 18秒、Reviewer18秒预算，关掉critical-path network retry，无新增Publisher网页抓取，无旧字段再次审查。
**这是一次受控真实2/2 QA PASS，不是多次重复稳定性证明，不覆盖旧4域8轮0/8失败基线。**

### mock/negative regression（不消耗云模型）
- `scripts/test-aqua-g3-reviewed-two-call-budget-20261119.ts`：40/18/18秒、Reviewer预留12秒、剩余预算耗尽拒绝新调用、上游已取消时Signal正确传播、2次调用的AbortSignal独立；模拟 UND_ERR_CONNECT_TIMEOUT 仅尝试一次，原非此路径可选retry仍保留。
- `scripts/test-aqua-g3-reviewed-two-call-runner-20261119.ts`：完整inject runner的成功、Reviewer传输失败、Writer无有效新主张、用户取消4路径；成功必须实际Writer→Reviewer；失败只显示PARTIAL/旧Reviewed来源，不跳过Reviewer或授权物理操作。
- 兼容既有：`scripts/test-aqua-g3-multi-reviewed-modelscope-request-contract-20261119.ts`、`scripts/test-aqua-g3-condition-contrast-review-handoff-20261119.ts`、`scripts/test-aqua-g3-care-multi-reviewed-history2-20261119.ts`、`scripts/test-aqua-g3-multi-reviewed-only-new-claims-20261119.ts`、`scripts/test-aqua-g3-reviewed-fact-task-qa-and-stocking-20261119.ts`、`scripts/test-aqua-m0-universal-adversarial-quality-20261112.ts`全部本地 PASS。
- `npm run -s check:api`、`npm run -s build:web`、限定工作区`git diff --check`、`node scripts/aqua-rag-m0-chain-audit.mjs --check`全部 PASS；只读治理脚本仍宣告 `M0=FAILED/PRODUCTION=BLOCKED/G3 BLOCKED`。Web旧大chunk warning非本轮业务门禁。

## 未完成与唯一下一项验收门禁
**Product+Engineering 两次调用职责已实核；预算和失败保守回退已落实（LOCAL仅试验），但不宣布RAG整体修好。**
- **真实稳定性**：需要同一实现、不同全新自然问法和真实反向USER观察，连续稳定通过，附Writer/Reviewer各自耗时、失败原因、引用、操作权限；不随机重试到一次绿色。即使固定最大时间，也不表示能消除ModelScope底层网络连接超时或提升回答的知识覆盖。
- **跨领域**：鱼健康、水草、水质、设备4域×首答＋真实USER追问，原0/8产品QA未关闭；已有结构化/专业事实没有覆盖的仍PARTIAL，不凭模型补造原因，不要求自己重新建库。
- **真实React/设备**：本轮只有受控Express/SSE，尚未完成手机390px和桌面1440px真实浏览器问答、加载/中断、恢复、来源与操作检查。
- 不提交到GitHub、不部署/生产写入。只有完成上述独立QA才考虑进发布门禁。
