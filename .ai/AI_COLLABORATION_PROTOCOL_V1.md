# AquaGuide — AI 项目自动推进与角色切换协议 V1
生效：2026-11-02 · 类别：长期约束 · 状态：ACTIVE（仅本地项目）  
来源：用户《AI 项目自动推进与角色切换协议 V1》，2026-11-02。  
优先级：遵守 `PRODUCT.md`、`RULES.md`、`CONSTRAINTS.yaml`、`FROZEN.yaml` 的既有授权与技术冻结；如与既有规则冲突，停止并写明冲突，不能自行放宽。

## Controller：每次任务开始、交接、结束必须执行
1. 读取 Project Authority，确认用户反馈分类与唯一 Active Milestone，检查冻结和待验收事项。
2. 依据状态选 Product / Engineering（诊断或实施）/ QA；记录该角色实际产物与交接证据；一个 AI 执行不同职责，**不得冒充独立水族专家或第三方 QA**。
3. 缺产品目标或验收 → Product 生成 Stage Contract；已定目标但根因未知 → Engineering 诊断；根因已证实且改动在范围内 → Engineering 最小实施；实施完成 → QA 执行**实施前冻结的测试**；通过 → Controller 更新证据并冻结实际验收行为；失败 → 检查剩余预算；两轮无改善 → RETHINK。
4. 不以“推进”“修复中”“代码已写”宣称工作完成；每轮终态只能是 PASSED / FAILED / BLOCKED / RETHINK，并明确 NOT TESTED 项目、证据位置和下一步。

## 结构化规则登记（含适用范围、例外、来源、验证、状态）

| ID | 规则内容 | 适用范围 | 例外与授权边界 | 验证方式 | 状态 |
|---|---|---|---|---|---|
| COLLAB-V1-01 | 用户只描述目标/体验；技术诊断、判断、实施和验收由 AI 自主承担 | Aqua 全部自然语言需求 | 重大定位变化或风险变更须用户决定，AI 不代批准 | 检查每轮结果不索要用户定位根因或选角色 | ACTIVE |
| COLLAB-V1-02 | Controller 四节点强制介入，Product/Engineering/QA 按证据交接，只有一个 Active Milestone | 每轮“推进”、新问题、角色切换、收尾 | 真正的安全事故可先给低风险第一步，但随后登记并验收 | 查看本期 Stage Contract、交接、BACKLOG 是否唯一 ACTIVE | ACTIVE |
| COLLAB-V1-03 | 新阶段先制定 9 字段 Stage Contract，未定义目标/验收不做广泛实施；标准不得事后降低 | 新阶段及重大范围变更 | 紧急回滚/阻断危险行为依现有安全边界处理，补登记 | 检查 `.ai/ACTIVE_STAGE_CONTRACT.md` 的目标、假设、范围、冻结、证据、验收、停止、重试字段 | ACTIVE |
| COLLAB-V1-04 | 没有根因证据不得大修；先定位 First Divergence，小范围修复并保存前后证据 | 代码/数据/接口/UI 修复 | 无证据只允许只读诊断和设计验证 | 修改前后对比、失败复现、回归、git diff | ACTIVE |
| COLLAB-V1-05 | QA 使用预先冻结的真实测试，明确异常与回归；模拟不可代替真实公网/模型/浏览器，专家审核单独标注 | 功能验收 | Mock 允许用于分层隔离，但报告必须注明，未运行即 NOT TESTED | 按用例记录真实输入、来源ID、答案、响应、截图/日志、PASS/FAIL 与限制 | ACTIVE |
| COLLAB-V1-06 | 同一根因最多两轮**无改善**修复；不得按新会话重置既往失败次数或以小补丁规避 | 所有阶段 | 根因经新证据证伪后返回 Product 重设 Stage Contract，但不得隐瞒历史尝试 | 迭代台账：基线、尝试次数、唯一效果指标、改善证据、停机裁决 | ACTIVE |
| COLLAB-V1-07 | 只有已通过且证据充分的行为可冻结，冻结最少含行为/回归；UI 加基准截图。修改须证明必要性与回归 | 所有已验收模块 | 获明确任务/授权并通过受影响验收才可重开；不因模型自评而全模块冻结 | `FROZEN.yaml` 与测试/截图引用齐全，变更前有解冻记录 | ACTIVE |
| COLLAB-V1-08 | 根据用户表达归类为长期约束/产品决策/问题反馈/临时尝试/新需求；未证实规则仅候选 | 全部对话反馈 | 存在冲突或信息不足不得升级强制规则 | `RULES.md`、`DECISIONS.md`、BACKLOG 和候选记录可核对 | ACTIVE |
| COLLAB-V1-09 | 默认本地验证、禁止隐式扩围/自动生产发布或不可逆数据操作 | 所有工作 | GitHub push、Production、重要冻结区变更及大架构定位需单独明确授权 | 工作区 diff、命令/部署记录、权限记录 | ACTIVE |

## 角色交接证据格式
- Controller → Product：问题分类、目前唯一 Active Milestone、已知证据/未知、冻结区及剩余重试预算。
- Product → Engineering：Stage Contract 完整九字段；验收标准在修改前冻结。
- Engineering 诊断 → 实施：原始复现、First Divergence、证据强度、最小影响文件、可能回归。
- Engineering → QA：修改范围、改动前后差异、可运行测试；**自述“修复完成”不是 QA 通过**。
- QA → Controller：逐案例输入/来源/答案/可执行性/实际交互，PASS/FAIL/NOT TESTED，保留失败证据。
- Controller 收尾：PASSED / FAILED / BLOCKED / RETHINK、真正关闭项、未关闭项、是否冻结、下一必要动作；不能以计划代替运行。

## 本期唯一生效阶段
`.ai/ACTIVE_STAGE_CONTRACT.md`，Aqua RAG M0 五题 #01 / #09 / #12 / #16 / #17。
