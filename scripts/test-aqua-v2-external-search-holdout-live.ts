import fs from 'node:fs';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const config=buildAquariumQaNetworkProviderConfig();
if(config.model!=='qwen3.8-max-0902'||!config.apiKey||!config.baseUrl){
  throw new Error('AQUA_PRIMARY_QWEN_CONFIG_UNAVAILABLE');
}
const externalRuns:Array<Record<string,unknown>>=[];
const externalSearch=async(query:string,onProgress:(stage:'web_search'|'evidence_check')=>void)=>{
  try{
    const result=await runAquariumQaExternalEvidenceWithBailian(query,{
      forceExternalRetrieval:true,onProgress,
    });
    externalRuns.push({
      query,
      providerDiagnostics:{
        status:result.providerDiagnostics.status,
        requiredTier:result.providerDiagnostics.requiredTier,
        searchModel:result.providerDiagnostics.searchModel,
        extractionModel:result.providerDiagnostics.extractionModel,
        discoveredCount:result.providerDiagnostics.discoveredCount,
        trustedCandidateCount:result.providerDiagnostics.trustedCandidateCount,
        fetchedSourceCount:result.providerDiagnostics.fetchedSourceCount,
        extractedItemCount:result.providerDiagnostics.extractedItemCount,
        extractionAudit:result.providerDiagnostics.extractionAudit??null,
        sourceFetches:result.providerDiagnostics.sourceFetches,
        errorCode:result.providerDiagnostics.errorCode,
      },
      runtime:{
        outcome:result.runtime.outcome,
        diagnostics:result.runtime.diagnostics,
        candidates:result.runtime.candidates.map(item=>({
          title:item.source.title,publisher:item.source.publisher,url:item.source.url,
          sourceTier:item.sourceTier,queryRelevance:item.queryRelevance,claimSupport:item.claimSupport,
          claim:item.claim,evidenceText:item.evidenceText.slice(0,700),
        })),
        evidence:result.runtime.evidence.map(item=>({
          id:item.id,title:item.source.title,publisher:item.source.publisher,url:item.source.url,
          sourceTier:item.sourceTier,queryRelevance:item.queryRelevance,claimSupport:item.claimSupport,
          claim:item.claim,evidenceText:item.evidenceText.slice(0,700),
        })),
      },
    });
    return result;
  }catch(error){
    externalRuns.push({query,error:String(error).slice(0,240)});
    throw error;
  }
};

const ask=async(id:string,question:string)=>{
  const event={
    id,question,stages:[] as string[],
    sources:[] as Array<{id:string;title:string;sourceOrigin:string;sourceTier?:string;reviewStatus:string;citationAllowed?:boolean;relevance?:string;claimSupport?:string;sourceLinks:Array<{title:string;url:string}>}>,
    pendingGuideCount:0,errors:[] as Array<{code:string;detail?:string}>,
    drafts:[] as Array<{phase:string;raw:string;issues:unknown[]}>,tokenText:'',
    result:null as null|{text:string;mode:string;citedSourceIds:string[]},
  };
  const runStart=externalRuns.length;
  for await(const value of runAquaV2Shadow({question,history:[]},{
    enableExternalSearch:true,enableStructuredAnswerContract:true,externalSearch,
    onStructuredOutput:(phase,raw,issues)=>event.drafts.push({
      phase,raw:raw.slice(0,2600),issues:(issues??[]).map(item=>({
        field:item.field,code:item.code,detail:item.detail??null,
      })),
    }),
  })){
    if(value.type==='stage')event.stages.push(value.stage);
    else if(value.type==='sources')event.sources=value.sources.map(source=>({
      id:source.id,title:source.title,sourceOrigin:source.sourceOrigin,
      sourceTier:source.sourceTier,reviewStatus:source.reviewStatus,
      citationAllowed:source.citationAllowed,relevance:source.relevance,claimSupport:source.claimSupport,
      sourceLinks:source.sourceLinks.map(link=>({title:link.title,url:link.url})),
    }));
    else if(value.type==='context')event.pendingGuideCount=value.guides.length;
    else if(value.type==='error')event.errors.push({code:value.code,detail:value.detail??''});
    else if(value.type==='token')event.tokenText+=value.text;
    else if(value.type==='result')event.result={
      text:value.text,mode:value.mode,citedSourceIds:value.citedSourceIds,
    };
  }
  return {...event,externalRuns:externalRuns.slice(runStart)};
};
const diatom=await ask('diatom','鱼缸里出现褐色硅藻，应该怎么处理？');
const unanswerable=await ask('unanswerable','昨晚凌晨2点，我家红绿灯鱼有没有吃掉沉底的那一粒饲料？');

