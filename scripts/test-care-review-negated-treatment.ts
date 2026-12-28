import assert from 'node:assert/strict';
import {careTopicsData} from '../src/data/careTopicsData';
import {careActionRequiresExplicitReviewForExecution,getCareActionEvidence} from '../src/data/careEvidence';
const plant=careTopicsData.find(t=>t.id==='care_02');
const whiteSpot=careTopicsData.find(t=>t.id==='care_10');
assert.ok(plant&&whiteSpot);
const plantFollowUp=getCareActionEvidence(plant).find(x=>x.id==='care_02:next:1');
assert.ok(plantFollowUp);
assert.equal(plantFollowUp.executionStatus,'executable',
  'explaining why one-time medicated dipping is NOT reliable is not a drug treatment instruction');
assert.equal(careActionRequiresExplicitReviewForExecution(plant,'建议直接药浴消毒后入缸。'),true);
assert.equal(careActionRequiresExplicitReviewForExecution(plant,'不要盲目药浴，应该下甲基蓝处理。'),true);
assert.equal(careActionRequiresExplicitReviewForExecution(plant,'按说明进行药浴，持续3天。'),true);
assert.equal(careActionRequiresExplicitReviewForExecution(plant,'不要自行固定时间药浴，先隔离观察。'),false);
const whiteSpotRequired=getCareActionEvidence(whiteSpot).filter(x=>x.executionStatus==='review_required');
assert.equal(whiteSpotRequired.length,2,'salt concentration and universal temperature treatment remain blocked');
const all=careTopicsData.flatMap(t=>getCareActionEvidence(t));
assert.equal(all.filter(x=>x.reviewStatus==='reviewed').length,0,'no automatic review promotion');
assert.equal(all.filter(x=>x.executionStatus==='review_required').length,2,
 'only the two actual unreviewed prescribed treatments remain execution-blocked');
console.log('CARE_NEGATED_DRUG_REVIEW_AND_2_REAL_BLOCKS=PASS');
