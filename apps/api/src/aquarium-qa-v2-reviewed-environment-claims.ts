/**
 * Dynamic provenance-preserving display for reviewed structured environment
 * facts. No canned answer, diagnosis, or new operation authority.
 */
import type {AquaV2EvidenceCandidate} from './aquarium-qa-v2-evidence-relevance';

const sourceField=(text:string,key:string,bound:'min'|'max'):number|null=>{
 const match=text.match(new RegExp('(?:^|\\s)'+key+'\\.'+bound+'\\s+(-?\\d+(?:\\.\\d+)?)','u'));
 return match&&Number.isFinite(Number(match[1]))?Number(match[1]):null;
};
const numbers=(text:string)=>[...text.matchAll(/(?<![.\d])-?\d+(?:\.\d+)?/gu)].map(x=>Number(x[0]));

export const renderReviewedEnvironmentClaim=(
 claim:string,
 source:AquaV2EvidenceCandidate,
 verbatimSpans:readonly string[],
 citationId:string,
):string|null=>{
 if(source.reviewStatus!=='reviewed'||!source.knowledgeId.endsWith(':environment')
   ||!source.actualSourceIds?.length || !source.topic.includes('｜环境')
   )return null;
 const original=source.text.replace(/\s+/gu,' ');
 const spans=verbatimSpans.map(s=>s.trim().replace(/\s+/gu,' '));
 if(!spans.every(s=>s.length>=8&&original.includes(s)))return null;
 const claimNums=numbers(claim);
 // Reviewer support of a structured row is not enough. Every number in
 // the claimed sentence must be one of this SAME reviewed row's typed values.
 const sourceNumbers=['temperatureRangeC','phRange','hardnessDgh']
  .flatMap(key=>['min','max'].map(bound=>sourceField(original,key,bound as 'min'|'max')))
  .filter((n):n is number=>n!==null);
 if(claimNums.some(n=>!sourceNumbers.includes(n)))return null;
 const items:string[]=[];
 const config=[
  {key:'temperatureRangeC',name:'水温',unit:'°C',when:/(?:水温|温度|temperature)/iu},
  {key:'phRange',name:'pH',unit:'',when:/\bpH\b/iu},
  {key:'hardnessDgh',name:'硬度',unit:' dGH',when:/(?:硬度|\bdGH\b)/iu},
 ] as const;
 for(const f of config){
  if(!f.when.test(claim))continue;
  const min=sourceField(original,f.key,'min');
  const max=sourceField(original,f.key,'max');
  if(min===null||max===null||min>max)continue;
  // Each independently cited key/value span must be an exact substring.
  if(spans.length&&(!spans.some(s=>s.includes(f.key+'.min '+min))
     ||!spans.some(s=>s.includes(f.key+'.max '+max))))continue;
  if(!claimNums.includes(min)||!claimNums.includes(max))continue;
  items.push(f.name+' '+min+'–'+max+f.unit);
 }
 if(/(?:淡水|半咸水|微咸水)/u.test(claim)
    &&(!spans.length||spans.some(s=>s.includes('waterTypes freshwater brackish')))
    &&original.includes('waterTypes freshwater brackish')){
  items.push('分布记录包含淡水与半咸水');
 }
 if(!items.length)return null;
 const name=source.topic.split('｜')[0]?.trim();
 if(!name||name.length>40||/[<>\n\[\]]/u.test(name))return null;
 return name+'的环境记录：'+items.map(item=>item+' ['+citationId+']').join('；')+'。';
};
