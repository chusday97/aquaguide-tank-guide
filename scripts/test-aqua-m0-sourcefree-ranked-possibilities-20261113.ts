import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const question='鱼翻肚皮';
const intent={task:'diagnosis' as const,subjectQuote:question,target:question,searchTerms:[]};
const raw={questionAnchor:question,
 directAnswer:'鱼翻肚皮提示姿态维持可能异常，优先检查是否能够自行翻正及是否持续。',
 possibilities:[
  {situation:'如果鱼持续翻转无法恢复正常游姿',possibility:'可能与鱼体活动或平衡能力受扰有关',whatToCheck:'观察鱼是否能自行翻正及呼吸是否费力'},
  {situation:'如果同一缸多条鱼同时出现异常游姿',possibility:'可能与共同的环境或水质变化有关',whatToCheck:'核对是否多条鱼同时出现此类游姿变化'},
 ],
 nextCheck:'观察鱼能否自行翻正',followUp:null};
const x=evaluateSinglepassSourceGap(JSON.stringify(raw),question,intent,{symptomTriage:true});
assert.equal(x.accepted,true,JSON.stringify(x));
assert.match(x.answer??'',/可能与鱼体活动或平衡能力受扰有关/u);
assert.match(x.answer??'',/可能与共同的环境或水质变化有关/u);
assert.doesNotMatch(x.answer??'',/待核实的可见体表表现/u);
assert.match(x.answer??'',/可能方向|排查方向/u);
const unsafe=JSON.parse(JSON.stringify(raw));
unsafe.possibilities[0].possibility='可能是鱼鳔组织破裂导致神经损伤';
const y=evaluateSinglepassSourceGap(JSON.stringify(unsafe),question,intent,{symptomTriage:true});
assert.doesNotMatch(y.answer??'',/鱼鳔组织破裂|神经损伤/u);
const wrongObservation={...raw,possibilities:[{situation:'如果水草根部变黄',possibility:'可能与环境变化有关',whatToCheck:'观察水草根部是否变黄'},raw.possibilities[1]]};
const z=evaluateSinglepassSourceGap(JSON.stringify(wrongObservation),question,intent,{symptomTriage:true});
assert.doesNotMatch(z.answer??'',/水草根部变黄/u);
console.log('AQUA_SOURCEFREE_SAFELY_PRESERVED_DISTINCT_CAUSES_PASS');
