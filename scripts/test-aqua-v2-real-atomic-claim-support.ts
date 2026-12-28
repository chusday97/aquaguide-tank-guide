/**
 * RED -> GREEN: replay TWO genuinely generated local Ollama answers (frozen).
 * No new provider calls; verifies unsupported species-level frequency cannot
 * survive uncited final answer, without deleting conditional observations.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {reviewAquaV2AtomicClaims} from '../apps/api/src/aquarium-qa-v2-atomic-claim-support';

const archive=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_RAG_M0_LEDGER_ABLATION_REAL_2026-11-07.json','utf8'));
assert.equal(archive.actualModelCalls,2);
assert.deepEqual(archive.requests.map((r:{arm:string})=>r.arm),['without_ledger','with_ledger']);
const question=archive.question as string;
const history=archive.history as Array<{role:'user'|'assistant';content:string}>;
const newDraft=archive.requests[1].rawAnswer as string;
assert.match(newDraft,/迷你鹦鹉常见习性/u);
assert.deepEqual(archive.requests[1].citedSourceIds,[]);

const review=reviewAquaV2AtomicClaims(newDraft,[],[]);
assert.ok(review.atoms.length>=5,'must retain per-clause provenance classifications');
assert.ok(review.atoms.some(atom=>atom.status==='unsupported_frequency'&&atom.sourceIds.length===0));
assert.doesNotMatch(review.text,/迷你鹦鹉常见习性/u,
 'uncited species prevalence must be removed from the final answer');
assert.match(review.text,/鱼卵可能被亲鱼吞食/u,
 'do not delete a useful conditional explanation with the unsupported parenthesis');
assert.equal(review.productScientificallyApproved,false);

const prior=archive.requests[0].rawAnswer as string;
let replayed=0;
for(const [arm,draft] of [['no_ledger',prior],['ledger',newDraft]] as const){
 const events=[];
 for await(const event of runAquaV2LocalModelFirst({question,history},{
   assessEvidence:async()=>[],verifyClaims:async()=>[],
   stream:async function*(){replayed++;yield draft;},
 }))events.push(event);
 const result=events.find(event=>event.type==='result');
 assert.ok(result&&result.type==='result');
 assert.deepEqual(result.citedSourceIds,[]);
 assert.doesNotMatch(result.text,/(?:迷你鹦鹉常见习性|吃卵是常见|吃卵很常见)/u,
   arm+' unsupported species prevalence must not survive post-token guard');
 assert.match(result.text,/(?:守罐|共同守护|守护某处)/u); assert.ok(result.text.length>85,'must preserve a useful answer, not erase the whole explanation');
 assert.equal(events.filter(event=>event.type==='token').map(event=>event.text).join(''),result.text);
}
assert.equal(replayed,2,'two frozen real draft replays, zero new model requests');

const supported='红绿灯鱼最低群养数为 8 条 [S1]。';
const approved=reviewAquaV2AtomicClaims(supported,['S1'],[{id:'S1',text:'最低群养 8 条'}]);
assert.equal(approved.text,supported,'approved cited sentence remains untouched');
assert.ok(approved.atoms.some(x=>x.status==='admitted_cited_sentence'));
assert.equal(approved.productScientificallyApproved,false,'citation admission is not expert review');
const citedWithInternalComma='某行为很常见，且明确列有适用条件 [S1]。';
const entireSentence=reviewAquaV2AtomicClaims(citedWithInternalComma,['S1'],[
 {id:'S1',text:'某行为很常见，且明确列有适用条件'},
]);
assert.equal(entireSentence.text,citedWithInternalComma,
 'an already verified full cited sentence must not have its first comma-clause rewritten');
assert.ok(entireSentence.atoms.filter(x=>x.status==='admitted_cited_sentence').length>=2);
const misleadingAdjacent='某行为很常见。另有其他事实 [S1]。';
assert.doesNotMatch(reviewAquaV2AtomicClaims(misleadingAdjacent,['S1'],[
 {id:'S1',text:'另有其他事实'},
]).text,/^某行为很常见/u,
 'a citation in a later sentence must never bless an unsupported earlier assertion');

const hypothesis='如果看到鱼卵消失，可能被亲鱼吞食，也可能在隐蔽处。';
const conditional=reviewAquaV2AtomicClaims(hypothesis,[],[]);
assert.equal(conditional.text,hypothesis,'conditional explanation without unsourced frequency remains');
assert.ok(conditional.atoms.some(a=>a.status==='conditional_unverified'));

const negative='目前无法确认这种行为是否常见，不应据此判断已经产卵。';
assert.equal(reviewAquaV2AtomicClaims(negative,[],[]).text,negative,
 'uncertainty about prevalence must survive unchanged');

const uncited='这种鱼吃掉鱼卵是很常见的行为。';
const rejected=reviewAquaV2AtomicClaims(uncited,[],[]);
assert.doesNotMatch(rejected.text,/很常见/u);
assert.match(rejected.text,/缺少|尚未|无法/u);

console.log('AQUA_REAL_QWEN_ATOMIC_CLAIM_SUPPORT_OFFLINE_RED_GREEN_PASS',
 JSON.stringify({replayedRealAnswers:2,atomicClaims:review.atoms.length,
 unsupportedFrequencyAtoms:review.atoms.filter(a=>a.status==='unsupported_frequency').length,
 extraModelCalls:0,scientificApproval:false}));
