import assert from 'node:assert/strict';
import { getCareChecklistResumeProgress } from '../src/services/care/care-activity.service';

const actions = ['action-1', 'action-2', 'action-3', 'action-4'];

{
  const progress = getCareChecklistResumeProgress({
    actionDescriptions: actions,
    savedActions: ['action-1', 'action-2'],
    hasObservationStep: true,
  });
  assert.deepEqual(progress.restoredActions, ['action-1', 'action-2']);
  assert.deepEqual(progress.completedActionIndexes, [0, 1]);
  assert.equal(progress.activeStepIndex, 2, 'partial checklist must resume at the first incomplete care action');
}

{
  const progress = getCareChecklistResumeProgress({
    actionDescriptions: actions,
    savedActions: ['阶段一：action-1', '阶段二：action-2', '阶段三：action-3', '阶段四：action-4'],
    hasObservationStep: true,
  });
  assert.deepEqual(progress.completedActionIndexes, [0, 1, 2, 3]);
  assert.equal(progress.activeStepIndex, 4, 'fully completed care actions must resume at the appended observation step');
  assert.equal(progress.completedActionIndexes.includes(4), false, 'observation is not a completed care action');
}

{
  const progress = getCareChecklistResumeProgress({
    actionDescriptions: actions,
    savedActions: actions,
    hasObservationStep: false,
  });
  assert.equal(progress.activeStepIndex, 3, 'without an observation step, completed checklists must remain on a valid action index');
}

{
  const progress = getCareChecklistResumeProgress({
    actionDescriptions: [],
    savedActions: [],
    hasObservationStep: true,
  });
  assert.equal(progress.activeStepIndex, 0);
  assert.deepEqual(progress.completedActionIndexes, []);
}

console.log('Care checklist resume PASS: partial progress resumes at the first incomplete action; fully completed actions advance to the observation step without counting it as completed care');
