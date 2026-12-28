import dotenv from 'dotenv';
import {appendFileSync,writeFileSync} from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const {runAquaV2Shadow}=await import('../apps/api/src/aquarium-qa-v2-shadow.ts');
const q='迷你鹦鹉鱼为什么不产卵？';
const artifact='evals/aquarium-qa/M0_QWEN38MAX_STRUCTURED_DRAFT_REPAIR_2026-11-03.jsonl';
writeFileSync(artifact,JSON.stringify({model:'configured Bailian Qwen 3.8 Max',question:q,externalSearch:false,experimental:true})+'\n');
const started=Date.now();
for await(const e of runAquaV2Shadow({question:q},{enableExternalSearch:false,enableUnreviewedCarePilot:false,enableLlmWithSourceBoundBreeding:true,enableStructuredAnswerContract:true,onStructuredOutput:(phase,raw,issues)=>appendFileSync(artifact,JSON.stringify({phase,raw,issues:issues??[]})+'\n')})){
 if(e.type==='result'||e.type==='error')appendFileSync(artifact,JSON.stringify({phase:'final',event:e})+'\n');
 console.log(JSON.stringify({elapsedMs:Date.now()-started,event:e}));
}
