# Aqua｜正向混养新组合候选及科学授权阻断（2026-11-21）

## 结论
响应产品决策：不再为红绿灯×孔雀鱼、宝莲灯×荷兰凤凰调整阈值；改从已审单物种事实中筛温度、pH、GH有实质交集、行为风险低、原来源直接提及两鱼的其他组合。本轮**候选发现PASS，正向科学准入BLOCKED**。保留21条已审PairRule中0 compatible，不修改Domain/入缸许可。

## 真实本地发现
- 486个目录条目中11个满足严格已审单鱼字段要求（其余475项是筛选不符合，不代表危险）；11种形成29个有内部数值交集的组合，不等于29个已审安全配对。
- 在2篇原Publisher页面定位3条短直接配对关系锚，保留原URL、原文SHA及短摘录，不保存第三方全文。3组都只有来源直接“提及同伴”，尚没有跨成鱼/幼鱼、繁殖、群体、空间的完整正向证据。
- 喷火灯 `Hyphessobrycon amandae` × 精灵鼠 `Corydoras pygmaeus`：22–26°C、pH6.4–7、GH1–8 dGH；最低群体8+6；[AquaInfo 原Publisher](https://aquainfo.nl/en/article/hyphessobrycon-amandae-ember-tetra/) 提及Pygmy Corydoras，精灵鼠既有全量测试故障和幼体脆弱性仍HOLD。
- 喷火灯 × 金三角灯 `Trigonostigma heteromorpha`：21–28°C、pH5–7、GH1–10 dGH；最低8+8；同一AquaInfo页面提及Harlequin Rasbora；原文俗名到学名仍需独立审核。
- 白云金丝 `Tanichthys albonubes` × 斑马鱼 `Danio rerio`：18–22°C、pH6–8、GH5–19 dGH；最低10+8；[Fishkeepers Handbook原Publisher](https://fishkeepershandbook.com/temperate-fish/white-cloud-mountain-minnow-care/) 提及Zebra Danios，仍需水温/活动习性/两群空间/繁殖阶段审核。
- [AquaInfo使用条款](https://aquainfo.nl/en/terms-and-conditions/)不授予任意复制再发布权；第三方许可独立HOLD。来源建议不是科学签核。

## 审核失败证据与下一步
- 独立ModelScope Qwen3.5请求已落盘账本；结果`REVIEW_FAILED_CLOSED`／`REVIEWER_MODEL_TRANSPORT_OR_TIMEOUT_UNVERIFIED`，没有有效原始响应，可能已计费，**禁止旧请求自动重发**。请求账本`sourceIDs=[null,null,null]`，这是当前证据追踪的已观察到的字段映射缺口；新请求前需修正映射，旧账本不得倒填伪造。
- `node --import tsx scripts/test-aqua-new-positive-sourced-pair-evidence-holds-20261121.ts`与`npm run -s test:compatibility-service`本轮真实exit0，仅证明来源候选的安全HOLD门禁和原Domain权威未被绕过。
- 机器证据：`evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json`、`aqua-new-three-pair-direct-source-mentions-20261121.json`、`aqua-new-three-pair-independent-review-queue-20261121.json`、`aqua-new-three-pair-review-request-ledger-20261121.json`、`aqua-new-three-pair-independent-review-result-20261121.json`、`aqua-new-positive-pair-science-hold-acceptance-20261121.json`，均位于`evaluation/product/`。
- 下步严格按原文对象/条件、精确物种身份、成鱼/幼鱼、繁殖、总群体空间、授权许可→独立Reviewer有效回执→专业PairRule签核→真实鱼缸实际条件与Domain独立入缸许可逐层审核。可先审核喷火灯×金三角灯，**仅是验证顺序，不是更高安全性声明**。旧Pygmy Cory、G3/M0/Production保持BLOCKED。本地only，未commit/push/deploy/Production写入。
