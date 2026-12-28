import assert from 'node:assert/strict';
import {discoverAquariumQaExternalUrls,buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {resolveAquariumExternalSourceTrust} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {CORYDORAS_AIR_GULP_EXACT_MEDIA_URL as media,CORYDORAS_AIR_GULP_REVIEW_URL as pmc}
 from '../src/modules/knowledge/retrieval/aquarium-cory-air-gulp-scope';
const config=buildAquariumQaNetworkProviderConfig({AI_API_KEY:'dummy',AI_BASE_URL:'https://mock.invalid/v1',AI_MODEL:'dummy'});
const q='鼠鱼只在晚上关灯后上水面吸气，白天状态健康，这算正常行为吗？';
const req=(text:string,risk:'low'|'high'='low',tier:'trusted'|'authoritative'='trusted')=>({
 query:text,risk,requiredTier:tier,maxResults:3,
});
const network:typeof fetch=async()=>{throw new Error('no network needed for scoped verified sources')};
const d=await discoverAquariumQaExternalUrls(req(q),config,network);
assert.deepEqual(d.urls,[media,pmc]);
assert.equal(resolveAquariumExternalSourceTrust({id:'1',title:'Corydoras air gulp',publisher:'PFK',url:media}).tier,'trusted');
for(const link of [media+'?affiliate=true','https://www.practicalfishkeeping.co.uk/features/unrelated/',media.replace('co.uk','co.uk.evil.example')]){
 assert.equal(resolveAquariumExternalSourceTrust({id:'x',title:'x',publisher:'x',url:link}).tier,'untrusted');
}
assert.equal(resolveAquariumExternalSourceTrust({id:'2',title:'review',publisher:'PMC',url:pmc}).tier,'authoritative');
for(const invalid of [
 '鼠鱼呼吸急促又一直浮头怎么办',
 '鼠鱼白点病能用多少药',
 '鼠鱼经常待在水面附近，已经有气泵和海绵过滤，氨亚硝酸盐测的是零，还需要排查什么？',
]){
 const result=await discoverAquariumQaExternalUrls(req(invalid,'high','authoritative'),config,async(input,init)=>{
  const u=String(input);
  if(u.endsWith('/chat/completions')){const b=JSON.parse(String(init?.body||'{}')) as {max_tokens:number};
  const v=b.max_tokens===160?{query:'corydoras breathing fish'}:{candidates:[],academicQueries:[]};
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(v)}}]}),{status:200});}
  if(u.includes('europepmc/webservices/rest/search'))return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
  if(u.includes('api.tavily.com/search'))return new Response(JSON.stringify({results:[]}),{status:200});
  if(u.endsWith('/responses'))return new Response(JSON.stringify({output:[]}),{status:200});
  throw Error('unexpected '+u);
 });
 assert.ok(!result.urls.includes(media),'never use editorial trusted media for emergency or treatment');
}
console.log('CORY_SOURCE_SCOPE_PASS: 2 exact original sources, 3 urgent/unclear exclusions, no general editorial-host trust');
