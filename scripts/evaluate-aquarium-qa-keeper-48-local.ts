import fs from 'node:fs';
import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline as retrieval} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {answerAquariumQuestion as answer} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime as evidence} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
// Assistant-authored deliberately diverse keeper-style wording from the
// current Aqua repair audit. NOT actual collected forum posts, gold-standard
// veterinary labels, or tested live-model/network accuracy.
const cases=[
 ['water','鱼缸水发白像牛奶怎么办'],['water','新开的缸水突然变浑了'],['water','缸水发黄有味怎么办'],['water','水突然变得很浑，但鱼正常'],['water','鱼缸水里有白色小虫子'],
 ['water','鱼缸表面有油膜该怎么处理'],['water','水面一层很厚的泡泡'],['water','鱼缸发绿但是鱼状态很好'],['water','玻璃缸壁长了一层褐色粉末'],['water','水草长黑色毛毛怎么办'],
 ['filter','过滤器嗡嗡响但是不出水'],['filter','换了滤棉后鱼缸发白'],['filter','新缸只有过滤器能养鱼吗'],['filter','过滤器声音突然变大'],['filter','断电一整晚后过滤还可以直接开吗'],
 ['feed','喂多了饲料沉到底部'],['feed','喂完食鱼肚子鼓得很大'],['feed','鱼几天不吃东西了'],['feed','孔雀鱼产仔后小鱼吃啥'],['feed','水草叶子发黄还破洞'],
 ['behavior','鱼突然总躲在角落'],['behavior','两只鱼一直打架怎么办'],['behavior','鱼游起来东倒西歪'],['behavior','鱼白天不动晚上很活跃'],['behavior','鱼儿一直贴缸玻璃游来游去'],
 ['health','鱼身长了白色小点'],['health','鱼尾烂了怎么办'],['health','鱼一直在水面张嘴喘气'],['health','新鱼入缸后躲着不吃'],['health','有条鱼翻肚了但是还活着'],
 ['setup','我家鱼缸40升，适合养什么鱼'],['setup','鱼缸水温测不到怎么办'],['setup','新鱼入缸要过水吗'],['setup','今天换水后鱼都很紧张'],['setup','鱼缸一天开灯几个小时'],
 ['equipment','鱼缸灯开太久长藻了'],['equipment','停电后增氧泵不转'],['equipment','加热棒温度突然升高'],['equipment','鱼缸底砂太脏要翻缸吗'],['equipment','换水后过滤棉需要清洗吗'],
 ['species','红绿灯鱼怎么群养'],['species','孔雀鱼生小鱼有什么征兆'],['species','鼠鱼一直上下游正常吗'],['species','迷你鹦鹉鱼两条天天抢洞'],['species','神仙鱼公母怎么区分'],
 ['out','办公室咖啡表面有泡沫'],['out','池塘里的水发绿怎么办'],['out','洗衣机水流太弱怎么办'],
] as const;
const rows=[];
const urgent=/(?:鱼游起来东倒西歪|鱼身长了白色小点|有条鱼翻肚了但是还活着)/u;
for(const [category,question] of cases){
 const r=retrieval(question);
 const actual=await answer({question},{
   runtimeRunner:async q=>{const x=await evidence(q,async()=>[]);return{runtime:x,providerDiagnostics:{
     status:x.diagnostics.providerStatus,requiredTier:x.diagnostics.requiredTier,
     searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
     fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
   }};},
   generator:async()=>{throw Error('offline diagnostic')},
   knowledgeGapRecorder:async()=>undefined,
 });
 const unexpectedOut=(category!=='out'&&actual.answerMode==='out_of_scope')
   ||(category==='out'&&actual.answerMode!=='out_of_scope');
 const generic=/当前没有拿到足够可靠的资料|当前资料不足以生成可靠|结合当前鱼缸实际情况继续观察|补充更具体的物种/u.test(actual.answer);
 const noAction=actual.answerMode!=='out_of_scope'&&!/下一步：|追问：|先检查|先观察/u.test(actual.answer);
 const urgencyMismatch=urgent.test(question)&&actual.risk!=='high';
 const firstDivergence=unexpectedOut?'domain':urgencyMismatch?'risk'
   :generic?'answer_usefulness':noAction?'no_first_action'
   :actual.answerMode===null?'unverified_evidence_or_model':'requires_independent_review';
 rows.push({category,question,domain:r.route.domainDecision,risk:actual.risk,answerMode:actual.answerMode,
   retrieved:r.results.slice(0,4).map(x=>({id:x.unit.id,score:x.score})),
   grounding:actual.grounding,unexpectedOut,generic,noAction,urgencyMismatch,
   firstDivergence,answer:actual.answer});
}
const categories=[...new Set(cases.map(x=>x[0]))];
const summary={total:rows.length,authoredNotRealUser:true,wrongDomain:rows.filter(x=>x.unexpectedOut).length,
 highRiskMissed:rows.filter(x=>x.urgencyMismatch).length,
 generic:rows.filter(x=>x.generic).length,noFirstAction:rows.filter(x=>x.noAction).length,
 zeroVerifiedAnswer:rows.filter(x=>x.answerMode===null).length,
 byCategory:Object.fromEntries(categories.map(c=>[c,{n:rows.filter(x=>x.category===c).length,
   generic:rows.filter(x=>x.category===c&&x.generic).length,
   domain:rows.filter(x=>x.category===c&&x.unexpectedOut).length}])),
 unresolved:rows.filter(x=>x.firstDivergence!=='requires_independent_review')
   .map(x=>({category:x.category,question:x.question,firstDivergence:x.firstDivergence})),
};
const report={title:'Aqua 48 assistant-authored fishkeeper-style first-answer offline quality audit',
 timestamp:'2026-10-31',provenance:'Assistant-authored audit phrasings, not independent forum or expert-labeled data',
 limits:'Model, web evidence and DB writes all disabled. Domain, risk and generic-string heuristics do not prove answer accuracy, grounding/clinical safety or model quality; safe null modes may be appropriate.',
 summary,rows};
const dest='evaluation/product/aquarium-qa-keeper-48-local-v1.json';
fs.mkdirSync('evaluation/product',{recursive:true});fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');
console.log('KEEPER_48_AUDIT='+JSON.stringify(summary));console.log('REPORT='+dest);
if(process.argv.includes('--require-core-route-risk')){
  assert.equal(summary.total,48);
  assert.equal(summary.wrongDomain,0,'colloquial aquarium questions must not be out-of-domain');
  assert.equal(summary.highRiskMissed,0,'known urgent fish signs must not be treated as low-risk');
  // Remaining generic/null answers are surfaced for triage, NOT misreported
  // as a green end-to-end semantic quality metric.
  console.log('KEEPER_48_DOMAIN_AND_RISK=PASS (answer usefulness remains pending)');
}