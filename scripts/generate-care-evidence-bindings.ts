import fs from 'node:fs';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareCandidateReferences, getCareFollowUpAction } from '../src/data/careEvidence';

const rows = Object.fromEntries(
  careTopicsData.flatMap(topic => {
    const actions = [
      ...topic.firstSteps.map((text, index) => ({ id: `${topic.id}:immediate:${index + 1}`, text })),
      ...topic.avoid.map((text, index) => ({ id: `${topic.id}:avoid:${index + 1}`, text })),
      ...topic.observe.map((text, index) => ({ id: `${topic.id}:observe:${index + 1}`, text })),
      ...topic.diagnoseWhen.map((text, index) => ({ id: `${topic.id}:recheck:${index + 1}`, text })),
    ];
    const nextText = getCareFollowUpAction(topic);
    if (nextText) actions.push({ id: `${topic.id}:next:1`, text: nextText });
    return actions.map(action => [
      action.id,
      {
        text: action.text.trim(),
        citationIds: getCareCandidateReferences(topic, action.text).map(citation => citation.id),
      },
    ]);
  }),
);

const missingCitations = Object.entries(rows).filter(([, row]) => row.citationIds.length === 0);
if (missingCitations.length > 0) {
  throw new Error(`Cannot generate Care evidence bindings with missing candidate citations: ${missingCitations.map(([id]) => id).join(', ')}`);
}

const output = [
  '// GENERATED FILE. Candidate source bindings only; never implies reviewed evidence.',
  '// Regenerate deliberately when canonical Care action text changes, then rerun audit:care-evidence.',
  'export type CareActionEvidenceBinding = { text: string; citationIds: string[] };',
  '',
  'export const careActionEvidenceBindings: Record<string, CareActionEvidenceBinding> = ' + JSON.stringify(rows, null, 2) + ';',
  '',
].join('\n');

fs.writeFileSync('src/data/careActionEvidenceBindings.generated.ts', output);
console.log(`Generated ${Object.keys(rows).length} explicit candidate Care action bindings. Review status is unchanged.`);
