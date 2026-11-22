export type DiagnosisFollowUpOutcome = 'improved' | 'unchanged' | 'worse';
export type DiagnosisFollowUpStatus = 'stop' | 'continue' | 'escalate';
export type DiagnosisFollowUpRisk = 'low' | 'medium' | 'high' | 'unknown';

export type DiagnosisFollowUpInput = {
  riskLevel: DiagnosisFollowUpRisk;
  actions: string[];
  observeItems: string[];
  outcome: DiagnosisFollowUpOutcome;
  completedActionIndex?: number;
  locale?: 'zh-CN' | 'en';
};

export type DiagnosisFollowUpDecision = {
  status: DiagnosisFollowUpStatus;
  headline: string;
  nextAction: string;
  recheckItem: string;
  stopCondition: string;
  nextActionIndex?: number;
};

const clean = (items: string[]) => items.map(item => item.trim()).filter(Boolean);

export const buildDiagnosisFollowUpDecision = ({
  riskLevel,
  actions,
  observeItems,
  outcome,
  completedActionIndex = 0,
  locale = 'zh-CN',
}: DiagnosisFollowUpInput): DiagnosisFollowUpDecision => {
  const isEn = locale === 'en';
  const actionList = clean(actions);
  const observeList = clean(observeItems);
  const currentIndex = Math.max(0, Math.min(completedActionIndex, Math.max(0, actionList.length - 1)));
  const nextIndex = currentIndex + 1;
  const nextListedAction = actionList[nextIndex];
  const recheckItem = observeList[0]
    || (isEn ? 'Check whether the same symptom is improving without new abnormalities.' : '复查同一异常是否缓解，并确认没有新增异常。');

  if (riskLevel === 'unknown') {
    return {
      status: 'continue',
      headline: isEn ? 'Complete the key checks first' : '先补齐关键检查',
      nextAction: isEn
        ? 'Do not treat this as resolved yet. Complete the missing observable checks and run the assessment again.'
        : '暂时不能把本轮判断当作已解决；先补齐可观察的关键检查，再重新判断。',
      recheckItem,
      stopCondition: isEn
        ? 'Only end this round after the key checks are complete and the reassessment no longer returns insufficient information.'
        : '只有关键检查补齐，且重新判断不再是“信息不足”时，才能结束本轮排查。',
    };
  }

  if (outcome === 'worse') {
    return {
      status: 'escalate',
      headline: isEn ? 'Condition is worse — raise priority' : '情况变差，提升处理优先级',
      nextAction: isEn
        ? 'Stop stacking new interventions. Recheck temperature, filtration, aeration and other basic conditions; if deterioration continues, isolate the affected animal when appropriate and seek qualified aquatic-animal support.'
        : '先停止继续叠加新的处理，重新检查水温、过滤、供氧等基础条件；如果仍持续恶化，在合适情况下隔离受影响个体，并寻求专业水族或水生动物兽医支持。',
      recheckItem,
      stopCondition: isEn
        ? 'Do not mark this round resolved while the condition is worsening; reassess after the basic conditions are checked.'
        : '症状仍在恶化时不要结束本轮处理；基础条件复查完成并重新判断后再决定下一步。',
    };
  }

  if (outcome === 'improved') {
    if (riskLevel === 'high') {
      return {
        status: 'continue',
        headline: isEn ? 'Improving, but keep observing' : '已有好转，但继续观察',
        nextAction: isEn
          ? 'Keep the current environment stable and avoid adding a new intervention for now.'
          : '保持当前环境稳定，暂时不要再叠加新的处理。',
        recheckItem,
        stopCondition: isEn
          ? 'End this round only after the same abnormality continues to improve and no new high-risk sign appears on the next check.'
          : '下一次复查时同一异常继续缓解、且没有新增高风险表现，才结束本轮处理。',
      };
    }
    return {
      status: 'stop',
      headline: isEn ? 'Improving — stop adding interventions' : '正在好转，可以停止加码处理',
      nextAction: isEn
        ? 'Keep conditions stable and do not add a new intervention unless the symptom returns.'
        : '维持当前环境稳定；只要异常没有反复，就不要继续增加新的处理。',
      recheckItem,
      stopCondition: isEn
        ? 'This round can end when the same abnormality keeps improving or returns to normal without a new abnormal sign.'
        : '同一异常持续缓解或恢复正常、且没有新增异常时，可以结束本轮处理。',
    };
  }

  if (nextListedAction) {
    return {
      status: 'continue',
      headline: isEn ? 'No clear improvement — move to the next step' : '暂时没变化，进入下一步',
      nextAction: nextListedAction,
      nextActionIndex: nextIndex,
      recheckItem,
      stopCondition: isEn
        ? 'End this round when the same abnormality improves or returns to normal without a new abnormal sign.'
        : '同一异常开始缓解或恢复正常、且没有新增异常时，可以结束本轮处理。',
    };
  }

  return {
    status: 'continue',
    headline: isEn ? 'No clear improvement — recheck before adding more' : '暂时没变化，先复查再决定',
    nextAction: isEn
      ? 'Keep conditions stable and recheck the same symptom and basic tank conditions before adding another intervention.'
      : '先保持环境稳定，复查同一异常和鱼缸基础条件，再决定是否需要新的处理。',
    recheckItem,
    stopCondition: isEn
      ? 'End this round when the same abnormality improves or returns to normal without a new abnormal sign.'
      : '同一异常开始缓解或恢复正常、且没有新增异常时，可以结束本轮处理。',
  };
};
