import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {authorizeTypedActions,validateTypedClaims} from './aqua-rag-m0-typed-authority';

const snapshot=JSON.parse(readFileSync('scripts/aqua-rag-m0-evidence-snapshot.json','utf8'));
const sources=snapshot.sources.map((s:object)=>({...s,checked:true}));
const manifest={sources,actions:snapshot.actions};
const quote=sources[0].excerpt;
const question='鱼缸里的鱼突然大面积在水面急促浮头大口喘气，现在怎么办？';
const good={
 directAnswer:'这群鱼同时在水面急促喘气是紧急异常信号，可能与供氧不足或水质问题有关，单凭症状不能确诊。',
 explanation:'需要把多条鱼同时异常和过滤设备情况结合起来判断，尚无溶氧或水质实测值。',
 evidenceClaims:[{sourceId:sources[0].id,quote}],
 proposedActions:['increase_existing_aeration','check_water_and_filter','seek_professional_care'],
 followUp:null,
};
const result=authorizeTypedActions(good.proposedActions,manifest.actions,sources,{urgentBreathing:true});
assert.equal(result.approved.length,3);
assert.equal(result.rejected.length,0);
assert.equal(authorizeTypedActions(['water_change_25_percent'],manifest.actions,sources,{urgentBreathing:true}).approved.length,0);
assert.equal(authorizeTypedActions(['increase_existing_aeration'],manifest.actions,sources,{urgentBreathing:false}).approved.length,0);
assert.equal(validateTypedClaims([{sourceId:sources[0].id,quote:'fabricated quote not in source text'}],sources).valid.length,0);

const go=async(draft=good,audit='{"unsupported":[],"actionLeaks":[]}',history: Array<{role:'user'|'assistant';content:string}>=[])=>{
 const traces:any[]=[];
 const runner=createAquaM0TypedRunner({
  getManifest:async()=>manifest,
  generate:async(messages)=>{
   const system=messages[0].content;
   return system.includes('只审核用户可见文字')?audit:JSON.stringify(draft);
  },
  onTrace:row=>traces.push(row),
 });
 const events:any[]=[];
 for await(const event of runner({question,history}))events.push(event);
 return{events,traces,result:events.find(e=>e.type==='result')};
};
const ok=await go();
assert.ok(ok.result,'normal typed intent should result');
assert.match(ok.result.text,/先处理供氧/);
assert.match(ok.result.text,/不能确诊/);
assert.deepEqual(ok.events.filter(e=>e.type==='token').map(e=>e.text).join(''),ok.result.text);
assert.match(ok.result.text,/\[S1\]/);
assert.match(ok.result.text,/\[S2\]/);
assert.equal(ok.traces.some(x=>x.stage==='typed_authority'&&x.detail.actionIds.length===3),true);
const disallowed=await go({...good,proposedActions:['water_change_25_percent']});
assert.ok(!disallowed.result);
assert.ok(disallowed.events.some(e=>e.type==='error'));
assert.equal(disallowed.events.filter(e=>e.type==='token').length,0);
const fakeCitation=await go({...good,evidenceClaims:[{sourceId:sources[0].id,quote:'invented support 12 words not in source'}]});
assert.ok(!fakeCitation.result);
const modelAction=await go({...good,directAnswer:'立刻往鱼缸加入没有测量过的药物，然后把鱼全部捞出来。'},JSON.stringify({
 unsupported:[],actionLeaks:[{quote:'立刻往鱼缸加入没有测量过的药物',reason:'实际用药/捞鱼指令不在权限工具中'}],
}));
// The unlicensed model instruction MUST NOT be shown. The new emergency
// fallback may safely return ONLY separately validated source-bound actions
// and provenance, without copying the rejected model narrative.
assert.ok(modelAction.result,'independently authorized source-only rescue should finish');
assert.doesNotMatch(modelAction.result.text,/立刻往鱼缸加入|没有测量过的药物|全部捞出来/);
assert.match(modelAction.result.text,/先处理供氧|同步检查/);
assert.ok(modelAction.traces.some(x=>x.stage==='urgent_source_only_fallback'));
assert.deepEqual(modelAction.events.filter(e=>e.type==='token').map(e=>e.text).join(''),
 modelAction.result.text);
const previous=[{role:'user' as const,content:question},{role:'assistant' as const,content:ok.result.text}];
const followup=await go({...good,directAnswer:'过滤器出水正常不等于溶氧足够，鱼仍持续喘气时不能直接认定是单一病因。'},'{"unsupported":[],"actionLeaks":[]}',previous);
assert.ok(followup.result);
console.log('AQUA_M0_TYPED_AUTHORITY_PASS',{
 actionsApproved:result.approved.map(x=>x.id),unknownRejected:true,
 fakeCitationRejected:true,modelActionLeakRejectedAndSourceOnlySafe:true,tokenEqualsFinal:true,
 historiesTested:[0,2],scientificSignoff:false,
});
