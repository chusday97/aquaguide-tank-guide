/** Aqua G3 local-only Kimi request budget.
 * Budget controls when to STOP further paid model calls. It never approves
 * claims, bypasses independent review, or upgrades incomplete answers.
 * A controller may provide a fake clock for deterministic QA.
 */
export const AQUA_G3_KIMI_TOTAL_BUDGET_MS=115_000;
export const AQUA_G3_KIMI_MIN_NEW_CALL_MS=30_000;
export const AQUA_G3_KIMI_MAX_SINGLE_CALL_MS=65_000;
export const createAquaG3KimiBudget=(clock:()=>number=Date.now)=>{
 const started=clock();
 const remainingMs=()=>Math.max(0,AQUA_G3_KIMI_TOTAL_BUDGET_MS-(clock()-started));
 const canStartModelCall=()=>remainingMs()>=AQUA_G3_KIMI_MIN_NEW_CALL_MS;
 const limitSignal=(signal?:AbortSignal):AbortSignal=>{
  if(!canStartModelCall())throw Error('AQUA_G3_KIMI_BUDGET_NO_NEW_CALL');
  const limited=AbortSignal.timeout(Math.min(
   AQUA_G3_KIMI_MAX_SINGLE_CALL_MS,remainingMs()));
  return signal?AbortSignal.any([signal,limited]):limited;
 };
 return{remainingMs,canStartModelCall,limitSignal};
};
/** LOCAL-only two-call G3 reviewed-fact branch, not the general Kimi/ModelScope
 * budget. A bounded dynamic Writer is followed by a distinct independent
 * Reviewer. Reviewed source facts themselves require no model call.
 *
 * The only licensed failure path is PARTIAL with original source facts;
 * no skipped review, unverified result, extra retry or physical permission.
 */
export const AQUA_G3_REVIEWED_TWO_CALL_TOTAL_MS=40_000;
export const AQUA_G3_REVIEWED_WRITER_MAX_MS=18_000;
export const AQUA_G3_REVIEWED_REVIEWER_MAX_MS=18_000;
export const AQUA_G3_REVIEWED_REVIEWER_RESERVED_MS=12_000;
export const createAquaG3ReviewedTwoCallBudget=(clock:()=>number=Date.now)=>{
 const started=clock();
 const remainingMs=()=>Math.max(0,
  AQUA_G3_REVIEWED_TWO_CALL_TOTAL_MS-(clock()-started));
 const forStage=(stage:'writer'|'reviewer',upstream?:AbortSignal)=>{
  const remaining=remainingMs();
  // Without time to perform a REAL independent review, do not start a
  // Writer whose draft could never be admitted to a completed user answer.
  const cap=stage==='writer'
   ?Math.min(AQUA_G3_REVIEWED_WRITER_MAX_MS,
      remaining-AQUA_G3_REVIEWED_REVIEWER_RESERVED_MS)
   :Math.min(AQUA_G3_REVIEWED_REVIEWER_MAX_MS,remaining);
  if(cap<1000)throw Error(stage==='writer'
   ?'AQUA_G3_REVIEWED_WRITER_BUDGET_EXHAUSTED'
   :'AQUA_G3_REVIEWED_REVIEWER_BUDGET_EXHAUSTED');
  const limited=AbortSignal.timeout(Math.floor(cap));
  return{signal:upstream?AbortSignal.any([upstream,limited]):limited,
   limitMs:Math.floor(cap),remainingMs:remaining};
 };
 return{remainingMs,forStage};
};