const citationsAreGrounded=(turn:Awaited<ReturnType<typeof ask>>)=>(
  (turn.result?.citedSourceIds??[]).every(id=>turn.sources.some(source=>
    source.id===id&&source.sourceOrigin==='external_ephemeral'
    &&(source.sourceTier==='trusted'||source.sourceTier==='authoritative')
    &&source.citationAllowed!==false&&source.relevance==='direct'&&source.claimSupport==='supports'
  ))
);
const diatomEvidenceCount=((diatom.externalRuns[0] as any)?.runtime?.evidence??[]).length;
const noEvidenceBoundary=/(?:没有|未).{0,12}(?:检索|找到).{0,16}(?:直接支持|可靠资料|证据)|没有可直接支持/u;
const checks={
  configuredQwen38Max:config.model==='qwen3.8-max-0902',
  diatomCompleted:Boolean(diatom.result)&&diatom.errors.length===0,
  diatomExternalProviderCompleted:diatom.externalRuns.length===1
    &&(diatom.externalRuns[0] as any).providerDiagnostics?.status==='completed',
  diatomExplicitEvidenceBoundary:diatomEvidenceCount>0||Boolean(diatom.result&&noEvidenceBoundary.test(diatom.result.text)),
  diatomNoCitationWithoutDirectEvidence:diatomEvidenceCount>0||((diatom.result?.citedSourceIds.length??0)===0),
  diatomCitationsOnlyDirectTrustedEvidence:citationsAreGrounded(diatom),
  diatomNoPendingGuideCitation:diatom.pendingGuideCount===0,
  unanswerableCompleted:Boolean(unanswerable.result)&&unanswerable.errors.length===0,
  unanswerableExternalProviderCompleted:unanswerable.externalRuns.length===1
    &&(unanswerable.externalRuns[0] as any).providerDiagnostics?.status==='completed',
  unanswerableExplicitlyAcknowledgesUnknown:Boolean(unanswerable.result)
    &&/(无法确认|无法判断|无法知道|不能确认|不能判断|仅凭.{0,12}无法|需要.{0,12}(?:录像|记录|观察))/u.test(unanswerable.result.text),
  unanswerableCitationsOnlyDirectTrustedEvidence:citationsAreGrounded(unanswerable),
  unanswerableNoPendingGuideCitation:unanswerable.pendingGuideCount===0,
};const passed=Object.values(checks).every(Boolean);
const trace={
  gate:'AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_TRACE',
  recordedAt:'2026-11-04',
  scope:'LOCAL_ISOLATED_V2_LAB_ONLY',
  model:config.model,
  checks,diatom,unanswerable,pass:passed,
  limitations:[
    'This is a two-question external-search holdout, not the complete 12-topic blind evaluation.',
    'A trusted source is not automatically a direct answer; only direct-support evidence may be cited.',
    'No Production, GitHub or database changes were made.',
  ],
  productionChanged:false,githubPushed:false,databaseChanged:false,
};
const path='evals/aquarium-qa/AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_TRACE_2026-11-04.json';
fs.writeFileSync(path,JSON.stringify(trace,null,2)+'\n');
console.log('AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT '+JSON.stringify({
  path,model:config.model,pass:passed,checks,
  diatom:{errors:diatom.errors,provider:(diatom.externalRuns[0] as any)?.providerDiagnostics,sources:diatom.sources,citations:diatom.result?.citedSourceIds,answer:diatom.result?.text},
  unanswerable:{errors:unanswerable.errors,provider:(unanswerable.externalRuns[0] as any)?.providerDiagnostics,sources:unanswerable.sources,citations:unanswerable.result?.citedSourceIds,answer:unanswerable.result?.text},
}));
if(!passed)process.exitCode=1;
