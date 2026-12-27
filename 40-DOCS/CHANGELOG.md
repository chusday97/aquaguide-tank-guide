# Changelog

- Added: Compatibility unified wave06 audits 25 catalog objects as one batch; only `sp_0283` Super Red Asian Arowana is promoted through peer-reviewed phenotype identity into the reviewed `Scleropages formosus` authority, while the other 24 ornamental/hybrid/category-mismatched objects remain explicit fail-closed identity/category holds.
- Added: Stacked wave06 Compatibility migration contract `20261012023000` requires exact wave05 predecessor 99 Profiles / 175 reviewed evidence and targets 100 Profiles / 176 evidence with 3 exact Profile-source links; Production remains untouched.
- Changed: Compatibility runtime rollout generations are now exact 63 → 85 → 95 → 99 → 100 Profile keysets; intermediate or mismatched sets still fail closed, while the #188 Production guard remains frozen at 63 → 85.

## [Unreleased]

- Fixed: Aquarium Mobile Top-Right Header Action Sheets (`Aquarium.tsx`, `EcoReportDialog.tsx`).
  - **右上角所有功能入口全面改造为 80% 底部手势拉起抽屉 (`Draggable80Sheet`)**:
    - **根因分析**: 鱼缸页（`Aquarium.tsx`）的「混养测算」与「鱼缸时间线」原本挂载于 `sceneTaskDrawer` 下，直接采用了桌面端的侧轨样式（`flex justify-end`、`border-l`），导致在手机端点击右上角图标时，弹窗仍硬编码从屏幕右侧滑出；同时「生态档案」（`EcoReportDialog`）原先采用 `AdaptiveTaskContent sceneSide`，也是基于桌面侧轨设计的弹窗结构，违背了移动端全站右上角统一为底部拉起抽屉的规范。
    - **修复方案**: 在移动端模式下（`isPhoneLayout === true`），将右上角的全部操作——「混养测算」（`CompatibilityRiskCalculator`）、「生态档案」（`EcoReportDialog`）与「鱼缸时间线」（`AquariumTimeline`）——全面统一接入 `Draggable80Sheet`。手机端点击后全部从屏幕底部平滑向上拉起标准 80% 抽屉，支持手势下拉拖动收起，带有顶置防滑手柄与遮罩层；桌面端则自适应保留 3D 侧轨保持视角，彻底实现多端一致、顺畅自然的交互体验。

- Fixed: Aquarium Mobile Task Bottom Sheet Flex Collapse & Height Fix (`AdaptiveTaskContent.tsx`).
  - **移动端任务弹窗内容塌陷与大面积留白修复**:
    - **根因分析**: `AdaptiveTaskContent` 传递了 `sceneSide` 属性，导致在移动端视口强制声明了 `surface="detail"` 且未携带 `data-detail-viewport` 标识。这错误命中了全局旧版 CSS 规则 `[data-dialog-surface="detail"]:not([data-detail-viewport]) > .flex { flex: 1 1 auto !important; height: 100% !important; }`，导致弹窗内部的拖拽手柄、标头与底部操作区全部被强制撑大至 280px+，而中间真正的物种列表与搜索区域被挤压至 `height: 0px` 彻底消失，呈现大面积突兀留白。
    - **修复方案**: 在 `AdaptiveTaskContent.tsx` 中解耦桌面右侧轨与移动端底部抽屉逻辑，声明 `isDesktopRail = sceneSide && !isPhoneLayout`；在移动端统一以 `surface="task"` 渲染为标准的 88dvh 居中底部抽屉，并补充 `data-detail-viewport={isPhoneLayout ? 'phone-sheet' : 'task-dialog'}`，彻底规避旧版强制拉伸选择器；拖拽把手（22px）、标头（66px）、物种选择列表滚动体（522px）与底部操作栏（81px）恢复正确且自然的垂向流式布局，物种选择器与步骤指引完全可见。

- Fixed: Collection Page Specimen Herbarium Layout & Neutral Timeline (`CollectionHub.tsx`).
  - **种草物种标本台卡片规范落地**: 依照历史版本 3（自然博物志展台）规范，将种草图鉴下方展开的物种列表全面升级为标本台（`specimen-card`）设计。每张卡片采用 `h-[112px] sm:h-[126px]` 规定小图封面、居中白底展示物种高清全身透图并带微投影，左上角贴附半透明标本印章胶囊（`● 新手适宜 / 进阶`），右上角提供极简心标快速取消种草；卡片主体呈现规范编号（`SPECIMEN · #01`）、中英文学名，并在底部自动派生物种多维标签（如 `底层/缸壁游弋`、`pH 6.5-8.0`、`温和群游`），彻底消除旧版正方形大图对界面的过度占据。
  - **历史履历锁定方案一并彻底消除标签绿底色**: 将「生息变迁 · 历史履历」锁定为方案一（纵向时光轴），移除冗余的模式切换按钮；全方位剥离原版刺眼的草绿色标签底色（`bg-emerald-50`、`border-emerald-100` 等），全面重构为温润中性的纯白卡片托盘（`bg-white border-slate-200/90`）与深青色/石灰色时间轴节点点位（`bg-[#1E3F4B]` / `bg-slate-400`），辅以低饱和单色数量徽章（`+15 尾`），视觉高级典雅，与水族册私家自然博物志调性浑然一体。


- Fixed: Care Encyclopedia Scroll Switcher Collapse & Complete Drawer System (`CareEncyclopedia.tsx`, `CareTankGuideMap.tsx`, `CollectionHub.tsx`).
  - **移动端模式切换器下滑折叠收起与胶囊恢复**: 将移动端模式切换器（`鱼缸透视排查` / `养护指南库`）深度整合进吸顶标头容器中，利用现代 CSS Grid `0fr / 1fr` 机制实现零延迟、无溢出裁切的折叠收缩。当用户下滑页面浏览内容时，切换器平滑收拢（`grid-rows-[0fr]`），并在主标题旁无缝浮现精简模式胶囊（如 `[● 鱼缸透视 ▾]`）；轻微上滑或回到顶部时瞬间展开全尺寸分段控制器。
  - **生态透视鱼缸病症排查落地方案 3（焦点画廊 / 横滑海报流）**: 将鱼缸部件下方的病症定位指引锁定为方案 3，采用原生 896:1200 画幅无裁切海报卡片平铺于横向可滚动画廊内，保留手绘插画与书法大字，辅以 P1 紧急度标签、核心三步对策及立即问诊快捷入口，直觉易读。
  - **右上角所有功能入口 80% 下拉抽屉化改造**: 遵循全局交互规范，将养护百科（`CareEncyclopedia`）与水族册（`CollectionHub`）右上角的所有功能按钮（收藏夹、设置偏好、图鉴发现探索）全面改造为拉起 80% 底部抽屉（`Draggable80Sheet`），用户无需离开当前主页面即可快速查阅或配置，保障浏览上下文的连续性。

- Fixed: Care Encyclopedia Cover-First Poster Layout & AI Diagnostic Upgrade (`CareTankGuideMap.tsx`).
  - **封面为主的双列无损海报重构**: 废除原版将精美封面压缩在 60×60px 缩略图内的旧布局，严格按照手绘插画的原生画幅比例（896:1200）进行双列画报平铺，配合 `object-contain` 消除任何裁切与拉伸。封面自带的书法大字（“水质发白”、“绿水爆发”、“黑毛藻”等）100% 完整清晰展现，达成看图识病的视觉直觉。
  - **毛玻璃浮雕与精炼信息托盘**: 封面左上角浮动半透明毛玻璃紧急度胶囊（`● P1 尽快`），下方收拢加粗主标题、绿底核心对策（如 `对策：停食 · 强力爆氧`）与操作步数指引，主次分明无文字堆砌。
  - **AI 智能快诊条全方位升级**: 彻底废除生硬孤立的“向 Aqua AI 提问该部位 →”措辞，重构为微光浅蓝 `✨ Aqua AI 智能快诊` 伴读卡片，引导“输入异状或气味，5秒推演硝化与水体失衡原因”，右侧配 `[ 立即问诊 → ]` 快捷呼出问诊抽屉。


- Fixed: Collection Page Modular In-Place Expansion Architecture (`CollectionHub.tsx`).
  - **模块就地展开与三模块精简**: 依照用户需求，将水族册顶部精简为「种草图鉴」、「养护收藏」、「生命纪念」三大核心 Bento 卡片（成长勋章暂不展示）。点击任一卡片直接在下方容器内就地展开对应模块的真实详情与操作列表，无需进入二级新页面或拉起覆盖弹窗。
  - **默认展示种草图鉴**: 页面载入时默认选中并展开「种草图鉴」，呈现意向候选生物、批量混养推演及物种探索入口；切换至「养护收藏」与「生命纪念」时平滑就地响应。
  - **时间轴外置常驻与下方旧展台精简**: 彻底移除下方冗余的老旧「典藏生息标本台」与「待迎生态位推演台」，将「生息变迁 · 历史履历」全宽外置于激活模块下方常驻展示。
  - **顶部与卡片排版防截断美化**: 移动端顶部固定 3 个极简圆形操作图标，彻底杜绝悬浮胶囊岛覆盖；优化三大 Bento 卡片中英文排版与间距，消除「种草...」文字换行截断，激活态通过微徽章与深湖青灰边框高亮呈现。


- Fixed: Mobile Header Persistence & Collection 4-Module First-Screen Architecture (`Encyclopedia.tsx`, `App.tsx`, `CollectionHub.tsx`, `Collection.tsx`).
  - **图鉴三模式切换顶部常驻固定**: 消除移动端点击「混养计算」时被路由重定向离开图鉴页的问题。三模式（`互动探索`、`浏览图鉴`、`混养计算`）统一在 `/encyclopedia` 内切换，顶部 L1 标头与 4 图标栏、L2 三标签模式切换器始终吸顶固定常驻，无跳页、无跳跃。
  - **水族册第一屏四大模块重构**: 针对移动端水族册首屏被长篇标本卡片与长轴时间线挤占的问题，重构第一屏展示架构。首屏置入「种草图鉴」、「养护收藏」、「生命纪念」、「成长勋章」2x2 Bento 核心展台，直观展示各模块数量、状态徽章与入缸候选预览，一键直达对应二级页面。
  - **水族册二级页与返回键体验统一**: 统一二级页空状态按钮为 Style 3 专属深湖青灰（`#1E3F4B`），返回按钮统一为纯圆形图标（`ArrowLeft`），无文字干扰，链路平滑流畅。

- Fixed: Secondary Page Search & Interaction Flow Optimization (`SmartBackButton.tsx`, `SearchAutocomplete.tsx`, `VisualCompatibilityModal.tsx`, `Encyclopedia.tsx`).
  - **搜索栏折叠与直达定位**: 移动端物种图鉴默认收起搜索输入区，仅保留右上角 4 个标准圆形图标；点击 🔍 展开搜索框；搜索或点击联想词直接过滤并平滑滚动定位到下方真实的物种卡片，彻底废除多余的额外浮动预览大绿卡。
  - **混养推演阻断与模式解耦**: 彻底解除普通浏览模式与混养计算的隐式绑定，禁止点击搜索或浏览卡片时静默向 `calculatorSpeciesIds` 塞入物种；彻底移除普通浏览模式下碍眼的悬浮底栏 `混养判断 1`。
  - **入缸阻断解除与直达设置**: 解决鱼缸参数不完整时加入鱼缸按钮被硬编码 disabled 锁死的问题。在提示区新增「⚙️ 去完善鱼缸」直达链接，并在底部提供「直接入缸 (稍后完善)」快捷入缸动作。
  - **纯图标返回键与详情模态关闭防反弹**: 将全局与模态框的返回按钮统一优化为无文字的极简圆形图标（`ArrowLeft`），并彻底解决详情页点击返回时因 URL query 竞态导致的页面反弹再次打开缺陷。
  - **视觉设计系统统一（方案 3: 清透水层画卷）**: 全面清除 `VisualCompatibilityModal` 和图鉴内部残留的粗糙翠绿大色块，采用 `#1E3F4B` 深湖青灰、`#EFF6F8` 质感浅青与精致微圆角统一风格。

- Fixed: Mobile Bottom Sheet Centering & UI Polish Convergence (`dialog.tsx`, `AdaptiveTaskContent.tsx`, `AdaptiveDetailContent.tsx`, `Aquarium.tsx`, `OnboardingTaskCard.tsx`, `App.tsx`, `SpeciesDetailDialog.tsx`).
  - **彻底修复弹窗右偏 50% 与边框截断问题**:
    - 根因排查：`DialogContent` 与 `AdaptiveTaskContent` / `AdaptiveDetailContent` 存在样式竞争（`left-1/2` 与 `translate-x-0` 冲突），导致弹窗从屏幕 50% 处向右延伸被严重裁切。
    - 解决方案：统一移动端底部抽屉绝对居中定位规范（`bottom-0 left-1/2 -translate-x-1/2 w-[min(100vw,430px)] rounded-t-[28px]`），桌面端自适应为舒适精致的居中模态卡片（`max-w-[580px] rounded-[28px]`），并补齐顶部拖拽手柄（Drag Handle），消除全部横向漂移与截断。
  - **重构「记录已有生物」弹窗视觉架构与分类筛选**:
    - 将原有 4 个粗糙笨重的大号深绿边框方块（全部/鱼类/蟹/水草）全面重构为现代横滑胶囊筛选流（Pill Chips），支持细分大类与动态计数。
    - 修复空鱼缸或未设水质参数时推荐列表为空并弹出大面积警告黄框的缺陷；自动优雅回退至全量候选物种库，确保用户随时可挑可选。
    - 底部操作栏重塑：移除了老旧墨绿按键，统一采用黑白现代极简按键体系（`bg-slate-900 text-white rounded-full`），并保证与安全区边距舒适对齐。
  - **消灭全站深绿/墨绿大色块与数据显示异常**:
    - 「新手起步指南」（`OnboardingTaskCard.tsx`）：彻底废除深绿渐变（`bg-gradient-to-r from-emerald-950 to-emerald-800`），换为 100% 纯白卡片（`bg-white border-slate-200/80`）与精致深色进度条，去除厚重感。
    - 修复「今日发现」与 3D 鱼缸状态 HUD 上的 `xx cm` 与 `NaN L 容积` 显示缺陷，加入防御性数值校验与安全回退逻辑。
    - 桌面侧边栏与移动端底栏全面统一为纯白高透底座 + 黑色精致胶囊选中态，全站视觉体系与前期确认的方案 1:1 闭环对齐。

- Fixed: Eliminate Redundant Back Buttons, Complex Element Clutter, and Complete Identify Decommission (`Compatibility.tsx`, `CareEncyclopedia.tsx`, `Encyclopedia.tsx`, `CareQaPanel.tsx`, `CareAnswerView.tsx`).
  - **消除全站重复返回键与元素堆叠杂乱**:
    - 在混养计算（`Compatibility.tsx`）、实证养护（`CareEncyclopedia.tsx`）、物种图鉴（`Encyclopedia.tsx`）等一级主页中，通过常驻侧边栏切换时默认隐藏左上角多余突兀的 `[← 返回]` 胶囊（仅在外部钻取 `source=` 场景按需展示），彻底消除了“双重返回键”与视觉杂乱。
    - 彻底移除了“互动探索”按钮中误导为返回键的向左箭头 `<`，换为规范的 `Sparkles` 图标与“3D 生态探索”文案。
    - 移除了标题上方多余的“科学模式”等小字眉标堆叠，让大标题与副标题典雅呼吸。
  - **全工程彻底下线“拍照识别”功能**:
    - 从图鉴标头 actions、吸顶工具条、移动端顶栏、场景视图（`SpeciesSceneAtlas.tsx`）、搜索建议及无结果引导中全面清除「拍照识别」按钮与入口。
    - 将 `/identify` 路由下线并安全重定向至 `/encyclopedia`，移除无用懒加载，任务路由安全收敛。
  - **RAG 急救问诊对话流质感与输入状态深度重构 (`CareQaPanel.tsx`, `CareAnswerView.tsx`)**:
    - **对方正在输入动效 (Bouncing Dots Typing Indicator)**: 彻底淘汰刻板进度条，还原社媒/大模型打字状态——跳动三圆点 `● ● ●` + “Aqua AI 正在分析缸情，组织急救对策”以及动态阶段文字，兼顾即时反馈与专业质感。
    - **彻底隐去内部 RAG 调试杂讯**: 默认折叠病理机制与详细成因说明（`open={false}`），并坚决屏蔽了「本次没有可校验的引用来源」黄框、「实际处理阶段（非模型内部思维链）」、「进入回答的证据 0 条」等工程调试信息，只展示临床核心结论、即时处置步骤与关键禁忌。
    - **跨会话历史记录持久化记忆**: 升级对话存储驱动至 `localStorage`，支持同一设备刷新或二次进入后完整回放历史对话，并支持一键「清空并新提问 / New Chat」。


- Refactored: Global System-Wide UI Harmonization & Visual Cohesion Convergence (`App.tsx`, `index.css`, `SmartBackButton.tsx`, `Compatibility.tsx`, `Encyclopedia.tsx`, `CareEncyclopedia.tsx`, `CollectionHub.tsx`).
  - **全局舞台基底色统一收敛 (`App.tsx`)**:
    - 废除原先沉闷偏暗的 `#dfe8e5` 水泥青底色，升级为高质感、纯净温润的现代水族浅灰绿基底（`#F4F7F6`），实现左侧侧边栏（`#F8FAF8`）、主舞台画布与中岛卡片的无缝自然融合，彻底消除原有的灰暗漂浮断层感。
  - **全页面标头系统 100% 结构级对齐 (`StandardSubpageHeader.tsx`, `Compatibility.tsx`, `Encyclopedia.tsx`)**:
    - **混养计算页深度融入全站体系**: 废除 `Compatibility.tsx` 自写的独立孤岛式 header，全面重构接入 `StandardSubpageHeader`，标题字号、字体阶梯、返回导航与图鉴、百科、水族册保持绝对统一。
    - **彻底净化面包屑同名重复 Bug (`SmartBackButton.tsx`)**: 消除此前出现的 `Compatibility > Compatibility` 或 `Encyclopedia > Detail ...` 机械拼接，统一呈现精炼单一的主板块导航胶囊（`[← 返回] 混养计算` / `[← 返回] 物种图鉴`）。
  - **操作区动作坞样式与规格完全标准化 (`index.css`, `interactive-tank-tool`)**:
    - 统一所有页面的动作胶囊按钮为标准 36px 黄金高度（`h-9`），废除原先 44px 巨大色块与 36px 混用的跳跃问题。
    - 废除五颜六色（深绿、浅粉、浅灰同框）的杂乱配色，统一为精细白底细边（`border-slate-200/90 bg-white/95 text-slate-700`）、翡翠绿图标、微动效悬浮的高级生态设计语言。
  - **全局主容器 1440px 黄金网格对齐 (`Encyclopedia.tsx`, `Compatibility.tsx`)**:
    - 废除图鉴页内部写死的 `max-w-[1040px]` 狭窄束缚与混养页写死的 `max-w-[1360px]` 偏差，统一收敛为全站标准的 `max-w-[1440px]` 弹性中岛，切换 Tab 时页面左右边缘完全不动，整体连贯性显著提升。

