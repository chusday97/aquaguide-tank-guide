/**
 * Conservative independent support check for already admitted atomic facts.
 *
 * A shared 8-character anchor proves copy proximity, not logical support.
 * This guard accepts only text literally contained in ONE registered
 * source-bound atomic proposition; an added causal tail must be reviewed
 * against an actual source rather than inheriting citation authority.
 *
 * The fact->original quote translation/scope must have been admitted before
 * calling this function. This is NOT scientific semantic entailment and
 * cannot authorize paraphrased mechanisms or any physical action.
 */
export type AquaAtomicSupport={id:string;statement:string};
const normalize=(s:string)=>s.normalize('NFKC')
 .replace(/[\s\u3000]+/gu,'').replace(/[。！？!?；;]+$/u,'');
const atoms=(s:string)=>s.split(/[。！？!?；;\n]/u)
 .map(normalize).filter(Boolean);

/** Fragment must be at least 12 meaningful characters and exactly
 * contained in one registered atomic clause, without extra causal text. */
export function auditAquaAtomicStatementSupport(
 claim:string,sourceFacts:readonly AquaAtomicSupport[],
):{supported:boolean;factIds:string[];reason:string}{
 const draftAtoms=atoms(claim);
 if(!draftAtoms.length)return{supported:false,factIds:[],reason:'empty_claim'};
 const used=new Set<string>();
 for(const sentence of draftAtoms){
  const matched=sourceFacts.find(f=>
   sentence.length>=12 && f.id.trim() &&
   atoms(f.statement).some(atom=>atom.includes(sentence)));
  if(!matched)return{
   supported:false,factIds:[],reason:'clause_not_entailed_by_admitted_statement',
  };
  used.add(matched.id);
 }
 return{supported:true,factIds:[...used],reason:'verbatim_atomic_proposition'};
}
