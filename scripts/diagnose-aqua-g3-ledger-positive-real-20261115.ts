import assert from 'node:assert/strict';
import {createAquaG3EvidenceLedger,assessAquaG3EvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
import {buildAquaG3DocumentCorpus,aquaG3DocumentOutputSchema}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const source=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(source);
const ledger=createAquaG3EvidenceLedger();
const user='我鱼缸里的过滤器积累了不少杂质，最近过滤效率明显下降，可能是什么原因？';
const answer='直接回答：过滤器像吸尘器一样收集碎屑，如果不清理，效率就会下降 [S1]。';
ledger.put(user,answer,{specificCauseIds:['cause'],claims:[{id:'cause',kind:'cause',text:'过滤器像吸尘器一样收集碎屑，如果不清理，效率就会下降。',
 passageId:source.id}],sourcePassages:[source]} as any);
const q='补充：我又核对了记录，是先看到杂质逐渐积累，几天以后出水才慢慢变弱。这个结果更支持还是削弱刚才的积污解释？为什么？';
let calls=0;
const generate=async(messages:{role:string;content:string}[])=>{
 const s=messages[0]?.content??'',phase=s.includes('LEDGER_UPDATE_REVIEW')?'review':'draft';
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
 method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
 messages,format:'json',options:{temperature:.08,num_predict:850}}),
 signal:AbortSignal.timeout(65000)});
 assert.equal(response.status,200);
 const raw=(await response.json()).message.content as string;
 calls++;console.log('AQUA_G3_LEDGER_DIAG_MODEL',JSON.stringify({phase,raw:raw.slice(0,3400)}));
 return raw;
};
const result=await assessAquaG3EvidenceUpdate({currentUser:q,
 causes:ledger.find(user,answer)!,generate});
console.log('AQUA_G3_LEDGER_DIAG_FINAL',JSON.stringify({calls,result}));
