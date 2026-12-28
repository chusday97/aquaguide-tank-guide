# P4 数据覆盖优先队列（实测基线）

- **审计时间**：2026-12-28
- **数据源**：`docs/compatibility_knowledge_coverage.json`、`docs/species_knowledge_completion_matrix.json`

## 一、当前字段审核覆盖率基线

| 字段 | 适用物种数 | 已审核支持 (`reviewed_supported`) | 已审核待定 (`reviewed_unknown`) | 覆盖率 |
|---|---:|---:|---:|---:|
| `feeding`（喂食） | 409 | 181 | 185 | 44.3% |
| `space`（空间） | 475 | 189 | 249 | 39.8% |
| `environment`（环境） | 475 | 179 | 243 | 37.7% |
| `social`（社交） | 409 | 140 | 233 | 34.2% |
| `care`（养护） | 475 | **26** | **449** | **5.5%** |

## 二、混养 `insufficient_data`（78 对）的 3 个根因物种

首发 30 种（435 对：`compatible: 15`, `caution: 253`, `not_recommended: 89`, `insufficient_data: 78`）中，绝大多数“资料不足”仅由以下 3 个商业商品名物种引起：

| 物种 ID | 名称 | 阻塞配对数 | 边界原因 | 解决路径 |
|---|---|---:|---|---|
| `sp_0428` | 斑马螺 | **28** | `accepted_taxon_alias_trade_ambiguous` | 明确学名归属（*Neritina natalensis* / 汽水繁殖提示） |
| `sp_0002` | 水晶虾 | **27** | `trade_name_taxon_ambiguous` | 确认商业品种对应原种（*Caridina logemanni* 体系） |
| `sp_0021` | 迷你鹦鹉鱼 | **26** | `commercial_hybrid_identity_unresolved` | 标注商业杂交种边界，给出独立家庭养护参考 |

> 次要阻塞项：`sp_0224 白金雷龙`（3 对）、`sp_0258 糖果KOI斗鱼`（3 对）。

## 三、`care` 字段（5.5%）最快提效波次（推荐先做波次 1）

实测发现：`sp_0001 极火虾` 的 `care` 已是 `reviewed_supported`，但同属米虾（*Neocaridina davidi*）的多条观赏色系品系仍停留在 `reviewed_unknown`：
- `sp_0027 极火虾`、`sp_0030 黄金米虾`、`sp_0031 蓝丝绒米虾`、`sp_0164 黑金刚米虾`、`sp_0165 黄金背米虾`、`sp_0166 极火米虾 (高等级)`、`sp_0238 黑金刚米虾 (极品)`、`sp_0239 血腥玛丽米虾`、`sp_0274 黄金米虾 (极品)`

**执行建议**：
1. **波次 1（最低风险、最快拉升）**：按 *Neocaridina davidi* 品系继承审核规则，核验并批量继承上述 9 条米虾品系的 `care` 养护基线；
2. **波次 2（最大混养解锁）**：单独为 `sp_0428 斑马螺`、`sp_0002 水晶虾`、`sp_0021 迷你鹦鹉鱼` 撰写身份裁决批注，一次解锁首发 30 种里近 80% 的 `insufficient_data` 配对；
3. **波次 3（常驻鱼缸补齐）**：持续补齐用户在养物种（孔雀鱼品系、红绿灯、草龟）的 `care` 审核字段。
