import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../../../src/data/careGuideVersionManifest.generated';

type Unit=Readonly<{id:string;content:string;authorityUse:string;executionStatus:string}>;
export type RoutineCareDraft=Readonly<{conclusion:string;reasons:string[];nextSteps:string[]}>;
// Model-outage copy for four *existing* common procedures. Authority is never
// upgraded: only accept current, matching directly available Guide excerpts.
// Version-matched does NOT mean professionally signed off.
// This is preliminary low-risk guidance, not medical diagnosis or a treatment.
export const composeCurrentRoutineCareOutage=(
  q:string,context:readonly Unit[],
):RoutineCareDraft|null=>{
  const urgent=/浮头|大口喘|呼吸急|死亡|药|下盐|盐疗|严重|外伤|受伤|出血|追咬|打架|烂鳍|濒死|急救|剂量|浓度/u.test(q);
  if(urgent)return null;
  const guide=(id:string,required:string[])=>{
    const manifest=careGuideVersionManifest[id as keyof typeof careGuideVersionManifest];
    if(!manifest)return false;
    return required.every(part=>{
      const key='care:'+id+':'+part;
      const actual=context.find(unit=>unit.id===key&&unit.authorityUse==='direct_answer');
      const source=canonicalAquariumRetrievalIndex.find(unit=>unit.id===key);
      return Boolean(actual&&source&&actual.content===source.content
        &&source.metadata.authorityUse==='direct_answer'
        &&source.metadata.careGuideTextSha256===manifest.textSha256
        &&(!/^(?:immediate|next):/u.test(part)
          ||(actual.executionStatus==='executable'&&source.metadata.executionStatus==='executable')));
    });
  };

  // Six observed keeper wordings had already-present Guide knowledge that
  // missed lexical admission or lost the relevant first action. Use only
  // current, in-context, eligible Guide snippets; no invented algae taxonomy,
  // microbiology diagnosis, treatment, light-hour number or water-change ratio.
  const cloudyWater=/^(?:(?:缸水|鱼缸水|鱼缸|水体).{0,16}(?:发黄|变黄|异味|有味|发臭|浑|发白|变白)|水.{0,12}(?:突然变得很浑|突然变浑|变得很浑))/u;
  const changedFilterAndWhite=/换(?:了|过|完)?(?:过滤棉|滤棉|滤材).{0,12}(?:鱼缸|缸水|水).{0,6}(?:发白|变白|浑)/u.test(q);
  if((cloudyWater.test(q)||changedFilterAndWhite)
    &&guide('care_04',['summary','immediate:1','avoid:1'])
    &&context.some(u=>u.id==='care:care_04:summary'&&u.content.includes('不能仅凭水色和气味认定为细菌暴发'))
    &&context.some(u=>u.id==='care:care_04:immediate:1'&&u.content.includes('先检查鱼的呼吸与过滤供氧'))){
    return {
      conclusion:changedFilterAndWhite
        ? '换滤棉后水发白，先排查过滤与供氧，不能直接断定硝化系统已经崩溃。'
        : '水体突然浑浊、发黄或有异味需要检查，但不能仅凭颜色或气味确定水质崩溃。',
      reasons:[changedFilterAndWhite
        ? '当前指南提示应核对近期是否清洗或更换滤材，同时区分悬浮颗粒、残饵及过滤异常。'
        : '现有水质指南指出，残饵、悬浮颗粒和过滤供氧异常都可能与浑浊或异味有关，不能凭外观确认原因。'],
      nextSteps:[
        '先观察鱼是否浮头、呼吸急促，确认过滤出水、气泵和水面扰动正常；若发现残饵及时清走。',
        changedFilterAndWhite
          ? '检查滤棉是否整块更换及过滤是否恢复；有检测工具时核对氨和亚硝酸盐。不要马上停过滤或大洗生物滤材。'
          : '有检测工具时记录氨、亚硝酸盐；根据鱼的状态和实测结果决定是否换水，不套用固定换水比例。',
      ],
    };
  }
  if(/(?:玻璃)?缸壁.{0,12}(?:褐色|棕色).{0,8}(?:粉末|粉|膜)|(?:褐色|棕色).{0,9}(?:粉末|粉|膜).{0,10}(?:缸壁|玻璃)/u.test(q)
    &&guide('care_08',['summary','immediate:1'])
    &&context.some(u=>u.id==='care:care_08:summary'&&u.content.includes('棕色粉状薄膜常见于硅藻'))){
    return {
      conclusion:'缸壁褐色粉状附着物可能是藻膜，不能只看颜色确定藻种。',
      reasons:['现有指南区分了缸壁粉状薄膜与叶片上的黑色刷状附着物，清理方法不同。'],
      nextSteps:['先确认是玻璃还是亚克力，用适合材质的工具轻柔清理观赏面并移走藻屑；留意是否夹砂刮伤。','记录光照与残饵变化，观察清理后藻膜是否再次出现。'],
    };
  }
  if(/(?:水草|叶片|沉木).{0,12}(?:黑色毛毛|黑毛|黑色刷状|黑色丝状)|(?:黑色毛毛|黑毛).{0,8}(?:水草|叶片)/u.test(q)
    &&guide('care_08',['summary','immediate:2'])
    &&context.some(u=>u.id==='care:care_08:immediate:2'&&u.content.includes('只修剪严重附藻的旧叶'))){
    return {
      conclusion:'水草上黑色毛状附着物可能是丝状藻，先确认范围，不必直接把水草全部拔除。',
      reasons:['现有指南指出叶片和沉木上的黑色刷状附着物与缸壁棕色粉膜不同，不能只凭外观定种。'],
      nextSteps:['先手动清理可移除的附着物；仅对严重覆盖且无法清理的旧叶适度修剪，保留健康叶片。','记录光照和残饵，观察是否继续扩散；不要为去除附着物把健康叶片全部剪光。'],
    };
  }
  if(/(?:鱼缸|缸里|水草缸|缸).{0,10}(?:灯|照明|光照).{0,10}(?:开太久|照太久|开过久|开久了|太长).{0,12}(?:长藻|生藻|藻)|(?:长藻|生藻).{0,12}(?:灯|照明|光照).{0,6}(?:太久|过长)/u.test(q)
    &&guide('care_08',['summary','immediate:3'])
    &&context.some(u=>u.id==='care:care_08:immediate:3'&&u.content.includes('不套用每天固定五六小时开灯'))){
    return {
      conclusion:'灯开太久可能促使藻类扩散，但不能只凭这一点断定唯一原因。',
      reasons:['现有指南要求同时核对直射日光、喂食、残饵与水草生长，而不是套用统一开灯小时数。'],
      nextSteps:['先记录每天实际开灯时长、是否被太阳直射，以及藻类长在缸壁还是叶片；按原有水草与鱼的需要逐步调整光照并清理残饵。','不要突然全缸长期遮光，也不要仅为除藻直接添加鱼虾螺。'],
    };
  }

  if(/(?:新缸|新鱼缸|刚开(?:的)?缸).{0,14}(?:只有过滤器|装了过滤|有过滤).{0,12}(?:养鱼|入鱼|放鱼|可以吗|能吗)/u.test(q)
    &&guide('care_03',['summary','immediate:1','avoid:1'])
    &&context.some(u=>u.id==='care:care_03:summary'&&u.content.includes('生物过滤也可能尚未建立'))){
    return {
      conclusion:'新缸只有过滤器不能证明已经可以放鱼；过滤运行和生物过滤建立是两回事。',
      reasons:['即使水清澈，现有开缸指南也要求依据氨、亚硝酸盐等变化判断是否适合入鱼，而不是只看设备或天数。'],
      nextSteps:['先处理新水除氯，保持过滤及供氧持续运转；暂不急着入鱼。','有检测条件时连续记录氨、亚硝酸盐和硝酸盐的变化，再核对目标鱼种的环境需求，不靠固定开缸天数判断。'],
    };
  }
  if(/(?:鱼缸|缸里|水族箱).{0,14}(?:底砂|底床|沙子|砂).{0,12}(?:太脏|很脏|脏了).{0,12}(?:翻缸|重开|全洗|重铺)|(?:底砂|底床).{0,8}(?:太脏|很脏).{0,8}(?:翻缸|重开)/u.test(q)
    &&guide('care_21',['summary','immediate:2'])
    &&context.some(u=>u.id==='care:care_21:immediate:2'&&u.content.includes('避免深翻全部底床'))){
    return {
      conclusion:'底砂脏不代表必须翻缸，先做局部表层清洁更合适。',
      reasons:['现有换水清洁指南建议轻柔移除可见污物，避免无依据地深翻全部底床或扰动生物过滤。'],
      nextSteps:['先用适用的吸污工具轻柔吸走表层残饵和可见污物，避免同时彻底翻动整缸底砂。','留意鱼的呼吸与水质变化；是否需要换水及更换量应依缸况和检测结果判断，不统一套比例。'],
    };
  }
  if(/鱼缸.{0,10}(?:一天|每天|每日).{0,7}(?:开灯|照明|光照).{0,12}(?:几个小时|多少小时|多久)|鱼缸.{0,10}(?:开灯|光照).{0,8}(?:一天|每天).{0,9}(?:几个小时|多少小时|多久)/u.test(q)
    &&guide('care_08',['summary','immediate:3'])
    &&context.some(u=>u.id==='care:care_08:immediate:3'&&u.content.includes('不套用每天固定五六小时开灯'))){
    return {
      conclusion:'没有适用于所有鱼缸的固定开灯小时数，先看鱼种、水草和现有光照。',
      reasons:['现有养护指南要求结合直射阳光、藻类变化和水草长势调整，不把某个小时数套给所有缸。'],
      nextSteps:['先记录你现在每天实际开灯时长、是否有阳光直射，以及水草和藻类的变化。','根据实际水草与鱼种需要逐步调整，不要为了追求固定数字突然长时间全缸遮光。'],
    };
  }
  // The existing outage Guide contains a specifically executable step to
  // restore necessary aeration and re-check equipment. This is not a blanket
  // permission to restart a filter whose media stood stagnant overnight.
  if(/(?:停电|断电|没电).{0,18}(?:增氧泵|打氧泵|气泵|充氧泵).{0,12}(?:不转|停转|没反应|不工作|不运转|停了|没动|无反应)/u.test(q)
    &&guide('care_05',['immediate:2','next:1'])
    &&context.some(u=>u.id==='care:care_05:immediate:2'&&u.content.includes('优先恢复安全供电与供氧'))
    &&context.some(u=>u.id==='care:care_05:next:1'&&u.content.includes('逐项确认加热、过滤、水泵及供氧是否恢复'))){
    return {
      conclusion:'停电后增氧泵不转，应优先确认必要供氧能否安全恢复；不能仅凭停转就断定鱼已经缺氧。',
      reasons:['现有停电指南要求核对气泵、过滤和水面气体交换，并观察鱼的呼吸状态。'],
      nextSteps:[
        '先观察鱼是否浮头、呼吸急促，检查过滤出水及水面气体交换；有安全备用电源时优先恢复必要供氧，复电后逐项确认气泵和过滤是否正常运转。',
        '如果必要供氧仍无法恢复或鱼持续异常，及时寻求对应鱼种的应急指导。',
      ],
    };
  }
  if(/(?:鱼缸|缸水|水面|水体).{0,13}(?:泡沫|起泡|泡泡|浮膜)/u.test(q)
    && !/绿豆汤|绿水|绿汤|水.{0,7}(?:变绿|发绿)/u.test(q)
    &&guide('care_06',['summary','avoid:1'])){
    return {
      conclusion:'水面有泡沫不一定代表缺氧或污染，先分清正常泡巢和异常污泡。',
      reasons:['现有养护指南指出，部分气泡来自过滤或换水，斗鱼等也可能出现正常泡巢。'],
      nextSteps:['先观察鱼是否呼吸急促，并查看泡沫位置、有无异味或残饵；没有判断清楚前不要把泡沫全部搅散或加入清洁剂。'],
    };
  }
  if(/(?:鱼缸|缸|水草|缸壁|水族箱).{0,15}(?:褐藻|棕藻|褐色藻|棕色藻)/u.test(q)
    &&guide('care_08',['summary','immediate:1','avoid:1'])){
    return {
      conclusion:'先辨别是棕色粉状藻膜还是黑色刷状附着物；仅凭颜色不能确认藻种。',
      reasons:['现有指南指出，缸壁棕色粉状薄膜常见于硅藻，和黑毛藻等附着物的处理方式不同。'],
      nextSteps:['先检查附着位置、缸壁材质及鱼的状态；确认材质后轻柔清除观赏面的藻膜，记录光照与残饵，不要直接下除藻药或新增清洁鱼。'],
    };
  }
  if(/(?:刚买|新买|新到).{0,12}(?:鱼|斗鱼|孔雀鱼|金鱼|灯鱼).{0,14}(?:隔离|观察)|(?:新鱼|刚买的鱼).{0,12}(?:隔离|观察)/u.test(q)
    &&guide('care_01',['summary','immediate:3'])){
    return {
      conclusion:'新买的鱼应先安排合适的隔离观察，不建议未经核对就直接放进原有鱼群。',
      reasons:['运输袋与接收缸的水温和水质可能不同，直接混入主缸还需要核对鱼种及混养条件。'],
      nextSteps:['先准备过滤、供氧和水质稳定且适合该鱼种的隔离容器，观察鱼的呼吸与游姿；不要把运输袋水直接倒进主缸。'],
    };
  }
  if(/(?:喂鱼|给鱼喂|投喂|喂食).{0,15}(?:喂多|喂太多|过量|多了|过头)|喂多了.{0,8}(?:饲料|鱼食)|(?:饲料|鱼食).{0,8}(?:沉到(?:底部|缸底)|沉底)/u.test(q)
    &&guide('care_04',['summary','immediate:1'])){
    return {
      conclusion:'喂多了先处理看得见的残饵，不要仅因一次喂多就断言水质已经崩溃。',
      reasons:['现有养护指南要求结合残饵、鱼的呼吸、过滤和实测水质判断，不能靠猜测确定原因。'],
      nextSteps:['先清理可见残饵，确认过滤和供氧正常，并观察鱼是否呼吸急促；有检测工具时再核对氨与亚硝酸盐，不套用固定停食天数。'],
    };
  }
  return null;
};
