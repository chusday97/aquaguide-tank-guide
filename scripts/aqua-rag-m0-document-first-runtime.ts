/**
 * G3 local document-first integration. Builds corpus WITHOUT the user's
 * question, from independently audited ENGLISH publisher excerpts.
 * Never loads model-written CN scope/answer templates into the model.
 */
import {createHash} from 'node:crypto';
import {reviewAquaG3RealWriterAtoms} from './aqua-g3-real-writer-single-atomic-review-20261117';
import {aquaG3AsksAlternativeContrast,extractAquaG3ComparedSides} from './aqua-rag-m0-discriminating-next-check';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {AQUA_CAUSAL_QUOTE_PROOFS,mapAquaSourceBoundVisibleStatements,resolveAquaRegisteredAtomicProof}
 from './aqua-rag-m0-source-cause-ranker';
import {loadAquaAuditedExcerptCorpus} from './aqua-rag-m0-audited-document-corpus';
import {loadAquaPublisherCaptureCorpus} from './aqua-rag-m0-publisher-html-capture';
import {loadAquaRealCareDocuments,indexAquaRealCarePassages,rankAquaRealCarePassages} from './aqua-rag-m0-real-guide-documents';
import {runAquaDocumentFirstShadow,aquaG3SourceInformationGain,type AquaOriginalDocument,
 type AquaVerifiedSnapshot,type AquaDocumentRanker,type AquaDocumentWriter,
 type AquaDocumentReviewer,type AquaDocumentLoopResult,type AquaDocumentDecision} from './aqua-rag-m0-document-first-shadow';
import {repeatsAquaG3ReportedTimeline} from './aqua-rag-m0-discriminating-next-check';
import {createAquaG3UnifiedRetrieval,type AquaG3UnifiedRetrievalDiagnostics}
 from './aqua-rag-g3-hybrid-reviewed-federation';
import type {AquaG3VectorIndex} from './aqua-rag-g3-hybrid-original-retrieval';

const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export const buildAquaG3DocumentCorpus=()=>{
  const audited=loadAquaAuditedExcerptCorpus();
  // Original publisher short excerpts, checked against their fetched HTML.
  // No question->fact map; docs enter the same multilingual ranker/NLI gate.
  const captured=loadAquaPublisherCaptureCorpus();
  const documents:AquaOriginalDocument[]=[...audited.documents,...captured.documents];
  const verifiedSnapshots:AquaVerifiedSnapshot[]=[...audited.verifiedSnapshots,...captured.verifiedSnapshots];
 const visible=mapAquaSourceBoundVisibleStatements(CHECKED_GENERAL_FACTS);
 for(const f of CHECKED_GENERAL_FACTS){
  const root=AQUA_CAUSAL_QUOTE_PROOFS.find(p=>p.factId===f.id);
  const bounded=root?.boundedStatementZh??visible.get(f.id);
  if(!bounded)continue;
  const isCause=root?.semanticRelation==='causal';
  const proof=resolveAquaRegisteredAtomicProof({
   id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
   publisher:f.publisher,originalHtmlSha256:f.originalHtmlSha256,
   quote:f.quote,boundedZh:bounded,facet:isCause?'cause':'observable',
   sourceRelationApproved:isCause,
  });
  if(!proof||f.actionPermission||f.expertSigned||f.licenseReviewed)continue;
  const id='original-atom:'+f.id;
  documents.push({id,publisher:f.publisher,url:f.sourceUrl,
   rawText:f.quote,textSha256:digest(f.quote)});
  verifiedSnapshots.push({documentId:id,url:f.sourceUrl,
   textSha256:digest(f.quote),verification:'audited_original_excerpt'});
 }
 // Federate original short quotes of ALREADY reviewed canonical Care atoms
 // into the existing G3 original-document search. Previously they were
 // available only through the exact Care pathway, creating two separate
 // retrieval islands. No new KB or article fetching, no license upgrade:
 // every new Qwen relation still requires independent literal-source review.
 for(const f of reviewedProfessionalIssueFacts){
  const registry=getKnowledgeSource(f.sourceId);
  if(registry?.reviewStatus!=='reviewed'
   ||registry.url!==f.sourceUrl||!f.positiveEntailed
   ||!f.falseAbsoluteRejected||!f.originalQuote
   ||f.sourceCopying!=='single_short_excerpt_with_url_attribution'
   ||f.originalQuote.length>185)continue;
  const id='original-reviewed-care:'+f.id;
  if(documents.some(existing=>existing.id===id))continue;
  documents.push({id,publisher:f.publisher,url:f.sourceUrl,
   rawText:f.originalQuote,textSha256:digest(f.originalQuote)});
  verifiedSnapshots.push({documentId:id,url:f.sourceUrl,
   textSha256:digest(f.originalQuote),
   verification:'audited_original_excerpt'});
 }
 return{documents,verifiedSnapshots,held:audited.onHold,
  realGuideDocuments:loadAquaRealCareDocuments()};
};
/** Ollama JSON Schema is a syntax/ID guard only, never science evidence.
 * It prevents internal-guide IDs and invented passage IDs from reaching
 * the reviewer, and requires a separate four-axis decision for each claim.
 * The real source audit still validates every quote and relation. */
/** Reviewer output structure contract shared by G3 runtime and QA.
 * It names required fields and literal USER/source anchors, never
 * supplies accepted facts, verdicts, source IDs or prewritten answers.
 */
export const buildAquaG3BoundedReviewerFormatContract=(question:string)=>
 ' AQUA_G3_REVIEW_USER_FOCUS_VERBATIM：对每条claim必须返回完整四轴及taskEffectProof，不可省略任何字段。'
 +'questionFocusQuote请复制这句完整USER问题（绝不可复制claim的改写）：'
 +JSON.stringify(question)+'；'
 +'originalSpan必须是对应sourceContext中的连续逐字原文，sourceContext是同一已核验CC-BY父级窗口（或短摘录本身），不得拼接不同窗口；originalEffectQuote必须是originalSpan中的8字符以上连续子串。若效果跨相邻句，请在同一sourceContext中引用覆盖它的连续片段；没有连续片段就把relation设为generic_background或unrelated、originalEffectQuote设为空，不准伪造。'
 +'没有可支持的原文也必须返回所有字段，支持轴按证据判false，不能发明originalSpan或效果引用。'
 +'对含“如果/当”的claim，四轴condition和conclusion只审核英文是否支持该有条件的一般命题；不能仅因用户个体尚未确证满足条件而将其判false。用户实际是否满足条件及报告的具体结果是否获证，必须独立放在taskEffectProof判断。若中文claim擅自断言个体已满足条件或添加原文没有的结果，四轴仍必须拒绝。'
 +'若英文事实本身成立但只是泛背景，应填generic_background且不冒充直接原因；'
 +'direct只用于原文直接解释相同现象，specific_function用于功能相同但措辞有差别的情形。'
 +'id必须逐字复制输入claim.id，passageId必须逐字复制claim.passageId。'
 +'只输出JSON对象；每条decisions元素必须有'
 +'{"id":"claim-id","passageId":"source-id","status":"supported|insufficient|contradicted",'
 +'"verifiedRelation":"cause|observation|condition|none","originalSpan":"英文逐字片段",'
 +'"supportAxes":{"subject":true,"condition":true,"relation":true,"conclusion":true},'
 +'"questionRelevance":true,"taskEffectProof":{"relation":"direct|specific_function|generic_background|unrelated",'
 +'"questionFocusQuote":"USER问题逐字原文","originalEffectQuote":"来源英文逐字片段"},'
 +'"reason":"依据何种原文证据支持或拒绝"}。';

