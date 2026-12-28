/**
 * G3 response-state presentation regression: consumes ONLY already
 * source-reviewed claim-shaped fixtures from the current SHA corpus.
 * It does not create RAG answers, re-run Writer, or grant source authority.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,type AquaDocumentLoopResult}
 from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3FirstAnswerTask}
 from './aqua-rag-m0-first-answer-task-evidence';
import {placeAquaGroundedFollowupDelta}
 from './aqua-rag-m0-followup-observation-delta';
const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const find=(id:string)=>{
 const p=passages.find(x=>x.documentId===id);
 assert.ok(p,'source authority must come from SHA-verified publisher');
 return p;
};
const wrap=(args:{
 question:string;source:ReturnType<typeof find>;kind:'cause'|'observation';
 claim:string;full:boolean;specificCauseIds?:readonly string[];
 relatedGeneralCauseIds?:readonly string[];nextCheck?:string|null;
 boundary?:string|null;
}):AquaDocumentLoopResult=>{
 const c={id:'c1',passageId:args.source.id,kind:args.kind,text:args.claim};
 return{
  status:args.full?'complete':'partial',answer:'',userQuestion:args.question,
  claims:[c],rejected:[],sourcePassages:[args.source],
  readOnlyCheck:args.nextCheck??null,readOnlyOutcomeContrast:null,
  epistemicBoundary:args.boundary??null,articlePlan:{
   leadClaimIds:['c1'],distinctionClaimIds:[]},
  ...(args.specificCauseIds?{specificCauseIds:args.specificCauseIds}:{}),
  ...(args.relatedGeneralCauseIds?{relatedGeneralCauseIds:args.relatedGeneralCauseIds}:{}),
  taskQuality:assessAquaG3FirstAnswerTask({
   question:args.question,claims:[c],passages:[args.source],
   specificCauseIds:args.specificCauseIds}),
  retrievalAttempts:1,generationAttempts:1,
  completeForQuestion:args.full,
  citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority'
 };
};
const filter=find('original-atom:public:aquariumcoop:filter-efficiency-debris');
const general=projectAquaG3DocumentResponse(wrap({
 question:'过滤器积攒了碎屑，最近出水效果变弱，可能是什么原因？',
 source:filter,kind:'cause',
 claim:'过滤器积累碎屑后，如果不清空，可能无法像之前一样高效工作。',
 full:false,specificCauseIds:[],relatedGeneralCauseIds:['c1'],
 nextCheck:'观察最近出水效果变弱是否持续变化'
}));
assert.ok(general);
assert.match(general.text,/^可以先考虑：/u);
assert.match(general.text,/过滤器积累碎屑/u);
assert.doesNotMatch(general.text,/\n还不能确定：|\n下一步：/u,
 'the approved conditional already says possible; do not add blanket caveat or hollow task');
assert.doesNotMatch(general.text,/^直接回答：|观察.*是否持续变化|\n来源：/u);
assert.equal(general.sources.length,1);
const plant=find('original-atom:public:buceplant:newplant-translucent-melting-cause');
const indication=projectAquaG3DocumentResponse(wrap({
 question:'新买的水草叶子发黄、半透明，是缺肥导致的吗？',
 source:plant,kind:'observation',
 claim:'新入缸水草的黄叶或半透明叶片更可能是融叶的迹象，而非缺氮。',
 full:false,nextCheck:null
}));
assert.ok(indication);
assert.match(indication.text,/^一个可能的线索：/u);
assert.match(indication.text,/融叶的迹象/u);
assert.doesNotMatch(indication.text,/下一步：|确诊|\n来源：/u);
const fish=find('publisher-capture:petmd-fish-swim-bladder-water');
const caused=projectAquaG3DocumentResponse(wrap({
 question:'鱼可能是因水质突然不稳游动异常，为什么？',
 source:fish,kind:'cause',
 claim:'当水质条件不稳定时，鱼会受到应激，并可能干扰鱼鳔的功能。',
 full:true,specificCauseIds:['c1'],nextCheck:null
}));
assert.ok(caused);
assert.match(caused.text,/^直接回答：/u);
assert.match(caused.text,/水质条件不稳定时/u);
assert.doesNotMatch(caused.text,/\n下一步：|\n来源：|\n尚不能确认：/u);
// Two separately source-reviewed passages: a bounded causal condition must
// not disappear merely because task scoring cannot confirm this USER's
// individual outcome, and it must lead rather than trail a symptom echo.
const fishSign=find('publisher-capture:vetofish-abnormal-buoyancy-signs');
const boundedFish=wrap({question:'鱼偶尔头朝下还很难下潜，是什么原因？',
 source:fish,kind:'cause',
 claim:'当水质条件不稳定时，鱼可能受到应激并影响鱼鳔功能。',
 full:false,specificCauseIds:[],relatedGeneralCauseIds:['c1']});
const twoSourceClaims=[...boundedFish.claims,{id:'c2',
 passageId:fishSign.id,kind:'observation' as const,
 text:'鱼可能出现头朝下、下沉或持续游动才能停在原处的表现。'}];
const twoSourceResult:AquaDocumentLoopResult={...boundedFish,
 claims:twoSourceClaims,sourcePassages:[fish,fishSign],
 articlePlan:{leadClaimIds:['c1'],distinctionClaimIds:['c2']},
 taskQuality:assessAquaG3FirstAnswerTask({
  question:'鱼偶尔头朝下还很难下潜，是什么原因？',
  claims:twoSourceClaims,passages:[fish,fishSign],specificCauseIds:[]
 })};
const twoSourceShown=projectAquaG3DocumentResponse(twoSourceResult);
assert.ok(twoSourceShown);
assert.match(twoSourceShown.text,/^可以先考虑：当水质条件不稳定/u);
assert.match(twoSourceShown.text,/还可以留意：鱼可能出现头朝下/u);
assert.doesNotMatch(twoSourceShown.text,/^直接回答：/u);
assert.deepEqual(twoSourceShown.sources.map(x=>x.url),[fish.url,fishSign.url]);
const explicitCertainty=projectAquaG3DocumentResponse(wrap({
 question:'能够确定这一定是过滤器积污导致的吗？',source:filter,
 kind:'cause',claim:'过滤器积累碎屑后，可能无法像以前一样高效工作。',
 full:false,relatedGeneralCauseIds:['c1'],
 boundary:'单靠这条现象还不能确定过滤器积污就是唯一原因。'
}));
assert.ok(explicitCertainty);
assert.match(explicitCertainty.text,/还不能确定：单靠这条现象/u);
assert.equal((explicitCertainty.text.match(/还不能确定：/gu)??[]).length,1);
const noClaims:typeof caused extends never?never:AquaDocumentLoopResult={
 ...wrap({question:'为什么',source:fish,kind:'cause',
 claim:'水质不稳定会导致应激。',full:false}),
 claims:[]
};
assert.equal(projectAquaG3DocumentResponse(noClaims),null,
 'zero approved facts must not manufacture an answer');
const delta=placeAquaGroundedFollowupDelta(general.text,{
 polarity:'observed',statement:'用户新报告的变化与先前检查吻合，但不证明一个具体原因。',
 previousCheck:'观察是否明显变弱',affects:'observed_sign_only'
});
assert.match(delta,/\n补充说明：用户新报告的变化/u);
assert.doesNotMatch(delta,/\n还不能确定：/u);
console.log('AQUA_G3_ANSWER_STATES_CAUSE_SIGN_GENERAL_EMPTY_AND_FOLLOWUP_PASS',JSON.stringify({
 general:general.text,sign:indication.text,causal:caused.text,
 followup:delta
}));
