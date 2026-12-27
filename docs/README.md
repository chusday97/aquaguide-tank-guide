# AquaGuide 产品文档入口

> 最后核对：2026-11-05。
> **Project Authority 的唯一入口在仓库根目录：`AGENTS.md` + `PRODUCT.md / RULES.md / CURRENT_STATE.md / BACKLOG.md / DECISIONS.md / ACCEPTANCE.md / CONSTRAINTS.yaml / FROZEN.yaml`。**
> 本页只负责深入文档导航。旧专项、旧 PR/分支记录和阶段性审计只作为历史证据；若本页或子文档与根 Project Authority 冲突，以根 Project Authority 为准。

## 先读这里

| 问题 | 当前入口 | 使用规则 |
| --- | --- | --- |
| 项目当前状态 | [`CURRENT_STATE.md`](../CURRENT_STATE.md) | 唯一当前状态 authority |
| 当前执行阶段 | [`.ai/ACTIVE_STAGE_CONTRACT.md`](../.ai/ACTIVE_STAGE_CONTRACT.md) | 唯一当前 Stage Contract |
| 下一步做什么 | [`BACKLOG.md`](../BACKLOG.md) | 唯一 P0/P1/P2 authority |
| 产品目标与边界 | [`PRODUCT.md`](../PRODUCT.md) → [PRD](./01-definition/PRD.md) | 根产品边界优先，PRD 提供更深背景 |
| 正式用户路径 | [信息架构](./02-design/INFORMATION_ARCHITECTURE.md) → [交互规范](./02-design/INTERACTION_SPEC.md) → [用户路径登记](./02-design/USER_PATH_REGISTRY.md) | 不从历史 UX 专项反推当前入口 |
| 技术架构 | [架构入口](./architecture.md) → [技术架构](./03-development/TECH_ARCHITECTURE.md) | 根 Authority 定边界，详细实现以源码/测试为准 |
| 数据 / API 契约 | [数据契约入口](./data-contracts.md) + `packages/contracts/` + `src/types/` | 类型、Schema、证据与迁移必须彼此一致 |
| 设计系统 | [设计系统入口](./design-system.md) | 当前产品 UX 原则与历史详细规范的统一入口 |
| 发布是否可上线 | `npm run test:backend-release-gate` + `npm run readiness:production-preflight` + Git/Vercel/Supabase 实时结果 | **不要**用静态历史部署报告判断当前 Production |

## 按角色阅读

| 读者 | 建议顺序 |
| --- | --- |
| 产品 / 设计 | 根 `CURRENT_STATE.md` → 根 `BACKLOG.md` → `PRODUCT.md` → PRD → 信息架构 → 交互规范 |
| 开发 | 根 `PRODUCT.md / RULES.md` → `CURRENT_STATE.md / BACKLOG.md` → 技术架构 → 数据/API 契约 |
| 测试 / 验收 | 根 `CURRENT_STATE.md` → `ACCEPTANCE.md` → [QA 验收](./03-development/QA_ACCEPTANCE.md) → [证据矩阵](./05-validation/EVIDENCE_MATRIX.md) |
| 新成员 / 新 Agent | 根 `AGENTS.md` → `.ai/BOOTSTRAP.md` → 根 Project Authority → 本页；只有需要追溯原因时才进入历史资料 |

## 当前正式文档地图

### 产品定义

- [PRD（产品详细背景）](./01-definition/PRD.md)
- [功能目录](./01-definition/FEATURE_CATALOG.md)
- [产品事实](./01-definition/PRODUCT_TRUTH.md)

### 设计与交互

- [信息架构](./02-design/INFORMATION_ARCHITECTURE.md)
- [交互规范](./02-design/INTERACTION_SPEC.md)
- [正式用户路径登记](./02-design/USER_PATH_REGISTRY.md)
- [设计系统](./02-design/DESIGN_SYSTEM.md)
- [数据模型](./02-design/DATA_MODEL.md)
- [AI 与 API](./02-design/AI_AND_API_SPEC.md)

### 开发与验证

- [技术架构](./03-development/TECH_ARCHITECTURE.md)
- [项目结构](./03-development/PROJECT_STRUCTURE.md)
- [本地配置](./03-development/SETUP.md)
- [QA 验收](./03-development/QA_ACCEPTANCE.md)
- [变更记录](./03-development/CHANGELOG.md)
- [证据矩阵](./05-validation/EVIDENCE_MATRIX.md)
- [历史 AI Evaluation 快照](./05-validation/AI_EVALUATION_STATUS.md)
- [发布就绪说明](./05-validation/RELEASE_READINESS.md)

### 规划背景（不作为当前待办）

- [历史产品路线图快照](./04-planning/PRODUCT_GAPS_AND_ROADMAP.md)
- [专项执行计划（须先对照根 `BACKLOG.md`）](./04-planning/NEXT_EXECUTION_PLAN.md)
- [外部验收协议](./04-planning/EXTERNAL_VALIDATION_PROTOCOL.md)
- [3D、物种数据与图片性能基线](./04-planning/THREE_AND_ASSET_PERFORMANCE_BASELINE.md)
- [外部验收协议](./04-planning/EXTERNAL_VALIDATION_PROTOCOL.md)
- [3D、物种数据与图片性能基线](./04-planning/THREE_AND_ASSET_PERFORMANCE_BASELINE.md)

## Authority 规则

1. **当前状态只写一处**：根 `CURRENT_STATE.md`；待办优先级只写根 `BACKLOG.md`。旧状态/路线图文件只能作为深入背景或历史证据。
2. **产品规则由根 Authority 定义**：`PRODUCT.md / RULES.md / DECISIONS.md / ACCEPTANCE.md / CONSTRAINTS.yaml / FROZEN.yaml` 优先于子文档。
3. **安全结论不以静态文档覆盖可执行 authority**：Compatibility、Tank State、Care 等行为必须与 Domain Rules、证据契约和回归测试一致。
4. **发布状态必须实时验证**：Git 分支、Production SHA、Supabase parity、Vercel alias 都是运行时事实，不允许从旧部署报告推断。
5. **历史文件不得重新升级为当前 authority**：需要复用历史结论时，先用当前代码/测试重新验证，再更新根 Authority。
6. **不存在的入口不得出现在本页**：本页本地 Markdown 链接由自动门禁校验。

## 历史资料

以下文件保留用于追溯设计选择、旧架构、失败尝试和历史验收，**不是当前实现入口**：

- [历史证据登记](./HISTORICAL_EVIDENCE.md)
- [Project Truth（历史路由图）](./PROJECT_TRUTH.md)
- [交互重构 PRD](./01-definition/UX_REFACTOR_PRD.md)
- [交互与视觉方案](./02-design/UX_REFACTOR_CONCEPTS.md)
- [交互重构规范](./02-design/UX_REFACTOR_INTERACTION.md)
- [交互重构技术说明](./03-development/UX_REFACTOR_TECH.md)
- [早期功能分析](./aquaguide_functional_analysis.md)
- [早期交互走查](./interaction_review.md)
- [CTA 与导航历史审计](./UX_NAVIGATION_AUDIT.md)
- [历史部署状态记录](./03-development/DEPLOYMENT_STATE.md)

这些文件可以解释“为什么曾经这么做”，但不能回答“现在产品是什么状态”。
