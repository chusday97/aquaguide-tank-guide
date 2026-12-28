import assert from 'node:assert/strict';
import {aquaQaClientTimeoutMs} from '../src/modules/assistant/assistant.stream';
assert.equal(aquaQaClientTimeoutMs('127.0.0.1','3136'),105000,
 'diagnostic 3136 can observe an honest answer past original 65s cutoff');
for(const [host,port] of [
 ['127.0.0.1','3000'],['127.0.0.1','3135'],['localhost','3136'],
 ['aquaguide.example.com','443'],['example.org','3136']
])assert.equal(aquaQaClientTimeoutMs(host,port),65000,
 'all non-diagnostic pages retain existing timeout');
console.log('AQUA_G3_ONLY_3136_DIAGNOSTIC_TIMEOUT_GUARD_PASS');
