# RAG M0 — 对话式交互局部验收补充（2026-11-02）
**角色：Product → Engineering（只修 Care 对话呈现）→ QA → Controller。** 这是 `.ai/ACTIVE_STAGE_CONTRACT.md` 所属 M0 的用户新 UX 反馈，不是新的并行 Active Milestone。来源：用户提供的 Aqua 迷你鹦鹉鱼繁殖回答截图及“想要对话式交流、展示每个步骤、每次按上下文回复”。

- **Objective**：用户在同一页连续询问水族护理问题，看到按时间顺序的气泡消息，Aqua 直接回答并提供最多必要操作，能够继续输入一句观察；需要时可查看实时处理阶段与真实证据。
- **Key Uncertainty**：前端已有 conversation/history/SSE，但结果像单页报告，导致用户无法感觉自己处于持续对话；UI 问题和后端上下文语义质量是否可以分层解决。
- **Hypothesis**：不改变 RAG 服务或历史格式，只将 Care Qa 面板改成消息区在上、输入区在下、回答紧凑、实时进度可见，能改善交互感且保留全部现有 QA。
- **Scope**：仅 `src/components/care/CareQaPanel.tsx` 与 `src/components/care/CareAnswerView.tsx` 的展示/行为；若需测试，仅增加本地无外部付费模型的浏览器测试。输入附加上下文机制与证据链只读。
- **Frozen**：34 篇图文指南、当前 API schema、RAG 证据核验、混养决策、用户历史 Session 结构、已通过安全分流和相关屏幕导航。原有浏览器测试不重写来伪装通过。
- **Evidence**：用户原图记录“结果卡片占主屏”；真实 `CareQaPanel` 现有表单前置、`CareAnswerView` 固定报告布局；SSE 5 阶段已从后端发送。验证时用 390/1440 Playwright 多轮问答、观察选项、实时进度状态、历史、刷新与引用入口。
- **Pass Criteria**（改动前冻结）：a) 消息按“用户→Aqua→用户→Aqua”顺序，输入区位于**所有**消息底部；b) 回答第一句明显、操作指引可读、所有证据/风险/追问仍可访问；c) 真实收到的 progress 阶段按顺序直接可见（没有凭空倒计时或伪造内部推理）；d) 发送普通追问历史仍是 0/2/4，新的内容反映上下文；e) 390/1440 两端浏览器回归、已通过的 Guide/快捷补充交互不退化；f) 不触碰模型服务与生产环境。
- **Stop Criteria**：任一真实 UI 回归失败而修复涉及冻结区、或两轮有界调整仍不能通过聊天布局+历史验收，则 FAILED/RETHINK；无法测真实浏览器则 BLOCKED；全部本地 UI 通过仅标子验收 PASSED，M0 其他知识/外网步骤不因此通过。
- **Retry Budget**：本子问题两次有证据的局部尝试；之前 M0 #16/#17 的上下文后端修复不重置，不在本次改动。
- **Iteration accounting**：这是该截图“报表式 UI”首次受约束的前端局部尝试，不涉及 #12 TLS BLOCKED 或 #09 知识不足；即使本地 UI PASS 也保持当前 M0 整体 FAILED。
