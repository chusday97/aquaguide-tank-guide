# Aqua 三项 FishBase GH 来源、许可与科学适用性审计｜2026-11-21

**结论：** 三项精确物种的 FishBase 原始网页、结构化硬度、字段级参考编号及当前非商业使用许可均已核对；长期饲养适用性和独立专家字段签核仍未通过。新增已审 GH 0，正向 PairRule 0，不改变入缸授权。

## 一、原始来源与数据合同（3/3）

原审计仅有搜索片段，误以为原站全 403，并把网站许可和旧 API 的版本混在一起。现在对 FishBase Stockholm 官方镜像三页进行真实 HTTP 200 读取，保存每页 SHA-256（不保存整页），并以原有 FishBase fb/v24.07 的 species/refrens.parquet 及 Source Cooperative 远端 stocks.parquet 的 **三行条件过滤**，读出 dHMin/dHMax/dHRef；无整个数据库镜像。

| Aqua ID | 物种与网页 | 硬度及 dHRef | 原始水族书目 |
| --- | --- | --- | --- |
| sp_0013 | [Otocinclus vittatus](https://www.fishbase.se/summary/Otocinclus_vittatus.html) | 2–18 °dH；2059 | Baensch & Riehl，1991，Aquarien Atlas 第3卷 |
| sp_0451 | [Astronotus ocellatus](https://www.fishbase.se/summary/Astronotus-ocellatus) | 5–19 °dH；30491 | Schliewen，1992，Aquarium Fish |
| sp_0475 | [Rhodeus ocellatus](https://www.fishbase.se/summary/Rhodeus_ocellatus.html) | 10–15 °dH；2060 | Baensch & Riehl，1985，Aquarien Atlas 第2卷 |

地图鱼的温度来源 TempRef=1672，与 GH 源 dHRef=30491 **不是同一篇资料**。三条当前网页的数值与 2024 结构化快照刚好一致，不能据此声称全库版本一致。文献题名、作者、版本、物种代码、源 HTML SHA、官方许可页 SHA、源 parquet SHA 和审查门禁详见 `evaluation/product/aqua-fishbase-three-gh-source-lineage-20261121.json`。

复核脚本：`scripts/aqua-fishbase-three-gh-source-lineage-20261121.py`，使用已存在隔离 DuckDB 环境。自动防护：`scripts/test-aqua-fishbase-three-gh-lineage-review-holds-20261121.ts`，已接入 `npm run -s test:compatibility-gh-source-research`。

## 二、使用许可已核实，严守非商业范围

当前 FishBase 官网/Stockholm镜像公开许可为 **CC BY-NC 4.0**，明确允许非商业网站引用 FishBase 数值，条件是 FishBase 署名及原物种页回链；Source Cooperative 的 FishBase 2024 版快照也标注 CC BY-NC 4.0。旧 fishbaseapi.readme 文档仍提 CC BY-NC 3.0，不推翻新站点/本数据快照当前 4.0 许可。FieldGuide 特定作品的“非出版”提示不等于所有 FishBase 数值都禁止非商业引用。

权利边界：此许可不自动覆盖书籍原文、站点图片、第三方改编图鉴或将来的商业化。Aqua 目前为非商业研发，已解决这三项 **FishBase 编纂数字的非商业查阅/使用许可**；正式商用须另得授权。

来源：[FishBase Search](https://www.fishbase.se/Search.php)、[Source Cooperative FishBase snapshot](https://source.coop/cboettig/fishbase)、[旧API许可文档](https://fishbaseapi.readme.io/reference/license)。

## 三、长期饲养 GH 的证据角色仍独立 HOLD

- **小精灵：** 后来英译版水族书籍的对应条目有2–18 °dGH养护环境语境。尚未核对 FishBase 引用的1991原版对应页及各生命阶段适用性；不能自动认定为普适硬边界。
- **地图鱼：** 1992年水族参考书已确定，但确切物种条目页文尚未取得。水质数值不覆盖其成鱼体型、捕食、繁殖或空间风险。
- **高体鳑鲏：** 后来英译版有10–15 °dGH偏好水质说明，同时记载较高硬度环境下的繁殖案例；**不能将15 °dGH作为绝对生理耐受上限**。英文后版不等同1985德文原版，任何后版页面只能是待审核辅助资料。不得复制第三方未经授权重刊的图书正文或图片到Aqua。

FishBase页面把这些字段归入 Environment，底层 dHRef 指向水族书籍；因此既不能把它们自动解释为野外实测范围，也不能直接断言超过范围就一定不安全。要交给独立科学 Reviewer，必须进一步取得原书具体论述或合法的等效专业依据，并**对硬度“推荐范围/适用条件/耐受边界”的语义分层**。只有审核过适用角色与限制的字段才有资格进入正式 SpeciesKnowledge；如果仅证明推荐范围，旧的GH无交集即硬阻断规则不得直接套用。

## 四、验收及未放行事项

- 原始数字 FishBase 网页 3/3 HTTP200，3/3 HTML SHA 已存，版本化 FishBase stocks dHRef 3/3，具体水族书目3/3；非商业数值引用权利有官方文据。
- 独立字段科学审核：0/3；人工饲养长期适用范围尚未获可操作的签核证据。正向科学混养许可=0、新增运行时 GH=0。
- 不调用收费模型、不批量镜像、不写 Production、不处理无关 Dirty 文件，不提交 GitHub 或部署。G3/M0/Production 原阻断仍有效。
