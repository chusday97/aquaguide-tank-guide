# 证据缺口

## 暂时不能写入简历的内容

| Claim/Event ID | 想表达的内容 | 当前等级 | 禁止进入简历的原因 |
|---|---|---|---|
| GAP-CLAIM-001 | 提升用户任务完成率 | missing_evidence | 没有真实用户基线和对照数据 |
| GAP-CLAIM-002 | 已发布可访问的生产预览 | verified | Vercel production READY，根页与 `/aquarium` 返回 200 并加载当前构建；不等于已验证线上稳定性 |
| GAP-CLAIM-003 | 个人独立完成全部设计开发 | missing_evidence | 个人职责边界尚未由用户确认 |
| GAP-CLAIM-004 | 登录云端数量移出与反馈已可生产发布 | missing_evidence | 尚无真实 Supabase migration、RLS、并发、回滚和反馈写入证据；Docker registry 拉取 PostgreSQL 镜像连续 EOF |
| GAP-CLAIM-005 | 首批30种物种已完成字段级审核 | missing_evidence | 当前仅有 Draft 字段记录，尚无逐字段可靠引用、冲突处理和用户整批确认 |

## 缺失证据与补充计划

| Gap ID | 缺少内容 | 需要的证据 | 获取方式 | 负责人 | 状态 |
|---|---|---|---|---|---|
| GAP-001 | 真实用户效果 | 任务完成率、路径点击、访谈记录 | 5–8 位目标用户可用性测试 | 待确认 | open |
| GAP-002 | 线上稳定性 | 错误率、真实网络首屏与 3D 指标 | 已有正式预览，继续接入生产监测并采集 | 待确认 | open |
| GAP-003 | 个人职责边界 | 用户确认的角色、团队规模和负责模块 | 用户补充背景 | 用户 | open |
| GAP-004 | 低端设备 3D | 五分钟帧率和 GPU 内存曲线 | 真实低端手机测试 | 待确认 | open |
| GAP-005 | 两张物种源图质量 | `sp_0357` 与 `sp_0452` 的候选图、人工确认和替换后素材测试 | 生成候选透明图，人工确认后再更新版本化素材 | 待确认 | open |
| GAP-006 | 英文内容发布质量 | 486 个物种、喂养资料与 41 篇文章的草稿校验、人工审核和发布覆盖率 | 术语/数值/禁止动作自动检查后由管理员逐项审核 | 待确认 | open |
| GAP-007 | 体态批次云端生产验证 | 5 个 migration、双账号 RLS、拆分/合并/纪念 RPC 并发与回滚、真实登录偏好同步 | 在隔离 Supabase 测试项目执行迁移与双用户 API smoke | 待确认 | open |
| GAP-008 | 首页 C 最终小改浏览器证据 | 320/390 引导顺序、600 按钮命中、1440 空态和 1/2/4 物种预览、添加/展开点击 | 已在开发与生产预览运行最新 `npm run test:aquarium-home-c` | Codex | closed |
| GAP-009 | 水族册条目深链独立审查 | Critic 六维代码/需求检查和修复后复验 | 在允许启动独立审查线程时读取 `e58b438` diff、测试与浏览器证据 | Codex | open |
| GAP-010 | 折叠治理真实用户与 iOS 真机验证 | 新手对手机页面长度、多物种范围和退出保护的任务记录；iOS Safari 安全区与滚动验证 | 5–8 位水族新手任务测试并在真实 iPhone Safari 复验 | 待确认 | open |
| GAP-011 | 物种来源分类人工校准 | 审计中 61 条来源分类差异的权威资料或水族内容专家确认 | 逐条复核审核表，只在有来源证据时更新原始分类；新增物种持续重跑审计 | 待确认 | open |
| GAP-012 | 养护动作人工审核 | 41 篇文章的 228 条立即动作、禁止动作、观察、复查和下一步的审核人、时间及直接来源 | 由水族内容专家逐条核对候选来源；只有显式登记后才能从 draft 升为 reviewed | 待确认 | open |
| GAP-013 | 时间线与循环提醒云端验证 | 真实 migration、双账号 RLS、RPC 原子回滚和幂等重放证据 | 在隔离 Supabase 测试项目运行迁移与 API/并发 smoke | 待确认 | open |
| GAP-014 | 核心事实新增的 Supabase 生产等价验证 | `add_aquarium_livestock` migration、RLS、双账号隔离、并发和响应丢失重放 | 在隔离 Supabase 项目执行迁移、失败注入和双用户 API smoke；与本地 PostgreSQL16 结果对比 | 待确认 | open |

## 当前最需要补充的三项证据

- 首批30种字段级物种证据：30种×10字段的已审核值、同物种已审核引用、冲突说明和用户整批确认；当前状态为 open。

1. 真实目标用户完成每日巡检、查看收藏和添加生物的可用性测试。
2. 生产预览真实网络下的错误率、首屏与 3D 性能。
3. 用户对项目时间、角色、团队和个人贡献边界的明确确认。


## 2026-12-10 — EVT-20261210-001
本地阶段链路有回归与独立审查；完整静态构建因ENOSPC未完成，浏览器/真实DB/线上尚未验收。不能由代码打包或合成正向PairRule夹具推断真实生物安全。


## EVT-20261222-AQUA-FIXED-TREE-ADMISSION
Admission verified only. Production, Safari and pure-Git remote CI are not newly verified. Historical mixed ledger/private-input limitations retained. Protected40-DOCS changelog has uchg; no permission change. Evidence: /Users/chuchu/Documents/New project/aqua-release-entry-20261222/RESULT.md
