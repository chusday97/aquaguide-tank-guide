# Aqua 图鉴 · 真实重复档案误计为品系：来源与本地定点修复（2026-11-18）

**结论：本地 Atlas 与 Atlas 搜索的重复展示已修复并通过真实 Chrome 390/1440 验收。486条原始目录记录中的28条同名、同学名、同图片额外目录对象，原本被当作28个真实品系计数；现只在展示与搜索层折叠，不删除原始ID、收藏或鱼缸记录。**

## 用户截图的实际根因

- 页面：`src/pages/Encyclopedia.tsx`，展开大和藻虾的图鉴详情，标题“`No.0454 · 2 个品系`”、两个一模一样的虾缩略图。
- 原始记录：`src/data/fishData.ts` 同时存在 `sp_0427` 与 `sp_0454`，二者都是“**大和藻虾**”、学名完全相同 `Caridina multidentata`、图片 URL 完全相同 `/species-transparent/base_missing_002_sheet_02_大和藻虾_Caridina_multidentata.png?v=cutfix5_20260601`；现有简介文字略有差异，故不是要忽略内容差异、物理删除或自动合并知识事实。
- 独立目录审计 `src/data/catalogReviewBatches/next-wave-unified-10.ts` 已明确将 `sp_0454` 标记为 `...caridina-multidentata-duplicate` 且保持甲壳类的专业知识 HOLD，不应冒充第二种同物种品系。
- 原始缺陷：`src/lib/speciesGrouping.ts` 按 *baseScientificName* 聚合后，用原始行数作为 `variantCount`，未去重实际同名/同学名档案；`Encyclopedia.tsx` 显示为可切换品系。过去 `SpeciesDetailDialog.tsx` 有自己的局部按名字/学名去重，但没有同步到图鉴的通用分组与搜索，造成页面间不一致。

## 实际范围

- 原数据 `fishData`：486 条、486个不同ID（未删除）。
- 原有按分类学学名分组：87个。
- 其中28组各有1条**额外且无可辨认品系名**的目录重复记录，共28条额外别名。核对全部28组的重复记录，其图片URL也与对应主记录完全相同。
- 并非所有同学名者都是重复：如孔雀鱼 `Poecilia reticulata`、米虾 `Neocaridina davidi` 等确有不同命名的品系，必须保留不同名字、原始ID与独立资料。

## 本地实现

1. `src/lib/speciesGrouping.ts`：共用 `distinctDisplaySpecies`，仅在“标准化展示名＋规范学名”两者完全一致时按展示身份折叠，保留真正不同命名的品系；`variantCount` 反映可辨认品系数；使用 `sourceSpeciesIds` 保留历史ID → 代表物种关系。所有旧ID仍由 `findGroupForSpecies` 正确路由回原物种组，`buildAtlasDisplayItems` 只发出一个物种入口。
2. `src/pages/Encyclopedia.tsx`：同一分组输出仅一个选择按钮；无真实不同品系时，标题显示“`No.0427 · 物种档案`”，不再显示“2个品系”。收藏/已入缸状态能识别历史别名ID；若收藏中保留旧ID，点开时可继续查看、取消旧ID记录，不能偷偷删除用户收藏。
3. 图鉴顶部 `SearchAutocomplete` 的输入物种集合也使用这一展示身份规则；在已入缸或收藏已有历史ID时优先复用该已存在的ID作为搜索目标。未改动全站共享搜索提供者的历史资料或排名规则。
4. 底层 `fishData.ts` 和专业审计文件未修改，数据库中的任何鱼缸/收藏/来源/专业审核/混养规则未变动。今后若物理合并、迁移别名，需要单独审核每条简介事实与双向ID映射、真实账户持久化的迁移和回滚。

## 可复现的已通过验收

- `node --import tsx scripts/test-aqua-atlas-duplicate-variant-presentation-20261118.ts`：PASS。全486ID保留；28条额外别名不在品系列表；28组逻辑品系计数正确；旧 `sp_0454` 能映射到 `sp_0427`，米虾/孔雀鱼等有真正不同命名的品系保留；图鉴搜索中“大和藻虾”只返回1条结果，且已收藏的旧ID仍能作为搜索目标。
- `npm run -s check:api`：PASS。
- `npm run -s build:web`：PASS，只有既有Bundle大小warning。
- `node scripts/test-aqua-atlas-duplicate-real-chrome-20261118.mjs`：PASS。真正 Google Chrome `390×844` 和 `1440×900` 打开正式 `/encyclopedia?mode=browse`，输入大和藻虾，自动完成项每端1项、结果页每端1张卡、打开详情每端只显示 `No.0427 · 物种档案`，不出现“品系/变种选择”及两个重复缩略图，无React运行错误或数据库写入。
- 来源数据计数、分组输出核验：486 source records、87 groups、28 groups with alias、one Yamato display variant、旧ID `sp_0454` 可解析。新版全部Atlas卡片266个，是按物种/品系组视觉聚合后的卡片数，**不是**266个科学物种。

## 尚未声称的事

- 本轮是**展示层去重**，原始源记录仍保留两条；不是将两个不同来源的科学主张自动合并或给甲壳类增添Reviewed专业混养证据。
- 图鉴之外仍可能存在直接遍历原始`fishData`的其他搜索/列表入口，本轮没有逐一做浏览器全站验收。若其他页面仍重复，应复用同一展示身份/历史ID规则，而不是到处直接删除条目或按图片硬去重。
- 只修改本地；无commit/push、Vercel部署、Production DB写入或删除，不代表用户线上页面已经改变。
