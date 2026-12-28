import assert from 'node:assert/strict';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {projectVerifiedObservationBranches} from './aqua-rag-m0-conditional-branches';
const fact=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:seachem:floating-green-water')!;
const [valid]=projectVerifiedObservationBranches([fact],[fact.sourceId],
 '观察水体是均匀发绿还是仅玻璃有绿膜');
assert.ok(valid);
const sources=[{id:'S1',title:fact.sourceTitle,sourceIds:[fact.sourceId],
 reviewStatus:'unknown' as const,sourceOrigin:'external_ephemeral' as const,
 sourceTier:'authoritative' as const,
 sourceLinks:[{sourceId:fact.sourceId,title:fact.sourceTitle,url:fact.sourceUrl}],
 citationAllowed:true as const,relevance:'direct' as const,claimSupport:'supports' as const}];
const final={type:'result' as const,mode:'retrieved_context_plus_general' as const,
 text:'结论：核对现象 [S1]',citedSourceIds:['S1'],
 conditionalGuidance:{prompt:'选择你观察到的情况',branches:[valid]}};
const normal=convertAquaV2FinalForCareQaPreview('鱼缸变绿',final,sources);
assert.equal(normal.conditionalGuidance?.branches.length,1);
const forge=(alter:any)=>convertAquaV2FinalForCareQaPreview('鱼缸变绿',{
 ...final,conditionalGuidance:{...final.conditionalGuidance,
  branches:[{...valid,...alter}]},
},sources);
assert.equal(forge({steps:[
 {kind:'read_only',text:'立即加药，随后确认是否改善'},...valid.steps.slice(1),
]}).conditionalGuidance,undefined,'model must not smuggle physical treatment via read_only');
assert.equal(forge({steps:[...valid.steps.slice(0,2),{
 kind:'hold',text:'已批准你立即拆机通电',
}]}).conditionalGuidance,undefined);
assert.equal(forge({sourceIds:['public:unknown']}).conditionalGuidance,undefined);
assert.equal(forge({observation:'完全不匹配的表现'}).conditionalGuidance,undefined);
assert.equal(forge({stopOrEscalate:'可以直接加药'}).conditionalGuidance,undefined);
console.log('AQUA_CONDITION_ADAPTER_REBINDS_CITATIONS_AND_REJECTS_PHYSICAL_SMUGGLING_PASS');
