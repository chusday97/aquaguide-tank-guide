import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';

// OFFLINE LOCAL-RESEARCH EVIDENCE SELECTION ONLY. Never use this as
// approval for previously unsigned treatment, dosing, or Production output.
type Evidence = Readonly<{id:string;content:string;authorityUse:string;executionStatus:string}>;
const CARE21_ACTION_ID = 'care:care_21:immediate:2';

// The prior NLI study omitted Care21's current executable "record water
// readings" step; its judge therefore had no direct passage to cite for
// an otherwise supported first step. Add only that exact current unit.
export const completeCare21JudgeEvidence = (
  guideId: string, selected: readonly Evidence[],
): Evidence[] => {
  if(guideId !== 'care_21')return [...selected];
  const action=canonicalAquariumRetrievalIndex.find(u=>u.id===CARE21_ACTION_ID);
  const sha=careGuideVersionManifest.care_21.textSha256;
  if(!action || action.metadata.careGuideTextSha256!==sha
      || action.metadata.authorityUse!=='direct_answer'
      || action.metadata.executionStatus!=='executable'
      || action.metadata.corpus!=='care_action'
      || action.metadata.careGuideId!=='care_21'
      || !action.content.includes('记录硝酸盐、氨、亚硝酸盐等检测结果')) {
    throw new Error('care21_judge_missing_current_authorized_decision_action');
  }
  const canonical={id:action.id,content:action.content,
    authorityUse:action.metadata.authorityUse,
    executionStatus:action.metadata.executionStatus};
  // If a draft of this id is present, replace it with canonical current
  // text rather than laundering an unverified source passed by a caller.
  return [...selected.filter(item=>item.id!==CARE21_ACTION_ID),canonical];
};
