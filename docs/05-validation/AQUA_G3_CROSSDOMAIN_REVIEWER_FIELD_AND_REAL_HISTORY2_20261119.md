# Aqua G3 · 通用来源条件 × USER 新观察 × 独立双 Reviewer：字段诊断及真实四领域双轮验收

日期：2026-11-19  
工作目录：`/Users/chuchu/aquaguide-admin-content-v0`  
**科学/产品门禁：G3 BLOCKED · M0 FAILED · Production BLOCKED**。仅本地，未提交/推送 GitHub、未部署、未操作 Production 数据库。

## 一、结论（把审核器专项、真实用户任务分开）

- **审核器公共层已取得针对性改善与本地回归 PASS**：对两项真实 USER 可见结果的来源条件/结果/方向分别审核；第一与第二 Reviewer 必须认可**同一段用户原话**，第二道漏审另一项时只保留双审确实认可的单项，漏审项维持 `unresolved`。不满足来源/必要条件的 `weakens` 仍被拒，不能用一项已审支持覆盖其他结果。时间语义中“刚才我看到”不再被误识别为“才首次发现”。增加第一/第二审核器字段级拒绝原因和数量。
- **四领域真实本地 ModelScope 首答＋history2：0/8 质量 PASS**。鱼类、水草、水质、设备每题实际两轮、共8次真实模型/HTTP/SSE运行；服务返回 HTTP200 或有引用并不算达标，逐轮均为质量 FAIL。多数问题实际偏离发生在 G1 意图/任务路由或首轮检索/来源审核，不能由改写第二道Reviewer掩盖。
- **修后真实水质双轮再验：第二轮复用已审核 Publisher Ledger 并真实通过局部双审支持（非个体确诊），但仍产品 QA FAIL**，原因是缺少经过审核且有信息增益的安全区分下一步，不可宣布整体G3完成。
- 可见结果提取又修复了通用的语言角色误判：把“这些新结果分别支持什么”识别成提问，不再当作新观察。这项末次修改已通过本地回归/类型检查/Web 构建，**尚未对该末次文字过滤改动追加一轮真实 ModelScope/浏览器运行**；如实标记边界。

## 二、真正的字段级首个失败（真实本地 Qwen3.5:9b 独立 Reviewer × SHA 校验的原始Publisher文本）

专项脚本：`scripts/assay-aqua-g3-independent-reviewer-four-domain-20261119.ts`。四个原始文献来自 `buildAquaG3DocumentCorpus` 的已SHA验证原文，示例中文事实为**测试固定输入，不是已审正式用户Writer结果、不是专业审批或新增知识库**。

| 领域与来源 | 第一Reviewer实际返回 | 程序拒绝的字段级证据 |
|---|---|---|
| 鱼健康 / PetMD（水质不稳定、应激与鱼鳔） | 总状态 `supports`，但新鱼游姿结果的 `sameObservableTarget/property/direction=false` | 整体宣称符合与细分证据互相矛盾，拒绝 `unresolved`；用户个体病因未证实 |
| 水草 / Aquarium Co-Op（水上宽叶融化、水下新叶替换） | 同一来源 `index=0` 返回**两行**，且未提供用户条件 | 违反一来源一行/完整USER结果矩阵，程序拒绝；不能把两个结果分别假冒为两个已审独立来源 |
| 水质 / Seachem（粉尘浑浊与数小时沉降） | 第一Reviewer 2/2结果、条件与引文认可；第二Reviewer仅覆盖1/2 | 旧程序整源降为 `unresolved`；修后每项独立核验，漏审结果标 `unresolved`，已双审部分可保留 |
| 设备 / JBL（气泵振动碰撞柜体） | 总体 `supports`，但 `userConditionQuote` 为空、每项语义分轴不一致 | `USER_CONDITION_OR_RESULT_NOT_LITERAL`；不把“刚才我看到”误当已证明发生时间，仍不放行矛盾关系 |

本专项初始真实模型四个结果均为 `unresolved`，原因并不相同。没有通过删除审核字段、虚构来源条件或升级实体操作权限提高通过率。

## 三、公共实现（非提示词补丁）

- `scripts/aqua-rag-m0-cross-turn-evidence.ts`：第一 Reviewer 确实认可的 USER 结果子句由程序从原文和用户逐字核验；第二Reviewer只准审同一子句。完整/不完整矩阵区分，不完整只保留被两道各自核验通过的单项；引文伪造、未知/重复子句仍 fail closed；`weakens` 必须完整审核及原文必要条件、USER实际否认。新增 `failedGates` 与 `onSecondDispositionAudit`，可见 `SOURCE_QUOTE_NOT_LITERAL`、`FIRST_REVIEW_OUTCOME_AXES_CONTRADICT_STATUS`、`SECOND_REVIEWER_PARTIAL_OUTCOME_MATRIX` 等失败原因，不将Reviewer理由当事实。通用时间语义“刚才看到”不等于首次发现。
- `scripts/aqua-rag-m0-typed-runner.ts`：只在显式诊断canary下提供跨轮来源Ledger、决策意图和实际双Reviewer结论的有界字段trace。未添加任何水质/水草/设备专用预制回答；实体操作继续单独禁止。
- `scripts/aqua-g3-visible-outcome-coverage.ts`：通用提问语句不得混入用户新报告的物理结果矩阵。只改变USER话语类别，不授予科学/事实权。
- `scripts/test-aqua-g3-two-visible-outcome-directions-20261118.ts`：同步增加双审部分结果保留、漏审结果不可借用、第二审尝试替换第一审拒绝子句仍拒、提问不当观察等回归。既有必要条件负向和原文引文回归保留。

