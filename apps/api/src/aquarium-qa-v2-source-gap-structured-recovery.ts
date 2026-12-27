/**
 * Local M0 experimental recovery for a failed structured source-gap answer.
 *
 * Never rewrite health assertions or invent examples. Recover ONLY exact
 * already-generated whole clauses and independently validated typed fields.
 * If nothing complete and useful survives, fail closed. This is NOT science
 * validation; source/procedure approval remains impossible without evidence.
 */
import {
 parseAquaV2StructuredAnswer,
 type AquaV2StructuredAnswer,
} from './aquarium-qa-v2-structured-answer';

const object=(v:unknown):v is Record<string,unknown>=>
 !!v&&typeof v==='object'&&!Array.isArray(v);

export type AquaV2StructuredRecovery=Readonly<{
 recovered:AquaV2StructuredAnswer;
 retained:Readonly<{directFromOriginal:boolean;possibilities:number;nextSteps:number}>;
 dropped:Readonly<{sourceFacts:number;possibilities:number;nextSteps:number}>;
 scientificApproval:false;
 citationsGranted:false;
 physicalActionPermission:false;
}>;

/**
 * Call only after BOTH bounded attempts failed, and only with NO eligible
 * reviewed source. Never coerce a free-text response into this contract.
 * A retained direct-answer clause must be self-contained and validated.
 */
export const recoverAquaV2SourceGapStructuredAnswer=(
 raw:string,userContext:string,requirePossibility:boolean,
):AquaV2StructuredRecovery|null=>{
 if(raw.length>12000)return null;
 let original:unknown;
 try{original=JSON.parse(raw);}catch{return null;}
 if(!object(original)
  ||Object.keys(original).sort().join('|')!=='directAnswer|followUp|nextSteps|possibilities|sourceFacts'
  ||typeof original.directAnswer!=='string'
  ||!Array.isArray(original.sourceFacts)
  ||!Array.isArray(original.possibilities)
  ||!Array.isArray(original.nextSteps))return null;
 const text=original.directAnswer.trim();
 // A complete initial proposition may be followed by speculative details.
 // Preserve the prefix rather than editing phrases into new claims.
 const firstSentence=text.split(/[。！？；;]/u)[0]?.trim()??'';
 const candidates=[text,firstSentence].filter((x,i,a)=>x.length>=8&&a.indexOf(x)===i)
  .map(x=>/[。！？]$/u.test(x)?x:x+'。');
 const validate=(candidate:AquaV2StructuredAnswer,require=false)=>
  parseAquaV2StructuredAnswer(JSON.stringify(candidate),[],userContext,require);
 const sourceFacts:[]=[];
 const base={sourceFacts,possibilities:[],nextSteps:[],followUp:null} as const;
 let directAnswer:string|null=null;
 for(const candidate of candidates){
  const result=validate({...base,directAnswer:candidate});
  if(result.ok){directAnswer=candidate;break;}
 }
 if(!directAnswer)return null;
 const acceptedPossibilities:AquaV2StructuredAnswer['possibilities'][number][]=[];
 const acceptedSteps:AquaV2StructuredAnswer['nextSteps'][number][]=[];
 // When the user only asks what to OBSERVE, a failed model draft must not
 // smuggle its rejected or unaudited causal hypotheses into the concise
 // answer. Preserve conditional hypotheses only if the user actually asked
 // for possible causes, and those full fields pass the normal validator.
 if(requirePossibility)for(const value of original.possibilities.slice(0,3)){
  const verdict=validate({...base,directAnswer,possibilities:[value]} as AquaV2StructuredAnswer);
  if(verdict.ok)acceptedPossibilities.push(verdict.answer.possibilities[0]!);
 }
 for(const value of original.nextSteps.slice(0,3)){
  const verdict=validate({...base,directAnswer,nextSteps:[value]} as AquaV2StructuredAnswer);
  if(verdict.ok)acceptedSteps.push(verdict.answer.nextSteps[0]!);
 }
 // One useful, non-invasive, directly generated observation is mandatory.
 // Never show just a generic hesitation after stripping unsupported facts.
 if(!acceptedSteps.some(s=>s.kind==='observe'))return null;
 if(requirePossibility&&!acceptedPossibilities.length)return null;
 const recovered:AquaV2StructuredAnswer={
  directAnswer,sourceFacts,possibilities:acceptedPossibilities,
  nextSteps:acceptedSteps,followUp:null,
 };
 const final=validate(recovered,requirePossibility);
 if(!final.ok)return null;
 return {
  recovered:final.answer,
  retained:{
   directFromOriginal:directAnswer===text||directAnswer===text+'。',
   possibilities:acceptedPossibilities.length,nextSteps:acceptedSteps.length,
  },
  dropped:{
   sourceFacts:original.sourceFacts.length,
   possibilities:original.possibilities.length-acceptedPossibilities.length,
   nextSteps:original.nextSteps.length-acceptedSteps.length,
  },
  scientificApproval:false,citationsGranted:false,physicalActionPermission:false,
 };
};
