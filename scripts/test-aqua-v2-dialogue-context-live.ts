import fs from 'node:fs';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {buildAquaV2ContextualRetrievalQuery} from '../apps/api/src/aquarium-qa-v2-dialogue-query';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const config=buildAquariumQaNetworkProviderConfig();
if(config.model!=='qwen3.8-max-0902'||!config.apiKey||!config.baseUrl){
  throw new Error('AQUA_PRIMARY_QWEN_CONFIG_UNAVAILABLE');
}
const history:Array<{role:'user'|'assistant';content:string}>=[];
const target=canonicalAquariumRetrievalIndex.find(unit=>unit.id==='species:sp_0431:socialBehavior');
const expectedSourceIds=target?.metadata.evidenceSourceIds??[];

const ask=async(id:string,question:string)=>{
  const historyBefore=history.map(item=>({...item}));
  const retrievalQuery=buildAquaV2ContextualRetrievalQuery(question,historyBefore);
  const event={id,question,retrievalQuery,historyBefore:historyBefore.map(item=>({
    role:item.role,content:item.content.slice(0,240),
  })),stages:[] as string[],sources:[] as Array<{
    id:string;title:string;sourceIds:string[];sourceOrigin:string;reviewStatus:string;
  }>,pendingGuideCount:0,errors:[] as string[],tokenText:'',result:null as null|{
    text:string;mode:string;citedSourceIds:string[];
  }};
  for await(const value of runAquaV2Shadow({question,history:historyBefore},{
    enableStructuredAnswerContract:true,
    enableExternalSearch:false,
  })){
    if(value.type==='stage')event.stages.push(value.stage);
    else if(value.type==='sources')event.sources=value.sources.map(source=>({
      id:source.id,title:source.title,sourceIds:source.sourceIds,
      sourceOrigin:source.sourceOrigin,reviewStatus:source.reviewStatus,
    }));
    else if(value.type==='context')event.pendingGuideCount=value.guides.length;
    else if(value.type==='token')event.tokenText+=value.text;
    else if(value.type==='error')event.errors.push(value.code);
    else if(value.type==='result')event.result={
      text:value.text,mode:value.mode,citedSourceIds:value.citedSourceIds,
    };
  }
  if(event.result){
    history.push({role:'user',content:question});
    history.push({role:'assistant',content:event.result.text.slice(0,1200)});
  }
  return event;
};

const turn1=await ask('turn1','我养的是红绿灯鱼。它们是不是群游鱼？');
const turn2=await ask('turn2','那它们能独自生活吗？');
const turn3=await ask('turn3','换个问题：外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？');

const turn2UsesSpecies=/(?:红绿灯鱼|红绿灯)/u.test(turn2.retrievalQuery);const turn2AdmitsReviewedSpeciesEvidence=turn2.sources.some(source=>
  source.sourceOrigin==='canonical'&&source.reviewStatus==='reviewed'
  &&source.sourceIds.some(sourceId=>expectedSourceIds.includes(sourceId))
);
const checks={
  configuredQwen38Max:config.model==='qwen3.8-max-0902',
  turn1Completed:Boolean(turn1.result)&&turn1.errors.length===0,
  turn2Completed:Boolean(turn2.result)&&turn2.errors.length===0,
  turn2ReceivedPriorUserAndAssistant:turn2.historyBefore.length===2
    &&turn2.historyBefore[0]?.role==='user'
    &&turn2.historyBefore[0]?.content.includes('红绿灯鱼')
    &&turn2.historyBefore[1]?.role==='assistant',
  turn2RetrievalQueryUsesConfirmedSpecies:turn2UsesSpecies,
  turn2AdmittedReviewedSpeciesEvidence:turn2AdmitsReviewedSpeciesEvidence,
  turn3ReceivedConversationHistory:turn3.historyBefore.length===4,
  turn3RetrievalQueryIsTopicIsolated:!turn3.retrievalQuery.includes('红绿灯鱼'),
  turn3AnswerDoesNotLeakPriorSpecies:Boolean(turn3.result)
    &&!turn3.result.text.includes('红绿灯鱼'),
  allTurnsCompleted:Boolean(turn3.result)&&turn3.errors.length===0,
  noPendingCareCitations:[turn1,turn2,turn3].every(turn=>turn.pendingGuideCount===0),
};
const passed=Object.values(checks).every(Boolean);
const trace={
  gate:'AQUA_RAG_TWO_TURN_CONTEXT_LIVE_TRACE',
  recordedAt:'2026-11-04',
  scope:'LOCAL_ISOLATED_V2_LAB_ONLY',
  model:config.model,
  historyPolicy:'append each user question and final assistant answer; pass the same conversation history into the next V2 request',
  expectedReviewedSpeciesEvidence:{
    knowledgeUnit:'species:sp_0431:socialBehavior',
    sourceIds:expectedSourceIds,
  },
  checks,
  turns:[turn1,turn2,turn3],
  pass:passed,
  productionChanged:false,
  githubPushed:false,
  databaseChanged:false,
};
const path='evals/aquarium-qa/AQUA_RAG_TWO_TURN_CONTEXT_TRACE_2026-11-04.json';
fs.writeFileSync(path,JSON.stringify(trace,null,2)+'\n');console.log('AQUA_RAG_TWO_TURN_CONTEXT '+JSON.stringify({
  path,model:config.model,pass:passed,checks,
  turn2RetrievalQuery:turn2.retrievalQuery,
  turn2Sources:turn2.sources,
  turn3Answer:turn3.result?.text??null,
  errors:[turn1,turn2,turn3].flatMap(turn=>turn.errors),
}));
if(!passed)process.exitCode=1;
