import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../../../src/data/careGuideVersionManifest.generated';
import type {AquariumKeywordSearchResult} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';

type ContextUnit=Readonly<{id:string;content:string;authorityUse:string;executionStatus:string}>;
type Draft=Readonly<{conclusion:string;reasons:string[];nextSteps:string[];followUp?:string}>;
export type GroundedCareObservations=Readonly<{
 draft:Draft;
 usedUnitIds:string[];
 guideIds:string[];
}>;

// Only actual CURRENT, source-linked, explicitly executable Care units
// delivered to this answer may support physical care actions. A neighboring
// keyword hit (Care19 slow/blocked flow) has no authority on excessive flow.
const currentUnit=(context:readonly ContextUnit[],id:string,action=false)=>{
 const local=context.find(u=>u.id===id);
 const indexed=canonicalAquariumRetrievalIndex.find(u=>u.id===id);
 const guide=id.split(':')[1] as keyof typeof careGuideVersionManifest;
 const version=careGuideVersionManifest[guide];
 if(!local||!indexed||!version||local.content!==indexed.content
   ||local.authorityUse!=='direct_answer'
   ||indexed.metadata.authorityUse!=='direct_answer'
   ||indexed.metadata.careGuideTextSha256!==version.textSha256
   ||(action && (local.executionStatus!=='executable'
     ||indexed.metadata.executionStatus!=='executable'
     ||!indexed.metadata.evidenceSourceIds?.length)))return null;
 return local;
};
const excessiveOutflow=(question:string)=>
 /(?:水流|过滤出水|出水口|过滤器|水泵).{0,14}(?:太急|过急|太强|过强|太大|太猛|太冲|冲得|冲走|吹走)|(?:水流|出水).{0,12}(?:冲|吹).{0,8}(?:小鱼|鱼苗|鱼)/u.test(question)
 && !/(?:不|没|未|不再).{0,8}(?:太急|太强|过强|太猛|冲走|吹走)/u.test(question)
 && !/(?:越来越慢|太小|太弱|变小|减弱|水流弱|流量低|不出水|堵塞|堵住)/u.test(question);

// A low-flow complaint is not the opposite high-flow action. Require a
// filter/outlet cue, a WEAK-flow cue and no acute illness or strong flow.
const reducedOutflow=(q:string)=>
 /(?:过滤器|过滤出水|过滤桶|滤桶|出水口).{0,14}(?:太小|太弱|越来越小|越来越弱|越来越慢|变慢|变弱|减弱|不出水|不动|堵塞|堵住)|(?:过滤器|滤棉).{0,12}(?:水流|出水).{0,10}(?:太小|太弱|变慢|变弱)/u.test(q)
 && !/太急|过强|太冲|太猛|冲走|吹走|浮头|喘|呼吸急|受伤|出血|药|剂量/u.test(q);
const greenOnly=(q:string)=>
 /绿豆汤|绿水|(?:水|缸水|水体|鱼缸).{0,12}(?:变绿|发绿|绿色|绿汤)/u.test(q)
 && !/(?:不是|并非|没有|没).{0,5}(?:绿水|水变绿|发绿)/u.test(q)
 && !(/泡沫|泡泡|起泡|浮膜/u.test(q)
   && !/(?:没有|没|无).{0,6}(?:泡沫|泡泡|起泡|浮膜)/u.test(q));

const greenAndFoam=(q:string)=>
 /绿豆汤|绿水|(?:水|缸水|水体).{0,8}(?:变绿|发绿|绿色|绿汤)/u.test(q)
 && /泡沫|泡泡|起泡|浮膜/u.test(q)
 && !/(?:没有|没|无).{0,6}(?:泡沫|泡泡|起泡|浮膜)/u.test(q);

