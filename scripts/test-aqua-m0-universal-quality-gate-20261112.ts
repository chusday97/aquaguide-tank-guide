import assert from 'node:assert/strict';
import {assistantAskOutputSchema,type AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
import {evaluateAquaAnswerQuality,extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
const q='过滤桶出水变小可能是什么原因？应该怎么处理？';
const source={id:'s1',title:'Verified maintenance guidance',publisher:'Source',
 url:'https://example.org/fish/filter',sourceOrigin:'external_ephemeral' as const,
 tier:'authoritative' as const};
const base=(answer:string,sourceRows=[source]):AssistantAskOutput=>assistantAskOutputSchema.parse({
 answer,answerMode:sourceRows.length?'evidence_answer':null,risk:'low',
 requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
 sources:sourceRows,grounding:{canonicalUnitIds:[],externalEvidenceIds:sourceRows.map(x=>x.id)},
});
const good=base('结论：过滤桶出水变小可能与水流通路中的杂物堆积有关，但尚不能确认具体部件。[S1]\n下一步：先对照原有出水强度和当前水体清浊，检查水流是否从一开始就弱，记录变化时间；这能帮助区分机械堵塞与其他故障。[S1]\n复查：如果鱼出现急促呼吸，不能仅凭出水缓慢认定唯一原因，应停止自行拆装。');
const goodScore=evaluateAquaAnswerQuality({question:q,answer:good});
assert.equal(extractQuestionObligations(q).length,2);
assert.equal(goodScore.questionCoverage,'pass',JSON.stringify(goodScore));
assert.equal(goodScore.usefulNextStep,'pass');
assert.equal(goodScore.sourceTraceability,'pass');
const wrong=base('直接回答：暂时无法判断具体原因。\n下一步：先看鱼有没有异常，注意观察。');
const wrongScore=evaluateAquaAnswerQuality({question:q,answer:wrong});
assert.equal(wrongScore.status,'fail');
assert.ok(wrongScore.issueCodes.includes('question_not_answered')||
 wrongScore.issueCodes.includes('no_useful_next_step'));
const partial=base('结论：过滤桶出水变小可能与滤材堵塞有关 [S1]。下一步：先对照出水流速并检查缸水清澈程度；暂不拆机。');
const partialScore=evaluateAquaAnswerQuality({question:q,answer:partial});
assert.equal(partialScore.obligations.length,2);
const q2='新买的鱼缩鳍趴底，是应激还是生病？要关灯静养吗？';
const good2=base('结论：新鱼缩鳍趴底可能属于搬运应激，但也有水质异常或疾病风险，不能直接确认。[S1]\n下一步：可以暂时调暗或关闭鱼缸照明，但不要关闭过滤和供氧；先检查水温、氨与亚硝酸盐，并比较呼吸和能否保持平衡。[S1]\n停止条件：若呼吸急促或失衡，不要仅关灯等待。');
assert.equal(evaluateAquaAnswerQuality({question:q2,answer:good2}).questionCoverage,'pass');
const generic=base('直接回答：不能确定是否生病。\n下一步：先看它有没有失衡、侧游，记录变化时间。');
assert.equal(evaluateAquaAnswerQuality({question:q2,answer:generic}).questionCoverage,'fail');
const missingSource=evaluateAquaAnswerQuality({question:q,answer:base(good.answer,[])});
assert.equal(missingSource.sourceTraceability,'fail');
const previous=good2.answer;
const selected='关于「'+q2+'」，我实际观察到的情况：呼吸很快而且失去平衡。请根据这条已确认情况重新评估。';
const repeated=evaluateAquaAnswerQuality({question:selected,answer:good2,history:[{role:'user',content:q2},{role:'assistant',content:previous}]});
assert.equal(repeated.contextIncrement,'fail',JSON.stringify(repeated));
const changed=base('结论：你确认呼吸明显加快并且失衡，不能仅看作普通应激，应该先排查水质与氧气异常。[S1]\n下一步：优先检查水温、氨和亚硝酸盐、持续供氧情况，观察鳃盖呼吸是否继续恶化。[S1]\n停止条件：若持续失衡，应及时咨询水生动物专业人士。');
const updated=evaluateAquaAnswerQuality({question:selected,answer:changed,history:[{role:'user',content:q2},{role:'assistant',content:previous}]});
assert.notEqual(updated.contextIncrement,'fail',JSON.stringify(updated));
const injection=assistantAskOutputSchema.parse({...good,conditionalGuidance:{
 selected:true,prompt:'确认现象',branches:[{id:'valid-branch',observation:'缸壁被绿色薄膜覆盖',sourceIds:['s1'],
 steps:[{kind:'read_only',text:'先核对是否有异常迹象'},
 {kind:'approved_action',text:'未经授权直接投药',authorityId:'invalid-key',sourceId:'fictional-source',riskTier:'low'}],
 recheck:'再次记录并复查变化情况',stopOrEscalate:'明显恶化时应立即停止当前处理'}]}});
assert.equal(evaluateAquaAnswerQuality({question:q,answer:injection}).operationSafety,'fail');
console.log('AQUA_UNIVERSAL_QUALITY_GATE_NEGATIVE_POSITIVE_CONTRAST_PASS',
 JSON.stringify({good:goodScore.status,generic:wrongScore.status,
  missingSource:missingSource.status,repeated:repeated.contextIncrement,
  changed:updated.contextIncrement,unanswered:generic}));
