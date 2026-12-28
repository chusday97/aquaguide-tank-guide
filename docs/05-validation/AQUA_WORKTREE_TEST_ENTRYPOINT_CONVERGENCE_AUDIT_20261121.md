# Aqua Git 工作区与混养测试入口收敛审计（2026-11-21）

**任务范围：** 用户要求优先处理大量未提交变更和测试仍检查被替换路径的问题。只读资产审计＋最小测试入口修复；不清空、移动、暂存、提交、推送、部署或覆盖任何历史证据。Git 主线 HEAD `e446d987`（main）。本报告中的计数是同轮观察快照，不是文件安全删除清单。

## 1. 工作区实际状况与不同计数口径

| 口径 | 实测 |
| --- | ---: |
| 默认 `git status --porcelain=v1`（未跟踪目录折叠） | 约 **2,030** 条 |
| `git status --porcelain=v1 --untracked-files=all`（完整路径） | **3,473** 条 |
| `git ls-files --others --exclude-standard`（未跟踪实体文件） | **3,215** 个 |
| `git ls-files -m`（被修改的已跟踪文件） | **258** 个 |
| `git ls-files --deleted` | **3** 个 |
| 已暂存变更 | **0** |

- 未跟踪目录大类：`scripts/` 1,303、`evals/` 865、`docs/` 352、`public/` 242、`evaluation/` 174、`src/` 134、`apps/` 58、`scratch/` 44、`.ai/` 29。另有 root 的 `AGENTS.md`、`PRODUCT.md`、`RULES.md`、`CURRENT_STATE.md`、`BACKLOG.md`、`ACCEPTANCE.md`、`CONSTRAINTS.yaml` 等权威材料处于未跟踪状态；**不能把未跟踪当作无用**。
- 未跟踪文件按扩展名含 TS 1,292、JSON 564、Markdown 411、PNG 297、JPG 241、MJS 183、JSONL 83。这里包括真正的执行源码、模型/页面验收日志、视觉资源和专业知识证据。
- 不应被自动提交或上传的特殊资产：`evaluation/product/source-samples-20261118/fishbase-noncommercial-fb-v24.07/` 下 FishBase 非商业数据、`public/` 图片、历史来源原文/审计材料等；需分别审来源许可、用途、依赖与保留策略。
- `dist/`、`node_modules/` 已在 `.gitignore`，不是这批未提交变更的主要原因。**禁止用 `git clean -fd`、`git reset --hard`、按扩展名批量删除、`rm -rf scripts/evals/docs/public` 解决状态。**
- 已有只读工具 `npm run -s audit:workspace-entrypoints`：未跟踪脚本 1,303；检测到 npm 命令引用 326；688 个没有查到静态调用者。688 个**并非**已证实弃用：CLI、手动回归、动态路径、历史源 SHA 或调度调用仍可能需要。报告显示 G3 静态依赖闭包 **440 文件、248 dirty 路径**，证明混合任务跨越大量正在使用的文件，不能凭历史文件名批量清理。

## 2. 旧测试为什么制造假阻断

### 根因：默认测试口径不等于正式用户入口
- 原 `package.json` 的 `test:compatibility` 直接执行 `scripts/test-tank-compatibility-engine.ts`，绝大多数断言调用 `src/lib/tankCompatibilityEngine`。正式产品入口实际是 `src/services/compatibility/compatibility.service.ts`，还经过 reviewed identity boundary、Domain canonicalization 与独立正向科学许可门禁。因此旧单层引擎的 `compatible` 不等于可用产品的 `compatible`。
- 旧 Pygmy Cory（精灵鼠）＋Angelfish（神仙鱼）断言硬编码 `predation_vulnerability_context`，但同一真实 Reviewed 数据经现版正式 service 和底层 engine 仅支持 `predation_scope_uncertain`（有专业来源的捕食对象大类，但所选对象具体成体/幼体捕食关系不能被证明）。正式状态为 `caution`、有已审来源、不能升级为“已确认直接捕食”；真实科学风险未被删除。

