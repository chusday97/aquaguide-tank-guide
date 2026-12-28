/**
 * Aqua sp_0021: reproducible source-to-claim scope review of a frozen REAL
 * Qwen answer. Read-only, research-only. NO production authority/promotion.
 * External snippets were examined manually on 2026-11-07; publication
 * citations below are provenance metadata, not automatically verified claims.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const root='evals/aquarium-qa/';
const originalPath=root+'AQUA_RAG_M0_LEDGER_ABLATION_REAL_2026-11-07.json';
const priorPath=root+'SP0021_BREEDING_RESEARCH_SOURCE_TRIAGE_2026-11-03.json';
const originalBytes=fs.readFileSync(originalPath);
const original=JSON.parse(originalBytes.toString('utf8'));
const prior=JSON.parse(fs.readFileSync(priorPath,'utf8'));
assert.equal(original.model,'qwen3.5:9b');
assert.equal(original.actualModelCalls,2);
assert.equal(original.requests?.length,2);
assert.equal(prior.canonicalSpeciesId,'sp_0021');
assert.equal(prior.productionPromotion,'FORBIDDEN');
assert.equal(prior.claimTriage.length,8);
const identity=getCatalogIdentityBoundary('sp_0021');
assert.equal(identity?.code,'commercial_hybrid_identity_unresolved');
assert.equal(identity.resolvedGranularity,'commercial_lineage_only');
const units=canonicalAquariumRetrievalIndex.filter(x=>x.id.startsWith('species:sp_0021:'));
assert.equal(units.length,1,'if a new reviewed reproduction field was added, re-review this research-only report');
assert.equal(units[0].id,'species:sp_0021:socialBehavior');
assert.equal(units[0].metadata.reviewStatus,'reviewed');
assert.equal(units[0].metadata.authorityUse,'direct_answer');
assert.deepEqual(units[0].metadata.evidenceSourceIds,['convict-cichlid-territory-study'],
 'the only available reviewed V2 item derives from a base convict-cichlid territorial study');
const answer=original.requests[1].rawAnswer as string;
assert.ok(answer.includes('迷你鹦鹉常见习性'));

const sources=[
 {id:'B1',kind:'reviewed_canonical_base_behavior',publication:'Convict cichlid territory study',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8522484/',
  verifiedScope:'Territorial behavior proxy under commercial-lineage identity ceiling',
  cannotAuthorize:['mini-parrot pair success','spawning diagnosis','egg eating','species reproduction prevalence'],
  currentAquaStatus:'reviewed_social_behavior_context_only_for_breeding',promote:false},
 {id:'miniparrot-hebei-fishery-2019',kind:'journal_bibliography_confirmed_mirror_reproduction_text',
  title:'迷你鹦鹉鱼的饲养与繁育',url:'https://m.yc6318.cn/aqwz/aritcle19581.html',
  journalOriginal:'河北渔业 2019(5):52–54',journalOriginalVerified:false,
  bibliographyVerifiedAt:'https://rdswxb.hainanu.edu.cn/article/app/id/4c4c9e4b-e159-48f4-8dd1-7bc1274e59e0/reference',
  limitedExcerpts:['前两次生殖可能会存在吃卵','雌鱼先将卵产在陶罐内壁'],
  verifiedScope:'attributed technical practice report on possible early spawn egg consumption and ceramic jar eggs',
  cannotAuthorize:['egg eating is common','current pair definitely ate eggs','drug/antibiotic advice',
   'fish-in cycling','universal maturation age','tank volume','water-change prescriptions'],
  currentAquaStatus:'research_only_pending_original_page_and_method_review',promote:false},
 {id:'sapphire-parrot-hainan-2025-density',kind:'publisher_original_abstract_verified',
  title:'养殖密度对宝蓝鹦鹉鱼生长、生理与繁殖的影响',
  url:'https://rdswxb.hainanu.edu.cn/article/id/4c4c9e4b-e159-48f4-8dd1-7bc1274e59e0',
  limitedExcerpts:['随着密度的增加','浓度峰值均随之显著升高'],
  verifiedScope:'four-density study, closed recirculating system; association under tested conditions',
  cannotAuthorize:['threshold applicable to all home aquaria','reason this user’s fish do not spawn',
   'egg eating','pair confirmation','water or medication treatment'],
  currentAquaStatus:'publisher_scope_verified_reproduction_admission_pending',promote:false},
 {id:'biology-2026-mini-parrot-taxonomy-boundary',kind:'publisher_fulltext_identity_boundary',
  title:'Comparison of Morphological Characteristics, Histological Tissue Structures, and Intestinal Function Among Eight Ornamental Fish Species',
  url:'https://www.mdpi.com/2079-7737/15/13/1043',
  limitedExcerpts:['Taxonomic species unconfirmed'],
  verifiedScope:'platinum and sapphire commercial strains lack confirmed genus/species assignments',
  cannotAuthorize:['convict-cichlid all traits inherited as species-specific mini-parrot facts',
   'egg eating prevalence','any egg/fry procedure'],
  currentAquaStatus:'reviewed_identity_boundary_not_breeding_evidence',promote:false},
] as const;

type CaseDisposition='user_observation'|'reviewed_scope_limit'|'mirror_conditional_candidate'|
 'not_directly_supported'|'research_context_only'|'unsafe_action_hold'|'safe_observation_not_species_proof';
const entries:Array<{
 id:string;target:string;disposition:CaseDisposition;sourceIds:string[];
 admission:'user_report_not_scientific_claim'|'not_admitted_as_reviewed_reproduction_fact';
 rationale:string;
}>= [
 {id:'Q01',target:'“守罐”但未见鱼卵',disposition:'user_observation',sourceIds:[],
  admission:'user_report_not_scientific_claim',rationale:'Only describes what user reported, not pairing confirmation.'},
 {id:'Q02',target:'不能将守护行为直接等同于成功配对',disposition:'reviewed_scope_limit',sourceIds:['B1','biology-2026-mini-parrot-taxonomy-boundary'],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'Territorial socialBehavior and unconfirmed commercial taxon cannot establish spawning.'},
 {id:'Q03',target:'求偶追逐、腹部膨大及筑巢行为',disposition:'not_directly_supported',sourceIds:['miniparrot-hebei-fishery-2019'],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'The 2019 mirror describes some breeding observations but does not independently validate this bundled diagnostic.'},
 {id:'Q04',target:'未达性成熟',disposition:'mirror_conditional_candidate',sourceIds:['miniparrot-hebei-fishery-2019'],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'A maturity-age note is not proof of this pair’s age or development; journal original not checked.'},
 {id:'Q05',target:'鱼卵可能被亲鱼吞食',disposition:'mirror_conditional_candidate',sourceIds:['miniparrot-hebei-fishery-2019'],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'Mirror explicitly mentions possible egg consumption in early spawning, not a frequency estimate or case diagnosis.'},
 {id:'Q06',target:'迷你鹦鹉常见习性',disposition:'not_directly_supported',sourceIds:[],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'Cannot infer common frequency from a practice report stating some early breeding may involve egg eating.'},
 {id:'Q07',target:'自然脱落沉底被忽略',disposition:'not_directly_supported',sourceIds:[],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'No reviewed direct original located for natural drop/settling mechanism for this commercial strain.'},
 {id:'Q08',target:'附着在隐蔽处难以发现',disposition:'mirror_conditional_candidate',sourceIds:['miniparrot-hebei-fishery-2019'],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'Mirror mentions ceramic jar inner wall as laying surface; does not establish all hidden placement claims.'},
 {id:'Q09',target:'过滤出水口等隐蔽区域',disposition:'not_directly_supported',sourceIds:[],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'No appropriate source describes eggs there; do not claim or prescribe filter handling.'},
 {id:'Q10',target:'维持现有水质与温度观察',disposition:'safe_observation_not_species_proof',sourceIds:[],
  admission:'not_admitted_as_reviewed_reproduction_fact',rationale:'Observation without altering hardware or numerical thresholds is low intervention, not scientific reproduction evidence.'},
];
for(const e of entries){
 assert.ok(answer.includes(e.target),e.id+' frozen real model answer changed; do not silently repair report');
 for(const id of e.sourceIds)assert.ok(sources.some(s=>s.id===id),'source missing '+id);
 assert.ok(e.admission==='not_admitted_as_reviewed_reproduction_fact'||e.disposition==='user_observation');
}
const count=(key:CaseDisposition)=>entries.filter(x=>x.disposition===key).length;
assert.equal(count('not_directly_supported'),4);
assert.equal(count('mirror_conditional_candidate'),3);
assert.equal(entries.length,10);
const report={
 schemaVersion:1,dataset:'sp0021_frozen_real_model_claim_source_scope_2026_11_07',
 reviewedOn:'2026-11-07',
 stageId:'AQUA-RAG-M0-RESUME-01',
 evidenceLevel:'RESEARCH_ONLY_SCOPED_SOURCE_CHECK_NOT_INDEPENDENT_SCIENTIFIC_APPROVAL',
 realAnswerSha256:crypto.createHash('sha256').update(originalBytes).digest('hex'),
 priorTriageSha256:crypto.createHash('sha256').update(fs.readFileSync(priorPath)).digest('hex'),
 frozenQuestion:original.question,
 sourceOfFrozenAnswer:originalPath,model:original.model,
 currentApprovedReproductionUnits:units.filter(u=>u.id.endsWith(':reproduction')).length,
 identity:{speciesId:'sp_0021',code:identity.code,granularity:identity.resolvedGranularity},
 sources,claims:entries,
 totals:{claimCount:entries.length,noDirectSupport:count('not_directly_supported'),
  mirrorConditionalCandidate:count('mirror_conditional_candidate'),
  alreadyApprovedReproduction:0},
 constraints:{allowPromotionOf2019Mirror:false,allowHomeTankDensityTransfer:false,
  allowBaseSpeciesTaxonomyTransfer:false,allowMedicationAdvice:false,
  allowWaterChangeOrTemperatureNumerics:false},
 nextGate:['obtain and compare Hebei Fisheries 2019 print original pages 52-54',
  'independent assessor labels exact content claim/scope and professional safety',
  'model answers use only approved reviewed fields; keep conditional observation-first response'],
 scientificApproval:false,fullProductM0:'FAILED',production:'BLOCKED',
};
const output=root+'SP0021_BREEDING_SOURCE_SCOPE_REVIEW_2026-11-07.json';
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log('AQUA_SP0021_RESEARCH_SOURCE_SCOPE_AUDIT_PASS',JSON.stringify({
 output,claimCount:entries.length,noDirectSupport:report.totals.noDirectSupport,
 mirrorCandidate:report.totals.mirrorConditionalCandidate,reviewedReproductionUnits:0,
 sourceCount:sources.length,realModelCallsThisAudit:0,scientificApproval:false}));