export const composeSourceBoundCareObservations=(
 question:string, context:readonly ContextUnit[],
 retrieved:readonly AquariumKeywordSearchResult[],
):GroundedCareObservations|null=>{
 // Reuse already retrieved lower-scoring current source units only for the
 // exact Guide/topic needed. Every re-admitted unit still passes currentUnit.
 const fromRetrieval=(id:string,action=false)=>currentUnit(
   [...context,...retrieved.filter(x=>x.unit.id===id).map(x=>({
     id:x.unit.id,content:x.unit.content,
     authorityUse:x.unit.metadata.authorityUse,
     executionStatus:x.unit.metadata.executionStatus,
   }))],id,action);
  // The milky-water question was being answered from Care04, but also
  // displayed irrelevant Care07 green-algae sources because they occupied
  // neighboring retrieval slots. Require current Care04 claims and cite
  // ONLY the exact summary, oxygenation check and no-fixed-change warning.
  const milkyWater=/(?:鱼缸|缸水|水体|缸里).{0,14}(?:发白|奶白|像牛奶|牛奶|米汤)|(?:鱼缸|缸水|水体).{0,6}水.{0,8}(?:发白|像牛奶)/u.test(question)
    && !/没有发白|没发白|不是发白|不是奶白|水变绿|发绿|绿水|泡沫|浮膜|浮头|喘气|呼吸困难/u.test(question);
  if(milkyWater){
    const summary=fromRetrieval('care:care_04:summary');
    const check=fromRetrieval('care:care_04:immediate:1',true);
    const avoid=fromRetrieval('care:care_04:avoid:1',true);
    if(summary&&check&&avoid&&/不能仅凭水色和气味认定/u.test(summary.content)
      && /过滤器正常出水/u.test(check.content)
      && /固定比例换水/u.test(avoid.content)){
      return{
        draft:{
          conclusion:'鱼缸水发白不等于硝化系统崩溃，也不能仅凭水色认定菌爆；先看鱼的呼吸和过滤供氧是否正常。',
          reasons:['残饵、悬浮颗粒、微生物变化或过滤异常都可能使水发白，需结合实际观察判断。'],
          nextSteps:[
            '先观察鱼是否浮头或急促喘气，确认过滤正常出水、气泵运转和水面有扰动；发现残饵可及时清理。',
            '有工具时检测氨和亚硝酸盐；不要仅因为水发白就固定比例换水、停过滤或大洗生物滤材。',
          ],
        },usedUnitIds:[summary.id,check.id,avoid.id],guideIds:['care_04'],
      };
    }
  }
  // Excess feed sunk to the bottom is a practical residue-removal question,
  // not algae treatment; avoid showing a neighboring Care08 algae citation.
  const excessFood=/(?:喂多|喂太多|投喂过量).{0,20}(?:饲料|鱼粮|食物)|(?:饲料|鱼粮).{0,18}(?:沉底|沉到|沉了|剩在|掉到)(?:底部|缸底|水底)?/u.test(question)
    && !/不是喂多|没有喂多|没喂多|不沉底|没有残饵|猪饲料|狗粮|猫粮|鱼浮头|喘气|死亡/u.test(question);
  if(excessFood){
    const summary=fromRetrieval('care:care_04:summary');
    const clean=fromRetrieval('care:care_04:immediate:1',true);
    const noDrugs=fromRetrieval('care:care_04:avoid:2',true);
    if(summary&&clean&&noDrugs&&/残饵腐败/u.test(summary.content)
      && /残饵可及时清理/u.test(clean.content)
      && /不要未经检查就添加药物/u.test(noDrugs.content)){
      return{
        draft:{
          conclusion:'喂多了、饲料沉到底部时，先清掉看得见的残饵；单次喂多不等于水质已经崩溃。',
          reasons:['未吃完的饲料可能影响水质，但需要结合鱼的状态和过滤情况判断。'],
          nextSteps:[
            '先清理可见残饵，检查过滤出水与供氧，并观察鱼是否浮头或呼吸急促。',
            '有工具时检测氨和亚硝酸盐；别因一次喂多就按固定天数停食或随意用药。',
          ],
        },usedUnitIds:[summary.id,clean.id,noDrugs.id],guideIds:['care_04'],
      };
    }
  }

 const waterChangeFilter=/(?:换水后|刚换水|换完水).{0,15}(?:过滤棉|滤棉|滤材)/u.test(question);
 if(waterChangeFilter){
   const summary=fromRetrieval('care:care_19:summary');
   const cleaning=fromRetrieval('care:care_19:immediate:2',true);
   if(!summary||!cleaning||!/确认滤棉用途/u.test(cleaning.content))return null;
   return {
     draft:{
       conclusion:'换水后不必顺手清洗滤棉，先看它是否堵塞、出水有没有变弱。',
       reasons:['滤棉若承担生物过滤，盲目清洗或一次性更换可能破坏正常过滤。'],
       nextSteps:[
         '出水正常、滤棉未明显积污时先不用清洗；如果堵塞，检查滤棉用途后按设备说明处理。兼任生物过滤的滤棉，用原缸旧水轻漂洗，不要一次全换。',
       ],
       followUp:'现在过滤出水正常吗，还是已经明显变弱？',
     },usedUnitIds:[summary.id,cleaning.id],guideIds:['care_19'],
   };
 }
 const fishStressedAfterChange=/(?:换水后|刚换水|换完水).{0,14}(?:鱼|鱼群).{0,10}(?:紧张|惊慌|乱窜|害怕|不安)/u.test(question);
 if(fishStressedAfterChange){
   const summary=fromRetrieval('care:care_21:summary');
   const sourceWater=fromRetrieval('care:care_21:immediate:1',true);
   if(!summary||!sourceWater||!/氯胺/u.test(summary.content)||!/水温/u.test(sourceWater.content))return null;
   return {
     draft:{
       conclusion:'换水后鱼突然紧张，先排查新水处理和温差，不能直接断定是氯中毒。',
       reasons:['新水的氯/氯胺、温度和水质变化都需要核对；只看鱼紧张无法确定原因。'],
       nextSteps:[
         '先看鱼是否呼吸急促、游姿失衡，确认过滤与供氧正常；核对新水是否按说明除氯、除氯胺，以及新旧水温差。',
         '暂时避免继续大幅换水或反复抓鱼；若持续浮头、失衡或迅速恶化，应优先改善供氧并寻求水生动物兽医帮助。',
       ],
       followUp:'鱼是短暂躲藏，还是持续快速喘气或乱窜？',
     },usedUnitIds:[summary.id,sourceWater.id],guideIds:['care_21'],
   };
 }

 // Existing Care06 covers confirmed surface film. Only the actually
 // retrieved, current and executable Guide06 steps are usable here.
 // Do not mistake this for a foam nest, or override gasping/urgent triage.
 const explicitSurfaceOil=/油膜/u.test(question)
   && /鱼缸|缸|水面|水体/u.test(question)
   && !/没有油膜|没油膜|无油膜|不是油膜/u.test(question)
   && !/浮头|喘|呼吸急|死鱼|死亡|受伤|出血/u.test(question);
 if(explicitSurfaceOil){
   const summary=fromRetrieval('care:care_06:summary');
   const absorb=fromRetrieval('care:care_06:immediate:1',true);
   const flow=fromRetrieval('care:care_06:immediate:3',true);
   if(summary&&absorb&&flow
      &&/反光薄膜|浮膜/u.test(summary.content)
      &&/纸巾/u.test(absorb.content)
      &&/出水方向/u.test(flow.content)){
     return {
       draft:{
         conclusion:'水面油膜不一定意味着缺氧；先看鱼的呼吸和过滤是否正常，再温和处理浮膜。',
         reasons:['油膜可能与水面流动不足或残饵等有关，不能只看反光就判断具体污染原因。'],
         nextSteps:[
           '确认不是斗鱼等鱼种的正常泡巢后，可用干净无香精的纸巾短暂轻触水面吸附油膜，避免纸屑入缸。',
           '核对残饵和投喂，轻调出水方向保持适度水面流动，避免猛冲鱼体；鱼若浮头喘气应先保障供氧并检查水质。',
         ],
         followUp:'油膜一直铺满水面，还是只在出水口附近出现？',
       },
       usedUnitIds:[summary.id,absorb.id,flow.id],
       guideIds:['care_06'],
     };
   }
 }
 if(excessiveOutflow(question)){
   const flow=currentUnit(context,'care:care_06:immediate:3',true);
   if(!flow||!/出水方向|水面流动/u.test(flow.content))return null;
   return {
     draft:{
       conclusion:'过滤水流过强时，先改变出水方向或设置局部缓流区，不要直接停掉过滤。',
       reasons:['出水过猛可能影响鱼维持游姿或进食；同时需要保证过滤持续运转和水面气体交换。'],
       nextSteps:[
         '先检查水流是否把鱼持续冲离休息处，再按鱼种需要将出水方向转向缸壁或调整出水位置，避免直接冲击鱼。',
         '确认过滤和供氧仍正常；若鱼仍难以游动或进食，再检查可否设置安全缓流躲避区。',
       ],
       followUp:'鱼是被水流冲得游不稳，还是只是出水口附近冲击较大？',
     },
     usedUnitIds:[flow.id],
     guideIds:['care_06'],
   };
 }
 if(greenAndFoam(question)){
   // Multiple independent water signs can yield low per-unit lexical scores;
   // the normal >=8 context threshold then drops both relevant guides.
   // Re-admit only exact units ALREADY returned by retrieval. Each must still
   // match the current Guide's immutable text, source/action and manifest.
   const requiredIds=new Set(['care:care_07:summary','care:care_07:immediate:1',
     'care:care_07:immediate:2','care:care_06:summary']);
   const dualContext=[...context,...retrieved.filter(x=>requiredIds.has(x.unit.id)).map(x=>({
     id:x.unit.id,content:x.unit.content,
     authorityUse:x.unit.metadata.authorityUse,
     executionStatus:x.unit.metadata.executionStatus,
   }))];
   const greenSummary=currentUnit(dualContext,'care:care_07:summary');
   const greenSafety=currentUnit(dualContext,'care:care_07:immediate:1',true);
   const greenLight=currentUnit(dualContext,'care:care_07:immediate:2',true);
   const foamSummary=currentUnit(dualContext,'care:care_06:summary');
   if(!greenSummary||!greenSafety||!greenLight||!foamSummary
      ||!/悬浮绿藻/u.test(greenSummary.content)
      ||!/泡巢/u.test(foamSummary.content))return null;
   return {
     draft:{
       conclusion:'绿水可能与悬浮藻增殖有关，泡沫却可能有不同来源；先排除鱼缺氧或水质异常。',
       reasons:['绿水要排查光照和营养来源；泡沫还需区分过滤气泡、泡巢和异常污泡，不能把两者直接当成同一个病因。'],
       nextSteps:[
         '先看鱼是否浮头、呼吸急促，检查过滤出水、气泵和水面扰动；有检测工具可测氨和亚硝酸盐，呼吸异常时优先改善供氧。',
         '再核对直射阳光、开灯时间、残饵与投喂；观察泡沫是否集中在出水口、是否有异味。不要直接加除藻药、封缸遮光或停过滤。',
       ],
       followUp:'泡沫主要在出水口附近，还是整片持续不散？',
     },
     usedUnitIds:[greenSummary.id,greenSafety.id,greenLight.id,foamSummary.id],
     guideIds:['care_07','care_06'],
   };
 }
 if(greenOnly(question)){
   const summary=currentUnit(context,'care:care_07:summary');
   const safety=currentUnit(context,'care:care_07:immediate:1',true);
   const preventBlackout=fromRetrieval('care:care_07:avoid:1',true);
   if(!summary||!safety||!preventBlackout||!/悬浮绿藻/u.test(summary.content)
       ||!/过滤/u.test(safety.content)
       ||!/整缸包严遮光固定三四天/u.test(preventBlackout.content))return null;
   return {
     draft:{
       conclusion:'鱼缸水变绿可能是悬浮藻增殖，先确认鱼的状态和供氧，不要直接下除藻药。',
       reasons:['光照、残饵和营养来源会影响绿水；仅凭水色不能判断水质安全。'],
       nextSteps:[
         '先看鱼是否浮头或呼吸急促，确认过滤和供氧正常；有工具时测氨、亚硝酸盐。',
         '核对阳光直射、开灯时间和残饵情况，观察水色变化；不要不分鱼种与水草需求，就把整缸包严遮光固定几天。',
       ],
       followUp:/鱼.{0,10}(?:状态很好|状态正常|游动正常|精神很好)/u.test(question)
         ?'绿水是刚出现，还是已经持续了几天？'
         :'鱼有浮头、喘气，还是只有水变绿？',
     },
     usedUnitIds:[summary.id,safety.id,preventBlackout.id],
     guideIds:['care_07'],
   };
 }
 if(reducedOutflow(question)){
   const summary=currentUnit(context,'care:care_19:summary');
   const stop=currentUnit(context,'care:care_19:immediate:1',true);
   const clean=currentUnit(context,'care:care_19:immediate:2',true);
   const restart=currentUnit(context,'care:care_19:next:1',true);
   if(!summary||!stop||!clean||!restart
     ||!/变慢减弱/u.test(summary.content)
     ||!/原缸旧水/u.test(clean.content)
     ||!/重新通电/u.test(restart.content))return null;
   return {
     draft:{
       conclusion:'过滤器出水变弱，先排查滤棉积污或水路堵塞，不要直接把所有滤材冲洗更换。',
       reasons:['出水下降可能影响过滤和水面交换；滤棉若承担生物过滤，清洗时还要保护菌群。'],
       nextSteps:[
         '先确认出水确实明显变小；需要打开过滤器检查时先断电。若滤棉积污，确认其用途后按说明清理；兼任生物过滤的滤棉用原缸旧水轻漂洗。',
         '装回滤材重新通电，确认出水恢复并观察供氧与鱼的呼吸；不要用洗洁精或一次性清空生物滤材。',
       ],
       followUp:'水流是突然停了，还是慢慢变小？',
     },
     usedUnitIds:[summary.id,stop.id,clean.id,restart.id],
     guideIds:['care_19'],
   };
 }
 return null;
};
