# P0-2 种子目录与运行时目录分叉实测

- **审计时间**：2026-12-28
- **结论**：**存在真实架构分叉**（静态本地模式下暂时一致，一旦通过 `/admin` 或 API 发布覆盖就会分叉）。

## 实测证据

1. **`src/data/runtimeContentCatalog.ts` 的更新机制**：
   - `runtimeFishData` 初始为 `seedFishData.map(cloneFish)`（深拷贝独立数组）。
   - 当 `hydratePublishedContentCatalog` 拉取后台发布内容时，仅执行：
     - `runtimeFishData.splice(0, runtimeFishData.length, ...mergedSpecies)`
     - `replaceCanonicalRuntimeContent(canonicalSpecies, canonicalCare)`
   - **`seedFishData` 永远不会被原地修改**。

2. **消费方分布**：
   - 直接 `import { fishData } from '.../data/fishData'`：**59 个文件**（包括 `Aquarium.tsx`、`GlobalSearchModal.tsx`、`GlobalFavoritesModal.tsx`、`VisualCompatibilityModal.tsx`、`CareQaPanel.tsx` 等核心页面）。
   - 使用 `runtimeFishData`：**5 个文件**（主要是 `Encyclopedia.tsx`、`UnifiedSpeciesDetailDialog.tsx` 等）。

3. **`public/runtime-authority.json` 现状**：
   - 顶层键为 `['schemaVersion', 'authority', 'generatedAt', 'source', 'productCare', 'compatibility']`，其中 `species` 数量为 `0`（仅承载养护与混养权威段，未覆盖物种主列表）。
   - 因此当前纯本地静态运行时，两份数组内容一致；但一旦接入在线发布或后台改数，图鉴页（读 `runtimeFishData`）与鱼缸/搜索/收藏/混养（读 `seedFishData`）会出现同一条鱼参数不一致。

## 对 P1 的直接裁定
- 在扩展 `clean-profile.service.ts` 时，同步提供一个统一查询入口（例如 `getRuntimeFishList()` / `getRuntimeFishById(id)`，底层读 `runtimeFishData`），P1 逐页迁移 16 个 UI 文件时一并切过来，即可零额外工期解决分叉。
