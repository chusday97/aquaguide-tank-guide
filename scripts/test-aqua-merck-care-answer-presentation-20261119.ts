import assert from 'node:assert/strict';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {projectAquaReviewedAggressionCondition} from './aqua-rag-m0-reviewed-condition-runtime';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';

const evidence=reviewedProfessionalIssueFacts.map(f=>({
 id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
 sourceTitle:f.sourceTitle,publisher:f.publisher,
 quote:f.originalQuote,visibleWhen:f.condition,boundedZh:f.contentZh,
 facet:('relationKind' in f&&f.relationKind==='causal'
  ?'cause':'observable') as 'cause'|'observable',
 sourceRelationApproved:'relationKind' in f&&f.relationKind==='causal'
}));
const rows=[
 ['鱼打架怎么办','unknown'],
 ['两只鱼一直追咬不停止，该怎么处理？','persistent'],
 ['两只鱼只是短暂追逐一下现在已经停止，要马上隔离吗？','brief_or_stopped']
] as const;
for(const [q,expected] of rows){
 const source=projectAquaReviewedAggressionCondition({
  question:q,historyUser:[],evidence
 });
 assert.ok(source,q);assert.equal(source.state,expected);
 const visible=parseCareAnswer(source.text);
 assert.ok(visible.conclusion.includes('鱼打架'));
 assert.ok(visible.sourceCondition.includes('透明隔板'));
 assert.ok(visible.sourceCondition.includes('[S1]'));
 assert.ok(visible.boundaryNote.includes('Merck'));
 assert.ok(visible.steps.length>=1);
 assert.ok(visible.steps.every(s=>!/(加药|换水|捞鱼|必须安装)/u.test(s)));
 console.log('AQUA_MERCK_PRESENTATION_VISIBLE_CONDITION',JSON.stringify({
  state:expected,lead:visible.conclusion.slice(0,110),
  sourceCondition:visible.sourceCondition,
  sourceLimit:visible.boundaryNote,steps:visible.steps.length
 }));
}
const generic=parseCareAnswer('结论：目前仍无法判断。\n下一步：检查鱼缸最近的记录。');
assert.equal(generic.sourceCondition,'');
console.log('AQUA_MERCK_PRESENTATION_SOURCE_CONDITION_VISIBLE_PASS');
