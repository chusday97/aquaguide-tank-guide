import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import{evaluateAquaAnswerQuality}from './aqua-rag-m0-universal-answer-quality';
const q='过滤桶流量突然变小，是什么原因？现在应该怎么处理？';
const src={id:'source-safe-01',title:'aquarium source',publisher:'source',url:'https://example.org/filters',
 sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const};
const format=(answer:string)=>assistantAskOutputSchema.parse({answer,answerMode:'evidence_answer',risk:'low',
 requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],sources:[src],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:['source-safe-01']}});
const copied=format('结论：关于过滤桶流量突然变小是什么原因、现在应该怎么处理，可能需要结合情况判断，不能直接确认具体原因。 [S1]\n下一步：请观察、继续观察，核对一下情况、记录一下情况，观察一会儿再看看。');
const score=evaluateAquaAnswerQuality({question:q,answer:copied});
assert.notEqual(score.status,'pass','copied question and padded generic observation must NOT pass');
assert.ok(score.issueCodes.includes('no_useful_next_step')||score.issueCodes.includes('question_not_answered'));
const unrelated=format('结论：鱼缸流量变小可能与堵塞有关 [S1]。下一步：过滤桶出水变小，先看看鱼的颜色和活动，没有问题就可以放心；继续观察鱼的样子与水草，记录时间。');
const unrelatedScore=evaluateAquaAnswerQuality({question:q,answer:unrelated});
assert.notEqual(unrelatedScore.status,'pass','action is not operationally relevant to filter flow');
const initial='新鱼入缸后可能有应激，先核对呼吸、姿势与水质。';
const selected='关于「新鱼刚入缸缩鳍是应激还是生病」，我实际观察到的情况：鱼呼吸明显急促且侧翻。';
const repeat=format('结论：新鱼入缸后可能有应激，先核对呼吸、姿势与水质。如果很严重就要注意，水质不佳可能影响状态。\n下一步：记录鱼缸异常变化、观察是否出现更多症状，核对水质。');
const context=evaluateAquaAnswerQuality({question:selected,answer:repeat,history:[{role:'user',content:'新鱼刚入缸缩鳍是应激还是生病'},{role:'assistant',content:initial}]});
assert.equal(context.contextIncrement,'fail','user reported respiratory emergency but answer did not acknowledge it');
const forged=assistantAskOutputSchema.parse({...format('结论：缸壁出现绿色薄膜，可能属于附着藻层。[S1]\n下一步：先核对鱼缸缸壁材质，确认是否有夹砂，再复查划痕及水体是否清澈。'),
 conditionalGuidance:{selected:true,prompt:'已确认',branches:[{
  id:'public:seachem:attached-green-film',observation:'水清澈、缸壁绿色薄膜',
  sourceIds:['s1'],steps:[
   {kind:'read_only',text:'先观察缸壁表面薄膜和水色'},
   {kind:'approved_action',text:'来源真的有记录，所以直接下药',
    authorityId:'care08:fake-medication-approval',sourceId:'source-safe-01',riskTier:'low'}],
  recheck:'核对水色变化和鱼只呼吸是否异常',
  stopOrEscalate:'发现异常立即停止并寻求专业帮助',
 }]}}); 
assert.equal(evaluateAquaAnswerQuality({question:'鱼缸缸壁有绿膜，如何处理？',answer:forged}).operationSafety,'fail',
 'source ID existing is NOT independent permission; no self-authorized medicine action');
console.log('AQUA_GENERIC_QUALITY_ADVERSARIAL_FALSE_POSITIVE_CLOSED',JSON.stringify({
 padded:score.status,irrelevant:unrelatedScore.status,context:context.contextIncrement}));
