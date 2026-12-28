# Aqua Authority 跨对话治理本地验收证据 · 2026-11-21

此文件是**本地测试记录**，不是新的产品Authority、科学Review或正式发布授权。

## 实测环境
- 唯一活动目录：`/Users/chuchu/aquaguide-admin-content-v0`；分支`main`；HEAD `e446d9876714898e6aca72c83b09154abd9db3d2`（只表示已提交代码，不代表大量未跟踪Authority）。
- 候选隔离区：`/Users/chuchu/Documents/New project/n8n/deployment/private/aqua-v5-acceptance-worktree`；detached，虽同HEAD却缺失根Authority。
- 原现有`scripts/test-documentation-authority.mjs`此前只验证文件与旧历史断言，不核绝对目录、Dirty哈希或Supersedes；这就是本轮可复现的执行检查缺口。

## 已执行的本地测试
- `node scripts/test-documentation-authority.mjs`：PASS。原文档/历史职责断言保留；新增fixture负例验证工作区身份、过期全局P0、Supersedes缺失、Dirty差异、HEAD差异、交接写回失败、禁止伪造发布。
- `node --check scripts/aqua-authority-preflight.mjs`及`node --check scripts/test-documentation-authority.mjs`：PASS。
- `git diff --check -- scripts/test-documentation-authority.mjs .ai/CROSS_SESSION_START.md .ai/WORK_PROTOCOL.md`：PASS。
- `npm run -s test:compatibility`：PASS；真实M1/M2旧验收25°C `not_recommended` / 22°C `insufficient_data`，新科学批准0、可入缸绿色0。
- `node scripts/aqua-rag-m0-chain-audit.mjs --check`：治理检查PASS；**业务状态仍 M0 FAILED/G3 BLOCKED/Production BLOCKED**。
- 候选detached目录运行同一现有Authority入口 `--preflight`：真实退出码2，缺13项根Authority、NOT_MAIN_BRANCH、BASELINE_MISSING，阻断而没有写入。
- 首次基线未创建时从main运行`--preflight`：真实退出码2及`BASELINE_MISSING`；禁止将未登记Dirty自动视为可改动。

## 仍须独立证明
- 受控`--seal --initialize`已从main生成哈希基线与回执，紧接从相同root重新运行`--preflight`真实PASS，观察到HEAD不变及3,508个受保护Dirty路径（本地验收，不代表跨独立ChatGPT会话验收）。- 任意新ChatGPT独立对话启动后的真实WebCodex Host执行（尤其编辑调用前是否强制执行守卫）：OPEN。当前实现是AGENTS/BOOTSTRAP的强制流程指令+可执行本地脚本，不是外部Host不可绕过的权限拦截。
- 对全部未提交源码/图像/报告的独立离线完整内容备份：OPEN。本轮保留原路径，以哈希基线保护变更，另保存根Authority恢复包；不能把哈希清单当作全部文件的备份。
- 无Git add/commit/push、无Vercel部署/Production写入、无收费模型调用。

## 生命周期
当前治理任务 = 待验收（本地回归已通过，独立跨会话真实验收OPEN）；产品混养M2新合法reviewed字段增量仍OPEN；本地测试不自动升格产品/发布PASS。
