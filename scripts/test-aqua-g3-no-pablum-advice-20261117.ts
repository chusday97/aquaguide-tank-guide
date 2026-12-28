/** Product-level no-pablum regression over SHA-verified publisher fixtures.
 * These are test assertions only, not canned runtime answers or model E2E.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,type AquaDocumentLoopResult}
 from './aqua-rag-m0-document-first-shadow';
import {repeatsAquaG3ReportedTimeline,admitAquaG3DiscriminatingCheck}
 from './aqua-rag-m0-discriminating-next-check';
import {renderAquaG3EvidenceUpdate,aquaG3AsksForCertainty,
 isAquaG3ReasonUpdateIntent} from './aqua-rag-m0-cross-turn-evidence';

assert.equal(isAquaG3ReasonUpdateIntent(
 '补充：碎屑先变多，后来过滤效果才下降。这会让你的判断有什么变化？'),true);
assert.equal(isAquaG3ReasonUpdateIntent(
 '补充：水质变化时鱼儿游得费劲。这个发现会让你更倾向哪种解释？'),true);
assert.equal(isAquaG3ReasonUpdateIntent(
 '现在有哪些漂亮的水草可以养？'),false);
const source=indexAquaOriginalDocuments(
 buildAquaG3DocumentCorpus().documents,
 buildAquaG3DocumentCorpus().verifiedSnapshots)
 .find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
assert.ok(source);
const prior='我发现水质变化明显的那些天，鱼往下游费劲也在这个时段更频繁。';
const identicalNext='记录水质变化与鱼下潜费劲是否同步';
assert.equal(repeatsAquaG3ReportedTimeline(prior,identicalNext),true);
const chronology='过滤仓里的杂质先慢慢堆积，后来过滤效果才变差。';
assert.equal(repeatsAquaG3ReportedTimeline(chronology,
 '记录过滤仓杂质和过滤效果变差的先后顺序及是否同步'),true);
const notYetObserved='过滤仓里堆积了杂质，过滤效果也变差了，但是还不知道谁先发生。';
assert.equal(repeatsAquaG3ReportedTimeline(notYetObserved,
 '记录过滤仓杂质与过滤效果变差的先后顺序及是否同步'),false);
assert.equal(repeatsAquaG3ReportedTimeline(
 '我养的小鱼有时候头朝下游，可能是什么原因？',identicalNext),false);
const approved=[{kind:'cause' as const,
 text:'当水质条件不稳定时，鱼可能受到应激并影响鱼鳔功能。',
 passageId:source.id}];
assert.equal(admitAquaG3DiscriminatingCheck(
 identicalNext,prior,approved,{requireSourceOrTimeline:true}),null,
 'A source-related temporal comparison still adds ZERO information if USER already reported it');
const result:AquaDocumentLoopResult={
 status:'partial',userQuestion:prior,answer:'',claims:[{
  id:'c1',passageId:source.id,kind:'cause',
  text:approved[0].text}],rejected:[],sourcePassages:[source],
 readOnlyCheck:identicalNext,readOnlyOutcomeContrast:null,
 epistemicBoundary:null,articlePlan:{leadClaimIds:['c1'],distinctionClaimIds:[]},
 retrievalAttempts:1,generationAttempts:1,specificCauseIds:[],
 relatedGeneralCauseIds:['c1'],completeForQuestion:false,
 citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority'
};
const projected=projectAquaG3DocumentResponse(result);
assert.ok(projected);
assert.match(projected.text,/^(?:直接回答|可以先考虑)：/u);
assert.doesNotMatch(projected.text,/下一步：|还不能确定：|继续观察|是否同步/u,
 'a conditional sourced explanation is enough without forced caveat or re-observation');
const cause={text:approved[0].text,passageId:source.id,
 documentId:source.documentId,originalEnglish:source.text,
 url:source.url,publisher:source.publisher,textSha256:source.textSha256,
 scope:'related_general' as const};
const update={status:'supports' as const,approval:'independent_comparison' as const,
 cause,observedQuote:'水质变化大时鱼也更难潜下去',
 explanation:'',limit:''};
const defaultAnswer=renderAquaG3EvidenceUpdate(update);
assert.match(defaultAnswer,/^直接回答：.*\*\*更支持\*\*/u);
assert.match(defaultAnswer,/\[S1\]/u);
assert.doesNotMatch(defaultAnswer,/还不能确定|这并不等于确定|资料讲的是|观察是否/u);
assert.doesNotMatch(defaultAnswer,/你补充说：「/u);
assert.equal(aquaG3AsksForCertainty('这个原因能确定吗？'),true);
assert.equal(aquaG3AsksForCertainty('我补充了新的观察'),false);
const explicit=renderAquaG3EvidenceUpdate(update,{certaintyAsked:true});
assert.match(explicit,/还不能确定：/u);
assert.equal((explicit.match(/还不能确定：/gu)??[]).length,1);
const unresolved=renderAquaG3EvidenceUpdate({...update,
 status:'unresolved',approval:'conservative_no_inference'});
assert.match(unresolved,/还差哪条依据：/u);
assert.match(unresolved,/需要补的是这条专业依据/u);
assert.doesNotMatch(unresolved,/还不能确定：|资料讲的是/u);
console.log('AQUA_G3_NO_FORCED_DISCLAIMER_OR_ALREADY_REPORTED_OBSERVATION_PASS',JSON.stringify({
 sourceCount:projected.sources.length,first:projected.text,
 followup:defaultAnswer,explicit
}));
