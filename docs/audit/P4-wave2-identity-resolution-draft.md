# P4 波次 2：三大阻塞物种身份裁决待审草案

- **状态**：`DRAFT_READY_FOR_REVIEW`（严守项目规范：AI 不伪造人工 Reviewer 签批；未完成签批前保持现有 `insufficient_data` 诚实边界）
- **生成时间**：2026-12-28
- **目标**：解开首发 30 种（435 对）中 **78 对 `insufficient_data`** 的三大根因节点。

## 一、阻塞现状与核心证据

| 物种 ID | 中文名 | 当前学名 | 阻塞配对数 | `batch-03.ts` 现有来源 | 阻塞原因 |
|---|---|---|---:|---|---|
| `sp_0428` | 斑马螺 | *Neritina natalensis* | **28** | OBIS/WoRMS (`taxon/818788`) | 商业“斑马螺”可能混指多种 *Neritina* 斑纹螺，且成体淡水养护 vs 幼体汽水繁殖存在阶段差异 |
| `sp_0002` | 水晶虾 | *Caridina cantonensis var.* | **27** | ITIS (`TSN 1173917`) | 商业“水晶虾”在分类学中多对应 *Caridina logemanni* 体系（旧称 *C. cantonensis*） |
| `sp_0021` | 迷你鹦鹉鱼 | *Amatitlania nigrofasciata var.* | **26** | `batch-03.ts` 已记录 `adult_size max: 10` | 属商业选育/杂交种，无单一野生种 FishBase 记录可直接替代护卵期攻击性与空间参数 |

## 二、建议的人工裁决方案（按最小风险原则）

### 1. `sp_0428` 斑马螺（解锁 28 对）
- **裁决建议**：将**家庭成体养护作用域**定义为“成体淡水观赏螺类（*Neritina* spp. / 常见商业归类 *Neritina natalensis*）”，在 `water` 字段保留“成体淡水、幼体需汽水繁殖”的双阶段说明，不将汽水误判为成体不可混养。
- **待签批参数基线**：水温 `22–26°C`、pH `7.0–8.5`（低于 7.0 易溶壳）、温和、怕含铜药与食螺鱼/大型河豚。

### 2. `sp_0002` 水晶虾（解锁 27 对）
- **裁决建议**：在分类映射中新增 `tradeAliasOf: ['Caridina logemanni', 'Caridina cantonensis']` 备注，保留用户端名称“水晶虾”，仅在内部档案注明“旧名 *C. cantonensis* / 现行分类常归入 *C. logemanni*”，解除 `trade_name_taxon_ambiguous` 阻断。
- **待签批参数基线**：水温 `22–25°C`（>26°C 高风险）、pH `6.0–6.8` 弱酸软水、温和、极敏感怕铜药及鱼类捕食。

### 3. `sp_0021` 迷你鹦鹉鱼（解锁 26 对）
- **裁决建议**：显式标注为 `commercial_hybrid`（商业杂交慈鲷）而非纯野生 *Amatitlania nigrofasciata*，允许基于**保守上限**解锁混养规则（按“半攻击/护卵期极具攻击性、中小型底中层慈鲷”处理），**禁止**放宽为温和社区鱼。
- **待签批参数基线**：水温 `20–28°C`、pH `7.0–8.0`、成体上限 `≤10 cm`、建议 `≥64L`（繁殖护卵期需防追咬小型鱼虾）。

## 三、人工核签后预期收益
- 3 项裁决合入并重新生成 `compatibility_knowledge_coverage.json` 后，首发 30 种的 `insufficient_data` 预计可从 **78 对降至个位数**（仅余 `sp_0224 白金雷龙` 3 对与 `sp_0258 糖果KOI斗鱼` 3 对）。
- **验证方式**：签批合入后重跑 `npm run verify:ui-logic` 与覆盖率生成脚本，确认 `insufficient_data` 下降且无 `compatible` 误放宽（尤其是 `迷你鹦鹉鱼` 与 `水晶虾/红绿灯` 不得误判为 `compatible`）。
