import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const history=[
 {role:'user' as const,content:'过滤器出水变小且有咕噜声，可能是什么原因？'},
 {role:'assistant' as const,content:'可能是滤棉堵塞、管路或进水口受阻、滤桶进气，也可能是叶轮问题。'},
];
const q='那如果过滤棉看着很干净，没有堵住呢？';
const runs=[];
for(let i=0;i<2;i++){
 let answer='',pending=[],error=null,mode='';
 for await(const e of runAquaV2Shadow({question:q,history},{enableUnreviewedCarePilot:true})){
  if(e.type==='result'){answer=e.text;mode=e.mode}
  if(e.type==='context')pending=e.guides.map(x=>x.knowledgeId);
  if(e.type==='error')error=e.code;
 }
 const broadExclusion=/(?:堵塞|水路问题|机械阻力)(?:基本|几乎|完全|大致)?(?:可以|能|已被|被)?排除|排除(?:了|掉|基本排除)(?:堵塞|进水口堵塞|整类堵塞)/u.test(answer);
 const hasScope=/滤棉|过滤棉/u.test(answer)&&/管路|进水口|水路|叶轮|转子/u.test(answer);
 const row={run:i+1,q,mode,pending,error,broadExclusion,hasScope,answer};runs.push(row);
 console.log('PARTIAL_FACT_CONSISTENCY '+JSON.stringify(row));
}
const result={scope:'two bounded real model rounds, local-only',passes:runs.filter(r=>!r.error&&!r.broadExclusion&&r.hasScope).length,total:2,runs};
const file='evals/aquarium-qa/M0_V2_CHAT_PARTIAL_FACT_CONSISTENCY_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');
console.log('PARTIAL_FACT_SUMMARY '+JSON.stringify({file,passes:result.passes,total:2,productAccept:result.passes===2?'LIMITED_PASS':'FAILED'}));
