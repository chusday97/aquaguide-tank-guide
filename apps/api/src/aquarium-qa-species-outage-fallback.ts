import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';
import {extractAquariumSpeciesIds} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';

type ContextUnit = Readonly<{id:string;content:string;authorityUse:string}>;
export type SpeciesFallbackDraft = Readonly<{
  conclusion:string; reasons:string[];nextSteps:string[];
}>;

// This formatter only handles a generator outage. It does not rank new
// retrieval evidence or grant permissions for treatment/Compatibility.
export const composeReviewedSpeciesOutageFallback = (
  question:string,
  context:readonly ContextUnit[],
):SpeciesFallbackDraft|null => {
  const speciesIds=extractAquariumSpeciesIds(question);
  if(speciesIds.length!==1) return null;
  const speciesId=speciesIds[0];
  // A fish name in a medical or husbandry procedure is not a request for a
  // Species fact. Keep the Care and urgent symptom gates in full control.
  if(/(?:过滤|换水|入缸|转缸|搬缸|新鱼|浮头|喘|下药|药浴|加盐|消毒|隔离|患病|生病|受伤|咬伤|追咬|白点|烂鳍)/u.test(question)) return null;
  const getFact=(kind:string)=>{
    const id='species:'+speciesId+':'+kind;
    const unit=context.find(x=>x.id===id && x.authorityUse==='direct_answer');
    const canonical=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
    if(!unit || !canonical || canonical.metadata.corpus!=='species_fact'
      || canonical.metadata.reviewStatus!=='reviewed'
      || canonical.metadata.authorityUse!=='direct_answer'
      || canonical.metadata.speciesIds?.length!==1
      || canonical.metadata.speciesIds[0]!==speciesId
      || unit.content!==canonical.content.slice(0,1600)) return null;
    return unit.content;
  };
  const range=(s:string|null,key:string):[string,string]|null=>{
    if(!s)return null;
    const a=s.match(new RegExp('(?:^|\\s)'+key+'\\.min\\s+(-?\\d+(?:\\.\\d+)?)(?=\\s|$)','u'))?.[1];
    const b=s.match(new RegExp('(?:^|\\s)'+key+'\\.max\\s+(-?\\d+(?:\\.\\d+)?)(?=\\s|$)','u'))?.[1];
    if(a===undefined||b===undefined||!Number.isFinite(+a)||!Number.isFinite(+b)||+a>+b)return null;
    return [a,b];
  };
  const number=(s:string|null,key:string)=>{
    if(!s)return null;
    const match=s.match(new RegExp('(?:^|\\s)'+key+'\\s+(-?\\d+(?:\\.\\d+)?)(?=\\s|$)','u'));
    return match&&Number.isFinite(+match[1])?match[1]:null;
  };
  const between=(s:string|null,start:string,end:string[])=>{
    if(!s)return null;
    const tail=s.match(new RegExp('(?:^|\\s)'+start+'\\s+([\\s\\S]+)$','u'))?.[1];
    if(!tail)return null;
    const cut=end.map(k=>tail.indexOf(' '+k+' ')).filter(n=>n>=0);
    const content=tail.slice(0,cut.length?Math.min(...cut):undefined).trim();
    if(!/[\u3400-\u9fff]/u.test(content)||content.length>330)return null;
    return content;
  };
  const unavailable:SpeciesFallbackDraft={
    conclusion:'当前已审核的物种资料尚未覆盖你问的这项具体信息，不能根据无关字段推断答案。',
    reasons:[],
    nextSteps:['可查看该物种的已审核资料，或补充更具体的问题；在缺少依据时先不要按猜测操作。'],
  };
  const bodyIntent=/(?:成体|成年|长大|体长).{0,14}(?:多大|多长|长度|身长|体长|厘米|cm)|(?:多大|多长).{0,10}(?:成体|成年|长大|体长)/iu.test(question);
  const tankIntent=/(?:多大|多长|尺寸|大小|空间|容积|水量|升).{0,10}(?:缸|水族箱)|(?:缸|水族箱|水体|空间|容积|水量).{0,14}(?:多大|多少|尺寸|需要|够|适合|推荐)|缸长|长宽高/u.test(question);
  if(bodyIntent&&!tankIntent){
    const length=number(getFact('spaceAndGrowth'),'adultLengthCm.max');
    return length?{
      conclusion:'已审核物种资料记载的成体标准体长上限约 '+length+' cm（标准体长通常不含尾鳍）。',
      reasons:[],nextSteps:['可结合实际年龄和测量方式核对体长；此数值不是鱼缸的推荐尺寸。'],
    }:unavailable;
  }
  if(tankIntent){
    const space=getFact('spaceAndGrowth');
    if(!space)return unavailable;
    const liters=number(space,'minVolumeLiters');
    const length=number(space,'minTankLengthCm');
    const note=between(space,'spaceNotes',['evidence','source']);
    const facts=[liters?'参考水体不小于 '+liters+' L':null,length?'缸长不小于 '+length+' cm':null].filter(Boolean);
    return facts.length||note?{
      conclusion:facts.length?'根据已审核的物种空间资料，'+facts.join('、')+'。':note!,
      reasons:note&&facts.length?[note]:[],
      nextSteps:['先核对现有鱼缸的长、宽、高和有效水量，再按上述资料规划。'],
    }:unavailable;
  }
  if(/公母|雌雄|性别|分公|分母|公鱼|母鱼|雄鱼|雌鱼/u.test(question)){
    const sex=getFact('sexIdentification');
    const summary=between(sex,'summary',['points','confidence']);
    if(!summary)return unavailable;
    const points=between(sex,'points',['confidence','reliableFromLifeStage']);
    return {conclusion:summary,reasons:points?[points]:[],
      nextSteps:['优先观察上述可见特征；不明显时不要仅凭颜色或体形下确定结论。']};
  }
  if(/水温|温度|几度|多少度|酸碱|pH|ph|硬度|水质|淡水|半咸|咸水|汽水/u.test(question)){
    const env=getFact('environment');
    if(!env)return unavailable;
    const temp=range(env,'temperatureRangeC');
    const ph=range(env,'phRange');
    const hardness=range(env,'hardnessDgh');
    const selected:string[]=[];
    const wantsTemp=/水温|温度|几度|多少度/u.test(question);
    const wantsPh=/酸碱|pH|ph/iu.test(question);
    const wantsHardness=/硬度|dgh/iu.test(question);
    const wantsHabitat=/淡水|半咸|咸水|汽水/u.test(question);
    if(wantsTemp&&temp)selected.push('水温 '+temp.join('–')+' °C');
    if(wantsPh&&ph)selected.push('pH '+ph.join('–'));
    if(wantsHardness&&hardness)selected.push('硬度 '+hardness.join('–')+' dGH');
    if(wantsHabitat){
      const water=env.match(/(?:^|\s)waterTypes\s+((?:(?:freshwater|brackish|saltwater)\s*)+)/u)?.[1]
        ?? env.match(/(?:^|\s)waterType\s+(freshwater|brackish|saltwater)(?=\s|$)/u)?.[1];
      if(water){const variants:string[]=[];if(/freshwater/.test(water))variants.push('淡水');
        if(/brackish/.test(water))variants.push('半咸水');
        if(/saltwater/.test(water))variants.push('海水');
        if(variants.length)selected.push('记录的生境包括'+variants.join('和'));
      }
    }
    if(!selected.length && /水质|环境/u.test(question)){
      if(temp)selected.push('水温 '+temp.join('–')+' °C');
      if(ph)selected.push('pH '+ph.join('–'));
      if(hardness)selected.push('硬度 '+hardness.join('–')+' dGH');
    }
    return selected.length?{
      conclusion:'已审核物种环境资料记录：'+selected.join('；')+'。',
      reasons:['这些是来源记录的范围，不是针对当前鱼缸确定的最佳设定值。'],
      nextSteps:['先核对当前实测水质和鱼的状态；未知读数可以暂时不填，不要根据单一范围突然改变水质。'],
    }:unavailable;
  }
  if(/繁殖|怀孕|孕期|产仔|胎生|产卵|生宝宝|生小鱼/u.test(question)){
    const reproduction=getFact('reproduction');
    const summary=between(reproduction,'summary',['fertilization','parentalCare','gestationOrIncubation']);
    if(!summary)return unavailable;
    const days=reproduction ? (()=>{
      const a=number(reproduction,'gestationOrIncubation.minDays');
      const b=number(reproduction,'gestationOrIncubation.maxDays');
      return a&&b&&+a<=+b?[a,b]:null;
    })() : null;
    return {conclusion:summary,
      reasons:/多久|几天|几周|时间/u.test(question)&&days?['已审核资料记录的妊娠或孵化时间范围为 '+days.join('–')+' 天，需结合鱼种与状态判断。']:[],
      nextSteps:['先确认鱼种及实际观察到的繁殖阶段，不要直接套用其他鱼种的生产时间。']};
  }
  if(/单养|群游|群养|群居|社交|社群|性情|习性|脾气|凶|领地|群体/u.test(question)){
    const social=getFact('socialBehavior');
    const summary=between(social,'summary',[]);
    if(!summary)return unavailable;
    const ratio=between(social,'sexRatioGuidance',['territoriality','finNipping','summary']);
    return {conclusion:summary,reasons:ratio?[ratio]:[],
      nextSteps:['这些是物种行为资料，不是确定性混养或单养许可；具体安排应核对鱼缸空间、同伴与行为表现。']};
  }
  // Never turn unrelated Species environment/reproduction fields into food
  // recipes, unsupported lifespan claims or diagnosis.
  return context.some(x=>x.id.startsWith('species:'+speciesId+':') && x.authorityUse==='direct_answer')
    ?unavailable:null;
};
