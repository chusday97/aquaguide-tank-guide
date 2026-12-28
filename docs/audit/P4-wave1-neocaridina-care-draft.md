# P4 波次 1：米虾（*Neocaridina davidi*）9 个色系品系 `care` 养护待审草稿

- **状态**：`DRAFT_READY_FOR_REVIEW`（严守项目规范：AI 不伪造人工 Reviewer 签批；用户端展示已通过 P1 `clean-profile.service.ts` 自动继承原种参数）
- **生成时间**：2026-12-28
- **原种锚点**：`sp_0001 极火虾`（*Neocaridina davidi var. Red*），当前 `care` 已为 `reviewed_supported`
- **已验证上游来源**（复用 `src/data/catalogReviewBatches/batch-03.ts`）：
  1. Cherry Shrimp *Neocaridina davidi* (UF/IFAS) — `https://ask.ifas.ufl.edu/publication/IN1301`
  2. Cherry Shrimp ecological risk screening summary (USFWS, June 2025) — `https://www.fws.gov/sites/default/files/documents/2025-06/ecological-risk-screening-summary-cherry-shrimp-june-2025.pdf`

## 一、待审品系清单（全部已核实同属 *Neocaridina davidi*）

| 物种 ID | 中文名 | 拉丁学名 | 当前 `care` 状态 | 建议继承动作 |
|---|---|---|---|---|
| `sp_0027` | 极火虾 | *Neocaridina davidi var. Red* | `reviewed_unknown` | 继承 `sp_0001` 养护基线（与 `sp_0001` 同名同品系） |
| `sp_0030` | 黄金米虾 | *Neocaridina davidi var. Yellow* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0031` | 蓝丝绒米虾 | *Neocaridina davidi var. Blue* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0164` | 黑金刚米虾 | *Neocaridina davidi var. Black* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0165` | 黄金背米虾 | *Neocaridina davidi var. Yellow Line* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0166` | 极火米虾 (高等级) | *Neocaridina davidi var. Fire Red* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0238` | 黑金刚米虾 (极品) | *Neocaridina davidi var. Full Black* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0239` | 血腥玛丽米虾 | *Neocaridina davidi var. Bloody Mary* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |
| `sp_0274` | 黄金米虾 (极品) | *Neocaridina davidi var. Neon Gold* | `reviewed_unknown` | 继承 *N. davidi* 家庭养护基线 |

## 二、建议审核的家庭养护基线（供 Reviewer 一键核签）

- **水温 / pH**：常温可养（15–28°C 参考），pH 6.5–8.0 稳定为主，避免剧烈波动。
- **水体敏感项**：对铜药、杀虫剂和含铜除藻剂极敏感；换水需困水或除氯且缓滴/慢倒。
- **造景与躲避**：建议搭配莫斯或细叶水草提供蜕壳与幼虾躲避空间。
- **混养提醒**：易被中大型鱼或肉食鱼捕食；同种极易繁殖，属正常家庭表现。
- **预期提升**：本波次人工签批合入后，`care` 审核覆盖率将从 **26/475 (5.5%) → 35/475 (7.4%)**。

## 三、待人工确认事项
- `sp_0027` 与 `sp_0001` 在目录中均为 `极火虾 / Neocaridina davidi var. Red`，建议确认是保留独立分级条目还是合并为别名。
- 色系品系（如 `Bloody Mary` / `Full Black`）是否存在极少量商贩选育体质偏弱现象——本草稿默认仅继承基础养护，不虚构品系耐受力差异。
