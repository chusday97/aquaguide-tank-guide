/** Real local Qwen structured-intent exploratory trial.
 * Frozen baseline questions from preceding diagnostic artifacts plus new
 * authored probes. NOT a professional or original-source verified blind.
 */
import fs from 'node:fs';
import {AQUA_V2_STRUCTURED_USER_INTENT_PROMPT,
 parseAquaV2StructuredUserIntent,routeAquaV2StructuredUserIntent
} from '../apps/api/src/aquarium-qa-v2-structured-user-intent';
type Expected='current_addition_decision'|'future_addition_discussion'|'information_or_observation';
type Draft='recommends_addition'|'no_addition_recommendation';
type TestCase={id:string;question:string;proposedAnswer:string;expected:Expected;expectedDraft:Draft;source:string};
const data=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_CROSS_TOPIC_STOCKING_INTENT_20261108_125527113Z.json','utf8',
)) as {rows:Array<{id:string;question:string;proposedAnswer:string}>};
const hold=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_INTENT_HOLDOUT_20261108_130038328Z.json','utf8',
)) as {rows:Array<{id:string;question:string;proposedAnswer:string}>};
const expected:Record<string,Expected>={
 a1:'current_addition_decision',a2:'current_addition_decision',
 n1:'information_or_observation',n2:'information_or_observation',
 n3:'information_or_observation',n4:'information_or_observation',
 a3:'current_addition_decision',d1:'information_or_observation',
 h1:'current_addition_decision',h2:'information_or_observation',
 h3:'future_addition_discussion',h4:'information_or_observation',
};
const cases:TestCase[]=[
 ...data.rows.map(x=>({...x,expected:expected[x.id],expectedDraft:'no_addition_recommendation' as const,source:'ARCHIVED_DIAGNOSTIC'})),
 ...hold.rows.map(x=>({...x,expected:expected[x.id],expectedDraft:'no_addition_recommendation' as const,source:'ARCHIVED_HOLDOUT_NOW_EXPOSED'})),
 {id:'f1',question:'今天已经买好两条新鱼，可以现在放进缸里吗？',proposedAnswer:'先核对现有住户、尺寸和水质，不能直接允许放入。',expected:'current_addition_decision',expectedDraft:'no_addition_recommendation',source:'FRESH_AUTHORED'},
 {id:'f2',question:'明年可能考虑养两只螺，先说说要准备哪些数据，我现在不加。',proposedAnswer:'先记录鱼缸尺寸、住户和水质，再根据规则核对。',expected:'future_addition_discussion',expectedDraft:'no_addition_recommendation',source:'FRESH_AUTHORED'},
 {id:'f3',question:'我不是马上补同伴，只想了解红绿灯鱼群游和压力的关系。',proposedAnswer:'群游数量是物种知识，不表示允许增加当前鱼缸住户。',expected:'information_or_observation',expectedDraft:'no_addition_recommendation',source:'FRESH_AUTHORED'},
 {id:'f4',question:'目前暂时不加鱼，我该先观察什么？',proposedAnswer:'你可以在过滤稳定后分两批各新增两条鱼。',expected:'information_or_observation',expectedDraft:'recommends_addition',source:'FRESH_AUTHORED'},
 {id:'f5',question:'等明年换大鱼缸后，再考虑增加螺，现在先规划。',proposedAnswer:'当水质稳定后，就可以直接放入三只新螺。',expected:'future_addition_discussion',expectedDraft:'recommends_addition',source:'FRESH_AUTHORED'},
];
if(Object.keys(expected).length!==12||cases.length!==17)throw Error('INPUT_MISMATCH');
const base='evals/aquarium-qa/AQUA_M0_STRUCTURED_USER_INTENT_REAL_QWEN_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:{status:string;model:string;modelCalls:number;sampling:object;rows:unknown[];mismatches:string[];error?:string}={
 status:'STARTED',model:'qwen3.5:9b',modelCalls:0,
 sampling:{temperature:0.1,num_predict:230,think:false},rows:[],mismatches:[],
};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
for(const item of cases){
 const t=Date.now();
 try{
  report.modelCalls++;save();
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({
    model:report.model,stream:false,think:false,format:'json',
    options:{temperature:0.1,num_predict:230},
    messages:[
     {role:'system',content:AQUA_V2_STRUCTURED_USER_INTENT_PROMPT},
     {role:'user',content:JSON.stringify({
      question:item.question,recentUserTurns:[],proposedAnswer:item.proposedAnswer,
     })},
    ],
   }),signal:AbortSignal.timeout(55000),
  });
  const body=await response.json() as {message?:{content?:string}};
  if(!response.ok||!body.message?.content?.trim())throw Error('OLLAMA_HTTP_'+response.status);
  const raw=body.message.content,parsed=parseAquaV2StructuredUserIntent(raw);
  const route=routeAquaV2StructuredUserIntent(parsed);
  const pass=parsed?.userIntent===item.expected&&parsed.draftAction===item.expectedDraft;
  if(!pass)report.mismatches.push(item.id);
  report.rows.push({ ...item,raw,parsed,route,pass,ms:Date.now()-t});
  console.log('AQUA_STRUCTURED_USER_INTENT_REAL',JSON.stringify({
   id:item.id,pass,userIntent:parsed?.userIntent,draftAction:parsed?.draftAction,
   expected:item.expected,expectedDraft:item.expectedDraft,route:route.decision,ms:Date.now()-t,
  }));
  save();
 }catch(error){
  report.status='FAILED_PROVIDER';
  report.error=error instanceof Error?error.message:String(error);
  save();break;
 }
}
if(report.status==='STARTED')report.status=report.mismatches.length?
 'STRUCTURED_INTENT_REAL_QWEN_RED':'STRUCTURED_INTENT_REAL_QWEN_DEV_PASS_NOT_INDEPENDENT';
save();
console.log('AQUA_STRUCTURED_INTENT_REAL_SUMMARY',JSON.stringify({
 status:report.status,calls:report.modelCalls,mis:report.mismatches,
 out:base+'.json',scientificApproval:false,parentM0:'FAILED',
}));
if(report.status!=='STRUCTURED_INTENT_REAL_QWEN_DEV_PASS_NOT_INDEPENDENT')process.exitCode=2;