### 已做的最小改动
1. `npm run test:compatibility` 现在串联 **7 个正式服务与安全回归**：`test:compatibility-service`、Reviewed GH、positive proof gate、替代候选筛选、435 组物种组合顺序一致性、pair evidence ceilings、user conclusion。
2. 原来的 `scripts/test-tank-compatibility-engine.ts` 保留不删除，通过 `npm run test:compatibility:legacy-engine` 单独执行历史内部引擎回归；其唯一精灵鼠断言改为由正式 service 核验 scoped predation caution + reviewed citations + 无伪造明确 `predation_risk`。
3. `scripts/test-compatibility-symmetry.ts`、`scripts/test-compatibility-pair-evidence-ceilings.ts` 两个原本直连 engine 的测试已改为测试正式 service。
4. `scripts/audit-workspace-entrypoints.mjs --smoke compatibility` 已切正式主测试；原 Domain 单元测试未丢失，通过 `--smoke compatibility-domain` 单独执行。
5. `test:compatibility-user-conclusion` 中旧“三鱼减量后即可混养”的断言曾假失败：当前正式3鱼结果为`insufficient_data`，且缺直接配对科学证据与鱼缸实测资料。现保留生物负荷提醒随数量改善的测试，但不得将改善自动提升为`compatible`；红绿灯＋熊猫鼠两鱼的GH仅端点相交，测试依旧验证有来源的`gh_range_edge_overlap`谨慎。该测试真实PASS，纳入主入口。
6. 当前仍有21个直接引入底层 engine 的历史测试文件，其中17个注册了npm命令，另4个未直接注册；这**不是21个已判定的错误**。例如`test:compatibility-service`的跨层比较仍需要底层engine；应只迁移实际测试产品结论却绕过service的调用。

## 3. 真正完成的回归证据
- `node scripts/audit-workspace-entrypoints.mjs --smoke compatibility`：PASS，包含正式 service、GH、positive proof gate、替代候选、435 对 symmetry、pair evidence ceiling。
- `node scripts/audit-workspace-entrypoints.mjs --smoke compatibility-domain`：PASS。
- `npm run -s test:compatibility:legacy-engine`：原内部回归全 PASS，不再因过时的精灵鼠 risk-code 名称失败。
- `npm run -s test:compatibility-user-conclusion`：旧自动绿色结论修正后PASS；独立science/positive proof没有因此获准，原负荷警示、三鱼pair归并和界面解释回归仍在。
- `npm run -s test:compatibility-regression-gate`：PASS，profile 5/25、pair 3/3（原有报告口径，不据此宣称所有组合可混养）。
- `npm run -s check:api`、`git diff --check -- <本轮改动的测试和入口文件>`：PASS。
- 本轮没有新增任何正向 PairRule（之前 reviewed 21、正向 0），没有批量重新抓取、模型付费调用或入缸授权，更没有完成全量历史测试、整站浏览器/真机验收。

## 4. 未提交内容的有边界收敛顺序

**W1 · 保护权威与证据（当前完成盘点，实际清理 BLOCKED）：** 先冻结 `main` HEAD、对生效的 root authority、应用源码和验收文件列白名单；为缺失来源或使用许可的原始数据单独标记。不得因为 untracked 或无静态引用就删除。

**W2 · 运行时闭包与测试分流（部分完成）：** `src/`、`apps/`、`packages/` 的未提交业务改动先按 Compatibility、RAG、Care、Species、UI 分组；每组标明依赖和当前正式执行入口。保留历史 engine/unit 侧轨，但默认 smoke 必须用当前业务服务。继续逐个审约 21 个 engine-import 测试，只迁移确实测试了用户端结果却直连旧内核者。

**W3 · 根据价值处理评测与资源（未执行）：** `scripts/`、`evals/`、`docs/`、`evaluation/`、`public/` 由依赖、验收 ID、来源许可和已审状态判断保留/归档/忽略；任何 archive/delete 都要证明调用方已迁移、证据有可恢复副本、恢复测试通过。不把源码、图片、非商业来源、真实模型原始响应放到同一清理批次。

**W4 · Git 变更包（需要单独授权）：** 将已经通过的变更按可重建功能切分为独立候选与回归报告，再讨论是否 commit/stage。用户此前只授权本地实施，本轮**没有** staging、stash、reset、clean、commit、push、Vercel/Production 部署或删除文件。

**结论：** 当前仅关闭“默认混养测试入口仍沿旧路径、精灵鼠旧风险代码断言错误”的明确阻断。**大工作区仍 dirty**，其下一阶段重点是分组、来源归属和可验证的保留/归档，而不是按文件数量执行删除。RAG G3/M0 和 Production 发布仍各自 BLOCKED。
