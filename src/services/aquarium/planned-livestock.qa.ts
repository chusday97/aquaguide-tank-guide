import assert from 'node:assert/strict';
import { fishData } from '../../data/fishData';
import { addPlannedLivestock } from './planned-livestock.service';
import { reviewSpeciesAdditions, preparePlannedAddition } from './species-addition.service';
import { recordExistingLivestock } from './livestock-recording.service';
import type { Aquarium } from '../../types';
import type { LivestockAddCommand } from '../repository/aquaguide.repository';

const tank = (ids: string[] = []): Aquarium => ({
  id:'memory-test-only',
  name:'only mock',
  waterType:'Freshwater',
  ph:'6.5',
  targetTemperature:'25',
  hardnessDgh:'6',
  dimensions:{length:'120',width:'50',height:'50'},
  fishes:ids.map((fishId,i)=>({
    id:'existing-'+i,fishId,quantity:8,entryDate:'2026-11-01',
  })),
} as Aquarium);

const makeRepo = (base: Aquarium, rejectAfter = -1) => {
  const commands: LivestockAddCommand[] = [];
  let current=base;
  return {
    commands,
    addLivestock:async(command: LivestockAddCommand): Promise<Aquarium> => {
      if(rejectAfter>=0 && commands.length>=rejectAfter) throw Error('simulated server refusal');
      commands.push(command);
      current={...current,fishes:[...current.fishes,{
        id:'record-'+commands.length,fishId:command.speciesCatalogKey,
        quantity:command.quantity,entryDate:command.entryDate,
      }]};
      return current;
    },
  };
};

// Plan-only risk status and actual permission must never disagree.
const heldReview = reviewSpeciesAdditions({
  aquarium: tank(['sp_0443']),
  items: [{ fishId: 'sp_0432', quantity: 6 }],
  speciesCatalog: fishData,
  intent: 'planned_addition',
});
assert.equal(heldReview?.status, 'caution');
assert.equal(heldReview?.policy, 'complete_information');
assert.equal(heldReview?.evaluations.length, 1);
const heldPlan = preparePlannedAddition({
  aquarium: tank(['sp_0443']),
  items: [{ fishId: 'sp_0432', quantity: 6 }],
  speciesCatalog: fishData,
  intent: 'planned_addition',
});
assert.equal(heldPlan.policy, 'complete_information');
assert.equal(heldPlan.assessment?.status, 'caution');
console.log('T4_PLAN_REVIEW_PREVIEW_VS_CANONICAL_PROOF_POLICY_MATCH_PASS');

const yellowTank=tank(['sp_0432']);
const yellowRepo=makeRepo(yellowTank);
await assert.rejects(
 ()=>addPlannedLivestock({
  repository:yellowRepo,aquarium:yellowTank,
  items:[{fishId:'sp_0443',quantity:6}],
  speciesCatalog:fishData,operationId:'yellow-allowed-confirm',confirmedCaution:true,
 }),
 /直接配对证据|必要的混养依据/,
);
assert.equal(yellowRepo.commands.length,0,'no writes even after yellow confirmation');
console.log('T4_PLANNED_YELLOW_MISSING_POSITIVE_PROOF_ZERO_WRITES_PASS');

const redTank=tank(['sp_0439']);
const redRepo=makeRepo(redTank);
await assert.rejects(
 ()=>addPlannedLivestock({
  repository:redRepo,aquarium:redTank,
  items:[{fishId:'sp_0436',quantity:5}],
  speciesCatalog:fishData,operationId:'red-plan',confirmedCaution:true,
 }),
 /混养风险|不推荐/,
);
assert.equal(redRepo.commands.length,0);
console.log('T4_PLANNED_RED_STILL_ZERO_WRITES_PASS');

