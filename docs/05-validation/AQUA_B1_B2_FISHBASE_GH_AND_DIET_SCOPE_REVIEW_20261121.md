# Aqua B1/B2 · 308鱼差分后的GH与摄食来源适用性核验｜2026-11-21

> **修订结果：** 15/15 GH来源数值核对、10鱼56条食物记录源分类均保留；本次修复了遗漏的2026-11-18原始论文核验交接及9条同书目同范围的来源级疑点。**来源事实PASS不等于正式科学Reviewer批准；正向入缸权限为0。**

## B1：15条GH逐页核验和现行学名校对

- **15/15**：FishBase官方物种页数值与来源版本 `fb/v24.07` 的GH一致，并有原始HTML-SHA、页面URL、单字段 `dHRef` 及书目记录。
- **13/15**当前网页显示的学名与Aqua一致；其余两条由FishBase同一个 `SpecCode` 的原始异名表核证为**旧名→现接受学名**：
  - 月光鼠：`Corydoras hastatus` → `Gastrodermus hastatus`，`SpecCode=12178`，[FishBase Nomenclature](https://www.fishbase.se/Nomenclature/12178)；[Eschmeyer’s Catalog](https://researcharchive.calacademy.org/research/ichthyology/catalog/fishcatget.asp?spid=5903)亦采用新名。
  - 红眼灯：`Moenkhausia sanctaefilomenae` → `Bario sanctaefilomenae`，`SpecCode=10674`，[FishBase Nomenclature](https://www.fishbase.se/Nomenclature/10674)；[2024系统分类研究](https://doi.org/10.1093/zoolinnean/zlae101)提供对应属名变更依据。
- **4组文献/15字段：** `dHRef 30491` 10个、`13371` 2个、`2059` 2个、`2060` 1个。由于尚未取得源书中逐物种原文及生命周期条件，不能判断这些区间是否是最佳饲养区间或硬性耐受上限。所有15条 `bookSpecificSpeciesPageVerified=false`、`allowedToPatchReviewedGH=false`。
- **来源级重复疑点：** 其中9条生态差异较大的物种具有**完全相同**的`dHRef=30491`与`GH 5–19 °dH`。这不是已证实的数据错误，也不是9条独立科学审核；统一标为`HOLD_REPEATED_BOOK_RANGE_NO_SPECIES_SPECIFIC_HARD_LIMIT`。其余6项仍按原书具体物种/阶段审核。不能把重复硬度范围直接变成9个硬性冲突阈值。
- 许可：FishBase非商业数值使用`CC BY-NC 4.0`、署名并回链；源书全文、照片及商业授权不在此范围。学名更新不更改 Aqua 物种固定ID/已存收藏/鱼缸身份。

## B2：10种鱼56条真实食物记录，源语义分三组

数据来自本地合法FishBase`fooditems.parquet/refrens.parquet`的56条原始分类及其阶段；**此外本轮修复了遗漏的既有原文审核结果**：`aqua-fishbase-four-prey-independent-source-review-20261118.json`已有4条精确源行审核，其中2条`Ref118437`已经核过原始出版PDF（PDF SHA固定），另2条仍无直接原文。此复用不是新一轮独立模型/科学Reviewer批准。

| 实际资料类型 | 物种 | 科学处置 |
|---|---|---|
| **3条植物/碎屑饮食** | 黄倒吊、国旗飞凤、雪球异型L102 | 仅有藻、碎屑、种子等饮食数据；**从捕食审核主线转为营养资料待审**，不能凭未发现吃鱼记录证明安全 |
| **6条无脊椎或未确定猎物** | 蓝倒吊、红眼灯、玻璃拉拉、钻石灯、企鹅灯、人字蝶 | 只能按具体无脊椎分类与捕食者阶段审核，不能直接证明鱼鱼配对 |
| **1条胃内容物鱼卵/鳞片观察** | 公子小丑 | **已核原始论文**Khoo等2018 `Ref118437`：胃内确有鱼卵、鳞片；作者怀疑与护卵行为有关，**该解释本身也是假设**。不能据此断言主动捕食鱼卵、吃其他鱼鱼卵或鱼鱼配对不安全；仅是有限场景的胃内容物观察 |

对这10种鱼，能核验具体鱼类猎物的 `PreySpecCode` 均为空。**没有具体捕食证据 ≠ 不存在捕食风险，更不等于正向混养许可**。两个共享飞凤鱼来源SpecCode的目录条目仍身份HOLD，不混进上述10个已确定身份的审核。
- **避免重复审核**：复用此前针对原PDF的源证核验（SHA `009c626028db1b085414f8b11dd3c94348ac46e8383007de09239e0c54655430`），与FoodItems的`autoctr`、`FoodsRefNo`、`SpecCode`、食物标签及阶段逐项同源校验：4/4旧记录接回、2/4可由全文验证胃内容物观察；1条`shrimps`及1条`Alpheus sp.`原论文具体语义仍未获原文支持，保留HOLD。原研究在**[JCU ResearchOnline](https://researchonline.jcu.edu.au/84582/)**有作者授权存档，`CC BY-NC-ND 4.0`，仅保存短事实摘要和SHA，不复制PDF正文。

## B1/B2交接及验收

本批保留原25个`taskId`，依据现有源审结果修正交接：**B1重复书目/相同GH区间9项、其他GH6项；B2植物碎屑营养3项、无脊椎/未定猎物6项、胃内容物（鱼卵+鳞片）但原因不明1项。** 全部`reviewApproved=false`。既有50项历史审核队列、308物种ID、正式水质和配对门禁不变。

- **机器证据：** `evaluation/product/aqua-b1-b2-gh-and-diet-field-scope-review-20261121.json`；包含来源摘要、逐页HTML SHA、两处异名原网页SHA、原始摄食行的源分类/阶段/书目Ref及审核角色。
- **Reviewer交接 CSV：** `evaluation/product/aqua-b1-b2-scientific-review-handoff-20261121.csv`；全25项 `reviewApproved=false`。
- **验证命令：** `npm run -s test:compatibility-b1b2-source-scope`（本地无网络审核回归）。必须明确检查9条同ref同GH的HOLD、原论文SHA和4条旧审核记录复用、2条可支持胃内容物但不是主动捕食、公子小丑旧风险类目不得回退、25条任务ID与正式权限均不变。需要重核网页时才独立发起源查询，不为测试重复访问出版社页面。

**结论：** B1/B2来源及风险角色筛分PASS；长期养护字段的独立科学审核、具体鱼鱼正向许可仍无新增（0），G3/M0/Production保持BLOCKED。未Git提交、推送、发布、清理Dirty或写入用户/生产数据。
