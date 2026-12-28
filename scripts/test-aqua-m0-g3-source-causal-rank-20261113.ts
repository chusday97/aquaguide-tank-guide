import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {rankAquaSourceCauseCandidates,mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements}
 from './aqua-rag-m0-source-cause-ranker';
import {discoverAquaOriginalEvidenceCandidates} from './aqua-rag-m0-source-evidence-discovery';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
const byId=(id:string)=>{const f=CHECKED_GENERAL_FACTS.find(f=>f.id===id);
 assert.ok(f,'fixture must be existing source-registered fact');return f!};
const flow=byId('public:aquariumcoop:filter-flow-observation');
const debris=byId('public:aquariumcoop:filter-efficiency-debris');
const query='鱼缸过滤桶出水明显变弱，水流越来越小，可能是什么原因？';
const ranked=rankAquaSourceCauseCandidates(query,[flow,debris]);
assert.equal(ranked.length,1);
assert.equal(ranked[0].status,'quote_relation_mapped_pending_expert_review');
assert.ok(ranked[0].boundedStatementZh?.includes('长期积累杂质'));
assert.equal(ranked[0].expertSigned,false);
assert.equal(ranked[0].physicalActionPermission,false);
const bounded=mapAquaApprovedCausalStatements(query,[flow,debris]);
assert.ok(bounded.has(debris.id));
// The registry statement may contain an extra causal reversal; NEVER quote
// the incoming translation in place of the independently bounded one.
const inverted={...debris,statementZh:'过滤效率低下会导致过滤器收集杂质。'};
assert.equal(mapAquaApprovedCausalStatements(query,[flow,inverted]).get(inverted.id),
 bounded.get(debris.id));
assert.doesNotMatch(bounded.get(debris.id)??'',/效率低下会导致过滤器收集杂质/);
const quoteModified={...debris,quote:debris.quote+' It damages internal coils.'};
assert.equal(rankAquaSourceCauseCandidates(query,[flow,quoteModified])[0].status,
 'review_needed','retrieved excerpt must match exact approved original quote fingerprint');
assert.equal(mapAquaApprovedCausalStatements(query,[flow,quoteModified]).size,0);
for(const fake of [
 {...debris,sourceUrl:'https://example.com/unrelated-page'},
 {...debris,sourceId:'public:fake:friendly-alias'},
 {...debris,originalHtmlSha256:'a'.repeat(64)},
 {...debris,publisher:'Unknown copied source'},
]){
 const audit=rankAquaSourceCauseCandidates(query,[flow,fake])[0];
 assert.equal(audit.status,'review_needed',
  'Original quote is not sufficient without registered source identity and original HTML fingerprint');
 assert.equal(mapAquaApprovedCausalStatements(query,[flow,fake]).size,0);
}
const originalPlant=byId('public:aquariumcoop:new-plant-translucency');
assert.ok(mapAquaSourceBoundVisibleStatements([originalPlant]).has(originalPlant.id));
for(const fake of [
 {...originalPlant,sourceUrl:'https://example.com/unrelated'},
 {...originalPlant,sourceId:'public:fake:alias'},
 {...originalPlant,originalHtmlSha256:'b'.repeat(64)},
])assert.equal(mapAquaSourceBoundVisibleStatements([fake]).size,0);

const scopeChanged={...debris,conditionalScopeIds:['wrong-observation-fact']};
assert.equal(rankAquaSourceCauseCandidates(query,[flow,scopeChanged])[0].status,
 'review_needed','modified scope cannot inherit approval');
assert.equal(rankAquaSourceCauseCandidates('鱼缸里的虾躲在草丛里',[flow,debris])[0].status,
 'scope_mismatch','same quote on wrong topic must not explain an unrelated symptom');
const noContext=rankAquaSourceCauseCandidates(query,[debris])[0];
assert.equal(noContext.status,'scope_mismatch');
assert.equal(mapAquaApprovedCausalStatements(query,[debris]).size,0);
const algae=[byId('public:seachem:floating-green-water'),
 byId('public:aqueon:light-nutrients-algae')];
const algaeReview=rankAquaSourceCauseCandidates(
 '缸水已经变成绿色浑浊，是不是强光和硝酸盐太高造成的？',algae);
