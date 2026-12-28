# Aqua · 图鉴“去完善鱼缸”点击与入口可见性修复验收（2026-11-20）

## 问题反馈与根因

用户上传了桌面截图：图鉴的浅绿色筛选工具栏挡住“图鉴与视图设置”模态弹窗，页码1/9与过滤词浮在遮罩之上；点物种入缸弹窗中的“去完善鱼缸”打不开鱼缸参数编辑器，且用户找不到鱼缸资料设置入口。

1. **确定原因·路由失配**：`src/pages/Encyclopedia.tsx` 旧按钮导航到 `/aquarium?openSettings=true&tankId=<id>`；但 `src/pages/Aquarium.tsx` 只消费 `tank=<id>`并监听`#settings-(size|parameters|equipment)`。旧参数不会打开设置。
2. **确定原因·模态与工具栏层级**：`.atlas-sticky-toolbar` CSS桌面z-index80，图鉴自制settings overlay 原z50。页面上显示的浅绿色块是带筛选和1/9真实结果页码的sticky toolbar，**不是九步新手引导**。将模态层改z120并声明role=dialog/aria-modal。
3. **确定原因·移动端入口被布局隐藏**：AquariumWorkspace页眉工具区`hidden md:flex`，原`鱼缸设置`按钮只在其中；即使改为可见文字也不会在390px出现。已在独立`mobileTopSlot` AI输入框下增加“当前鱼缸：<真实名字>”及`编辑鱼缸资料`文字按钮，桌面原工具区按钮也显示完整名称。
4. **相邻安全误导**：此前缺参数时“直接入缸（稍后完善）”，硬冲突时“冲突阻断（点此入缸）”仍可点，会诱导绕过来源/物理许可。现在两者disabled且以“请先完善鱼缸资料／存在硬冲突·不可入缸”提示；保留有条件审核的既有流程，不扩充任何批准权限。
5. **截图中的不可靠文字**：图鉴设置曾宣称“ISU水生分类学数据库”验证，缺少真实来源支持，已改为明确实际资料来源审核状态和缺证不得批准入缸，不伪造权威。

## 实施文件

- `src/pages/Encyclopedia.tsx`：新精确链接`/aquarium?tank=<encodeURIComponent(selectedId)>#settings-parameters`；图鉴弹窗z120；不允许缺字段/阻断时继续入缸；撤销虚假的ISU水族来源声明。
- `src/pages/Aquarium.tsx`：桌面始终可见“编辑鱼缸资料”；手机AI输入栏下独立当前鱼缸＋编辑资料按钮；缺长宽高时直达size，否则直达parameters；依旧沿用原repository保存、精确tank ID与独立安全判断。
- `scripts/test-aqua-ui-atlas-complete-tank-and-modal-20261120.mjs`：真实Chrome用户路径，不注入回答、不模拟点击；两个本地seed鱼缸隔离，减速2g只用于降低3D成本，云端内容为实际本地接口请求。

## 最终验收：两种视口全部通过（同一修复候选）

脚本调用：`AQUA_UI_VIEWPORT=390 node scripts/test-aqua-ui-atlas-complete-tank-and-modal-20261120.mjs`，和`AQUA_UI_VIEWPORT=1440 ...`；两个命令均exit0，无uncaught JS错误。

| 行为 | 390px | 1440px |
|---|---|---|
| 图鉴设置真实图标可点击，settings dialog覆盖工具栏，完成关闭 | PASS：bar z10 < dialog z120，未点穿 | PASS：bar z80 < dialog z120，未点穿 |
| 红草尾孔雀鱼原卡详情→入缸→选择B缸（A保持不变） | PASS | PASS |
| 资料不足时直接入缸按钮disabled；点击“去完善鱼缸” | PASS | PASS |
| 页面准确导航`/aquarium?tank=tank-B#settings-parameters`，参数弹窗实际可见 | PASS | PASS |
| 实际点击目标温度25°C并保存；再点击显式“编辑鱼缸资料”进入尺寸编辑器 | PASS | PASS |
| 实际点击60×30×35，保存并刷新重新读取B缸温度/尺寸 | PASS | PASS |
| A缸100×45×45且原目标温度25°C不变；A/B均0鱼 | PASS | PASS |

最终两视口真实输出`AQUA_ATLAS_SETTINGS_MODAL_STACK_PASS`、`AQUA_ATLAS_COMPLETE_EXACT_TANK_EDITOR_PASS`、`AQUA_VISIBLE_TANK_EDITOR_ENTRY_SAVE_RELOAD_PASS`，390px约35.7秒、1440px约21.2秒。这是整个浏览器脚本耗时，不是首屏性能指标。

构建门禁：修复后的`npm run -s check:api` exit0；`npm run -s build:web` exit0，最终6.34s，Vite大chunk性能警告依然存在。局部git diff --check输出历史未收敛的trailing whitespace（Encyclopedia行1546/2904/2924，Aquarium行6800），未跨范围清理工作树；这些行不是本轮路由或编辑按钮修改的位置。

**验收边界**：仅关闭本次明确点击/入口/模态覆盖/UI保存路径；不代表所有Atlas数据可靠、完全动态对话达到产品要求、全站按钮100%或启动P2已优化。上一轮P2首次可操作约6s仍OPEN；G3独立Reviewer四域0/4及History2 0/4仍BLOCKED，M0 FAILED、Production BLOCKED。没有commit/push/GitHub/Vercel部署、无生产数据库写入/删除/混养操作许可授予。
