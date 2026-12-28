# Aqua · 首发 GH 来源/许可与个人鱼缸/iPhone 验收门禁（2026-11-21）

**性质：本地研究与字段候选，非已审核水质事实、非科学正向许可。** 根 Authority 继续为唯一项目状态权威。

## 1. 关键统计口径与科学边界

固定首发 `src/data/compatibility-launch-cohort.ts` 的30条对象实际为 **26种鱼 + 4种无脊椎生物**。GH尚缺已审字段的12项，实际为 **8种鱼 + 4种无脊椎**；之前将其统称“12种鱼”不准确。本轮无GH实际审核升级、无PairRule正向批准。

机器可核验的来源研究候选：`scripts/audit-aqua-launch-gh-source-candidates-20261121.ts`，每条记录catalog ID、学名、来源URL、读到的GH单位和范围、引用权限、不适用条件、直接来源SHA是否已得到、Reviewer状态。测试：`scripts/test-aqua-launch-gh-source-candidates-safety-20261121.ts`。**候选资料不接入运行时SpeciesKnowledge或入缸规则。**

## 2. 首发12项逐条GH线索

以下全部 **PENDING**，仅3项物种在FishBase有精确学名环境dH原始数据的搜索索引线索；原文直取受403限制，未取得原始SHA。野外环境硬度也不能直接当人工长期饲养最适区间。

| Aqua对象 | 候选来源及GH线索（不是已审核字段） | 关键阻断 |
| --- | --- | --- |
| `sp_0013` 小精灵 Otocinclus vittatus | [FishBase](https://fishbase.org/summary/SpeciesSummary.php?id=50462&lang=scchinese) 2–18 °dH | 精确物种；原文/许可证版本/饲养适用性待审 |
| `sp_0451` 地图鱼 Astronotus ocellatus | [FishBase](https://www.fishbase.org/summary/Astronotus-ocellatus) 5–19 °dH | 精确物种；原文/饲养适用性待审，捕食和空间不因GH解决 |
| `sp_0475` 高体鳑鲏 Rhodeus ocellatus | [FishBase](https://www.fishbase.org/summary/4784) 10–15 °dH | 精确物种；镜像限制出版，发布许可需核实 |
| `sp_0016` 金波子 | [FishBase 基种](https://www.fishbase.org/summary/Mikrogeophagus-ramirezi) 5–12 °dH | Gold品系不自动继承基种 |
| `sp_0021` 迷你鹦鹉鱼 | [Seriously Fish 基种](https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/) 5–25 °dGH | 商品品系身份不明＋批量许可未知 |
| `sp_0049` 珍珠赤雷龙 | [Aqua-Pedia](https://www.aqua-pedia.com/en/species/channa-asiatica-chinese-snakehead) 4–15 °dGH | 有其它来源给出不同范围、使用许可未核 |
| `sp_0224` 白金雷龙 | [Seriously Fish 基种](https://www.seriouslyfish.com/species/channa-argus) 5–25 °dGH | Platinum品系适用性不得自动继承 |
| `sp_0459` 黑壳虾 | [AquaInfo](https://aquainfo.nl/en/article/neocaridina-davidi-cherry-shrimp/) 4–8 °dH | 培育群体/野生型适用性、无脊椎审核域及许可 |
| `sp_0001` 极火虾 | [Akvaryum Hobici](https://akvaryumhobici.com/en/species/red-cherry-shrimp) 6–15 °dGH | 品系身份、无脊椎审核域及许可 |
| `sp_0002` 水晶虾 | [Aquendium Crystal Red](https://aquendium.com/species/crystal-red-shrimp/) 1–6 °dGH | 目录只写Caridina cantonensis var.，不可认定就是Crystal Red |
| `sp_0428` 斑马螺 | [Atlarium](https://atlarium.bio/en/catalog/invertebrates/neritina-natalensis) 8–20 °dGH | Neritina/Vittina学名及商品实际身份未核 |
| `sp_0258` 糖果KOI斗鱼 | [FishBase 基种](https://www.fishbase.org/ComNames/CommonNameSearchList.php?CommonName=Combatente) 5–19 °dH | Koi品系GH继承缺独立范围审核 |

**来源许可：** FishBase官网公开页宣称CC BY-NC 4.0，API文档仍写CC BY-NC 3.0；部分镜像又写仅限个人/课堂内部、不供出版。采用最保守原则：可研究并记录来源链接，但在确认具体接口、版本、署名和下游再分发范围之前，不直接向公开产品发布字段。Aquarist Atlas官方Facts API不承诺GH，且禁止未经许可复刻整套编纂数据；本轮未镜像其数据。GBIF主要用于学名，不是GH最适养护范围授权。二手水族来源未确认数据复制许可时，也不能自动升为reviewed。

**独立字段审查门禁：** exact taxon及品系身份 → 原始来源和SHA → 原始硬度单位与上下文（环境观察还是长期适养）→ 具体源许可及署名 → 独立Reviewer批准单字段。仅此字段的通过仍不构成鱼鱼组合“可以混养”授权；还须独立配对来源、行为/捕食/阶段、群体和实缸空间水质核验。

## 3. 真实个人数据与物理设备核查

经连接Browser只读读取当前正在打开的AquaGuide `127.0.0.1:3135/compatibility` 页面，UI显示「我的鱼缸 1」「原住鱼0」「容量、水温待记录」，正在测试孔雀鱼×白云金丝。这是用户实际窗口的现有可见文本，而不是用户已保存三鱼记录；不能以此宣称个人真实三鱼已读回或新字段发挥作用。没有直接读取用户浏览器本地存储，未覆盖数据。

macOS此前原生Safari WebDriver曾用**隔离的合成三鱼缸**通过保存→刷新→GH负向门禁→右侧栏显示；不等于实体iPhone。当前执行环境检测不到可用`xcrun devicectl/simctl`；物理iPhone Safari验收=**NOT TESTED**。不模拟造假，不从未授权的个人浏览器配置中偷取数据。

## 4. 验收与开放项

本地研究/安全测试必须确认12缺口对齐、8鱼4无脊椎、3个精确学名FishBase候选、9项其他HOLD，且全部`allowedInRuntimeKnowledge=false`，`approvedAsPositiveCompatibilityProof=false`，运行时新增已审GH=0，正向规则=0。

下一步优先审核3条FishBase精确物种的原文许可与饲养适用性；9项按品系身份/无脊椎域/专业来源授权分别推进。真实个人鱼缸、实体iPhone、G3、M0和Production仍未通过各自验收门禁。未Git提交、推送、部署或生产写入。