- Fixed: Multi-Level Navigation Back Button Restoration & Continuous Deep-Drill History Stack (`navigation-stack.service.ts`, `SmartBackButton.tsx`, `Encyclopedia.tsx`, `CareEncyclopedia.tsx`, `CollectionHub.tsx`, `SpeciesDetailDialog.tsx`, `Aquarium.tsx`).
  - **核心页面标头返回按钮解禁 (`Encyclopedia.tsx`, `CareEncyclopedia.tsx`, `CollectionHub.tsx`)**:
    - **解除不合理的 `hideBackButton` 封禁**: 修复了物种图鉴、养护百科、水族私家书标头因写死 `hideBackButton={true}` 导致用户从其他页面钻取进入后无法退回上一级的重大体验硬伤，全量激活 `SmartBackButton`，清晰呈现 `[← 返回] 鱼缸总览 > 物种图鉴` 等上下文面包屑。
  - **连续深层导航栈与去环算法重构 (`navigation-stack.service.ts`, `SmartBackButton.tsx`)**:
    - **修复同路径参数吞噬与误截断**: 废除原先按纯 `pathname` 一刀切覆盖栈顶和去环的粗暴逻辑。支持识别核心实体参数（`species`, `topic`, `item`, `problem`, `tank`）在连续下钻时的独立压栈，支持 A -> B 连续深探与精准单步退回。
    - **双保险安全回退**: `SmartBackButton` 优先消费自定义历史栈；栈空时智能联动原生 `window.history` 与规范的业务兜底路径，彻底告别“一按返回直接被踢出整个应用/踢回根目录”的断崖式交互。
  - **物种详情弹窗内部多级钻取历史栈 (`SpeciesDetailDialog.tsx`)**:
    - 在弹窗内引入轻量物种浏览历史栈 `speciesHistoryStack`。当用户在弹窗内连续点击变种或推荐混养伙伴时，顶栏左侧自动呈现高辨识度返回胶囊 `[← 返回: 上一个物种名]`，点击即可单步返回上级物种，无需关闭弹窗重新翻找。
  - **鱼缸巡检/自查抽屉多题单步退回 (`Aquarium.tsx`)**:
    - 修复巡检模式下 `isDailyCheckQuiz` 误导致 `onBack` 强行跳回抽屉首页的问题；无论普通自查还是全项巡检，答题时点击顶栏返回均安全退回上一题（`handleDiagnosisPrevious`），第一题时才返回抽屉首页。

- Fixed: Cross-Page Button Routing & Dead-End Navigation Bug Extermination (`Aquarium.tsx`, `Compatibility.tsx`).
  - **鱼缸异常自查拦截劫持修复 (`Aquarium.tsx`)**:
    - **彻底消除强行关闭抽屉并跳转 `/identify` (拍照识鱼) 的重大 Bug**:
      - 根因分析：在鱼缸抽屉中点击【鱼只白点 / 蹭缸】（绑定的 type 为 `'鱼只异常'`）或任何鱼只健康项时，历史遗留逻辑通过 `speciesHealthDiagnosisTypes.has(safeType)` 强制执行了 `setIsDiagnosisOpen(false); navigateToRoute('/identify');`，导致自查抽屉突然消失、用户被莫名其妙丢到拍照识鱼页面。
      - 修复方案：移除该强制路由拦截，允许 `'鱼只异常'`（以及呼吸急促、拒食、打架、新鱼等 17 类异常）在抽屉内原生调起 `diagnosis.questionBank.ts` 对应的专业自查答题流（第 1 题即为浮头喘气/趴底/白点/烂尾/擦缸等核心症状选择），保持上下文连续性。
  - **混养计算页「鱼缸档案」死路由修复 (`Compatibility.tsx`)**:
    - **消除 404 兜底与无效重定向**:
      - 根因分析：移动端与桌面端的【鱼缸档案】按钮原先硬编码跳转至不存在的 `/aquariums/:id/profile` 路由，触发通配符 fallback 被重定向回鱼缸主页且没有任何面板展开。
      - 修复方案：修正为规范的 `taskRoutes.aquarium.settings('parameters')`，点击后精准跳转至鱼缸参数与水质配置档案面板（`/aquarium#settings-parameters`）。
  - **全工程跳转合法性扫描与验证**:
    - 全面扫描 `src/pages` 与 `src/components` 下的所有 `navigate` 目标，确保 0 个断裂死路径。
    - 运行 TypeScript 类型与 Playwright 行为测试，验证通过。

- Refactored: Compatibility Subpage Header De-duplication & Standard Visual Hierarchy (`Compatibility.tsx`).
  - **彻底清除重复“返回”按钮与鱼缸名称**:
    - 废除右侧工具坞中硬编码的第二个返回按钮（`button data-action-id="compatibility.back"`），全局统一收敛至左上角规范的面包屑返回组件（`SmartBackButton`：`[<- 返回] 混养计算 > 混养诊断`）。
    - 标头副标题彻底移除硬编码的当前鱼缸名称（如“我的鱼缸 1”），避免与紧随其后的“鱼缸切换卡片”发生 50px 内的同名重复；副标题聚焦于专业核心功能引导。
  - **工具坞与状态徽章解耦规范化**:
    - 将混入操作按钮组的“科学模式”标签剥离，移至左上角与面包屑并列作为当前诊断模式指示（Status Indicator）。
    - 纠正不规范的怪异用词：将“传统浏览图鉴”升级为规范的“物种图鉴”（`Species Atlas`），将“鱼缸硬件档案”升级为“鱼缸档案”（`Tank Profile`）。
  - **消除折行堆叠，释放首屏空间**:
    - 将原本因宽度溢出而折行堆叠为 5 层的臃肿标题区（高达 250px）重构为左右标准对齐栅格（~90px），首屏垂直空间大幅释放，混养槽与物种验算核心工作台在首屏即刻可见。


- Refactored: Care Encyclopedia Adaptive Triage Launcher & LLM Chat Stream System (`CareEncyclopedia.tsx`, `CareQaPanel.tsx`, `care-qa-session.ts`).
  - **导诊台卡盘标题与排版响应式自适应优化 (`CareEncyclopedia.tsx`)**:
    - **彻底消除视口挤压与局促撕裂**: 废除硬编码的 `right-[540px]` 与容易在 1440px 屏下强行分栏的媒体查询，统一采用 `right-[clamp(380px,33.333vw,480px)]` 响应式右边距，抽屉侧栏锁定为标准 1/3 屏幕。
    - **自适应单双列优雅网格**: 容器根据实际可用空间自适应弹性流动（保底 400px+ 宽阔呼吸空间），标题字加大加粗至 `text-[16px] sm:text-[17px] font-extrabold text-slate-900`，允许自然换行，不再粗暴截断。
    - **完整核心对策气泡**: 核心急救对策取消单行省略号截断，升级为微灰底带边框的完整对策卡，让用户 1 秒看清抢救第一步。
  - **大模型/社媒沉浸式对话流重构 (`CareQaPanel.tsx`)**:
    - **微信 / ChatGPT 质感会话流**: 废除将最新回复与历史记录割裂展示的旧布局，统一采用按时间正序排列的聊天消息流。用户提问采用右浮动深翠绿白字圆角气泡（`bg-emerald-800 text-white rounded-2xl rounded-tr-xs`），AI 回答采用左浮动带 Aqua 专属头像与光晕徽章的诊疗卡。
    - **跳动三圆点正在输入动效 (Bouncing Dots Typing Indicator)**: 彻底淘汰刻板机械的 25%/55%/85% 进度条、节点勾选与闪烁占位条，升级为现代大模型的正在输入动画（跳动三圆点 `● ● ●` + `Aqua AI 正在分析缸情，组织急救对策`），兼顾自然打字质感与生理级安全信赖。
    - **彻底隐去内部 RAG 调试杂讯**: 针对用户“只要知道病情诊断和对策”的诉求，彻底默认隐藏「本次没有可核验的引用来源」大黄告警框、「实际处理阶段（非模型内部思维链）」、「进入回答的证据 0 条」等工程排错框，界面只呈现临床核心结论、即时处置步骤与关键禁忌。
  - **同一设备跨会话历史记录持久化记忆 (`care-qa-session.ts`)**:
    - 升级对话存储驱动为带有版本隔离的 `localStorage`（键名 `aquaguide:care-qa:persisted-conversation:v2`），支持高达 24 轮深层问诊记录在同一设备刷新或二次进入后完整回放，并提供顶部一键「清空并新提问 / New Chat」。


- Implemented: Aquarium Right Drawer Scheme 1 Bento Micro-Card Flow (`Aquarium.tsx`).
  - **微生态 Bento 仪表板 (2×2 极简数据块)**:
    - 废除原有的 4 个平铺散乱文字方块，升级为高信息密度 Bento 模块：水体环境（清澈透亮、容积、硝化系统指示灯）与实时温酸（大字体水温、pH/GH 标签与适宜胶囊）。
  - **今日水质 3 秒速记打卡胶囊**:
    - 新增 3 组微选项卡片（✨ 空气透亮 / 🌫️ 局部微白 / ⚠️ 浑浊发绿），支持单手 3 秒完成打卡记录，并提供「开始完整巡检 ›」无缝衔接多题深测。
  - **异常自查分类 2×2 Bento 网格 (彻底告别长文堆砌)**:
    - 将原有大段灰色长描述重构为 4 块带色彩图标、紧急度胶囊（🔴 P0 致命 / 🟡 P1 尽快 / ⚪ P2 护理）、极短标题与核心对策一句话的 Bento 卡（水质发白浑浊、鱼只白点/蹭缸、褐藻/绿水爆发、滤材脏污/降流）。
    - 底部提供「查看全部 17 项细分排查分类 ⌵」手风琴扩展面板，在维持 480px 侧边栏呼吸感的同时，保证所有边缘异常诊断入口完整可用。


- Refactored: Aquarium Right Drawer 1/3 Viewport Layout & Dynamic 2/3 Fish Tank Responsive Shrink (`Aquarium.tsx`, `immersive-detail-layout-v5.css`, `AdaptiveTaskContent.tsx`, `dialog.tsx`).
  - **1/3 屏幕黄金侧边栏与彻底消除鱼缸遮挡**:
    - 将右侧功能抽屉（每日巡检、想养生物、设置、AI 顾问等）在桌面端严格约束为视口宽度的 1/3（`33.333vw`，在 1440px 屏幕下精准为 480px），覆盖并替换旧版 760px 全局 CSS 硬编码。
    - 联动 3D 鱼缸工作台容器（`AquariumWorkspace` / `.interactive-tank-shell`），在抽屉滑出时自动平滑收缩至左侧 2/3 区域（`w-[calc(100%-33.333vw)]`），右侧保留 18px 呼吸边距，彻底杜绝侧边栏对 3D 鱼缸主体的像素遮挡。
    - Three.js WebGL 画布根据容器 `ResizeObserver` 动态重新计算投影中心与镜头，鱼群游动与水草生态在左侧 2/3 空间完整无损展示。
  - **去文字堆砌与图像化重构 (`CareTankGuideMap.tsx`)**:
    - 废除水体排查卡片中 3~4 行的冗长陈述文本段落（如“鱼缸水突然发白、浑浊或有异味...”）。
    - 升级为「高清手绘水彩插画 + 简短凝练主诉 + 紧急度胶囊 + 核心对策一句话」精炼卡片结构，实现 1 秒视觉快速扫读。


- Refactored: Aquarium Right Slide-over Drawers Crystal Copilot Transformation (`AdaptiveTaskContent.tsx`, `SurfaceHeader.tsx`, `Aquarium.tsx`).
  - **半透晶体视界与零遮挡沉浸体验 (Option 1 Crystal Drawer)**:
    - 升级 `AdaptiveTaskContent.tsx` 为白玻毛玻璃抽屉壳体（`bg-white/94 backdrop-blur-2xl border-l border-white/80 shadow-[-28px_0_60px_rgba(0,0,0,0.12)]`），默认关闭 `withOverlay` 黑色遮罩，确保滑出抽屉时左侧活体 3D 鱼缸保持高亮、清晰与动态可见。
    - 将抽屉宽度收敛锁定为更符合人眼扫描习惯的 `480px - 500px` 黄金排版宽度，杜绝过宽挡屏与过窄折行。
  - **彻底清除长文本段落堆砌 (Prose-Wall Elimination)**:
    - **鱼缸基础环境卡**: 废除原有的 8 个散乱黄色微型指标方块，整合为带呼吸态绿点的紧凑 Bento 状态栏（`正常运转` · `💧 水量` · `🌡️ 目标水温` · `🧪 水体类型` · `在缸生物`）。
    - **快速排查与诊断分类**: 淘汰原平铺的多行灰字描述，重构为微缩图标块 + 粗体主诉 + 题目计数胶囊 + 动效箭头的卡片设计，支持单手 1 秒扫读。
    - **巡检单选卡片精细化**: 题目卡与选项药丸升级为纯白微阴影圆角块，选中态触发高饱和翠绿高亮，彻底告别旧版淡黄 `bg-bg` 泥泞质感。
  - **全域弹窗头部规范标准化 (`SurfaceHeader.tsx`)**:
    - 统一采用半透明毛玻璃导航头（`bg-white/95 backdrop-blur-xl border-b border-neutral-100/90`）与微型圆角胶囊退出按钮，全面覆盖「每日鱼缸巡检」、「记录想养生物」、「鱼缸硬件设置」、「开缸搭建方案」及「AI 建缸助手」。

- Added: Aquarium Daily Inspection & Water Quality Stability Trend Dashboard (`WaterQualityTrendDialog.tsx`, `Aquarium.tsx`).
  - **水体理化指标胶囊与 7 日走势直达**: 3D 鱼缸 HUD 与左上角环境卡新增可点击的「水质趋势 ›」胶囊，高亮展示实时水温、pH、GH 与换水倒计时。
  - **微生态稳定性评估看板**: 点击唤起 `WaterQualityTrendDialog`，提供 4 维高亮指标卡、生态稳定性智能定性分析、7 日水温与 pH 双参数 SVG 动态走势折线（Sparkline），以及行内即时微调水质指标表单，修改后自动同步鱼缸数据库并生成时间轴事件。
  - **连续巡检勋章与成就激励**: 依据历史巡检日志自动计算连续打卡天数（Streak），完成巡检后即时呈现「✅ 今日巡检已达成 · 🔥 连续守护第 X 天」成就徽章。
  - **多维事件养护日历与每日快照**: 升级换水日历为综合养护日历，通过三色事件圆点（💧 蓝 = 换水、🌿 绿 = 巡检、🍞 琥珀 = 喂食）清晰标识日程，支持点击任意日期查看当日鱼群健康快照。

- Fixed: Care Q&A Layout Anti-Clipping & Universal Markdown Parsing (`CareQaPanel.tsx`, `care-answer-presentation.ts`).
  - **彻底解决问答底部文字被输入框遮盖 Bug**: 为问答滚动容器增加 `pb-16 sm:pb-24` 深度底部安全留白，并在最末端增加 `h-6` 实体透明隔离垫，确保多轮长文本回答能 100% 完整向上滚出底部输入框的遮挡区域。
  - **增强大模型直接回答/补充说明通用解析**: `parseCareAnswer` 正则模式扩充支持 `直接回答`、`核心结论`、`补充说明`、`处置方案` 等无冒号纯段落标题，自动映射至翠绿核心诊断卡与序号排版步骤，避免回退为无格式散乱文本。

- Refactored: Clinical Triage Standard & Structured Q&A Emergency System (`CareEncyclopedia.tsx`, `CareAnswerView.tsx`, `CareQaPanel.tsx`).
  - **三级临床急症分级标准与色彩去噪（彻底解决“五颜六色”混乱）**:
    - 废除原有的任意类别配色（水质粉色、寄生虫橙色、腹水紫色等），建立符合急救医学惯例的三级严格分级标准：
      - 🔴 **P0 致命危急**（数小时内需抢救）：急促浮头、硝化系统崩溃；
      - 🟡 **P1 传染/重症**（隔离对症治疗）：体表白点、烂尾烂鳍、腹水炸鳞；
      - 🟢 **P2 适应应激**（静养维稳忌折腾）：新鱼入缸趴缸缩鳍；
    - 在导诊台顶部显式新增「分级标准图例栏」（🔴 P0 · 🟡 P1 · 🟢 P2），让每一抹颜色都有明确的医学急迫度依据；
    - 彻底消除底部残缺截断的引用语（如 `"鱼缸里的鱼突然大..."`），替换为结构化 `🎯 急救核心：排查重点` 核心行动提示 + `立即发起 AI 急诊 →` 明确行动按钮。
  - **问答思考进度可视化与输入框滞留修复**:
    - **双重进度追踪**: 新增顶部动态发光进度条（25% → 55% → 85% → 95%）+ 3 阶段临床推理指示器（`1. 检索本地养护资料` → `2. 比对水族病理` → `3. 生成急诊处方`）与流光骨架屏，告别黑盒等待；
    - **输入框即时清空**: 提问发送瞬间立即清空输入框草稿，重置为引导性 Placeholder，彻底消除“卡死、重复发送”的交互误解；
    - **紧凑型自适应输入框**: 已有对话历史时，输入框自动紧缩为 1 行自适应，腾出宝贵的垂直诊断阅读空间；提问检索中输入框自动进入禁用待机状态。
  - **结构化临床处方卡片体系（彻底重构纯文本直出）**:
    - 废除原有的平铺无样式黑白文本块，建立 4 层临床卡片层级：
      - 🚨 **核心诊断结论卡 (Core Diagnosis Conclusion)**: 浅翡翠色高亮背景卡片，置顶清晰呈现初步定性；
      - 📋 **即时处置抢救方案卡 (Actionable Steps Protocol)**: 实体白底卡片，带深绿数字胶囊徽章（`1`、`2`、`3`）与高亮排版；
      - ⚠️ **关键禁忌与高危排查 (Contraindications & Warnings)**: 琥珀金警示卡片，自动高亮提取“避免换水”、“严禁盲目加药”等高危误区；
      - 🔬 **病理机制与成因深度说明 (Pathological Rationale)**: 默认折叠的手风琴卡片，供深入研究展开查看，避免淹没抢救黄金步骤。


- Refactored: Unified Single-Workflow Compatibility Risk Calculator (`CompatibilityRiskCalculator.tsx`).
  - **彻底取消「真实鱼缸验算」与「自由速查沙盒」分段器**: 消除人工模式二选一的心智认知负担，系统根据当前鱼缸水体配置与群落状态自适应统一处理，实现绝对最少路径；
  - **空缸单物种入缸自适应档案（解决 1 种鱼死胡同问题）**: 针对空缸用户挑选 1 种生物时直接陷入“等待加入生物”的死结，新增「单物种鱼缸准入与环境契合度诊断」卡片，秒级核验水温适配、pH 耐受、水体容积与底砂造景相容性，并提供“一键写入鱼缸”与“加入种草单”直达操作；
  - **智能渐进式三态流转**:
    - `0 种生物`: 呈现 AquaGuide 科学混养三维校验规则待机看板；
    - `1 种生物 (空缸/初始)`: 呈现单物种鱼缸准入与理化环境契合度诊断看板 + 混养引导；
    - `2+ 种生物 或 拟入新鱼 vs 原住鱼群`: 无缝激活 1v1 动量对撞舱（Kinetic Clash Arena）与全量生态对撞机制剖析；
  - **操作极简与数据闭环**: 统一操作区，支持一键加入种草单或正式写入我的鱼缸，移除所有模式分支冗余代码。

