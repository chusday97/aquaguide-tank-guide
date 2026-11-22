import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../../../src/data/careGuideVersionManifest.generated';

/**
 * Narrow supported direct-answer intents whose current, correctly retrieved
 * Guide steps were displayed behind the useless generic conclusion:
 *   - should I acclimate a newly purchased fish?
 *   - how many days until fish can enter a newly cycled tank?
 *   - what should newly born guppy fry eat (not their gestation period)?
 *
 * This is a tightly-scoped source-to-action gate, NOT a model-based
 * scientific verifier. Requires the current Guide content in this specific
 * answer context; does not infer numeric times or authorize treatment.
 */
type ContextUnit=Readonly<{id:string;content:string;authorityUse:string;executionStatus:string}>;
type DirectGuideAnswer=Readonly<{
  guideId:'care_01'|'care_03'|'care_17';
  usedUnitIds:readonly string[];
  conclusion:string;
  reasons:string[];
  nextSteps:string[];
}>;

const hasCurrentUnit=(context:readonly ContextUnit[],id:string,executable=false):ContextUnit|undefined=>{
  const inAnswer=context.find(item=>item.id===id&&item.authorityUse==='direct_answer');
  const current=canonicalAquariumRetrievalIndex.find(item=>item.id===id);
  const guideId=id.split(':')[1] as keyof typeof careGuideVersionManifest;
  const manifest=careGuideVersionManifest[guideId];
  if(!inAnswer||!current||!manifest||inAnswer.content!==current.content||
    current.metadata.careGuideTextSha256!==manifest.textSha256||
    current.metadata.authorityUse!=='direct_answer'||
    (executable&&(inAnswer.executionStatus!=='executable'||current.metadata.executionStatus!=='executable')))return undefined;
  return inAnswer;
};

// Explicit question subject matters: a postpartum mother eating is NOT
// the same task as feeding the newly born fry.
export const isGuppyFryFoodQuestion=(question:string):boolean=>{
  if(!/孔雀鱼/u.test(question)
    || !/吃啥|吃什么|喂啥|喂什么|怎么喂|开口吃|吃哪种|喂养/u.test(question)
    || !/(?:鱼苗|小鱼|鱼宝宝|刚出生|刚生)/u.test(question)
    || /还没生|未出生|没出生|鱼苗死亡|生病|腹水|翻肚|治疗|下药|用药|浮头|喘气|拒食|不吃/u.test(question))return false;
  const feedingAt=question.search(/吃啥|吃什么|喂啥|喂什么|怎么喂|开口吃|吃哪种|喂养/u);
  const before=question.slice(0,feedingAt);
  const subjects=[...before.matchAll(/鱼苗|小鱼|鱼宝宝|母鱼|亲鱼|成鱼|大鱼|公鱼/gu)];
  const closest=subjects.at(-1)?.[0];
  return closest? /^(鱼苗|小鱼|鱼宝宝)$/u.test(closest)
    : /(?:刚出生|刚生).{0,5}孔雀鱼/u.test(question);
};

export const composeRoutineCurrentGuideFirstAnswer=(
  question:string,context:readonly ContextUnit[],
):DirectGuideAnswer|null=>{
  const newFish=/(?:新买|刚买|新到|到家|刚到|带回|购入).{0,20}(?:鱼|孔雀鱼|金鱼)|(?:鱼|孔雀鱼|金鱼).{0,20}(?:到家|刚买|新到)/u.test(question)
    && /过水|定水|入缸|进缸|转水/u.test(question)
    && !/死亡|死了|奄奄一息|持续喘气|翻肚|受伤|已经入缸|已经过水|没买|还没买/u.test(question);
  const newTank=/(?:新缸|新开.{0,4}(?:鱼缸|缸)|开缸|养水)/u.test(question)
    && /(?:多久|几天|多少天|什么时候|何时|能否|能不能|可以|需要).{0,16}(?:养水|下鱼|放鱼|入鱼)|(?:养水|放鱼|下鱼).{0,15}(?:多久|几天|多少天|什么时候|何时|能不能|可以)/u.test(question)
    && !/已经有鱼|有鱼开缸|鱼已经入缸|鱼已经下缸|鱼已经在缸|鱼浮头|喘气|氨超标|亚硝酸盐超标/u.test(question);
  // Exact guppy-fry feeding, not reproduction/gestation, medication, or
  // a still-unborn fry scenario. No generic model inference is needed.
  const guppyFry=isGuppyFryFoodQuestion(question);
  if(!newFish&&!newTank&&!guppyFry)return null;
  const guideId=guppyFry?'care_17':newFish?'care_01':'care_03';
  const summary=hasCurrentUnit(context,'care:'+guideId+':summary');
  const step1=hasCurrentUnit(context,'care:'+guideId+':immediate:1',true);
  const step2=hasCurrentUnit(context,'care:'+guideId+':immediate:2',true);
  if(!summary||!step1||!step2)return null;
  if(guideId==='care_17'){
    if(!summary.content.includes('孔雀鱼等胎生鱼出生后通常能游动觅食')
      || !step1.content.includes('体型较大的胎生鱼苗可考虑细碎适口饲料或适龄丰年虾无节幼体')
      || !step2.content.includes('少量分次投喂'))return null;
    return {
      guideId,usedUnitIds:[summary.id,step1.id,step2.id],
      conclusion:'刚出生、已经能平游觅食的孔雀鱼苗，可以喂细碎的鱼苗饲料，或适龄丰年虾无节幼体。先确认鱼苗能吞下，再少量分次喂。',
      reasons:['孔雀鱼苗出生后通常能主动觅食，但要看鱼苗能否平游、追食和吞下当前饵料。'],
      nextSteps:[
        '先看鱼苗是否平游、主动追食，确认饵料足够细小；可选择细碎适口饲料或适龄丰年虾无节幼体。',
        '少量分次投喂，观察有没有真正吃进去；不要一次投入大量悬浮饵料，也不要用滴管对准鱼嘴强行灌食。',
      ],
    };
  }
  if(guideId==='care_01'){
    const bagWaterCaution=hasCurrentUnit(context,'care:care_01:avoid:2',true);
    if(!bagWaterCaution||!bagWaterCaution.content.includes('不要把运输袋水倒入养鱼缸'))return null;
    if(!summary.content.includes('不能把所有运输状态都套入固定泡袋加水流程'))return null;
    return {
      guideId,usedUnitIds:[summary.id,step1.id,step2.id,bagWaterCaution.id],
      conclusion:'新买的鱼到家需要先核对温差和水质，再根据运输时间、袋水状态决定如何过水；不能所有鱼都按固定泡袋时间操作，更不应把运输袋水直接倒入缸里。',
      reasons:['短途与长途运输的袋水条件可能不同；长途运输开袋后长时间兑水有额外风险。'],
      nextSteps:[step1.content,step2.content],
    };
  }
  if(!summary.content.includes('而不是只看水色或等待固定天数'))return null;
  return {
    guideId,usedUnitIds:[summary.id,step1.id,step2.id],
    conclusion:'新鱼缸没有统一的“养水几天就能下鱼”答案。应先建立稳定的生物过滤，并通过持续检测氨和亚硝酸盐判断，而不是凭水变清或过滤器运行天数决定。',
    reasons:['水看起来清澈也不代表硝化系统已经建立；氨和亚硝酸盐可能累积。'],
    nextSteps:[step1.content,step2.content],
  };
};
