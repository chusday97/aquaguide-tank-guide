# Aqua W2 · 混养正式入口、Scratch 证据与真实 Safari 三鱼读回 · 2026-11-21

**范围和权限：** 本地工程及隔离 Safari WebDriver，会话未访问用户日常 Safari 资料。只读审计、最小代码修复、真实本地仓储保存/刷新和已审科学门禁复验。未调用收费模型、未批量采集 Aquarist Atlas、未提交/推送/部署、未修改 Production。当前 G3/M0/Production 仍 BLOCKED。

## A. 旧测试到正式用户链路：First Divergence 已关闭

- `scripts/test-compatibility-user-conclusion.ts` 过去绕过正式 `compatibility.service`，直接调用 `tankCompatibilityEngine`；已把用户可见直接计算统一指向正式 service；`evaluateCompatibilityDecision` 早已使用正式 service。用户结论回归 PASS，保留 GH/负荷调整后的科学配对 HOLD。
- `scripts/test-core-flow-state-eval-v1.ts` 直接旧引擎，在红绿灯×宝莲灯（GH 1–2 vs 5–12 dGH）仍期待 caution 及确认后加鱼，属于会绕过新科学事实的过期验收。已改正式 service，断言无交集 → `not_recommended`、入缸 `block`，`confirmedCaution=true` 仍 `added=false`；保留已审领地压力谨慎场景单独验证。14 个原核心流程 Case PASS；UI 禁用状态与空状态措辞按现版本核对，不再测已替换旧文本。
- W1 机器名单更新区分 **原21项评审母集、仍直接引用引擎19项、已迁移正式 service 2项**。原另外19项逐个保留底层字段、权威边界与历史回归职责，不把 direct import 直接定义为废弃。W1 自证测试更新后 PASS。

## B. Scratch 44 条源文件/产物可追溯调查

输出 `evaluation/product/aqua-w2-scratch-output-provenance-20261121.json`：逐脚本 SHA256、文件字节、静态 import、被引用的结果路径（存在时也记录输出文件 SHA）、外部工作区输出位置和未核风险。

- 44/44 脚本逐项扫描。
- 其中 **32/44** 关联可找到的外部工作区输出文件，合计 **50 个不同的仍存在图像/文件**。这证明部分脚本仍保留真实 UI 视觉证据关系，不能按日期/无 npm 调用自动判废。
- 未证实这些输出唯一性已被替代，未排除 Gemini/IDE 手动、动态调用或外部调度；恢复演练 0；正式批准归档/删除 0。全部 HOLD、未复制、移动、删除或运行脚本。

## C. 结构化专业字段缺口与合法来源

输出 `evaluation/product/aqua-w2-reviewed-field-gaps-source-policy-20261121.json`。使用现有 486 条目录、308 种鱼与已有 SpeciesKnowledge/字段审核，不从外部 API 批量下载。

| 口径 | 本地字段级证据 |
|---|---:|
| 全目录 | 486 对象 |
| fish-only 域 | 308 种鱼 |
| 已审且有 SourceIds 的 GH | 64/308 |
| GH 未审核/缺失/不可当作已审使用 | 244/308 |
| 首发鱼种 | 30 |
| 首发鱼种已审 GH | 18/30 |
| 首发鱼种缺已审 GH | 12/30 |
| 当前审核系统可定点扩源的 predation 字段 | 47（字段覆盖审计口径） |

数据源权限不是“API 可访问＝可批量复制”：FishBase 官网当前声明 CC BY-NC 4.0，适合本项目现阶段**非商业**条件下按许可署名和来源版本复用；GBIF Species/Taxon 用于标准学名匹配，数据集许可需逐源核对；Aquarist Atlas Facts API 允许按需查询个别事实但其条款禁止未经允许的全文/整套图鉴镜像与批量竞争性复用；Seriously Fish 批量物种页面仍需取得许可。**此次未抓取/存储 Atlas 图鉴、未将任何新字段升级 reviewed、未建立正向 PairRule。** 外部专业源需先按精确物种身份、字段版本、适用环境及许可证审核差分，优先补首发12种的 GH 和高风险捕食/生命阶段，而非逐对人工搜文章。

参考原站点：`https://www.fishbase.org/`、`https://www.gbif.org/terms`、`https://techdocs.gbif.org/en/openapi/`、`https://www.aquaristatlas.com/terms/`。

## D. 真正 Safari 已保存三鱼鱼缸的 RED → GREEN

测试：`python3 scripts/test-aqua-safari-saved-threefish-20261121.py`（原生 macOS Safari + safaridriver WebDriver，非 Chrome WebKit 替身；采用隔离新会话，操作本地3000站点）。

**先失败的原始证据：** 正式本地 `LocalAquaGuideRepository.saveAquarium` 回报三鱼、GH 10 存在，Safari 导航 /aquarium 后三鱼与尺寸仍在，但 pH 和 GH 变为 `null`。首次偏差在 `src/services/aquarium/aquarium-setup.service.ts` 的 `normalizeAquariumRecord()` 只复制尺寸、水温和设备，却遗漏 `ph`、`hardnessDgh`，页面初始化归一化后立刻重新写库，静默擦除这两项已保存实测数据。

**最小修复：** 在该唯一归一化函数保留并校验 pH 0–14、GH 0–100 dGH 的原值；空白/非法值仍保持未知。新增 `test-aquarium-creation-semantics.ts` 中保留与非法值负例。

**真实结果（同一原失败脚本重跑 PASS）：**
- Safari 正式本地仓储保存三鱼（红绿灯×10、孔雀鱼×6、熊猫鼠×6），并刷新后准确读回三鱼及数量、120×45×45 cm、25°C、pH 7、GH 10 dGH。
- 正式多鱼 `evaluateCompatibilityDecision()` 对红绿灯 GH 1–2 与孔雀鱼 9–19 dGH 给出 `not_recommended`、`gh_range_conflict`，还独立保留缺直接正向配对证据/生命阶段字段。
- `executeSpeciesAddition(... confirmedCaution:true)` 真实返回 `added=false` / `blocked`，并无改动本地已保存鱼只。
- 实际 Safari 将窗口调整至 390px、打开 /aquarium 混养右侧栏、在已有三鱼条件下尝试新增物种（仅试算），第二页正式结果显示“**不推荐 · 存在阻断条件**”及有来源的 GH 不重合中文解释。鱼缸鱼只数保持3，路线仍 /aquarium。
- 机器证据：`evaluation/product/aqua-w2-real-safari-threefish-readback-20261121.json`。这是**真实桌面 Safari 缩窄至390px**，不是 iPhone 实体 Safari；不是用户个人 Safari 存档或 Production 验收。

## E. 发布与余项

本地代码校验、正式混养服务门禁、真实 Safari 读回/三鱼试算均须在当前候选再次整体运行后才能宣布局部 PASS。正向 PairRule 未审核绿色=0，按原独立科学审核继续 HOLD。

下一阶段：① 先对首发12种缺 GH 和高风险 predation 字段做许可证与直接数值支持的差分，保持 fail-closed；② 隔离用户真实已保存鱼缸（而非本次合成数据）的长期回归/实体 iPhone Safari；③ 44个 scratch 需动态消费者、唯一输出可替代性与恢复验证后才考虑可逆归档；④ G3 独立检索/问答验收不混入混养成功结论。