- Fixed: Care Tank Symptom Locator Truncation, Topic Incompleteness & Missing Search (`CareTankGuideMap.tsx`, `CareEncyclopedia.tsx`).
  - **病症标题完整展现（彻底消除 `...` 截断）**: 废除了原有在 440px 侧栏内强行双列网格排布导致的“标题截断只剩半句”问题，重构为具备弹性高度的单列病症诊断卡片，100% 完整展示病症原名；
  - **核心病症搜索与映射全量补齐**: 修复了「鱼只白点 / 蹭缸」部位遗漏最关键 `care_10`（白点病）和 `care_15`（频繁擦身蹭石）的严重映射缺失，全量对齐体表核心病症（白点病、蹭缸甩身、夹尾缩鳍、烂尾烂鳍、腹水炸鳞、领地打斗）；
  - **多层级视觉与严重度区分**: 为每张诊断卡片注入了【高危急症 / 尽快排查 / 日常护理】状态指示徽章、提取出专属病症胶囊标签（如 `白点病`、`夹尾缩鳍`），并附带 2 行临床初期观察摘要，一目了然区分病症轻重缓急；
  - **指南库即时关键词搜索**: 在右侧 34 篇养护指南库顶部新增直觉式的实时搜索输入框，支持中英双语与病症/水质关键词实时过滤（如搜索“白点”、“浮头”、“水浑”、“烂尾”即时精准命中对应指南）。

- Refactored: Desktop Sidebar Visual Hierarchy & Clutter Removal (`App.tsx`).
  - **隐藏顶部重复搜索框与拍照相机**: 彻底移除侧边栏顶部的输入框和相机按钮，侧边栏专注于一级路由路标，搜索与拍照识别功能统一保留在各业务页面顶栏与主视图中；
  - **精简底部设置与数据提示**: 将原本占据 120px+ 的笨重双层白底卡片替换为极致轻量、统一交互的「设置」导航项 + 绿色微动态状态指示行（`● 本地数据已就绪  v1.0`）；
  - **代码净化与性能提升**: 移除了侧边栏冗余的即时搜索联想与预载服务代码，侧边栏折叠（76px）与展开（280px）均达到像素级清爽高质感。

- Added: Emergency Action Launcher in Desktop Q&A Triage (`CareEncyclopedia.tsx`, `CareQaPanel.tsx`).
  - **水族急诊 · 高频抢救快速导诊台**: 彻底消灭桌面端问答时中间约 600px 的暗色模糊遮罩死区，改为主流专业级 3 栏工作区分割（左：280px 侧边栏，中：急诊导诊台，右：540px 问答控制台）；
  - **6 宫格高频危急病症卡盘**:
    1. 急促浮头 · 严重缺氧或氨氮中毒（最危急 · 立即抢救）
    2. 体表白点 · 小瓜虫感染（高传染性 · 忌盲目下药）
    3. 烂尾烂鳍 · 细菌性溶鳍充血（早期干预 · 避免败血）
    4. 水质浑浊 · 硝化系统崩溃（环境危机 · 停食避险）
    5. 新鱼应激 · 缩鳍趴缸拒食（适应期 · 忌过度惊扰）
    6. 腹水炸鳞 · 肠炎与内寄末期（重症预警 · 立即隔离）
  - **一键免打字极速问诊**: 点击中间任意一张急症卡片，通过 `aquaguide:care-qa-ask` 事件自动将临床标准问询载入右侧问答并立即触发 RAG 诊断流，真正实现“遇急症 1 秒发起抢救”。

- Removed: Disabled Incomplete "Sharing & Privacy" Feature (`Settings.tsx`, `SpeciesDetailDialog.tsx`, `LivestockRosterDialog.tsx`).
  - **设置页彻底下线「分享与隐私」**: 移除了设置侧边栏和主内容区中的灰色占位模块（`#shared-reports`），消除“功能建设中”的未完工痕迹，保持设置项纯净聚焦；
  - **物种详情与鱼缸花名册下线未生效分享按钮**: 移除了物种详情抽屉（`SpeciesDetailDialog`）和活体花名册（`LivestockRosterDialog`）中的占位分享按钮，避免用户点击弹出建设中提示。

- Fixed: Sidebar Strict Navigation Purity (`App.tsx`).
  - **彻底清除水族册与鱼缸的多余次级展开**:
    - 移除了 `desktopSubMenus` 中误配的「我的水族册」次级展开（`种草图鉴`、`养护收藏`、`生命纪念`），水族册恢复为纯净一级主入口，其 3 个分类直接在页面内标签栏管理，绝不在侧边栏展开；
    - 移除了「我的鱼缸」激活时内嵌的平铺鱼缸切换器、新建按钮及巨大的 `OnboardingTaskCard` 新手引导卡片，侧边栏不再被业务卡片撑爆；
    - **锁定侧边栏唯一展开规则**：全站仅「图鉴」允许展开直属的 `[浏览图鉴]` 与 `[混养计算]`，任何状态下全站 4 大一级模块（`我的鱼缸`、`图鉴`、`养护百科`、`我的水族册`）首屏永远 100% 完整可见、毫不遮挡。

- Refactored: Sidebar Nested Tree Accordion & Atlas Desktop Harmonization (`App.tsx`, `Encyclopedia.tsx`, `index.css`).
  - **左侧边栏直属层级树重构 (`App.tsx`)**:
    - 废除底部孤立次级菜单架构，将「浏览图鉴」、「混养计算」等子选项直接内嵌在对应的主模块（「图鉴」）正下方；
    - 采用缩进式翡翠树枝连线（`ml-5 border-l-2 border-emerald-500/25 pl-2.5`）与高亮药丸样式，让用户一眼明确模块的父子归属关系；
    - 「我的鱼缸」下直接内嵌快捷切换鱼缸列表与「+ 新建鱼缸」，彻底杜绝侧边栏底部脱节跳脱现象。
  - **图鉴桌面端首屏加载与按键无损对齐 (`Encyclopedia.tsx` + `index.css`)**:
    - 修复首次进入 `/encyclopedia?mode=browse` 时因 `navigateToSection('atlas-toolbar')` 自动向下跳滚 200px 导致标题被吞的体验 Bug，使页面稳定从 `top: 0` 完整呈现大标题；
    - 移除物种图鉴顶层页面误加的「返回我的鱼缸」按钮（`hideBackButton={true}`），消除顶层主页的返回歧义；
    - 彻底重构 6 列紧凑卡片底部按键文案：单卡为 `[详情]` 和 `[+ 混养]`，品类卡为 `[变种]` 和 `[+ 混养]`，彻底消除在 176px 宽度下的省略号截断（如 `查看变...` / `加入混...`），100% 保持方块内部结构完整；
    - 优化品类卡变种小圆头像数量（限制为 3 个 + 更多），彻底解决多变种挤压折行问题；
    - 桌面端 `@container (min-width: 960px)` 稳定触发 6 列布局，在 1280px+ 常见桌面屏幕下均整齐展示 6 列。

- Refactored: Desktop 6-Column Layout, Header Slimming & Global Scroll Navigation (方案 A: 上半部收拢瘦身 · 下半部 6 列展开 · 醒目层级返回 · 全局回到顶部).
  - **图鉴上半部分收拢瘦身与压薄 (`Encyclopedia.tsx`)**:
    - 顶部控制区（Slogan、搜索栏、标签栏、统计条）收拢宽度至 `max-w-[1040px]` 居中布局，消除在宽屏下横向空旷拉扯的松散感；
    - 结果统计条 `#atlas-results` 彻底移除占地巨大（280px-360px宽、100px高）且与列表底部分页完全重复的绿色拖动滑块卡片，高度从 110px 大幅压薄至 44px 紧凑单行，右侧精简集成 `[上一组] 第 1 / 18 组 [下一组]` 快捷胶囊；
  - **图鉴下半部分展开 6 列与分页对齐 (`Encyclopedia.tsx` + `index.css`)**:
    - 突破容器限制，更新桌面容器查询 `@container encyclopedia-workspace (min-width: 1080px)` 为 `repeat(6, minmax(0, 1fr))`，将 `--desktop-canvas-width` 提升至 1440px；
    - 在 1440px 桌面端实测每行稳定呈现 6 张卡片，卡片宽度约 176px~210px，心形收藏、变种小圆头像、水质标签及底部双按钮完全无挤压、无折行、内部结构完整保留；
    - 移除物种卡片上写死的 `md:min-h-[430px]` 虚高，将每页展示条数由 `20` 提升至 **`24`**（同时整除 2/3/4/6 列），彻底消灭末行孤儿卡片空缺，首屏（无需滑动）直接呈现 12 张物种大卡片；
  - **全站标志性返回与层级面包屑 (`SmartBackButton.tsx` + 各页面接入)**:
    - 升级 `SmartBackButton` 视觉等级：采用翡翠墨绿圆形左箭头徽章（`bg-emerald-800 text-white shadow-xs`）+ 加粗返回文案 + 明确的面包屑路径（如 `[⬅ 返回] 物种图鉴 / 浏览图鉴`、`[⬅ 返回] 我的鱼缸 / 混养诊断`），杜绝隐蔽灰字；
    - 在 `Compatibility.tsx`（混养诊断）、`Search.tsx`（搜索）、`Settings.tsx`（设置）、`Identify.tsx`（识别）及 `Collection.tsx`（水族册子页）左上角第一顺位统一标配；
  - **标准滑动体验与全局「回到顶部」悬浮组件 (`BackToTopButton.tsx` + `index.css`)**:
    - 恢复桌面端隐形丢失的滚动条：在 `desktop-workspace-scroll` 恢复 8px 纤细半透明墨绿滚动条（悬停加深，支持直接拖拽导航）；
    - 全局接入智能 `BackToTopButton` 悬浮组件：监听真实滚动容器，当向下滚动超过 `360px` 时平滑浮现墨绿圆角回顶胶囊（`[↑ 顶部]`）；
    - 移动端安全避让底部导航栏（`bottom-[calc(76px+env(safe-area-inset-bottom))]`），点击一键平滑归顶（`scrollTo({ top: 0, behavior: 'smooth' })`）；切换图鉴翻页时自动平滑重置至网格顶部。

- Refactored: 4-Layer Harmony System Phase 1 (图鉴与混养层级秩序统一、去套娃与字体规范收敛).
  - **物种图鉴骨架对齐 (`Encyclopedia.tsx`)**:
    - 顶栏重构为标准两层秩序：第 1 行采用统一的 `17px` 页面标题 `[📖 物种图鉴 · 500+ 收录]` 配右侧两个 `32px` 圆形动作按钮；第 2 行模式切换器统一为全站标准的 `bg-slate-200/80` 暖灰底槽 + `bg-emerald-800` 墨绿激活滑块；
    - 消除中文斜体发飘问题：物种名称从 `italic font-bold` 收敛为端庄正体衬线 `font-serif text-[16.5px] font-bold`，副标题降为 `text-[12px] font-medium text-ink/60`（杜绝全员加粗）；
    - 桌面端移除图鉴主页冗余的 `[← 返回]` 按键，使一级导航与右侧内容呼应更加纯粹。
  - **混养诊断去套娃与控件收敛 (`Compatibility.tsx` + `CompatibilityRiskCalculator.tsx`)**:
    - 彻底拆除混养沙盒外层多余的灰底大套框（`bg-neutral-50/50 p-2 sm:p-4 border border-border/80 rounded-[24px]`），使选鱼卡与对撞结果卡直接落在自然纸张底色上，由 4 层套框精简为呼吸感极佳的单层纯白卡片；
    - 模式切换分段器收敛为全站统一的墨绿胶囊滑块（`真实鱼缸验算 | 自由速查沙盒`），彻底消灭突兀的白底黑字块；
    - 手机顶栏优化为圆形 `←` 返回键 + 17px 正体标题 + 鱼缸胶囊 + 右侧圆形 `[🧭]` 与 `[💧]` 按钮，彻底解决小屏下标题被挤成 `混养…` 的截断 Bug；
    - 引擎待机三维指标卡文本阶梯优化（`15.5px` 粗体标题、`13px` 指标名、`11.5px` 常规体说明），消除 `font-black` 视觉噪声。
  - **视觉基础标尺规范 (`src/styles/typography-system.css`)**: 沉淀全站 4 层黄金秩序（`u-topbar-title`、`u-segmented-track`、`u-segmented-pill-active`、`u-section-dot`）通用视觉语义类。

- Refactored: Native Single-Header Mobile Architecture (方案 A: 原生单顶栏架构 · 一页一顶栏彻底消灭白条与堆叠).
  - **移除全局空白条 (`App.tsx`)**: 彻底移除 `MobileAppShell` 顶部的全局 `<header>`（曾含有大面积左侧空白以及通用的 `[🔍 📷 ⚙️]`），将顶栏控制权下放给每个主页面，由各页面根据自身场景独立渲染 44-48px 原生极简吸顶顶栏（Sticky Header）；
  - **消除鱼缸主页 70px 空白死区 (`Aquarium.tsx`)**: 移除 `.aquarium-toolbar` 内曾为兼容全局白条而硬编码的 `fixed top-0`、`z-[60]` 及 `pt-[58px]` Hack，改为 `sticky top-0 z-40 bg-bg/95 backdrop-blur-md` 紧凑顶栏，使鱼缸全景分段器紧随其后无缝呈现；
  - **消灭图鉴双重搜索与三重相机 (`Encyclopedia.tsx`)**: 移除 `.atlas-mobile-toolbar` 上的 `fixed top-0 z-[60]` 与容器 `pt-[68px]` 间距补偿，收敛为 `sticky top-0 z-40 py-1.5`，配合全局白条移除彻底消灭了“顶部白条相机 + 工具条相机 + 海报大字相机”三重重复及“双重搜索框”的视觉乱象；
  - **混养诊断手机端返回按钮置顶 (`Compatibility.tsx`)**: 手机端隐藏多行海报式 `StandardSubpageHeader`，增加专属单行吸顶顶栏 `.compatibility-mobile-header`，将 `[← 返回]` 直接置于屏幕左上角黄金肌肉记忆位置，右侧整合 `[🧭 浏览图鉴]` 与 `[💧 鱼缸档案]`，全套对撞沙盒直接于首屏 `y ≈ 68px` 展开；
  - **养护百科首屏直出 (`CareEncyclopedia.tsx`)**: 手机端隐藏桌面外部大标题，提供专属 44px 吸顶顶栏（左标识 `[📖 养护百科]`，右高频 `[🔍 搜症状] [♡ 水族册养护] [⚙️]`），透视水族箱与核心诊断卡首屏 100% 完整可见；
  - **水族私家掌中书极简顶栏 (`CollectionHub.tsx`)**: 手机端增加专属顶栏（左 `[🧭 我的水族册]`，右 `[🧭 探索物种] [✨ 心愿单] [⚙️]`），隐藏冗余海报头，典藏生息标本台直接于首屏展出；
  - **设置与搜索页返回增强 (`Settings.tsx` + `Search.tsx`)**: 在移动端顶栏补齐 `[← 返回]` 导航按键，打通全流程闭环。

- Refactored: Mobile First-Screen Excellence & Atlas De-duplication (方案 A: 极致内容直出与全图鉴去重联动).
  - **物种图鉴传统浏览 (`Encyclopedia.tsx`)**:
    - **消灭三层冗余头部**: 手机端隐藏 170px 占据首屏半壁江山的 `StandardSubpageHeader`（保留桌面端完整中岛），去重消除「沉浸探索水族全景图谱」大标题、80字长描述及与固定顶栏完全重复的「返回 / 互动探索 / 拍照识别 / 种草清单」按钮；
    - **重构筛选栏为单行横向胶囊**: 移除移动端多余的「快速找」独立文本段落，将「🎛️ 更多筛选」图标与功能标签整合为一条 `h-9` 紧凑的横向滚动胶囊条（`overflow-x-auto scrollbar-none`），支持顺滑横滑且零高度堆叠；
    - **解决末尾点挂起 Bug 与去重卡片**: 修复 `#atlas-results` 标题由于计数为空字符串时显示悬挂点 `全部结果 · ` 的文本 Bug；在移动端将内部重复占据 110px 高度的「拖动切换图鉴组」绿色滑块卡片隐藏（`hidden xl:block`），完整保留列表底部的分页滑块；
    - **内容直出首屏即见**: 使得 `#atlas-grid` 在移动端（390×844 视口未滚动状态）自 `y = 142px` 展开，首屏不仅完整露出「阿卡西短鲷」、「埃及神仙」等第一排物种大卡片及加混养/看详情操作，而且能直观露出第二排物种卡片，彻底消除了功能重复与首屏无内容的痛点；
    - **默认视图模式收敛**: 将 `/encyclopedia` 纯净路由默认收敛为传统浏览（`browse`）主页面，与底部导航栏「图鉴」语义高度统一，同时支持 `?mode=scene` 和 `?mode=compatibility` 无缝切换。
  - **混养诊断手机端 (`CompatibilityRiskCalculator.tsx`)**:
    - 清理待测物种选择卡中的系统 Emoji（`🌟 推荐物种` -> `推荐物种`、`🏠 我的鱼缸` -> `我的鱼缸`、`❤️ 种草清单` -> `种草清单`），保持全站自然科学典藏风格高度统一。

- Refactored: UI Audit Batch 4 (P2 二级弹窗深度排查、空状态兜底与全流程收尾).
  - **养护百科空状态与抽屉体验 (`CareEncyclopedia.tsx`)**:
    - 将搜索无匹配指南的单薄灰色虚线框升级为带自然科学图标、明确引导说明与“查看全部 34 篇指南”显式行动按钮的温润空状态卡片，杜绝死胡同。
    - 修复养护收藏按钮在数量为 0 时仍显示空绿泡泡气标（`水族册养护 0`）带来的未读红点拟态误解，优化为仅在 `favoriteCount > 0` 时展示计数字标。
    - 智能急诊 Copilot 抽屉与二级指南详情弹窗的关闭按钮触摸热区严格提升至移动端安全标准（`min-h-[44px] min-w-[44px]`），抽屉标题图标徽章统一定调为墨绿品牌色 `bg-emerald-800`。
  - **物种图鉴传统浏览空状态 (`Encyclopedia.tsx`)**: 优化零搜索结果兜底逻辑，无论仅激活属性筛选还是仅输入搜索词，在无匹配物种时均稳定呈现“清空筛选条件 / 重置搜索”行动按钮，彻底打通返回主流程闭环。
  - **水族册与养鱼经历空状态 (`Collection.tsx` + `CollectionHistory.tsx`)**: 升级种草清单、养护收藏、当前在养档案及养鱼经历故事在无数据时的初始空状态，统一采用翡翠墨绿环形微徽章、典雅字体阶梯与明确导向主流程的行动引导，消除界面生硬感。

- Refactored: UI Audit Batch 3 (P1-b 视觉规范与暗色冲突统一收敛).
  - **混养诊断 (`CompatibilityRiskCalculator.tsx`)**: 彻底消除裸露系统 Emoji（`🏰`、`⚡`、`🌡️`、`📏`、`⚔️`），全部替换为契合全站设计语言的 Lucide 矢量图标（`ShieldCheck`、`Zap`、`Thermometer`、`Ruler`、`Swords`）；优化待选状态三个验算指标卡为墨绿色轻量图标徽章，消除粗糙感。
  - **养护百科指南库 (`CareEncyclopedia.tsx`)**: 
    - 修复分类筛选按钮在移动端因 `flex-wrap` 导致断行折叠成两排的排版问题，改为 `overflow-x-auto` 单行横滑药丸胶囊；激活态收敛为统一的墨绿色体系 `bg-emerald-800 text-white shadow-xs`，未选中态补齐清晰的胶囊轮廓与浅灰底色（`bg-slate-100`），杜绝文字无边框裸奔。
    - 修复无封面或暂未审核封面的养护指南（如 `care_02` 水草隔离检查）在卡片中错误回退至巨大绿色问号 `?`（HelpCircle）的拟破损 Bug：重构 `categoryIconMap` 支持 `CareCategoryId` 枚举映射，并将缺省封面提升为高质感莫兰迪植物学典藏卡，配以对应的墨绿矢量图标与分类徽章，彻底杜绝“破损感”。
  - **水族私家掌中书 (`CollectionHub.tsx`)**: 清理 `CAT. 001 // SPECIMENS`、`4 SPECIMENS` 等未翻译的英文装饰词汇，替换为纯正的中式博物典藏标引体系（`馆藏 001 · 鱼类`、`4 种生息标本`）；将卡片与弹窗中过小的 `text-[8.5px]` 字体严格统一提升至 `text-[10px]` 安全字阶。
  - **物种详情典藏弹窗 (`SpeciesDetailDialog.tsx`)**: 清理顶部 `HERBARIUM // FOLIO 0017` 英文装帧杂音，收敛为自然优雅的 `水族物种档案 · 馆藏 0017`；主操作 CTA 按钮从冲突的纯黑底色 `bg-[#141512]` 统一定调为墨绿品牌色 `bg-emerald-800 hover:bg-emerald-900`。
  - **我的鱼缸 HUD (`Aquarium.tsx`)**: 顶部眉标由 `MY AQUARIUM · M月d日` 统一收敛为中文标引 `我的鱼缸 · M月d日`。

