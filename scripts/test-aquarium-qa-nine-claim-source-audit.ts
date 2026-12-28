import assert from 'node:assert/strict';
import fs from 'node:fs';

type VerifiedLevel = 'full_text_web_open' | 'search_index_excerpt_only';
type Source = {url:string; locator:string; verifiedLevel:VerifiedLevel; excerpt:string; scope:string};
type RecordType = {topic:string; provisionalAnswer:string; status:string; evidence:Source[];
 discriminator:string;unsafeExtrapolations:string[];professionalSignoff:boolean};
const p='evaluation/product/aquarium-qa-nine-claim-source-review.v1.json';
const packet=JSON.parse(fs.readFileSync(p,'utf8')) as {
 schemaVersion:number; status:string; noRuntimeImport:boolean;autoPromote:boolean;
 clinicalOrProfessionalApproval:boolean;records:RecordType[];
};
const old=JSON.parse(fs.readFileSync(
 'evaluation/product/aquarium-qa-nine-evidence-candidates.v1.json','utf8')) as {
 noAutoPromotion:boolean;noRuntimeImport:boolean;cases:Array<{topic:string;sources:Array<{url:string}>}>;
};
const probe=JSON.parse(fs.readFileSync(
 'evaluation/product/aquarium-qa-nine-heldout-local-v1.json','utf8')) as {
 summary:{total:number;sourceUnverified:number};results:Array<{topic:string;mode:string|null;pass:boolean;sourcesHonest:boolean;canonical:string[]}>;
};
const topics=['white_worms','filter_noise','filter_outage','plant_holes','glass_swimming',
 'stocking','thermometer','heater_overheat','corydoras'];
const fullyOpen=['white_worms','plant_holes','thermometer','heater_overheat','corydoras'];
const indexOnly=['filter_noise','filter_outage'];
const noEvidence=['glass_swimming','stocking'];
const explicitAllow=new Set([
 'www.sera.de','fluvalaquatics.com','www.aquariumcoop.com','www.aqueon.com',
 'pubmed.ncbi.nlm.nih.gov',
]);
const ruleCheck=(x:RecordType)=>{
 assert.ok(topics.includes(x.topic));
 assert.ok(x.provisionalAnswer.length>35 && x.discriminator.length>25,x.topic+' response/scope');
 assert.ok(x.unsafeExtrapolations.length>=2,x.topic+' claim ceiling');
 assert.equal(x.professionalSignoff,false,'research is not signoff '+x.topic);
 assert.ok(x.evidence.length<=2);
 if(noEvidence.includes(x.topic)){
  assert.equal(x.evidence.length,0,x.topic+' must hold with no reviewed evidence');
  assert.ok(x.status.startsWith('hold_'));
 }else{
  assert.ok(x.evidence.length>0,x.topic+' missing research citations');
  const expected=fullyOpen.includes(x.topic)?'full_text_web_open':'search_index_excerpt_only';
  for(const evidence of x.evidence){
   assert.equal(evidence.verifiedLevel,expected,x.topic+' cannot overstate source fetch');
   assert.ok(explicitAllow.has(new URL(evidence.url).hostname),x.topic+' only defined sources');
   assert.ok(evidence.locator.length>=18 && evidence.excerpt.length>=18 && evidence.excerpt.length<180,
     x.topic+' distinct source excerpt required');
   assert.ok(evidence.scope.length>=70,x.topic+' must specify applicability restriction');
   assert.ok(old.cases.find(o=>o.topic===x.topic)?.sources.some(s=>s.url===evidence.url)
      || x.topic==='corydoras' && evidence.url.includes('pubmed.ncbi.nlm.nih.gov'),
      x.topic+' provenance');
  }
 }
};
assert.equal(packet.schemaVersion,1);
assert.equal(packet.status,'offline_research_packet_not_runtime_knowledge');
assert.equal(packet.noRuntimeImport,true);
assert.equal(packet.autoPromote,false);
assert.equal(packet.clinicalOrProfessionalApproval,false);
assert.equal(old.noAutoPromotion,true);
assert.equal(old.noRuntimeImport,true);
assert.equal(packet.records.length,9);
assert.deepEqual([...new Set(packet.records.map(x=>x.topic))].sort(),topics.slice().sort());
for(const x of packet.records)ruleCheck(x);
const byTopic = Object.fromEntries(topics.map(t=>[t,probe.results.filter(r=>r.topic===t)]));
assert.equal(probe.summary.total,27);
assert.equal(probe.summary.sourceUnverified,27,'no valid source-pinned results yet');
for(const topic of topics){
 const rows=byTopic[topic];
 assert.equal(rows.length,3,topic+' must have independent wording pressure tests');
 for(const r of rows){
  assert.equal(r.mode,null,topic+' unapproved source must NOT promote RAG mode');
  assert.equal(r.sourcesHonest,true,topic+' must have no misattributed citations');
  assert.equal(r.canonical.length,0,topic+' not admitted as current canonical');
  assert.equal(r.pass,true,topic+' first useful observation required');
 }
}
// Mutation controls prove that the validator is not just a green-count assertion.
const clone=(topic:string)=>structuredClone(packet.records.find(r=>r.topic===topic)!);
const invalid=[
 ()=>{const r=clone('heater_overheat');r.professionalSignoff=true;return r;},
 ()=>{const r=clone('filter_outage');r.evidence[0].verifiedLevel='full_text_web_open';return r;},
 ()=>{const r=clone('stocking');r.evidence=[clone('heater_overheat').evidence[0]];return r;},
 ()=>{const r=clone('corydoras');r.evidence[0].scope='All fish';return r;},
 ()=>{const r=clone('plant_holes');r.evidence[0].excerpt='';return r;},
];
for(const make of invalid)assert.throws(()=>ruleCheck(make()),'tampered review fixture should fail closed');
console.log('NINE_CLAIM_EVIDENCE_AUDIT_PASS: 9 scoped families, 5 full web text, 2 indexed-only, 2 no source, 27 unapproved first-step examples, 5 negative mutations');
