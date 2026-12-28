import assert from 'node:assert/strict';
import {discoverAquariumQaExternalUrls,buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {resolveAquariumExternalSourceTrust}from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {EXTERNAL_CANISTER_NOISE_REFERENCE_URLS as refs}from '../src/modules/knowledge/retrieval/aquarium-canister-noise-scope';
const req=(query:string,risk:'low'|'high'='low',requiredTier:'trusted'|'authoritative'='trusted')=>
 ({query,risk,requiredTier,maxResults:3});
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'test',AI_BASE_URL:'https://model.example/v1',AI_MODEL:'test'
});
const question='新买的桶滤出水正常但马达一直嗡嗡响，偶尔吐气泡，排过气还是响，应该检查哪里？';
const noNet:typeof fetch=async()=>{throw Error('verified navigation does not need search network')};
const found=await discoverAquariumQaExternalUrls(req(question),config,noNet);
assert.deepEqual(found.urls,[refs.allPond,refs.proShrimp]);
for(const url of Object.values(refs)){
 assert.equal(resolveAquariumExternalSourceTrust({id:'1',title:'filter noise',publisher:'Support',url}).tier,'trusted');
 for(const other of [url+'?utm_medium=tracking',url.replace('support.','fake.'),url.replace('/support/solutions/articles/', '/products/')]){
  assert.equal(resolveAquariumExternalSourceTrust({id:'bad',title:'bad',publisher:'bad',url:other}).tier,'untrusted');
 }
}
const mock:typeof fetch=async(input,init)=>{
 const url=String(input);
 if(url.endsWith('/chat/completions')){
   const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number};
   const o=body.max_tokens===160?{query:'aquarium filter troubleshooting'}:{candidates:[],academicQueries:[]};
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(o)}}]}),{status:200});
 }
 if(url.includes('api.tavily.com/search'))return new Response(JSON.stringify({results:[]}),{status:200});
 if(url.includes('europepmc/webservices/rest/search'))return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
 if(url.endsWith('/responses'))return new Response(JSON.stringify({output:[]}),{status:200});
 throw new Error('other '+url);
};
for(const query of ['桶滤漏电冒烟还嗡嗡响怎么修','马达和电线短路怎么拆机维修','过滤器里有异常但不是外置桶滤']){
 const actual=await discoverAquariumQaExternalUrls(req(query,'high','authoritative'),config,mock);
 assert.ok(!actual.urls.includes(refs.allPond));
 assert.ok(!actual.urls.includes(refs.proShrimp));
}
console.log('CANISTER_EXACT_SOURCE_SCOPE_PASS 2 exact originals, unrelated host URLs untrusted, emergency/manual repair excluded');