- Refactored: UI Audit Batch 2 (P1-a 手机端页头与顶栏规范瘦身统一).
  - **全站 StandardSubpageHeader 规范收敛 (`StandardSubpageHeader.tsx` + `src/index.css`)**: 统一手机端大标题字阶为 `text-[20px] sm:text-[32px] md:text-[38px]`，外框 header 上下内边距收缩至 `4px`，消除桌面遗留的 `50-65px` 冗余间距；为 `.interactive-tank-copy p` 设置最大两行截断与 `display: none` 保护机制，彻底消除长副标题吃掉手机首屏半壁江山的问题。
  - **养护百科手机端 (`CareEncyclopedia.tsx`)**: 眉标精炼为单词 `科学养护`，主标题收拢为单行 `实证养护指南`，隐藏长达 80 字的长文副标题，功能胶囊自适应为 `症状搜索` 与 `养护收藏`；分段器上提至首屏 `y ≈ 110px`，透视水族箱与下方 `向 Aqua AI 提问该部位` 诊断卡 100% 停驻在第一屏视口内。
  - **水族私家掌中书 (`CollectionHub.tsx`)**: 手机端眉标优化为 `水族私家掌中书`，主标题精炼为 `典藏水族印记`，操作按钮自适应为 `探索物种` 与 `心愿清单`，隐藏移动端冗余长描述；桌面端去除末尾句号避免 `灵。` 孤字折行；生息标本台直接自首屏 `y ≈ 125px` 展开。
  - **鱼缸主页 (`Aquarium.tsx`)**: 修复 CSS 中 `interactive-tank-external-header` 误用 `display: flex !important` 导致手机端同时出现移动顶栏与管理标题的双层冗余 Bug，在移动端严格应用 `.hidden` 隐藏桌面 Header；鱼缸主景与日常 Dock 自 `y ≈ 115px` 纯净沉浸铺展。
  - **混养诊断 (`Compatibility.tsx`)**: 紧凑化副标题，移动端隐藏冗余说明文字并收敛间距（`mt-2 sm:mt-5`），对撞测试沙盒直接自首屏展开。

- Fixed: UI Audit Batch 1 (P0 破损与首屏阻断修复全面闭环).
  - **混养诊断手机端 (`CompatibilityRiskCalculator.tsx` + `Compatibility.tsx`)**: 去除令人困惑的叠罗汉双分段控制器，移动端默认直开展开选鱼台，选满 ≥2 种物种时在屏幕底部悬浮实时状态与“查看诊断结论”浮条；诊断面板顶部提供“返回修改选鱼”快捷键；修复头部工具按钮文字断行（`返 / 回`、`传统浏览图 / 鉴`），增加 `white-space: nowrap` 与 `shrink-0`，首屏高度精准收拢至 844px。
  - **图鉴传统浏览手机端 (`Encyclopedia.tsx`)**: 修复物种卡片底部操作按钮撑破药丸胶囊的断行 Bug，在移动端自适应采用精炼文案（`品类` / `详情` 与 `+ 混养` / `已加入`）；修复 `variant="card"` 导致桌面和手机顶部残留裁切薄荷绿卡片问题，统一为 `variant="external"`；修复手机端点击直达图鉴时搜索栏被吸顶导航遮挡半截的问题（增加安全 `scroll-mt-[76px]` 及导航固定栏动态高度补偿）。
  - **我的鱼缸 (`Aquarium.tsx` + `src/index.css`)**: 解决 HUD 标题 `今天先完成一次观察` 压在 3D 鱼缸顶部黑色金属边框导致的暗色字撞色不可读问题，为其加上微晶毛玻璃底衬 (`bg-white/75 backdrop-blur-md`)；删除鱼缸内部与顶部分段器重复的 `今日待办 →` 胶囊；修复移动端 3D 鱼缸高度过大将底部 8 项高频日常操作 Dock 挤出首屏的 Bug，将鱼缸高度收敛为 `clamp(390px, 55dvh, 490px)`，同时在移动端隐藏 Header 重复的次要新建与历史入口，使移动端首页高度精准收拢至 844px（首屏 100% 完整展示 Dock）。
  - **养护百科手机端 (`CareTankGuideMap.tsx` + `CareEncyclopedia.tsx`)**: 修复 3/4 透视鱼缸左侧 `★ 水体白浊 / 硝化失衡` 图钉左边缘在移动端被外层卡片裁切的问题（微调图钉左边距至安全水体区 + 缩放自适应 `0.72`）；为页面增加 `pb-24` 底部安全避让区，确保“向 Aqua AI 提问该部位”不被系统底部导航栏遮挡。
  - **我的水族册 (`CollectionHub.tsx`)**: 修复典藏生息标本台因为空状态模糊名字匹配导致 `极火虾` 重复出现两次（CAT. 001 与 CAT. 004）的数据逻辑缺陷，更换为 4 种全局唯一精选标本（极火虾、洋葱螺、六角恐龙、樱桃灯）及名字去重 Map。

- Refactored: Mobile Information Architecture Overhaul (方案 B 顶部分段双主屏解耦与首屏闭环).
  - **Care Encyclopedia (`CareEncyclopedia.tsx`)**: Resolved mobile layout collapse where the 3/4 isometric tank and 34 long guide catalog were previously stacked in a single vertical scroll. Introduced top Segmented Control (`鱼缸透视排查` vs `养护指南库(34)`), giving each core function a dedicated, 100% full-viewport home. Simulator mode enables zero-scroll part diagnostics; Catalog mode brings category filters and guide stream right into the first screen.
  - **Species Compatibility Lab (`CompatibilityRiskCalculator.tsx`)**: Decoupled the 380px species selection tray and the diagnostic verdict panel on mobile screens into dedicated `混养诊断结论` and `选择待测物种` tabs, allowing instant conflict verdict reading upon page load without scrolling past candidates. Added direct quick-swap actions between selection and diagnosis.
  - **Living Aquarium (`Aquarium.tsx`)**: Resolved 3D tank obstruction on mobile caused by floating daily task cards. Introduced `鱼缸全景` and `今日待办与巡检` segmented modes; in Tank mode, the 3D aquarium enjoys 100% unobstructed full-screen viewing with a lightweight task badge, while Daily Tasks mode provides an unconstrained checklist view for morning checks and discoveries.
  - **Visual Cleanliness (`SpeciesSceneAtlas.tsx`)**: Completely removed the hardcoded floating pill prompt (`选择一个正在游动的生物`) from the center of the 2D interactive pond, eliminating swimming fish obstruction while preserving top header clarity.


- Fixed: Resolved specimen image left-alignment bug in the Naturalist Folio drawer.
  - Corrected `ResilientImage.tsx` layout by applying `flex items-center justify-center` to the image wrapper `span` and `mx-auto block` to the inner `img`, ensuring the biological specimen is strictly centered horizontally within its art stage.
- Refactored: Overhauled the secondary Species Monograph / Detail Dialog (`SpeciesDetailDialog.tsx`) to match the Naturalist Folio (自然科学·画报典藏版) editorial aesthetic.
  - Replaced generic modern white-and-gray modal styling with authentic naturalist monograph bookplate materials: aged botanical paper tone (`bg-[#FAF9F5]`), crisp hairline black rulers, classic serif typography, catalog plate indexing, and strict visual centering.
  - Redesigned phenotype variant selector with unified bookplate border cards, segmented monograph sections (`SECTION 01 // 生态理化`, `SECTION 02 // 习性手记`, `SECTION 03 // 混养图谱`), and vintage scientific ledger grids for temperature, pH, water layers, and coexistence matrices.

- Refactored: Aligned the page header in `Compatibility.tsx` with the clean, unboxed Naturalist/Aquarium layout standard.
  - Eliminated the bulky green gradient background container (`overflow-hidden rounded-[20px] bg-[linear-gradient(...)]`) that clashed with other workspaces.
  - Adopted `interactive-tank-external-header` layout structure: feature eyebrow with micro droplet icon (`混养诊断`), classic serif headline (`先看能不能一起养`), and metadata context subtitle (`我的鱼缸 · 输入心仪物种，实时交叉验算水质耐受与性情水层`).
  - Standardized tool action pills to match `interactive-tank-tool` styling (capsule pill button with subtle shadow and border, identical to the Aquarium workspace).

- Refactored: Overhauled the layout, interaction logic, and conflict diagnostics in `CompatibilityRiskCalculator.tsx`.
  - Streamlined Left Selection Deck: Removed obsolete and misleading physical water baseline tables; consolidated testing inputs into an always-accessible search bar, live candidate trays (with specimen avatars, count controls, and remove actions), and a tabbed candidate shelf supporting 1-click import from "Recommended Species", "My Aquarium", and "Wishlist".
  - Redesigned Right Diagnostic Center: Replaced the cramped 280px split column with a full-width, breathing verdict dashboard featuring clear status badges (Compatible / Conditional / Incompatible) and an authoritative single-line synthesis.
  - Eliminated All Text Truncation: Restructured conflict anatomy into spacious, full-text cards ("💥 Core Trigger", "🧬 Victim Mechanism", "⚠️ Severity & Prognosis") completely free of ellipsis truncation.
  - Structured Actionable Prescriptions: Laid out clear, step-by-step scape-blocking and habitat solutions along with unified bottom action bars for both wishlist saving and tank addition.

- Added: Compact high-density grid and responsive thumbnail scaling for the left species catalog when the 50/50 drawer is open.
  - Eliminated the rigid `min-height: 380px` constraint on left catalog cards; scaled specimen thumbnail height to 88px-108px and compressed padding/metadata so cards take only ~220px height, enabling a clean 2x2 grid layout (and up to 3-4 columns on wider screens) displaying 4 to 8 species per screen.
  - Fixed scroll capture in `Encyclopedia.tsx` by attaching passive capture listeners to both window and local workspace scrollers (`.encyclopedia-workspace[data-drawer-open="true"]`).
  - Implemented an unhidden sticky floating capsule toolbar: as the user scrolls down, the top navigation/search bar automatically pulls up into a compact frosted-glass island (`data-scrolled="true"`) that remains pinned to the top with immediate access to search, pagination `< 1/11 >`, and filtering.

- Fixed: Resolved mobile layout collisions, content overlapping, and truncated bottom navigation dock across phone screens.
  - Aligned mobile `BottomNavigation` dock strictly inside the 430px centered mobile viewport with responsive truncation (`truncate text-[10.5px] min-[370px]:text-[11px]`) to eliminate text clipping (e.g. `提醒事...` or `水族...`).
  - Transformed bulky `OnboardingTaskCard` into a responsive progressive disclosure drawer that defaults to a sleek single-line capsule on mobile, freeing up over 140px of vertical space.
  - Eliminated UI collisions between the floating discovery widget and the water-surface status heading (`今天先完成一次观察`) in `Aquarium.tsx`; discovery items default to collapsed pills on mobile with touch-safe drag locks.
  - Adjusted mobile container heights in `src/index.css` (`min-height: clamp(440px, 62dvh, 620px) !important;`) to ensure full visual depth for 3D aquarium scenes.
  - Compacted the editorial subpage header in `Compatibility.tsx` on mobile to prevent excessive scrolling before reaching the sandboxed testing inputs.
  - Converted the desktop-centric centered modal in `CollectionHub.tsx` into a native bottom sheet with an ergonomic pull handle and safe-area padding.

- Fixed: Eliminated obsolete legacy `.atlas-sticky-toolbar::before` pseudo-element mask (`inset: -96px`) in `src/index.css` that was painting over and cutting the `StandardSubpageHeader` in half on web viewports.
- Fixed: Resolved layout collapse and duplicated navigation buttons in `src/pages/Encyclopedia.tsx` by deduplicating action buttons across the subpage header and the sticky toolbar, compacting the header when the 50/50 split drawer is open, and enabling full interactive collapse/expand for the right drawer's Environmental Radar.
- Added: Mobile-optimized Progressive Disclosure and single-screen magazine layout for the species spec drawer in `src/pages/Encyclopedia.tsx`. Converted bulky multi-row variant cards into a sleek horizontal pill swatch shelf on mobile, scaled hero specimen to avoid vertical blowup, added collapsible Environmental Radar with single-line collapsed ticker, and fixed mobile thumb-zone action bar with full viewport fitting.
- Changed: Refactored the species detail drawer (`encyclopedia-split-drawer`) in `src/pages/Encyclopedia.tsx` according to Naturalist Folio (自然科学·画报典藏版). Replaced cluttered nested box layout with clean hairline rules, serif typography, natural specimen focus, clean bookplate variant selector, and independent favorite action dock.

- Added: Care Encyclopedia handdrawn illustration asset remediation 100% complete across all 34 guides. Full batch of 81 assets (79 procedural action steps + 2 essential covers) generated via SiliconFlow `Tongyi-MAI/Z-Image-Turbo` with zero quota exhaustion issues.
- Formatted: Standardized 100% of candidate illustrations via automated PIL pipeline to strict target specifications: Step 1 (412x561), Step 2 (413x561), Step 3 (420x561), and Covers (412x561), with 2px hairline border, 12px registration marks, and centered PingFang medium Chinese captions.
- Verified: `evaluation/product/care-antigravity-candidate-qa.v1.json` updated with `passedCount: 81`, `holdCount: 0`, and 0 missing candidate files on disk.


- Added: Compatibility V4 AI shadow reasoner and authenticated aquarium shadow endpoint. AI receives only deterministic rules, exact reviewed Profile/Species Knowledge facts, tank context and allow-listed evidence; it returns structured reasons/adjustments/uncertainties with provenance.
- Safety: deterministic compatibility remains final. Hard-block weakening, caution→compatible upgrades, insufficient-data overrides, invented rule/evidence authority, invalid provider schema and provider timeout/failure are rejected or skipped without breaking the deterministic result.
- Added: `40-DOCS/COMPATIBILITY_V4_AI_SHADOW.md` and adversarial `test:compatibility-v4-ai-shadow`; no Compatibility DB authority, Production data, UI or Vision scope changed.
- Added: reproducible Compatibility V4 3-species shadow eval artifacts for compatible, caution, blocked and insufficient-data states. Current regression baseline is 4 cases / 2 accepted AI / 1 rejected / 1 skipped / 0 deterministic final-decision mutations.
- Added: controlled Compatibility V4 live-provider canary (`canary:compatibility-v4-live`) with per-case latency/provider metadata, secret-free ignored artifact output, guarded readiness classification and a non-network release-gate contract. Current WebCodex observation is `blocked_not_configured` because no supported provider key is present; deterministic decisions remain unchanged.
- Added: secret-free Compatibility AI provider readiness preflight and authenticated `/api/v1/aquariums/compatibility-ai-readiness`; unconfigured default providers now fail closed before invocation (`providerCalls=0`) while exposing only configured/host/model/timeout diagnostics.
- Changed: generic provider HTTP errors now distinguish `quota_exhausted`, `access_denied`, `rate_limited` and transport `network`; Compatibility live canary surfaces corresponding blocked outcomes while legacy Vision/diagnosis response contracts continue mapping those new operational reasons to `network`.
- Verified: existing Bailian key authenticates against DashScope `/models` and is configured locally for Aqua `qwen-plus`, but real text generation is blocked by account `AllocationQuota.FreeTierOnly`; real canary outcome is `blocked_provider_quota` with zero final-decision mutations. No secret or Vercel deployment env was committed.
- Changed: Aqua Compatibility local provider is reconfigured to the existing Bailian Beijing workspace endpoint + `deepseek-v4.1-flash`. Because DeepSeek V4 defaults to thinking and previously exhausted the output budget before final content, Compatibility now adds `enable_thinking=false` only for DeepSeek V4 requests; strict schema/grounding guards are unchanged.
- Verified: real Bailian V4 canary is now `pass_guarded` with 3 reviewed cases accepted, 1 insufficient case skipped, 0 unavailable/rejected and 0 deterministic final-decision mutations. Qwen quota status no longer blocks local V4 evaluation; remote Vercel env is still untouched.

- Added: Compatibility wave16 closes the final 12 promotion candidates: `sp_0052 Corydoras hastatus` becomes the 101st reviewed Profile from exact FishBase freshwater/temperature/pH/adult-size/small-shoal authority, `sp_0112`/`sp_0115` remain exact-species social evidence ceilings, and 9 coral/sponge/turtle objects become non-fish domain holds.
- Added: repository-only migration `20261013153000_compatibility_unified_wave16_authority.sql` guards exact 100 Profiles / 176 evidence → 101 / 177 with one new source, one Profile and one source link; Production is untouched.
- Changed: rollout generations are exact 63 → 85 → 95 → 99 → 100 → 101, `sp_0052` runtime Species Knowledge is explicitly promoted, and regenerated `next_wave_species_queue` is now empty; remaining gaps are enrichment or terminal holds rather than unprocessed promotion candidates.

- Added: Compatibility wave15 closes the generated 25-object queue as one batch: 1 bare-`var.` goldfish identity terminal hold and 24 non-fish domain holds across shrimp/snails, coral/corallimorph taxa and one marine tube worm; no unsupported fish Profile was introduced.
- Changed: `next_wave_species_queue` now excludes species that already have a direct or effective reviewed Compatibility Profile while retaining their remaining field gaps in research reporting; regenerated wave16 contains 12 profile-less promotion candidates and static DB authority remains 100 Profiles / 176 evidence with no migration.

