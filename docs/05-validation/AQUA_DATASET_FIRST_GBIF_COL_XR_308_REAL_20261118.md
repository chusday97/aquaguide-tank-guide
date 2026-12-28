# Aqua 数据源优先接入 · GBIF/Catalogue of Life XR 全目录实测 · 2026-11-18

## 产品结论：不再为物种目录逐篇搜文章
**已实际打通官方结构化数据库，不是只完成文档规划。** Aqua 本地现有486目录对象；fish-only混养域308对象；本轮对这308个对象运行同一条GBIF / Catalogue of Life XR v2物种数据源匹配程序，用直连API结果而非Qwen或网页逐段摘抄。正式运行时已有Reviewed物种/混养事实没有被覆盖，任何品系、捕食、繁殖阶段、群养、空间或特定混养许可没有因这次分类学匹配自动升级。所有操作均在本地，不涉及GitHub、Vercel或Production。

## 一、真实数据源与管线
- 官方GBIF COL XR身份接口：`GET https://api.gbif.org/v2/species/match?scientificName=...&checklistKey=7ddf754f-d193-4cc9-b351-99906754a03b`；选用2026年已推荐的Catalogue of Life Extended Release，而不是项目早期`/v1/species/match`整数Key。使用**原Aqua物种ID**，**无人工重命名**。
- `src/services/compatibility/gbif-col-v2-dataset.service.ts`做严格结构化字段解析：只有当前scientificName两词合法、COL返回`EXACT + ACCEPTED + SPECIES + confidence≥95 + exact canonical name`、且属真实鱼类分类时才列为`exact_taxon_candidate`。GBIF本身是分类身份候选，不是Aqua物种养护事实审稿、品系证明或加鱼许可。
- `scripts/aqua-dataset-first-col-xr-batch-20261118.ts`做真实GBIF V2查询、物种ID绑定、重用同一基础学名及7日缓存。每条原始JSON存在`evaluation/product/aqua-dataset-first-gbif-col-xr-cache-20261118.json`，保留取回时刻、GET请求、响应原文内容、SHA256及结构化匹配结果。重复全目录运行**0次**新网络调用；不再每次AI搜索或请求出版社原文。
- 完整已取源报告：`evaluation/product/aqua-dataset-first-gbif-col-xr-all-308-20261118.json`；30种典型鱼先导样本`evaluation/product/aqua-dataset-first-gbif-col-xr-pilot-30-20261118.json`。
- 结构校验：`scripts/test-aqua-dataset-first-gbif-col-v2-20261118.ts`测试精确学名、鱼类血统、同物异名/低置信度/类群不匹配和var./sp.禁自动提升。`scripts/test-aqua-dataset-first-full-308-snapshot-20261118.ts`逐一检查全部308个Aqua ID、145个外源原始JSON SHA及拟存的身份候选、资料许可和绝不自动放行混养。

## 二、308鱼对象实际结果
| 指标 | 实测 |
|---|---:|
| 现有fish-only目录对象 | 308 |
| 真正不同的待查询基础学名 | 145 |
| 已收到外部数据响应并本地缓存的学名 | 145 |
| GBIF COL XR严格精确基础种匹配候选 | **107** |
| 品系/商品名或本项目原身份HOLD的对象 | **192** |
| 同物异名、分类口径等待人工核对 | **9** |
| 最终外部请求仍不可用 | **0** |
| 192个HOLD对象中已有COL**基础种候选**但绝未继承品系属性 | **162** |
| 尚无可核基础种提示的HOLD对象 | **30** |
| 新增已审核养护生物字段、修改物种身份、允许新配对 | **全部0** |
- 特别注意：192个身份/品系HOLD不等同此前独立审计中的91个正式identity boundary HOLD；其中很多只是学名中`var.`、`sp.`等非精确种名或商品品系。
- 两个典型物种正式源匹配：`sp_0017 Apistogramma agassizii` → COL XR TaxonKey `FN9R`，99%；`sp_0436 Poecilia reticulata` → `4KSF6`，99%。`sp_0016 Mikrogeophagus ramirezi var. Gold`和`sp_0021 Amatitlania nigrofasciata var.`不会因基础种相符而被“身份核验通过”。
- GBIF分类学对9个属/学名状态存在差异，保持手动复核，例如`Helostoma temminkii`、`Hemichromis bimaculatus`、`Pseudobagrus fulvidraco`、`Sahyadria denisonii`，不自动改写用户收藏/记录/历史的Aqua ID。

