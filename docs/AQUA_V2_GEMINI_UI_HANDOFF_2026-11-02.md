# AquaGuide 并行协作边界 · Gemini UI × ChatGPT V2 RAG 后端

日期：2026-11-02  
状态：**产品负责人已同意并行分工；接口为 LOCAL SHADOW 草案，尚未启用正式网站或 Production。**

## 1. 文件与改动归属

| 责任 | Gemini | ChatGPT（V2 后端） |
| --- | --- | --- |
| 对话 UI 样式、信息层级、输入框、消息和进度组件 | **负责** | 不编辑 |
| `src/components/care/CareQaPanel.tsx`、相关 CSS、页面布局和动画 | **负责（检查本地未提交改动）** | **冻结：不并行改写** |
| `apps/api/src/aquarium-qa-v2-shadow.ts` | 不编辑 | **负责** |
| `apps/api/src/aquarium-qa-v2-evidence-relevance.ts` | 不编辑 | **负责** |
| `apps/api/src/aquarium-qa-v2-shadow-sse.ts` | 不编辑 | **负责** |
| `src/modules/knowledge/retrieval/*`、知识来源审核与模型调用 | 不编辑 | **负责（每次先诊断与 QA）** |
| `packages/domain-rules`、Compatibility 判定 | **双方都不改** | 冻结既有 verdict |
| 生产路由、Vercel、Git 提交/发布 | **双方都不自行操作** | 需产品负责人单独授权 |

**重要**：Gemini 和 ChatGPT 可以读取同一工作区，但不能假定彼此知道对方的进度。文件变更前读取最新 Git status、相关源码、唯一 Active Stage Contract；不要覆盖未确认来源的修改。

## 2. 暂定数据协议（仅用于 Gemini 实现 UI 样式或本地 mock）

后端可接收：
```ts
type Input={
 question:string;
 history?:Array<{role:'user'|'assistant';content:string}>; // 最多 8 轮消息
 aquariumSummary?:string; // 可选，源自用户已确认的数据
}
```
按实际执行顺序发出：
```ts
type Event=
 | {type:'stage';stage:'retrieving'|'checking_sources'|'generating'|'verifying_claims'|'completed';detail?:string}
 | {type:'sources';sources:Array<{id:string;title:string;sourceIds:string[];reviewStatus:'reviewed'}>}
 | {type:'token';text:string}
 | {type:'result';text:string;mode:'retrieved_context_plus_general'|'general_unverified'|'delegated';citedSourceIds:string[]}
 | {type:'error';code:'model_unavailable'|'model_stream_failed'|'invalid_input'};
```

**提示**：`sources` 当前代表来源登记/检索相关性筛选后**候选资料**，绝不是句子级“已核实的 AI 结论”；必须在 UI 上明确这一差别。不要将模型的 `[S1]` 引用编号直接显示成“已科学验证”。模型回答中可能夹带通用建议（`general_unverified`）。用户可以展开查看来源，但正式引用要等 claim-level 检验完成。

UI 优先：问题与答案同屏；直接结论在顶部；模型 token 渐进展示；真正接收到对应 `stage` 才显示“检索知识库/核对资料/生成回复/已完成”，不伪造内部思维链、虚构耗时或动态过程。最后结果以 `result.text` 为准。重置对话只清空会话状态，不修改鱼缸/物种资料。

**新增 V2 来源句校验阶段：**当相关知识来源被送进模型后，后端先暂存生成文本，追加 `stage:'verifying_claims'`，逐句核对引用及原文片段，删除未通过的引用句，**之后才发送 `token` 分段**；这类分段是核验后渐进交付，**不是 LLM 原始 token 实时到达**。无可用资料的普通低风险问题仍保留原始生成流，但其内容标记为 `general_unverified`，不能伪称有科学来源。引用核验是保守模型辅助检查，并非专家事实签署；可能误删正确引用，不得把所有来源卡当成“已证实”。

## 3. 禁止误接入的边界

- V2 Shadow 的 SSE 函数**尚未注册任何生产或公开 HTTP URL**。不能在 Gemini 前端写死 `/api/v1/aquarium-qa/v2` 或假定现有 `/ask/stream` 已调用 V2。
- 当前正式产品仍使用旧 Answer Service；V2 API 接入、鉴权限流、取消流式任务、历史持久化、真实云模型及完整页面验收是**后续独立集成任务**。
- Gemini 可以用 mock 数据验证布局，但必须标注“仅演示 UI”；不要以 mock 成功替代真实流式/检索/回答质量验收。
- Gemini 不需要复制、重写或配置 LLM/RAG，不编辑来源 reviewStatus，不修改冻结 Compatibility 结论。
- 本机已验证真实 DeepSeek 流式回答，但**不是 Production 已上线**；所有 Git/Production 写操作必须另行授权。

## 4. 集成时的双向验收

1. 双方文件无覆盖冲突；交互上一个输入对应一个完整的对话回合、Loading/取消/失败状态一致。
2. 接入真实受保护的 HTTP/SSE 后，进度与实际事件对齐，网络断开后不残留假“已完成”。
3. 上下文代词“它/那怎么办”经真实轮次复测；无已审核文档时普通低风险问题也能有用回答。
4. 资料中只有鱼种同名但内容无关时，不能使用该来源作为病因/繁殖解释。
5. 冻结混养 verdict、安全/药量门禁与 Care pending 审核不得绕过。
6. 无真实模型/来源/QA 通过则 Stage 仍 FAILED，不能提交或部署。

**本文件是协作和接口约定，不是 Gemini 已收到消息或代码已自动同步的证明。**
