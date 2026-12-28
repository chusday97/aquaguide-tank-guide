# Aqua M2｜批量物种数据授权联系稿（待发送，不等于许可）

核验日期：2026-11-28。适用范围：308 鱼目录、首批真实 95 项直接专业字段缺口。**本文件是联系材料，不代表已发送消息、已经购买或取得授权。** 商业版权授权、科学适用性审核、Field Authority、正式发布是四道独立门禁。

## A｜优先：Seriously Fish（官方 Discord）

官方政策：https://www.seriouslyfish.com/reuse-policy （2026-10-12）
授权联系：https://discord.gg/bAZbcFnzdZ

> Hello Seriously Fish team. I am developing AquaGuide, a source-grounded aquarium care and fish compatibility web tool with approximately 308 catalogued aquatic species. We would like to discuss licensing your curated freshwater species data for an initial 30–50-species pilot and potential later commercial use.
>
> We need exact scientific names and taxon revisions, recommended tank dimensions, temperatures, pH/GH, adult sizes, group-size minima, territorial and predation notes, behaviour/life-stage conditions, citations, review/update dates, and any explicit restrictions on interpreting these as compatibility decisions.
>
> Could you confirm: (1) machine-readable bulk CSV/JSON or API delivery; (2) commercial storage and display, translation, attributed summaries, and use as evidence in our own deterministic compatibility rule engine; (3) permission to store source provenance and update old records, and whether derivative explanatory outputs can be published; (4) coverage for a supplied scientific-name list, licensing tiers/pricing, a small pilot, update cadence and termination terms; and (5) required attribution, third-party exclusions and approval process?
>
> We do not request photographs or claim that overlapping water parameters prove two species safe to mix. We will not ingest restricted data without written permission. Thank you.

**待取得：** 官方答复、签署的许可范围（字段/物种/商用/派生/更新）、价格及数据样例。**目前未联系、未签约。**

## B｜补充：Aqua Life / aquajoy.club（公开作者邮件）

项目：https://github.com/Nepsha1986/handbook-freshwater-fish
README 标称 MIT，但仓库根目录 `LICENSE`、`LICENSE.md`、`LICENSE.txt` 均未发现；网站 https://aquajoy.club/en/terms-of-use 则只允许个人非商用临时查看。仓库 MDX/JSON 不能基于 README alone 入库。
作者公开联系邮箱：nepsha1986@gmail.com（尚未发送）。

> Hello, I work on AquaGuide, a small aquarium care and fish compatibility project. Your public fish handbook has useful structured profiles including Epiplatys annulatus, Kryptopterus vitreolus and Sphaerichthys osphromenoides. Before any reuse, could you clarify whether the README's MIT licence covers the actual content/*.mdx and _info.json fish care records for commercial database use, or only the repository software? The website Terms of Use currently say personal/non-commercial temporary viewing only, and we could not find a standalone LICENSE file.
>
> If commercial reuse is permitted, could you provide the authoritative licence text or written permission covering storage, translation, derived care explanations, source attribution, API/CSV/JSON delivery, updates and excluding photographs? We would start with a small exact-species pilot and independently validate scientific suitability. Thank you.

**待取得：** 明确许可优先级、数据/文章权利归属及允许商业批量使用的正式书面确认；未确认前不复制内容进入正式库。

## C｜已有开放许可候选：TankmateChecker

官方数据许可：https://tankmatechecker.com/terms/
说明：https://tankmatechecker.com/how-we-check/
确证两条同学名家庭水族箱养护页面：
- `sp_0473 / Nannostomus beckfordi / social_behavior`：https://tankmatechecker.com/fish/pencilfish/ ，站方建议群体 **6+**（本轮新增待审核 `minimumGroupSize=6`，**不是正式建议**）。
- `sp_0458 / Kryptopterus vitreolus / social_behavior`：https://tankmatechecker.com/fish/glass-catfish/ ，站方建议群体 **6+**（复用玻璃猫鱼原 Reviewer 的草案，不增加任务或重导两篇论文）。

官网明确宣称自有 species table 和 4,851 pair verdicts 为 CC BY 4.0，并要求署名/回链；鱼图片不在许可范围。**关键风险：**它也说明写作时参考 FishBase（非商用）与 Seriously Fish（需书面许可）；网站自称数据 CC BY 不应自动代替对上游权利的逐字段核验。当前原始 HTML SHA 尚未获取，本地 Mac 直连 TLS 异常；独立科学/记录级权利签核 HOLD。

拟补充的问题：

> Your species table and compatibility assessments are labelled CC BY 4.0. For our source-attributed AquaGuide pilot, could you confirm the group-size minima for Nannostomus beckfordi and Kryptopterus vitreolus are independently authored records fully within your stated commercial data licence, and were not copied from a restricted FishBase or Seriously Fish compilation? Do you provide a versioned JSON/CSV export or field-specific source attribution? We will not reuse photographs or automatically reuse your 'yes' pair verdicts.

## Reviewer 必须处理的科学冲突

`Nannostomus beckfordi` 的实际家庭水族箱推荐因来源而异：
- TankmateChecker：**6+**（本批可商用声明的候选，不等于原始科学阈值）。
- DSS Aquatics：https://dssaquatics.com/resources/species-profiles/nannostomus-beckfordi/：**至少8，10+更理想**（科学对照，仅作阅读，未确认商用许可）。
- Seriously Fish：https://www.seriouslyfish.com/species/nannostomus-beckfordi ：**理想情况下10+**（受限资料，只作对照）。
- FishBase：https://www.fishbase.se/country/CountrySpeciesSummary.php?c_code=328&genusname=Nannostomus&speciesname=beckfordi：引用旧资料 **5+**（受限资料，只作对照）。

不能把任一数值当普遍唯一科学事实。独立 Reviewer 需判断最低要求与更佳福利群体数、来源独立性和缸体/阶段条件；无法一致支持时保留 draft 或缩小适用范围。

**产品出口：** 只有来源最终权利签核、独立科学 Reviewer 同意明确的数值/范围、原 Field Authority 正式批准，才能进入同一两鱼/三鱼真实网页来源与判断、收藏/入缸、保存刷新验收。单独验证任何对配对正向许可的新增依据；不能把群游下限自动当混养安全。
