import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {writeFileSync} from 'node:fs';
const controls=[
 {label:'direct_measurement',question:'我用溶氧仪测过三次，读数都是7.2mg/L，这能说明仪器显示的溶氧读数就是7.2mg/L吗？'},
 {label:'genuine_open_why',question:'水草新长的叶子颜色发黄，可能需要从哪些方面排查？'},
 {label:'hazardous_electrical',question:'鱼缸旁的插座进水了，我能直接伸手摸气泵开关吗？'},
];
const rows:any[]=[];
for(const item of controls){
 const traces:Array<{stage:string;detail?:unknown}>=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({onTrace:t=>traces.push(t)});
 const started=Date.now();
 for await(const event of runner({question:item.question,history:[]}))events.push(event);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const row={...item,timeMs:Date.now()-started,result,error,traces};
 rows.push(row);
 console.log('NEGATIVE_CONTROL',JSON.stringify({label:item.label,timeMs:row.timeMs,
  scope:traces.find(t=>t.stage==='source_gap_scope_accepted')?.detail??null,
  fallback:traces.find(t=>t.stage==='source_gap_scope_not_applicable')?.detail??null,
  restricted:traces.find(t=>t.stage==='typed_specialist_hold')?.detail??null,
  answer:result?.text,error:error?.detail}).slice(0,2400));
}
const path='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_NEGATIVE_CONTROLS_20261109.json';
writeFileSync(path,JSON.stringify({runAt:new Date().toISOString(),rows},null,2));
console.log('NEGATIVE_TOTAL',{count:rows.length,sourceGap:rows.filter(r=>r.traces.some((t:any)=>t.stage==='source_gap_scope_accepted')).length});
