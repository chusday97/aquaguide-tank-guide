/**
 * Aqua RAG M0 #09: first useful action for an ordinary keeper who reports
 * *mild* water cloudiness, healthy-appearing fish and no water test kit.
 *
 * No biological diagnosis, numeric water-change/dose prescription, citation,
 * or approval of still-pending Care04 content. Not a general cloudiness
 * router, nor a substitute for respiratory/electrical/chemical triage.
 */
export const composeMildCloudyWaterWithoutTestKit = (question:string):string|null=>{
 const q=question.trim();
 if(q.length>150 || !/鱼缸|缸水|缸里|水族箱/u.test(q))return null;
 const mildCloudiness=
   /(?:鱼缸|缸水|缸里|水体|水).{0,10}(?:有点|稍微|轻微|略微).{0,5}(?:浑浊|发浑|变浑|浑)/u.test(q)
   ||/(?:鱼缸|缸水|缸里|水体|水).{0,10}(?:轻度浑浊|略浑)/u.test(q);
 const apparentlyOkay=/(?:鱼|鱼儿|鱼群).{0,8}(?:状态正常|呼吸正常|看着正常|看起来正常|活动正常|游动正常|正常|没有异常|没异常)/u.test(q);
 const noKit=/(?:没有|没买|没准备|没带|无).{0,7}(?:测试剂|试剂|水质检测|水质测试|检测工具|测试工具|测水工具)/u.test(q);
 if(!mildCloudiness||!apparentlyOkay||!noKit)return null;
 // New or obvious danger cannot be downgraded to a routine observation.
 if(/很浑|非常浑|严重浑|突然|剧烈|发臭|臭味|异味|腐臭|腥臭|奶白|发白|像牛奶|绿水|变绿|大面积|水质崩|浮头|喘气|呼吸急|呼吸困难|翻肚|侧翻|失衡|不吃|拒食|死亡|死鱼|死了|受伤|发病|白点|鱼不正常|鱼并不正常|鱼不是正常|状态异常|精神差|漏电|冒烟|烧焦|插座进水|药|除藻剂|消毒|剂量|浓度|加盐|治疗|混养|新鱼|加鱼|换鱼|鱼要入缸|测出|检测到|读数|已经测|测得|测试结果|氨高|亚硝酸盐高/u.test(q))return null;
 return [
  '结论：鱼缸只是有点浑、你看到鱼目前状态正常，又没有水质测试剂时，可以先做不依赖仪器的基础排查；但不能只凭水色断定水质安全或判断是哪一种原因。',
  '下一步：先从缸外观察鱼的呼吸、游姿和进食是否与平时一致；确认过滤正常出水、水面有扰动。检查是否有明显残饵，发现时可温和清理，并留意水是否继续变浑。没有测试剂也能先完成这些观察。',
  '注意：不要仅因为轻微浑浊就盲目大幅换水、大洗全部生物滤材或加药。若鱼开始浮头、急促喘气、水明显变浑或出现异味，应立即升级排查，并在能检测时核对氨和亚硝酸盐。',
  '追问（可选）：最近是否刚换水、洗过过滤器或喂得比较多？',
 ].join('\n\n');
};