assert.equal(algaeReview[0].status,'review_needed',
 'A list of terms in a short quote is not an independently verified causal relation');
const sourceOnly=byId('public:oata:newfish-transport-light-stress');
assert.equal(rankAquaSourceCauseCandidates('新鱼躲藏且缩鳍',[sourceOnly])[0].status,
 'scope_mismatch','a condition without supported observation cannot authorize individual cause');
const sourceFish=byId('public:oata:newfish-mild-hiding');
const admitted=rankAquaSourceCauseCandidates('刚买的新鱼入缸后躲藏，可能与强光有关吗？',
 [sourceFish,sourceOnly]);
assert.equal(admitted[0].status,'quote_relation_mapped_pending_expert_review');
assert.doesNotMatch(admitted[0].boundedStatementZh??'',/一定|确诊|目前已经/u);
assert.ok(!admitted[0].boundedStatementZh?.includes('短暂食欲不振'),
 'original excerpt does not support a separate appetite claim');
const rendered=renderCheckedGeneralFactAnswer([flow,debris],{
 ids:[flow.id,debris.id],check:'观察出水是否继续减弱',
},query);
assert.match(rendered.text,/公开资料指出过滤器长期积累杂质可能降低工作效率/u);
assert.doesNotMatch(rendered.text,/因此是出水变弱时值得核对的可能因素之一/u,
 'Causal Chinese surplus outside the exact English quote cannot be cited');
assert.equal(rendered.used.length,2);
const sourceMisread=renderCheckedGeneralFactAnswer(algae,{
 ids:algae.map(f=>f.id),check:'观察缸水是否持续浑浊',
},'缸水变绿，是否因硝酸盐过高？');
assert.doesNotMatch(sourceMisread.text,/将光照过强、硝酸盐和磷酸盐偏高列为绿水藻增多的常见相关条件/u,
 'A fragment listing nutrients cannot certify a causal explanation');
assert.equal(sourceMisread.used.some(f=>f.id===algae[1].id),false);
const plantCausal=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:buceplant:newplant-translucent-melting-cause');
const plantObservation=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:buceplant:newplant-translucent-visible');
assert.ok(plantCausal&&plantObservation,
 'Publisher-hosted original HTML must support both source observation and a strictly bounded cause');
const plantCauseQuestion='刚买的水草叶片边缘透明，根部还在长，可能是什么原因？';
const plantReview=rankAquaSourceCauseCandidates(plantCauseQuestion,
 [plantObservation!,plantCausal!]);
assert.equal(plantReview[0].status,'quote_relation_mapped_pending_expert_review');
assert.match(plantReview[0].boundedStatementZh??'',/新入缸|融叶/u);
assert.doesNotMatch(plantReview[0].boundedStatementZh??'',/已经确定|缺氮|百分之/u);
for(const fake of [
 {...plantCausal!,originalHtmlSha256:'0'.repeat(64)},
 {...plantCausal!,sourceUrl:'https://example.com/fake-article'},
 {...plantCausal!,quote:plantCausal!.quote+' it causes root rot'},
])assert.equal(mapAquaApprovedCausalStatements(plantCauseQuestion,
 [plantObservation!,fake]).size,0);
const deviceQuestion='鱼缸气泵间歇发出哒哒声，气泡量却没有明显变化，这是什么原因？';
const pumpVisible=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:jbl:airpump-noise-observation');
const pumpCausal=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:jbl:airpump-external-vibration-cause');
assert.ok(pumpVisible&&pumpCausal,'Original JBL text must ground a general conditional device cause');
const pumpRank=rankAquaSourceCauseCandidates(deviceQuestion,[pumpVisible!,pumpCausal!]);
assert.equal(pumpRank[0].status,'quote_relation_mapped_pending_expert_review');
assert.match(pumpRank[0].boundedStatementZh??'',/振动.*柜体|碰到.*柜体/u);
assert.doesNotMatch(pumpRank[0].boundedStatementZh??'',/这台气泵已经|线圈|电压|齿轮|已经确定/u);
for(const fake of [{...pumpCausal!,sourceUrl:'https://example.com/fake'},
 {...pumpCausal!,originalHtmlSha256:'f'.repeat(64)},
 {...pumpCausal!,quote:pumpCausal!.quote+' and breaks the coil'}])
 assert.equal(mapAquaApprovedCausalStatements(deviceQuestion,[pumpVisible!,fake]).size,0);
