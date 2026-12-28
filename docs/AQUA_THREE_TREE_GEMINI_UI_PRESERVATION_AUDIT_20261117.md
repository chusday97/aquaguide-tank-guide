# Aqua 三目录与 Gemini 确认版 UI 合并核验（2026-11-17）

## 结论（不得虚报已合并）
已只读检索三个本地 Aqua 工程目录的 `src/`、`public/`（排除构建缓存、node_modules），并额外核对旧仓库的 SEO 工作树和已归档 UI 分支。**当前最新代码目标为 `/Users/chuchu/aquaguide-admin-content-v0`。尚未完成全页面 Gemini 视觉与交互合并；不得把“旧工作树”当作可删除内容，也不得用旧版代码整体覆盖当前主线。**

用户**明确确认 Gemini 修改的 UI 视觉和交互版本**，其权重高于其余候选旧 UI；凡主线缺少的经确认修改，必须先比较、迁移并在真实页面验证。**当前缺直接的会话/工作树来源证明，不能擅自声称某一个历史 Codex UI 分支就是 Gemini 确认版。**

## 三个实际完整工程目录（均已扫描）
| 作用 | 本机目录 | Git 版本 | 相对主项目 UI/资源 SHA 比对 |
| --- | --- | --- | --- |
| 最新集成目标 | `/Users/chuchu/aquaguide-admin-content-v0` | `e446d987` main + 1664 dirty entries | 扫描 `src`、`public`：3037 个目标类型文件；有未提交的近期 UI、RAG 修改；**不得 reset/覆盖** |
| V5 验收目录 | `/Users/chuchu/Documents/New project/n8n/deployment/private/aqua-v5-acceptance-worktree` | 同 `e446d987` detached | 2693 个；2607 与主线同 SHA，85 同路径内容不同，**1 个仅此目录存在**（`src/i18n/localizeCareDataAuto.ts`）；2026-11-13 的主线快照，不可整体覆盖 Nov17 UI |
| 旧前端工程 | `/Users/chuchu/Documents/New project/aquaguide_frontend` | `0111438f` feature/admin-content-v0 | 2444 个；2323 与主线同 SHA，94 同路径不同，27 个旧目录独有，多为历史 SEO/公开落地页/旧 AI UI；不能直接等同 Gemini 确认版 |

另外核对（不忽略）：`/Users/chuchu/Documents/New project/aquaguide-species-seo-preview`，Git `6d012a07`，相对主线 31 个仅此处有的 `src`/`public` 文件、96 个同路径差异，旧独有内容主要为 SEO 组件、登录/落地页、语言/收藏等。旧 SEO 工作树有未提交变更，须继续保留。

本统计范围为 `src/` 和 `public/` 的 TS/TSX/JS/JSX/CSS/SCSS/SVG/HTML/PNG/WEBP/JPG/JPEG（每个文件最多5MB）；不是项目全部文件合并完成率或可运行率。

### 旧前端独有 UI 与主线覆盖风险
`src/components/seo/` 包括 `PublicSeoShell, SeoBreadcrumbs, SeoCapabilityCard, SeoDataRail, SeoHero, SeoPageShell, SeoRelatedLinks, SeoSectionHeading, SeoSourceFooter`。旧独有页面有 `AIAssistant, CareGuideLanding, CategoryLanding, Home, MarketingLanding, ProjectStructurePreview, SpeciesLanding, ThreeDemo`，以及旧 `src/styles/seo-system.css` 等。当前主线的活动 React 路由未引用这些旧组件，**不能在不核验依赖与设计归属的情况下直接激活**。原文件都保留在旧目录/历史 Git；本轮无删除。

### “Gemini 旧工作树”的实际含义与归档事实
Git worktree 是**同一个 Git 仓库的另一套工作目录**；目录老不等于内容不重要，也不等于里面只有 UI。当前最新仓库 `git worktree list` 仅显示主目录和 V5 验收目录；旧 `aquaguide_frontend` 是单独的旧仓库工作树，不能凭名字唯一识别为 Gemini UI 修改的工作副本。

2026-10-29 的历史清理记录 `/Users/chuchu/Documents/New project/.worktree-safety-archive/2026-10-29/WORKTREE_RECOVERY.md` 确认：曾移除实体目录 `aquaguide-ui-atlas-care`；保留 `codex/ui-aquatic-stage-v1` 分支，commit `3e1c499b25a7719e2018065e38e0c6a07b2e69cc` 及 **32 张 SHA 核对后的布局图片**在 `.../aquaguide-ui-atlas-care/artifacts`。另保留 `codex/ui-surface-foundation-v3`（`32e47ed4`）、`codex/ui-editorial-rebuild-v1`、`codex/ui-atlas-care-v1` 等旧 UI 分支。**历史删除过实体工作树，不能称历史从未清理；但代码分支与布局图仍在。** 最初工作树归属 Codex 名称不等于 Gemini 来源；还需以实际修改证据确认。

