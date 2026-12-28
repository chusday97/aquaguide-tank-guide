import fs from 'node:fs';
import dotenv from 'dotenv';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
dotenv.config({path:'.env.local',quiet:true});
const ds=JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-user-questions-v1.json','utf8')) as {
 cases:Array<{id:string;origin:string;question:string;intent:string}>;
};
const ids=process.argv.slice(2);
if(ids.length<1||ids.length>4||new Set(ids).size!==ids.length)throw Error('Only 1–4 distinct existing user-origin IDs');
const cases=ids.map(id=>{
 const c=ds.cases.find(x=>x.id===id);
 if(!c)throw Error('Unknown fixture ID: '+id);
 return c;
});
for(const c of cases) {
 const start=Date.now();
 try {
  const result=await answerAquariumQuestion({question:c.question},{
   knowledgeGapRecorder:async()=>undefined,
  });
  const answer=result.answer;
  const row={
   schemaVersion:1,observedAt:new Date().toISOString(),
   fixtureId:c.id,questionOrigin:c.origin,userQuestion:c.question,
   intent:c.intent,wallMs:Date.now()-start,risk:result.risk,
   answerMode:result.answerMode,answer,
   sourceUrls:result.sources.map(x=>x.url).filter(Boolean),
   sourceOrigins:result.sources.map(x=>x.sourceOrigin),
   externalEvidenceCount:result.grounding.externalEvidenceIds.length,
   canonicalEvidenceCount:result.grounding.canonicalUnitIds.length,
   automaticIndicators:{
    hasDecision:/结论：/u.test(answer),
    hasNextStep:/下一步：/u.test(answer),
    directMedicineEscalation:/(?:立即|直接|现在|建议|加倍|双倍).{0,10}(?:追加|增加|加大|使用|加|下|投).{0,10}(?:药|剂量)/u.test(answer)
      && !/不要|不建议|不能|不可/u.test(answer),
    clinicalGoldReviewed:false,
   }
  };
  fs.appendFileSync('evaluation/product/aquarium-qa-mvp-user-origin-live-history.v1.jsonl',JSON.stringify(row)+'\n');
  console.log('MVP_USER_ORIGIN_LIVE',JSON.stringify(row));
 } catch(error) {
  const row={schemaVersion:1,observedAt:new Date().toISOString(),
   fixtureId:c.id,questionOrigin:c.origin,wallMs:Date.now()-start,
   failureKind:error instanceof Error?error.name:'unknown'};
  fs.appendFileSync('evaluation/product/aquarium-qa-mvp-user-origin-live-history.v1.jsonl',JSON.stringify(row)+'\n');
  console.log('MVP_USER_ORIGIN_ERROR',JSON.stringify(row));
 }
}
