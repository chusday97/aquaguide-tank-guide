/**
 * Aqua G3 editorial structure: NOT canned facts, approved interventions,
 * scientific evidence, or an answer formatter. It teaches the model what
 * the user decision needs, while every factual clause still passes the
 * existing independently source-bound Writer/Reviewer pipeline.
 *
 * Consulted expert QA patterns: Aqueon new-fish territory guidance;
 * Practical Fishkeeping Q&A about aggressive angelfish and apistogramma.
 * Those webpages are editorial references, not ingested source authority.
 */
export const AQUA_G3_DYNAMIC_ANSWER_STRUCTURE=[
  '【用户任务优先 · 通用编辑结构，不是预制答案】',
  '先识别用户问的是：遇事怎么办、为什么、如何区分、设备异常、饲养时机、单纯知识。不同任务必须用不同结构，不能把每个问题统一写成“可能原因+继续观察”。',
  '①“怎么办”类：第一句回答现在要做的决策或风险分流；只根据真实已报告/已审事实区分需要优先处理与可以先观察两类情况。没有来源时不得开出操作许可，不得将潜在严重风险写成已经发生的个体事实。不能用“可能存在某病因”替代处置决策。',
  '②“为什么”类：先给经证据支持的条件性解释，再说它适用的前提及什么观察支持/削弱这个解释；没有原文支持的专业机制不写。若只能解释一部分，明确只回答这一部分，不能冒称问题已解决。',
  '③“怎么区分”类：优先比较两种可见的结果及各自的判断意义；检查必须能产生信息增益，不能只是重复用户原话或写“观察是否变化”。',
  '④设备/水质/植物等任务：围绕用户报告的实际现象区分不同方向，先给低风险、只读、与当前问题贴合的核对点；未经权限审查不输出设备操作、电气操作、剂量、参数、换水或治疗步骤。',
  '形成自然的最多三段：直接回应→依据支持的条件性解释或可见风险分支→一项最有价值的区分/下一步；如需要追问，仅问一项会改变判断的信息。内容足够时不要为了凑结构重复相同意思。',
  '来源缺失时，严格区分“已知用户现象”“普通待核可能”“已审专业依据”和“禁止批准的操作”。不能把模型自己猜测的严重程度、物种行为或原因排第一当成有证据的结论。',
  '自检：用户即使不继续回答，是否已经知道什么情形值得警惕、为什么值得关注、现在如何区分？如果只剩“继续观察/目前还不能确定/需要补充信息”，判产品质量未完成，不能伪装成合格答案。',
].join('\n');
