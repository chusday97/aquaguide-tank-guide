/** Only exact approved field-review records may explain catalog temperament.
 * Real-tank permissions and direct PairRules stay unchanged.
 */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getApprovedCatalogFieldReviews} from '../src/data/catalogFieldReviews';
import {evaluateSpeciesCombination,evaluateTankCompatibility,getTankCompatibilityAddPolicy} from '../src/services/compatibility/compatibility.service';
import {projectAquaCompatibilityRagAnswer} from './aqua-rag-m0-typed-runner';
const cherry=fishData.find(f=>f.id==='sp_0012')!;
const cases=[
 {id:'sp_0445',code:'reviewed_catalog_territoriality_context',field:'territoriality',text:/繁殖期/u},
 {id:'sp_0258',code:'reviewed_catalog_territoriality_context',field:'territoriality',text:/雄鱼|同种/u},
 {id:'sp_0438',code:'reviewed_catalog_territoriality_context',field:'territoriality',text:/雄鱼|同种/u},
 {id:'sp_0042',code:'reviewed_catalog_predation_context',field:'predation',text:/鱼苗/u},
 {id:'sp_0062',code:'catalog_territoriality_unverified',field:'territoriality',text:/尚未核实/u},
];
for(const c of cases){
 const fish=fishData.find(f=>f.id===c.id)!;
 const approved=getApprovedCatalogFieldReviews(fish.id).find(row=>row.field===c.field);
 assert.ok(approved,'missing original approved field: '+fish.id);
 assert.equal(approved.status,'reviewed');
 assert.ok(approved.citationIds.length>0);
 const result=evaluateSpeciesCombination([cherry,fish]);
 assert.equal(result.status,'caution');
 const warning=result.warningRules.find(rule=>rule.code===c.code&&rule.affectedSpeciesIds?.includes(fish.id));
 assert.ok(warning,'precise context missing: '+fish.name);
 assert.match(warning.evidence,c.text);
 if(c.code.startsWith('reviewed_catalog_')){
  assert.ok(warning.citations.length>0,'reviewed warning should link to original registered source');
  assert.ok(warning.citations.every(cite=>cite.reviewStatus==='reviewed'&&cite.url.startsWith('https://')));
 }
 assert.doesNotMatch(warning.evidence,/本组合已经可以混养|确定攻击对方/u);
 assert.equal(result.metadata.decisionReadiness,'partial');
 const rag=projectAquaCompatibilityRagAnswer(cherry.name+'和'+fish.name+'能放同一个缸吗？');
 assert.ok(rag,'RAG missed checked context: '+fish.name);
 assert.equal(rag.status,result.status);
 assert.deepEqual(new Set(rag.ruleCodes),new Set(result.metadata.domainRuleCodes));
 if(c.code.startsWith('reviewed_catalog_'))assert.ok(rag.sources.some(source=>approved.citationIds.includes(source.id)),
   'RAG should expose original verified field source rather than unsupported authority text');
 const actual=evaluateTankCompatibility({scope:'tank',intent:'planned_addition',tank:null,
  existingSpecies:[cherry],candidateSpecies:fish,candidateQuantity:1,candidateLifeStage:'unknown'});
 assert.notEqual(getTankCompatibilityAddPolicy(actual.status),'allow','no stocking approval');
}
for(const pair of [['sp_0436','sp_0452'],['sp_0021','sp_0224']]){
 const [a,b]=pair.map(id=>fishData.find(f=>f.id===id)!);
 assert.equal(evaluateSpeciesCombination([a,b]).status,'not_recommended');
}
console.log('AQUA_APPROVED_CATALOG_BEHAVIOR_PREVIEW_NO_STOCKING_PASS '+JSON.stringify({
 checked:cases.length,approvedOnly:true,realTankGranted:0,pairRuleWrites:0,scientificApprovals:0,
}));
