# Aqua · 3D鱼缸内右侧任务栏与混养风险/替代候选（2026-11-21）

## 产品目标及范围

用户截图：3D鱼缸顶部出现混养测算/新建鱼缸/时间线/AI问答/全屏/设置，底部还有重复的混养测算以及记录生物/缸内名册/登记换水/每日巡检。要求保留背景真实缩放，不再点击全屏新页面；同一功能只能出现一个主要入口。混养必须明确说明已知风险与原因，并尽量主动提供替代物种，但不得把缺乏直接专业依据的候选冒充已确认可混养。

严格限定本地`/Users/chuchu/aquaguide-admin-content-v0`，未commit/push/deploy、无Production DB写入，保护已存在的大量Dirty工作树。原RAG Reviewer的G3/M0/Production全部BLOCKED。

## 已实施

1. **不离开3D场景的任务侧栏**：`src/pages/Aquarium.tsx`保留原`ThreeAquarium` Canvas及stage渲染树和原来的尺寸，不切换`/compatibility`/timeline路由。原CompatibilityRiskCalculator直接嵌在右侧任务层；时间线复用现有AquariumTimeline。关闭恢复同一场景；弹窗内目标鱼缸ID核对、补资料到精确设置页、实际入缸沿现有独立reviewSpeciesAdditions准入逻辑。
2. **现有详情/操作统一右侧**：`AdaptiveTaskContent`使用`sceneSide` opt-in而非全局改变其他页面样式。原鱼缸设置、缸内名册、生态档案、记录生物、巡检诊断、相关提醒与观察记录均在相应Dialog开启时显示固定右侧栏。桌面清除Tailwind独立translate造成居中漂移；手机在`immersive-detail-layout-v5.css`增加`data-scene-side`局部优先级，避免被标准detail底部弹窗CSS覆盖。背景不重建或缩放，侧栏自行滚动，关闭后路径仍`/aquarium`。
3. **入口去重**：底部快捷区去掉重复混养，顶部可见入口继续保留各视口1处；手机鱼缸信息行增可见“时间线”入口；AI问答本来就是右侧抽屉，打开混养时关闭AI抽屉。
4. **例外清楚区分**：`全屏`是用户主动放大3D的相机功能，并非“二级资料页面”，保留明确的全屏意图；`登记换水`为直接写记录+反馈，不额外增加一个重复页面；高风险确认弹窗仍单独审核，不能因为布局变侧栏绕过权限。其他来自养护计划的非截图深链、整个站点所有页面没有借本轮范围全部迁移。
5. **结果解释**：`CompatibilityRiskCalculator`优先给出已知warning/blocker的具体标题、来源事实与行动方向；无已知硬冲突时准确说明“尚无直接正向证明，不建议直接入缸”，Canonical status及红黄/资料不足权限继续由原Domain ownership决定。删除预置标签“绿色安全”和不可信“完美适配”措辞。
6. **自动替代初筛，不是绿色许可**：`compatibility-alternative-screening.service.ts`先筛合法学名身份和已审核心专业字段，复用源自reviewed的水温/pH范围、捕食/领地行为等，避免近似商业品系同种重复；再调用**当前实际鱼缸**的`evaluateTankCompatibility`校验空间/群体/水质/风险，不只用species_only。仅在确有可考虑的来源支持且所有已知风险排除后显示`待核验 · 换选`，点击只替换规划物种并重新算，不允许自动加鱼。没有可靠选项时明确单养或分缸。
7. **反例直接推动修复**：最初100cm测试缸初筛列出珍珠马甲，点击后才发现已审最低缸长120cm；修复后100cm初筛**0候选**，160cm在离线专业库可能出现珍珠马甲，但真实网页的现行运行时来源/群体风险仍严格筛除，不强行显示假“可混养”品种。注意：21个Reviewed Pair Rule中0个Reviewed positive compatible，本轮不能制造真实正向配对授权。

## 本地验收

| 测试 | 390px | 1440px | 备注 |
|---|---|---|---|
| `test-aqua-aquarium-scene-right-drawer-20261121.mjs` | PASS | PASS | 混养+时间线打开/关闭，页面路径恒定，原3D Canvas实例与stage宽度不变、无未捕获JS，混养每屏仅一个可见入口 |
| `test-aqua-aquarium-existing-dialogs-right-rail-20261121.mjs` | PASS | PASS | 设置、名册、生态档案各贴右边界、上边界0、完整高度，关闭后3D仍在 |
| `test-aqua-aquarium-record-daily-right-rail-20261121.mjs` | PASS | PASS | 记录已有生物和每日巡检由右侧展开，未更改鱼缸鱼只或路由 |
| `test-aqua-aquarium-screened-alternative-user-flow-20261121.mjs` | PASS | PASS | 真浏览器展示红绿灯1只/条未满8只的已审群体风险；无足够可信候选则显示单养/分缸，不伪造可入缸；0鱼写入 |
| `test-aqua-compatibility-reviewed-alternative-screening-20261121.ts` | PASS | N/A | 100cm排除120cm需求候选；160cm时基于专业字段的候选也始终标待核验，直接正向PairRule数仍0 |
| `test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts` | PASS | N/A | 3物种直接正向证据不足仍insufficient_data且不能入缸；保留既有block/caution |
| `npm run -s test:compatibility-service` + `check:api` + `build:web` | PASS | N/A | Web build 3350 modules，6.75s，>500kB chunk仍有性能警告 |

真实Chrome启动的Canvas前置有异步加载，首轮测试以null与随后出现的Canvas比较造成假FAIL；修正为等Canvas附着，再验证同一DOM实例。手机原Dialog的标准detail底部样式覆盖侧栏、桌面单独`translate`留下居中漂移，这两处均修复并取得真实页面几何通过。

## 保留的阻断

- **正向科学覆盖仍不足**：直接已审compatible配对=0/21；无法承诺对任意两种鱼自动找出“真正已证实可以混养”的第三种。下一阶段应从现有成熟专业数据库、结构化物种来源和许可审查获得有情境/生命周期/配对范围的直接正向证据，而不是新增预制回答或模型编造来源。
- **性能仍OPEN**：前次真实网页初次可操作约6s、本次组件代码量增加后未取得独立冷暖性能对照或真实Safari；Canvas DOM未重建验证并非直接读取相机矩阵/zoom的数值断言；Safari实机尚未验收。
- **全量回归仍未全部PASS**：完整`test:compatibility`历史Pygmy Cory subgroup/space/prey vulnerability断言仍FAIL，未归责；本轮只对明确入口做了真实Chrome 390/1440验收，不能宣称全站所有路线/异常已经通过。
- **G3/M0/Production**：真实RAG四领域科学QA仍BLOCKED，不因UI右栏通过开放发布；未commit/push/deploy/Production DB写入。
