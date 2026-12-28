import assert from 'node:assert/strict';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import type {AquariumQaNetworkRuntimeResult} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const morphQuestion='迷你鹦鹉鱼不生娃';
const namedSource={
 id:'trusted-morph-page',title:'Aquarium fish reproductive overview',
 publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/',
};
const item=(text:string,id:string)=>({
 id,source:namedSource,
 claim:'此物种产卵后会照看后代。',
 evidenceText:text,
 queryRelevance:'direct' as const,claimSupport:'supports' as const,
});
// A trusted article about a parent species is not direct evidence about an
// artificial variant. This must be REJECTED before evidence_answer is granted.
const parent=await runAquariumExternalEvidenceRuntime(morphQuestion,async()=>[
 item('Amatitlania nigrofasciata deposits eggs and the parents guard offspring.','parent-only')
]);
assert.equal(parent.planned.externalRetrievalPolicy,'trusted');
assert.equal(parent.outcome.status,'insufficient','parent evidence must not certify the named morph');
assert.equal(parent.resolved.answerMode,null);
assert.equal(parent.evidence.length,0);
assert.equal(parent.candidates.length,1,'keep trace of rejected candidate for later review');
assert.equal(parent.candidates[0].queryRelevance,'partial');

const family=await runAquariumExternalEvidenceRuntime(morphQuestion,async()=>[
 item('Cichlids often guard offspring and select spawning sites.','cichlid-family')
]);
assert.equal(family.resolved.answerMode,null,'family-wide generalization is not morph evidence');

const verified=await runAquariumExternalEvidenceRuntime(morphQuestion,async()=>[
 item('迷你鹦鹉鱼的繁殖观察应区分是否曾经产卵。','named-morph')
]);
assert.equal(verified.resolved.answerMode,'evidence_answer');
assert.deepEqual(verified.evidence.map(x=>x.id),['named-morph']);
assert.equal(verified.evidence[0].authorityUse,'citation_only');
assert.equal(verified.evidence[0].reviewStatus,'unknown');

const mixed=await runAquariumExternalEvidenceRuntime(morphQuestion,async()=>[
 item('Amatitlania nigrofasciata deposits eggs and guards young.','parent-only'),
 item('迷你鹦鹉鱼的繁殖观察应区分是否曾经产卵。','named-morph')
]);
assert.equal(mixed.resolved.answerMode,'evidence_answer');
assert.deepEqual(mixed.evidence.map(x=>x.id),['named-morph'],'never cite parent as evidence for a morph');
assert.equal(mixed.diagnostics.contextOnlyCount,1);

const blue=await runAquariumExternalEvidenceRuntime('蓝宝鹦鹉鱼不生娃',async()=>[
 item('Amatitlania nigrofasciata deposits eggs.','blue-parent')
]);
// This alias maps to multiple morphs; never use ambiguous identity as a
// back door for an unsupported direct species-specific claim.
assert.notEqual(blue.resolved.answerMode,'evidence_answer');

let gaps=0;
const answer=await answerAquariumQuestion({question:morphQuestion},{
 runtimeRunner:async()=>({
  runtime:parent,
  providerDiagnostics:{
   status:'completed',requiredTier:'trusted',searchModel:null,extractionModel:null,
   discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null,
  }
 } as AquariumQaNetworkRuntimeResult),
 generator:async()=>{throw Error('must not hallucinate on irrelevant source')},
 knowledgeGapRecorder:async()=>{gaps++},
});
assert.equal(gaps,1);
assert.equal(answer.answerMode,null);
assert.match(answer.answer,/迷你鹦鹉鱼/);
assert.match(answer.answer,/追问：/);
assert.equal(answer.grounding.externalEvidenceIds.length,0);
assert.ok(answer.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));

console.log('QA_EXTERNAL_MORPH_IDENTITY_GATE=PASS parent/family evidence insufficient; exact morph accepted as ephemeral; mixed evidence filtered, safe fallback');
