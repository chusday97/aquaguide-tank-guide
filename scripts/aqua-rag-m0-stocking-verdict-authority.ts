/**
 * The compatibility verdict belongs exclusively to deterministic tank rules.
 * Reviewed single-species field facts cannot become a pair-compatibility claim.
 * This is an output AUTHORITY gate, not a canned answer, and it never approves
 * any species combination or assigns an evidence ID.
 */
const positivePairVerdict=/(?:两者|二者|两种|双方|它们|这两种|这些鱼|上述物种|两类).{0,28}(?:兼容|相容|适合(?:共存|同缸|混养)?|可混养|能混养|可以混养|可以同缸|能同缸|没有冲突|无冲突|互不干扰)|(?:可以|适合|能够|能|宜).{0,8}(?:混养|同缸|共存)|(?:混养|同缸).{0,10}(?:安全|适合|没有风险|可行)/u;
const holdMarker=/(?:不能|无法|尚不能|不代表|并不|不等于|不可|没有依据|未能|不足以|不得|不宜|不应|不要|尚未|不能直接|不确定|是否|能否|能不能|会不会|可否|是不是|疑问|问(?:两者|二者|两种))/u;
/** Only remove clauses asserting positive species-level compatibility,
 * not user facts, individual species properties, or explicitly denied verdicts.
 */
export const withholdUnapprovedStockingVerdicts=(text:string):{
 text:string;withheld:string[];
}=>{
 if(!text)return{text,withheld:[]};
 const parts=text.split(/(?<=[，,。；;！!？?])/u);
 const kept:string[]=[],withheld:string[]=[];
 for(const part of parts){
  const clean=part.trim().replace(/[，,。；;！!？?]+$/u,'');
  if(positivePairVerdict.test(clean)&&!holdMarker.test(clean)){
   withheld.push(clean);
   continue;
  }
  kept.push(part);
 }
  const reconstructed=kept.join('').replace(/^[，,。；;]+/u,'').trim();
  // Withholding an unauthorized "they can be mixed" clause must not leave
  // a dangling antecedent such as "if the tank has plants, ...". An orphaned
  // conditional can imply the very permission that was withheld.
  const withoutOrphan=reconstructed
   .replace(/(?:只要|如果|假如|若|当).{0,90}[，,；;]\s*$/u,'')
   .trim();
  return{text:withoutOrphan,withheld};
};

/**
 * A planned stocking quantity must never become an observed/current quantity.
 * This guard checks NUMBER + UNIT under a current-state assertion against
 * user-confirmed CURRENT counts, not the sum of current + proposed counts.
 * It strips the untrusted model field whole (including dependent claims).
 */
export const withholdUnconfirmedCurrentLivestockCounts=(
 text:string,confirmedUserText:readonly string[]
):{text:string;withheld:string[]}=>{
 if(!text)return{text,withheld:[]};
 const candidates=[...text.matchAll(
  /(?:目前|现有|当前|现在|已有|已经|缸(?:里|内)).{0,26}?(?:共|有|养(?:了|着)?|数量(?:为|是))?\s*(\d+)\s*(条|只|尾|对)/gu
 )];
 if(!candidates.length)return{text,withheld:[]};
 const user=confirmedUserText.join(' ');
 const declared=[...user.matchAll(
  /(?:已有|现有|当前|现在|目前|缸里有|缸内有|正在养|养了|养着|原本有).{0,26}?(\d+)\s*(条|只|尾|对)/gu
 )].filter(x=>!/(?:计划|打算|准备|想再|想要|希望|预计|再加|新增|增加|补入|打算再)/u.test(x[0]));
 const confirmed=new Set(declared.map(x=>x[1]+x[2]));
 const unconfirmed=candidates.filter(x=>!confirmed.has(x[1]+x[2]));
 return unconfirmed.length?{text:'',withheld:[text]}:{text,withheld:[]};
};

