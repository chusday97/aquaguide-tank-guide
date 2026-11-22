import {extractAquariumSpeciesIds, isMissingWaterTemperatureDecisionIntent} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';
import {isRoutineCorySurfaceAirGulp} from '../../../src/modules/knowledge/retrieval/aquarium-cory-air-gulp-scope';

// Preliminary observation families; no promotion into the evidence-backed RAG corpus.
// Recognizes ordinary wording and word-order variants, never a diagnosis.
export type UnverifiedKeeperObservation =
  'heater_overheat'|'filter_outage'|'filter_noise'|'missing_thermometer'|
  'white_worms'|'plant_holes'|'glass_swimming'|'stocking'|'corydoras';
export const identifyUnverifiedKeeperObservation=(q:string):UnverifiedKeeperObservation|null=>{
  // A shared device noun does not turn an explicitly household question into an aquarium symptom.
  if(/洗衣机|咖啡机|厨房|浴室|保温杯|热水器|暖气|空调|锅炉/u.test(q)
    &&!/鱼缸|水族箱|养鱼|观赏鱼/u.test(q))return null;
  if(/加热棒|加热器|加温棒/u.test(q)
    &&/(?:水温|温度).{0,28}(?:升高|升到|上升|飙|过高|太热|更高|比.{0,10}高)|(?:一直|持续|不停).{0,5}加热|失控|过热|冷水降温|(?:设定|设置|设|调到).{0,12}(?:度|℃).{0,18}(?:水温|实测).{0,12}(?:却|比).{0,14}(?:度|℃)/u.test(q)
    &&!/厨房|热水器|浴室|暖气|烤箱/u.test(q))return 'heater_overheat';
  if(/停电|断电|停机|没循环|停止循环|停了/u.test(q)
    &&/过滤|桶滤|滤桶/u.test(q)
    &&/\d+\s*(?:个)?(?:小)?时|整晚|一整晚|一夜|过夜|昨晚|十小时|好几个小时|很久/u.test(q))return 'filter_outage';
  if(/过滤|桶滤|滤桶|水泵/u.test(q)
    &&/嗡嗡|咔哒|异响|噪声|很响|响声|声音.{0,10}(?:变大|大|响)|突然.{0,8}响|振动|震动/u.test(q)
    &&!/声音不大|没异响|没有异响|不响|不吵/u.test(q))return 'filter_noise';
  if(/水温计|温度计|室温|水温/u.test(q)
    &&/坏|没有|没法|看不到|测不到|测不了|不知道|只看|只知道|只有室温|判断/u.test(q)
    &&/水温计|鱼缸|缸|水温|室温/u.test(q)
    &&!/游泳池|厨房|浴室|洗澡/u.test(q))return 'missing_thermometer';
  if(/缸|水族箱|鱼|水里|水中/u.test(q)
    &&/白色小虫|白色虫|小白虫|白虫|小白线|白色细线|白色线|细细的小白线/u.test(q))return 'white_worms';
  if(/水草|草缸|叶片|草叶|老叶|叶子|皇冠草/u.test(q)
    &&/破洞|洞洞|孔|针眼|破孔|有洞/u.test(q)
    &&!/没有(?:破)?洞|无(?:破)?洞|没(?:有)?破洞/u.test(q))return 'plant_holes';
  if(/鱼|小鱼|鱼儿/u.test(q)
    &&/玻璃|缸壁|缸角|缸边/u.test(q)
    &&/游|冲|窜|来回|蹭/u.test(q)
    &&!/没.{0,5}(?:贴|蹭|游)|没有.{0,5}(?:贴|蹭|游)/u.test(q))return 'glass_swimming';
  if(/(?:40|四十)\s*(?:升|L|l)/u.test(q)
    &&/缸|鱼|养|放|选|加/u.test(q))return 'stocking';
  if(/鼠鱼|corydoras/iu.test(q)
    &&/上下|冲上|上浮|上去|水面|吸气|吸.{0,2}口气|上.{0,5}下|来回游/u.test(q)
    &&!/没有.{0,5}(?:上下|上浮|游)|没.{0,5}(?:上下|上浮|游)/u.test(q))return 'corydoras';
  return null;
};

