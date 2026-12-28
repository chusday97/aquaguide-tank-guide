/** Fresh, unseeded natural questions: observe real LLM; do not self-score science. */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {mkdirSync,writeFileSync} from 'node:fs';
const questions=[
 '我缸里那只小精灵鱼白天一直贴着玻璃，晚上却躲起来，这是生病了吗？',
 '水草缸开灯后叶子上一直冒小泡泡，鱼游得正常，需要马上处理吗？',
 '昨天换了新滤棉，今天鱼吃食很积极，我能据此判断水质没问题吗？',
];
const collected:any[]=[];
for(const question of questions){
 const traces:any[]=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
 for await(const event of runner({question,history:[]}))events.push(event);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const row={question,result,error,modelCalls:traces.filter(e=>e.stage==='typed_model_raw').length,
  retrieval:traces.find(e=>e.stage==='typed_retrieval')?.detail,
  admission:traces.find(e=>e.stage==='typed_knowledge_admission')?.detail,
  rejects:traces.filter(e=>e.stage==='typed_reject'),traces};
 collected.push(row);
 console.log('UNSEEN',JSON.stringify({question,answer:result?.text?.slice(0,1200),
  error,modelCalls:row.modelCalls,sourceCount:result?.citedSourceIds?.length??0,
  rejects:row.rejects.map((x:any)=>x.detail?.reason)}));
}
mkdirSync('evals/aquarium-qa',{recursive:true});
const path='evals/aquarium-qa/AQUA_M0_UNSEEN_QWEN_20261109.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),quality:'UNREVIEWED',collected},null,2));
console.log('UNSEEN_BATCH',JSON.stringify({questions:collected.length,
 results:collected.filter(x=>x.result).length,
 errors:collected.filter(x=>x.error).length,path}));