## 三、真正的专业水族养护数据源怎么接入（而非回到网页摘录）
1. **GBIF/COL XR：已接入并实测。** 适用学名、分类、接受名、外部taxonKey。它本来就**没有**“建议鱼缸长宽高、群养、捕食对象、繁殖期领地、阿卡西×孔雀鱼是否安全”等养护业务字段，不能拿它填生物学缺口。
2. **FishBase / SeaLifeBase的rfishbase 5：现有真实结构化Parquet源**（官方文档：`https://docs.ropensci.org/rfishbase/`；Source Cooperative存储`https://data.source.coop/cboettig/fishbase/fb/v24.07/parquet/species.parquet`）。官方文档声明按`fb_tbl("species")`、`SpecCode`关联成年长度等数值，生态/繁殖/life stage在不同表。**关键授权区别：rfishbase软件CC0，不代表FishBase数据CC0；FishBase官网2026声明CC BY-NC 4.0**。本地对Source Cooperative Parquet的HEAD连接曾`UND_ERR_CONNECT_TIMEOUT`，没有取到并验证实际表，也未把受限表复制进Runtime。下一项应先**验证Parquet可读与合法使用范围**，再做字段/单位/数据版本匹配；商业展示先取得相应授权。
3. **Seriously Fish的专业观赏鱼饲养档案**：其2026-10-12官方使用政策明确商业产品即使只转载pH/温度/成体尺寸也需书面许可，species数据授权可申请（`https://www.seriouslyfish.com/reuse-policy`）。不再按几十篇网页做另一个私有手工资料库，**应申请结构化资料许可或约定批量导出文件**，优先得到温度、水质、群体、领地和空间这些真正产品字段；拿到许可才能导入。
4. **授权数据独立字段表**：后续任一数据源接入必须带`provider/dataset/version/license/externalSpeciesId/unit/lifeStage/conditions/rowRef/snapshotHash`，已审字段保留，不覆盖更可信来源；来源相互冲突且会影响安全时再做独立Reviewer核验，**不是先把所有数据库字段重新拿Qwen逐字审核一遍**。

## 四、旧计划哪些被替代
- 上一个“308鱼×8字段有1193未就绪、50个目标字段待扩资料”是**已有知识库审核缺口，不等于50个都必须再逐篇读文章**。先连接可合法复用的结构化专业源，看这些字段能解决多少。
- 21条已审核pair规则中18条为间接`rule_inference`、3条`pair_rule`。分类学库查到了学名**不等于**它能输出成年孔雀鱼与阿卡西短鲷的真实捕食、生命周期或入缸安全；这部分要由结构化养护/生态事实与确定性兼容引擎继续负责。
- 缺少年幼阶段特定捕食数据时仍HOLD，但不再回到默认逐篇资料生成。基础种事实在合法范围内可做通用规则、品系差异才需要独立验证。
- G3问答门禁独立且仍BLOCKED；此次不以数据库身份匹配宣称RAG内容质量PASS。

## 五、核验
- 真实COL XR 30种试验：24精确、4保留品系/身份HOLD、2分类争议，**27个实际网络请求成功**。
- 完整308目录共需145个不同种名，实际已命中145个响应，保留响应SHA/时间/数据集检索；重跑可用本地缓存避免模型与网页费用；最终107精确、192HOLD、9分类争议、0不可访问。所有外源匹配是非权威候选，只读无数据库写入。
- 适配器纯函数、完整快照SHA/重试缓存/禁止自动品系继承、许可分界与API TypeScript检查见脚本测试。
- 还**没有**拿到授权的FishBase生物生态字段本地表和Seriously Fish合法商业结构化资料；因此新增养护关键事实0，专业混养全库完成度不变。**用户要求的路线纠正已经实际执行到结构化学名/身份层，但养护事实入库仍需合法数据源接线。**
