# Aqua P0｜两组常见鱼—鱼组合科学核验与正向许可决策（2026-11-21）

## 结论

**证据与独立模型字段级关系审核已完成；两组均判定不符合本轮正向PairRule许可条件。没有新增正向规则、没有放行入缸，也没有修改现有21条已审规则。**

本阶段只针对 `sp_0431 × sp_0436` 和 `sp_0432 × sp_0448`，不引入第二套知识库，不重新0-1搜集486物种，也不把已审Source Profile当成直接pair相容。所有日期、金额和API均不涉及发布。

- 审计依据：Aqua现有 `fishData` 学名、`getReviewedSpeciesKnowledgeForFish` 已审核环境水质、GH、群体、繁殖、空间与相关sourceIds；原先的 `evaluation/product/aqua-direct-pair-independent-review-queue-20261121.json` 和 Reviewer回执。
- 原始来源真实核对：3篇原Aquarium Co-Op文章，5个相关段落（直接配对×2，荷兰凤凰理想温度×1、护卵护域×1、卵受害风险×1）相应段落原文SHA-256不变；不长期储存完整网页或完整文章原文。
- 本轮新独立跨来源字段审核：独立 `Qwen/Qwen3.5-35B-A3B` 真实调用一次，HTTP200，约30.3秒，模型对**两组均为 `conflict`**，声明`recommendPositivePairRule=false`。此回执只审核已给的已审字段和短原文锚，不等于模型独立核实了网站全文，也不能替代专业科学签核或实体入缸许可。旧“孔雀鱼×红绿灯”source-only请求丢失回执保留不可自动重试；本次请求是不同的**两组跨字段比较审查**，有独立请求SHA、预先持久化任务账本和成功保存的原始模型响应。

## 字段级审查一：红绿灯 `Paracheirodon innesi` × 孔雀鱼 `Poecilia reticulata`

