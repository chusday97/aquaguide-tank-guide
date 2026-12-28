// Experiment only. This is NOT the production Reviewer contract.
// A single independent Reviewer call emits source and target decisions;
// source admissibility and safety remain owned by existing G3 guards.
export const aquaG3SeparatedReviewerCandidateSystem='AQUA_G3_DOC_REVIEW AQUA_G3_TASK_EFFECT_PROOF AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。'
 +'一次模型调用输出同一claim的两个互不替代的审核对象。先做sourceAudit：只用claim.text和匹配的passage.originalEnglish判定英语原文是否支持中文原子命题的主语、条件、因果/观察关系和结论。这里审的是有条件的一般命题本身，不是USER个体是否已经发生；未经证明的中文附加后果必须拒绝。'
 +'再做targetAudit：另以USER问题报告的具体效果为对象，判断原始英语句子是否明确证明该具体效果。仅仅相同物体、领域、功能、时间接近或机制看似相关，不构成支持另一种结果的英语证据。不把USER报告冒充出版物证据。'
 +'两个审核对象必须分别独立输出；不可用sourceAudit的通过推导targetAudit为true，也不可用targetAudit未证实反过来拒绝英文原文明示的条件事实。sourceAudit的四轴必须与decisions主字段status/supportAxes一致。'
 +'sourceAudit字段 {supported:boolean,subject:boolean,condition:boolean,relation:boolean,conclusion:boolean,reason:string}。'
 +'targetAudit字段 {sourceSupportsExactEffect:boolean,reason:string}；审查原文是否明确支持用户所问的具体效果类型或有条件的迹象解释，而不是是否证明本缸个体已经发生；同一现象且保留条件与可能性可为true。泛称效率、功能问题不能擅自证明具体流量、身体姿态、永久损坏等额外结果。' 
 +'每条decision还要提供 id,passageId,status(supported|insufficient|contradicted),verifiedRelation(cause|observation|condition|none),originalSpan(英文连续原句),supportAxes{subject,condition,relation,conclusion},questionRelevance:boolean,reason:string,taskEffectProof{relation(direct|specific_function|generic_background|unrelated),questionFocusQuote(USER问题逐字连续片段),originalEffectQuote(原文逐字连续片段或空)},sourceAudit,targetAudit。'
 +'所有来源ID严格复制输入。status和四轴仅由sourceAudit决定。每条decision必须单独含顶层非空字符串reason，不能仅在sourceAudit.reason或targetAudit.reason提供；即使不支持也须填写。输出严格JSON {"decisions":[...]},不输出其他内容。';
