/** Real local-Qwen pilot of the generic document loop. Independent of
 * the main 3135/3136 UI. NO prewritten answers, producer fact ID mapping,
 * mutable source registry, internet, DB or unsafe action authority. */
import {createHash} from 'node:crypto';
import {loadAquaAuditedExcerptCorpus} from './aqua-rag-m0-audited-document-corpus';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {runAquaDocumentFirstShadow,
 type AquaOriginalDocument,type AquaVerifiedSnapshot,
 type AquaDocumentRanker,type AquaDocumentWriter,type AquaDocumentReviewer,
 type AquaDocumentClaim,
} from './aqua-rag-m0-document-first-shadow';

const sha=(x:string)=>createHash('sha256').update(x).digest('hex');
const ids=new Set([
 'public:aqueon:fish-rest-shelter-visible',
 'public:aqueon:fish-day-night-rest-cause',
 'public:jbl:airpump-noise-observation',
 'public:jbl:airpump-external-vibration-cause',
 'public:pfk:shrimp-postmolt-hiding',
]);
const sources=CHECKED_GENERAL_FACTS.filter(f=>ids.has(f.id));
if(sources.length<4)throw new Error('original quote corpus unavailable');
const staged=process.env.AQUA_DOC_AUDITED_STAGE==='1'
 ?loadAquaAuditedExcerptCorpus():null;
const docs:AquaOriginalDocument[]=staged?.documents??sources.map(f=>({
 id:f.id,publisher:f.publisher,url:f.sourceUrl,
 rawText:f.quote,textSha256:sha(f.quote),
}));
// Use the ALREADY verified publisher quote registry as the independent
// text snapshot authority for this pilot; the URL/page SHA was manually
// verified earlier. No Chinese statements or observedTerms are supplied
// to rank/writer/reviewer. This does not generalize publisher verification
// to arbitrary newly fetched webpages.
const snapshots:AquaVerifiedSnapshot[]=staged?.verifiedSnapshots??sources.map(f=>({
 documentId:f.id,url:f.sourceUrl,textSha256:sha(f.quote),
 verification:'independent_publisher_fetch',
}));