- Added: Compatibility wave14 closes the generated 25-object queue as one batch: 8 identity terminal holds, 13 exact ornamental-variant social evidence ceilings, and 4 reviewed shrimp `crustacean_or_mollusk` domain holds; no unsupported Profile or base-species inheritance was introduced.
- Changed: non-fish domain routing now explicitly takes precedence for the four reviewed shrimp objects while bare `var.` names and `Ancistrus sp.` parents stay identity-held; regenerated coverage advances to wave15 and static DB authority stays 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave13 closes the generated 25-object queue as one batch: 7 identity terminal holds, 17 exact ornamental-variant social evidence ceilings, and 1 `Palythoa sp.` coral/anemone domain hold; no unsupported Profile or base-species inheritance was introduced.
- Changed: reviewed life type now explicitly closes the mislabeled `Palythoa sp.` object outside fish-profile semantics, while Betta/Glo Danio/fancy-goldfish and other named variants remain fail-closed without object-level Compatibility bridges; regenerated coverage advances to wave14 and static DB authority stays 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave12 closes another generated 25-object ornamental-fish queue as one batch: 15 identity terminal holds and 10 variant social evidence ceilings; no unsupported Profile or base-species inheritance was introduced.
- Changed: Variant closure continues to distinguish incomplete scientific names, unresolved parent taxa and exact commercial-lineage gaps from object-reviewed-but-socially-unknown records; regenerated coverage advances to wave13 while static DB authority stays 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave11 closes the generated 25-object ornamental-fish queue as one batch: 12 identity terminal holds and 13 variant social evidence ceilings; no unsupported Profile or mother/base-species inheritance was introduced.
- Changed: Variant closure now distinguishes incomplete scientific names, unresolved genus-level parents and exact commercial-lineage identity gaps from objects whose identity is reviewed but social Compatibility authority remains unknown; regenerated coverage advances to wave12 while static DB authority stays 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave10 closes the generated 25-object queue as one batch: 24 non-fish objects are explicit domain holds and Ranchu remains a variant social evidence ceiling; no unsupported Profile or base-species inheritance was introduced.
- Changed: Compatibility domain taxonomy now includes `marine_invertebrate` for tube worms/sea stars and `reptile` for turtles, preventing catalog labels from routing those objects into fish social semantics; regenerated coverage advances to wave11 while static DB authority remains 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave09 closes the generated 25-object queue as one batch: 9 exact fish species remain explicit social evidence ceilings and 16 coral/anemone/shrimp/snail/crab objects are classified as cross-taxa domain holds outside the fish-profile runtime; no unsupported Profile was introduced.
- Changed: Domain closure now explicitly catches catalog objects mislabeled as fish (including marine shrimp/crab and Tubastraea) without allowing catalog category to override reviewed life type; regenerated coverage advances to wave10 while static DB authority remains 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave08 closes the generated 25-object queue as one batch: 7 identity/category terminal holds, 17 exact-species evidence ceilings backed by prior reviewed-unknown professional reviews, and 1 sea-anemone domain hold; no unsupported Profile or base-species inheritance was introduced.
- Changed: `species_social_not_established` is now represented as an explicit evidence-ceiling resolution mode, wave08 hold contracts are included in the backend release gate, and regenerated coverage advances to a fresh 25-object wave09 queue while static DB authority remains 100 Profiles / 176 evidence with no new migration.

- Added: Compatibility wave07 processes the exact generated 25-object queue as one source-controlled batch and records 25 explicit identity/category `terminal_unknown_hold` outcomes; no base-species husbandry or social authority is promoted without a direct reviewed variant bridge.
- Changed: Regenerated completion, backlog, and Compatibility coverage artifacts normally; static candidate authority remains 100 Profiles / 21 Pair Rules / 1 Stage Risk / 176 evidence and a new 25-object next-wave queue remains available. No DB migration was added.

- Added: Compatibility wave05 audits 25 catalog objects as one batch, promotes 4 evidence-backed fish Profiles and places 21 ambiguous commercial/variant/category objects behind explicit identity boundaries. The stacked repository-only migration requires exact 95 Profiles / 171 sources and targets exact 99 / 175 with 9 profile-source links; prior 63→85 and 85→95 guards remain unchanged.
- Fixed: removed weak retail, forum, hobby-blog and duplicated citation rows from the wave05 candidate; exact rollout generations and a genuinely unreviewed Balloon Ram morph remain fail-closed.

- Fixed: multi-species Compatibility decisions now merge a canonical whole-tank evaluation with pairwise results, surface cumulative tank-only constraints such as bioload in both user-facing and structured reason outputs, keep aggregate `status` aligned with `metadata.domainStatus`, and avoid duplicate soft-capacity disclaimers; beginner actions now use deterministic multi-risk priority (observed reality → predation/fin damage → territory → group structure → pH → space → bioload) so the first reason and next action target the most important intervention instead of array order. Regression coverage proves that reducing the combined stocking plan removes the load warning and improves the verdict.

- Added: unified browser API origin resolution with explicit `VITE_API_BASE_URL` override, Vercel fallback for the known custom production host, same-origin defaults, normalized paths, and local-admin same-origin isolation; added a Node contract test.

- Fixed: 固化 reviewed Species Knowledge 的 exact direct → reviewed base → legacy 优先级与 matrix-only `reviewed_unknown` fail-closed 边界；补齐 Vision 默认模型、GLM 旧环境变量兼容、multimodal payload 与 429/5xx/timeout fallback 的无真实 credential contract tests。
- Changed: Runtime Closure contracts now follow the accepted current Aquarium and Identification UI semantics without visual refactoring; browser smoke coverage confirms planning-versus-real-stocking separation, identification-to-triage separation, and safe no-secret fallback.
- Added: Knowledge Completion Phase 2 Batch 49 direct reviewed-unknown environment record for the final remaining gap object, with an existing professional source registration, matrix/backlog integration, and a regression contract; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 48 direct reviewed-unknown environment records for nine remaining gap objects, with existing FishBase source registrations, matrix/backlog integration, and a regression contract; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 47 direct reviewed-unknown records for eight remaining gap fish objects, with FishBase source registrations, matrix/backlog integration, a regression contract, and preservation of existing Species Detail runtime profiles; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 41 direct reviewed-unknown records for ten backlog fish and ornamental variants, with FishBase source registrations, matrix/backlog integration, a regression contract, and preservation of existing Species Detail/Compatibility runtime boundaries; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 42 direct reviewed-unknown records for five Betta ornamental variants and six aquarium-plant objects, with FishBase/Tropica source registrations, matrix/backlog integration, and a regression contract; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 43 direct reviewed-unknown records for fifteen aquarium-plant objects, with Tropica source registrations, matrix/backlog integration, and a regression contract; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 44 direct reviewed-unknown records for fifteen aquarium-plant objects and variants, with Tropica source registrations, matrix/backlog integration, and a regression contract; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 45 direct reviewed-unknown records for fifteen aquarium-plant objects and variants, with Tropica source registrations, matrix/backlog integration, and a regression contract; backlog generation now retains reviewed-unknown candidates when fewer than 40 unresolved gap rows remain.
- Added: Knowledge Completion Phase 2 Batch 46 direct reviewed-unknown records for thirteen aquarium-plant objects and variants, with Tropica source registrations, matrix/backlog integration, and a regression contract; no launch pair or Compatibility authority changed.
- Added: Knowledge Completion Phase 2 Batch 40 direct reviewed-unknown records for ten regenerated-backlog duplicate, fish, shrimp, and snail objects, with professional source registrations, matrix/backlog integration, and a regression contract; preserved existing Species Detail/Compatibility runtime boundaries and changed no Compatibility authority or launch pair.
- Added: Knowledge Completion Phase 2 Batch 39 direct reviewed-unknown records for ten regenerated-backlog shrimp variant objects, with professional source registrations, matrix/backlog integration, and a regression contract; preserved existing Species Detail/Compatibility runtime boundaries and changed no Compatibility authority or launch pair.
- Added: Knowledge Completion Phase 2 Batch 38 direct reviewed-unknown records for ten regenerated-backlog fish, shrimp, and ornamental-variant objects, with professional source registrations, matrix/backlog integration, and a regression contract; preserved existing Species Detail/Compatibility runtime boundaries and changed no Compatibility authority or launch pair.
- Added: Knowledge Completion Phase 2 Batch 37 direct reviewed-unknown records for ten regenerated-backlog fish, invertebrate, and ornamental-variant objects, with professional source registrations, matrix/backlog integration, and a regression contract; preserved existing Species Detail/Compatibility runtime boundaries and changed no Compatibility authority or launch pair.
- Added: Knowledge Completion Phase 2 Batch 36 direct reviewed-unknown records for ten regenerated-backlog turtle and tetra objects, with NCBI/CITES/Taylor & Francis/FishBase source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 35 direct reviewed-unknown records for ten regenerated-backlog objects, with WoRMS/FishBase source registrations, matrix/backlog integration, and a regression contract; preserved the existing Tiger Barb Species Detail runtime profile and changed no Compatibility authority or launch pair.
- Added: Knowledge Completion Phase 2 Batch 34 direct reviewed-unknown records for ten regenerated-backlog objects, with WoRMS/FishBase source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 33 direct reviewed-unknown records for ten regenerated-backlog objects, with WoRMS/FishBase source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 32 direct reviewed-unknown records for ten regenerated-backlog objects, with FishBase/WoRMS source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 31 direct reviewed-unknown records for ten latest-backlog objects, with FishBase/WoRMS source registrations, matrix/backlog integration, and a regression contract; preserved existing Species Detail runtime profiles and changed no Compatibility authority or launch pair.
- Added: Knowledge Completion Phase 2 Batch 07 and Batch 08 direct reviewed-unknown records for twenty backlog objects, with source registrations, matrix/backlog integration, and regression contracts; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 09 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 10 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 11 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 12 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 13 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 14 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 15 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Fixed: Preserved the existing runtime Neritina natalensis authority for the `sp_0428` duplicate launch-catalog object while keeping its Batch 15 completion record matrix-only; frozen Compatibility output remains unchanged.
- Added: Knowledge Completion Phase 2 Batch 16 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Fixed: Preserved existing runtime Neocaridina davidi Red authority for `sp_0001` while keeping its Batch 16 completion record matrix-only; frozen Compatibility output remains unchanged.
- Added: Knowledge Completion Phase 2 Batch 17 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 18 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 19 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 20 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 21 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 22 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 23 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 24 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 25 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 26 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 27 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 28 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 29 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 30 direct reviewed-unknown records for ten backlog objects, with source registrations, matrix/backlog integration, and a regression contract; no Compatibility authority or launch pair was changed.
- Fixed: Preserved runtime base-species behavior for the existing Crystal Shrimp completion record while keeping its commercial variant completion matrix entry direct and fail-closed.
- Added: Knowledge Completion Phase 2 Batch 03 direct records for ten backlog objects, with FishBase-supported facts for `sp_0052`, `sp_0112`, and `sp_0115`, and strict reviewed-unknown boundaries for seven commercial variants. Added a regression contract; no Compatibility authority or launch pair was changed.
- Changed: Completion matrix generation now includes Batch 03 direct feeding/care authority and direct Knowledge IDs while preserving fail-closed Compatibility inheritance boundaries.
- Added: Knowledge Completion Phase 2 Batch 04 direct reviewed-unknown records for ten commercial variants; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 05 direct reviewed-unknown records for ten backlog objects; no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 06 direct reviewed-unknown records for ten backlog objects; existing reviewed authority was protected from overwrite and no Compatibility authority or launch pair was changed.
- Added: Knowledge Completion Phase 2 Batch 06 direct reviewed-unknown records for ten backlog objects; no Compatibility authority or launch pair was changed.

- Added: Knowledge Completion Phase 2 Batch 02 direct records for ten high-priority catalog objects, with source-linked `reviewed_unknown` feeding/environment/space/social/care states and strict commercial-variant boundaries. Added a batch regression and kept these records out of runtime Compatibility authority unless separately reviewed.
- Changed: Completion matrix generation now reads Batch 02 direct feeding/care authority and records that the backlog is an unresolved-work queue; frozen launch Compatibility remains 435 unordered pairs with 0 insufficient.

- Fixed: 对齐动作基础浏览器门禁与当前产品契约：物种风险在详情内展开，兼容性从显式入口进入独立页面；空缸可规划加入当前鱼缸；温度冲突按当前 Domain 展示为 `not_recommended`；互动图鉴筛选测试显式使用 `mode=browse`。授权环境下动作、路由、详情、Compatibility、lint、API 类型与 production build 均通过。
- Fixed: 为谨慎/风险状态保留明确的“混养计算”次级入口，Golden Path 不再查找已废弃的内嵌兼容抽屉；风险仍原位展开，独立计算页面负责后续数量与记录流程。

- Added: 从最新 `main@64fa58a1` 建立 `codex/ui-action-contract-v1`，将物种“查看当前鱼缸风险”与独立混养计算路由分离；旧 `/encyclopedia?mode=compatibility` 保留安全重定向，未验收视觉分支不进入本次基础PR。
- Verified: 路由、动作契约、引导路径、任务入口、Compatibility回归、API类型、lint、production build及Chromium重定向验证通过；历史70提交UI分支继续冻结。

- Verified: data short-branch governance now tracks the branch's own remote ref during readiness collection; an unpublished short branch is reported as `UNVERIFIED` instead of incorrectly comparing against the merged source-convergence branch. Local Supabase reset, pgTAP 19/19, schema lint, Catalog, compatibility, typecheck and build were re-run at `4969b581`.
- Fixed: readiness collection now preserves the underlying timeout/network error message, so Preview failures caused by DNS or service limits are classified as `UNVERIFIED` instead of an opaque implementation failure.

- Fixed: project status now accepts `codex/*` short task branches only when they contain the latest `main` ancestor, and reports the branch role and ancestry evidence. Updated Project Truth to reflect merged PR #142 and aligned the documented Catalog water type contract with the code and pending migration (`brackish` included).
- Fixed: updated the tank evidence regression fixture to use explicit water types, preserving the no-text-inference contract while restoring the freshwater/marine hard-constraint test.

- Added: four GBIF Backbone Taxonomy identity sources for batch-02 (Hemigrammus rhodostomus, Corydoras aeneus, Pterophyllum scalare and Symphysodon aequifasciatus). These citations are identity-only; husbandry and compatibility fields remain gated by their own verified sources. Runtime evidence counts now 24 sources / 59 approved fields at `065f75e2`.
- Changed: verified two direct FishBase pages for Paracheirodon innesi and Paracheirodon axelrodi; only explicit water, temperature, pH and adult-size facts are eligible. Runtime evidence is now 26 sources / 73 approved fields; behavior and stocking claims remain gated.

- Changed: catalog field reviews now distinguish supported facts from reviewed-but-unknown fields.
- Added: parallel launch-cohort review batches and aggregate validation for 30 species / 300 fields.
- Changed: runtime Catalog overlays now require a separately verified source-content allowlist.
- Changed: verified additional batch-02 FishBase facts (taxonomy aliases, environment, size and narrow husbandry fields) and batch-03 species facts; runtime evidence is now 30 verified sources / 94 approved fields. Conflicting taxonomies remain unknown.
- Changed: verified explicit FishBase environment and adult-size facts for Astronotus ocellatus and the Amatitlania nigrofasciata base species; runtime evidence is now 32 verified sources / 100 approved fields. Cultivar identity and unsupported behavior remain unknown.
- Fixed: narrowed the Amatitlania nigrofasciata evidence overlay to adult size only; the commercial mini-parrot cultivar no longer inherits an unreviewed freshwater claim. Runtime evidence is now 32 verified sources / 99 approved fields.

- Added draft FishBase source candidates for the first 10 launch-cohort species. Candidates are attached to research drafts only; no field is promoted until a reviewer verifies the source, value, citation and conflicts.
- Added a regression assertion that the first-batch source candidate IDs exactly match the first-batch cohort IDs.

- Pushed candidate `codex/main-core-foundation-v1` to GitHub at `186751e7` after local readiness and project-truth checks passed. PR #142 remains Draft; API read-back is pending a successful GitHub DNS check.

- Read back the synchronized candidate and PR #142 at `c63cb2dd`: PR is `OPEN/Draft/CLEAN/MERGEABLE`, required source checks are successful, and main convergence readiness is PASS. UI acceptance, production migration, Catalog publication and main merge remain separately gated.

- Revalidated the Vercel-only production freeze at candidate `5ed6ad67`: Vercel remains `ACTIVE_FROZEN` on `release/production`, Cloudflare is `INACTIVE_LEGACY`, and readiness evidence is SHA-bound. Candidate push, main merge, production migration, Catalog publication and UI acceptance remain separately gated.

- Created the remote `release/production` pointer at the verified production anchor `ed0cf380`; provider branch binding remains pending because Vercel/Cloudflare settings require authenticated platform access, and production freeze is still unverified.

- Updated Vercel Production Branch to `release/production` and read back the setting plus unchanged production SHA `ed0cf380`; Cloudflare remains unverified because its dashboard requires login and no local API token is available. Production freeze remains blocked until Cloudflare is read back.

- Rechecked the existing Cloudflare dashboard tab; it currently fails with `ERR_CONNECTION_CLOSED`. This remains a read-back blocker; no Cloudflare setting or production traffic was changed.

- User-provided screenshot confirms an authenticated Cloudflare Account home with Worker `ice-glide`, but the browser session available for automation still shows the login page. Cloudflare project/branch read-back remains `UNVERIFIED`; no setting or production traffic was changed.

- By user decision, Cloudflare is now recorded as `INACTIVE_LEGACY` for AquaGuide. Vercel remains the only active production provider; historical Cloudflare resources are retained and untouched.

- Implemented the Vercel-only provider state in `77ea8572`: readiness now treats Vercel as `ACTIVE_FROZEN`, Cloudflare as `INACTIVE_LEGACY`, and computes `productionDeploymentFrozen=true` from active providers only. The readiness evidence contract passes for the new SHA.

- Re-collected readiness after the evidence-only update at `a0bdb3aa`; the report is SHA-bound and `test:readiness` passes. Network/DNS, sandbox IPC and telemetry-write limits keep external gates explicitly `FAIL/BLOCKED/UNVERIFIED` rather than reusing stale results.

- Updated current progress and handoff evidence to candidate SHA `fb6db2a2`; recorded remote/PR/Preview parity and the remaining production-freeze, Supabase-production, and user-acceptance gates.

- Added a local-only readiness evidence center: `npm run readiness:collect` generates SHA-bound JSON/Markdown gate evidence, `npm run readiness:serve` serves a read-only dashboard at `127.0.0.1:4320`, and `npm run test:readiness` validates its schema and explicit blocked/unverified states. This keeps backend progress inspectable while the 4319 UI remains unaccepted; no product API, database, Supabase or production setting changed.

- Formalized the 4319 preview entry: it now seeds an isolated demo aquarium, bypasses onboarding only for preview sessions, forces the local repository, and routes into the real Aquarium/Encyclopedia/Care/Collection App Shell. Added route and no-cloud-request regression coverage without changing production APIs, data, or UI ownership.

- Added a dedicated formal-preview-entry browser gate covering all four module routes, full build metadata, local-only API isolation, page errors and failed resource requests.

- Raised Care evidence links to the 44px interaction target and aligned the core browser gate with the current “混养风险计算” heading. Local responsive/core browser checks, Catalog validation, local Supabase 26+1 replay, pgTAP, schema lint, typecheck and build pass; production settings, migration, Catalog publication and main merge remain gated.

- Removed the candidate preview's external Google Noto Serif SC import so visual checks do not depend on a network font request; the existing local/system fallback stack remains unchanged. Rebuilt 4319 and captured a candidate-only 28-image matrix for the current checkpoint across four modules and seven viewports with HTTP 200 and no runtime request failures. The frozen 4317 baseline remains unchanged and human visual acceptance is still pending.

- Prepared the fast source-convergence route: read-only recorded the Vercel production anchor at `ed0cf380`, created local deployment-only `release/production`, and separated `main` code truth from production release readiness. No provider settings, GitHub refs, Supabase schema, Catalog data or production deployment were changed.

- Added runtime production-pointer evidence to `project:status`: it now resolves the deployment-only branch SHA, compares it with the recorded production anchor, and reports whether provider freeze has actually been verified. The local pointer is synchronized; Vercel/Cloudflare settings remain unfrozen until separately read back.

- Restored the candidate's preview and formal immersive page geometry to the 4317 visual baseline: Aquarium uses the original 72dvh/720px stage, scene stages use 500/520px, core roots no longer add a second workspace inset, and the explicit Geist/PingFang fallback stack is preserved. Module-switch preview, Domain/Service logic, data, and public contracts are unchanged. Full matrix capture and human acceptance remain pending.

- Rebuilt the candidate production preview after the geometry restoration; 4319 now serves commit `a46a4c9c8118b3c34e8eb0c2aa979ae9c6a9fb4d` and exposes the matching branch/SHA/seed metadata. No remote branch or PR was updated.

