import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const question='迷你鹦鹉鱼一直没有产卵，怎么判断是否有繁殖迹象？';
const intent={task:'fact' as const,subjectQuote:'迷你鹦鹉鱼一直没有产卵',
 target:'产卵行为与繁殖迹象',searchTerms:['繁殖','产卵','筑巢','护卵']};
const facts=findCheckedGeneralEnvironmentalFacts(question,intent);
assert.ok(facts.length>=3,'a source-backed species reproduction topic needs 3 independent observed facts');
assert.ok(facts.every(f=>f.actionPermission===false&&!f.expertSigned));
assert.ok(facts.some(f=>f.sourceUrl.includes('fishbase.se')));
assert.ok(facts.some(f=>f.sourceUrl.includes('scholarworks.sfasu.edu')));
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('孔雀鱼怀孕有没有孕斑',intent),[],
 'cannot project convict-cichlid facts onto unrelated fish species');
const prev=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const events:any[]=[];let calls=0;
 const runner=createAquaM0TypedRunner({generate:async msgs=>{
  calls++;
  if(calls===1)return JSON.stringify(intent);
  if(calls===2)return JSON.stringify({questionAnchor:'迷你鹦鹉鱼一直没有产卵',
   selectedFactIds:facts.slice(0,3).map(f=>f.id),
   readOnlyCheck:'观察亲鱼是否在固定场所配对、看护巢位或守护已出现的鱼卵。'});
  throw Error('unexpected model call');
 }});
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'source-bound breeder response should answer');
 assert.ok(result.citedSourceIds.length>=2);
 assert.ok(result.conditionalGuidance?.branches.length>=2);
 assert.doesNotMatch(result.text,/孕斑|胎斑|腹侧灰白或深色斑块|确信已经准备产卵/u);
 assert.ok(result.conditionalGuidance.branches.every((b:any)=>b.steps.every((s:any)=>s.kind!=='approved_action')));
 assert.equal(calls,1);
 console.log('AQUA_BREEDING_SOURCE_BOUNDED_OBSERVATIONS_PASS',result.text);
}finally{
 if(prev===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prev;
}