let modelCalls=0;
const ask=async(system:string,input:unknown,schema:unknown,num_predict=600)=>{
 const controller=new AbortController();
 const abort=setTimeout(()=>controller.abort(),40000);
 try{
  const r=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   signal:controller.signal,
   body:JSON.stringify({
    model:'qwen3.5:9b',stream:false,think:false,
    messages:[{role:'system',content:system},
     {role:'user',content:JSON.stringify(input)}],
    format:schema,
    options:{temperature:0.08,num_predict},
   }),
  });
  if(!r.ok)throw new Error('OLLAMA_'+r.status);
  modelCalls++;
  const json=await r.json();
  const output=JSON.parse(json.message.content);
  if(process.env.AQUA_DOCUMENT_DEBUG==='1')console.log('G3_DOCUMENT_MODEL_STAGE',JSON.stringify({role:system.slice(0,15),output}));
  return output;
 }finally{clearTimeout(abort);}
};
const rank:AquaDocumentRanker=async args=>{
 const schema={type:'object',required:['ids'],additionalProperties:false,
  properties:{ids:{type:'array',maxItems:3,items:{type:'string'}}}};
 const z=await ask(
 '独立的多语种资料相关性选择器。只选择直接涉及用户问题的原文段落ID，不生成答案、事实、引用和诊断。与主题不符必须返回空ids。仅JSON。',
 {question:args.question,historyUser:args.historyUser,
  passages:args.candidates.map(p=>({id:p.id,text:p.text}))},schema,280);
 return z.ids??[];
};
const write:AquaDocumentWriter=async args=>{
 const schema={type:'object',additionalProperties:false,
  required:['claims','nextCheck'],
  properties:{
   claims:{type:'array',maxItems:3,items:{type:'object',
    required:['id','text','passageId','kind'],additionalProperties:false,
    properties:{id:{type:'string'},text:{type:'string'},
     passageId:{type:'string'},kind:{enum:['cause','observation','condition'],type:'string'}}}},
   nextCheck:{type:'string'},
  }};
 return await ask(
 '你是水族问答的动态Writer，不是FAQ模板。仅依据给出的原始英文段落回答用户当前问题；一条中文原子主张只能绑定一个段落ID。未知个体事实不可确诊、不能提出设备拆卸/用药/危险操作。来源只支持一般事实时须限定条件。上次独立审核通过的主张不得改写或删除。只输出JSON。',
 {question:args.question,historyUser:args.historyUser,
  originalParagraphs:args.passages.map(p=>({id:p.id,text:p.text})),
  previouslyApproved:args.previouslyApproved,
  rejectedReasons:args.rejectedReasons},schema,750);
};
const review:AquaDocumentReviewer=async args=>{
 const schema={type:'object',additionalProperties:false,
  required:['decisions'],properties:{
   decisions:{type:'array',minItems:args.claims.length,
    maxItems:args.claims.length,
    items:{type:'object',additionalProperties:false,
     required:['id','passageId','status','originalSpan','verifiedRelation','reason'],
     properties:{
      id:{type:'string'},passageId:{type:'string'},
      status:{type:'string',enum:['supported','contradicted','insufficient']},
      verifiedRelation:{type:'string',enum:['cause','observation','condition','none']},
      originalSpan:{type:'string'},reason:{type:'string'},
     }}},
 }};
 const z=await ask(
 '你是独立中英原文蕴含审计员，与Writer分离。你的唯一任务是逐项判断claims[i].text这一句话本身是否由对应英文段落支持，不能把用户最初想确认的个体结论自动拼到这一句话里。是否完整回答了用户问题由另一道独立质量门禁负责。分别核对该句话的对象、因果方向、条件及个体推断，只能返回原文连续完全一致的originalSpan；不能因主题相似认定支持，也不能自授科学权威。因果或个体推断不存在就判insufficient，句子仅陈述原文一般观察时可以判supported、verifiedRelation=observation。只输出JSON。',
 {claims:args.claims,
  passages:args.passages.map(p=>({id:p.id,originalText:p.text}))},schema,850);
 return z.decisions;
};
// Freeze the generic source retrieval/review implementation BEFORE
// running additional unseen questions; this holdout is diagnostic only.
const heldOut=process.env.AQUA_DOC_FREEZE_HOLDOUT==='1';
const questions=(heldOut?[
 '今天看到几条小鱼夹鳍，鱼鳍像贴住身子，能直接断定是某种寄生虫吗？',
 '水族箱最近藻类明显增多，投喂较多但灯光没变，原文提出哪些普遍因素？',
 '刚移栽的水草老叶有褐色斑点和小孔，新叶却绿，可能是什么原因？',
 '增氧设备运行时尖锐啸叫，能确定内部马达已经烧坏了吗？',
]:staged?[
 '刚建的新水族箱水像蒙上一层淡白色的雾，哪些原因是原文真正支持的？',
 '缸里的藻类变多了，照明时间也比往常长，资料对一般原因有什么说法？',
]:[
 '如果打氧设备贴近木柜时发出细碎的震响，原文允许解释的通用机制是什么？',
 '观赏鱼在天黑后靠近装饰物静止，就能证明这几只鱼都睡着了吗？',
]).filter((_,i)=>process.env.AQUA_DOC_FISH_ONLY!=='1'||i===1)
 .slice(0,process.env.AQUA_DOC_ONE_Q==='1'?1:heldOut?4:2);
const results=[];
for(const question of questions){
 const t=Date.now();
 try{
  const result=await runAquaDocumentFirstShadow({
   question,historyUser:[],documents:docs,verifiedSnapshots:snapshots,
   rank,write,review,
  });
  const row={question,status:result.status,complete:result.completeForQuestion,
   sourceCount:result.sourcePassages.length,claimCount:result.claims.length,
   rejected:result.rejected,answer:result.answer,
   ms:Date.now()-t,modelCalls};
  console.log('AQUA_DOCUMENT_FIRST_QWEN_REAL',JSON.stringify(row));
  results.push(row);
 }catch(error){
  const row={question,error:String(error),ms:Date.now()-t,modelCalls};
  console.log('AQUA_DOCUMENT_FIRST_QWEN_REAL',JSON.stringify(row));
  results.push(row);
 }
}
const done=results.filter(x=>'complete' in x&&x.complete).length;
console.log('AQUA_DOCUMENT_FIRST_QWEN_SUMMARY',JSON.stringify({
 complete:done,total:questions.length,modelCalls,productionReady:false,
 registeredChineseAnswerMapUsed:false,pilotOnly:true,
}));
if(done<questions.length)process.exitCode=1;
