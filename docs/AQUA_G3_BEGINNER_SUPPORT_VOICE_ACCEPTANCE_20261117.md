# Aqua · 新手友好客服式回答：第一轮实施与验收（2026-11-17）

## 结论

**本地表达层第一轮已实施，完整产品质量仍 HOLD。** 面向从未养鱼或刚开始养鱼的普通用户，回答应像经验丰富的养鱼客服：先给听得懂的可能原因，再帮助判断，专业词用白话说明，来源和不确定边界不能消失。不是套预制问题或模板化科学条目。

## 已实施（真实文件）

1. `scripts/aqua-rag-m0-document-first-runtime.ts`：在真正动态融合Writer生成**之前**加入 `AQUA_G3_BEGINNER_VOICE`。句子短、先说人话、不能写“四轴、原子主张、机制推断、证据门禁”，只生成真正有英文原文支持的条件/原因/迹象；原始独立Reviewer、Publisher SHA及危险动作权限**不变**。用户可见证据态标签改成“可以先考虑 / 一个可能的线索 / 一般来说 / 目前能确认的是 / 还不能确定”，不把一般条件当本缸确诊。展示已有通过审核的证据，不强制拼三段、没有观察价值不自动凑“继续观察”。
2. `scripts/aqua-rag-m0-cross-turn-evidence.ts`：新观察后首句直接点出上轮SHA复核的可信解释，而不是说空泛“更支持这种原因”；说明 USER 的新观察只增强或削弱可能解释，不等于确诊。只用既有审核过的claim和本轮USER逐字材料，不允许无源机制。
3. `src/components/care/care-answer-presentation.ts`：增强分段识别，避免友好标题导致首答/依据/不确定边界混成一个长段或被页面隐藏。新增**展示层专用** `explainCareTermsForBeginner`：鱼鳔、应激、融叶、溶解氧增加一句短解释；水质条件不稳定、过滤效率等换成更易懂的同义说法。**不修改原始审核主张、来源ID、原始SSE answer或server ledger**；不能用这个展示层扩充病因、措施、诊断与阈值。
4. `src/components/care/CareAnswerView.tsx`、`CareQaPanel.tsx`、`CareQaExecutionTimeline.tsx`、`src/modules/assistant/assistant.stream.ts`：移动端可见标题用“先说结论 / 怎么分辨 / 接下来先看什么 / 还不能确定”；去掉“智能急诊处方”“原HTML指纹”这类对新手无意义的术语；真实进度只说“查找资料 / 核对说法”，不能展示虚构推理过程。

## 实证与未通过部分

- `npm run -s check:api` **PASS**。
- `node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3` **53/53 PASS**，既有Merck泛病因不能冒充鱼体具体原因、英文伪引文不能获准、源效果审核不降级。
- `node --import tsx scripts/test-aqua-g3-beginner-answer-presentation-20261117.ts` **PASS**：React SSR 实际显示主结论/怎么分辨/术语短解释、不确定边界和已审核来源[S1]/[S2]，原始source内容未变，没有新增治疗动作。
- **真实ModelScope Qwen35B，新水草陌生题**：首答18.542s/2模型调用，来源审核/模型路径没有给出最终答案；第二HTTP因首答为空拒绝历史续接（400）。**失败，不能宣称新题通用化。**
- **此前有来源的鱼游姿题，在新增Writer白话提示后真实HTTP复测**：首答28.325s/2次模型，有PetMD与Vetofish两份英文原文，但仍出现没解释的专业词“鱼鳔的正常工作方式”；第二轮9.978s/1次模型，用用户新观察更新可能性且仍不确诊，然而未给有价值下一步。新增**UI展示层**可在“鱼鳔”首次出现时解释功能；这还没有经真实React手机浏览器视觉验收，不代表实际产品全部合格。
- 项目根级`npm run -s lint`目前**FAIL**：含此前积累的脚本TS类型、缺失导出、页面类型比较等多处错误；本轮没有全面修好，也没有成功完成整体前端Build/Production验收。
- 使用的是真实本地用户任务，不预制回答，不跳过审核，不推GitHub或Production。(本轮新手展示SSR是纯渲染回归，不是动态科学结论验收。)

## 下一轮唯一产品门禁

**同一真实React网页新任务首答+新增观察完整两轮**：首句让养鱼新人无需懂“鱼鳔/应激/参数”也理解可能怎么回事；如有术语首次出现必须说明；有来源支撑且有实际区别价值的观察就展示一项，没依据不强行给动作；用户反馈新情况时确实更新判断。检查可见移动端排版、来源点击、事实/用户观察界限、模型总耗时和HTTP真实会话。任何答非所问/无答案/术语裸奔/内容堆积/无意义下一步→FAIL。**G3/M0/Production HOLD。**
