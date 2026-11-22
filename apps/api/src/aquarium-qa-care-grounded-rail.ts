import { canonicalAquariumRetrievalIndex } from '../../../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../../../src/data/careGuideVersionManifest.generated';

// Source-grounded safety rail for five ALREADY evidenced Care topics.
// It deliberately does not claim to verify arbitrary model output. We
// instead avoid accepting any novel generated biological cause or treatment
// in these narrowly identified high-stakes answer contexts.
// Original/current Guide SHA + direct_answer/executable units are mandatory.
type Unit = Readonly<{id:string;content:string;authorityUse:string;executionStatus:string}>;
export type CareGroundedAnswer = Readonly<{
  conclusion:string;reasons:string[];nextSteps:string[];
}>;
const eligibleGuides = new Set(['care_18','care_09','care_19','care_21','care_10']);
const matchingQuestion = (guide:string,q:string) => {
  switch(guide) {
    case 'care_18': return /追咬|啄|打架|抢地盘/.test(q)
      && !/(?:已经|现在|目前)?(?:不再|没有|停止|已停止).{0,5}(?:追咬|追逐|啄|打架)/u.test(q);
    case 'care_09': return /浮头|喘|呼吸急/.test(q)
      && !/(?:已经|现在|目前)?(?:不再|没有|不|没再|停止).{0,5}(?:浮头|喘|呼吸急)/u.test(q);
    case 'care_19': return /生化|陶瓷环|滤材|(?:滤棉|过滤棉).{0,14}(?:洗|冲|清理)|(?:洗|冲|清理).{0,14}(?:滤棉|过滤棉)/.test(q)
      && !/(?:不是|并非|非).{0,6}生化|(?:纯|只是|仅有).{0,6}(?:机械滤棉|预滤棉)/u.test(q);
    case 'care_21': return /换水|更换.{0,3}缸水/.test(q);
    case 'care_10': return /白点|白色.{0,3}(?:斑|点)|盐粒/.test(q)
      && !/(?:不是|并非).{0,6}鱼身白点|(?:玻璃|缸壁).{0,6}(?:水垢|白点)/u.test(q);
    default: return false;
  }
};
export const composeCurrentGuideCareAnswer = (
  question:string,context:readonly Unit[],
): CareGroundedAnswer|null => {
  const summary= context.find(u=>/^care:care_\d+:summary$/.test(u.id)
    && u.authorityUse==='direct_answer');
  if(!summary)return null;
  const guide=summary.id.split(':')[1];
  if(!eligibleGuides.has(guide)||!matchingQuestion(guide,question))return null;
  const manifest=careGuideVersionManifest[guide as keyof typeof careGuideVersionManifest];
  if(!manifest)return null;
  const original=canonicalAquariumRetrievalIndex.find(u=>u.id===summary.id);
  if(!original||original.content!==summary.content||
    original.metadata.careGuideTextSha256!==manifest.textSha256)return null;

  const valid=(id:string,requireExecutable=true)=>{
    const u=context.find(x=>x.id===id&&x.authorityUse==='direct_answer');
    const source=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
    return u&&source&&u.content===source.content
      &&source.metadata.careGuideTextSha256===manifest.textSha256
      &&source.metadata.authorityUse==='direct_answer'
      &&(!requireExecutable||(u.executionStatus==='executable'&&source.metadata.executionStatus==='executable'))
      ?u:undefined;
  };
  switch(guide){
    case 'care_18': {
      const action=valid('care:care_18:immediate:1');
      if(!action||!summary.content.includes('不能只凭追咬断言是领地争斗'))return null;
      return {
        conclusion:'持续追咬并伴随受伤时需要立即干预，不能仅凭追咬断定是领地争斗。',
        reasons:['不能仅凭追咬断定领地争斗；需要核对鱼种、体型差异、鱼缸空间及近期入缸变化。'],
        nextSteps:[action.content],
      };
    }
    case 'care_09': {
      const action=valid('care:care_09:immediate:1');
      if(!action||!summary.content.includes('不要仅凭浮头就断定病因'))return null;
      return {
        conclusion:'鱼群浮头大口喘气是需要立即处理的异常，但不能只凭浮头认定单一病因。',
        reasons:['可能和溶氧不足、氨、亚硝酸盐等水质问题或鳃部问题有关。'],
        nextSteps:['先检查气泵和供氧是否正常，立即开启打氧并改善水面扰动。'],
      };
    }
    case 'care_19': {
      const avoid=valid('care:care_19:avoid:1');
      const action=valid('care:care_19:immediate:2');
      const unplug=valid('care:care_19:immediate:1');
      const fullCleaning=/(?:过滤器|滤盒).{0,16}(?:怎么|如何|应该).{0,10}(?:清洗|清洁)|过滤器.{0,10}滤材.{0,10}清洗/u.test(question);
      if(!avoid||!action||!avoid.content.includes('禁止用自来水直接冲洗生化陶瓷环'))return null;
      // This Guide explicitly distinguishes biological foam from *independent*
      // mechanical pre-filter foam. A bare "滤棉" is not a diagnosis of media type.
      if(/滤棉|过滤棉/u.test(question) && !/陶瓷环|生化|滤材/u.test(question)){
        return {
          conclusion:'滤棉能否用自来水洗，要先确认它只做机械过滤，还是也承担生物过滤；不能一概而论。',
          reasons:['兼任生物过滤的滤棉应尽量保留菌群；独立纯机械预滤棉可以按设备说明清洁。'],
          nextSteps:[action.content],
        };
      }

      return {
        conclusion:'不能直接用自来水冲洗生化陶瓷环，先区分生物滤材与纯机械滤棉。',
        reasons:['需要保护生物过滤介质的菌群；兼任生物过滤的滤棉应在原缸旧水中轻轻漂洗。'],
        nextSteps:fullCleaning && unplug
          ? [unplug.content,action.content,'不要用自来水直接冲洗生化陶瓷环。']
          : ['先在原缸水中轻轻漂洗生物滤材；不要用自来水直接冲洗陶瓷环。'],
      };
    }
    case 'care_21': {
      const action=valid('care:care_21:immediate:2');
      if(!action||!summary.content.includes('频率和比例应结合鱼种、密度'))return null;
      return {
        conclusion:'日常换水没有适用于所有鱼缸的固定比例，要按实际水质和饲养条件决定。',
        reasons:['应结合鱼种、密度与水质检测结果决定本次更换量，不按固定比例照搬。'],
        nextSteps:['先记录硝酸盐、氨、亚硝酸盐等指标，再结合鱼种、密度和实际水质判断换水量。'],
      };
    }
    case 'care_10': {
      const action=valid('care:care_10:avoid:2');
      if(!action||!summary.content.includes('白点外观不能单独确诊'))return null;
      return {
        conclusion:'鱼身白点可能提示白点病，但不能凭外观直接确诊。',
        reasons:['必要时通过湿片（皮肤或鳃）进一步确认；仅凭外观不能确定具体病因。'],
        nextSteps:[action.content],
      };
    }
    default: return null;
  }
};
