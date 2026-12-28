import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

// Direct real-answer-service baseline when the configured LLM fails. Provider
// is offline, no real model call. Species facts must come from retrieved,
// reviewed direct_answer canonical units, not from a hardcoded fish profile.
const ask = async(question:string) => answerAquariumQuestion({question}, {
  runtimeRunner: q=>runAquariumQaExternalEvidenceWithBailian(q,{
    fetchImpl:async()=>{throw Error('offline test forbids network');},
  }),
  generator: async()=>{throw Error('simulate offline model failure');},
  knowledgeGapRecorder:async()=>undefined,
});
const space=await ask('神仙鱼成体大概需要多大的缸？');
assert.equal(space.answerMode,'kb_answer');
assert.ok(space.grounding.canonicalUnitIds.includes('species:sp_0446:spaceAndGrowth'));
assert.match(space.answer,/200\s*(?:L|升)|100\s*[×x]\s*40\s*[×x]\s*50/u,
  'retain the reviewed size recommendation');
assert.match(space.answer,/高度|背鳍|臀鳍/u,
  'do not drop the source-expressed height constraint when model is unavailable');
assert.doesNotMatch(space.answer,/adultLengthCm|minVolumeLiters|minTankLengthCm|spaceNotes|temperatureRangeC|phRange/u,
  'unreadable internal flattened field names must never be the user answer');
assert.ok(space.suggestedActions.some(a=>a.type==='open_species'&&a.speciesId==='sp_0446'));

// The formatter must use actual retrieved species evidence, not an
// angelfish-specific hardcoded value.
const guppy=await ask('孔雀鱼成体需要多大的缸？');
assert.equal(guppy.answerMode,'kb_answer');
assert.ok(guppy.grounding.canonicalUnitIds.includes('species:sp_0436:spaceAndGrowth'));
assert.match(guppy.answer,/41\s*L|45\s*cm|45\s*[×x]\s*30/u);
assert.doesNotMatch(guppy.answer,/200\s*L|背鳍和臀鳍舒展|minVolumeLiters|spaceNotes/u,
  'another species must not inherit the angelfish sizing or field names');

const social=await ask('神仙鱼怎么分公母？');
assert.equal(social.answerMode,'kb_answer');
assert.doesNotMatch(social.answer,/minVolumeLiters|adultLengthCm|spaceNotes/u,
  'non-space question must not receive raw internal field names');
assert.doesNotMatch(social.answer,/缸长.{0,10}高度让背鳍/u,
  'space response must not leak into a sex-identification answer');

const care=await ask('过滤器滤材应该怎么清洗，能直接用自来水冲吗？');
assert.equal(care.answerMode,'kb_answer');
assert.match(care.answer,/原缸|旧水|自来水/u);
assert.doesNotMatch(care.answer,/minVolumeLiters|adultLengthCm/u);

console.log('QA_SPECIES_SPACE_FALLBACK=PASS two distinct reviewed species, height rationale, no raw fields, non-space/Care frozen');
