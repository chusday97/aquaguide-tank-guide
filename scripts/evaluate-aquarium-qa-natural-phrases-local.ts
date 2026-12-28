import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
// Research probes authored during local audit, not independently collected
// forum questions, medically reviewed gold, or normal model quality metrics.
const questions=[
'孔雀鱼水温多少度才合适','神仙鱼酸碱度大概多少','孔雀鱼水质硬度有什么要求',
'孔雀鱼能单养吗','孔雀鱼有什么社交习性','神仙鱼怎么繁殖','孔雀鱼怎么繁殖',
'孔雀鱼长大有多长','孔雀鱼成年能长到多大','神仙鱼成体能长多大',
'神仙鱼对水质要求是什么','神仙鱼的ph范围是多少','红绿灯鱼吃什么',
'孔雀鱼雄鱼有啥特点','孔雀鱼怀孕多久产仔','我家的金鱼突然不爱游',
'鱼缸有泡沫是为什么','鱼一直躲在过滤器下面怎么回事',
'过滤器水流太急怎么办','我的缸总是长褐藻怎么办',
'刚买的斗鱼要隔离观察吗','喂鱼时不小心喂多了怎么办',
'我不知道水温也能判断吗','孔雀鱼是淡水还是半咸水',
'我的孔雀鱼几天不吃食正常吗','灯鱼群游需要多少条',
'水草缸每天需要开灯多久',
] as const;
const rows=[] as Array<Record<string,unknown>>;
const totals={probes:questions.length,outOfScope:0,noAnswer:0,
  guidedClarificationWithoutVerifiedAnswer:0,unhandledNullMode:0,
  internalFieldLeak:0,noUsefulAction:0,notReviewed:questions.length};
for(const question of questions){
  const retrieval=runAquariumKeywordBaseline(question,8);
  const x=await answerAquariumQuestion({question},{
    runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{
      fetchImpl:async()=>{throw Error('offline research, no network');},
    }),
    generator:async()=>{throw Error('local forced model outage');},
    knowledgeGapRecorder:async()=>undefined,
  });
  const leak=/\b(?:waterType|waterTypes|phRange|hardnessDgh|sexRatioGuidance|fertilization|parentalCare|gestationOrIncubation|adultLengthCm|temperatureRangeC|reliableFromLifeStage|predationRisk|spaceNotes)\b/u.test(x.answer);
  const noAnswer=x.answerMode===null;
  const badAction=!/下一步：|Next step:/u.test(x.answer);
  const guidedClarification=noAnswer&&x.requiresClarification&&!badAction&&/追问：/u.test(x.answer);
  if(guidedClarification)totals.guidedClarificationWithoutVerifiedAnswer++;
  if(noAnswer&&!guidedClarification)totals.unhandledNullMode++;
  if(x.answerMode==='out_of_scope')totals.outOfScope++;
  if(noAnswer)totals.noAnswer++;
  if(leak)totals.internalFieldLeak++;
  if(badAction)totals.noUsefulAction++;
  rows.push({
    question,answerMode:x.answerMode,risk:x.risk,retrievalHit:retrieval.canonicalHit,
    retrievedTop2:retrieval.results.slice(0,2).map(y=>y.unit.id),
    citedCanonicalUnitIds:x.grounding.canonicalUnitIds,
    internalFieldLeak:leak,hasActionSection:!badAction,
    guidedClarificationWithoutVerifiedAnswer:guidedClarification,requiresClarification:x.requiresClarification,
    // Keep local research records; no real user data or provider calls.
    answer:x.answer,
  });
}
const report={study:'aquarium-qa-27-exploratory-phrases-model-offline-v1',date:'2026-10-31',
  provenance:'assistant-authored novel phrasings; NOT external real-user data',
  limitation:'Offline model-failure diagnostic. Null modes with an actionable clarification remain unverified, not promoted to correct KB answers. Heuristic presence of a next-action section is NOT action usefulness or factual accuracy, semantic entailment, clinical safety, or real model quality.',
  totals,rows};
fs.mkdirSync('evaluation/product',{recursive:true});
const dest='evaluation/product/aquarium-qa-natural-phrases-model-outage.v1.json';
fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');
console.log('QA_NATURAL_PHRASES_DIAGNOSTIC='+JSON.stringify(totals));
console.log('Unresolved='+JSON.stringify(rows.filter(r=>r.answerMode==='out_of_scope'||r.answerMode===null&&!r.guidedClarificationWithoutVerifiedAnswer||r.internalFieldLeak).map(r=>({question:r.question,mode:r.answerMode,leak:r.internalFieldLeak}))));
console.log('report='+dest);
