import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
const source=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_RERANK_REAL_QWEN_TWO_TOPIC_20261110.json','utf8'));
const row=source.output.find((r:any)=>r.intent.task==='fact');
assert.ok(row,'stored authentic Qwen draft for reviewed fact');
const prev=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;
 const events:AquaV2ShadowEvent[]=[];
 for await(const event of createAquaM0TypedRunner({generate:async messages=>{
  calls++;
  if(messages[0].content.includes('提问理解器'))
   return JSON.stringify({task:row.intent.task,subjectQuote:row.intent.questionSubject,
    target:row.intent.target,searchTerms:row.intent.searchTerms});
  if(messages[0].content.includes('你是Aqua鱼缸养护问答模型'))return row.rawDraft.raw;
  throw new Error('unexpected Qwen model prompt '+calls);
 }})({question:row.question,history:[]})) events.push(event);
  assert.equal(calls,1,'unique reviewed field must bypass unnecessary model citation draft'); const result=events.find((e):e is Extract<AquaV2ShadowEvent,{type:'result'}>=>e.type==='result');
 const sources=events.find((e):e is Extract<AquaV2ShadowEvent,{type:'sources'}>=>e.type==='sources');
 assert.ok(result&&sources,'reviewed result and source event required');
 assert.deepEqual(result.citedSourceIds,['S1']);
 const adapted=convertAquaV2FinalForCareQaPreview(row.question,result,sources.sources);
 console.log('AQUA_REAL_MODEL_DRAFT_PREVIEW_ADAPTER',JSON.stringify({
  originalText:result.text,sourceEventCount:sources.sources.length,
  visibleAnswer:adapted.answer,linkCount:adapted.sources.length,
  canonical:adapted.grounding.canonicalUnitIds,mode:adapted.answerMode,
 }));
 assert.match(adapted.answer,/\[S1\]/,'inline citation must remain when provenance is verified');
 assert.equal(adapted.answerMode,'kb_answer','reviewed source must not be lost by the current adapter');
 assert.ok(adapted.sources.length>0,'React needs a real https source link');
 assert.ok(adapted.sources.every(s=>s.tier==='reviewed'&&s.url.startsWith('https://')));
 assert.ok(adapted.grounding.canonicalUnitIds.some(id=>id.endsWith(':sexIdentification')));
 console.log('AQUA_REVIEWED_QWEN_TO_EXISTING_REACT_SOURCE_BRIDGE_PASS');
}finally{
 if(prev===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prev;
}
