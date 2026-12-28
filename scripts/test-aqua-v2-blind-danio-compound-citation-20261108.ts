/**
 * RED→GREEN: replay genuinely generated new Qwen answer + real Qwen verifier
 * response; do not call model/cloud. Regression for source-quoted compound
 * semicolon clauses: citation must travel with each proven atomic source fact.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const base='evals/aquarium-qa/AQUA_M0_ACTION_SUFFICIENCY_BLIND_REAL_QWEN_2026-11-08';
const saved=JSON.parse(fs.readFileSync(base+'.json','utf8'));
assert.equal(saved.modelCalls,5);assert.equal(saved.modelWindowClosed,true);
const events=fs.readFileSync(base+'.trace.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
const raw=events.filter(e=>e.type==='provider'&&e.value.kind==='answer'&&e.value.phase==='completed');
const reviewers=events.filter(e=>e.type==='provider'&&e.value.kind==='verify'&&e.value.phase==='completed');
assert.equal(raw.length,2);assert.equal(reviewers.length,1);
const reviewedProofs=JSON.parse(reviewers[0].value.rawResponse).checks;
assert.equal(reviewedProofs.length,2);
const groupProof=reviewedProofs.find((p:any)=>p.sourceId==='S5');
assert.ok(groupProof?.quote.includes('8–10 条；足够群体能降低紧张'));
const q=saved.questions[1] as string, draft=raw[1].value.rawResponse as string;
assert.ok(draft.includes('至少为 8–10 条')&&draft.includes('[S5]'));
let calls=0;let relevant:readonly {id:string;knowledgeId:string;text:string}[]=[];
const emitted=[];
for await (const event of runAquaV2LocalModelFirst({question:q},{
 assessEvidence:async(_q,candidates)=>{relevant=candidates;return ['S1','S5'];},
 verifyClaims:async()=>reviewedProofs,
 stream:async function*(){calls++;yield draft;},
}))emitted.push(event);
assert.equal(calls,1,'offline replay only, no model');
const result=emitted.find((e:any)=>e.type==='result') as any;
assert.ok(result&&result.text.length>90);
const originalS5=relevant.find(x=>x.id==='S5');
assert.ok(originalS5?.text.includes(groupProof.quote),'source quote must be actual admitted canonical source');
const s5Knowledge=canonicalAquariumRetrievalIndex.find(x=>x.id===originalS5.knowledgeId);
assert.equal(s5Knowledge?.metadata.reviewStatus,'reviewed');
assert.ok(result.text.includes('不建议')&&result.text.includes('30'));
assert.deepEqual(result.citedSourceIds.sort(),['S1','S5']);
assert.doesNotMatch(result.text,/群游数量的具体阈值需要本轮可核验的物种依据/u,
 'a same-turn reviewed 8–10 group number must not be called unavailable');
assert.match(result.text,/至少 8–10 条\s*\[S5\]/u,
 'citation must attach to reviewed quantitative atom before semicolon splits');
assert.equal(emitted.filter((e:any)=>e.type==='token').map((x:any)=>x.text).join(''),result.text,
 'raw generation must not leak before approved display');
console.log('AQUA_REAL_QWEN_COMPOUND_SOURCE_QUOTE_RED_TO_GREEN',JSON.stringify({
 modelCallsAdded:0,reviewedS5:originalS5.knowledgeId,
 text:result.text,verified:['S1','S5'],scientificApproval:false
}));
