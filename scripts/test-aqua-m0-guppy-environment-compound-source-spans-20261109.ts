/**
 * Aqua M0: genuine local-Qwen compound environment claim loss reproducer.
 * Source is the already REVIEWED canonical index; no synthetic authority.
 * New quote-span contract must retain exact fields, never model paraphrases.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {checkAquaV2CitedDraft,type AquaV2ClaimProof}
 from '../apps/api/src/aquarium-qa-v2-claim-verifier';

const archive=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_GUPPY_ENVIRONMENT_TRUE_QWEN_MODEL_TRACE_20261109T052708090Z.json',
 'utf8')) as {calls:Array<{kind:string;phase:string;rawResponse:string}>};
const original=archive.calls.find(c=>c.kind==='answer'&&c.phase==='completed')?.rawResponse;
const rawReview=archive.calls.find(c=>c.kind==='verify'&&c.phase==='completed')?.rawResponse;
assert.ok(original&&rawReview);
const originalSpliced=JSON.parse(rawReview).checks as AquaV2ClaimProof[];
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0436:environment');
assert.ok(unit);
assert.equal(unit.metadata.reviewStatus,'reviewed');
const source={id:'S1',knowledgeId:unit.id,topic:unit.title,text:unit.content,
 actualSourceIds:unit.metadata.evidenceSourceIds!,reviewStatus:'reviewed' as const};
const checked=async(proofs:readonly AquaV2ClaimProof[])=>checkAquaV2CitedDraft(
 original,[source],async()=>proofs);
const legacy=await checked(originalSpliced);
assert.ok(!source.text.includes(originalSpliced[0]!.quote),
 'real Qwen returned a stitched quotation that is not in the source');
assert.deepEqual(legacy.citedSourceIds,['S1'],
 'recorded numeric environment facts may instead be checked deterministically');
assert.ok(legacy.text.includes('水温 18–28°C')&&legacy.text.includes('pH 7–8'));
assert.ok(!legacy.text.includes('适宜'),'must not promote a recorded range into optimal guidance');
console.log('AQUA_GUPPY_COMPOUND_ARCHIVED_QWEN_QUOTE_RECOVERED_FROM_TYPED_SOURCE');
const exactFields=await checked([
 {segmentIndex:0,sourceId:'S1',supported:true,quote:'',
  quotes:['temperatureRangeC.min 18','temperatureRangeC.max 28',
          'phRange.min 7','phRange.max 8']},
 {segmentIndex:1,sourceId:'S1',supported:true,quote:'',
  quotes:['waterTypes freshwater brackish','hardnessDgh.min 9','hardnessDgh.max 19']},
]);
assert.deepEqual(exactFields.citedSourceIds,['S1']);
assert.match(exactFields.text,/18\s*[–-]\s*28\s*°C/u);
assert.match(exactFields.text,/pH\s*7\s*[–-]\s*8/u);
assert.ok(exactFields.text.includes('[S1]'));
assert.ok(!exactFields.text.includes('适宜'),'raw record must not be called an optimal range');
assert.ok(!exactFields.text.includes('添加化学品')||exactFields.text.includes('不建议'));
console.log('AQUA_GUPPY_COMPOUND_EXACT_FIELD_SPANS_GREEN');
const stale=await checked([{segmentIndex:0,sourceId:'S1',supported:true,quote:'',
 quotes:['temperatureRangeC.min 18','temperatureRangeC.max 28','phRange.min 7']}]);
assert.ok(!stale.text.includes('18–28°C')&&!stale.text.includes('pH 7–8'),
 'missing pH maximum cannot certify composite claim');
const forged=await checked([{segmentIndex:0,sourceId:'S1',supported:true,quote:'',
 quotes:['temperatureRangeC.min 18','temperatureRangeC.max 28',
 'phRange.min 7','phRange.max 8','waterStatus definitely safe']}]);
assert.ok(!forged.citedSourceIds.length,'any missing source quote invalidates citation');
const rejectedReviewer=await checkAquaV2CitedDraft(original,[source],async()=>[
 {segmentIndex:0,sourceId:'S1',supported:false,quote:''}
]);
assert.ok(!rejectedReviewer.citedSourceIds.length,
 'reviewer explicitly rejects: no deterministic fallback upgrade');
const wrongNumber=await checkAquaV2CitedDraft(
 '孔雀鱼适宜温度 30–35°C，pH 7–8 [S1]。',[source],async()=>[
 {segmentIndex:0,sourceId:'S1',supported:true,quote:'',quotes:[
  'temperatureRangeC.min 18','temperatureRangeC.max 28','phRange.min 7','phRange.max 8']}]);
assert.deepEqual(wrongNumber.citedSourceIds,[],'source values cannot support invented values');
const unreviewed=await checkAquaV2CitedDraft(original,[{...source,reviewStatus:'pending'}],
 async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote:'',quotes:[
  'temperatureRangeC.min 18','temperatureRangeC.max 28','phRange.min 7','phRange.max 8']}]);
assert.deepEqual(unreviewed.citedSourceIds,[],'never promote pending knowledge');
console.log('AQUA_GUPPY_SOURCE_SPAN_STRICT_NEGATIVES_PASS');
