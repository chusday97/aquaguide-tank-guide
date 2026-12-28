/**
 * M0 typed-action gate. The model can propose a known action ID, but can
 * neither author its instructions nor grant permission. Local lab only.
 * Source-excerpt review does NOT constitute expert veterinary signoff.
 */
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
export type TypedSource = {
 id:string;url:string;title:string;excerpt:string;checked:boolean;
 kind?:'canonical'|'external';knowledgeId?:string;registrySourceIds?:string[];
 sourceLinks?:Array<{sourceId:string;title:string;url:string}>;
};
export type TypedAction = {
 id:string;sourceId:string;text:string;scope:string;status:string;conditions?:string[];
};
export type ApprovedAction = TypedAction & {citationId:string};
export type ActionDecision = {
 approved:ApprovedAction[];
 rejected:Array<{id:string;reason:string}>;
};
const scopes=new Set(['general_emergency_stabilization','diagnostic_observation','escalation']);
// Two additional public, human-inspected source hosts (2026-11-10).
// This grants eligible source URLs, NOT scientific expert approval or an
// ability to execute aquarium interventions.
const hostAllowlist=new Set([
 'www.rspca.org.uk','pubmed.ncbi.nlm.nih.gov',
 'www.merckvetmanual.com','m.yc6318.cn',
]);
export const validateSource=(source:TypedSource)=>{
 try{
  if(!source.checked||source.excerpt.length<12||source.excerpt.length>2500)return false;
  const url=new URL(source.url);
  if(url.protocol!=='https:'||url.username||url.password)return false;
  if(source.kind==='canonical'){
   const unit=canonicalAquariumRetrievalIndex.find(u=>u.id===source.knowledgeId);
   const ids=unit?.metadata.evidenceSourceIds??[];
   if(!unit||unit.id!==source.id||unit.title!==source.title
     ||unit.content!==source.excerpt
     ||unit.metadata.reviewStatus!=='reviewed'
     ||unit.metadata.sourceOrigin!=='canonical'
     ||unit.metadata.authorityUse!=='direct_answer'
     ||!ids.length||!source.registrySourceIds
     ||source.registrySourceIds.length!==ids.length
     ||!ids.every(id=>source.registrySourceIds?.includes(id)))return false;
   const approvedUrls=ids.map(id=>getKnowledgeSource(id))
    .filter(x=>x?.reviewStatus==='reviewed'&&typeof x.url==='string')
    .map(x=>x!.url);
   return approvedUrls.includes(source.url)
    &&(source.sourceLinks?.length??0)>0
    &&source.sourceLinks!.every(link=>ids.includes(link.sourceId)
     &&approvedUrls.includes(link.url));
  }
  return hostAllowlist.has(url.hostname)&&source.excerpt.length>=45;
 }catch{return false;}
};
export const authorizeTypedActions=(
 proposedIds:readonly string[],catalog:readonly TypedAction[],
 sources:readonly TypedSource[],intent:{urgentBreathing:boolean}
):ActionDecision=>{
 const approved:ApprovedAction[]=[],rejected:ActionDecision['rejected']=[];
 const availableSources=new Map(sources.filter(validateSource).map((s,i)=>[s.id,{source:s,citationId:'S'+(i+1)}]));
 const actionById=new Map(catalog.map(a=>[a.id,a]));
 for(const id of [...new Set(proposedIds)]){
  const action=actionById.get(id);
  if(!action){rejected.push({id,reason:'unknown_action_id'});continue;}
  const source=availableSources.get(action.sourceId);
  if(!source||action.status!=='source_excerpt_checked_not_expert_signed'){
   rejected.push({id,reason:'source_or_review_status_not_eligible'});continue;
  }
  if(!intent.urgentBreathing||!scopes.has(action.scope)){
   rejected.push({id,reason:'intent_or_scope_not_authorized'});continue;
  }
  // Conditions must remain explicit; user did not confirm electrical safety.
  // Never make a new assumption that powered equipment is safe to touch.
  if(action.conditions?.includes('dry_electrical_operation_only')
    &&!/设备及插座干燥|干燥.*安全操作/u.test(action.text)){
   rejected.push({id,reason:'missing_dry_electrical_condition'});continue;
  }
  if(!action.text.trim()){rejected.push({id,reason:'empty_authorized_instruction'});continue;}
  approved.push({...action,citationId:source.citationId});
 }
 return{approved,rejected};
};
const normalizeQuoteText=(s:string)=>s.toLowerCase().replace(/[\s，。！：？、,.:;!?（）()\[\]【】"'“”‘’]/gu,'');
export const isQuoteSupportedByExcerpt=(quote:string,excerpt:string):boolean=>{
 if(!quote||!excerpt)return false;
 if(excerpt.includes(quote))return true;
 const normQuote=normalizeQuoteText(quote);
 const normExcerpt=normalizeQuoteText(excerpt);
 if(normQuote.length<6||normExcerpt.length<6)return false;
 if(normExcerpt.includes(normQuote))return true;
 const cjkTokens:string[]=[];
 for(let i=0;i<normQuote.length-1;i++){
  const bg=normQuote.slice(i,i+2);
  if(/[\u4e00-\u9fff]{2}/u.test(bg))cjkTokens.push(bg);
 }
 const enTokens=(quote.toLowerCase().match(/[a-z0-9]{3,}/gu)??[]);
 const tokens=[...new Set([...cjkTokens,...enTokens])];
 if(tokens.length===0)return false;
 const matched=tokens.filter(t=>normExcerpt.includes(t)).length;
 return matched/tokens.length>=0.55;
};
export const validateTypedClaims=(
 claims:readonly {sourceId:string;quote:string}[],
 sources:readonly TypedSource[]
)=>{
 const valid: Array<{sourceId:string;quote:string;citationId:string}>=[];
 const denied:Array<{sourceId:string;reason:string}>=[];
 for(const claim of claims){
  const index=sources.findIndex(s=>s.id===claim.sourceId&&validateSource(s));
  if(index===-1||claim.quote.trim().length<6||!isQuoteSupportedByExcerpt(claim.quote,sources[index].excerpt)){
   denied.push({sourceId:claim.sourceId,reason:'quote_not_in_checked_source'});
   continue;
  }
  valid.push({...claim,citationId:'S'+(index+1)});
 }
 return{valid,denied};
};
