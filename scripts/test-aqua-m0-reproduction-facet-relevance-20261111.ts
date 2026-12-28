import assert from 'node:assert/strict';
import {retrieveQuestionFirstKnowledge} from './aqua-rag-m0-intent-retrieval';
import {buildReviewedSpeciesFactFromScopedUnit} from './aqua-rag-m0-reviewed-species-fact-answer';
const q='迷你鹦鹉鱼一直没有产卵，怎么判断是否有繁殖迹象？';
const intent={task:'fact' as const,subjectQuote:'迷你鹦鹉鱼一直没有产卵',
 target:'迷你鹦鹉鱼繁殖迹象识别',searchTerms:['迷你鹦鹉鱼','繁殖迹象','产卵行为']};
const found=retrieveQuestionFirstKnowledge(q,intent,12);
assert.ok(!found.eligible.some(x=>x.unit.id.endsWith(':socialBehavior')),
 'social territorial behaviour must not impersonate reproductive indicators just because it mentions 繁殖');
assert.equal(buildReviewedSpeciesFactFromScopedUnit(q,intent,'species:sp_0021:socialBehavior'),null);
const behavior='迷你鹦鹉鱼繁殖期的领地和攻击行为有哪些？';
const behaviorIntent={...intent,target:'迷你鹦鹉鱼繁殖期领地和攻击行为',searchTerms:['领地行为','攻击行为']};
const b=retrieveQuestionFirstKnowledge(behavior,behaviorIntent);
assert.ok(b.eligible.some(x=>x.unit.id.endsWith(':socialBehavior')),
 'actual behavioural questions still use reviewed socialBehavior sources');
console.log('AQUA_REPRODUCTION_FACET_BLOCKS_SOCIAL_BEHAVIOR_FALSE_MATCH_PASS');