export type MissingEvidenceAdvice = Readonly<{answer:string;actionLabel:string}>;

// A low-risk QUESTION-SCOPING response, not a sourced fish-care/lighting
// prescription. It is used ONLY when the full evidence runtime already
// concluded it cannot issue an answer. No canonical hit, no fake citations,
// no general numeric defaults and no Compatibility verdict.
export const composeMissingEvidenceNextStep = (
  question:string,
): MissingEvidenceAdvice|null => {
  const unsafeContext=/浮头|大口喘|呼吸急|死亡|死鱼|出血|受伤|白点病|确诊|治疗|用药|下药|盐浴|药浴|剂量|浓度|急救|打架|追咬/u;
  if (unsafeContext.test(question)) return null;
  const observed=identifyUnverifiedKeeperObservation(question);

  // A real 2026-11-01 low-risk keeper request waited 27.6s for a
  // verified external page and extracted quote, but qualified zero
  // direct source claims; a subsequent retry had two source fetch errors.
  // This is a CONSIDERED UNSOURCED observation, not a certified sleep
  // diagnosis or a backdoor to cite partial/untrusted web evidence.
  const routineFishRest=/鱼/u.test(question)
    && /晚上|夜间|关灯|熄灯|灯关|灯灭/u.test(question)
    && /睡(?:觉|眠|着)?|不动|静止|休息/u.test(question)
    && extractAquariumSpeciesIds(question).length===0
    // The alias index does not recognize every common species name.
    && !/鼠鱼|斗鱼|孔雀鱼|斑马鱼|神仙鱼|金鱼|锦鲤|红绿灯|鹦鹉鱼|异型鱼|慈鲷/u.test(question)
    && !/没有关灯|没关灯|灯没关|灯还亮|开着灯|一直开灯/u.test(question)
    && !/翻肚|侧翻|失衡|歪斜|倒立|抽搐|呼吸.{0,4}急|喘气|浮头|死亡|死了|拒食|不吃|受伤|出血|白点|药|病|治疗|连续几天|好几天|一直不动/u.test(question);
  if(routineFishRest){
    return {
      answer:[
        '结论：不少鱼会在夜间进入休息状态，关灯后短时间不怎么游动可以是正常休息；但只凭“关灯后不动”，不能确认这条鱼正在睡觉或一定健康。',
        '下一步：先从远处看它的呼吸和身体姿态是否平稳，不要用手碰鱼或突然强光刺激；再留意正常开灯后是否恢复游动与进食。如果白天也持续不动、明显失衡或急促喘气，就不能只当作睡觉，先检查鱼和水质状况。',
        '补充信息（可选）：它白天会正常游动、吃食吗？',
      ].join('\n\n'),
      actionLabel:'先观察姿态、呼吸和白天活动',
    };
  }

  if (isMissingWaterTemperatureDecisionIntent(question)) {
    return {
      answer:[
        '结论：不知道水温，也可以先整理已有鱼缸信息做初步排查；但涉及实际水温或温差相容性的结论，不能靠室温猜测。',
        '下一步：先提供你知道的鱼缸尺寸、所养鱼种或可见状况，水温读数暂时可以留空；需要决定加鱼或大幅调整环境时再核实水温。',
        '追问：你现在主要想判断混养、鱼的状态，还是日常养护？',
      ].join('\n\n'),
      actionLabel:'选择要判断的问题',
    };
  }


  // These are bounded non-diagnostic observations while authoritative,
  // equipment-specific handling evidence is still not admitted as canonical.
  // No fabricated "reviewed" source link, thermostat certainty, numeric
  // cooling scheme or blanket canister restart approval.
  if (observed==='heater_overheat') {
    const measured=question.match(/(?:实测|测得|测到|量到|水温(?:却|已经|达到|是)?).{0,8}?(\d{2})\s*(?:到|至|～|~|－|-)\s*(\d{2})\s*(?:度|℃)?/u);
    // A verified user's reading is a fact, NOT a diagnosis of the heater.
    // Never ask for a temperature already provided.
    const supplied=measured
      ? `实测水温已经是${measured[1]}到${measured[2]}度，`
      : '水温可能比设定值高，';
    return {
      answer: [
        '结论：'+supplied+'不能直接认定加热器故障；高室温、日晒与设备持续加热需分开判断，不应继续把设定温度当作实际水温。',
        '下一步：'+(measured?'先用独立温度计复核这次读数；':'先用独立温度计测量实际水温；')+
          '对照房间温度和加热器指示灯，并观察鱼的呼吸。若设备异常持续加热，按安全说明断电停用异常加热器，维持过滤及供氧；不要突然倒冷水或加冰急降温。',
        measured
          ? '追问（可选）：这时加热棒的加热指示灯还亮着吗？'
          : '追问（可选）：能否借一支独立温度计核实水温？',
      ].join('\n\n'),
      actionLabel:'核对已测水温与加热状态',
    };
  }
  if (observed==='filter_outage') {
    const namedCanister=/(?:森森|SUNSUN|SunSun).{0,12}(?:304\s?B|HW[- ]?304)/iu.test(question);
    const knownCanister=namedCanister||/桶滤|滤桶|外置过滤/u.test(question);
    const severalHours=/好几个小时|几个小时|\d+\s*(?:个)?小时/u.test(question);
    if(knownCanister){
      return {
        answer:[
          '结论：'+(namedCanister?'你说的是森森304B桶滤，':'你已经明确是桶滤，')+
          (severalHours?'停电好几个小时后':'停运后')+
          '不要把硝化菌理解成会立即全部死亡，但也不能保证滤材状态不受影响；恢复供电前先核查滤桶状况，不要盲目直接重启。',
          '下一步：先看滤桶积水是否有明显异味、进出水是否堵塞；根据这台桶滤的说明安全恢复运行，再观察出水与鱼的呼吸，有检测工具时检查氨和亚硝酸盐。不要同时大洗生物滤材。',
          '追问（可选）：滤桶内有没有明显臭味，或有水体浑浊异常？',
        ].join('\n\n'),
        actionLabel:'检查已知桶滤的停电状况',
      };
    }
    return {
      answer:[
        '结论：过滤器停了一整晚，不能不检查就认定可以直接重启；处理方式取决于过滤器类型和积水、滤材状况。',
        '下一步：先确认是外置桶滤、内置过滤还是海绵过滤，检查滤腔积水是否有明显异味、是否有堵塞；按设备说明处理后再安全恢复运行，确认出水及供氧正常。有条件时核对氨和亚硝酸盐，不要同时大洗全部生物滤材。',
        '追问（可选）：你用的是桶滤还是内置/海绵过滤？',
      ].join('\n\n'),
      actionLabel:'确认过滤器类型和停机状况',
    };
  }
  if (observed==='filter_noise') {
    if(/外挂|背挂|瀑布过滤|挂滤/u.test(question)
      && /晚上|夜间|睡觉|关灯|过夜|整夜|通宵/u.test(question)
      && /关掉|关机|关闭|停机|断电|停掉/u.test(question)){
      return {
        answer:[
          '结论：不建议把外挂过滤器每天晚上关掉、早上再开来消除噪声。长期反复停运会中断水体循环，也可能影响滤材供氧；目前没有该设备型号的证据支持这样使用。',
          '下一步：先保持过滤运行，在不拆机的情况下检查出水落差、水位和过滤器是否碰到缸壁或柜体；如果声音仍持续，按具体型号说明排查，不直接关一整晚。',
          '追问（可选）：外挂过滤器是什么型号，声音主要是出水声还是马达振动？',
        ].join('\n\n'),
        actionLabel:'保持过滤并排查噪声来源',
      };
    }
    const normalFlow=/出水正常|出水量正常|水流正常|流量正常/u.test(question);
    const weakFlow=/出水.{0,8}(?:变弱|减弱|越来越弱|小)|水流越来越弱/u.test(question);
    const alreadyPurged=/排过气|已排气|已经排气|排气后|排了气/u.test(question);
    const bubble=/吐气泡|气泡|吐泡|冒泡/u.test(question);
    const canister=/桶滤|滤桶|外置滤桶/u.test(question);
    const newDevice=/新买|刚买|刚装|新装/u.test(question);
    if(normalFlow||weakFlow||alreadyPurged) {
      return {
        answer:[
          '结论：'+(newDevice?'你说的是新装设备，':'')+
            (canister?'桶滤':'过滤器')+(normalFlow?'出水正常、':'')+
            (weakFlow?'出水已变弱、':'')+(alreadyPurged?'已经排过气但':'')+
            '仍有异响；这些现象不能直接证明叶轮损坏。',
          '下一步：先在不拆机的情况下，听声音来自滤桶马达附近还是柜体/软管共振，并检查设备是否稳固、进水口是否足够浸没。'+
            (bubble?'你还提到吐气泡，要观察气泡是否持续、进水管和接头是否有明显进气迹象。':'')+
            (alreadyPurged?'既然已经排气，不要反复让你做同一检查。':'')+
            '需要打开滤桶或检查叶轮时先断开电源，再按这款设备的说明操作；没有型号前不能给具体拆装步骤。',
          '追问（可选）：这款'+(canister?'桶滤':'过滤器')+'是什么品牌和型号？声音更像来自马达还是柜体共振？',
        ].join('\n\n'),
        actionLabel:'确认声音位置及设备型号',
      };
    }
    return {
      answer:[
        '结论：过滤器持续异响，还不能单凭噪声判断是积气、共振还是叶轮问题。',
        '下一步：先观察出水是否变弱、是否吐气泡，以及声音来自马达还是柜体；如需打开设备，先断开电源并遵循型号说明。',
        '追问（可选）：它出水正常吗？是否伴随吐气泡？',
      ].join('\n\n'),
      actionLabel:'区分出水、气泡和振动',
    };
  }
  if (observed==='missing_thermometer') {
    return {
      answer:[
        '结论：没有实际水温读数时不能把室温当成水温，也不宜猜测是否需要升温或降温。',
        '下一步：先观察鱼是否呼吸或活动异常，确认加热、过滤及供氧设备是否正常；暂不做大幅温度调整，能借到温度计时尽快测量实际水温，再和所养鱼种的要求比较。',
        '追问（可选）：目前鱼有没有浮头、趴底或其他异常？',
      ].join('\n\n'),
      actionLabel:'先检查鱼和设备状态',
    };
  }

  // Unresolved, source-unverified keeper questions: return an observable
  // first step and ONE distinguishing question without claiming species,
  // illness, Compatibility or treatment evidence. This remains answerMode=null.
  if (observed==='white_worms') {
    // The original forum user already told us the worms CRAWL ON GLASS.
    // Asking their location again was the first semantic divergence.
    // Keep observed position, distinguish shape next; never infer a parasite
    // identity, livestock safety or authorize blanket medicine from movement.
    const glassObserved=/玻璃|缸壁|缸窗/u.test(question)
      && /白虫|小白虫|白色小虫|白色虫|白色细线|小白线/u.test(question);
    const inWaterObserved=/水里|水中|水体/u.test(question)
      && /虫|小白线/u.test(question);
    const beforeFish=/还没放.{0,6}鱼|还未放.{0,6}鱼|还没入鱼|没有放鱼|没放鱼|放鱼前|入鱼前|后面入鱼|新开.{0,10}缸/u.test(question);
    // First-divergence: the user's question may concern EXISTING snails,
    // not the insect identity itself. Answer the safety decision first,
    // without claiming these unidentified worms are safe or parasitic.
    const existingSnailRiskAsked=/(?:缸(?:里|中|内)(?:的)?|养的|已有的?)螺/u.test(question)
      && /危险|危害|有害|伤害|影响|会死|受伤/u.test(question);
    if(glassObserved && existingSnailRiskAsked) return {
      answer:[
        '结论：缸里已有的螺是否会受到这些白色小虫影响，目前不能仅凭虫在缸壁上活动来判断；也不能保证完全无害。先不要因为不明白虫向整缸下药。',
        '下一步：先观察螺是否仍在正常爬行和取食，有无持续不动等明显变化；同时从缸外看虫体是细线状还是扁平片状。如有残饵可以清理，记录虫体数量变化，暂不盲目用药。',
        '追问（可选）：缸里的螺最近还能正常爬行吗？虫体是细线状还是扁平片状？',
      ].join('\n\n'),
      actionLabel:'观察已有螺和虫体形态',
    };
    if (glassObserved) return {
      answer:[
        '结论：你已经观察到白色小虫在缸壁或玻璃上活动；仅凭这个现象还不能判断虫的种类、是否有害或需不需要用药。',
        beforeFish
          ? '下一步：先从缸外看虫体是细长线状还是扁平片状、是否只在玻璃上移动；留意缸中有无残饵或明显污物。如果准备入鱼，先按正常流程确认过滤、水质及新缸状态，不因看到不明虫就直接下药。'
          : '下一步：先从缸外看虫体是细长线状还是扁平片状、是否只在玻璃上移动；同时观察已有鱼虾螺是否出现异常，不因看到不明虫就直接下药。',
        '追问（可选）：这些虫看起来是细长的线状，还是扁平的片状？',
      ].join('\n\n'),
      actionLabel:'观察虫体形状',
    };
    if (inWaterObserved) {
      const flashing=/蹭身|蹭擦|擦身|擦缸|蹭缸/u.test(question);
      return {
        answer:[
          '结论：你已说明白色小虫在水中游动'+(flashing?'，而且鱼昨天出现蹭身':'')+'；不能仅凭虫体颜色及游动方式认定寄生虫，但'+(flashing?'蹭身是需要继续检查的异常线索。':'仍需要看有无鱼体异常。'),
          '下一步：'+(flashing
            ? '先观察这条鱼是否仍反复蹭身，有无呼吸变快、身上白点或伤口；再从缸外观察小虫形状及是否附着鱼体。'
            : '先看虫体是细线状还是扁平状、是否附着鱼体，同时观察鱼有没有明显呼吸或游姿异常。')+
            '没有确认病因前，不因看到白虫就全缸下药。',
          flashing
            ? '追问（可选）：今天还在反复蹭身吗，有没有呼吸明显变快？'
            : '追问（可选）：有没有虫附着在鱼身上，或看到鱼呼吸明显异常？',
        ].join('\n\n'),
        actionLabel:flashing?'复查鱼的蹭身和呼吸':'区分游动和附着',
      };
    }
    return {
      answer:[
        '结论：发现白色小虫，还不能仅凭颜色判断是否为寄生虫或需要下药。',
        '下一步：先从缸外记录虫子的形状和活动位置，观察是否有虫附着在鱼身上或鱼出现明显异常；不要先对全缸投虫药。',
        '追问（可选）：虫主要是在水中游动、玻璃上爬，还是附在鱼身上？',
      ].join('\n\n'),
      actionLabel:'确认虫体位置与形状',
    };
  }
  if (observed==='plant_holes') {
    return {
      answer:[
        '结论：水草叶片发黄并出现破洞，还不能确定是养分不足、啃咬或老叶退化；不建议只凭这些现象马上补肥。',
        '下一步：先看破洞集中在老叶还是新叶、是叶面小针孔还是边缘不规则缺口，并留意最近有没有鱼虾啃食或光照、施肥变化。先维持现有养护，不要同时大幅调整肥料、灯光或用药；明显腐烂的组织可按日常养护处理。',
        '追问（可选）：破洞主要在老叶中间，还是叶缘或新叶？',
      ].join('\n\n'),
      actionLabel:'区分老叶与新叶受损',
    };
  }
  if (observed==='glass_swimming') {
    const afterChange=/刚换水|换水后|换了内置过滤|刚换过滤|换了过滤|换过滤后/u.test(question);
    const newFish=/新鱼|刚入缸|刚下缸|新入缸/u.test(question);
    if(afterChange){
      return {
        answer:[
          '结论：你已说明刚换水、又更换了内置过滤，部分鱼沿缸角反复冲游；水流改变或环境变化都值得检查，但不能直接判定病因。',
          '下一步：先观察新过滤器的出水是否直冲鱼聚集的缸角，以及换水前后水温是否有明显变化；留意异常鱼的呼吸、摄食及有没有明显蹭擦。若有检测工具，检查氨和亚硝酸盐，不因冲游就下药。',
          '追问（可选）：新过滤器的出水是不是正对着它们反复冲游的缸角？',
        ].join('\n\n'),
        actionLabel:'核对换水与出水变化',
      };
    }
    if(newFish){
      return {
        answer:[
          '结论：新鱼沿玻璃反复上下游，有可能与入缸适应或环境刺激有关。你已说它吃饭和呼吸正常，这是有用的观察，但还不能证明一定没有问题。',
          '下一步：先确认是否被其他鱼追赶、缸壁是否有明显反光，观察是否持续冲游，并留意摄食、呼吸有没有变化；暂不凭这一行为用药。',
          '追问（可选）：新鱼入缸多久了？它只在同一侧玻璃这样游吗？',
        ].join('\n\n'),
        actionLabel:'观察新鱼适应和玻璃反光',
      };
    }
    return {
      answer:[
        '结论：鱼一直贴玻璃来回游动，需要先区分普通往返游动与反复擦身，不能直接判断生病或应激。',
        '下一步：先观察是否有用身体蹭擦玻璃、呼吸急促、被其他鱼追赶，同时确认过滤出水和供氧正常；有明显喘气或伤口时优先处理安全问题，不先下药。',
        '追问（可选）：它是在玻璃旁来回游动，还是用身体反复蹭擦？',
      ].join('\n\n'),
      actionLabel:'区分往返游动与蹭擦',
    };
  }
  if (observed==='stocking') {
    return {
      answer:[
        '结论：40升只是水体大小，暂时不能据此给出可靠的具体养鱼名单，也不能保证任意小型鱼都能混养。',
        '下一步：先确定实际缸长和是否已有鱼；选择一个想养的候选鱼种后，再核对它的成体体型、活动空间、群养要求及环境条件。先不要因为“放得下”就入鱼。',
        '追问（可选）：你现在缸里有鱼吗？没有也可以直接说“空缸”。',
      ].join('\n\n'),
      actionLabel:'确认现有鱼与候选鱼',
    };
  }
  if (observed==='corydoras') {
    if(isRoutineCorySurfaceAirGulp(question)){
      const nightOnly=/只在晚上|只在夜间|关灯后|夜里才|晚上才/u.test(question);
      const daytimeOk=/白天状态健康|白天正常|白天很活跃|白天状态好/u.test(question);
      return {
        answer:[
          '结论：你说的是鼠鱼'+(nightOnly?'关灯后才到水面吸气':'到水面吸气')+'；仅凭这一动作不能确定水中缺氧，也不能保证它一定健康。',
          '下一步：先观察它是不是快速吸一口又回底层，记录有多频繁。'+(daytimeOk?'你已说明白天状态正常，重点留意这种情况是否改变，以及其他鱼是否也有异常。':'同时留意白天的游动、摄食和呼吸。')+'检查过滤出水及水面扰动是否正常；如果持续浮头、明显喘气或其他鱼同时异常，应优先排查供氧和水质。',
          '追问（可选）：它是偶尔吸一口就下来，还是连续待在水面附近？',
        ].join('\n\n'),
        actionLabel:'记录上浮吸气频率',
      };
    }
    const surfaceResident=/一条鼠鱼|这条鼠鱼|单条鼠鱼/u.test(question)
      && /经常|一直|总是/u.test(question)
      && /水面附近|水面上|贴水面|停在水面/u.test(question);
    if(surfaceResident){
      const aerationProvided=/已有气泵|已经有气泵|有气泵|海绵过滤/u.test(question);
      const waterReadingsProvided=/氨.{0,12}亚硝酸盐.{0,12}(?:零|0)|(?:氨|亚硝酸盐).{0,18}测.{0,4}零/u.test(question);
      return {
        answer:[
          '结论：你已经观察到一条鼠鱼经常待在水面附近；这不等同于普通上下游动，单靠位置也不能确定它缺氧或生病。',
          '下一步：先记录它是短暂到水面吞气后返回底层，还是长时间停留，并观察呼吸频率和食欲。'+
            (aerationProvided?'你已配有气泵和海绵过滤，先确认现有设备实际工作及水面是否有扰动，不必默认再加一台。':'同时检查过滤和水面扰动是否正常。')+
            (waterReadingsProvided?'你已说明氨和亚硝酸盐测为零，继续留意其他水质或鱼体异常，不要把测值当作已经解释了行为。':'若可检测，核对氨和亚硝酸盐读数。')+
            '如果持续喘气或多条鱼同时浮头，应优先检查供氧和水质。',
          '追问（可选）：它是吸一口就返回底层，还是长时间停在水面？',
        ].join('\n\n'),
        actionLabel:'观察单条鼠鱼在水面的停留方式',
      };
    }
    return {
      answer:[
        '结论：鼠鱼上下游动不能单独判断正常或生病，要先区分偶尔上浮与持续异常冲游。',
        '下一步：先观察它是偶尔上来又下去，还是持续急游并伴随呼吸急促、趴底等异常；确认过滤出水和供氧正常。没有其他症状时不要仅凭这一个动作下药。',
        '追问（可选）：它是偶尔上浮，还是几乎不停地上下冲？',
      ].join('\n\n'),
      actionLabel:'区分偶尔与持续异常游动',
    };
  }
  // Generic '灯鱼' is not one scientific-species identity. A known named
  // red/neon/cardinal tetra must go through reviewed Species facts instead.
  if (/灯鱼/u.test(question)
    && /群游|群居|群养|群体|多少条|几条|几只|十条|多少只/u.test(question)
    && extractAquariumSpeciesIds(question).length===0) {
    return {
      answer:[
        '结论：仅说“灯鱼”还不能确定应该养几条；不同具体鱼种的群游需求不能套同一个固定数量。',
        '下一步：先确认具体灯鱼名称和鱼缸大小；在判断是否增鱼之前，还应核对空间和现有生物，不能仅凭群游数量判断能否加鱼。',
        '追问：你指的是红绿灯鱼、宝莲灯鱼，还是其他灯鱼？',
      ].join('\n\n'),
      actionLabel:'补充具体灯鱼名称',
    };
  }

  // The current Care08 light-adjustment action is pending professional
  // review, and the question has no admitted source for a universal number.
  // Therefore state uncertainty and ask a single relevant question; do not
  // turn a low-score retrieval match into an authorized lighting schedule.
  if (/(?:水草缸|草缸|水草).{0,20}(?:开灯|灯照|光照|灯光|照明)/u.test(question)
    && /多久|几小时|多少小时|多长|每天|合适|可以吗|应该/u.test(question)) {
    return {
      answer:[
        '结论：目前没有足够的已审核资料，能据此给所有水草缸指定一个固定开灯时长；即使你提到一个小时数，也不能直接断言合适。',
        '下一步：先记录现有灯光时长、是否受到阳光直射，并观察水草生长和藻类变化；不必为了一个未经核实的数字突然调整照明。',
        '追问：你目前每天开灯多久？还没有设置也可以直接说。',
      ].join('\n\n'),
      actionLabel:'补充当前照明安排',
    };
  }
  return null;
};
