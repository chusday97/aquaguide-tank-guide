# AquaGuide 二级页四阶段链路修复与浏览器验收（2026-11-20）

范围：当前本地唯一 Aqua worktree `/Users/chuchu/aquaguide-admin-content-v0`。用户授权本地修复，**不授权 GitHub 推送、Vercel 部署、生产 DB 写入或放宽入缸许可**。仓库原有约1,950项 Dirty 修改，未清理或重置。

## 最新：二级页双视口深度与本地云内容API修复（本节覆盖下方历史失败）
- 本地`content-bootstrap`原503确证是缺Supabase URL/公开键：AquaGuide真实项目`ydiygvhuqpogmqlcvgob`健康，只读SQL确认发布快照527/物种486/养护41。只向被Git忽略的`.env.local`追加该项目官方Publishable Key、重启本地dev：HTTP200、`publication-snapshot`、species486、care41、health200。Git内runtime-authority快照productCare 0/0，先前静态回退非实时内容；无service_role或生产DB写。
- 新`script/test`：`scripts/test-aqua-ui-secondary-deep-matrix-20261120.mjs`，真实Chrome 390px 6/6PASS、1440px 6/6PASS、exit0与uncaught[]。图鉴精确`sp_0143`原卡收藏→真实关闭→刷新；搜索结果导航、浏览器回原q及页面纯箭头按钮回图鉴；混养B不足→真正设置取消→相同两物种和B刷新；鱼缸B改60×30×35并保存、刷新，A保留100×45×45且A/B0鱼；养护`care_01`收藏、点击关闭、刷新；水族册两类收藏跨页显示，取消删除保留、确认删除并刷新移除。此前B另次75×40×30完整两缸安全E2E亦双视口通过。
- **界限**：本次指定代表性深度交互通过，不等于所有页面所有异常组合和最终生产构建通过。API有单次3.7秒返回与8秒超时个例，尾延迟仍需单独测；AI RAG四领域独立Reviewer和History2仍G3/M0/Production BLOCKED；无GitHub/部署/Production写入。

## 恢复后验收结果（本节覆盖下方历史失败状态）
- **P0 两测试缸真实保存/返回/刷新读回：390px PASS、1440px PASS。** 使用同一脚本 `scripts/test-aqua-ui-two-tank-user-flow-browser-20261120.mjs`，真实点击B缸、识别缺长宽高、打开精确B缸设置、点75×40×30尺寸预设、保存、回到原`sp_0017,sp_0436`比较、刷新读回；A仍100×45×45，B为75×40×30，A/B鱼只均为0，页面无捕获的JS异常。390px 135309ms，1440px修改后7415ms。两缸身份/返回栈合同亦PASS。测试只改独立浏览器localStorage，不做生产写入。
- **1440px具体阻断根因及修复：** 原桌面`[data-dialog-surface=task]`设置`top:0;transform:none!important`，但现代Tailwind独立`translate`属性仍保留`-50% -50%`；真实Chrome几何显示弹窗`y=-450`、按钮`y=-70`。在`src/styles/immersive-detail-layout-v5.css`对应桌面Task规则加`translate:none!important`。同时鱼缸设置弹窗接入已有`task-flow`标准内部滚动并修复基于错误offsetParent的定位。实际按钮点击和保存恢复成功，非JS伪造点击。
- **六模块真实Chrome基础点击：390px 6/6 PASS、1440px 6/6 PASS**，均无未捕获JS异常。脚本`scripts/test-aqua-ui-six-modules-browser-20261120.mjs`分别测试图鉴点击展开搜索、全局搜索结果定位原图鉴、正式混养风险结论、鱼缸设置打开/取消、养护指南打开/退出、收藏入口；按手机养护分段模式和桌面常显报告采取真实用户点击，不跳过条件。
- **真实品系查找：390px、1440px均PASS**，输入红草尾孔雀鱼、定位已有`sp_0143`原卡片1个、新弹窗0个，最新实测约5750ms、3497ms。
- **范围限制：** 六模块脚本是基础点击冒烟而非每个页面的所有保存/刷新/跨层返回矩阵；本轮明确完整保存/读回仅验收混养B缸。全站正式验收、Vite全量构建仍待单独证据。RAG真实独立Reviewer及四领域质量与此UI修复无关，仍G3 BLOCKED/M0 FAILED/Production BLOCKED。API`content-bootstrap`本地503有明确错误`DEPENDENCY_UNAVAILABLE/云端内容库尚未配置`，API健康检查200；不能认为云端库配置完成。GitHub/Production未改动。