export function aquaG3DocumentOutputSchema(system:string,rawUser:string):object|null{
 let data:Record<string,unknown>;
 try{data=JSON.parse(rawUser);}catch{return null;}
 const field=(x:unknown):Record<string,unknown>=>
  x!==null&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:{};
 const ids=(x:unknown)=>Array.isArray(x)?x.map(v=>field(v).id)
  .filter((v):v is string=>typeof v==='string'&&v.length>0):[];
   const fused=system.includes('AQUA_G3_DOC_FUSED');
   const discriminating=system.includes('AQUA_G3_DISCRIMINATING_CHECK');
  const sourceIds=(system.includes('AQUA_G3_DOC_RANK')||fused)
   ?ids(data.candidates):ids(data.passages);
  const base={type:'object',additionalProperties:false};
  if(system.includes('AQUA_G3_DOC_RANK')&&sourceIds.length)
   return {...base,required:['ids'],properties:{
    ids:{type:'array',maxItems:3,items:{type:'string',enum:sourceIds}}
   }};
  if((system.includes('AQUA_G3_DOC_WRITE')||fused)&&sourceIds.length)
   return {...base,
     required:[...(fused?['ids']:[]),'claims','nextCheck',
       ...(discriminating?['nextCheckChoices']:[]),'articlePlan'],
    properties:{
     ...(fused?{ids:{type:'array',minItems:0,maxItems:3,
      items:{type:'string',enum:sourceIds}}}:{}),
     claims:{type:'array',maxItems:3,items:{type:'object',
      required:['id','passageId','kind','text'],additionalProperties:false,
      properties:{id:{type:'string'},passageId:{type:'string',enum:sourceIds},
       kind:{type:'string',enum:['cause','observation','condition']},
       text:{type:'string'}}}},
      nextCheck:{type:'string'},
      ...(discriminating?{nextCheckChoices:{type:'array',maxItems:2,
       items:{type:'string'}}}:{}),
     articlePlan:{type:'object',additionalProperties:false,
      required:['leadClaimIds','distinctionClaimIds'],
      properties:{
       leadClaimIds:{type:'array',maxItems:3,items:{type:'string'}},
       distinctionClaimIds:{type:'array',maxItems:3,items:{type:'string'}}
      }}
    }
   };
  if(system.includes('AQUA_G3_DOC_ATOMIC')){
   const rows=Array.isArray(data.claims)?data.claims.map(field):[];
   if(rows.length<1||rows.length>8)return null;
   const claimIds=rows.map(r=>r.claimId).filter(x=>typeof x==='string');
   const passageIds=rows.map(r=>r.passageId).filter(x=>typeof x==='string');
   if(claimIds.length!==rows.length||passageIds.length!==rows.length)return null;
   const comparison=Array.isArray(data.userAlternativeSides)
    &&data.userAlternativeSides.length===2;
   const axes={type:'object',additionalProperties:false,
    required:['subject','condition','relation','conclusion'],
    properties:{subject:{type:'boolean'},condition:{type:'boolean'},
     relation:{type:'boolean'},conclusion:{type:'boolean'}}};
   return {...base,required:['sourceClaims'],properties:{
    sourceClaims:{type:'array',minItems:rows.length,maxItems:rows.length,
     items:{type:'object',additionalProperties:false,
      required:['claimId','passageId','sourceSupported','sourceKind','axes',
       'questionRelevant','originalQuote','reason','sourceEffect',
       ...(comparison?['alternativeCoverage']:[])],
      properties:{
       claimId:{type:'string',enum:claimIds},
       passageId:{type:'string',enum:passageIds},
       sourceSupported:{type:'boolean'},
       sourceKind:{type:'string',enum:['cause','condition','observation','none']},
       axes,questionRelevant:{type:'boolean'},
       originalQuote:{type:'string'},reason:{type:'string'},
       sourceEffect:{type:'object',additionalProperties:false,
        required:['sourceSupportsQuestionEffectType','effectRelation',
         'questionEffectQuote','originalEffectQuote','reason'],
        properties:{
         sourceSupportsQuestionEffectType:{type:'boolean'},
         effectRelation:{type:'string',enum:['direct','specific_function',
          'generic_background','unrelated']},
         questionEffectQuote:{type:'string'},
         originalEffectQuote:{type:'string'},reason:{type:'string'}
        }},
       alternativeCoverage:{type:'object',additionalProperties:false,
        required:['userAlternativeQuote','originalConditionQuote',
         'sourceSupportsAlternative'],
        properties:{
         userAlternativeQuote:{type:'string',
          ...(comparison?{enum:data.userAlternativeSides}:{} )},
         originalConditionQuote:{type:'string'},
         sourceSupportsAlternative:{type:'boolean'}
        }}
      }}
    }
   }};
  }
   if(system.includes('AQUA_G3_DOC_REVIEW')&&sourceIds.length){
    const n=Array.isArray(data.claims)?data.claims.length:0;
    if(n<1||n>8)return null;
    const claims=ids(data.claims);
    const taskProof=system.includes('AQUA_G3_TASK_EFFECT_PROOF');
    return {...base,required:['decisions'],properties:{
     decisions:{type:'array',minItems:n,maxItems:n,items:{type:'object',
      required:['id','passageId','status','verifiedRelation','originalSpan',
       'supportAxes','questionRelevance','reason',
       ...(taskProof?['taskEffectProof']:[])],
      additionalProperties:false,properties:{
       id:{type:'string',enum:claims},
       passageId:{type:'string',enum:sourceIds},
       status:{type:'string',enum:['supported','contradicted','insufficient']},
       verifiedRelation:{type:'string',enum:['cause','observation','condition','none']},
       originalSpan:{type:'string'},reason:{type:'string'},
       questionRelevance:{type:'boolean'},
       supportAxes:{type:'object',additionalProperties:false,
        required:['subject','condition','relation','conclusion'],
        properties:{subject:{type:'boolean'},condition:{type:'boolean'},
         relation:{type:'boolean'},conclusion:{type:'boolean'}}},
       ...(taskProof?{taskEffectProof:{type:'object',
        additionalProperties:false,
        required:['relation','questionFocusQuote','originalEffectQuote'],
        properties:{
         relation:{type:'string',enum:['direct','specific_function',
          'generic_background','unrelated']},
         questionFocusQuote:{type:'string'},originalEffectQuote:{type:'string'}
        }}}:{})
      }}}
    }};
   }
 return null;
}
type Model=(
 messages:{role:'system'|'user'|'assistant';content:string}[],
 signal?:AbortSignal,
)=>Promise<string>;
type Phase='retrieving'|'generating'|'verifying_claims';
const parse=(raw:string)=>{try{return JSON.parse(raw) as Record<string,unknown>;}catch{return {};}};
const fields=(value:unknown):Record<string,unknown>=>
 value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
