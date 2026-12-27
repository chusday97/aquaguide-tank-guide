import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ApiError } from '../../../apps/api/src/http';
import {
  assertPlannedAdditionServerPolicy,
  readPublishedCatalogDecision,
} from '../../../apps/api/src/routes/aquariums';
import { LOCAL_CATALOG_VERSION } from '../../data/catalogVersion';

type Result = { data: unknown; error: unknown };
const query = (value: Result) => {
  const chain: Record<string, any> = {};
  for (const method of ['select','eq','is','not','order','limit','in','or','maybeSingle']) {
    chain[method] = () => chain;
  }
  chain.then = (resolve: (value: Result) => unknown, reject: (reason: unknown) => unknown) =>
    Promise.resolve(value).then(resolve, reject);
  return chain;
};
const client = (resident?: string) => ({
  from: (table: string) => {
    assert.equal(table, 'aquariums', 'server must read real tank context');
    return query({
      data: {
        water_type:'Freshwater',
        length_cm:120, width_cm:50, height_cm:50,
        target_temperature_c:25, ph:6.5, hardness_dgh:6,
        aquarium_species: resident
          ? [{ species_catalog_key:resident, quantity:8, deleted_at:null }]
          : [],
      },
      error:null,
    });
  },
}) as unknown as Parameters<typeof readPublishedCatalogDecision>[0]['client'];

const caution = await readPublishedCatalogDecision({
  client:client('sp_0432'),
  aquariumId:'only-memory',
  speciesCatalogKey:'sp_0443',
  catalogVersion:LOCAL_CATALOG_VERSION,
});
assert.equal(caution.status, 'caution', 'risk verdict stays caution');
assert.equal(caution.addPolicy,'complete_information');
assert.ok(caution.ruleCodes.includes('positive_pair_direct_evidence_missing'));
assert.throws(
  () => assertPlannedAdditionServerPolicy(caution.addPolicy),
  (error:unknown) => error instanceof ApiError
    && error.status === 400
    && error.code === 'COMPATIBILITY_INFORMATION_REQUIRED',
  'confirmed yellow without direct positive evidence must never reach RPC',
);
console.log('T4_SERVER_CAUTIOUS_MISSING_PROOF_STOCKING_DENIED_PASS');

const red = await readPublishedCatalogDecision({
  client:client('sp_0439'),
  aquariumId:'only-memory',
  speciesCatalogKey:'sp_0436',
  catalogVersion:LOCAL_CATALOG_VERSION,
});
assert.equal(red.status,'not_recommended');
assert.equal(red.addPolicy,'block');
assert.throws(
  () => assertPlannedAdditionServerPolicy(red.addPolicy),
  (error:unknown) => error instanceof ApiError
    && error.status === 409 && error.code === 'COMPATIBILITY_BLOCKED',
);
console.log('T4_SERVER_RED_STOCKING_DENIED_PASS');

assert.doesNotThrow(()=>assertPlannedAdditionServerPolicy('allow'));
assert.doesNotThrow(()=>assertPlannedAdditionServerPolicy('confirm'));
assert.throws(()=>assertPlannedAdditionServerPolicy('bogus' as any),
 (error:unknown)=>error instanceof ApiError && error.code==='COMPATIBILITY_INFORMATION_REQUIRED');
console.log('T4_SERVER_POLICY_WHITELIST_PASS');

const single = await readPublishedCatalogDecision({
  client:client(),aquariumId:'only-memory',
  speciesCatalogKey:'sp_0432',catalogVersion:LOCAL_CATALOG_VERSION,
});
assert.ok(!single.ruleCodes.includes('positive_pair_direct_evidence_missing'));
console.log('T4_EMPTY_TANK_SINGLE_DOES_NOT_REQUIRE_PAIR_RULE_PASS');

const src=readFileSync('apps/api/src/routes/aquariums.ts','utf8');
const planned=src.indexOf("if (parsed.data.intent === 'planned_addition')");
const invocation=src.indexOf('assertPlannedAdditionServerPolicy(serverDecision.addPolicy);');
const rpc=src.indexOf("client.rpc('add_aquarium_livestock'");
assert.ok(planned>0 && planned<invocation && invocation<rpc,
 'the server must enforce canonical policy inside planned-only branch before mutating RPC');
assert.ok(src.includes("if (serverDecision.status !== confirmation.status)"),
 'catalog/status conflict comparison still mandatory');
assert.ok(src.includes("if (serverDecision.status === 'caution' && !confirmation.confirmedAt)"),
 'confirmation remains mandatory for independently reviewable caution');
console.log('T4_PLANNED_ONLY_PRE_RPC_GUARD_LOCATION_PASS');
console.log('AQUA_T4_SERVER_PLANNED_ADDITION_POLICY_QA_PASS', {
  scenarios:5,realDatabaseCalls:0,sourceWrites:0,productionWrites:0,
});
