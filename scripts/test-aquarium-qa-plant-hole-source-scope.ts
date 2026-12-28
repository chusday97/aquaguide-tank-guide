import assert from 'node:assert/strict';
import {
 buildAquariumQaNetworkProviderConfig,
 normalizeAquariumQaExternalSearchQuery,
 discoverAquariumQaExternalUrls,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {resolveAquariumExternalSourceTrust} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const URL_N='https://www.aquariumcoop.com/blogs/aquarium/plant-nutrient-deficiencies';
const URL_G='https://www.aquariumcoop.com/blogs/aquarium/how-to-choose-aquarium-plants';
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'mock-only',AI_BASE_URL:'https://model.example/v1',AI_MODEL:'mock',
 AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS:'',
});
const user='皇冠草整体在生长，但总有几片叶子发黄、长破洞，缸里有异形鱼，是啃的还是缺肥？';
const other='鱼一直翻肚呼吸急促，怎么办？';
let translations=0;let legacySearch=0;
const mock:typeof fetch=async(input,init)=>{
 const url=String(input);
 if(url.endsWith('/chat/completions')){
   const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number,enable_search?:boolean};
   if(body.max_tokens===160){
     translations++;
     return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
       query:'皇冠草 叶子发黄 破洞 异形鱼 啃食 缺肥',
     })}}]}),{status:200});
   }
   if(body.enable_search===true){legacySearch++;return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({candidates:[]})}}]}),{status:200});}
   throw new Error('unexpected model call');
 }
 if(url==='https://api.tavily.com/search'){
   return new Response(JSON.stringify({results:[]}),{status:200});
 }
 if(url.includes('/europepmc/webservices/rest/search')){
   return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
 }
 if(url.endsWith('/responses'))throw new Error('no verified search in model mock');
 throw new Error('unexpected fetch: '+url);
};
const req=(query:string,tier:'trusted'|'authoritative'='trusted')=>({query,risk:'low' as const,requiredTier:tier,maxResults:3});
const rewritten=await normalizeAquariumQaExternalSearchQuery(req(user),config,mock);
assert.equal(rewritten,'aquarium plant leaf holes fish grazing nutrient deficiency',
 'keep both grazers and lack-of-nutrients hypotheses but do not diagnose');
const found=await discoverAquariumQaExternalUrls(req(user),config,mock);
assert.deepEqual(found.urls.slice(0,2),[URL_N,URL_G]);
assert.equal(legacySearch,0,'curated URLs should prevent another model web-search fallback');
for(const url of [URL_N,URL_G]){
 const trust=resolveAquariumExternalSourceTrust({id:'page',title:'Reference',publisher:'Aquarium Co-Op',url});
 assert.equal(trust.tier,'trusted','only independently verified pages should be eligible');
}
for(const url of ['https://www.aquariumcoop.com/products/easy-potassium','https://forum.aquariumcoop.com/topic/41984-holes-in-plant-leaves/','https://www.aquariumcoop.com/blogs/aquarium/unreviewed-plant-medication']){
 assert.equal(resolveAquariumExternalSourceTrust({id:'no',title:'No',publisher:'No',url}).tier,'untrusted');
}
const simple=await discoverAquariumQaExternalUrls(req('水草老叶有针孔破洞怎么判断？'),config,mock);
assert.deepEqual(simple.urls.slice(0,1),[URL_N]);
assert.ok(!simple.urls.includes(URL_G),'do not add grazers when no animals mentioned');
const authoritative=await discoverAquariumQaExternalUrls(req(user,'authoritative'),config,mock);
assert.ok(!authoritative.urls.includes(URL_N)&&!authoritative.urls.includes(URL_G));
const emergency=await discoverAquariumQaExternalUrls(req(other),config,mock);
assert.ok(!emergency.urls.includes(URL_N));
assert.ok(translations>=4);
console.log('AQ_PLANT_LEAF_SOURCE_SCOPE=PASS dual user intent, 2 exact read-only references, no broad host, severe/authoritative exclusions');