const schema=(value:unknown):string=>typeof value==='string'?value:'';
const reviewStatus=(s:unknown):'supported'|'contradicted'|'insufficient'=>
 s==='supported'||s==='contradicted'?s:'insufficient';
const role=(s:unknown):'cause'|'condition'|'observation'|'none'=>
 s==='cause'||s==='condition'||s==='observation'?s:'none';

/** The independent review must be a different request from generation.
 * Source authenticity belongs to the audited corpus and the exact-quote gate.
 * Reviewer output never authorizes operations, diagnoses or source promotion.
 */
/** Shared independent reviewer contract for runtime and adversarial Qwen tests. */
export const AQUA_G3_DOCUMENT_REVIEW_PROMPT="AQUA_G3_DOC_REVIEW。你是与Writer分开的独立中英证据审核员。只对中文原子claim与其绑定的英文原文逐条核对四轴：subject对象、condition适用条件、relation方向及因果/观察关系、conclusion完整结论。原文can/may只能支持同等强度可能性，不能从一般事实确定本缸个体诊断；原文只描述可观察迹象时不能提升成病因。originalSpan必须逐字复制英文原文的连续字符串，不能重写；来源主张不授权用药、隔离、危险设备动作。另做独立问题相关性 questionRelevance：已审核的原文事实是否在概念上确实帮助解释用户问的原因、适用条件或可区别的现象？英文术语与用户中文口语可以没有相同字词，不能据此拒绝；仅含共同泛词（鱼缸、问题等）也绝不等于相关。相关性与原文证明不同，必须分别判断，禁止把用户诉求拼入待审核事实或要求一般知识确诊用户个体。不相关则questionRelevance=false。四轴缺任一支持则status=insufficient或contradicted。输出严格JSON {\"decisions\":[{\"id\":\"claim-id\",\"passageId\":\"段落id\",\"status\":\"supported|contradicted|insufficient\",\"verifiedRelation\":\"cause|observation|condition|none\",\"originalSpan\":\"逐字英文原文\",\"supportAxes\":{\"subject\":true,\"condition\":true,\"relation\":true,\"conclusion\":true},\"questionRelevance\":true,\"reason\":\"四轴与相关性具体理由\"}]}。";
/** The model's otherwise-correct cause must not smuggle extra scene
 * conditions into the user-visible claim. Reviewer checks every detail. */
export const AQUA_G3_REVIEWER_SCENE_SCOPE_RULE=
 ' 独立审核还必须逐项核对claim中每个现场条件和具体细节：位置、安装或接触方式、材料、设备状态、时间频率等。只有英文原文或用户实际报告明确支持才可作为本次claim事实；如果模型把未给出的现场细节写入中文句子，即使主要因果方向正确，condition或conclusion必须判false，整句status=insufficient。不要基于经验替用户补场景，也不得擅自删掉未经支持的细节后把原claim整体判supported。';
