# AquaGuide 本地运行与验证

## 单维护者：普通修复从这里开始

复用**正式工作区**的 `.ai/LOCAL_DEVELOPMENT_POLICY.md` 与 `AGENTS.md` 顶部的本地开发覆盖条款。本节是操作说明，不是另一个审批入口。旧任务分支可能没有这些文件，或仍写着“每次先登记、再封存”；先从正式工作区读现行规则，不要把旧脚本复制回来。以下只用于已授权的普通本地开发。

### 先区分五个入口

| 位置 | 负责什么 | 失败时只处理这一层 |
|---|---|---|
| WebCodex | Runner 在线、选中已登记的项目及确切任务工作区 | 确认项目、路径与会话。安全拦截不等于文件不可写，不换入口绕过 |
| 文件系统 | 对目标普通文件有读写权，编辑前重新读版本 | 实际拒写才查目标路径、所有者和 ACL，不递归放宽仓库 |
| Git | 同仓任务分支、索引、对象、引用；本地精确提交 | 核实实际分支和 HEAD。不要在有他人暂存内容的主区提交，不清理别人的修改 |
| 项目 | 普通预检核对受保护内容；严格模式审计整体登记 | T0–T6 用来定位责任和冲突，不为已授权的同一普通改动多轮转交。冻结、安全及受保护变更仍按原入口处理 |
| 远端 | Git 推送、受保护 Preview、Production 分开授权 | 本地 PASS 不授予任何远端操作；推送前确认目标及自动部署影响 |

### 普通修复：只验本次增量

1. 从已登记、无冲突的任务分支开始。记录工作区、分支、起始完整 SHA、精确路径和测试。首先在**任务工作区根目录**运行下列只读检查（使用本仓库当前 Mac/Linux 普通 Git 布局）：

   ```bash
   git rev-parse --show-toplevel
   git branch --show-current
   git rev-parse HEAD
   git status --short --untracked-files=all
   npm run -s check:local
   ```

   `check:local` 只是原检查器的快捷方式。它通过共享 Git 目录找到正式工作区脚本，仍在任务目录里做校验，不复制、不替换检查器，也不签发技术许可。旧分支没有此命令时，按正式工作区规则，在任务目录运行 `node <正式工作区绝对路径>/scripts/test-documentation-authority.mjs --preflight`。正式脚本缺失、根目录不匹配或检查失败即停止，不切换旧校验器。不要向快捷命令附加登记或发布参数。

2. 需要 `mode=local-development`、`gate=PASS`，且实际起点与任务匹配。仅改约定文件，按受影响模块执行类型检查和原问题的正反例。途中若 HEAD、目标文件或其他人的暂存状态变化，先重读差分再继续。普通预检不替代业务安全审查。
3. 使用原 WebCodex 的精确本地提交入口，提交前核对完整待提交清单与各文件 SHA，拒绝夹带；禁止整仓暂存。提交后用 `git rev-list --parents -n 1 HEAD` 核对唯一父提交就是起始 SHA，`git diff --name-status --no-renames HEAD^ HEAD` 核对精确范围，`git diff --check HEAD^ HEAD` 检查差分，再复跑普通预检及状态。返回起止 SHA、文件、测试、未测项与回退点。普通流程不需要为主区历史脏文件反复 `--seal`。
4. 严格登记、技术接纳只在对应边界做。真实未登记的受保护变更不能自动补签。科学字段、混养和入缸判定、素材权利、凭证、数据库迁移、冻结规则和发布仍需各自原审核；行为风险按内容判断，不能只看路径。

### 需要发版时才进入发布流程

以远端实际 SHA 和对应部署记录为参照，核对到候选 SHA 的增量与完整发布范围，不把当前主区全部差异当作本次提交。旧候选的清单、审核和许可不能套到新 SHA。原范围验证器只做来源核验，`scopeGate` 不是签发结果；查看同一 SHA 的正式接纳凭据。缺失时停在这一层，保留已验收的本地成果，不伪造通过或重封主区。

取得相应许可后，复核远端分支、部署 SHA、SSO 与素材隔离，再在登录态验证实际核心路径和保存恢复。匿名登录跳转仅证明保护生效。Production 单独决策。回退优先在原任务分支精确反向提交并复测；已发布版本经原发布入口恢复上一次**已验收**版本并读回。主区不做整仓重置或清理。

## 1. 前置条件