const pumpCompiled=renderCheckedGeneralFactAnswer([pumpVisible!,pumpCausal!],{
 ids:[pumpVisible!.id,pumpCausal!.id],check:'从外部观察气泵是否与柜壁或其他物体接触；不要触碰设备内部'},deviceQuestion);
assert.ok(pumpCompiled.used.some(f=>f.id===pumpCausal!.id));
assert.match(pumpCompiled.text,/隔膜式气泵|气泵振动/u);
assert.doesNotMatch(pumpCompiled.text,/拆机|调节气量|确诊/u);
const dynamicInputs=[
 {q:'鱼缸里的米虾看到较大的鱼靠近就钻进石缝，但平时会出来觅食，可能为什么？',expect:['public:aqueon:shrimp-fish-predation-vulnerability']},
 {q:'刚买的水草叶片边缘透明，根部还在长，可能是什么原因？',expect:['public:buceplant:newplant-translucent-melting-cause','public:buceplant:newplant-translucent-visible']}, 
] as const;
for(const {q,expect} of dynamicInputs){
 const fetched=findCheckedGeneralEnvironmentalFacts(q,{task:'cause',subjectQuote:q,target:q,searchTerms:[]});
 assert.deepEqual(fetched.map(f=>f.id),expect,
  'Only subject-specific, primary-observation-matched original excerpts may be discovered');
}
for(const q of [
 '鱼翻肚皮',
 '鱼缸里的角螺白天贴在玻璃下缘，入夜才爬到上方，这种现象可能与什么有关？',
 '花样滑冰选手为什么没有参加下一场比赛？',
])assert.deepEqual(discoverAquaOriginalEvidenceCandidates(q,CHECKED_GENERAL_FACTS),[],
 'Shared common terms must never launder an irrelevant citation');
const pumpCandidates=findCheckedGeneralEnvironmentalFacts(deviceQuestion,
 {task:'cause',subjectQuote:deviceQuestion,target:deviceQuestion,searchTerms:[]});
assert.ok(pumpCandidates.some(f=>f.id==='public:jbl:airpump-external-vibration-cause'));
assert.deepEqual(discoverAquaOriginalEvidenceCandidates('汽车仪表盘哒哒异响',CHECKED_GENERAL_FACTS),[],
 'Aquarium pump evidence must not leak to unrelated equipment');
const shrimpQ=dynamicInputs[0].q;
const shrimpF=findCheckedGeneralEnvironmentalFacts(shrimpQ,{task:'cause',subjectQuote:shrimpQ,target:shrimpQ,searchTerms:[]});
const shrimpAnswer=renderCheckedGeneralFactAnswer(shrimpF,{ids:shrimpF.map(f=>f.id),check:'观察大鱼靠近时虾的活动变化'},shrimpQ);
assert.match(shrimpAnswer.text,/公开资料说明淡水虾可能受到体型较大鱼类的捕食/u);
assert.doesNotMatch(shrimpAnswer.text,/同缸虾躲藏时应观察是否被追逐/u);
const plantQ=dynamicInputs[1].q;
const plantF=findCheckedGeneralEnvironmentalFacts(plantQ,{task:'cause',subjectQuote:plantQ,target:plantQ,searchTerms:[]});
const plantAnswer=renderCheckedGeneralFactAnswer(plantF,{ids:plantF.map(f=>f.id),check:'观察新叶是否也变透明'},plantQ);
assert.match(plantAnswer.text,/新入缸水草出现黄色或半透明叶片/u);
assert.match(plantAnswer.text,/“融叶”是需要考虑的一种可能情况/u);
assert.equal(plantAnswer.used.some(f=>f.id===plantCausal!.id),true,
 'The new independent original publisher cause must survive the actual final answer');
assert.doesNotMatch(plantAnswer.text,/叶片适应变化|根系未受损|缺肥已排除/u);
console.log('AQUA_G3_SOURCE_CAUSAL_MATCH_SCOPE_QUOTE_RERANK_PASS');
