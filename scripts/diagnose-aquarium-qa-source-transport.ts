import fs from 'node:fs';
import dns from 'node:dns/promises';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {classifyAquariumQaSourceNetworkFailure} from '../apps/api/src/aquarium-qa-external-evidence-provider';

/**
 * One-time, bounded, READ-ONLY network diagnostics: no model calls or
 * Production writes, no credentials, local IP addresses, raw HTML or
 * free-form TLS exception messages in the output. Not an uptime monitor.
 */
const candidates=[
 {name:'plant',url:'https://www.aqualabs.com.au/blogs/fertilisation/nutrient-deficiencies-in-aquarium-plants',needle:'potassium'},
 {name:'control-noaa',url:'https://oceanservice.noaa.gov/facts/fish-sleep.html',needle:'fish'},
] as const;
const getDnsClass=async(host:string)=>{
 try {
  const addresses=await dns.lookup(host,{all:true});
  return addresses.some(item=>item.family===4 && /^198\.(18|19)\./.test(item.address))
    ? 'benchmark_reserved_fake_ip_range'
    : addresses.length>0?'ordinary_or_unclassified':'no_addresses';
 }catch{return 'dns_lookup_failed';}
};
const results=[];
for(const [name,index] of [['plant',0],['control-noaa',1],['plant',0],['plant',0],['control-noaa',1],['plant',0]] as const){
 const candidate=candidates[index],start=performance.now();
 try {
  const response=await fetch(candidate.url,{redirect:'manual',signal:AbortSignal.timeout(6500),
   headers:{accept:'text/html,application/xhtml+xml,text/plain;q=0.9','user-agent':'AquaGuide-QAResearch/1.0'}});
  const body=(await response.text()).slice(0,600000);
  results.push({name,status:response.ok?'http_verified':'http_error',httpStatus:response.status,
   elapsedMs:Math.round(performance.now()-start),
   textLength:body.length,containsRelevantTerm:body.toLowerCase().includes(candidate.needle)});
 }catch(error){
  results.push({name,status:'network_error',reason:classifyAquariumQaSourceNetworkFailure(error),
   elapsedMs:Math.round(performance.now()-start)});
 }
}
const report={
 method:'Six sequential public-source HTTP probes, each bounded to 6500ms; no RAG model, no source caching. Not across independent times or networks.',
 date:'2026-11-01',environment:'authorized local AquaGuide Mac',
 dnsClass:Object.fromEntries(await Promise.all(candidates.map(async c=>[c.name,await getDnsClass(new URL(c.url).hostname)]))),
 results,
 summary:{
  total:results.length,
  plantSuccessful:results.filter(x=>x.name==='plant'&&x.status==='http_verified').length,
  plantTotal:results.filter(x=>x.name==='plant').length,
  controlSuccessful:results.filter(x=>x.name==='control-noaa'&&x.status==='http_verified').length,
  controlTotal:results.filter(x=>x.name==='control-noaa').length,
  tlsPreHandshakeResets:results.filter(x=>'reason' in x&&x.reason==='tls_pre_handshake_reset').length,
 },
 caveat:'This local result cannot establish Vercel/Production egress quality. A 198.18/15 DNS answer is consistent with fake-IP routing but does not identify a particular VPN/proxy implementation or prove causation.',
};
assert.equal(results.length,6);
const file='evals/aquarium-qa/source-transport-local-2026-11-01.json';
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({report:file,summary:report.summary,dnsClass:report.dnsClass,results:report.results}));
