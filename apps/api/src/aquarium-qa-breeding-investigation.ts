import {fishData} from '../../../src/data/fishData';
import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';
import {extractAquariumSpeciesIds} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';

type ContextUnit=Readonly<{id:string;content:string;authorityUse:string}>;
type BreedingDraft=Readonly<{speciesId:string;conclusion:string;reasons:string[];nextSteps:string[];followUp:string}>;

// Diagnosis of a reported *failure to breed* is NOT the same as a species
// reproduction profile. Reuse only the exact, reviewed and actually retrieved
// species behavior fact, with its provenance; never invent breeding conditions
// or turn a relative species' literature into this morph's reviewed authority.
export const composeSourceBoundBreedingInvestigation = (
  question:string, context:readonly ContextUnit[],
):BreedingDraft|null => {
  const complaint=/(?:不生娃|不生小鱼|生不出|没生过|没生娃|没生小鱼|不繁殖|没繁殖|未繁殖|繁殖失败|繁殖不了|(?:不|没|未)(?:产卵|下蛋|下卵)|(?:下了|产过|生了).{0,6}(?:蛋|卵).{0,12}(?:没有|没|不见|没见|找不到).{0,6}(?:鱼苗|小鱼)|(?:没有|不见|没见).{0,6}(?:小鱼|鱼苗)|没卵|没有卵|没蛋|没有蛋)/u.test(question);
  const missedEggObservation=/(?:没|没有|未|从没)(?:看见|看到|见到|见过)(?:鱼卵|卵)/u.test(question);
  const observedFryLoss=/(?:鱼苗|小鱼).{0,10}(?:不见|消失|没了|没有了)|(?:出现过|见过|看到过)(?:鱼苗|小鱼).{0,12}(?:不见|消失)/u.test(question);
  const observedEggLoss=/(?:鱼卵|卵).{0,9}(?:不见|消失|没了)|(?:看到|见到|见过)(?:了)?(?:鱼卵|卵).{0,20}(?:不见|消失|没了)/u.test(question);
  if(!complaint&&!missedEggObservation&&!observedFryLoss&&!observedEggLoss)return null;
  // Do not enter the nonurgent investigation in disease, attack, medicine or
  // deterministic mixing contexts. Those have their own gates.
  if(/(?:浮头|喘|受伤|出血|追咬|打架|啄伤|死鱼|死亡|生病|下药|用药|药浴|加盐|配药|混养|同缸|可以一起养|配几克|剂量)/u.test(question))return null;
  const ids=extractAquariumSpeciesIds(question);
  // The short alias "蓝宝鹦鹉" also matches the distinct ball morph.
  // Prefer an exact, unique FULL catalog name for this answer alone.
  // Do not change globally frozen species identity or Compatibility routing.
  const exactFullNames=fishData.filter(item=>question.includes(item.name)
    && ids.includes(item.id));
  const speciesId=ids.length===1 ? ids[0]
    : exactFullNames.length===1 ? exactFullNames[0].id : null;
  if(!speciesId)return null;
  const fish=fishData.find(item=>item.id===speciesId);
  const socialId='species:'+speciesId+':socialBehavior';
  const social=context.find(item=>item.id===socialId&&item.authorityUse==='direct_answer');
  const source=canonicalAquariumRetrievalIndex.find(item=>item.id===socialId);
  if(!fish||!social||!source||source.metadata.corpus!=='species_fact'
    ||source.metadata.reviewStatus!=='reviewed'
    ||source.metadata.authorityUse!=='direct_answer'
    ||source.metadata.speciesIds?.length!==1
    ||source.metadata.speciesIds[0]!==speciesId
    ||!source.metadata.evidenceSourceIds?.length
    ||social.content!==source.content.slice(0,1600))return null;
  // A separately reviewed and retrieved reproduction fact already supports
  // the normal sourced reproduction answer. Do not override or hide it.
  const reproId='species:'+speciesId+':reproduction';
  const reproduction=context.find(item=>item.id===reproId&&item.authorityUse==='direct_answer');
  const reproSource=canonicalAquariumRetrievalIndex.find(item=>item.id===reproId);
  if(reproduction&&reproSource?.metadata.reviewStatus==='reviewed'
    &&reproduction.content===reproSource.content.slice(0,1600))return null;

  // The only reviewed factual species-specific line is the behavior summary.
  const summary=social.content.match(/(?:^|\s)summary\s+([\s\S]+)$/u)?.[1]?.trim();
  if(!summary||!/领地|护域|攻击|争斗|群游|相处/u.test(summary))return null;
  const noEggsObserved=/(?:从没|没有|没|未)(?:看见|看到|见到|见过)(?:鱼卵|卵)/u.test(question);
  // A user reporting fry that disappeared has necessarily observed fry.
  // Do not send them backward to the pre-spawning fertility checklist.
  const frySeen=observedFryLoss||/见过鱼苗|看到过鱼苗|出现过鱼苗|见过小鱼|出现过小鱼/u.test(question);
  // UI quick choice says “没有明显繁殖迹象”, while a typed followup may
  // say “暂未观察到明显繁殖迹象”. They describe the same user observation.
  // Previously only the second spelling was recognized, sending the quick
  // choice back to the generic pre-egg answer and repeating the question.
  const noSignsReported=/(?:暂未观察到|暂时没有|没有|没发现|没观察到|尚未观察到)(?:任何|什么)?(?:明显)?繁殖迹象|(?:暂时)?没有明显迹象/u.test(question);
  const colorChangeReported=/变红/u.test(question);
  const eggSeen=(observedEggLoss||/(?:下了|产过|生了).{0,6}(?:蛋|卵)|(?:看见|看到|见到|见过)(?:了)?(?:鱼卵|卵)/u.test(question)) && !noEggsObserved;
  const eggAbsent=!eggSeen && (/(?:不产卵|没产卵|未产卵|不下蛋|没下蛋|未下蛋|不下卵|没卵|没有卵|没蛋|没有蛋)/u.test(question) || noEggsObserved);
  const hasPairClaim=/配对后|已配对|配好对/u.test(question);
  const sharedAreaObserved=/一起守着固定区域|一起守着洞口|同一区域守护/u.test(question);
  const chasingObserved=/一直.{0,6}(?:追|赶)|持续.{0,6}(?:追|赶)|互相追逐|追来追去|一条.{0,12}追.{0,12}另一条/u.test(question);
  const nestObserved=sharedAreaObserved || /(?:两条|一起|共同).{0,12}(?:守(?:着)?|清理|待在|守护).{0,10}(?:陶罐|罐|洞|巢|窝)|(?:两条|一起).{0,10}(?:陶罐|洞口|洞穴|产卵位置)/u.test(question);
  const nestLocation=/陶罐|守罐/u.test(question)?'陶罐'
    :/洞口|洞穴|守洞/u.test(question)?'洞口'
    :/固定区域|同一区域/u.test(question)?'固定区域':'产卵位置';
  const reviewedTerritory = /领地性|护域/u.test(summary) && /繁殖|护域/u.test(summary);
  const followUp=frySeen
    ?'鱼苗后来是躲起来看不到了，还是已经出现状态变差？'
    :observedEggLoss
      ?'现在亲鱼还守着原来的陶罐吗？'
      :eggSeen
        ?'鱼卵现在还在原来的位置吗？'
      :chasingObserved
        ?'被追的那条还能正常吃东西，还是一直躲着？'
        :nestObserved
          ?'两条鱼都能靠近'+nestLocation+'，还是只有一条能接近？'
          :noSignsReported&&colorChangeReported
            ?'你说的变红是全身颜色变深，还是局部出现红斑或擦伤？'
            :noSignsReported
              ?'这两条鱼大约养了多久？如果不清楚年龄，也可以说大致体长。'
            :eggAbsent||hasPairClaim
              ?'两条鱼能平稳靠近同一个洞，还是一条总把另一条赶开？'
            :'你目前观察到哪种繁殖迹象：没有明显迹象／一起守着固定区域／见过鱼卵／见过鱼苗？';

  // Distinct observed signals must change the first useful action.
  // These are non-invasive observation / safety triage paths, NOT a
  // species-specific reproduction protocol or a proven causal diagnosis.
  const signsFirst='先记录两条鱼是否共同守洞、清理洞壁；这些行为不能确认已经配对。若一条持续追赶另一条，造成躲藏、拒食或受伤，先处理冲突。看见鱼卵说明产过卵，见过鱼苗说明已有后代。';
  const beforeEggs='如果没见过鱼卵：看两条能否平稳守同一固定区域，还是一条持续驱赶另一条；没有目击鱼卵不代表从未产卵。';
  const afterEggs=observedEggLoss
    ? '既然你之前已经看到鱼卵，现在却不见了，先从缸外检查原位置和周围是否仍有卵，观察亲鱼有无继续守护、是否有其他鱼靠近；不能仅凭卵消失断定被吃掉、未受精或亲鱼不育。'
    : '如果见过鱼卵却没见鱼苗：看鱼卵后来是否变化或消失、亲鱼是否守护、有无其他鱼干扰；不能仅凭没见鱼苗判断未受精。';
  const seenFry='既然已经见过鱼苗，至少说明曾出现过鱼苗。若后来不见，先查看鱼苗的活动位置：巢附近的躲藏处、过滤吸入口和其他鱼的活动范围。';
  const chaseSteps=[
    '你说两条鱼持续追逐：一条是否持续追赶另一条，导致躲藏、拒食或受伤？若有，优先安全隔离，不能硬凑一对。',
    '若能平稳共处，再看是否共同守洞、清理洞壁或出现鱼卵；追逐本身不等于求偶。',
  ];
  const nestSteps=[
    '两条鱼共同守着'+nestLocation+'，还不能确认正在准备产卵；先观察是否都能靠近、是否清理该位置，还是一条持续驱赶另一条。',
    '相处平稳就暂时不要移动或惊扰'+nestLocation+'，观察有无鱼卵；若持续驱赶、拒食或受伤，先安全隔离。',
  ];
  const colorStep='先分清“变红”是整体体色变深，还是局部红斑、擦伤。颜色本身不能证明已配对或即将产卵；若局部发红还伴有拒食、急促呼吸或伤口，先排查健康问题。';
  const noSignsSteps=[
    '既然暂时没有明确繁殖迹象，就不用反复找卵。先核对两条是否已成体、性别有没有可靠依据；不清楚就记为未知，同缸两条不等于已配对。保持过滤和水温稳定，不要盲目催产。',
    '如果两条鱼进食、游动正常，先保持原有过滤和水温稳定，不要为催产盲目升温、加药或频繁挪动躲藏处。若出现单方持续追赶、拒食或受伤，则先处理冲突而不是催产。',
  ];
  const stageSteps=frySeen ? [seenFry]
    :eggSeen ? [afterEggs]
    :chasingObserved ? chaseSteps
    :nestObserved ? nestSteps
    :noSignsReported ? (colorChangeReported ? [colorStep,noSignsSteps[0]] : noSignsSteps)
    :colorChangeReported ? [colorStep,signsFirst]
    :eggAbsent ? [signsFirst,beforeEggs]
    :[signsFirst,beforeEggs,afterEggs];

  return {
    speciesId,
    conclusion:(frySeen
      ?fish.name+'已见鱼苗，重点是鱼苗后续存活，不是亲鱼不繁殖。'
      :eggSeen
        ?fish.name+'已经产卵，重点是鱼卵后续变化，而非确认是否会产卵。'
        :chasingObserved
          ?fish.name+'持续追逐不等于配对，先确认是否一方受压制。'
          :nestObserved
            ?fish.name+'共同守着'+nestLocation+'还不能确定配对或即将产卵，先观察后续行为与是否出现鱼卵。'
            :noSignsReported&&colorChangeReported
              ?fish.name+'虽然变红，但你没有观察到明显繁殖迹象；不能仅凭颜色认定已配对，也不能断定不育。'
              :noSignsReported
                ?fish.name+'目前没有观察到明显繁殖迹象，暂时不能判断是否已经形成成熟配对，也不能据此认定不育。'
                :colorChangeReported
                  ?fish.name+'变红但尚未见产卵，单凭颜色变化不能判断配对或即将产卵；先确认变红的表现和鱼的状态。'
                  :fish.name+'没生出小鱼不等于不育，先区分繁殖迹象与是否产卵。'),
    reasons:[colorChangeReported
      ?'当前已核验知识仅覆盖领地和护域习性，尚不足以证明体色变化的繁殖原因；以下按观察排查，不作诊断。'
      :reviewedTerritory
        ?'已审核的仅是领地和护域习性；配对、产卵或鱼卵消失的具体原因尚未核验，下面是基于你描述的观察建议。'
      :'已审核行为：'+summary.slice(0,65)+'；繁殖原因尚未核验，后续步骤仅供观察排查。'],
    nextSteps:stageSteps,
    followUp,
  };
};
