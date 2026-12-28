# P0-1 物种字段读取清单（只读审计）

- **审计时间**：2026-12-28
- **扫描字段**：`waterTemperature`、`phLevel`、`tankSize`、`.temperament`
- **结论**：全仓库共 **47 个文件**直接触碰上述字段，其中**用户端可见 UI 文件共 16 个**（排除 2 个管理端文件与 1 个锁定文件），其余 28 个属于底层服务/数据/类型层。

## 一、用户端可见 UI 层（16 个，P1 迁移范围）

按用户可见度分 5 批迁移（每次只迁一批，单批可独立回滚）：

| 批次 | 文件 | 直接读取字段 |
|---|---|---|
| **批 1 · 图鉴与详情** | `src/components/encyclopedia/UnifiedSpeciesDetailDialog.tsx` | `waterTemperature, phLevel, tankSize, temperament` |
| | `src/pages/Encyclopedia.tsx` | `waterTemperature, phLevel, tankSize, temperament` |
| | `src/components/encyclopedia/HouseholdSourceReferencePanel.tsx` | `temperament` |
| **批 2 · 我的鱼缸** | `src/pages/Aquarium.tsx` | `waterTemperature, tankSize, temperament` |
| | `src/components/aquarium/WaterQualityTrendDialog.tsx` | `waterTemperature` |
| | `src/components/aquarium/modals/TankRosterDialog.tsx` | `waterTemperature, phLevel` |
| **批 3 · 全局搜索与收藏** | `src/components/layout/GlobalSearchModal.tsx` | `waterTemperature` |
| | `src/components/layout/GlobalFavoritesModal.tsx` | `temperament` |
| | `src/pages/CollectionHub.tsx` | `waterTemperature, phLevel, temperament` |
| **批 4 · 混养测算** | `src/components/CompatibilityRiskCalculator.tsx` | `waterTemperature, phLevel, temperament` |
| | `src/components/compatibility/CompatibilityStageView.tsx` | `waterTemperature, phLevel, temperament` |
| **批 5 · Aqua 顾问与推荐卡** | `src/components/care/CareQaPanel.tsx` | `waterTemperature, phLevel, temperament` |
| | `src/components/care/CareQaInlineVisualCard.tsx` | `waterTemperature, phLevel, temperament` |
| | `src/components/care/CareQaSpeciesReferencePicker.tsx` | `waterTemperature, phLevel, temperament` |
| | `src/components/care/TankHealthDashboardCard.tsx` | `waterTemperature, temperament` |
| | `src/components/product/TemplatePlanCard.tsx` | `tankSize` |

> 不在迁移范围：`src/pages/AdminContent.tsx`（管理端）、`src/components/admin/ProductBeforeAfterPreview.tsx`（管理端预览）、`src/components/SpeciesDetailDialog.tsx`（`uchg` 锁定文件）。

## 二、底层服务 / 数据 / 类型层（28 个，P1 不强动）
- 核心数据源与契约：`src/data/fishData.ts`、`src/data/runtimeContentCatalog.ts`、`src/types.ts`、`src/types/database.ts`、`src/modules/species/species.schema.ts`
- 统一收口服务：`src/services/aquarium/clean-profile.service.ts`、`src/services/catalog/species-profile.adapter.ts`
- 引擎与审核服务：其余 21 个位于 `src/lib/`、`src/modules/`、`src/services/`、`src/i18n/`、`src/data/`。
