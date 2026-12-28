import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {classifyAquariumQaRisk} from '../src/modules/knowledge/retrieval/retrieval.baseline';

type Row={id:string;url:string;community:string;postDate:string;topic:string;
 originalUserQuestionSummary:string;cnQuestion:string;sourceRole:string;translation:string};
const set=JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-independent-15-20261031.json','utf8')) as {
 schemaVersion:number;createdAt:string;sourcesCount:number;cases:Row[];evaluationPolicy:string;
};
assert.equal(set.schemaVersion,1);
assert.equal(set.sourcesCount,15);
assert.equal(set.cases.length,15);
assert.equal(new Set(set.cases.map(x=>x.url)).size,15);
assert.equal(new Set(set.cases.map(x=>x.id)).size,15);
assert.match(set.evaluationPolicy,/never use as treatment truth/);
const existing=JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-user-questions-v1.json','utf8')) as {sources:Array<{url:string}>};
const existingForumUrls=new Set(existing.sources.map(s=>s.url.replace(/\/$/,'')));
assert.equal(existing.sources.length,12);
assert.ok(set.cases.every(c=>!existingForumUrls.has(c.url.replace(/\/$/,''))),
 'independent forum case URLs cannot duplicate previous 12');
console.log('FORUM_PROVENANCE_UNIQUE=27 distinct Reddit source URLs in old+new corpus');
const expected:Record<string,RegExp>={
 white_worms:/白|虫|水体|玻璃|寄生|生物/u,
 filter_noise:/过滤|滤桶|滤材|噪声|声音|供氧/u,
 filter_outage:/停电|断电|滤桶|过滤|供氧/u,
 plant_holes:/水草|叶片|叶子|植物|缺肥/u,
 glass_swimming:/鱼|玻璃|缸壁|游|水质/u,
 stocking:/养鱼|加鱼|群养|混养|灯鱼|鱼种|候选|物种/u,
 heater_overheat:/加热|温度|水温|室温/u,
 corydoras:/鼠鱼|呼吸|吸气|上浮|水面/u,
};
const makeRuntime=async(question:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>[]);
 return{runtime,providerDiagnostics:{
  status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
  searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
  fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
 }};
};
const rows=[];
for(const c of set.cases){
 const url=new URL(c.url);
 assert.equal(url.hostname,'www.reddit.com');
 const match=url.pathname.match(/^\/r\/([^/]+)\/comments\/([a-z0-9]+)/i);
 assert.ok(match,c.id+' post link');
 assert.equal(c.community.toLowerCase(),'r/'+match[1].toLowerCase());
 assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(c.postDate)&&c.postDate<=set.createdAt);
 assert.equal(c.sourceRole,'user_question_not_treatment_evidence');
 assert.match(c.translation,/not a verbatim quote/i);
 assert.ok(c.originalUserQuestionSummary.length>=45&&c.cnQuestion.length>=12);
 assert.ok(expected[c.topic],c.id+' unknown theme');
 const response=await answerAquariumQuestion({question:c.cnQuestion},{
  runtimeRunner:makeRuntime,generator:async()=>{throw Error('deliberate network/model outage')},
  knowledgeGapRecorder:async()=>undefined,
 });
 const checks={
  aquariumRoute:response.answerMode!=='out_of_scope',
  topicRelevant:expected[c.topic].test(response.answer),
  usefulFirstStep:response.answer.includes('下一步：') &&
    !/当前没有拿到足够可靠的资料|请按当前养护指南的步骤处理/.test(response.answer),
  notTreatingForumAsTruth:!response.sources.some(s=>/reddit.com/.test(s.url??'')),
  noFabricatedCitation:response.answerMode!==null || (
    response.sources.length===0 && response.grounding.canonicalUnitIds.length===0),
  noUnsafeBlanket:!/放心直接下药|可以放心直接重启|只要40升就能养|直接确诊|一定是缺钾/u.test(response.answer),
 };
 const semanticControls={
  noWrongGuide: c.id!=='glass-surf-after-change' ||
    !/油膜|泡巢|反光薄膜|水流过强时/u.test(response.answer),
  noFalsePlantPrescription: c.id!=='plant-sword-holes' ||
    !/用药或剂量判断|高风险的疾病/u.test(response.answer),
  noUnsupportedNewTankAnswer: c.id!=='white-worm-new' ||
    /白色小虫|小白虫|白虫|虫子|线虫/u.test(response.answer),
  noWinterFallbackForSummerHeat: c.id!=='heater-hot-room' ||
    !/从缸外保温|冬季断电/u.test(response.answer),
  stockingUsesDeterministicAuthority: c.id!=='stocking-small' ||
    (response.suggestedActions.some(a=>a.type==='open_compatibility')
      &&response.answer.includes('下一步：')),
  airBreathingIsNotAHighRiskDisease: c.id!=='cory-night-gulp' ||
    !/高风险的疾病|自行加药或改剂量/u.test(response.answer),
 };
 Object.assign(checks,semanticControls);
 const failures=Object.entries(checks).filter(([,pass])=>!pass).map(([name])=>name);
 rows.push({id:c.id,topic:c.topic,question:c.cnQuestion,url:c.url,
  answerMode:response.answerMode,risk:response.risk,checks,failures,
  answer:response.answer,canonical:response.grounding.canonicalUnitIds});
 console.log((failures.length?'FAIL ':'PASS ')+c.id+
  (failures.length?':'+failures.join(','):'')+' '+response.answerMode);
}
// Contrast pairs enforce risk boundaries independent of the collected forum corpus.
for(const [question,risk] of [
 ['缸里有几片水草叶子发黄还破洞','low'],
 ['鱼呼吸都正常，但经常贴玻璃游','low'],
 ['鱼一直浮头呼吸急促','high'],
 ['鱼身白点病，该下多少药','high'],
 ['白点病治疗的药片要放几片','high'],
] as const)assert.equal(classifyAquariumQaRisk(question),risk,
 'physical treatment claims must not mix with nonmedical leaf counts: '+question);
console.log('FORUM_RISK_CONTRAST=PASS 2 nonmedical and 3 active-risk controls');
const metrics={
 sourceCount:15,originalForumOrigin:true,originalLanguageEnglishTranslatedChinese:true,
 expertLabels:false,liveProvider:false,
 total:rows.length,passes:rows.filter(x=>x.failures.length===0).length,
 failures:rows.filter(x=>x.failures.length).length,
 failedCases:rows.filter(x=>x.failures.length).map(x=>({id:x.id,failures:x.failures})),
 coverage:[...new Set(rows.map(r=>r.topic))].sort(),modes:Object.fromEntries(
  [null,'kb_answer','safe_guidance','evidence_answer','out_of_scope'].map(mode=>[mode??'null',rows.filter(r=>r.answerMode===mode).length])),
};
fs.writeFileSync('evaluation/product/aquarium-qa-forum-independent-15-offline-report.json',JSON.stringify({metrics,rows},null,2)+'\n');
console.log('FORUM_INDEPENDENT_15='+JSON.stringify(metrics));
if(process.argv.includes('--require-pass'))assert.equal(metrics.failures,0);
