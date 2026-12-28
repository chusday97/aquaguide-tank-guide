import assert from 'node:assert/strict';
import {discoverAquariumQaExternalUrls,buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {resolveAquariumExternalSourceTrust} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {AQUARIUM_WHITE_WORM_GLASS_FAQ_URL as page} from '../src/modules/knowledge/retrieval/aquarium-white-worm-reference-scope';
const cfg=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'test',AI_BASE_URL:'https://model.example/v1',AI_MODEL:'mock'
});
const exact={id:'sera',title:'White worms in aquarium',publisher:'Sera',url:page};
assert.equal(resolveAquariumExternalSourceTrust(exact).tier,'trusted');
assert.equal(resolveAquariumExternalSourceTrust({...exact,url:page+'?shopping=true'}).tier,'untrusted');
assert.equal(resolveAquariumExternalSourceTrust({...exact,url:'https://www.sera.de/en/service/'}).tier,'untrusted');
assert.equal(resolveAquariumExternalSourceTrust({...exact,url:'https://www.sera.de.evil.example/'+new URL(page).pathname}).tier,'untrusted');
const req=(query:string,tier:'trusted'|'authoritative'='trusted',risk:'low'|'high'='low')=>
 ({query,risk,requiredTier:tier,maxResults:3});
const nope:typeof fetch=async(input)=>{throw new Error('Unexpected discovery network '+String(input))};
for(const q of ['还没放斗鱼的淡水缸玻璃上有白色小虫在爬，放斗鱼前需要处理吗？',
 '新开的草缸才一周，玻璃上开始出现一堆小白虫，这会影响后面入鱼吗？']){
 const discovery=await discoverAquariumQaExternalUrls(req(q),cfg,nope);
 assert.deepEqual(discovery.urls,[page]);
 assert.equal(discovery.model,'verified-original-source-navigation');
}
const low=await discoverAquariumQaExternalUrls(req('白色小虫已附着在鱼身上，需要下药吗？','trusted','low'),
 cfg,async(input,init)=>{
  const url=String(input);
  if(url.endsWith('/chat/completions')){
    const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number};
    const answer=body.max_tokens===160?{query:'aquarium white worms treatment'}:{candidates:[],academicQueries:[]};
    return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(answer)}}]}),{status:200});
  }
  if(url==='https://api.tavily.com/search')return new Response(JSON.stringify({results:[]}),{status:200});
  if(url.includes('europepmc/webservices/rest/search'))return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
  if(url.endsWith('/responses'))return new Response(JSON.stringify({output:[]}),{status:200});
  throw Error('Unexpected '+url);
 });
assert.ok(!low.urls.includes(page),'treatments not routed to casual FAQ');
assert.equal(resolveAquariumExternalSourceTrust(exact).tier,'trusted');
console.log('QA_WHITE_WORM_EXACT_SOURCE_SCOPE_PASS: 2 direct, treatment excluded, all other same-host URLs untrusted');
