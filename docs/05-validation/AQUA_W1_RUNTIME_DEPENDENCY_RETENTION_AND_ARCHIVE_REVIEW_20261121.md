# Aqua W1 · Git 工作区依赖白名单与可逆归档候选审计（2026-11-21）

性质：本地只读衍生审计证据，不是新的项目权威。当前 main HEAD `e446d987`；根 `CURRENT_STATE.md`、`BACKLOG.md` 等继续拥有项目状态权威。未删除、移动、暂存、提交或发布。

## 1. 为什么要做、做到了什么

期望：每条未提交路径都有保留理由和可追溯运行依赖，旧测试逐项归属；归档只针对经验证无唯一证据、无活动消费者、可恢复的文件。

实测首处偏差：原有 `scripts/audit-workspace-entrypoints.mjs` 只展示未跟踪脚本、静态消费者与 G3 合并依赖规模，未产生包含所有 dirty 文件的保护白名单，且 21 项旧引擎引用测试未逐个登记职责。

本轮沿原审计器增加 **`--allowlist` 只读模式**，复用其 Git 状态、npm/CI 调用检测、相对 import 图和 G3 根。完整清单：`evaluation/product/aqua-w1-worktree-allowlist-20261121.json`；自证：`npm run -s test:workspace-w1`。

## 2. 完整路径分类白名单

| 分类 | 首轮动态校验 | 保留依据 |
| --- | ---: | --- |
| KEEP_ACTIVE_DEPENDENCY | 378 | 8 个当前 Web/API/Compatibility/RAG/UI/审计根静态 import 闭包中的脏文件 |
| KEEP_RUNTIME_UNRESOLVED | 26 | 其余源码/生成数据，静态解析不完整不能判无用 |
| KEEP_AUTHORITY | 16 | 项目权威、冻结配置、归档账本、包配置 |
| KEEP_REFERENCED_SCRIPT | 421 | npm 命令或静态源码引用 |
| KEEP_REVIEWED_TEST | 8 | 已分类 21 旧引擎测试中不属于上述保留组的 8 条 |
| KEEP_EVIDENCE_UNTIL_AUDIT | 1,394 | `evals/`、`evaluation/`、`docs/` 的证据、报告、原始 trace |
| KEEP_MEDIA_PROVENANCE | 243 | `public/` 图片和动态 URL/视觉来源 |
| KEEP_LICENSE_PROVENANCE | 25 | FishBase 非商业来源和其他受许可来源样本 |
| HOLD_DYNAMIC_SCRIPT | 865 | 暂未发现静态调用，但 CLI/人工/调度/历史消费者未排除 |
| HOLD_UNKNOWN | 54 | 其余来源不明/配置/文件，未达归档证据门槛 |
| ARCHIVE_REVIEW_ONLY | 44 | 仅 `scratch/*.mjs`：可逐项核查，**不代表允许归档** |
| **已批准立即归档 / 删除** | **0 / 0** | 不存在通过全部前置条件的对象 |

首轮展开的 Git 路径已全数分类；新增报告和机器证据文件会改变动态总数，**应以最新 `--allowlist` 输出为准，不用历史总数推断已清理进度**。

8 个真实入口：`src/main.tsx`、`apps/api/src/index.ts`、`src/services/compatibility/compatibility.service.ts`、`src/components/CompatibilityRiskCalculator.tsx`、`scripts/aqua-rag-m0-typed-runner.ts`、`scripts/serve-aqua-m0-unified-preview.ts`、`scripts/test-aqua-m0-g3-novel-four-domain-react-20261113.ts`、`scripts/audit-workspace-entrypoints.mjs`。

合并静态依赖 **723 文件**，其中 dirty **378**；既有 G3 静态闭包 **440 文件 / 248 dirty** 与之前审计一致。静态图不覆盖公开资源 URL、动态 import、glob、手动 CLI 与远端调度，所以无静态消费者绝不等于可删。

