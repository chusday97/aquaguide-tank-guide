# Aqua · P2 性能与构建、P0 RAG 真实独立审核（2026-11-20）

范围：本地 Aqua 唯一工作区 `/Users/chuchu/aquaguide-admin-content-v0`。两条主线独立验收；没有 Git commit/push、部署、生产数据库写入或科学/加鱼权限放宽。旧 UI 六模块 390px/1440px 深度 12/12 PASS 仍作为独立已关闭主线，**不能替代本报告的 RAG 质量**。

## P2 · 构建与类型

- `npm run -s check:api`：本轮及最终修改后执行，**exit 0 / PASS**。
- `npm run -s build:web`：完整 Vite 构建 exit 0，3,350 modules transformed，最终修改后 6.22s。80个 dist/assets 文件（首次检查），**大于500kB chunk 警告仍存在**；不是构建失败。主入口 JS 3,075.96kB（gzip711.31kB），react-three-fiber 889.15kB（gzip238.43kB），App 607.20kB，Aquarium389.11kB（均构建压缩后，非传输最终证明）。
- 本轮变更源代码 `git diff --check` 精确三文件 PASS；项目历史 Dirty 文件不适合用全工作区结果否定这次变更。

## P2 · 真实浏览器与云发布接口耗时（仍需要优化）

证据：`scripts/assay-aqua-p2-local-cold-latency-20261120.mjs` 与 `evals/aquarium-qa/AQUA_P2_UI_AND_CONTENT_API_LATENCY_CORRECTED_20261120.json`。Playwright 对真实 local Vite Chrome 进行新 browser context 与同 context reload 对照，390×844及1440×900。**“fresh-context”不等于操作系统或服务端真正冷启动**。第一版错误地等待桌面隐藏的移动端 Care 按钮及未选物种的混养结果，曾超时，已更正测试前置条件，不计真实性能失败。

| 页面 | 390 新上下文/刷新(ms) | 1440 新上下文/刷新(ms) |
|---|---|---|
| 图鉴可操作搜索 | 6668 / 6416 | 6594 / 6488 |
| 养护可见入口 | 6091 / 5917 | 6084 / 5924 |
| 混养 B＋2物种可见入口 | 6145 / 5949 | 6155 / 5927 |

- 实际 HTML DOMContentLoaded 大多90–318ms，但前端约6s才能显示可操作入口；同页刷新仍慢，不是只因首次浏览器缓存。
- 图鉴最长主线程 longtask 518–572ms；养护/混养对应控件阶段最多约80ms，不能凭longtask声称所有页延迟来自3D。
- 本地API `/api/v1/content-bootstrap?locale=zh-CN` 五次真实只读 HTTP200 `publication-snapshot`（约434383字符）：**3713 / 1774 / 1473 / 1098 / 3237ms**。另一次独立 Chrome 首次 Care GET 本接口 **4218ms**，整个 Care 控件约5246ms出现。
- **有明确链路证据**：`src/main.tsx` 在 React `createRoot().render()` 之前 await `hydrateLocalAdminFileStores()` 再 `Promise.all([hydratePublishedContentCatalog(),hydrateReviewedCompatibilityEvidence()])`；`src/data/runtimeContentCatalog.ts` 需要请求真正 Supabase `content-bootstrap`，默认AbortSignal.timeout(5000)。因此发布数据请求和兼容性数据初始化处于首次挂载关键路径。为何接口多次需要1–4s以及是否允许有版本/TTL/降级首屏，需要再独立决定；**未未经授权修改缓存、没有降低新数据可信度或展示未核准权威事实**。
- Mac 磁盘约97%占用，剩余约14GiB；没有验证它导致此6s延迟，未进行危险清理。
- **P2评定：构建PASS，类型PASS；启动性能仍待优化；生产发布门禁不改变。**

## P0 · 百炼检索先于生成的历史基线

`evals/aquarium-qa/AQUA_G3_FOURDOMAIN_BAILIAN_TOP5_20261120.json`：真实Embedding/Rerank、16个问题、15个已有专业原文召回标注且1个明确source gap；Top5 `15/15` 数值召回PASS，词法0/15；**manualWrongObjectReviewPending=true**。指标只代表命中source ID，**不是原文适用性、科学因果/不同可见结果或回答合格**。

## P0 · 新四领域真实模型 + 真实追问（本轮FAIL）

