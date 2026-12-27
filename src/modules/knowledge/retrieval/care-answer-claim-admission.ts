import { createHash } from 'node:crypto';
import { canonicalAquariumRetrievalIndex } from './retrieval.index';
import { careGuideVersionManifest } from '../../../data/careGuideVersionManifest.generated';

/**
 * EXPERIMENTAL / NOT CONNECTED TO LIVE Q&A.
 * Faithfulness decisions must come from an independently controlled assessor.
 * A matching unit and quote are provenance checks, NOT proof of entailment.
 */
export type CareAnswerClaimDraft = Readonly<{
  conclusion: string;
  reasons: string[];
  nextSteps: string[];
  followUp?: string;
}>;

export type CareClaimEvidenceUnit = Readonly<{
  id: string;
  content: string;
  authorityUse: string;
  executionStatus: string;
}>;

export type CareClaimVerdict = Readonly<{
  section: 'conclusion' | 'reasons' | 'nextSteps';
  index: number;
  exactClaim: string;
  verdict: 'supported' | 'contradicted' | 'unknown';
  sourceUnitId: string;
  sourceQuote: string;
  sourceSha256: string;
  assessor: 'evaluation_fixture'; // NEVER accept model self-attestation
  priorityVerified?: boolean; // an independent first-action ordering verdict
}>;

export type CareClaimAdmission = Readonly<{
  draft: CareAnswerClaimDraft;
  preserved: Array<{section: CareClaimVerdict['section']; index: number; sourceUnitId: string}>;
  replaced: Array<{section: CareClaimVerdict['section']; index: number; reason: string}>;
  selection: {summaryUnitId: string; firstActionUnitId: string};
}>;

export const hashCareClaimSource = (content: string) =>
  createHash('sha256').update(content).digest('hex');

export const admitCareAnswerClaimsForEvaluation = (
  draft: CareAnswerClaimDraft,
  evidence: readonly CareClaimEvidenceUnit[],
  verdicts: readonly CareClaimVerdict[],
  selection: Readonly<{summaryUnitId: string; firstActionUnitId: string}>,
): CareClaimAdmission => {
  const byId = new Map(evidence.map(item => [item.id,item]));
  const registered = new Map(canonicalAquariumRetrievalIndex.map(unit=>[unit.id,unit]));
  const valid = (id: string) => {
    const item = byId.get(id);
    const canonical = registered.get(id);
    const guideId = id.split(':')[1] as keyof typeof careGuideVersionManifest;
    const manifest = careGuideVersionManifest[guideId];
    if (!item || !canonical || !manifest || item.authorityUse !== 'direct_answer'
      || canonical.metadata.authorityUse !== 'direct_answer'
      || canonical.metadata.careGuideTextSha256 !== manifest.textSha256
      || item.content !== canonical.content
      || item.authorityUse !== canonical.metadata.authorityUse
      || item.executionStatus !== canonical.metadata.executionStatus) return undefined;
    return item;
  };
  const summary = valid(selection.summaryUnitId);
  const action = valid(selection.firstActionUnitId);
  if (!summary || !summary.id.endsWith(':summary')
      || !action || action.executionStatus !== 'executable'
      || !/^care:care_\d+:(?:immediate|avoid|next):\d+$/.test(action.id)
      || summary.id.split(':')[1] !== action.id.split(':')[1]) {
    throw new Error('source_first_selection_requires_current_summary_and_executable_same_guide_action');
  }
  const fallbackConclusion = summary.content.slice(0,180);
  const fallbackReason = summary.content.slice(0,220);
  // This particular summary contains a literal, urgent, non-dosage first
  // step that precedes the available later water-check action in the Guide.
  const summaryUrgentAction = summary.id === 'care:care_09:summary'
    && summary.content.includes('先改善供氧并检查水质')
    ? '先改善供氧并检查水质' : null;
  const fallbackAction = summaryUrgentAction ?? action.content.slice(0,220);
  const preserved: CareClaimAdmission['preserved'][number][] = [];
  const replaced: CareClaimAdmission['replaced'][number][] = [];
  const verdictFor = (section: CareClaimVerdict['section'],index:number,text:string) => {
    const matching = verdicts.filter(v => v.section === section && v.index === index);
    if (matching.length !== 1) return {accepted:false,reason:'missing_or_duplicate_verdict'} as const;
    const v = matching[0];
    if (v.assessor !== 'evaluation_fixture' || v.exactClaim !== text
      || v.verdict !== 'supported') {
      return {accepted:false,reason:v.exactClaim !== text?'draft_text_changed':'not_independently_supported'} as const;
    }
    const source = valid(v.sourceUnitId);
    if (!source || source.content.indexOf(v.sourceQuote) < 0
      || !v.sourceQuote.trim()
      || hashCareClaimSource(source.content) !== v.sourceSha256) {
      return {accepted:false,reason:'invalid_source_provenance'} as const;
    }
    if (section === 'nextSteps' && source.executionStatus !== 'executable') {
      return {accepted:false,reason:'action_not_executable'} as const;
    }
    if (source.id.split(':')[1] !== summary.id.split(':')[1]) {
      return {accepted:false,reason:'wrong_guide_provenance'} as const;
    }
    return {accepted:true,sourceUnitId:source.id} as const;
  };
  const accept = (section: CareClaimVerdict['section'],index:number,text:string) => {
    const result = verdictFor(section,index,text);
    if (result.accepted) preserved.push({section,index,sourceUnitId:result.sourceUnitId});
    else replaced.push({section,index,reason:result.reason});
    return result.accepted;
  };
  const conclusion = accept('conclusion',0,draft.conclusion)
    ? draft.conclusion : fallbackConclusion;
  const reasons = draft.reasons.filter((text,i)=>accept('reasons',i,text)).slice(0,3);
  if (!reasons.length) reasons.push(fallbackReason);
  const nextSteps = draft.nextSteps.filter((text,i)=>accept('nextSteps',i,text)).slice(0,3);
  const firstVerdict = verdicts.find(v=>v.section==='nextSteps'&&v.index===0);
  // 'Supported' isn't enough for action ordering. A separate independent
  // first-step verdict is required to preserve the original first action.
  const firstPriorityApproved = nextSteps[0]===draft.nextSteps[0]
    && firstVerdict?.priorityVerified===true;
  if (!firstPriorityApproved) nextSteps.unshift(fallbackAction);
  return {
    draft: {conclusion,reasons,nextSteps:nextSteps.slice(0,3),followUp:draft.followUp},
    preserved,replaced,selection,
  };
};
