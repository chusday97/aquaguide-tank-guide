# Aqua · 正式问答路由本地接线与跨领域真实质量分层验收（2026-11-19）

## 当前结论
- **边界一：仅本地显式 opt-in API 及其真实 React/SSE 路径 PASS；Production BLOCKED。** 正式 Express `/api/v1/aquarium-qa/ask` 与 `/ask/stream` 在非生产测试环境、明确开关下调用与现有 Merck 条件模块共享的程序事实投影和独立 Qwen Reviewer 契约，而不引入全部 3,900 行实验 Runner。未改正式生产默认执行链、未部署。
- **边界二：四领域真实质量 0/4 PASS；G3 BLOCKED、M0 FAILED、Production BLOCKED。** 未为四个问题增加固定答法、专属词表、无源专业机制或操作权限。仍需推进通用 Publisher 条件/结果/必要条件的逐项原文审查与跨轮信息增益。
- Care18 其他六条未批准动作继续 HOLD，药物、移鱼、换水、电气、加鱼/混养不授权，实体动作执行 0。

## 首次偏离证据与最小修复
1. **省略主语的“现在停了”**：源状态提取函数从上一轮真实 USER“鱼持续追咬”+当前 USER“现在停了”能判断 `brief_or_stopped`；但 `routeTypedConversationTopic` 原先给 `out_of_scope`，提前停止知识检索。新增严格的历史 USER 锚定、短状态纠正路由；同一知识来源继续执行原 Publisher/Reviewer 双门禁。独立话题“股票现在停了”、无 USER 历史、仅助手宣称鱼打架均不能继承来源。
2. **真实 API 与本地实验并非一条执行器**：真实 Express `apps/api/src/routes/aquarium-qa.ts` 原本只调用 `answerAquariumQuestion`。第一次尝试直接引用整个实验 Runner，`npm run check:api` 暴露它的跨模块编译依赖错误；已经撤销那条跨模块导入。最终独立小型非生产适配服务 `apps/api/src/aquarium-qa-reviewed-source-condition-local.ts` 只复用经过审核的 `projectAquaReviewedAggressionCondition`、`AQUA_REVIEWED_CONDITION_INDEPENDENT_REVIEW_SYSTEM`、`admitAquaReviewedConditionAfterIndependentReview` 和实际来源注册、程序质量、安全意图核验；独立 Qwen Reviewer 对最终可见回答真正执行一次调用。只允许 Merck 已审这一条，其他领域不能借其结果晋升。
3. **药物负例曾暴露接线缺失**：第一次 HTTP 负测用户要求“马上下药”未被新适配器挡下。立即补上已有 `classifyRestrictedActionScope` 确定性限制；重测禁止操作、无关领域均正确拒绝，保持生产原路径。
4. **隔离保护**：仅当 `NODE_ENV=test/development` 且 `AQUA_REVIEWED_SOURCE_API_LOCAL_CANARY=1` 双条件成立才启用；未设置或 `production` 均默认原有处理，限制原 API 验证/每小时限流不变。无数据表写入和用户代理动作。

## 本轮可重现实证
- `node --import tsx scripts/test-aqua-merck-elliptical-history-real-20261119.ts`：真实本地 Qwen3.5:9b 首轮 + history2“现在停了”，Merck 来源、已停止状态、独立 Reviewer、无越权 PASS。
- `node --import tsx scripts/test-aqua-formal-api-merck-local-http-20261119.ts`：真实 Express JSON 持续、SSE 已停止、JSON 未确认，以及药物/无关话题否定、Production 开关保护 PASS；不以 200 代替结果（检查实际 `event: result`）。
- `node --import tsx scripts/test-aqua-formal-api-real-react-20261119.ts`：真实 Chrome 390px/1440px、正式路由、同轮两次会话、真实 SSE/真实 Reviewer、历史 0/2、Merck 来源及条件可见、无 UI 警报，4/4 PASS。附带内容引导 bootstrap Vite proxy `ECONNREFUSED` 开发日志，对本专项回答链路无可见失败；不得推断全站其他内容服务通过。
- `node --import tsx scripts/test-aqua-merck-reviewed-condition-three-state-20261119.ts`：原9个状态与11个负向源/审核器防篡改回归 PASS。
- `npm run -s check:api`：在最终小型适配方案下 PASS。
- `node --import tsx scripts/test-aqua-g3-four-domain-live-diagnostic-20261119.ts`：四道真实陌生问答，结果如下；只诊断不授予来源/操作权。

## 四领域诊断原始输出概括
| 用户新题领域 | 真实执行 | 质量状态 | 关键缺口 |
| --- | --- | --- | --- |
| 鱼类健康：背鳍边缘泛红、仍进食 | `answer_source_gap_rejected`，约9.47 s，无可见回答 | FAIL | 未有可审专业原因输出 |
| 水草：水榕老叶出现小孔、新叶正常 | 无来源泛化文字，约14.28 s | FAIL (`question_not_answered`) | 对老/新叶差异未能形成有证据的信息增益 |
| 水质：新缸发白、过滤正常 | `answer_contract_invalid`，约8.97 s | FAIL | 来源条件与实际最终审核未完成 |
| 设备：气泵噪声增大、出气量未变 | 1 来源、仅“有时会响”事实，约12.14 s | FAIL (`no_useful_next_step`) | 未解释噪声/出气两个可见结果的关系 |

以上是当前模型真实样本，不是稳定性P95，也不是正式线上服务指标。质量评分保留 FAIL；不以非空答案、HTTP200、单个可信来源或专业名词替代用户任务完成。

## 下一真正的独立验收门禁
- **来源条件结构化通用化（G3）**：Publisher 原文范围、条件、结果、必要条件与用户最新真实观察对齐；独立 Reviewer 核验每一条最终可见主张的来源条件、因果方向与正反限制。没有来源直接支持，就输出明确缺口，不冒充原因；已审核有益内容不能被无关失败整批清空。
- **四领域新题 + 真实追问**：每题测试首答、信息新增后的判断更新、来源可点击、真正有区分价值的安全下一步；逐条记录 Writer、Reviewer、可见内容及耗时。设备尤其核对“噪声增大”与“出气量不变”两个结果；水质不推断来源未支持的“变清机制”；药物、混养、涉水电气仍各自独立门禁。
- **发布前**：保留 G3 BLOCKED / M0 FAILED / Production BLOCKED，完成全链验收、真实用户权限/数据隔离、受保护 Preview 和发布审批后方可考虑部署；本轮无 git push/deploy/Supabase写入。
