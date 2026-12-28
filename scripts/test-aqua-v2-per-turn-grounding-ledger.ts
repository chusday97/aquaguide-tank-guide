import assert from 'node:assert/strict';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

type Message={role:'system'|'user'|'assistant';content:string};
const q='两条迷你鹦鹉鱼已经一起守罐，但一直没看到卵。我怎样区分还没产和已经产过？';
const previousQuestion='迷你鹦鹉鱼为什么不产卵？';
const speculativeAssistant='它们已经成功配对，应该维持26–28°C，可能吞掉了卵。';
const userHistory=[
 {role:'user' as const,content:previousQuestion},
 {role:'assistant' as const,content:speculativeAssistant},
];
const social=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0021:socialBehavior');
assert.ok(social,'keep REAL reviewed social behavior metadata');
const events=[];
let messagesSeen:Message[]=[];
for await(const e of runAquaV2LocalModelFirst({question:q,history:userHistory},{
 retrieve:()=>[{unit:social,score:70,matchedTerms:['迷你鹦鹉鱼']}],
 assessEvidence:async()=>[],
 stream:async function*(messages){messagesSeen=messages;yield '共同守罐只是观察线索，不能单凭这一点确认配对，更不能确定已经产卵。';},
}))events.push(e);
assert.ok(events.some(e=>e.type==='result'));
assert.ok(messagesSeen.length>=4,'system plus history plus current user content');
const last=messagesSeen.at(-1);
assert.equal(last?.role,'user');
const payload=JSON.parse(last.content);
const ledger=payload.groundingLedger;
assert.ok(ledger,'each generation must receive a per-turn evidence ledger');
assert.ok(ledger.userStatements.some((x:any)=>x.text===q&&x.kind==='current_user'));
assert.ok(ledger.userStatements.some((x:any)=>x.text===previousQuestion&&x.kind==='previous_user'));
assert.ok(!ledger.userStatements.some((x:any)=>x.text===speculativeAssistant),
 'past AI assumptions must not be promoted to user-observed evidence');
assert.equal(ledger.previousAssistantAuthority,'conversation_context_not_verified_fact');
assert.deepEqual(ledger.directlyCitableSources,[],
 'same-species social-behavior source cannot be directly cited for breeding causes');
assert.ok(ledger.contextOnlySources.some((x:any)=>x.id==='B1'&&x.citationAllowed===false));
assert.equal(ledger.subjectIdentityScope?.granularity,'commercial_lineage_only',
 'the current model input must disclose that commercial mini-parrot exact taxonomy is unconfirmed');
assert.equal(ledger.subjectIdentityScope?.reproductionAuthority,'not_established',
 'an inherited convict-cichlid social fact must not become mini-parrot breeding authority');
assert.match(ledger.contextOnlySources.find((x:any)=>x.id==='B1')?.scope||'',/基础种|商业品系/u,
 'B1 context must disclose its cross-identity proxy limitation');
assert.ok(ledger.unresolvedTopics.includes('配对成功'));
assert.ok(ledger.unresolvedTopics.includes('精确水质/温度/成熟年龄参数'));
assert.ok(ledger.generationRules.some((x:string)=>x.includes('先回答')));
assert.ok(ledger.generationRules.some((x:string)=>x.includes('不能')&&x.includes('已确认')));

const species=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(species,'real reviewed neon tetra social fact');
let sourceLedger:any;
for await(const e of runAquaV2LocalModelFirst({question:'红绿灯鱼至少需要多少条一起养？'},{
 retrieve:()=>[{unit:species,score:85,matchedTerms:['红绿灯鱼']}],
 assessEvidence:async(_question,candidates)=>candidates.map(c=>c.id),
 stream:async function*(messages){sourceLedger=JSON.parse(messages.at(-1)!.content).groundingLedger;
  yield '根据已审核资料，至少建议八条成群活动 [S1]。';},
 verifyClaims:async()=>[],
})){void e;}
assert.ok(sourceLedger.directlyCitableSources.some((x:any)=>x.id==='S1'));
assert.equal(sourceLedger.contextOnlySources.length,0);
assert.equal(sourceLedger.subjectIdentityScope,null,
 'reviewed ordinary neon tetra social facts must not gain invented commercial identity holds');
assert.ok(sourceLedger.directlyCitableSources.every((x:any)=>!('knowledgeId' in x)
 && !('actualSourceIds' in x) && !('url' in x)));
console.log('AQUA_V2_PER_TURN_SOURCE_AUTHORITY_LEDGER_CONTRACT_PASS');
