import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,careActionReviewRegistry} from '../src/data/careEvidence';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

// M0 #01: fishless cycling cautions must never sound like an absolute water
// change ban. Fish-in ammonia emergencies follow separate water-quality rules.
// These are editorial/source-scope checks, NOT expert review or release.
const guide=latestCareGuides.find(x=>x.id==='care_03');assert.ok(guide);
const snapshot=JSON.parse(readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id==='care_03');
assert.ok(snapshot);
assert.equal(guide.avoid,snapshot.avoid,'CN canonical snapshot must match');
assert.match(guide.avoid,/氨|亚硝酸盐/);
assert.match(guide.avoid,/检测/);
assert.match(guide.avoid,/有鱼|鱼已经入缸/u,'scope to fish-in separately');
assert.match(guide.avoid,/换水/u,'water changes must be explicitly scoped, not erased');
assert.match(guide.avoidEn,/fish already (?:present|in the tank)|fish-in|fish are already/u);
assert.match(guide.avoidEn,/water changes?/u);
assert.doesNotMatch(guide.avoid,/清洗、停过滤或盲目一次性换尽全部水/u,'old ambiguous compound cannot remain');
assert.doesNotMatch(guide.avoidEn,/never (?:perform|do|change).{0,20}water|no water changes during cycling/iu);
const topic=careTopicsData.find(x=>x.id==='care_03');assert.ok(topic);
assert.equal(topic.avoid[1],guide.avoid.split('；')[1]?.trim().replace(/[。.]$/u,''));
const avoid=getCareActionEvidence(topic).find(x=>x.id==='care_03:avoid:2');assert.ok(avoid);
assert.equal(avoid.text,topic.avoid[1]);
assert.equal(avoid.reviewStatus,'draft');
assert.equal(avoid.bindingStatus,'explicit_candidate');
assert.equal(careActionReviewRegistry[avoid.id],undefined);
assert.equal(careGuideVersionManifest.care_03.reviewStatus,'unverified');
const unit=buildCanonicalAquariumRetrievalIndex().find(x=>x.id==='care:care_03:avoid:2');
assert.ok(unit);
assert.equal(unit.content,avoid.text);
assert.equal(unit.metadata.reviewStatus,'pending');
assert.equal(unit.metadata.careGuideTextSha256,careGuideVersionManifest.care_03.textSha256);
assert.equal(latestCareGuides.length,34);
assert.equal(careGuideVersionManifest.care_04.textSha256,'07e89bf6f9afd71fabfb743c8e519f8221b247b145ac02918695dccde4e0ed82');
console.log('M0_CARE03_FISHLESS_VS_FISH_IN_SOURCE_BOUNDARY=PASS fishless-only caution, emergency water-change allowed, review still pending');
