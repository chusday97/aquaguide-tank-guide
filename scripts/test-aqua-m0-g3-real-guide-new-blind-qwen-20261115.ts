/** G3 truly unseen questions, actual local Qwen, real 34-guide context.
 * The prompts below are INPUTS ONLY. No per-question response, fact map or
 * topic-specific gold answer is passed to ranker/writer/reviewer. */
import {runAquaG3DocumentFirst,buildAquaG3DocumentCorpus,
 projectAquaG3DocumentResponse,aquaG3DocumentOutputSchema} from './aqua-rag-m0-document-first-runtime';
const q=process.env.AQUA_G3_NEVER_USED_HOLDOUT==='1'?[
 '小型鱼白天正常游动，入夜却贴着装饰物待着，能直接说明它们生病了吗？',
 '一只米虾刚蜕完壳就钻进水草里，随后又出来活动，这能证明它完全没有应激吗？',
 '新买回来的水草有几片叶子开始变透明，我能据此断定它缺氮吗？',
]:[
 '新开了一个没有放鱼的缸，水两天后开始呈浅乳白色。这能直接证明过滤器出了故障吗？',
 '一丛刚移入缸的水草，只有外层旧叶边缘微微半透明，中心叶仍是绿的。这种变化有什么已核实的解释？',
 '增氧泵出气量没明显变小，但放在木柜上会传出闷响。可靠资料对这类振动有怎样的通用解释？',
];
const corpus=buildAquaG3DocumentCorpus();
let calls=0;
const generate=async(messages:any[],signal?:AbortSignal)=>{
 const stage=messages[0]?.content?.includes('AQUA_G3_DOC_RANK')?'rank'
  :messages[0]?.content?.includes('AQUA_G3_DOC_WRITE')?'writer':'review';
 const controller=new AbortController();
 const abort=setTimeout(()=>controller.abort(),60000);
 const started=Date.now();
 try{
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   signal:signal?AbortSignal.any([signal,controller.signal]):controller.signal,
   body:JSON.stringify({model:'qwen3.5:9b',messages,think:false,
    stream:false,
    format:aquaG3DocumentOutputSchema(messages[0].content,messages[1].content)??'json',
    options:{temperature:0.05,
     num_predict:stage==='review'?1500:stage==='rank'?280:750}})
  });
  if(!response.ok)throw Error('QWEN_HTTP_'+response.status);
  const json=await response.json();calls++;
  const raw=json.message?.content??'';
  console.log('AQUA_G3_REAL_UNSEEN_MODEL',JSON.stringify({
   stage,calls,ms:Date.now()-started,output:JSON.parse(raw)
  }).slice(0,8000));
  return raw;
 }finally{clearTimeout(abort)}
};
const rows=[];
for(const question of q){
 const before=calls,started=Date.now(),sources:any[]=[];
 try{
  const result=await runAquaG3DocumentFirst({
   question,historyUser:[],corpus,generate,
   onRealKnowledge:info=>sources.push(info),
  });
  const render=projectAquaG3DocumentResponse(result);
  const row={question,status:result.status,complete:result.completeForQuestion,
   accepted:result.claims,rejected:result.rejected,answer:render?.text??null,
   sourceUrls:render?.sources.map(s=>s.url)??[],
   guideIndex:sources[0],modelCalls:calls-before,ms:Date.now()-started};
  rows.push(row);
  console.log('AQUA_G3_REAL_UNSEEN_RESULT',JSON.stringify(row));
 }catch(error){
  const row={question,error:String(error),modelCalls:calls-before,ms:Date.now()-started};
  rows.push(row);console.log('AQUA_G3_REAL_UNSEEN_RESULT',JSON.stringify(row));
 }
}
console.log('AQUA_G3_REAL_UNSEEN_SUMMARY',JSON.stringify({
 all:rows.length,complete:rows.filter(r=>'complete'in r&&r.complete).length,
 shown:rows.filter(r=>'answer'in r&&r.answer).length,
 totalCalls:calls,realGuides:corpus.realGuideDocuments.length,
 verifiedOriginals:corpus.documents.length,HOLD:corpus.held,
 pilotOnly:true,productionReady:false}));
