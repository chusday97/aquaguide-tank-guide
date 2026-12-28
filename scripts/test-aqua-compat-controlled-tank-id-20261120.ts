import assert from 'node:assert/strict';
import { selectCalculatorAquarium } from '../src/services/aquarium/aquarium-selection.service';
import type { Aquarium } from '../src/types';
const tanks=[
  {id:'tank-A',name:'A',fishes:[],dimensions:{length:'80',width:'30',height:'40'}},
  {id:'tank-B',name:'B',fishes:[]},
] as Aquarium[];
assert.equal(selectCalculatorAquarium(tanks,'tank-B','tank-A',true)?.id,'tank-B',
  'parent B must override stale internal A');
assert.equal(selectCalculatorAquarium(tanks,'tank-A','tank-B',true)?.id,'tank-A',
  'parent A must override stale internal B');
assert.equal(selectCalculatorAquarium(tanks,'tank-deleted','tank-A',true),null,
  'deleted explicit target must never redirect to A');
assert.equal(selectCalculatorAquarium(tanks,'','tank-B',false)?.id,'tank-B',
  'uncontrolled preview may use local tank');
assert.equal(selectCalculatorAquarium(tanks,'','missing',false)?.id,'tank-A',
  'legacy preview fallback remains unchanged');
console.log('AQUA_COMPAT_CONTROLLED_TANK_ID_NO_CROSS_TANK_FALLBACK_PASS');