## 第一阶段：混养 P0
### 首个真实阻断，已修复
- 390px 浏览器在 `/compatibility?tank=tank-B&species=sp_0017,sp_0436` 显示 React error boundary：“这个页面暂时没有加载好”。存储实际包含 A 和 B，非数据缺失。
- `sessionStorage.aquaguide_ui_failures_session` 与控制台精确记录 `ReferenceError: onRequestTankInfo is not defined`；源码 Calculator 接口声明该 prop，实参解构漏掉。已在 `src/components/CompatibilityRiskCalculator.tsx` 明确接入。
- 修复后，真实 390px 浏览器证实选择 B，显示“资料不足”“填写实际鱼缸长宽高”和 `compatibility.complete-tank-details`，点击到 `/aquarium?tank=tank-B&returnTo=...#settings-size`。
- 独立浏览器直接打开该 URL 实际可见 B 缸“鱼缸设置”对话框，“尺寸”展开，输入长宽高。
- 上轮已将 Calculator →保存回调绑定精确目标 tankId，正式页面重读 repository+匹配目标 ID 并重新运行`reviewSpeciesAdditions`，非法/已删除ID拒绝。计算选中 B 时不得写 A；该代码和两缸合同PASS。
- `src/services/navigation/navigation-stack.service.ts` 新增同 B 缸已保存后返回时，移除临时的鱼缸设置栈条目；异缸/伪造返回不得复用。`scripts/test-aqua-ui-settings-return-stack-20261120.ts` PASS，`scripts/test-aqua-compat-selected-tank-and-resume-20261120.ts` PASS。
### 仍未通过，必须保留P0
- `scripts/test-aqua-ui-two-tank-user-flow-browser-20261120.mjs` 390px：真点击 B→缺资料→弹窗能打开，但“尺寸预设 75×40×30”或“保存设置”点击偶发堵在 Playwright DOM 事件完成阶段；数次重测还出现编辑面板加载70秒超时。使用 reduced-data 模式仍出现等待对话框超时。因此 **B 缸编辑→保存→原两鱼组合恢复→刷新读回A不变** 没有通过。不能以局部入口PASS声称完整交付。
- 本地 Vite `/api/v1/content-bootstrap?locale=zh-CN` HTTP 500，另有Mac页面加载延迟；具体相互因果尚未由完整服务端日志确认。浏览器受控测试失败不能自动归因到单一原因。
- 未执行任何真正的加鱼写入；所有仍不安全的混养组合保持独立规则阻断。

## 第二阶段：搜索、详情与返回
- `/encyclopedia` 搜索图标点击才显示输入区域；选择现有物种品系直接定位 `atlas-group-${groupId}` / `atlas-species-${fishId}`，原卡片展示当前品系的名称/图，显式标记 `data-focused-cover-species`，不多建卡片或打开弹窗。
- `/search` 用户选中物种候选直接导航到`taskRoutes.encyclopedia.focusSpecies`（原来只更新draft，`onViewSelected`按钮未渲染）；全局搜索物种结果按钮同路由。
- `scripts/test-aqua-ui-atlas-existing-species-search-browser-20261120.mjs` **真实390px/1440px两次独立 Chrome PASS**：点搜索→输入“红草尾孔雀鱼”→选真实 `sp_0143`→原图鉴卡片定位1个、dialog 0、输入框收起。390px 62.9s，1440px 81.8s，速度仍需优化。
- `SmartBackButton` 改为优先应用路由栈，避免窗口历史Hash/外站导致`navigate(-1)`错误；正式混养手机返回去除可见文字，保留箭头+aria-label。跨六页返回仍待真浏览器全部PASS。

## 第三阶段：唯一生效的 /compatibility UI
- 图鉴混养按钮使用 `changeViewMode('compatibility')` 导航正式 `/compatibility`，不再落到旧内嵌计算界面。`App.tsx`原已有mode重定向继续保留。
- 正式 Calculator 现最前展示来自同一 `result.level` 的当前目标缸、四态风险及真实缺失字段；原有规则和具体原文依据在后，不建立新的引擎。
- 删除过度许诺的“零干扰环境/绿色安全/对撞透镜”等文案，恢复有来源约束的陈述。
- 相关 6 个TSX入口经 `esbuild` TSX解析 PASS；此**不等于完整Vite构建或浏览器布局验收**。

## 第四阶段：实际页面验收（截至本轮最后记录）
- 全站逐页实际点击脚本新增 `scripts/test-aqua-ui-six-modules-browser-20261120.mjs`，覆盖：图鉴搜索、搜索结果导航、正式混养判断、鱼缸设置打开/关闭、养护详情打开/退出、水族册入口。
- 初始390px串联浏览器首个图鉴等待搜索按钮超时；与上述独立双视口PASS并不矛盾——当前多页加载有不稳定性。**脚本失败的步骤一律不能标通过**。
- 完整 six-module 390/1440绿灯及B缸保存/刷新尚未取得；全面发布验收不通过。
- GitHub/生产未修改，原有RAG独立科学Reviewer、RAG四领域History2及来源条件/结果方向仍不通过。本次UI合同和注入Reviewer测试不属于真正云端Reviewer通过。
