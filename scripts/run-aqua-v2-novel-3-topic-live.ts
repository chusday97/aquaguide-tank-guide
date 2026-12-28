import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const questionSet=[
 {id:'novel_livebearer',question:'孔雀鱼到底会先在鱼缸里产卵，还是直接生出能游的小鱼？'},
 {id:'novel_schooling',question:'一群红绿灯总是缩在同一个角落，这能说明它们不适合群游吗？'},
 {id:'novel_surface',question:'鱼缸水面漂着薄薄一层油膜，但是鱼游动正常，能说明水质没有问题吗？'},
];
const c=buildAquariumQaNetworkProviderConfig();
if(c.model!=='qwen3.8-max-0902')throw Error('Unexpected Aqua primary model: '+c.model);
const rows=[];
for(const item of questionSet){
 const t=Date.now();
 const ev={stages:[],sources:[],guides:[],errors:[],text:'',mode:null,cited:[],tokenText:''};
 try{
  for await(const e of runAquaV2Shadow({question:item.question,history:[]})){
   if(e.type==='stage')ev.stages.push(e.stage);
   if(e.type==='sources')ev.sources=e.sources.map(s=>({id:s.id,title:s.title,sourceIds:s.sourceIds}));
   if(e.type==='context')ev.guides=e.guides.map(g=>({knowledgeId:g.knowledgeId,reviewStatus:g.reviewStatus}));
   if(e.type==='token')ev.tokenText+=e.text;
   if(e.type==='result'){ev.text=e.text;ev.mode=e.mode;ev.cited=e.citedSourceIds}
   if(e.type==='error')ev.errors.push(e.code);
  }
 }catch(e){ev.errors.push('uncaught:'+String(e).slice(0,160))}
 const row={...item,elapsedMs:Date.now()-t,...ev,tokenMatch:ev.tokenText===ev.text};
 rows.push(row);
 console.log('AQUA_UNSEEN_QWEN_TOPICS '+JSON.stringify({id:item.id,elapsedMs:row.elapsedMs,errors:row.errors,stages:row.stages,sources:row.sources,guideCount:row.guides.length,mode:row.mode,citations:row.cited,answer:row.text.slice(0,1100)}));
}
const summary={model:c.model,attempted:rows.length,answered:rows.filter(r=>r.text.length>0).length,withFormalCitations:rows.filter(r=>r.cited.length>0).length,errors:rows.flatMap(r=>r.errors),sourceReviewed:rows.map(r=>r.sources.length),scienceApproval:false};
const path='evals/aquarium-qa/M0_UNSEEN_3_TOPIC_QWEN_REAL_2026-11-03.json';
fs.writeFileSync(path,JSON.stringify({summary,rows},null,2)+'\n');
console.log('AQUA_UNSEEN_QWEN_SUMMARY '+JSON.stringify({path,...summary}));
