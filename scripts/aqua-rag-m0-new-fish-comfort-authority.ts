/**
 * Source-anchored narrow comfort action for a new fish's FIRST introduction.
 * Distinct from algae light schedules, heater adjustments, electrics, drugs.
 * OATA's actual 2026-11-11 HTTP200 original page contains the cited sentence.
 * Never upgrades entire pending Care01 to expert-approved.
 */
import {createHash} from 'node:crypto';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import type {GeneralPublicFact} from './aqua-rag-m0-checked-general-facts';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
const SHA_OATA='7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344';
const SHA_CARE01='75ee0139d3229695c6dfb3a635cb7d22b6eb6d6a084bb63d9c2e5dd6bfc3adaa';
const OATA_URL='https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/';
export const authorizeTemporaryNewFishLightComfort=(
 question:string,currentFacts:readonly GeneralPublicFact[]
):{authorityId:string;text:string;sourceId:string;sourceUrl:string}|null=>{
 if(!/(?:关灯|灯光|光照|静养|照明|强光|开灯)/u.test(question)
  ||!/(?:新鱼|新买|刚买|刚入缸|入缸后|到家|运输|刚到家|新入)/u.test(question)
  ||!/(?:鱼|缩鳍)/u.test(question)
  ||/(?:电器故障|电路|触电|漏电|拆机|滤桶|过滤器关闭|停泵|整缸封闭遮光|永久关灯|调光时长|除藻|用药|加药)/u.test(question)
  ||findUnauthorizedOpenTaskActions(question).length)return null;
 const f=currentFacts.find(f=>f.topic==='new_fish_transition'
  &&f.id==='public:oata:newfish-transport-light-stress'
  &&f.originalHtmlSha256===SHA_OATA&&f.sourceUrl===OATA_URL
  &&f.quote.includes('stressed by bright lights'));
 if(!f)return null;
 const unit=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_01:immediate:1');
 if(!unit||unit.metadata.reviewStatus!=='pending'
  ||createHash('sha256').update(unit.content).digest('hex')!==SHA_CARE01)return null;
 return{
  authorityId:'care01:temporary-newfish-light-comfort',
  sourceId:f.sourceId,sourceUrl:OATA_URL,
  text:'可以先暂时调暗或关闭鱼缸照明，让新鱼少受强光刺激；只处理照明，不要因此关闭持续运行的过滤或增氧，也不要把关灯当成治疗或一直在黑暗中等待。',
 };
};