- Stabilized the visual freeze capture gate by reusing one Chromium process with isolated pages, then captured the current 4317/4319 35-image matrix at seven viewports. The manifest records HTTP 200 for every capture; human acceptance and the new freeze baseline remain pending.

- Aligned the mini compatibility regression with the current Domain evidence code: unreviewed species now assert `species_evidence_unreviewed`, while reviewed single-species selection remains eligible for environment screening. No UI or data contract changed.

- Fixed the candidate preview runtime for strict visual comparison: Aquarium preview now has an explicit workspace height, the confirmed 4317 typography tokens are restored, and UI freeze capture waits for the preview marker, fonts, Canvas dimensions, and failed-request/page-error checks. Production preview verified WebGL rendering at commit `9f31c7af`; no domain, data, Supabase, or production state changed.

- Added the desktop workspace layout contract for immersive, content, and standalone pages; separated Care scene layout from browse columns, made scene heights responsive to available workspace space, and converted the interactive preview into a URL-addressable single-module showroom. This is a layout-only change; domain, data, assets, and write behavior are unchanged. Browser visual acceptance and the new UI freeze baseline remain pending.

- Fixed the local 4319 candidate preview lifecycle: the worktree dependency link now remains resolvable for Vite reload/HMR instead of being removed after startup, preventing the Tailwind plugin error overlay that appeared as garbled technical output. Verified UTF-8 content, candidate metadata, and a clean reload in the existing browser tab.

- Fixed an Aquarium empty-state React Hook order regression that caused the page to enter the error boundary after creating the first tank. The factual-flow browser gate now follows the real species-selection path and proves incomplete planning is wishlist-only, does not call livestock APIs, and leaves the tank unchanged before a separate reality-record action.

- Fixed compatibility result presentation so internal `insufficient_data` stays a safety state while users see confirmed facts or an unavailable fallback; unreviewed candidates stay out of automatic recommendations, and Aquarium planning saves only to the existing wishlist.

- Fixed Domain evidence precedence in the legacy compatibility facade and strengthened the 435-pair launch matrix to assert exact safe-status counts. Local candidate checkpoint `4d5cbb28` passes compatibility, authority, UI-freeze and project-truth gates; it is intentionally not pushed yet.

- Added a frozen, de-duplicated 30-species compatibility review cohort, per-record catalog quality artifacts, draft-only `catalog:research`/`catalog:review` commands, a 435-pair deterministic/symmetric matrix gate, individual life-stage and breeding context, observed coexistence severity, and layered stocking guidance. Domain remains the sole decision authority; UI and production Supabase were not changed.

- Added species data-quality audit and deterministic 30-species research cohort; added evidence-gated `decisionReadiness` metadata and routed formal compatibility consumers through the Compatibility Service. Extended Domain checks for temperature, pH, tank temperature, minimum volume and tank length. No UI Owner files or production data changed.

- Completed the local convergence rehearsal without waiting for Vercel: added the compatibility-authority static gate, refreshed Catalog/Supabase parity evidence and migration authorization docs, and aligned stale core browser assertions with the current viewport, compatibility, feature-preview and evidence-disclosure contracts. Domain, Service, Catalog, local 26+1 Supabase replay, pgTAP, schema lint, build, UI freeze and browser matrices pass; no UI Owner or production data changed.

- Added the compatibility-authority static gate, updated local Catalog parity to the reviewed tetra checksum, and prepared the production Catalog migration authorization package. No UI or production data changed; exact Preview remains an external Vercel gate.

- Fixed the reviewed water facts for tetra species `sp_0431` (red neon tetra) and `sp_0432` (cardinal tetra) with explicit `freshwater` values; all other unreviewed species remain `unknown` and fail closed. Added caution and missing-water regressions. The candidate/PR SHA is resolved at runtime by `npm run project:status`; the previous code head `cdd46581` has the recorded exact Preview parity, while the latest docs-only head awaits a new deployment because of Vercel rate limiting. CI status is read at runtime with `gh pr checks 142`; Catalog checksum: `545ac808b6ef5889f841fd7ab4be77bba752e222f8384e2ac1a082632492c2d3`.

- Closed the local mixed-compatibility authority gap: the shared canonical adapter now applies Domain status/policy/version and maps every current Domain rule code into legacy evidence groups; the direct legacy entry and Compatibility Service share the same adapter. Local Critic re-review passed; GitHub/Preview parity remains pending until the candidate is pushed.
- Pushed candidate `7f0d208f` so local, remote branch, and PR #142 are synchronized; the exact Preview deployment is still unverified because Vercel reports a 24-hour build-rate limit.
- Made the legacy compatibility entrypoint apply the Domain Rules decision before returning, so frozen UI callers receive the canonical status while retaining evidence-rich legacy details; added direct-entry authority regression coverage.
- Shared the Domain rule-to-evidence merge with the legacy compatibility adapter, so direct UI callers receive matching blocking, warning and missing-data evidence as well as the canonical status.
- Removed the duplicate Service-side Domain evidence map and completed shared mappings for missing candidate/tank and unknown-water rules.
- Current candidate `16b3d8d5` is synchronized locally, remotely and with PR #142; Preview parity for this latest docs-only head is `UNVERIFIED` because Vercel build quota is exhausted. Previous exact Preview parity at `55a37745` remains historical evidence.
- Recorded final GitHub/PR/Preview SHA parity for candidate `1b28bc85`; Product Golden Path validation passed. Production Catalog migration, Catalog publication and `main` merge remain pending independent authorization.

### Added

- Added the source-controlled `CatalogFieldReview` contract and field-level review gate. Research batches now emit ten explicit draft fields per species; only cited, reviewed values may be applied to the local Catalog.

- Added citation existence/review-status validation and preserved reviewed territoriality, predation, and breeding evidence in the canonical `factEvidence` snapshot overlay. Invalid citations and malformed reviewed values now block promotion.

- Added the provisional UI freeze manifest and `npm run check:ui-freeze` guard so backend/domain work cannot silently change visual-owned files.
- Added `npm run capture:ui-freeze` and fixed viewport evidence for the 4317 baseline and 4319 candidate at 390/600/1280px.
- Added the read-only Supabase parity report with migration, RLS, policy, Catalog and RPC evidence.
- Added a reproducible local Supabase CLI configuration, 26+1 migration replay gate, Catalog RLS pgTAP suite, and explicit Data API grants/revokes for the proposed Catalog tables.

### Changed

- Updated project truth and release readiness to mark the current UI as frozen provisional and Supabase parity as migration-required, without executing production changes.
- Updated the Care category browser gate to use the 4319 candidate and the current desktop detail-rail surface instead of the retired 4173/centered-dialog contract.
- Moved legacy PostgreSQL fixtures out of `supabase/tests/` so `supabase test db --local` executes only transaction-isolated pgTAP tests; local 26-migration normalized hashes now match the production read-only baseline across columns, constraints, functions, indexes, policies, grants and triggers.
- Updated `check:preview-parity` to use Vercel deployment metadata as a read-only fallback when GitHub Deployments omits the provider record, preventing false `UNVERIFIED` results.
- Added the canonical `SpeciesProfile` export and explicit-water-type Fish adapter; legacy text cannot infer freshwater or saltwater values.
- Moved legacy temperature/pH parsing into the `SpeciesProfile` adapter and added nullable/invalid-range regression coverage; Domain facts no longer read Fish text directly.
- Added a single Compatibility Service entry point for application/service consumers while preserving the frozen UI; the legacy engine is now internal to that boundary.
- Changed `reviewSpeciesAdditions` to honor `record_existing` versus `planned_addition` policies and mapped Domain-only rule codes into the returned evidence groups; added the missing `check:preview-parity` npm script without changing UI files.
- Pushed the canonical candidate and recorded exact local/remote/PR/Preview SHA parity at `781c6af9`; PR #142 remains Draft pending remaining gates.
- Isolated the unrelated Vercel `admin-content` project to its dedicated branch while keeping the repository connection; regular AquaGuide branches now skip that build.
- Changed Domain adapter pair status input to use reviewed structured pair rules only; legacy aggregate status is no longer passed back into Domain.
- Changed the Compatibility Service to normalize Domain Rules status/policy/version as the service-layer authority; legacy engine output is retained only for evidence-rich explanations while the UI freeze remains active.
- Added explicit Domain checks for candidate/tank water-type conflict and reviewed predation, territorial and solitary-housing traits; unknown catalog facts fail closed as `insufficient_data`.
- Added explicit `record_existing`/`planned_addition` intent propagation through the livestock assessment path and the `test:compatibility-service` authority regression.

### Main convergence
- Updated convergence browser gates to default to the 4319 candidate preview, accept the current desktop `detail-rail` and localized “Why?” evidence disclosure, and verify mobile Sheet/desktop Rail detail behavior without silently falling back to port 3000.
- Exported the server-side Catalog decision adapter for behavior-level testing and kept the planned-addition recheck on the shared Domain Rules engine; production Supabase behavior remains an external parity gate.
- Restored the shared viewport-based layout contract; 390/600px now use the same phone surfaces regardless of user-agent, preventing the desktop rail/sidebar from reappearing in narrow previews.
- Fixed Critic findings on the current candidate: restored Aquarium Archive/Discovery learn-zone targets, normalized legacy `Freshwater`/`Saltwater` values before Domain evaluation, expanded formal scene checks to 600/1280px, and removed trailing migration blank lines.
- Updated the candidate truth to `codex/main-core-foundation-v1@94f37ba4`; separated 4317 (detached `37a8d4d1` baseline) from 4319 (candidate), captured the fixed-viewport comparison matrix, and made the formal scene gate reject branch/SHA drift.
- Restored the approved creature-first Collection hub, single immersive Aquarium stage, shared desktop detail rail/mobile bottom sheet, and transparent scene-image loading/failure behavior on the main convergence candidate.
- Restored the eight production migration history files locally, aligned memorial migration versioning, and added branch/SHA/seed/build-time metadata to the interactive preview.
- Added server-side Catalog/domain re-evaluation before planned livestock writes; stale or conflicting client confirmations now fail with explicit version/compatibility errors.
- 校正最终统一执行线：`codex/main-core-foundation-v1@5b419e98` 为唯一候选，4317 固定为 `37a8d4d1` 基线，4319 用于候选验收；记录生产 Supabase 26 个 migration、35 张 RLS 表、89 条 policy 与 Catalog/history 双向漂移，未执行生产写入。
- PR #142 最新候选 `ff2520c9` 的远端 validate 重跑通过；保留 Draft，等待 Preview SHA parity、Supabase 只读 parity 和用户人工视觉验收。
- 更新 GP-003 返回用户每日检查回归：先展开今日行动拉手再进入检查任务，并提高 CI 等待窗口；本地完整路径通过。
- GP-001 CI 浏览器门禁扩大等待窗口至 30 秒，修复 GitHub runner 上设置弹层异步加载导致的偶发不可编辑超时；本地完整建缸路径通过。
- `project:status` 现在同时允许从 canonical recovery 分支和 PR #142 release candidate 运行，并按当前分支比较远端 SHA，避免切到候选后无法核对同步状态。
- 修复正式场景深链与交互可访问性：Care 的 `#care-*` 入口自动切换 browse，Encyclopedia scene/browse 切换同步 `mode`，今日行动支持 Enter/Space 键盘展开/收起。
- 手机端今日行动 Rail 改为鱼缸舞台底部拉起层，补充 390px 几何回归，桌面右上浮层保持不遮挡主要舞台。
- 统一底层回归重新通过：添加意图、现实记录服务、API 错误语义、Mini 混养、Catalog checksum、Domain policy 与项目真相门禁均通过；仅修正了过时的文案断言。
- 将 `today_action_surface` 纳入 disclosure 契约白名单，允许今日行动按产品要求折叠，但仍保持核心任务内容在展开态直接可见。
- 将 Aquarium 今日行动改为半透明可交互拉手：点击展开、Esc 收起，支持触控/鼠标拖拽在收起/半展开/完全展开三档吸附；任务内容与 Repository 写入保持不变，并新增 `test:today-action` 门禁。
- 恢复正式 `/encyclopedia` 与 `/care` 的默认互动场景，并保留显式 `?mode=browse` 传统浏览入口；新增 `test:formal-scenes` 门禁覆盖场景点选与模式切换。
- 修正图鉴手机端 320px 分页布局，更新核心/手机回归脚本以使用显式 browse 模式和当前 Rail/成就页文案，避免旧断言掩盖真实回归。
- 修复 main 收敛候选误删用户确认视觉入口的问题：恢复 `/_preview/interactive`、互动场景组件、canonical Aquarium/Detail 样式，并保持当前 Domain/Catalog/Service/API 不变；固定视口人工验收仍待完成。
- 恢复候选分支的 `.ai/PROJECT_STATE.json`、canonical 文档路由、`project:status`、`check:project-truth` 和候选分支 CI；当前 delivery line 为 `codex/main-core-foundation-v1 → main`，Draft PR #142 已创建并由运行时状态门禁追踪，PR #141 仅保留为历史迁移证据。
- 从最新 `origin/main` 建立 `codex/main-core-foundation-v1`，按能力台账选择性迁移已验证混养规则；PR #141 继续作为历史证据，不整体合并。
- 记录当前迁移状态与门禁于 `.ai/MAIN_CONVERGENCE_LEDGER.md`。
- 增加 Catalog manifest/snapshot 契约、本地 SHA-256 校验与云端失败回退，以及当前发布版本只读 API；Supabase migration 仅作为提案保存，未执行。
- 增加纯函数 Domain compatibility authority 基础层，统一空缸/未知资料降级和现实记录与规划添加策略；旧 UI 引擎暂保留兼容适配。
- 新增现实记录/规划加入的 `intent`、Catalog 版本和混养确认字段；API 对规划加入增加阻断与资料不足错误语义，服务端重算待 Catalog 发布后接入。
- 修复规划加入缺少鱼缸时的 fail-open、已发布 Catalog 可修改和 legacy content API 对未部署 Catalog migration 的依赖，并补充契约回归。
- Main foundation candidate 已通过同线程 Critic 六维复验与格式门禁；Supabase parity、服务端重算与 release PR 仍保持未完成。
- 兼容性 UI 引擎增加 Domain Rules 适配层，统一输出 Catalog/规则元数据与添加策略；保留旧证据丰富结果作为迁移期 fallback，规划写入前服务端重算仍待完成。
- 增加 Catalog build/validate/publish 三个独立命令，校验数量、引用、重复 ID 和 SHA-256；publish 默认只生成待发布产物，不自动上传。
- 修复候选 CI 暴露的 Catalog tuple 类型错误，并为混养记录失败补齐显式错误状态、稳定文案和保存中禁用状态。
- 修复非空鱼缸从物种详情进入混养结算的 Golden Path，保留真实缸内生物，补充数量控件，并统一谨慎确认按钮文案。

### Changed
- 定义“记录已有生物”和“规划想养生物”两类添加语义；现实事实不再受混养结论阻断。
- 鱼缸资料状态改为根据真实字段派生，未记录的尺寸、温度、设备和换水信息保持未知。
- 新建鱼缸和新增缸内生物改为 Repository 命令；页面只消费保存后的返回值，云端创建使用服务端 UUID，新增批次使用稳定操作号防止重试重复。
- 图鉴物种详情、完整混养、鱼缸首页和 3D 工具区明确区分“规划想养”与“记录已有”，旧 `add-species` 深链兼容进入规划流程。
- 云端记录现实生物改为单个 PostgreSQL 事务，父物种、批次和幂等结果共同提交；响应丢失可安全重放，业务不存在与幂等冲突分别保持 404/409 语义。

### Added
- 新增现实生物记录服务，按“验证 → 保存 → 基于写入前快照评估”返回已保存事实和风险提示；评估异常不回滚现实记录。
- 新增鱼缸事实链路 Chromium 回归，覆盖真实空状态、无伪默认值、规划不写入、明确确认后记录和旧深链兼容。
- 新增原子新增生物失败注入与 API 错误语义专项，覆盖批次失败回滚、重复重放和未知依赖故障兜底。
- 新增 14 个正式路由与六类动作的 Chromium 运行时门禁，补足仅检查处理函数存在的静态按钮审计。
- 为 41 篇养护内容的 228 条立即、禁止、观察、复查与下一步动作建立稳定逐项引用；动作旁直接显示来源与审核状态。
- 新增鱼缸操作时间线，按时间倒序聚合建缸、设置、物种、体态、换水、喂食、巡检与计划完成记录，并区分旧记录整理与新操作。
- 新增应用内循环养护：喂食、换水和通用计划支持快捷周期，完成后按实际完成时间生成下一条。
- 为 41 篇养护内容增加可见来源、支持范围、审核状态和全量动作审计；6 篇专项细节明确标记待复核。
- 新增混养证据来源、物种审核画像、特殊配对规则与养护步骤引用的数据契约、RLS 和公开 API 映射。
- 新增鱼缸时间线事件来源、旧记录标记和 1–90 天应用内循环养护字段契约。
- 新增 Vercel SPA 路由回退配置，生产深链接可直接打开并加载当前构建。
- 新增去重后的后续执行计划，分开生产部署、养护正确性、体态交互、鱼缸时间线、三层架构外部门禁、AI、性能与暂停项。
- 新增首次打开、完整混养、激活完成和受控 AI 任务的会话事件基线；事件仅保留匿名白名单字段。
- 新增产品证据矩阵、H1–H5 产品假设、真人测试空结果门禁和 AI Evaluation 状态基线，明确自动测试不等于真人体验有效。
- 新增结构化 AI Evaluation：20 个 Copilot、13 个每日检查和 14 个物种状态判断 Case，分离本地、Mock 与显式 Live Provider，并建立统一报告和 Badcase 回流。

### Changed
- 当前 P0 构建已发布到 Vercel 生产别名；生产 `/aquarium`、时间线及六类代表动作运行时验收通过。
- 修正养护证据审计文档的旧 35/6 统计；当前真实门禁为 228 条动作全部待专家审核，只有显式登记审核人、时间和来源 ID 才可标记 reviewed。
- 养护动作审核改为显式人工登记；关键词只能推荐候选来源，不能自动把具体动作标成已审核。
- 养护文章提醒统一经 Local/API Repository 保存，登录云端状态不再被本地提醒订阅覆盖。
- 今日推荐收藏统一经游客/登录 Repository，写入时防重复，失败时恢复心形、队列操作和持久化状态。
- 养护诊断改为快速评测后的行动方案，首屏直接显示处理步骤、禁止动作和复查目标，原因证据下沉为次级展开。
- 鱼缸时间线与养护计划改为统一通过 Repository 读写；循环计划完成改为数据库原子事务，重试或并发不会重复生成下一期。
- 缸内体态调整改为“选择数量、选择体态、核对保存”三步任务；部分数量自动保留原组并生成新状态组，不再暴露机械的拆分/合并操作。
- 今日推荐收藏与取消改为原位反馈，只有“换一个”推进每日十项队列。
- 全站按钮审计扩大到正式用户页面与共享组件，并输出 route/view/mutation/dialog/section/external 六类动作清单。
- 养护详情将“现在做什么”与来源绑定展示；缺少旧 `nextStep` 的内容按问题类型生成确定性复查动作。
- 混养行为判断改为审核证据门禁：未审核行为资料返回资料不足，攻击性不再自动推断为捕食性，旧混养说明不再直接决定结论。
- 今日推荐使用原有紧凑图片卡回到鱼缸首页第 3 区，图鉴不再重复展示；第 2 区六个常用操作全部直显，不再放入“更多工具”。
- 识别完成与健康分诊阶段使用共享边界函数；识别完成页不会触发症状草稿保护，分诊仍需用户主动选择。
- 新手任务 ID 与激活语义对齐；建缸和浏览路线继续共享同一任务派生函数，旧引导数据与历史用户保持兼容。
- 今日推荐详情继续复用图鉴物种档案，并在关闭后返回鱼缸首页来源位置。
- 物种分类改为来源生命类型优先，鱼类体型/性情角色标签只允许用于鱼类；全库 486 条记录输出分类与人工复核报告。
- 新手引导按“先建缸 / 先看物种”提供不同四步路线，并要求真实鱼缸完整混养判断后才完成核心价值步骤；欢迎页不再提前提供空白清单下载。
- 拍照识别确认后先展示独立物种结果，混养、资料和健康分诊成为明确分开的下一步；健康分诊不再由识别确认自动触发。
- 手机鱼缸页头保持鱼缸切换、新建和“更多”；首页核心养护操作通过响应式网格全部直显。

