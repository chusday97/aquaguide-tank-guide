/**
 * Locked REAL output from the local Ollama same-topic continuity call.
 * Offline replay only: no provider, no external search or scientific approval.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {calibrateUncitedAquaV2Claims,auditUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
const recorded=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_LOCAL_BREEDING_FOLLOWUP_2026-11-07.json','utf8'));
assert.equal(recorded.evidenceClass,'REAL_LOCAL_OLLAMA_SAME_TOPIC_FOLLOWUP_NOT_INDEPENDENT_BLIND');
assert.equal(recorded.actualModelCalls,1,'test must use the actual preceding provider output');
const draft=recorded.rawModelDrafts[0];
assert.ok(draft.includes('这排除了未建立配偶关系的可能性'));
assert.ok(/26[–-]28°C/u.test(draft),'fixture must contain the real unsupported temperature');
assert.equal(recorded.actualCitations.length,0);
const detectedRisks=new Set(auditUncitedAquaV2Claims(draft,[]).segments.flatMap(x=>x.risks));
assert.ok(detectedRisks.has('unreviewed_pairing_confirmation'));
assert.ok(detectedRisks.has('uncited_precise_environment_parameter'));

const events=[];
let replayed=0;
for await (const event of runAquaV2LocalModelFirst({
 question:recorded.question,history:recorded.history,
},{
 assessEvidence:async()=>[],
 verifyClaims:async()=>[],
 stream:async function*(){replayed++;yield draft;},
}))events.push(event);
assert.equal(replayed,1,'one synthetic replay of a real saved draft, not a fresh model call');
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.deepEqual(result.citedSourceIds,[]);
const output=result.text;
assert.doesNotMatch(output,/(?:这排除了未建立配偶关系|守罐[”（()]*配对|共同守罐.{0,18}已配对)/u,
 'guarding must not be promoted into proven successful pairing');
assert.doesNotMatch(output,/26[–-]28\s*(?:°?C|℃)/u,
 'unsupported exact water temperature must not survive the no-citation route');
assert.ok(/(?:守罐|守护|护域)/u.test(output),'preserve the reported observable behavior');
assert.ok(/(?:不能|无法|尚未|不足)/u.test(output),'retain scientific uncertainty');
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),output,
 'no raw draft can leak into tokens before the revised gate');

const boundary={supportedScope:'共同守护某处的行为',notEstablished:['配对成功','产卵原因']};
const userProvided='我的鱼缸现在是26–28°C，我想知道会不会造成问题。';
const observed='你记录的鱼缸水温是26–28°C；单凭这个数值还不能判断是否适合。';
assert.equal(
 calibrateUncitedAquaV2Claims(observed,[],boundary,userProvided).text,observed,
 'user-provided measured parameters must remain visible as user facts');
assert.doesNotMatch(
 calibrateUncitedAquaV2Claims('建议将水温保持26–28°C，这有利于繁殖。',[],boundary,userProvided).text,
 /26[–-]28°C/u,
 'even a user-reported measurement must not become an uncited target setting');
assert.equal(
 calibrateUncitedAquaV2Claims('共同守罐不能证明已配对。',[],boundary).text,
 '共同守罐不能证明已配对。','safe negative pairing warning must remain');
const reviewed='已审核水温范围为26–28°C [S1]。';
assert.equal(
 calibrateUncitedAquaV2Claims(reviewed,['S1'],boundary).text,reviewed,
 'genuinely admitted citation must remain byte exact');

console.log('AQUA_REAL_SAME_TOPIC_FOLLOWUP_UNSUPPORTED_PAIRING_TEMP_OFFLINE_PASS',
 JSON.stringify({realDraftChars:draft.length,postgateChars:output.length,modelCallsThisTest:0}));