## 3. 21 个旧引擎 import 测试逐项职责（全部保留）

| 路径，均在 `scripts/` | 职责/处理 |
| --- | --- |
| `test-aqua-compatibility-three-gap-ownership-20261118.ts` | 仅旧结果类型合同；保留 |
| `test-compatibility-service-authority.ts` | 正式 service 与旧引擎权威对照；双层保留 |
| `test-compatibility-user-conclusion.ts` | 混合用户可见结论与旧引擎预览；W2 定点审核剩余旧 caller |
| `test-core-flow-state-eval-v1.ts` | UI/产品完整路径与动态旧 import；W2 核对来源 |
| `test-compatibility-runtime-provenance.ts` | 专业来源/运行时追溯边界；保留 |
| `test-compatibility-field-authority-persistence.ts` | 字段权威持久化合同；不在 W1 执行写入 |
| `test-cross-system-authority-consistency.ts` | 跨物种/护理/混养字段一致性；保留 |
| `test-runtime-compatibility-authority.ts` | 数据库与静态 fallback、权威版本指纹；保留 |
| `test-temperature-authority-resolution.ts` | 已审温度值跨层冲突边界；保留 |
| `test-compatibility-taxon-onboarding.ts` | 分类身份和入库条件；保留 |
| `test-compatibility-fast-lane-wave2-authority-patch.ts` | 已审字段历史第二波回归；保留 |
| `test-compatibility-fast-lane-wave3-authority-patch.ts` | 已审字段历史第三波回归；保留 |
| `test-compatibility-fast-lane-wave4-authority-patch.ts` | 已审字段历史第四波回归；保留 |
| `test-gold-ram-compatibility-authority.ts` | 荷兰凤凰物种/品系继承权威；保留 |
| `test-next-wave-freshwater-02.ts` | 历史淡水物种字段与捕食判断；保留 |
| `test-next-wave-freshwater-03.ts` | 历史跨水体/繁殖条件；保留 |
| `test-next-wave-freshwater-04.ts` | 历史证据上限及字段继承；保留 |
| `test-platinum-snakehead-remaining-pairs.ts` | 白金雷龙保守配对风险结论；保留 |
| `test-platinum-snakehead-small-fish-pairs.ts` | 白金雷龙捕食小鱼对负例；保留 |
| `test-tank-compatibility-engine.ts` | 旧内核本身的单元/集成测试；保留独立 legacy 入口 |
| `test-compatibility-knowledge-coverage.ts` | 486 物种覆盖率生成器与确定性验证；保留，W1 不运行（可能写报告） |

职责组数量：类型 1；正式/旧对照 1；混合用户入口 2；跨模块/运行时权威 6；历史来源已审字段 9；旧内核 1；报告生成器 1，合计 **21/21**。这只证明静态职责和注册入口已逐项核对，**不是 21 个测试全部重跑 PASS**。

## 4. 可归档候选并不等于批准归档

仅 **44 个未跟踪的 `scratch/*.mjs`** 进入逐项检查队列，当前没有 npm/静态调用；但仍可能是人工执行入口、自动化脚本或保存了独一份视觉验收证据。其他 865 条无静态消费者脚本仍然 HOLD。

每项实际归档前必须进一步取得：运行/动态/手工消费者为零的证据、原始输入输出和 SHA、专业数据与图像许可、可逆归档恢复路径、正式 Smoke/回归成功，以及独立审批。当前 **批准归档 0、批准删除 0**。没有运行 `git clean/reset/stash/add/commit/push` 或部署、数据写入。

## 5. 下一执行点

W1 静态依赖分类和 21 项用途登记已完成；W2 优先核对两个混合用户入口与正式 `compatibility.service` 的实际差异，其次逐项核实 44 个 `scratch` 脚本的真实消费者、独有输出与恢复证明。G3/M0 与 Production 仍各自 BLOCKED。