| 核验轴 | 已审精确数值/行为证据 | 许可意见 |
|---|---|---|
| 身份 | `sp_0431` 红绿灯／`sp_0436` 孔雀鱼；两者都是目录标准学名，身份通过。 | 身份PASS，但不等于配对PASS |
| 水体 | 红绿灯淡水；孔雀鱼有淡水/半咸水两个已审生态类型 | 有共同淡水范围，仅适用范围重叠 |
| 水温 | 红绿灯20–26°C，孔雀鱼18–28°C，交集20–26°C | 有交集但非科学配对许可 |
| pH | 红绿灯5–7，孔雀鱼7–8，**只有pH 7的边界交点** | 只有单个边界值，不能声称稳定适养交集 |
| 总硬度 | 红绿灯1–2 dGH，孔雀鱼9–19 dGH，**没有交集** | **P0硬冲突：当前已审资料无法给出共同长期GH条件** |
| 群养 | 红绿灯至少8条、孔雀鱼现有reviewed Profile最低5条；现实数量未知 | 需要实际鱼缸两组数量与体积核查 |
| 成年/幼体 | Aquarium Co-Op孔雀鱼文章提及红绿灯是peaceful tankmate；**没有对成鱼、卵、幼鱼每个阶段的配对安全作直接证实** | HOLD |
| 求偶/繁殖 | 孔雀鱼已有追逐求偶行为；保育幼鱼/仔鱼风险另待直接组合审核 | HOLD |
| 空间 | 红绿灯已审最低60cm缸长、孔雀鱼45cm；不能把分别满足最低长度当成两群混养总容量 | HOLD，真实鱼缸未核 |
| 来源 | [Aquarium Co-Op: Guppy Care Guide](https://www.aquariumcoop.com/blogs/aquarium/guppy-care-guide)明确提及neon tetras；已审FishBase环境字段和Seriously Fish行为字段保留原ID | “建议同伴”仅能证明有限来源表述，不能覆盖GH冲突 |
| Reviewer | 第一次source-only调用后脚本错误未保留回执，标记POST_CALL_RESULT_LOST/禁止自动重试；本次**新范围**字段Reviewer给`conflict` | **正向许可不通过** |

**最终科学处置：`HOLD_NO_GREEN`。** 这不是“在任何个体条件下绝对无法共存”的断言，而是当前已审资料、未解来源差异下，不具备可核验的长期共养正向许可。不能通过放宽PH/GH范围为它制造“兼容”。

## 字段级审查二：宝莲灯 `Paracheirodon axelrodi` × 荷兰凤凰 `Mikrogeophagus ramirezi`

| 核验轴 | 已审精确数值/行为证据 | 许可意见 |
|---|---|---|
| 身份 | `sp_0432` 宝莲灯、`sp_0448` 荷兰凤凰，标准学名均可对齐；German blue ram是该种的一种商业颜色型，不等于任意形态/品系安全 | 标准学名PASS，特殊商业品系需另审 |
| 水温 | 宝莲灯已审FishBase23–27°C，荷兰凤凰已审27–30°C，**只有27°C这个边界交点** | **P0：不是已证实的长期共同适养温度区间** |
| 外部来源范围差异 | Aquarium Co-Op宝莲灯指南写23–29°C，但Aqua当前已审FishBase是23–27°C；Aquarium Co-Op荷兰凤凰文章理想水温为29–30°C | **必须保留Publisher适用对象和“常规/理想”差异，不能用较宽值悄悄覆盖现有Reviewed字段** |
| pH | 宝莲灯4–6，荷兰凤凰4–7，交集4–6 | 有数值区间，但非独立配对证明 |
| 总硬度 | 宝莲灯5–12 dGH，荷兰凤凰1–10 dGH，交集5–10 dGH | 有数值区间，仍需各自来源适用性和野生/人工品系复核 |
| 群养 | 宝莲灯至少8条；荷兰凤凰以成熟配对为主，不应将“无minimumGroupSize数值”误当“可独养无需空间” | 需要用户实际群数和繁殖状态 |
| 成年/幼体 | 宝莲灯Article提到“fully-grown cardinal”针对的是七彩神仙/神仙鱼，**不能自动迁移成荷兰凤凰成鱼安全证明**；鱼苗和卵风险没有直接长期配对验收 | HOLD |
| 繁殖护域 | 荷兰凤凰已审繁殖攻击强度为medium，成鱼繁殖会护卵护幼；原Publisher文章也提到社区缸护卵护域/鱼卵被别鱼吃 | **繁殖期单独的行为风险条件未通过** |
| 空间 | 两种各自已审最小缸长60cm左右；原Publisher说荷兰凤凰pair社群缸20gal的示例不表示所有混养组合足够 | 真实鱼缸需容量和底面积核验，HOLD |
| 来源 | [Aquarium Co-Op: Cardinal Tetra](https://www.aquariumcoop.com/blogs/aquarium/cardinal-tetra)、[German Blue Ram Care](https://www.aquariumcoop.com/blogs/aquarium/ram-cichlid-care-guide)、[Seriously Fish: Ram](https://www.seriouslyfish.com/species/mikrogeophagus-ramirezi)、[FishBase: Cardinal](https://www.fishbase.se/summary/Paracheirodon-axelrodi.html) | 不是同一类别的“养护建议、温度容忍、长期安全”证据 |
| Reviewer | 先前单来源Reviewer为`partial`；本次新跨字段Reviewer为`conflict`（温度边界/护域/未知空间及繁殖情境） | **正向许可不通过** |

**最终科学处置：`HOLD_NO_GREEN`。** 不能把“很多人这样搭配”改写为“任意宝莲灯+荷兰凤凰已验证安全”；对真实个体的长期适养仍需明确适用条件及独立审查。

## 来源使用权与科学许可分层

- [FishBase](https://www.fishbase.se/) 2026-06版本网站声明 **CC BY-NC 4.0**，非商业研究/再利用需署名、链接；不能把非商业许可视为商业部署许可。
- [Seriously Fish 官方重用政策](https://www.seriouslyfish.com/reuse-policy)：个人阅读及少量署名短引可以；在商业产品／数据库中使用包括温度、pH等数值资料需要事先书面许可；目前**未取得**书面商业许可，不保存物种页面的大量原文。
- [Aquarium Co-Op 官方服务条款](https://www.aquariumcoop.com/policies/terms-of-service)：无法验证为Aqua批量结构化再发布取得明确授权，故仅保留页面链接、短引定位和原始段落SHA；产品商业复用另行做许可核查。

所有源的“Reviewed”仅是**各自已批准的原始字段**，不是自动承认新的pair科学关系；即使独立模型输出完全支持，也还需要科学关系范围专业签核、来源使用许可、行为与繁殖负例、真实鱼缸数量和GH/水温等核查，最后另行授权发布和实体操作。

## 实际证据文件和可重复验收

- `scripts/aqua-two-pair-dimension-scope-science-audit-20261121.ts` → `evaluation/product/aqua-two-pair-fieldwise-science-license-audit-20261121.json`：复用已有4个物种8维Reviewed字段，来源ID绑定、交集与边界/无交集自动计算、原文候选与reviewed分离。
- `scripts/aqua-two-pair-original-publisher-recheck-20261121.py` → `evaluation/product/aqua-two-pair-publisher-paragraph-recheck-20261121.json`：3篇原Publisher真实抓取、5段原文SHA一致，第三方HTML不持久化；测试首次因大小写比较失败，仅修复比较器后真正PASS。
- `scripts/aqua-two-pair-independent-science-review-20261121.ts` → `evaluation/product/aqua-two-pair-independent-science-review-attempt-20261121.json`、`evaluation/product/aqua-two-pair-independent-science-review-raw-20261121.json`、`evaluation/product/aqua-two-pair-independent-science-review-receipt-20261121.json`：独立ModelScope新任务唯一请求SHA，**计费请求之前落盘**，原答先落盘再解析；真实HTTP200/约30307ms，两个`conflict`/无GREEN。
- `scripts/test-aqua-two-pair-independent-science-scope-20261121.ts` → `evaluation/product/aqua-two-pair-dimensioned-independent-science-acceptance-20261121.json`：原文哈希、两组合10项行为风险/环境/权属断言、独立模型收据SHA、旧provider未重发、伪造Reviewer正向标记负例仍不放行。
- 历史原21条PairRule仍0正向，无Git提交或部署。既有`test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts`和`test:compatibility-service`、`check:api`均EXIT0。P2真机性能、全量历史Pygmy Cory FAIL及RAG G3/M0/Production BLOCKED依旧不变。

## 后续P0

这一轮的**两组科学审查有明确裁定（不能正向批准）**，不是单纯“找不到来源”；后续不应该继续反复让同一模型换话术。要扩大正向覆盖，下一批应改从**更多在Reviewed条件下存在实质共同水温、pH、GH范围且具有明确双物种搭配来源的组合**筛选，优先非领地、非捕食的同域组。相应来源需要独立批量证据审核、原文条件评估、生命周期与真实鱼缸入缸权限分离；审批结果仍写入唯一Domain PairRule权威而非另建一套假评分。
