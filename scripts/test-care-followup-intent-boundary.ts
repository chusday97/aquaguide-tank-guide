import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence, getCareFollowUpAction } from '../src/data/careEvidence';

const get = (id: string) => {
  const topic = careTopicsData.find(item => item.id === id);
  assert.ok(topic, id);
  return topic;
};
for (const id of ['care_18', 'care_19', 'care_20', 'care_31', 'care_32', 'care_34']) {
  const followUp = getCareFollowUpAction(get(id));
  assert.doesNotMatch(followUp, /母鱼|the female|繁殖群体/i, id + ' must not inherit reproduction follow-up from the broad Care category');
}
const filter = getCareFollowUpAction(get('care_19'));
assert.match(filter, /过滤|水质|供氧|复查/, 'filter maintenance should prompt a filter/water-quality recheck');
assert.match(filter, /重新.*通电|恢复.*运行|启动过滤/, 'after cleaning the filter, users must be told to restart it');
assert.match(filter, /出水|水流/, 'after restarting, users must check that flow is restored');
assert.match(filter, /有条件.*氨|可以测.*氨/, 'nitrogen toxicity monitoring is conditional on having testing capability');
assert.match(filter, /亚硝酸/, 'post-maintenance follow-up must mention nitrite along with ammonia');
assert.doesNotMatch(filter, /24\s*小时|24h|24 hours/i, 'no universal 24-hour recheck window without a supporting source');
assert.match(getCareFollowUpAction(get('care_16')), /母鱼|female/, 'reproduction-specific guide must keep its tailored follow-up');
assert.match(getCareFollowUpAction(get('care_17')), /鱼苗.*进食|fry.*eat/, 'fry feeding must not inherit a female-pregnancy checklist');
assert.match(getCareFollowUpAction(get('care_18')), /追咬/, 'aggression recheck must remain on-topic');
assert.match(getCareFollowUpAction(get('care_20')), /离家前.*返家后/, 'travel care needs pre-trip and return checks');
assert.match(getCareFollowUpAction(get('care_19'), true), /filter|water|aeration/i, 'English filter follow-up must be on-topic');
assert.match(getCareFollowUpAction(get('care_19'), true), /restart|switch.*back on/i, 'English follow-up must restore filter service');
assert.doesNotMatch(getCareFollowUpAction(get('care_19'), true), /24 hours|within a day/i, 'English must not invent a 24-hour recheck');
assert.doesNotMatch(getCareActionEvidence(get('care_19')).find(action => action.kind === 'next')?.text ?? '', /母鱼/, 'retrieval must not ingest a mismatched Care next action');
// The same broad Care taxonomy once polluted candidate bibliography as well:
// filter maintenance must not inherit a breeding reference from its category.
assert.ok(getCareActionEvidence(get('care_19')).every(action =>
  !action.citations.some(reference => reference.id === 'merck-fish-reproduction'),
), 'filtering actions must not inherit a fish-reproduction citation from category alone');
assert.ok(getCareActionEvidence(get('care_16')).some(action =>
  action.citations.some(reference => reference.id === 'merck-fish-reproduction'),
), 'real fish pregnancy guidance must retain its relevant breeding reference');
const filterActions = getCareActionEvidence(get('care_19'));
const flossCitations = filterActions.find(action => action.id === 'care_19:immediate:2')?.citations.map(reference => reference.id) ?? [];
assert.ok(flossCitations.includes('seachem-freshwater-filter-maintenance'), 'the actual Filter Maintenance passage should be a candidate source');
assert.ok(flossCitations.includes('nt-labs-aquarium-filter-cleaning'), 'qualified mechanical-only cleaning needs the specialist source candidate');
assert.ok(filterActions.find(action => action.kind === 'next')?.citations.some(reference => reference.id === 'rspca-au-fish-water-quality'), 'conditional ammonia/nitrite follow-up needs the RSPCA Australia source candidate');
assert.ok(filterActions.every(action => action.reviewStatus === 'draft'), 'new or better source documents must never auto-grant human action review');
console.log('Care follow-up intent boundary PASS: broad taxonomy cannot override the guide-specific task.');
