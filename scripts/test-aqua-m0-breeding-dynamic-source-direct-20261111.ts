import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const question='迷你鹦鹉鱼一直没有产卵，怎么判断是否有繁殖迹象？';
const intent={task:'fact' as const,subjectQuote:'迷你鹦鹉鱼一直没有产卵',
 target:'该鱼繁殖迹象识别',searchTerms:['迷你鹦鹉鱼','产卵','配对']};
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;const events:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async()=>{
  calls++;if(calls===1)return JSON.stringify(intent);
  throw Error('exact species source-fact observations must not need a second untrusted source-selection JSON');
 }});
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'current, exact species-source evidence should be sufficient to give a bounded observation answer');
 assert.ok(result.citedSourceIds.length===2);
 assert.ok(result.conditionalGuidance?.branches.length>=2);
 assert.doesNotMatch(result.text,/孕斑|强烈的繁殖信号|确定即将产卵/u);
 assert.equal(calls,1);
 console.log('AQUA_SPECIES_SOURCE_FACTS_DIRECT_DYNAMIC_RETRIEVAL_PASS');
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
}
