import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {validateSource} from './aqua-rag-m0-typed-authority';
import {buildReviewedSpeciesFactAnswer} from './aqua-rag-m0-reviewed-species-fact-answer';
import {parseAndAuditOnePass} from './aqua-rag-m0-onepass-question-answer';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const original=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_RERANK_REAL_QWEN_TWO_TOPIC_20261110.json','utf8'));
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const other=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const records:any[]=[];
try{
 for(const row of original.output){
   if(row.intent.task!=='fact'){
    // The no-source path now uses a new direct-model contract, which cannot
    // truthfully be represented as replay of the old ONEPASS Qwen draft.
    console.log('AQUA_OLD_ONEPASS_NO_SOURCE_SKIPPED_USE_DIRECT_MODEL_TEST');
    continue;
   }
   const trace:any[]=[],events:any[]=[];let calls=0;  const intent={task:row.intent.task,subjectQuote:row.intent.questionSubject,
   target:row.intent.target,searchTerms:row.intent.searchTerms};
  const runner=createAquaM0TypedRunner({
   generate:async messages=>{
    calls++;
    if(messages[0].content.includes('提问理解器'))return JSON.stringify(intent);
    if(messages[0].content.includes('你是Aqua鱼缸养护问答模型'))return row.rawDraft.raw;
    throw Error('unexpected prompt in frozen true-model replay');
   },
   onTrace:t=>trace.push(t),
  });
  for await(const e of runner({question:row.question,history:[]}))events.push(e);
  const result=events.find(e=>e.type==='result')??null;
  const err=events.find(e=>e.type==='error')??null;
  assert.ok(result&&!err,'frozen model proposal should produce a bounded answer');
   assert.equal(calls,1,'unique reviewed source should not require a second model citation draft');  if(intent.task==='fact'){
   assert.match(result.text,/交接器/);
   assert.match(result.text,/母鱼/);
   assert.deepEqual(result.citedSourceIds,['S1']);
   const source=events.find(e=>e.type==='sources')?.sources?.[0];
   assert.equal(source.reviewStatus,'reviewed');
   assert.equal(source.sourceOrigin,'canonical');
    assert.ok(trace.some(t=>
     (t.stage==='intent_first_direct_reviewed_fact'&&t.detail.actionPermission===false)
     ||(t.stage==='intent_first_reviewed_species_fact'
      &&t.detail.actionPermission===false&&t.detail.modelDraftNotUsed===true)));  }else{
   assert.deepEqual(result.citedSourceIds,[]);
   assert.doesNotMatch(result.text,/气泡|半透明|粘附感|变浅/);
   assert.match(result.text,/无法直接判定/);
  }
  records.push({question:row.question,originalTrueModelDraft:row.rawDraft.raw,
   newAnswer:result.text,sourceIds:result.citedSourceIds,
   mode:result.mode,scientificReview:'not_independently_signed'});
  console.log('AQUA_REAL_QWEN_REPLAY',row.question,JSON.stringify({
   answer:result.text,cited:result.citedSourceIds}));
 }
 const env=canonicalAquariumRetrievalIndex.find(u=>u.id==='species:sp_0436:environment');
 assert.ok(env);
 const range=env.content.match(/\btemperatureRangeC\.min\s+\d+(?:\.\d+)?\s+temperatureRangeC\.max\s+\d+(?:\.\d+)?/u)?.[0];
 assert.ok(range);
 const question='我的孔雀鱼适合什么温度？';
 const intent={task:'fact' as const,subjectQuote:'孔雀鱼适合什么温度',
  target:'适合水温',searchTerms:['温度','适温范围']};
 const raw=JSON.stringify({task:'fact',questionAnchor:'孔雀鱼适合什么温度',
  directAnswer:'这份已审核资料给出了温度范围。',
  nextCheck:null,followUp:null,evidence:[{id:env.id,quote:range}]});
 const decision=parseAndAuditOnePass(raw,question,[{
  id:env.id,title:env.title,excerpt:env.content,review:'reviewed',
 }]);
 assert.equal(decision.accepted,true,JSON.stringify(decision.rejectedReasons));
 const field=buildReviewedSpeciesFactAnswer(question,intent,decision);
 assert.ok(field,'reviewed typed numeric field should be projected without model-invented optimal temperature');
 assert.match(field.text,/18–28℃/);
 assert.equal(validateSource(field.source),true);
 assert.equal(field.source.kind,'canonical');
 const ungrounded=buildReviewedSpeciesFactAnswer(question,intent,
  parseAndAuditOnePass(JSON.stringify({...JSON.parse(raw),
   evidence:[{id:env.id,quote:'temperatureRangeC.min 18'}]}),question,[{
   id:env.id,title:env.title,excerpt:env.content,review:'reviewed',
  }]));
 assert.equal(ungrounded,null,'partial numeric quote cannot authorize the entire range');
 console.log('AQUA_REVIEWED_SPECIES_TYPED_RANGE_PASS',field.text);
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
 if(other===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=other;
}
writeFileSync('evals/aquarium-qa/AQUA_RERANK_REVIEWED_FACT_TRUE_QWEN_REPLAY_20261110.json',
 JSON.stringify({date:new Date().toISOString(),records,
  expertScientificClaimsIndependentlyReviewed:false,productionEligible:false},null,2));
console.log('AQUA_REVIEWED_FACT_TRUE_QWEN_REPLAY_PASS',records.length);
