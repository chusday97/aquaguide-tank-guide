import fs from 'node:fs';
/**
 * Deterministic source usage audit for REAL model outputs, not a classifier
 * claiming a sentence is scientifically true. Candidate != citation.
 */
export const auditAquaV2ModelProvenance=(rows)=>{
 const record=rows.map(row=>{
  const allowed=new Set(row.cited||[]);
  const visibleRefs=[...new Set([...String(row.final||'').matchAll(/\[(S\d+)\]/gu)].map(m=>m[1]))];
  const unexpected=visibleRefs.filter(id=>!allowed.has(id));
  const passed=visibleRefs.filter(id=>allowed.has(id));
  const prose=String(row.final||'').split(/[。！？\n]+/u).map(s=>s.trim()).filter(s=>s.length>=5);
  const sourcedSegments=prose.filter(s=>[...s.matchAll(/\[(S\d+)\]/gu)].some(m=>allowed.has(m[1]))).length;
  return {id:row.id,question:row.question,mode:row.mode,error:row.error,
   provisionalGuides:row.pending?.length??0,
   reviewedCandidates:row.sourceCandidates?.length??0,
   actualCitations:passed.length,
   unsupportedCitationIds:unexpected,
   proseSegments:prose.length,segmentsWithActualCitation:sourcedSegments,
   unverifiedProseSegments:prose.length-sourcedSegments,
   claimScientificApproval:'NOT_PROVEN_BY_THIS_AUDIT'};
 });
 return {total:record.length,modelTransportErrors:record.filter(r=>r.error).map(r=>r.id),
  falseCitations:record.filter(r=>r.unsupportedCitationIds.length).map(r=>r.id),
  casesWithActualCitations:record.filter(r=>r.actualCitations>0).length,
  casesWithProvisionalOnly:record.filter(r=>r.provisionalGuides>0&&r.actualCitations===0).length,
  casesWithNoActualCitations:record.filter(r=>r.actualCitations===0).length,
  evidenceGap:'DO_NOT_DECLARE_M0_SCIENTIFIC_ACCEPTANCE',
  note:'Segment coverage counts citation markers only, not semantic entailment; uncited content may be correct or incorrect but is not formally supported here.',
  records:record};
};
const input=process.argv[2]||'evals/aquarium-qa/M0_V2_EVIDENCE_CALIBRATION_LIVE_2026-11-03.json';
const destination=process.argv[3]||'evals/aquarium-qa/M0_V2_PROVENANCE_COVERAGE_AUDIT_2026-11-03.json';
if(process.argv[1]?.endsWith('audit-aqua-v2-model-provenance.mjs')){
 const raw=JSON.parse(fs.readFileSync(input,'utf8'));
 const result=auditAquaV2ModelProvenance(raw.rows);
 fs.writeFileSync(destination,JSON.stringify(result,null,2)+'\n');
 console.log('M0_ACTUAL_PROVENANCE_GAP '+JSON.stringify({total:result.total,
  casesWithActualCitations:result.casesWithActualCitations,
  casesWithProvisionalOnly:result.casesWithProvisionalOnly,
  casesWithNoActualCitations:result.casesWithNoActualCitations,
  falseCitations:result.falseCitations,transportErrors:result.modelTransportErrors,
  conclusion:result.evidenceGap,file:destination}));
 if(result.falseCitations.length||result.modelTransportErrors.length)process.exitCode=1;
}
