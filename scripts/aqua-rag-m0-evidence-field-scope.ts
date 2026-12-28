/**
 * A field's review/citation status does not grant authority for a different
 * question. The model identifies the field that would directly answer the
 * user's question; server enforces the source field ID.
 *
 * This is general evidence-routing metadata, NOT a question-answer bank.
 */
export type EvidenceQuestionNeed={
 field:'reproduction'|'socialBehavior'|'environment'|'sexIdentification'|'spaceAndGrowth'|'compatibility'|'general';
 purpose:'cause'|'fact'|'decision';
};
export const EVIDENCE_FIELD_SCOPE_PROMPT=[
 '你是Aqua水族知识库的提问字段路由器，不是回答模型，也不能给结论或操作。',
 '仅输出JSON对象，恰好有field和purpose两字段。',
 'field只能为 reproduction(繁殖和产卵问题), socialBehavior(社交/群游/追逐/领地行为本身), environment(水质/温度/环境数值和事实), sexIdentification(性别判断), spaceAndGrowth(缸体空间/体型成长), compatibility(是否可以混养), general(无法归到一个具体字段)。',
 'purpose只能为 cause(用户询问为何出现或没有出现某个现象、哪些已知条件需要先核对来解释原因), fact(用户想知道客观特征、繁殖方式或行为本身), decision(用户要执行物理操作或做具体增鱼、用药、改缸、混养等决策)。',
 '“应该先确认哪些条件”“怎么判断原因”“先看什么”只是观察/原因排查，若问的是未繁殖/异常的原因则为cause，绝不是行动决策。不要因为出现“应该”“先”“可以”就误判decision。',
 '如果用户要求是否能直接改变现有鱼缸、水质或饲养操作，才是decision；这类许可由独立规则，不是本模块。',
 '关键规则：按用户最终想得到答案的那个事实维度分类，不要根据你猜测的原因分类。举例：因为某件事没发生而问为何，属于该事件本身的字段，不因猜测环境或性格等潜在原因而返回那些字段。',
 '提问同时提到多个领域时，选择用户真正要求你解释的结果，而非前提条件。例如“某个因素是否导致不产卵”，目标是reproduction/purpose=cause，而非那个因素自身的分类。',
 '提问某种鱼繁殖时有没有护域或追逐，真正想知道的是社会行为本身，选socialBehavior/fact。',
 '不要在输出添加任何物种事实、来源引文、病因、剂量、推测或建议。',
].join('\n');

export const parseEvidenceQuestionNeed=(raw:string):EvidenceQuestionNeed|null=>{
 let v:unknown;try{v=JSON.parse(raw);}catch{return null;}
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const o=v as Record<string,unknown>;
 if(Object.keys(o).sort().join(',')!=='field,purpose')return null;
 if(!['reproduction','socialBehavior','environment','sexIdentification',
  'spaceAndGrowth','compatibility','general'].includes(o.field as string))return null;
 if(!['cause','fact','decision'].includes(o.purpose as string))return null;
 return{field:o.field as EvidenceQuestionNeed['field'],
  purpose:o.purpose as EvidenceQuestionNeed['purpose']};
};

export const isSpeciesFieldDirectlyRelevant=(unitId:string,need:EvidenceQuestionNeed):boolean=>{
 if(!unitId.startsWith('species:'))return true;
 const field=unitId.split(':').at(-1);
 // These reviewed species-field records contain attributes, not individual
 // fish causality studies. A factual citation cannot license a causal
 // diagnosis, even when the field topic happens to match the question.
 if(need.purpose!=='fact')return false;
 if(need.field==='general')return true;
 if(need.field==='compatibility')return false; // rule engine owns compatibility decisions
 return field===need.field;
};