export async function runAquaG3DocumentFirst(input:{
 question:string;historyUser:readonly string[];
 /** Explicit decision on a NEW user-observed result; does not waive NLI. */
 followupObservationDecision?:boolean;
 generate:Model;signal?:AbortSignal;
 onPhase?:(phase:Phase)=>void;
 onRealKnowledge?:(info:{indexed:number;selected:number;sourceFileSha256:string|null;citationAuthority:false})=>void;
  corpus?:ReturnType<typeof buildAquaG3DocumentCorpus>;
  onAuditedAttempt?:Parameters<typeof runAquaDocumentFirstShadow>[0]['onAuditedAttempt'];
  shouldContinueAfterAuditedAttempt?:()=>boolean;
  /** Explicit LOCAL canary; without this the historical ranker is unchanged. */
  unifiedHybridRetrieval?:boolean;
  unifiedHybridProvider?:'ollama'|'bailian';
  /** Unit/evaluation injection; never evidence of a real installed model. */
  unifiedVectorIndex?:AquaG3VectorIndex;
  onUnifiedRetrieval?:(diagnostic:AquaG3UnifiedRetrievalDiagnostics)=>void;
 }):Promise<AquaDocumentLoopResult>{
 const corpus=input.corpus??buildAquaG3DocumentCorpus();
  // Retrieve EXACT paragraphs across all 34 actual current Care files,
  // not just the first 1100 characters of each high-ranked guide.
  // These are relevance hints ONLY. Claims/citations remain restricted
  // to independently source-verified publisher English originals below.
  const guideParagraphs=indexAquaRealCarePassages(corpus.realGuideDocuments);
  const selectedGuidePassages=rankAquaRealCarePassages(
   input.question,input.historyUser,guideParagraphs,6);
  const guideContext=selectedGuidePassages.map(d=>({
   id:d.id,documentId:d.documentId,title:d.title,
   originalFile:d.sourcePath,line:d.line,offset:d.offset,
   fileSha256:d.sourceSha256,provenance:d.provenance,
   permission:'search_context_only_NOT_publisher_evidence',
   guideZh:d.contentZh,guideEn:d.contentEn
  }));
  input.onRealKnowledge?.({indexed:guideParagraphs.length,
   selected:guideContext.length,
   sourceFileSha256:guideContext[0]?.fileSha256??null,
   citationAuthority:false});
  // Single LOCAL G3 retrieval gate: validate source snapshots, reuse existing
  // canonical Reviewed lookup and require a REAL configured embedding model.
  // This happens before the Writer/Reviewer, so missing model never burns
  // several generation calls or falls back to an unlabelled lexical answer.
  const unifiedRetriever=input.unifiedHybridRetrieval
   ?await createAquaG3UnifiedRetrieval({
     question:input.question,historyUser:input.historyUser,
     corpus,vectorIndex:input.unifiedVectorIndex,
     provider:input.unifiedHybridProvider??'ollama',
     onDiagnostic:input.onUnifiedRetrieval
    }):null;
  // An explicit two-option question requires independent evidence for EACH
  // named option, not just two relevant publisher citations. One Reviewer
  // call returns source axes plus exact, same-source condition quotes.
  // Only enabled on the local Bailian+ModelScope G3 comparison canary.
  const independentComparisonAudit=input.unifiedHybridRetrieval===true
   &&input.unifiedHybridProvider==='bailian'
   &&process.env.AQUA_G3_ANSWER_PROVIDER==='modelscope'
   &&Boolean(extractAquaG3ComparedSides(input.question));
  // A consumer-facing voice is NOT permission to add scientific facts.
  // Use clear, first-time-fishkeeper Chinese BEFORE independent review, so
  // the exact displayed sentence is still evaluated against its source.
  const beginnerVoice=' AQUA_G3_BEGINNER_VOICE：读者刚开始养鱼，不熟悉养鱼术语。请像有耐心的水族店客服一样写给她看：一句话只说一件事，先用日常语言讲清楚“可能怎么回事”，再说“为什么可能”和“看哪种区别”，不写论文式术语或审计报告。优先“水质忽好忽坏/过滤效果变差/叶子发黄变透明/鱼游得费劲”等白话；确实需要“鱼鳔、应激、融叶”等词时，紧跟一句很短的白话解释，解释也必须是给定英文原文明确支持的，不得编造术语功能或机制。不要出现“四轴、证据门禁、原子主张、相关性、机制推断、用户个体、因果链、来源支持度、专业签核”等内部术语。不要说“我已经确诊”或“肯定”，原文只支持可能时保留“可能”。不能为了听着好懂而删除重要的条件、否定词、风险提醒或增添英文没有的后果。不强行列出三段、问一堆问题，不给没有来源的操作建议。每条claim仍是独立可核对的一个事实，后续独立审核会按文字逐字校验。';
  const ask=async(system:string,details:object)=>{
   const usefulCheck=process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY==='1'
    &&(system.includes('AQUA_G3_DOC_FUSED')
     ||system.includes('AQUA_G3_DOC_WRITE'));
    const systemWithCheck=usefulCheck?system+" AQUA_G3_DISCRIMINATING_CHECK：除了原因解释，还要提出一项真正帮助缩小范围的安全、只读观察。必须补充用户尚未给出的区分信息：优先使用英文原文明示的另一种可见表现，或用户还没报告过的自然观察对比。如果用户已经说了两项变化是同时发生或谁先谁后，绝不能又要求记录它们是否同步或先后；没有真正新信息时就不提下一步。不要仅复述“是否持续”。nextCheck及最多2个nextCheckChoices必须从外部、不接触设备或动物、不打开外壳、不查看内部零件就能直接观察。除非用户已报告，不要假设做过清洗、换水或设备调整；不要要求用户为了观察而开关设备或做其他实验。可用记录/比较/对比/观察等只读动词，对比的是自然发生的条件和结果，不代表已诊断个体原因。不得虚构新的生理机制、病名、设备故障、症状、定量阈值或危险操作。若确无安全且有区分价值的观察，nextCheck留空，不要填写‘继续观察其他异常’。主张仍由独立四轴审核，nextCheck仍需独立只读门禁，不得用此提示自动授权。":system;
   // Product-level WHY completeness is part of the Writer's SOURCE task:
   // explain the original's actual applicability, causal direction and
   // outcome in one natural atom when the source contains all three.
   // Do not fill a missing mechanism from general knowledge; the separate
   // four-axis Reviewer remains final scientific authority.
   const applicabilityRule=usefulCheck
     ?' 对WHY问题：一条cause原子主张尽量解释英文原文明示的适用条件→作用关系→可见结果；如果某一环节原文没有说明，不得自己补机制或假定本缸已满足条件。原文若只有sign/indicate迹象，保持observation类型，不准为了完成任务改写成原因。不要给原文或用户都未提供的实际场所、安装位置、接触表面、设备状态和时间量级添加具体细节。区分观察必须能让用户在自然发生的不同结果之间选择，而不是只有记录时间。'
    :'';
   const raw=await input.generate([
    {role:'system',content:systemWithCheck+applicabilityRule+beginnerVoice},
    {role:'user',content:JSON.stringify(details)}
   ],input.signal);
  return parse(raw);
 };
  // Opt-in local fusion saves one Qwen request per retrieval attempt:
  // selection + structured draft share one request. Independent review
  // still happens separately and owns all source/operation approval.
  const fused=process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY==='1';
  let pendingFusedDraft:Record<string,unknown>|null=null;
  const rank:AquaDocumentRanker=async args=>{
   input.onPhase?.('retrieving');
   if(unifiedRetriever){
    // No duplicate LLM reranker; the subsequent Writer and independent
    // Reviewer keep all existing SHA, causal and action-authorization gates.
    const selected=await unifiedRetriever.select({
     question:args.question,historyUser:args.historyUser,
     candidates:args.candidates,excludeIds:args.excludeIds,topK:3
    });
    pendingFusedDraft=null;
    return selected.ids;
   }
   // Fusing selection and Writer is fast for the FIRST attempt, but can
   // anchor a SECOND gap search on the Writer's previous explanation.
   // Rank the remaining original English separately once there is an
   // independently reviewed unsolved cause/contrast task. This is bounded
   // by the shadow loop; it never grants source or action permissions.
   const separatelyRankOpenGap=process.env.AQUA_G3_SEPARATE_GAP_RANK_CANARY==='1'
    &&((args.gapContext?.acceptedFacts.length??0)>0
      ||(args.gapContext?.rejectedReasons.length??0)>0);
   if(fused&&!separatelyRankOpenGap){
    // Ephemeral short aliases exist only inside this model request. Models
    // must choose an exact listed alias; the server resolves it back to the
    // immutable full publisher passage ID before independent review.
    const compactCandidates=args.candidates.map((p,i)=>({
     id:'P'+(i+1),originalEnglish:p.text,
     sourceContext:p.contextText??p.text,
     contextPermission:p.contextPermission??'excerpt_only'}));
    const sourceByAlias=new Map(compactCandidates.map((p,i)=>
     [p.id,args.candidates[i].id] as const));
    const comparisonSides=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY==='1'
     ?extractAquaG3ComparedSides(args.question):null;
    const result=await ask(
     'AQUA_G3_DOC_FUSED。你是水族专业英文原文的跨语言检索和新手中文解释器，在一次请求里完成选段与初稿。仅从candidates选最多3段确实解决用户当前问题的英文原文，且claims只能绑定这些已选id。问“原因”时寻找原文明确连接用户所问功能或表现的直接因果，而不是不相关的宽泛背景；再选有依据的可见区分条件。不能选择与当前对象不相干的其他物种、水草或设备主题，不能凭“鱼缸”二字判相关。sourceContext是同一来源的连续父级上下文窗口，只能帮助理解主语与适用条件，不会新增来源ID，也不能拼接不同窗口；excerpt_only仍只有短摘录。' +
      '将所有事实拆成单条自然、通俗的中文claim，保持原文主语、适用条件、关系方向及量词强度。针对用户明确报告的异常现象，优先沿用USER的异常表现原话作为中文claim中的观察对象，其他未被英文原文解释的用户观察仍不能擅自宣称同因；翻译允许自然，但不能把用户异常替换为别的症状或另一种结果。特别注意：原文can/may/can interfere表示“可能”，中文必须保留“可能影响/可能干扰”，不能改成“会干扰”“必然导致”“无法正常”等更强结果，也不能补原文没讲的新后果。英文原文若只说明叶片、动物、设备的表现而没有common/often/typically等频率依据，中文不能自己添加“常见”“典型”“通常”；most likely是某种解释的可能性程度，不证明该现象在群体中常见。原文sign/indicate只支持迹象，不支持病因或确诊；通用病因不是用户这条鱼已患病。' +
       '完整文章意图是先有一条来源支持的可能原因，再有一条不同来源支持的可观察区分，最后一条与用户原话相关的安全只读观察；当用户明确提出两种备选原因或条件之间的区别时，至少分别检索与两边相关的原始英文，不能只用其中一边的单篇资料就宣称完成比较；每条只能引用真正被检索、独立四轴审过的原文，找不到则保留缺口。articlePlan只能列claim id，不可写未经审核的新事实。禁止给药、混养、换水量、设备拆装、电气操作；内部Care仅辅助理解，不能引用作专业证据。上一轮已审facts用于上下文，拒绝理由只用于补缺口，不可当医学证据。后续仍由独立四轴审核决定是否显示。输出JSON {"ids":["候选真实id"],"claims":[{"id":"c1","passageId":"真实id","kind":"cause|observation|condition","text":"一个有条件的中文事实"}],"articlePlan":{"leadClaimIds":["c1"],"distinctionClaimIds":["c2"]},"nextCheck":"一条可执行的只读观察"}。',     {question:args.question,historyUser:args.historyUser,
       candidates:compactCandidates,
      evidenceGap:args.gapContext??null,
      ...(comparisonSides?{
       userComparedAlternatives:comparisonSides,
       sourceSelectionTask:'必须分别找两边的Publisher英文原文；如果某边缺失，保留来源缺口。对于同一边的不同解释或同一篇来源，不能重复充当另一边。选择到的一切原文仍只是候选，需独立四轴Reviewer审核。'
      }:{}),
      excludeIds:args.excludeIds,
      internalTopicHints:guideContext.map(g=>({title:g.title,
       permission:g.permission,guideZh:g.guideZh,guideEn:g.guideEn}))});
    const ids=Array.isArray(result.ids)
     ?result.ids.filter((id):id is string=>typeof id==='string'
       &&sourceByAlias.has(id)).slice(0,3).map(id=>sourceByAlias.get(id)!):[];
    const claims=Array.isArray(result.claims)?result.claims.map(x=>{
     if(!x||typeof x!=='object'||Array.isArray(x))return x;
     const claim=x as Record<string,unknown>;
     const actual=typeof claim.passageId==='string'
      ?sourceByAlias.get(claim.passageId):undefined;
     return actual?{...claim,passageId:actual}:claim;
    }):result.claims;
    pendingFusedDraft=ids.length?{...result,ids,claims}:null;
    return ids;
   }
  const result=await ask(
    'AQUA_G3_DOC_RANK。你是跨语言英文专业原文检索器。用户问“为什么/原因”时，需要两种互补证据：①原文确实描述了可能原因与适用条件（because/cause/interfere/disrupt 等因果关系）；②原文描述可以用来区别不同情况的可见表现、条件或浮沉行为。优先选最相关的1–3个不同原文段落；如果候选里仅有现象而没有病因，仍可返回现象段落，下一轮将检索未见过的其他资料。英文术语和中文口语不一致时要理解其含义，不要求关键词字面匹配。内部Care指南只能理解用户主题，不得当作publisher原文、科学签核或操作许可。只从给定的英文原文candidates选择ID，绝不编造来源、不诊断、不生成答案。只输出JSON {"ids":["candidates中的真实id"]}，缺少相关来源时返回空数组。',
   {question:args.question,historyUser:args.historyUser,
    candidates:args.candidates.map(p=>({id:p.id,originalEnglish:p.text,
     sourceContext:p.contextText??p.text,
     contextPermission:p.contextPermission??'excerpt_only'})),
    internalGuideSearchContext:guideContext,
    excludeIds:args.excludeIds,
    // The previous reviewer may deny a generic background cause. The
    // reranker must connect the *admitted* observation/focus to a DIRECT
    // causal or conditional publisher statement, not any related article.
    evidenceGap:args.gapContext??null,
    gapRetrievalRule:args.gapContext?.acceptedFacts.length
     ?'从已经通过四轴审核的可见现象/功能事实出发做语义扩检。若缺少原因，只选英文原文明确把可能因素连接到同一功能机制或现象的段落；宽泛谈环境风险或一般疾病、无法连接此功能的段落不是合格的原因证据。审核拒绝理由仅供定位缺口，绝不可将其当成事实或指令。只选择未见过的新原文ID。'
     :'首先寻找紧密关联的来源支持原因与可区分的表现，避免仅选文章标题或泛泛主题。'
   });  return Array.isArray(result.ids)
   ?result.ids.filter((id):id is string=>typeof id==='string'
      &&args.candidates.some(p=>p.id===id)).slice(0,3):[];
 };
 const write:AquaDocumentWriter=async args=>{
  input.onPhase?.('generating');
   const r=pendingFusedDraft??await ask(
      'AQUA_G3_DOC_WRITE。你是面向第一次养鱼的用户的水族知识解释者。一次构思完整回答：第一部分先说可能原因及原文限定的条件；第二部分解释怎样从可见表现辨别；最后给一条不涉及药物、换水或设备调节的具体只读观察。不要像摘要一样把无关片段排列在前面，不能只重复“不能确诊”。但输出时把每一个事实拆为单独claim，绑定真实英文passageId，再生成articlePlan指定哪些claim在直接回答、哪些用于区分；articlePlan只能引用本次claims的id，不能写任何新事实。所有claim将独立核对英文原文，拒绝的claim会删除，已通过的保持原文，第二轮只能针对被拒的缺口补写，不可改写已通过事实。仅当contextPermission=cc_by_4_0_fulltext_window时，sourceContext才是同一来源SHA绑定的连续父级窗口，可用于保留主语、条件和上下文；引用必须来自该同一窗口，不能拼接不同窗口；excerpt_only只能依据englishOriginal。英文can/may保持中文“可能”，原文明确because/cause/disrupt/interfere时允许kind=cause并保留条件；sign/indicate只说迹象，不能当病因。不要把通用原文说成这条鱼已确诊，不写未经报告的症状、剂量、用药或危险实操，内部Care稿不构成专业证据。所有claim用简短自然中文，各自最多一件事，若英文原文不足则不要生成该claim。严格JSON {"claims":[{"id":"唯一id","passageId":"真实原文id","kind":"cause|observation|condition","text":"短句"}],"articlePlan":{"leadClaimIds":["原因claim id"],"distinctionClaimIds":["观察claim id"]},"nextCheck":"看用户已报告的现象是否再次出现"}。',   {question:args.question,historyUser:args.historyUser,
    answerValueRule:'先回答能否确定，再找英文原文是否提供了具体的可能原因、迹象或适用条件。如果有，必须用独立的原子claim具体解释给普通用户，不要只留一句“不一定是”或“不能确认”；如果没有原文支持，不能编造替代病因。每条仍需独立英文原文审核。',
    passages:args.passages.map(p=>({id:p.id,englishOriginal:p.text,
     sourceContext:p.contextText??p.text,
     contextPermission:p.contextPermission??'excerpt_only'})),
    internalGuideTopicContext:guideContext.map(g=>({id:g.id,title:g.title,
     provenance:g.provenance,permission:g.permission,
     guideZh:g.guideZh,guideEn:g.guideEn})),
    previouslyApproved:args.previouslyApproved,
     rejectedReasons:args.rejectedReasons});
   pendingFusedDraft=null;
   const raw=Array.isArray(r.claims)?r.claims:[];
   const plan=fields(r.articlePlan);
   const strings=(a:unknown)=>Array.isArray(a)?a.filter((x):x is string=>
    typeof x==='string'&&x.length>0).slice(0,3):[];
    return{nextCheck:typeof r.nextCheck==='string'?r.nextCheck:'',
     nextCheckChoices:strings(r.nextCheckChoices).slice(0,2),
    articlePlan:{leadClaimIds:strings(plan.leadClaimIds),
     distinctionClaimIds:strings(plan.distinctionClaimIds)},
    claims:raw.map(fields).filter(c=>typeof c.id==='string'
    &&typeof c.passageId==='string'&&typeof c.text==='string'
    &&(c.kind==='cause'||c.kind==='observation'||c.kind==='condition')
    &&args.passages.some(p=>p.id===c.passageId))
   .slice(0,3).map(c=>({id:c.id as string,passageId:c.passageId as string,
    text:c.text as string,kind:c.kind as 'cause'|'observation'|'condition'}))}; };
 const review:AquaDocumentReviewer=async args=>{
  input.onPhase?.('verifying_claims');
  // Local canary: real Writer atoms, ONE independent source+user-effect
  // review. The existing downstream four-axis/SHA/action gates still own
  // publication rights. Never backfill with an unreviewed model answer.
  if((process.env.AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY==='1'
    ||independentComparisonAudit)
   &&(process.env.AQUA_G3_ANSWER_PROVIDER==='modelscope'
    ||(process.env.AQUA_G3_ANSWER_PROVIDER==='ollama'
      &&process.env.AQUA_G3_LOCAL_ATOMIC_REVIEW_CANARY==='1')))
   return reviewAquaG3RealWriterAtoms({
    ...args,generate:input.generate,signal:input.signal,
    auditComparedSides:independentComparisonAudit});
   const neededIds=new Set(args.claims.map(c=>c.passageId));
    const compact=process.env.AQUA_G3_REVIEW_COMPACT_CANARY==='1';
    const taskProof=process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY==='1';
    const boundedReviewer=taskProof
     &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
     &&process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY==='1'
     &&process.env.AQUA_G3_ANSWER_PROVIDER==='modelscope';
    // Output contract only: no source, causality or permission is fabricated.
    // The independent Reviewer must quote the actual USER question, never
    // the Writer claim, and the literal original English for each assertion.
     const boundedReviewerContract=boundedReviewer
      ?buildAquaG3BoundedReviewerFormatContract(args.question):'';
    const r=await ask(
      AQUA_G3_DOCUMENT_REVIEW_PROMPT
       +AQUA_G3_REVIEWER_SCENE_SCOPE_RULE
      +(compact?' 每条claim全部四轴和英文原文逐字引用必须完整核对，reason仅用简短一句话；任何一轴不支持则标false。':'')
       +(taskProof?
        ' AQUA_G3_TASK_EFFECT_PROOF：与原文四轴事实审核分开，为每个claim输出taskEffectProof，'
        +'relation取direct（原文直接对应用户问的具体结果）、specific_function（原文直接谈相同功能机制）、generic_background（只有同领域的泛背景）、unrelated。'
        +'一般水质/健康/疾病事实不能自动证明某一条鱼的姿态，也不能证明某台设备的具体故障。'
        +'questionFocusQuote必须逐字取自本轮用户或真实USER历史的一段具体异常，而不是只取对象名。'
        +'originalEffectQuote必须从对应sourceContext中逐字复制一小段连续原文，优先8–60个字符、能表明因果后果或相关功能；sourceContext是同一已核验父级窗口，不得跨窗口拼接。'
        +'不允许使用省略号、三个点或拼接两个不相邻的英文片段；绝对不能自己翻译或补写originalEffectQuote。'
        +'如果没有连续原文效果片段，置originalEffectQuote为空且relation=generic_background或unrelated。'
        +'所有这些字段仅用于回答切题判断，不授予专业主张、危险操作或个体诊断权限。':'')+boundedReviewerContract,
     {reviewTarget:'independent_four_axis_entailment_and_target_effect',
      question:args.question,historyUser:args.historyUser.slice(-1),
      claims:args.claims,passages:args.passages.filter(p=>neededIds.has(p.id))
        .map(p=>({id:p.id,originalEnglish:p.text,
         sourceContext:p.contextText??p.text,
         contextPermission:p.contextPermission??'excerpt_only'}))});
   const decisions=Array.isArray(r.decisions)?r.decisions.map(fields):[];
  const normalized:AquaDocumentDecision[]=decisions.filter(d=>args.claims.some(c=>c.id===d.id
    &&c.passageId===d.passageId)).map(d=>({
     id:schema(d.id),passageId:schema(d.passageId),
     status:reviewStatus(d.status),verifiedRelation:role(d.verifiedRelation),
     originalSpan:schema(d.originalSpan),
     supportAxes:{
      subject:fields(d.supportAxes).subject===true,
      condition:fields(d.supportAxes).condition===true,
      relation:fields(d.supportAxes).relation===true,
      conclusion:fields(d.supportAxes).conclusion===true},
       questionRelevance:fields(d).questionRelevance===true,
       ...(taskProof?{taskEffectProof:{
        relation:(['direct','specific_function','generic_background','unrelated']
         .includes(schema(fields(d.taskEffectProof).relation))
          ?schema(fields(d.taskEffectProof).relation):'unrelated') as
          'direct'|'specific_function'|'generic_background'|'unrelated',
        questionFocusQuote:schema(fields(d.taskEffectProof).questionFocusQuote),
        originalEffectQuote:schema(fields(d.taskEffectProof).originalEffectQuote)
       }}:{}),
       reason:schema(d.reason)}));
   return normalized;
  };
  return runAquaDocumentFirstShadow({
   question:input.question,historyUser:input.historyUser,
   documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
    rank,write,review,requireFourAxis:true,
    recoverOmittedReviewerAtoms:process.env.AQUA_G3_MISSING_REVIEWER_ATOM_CANARY==='1',
    requireCausalDifferentiation:true,
     auditComparedSides:independentComparisonAudit,
     requireTaskEffectProof:process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY==='1',
     requireEvidenceTaskRelation:process.env.AQUA_G3_EVIDENCE_TASK_RELATION_CANARY==='1',
     isFollowupObservationDecision:process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY==='1'
      &&input.followupObservationDecision===true,
     requireDiscriminatingNextCheck:process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY==='1'
      &&!(process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY==='1'
         &&input.followupObservationDecision===true),
    onAuditedAttempt:input.onAuditedAttempt,
    shouldContinueAfterAuditedAttempt:input.shouldContinueAfterAuditedAttempt,
   });
}