### Fixed

- [2026-08-29] 混养结果体验：新增统一 Compatibility Presentation，将内部安全状态与用户文案分离；部分事实显示“当前可确认”，无可靠事实显示“暂未开放这组混养建议”，规划组合可保存到现有种草清单但不会写入鱼缸；自动推荐排除内部 `insufficient_data` 结果。
- 修正养护提醒仍声称只保存到本地的旧文案，避免误导已登录的云端用户。
- 修复图鉴原位筛选触发器缺少展开状态和目标面板关联，辅助技术与自动验收现在可以确认点击结果。
- 修复今日推荐点击收藏后立即切换物种、已收藏状态只能跳水族册而无法取消的问题。
- 修复水质浑浊自查在缸内存在斗鱼时错误建议增加躲避物。
- 修复安全换水把静置当作通用除氯方式，以及死鱼处理未经诊断直接建议药浴/主缸杀菌的问题。
- 修复虎皮鱼与迷你鹦鹉鱼错误以体型捕食为主因的问题；现在展示追鳍、追逐、领地和繁殖防御风险及可追溯来源。
- 修复丁香珊瑚因名称命中植物规则而被标为水草/淡水/草缸，以及珊瑚因通用 `Small` 字段获得鱼类或小缸标签的问题。
- 修复两条五彩青蛙被“两栖/蛙”关键词覆盖海水鱼身份，以及人工分类覆盖项在英文界面回退中文的问题。
- 修复六类记录卡导出为全透明/不可见图片：改用固定 1080px Canvas 绘制，避免离屏 foreign-object 空画布和 `oklch` 解析失败。
- 健康评分、养护计划和鱼缸档案的下载入口改为可见文字动作，不再只显示难发现的图标。
- 今日推荐详情改为进入图鉴正式物种深链，删除首页孤立的重复详情弹窗，并在关闭后返回鱼缸上下文。
- 养护指南移除遗留遮罩筛选弹窗和重复草稿状态，分类、搜索与收藏筛选保持原位，并提供始终可发现的“清除全部”。
- 意见反馈现在先可靠入库再尝试投递邮件；邮件未配置或失败时不再把已保存的反馈误报为提交失败。
- 生命纪念不再强迫用户先写长篇原因：记录与编辑均可选择预设原因，只有“其他”才显示自定义输入；日期、批次和数量控件改为明确的快捷选择与步进操作。
- 首页、养护分类、体态观察、生命纪念与桌面设置本轮修复通过独立 Critic 六维复验及 Evaluator 用户路径裁决。
- 生命纪念复盘用项目内确认框统一保护取消、应用内跳转和浏览器返回；返回时先恢复详情并保留草稿，确认放弃后才离开。
- 生命纪念状态区分“已记录但原因待补充”和“尚未记录”，同时保留“认真复盘”勋章必须填写可能原因的原规则。
- 英文今日推荐不再拼入中文结构字段；体态观察入口会把对应的确定性观察重点带入每日巡检。
- 数据库 migration 显式删除旧七参数生命纪念 RPC，避免新旧函数重载并存。
- 养护分类改用稳定 ID 并对中文基准字段匹配；中英文同分类返回相同文章集合，“新鱼入缸”不再被收敛为单篇文章。
- 分类、搜索词和当前文章状态分离；只有明确点击文章才打开详情，关闭后恢复原分类结果。
- 设置页删除大型宣传头与移动卡片堆叠，桌面改为分类侧栏加紧凑内容区；语言、分享管理和反馈在 600px 英文桌面及手机下不再溢出。
- 生命纪念列表与水族册预览改为进入独立纪念档案页，不再使用内容弹窗；旧 `?item=` 地址自动兼容跳转。
- 缺少原因的旧纪念记录可直接补录当时现象、可能原因与后续改进，保存失败保留输入，成功后刷新可恢复。
- 缸内物种体态调整改为同一任务表面，删除嵌套大弹窗和原生下拉式交互；手机全高、桌面中央，退出未保存修改会确认。
- 幼年、怀孕/抱卵、生产/繁殖和产后恢复生成确定性观察任务；体态不直接改变健康评分或混养四态。
- 首页今日推荐补充 `N / 10` 进度并保持同日顺序；收藏和切换按钮显式位于图片层之上，避免“看得见但点不到”。
- 删除首页进阶水质检测区和缸内预览的数字占位卡；窄屏常用操作保留六个真实入口并隐藏重复辅助说明。
- 生命纪念结构化复盘字段贯通本地与云端写入，旧记录缺少字段时保持兼容，不再要求用户重新创建记录才能补充复盘。
- 收紧分享报告权限：普通用户不能直接 UPDATE 快照、令牌、到期时间或撤销状态；撤销由后端核对 owner 后执行，公开响应禁止缓存。
- 分享链接撤销增加不可恢复二次确认；导出文件名统一清洗特殊字符并提供空值兜底。
- 修复 html2canvas 无法解析 `oklch` 导致 PNG 点击后失败；固定离屏 1080px 模板已通过真实下载尺寸验证。
- 补齐公共报告、分享管理、档案分享与诊断下载的中英文显示。
- 每日检查的未保存保护覆盖“只填写答案”和“已经生成结果但尚未保存”两种状态；标题退出、Esc 与遮罩使用同一确认，保存成功后不再误拦截。
- 任务流程与确认弹窗统一返回、退出和底部决策语义；移除重复右上角关闭，并补齐中英文收藏确认与日期/决策控件 44×44px 触控范围。
- 八类养护自查使用各自的立即动作、禁止动作和复查语义；所有必要安全动作完整直显，不再被折叠或截断。
- 修复手机今日推荐被全局 CSS 强制改回单列的问题；320–430px 现在保持图片与摘要双列，卡片高度受浏览器回归约束。
- 修复多物种养护自查仍显示“全缸检查”的错误语义；八类问题分别使用对应的立即动作、禁止动作与复查项，水质自查不再输出浮头观察。
- 全路由可见图标按钮统一到至少 44×44px，并为侧栏、鱼缸工具、图鉴收藏、养护收藏、图片预览和移除操作补齐焦点样式。
- 物种风险详情的主操作现在进入可复制的 `/encyclopedia?mode=compatibility`，不再只切换页面内部隐藏状态。
- 手机鱼缸首页不再折叠整个管理和学习模块；今日行动删除重复原因折叠，单条养护计划直接可操作，风险禁止动作始终可见。
- 缸内物种预览将 `+N` 改为“另有 N 种”，数量改为“条/只”；今日推荐改为以图片为视觉基点的紧凑横向卡。
- 养护自查不再默认把缸内数组第一种生物当作判断对象：环境问题检查整个鱼缸，行为与喂养问题明确选择全缸、单种或多种；禁止动作始终直接显示。
- 物种档案与缸内物种详情改用共享表面标题栏；默认和自定义关闭按钮统一为右上角 44px 触控目标，并补齐键盘焦点样式。
- 统一添加生物、每日检查、换水、缸内物种、完整混养和鱼缸设置的任务深链，修复旧 Hash 或未处理查询导致的跳转无结果。
- 为未知地址增加可恢复页面，工具页不再错误高亮“我的鱼缸”或展示鱼缸专属侧栏操作。
- 养护详情按文章类型精简重复语义；问题自查结果直接承接处理步骤、禁忌和复查提醒，流程开始后不再显示旧“开始问题自查”按钮。
- 修正紧急程度覆盖文章用途的问题，换水、过水等操作指南不再误显示为诊断问卷。
- 操作和护理完成状态可在刷新后恢复；护理清单只保存用户实际勾选的项目，空清单不可保存。
- 两题全选“不确定”会进入资料不足并返回补充检查；复查提醒在当前结果区显示成功状态和日期。
- 水族册已收藏文章不再提供无效跳转；换水文章进入鱼缸统一换水记录，不再写第二套完成记录。
- 知识文章正文改为只读信息卡；资料不足结果只保留“重新补充关键检查”，不再显示无关提醒操作。
- 删除今日推荐图片与按钮的重复详情 CTA；已收藏推荐进入水族册，搜索结果使用符合两步确认的“选择这个物种”。

### Added
- 鱼缸内“导出与分享”任务页，集中预览和下载六类记录卡，并生成 7 天脱敏报告链接。
- Resend 反馈邮件投递与幂等、HTML 转义、失败降级专项；设置页显示真实邮件送达状态。
- 共享 `MemorialCauseSelector`、`QuickDatePicker` 与 `QuantityStepper`，贯通本地/云端纪念记录和成就追溯。
- 生命纪念受控可能原因契约：支持水质、缺氧、温差、过水应激、追咬、喂食、疑似疾病、近期操作、衰老、不确定和其他；不确定不可与其他原因同时选择。
- 意见反馈邮件投递状态契约和数据库字段，反馈正文继续先保存，再由服务端尝试发送。
- 独立生命纪念地址 `/collection/memorial/:recordId`，支持复制链接、刷新、明确返回、结构化复盘编辑与再次加入统一混养复核。
- 生命纪念 A「纪念档案」、B「时间轴复盘」、C「影像卡册」三套设计稿；正式实现以 A 为基线。
- `memorial_records` 新增“当时观察”和“后续改进”字段，API 与 Repository 支持更新结构化复盘。
- 独立公共报告页 `/report/:token`，不显示私人侧栏或自定义鱼缸名，支持手机/桌面查看与脱敏 PNG 下载。
- 鱼缸档案“生成分享报告”与设置页“已分享报告”管理，覆盖创建后复制、7 天失效状态和主动撤销。
- 七天脱敏鱼缸报告 API：登录用户创建/列出/撤销，匿名持令牌读取；原始令牌不入库，公开接口只返回字段白名单快照。
- 分享报告隐私契约专项，阻止自定义鱼缸名、用户标识、内部记录 ID、自由描述和 AI 原始回复泄露。
- 六类固定 1080px PNG 记录卡：鱼缸健康评分、诊断结果、本周养护计划、新手开缸清单、鱼缸档案摘要和百日纪念；导出前提供预览、加载和失败反馈。
- 鱼缸建缸日期确认与百日纪念门禁：旧记录推算日期必须由用户确认，满 100 天后纪念卡持续可下载。
- `test:aquarium-artifacts` 导出展示模型专项，验证隐私字段边界、健康分数、计划区间、档案物种汇总和纪念天数。
- 折叠门禁扩展到 React 状态型 `aria-expanded` 控件；响应式路由扫描新增 44×44px 图标点击范围断言。
- 新增折叠用途白名单和 `test:disclosures` 自动审计，只允许次级证据、进阶数据、超长列表剩余项与备选方案折叠。
- 新增 `SurfaceHeader`，统一详情表面的标题、说明、次级操作和关闭位置。
- 新增 `task-routes` 任务地址契约、四类文章回归、静态契约测试和真实浏览器闭环回归。

### Added

- 水族册首页种草、养护、纪念和勋章预览项的稳定 `?item=<id>` 深链；刷新可恢复详情或目标勋章，无效内容会留在模块并提示。
- 水族册首页四模块真实内容预览：3 个种草物种、2 篇养护文章、2 条生命纪念及“最近解锁 + 下一项进度”的成就摘要。
- 水族册首页 1440/600/390px 布局、空状态、四个独立地址和“今日种草不混入”浏览器回归。
- 物种优先的共享搜索联想索引与可访问候选组件，覆盖中文、英文、学名、已有别名和受控相关词。
- 搜索联想与原位筛选专项单测、桌面/手机/识别页浏览器回归。
- 全局响应式浏览器扫描：覆盖 7 种设备/语言配置、13 个正式页面及四类养护详情，检查页面错误、横向溢出和可见控件边界。
- 设置页意见反馈表单、游客/登录可选归属的 Express 提交接口、频率限制及管理员反馈列表/状态接口；失败会保留用户输入。
- 桌面侧栏鱼缸列表和 `/aquarium?tank=` 直达切换；鱼缸名称可在首页行内重命名并即时同步侧栏。
- 鱼缸风险可执行处理向导：以真实物种图片突出风险对象，提供建议调整数量、三步操作、禁止动作和唯一目标入口。
- 仅用于展示和规则补充的水体酸性/中性/碱性倾向估计，不生成或持久化虚构 pH 数值。
- 首页第一步的缸内物种小图预览与统一详情弹窗；物种卡支持按批次、按数量二次确认移出，并明确转缸、可靠送养与禁止放生。
- 意见反馈 2.3.0 数据契约：游客与登录用户通过 Express 提交，管理员读取和更新状态；不保存鱼缸参数、症状、附件或联系方式。
- 缸内物种按批次和数量安全移出的 Repository 契约，以及不持久化数值 pH 的水体倾向展示模型。

- 鱼缸首页 C「引导式工作台」：按观察、管理、学习与养护组织现有功能；新增新手可确认的鱼缸基础摘要和默认折叠的进阶水质说明，并增加 390–1440px 双语布局回归。

### Changed
- 物种档案在名称后直接显示喂养速览，并在适配结论后直显环境速览；删除“养护要点”总折叠，完整适配、混养和公母资料继续作为次级证据。

- 水族册四格由整块单一按钮改为模块标题、具体预览项和“更多 N 项”三个明确入口；种草、养护、纪念及完整模块列表按真实可解释的新增顺序展示。
- 单物种详情改为“一屏物种名片”：删除重复适配结果页签，首屏以真实图片、鱼缸结论和唯一主操作为核心，完整适配、混养与养护信息默认折叠。
- 水族册模块首页由空白封面卡改为内容型四格卡；每格只保留一个进入对应模块的路径，今日种草继续留在鱼缸首页。
- 全局搜索、桌面侧栏、图鉴和识别手动搜索改为“选择具体物种 → 查看/确认”的两步交互。
- 侧栏搜索建议加载和失败均提供可见状态；建议不可用时仍可按 Enter 进入完整搜索。
- 图鉴更多筛选从遮罩弹窗改为工具栏下原位半下拉，四组草稿可组合且可分别清除。

### Fixed

- 压缩手机物种名片首屏，确保三条关键原因完整位于固定主操作上方；恢复异常指标的精准鱼缸设置定位，并删除风险状态下重复进入完整混养的按钮。
- 图鉴筛选回归增加真实滚轮边界验证，比较筛选区、父滚动容器和物种结果位置。
- 无可比较对象时，物种详情的混养关系显示资料不足，不再以绿色兼容状态代替缺失证据。
- 图鉴原位筛选隔离嵌套滚动链，筛选内容到达顶部或底部后不再带动下方物种列表，同时保持页面本身可滚动。
- 物种详情指标改为按稳定类型匹配，中英文生成相同的水体、温度、空间、过滤和加热节点；水族册与鱼缸来源的主操作均进入真实目标，删除重复底栏 CTA，并把 pH/硬度低优先级提示下沉到折叠依据。
- 600–1023px 桌面自动使用 76px 图标侧栏但不覆盖用户偏好；手机首页管理与学习模块改为可定位的任务折叠，英文底栏使用短标签，并补充全局长文本换行与页签压缩保护。
- 修复未完成国际化改动导致的养护详情 `isEn` 运行崩溃，以及物种详情、混养、搜索、登录、AI 助手、加热提醒和鱼缸配置中的未定义变量、错误条件字符串与类型错误；中英文详情恢复可加载。
- 缸内物种按数量移出改为数据库原子事务：正整数校验、批次锁、扣减/软删除与幂等记录一次提交，防止响应丢失后的重复扣减。
- 同一次移出确认在失败重试时复用稳定操作号；最后批次软删除父记录后仍先执行幂等重放，不会在 RPC 前被 404 拦截。
- 移出失败重试浏览器回归会精准命中最终物种写入故障，验证弹窗保留操作号、锁定数量且重试只完成一次。
- 删除首页遗留的第二套 pH 区间阻断；缺少 pH 不再覆盖已确认的非阻断策略。
- 设置反馈增加有界代理感知限流、空内容字段聚焦、失败正文保留和未提交草稿离开确认。
- 桌面侧栏改为订阅当前页面发布的鱼缸导航快照，避免登录云端模式继续显示游客 localStorage 中的旧鱼缸。
- **鱼缸首页全量英文本地化与图片鲁棒加载修复**：全面本地化 `Aquarium.tsx` 内底砂、造景、水草、设备、建缸模板、风险提示 Modal、换水日历、日常观察及 AI 建缸助手等 970 余处硬编码中文与标签；将 HTML `<img>` 标签升级为包含加载占位与异常自动重试机制的 `ResilientImage`，消除了图片缺失与掉图问题，确保在英文模式下全站按钮、弹窗与图片均保持 100% 纯净对应的英文呈现。
- **养护百科全量汉化与中英双语切换修复**：全面本地化 `CareEncyclopedia.tsx` 内硬编码的中文规则、步骤、判断依据、卡片标签及自查诊断结论引擎；修复英文视角下 `shortActionLabel` 误将英文单词截断为 `Dechlo`、`Measur`、`Add ne` 的 Bug，补全步骤标题中漏译的 `后续判断` 等中文标签；补充生成 5 张英文养护图的 480w / 960w 高清 WebP 响应式图片；优化全站按钮与卡片标签在移动端的 CSS 文字换行控制 (`break-words hyphens-auto leading-snug`)，防止英文长词溢出或裁切。
- **图鉴页面崩溃修复与全量筛选词条英译**：修正了 `Encyclopedia.tsx` 页面因函数作用域置顶顺序缺失导致 `ReferenceError: getSpeciesNameLocalized is not defined` 引起的页面打不开问题；补全了难度（`Beginner Friendly` / `Intermediate Challenge` / `Expert Level`）、水温区间（`Coldwater` / `Tropical` / `Broad Tolerance`）、体型（`Small Size` / `Medium Size` / `Large Size`）及性情（`Peaceful` / `Territorial` / `Aggressive`）等筛选抽屉词条的英文映射，恢复了图鉴页面的正常渲染与全量英文呈现。
- **养护卡片与长图图片汉化/英文版图全量对齐**：使用 `generate_image` 为过水、水质恶化、鱼苗照料、安全换水、死鱼处理等 5 张核心养护说明图片分别生成了对应的高清纯英文版图（去中文字符、純英文字體），并在切换语言时自动替换图例与图片预览，确保分享卡片和步骤配图在英文状态下实现 100% 全量纯英文显示。
- **六角恐龙 (*Ambystoma mexicanum*) 极值分类修正**：修正 `species.service.ts` 中的大类正则映射，将六角恐龙由误分类 of “淡水特色鱼”修正为正确的“两栖 / 爬行类”。

- 缸内物种批次的原子拆分、同会话改体态再合并、生命纪念扣减与幂等重放测试；最后一组软删除后仍可恢复已提交结果。

