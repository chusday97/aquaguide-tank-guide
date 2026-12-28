/** Independent reviewer approval is necessary but not sufficient when
 * Writer invents risk strength; a useful 2-source contrast cannot be
 * silently deleted because an unrelated task score calls it 'echo'. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaDocumentLoopResult,type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3FirstAnswerTask}
 from './aqua-rag-m0-first-answer-task-evidence';
const all=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(all.documents,all.verifiedSnapshots);
const get=(id:string)=>{const p=passages.find(x=>x.documentId===id);assert.ok(p);return p;};
const milky=get('publisher-capture:aqueon-old');
const specks=get('publisher-capture:coop-cloudy-particles');
const settle=get('publisher-capture:seachem-dust-settle');
const question='我鱼缸里的水像起了一层雾，也能看到一些很细的小点漂在水中。是细菌性发白还是底砂粉尘？我暂时不想碰过滤器，能根据哪些看得见的差别区分？';
const claim=(id:string,passageId:string,kind:AquaDocumentClaim['kind'],text:string):AquaDocumentClaim=>
 ({id,passageId,kind,text});
const decision=(c:AquaDocumentClaim,source:string):AquaDocumentDecision=>({
 id:c.id,passageId:c.passageId,status:'supported',
 verifiedRelation:c.kind,originalSpan:source,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,taskEffectProof:{relation:'generic_background',
  questionFocusQuote:question,originalEffectQuote:''},reason:'independent claim-level check'});
const bad=claim('bad',milky.id,'cause',
 '在已经养鱼的鱼缸里，如果水变成像牛奶一样的白色或灰色，可能是有害细菌过度繁殖导致的。');
const unsafe=auditAquaDocumentDecisions([bad],[decision(bad,milky.text)],[milky],true,
 {question,historyUser:[]});
assert.equal(unsafe.accepted.length,0);
assert.ok(unsafe.rejected.some(x=>x.reason==='risk_severity_not_supported_in_original'));
const qualified=claim('ok',milky.id,'cause',
 '在已经养鱼的鱼缸里，如果水变成乳白或灰色，可能是细菌过度繁殖导致的。');
assert.equal(auditAquaDocumentDecisions([qualified],[decision(qualified,milky.text)],
 [milky],true,{question,historyUser:[]}).accepted.length,1);
const particle=claim('c1',specks.id,'condition',
 '如果水里能看到漂浮的小点或小颗粒，那水浑浊的原因很可能是鱼粪、多余的食物或者底砂里的粉尘。');
const dust=claim('c2',settle.id,'observation',
 '底砂或滤材的粉尘会让水变浑，但通常几个小时后就会逐渐沉降。');
const approved=[particle,dust];
const result:AquaDocumentLoopResult={
 status:'partial',userQuestion:question,answer:'',claims:approved,
 sourcePassages:[specks,settle],rejected:[],
 readOnlyCheck:null,readOnlyOutcomeContrast:null,epistemicBoundary:null,
 articlePlan:{leadClaimIds:['c1'],distinctionClaimIds:['c2']},
 retrievalAttempts:1,generationAttempts:1,specificCauseIds:[],
 relatedGeneralCauseIds:[],
 taskQuality:assessAquaG3FirstAnswerTask({question,claims:approved,
  passages:[specks,settle],specificCauseIds:[]}),
 completeForQuestion:false,
 citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority'
};
const projected=projectAquaG3DocumentResponse(result);
assert.ok(projected,'approved original-backed alternatives must not disappear');
assert.match(projected.text,/小点或小颗粒/u);
assert.match(projected.text,/几个小时后就会逐渐沉降/u);
assert.match(projected.text,/怎么分辨：/u);
assert.match(projected.text,/PARTIAL · 部分回答/u);
assert.doesNotMatch(projected.text,/「我暂时不想碰过滤器」|继续观察|有害细菌/u);
assert.deepEqual(new Set(projected.sources.map(x=>x.url)),
 new Set([specks.url,settle.url]));
// A real Writer may classify two different source conditions as CAUSE.
// A PARTIAL must not falsely claim the visible particles have no source
// relationship when the independent Reviewer explicitly approved it.
const threeClaims=[qualified,{...particle,kind:'cause' as const},dust];
const three=projectAquaG3DocumentResponse({...result,
 claims:threeClaims,sourcePassages:[milky,specks,settle],
 relatedGeneralCauseIds:['ok','c1'],
 taskQuality:assessAquaG3FirstAnswerTask({question,claims:threeClaims,
  passages:[milky,specks,settle],specificCauseIds:[]})});
assert.ok(three);
assert.match(three.text,/还差哪条依据：PARTIAL/u);
assert.match(three.text,/不同的适用条件与可能解释/u);
assert.doesNotMatch(three.text,/「也能看到一些很细的小点漂在水中」的原因/u);
console.log('AQUA_G3_REVIEWED_CONTRAST_VISIBLE_AND_UNSOURCED_HARM_REJECTED_PASS');
