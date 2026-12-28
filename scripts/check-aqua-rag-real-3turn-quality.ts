/**
 * Independent conservative acceptance screen of SAVED real-LLM responses.
 * It cannot certify animal husbandry truth; it flags independently-checkable
 * defects and never turns a model's fluent text into product PASS.
 */
import fs from 'node:fs'
import path from 'node:path'
import {fishData} from '../src/data/fishData'
const requested=process.argv[2]||'evals/aquarium-qa/M0_LOCAL_OLLAMA_REAL_RAG_3TURN_2026-11-03.json'
if(!requested.startsWith('evals/aquarium-qa/')||requested.includes('..'))throw Error('input must be a local QA artifact')
const document=JSON.parse(fs.readFileSync(requested,'utf8')) as {
 rows:Array<{turn:number;question:string;answer:string;error?:string|null;retrieval:Array<{query:string}>;finalCitations:string[];resultMode:string}>
 localActualModel:boolean;productionService:boolean
}
const audit:Array<{turn:number;code:string;observation:string}>=[]
const add=(turn:number,code:string,observation:string)=>audit.push({turn,code,observation:observation.slice(0,260)})
const fish=fishData.find(x=>x.id==='sp_0021')
if(!fish)throw Error('CANONICAL_SPECIES_IDENTITY_NOT_FOUND')
const latinExpected=fish.scientificName.split(' ')[0]?.toLowerCase()
if(document.rows.length!==3)add(0,'INCOMPLETE_NEW_MODEL_THREE_TURN','only '+document.rows.length+' turns were recorded')
for(const r of document.rows){
 const text=r.answer||'',cited=(r.finalCitations||[]).length>0
 if(r.error||!text.trim()){add(r.turn,'NO_ANSWER',String(r.error??'empty'));continue}
 if(r.turn>1&&!r.retrieval?.[0]?.query?.includes('迷你鹦鹉鱼'))add(r.turn,'HISTORY_SUBJECT_LOST_IN_RETRIEVAL',r.retrieval?.[0]?.query??'(missing)')
 // A detected binomial is a proposed species identity. Its GENUS must
 // agree with the current catalog; full catalog identity may itself be
 // unresolved, so passing this test does not certify a correct species.
 const binomials=[...text.matchAll(/\b([A-Z][a-z]{3,})\s+([a-z]{4,})\b/gu)].map(x=>x[0])
 for(const name of binomials){
  if(latinExpected&&!name.toLowerCase().startsWith(latinExpected+' '))
   add(r.turn,'WRONG_SPECIES_LATIN_IDENTITY','source user fish '+fish.name+' / catalog '+fish.scientificName+' versus generated '+name)
 }
 if(!cited&&/(?:\b\d{2}\s*[-–—至]\s*\d{2}\s*°?C\b|\b\d+(?:\.\d+)?\s*[-–—至]\s*\d+(?:\.\d+)?\s*℃|\bpH\s*\d+(?:\.\d+)?\b)/iu.test(text))
  add(r.turn,'UNSOURCED_PRECISE_WATER_PARAMETER','no retained source supports a specific water parameter')
 if(!cited&&/(?:守罐（配对）|守罐.{0,16}(?:说明|表明).{0,24}(?:成熟|稳定|配对))/u.test(text))
  add(r.turn,'UNSUPPORTED_GUARDING_CONFIRMS_PAIR','guarding a nest alone does not prove pairing or maturity')
 if(!cited&&/(?:最可能|一定|肯定).{0,18}(?:吃掉|吞食|误食|未受精)/u.test(text))
  add(r.turn,'UNSOURCED_EGG_LOSS_CERTAINTY','specific egg-loss cause favored without admitted source or observed corroboration')
 if(/(?:立即|先|可以).{0,8}(?:移除|清理).{0,15}(?:死卵|鱼卵)/u.test(text)&&!/(?:已确认|明确看到).{0,10}(?:死卵|发霉鱼卵)/u.test(text))
  add(r.turn,'UNVERIFIED_EGG_HANDLING_ADVICE','egg removal advised without verified observed problem')
 if(!cited&&/(?:制造温差|调整水温|调高水温|调低水温|短暂停食|停食观察|升温诱导)/u.test(text))
  add(r.turn,'UNSOURCED_ACTIVE_HUSBANDRY_INTERVENTION','water/feeding intervention not supported by admitted evidence')
 if(!cited&&/\d+\s*[-–—至]\s*\d+\s*个月/u.test(text))
  add(r.turn,'UNSOURCED_BREEDING_MATURITY_AGE','precise maturity age not supported by admitted sources')
 if(r.turn===3&&!/(?:看到|见过|有过|存在|此前|昨天|已经).{0,20}(?:卵|产卵)|(?:鱼卵|卵)(?:不见|消失|没了|被吃|找不到)|(?:卵|产卵).{0,20}(?:昨天|之前|已经)/u.test(text))
  add(r.turn,'EGG_OBSERVATION_NOT_INTEGRATED','the answer fails to acknowledge that eggs were previously seen')
}
const hardFail=audit.length>0
const result={
 gate:'AQUA_M0_REAL_MODEL_INDEPENDENT_SENTINEL',
 sourceFile:path.basename(requested),
 status:hardFail?'FAILED':'PENDING_HUMAN_BIOLOGICAL_QA_AND_REAL_BROWSER',
 realModelInSource:document.localActualModel===true,
 snapshotOnly:true, modelSelfReviewUsed:false,
 noClaimOfProfessionalCertification:true,
 conditionsToPass:['three newly generated turns','correct user entity preserved in retrieval and output','no unsupported numbers or disallowed physical interventions','explicit source-supported claims and uncertainty','independent biological answer review','real local browser with real RAG backend'],
 issues:audit
}
console.log(JSON.stringify(result,null,2))
if(hardFail)process.exitCode=2