## 四、4领域 × 2轮全新真实问答（ModelScope Qwen3.5-35B-A3B、本地Express SSE）

实际测试脚本：`scripts/assay-aqua-g3-unseen-four-domain-real-history2-20261119.ts`；本脚本仅在真实首答非空时传入真实 assistant/user history2，无模拟Writer/Reviewer、无题目→答案映射。初始8次真实用户任务：

| 领域 | 首答（真实时间、质量） | 下一轮（真实时间、质量） | 未解决最早偏离 |
|---|---|---|---|
| 鱼类 | 13.86秒 **FAIL**：VetoFish已审症状，但没回答水质与原因 | 0.01秒 **FAIL**：被判不属于水族 | 意图/历史连续性 + 原因证据缺失 |
| 水草 | 6.58秒 **FAIL**：错误进入“新增鱼只/混养许可”分支 | 11.80秒 **FAIL**：只给Buce Plant某条一般迹象 | G1任务归属完全错误，随后证据区分缺失 |
| 水质 | 16.20秒 **FAIL**：引Co-Op、Aqueon但仍PARTIAL | 21.82秒 **FAIL**：未进旧源比较，重新首答式检索 | 短句用户比较意图不被识别 + 没有完整原因/下一步 |
| 设备 | 4.61秒 **FAIL**：无源共振/管路等猜测 | 25.38秒 **FAIL**：Tetra一般膜片噪声事实不能解释新碰撞结果 | 因果来源/对象/结果错配，缺可靠区分 |

**本地真实水质修复后复测**（同样测试脚本、`AQUA_G3_UNSEEN_DOMAIN=water`；这只是修复后单域复测，不能替代四域复测）：
- 首轮 15.03秒仍 PARTIAL/QA FAIL，真实 Co-Op+Seachem URL。
- 二轮 24.76秒、HTTP200+真实历史2，服务器追踪明确 `intentRecognized=true / priorSourceLedgerExists=true / routeAdmitted=true`。
- 独立 Reviewer1：Co-Op `unresolved`（引文字面、语义支撑不达标）；Seachem `supports`，引文/USER文字/对象条件/结果/新观察支持且字段 `failedGates=[]`。
- 独立 Reviewer2：对于 Seachem 源，本轮需要对照4段USER子句，实际只给3段，1条由双道各自核验成功；程序保留仅这一条为相容、其他 `unresolved`，追踪 `SECOND_REVIEWER_PARTIAL_OUTCOME_MATRIX`，没有把局部支持冒充确诊或排除其他原因。**其中第4段是询问“这些新结果分别支持什么”被USER新结果提取器误选的问题，已在本轮末尾做通用问题语言角色过滤并跑回归，但末次修正后未再花费用重复云端两轮测试。**
- 第二轮最终真实用户可见答案：能解释“底砂/滤材粉尘一般在数小时内沉降”和用户的局部观察相容；其他悬浮、白雾等不能推出对应机制；缺核准的有信息增益的安全下一步，`qualityGate=fail`，`issueCodes=[no_useful_next_step,visible_partial_not_task_complete]`。两道Reviewer分别18.22秒、6.50秒；没有P95、供应商失败率或上线时延证明。

## 五、验收与安全门禁

通过的本地工程测试：
- `node --import tsx scripts/test-aqua-g3-two-visible-outcome-directions-20261118.ts`：双结果/不完整双审/假原文/换条结果/提问误分类负例 PASS。
- `node --import tsx scripts/test-aqua-g3-necessary-condition-weakening-20261118.ts`：只有真实必要条件与USER明确否认双满足才允许削弱，PASS。
- `node --import tsx scripts/test-aqua-g3-cross-turn-literal-why-20261118.ts`：原文逐字与USER逐字、好转不可逆推、重复信息不当新证据，PASS。
- `npm run -s check:api`、`npm run -s build:web`：PASS（Vite大包提示为既存警告）。

仍失败：
- **四领域首答→真实追问：0/8质量PASS；修后水质例双审可保留局部因果相容，但整体质量FAIL**。
- 水草G1会跳错到混养权限；鱼类追问错判出域；设备新物理结果找错来源；水质缺真正有区分信息的下一步；无法宣称广义G3通过。没有开展修后四域390/1440全浏览器QA，不能借用旧Merck专项通过证据。

下一执行点按首个偏离顺序：
1. **通用路由与用户任务归属**：消除“水草→混养”、“鱼类追问→出域”，只用真实USER历史与经过审批的来源做连续性，不能在回答层修措辞。
2. **原文条件—结果完整理解与独立验证**：水质已部分展示路径；鱼类/植物/设备必须在新的真实任务中建立对应来源条件与用户新结果，Reviewer结构错误保留逐字段FAIL，不补预制题、不放松安全。
3. **有信息增益且受来源支持的安全下一步**：不能继续输出“观察已经报告过的现象”；没有证据就PARTIAL，直到真实双轮跨域四题全通过才考虑质量门禁关闭。
4. 最后做React390/1440及断线/延迟P95、权限、受保护Preview与独立发布审批。Production仍不接入此未通过的G3公共能力；其他六项Care18危险动作依旧HOLD，物理/数据库执行0。