const bothRepo=makeRepo(tank());
await assert.rejects(
 ()=>addPlannedLivestock({
  repository:bothRepo,aquarium:tank(),
  items:[{fishId:'sp_0432',quantity:8},{fishId:'sp_0443',quantity:6}],
  speciesCatalog:fishData,operationId:'two-planned',confirmedCaution:true,
 }),
 /配对证据|必要的混养依据/,
);
assert.equal(bothRepo.commands.length,0,'entire unreviewed multi-batch held before first write');
console.log('T4_PLANNED_MULTISPECIES_ATOMIC_PREFLIGHT_ZERO_WRITES_PASS');

const singleTank=tank();
const oneRepo=makeRepo(singleTank);
await assert.rejects(
 ()=>addPlannedLivestock({
  repository:oneRepo,aquarium:singleTank,
  items:[{fishId:'sp_0432',quantity:8}],
  speciesCatalog:fishData,operationId:'single-needs-confirm',confirmedCaution:false,
 }),
 /明确确认/,
);
assert.equal(oneRepo.commands.length,0);
const now='2026-12-04T11:11:00.000Z';
const single=await addPlannedLivestock({
 repository:oneRepo,aquarium:singleTank,
 items:[{fishId:'sp_0432',quantity:8}],
 speciesCatalog:fishData,operationId:'single-plan',confirmedCaution:true,confirmedAt:now,
});
assert.equal(single.savedItems.length,1);
assert.equal(single.failedItems.length,0);
assert.equal(oneRepo.commands[0].intent,'planned_addition');
assert.equal(oneRepo.commands[0].compatibilityConfirmation?.confirmedAt,now);
assert.equal(oneRepo.commands[0].compatibilityConfirmation?.catalogVersion,oneRepo.commands[0].catalogVersion);
assert.ok(oneRepo.commands[0].catalogVersion);
console.log('T4_PLANNED_SINGLE_WITH_USER_CONFIRMATION_TRANSMITS_CATALOG_AND_INTENT_PASS');


// Server-side rejection is not a success and must never trigger a silent
// record_existing fallback. The original resident inventory remains intact.
const deniedTank = tank();
const deniedRepository = makeRepo(deniedTank, 0);
await assert.rejects(
  () => addPlannedLivestock({
    repository: deniedRepository,
    aquarium: deniedTank,
    items: [{ fishId: 'sp_0432', quantity: 8 }],
    speciesCatalog: fishData,
    operationId: 'server-denied-plan',
    confirmedCaution: true,
  }),
  /未通过服务器复核|尚未保存|未保存/,
);
assert.equal(deniedRepository.commands.length, 0);
assert.deepEqual(deniedTank.fishes, [], 'failed plan cannot mutate the existing tank');
const recoveredRepository = makeRepo(deniedTank);
const recovered = await addPlannedLivestock({
  repository: recoveredRepository,
  aquarium: deniedTank,
  items: [{ fishId: 'sp_0432', quantity: 8 }],
  speciesCatalog: fishData,
  operationId: 'after-server-refusal-new-attempt',
  confirmedCaution: true,
});
assert.equal(recovered.savedItems.length, 1);
assert.equal(recoveredRepository.commands.length, 1);
assert.equal(recoveredRepository.commands[0].intent, 'planned_addition');
console.log('T4_SERVER_REJECTION_NO_FALSE_SUCCESS_RECOVERY_PASS');

const factTank=tank(['sp_0432']);
const facts=makeRepo(factTank);
const recorded=await recordExistingLivestock({
  repository:facts,aquarium:factTank,items:[{fishId:'sp_0443',quantity:6}],
  speciesCatalog:fishData,operationId:'already-kept',
});
assert.equal(recorded.savedItems.length,1);
assert.equal(facts.commands[0].intent,'record_existing');
assert.equal(facts.commands[0].compatibilityConfirmation,undefined);
console.log('T4_EXISTING_LIVESTOCK_FACT_REGISTRATION_PRESERVED_PASS');

console.log('AQUA_T4_PLANNED_LIVESTOCK_INTENT_TRANSPORT_QA_PASS',{
  cases:5, productionWrites:0, modelCalls:0, allRepoMocks:true
});