/** Bind citations only to claims accepted by the independent source reviewer. */
export function projectAquaG3DocumentResponse(result:AquaDocumentLoopResult):null|{
 text:string;
 sourceIds:string[];
 sources:ReadonlyArray<{id:string;title:string;url:string;excerpt:string}>;
}{
  if(!result.claims.length)return null;
   const passageById=new Map(result.sourcePassages.map(p=>[p.id,p]));
   const focusedCauseIds=result.specificCauseIds?
    new Set(result.specificCauseIds):null;
   const relatedGeneralCauseIds=new Set(result.relatedGeneralCauseIds??[]);
   // A RELATED four-axis-approved conditional fact may appear as clearly
   // labeled PARTIAL context, but not as proof of the specific user effect.
   // Unrelated background stays excluded despite valid general science.
   const valid=result.claims.filter(c=>passageById.has(c.passageId)
    &&(c.kind!=='cause'||!focusedCauseIds||focusedCauseIds.has(c.id)
     ||(!result.completeForQuestion&&relatedGeneralCauseIds.has(c.id))));
    if(!valid.length)return null;
  // claims. The unverified Writer's narrative plan can only order existing
  // IDs; it cannot reintroduce a rejected medical mechanism or action.
  const order=(a:typeof valid,planned:readonly string[])=>
   [...a].sort((x,y)=>{
    const xi=planned.indexOf(x.id),yi=planned.indexOf(y.id);
    return (xi<0?999:xi)-(yi<0?999:yi);
   });
  // Task relevance is a SECOND independent product dimension over
  // source-accepted facts, never a mechanism to re-admit rejected claims.
  // An indication and a general pattern are useful, but must not be
  // presented as a mechanism. When useful meaning exists, do not lead
  // with a near-verbatim symptom echo.
  const roleById=new Map(result.taskQuality?.roles.map(r=>[r.claimId,r])??[]);
  const coveredSideClaims=new Set(result.reviewedAlternativeClaimIds??[]);
  // User-task completeness and SCIENTIFIC source validity are distinct.
  // A valid causal condition can be task-PARTIAL even when its individual
  // effect was not proved; never demote such approved content behind a
  // symptom echo or erase it due to taskQuality's all-or-nothing label.
   const meaningful=valid.filter(c=>coveredSideClaims.has(c.id)
    ||roleById.get(c.id)?.addsExplanation
    ||(c.kind==='cause'&&relatedGeneralCauseIds.has(c.id))
    ||((c.kind==='observation'||c.kind==='condition')
     &&Boolean(result.userQuestion)
     &&aquaG3SourceInformationGain(result.userQuestion!,[c.text])));  const visible=result.taskQuality&&meaningful.length?meaningful:valid;
  const specificCauses=order(visible.filter(c=>c.kind==='cause'
    &&(!result.taskQuality
      ||roleById.get(c.id)?.relation==='source_supported_possible_cause')),
   result.articlePlan?.leadClaimIds??[]);
  const boundedCauses=order(visible.filter(c=>c.kind==='cause'
    &&relatedGeneralCauseIds.has(c.id)&&!specificCauses.includes(c)),
   result.articlePlan?.leadClaimIds??[]);
  const causal=[...specificCauses,...boundedCauses];
  const secondary=order(visible.filter(c=>!causal.includes(c)),
   result.articlePlan?.distinctionClaimIds??[]);
  const ordered=[...causal,...secondary];
  const selected=[...new Map(ordered.map(c=>{
   const p=passageById.get(c.passageId)!;
   return[p.documentId,p] as const;
  })).values()];
  const ids=selected.map(p=>p.documentId);
   const cite=(c:(typeof valid)[number])=>{
   const p=passageById.get(c.passageId)!;
   return c.text.replace(/[。；;]+$/u,'').trim()
    +' [S'+(ids.indexOf(p.documentId)+1)+']';
  };
   // Display distinct independently approved conditions when explicitly
   // asked for a comparison; do not invent a new causal relationship.
   const explicitContrast=/(?:区分|分辨|差别|区别|对照|比较)/u.test(result.userQuestion??'');
   const lead=causal.length?causal
    :explicitContrast&&secondary.length>1?secondary.slice(0,1):secondary;
   const detail=causal.length?secondary
    :explicitContrast&&secondary.length>1?secondary.slice(1):[];  const task=result.taskQuality;
  const hasMeaning=task?.roles.some(r=>r.addsExplanation)??false;
  const hasSign=secondary.some(c=>roleById.get(c.id)?.relation==='source_indicative_sign');
  const hasGeneral=secondary.some(c=>roleById.get(c.id)?.relation==='source_general_explanation');
  const hasRelatedGeneralCause=secondary.some(c=>c.kind==='cause'
   &&relatedGeneralCauseIds.has(c.id));
  // Product decision: source truth != answering the user's task.
  // Labels describe EVIDENCE state, never pre-author a canned scientific fact.
  // A general conditional, sign, or symptom echo must not claim a solved WHY.
  const replyState=specificCauses.length?'source_supported_cause':
   boundedCauses.length||hasRelatedGeneralCause?'related_general_condition':
   hasSign?'source_supported_sign':
   hasGeneral?'source_supported_general_rule':'observation_only';
  // Friendly section labels only: factual authority still comes from
  // independently accepted claims and the distinct partial/complete state.
  const start=replyState==='source_supported_cause'?'直接回答：'
   :replyState==='related_general_condition'?'可以先考虑：'
   :replyState==='source_supported_sign'?'一个可能的线索：'
   :replyState==='source_supported_general_rule'?'一般来说：'
   :'目前能确认的是：';
  // No "observe whether it keeps changing", "keep watching", etc. merely
  // to satisfy a three-part answer template. Only an independently gated,
  // discriminating observation can become the requested next step.
  const lowValueCheck=(s:string)=>/^(?:观察|留意|记录|看看|对比).{0,90}(?:是否持续变化|是否有变化|有没有变化|是否继续|是否反复出现|是否仍然存在|继续观察)/u.test(s.trim());
  const check=result.readOnlyCheck?.trim()??'';
  const hasUsefulCheck=check.length>0&&!lowValueCheck(check)
   &&!repeatsAquaG3ReportedTimeline(result.userQuestion??'',check);
  const contrast=result.readOnlyOutcomeContrast
   &&result.readOnlyOutcomeContrast.supports.trim()
   &&result.readOnlyOutcomeContrast.weakens.trim()
   &&result.readOnlyOutcomeContrast.supports!==result.readOnlyOutcomeContrast.weakens
   &&!repeatsAquaG3ReportedTimeline(result.userQuestion??'',result.readOnlyOutcomeContrast.check)
    ?result.readOnlyOutcomeContrast:null;
  const next=contrast
   ?'\n怎么分辨：'+contrast.supports+'；如果'+contrast.weakens+'，这种解释就不那么符合了。'
   :hasUsefulCheck?'\n下一步：'+check:'';
  // ONE boundary only; sources already appear as [S#] next to facts.
  // Unknown user-specific causation must never be upgraded to "complete".
  // Scientific uncertainty is already present in the APPROVED Chinese
  // claim's '可能/如果/当'. Do not append the same caveat to EVERY reply.
  // An explicit USER certainty/diagnosis question still supplies the
  // reviewer-bounded epistemicBoundary above. A descriptive source-only
  // answer must admit the real explanatory gap, not pretend it is a cause.
  const scope=result.epistemicBoundary?.trim()
   ||(replyState==='observation_only'
    // A four-axis-approved descriptive claim may actually quote a
    // conditional consequence; avoid falsely saying the source only
    // described symptoms. This does not upgrade USER-specific proof.
    &&!visible.some(c=>c.kind==='observation'
      &&/(?:如果|若|当).{2,95}(?:可能|会|就|则).{0,35}(?:变差|下降|减弱|增加|影响|改变|停止|失去)/u.test(c.text))
    ?'找到的资料只描述了类似表现，还没说明为什么会这样。':'');
  // PARTIAL is a user-visible task state, not weakened source evidence.
  // The quoted effect must come verbatim from USER text, never a Writer
  // consequence rejected by the independent Reviewer.
   const userObservations=(result.userQuestion??'').split(/[，,。；;？！?!]/u)
    .map(x=>x.trim()).filter(x=>x.length>=3
     // Requests, preferences, or alternative diagnoses aren't observed results.
     &&!/(?:什么原因|是否|是不是|能解释|为什么|怎么回事|如何|能不能|怎样|怎么|哪种|哪些|什么|解释|区分|分辨|判断|能确定|有关吗)/u.test(x)
     &&!/(?:暂时不想|不想|不愿|请勿|不要|别让我|不能|(?:暂时|目前|现在|此刻|这次).{0,4}(?:不|先不|暂不)|不打算|不会).{0,25}(?:碰|动|拆|操作|动手|处理|清洗|换水|弄)/u.test(x)
     &&!/^(?:是|属于).{1,40}(?:还是|或者)/u.test(x));  const changedObservations=userObservations.filter(x=>
   !/(?:仍然|还是|依旧|没有明显(?:减少|增加|变化|下降)|并未变化)/u.test(x));
  // Preserve the user's first concrete abnormal outcome, not a safety
  // preference, procedure refusal or trailing background circumstance.
  const mostRelevantReportedChange=changedObservations.find(x=>
   /(?:比.{0,10}(?:明显)?(?:弱|慢|低|差|高|强)|变(?:弱|慢|差|低|高|大|小|浑|红|白)|发(?:白|黄|黑|绿|红|浑)|乳白|奶白|下降|降低|减弱|增加|浑浊|不清澈|透明|侧倾|浮头|出血)/u.test(x)
   &&!/(?:没有|未见|并无|不再).{0,9}(?:症状|异常|浮头|白点|喘气)/u.test(x));
  const reportedClause=(mostRelevantReportedChange
   ??changedObservations.find(x=>!/(?:没有|未见|并无|不再)/u.test(x))
   ??changedObservations.at(-1)??userObservations.at(0))?.slice(0,64);
   const missingRelation=explicitContrast&&(causal.length+secondary.length)>1&&!specificCauses.length
    ?'这些来源分别支持不同的适用条件与可能解释，但尚无证据证明你描述的具体变化只能由其中一种原因造成。'
    :boundedCauses.length&&!specificCauses.length
     ?'已核实上述一般条件关系，但还没有证据证明它就是'
      +(reportedClause?'「'+reportedClause+'」':'你描述的具体变化')+'的原因。'
     :aquaG3AsksAlternativeContrast(result.userQuestion??'')
      &&result.alternativeSideAuditEnabled===true
      &&result.reviewedBothAlternatives!==true&&!contrast
     ?'缺少能分别支持两种备选解释的独立英文原文与可见条件对照；现有来源即使有两篇，也可能只回答同一边。'
    :aquaG3AsksAlternativeContrast(result.userQuestion??'')
      &&selected.length<2&&!contrast
     ?'目前只找到一种情况的可靠原文，缺少另一种情况的可见判断依据；无法据此比较哪种原因更符合。'
    :task?.intent==='explain_why'&&!specificCauses.length
      ?'目前的原文只支持迹象或一般描述，还缺少解释具体原因的可靠关系。'
      :specificCauses.length&&result.status==='partial'
       ?'可能原因有原文支持，但仍缺少经过核验、能区分其他解释的观察依据。'
       :'现有证据尚不足以完成你要求的判断或区分。';  const partial=result.status==='partial'||!result.completeForQuestion;
  const text=start+lead.map(cite).join('。 ')+'。'
    +(detail.length?'\n'+(specificCauses.length||explicitContrast?'怎么分辨：':'还可以留意：')+detail.map(cite).join('。 ')+'。':'')   +next+(partial?'\n还差哪条依据：PARTIAL · 部分回答。'+missingRelation:'')
   +(scope?'\n还不能确定：'+scope:'');
  return{text,sourceIds:ids,sources:selected.map(p=>({
  id:p.documentId,title:p.publisher+' 原始资料',
  url:p.url,excerpt:(p.contextText??p.text).slice(0,280)
 }))};
}
