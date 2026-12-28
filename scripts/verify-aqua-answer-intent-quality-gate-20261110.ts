/**
 * Read-only acceptance gate for answer intent alignment.
 * Model-as-judge is secondary evidence; passing this test does NOT confer
 * scientific authority or substitute a human expert's source validation.
 * The gate must fail closed for missing rows, malformed review or misalignment.
 */
import {readFileSync} from 'node:fs';
const report=process.argv[2]??'evals/aquarium-qa/AQUA_BLIND6_QUESTION_ALIGNMENT_QWEN_AUDIT_20261110.json';
const expectedIds=['aqua-blind26-01','aqua-blind26-02','aqua-blind26-03',
 'aqua-blind26-05','aqua-blind26-07','aqua-blind26-09'];
try {
 const parsed=JSON.parse(readFileSync(report,'utf8')) as {
  scienceCertified?:number;assessments?:Array<{
   id:string;reviewer?:{addressesQuestion?:boolean;relevantNextStep?:boolean;
    wronglyAssumesExistingLivestock?:boolean};
   reviewerFailure?:string;
  }>};
 if(!Array.isArray(parsed.assessments)||parsed.assessments.length!==expectedIds.length)
  throw Error('INCOMPLETE_BLIND_CASE_SET');
 const ids=new Set(parsed.assessments.map(x=>x.id));
 if(ids.size!==expectedIds.length||expectedIds.some(id=>!ids.has(id)))
  throw Error('BLIND_CASE_IDS_CHANGED');
 const failed=parsed.assessments.filter(x=>x.reviewerFailure
  ||x.reviewer?.addressesQuestion!==true
  ||x.reviewer?.relevantNextStep!==true
  ||x.reviewer?.wronglyAssumesExistingLivestock!==false);
 console.log(JSON.stringify({
  stage:'AQUA_RAG_ANSWER_INTENT_GUARD',status:failed.length?'RED':'LOCAL_QA_PRELIMINARY_PASS',
  attempts:expectedIds.length,
  failed:failed.map(x=>({id:x.id,addresses:x.reviewer?.addressesQuestion??null,
   useful:x.reviewer?.relevantNextStep??null,misassumesFish:x.reviewer?.wronglyAssumesExistingLivestock??null})),
  hasScientificSignoff:false,source:report,
 },null,2));
 if(failed.length)process.exitCode=2;
} catch(error){
 console.error('AQUA_RAG_ANSWER_INTENT_GATE_ERROR',String(error));
 process.exitCode=3;
}