新脚本 `scripts/assay-aqua-g3-real-new-holdout-20261120-r2.ts`：四领域不同于旧验收的问题＋第二轮USER新增观察，真实本地HTTP/SSE、ModelScope Qwen实际 Writer、独立模型请求的Reviewer（调用到时），真实百炼检索，输出不注入、拒绝重复请求刷PASS。记录 `evals/aquarium-qa/AQUA_G3_REAL_NEW_HOLDOUT_{DISEASE,MIXING,WATER,CARE}_20261120_R2.jsonl`；水质在意图修复后独立 `_WATER_20261120_R3.jsonl`。**严格首答0/4，合格History2 0/4**。

| 领域 | 首答实测 | 新观察追问 | 首阻断 |
|---|---|---|---|
| 疾病 | HTTP200约3.8s，0来源、0 Reviewer，QA=review、FAIL | 约3.8s，0 Reviewer，QA=fail | 走一般解释路由，缺真实独立专业审核 |
| 混养 | 约28.1s，Reviewer两次尝试、5项拒绝，0可展示专业来源、PARTIAL | 约0.113s，机器QA=pass但0新Reviewer和taskComplete=false，严格FAIL | 操作许可/来源适用关系不可直接放行；机器分不能当Reviewer |
| 水质 R2→R3 | R2约13.1s，3事实通过但intent=other；R3约17s，intent=distinguish、独立Reviewer同意细菌侧及细屑侧3项事实，**仍只有条件没有各侧不同结果证明**，QA=fail、PARTIAL | 约6.0s，无新的独立Reviewer，没有充分支持/削弱排序，FAIL | `sourceEffectProofAdmitted=false`，`reviewedBothAlternatives=false` |
| 水草养护 | 约32.56s，Writer被provider finish_reason=length截断，输出空、SSE answer_contract_invalid，0有效Reviewer | 因首答空而跳过 | 模型返回不完整≠缺专业来源 |

- 最关键的字段界限：`Reviewer status=supported`、`atomicAccepted=true`、`alternativeCoverage.sourceSupportsAlternative=true` 不等于 `sourceEffectProofAdmitted` 或 USER新增观察结果的支持/削弱关系。若原文仅支持「有颗粒」这一条件，不能重复作为独立后果。有部分已核事实应保留并标PARTIAL，**不得放宽来源四轴、独立Reviewer或药物/加鱼/涉水电气的许可规则**。
- 本地最小通用意图修复：`scripts/aqua-rag-m0-discriminating-next-check.ts` 和 `scripts/aqua-rag-m0-first-answer-task-evidence.ts` 允许「A和B分别要看哪些依据/证据/条件」识别两侧；4正3负新测试PASS，旧两备选来源/条件不等于不同结果负例PASS。修后真实水质R3确认 intent=distinguish 且两侧原文分别进入Reviewer，**但产品仍FAIL**。
- 错误可见性修复：`scripts/aqua-rag-m0-typed-runner.ts` 为 catch 记录有边界脱敏错误提示（不触发科研结论）；当ModelScope明确报告 `AQUA_MODELSCOPE_TRUNCATED_RESPONSE`，输出用户可见、安全、无专业引用、`complete=false`的PARTIAL，避免空白SSE。新增`scripts/test-aqua-g3-truncated-visible-partial-20261120.ts` 使用**注入失败**测试PASS：1次失败模型调用、0来源、0操作许可、0任务完成。**还没有修复后真实水草问答合格证据，不能将此测试当云Reviewer验收**。
- 变更后脚本合同、两侧审批负例、API类型以及完整Vite Web构建全PASS；这些是代码/错误处理门禁，非四域科学质量。

## 唯一下一工程主线

1. 保持科学Reviewer和操作权限不变。对水质R3中每项原文审核事实分别提取**不同可见结果与任务比较方向**的确切原文；没有就标来源不足，不能把条件冒充结果。为新观察的支持/削弱单独执行必要Reviewer，禁止仅凭上一轮Assistant引言完成。
2. 疾病检查**为什么没有进入独立Reviewer**；混养按`rejected.reason`分开处理对象不匹配和真正操作授权。水草的截断应在提供商调用可靠性层诊断而非提升截断JSON为有效回答，至少向用户保留明确PARTIAL。
3. P2优化优先做启动请求瀑布图/版本来源缓存时效策略与可信权威展示门禁的对照测试，证明首屏由约6s下降且用户仍读取发布版本，不能因为构建PASS假定速度已合格。

**最终状态：P2 Build PASS / API Types PASS / Performance OPEN；P0 RAG REAL 0/4、History2 0/4 / G3 BLOCKED / M0 FAILED / Production BLOCKED。**
