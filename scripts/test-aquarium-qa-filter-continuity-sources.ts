import assert from 'node:assert/strict';
import {discoverAquariumQaExternalUrls,buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {resolveAquariumExternalSourceTrust} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES as refs}
 from '../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';
const c=buildAquariumQaNetworkProviderConfig({AI_API_KEY:'offline',AI_BASE_URL:'https://mock.example/v1',AI_MODEL:'offline'});
const noNetwork:typeof fetch=async()=>{throw Error('exact-source navigation should not call search provider')};
const cases=[
 ['外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？',refs.nightly],
 ['停电好几个小时后，森森304B桶滤里硝化菌会不会死？来电能不能直接开启？',refs.outage],
] as const;
for(const [q,url] of cases){
 const result=await discoverAquariumQaExternalUrls({query:q,risk:'low',requiredTier:'trusted',maxResults:3},c,noNetwork);
 assert.deepEqual(result.urls,[url]);
 console.log('FILTER_CONTINUITY_DIRECT_SOURCE_PASS',url);
}
const src=(url:string)=>({id:'test',title:'original page',publisher:'site',url});
for(const url of [refs.nightly,refs.nightly.replace('https://aqpet.it/','https://www.aqpet.it/'),refs.outage]){
 assert.equal(resolveAquariumExternalSourceTrust(src(url)).tier,'trusted');
 for(const bad of [url+'?ref=sale',url.replace('https://','http://'),url.replace(/\.it\//,'.it.evil.example/').replace(/\.com\//,'.com.evil.example/'),url.replace(/\/[^/]+$/,'/shop')]){
   assert.equal(resolveAquariumExternalSourceTrust(src(bad)).tier,'untrusted','bad URL '+bad);
 }
}
console.log('FILTER_CONTINUITY_EXACT_TRUST_PASS');
