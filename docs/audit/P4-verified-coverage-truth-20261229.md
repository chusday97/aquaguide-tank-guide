# AquaGuide 物种与养护验证真相基线（2026-12-29 实测）

- **审计时间**：2026-12-29
- **审计范围**：全量 `src/data/fishData.ts`（共 **486** 条目录记录）
- **核验来源**：`src/data/catalogPriorityAquaticCareReferences.ts`、`src/data/catalogHouseholdSourceOnlyBatchReferences.ts`、`src/data/catalogPriorityAquaticCareReferences.test.ts`

## 一、核心结论（修正旧报表 5.5% 的误判）

旧报表 `docs/species_knowledge_completion_matrix.json` 仅统计早期 `Phase2AuthorityField` 里的 `care` 字段（显示 `26/475 = 5.5%`），未纳入后来新增的两套上游来源养护档案库。

**当前真实覆盖情况（486 条全量实测）：**

| 分类 | 条目数 | 上游来源养护覆盖 | 说明 |
| --- | ---: | ---: | --- |
| 鱼类 + 虾螺蟹（全部） | **371** | **371 / 371（100%）** | 80 条 `catalogPriorityAquaticCareReferences`（801/808 字段已填）+ 291 条 `catalogHouseholdSourceOnlyBatchReferences` |
| 两栖/爬宠 | **3** | **0 / 3（待补）** | `sp_0007 六角恐龙`、`sp_0008 东方蝾螈`、`sp_0009 角蛙` |
| 珊瑚/海水无脊椎 | **35** | **0 / 35（待补）** | 如海葵、管虫、海星、气泡/火炬/皮革/草皮珊瑚等 |
| 水草 | **66** | **0 / 66（待补）** | 如迷你矮珍珠、牛毛毡、辣椒榕、水榕、莫斯、铁皇冠等 |
| 硬景/底床 | **11** | 不适用（非活体） | 青龙石、松皮石、火山石、沉木、水草泥、溪流砂等 |
| **合计** | **486** | **371 / 475 活体（78.1%）** | 淡水鱼与虾螺蟹已 100% 有来源支撑 |

## 二、混养规则与测试锁定边界

以下边界受现有回归测试显式锁定，**不可在未经独立人工签批与测试同步前擅自放宽**：
- `catalogPriorityAquaticCareReferences.test.ts`：锁定 B1 精确 80 条记录（801/808 字段）。
- `test-aqua-m2-identity-variant-review-triage-20261123.ts` / `test-aqua-m2-two-stage-space-input-20261204.ts`：锁定 `sp_0021 迷你鹦鹉鱼` 为 `commercial_hybrid_identity_unresolved`（`insufficient_data` 边界）。
- `sp_0002 水晶虾`、`sp_0428 斑马螺`：保留商业商品名身份边界，待正式签批后同步解锁并更新对应契约测试。

## 三、下一步推进优先级（按投入产出比）

1. **P4-A（3 条两栖/爬宠，最快达成“全部淡水动物 100%”）**：为 `sp_0007 六角恐龙`、`sp_0008 东方蝾螈`、`sp_0009 角蛙` 独立新建来源核验模块（不破坏 B1 80 条锁定测试）。
2. **P4-B（66 条水草）**：按阴性草 / 阳性草 / 浮萍分组补充上游光源、CO₂、水温与底床来源参考。
3. **P4-C（35 条珊瑚/海水无脊椎）**：补充盐度、光照、水流与触手/毒性安全来源参考。
4. **P4-D（同步矩阵脚本）**：升级 `scripts/generate-species-knowledge-completion-matrix.ts`，将两套来源档案纳入 `care` 统计，避免报告继续误报 5.5%。
