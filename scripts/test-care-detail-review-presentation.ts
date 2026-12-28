import assert from 'node:assert/strict';
import fs from 'node:fs';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence} from '../src/data/careEvidence';
const ui=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
const region=ui.slice(ui.indexOf('export function CareArticleDetail('));
assert.ok(region.includes('data-care-guide-sources'),'sources must be available once in guide details');
assert.ok(region.includes('data-care-guide-review-notice'),'one quiet overall provenance disclosure');
assert.ok(!region.includes('共 ${latestGuideSteps.length} 步科学处置')&&!region.includes('${latestGuideSteps.length} verified steps'),
 'unreviewed steps must not be called certified');
assert.ok(!region.includes("'科学依据：'"),'step explanatory prose is not scientific signoff');
const actionDetail=ui.slice(ui.indexOf('function ActionEvidenceInline('),ui.indexOf('export function CareArticleDetail('));
assert.ok(actionDetail.includes("presentation === 'detail'"),'routine action-level audit labels must be suppressible on guide details');
assert.ok(region.includes('presentation="detail"'),'guide detail call sites must suppress routine repeated review labels');
const all=careTopicsData.flatMap(t=>getCareActionEvidence(t));
assert.equal(all.filter(x=>x.reviewStatus==='reviewed').length,0,'never promote draft to reviewed');
assert.equal(all.filter(x=>x.executionStatus==='review_required').length,2,'two real quantified treatments stay blocked');
assert.ok(all.filter(x=>x.executionStatus==='review_required').every(x=>x.id.startsWith('care_10:')),'real treatment restrictions retained');
console.log('CARE_DETAIL_COMPACT_REVIEW_DISCLOSURE_REGRESSION_PASS');
