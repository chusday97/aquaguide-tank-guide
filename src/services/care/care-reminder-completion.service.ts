import type { CareReminderRecord } from './care-activity.service';
import type {
  AquaGuideRepository,
  CareTimelineRecord,
} from '../repository/aquaguide.repository';

export type CareReminderCompletionResult = {
  completed: CareReminderRecord;
  historyEvent: CareTimelineRecord | null;
  historyRecorded: boolean;
};

type CompleteCareReminderInput = {
  repository: AquaGuideRepository;
  reminder: CareReminderRecord;
  fallbackAquariumId?: string;
  completedAt?: string;
};

export const completeCareReminderWithHistory = async ({
  repository,
  reminder,
  fallbackAquariumId,
  completedAt = new Date().toISOString(),
}: CompleteCareReminderInput): Promise<CareReminderCompletionResult> => {
  const completed = await repository.updateCareReminder({
    action: 'complete',
    id: reminder.id,
    completedAt,
  });
  if (!completed) throw new Error('没有找到这条养护计划。');

  const aquariumId = reminder.aquariumId || fallbackAquariumId;
  if (!aquariumId) {
    return { completed, historyEvent: null, historyRecorded: false };
  }

  try {
    const historyEvent = await repository.saveCareEvent({
      aquariumId,
      eventType: 'care_plan_completed',
      title: `完成养护计划：${reminder.title}`,
      payload: { reminderTitle: reminder.title, reminderType: reminder.type },
      occurredAt: completed.completedAt || completedAt,
      sourceType: 'care_reminder',
      sourceId: reminder.id,
      isInferred: false,
      operationId: `care-reminder-complete-history:${reminder.id}`,
    });
    return { completed, historyEvent, historyRecorded: true };
  } catch {
    return { completed, historyEvent: null, historyRecorded: false };
  }
};
