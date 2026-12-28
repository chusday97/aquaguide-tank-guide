import assert from 'node:assert/strict';
import type { CareReminderRecord } from '../src/services/care/care-activity.service';
import { completeCareReminderWithHistory } from '../src/services/care/care-reminder-completion.service';
import type {
  AquaGuideRepository,
  CareTimelineMutation,
  CareTimelineRecord,
} from '../src/services/repository/aquaguide.repository';

const completedAt = '2026-10-23T12:00:00.000Z';
const reminder: CareReminderRecord = {
  id: 'reminder-1',
  sourceTopicId: 'topic-1',
  title: '换水',
  type: 'care',
  createdAt: '2026-10-20T08:00:00.000Z',
  scheduledFor: '2026-10-23T09:00:00.000Z',
  aquariumId: 'tank-1',
};

const makeRepository = (options: { failHistory?: boolean; missingReminder?: boolean } = {}) => {
  let updateInput: unknown;
  let eventInput: CareTimelineMutation | undefined;

  const repository = {
    updateCareReminder: async (input: unknown) => {
      updateInput = input;
      if (options.missingReminder) return null;
      return {
        ...reminder,
        completedAt,
      };
    },
    saveCareEvent: async (input: CareTimelineMutation): Promise<CareTimelineRecord> => {
      eventInput = input;
      if (options.failHistory) throw new Error('timeline unavailable');
      return {
        id: 'event-1',
        aquariumId: input.aquariumId,
        eventType: input.eventType,
        title: input.title,
        label: input.label,
        payload: input.payload,
        occurredAt: input.occurredAt,
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        isInferred: input.isInferred,
      };
    },
  } as unknown as AquaGuideRepository;

  return {
    repository,
    getUpdateInput: () => updateInput,
    getEventInput: () => eventInput,
  };
};

{
  const fake = makeRepository();
  const result = await completeCareReminderWithHistory({
    repository: fake.repository,
    reminder,
    completedAt,
  });
  assert.deepEqual(fake.getUpdateInput(), {
    action: 'complete',
    id: 'reminder-1',
    completedAt,
  });
  assert.equal(result.completed.completedAt, completedAt);
  assert.equal(result.historyRecorded, true);
  assert.equal(result.historyEvent?.eventType, 'care_plan_completed');
  assert.equal(fake.getEventInput()?.sourceType, 'care_reminder');
  assert.equal(fake.getEventInput()?.sourceId, 'reminder-1');
  assert.equal(fake.getEventInput()?.operationId, 'care-reminder-complete-history:reminder-1');
}

{
  const fake = makeRepository({ failHistory: true });
  const result = await completeCareReminderWithHistory({
    repository: fake.repository,
    reminder,
    completedAt,
  });
  assert.equal(result.completed.completedAt, completedAt, 'timeline failure must not roll back reminder completion');
  assert.equal(result.historyRecorded, false);
  assert.equal(result.historyEvent, null);
}

{
  const fake = makeRepository({ missingReminder: true });
  await assert.rejects(
    completeCareReminderWithHistory({
      repository: fake.repository,
      reminder,
      completedAt,
    }),
    /没有找到这条养护计划/,
  );
}

console.log('care reminder completion verified: completion is authoritative, explicit history is idempotent best-effort, and missing reminders fail closed');
