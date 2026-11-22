import {z} from 'zod';

/**
 * An optional, ONE-DIMENSION clarification, not a predefined answer tree.
 * Options are model-proposed observations. None is an established user fact
 * until a person explicitly selects it. Skipping always runs the original RAG.
 */
export const aquaClarificationSchema=z.object({
  needed:z.boolean(),
  prompt:z.string().trim().min(5).max(90).optional(),
  options:z.array(z.object({
    label:z.string().trim().min(2).max(35),
    value:z.string().trim().min(2).max(90),
    kind:z.enum(['observed','topic']).optional(),
  })).min(2).max(4).optional(),
}).strict();
export type AquaClarification=z.infer<typeof aquaClarificationSchema>;
/** Model CHOOSES categories, the application owns their neutral navigation
 * labels. This is not a set of prepared answers or presumed symptoms. */
const topicCatalog={
 breathing:{zh:'呼吸表现',en:'Breathing'},
 movement:{zh:'游动姿势',en:'Swimming'},
 appearance:{zh:'身体外观',en:'Appearance'},
 feeding:{zh:'进食情况',en:'Feeding'},
 behavior:{zh:'活动行为',en:'Behavior'},
 water:{zh:'水体状态',en:'Water conditions'},
 equipment:{zh:'设备运行',en:'Equipment'},
 plants:{zh:'水草状态',en:'Plants'},
 compatibility:{zh:'混养相关',en:'Stocking compatibility'},
 breeding:{zh:'繁殖情况',en:'Breeding'},
} as const;
const categorySchema=z.object({
 needed:z.literal(true),
 prompt:z.string().trim().min(5).max(90),
 topicCodes:z.array(z.enum(Object.keys(topicCatalog) as [(keyof typeof topicCatalog),...(keyof typeof topicCatalog)[]])).min(2).max(4),
}).strict();
const mapModelCategories=(raw:unknown):AquaClarification|null=>{
 const result=categorySchema.safeParse(raw);
 if(!result.success)return null;
 const {prompt,topicCodes}=result.data;
 if(new Set(topicCodes).size!==topicCodes.length)return null;
 const en=!/\p{Script=Han}/u.test(prompt);
 // A model-written enumerated prompt can mention categories that it did not
 // actually offer. The model chooses relevant topics; UI owns neutral wording.
 const question=en?'Which aspect would you like to check first?':'你想优先排查哪个方面？';
 return {needed:true,prompt:question,options:topicCodes.map(code=>{
  const label=topicCatalog[code][en?'en':'zh'];
  return {label,value:label,kind:'topic' as const};
 })};
};


const hasClearObservation=/(?:浮头|喘气|呼吸困难|呼吸急促|白点|蹭缸|烂鳍|出血|侧翻|翻肚|产卵|不产卵|没产卵|黑毛藻|水浑|浑浊|发白|不出水|断电|停电|温度|不进食|没吃|拒食|沉木|躲藏|追逐|啃咬|鱼卵|繁殖|混养)/u;
const vague=/(?:怎么了|怎么办|不对劲|有问题|出问题|不正常|不太正常|状态不好|没精神|生病了吗|怪怪的|怪|异常|好像不舒服|好像有病|不知道怎么养|不知怎么处理|怎么养|养不好|什么情况)/u;
const vagueEn=/(?:what(?:'s| is) wrong|not acting normal|something wrong|seems sick|not doing well|how to care|fish behaving oddly)/iu;
const clearEn=/(?:gasping|white spots|not eating|swimming sideways|filter stopped|temperature high|not breeding|algae|cloudy water)/iu;
const urgentCue=/(?:快死|濒死|大批死亡|大量死亡|抽搐|漏电|触电|冒烟|烧焦|电线起火|水温骤升)/u;
/**
 * Cheap local intake prefilter, NOT a RAG decision or a scripted reply.
 * Only clearly underspecified questions pay the extra LLM planning latency.
 */
export const shouldProbeAquaClarification=(question:string)=>
 question.trim().length>=3&&question.trim().length<=100
 &&(vague.test(question)||vagueEn.test(question))
 &&!hasClearObservation.test(question)&&!clearEn.test(question)&&!urgentCue.test(question);

const unsafeOption=/(?:确诊|一定|必然|证明|导致|肯定|需(?:要)?(?:加药|下药|换水|升温|降温|买鱼|增鱼)|药浴|剂量|杀菌|疗法|直接购买|直接放入)/u;
export const parseAquaClarification=(raw:unknown):AquaClarification|null=>{
 let content:unknown=raw;
 if(typeof raw==='string'){
  try{content=JSON.parse(raw);}catch{return null;}
 }
 const categories=mapModelCategories(content);
 if(categories)return categories;
 const parsed=aquaClarificationSchema.safeParse(content);
 if(!parsed.success||!parsed.data.needed)return null;
 const {prompt,options}=parsed.data;
 // A user cannot truthfully select two mutually exclusive observations in
 // one option (e.g. 'floating at surface OR motionless at bottom').
 // Reject ambiguous grouped labels; fail open to ordinary RAG, not diagnosis.
 if(!prompt||!options||unsafeOption.test(prompt)||options.some(x=>
  unsafeOption.test(x.label+' '+x.value)||/(?:或(?:者)?|还是|\/|／)/u.test(x.label)))return null;
 const normalized=new Set(options.map(x=>x.label.trim()));
 if(normalized.size!==options.length)return null;
 return parsed.data;
};
export const withAquaSelectedObservation=(question:string,selected:AquaClarification['options'][number])=>{
 const original=question.trim();
 // The exact option is user-confirmed input, NOT a presumed diagnosis.
 // Scope is a routing label (the Aqua app's domain), not a user tank fact.
 // Generic '我的鱼怎么了' is otherwise misclassified as out of scope.
 // Send the exact VISIBLE option label, never a different hidden model value.
 // Otherwise choosing 'looks inactive' could secretly submit a diagnosis.
 return [original,
  selected.kind==='topic'
   ?'用户希望优先检索的方面：'+selected.label.trim()+'（尚未报告此方面的具体异常）'
   :'用户选择的观察情况：'+selected.label.trim(),
  '咨询领域：鱼缸养护'].join('；').slice(0,800);
};