- Node.js 18 或更高版本。
- npm。
- 仅在验证 AI 功能时需要模型服务密钥。
- 验证三层业务 API 时需要 Supabase 测试项目环境变量。

## 2. 安装与启动

```bash
npm install
npm run dev
```

`npm run dev` 同时启动 Web 与本地 AI API。只启动 Web：

```bash
npm run dev:web
```

只启动 API：

```bash
npm run dev:api
```

默认 Web 预览地址为 `http://localhost:3000`。API 端口默认由服务配置决定，常用本地值为 `8787`。

## 3. 环境变量

| 变量 | 用途 | 必需性 |
|---|---|---|
| `AI_API_KEY` 或 `DEEPSEEK_API_KEY` | 服务端模型密钥 | 仅 AI 调用必需 |
| `AI_BASE_URL` | 模型兼容接口地址 | 可选 |
| `AI_MODEL` | 模型名称 | 可选 |
| `AI_TIMEOUT_MS` | 模型超时毫秒数 | 可选，默认 20000 |
| `COMPATIBILITY_RESEARCH_AI_API_KEY` | Compatibility 证据研究专用百炼密钥；优先于通用 `AI_API_KEY` | 推荐，生产研究链路使用 |
| `COMPATIBILITY_RESEARCH_AI_BASE_URL` | Compatibility 证据研究专用百炼兼容接口；优先于通用 `AI_BASE_URL` | 推荐，生产研究链路使用 |
| `COMPATIBILITY_RESEARCH_AI_MODEL` | Compatibility 证据研究模型 | 推荐，生产研究链路使用 |
| `COMPATIBILITY_RESEARCH_TIMEOUT_MS` | Compatibility 证据研究超时毫秒数 | 可选，默认继承 `AI_TIMEOUT_MS`/20000 |
| `COMPATIBILITY_RESEARCH_SEARCH_TIMEOUT_MS` | 百炼联网搜索单独超时；不再被普通模型请求的短 timeout 截断 | 可选，默认不低于 15000，通常继承到 20000 |
| `COMPATIBILITY_RESEARCH_SEARCH_STRATEGY` | 百炼 Chat Completions 联网搜索策略；`turbo`/`max` | 可选，默认 `turbo`；仅显式需要更深搜索时使用 `max` |
| `API_PORT` | Express 端口 | 可选 |
| `TRUST_PROXY_HOPS` | Express 可信代理层数；直连保持 `0`，单层可信代理设为 `1` | 可选，默认 0 |
| `VITE_SUPABASE_URL` | Supabase 项目地址 | 仅登录能力需要 |
| `VITE_SUPABASE_ANON_KEY` | Supabase 匿名公钥 | 仅登录能力需要 |
| `SUPABASE_URL` | 服务端 Supabase 项目地址 | 业务 API 必需，可与 Vite URL 相同 |
| `SUPABASE_ANON_KEY` | 服务端用户级 RLS 客户端公钥 | 业务 API 必需 |
| `SUPABASE_SERVICE_ROLE_KEY` | 内容导入与管理员操作 | 仅服务端管理能力需要，禁止 `VITE_` 前缀 |

模型密钥不得以 `VITE_` 前缀暴露给浏览器，也不得提交到仓库。

## 4. 构建

```bash
npm run lint
npm run check:api
npm run test:three-tier-contract
npm run test:api-boundary
npm run build
npm run preview
```

`lint` 当前执行 TypeScript 无输出检查。构建成功不代表核心交互通过，还需执行领域测试和浏览器验收。

## 5. 领域测试

```bash
npm run test:compatibility
npm run test:mini-compatibility
npm run test:favorites
npm run test:collection
npm run test:daily-check
npm run test:copilot-contract
npm run test:copilot-evaluation
npm run test:3d-assets
npm run test:layout-mode
npm run test:session-events
npm run test:product-actions
npm run test:core-ui
```

其他数据审计与物种知识命令见 `package.json`。更新物种素材的命令会改写数据与资源，不能作为普通只读验收随意运行。

## 6. 常见问题

- AI 未配置：页面应继续提供本地规则结论；检查 `/api/health` 和服务端环境变量。
- 端口占用：停止旧开发进程后重新启动，不同时运行多套相同端口服务。
- 本地数据异常：先导出或保留浏览器数据；不要把清空 localStorage 当作默认修复方式。
- 3D 素材未更新：核对普通卡片与 3D 解析后的 URL 及版本参数，并检查纹理是否在 URL 变化后重建。
