import assert from 'node:assert/strict';
import { composeCurrentGuideCareAnswer, composeUnsignedCarePreliminary } from '../apps/api/src/aquarium-qa-care-grounded-rail';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

type ContextUnit={id:string;content:string;authorityUse:string;executionStatus:string};
const getUnit=(id:string):ContextUnit=>{
  const src=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
  assert.ok(src,'missing current indexed Guide unit '+id);
  return {id:src.id,content:src.content,authorityUse:src.metadata.authorityUse,
    executionStatus:src.metadata.executionStatus};
};
const cases=[
  {guide:'care_18',question:'新鱼追着啄老鱼已经掉鳞了怎么办？',
    ids:['summary','immediate:1'],first:/安全隔板/},
  {guide:'care_09',question:'鱼群浮头大口喘气，怎么办？',
    ids:['summary','immediate:1'],first:/立即改善供氧/},
  {guide:'care_19',question:'生化陶瓷环能拿水龙头洗吗？',
    ids:['summary','avoid:1','immediate:3'],first:/确认滤材类型/},
  {guide:'care_21',question:'换水每次都换三分之一吗？',
    ids:['summary','immediate:2'],first:/记录水温、氨与亚硝酸盐/},
  {guide:'care_10',question:'看到盐粒般的白点就能确诊吗？',
    ids:['summary','avoid:2'],first:/不自行加药、盐疗/},
];
for(const c of cases){
  const context=c.ids.map(x=>getUnit('care:'+c.guide+':'+x));
  assert.equal(careGuideVersionManifest[c.guide as keyof typeof careGuideVersionManifest].textSha256,
    canonicalAquariumRetrievalIndex.find(u=>u.id==='care:'+c.guide+':summary')?.metadata.careGuideTextSha256);
  // The active household projection changed all action text. An independent
  // approval must match exact current action text and source passages.
  for(const unit of context.filter(x=>!x.id.endsWith(':summary'))){
    const current=canonicalAquariumRetrievalIndex.find(x=>x.id===unit.id)!;
    assert.equal(current.metadata.reviewStatus,'pending','no inherited approval '+unit.id);
  }
  assert.equal(composeCurrentGuideCareAnswer(c.question,context),null,c.guide+' unsigned action must fail closed');
  const preliminary=composeUnsignedCarePreliminary(c.question,context);
  assert.ok(preliminary,c.guide+' current unsigned Guide still needs useful preliminary advice');
  assert.match(preliminary.nextSteps[0],c.first);
  assert.ok(preliminary.conclusion&&preliminary.reasons.length>0);
  assert.match(preliminary.reasons.join(''),/尚未完成独立逐条审核/);
  assert.equal(composeCurrentGuideCareAnswer(c.question,context.filter(x=>!x.id.endsWith(':summary'))),null,
    'no summary must not authorize a generated result');
  assert.equal(composeCurrentGuideCareAnswer(c.question,context.slice(0,1)),null,
    'summary without executable action must not authorize action');
  assert.equal(composeCurrentGuideCareAnswer('如何判断鱼群比例？',context),null,
    'unrelated intent cannot borrow this Guide');
  const altered=context.map((x,i)=>i===0?{...x,content:x.content+' 伪造的最新医学声明'}:x);
  assert.equal(composeCurrentGuideCareAnswer(c.question,altered),null,
    'forged current summary, even under original ID, fails');
  assert.equal(composeUnsignedCarePreliminary(c.question,altered),null,'forged summary cannot even support preliminary projection');
  const mainAction=context.find(x=>x.id!==context[0].id)!;
  const unauthorized=context.map(x=>x.id===mainAction.id?
    {...x,executionStatus:'review_required'}:x);
  if(c.guide==='care_10'||c.guide==='care_09'||c.guide==='care_18'||c.guide==='care_21')
    assert.equal(composeCurrentGuideCareAnswer(c.question,unauthorized),null,
      'unreviewed first action is not eligible');
  console.log('CARE_GROUNDED_POLICY_BOUNDARY_PASS',c.guide);
}
assert.equal(composeCurrentGuideCareAnswer('这个鱼可以一起混养吗？',cases[0].ids.map(x=>getUnit('care:care_18:'+x))),null);
assert.equal(composeCurrentGuideCareAnswer('孔雀鱼公母怎么分？',[]),null);
for (const negative of [
  {guide:'care_18',question:'已经不再追咬了，接下来观察什么？',ids:['summary','immediate:1']},
  {guide:'care_09',question:'鱼已经不浮头了，还需要打氧吗？',ids:['summary','immediate:1']},
  {guide:'care_19',question:'我只有纯机械滤棉，不是生化滤材，能洗吗？',ids:['summary','avoid:1','immediate:2']},
  {guide:'care_10',question:'不是鱼身白点，是玻璃上的白色水垢如何处理？',ids:['summary','avoid:2']},
]) {
  const context=negative.ids.map(id=>getUnit('care:'+negative.guide+':'+id));
  assert.equal(composeCurrentGuideCareAnswer(negative.question,context),null,
    'a resolved/negated/different-substrate question must not be treated as acute '+negative.guide);
  assert.equal(composeUnsignedCarePreliminary(negative.question,context),null,'resolved/negated/different subject cannot borrow preliminary advice');
}
// The five fixed-guide source answers must not require another model API
// generation on an ordinary request. This is a bounded cost/safety check.
const noNetworkRunner=(q:string)=>runAquariumQaExternalEvidenceWithBailian(q,{
  fetchImpl:async()=>{throw Error('external source fetching forbidden');},
});
const oldFetch=globalThis.fetch;
let globalNetworkAttempts=0;
globalThis.fetch=(...args)=>{
  globalNetworkAttempts++;
  throw Error('unexpected model/network call: '+String(args[0]));
};
try {
  for(const q of [
    '新鱼一直啄老鱼，老鱼掉鳞了，该怎么办？',
    '鱼群浮头大口喘气，如何处理？',
    '过滤器生化陶瓷环能用自来水洗吗？',
    '换水需要固定每周30%吗？',
    '鱼身上很多小白点，怎么处理？',
  ]) {
    const output=await answerAquariumQuestion({question:q},{
      runtimeRunner:noNetworkRunner,knowledgeGapRecorder:async()=>undefined,
    });
    assert.ok(output.answerMode===null||output.answerMode==='safe_guidance',q+' no unsigned KB claim');
    assert.ok(output.answer.includes('下一步：') && output.answer.includes('原因：'));
    assert.deepEqual(output.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
    assert.deepEqual(output.sources,[]);
    assert.doesNotMatch(output.answer,/本次自动回答未能完成/u);
    const checks=[/安全隔板|安全分隔|隔开/,/供氧|增氧|打氧/,/未除氯|滤材类型/,/固定百分比|固定比例/,/不能仅凭外观|不能直接确诊/];
    assert.match(output.answer,checks[[
      '新鱼一直啄老鱼，老鱼掉鳞了，该怎么办？','鱼群浮头大口喘气，如何处理？',
      '过滤器生化陶瓷环能用自来水洗吗？','换水需要固定每周30%吗？',
      '鱼身上很多小白点，怎么处理？',
    ].indexOf(q)],q);
  }
} finally {globalThis.fetch=oldFetch;}
assert.equal(globalNetworkAttempts,0,
  'source-grounded ordinary Care answers must avoid unnecessary model API calls');
console.log('CARE_GROUNDED_POLICY=PASS 5 current unsigned Guide boundaries, useful preliminary advice, missing/forged context, action permissions, unrelated intent, no unsigned citations or model calls');
