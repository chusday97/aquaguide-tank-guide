import assert from 'node:assert/strict';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {projectVerifiedObservationBranches} from './aqua-rag-m0-conditional-branches';
const fact=CHECKED_GENERAL_FACTS.find(x=>x.id==='public:seachem:attached-green-film')!;
const [branch]=projectVerifiedObservationBranches([fact],[fact.sourceId],
 '观察水体是否均匀发绿或是只有缸壁覆盖绿膜。');
assert.ok(branch);
const sources=[{id:'S1',title:fact.sourceTitle,sourceOrigin:'external_ephemeral' as const,
 sourceTier:'authoritative' as const,reviewStatus:'unknown' as const,
 sourceIds:[fact.sourceId],sourceLinks:[{sourceId:fact.sourceId,title:fact.sourceTitle,url:fact.sourceUrl}],
 citationAllowed:true as const,relevance:'direct' as const,claimSupport:'supports' as const}];
const input={type:'result' as const,mode:'retrieved_context_plus_general' as const,
 text:'结论：观察玻璃表面出现绿膜 [S1]',citedSourceIds:['S1'],
 conditionalGuidance:{prompt:'选择实际情况',selected:true,branches:[branch]}};
const question='关于「鱼缸变绿」，我实际观察到的情况：'+fact.observationWhen+
 '。请根据我确认的现象继续给出步骤、复查和必要审批。';
const output=convertAquaV2FinalForCareQaPreview(question,input,sources);
const condition=output.conditionalGuidance?.branches[0];
assert.ok(condition,'confirmed evidence-bound branch survives');
assert.equal(condition?.steps.filter(s=>s.kind==='approved_action').length,1,
 'new narrow low-risk policy grants a real physical-care instruction');
const actual=condition!.steps.find(s=>s.kind==='approved_action')!;
assert.equal(actual.authorityId,'care08:soft-pad-film');
assert.equal(actual.riskTier,'low');
assert.match(actual.text,/软|藻擦|藻刷/u);
assert.match(condition!.recheck,/划痕|藻膜/u);
assert.ok(output.sources.some(x=>x.url.includes('aquariumcoop.com/blogs/aquarium/algae-removal')));
assert.ok(output.grounding.externalEvidenceIds.some(x=>x.includes('algae-soft-scrub')));
const notSelected=convertAquaV2FinalForCareQaPreview(question,
 {...input,conditionalGuidance:{...input.conditionalGuidance,selected:false}},sources);
assert.equal(notSelected.conditionalGuidance?.branches[0].steps.some(s=>s.kind==='approved_action'),false);
const unrelated=convertAquaV2FinalForCareQaPreview(question+' 想直接加除藻剂',input,sources);
assert.equal(unrelated.conditionalGuidance?.branches[0]?.steps.some(s=>s.kind==='approved_action'),false);
const fake=convertAquaV2FinalForCareQaPreview(question,{
 ...input,conditionalGuidance:{...input.conditionalGuidance,
 branches:[{...branch,steps:[{kind:'approved_action' as const,text:'已允许直接投除藻药物'},...branch.steps]}]},
},sources);
assert.equal(fake.conditionalGuidance?.branches.length??0,0,
 'LLM/shadow may not self-report approved action');
console.log('AQUA_REAL_ADAPTER_LOW_RISK_CARE08_ACTION_NOT_SELF_GRANTED_PASS');
