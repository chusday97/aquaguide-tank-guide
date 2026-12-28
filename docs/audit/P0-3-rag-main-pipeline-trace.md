# P0-3 RAG 主链路与检索模块调用链追踪

- **审计时间**：2026-12-28
- **结论**：线上主链路是 **「关键词基线检索 + 20+ 专题硬编码守卫 + 外部证据/百炼」**；`retrieval.vector` 与 `retrieval.rerank` **未接入主链路**（调用次数 = 0，仅在影子链路与实验脚本中使用）。

## 真实调用链

```text
POST /api/v1/aquarium-qa/ask (apps/api/src/routes/aquarium-qa.ts)
  ├── (命中已审核本地条件) -> answerAquariumReviewedSourceApiLocal
  └── (主链路) -> answerAquariumQuestion (apps/api/src/aquarium-qa-answer-service.ts, 3,310 行)
        ├── 1. 领域分类 & 意图识别 -> retrieval.baseline.ts (classifyAquariumQaDomain / runAquariumKeywordBaseline)
        ├── 2. 专题硬编码分流 (11+ 独立 guidance/triage/scope 模块)
        │      ├── 症状分诊 (aquarium-symptom-triage.ts)
        │      ├── 养护指南直出 (aquarium-qa-care-grounded-rail.ts / routine-guide-first-answer.ts)
        │      ├── 设备/环境专题 (加热棒过热、停电、无水流、滤桶异响、水草破洞、缸壁白虫、鼠鱼吐气、浑水无试纸...)
        │      └── 缺证据兜底 (aquarium-qa-missing-evidence-next-step.ts)
        ├── 3. 外部证据补全 -> aquarium-qa-external-evidence-provider.ts (百炼)
        └── 4. 输出闸门 -> aquarium-qa-v2-claim-verifier.ts / final-claim-admission.ts / provisional-action-safety.ts
```

## 影子链路（未接主路由）
- `apps/api/src/aquarium-qa-v2-shadow.ts`（901 行）引用了 `retrieval.vector.ts` 和 `retrieval.rerank.ts`，但 `routes/aquarium-qa.ts` 与 `aquarium-qa-answer-service.ts` 均未调用它。

## 对 P3 的直接裁定
1. 先不动检索算法，先把上述 11+ 个专题硬编码模块的触发条件与期望行为回填到 `evaluation/badcases/registry.jsonl`，建立最小回归护栏。
2. 在回归护栏建好后，再决定是否把 `retrieval.vector / rerank` 灰度切入主链路以替代脆弱的关键词正则分流。
3. 追问建议（quick chips）改由后端统一按“用户提问视角”输出，去掉前端 `CareAnswerView.tsx` 的正则拦截补丁。