对历史 UI 分支的只读核验：`ui-aquatic-stage-v1` 相对分叉点改变/新增 34 个 UI 路径，`ui-surface-foundation-v3` 改变/新增 36 个。新主线已包含 `KnowledgeSceneExplorer`、`SpeciesSceneAtlas`、`InteractivePreview`、`immersive-detail-layout-v5.css` 等同名演进文件；但历史分支有当前主线缺失的 `EditorialPageHeader.tsx`、`DetailSurface.tsx`、`careSceneGroups.ts`、`aquatic-editorial-stage-v1.css`、`editorial-surface-foundation-v1.css`。**缺文件不证明当前 UI 不完整**：须映射到当前 `SurfaceHeader/StandardSubpageHeader/AdaptiveDetailContent` 等组件，并在路由级验证是否有被遗漏的视觉/交互，不能一刀切复制旧 CSS。

## 当前用户确认 UI 的内容指纹（防无意覆盖）
在目前主线读到的工作区文件，SHA-256：
- `src/App.tsx` `f7defac4a59cd7cd919e498639fa87fcf4c1b7c046ac1c823f7384b52ca3ec27`
- `src/index.css` `bf4ab525bc256f22ffec8152caf6a229368f1926d2f2c0d2f8afc176ce800682`
- `src/pages/Aquarium.tsx` `d191e4efbbfc72c91aadcb26464aaec964dcb6e9d4d3854672a75fdd90e5ecb3`
- `src/pages/CareEncyclopedia.tsx` `994903a2828be55a7706b401e41c923832d29d8aabb8b9e37446d55f2dfd772b`
- `src/pages/Encyclopedia.tsx` `e161df4c930b4779553cbc49027ab4ed2104e3c1b49b0b875cc1a2a98c8ee627`
- `src/components/SpeciesDetailDialog.tsx` `59577e666dcb1746a3e3bdf3d5b2f74967c317a189425b862d73fb21b5450e6e`
- `src/components/care/CareQaPanel.tsx` `19128b30c5001fff0d9df678eb66fd381209f7e3cec816709924c3c8a6845266`

这些仅是本轮工作时刻的**文件比对指纹，不证明它们每一项都是 Gemini 所写、也不代表 UI 已通过用户视觉验收**。原主线存在今天的未提交 UI 变化，任何后续修改必须重新读取当前文件版本/比较，拒绝依赖旧 SHA 直接覆盖。

## 统一合并与验收门禁
1. **Gemini 用户确认 UI = 受保护视觉交互基准**。先逐页面找出实际所在工作树/已确认渲染结果；保护 SVG/图片、样式、页面/二级弹窗、响应式、导航/可点击行为，不能因 RAG 优先而覆盖。
2. 新主线是唯一执行/集成目标；其他树只读作为来源。每一处不同都必须标记 `already_in_main / missing_approved_ui / older_or_replaced / conflict_pending / non_ui_preserved`。对于同路径内容不同的文件，**先做单文件三向对比，保留主线功能与 Gemini UI**，不得 `cp -R` / `git reset` / `git clean` / 整树覆盖。
3. 老 SEO/UI 的独有模块在识别依赖与来源后定点迁移；不因“旧”删除，也不未经证据全部接到当前路由而导致产品倒退。
4. 在当前主线真实 390px 手机和 1440px 桌面验证首页、鱼缸、图鉴、养护指南、收藏、搜索、AI 对话以及页面/弹窗/交互。全部相关页面与 Gemini 已确认版比对后，才能说 UI 合并完成。
5. 本地类型检查和 web 构建 + 真实 Preview 检查；**在成功之前不写“已完整合并”**。不要推 GitHub、Production 或清理历史目录。

## 本地打包与渲染验证（非Gemini视觉对照）
- `npm run -s build:web` 在当前主目录**PASS**：Vite 8.99s 完成，生成的业务页面与 CareQaPanel JS chunk 存在；有大型 JS chunk 的非阻断警告，不应伪称性能已通过。
- 以最新 `dist` 运行本地临时Vite Preview，使用真实 headless Chrome 在 **390px 与 1440px** 分别访问首页、`/aquarium`、`/encyclopedia`、`/care`、`/collection`、`/search`，合计 **12/12 HTTP200，0 页面 JS 异常**。`/aquarium` 在未配置缸信息的测试浏览器呈现首次建缸引导，不能以此证明已有鱼缸路径成功。
- 旧的 `test-aqua-g3-composer-docked-progress-react-20261116.ts` 本地 UI smoke 本轮 **FAIL**：Vite HMR WebSocket 端口24678已被其他任务占用，随后真实等待 `[data-care-qa-progress]` 超时；不能将此解释成UI设计回退，也不得声称交互验收已通过。
- 此次**没有自动覆盖或复制**任一旧UI同名文件；对用户实际确认的Gemini截图/原工作树并未取得唯一源身份，故完整三向内容合并与视觉对照**仍待完成**。

## 本轮实际边界
本轮完成目录及 UI 分支审计、差异类型分类和 Gemini UI 不可删除/覆盖的 Authority 冻结；**尚未从用户已确认的 Gemini 具体视觉快照取得逐页对照、也未执行 85/94 处同名源码的逐项可视合并**。旧前端独有 SEO/页面尚未自动启用或复制回主项目。此次没有删除原目录、历史图片、任何 Git 分支，没有覆盖现存 UI。不得谎报三目录内容级完整合并已经完成。