- `/search?q=` 物种/养护分组搜索与 `/settings` 正式页面；桌面侧栏和手机页头直达搜索、拍照识别和设置。
- `/welcome` 首次使用目标选择、设置页重播入口和鱼缸首页四步新手起步卡；进度只由真实操作自动完成。
- 登录用户的新手目标、跳过和完成状态同步至现有 `profiles.preferences`；新设备无本地状态时读取云端，失败时保留本地状态并明确提示。
- 任务式导航、新手引导和缸内物种批次的 2.2.0 数据契约；批次支持幼年/成年和怀孕、生产、产后恢复等短期状态。
- `aquarium_species_batches` Supabase migration：旧物种记录无损回填、父级数量自动汇总和鱼缸所有者 RLS。
- 缸内物种批次 API：初始批次、新建、修改、拆分和删除，带幂等键、版本冲突与失败恢复。
- 缸内物种批次管理界面：按批次记录数量、入缸日期、生长阶段与繁殖状态，支持拆分、确认移除和中英文窄屏布局。
- 首次引导、侧栏任务直达、手机批次编辑与 600px 英文桌面的浏览器回归脚本。

- 物种拍照识别、匿名未命中聚合与动态症状追问的共享契约；视觉候选、用户确认、受控观察、紧急等级和原因排序明确分层。
- `species_recognition_misses` Supabase migration：仅保存图片指纹和候选元数据，不保存原图、用户身份或症状原文，且不开放客户端 RLS 权限。
- 独立视觉配置、内存图片预处理、匿名未命中登记和动态症状 step API；确定性规则负责红旗优先、信息增益追问、原因排序和紧急动作。
- `/identify` 三步识别与状态判断页面：图片上传、最多三项候选、现有物种详情、手动搜索兜底、用户确认、最多三问及可视化原因排序。
- 图鉴桌面与手机“拍照识别”入口，以及真实手机、英文桌面和 600–1440px 页面回归。

- 混养、图鉴 Mini、物种适配、每日巡检和养护自查共用的 `VisualResultCard`、展示模型与规则适配器；支持真实物种图、对象关系切换、单一主操作和默认折叠依据。
- 可视化结果专项测试及桌面/手机浏览器断言，覆盖关注对象稳定、规则结果只读、图片失败占位、横向溢出和折叠状态。

- 简体中文/英文语言框架、浏览器首选检测、`aquaguide_locale` 持久化、桌面左下角与手机鱼缸页头设置入口，以及双设备浏览器回归。
- 四张内容翻译表、逐表 RLS、翻译审核字段、API 本地化元数据和登录用户 `/api/v1/profile` 语言偏好接口。

- AquaGuide 2.0.0 三层数据契约、20 张 Supabase 表、逐表 RLS、Storage 桶策略、自动用户档案/角色、幂等写入记录与 camelCase 共享类型。
- `apps/api`、`apps/web`、`packages/contracts` 与 `packages/domain-rules` workspace 边界；首批版本化健康、物种和养护只读 API 支持结构化错误与依赖未配置兜底。
- 三层契约静态断言与本地 API 边界回归，覆盖旧健康接口兼容、请求 ID、404 和数据库未配置 503。
- 受 JWT/RLS 保护的鱼缸、生物、设备、环境、每日巡检、收藏、生命纪念、养护计划和养护事件 API；写请求校验幂等键并使用版本冲突保护。
- 游客 `LocalAquaGuideRepository`、登录 `ApiAquaGuideRepository`、统一 API 客户端及 Repository 边界回归。
- 管理员物种/养护内容 CRUD、发布下线与图片上传接口；上传时生成卡片、详情和 3D 衍生图，保留私有原图并支持版本失败回滚。
- 管理内容 Zod 契约及自动回归，覆盖管理员鉴权、幂等重放、图片处理和私有素材隔离。
- 本地物种、喂养资料、养护文章、步骤与 2,026 项素材的批量导入工具；默认只预检，显式 `--commit` 才写入 Supabase，并按哈希跳过未变化素材。
- 不进入普通导航的 `/admin/content` 简易内容后台，支持物种/养护列表、新建编辑、发布下线、图片替换、未保存提醒、空状态和权限错误反馈。

- 图鉴普通物种卡与具体变种的独立快捷收藏按钮、失败回滚、水族册直达反馈及桌面/手机浏览器回归。
- 真人水族新手、真实鱼缸跨入口与低端真机 3D 的外部证据采集协议。
- 18 张中优先级物种素材逐项人工复核：16 张接受现有非破坏性显示保护，2 张确认需要重新生成。
- 12 条正式用户路径登记、三步上限静态断言与每日检查/养护自查/添加生物浏览器验收。
- 水族册模块首页与种草、养护、生命纪念、成就勋章四个独立可刷新地址。
- 核心路由错误边界、动态模块单次重试/单次刷新、会话级脱敏诊断与坏数据恢复提示。
- 486 个物种的 256/768px WebP、54 张养护图的 480/960px WebP 及生成/体积断言脚本。

- 批量物种图片质量报告与 18 张中优先级返工队列；486 张素材中未发现高优先级问题。
- 3D/物种/图片性能事实基线与云同步方案评估；云同步仍不实施。
- 鱼缸、巡检和养护活动统一写入服务及业务状态专项测试。
- 每日检查“单独拒食”确定性规则和七类常见巡检回归样本。
- 生命纪念统一写入服务及日期、原因、存储兼容和变更事件专项测试。
- 中文产品文档体系：产品定义、用户故事、竞品、现状、信息架构、交互说明、设计系统、数据模型、AI/API、技术架构、运行、QA 与产品路线图。
- 物种详情、窄桌面、每日检查、混养、水族册、成就和 AI 建缸助手的可验收交互契约。
- 我的水族册、派生成就与分层交互的数据契约和设计基线。
- `/collection` 四合一水族册及种草、养护、生命纪念、成就勋章四个页签。
- 8 枚从既有鱼缸、收藏、巡检、换水和死亡记录自动追溯的成就勋章。
- 桌面中央详情弹窗、手机底部详情面板与自适应任务流程表面。
- 水族册成就断言、按钮行为审计和新版核心浏览器路径验收。
- 真实设备级 `MobileAppShell` / `DesktopAppShell` 与设备策略断言。
- 3D 与普通物种卡素材一致性断言。
- AI 建缸助手自动评估集。
- 图鉴 Mini 混养判断与 `species_only` 规则范围。
- 每日鱼缸检查、同日记录更新和受控 AI 补充解读。
- 仅驻留当前会话的核心事件适配器与端到端验收脚本。
- 应用内养护计划：明确日期、鱼缸绑定、到期状态、完成、改期、确认删除和旧提醒兼容。
- 320–430px 手机分页、手动养护推荐、水族册入口、缸内物种与养护计划浏览器回归脚本。

### Changed

- 鱼缸首页按最终 C「引导式工作台」重排：桌面新手起步移入侧栏，鱼缸切换与新建入口统一归属侧栏；观察区采用“鱼缸与物种预览 / 今日行动”双栏，管理与学习并排，进阶检测横跨底部。侧栏新建鱼缸深链接现在会实际创建并给出反馈。
- 物种详情将“不建议”状态的主操作独立改为“查看风险与替代建议”，不再使用暗示仍可确认加入的谨慎状态文案；专项浏览器测试会点击进入完整混养并确认没有直接加入操作。

- 单物种详情重构为 A「图像结论」：大图与适配结论成为首屏中心，最多三条关键原因、一个固定主操作和三类可访问页签；收藏、混养与更多操作降为次级。

- 普通物种不再因缺少 pH 或硬度被判为资料不足；对参数敏感的物种仅提示使用试纸或滴定测试确认。
- 首页 C 将缸内物种从第二步移入第一步；第二步“管理”和第三步“学习与养护”按内容容器在宽桌面并排、窄桌面和手机降列。
- 新手起步由四张常驻任务卡压缩为进度条、唯一下一步和按需展开的完整步骤；手机端不再重复展示与今日行动竞争的“下一步行动”卡。

- 缸内物种摘要显示幼年、成年、怀孕/抱卵、生产和产后恢复数量；体态同时进入每日观察、养护推荐和物种症状判断上下文，但不改变混养结论。
- 登录模式 Repository 读取并逐组同步物种批次；多批次不再通过旧总数量接口覆盖，游客与云端使用同一页面模型。
- 侧栏设置不再打开弹层；搜索结果使用可复制深链接打开具体物种或养护文章，关闭后返回原搜索词。
- 图鉴“浏览/混养”二级入口由 hash 改为可复制查询路由；建缸和巡检引导动作会直接打开对应任务。

- 修复 `getLifeType` 在英文模式下因分类字段 `Amphibians/Reptiles` 变更导致六角恐龙（`Ambystoma mexicanum`）错误归类为“淡水特色鱼”的问题，精准重建其两栖/爬宠（`Reptile / Amphibian`）分类。
- 本地化物种角色标签（`getSpeciesRoleLabel` / `getSpeciesPositioning`），在英文模式下自动转换“观赏生物 / 鱼缸搭配”、“工具虾螺 / 除藻生物”等为“Ornamental Creature / Tank Mix”等标准英文标签。
- 彻底清除 `localizeDataAuto.ts` 自动翻译数据中残留的 `[EN]` 前缀，并在 `applyLocalization` 中增加正则剥离处理，确保物种英文名无杂质。
- 新增 `getLocalizedAquariumName` 动态翻译函数，将默认与自动编号鱼缸名称（如“我的鱼缸”、“我的鱼缸 1”）在英文模式下自动映射为“My Aquarium / My Aquarium 1”，同时保留用户自定义名称。
- 深度本地化 `Aquarium.tsx`（首页/鱼缸管理器）、`Home.tsx`、`CollectionHub.tsx`、`SpeciesDetailDialog.tsx` 与 `CompatibilityRiskCalculator.tsx` 剩余全部 100+ 处硬编码中文文本，包括基础容量、诊断排查、水质警告、养护指南、确认弹窗及各组件辅助描述。
- 全面本地化五个核心页面与弹窗：`Collection.tsx`（水族册）、`Identify.tsx`（拍照识别）、`Encyclopedia.tsx`（图鉴）、`CareEncyclopedia.tsx`（养护百科）与 `Aquarium.tsx`（鱼缸管理器）。
- 动态转换底砂选项（`substrateOptions`）和五种建缸方案模板（`tankBuildTemplates`）的中文展示文本为对应英文属性。
- 本地化每日检查状态判定、养护紧急状态等级（`CareUrgencyTag`）及动作详情提示，确保无缝切换与持久化语言设置。


- 物种与养护内容 API 支持 `locale=zh-CN|en`；未发布英文内容安全回退中文，规则仍使用中文主数据。

- 现有 Express AI 服务改为可复用应用模块，开发命令由 TypeScript API 入口启动；`/api/health`、`/api/ai/chat` 继续兼容并增加 `/api/v1` 别名。

- 鱼缸首页将养护计划内嵌到“今日行动”，删除独立计划卡；正式“缸内物种”入口收敛为鱼缸画面下方唯一可展开区域。
- 每日检查选择单选答案后自动聚焦下一道有效问题，最后一题只聚焦结果按钮而不自动提交。
- 公开 AI 入口收敛为“AI 建缸助手”和异常/自由描述巡检解读；今日行动、鱼缸风险与单物种详情不再显示 AI 解读。
- 每日巡检改为六个必答观察项加可选描述的单页检查表；养护问题自查由四阶段改为“单页回答 → 结果”。
- 添加生物的混养复核改为独立第二屏，不再与搜索、推荐和数量长列表叠加。
- “今日建议”重构为“今日行动”：统一优先级选择器只展示一个任务、一个原因和一个主操作，解释改为原位展开。
- “我的水族册”提升为桌面主导航，并在展开状态下显示四个直达二级标题。
- 图鉴、水族册、养护和鱼缸核心图片使用固定容器、骨架、响应式来源与单图失败占位；3D 在空闲时加载，慢网改为用户主动加载。

- 鱼缸顶部区域在桌面按三列、两列、单列重排；图鉴工具区、物种卡和水族册四页签按可用内容宽度降列，600px 桌面不出现手机工具栏。
- 勋章页明确自动解锁且无需领取，卡片统一显示三态、当前、目标、差值和唯一下一步。
- 单物种详情在无鱼缸时只显示一个明确状态；混养动作直接进入完整计算并保留物种，温度、尺寸和设备问题直接打开对应鱼缸设置。
- 死亡记录统一改为“更多操作 → 填写日期和原因 → 确认保存”，未确认不写入。
- 桌面物种、养护、纪念与水族册详情由右侧抽屉统一改为最大 900px、88dvh 的中央弹窗；真实手机仍使用底部详情面板。
- 养护百科桌面页面改为按内容容器响应的双栏/单列结构，移除强制最小画布与旧网格跨行拼接；操作型文章采用“图示操作台”信息层级。
- 新增同一篇“如何安全给新鱼过水？”的图示操作台、图解长页、逐步带做三套桌面与手机高保真对照稿。
- `docs/README.md` 成为当前产品事实入口；旧功能分析与交互报告标记为历史审计，不再作为当前 PRD 依据。
- `/3d-demo` 在产品文档中明确为内部实验，不进入正式导航与核心验收。
- 桌面浏览器缩窄后保持桌面工作台，平板默认使用桌面布局。
- 种草、养护收藏和生命纪念入口统一进入“我的水族册”，继续共用既有数据。
- `/wishlist` 与 `/care-favorites` 改为兼容跳转到水族册对应页签。
- 用户界面的“Copilot / AI 建缸规划”统一命名为“AI 建缸助手”，内部接口名保持兼容。
- 物种、养护和纪念详情按设备使用右侧抽屉或底部面板；每日检查、添加生物、鱼缸设置和 AI 建缸助手使用任务流程表面。
- 3D 与普通物种卡素材一致性断言。
- 完整混养继续使用 `tank` 范围，图鉴 Mini 使用同一引擎的 `species_only` 范围。
- 详情关闭统一通过共享导航恢复来源滚动位置、可访问焦点和短暂高亮。
- 操作型养护详情改为 A「图示操作台」：大图与三步操作指引构成首屏；B/C 作为桌面和手机对照稿保留。
- 手机推荐取消自动轮播和相邻卡片露出；养护页移除重复底部安全区与厚重“养护知识”框架。
- 桌面鱼缸顶部恢复切换、新建和缸内物种入口；手机 3D 全屏预览补充物种列表。
- 手机种草与养护收藏入口统一进入水族册，水族册增加“种草 · 养护 · 纪念 · 勋章”二级说明。
- 手机图鉴底部分页改为首页、上一组、组数、下一组、尾页单行布局。
- 新增 `speciesGrouping.ts` 英文组名映射 `MANUAL_GROUP_NAMES_EN`，并更新 `getRepresentativeSpecies` 兼容原中文名匹配，确保翻译模式下组别分类与代表物种选择正确。
- 将 `i18n.language` 引入 `Encyclopedia.tsx` 中 `allSpeciesGroups`、`filteredFishes` 及 `atlasDisplayItems` 依赖数组，实现语言切换时分类数据和代表物种的即时重新计算。
- 为 `App.tsx` 中的设置按钮添加 `aria-label={t('common.settings')}`，保证侧栏折叠状态下 Playwright 可视化自动化测试用例仍能正确选取元素。
- 在 `fix_all_rembg.py` 与 `fix_selected_rembg.py` 抠图脚本中引入原格子边界触碰检测和 25px 线性透明渐变，并清空边界外的邻格像素，从而平滑消除水母和水草在原始素材边缘的硬切角痕迹。

### Fixed

- 修复登录状态变化绕过本地迁移确认、养护/喂食/观察数据未计入本地数据门禁的问题。
- 修复延迟保存的旧本地快照覆盖刚保存的体态，以及放弃未保存修改后导航守卫残留的问题。
- 修复合并 RPC 使用文本参数写入 PostgreSQL enum，以及最后一组纪念响应丢失后重试被父记录 404 阻断的问题。

- 旧版物种数量更新不再绕过体态批次：单批次请求自动更新该批次，多批次请求要求选择具体组，父级数量继续由数据库汇总。
- 修复 `scripts/verify-mobile-care-experience.mjs` 在 Playwright 测试中未在 local storage 内设置 `'aquaguide_locale': 'zh-CN'`，导致浏览器首选语言可能载入英文，无法与测试脚本中的中文按钮及文本断言相匹配。
- 修复测试脚本中 `nextPageLabel` 的按钮可访问名称从 `'下一页'` / `'下一组'` 错配成 `'下一组图鉴'`，导致分页操作超时无法点击的问题。
- 修复 `CareEncyclopedia.tsx` 在英文模式重构中，`CareArticleDetail` 和 `CareImage` 子组件缺失 `t` 和 `isEn` 的词法作用域定义，造成在访问养护页面或大图预览时抛出 `ReferenceError` 崩溃。
- 修复 `Collection.tsx` 在加入英文多语言代码后缺失 `i18n` 实例导入，导致访问“自然水族册” `/collection` 路由时直接抛出 `ReferenceError: i18n is not defined` 导致页面白屏的问题。
- 修复 `CareEncyclopedia.tsx` 和 `Encyclopedia.tsx` 中仍在使用废弃的 Collection 查询参数路由（`/collection?tab=care` 和 `/collection?tab=wishlist`），更新为与 `App.tsx` 匹配的新版嵌套路由 `/collection/care` 和 `/collection/wishlist`，确保手机水族册收藏点击能正常进入对应子页签。
- 修复识别页使用仅 Data Router 支持的 `useBlocker` 导致 `BrowserRouter` 页面崩溃；改用页面内离开确认和浏览器刷新保护。
- 修复图片预览清理 effect 在上传时提前中止识别请求；请求生命周期和 Object URL 生命周期改为独立清理。
- 限制文本 AI 观察结果只能使用登记过的代码和值，非法结构化输出不会影响本地问题策略。
- 修复物种状态判断未消费结构化上下文：水体、温度、空间、过滤、增氧和近期操作现会影响本地排序，并作为结果视觉节点；第一版仅允许鱼类进入鱼类规则集。
- 修复动态追问快速连点、定时器重置、陈旧响应和全局导航离开竞态；桌面侧栏、手机底栏、浏览器历史和重新开始统一保护未保存内容。
- 连续/多条死亡进入本地红旗；紧急结果先展开应急步骤，每个原因可查看支持事实、反证、缺失信息、建议和禁止动作。
- 删除鱼缸页残留的关键词拼接追问和“继续补充信息”入口；鱼只异常、浮头、拒食、躲藏、追咬、新鱼及死亡异常统一进入 `/identify` 的受控动态分诊。
- 修复手机养护推荐轮播的多张全宽卡片反向撑大父容器，内容虽被裁切却实际超过屏幕的问题。
- 修复 `src/i18n/localizeData.ts` 中多余的闭合大括号导致开发服务器和 UI 测试无法启动编译的语法错误。
- 修复桌面收藏成功反馈被侧栏遮挡，以及品类详情打开后焦点未稳定落到具体变种收藏按钮的问题。
- 修复桌面缸内物种目标区被旧样式隐藏、多个入口点击后看不到展开结果的问题。
- 更新核心与手机浏览器回归脚本，使其断言独立水族册地址和单页巡检，不再等待旧 query 页签或逐题按钮。
- 修复 3D 鱼缸继续显示旧版生物素材的问题。
- 修复详情关闭后滚动、焦点与来源高亮未稳定恢复的问题。
- 修复手机图鉴分页折叠、养护推荐自动移动和页面底部重复大留白。

### Removed

- 删除已无引用的侧栏语言设置浮层与状态 Provider；设置只通过 `/settings` 正式页面进入。

- 鱼缸页内重复的“死亡图鉴”列表与再次加入入口；再次加入统一从生命纪念详情进入混养复核流程。

- 独立种草图鉴与养护收藏页面实现，旧 URL 仅保留兼容重定向。
- 路由页面中的空点击、仅日志处理、原生 `alert` 和无可观察结果的按钮。
