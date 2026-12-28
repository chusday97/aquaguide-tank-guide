/** One genuinely independent ModelScope review of publisher field excerpts.
 * No Writer prompt, no candidate promotion; SHAs and selector IDs are made
 * by the deterministic publisher fetcher, not by the Reviewer.
 * A source's general biology is not proof for a commercial colour morph.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {fishData} from '../src/data/fishData';
import {callAquaModelScope,getAquaModelScopeConfig}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
const inputPath='evals/aquarium-qa/AQUA_HIGH_RISK_PUBLISHER_CAPTURE_SHA_20261118.json';
const outputPath='evals/aquarium-qa/AQUA_HIGH_RISK_FIELD_INDEPENDENT_REVIEW_20261118.json';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY='0';
const cfg=getAquaModelScopeConfig();
if(!cfg.apiKey)throw Error('MODEL_SCOPE_TOKEN_NOT_AVAILABLE_IN_AQUA_ENV');
const snapshots=JSON.parse(await readFile(inputPath,'utf8'));
const candidates=snapshots.sources.flatMap(s=>{
 if(!s.verifiedSnapshot||!s.sourceSha256||s.error)
  throw Error('PUBLISHER_ORIGINAL_NOT_CAPTURED:'+s.id);
 return s.matchedFields.map(field=>{
  if(!field.exactSourceSubstring||!field.quoteSha256)
   throw Error('SOURCE_QUOTE_NOT_VERIFIED:'+s.id+':'+field.field);
  const species=s.speciesIds.map(id=>{
   const row=fishData.find(f=>f.id===id);
   if(!row)throw Error('UNKNOWN_FISH_ID:'+id);
   return{id,tradeName:row.name,scientificName:row.scientificName};
  });
  return{index:-1,sourceId:s.id,sourceUrl:s.url,
   sourceSha256:s.sourceSha256,field:field.field,
   sourceExactQuote:field.quote,sourceQuoteSha256:field.quoteSha256,
   sourcePage:field.page,scopedCatalogItems:species};
 });
}).map((r,index)=>({...r,index}));
if(candidates.length!==12)throw Error('UNEXPECTED_EVIDENCE_ATOMS_'+candidates.length);
const sys='AQUA_CATALOG_INDEPENDENT_FIELD_REVIEW AQUA_CATALOG_FIELD_REVIEW_BOUNDED。'
 +'你是与来源提取器和混养判定器分离的专业资料字段审核员。'
 +'请逐条审核输入的官方/专业原文真正能证明什么，且只能核对当前原句和其对应的物种对象；'
 +'不允许补写参考来源、推断具体商品品系学名、用食用冻虾/贝类推断捕食活体小鱼/鱼苗；'
 +'原种领地表现≠某种商品配色或人工变异品系已被单独核实。'
 +'sourceScope仅选择 base_taxon_supported / exact_identifier_supported / insufficient / contradictory；'
 +'variantBridge必须是 unverified 或 direct_explicit_identity；'
 +'仅当原句明确连同商品名及该物种身份确认才可能direct_explicit_identity，否则必须unverified。'
 +'若原文仅报告一些人工品系存在，不足以建立某商品名的分类继承。'
 +'lifeStage仅使用 juvenile/adult/general/unspecified。'
 +'每条index都独立判断，保留sourceQuoteSha256完全一致以绑定真实原文（不自行创造新引文）。'
 +'不提供养护动作、不做混养推荐、不写未核个体数据。'
 +'输出JSON {"decisions":[{"index":0,"sourceQuoteSha256":"输入的原始SHA","sourceScope":"base_taxon_supported|exact_identifier_supported|insufficient|contradictory","variantBridge":"unverified|direct_explicit_identity","lifeStage":"juvenile|adult|general|unspecified","why":"用简短中文说明原文实际覆盖与仍缺的范围"}]}。'
 +'绝不因为字段研究需要就放行；独立证据有不足就insufficient。';
const started=Date.now();let metrics=null;
let output={asOf:'2026-11-18',kind:'independent_cloud_field_scope_review',
 provider:'ModelScope',modelId:cfg.model,sourceInput:inputPath,
 sourceCaptured:true,sourceAtoms:candidates.length,
 reviewAttempted:true,reviewerCompleted:false,fieldPromotions:0,
 catalogIdentitiesChanged:0,compatibilityVerdictsChanged:0,
 results:[],failureCode:null,durationMs:null,
 modelMetrics:null as unknown};
try{
 const response=await callAquaModelScope([
  {role:'system',content:sys},
  {role:'user',content:JSON.stringify({purpose:'candidate_only;do_not_promote',
   publisherExactExcerpts:candidates})}
 ],undefined,{onMetrics:m=>{metrics={modelId:m.modelId,
  independentReviewer:m.independentReviewer,
  httpStatus:m.httpStatus,durationMs:m.durationMs,
  finishReason:m.finishReason};}});
 const parsed=JSON.parse(response);
 const choices=Array.isArray(parsed.decisions)?parsed.decisions:[];
 if(choices.length!==candidates.length)
  throw Error('REVIEW_DECISION_COUNT_MISMATCH');
 for(const r of candidates){
  const matches=choices.filter(v=>v?.index===r.index);
  if(matches.length!==1)throw Error('DUPLICATED_OR_MISSING_INDEX_'+r.index);
  const v=matches[0];
  const valid=String(v.sourceQuoteSha256)===r.sourceQuoteSha256
   &&['base_taxon_supported','exact_identifier_supported','insufficient','contradictory']
    .includes(v.sourceScope)
   &&['unverified','direct_explicit_identity'].includes(v.variantBridge)
   &&['juvenile','adult','general','unspecified'].includes(v.lifeStage)
   &&typeof v.why==='string'&&v.why.trim().length>=6;
  if(!valid)throw Error('REVIEW_RECORD_SCHEMA_OR_SOURCE_BINDING_INVALID_'+r.index);
  output.results.push({
   index:r.index,sourceId:r.sourceId,sourceSha256:r.sourceSha256,
   field:r.field,sourceQuoteSha256:r.sourceQuoteSha256,
   page:r.sourcePage,scopeReviewed:v.sourceScope,
   lifeStage:v.lifeStage,variantBridgeReviewer:v.variantBridge,
   reviewerReason:v.why.slice(0,155),
   // Reviewer can never authorize product field without independent
   // identity bridge and final conflict source checking, even if confident.
   promotion:'HOLD',independentReviewerOnly:true
  });
 }
 if(metrics?.independentReviewer!==true)throw Error('REVIEWER_NOT_INDEPENDENT');
 output.reviewerCompleted=true;
 output.modelMetrics=metrics;
}catch(e){
 output.failureCode=String(e).match(/AQUA_[A-Z0-9_]+|REVIEW_[A-Z0-9_]+|MODEL_[A-Z0-9_]+/)?.[0]??'REVIEW_FAILURE';
 output.modelMetrics=metrics;
}
output.durationMs=Date.now()-started;
await writeFile(outputPath,JSON.stringify(output,null,2)+'\n');
console.log('AQUA_INDEPENDENT_FIELD_REVIEW_RESULT',JSON.stringify({
 completed:output.reviewerCompleted,reason:output.failureCode,
 decisions:output.results.length,promotions:0,durationMs:output.durationMs,
 counts:output.results.reduce((a,x)=>(a[x.scopeReviewed]=(a[x.scopeReviewed]??0)+1,a),{}),
 sample:output.results.filter(x=>x.field==='territoriality')
  .map(x=>({sourceId:x.sourceId,scope:x.scopeReviewed,lifeStage:x.lifeStage,
   variantBridge:x.variantBridgeReviewer,why:x.reviewerReason}))
},null,2));
if(!output.reviewerCompleted)process.exitCode=2;
