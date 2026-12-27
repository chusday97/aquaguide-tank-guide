import { fishData } from '../../../data/fishData';
import { careGuideVersionManifest } from '../../../data/careGuideVersionManifest.generated';
import { canonicalAquariumRetrievalIndex, getFishRetrievalAliases } from './retrieval.index';
import type {
  AquariumExternalRetrievalPolicy,
  AquariumQaDomainDecision,
  AquariumQaRisk,
  AquariumRetrievalFilter,
  AquariumRetrievalUnit,
} from './retrieval.types';

export type AquariumKeywordSearchResult = {
  unit: AquariumRetrievalUnit;
  score: number;
  matchedTerms: string[];
};

export type AquariumBaselineRoute = {
  domainDecision: AquariumQaDomainDecision;
  risk: AquariumQaRisk;
  requiresClarification: boolean;
  filters: AquariumRetrievalFilter;
  externalFallback: AquariumExternalRetrievalPolicy;
  speciesIds: string[];
};

const normalize = (value: string) => value
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[\s\u3000]+/g, ' ')
  .trim();

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const queryIncludesAlias = (normalizedQuery: string, normalizedAlias: string) => {
  if (!normalizedAlias) return false;
  const isAsciiAlias = /^[a-z0-9][a-z0-9 .+\-]*$/i.test(normalizedAlias);
  // The short aquatic-plant alias must not match the unrelated place name.
  if (normalizedAlias==='莫斯') return /莫斯(?!科)/u.test(normalizedQuery);
  if (!isAsciiAlias) return normalizedQuery.includes(normalizedAlias);
  const pattern = escapeRegex(normalizedAlias).replace(/\\ /g, '\\s+');
  return new RegExp('(?:^|[^a-z0-9])' + pattern + '(?=$|[^a-z0-9])', 'i').test(normalizedQuery);
};

const aquariumLexicalExpansionRules: Array<{ pattern: RegExp; additions: string }> = [
  { pattern: /新买.*鱼|鱼.*到家/, additions: '入缸 过水 定水' },
  { pattern: /新鱼.{0,4}(?:刚|才)?到家/, additions: '新买的鱼到家入缸 过水 定水' },
  { pattern: /刚开.*鱼?缸|新鱼缸.*(?:消化|硝化)/, additions: '开缸 养水 建立硝化系统' },
  // Keeper shorthand for Care19 filter foam; reuse the CURRENT canonical
  // media-cleaning vocabulary, never infer a foam's biological role.
  { pattern: /(?:滤棉|过滤棉).{0,16}(?:洗|冲|清理|自来水)|(?:洗|冲|清理|自来水).{0,16}(?:滤棉|过滤棉)/u,
    additions:'清洗过滤器滤材 滤棉用途 生物过滤 机械过滤 原缸旧水 不能一概而论' },

  { pattern: /发白.*浑|浑.*味|白浑|米汤.*白|牛奶.*白|发百变混|还臭|腥味/, additions: '发白 变浑浊 发臭 白浊 异味 水质' },
  // Proven keeper questions missed exact current Care04/08 summaries/actions
  // at low lexical scores. These are observation-to-existing-text synonyms,
  // NOT new diagnoses, universal treatments or changes to source authority.
  { pattern: /(?:缸水|鱼缸水|鱼缸|水体).{0,10}(?:发黄|变黄|有味|异味|发臭|有臭味)|水.{0,9}(?:突然变得很浑|突然变浑|变得很浑).{0,12}鱼正常|换(?:了|过|完)?(?:过滤棉|滤棉|滤材).{0,12}(?:鱼缸|缸水).{0,6}(?:发白|变白|浑)/u,
    additions: '鱼缸水突然发白浑浊或有异味 先检查鱼的呼吸与过滤供氧 检测氨亚硝酸盐并核对水源' },
  { pattern: /(?:玻璃)?缸壁.{0,12}(?:褐色|棕色).{0,8}(?:粉末|粉|膜)|(?:褐色|棕色).{0,9}(?:粉末|粉|膜).{0,10}(?:缸壁|玻璃)/u,
    additions: '玻璃上的棕色粉状薄膜 先确认缸壁材质再轻柔清除藻膜' },
  { pattern: /(?:水草|叶片|沉木).{0,12}(?:黑色毛毛|黑毛|黑色刷状|黑色丝状)|(?:黑色毛毛|黑毛).{0,8}(?:水草|叶片)/u,
    additions: '叶片沉木上的黑色刷状附着物 只修剪严重附藻的旧叶并移出藻屑' },
  { pattern: /(?:鱼缸|缸里|水草缸|缸).{0,10}(?:灯|照明|光照).{0,10}(?:开太久|照太久|开过久|开久了|太长).{0,12}(?:长藻|生藻|藻)|(?:长藻|生藻).{0,12}(?:灯|照明|光照).{0,6}(?:太久|过长)/u,
    additions: '复查光照投喂和营养盐后再调整 记录近期光照时长' },

  { pattern: /新开.{0,6}缸|(?:硝化菌|生物过滤).{0,12}(?:没养好|还没|未建立)/, additions: '新缸 开缸 养水 硝化系统 氨 亚硝酸盐' },
  { pattern: /养水.{0,12}(?:几天|多久|多少天|什么时候|何时).{0,8}(?:下鱼|放鱼|入鱼|进鱼)/u, additions: '新鱼缸开缸养水 建立硝化循环 验证硝化循环再分批放鱼 氨 亚硝酸盐' },
  { pattern: /(?:新缸|新鱼缸|刚开(?:的)?缸).{0,14}(?:只有过滤器|装了过滤|有过滤).{0,12}(?:养鱼|入鱼|放鱼|可以吗|能吗)/u,
    additions: '新缸即使水很清澈生物过滤也可能尚未建立 除氯后持续运行过滤与供氧 不要因为水变透明就入鱼' },
  { pattern: /(?:鱼缸|缸里|水族箱).{0,14}(?:底砂|底床|沙子|砂).{0,12}(?:太脏|很脏|脏了).{0,12}(?:翻缸|重开|全洗|重铺)|(?:底砂|底床).{0,8}(?:太脏|很脏).{0,8}(?:翻缸|重开)/u,
    additions: '日常换水频率和比例应结合鱼种密度 轻柔吸走表层残饵和可见污物 避免深翻全部底床' },
  { pattern: /鱼缸.{0,10}(?:一天|每天|每日).{0,7}(?:开灯|照明|光照).{0,12}(?:几个小时|多少小时|多久)|鱼缸.{0,10}(?:开灯|光照).{0,8}(?:一天|每天).{0,9}(?:几个小时|多少小时|多久)/u,
    additions: '留意光照时间残饵和水质记录 复查光照投喂和营养盐后再调整 不套用每天固定五六小时开灯' },

  { pattern: /翻肚子|倒过来.{0,6}翻|游.{0,8}又倒/, additions: '肚子朝天 漂浮 沉底翻滚 浮力异常' },
  { pattern: /鳞片.{0,8}(?:立起来|立起|翘|炸)|像.{0,3}松果|肚子.{0,4}(?:胀|鼓)/, additions: '炸鳞 腹水 松果 水肿' },
  { pattern: /蹭(?:石|木|沉木)|甩身|擦身/, additions: '擦身 蹭石 甩身 体表刺激' },
  { pattern: /浮头|大口喘|水面.*吸气|水面.{0,6}喘气|(?<!没)(?<!没有)(?:在|挤在|贴着|浮在|靠近|聚在)水面(?:上|附近)?(?:又|还|一直|不停|突然)?喘(?:气)?|鱼都.{0,16}喘气|嘴巴.*一张|鳃动.*快|喘得.*厉害/, additions: '浮头 大口喘气 鱼群浮头大口喘气 呼吸急促 供氧 打氧' },
  { pattern: /白点|白典|撒了盐|盐.*一粒/, additions: '小白点 白点病 盐粒' },
  { pattern: /(?:尾巴|鱼尾|鱼鳍).*(?:发白|白白|烂|裂|缺口)/, additions: '烂尾 烂鳍 鱼鳍裂开 边缘发白腐烂' },
  { pattern: /追咬|打架|追着啄|互殴|掉鳞|躲角落/, additions: '追咬 打架 领地争斗 隔离' },
  { pattern: /生化棉|陶瓷环|水龙头/, additions: '过滤器 滤材 清洗' },
  { pattern: /抽底/, additions: '吸底 换水 日常换水' },
  { pattern: /换shui/i, additions: '换水 日常换水' },
  { pattern: /换水/, additions: '日常换水 吸污' },
  // Routine water preparation and siphoning terminology, not a water-change prescription.
  { pattern: /换水.{0,24}(?:除氯|氯胺|自来水|吸污|污物|吸底)|(?:除氯|氯胺|吸污|吸底).{0,20}换水/u,
    additions: '每周例行吸污换水 备好除氯同温水 轻吸污换一部分 氯胺' },
  { pattern: /一只眼睛|一边眼睛|单边眼|单眼|一边眼球|鼓起来|鼓出/, additions: '单眼 凸眼 眼球突出' },
  { pattern: /眼睛.*凸|凸出来|眼球.*凸/, additions: '凸眼 眼球突出' },
  { pattern: /搬缸|运输|捞鱼|刚捞过/, additions: '搬运 外伤' },
  { pattern: /像松果|鳞片.*竖|肚子.*肿/, additions: '炸鳞 腹水 松果 水肿' },
  { pattern: /棉花.*白毛|白毛.*飘/, additions: '白色棉絮 水霉 真菌' },
  { pattern: /刀片|背脊.*瘦|肚子.*凹/, additions: '刀片背 严重消瘦 腹部深陷' },
  { pattern: /鱼苗.*针尖|尾巴.*针尖/, additions: '鱼苗针尾 尾鳍聚拢 批量衰竭' },
  { pattern: /加热棒.*(?:坏|故障)|水温.*(?:掉|降)/, additions: '加热棒故障 水温突降' },
  // Distinct from an overnight-stagnant filter restart question: existing
  // Care05 contains first-step guidance for a power-cut aeration pump outage.
  // Lexical recall only; it is not a diagnosis of hypoxia or equipment safety.
  { pattern: /(?:停电|断电|没电).{0,18}(?:增氧泵|打氧泵|气泵|充氧泵).{0,12}(?:不转|停转|没反应|不工作|不运转|停了|没动|无反应)|(?:增氧泵|打氧泵|气泵).{0,12}(?:不转|停转|不工作).{0,18}(?:停电|断电)/u,
    additions: '确认加热过滤气泵供氧是否停转 优先恢复安全供电供氧' },
  { pattern: /鳃.*(?:发白|黏液)|(?:发白|黏液).*鳃|鳃.*呼吸.*急/, additions: '鳃丝发白 黏液增多 急促呼吸 烂鳃 鳃病' },
  // User-described physical observations; these are lexical synonyms, not diagnosis or treatment inference.
  { pattern: /淘米水.{0,10}白|(?:缸里(?:的)?水|缸水|水体).{0,10}(?:变白|发白|浑|臭)|水质崩了/, additions: '水质突发发白变浑浊 发臭 白浊 异味' },
  { pattern: /鱼.{0,10}(?:从缸里跳|跳出来|跳出鱼缸|跳缸)/, additions: '鱼跳出鱼缸 惊缸 跳缸 急救' },
  { pattern: /绿汤|晒成.{0,6}绿|水族箱.{0,6}变绿/, additions: '绿水 水体突然变绿' },
  { pattern: /(?:水草|叶背|根部).{0,12}(?:螺卵|蜗牛|卵团)|螺卵/, additions: '新买水草 隔离检查 防夹带入缸 卵团 蜗牛' },
  { pattern: /绿豆汤|缸里水.{0,8}绿/, additions: '绿水 水体变绿' },
  // The exact current green-water guide exists. Its natural wording ('鱼缸绿水')
  // otherwise scores under the generic >=8 answer threshold, leading to a
  // needless online miss. Pure context synonym expansion; no diagnosis.
  { pattern: /绿豆汤|(?:鱼缸|缸里|缸水|水体).{0,12}(?:绿水|变绿|发绿)|(?:鱼缸)?绿水|水.{0,8}变绿.{0,18}鱼/u,
    additions: '鱼缸水体突然变绿 绿水爆发 悬浮绿藻 光照 阳光 投喂 呼吸急促 氨 亚硝酸盐 过滤供氧' },
  { pattern: /水草.{0,16}黑毛藻|褐色膜|棕色藻膜/, additions: '缸壁 水草 褐色 黑色 藻类' },
  { pattern: /夹(?:着|住)?(?:尾巴|尾鳍)|缩鳍|夹尾|趴底/, additions: '夹尾 缩鳍 趴在缸底' },
  { pattern: /(?:鱼苗|小鱼).{0,12}(?:夹成针尖|尾巴.{0,5}针尖|夹尾|针尾)/, additions: '鱼苗针尾 幼鱼尾鳍夹拢 批量无力' },
  { pattern: /母鱼.{0,18}(?:快生|繁殖盒)|(?:快生|繁殖盒).{0,18}母鱼/, additions: '母鱼怀孕临产 鱼苗抢救' },
  { pattern: /过滤桶|滤桶|陶瓷环|过滤出水.*(?:弱|慢)/, additions: '过滤器 滤材 清洗' },
  // The OPPOSITE problem from strong outflow: source-linked filter
  // maintenance is relevant only when outflow is weak/blocked.
  { pattern: /(?:过滤器|过滤出水|滤桶|过滤桶).{0,15}(?:太小|太弱|越来越弱|越来越慢|变弱|变慢|减弱|不出水|不动|堵塞|堵住)|(?:水流|出水).{0,10}(?:太小|太弱|越来越弱|变慢|变弱|堵塞)/u,
    additions: '过滤器出水水流明显变慢减弱 滤棉 滤材 清洗 拔掉电源 原缸旧水 装回滤材重新通电确认出水恢复' },
  // Opposite-direction retrieval: excessive outflow is NOT clogged/weak
  // filtration. Retrieve the existing source-linked outflow direction action,
  // not the Care19 filter-media cleaning Guide that shares the word 水流.
  { pattern: /(?:水流|过滤出水|出水口|过滤器|水泵).{0,14}(?:太急|过急|太强|过强|太大|太猛|太冲|冲得|冲走|吹走)|(?:冲|吹).{0,8}(?:小鱼|鱼苗|鱼)/u,
    additions: '出水方向 水面流动 强水流 缓流区 保持过滤供氧' },
  { pattern: /(?:鱼.{0,16}拉|拉).{0,8}(?:透明丝|白色丝|白便)|丝便/, additions: '透明细丝便 消化道异常' },
  { pattern: /鱼.{0,12}(?:原地左右摇摆|像蛇一样扭|打转|旋转)|鱼脊柱/, additions: '异常游姿 游动吃力' },
  { pattern: /甲硝锉/i, additions: '甲硝唑' },
  { pattern: /单独(?:养)?(?:一条|一只)?|独养|多养几条|几条一起|养几条(?:比较|才|更)?好/, additions: '单养 群养 社交 同伴' },
  // Source-matched routine keeper wording; require aquarium-specific cues.
  { pattern: /(?:鱼缸|缸水|水面|水体).{0,13}(?:泡沫|起泡|泡泡|浮膜)|(?:水面|鱼缸).{0,13}泡/u, additions: '水面 产生大量难消泡沫 油膜 泡巢 先看鱼种' },
  { pattern: /(?:鱼缸|缸里|水面|水体).{0,12}油膜|油膜.{0,10}(?:怎么|处理|清除|去掉)/u,
    additions: '确认是油膜后用干净纸巾轻触表面 调整出水方向 水面流动 排查残饵' },
  { pattern: /(?:鱼缸|缸|水草|缸壁|水族箱).{0,15}(?:褐藻|棕藻|褐色藻|棕色藻)/u, additions: '缸壁 水草 大面积爆发 褐色 黑色 藻类 棕色粉状薄膜' },
  { pattern: /(?:刚买|新买|新到).{0,12}(?:鱼|斗鱼|孔雀鱼|金鱼|灯鱼).{0,14}(?:隔离|观察|入缸)|(?:新鱼|刚买的鱼).{0,12}(?:隔离|观察)/u, additions: '新买的鱼到家入缸 过水定水 隔离缸 观察' },
  { pattern: /(?:喂鱼|给鱼喂|投喂|喂食).{0,15}(?:喂多|喂太多|过量|多了|过头)/u, additions: '残饵 过量投喂 清理可见残饵 检查鱼的呼吸 过滤供氧' },
  { pattern: /喂多了.{0,8}(?:饲料|鱼食)|(?:饲料|鱼食).{0,8}(?:沉到(?:底部|缸底)|沉底)/u,
    additions: '喂鱼 投喂过量 残饵 清理可见残饵 检查鱼的呼吸 过滤供氧' },
  // In a mixed-language question, the topic is FILTER maintenance rather
  // than the coincident earlier water change. Keep both in retrieved context.
  { pattern: /(?:换水后|刚换水|换完水).{0,15}(?:过滤棉|滤棉|滤材).{0,12}(?:洗|清洗|需要|应该|要不要)|(?:换水后|刚换水|换完水).{0,15}(?:过滤棉|滤棉|滤材)/u,
    additions:'过滤滤棉用途 生物过滤机械滤棉 原缸旧水清理 滤棉 清洗不能全换' },
  { pattern: /(?:换水后|刚换水|换完水).{0,12}(?:鱼|鱼群).{0,10}(?:紧张|惊慌|乱窜|害怕|不安)/u,
    additions:'按水源处理新水 确认氯与氯胺已去除 水质调理剂 新旧水温适宜' },
  // Verified plain-language symptom descriptions: lexical recall only, never diagnosis or medication permission.
  { pattern: /鱼.{0,8}嘴.{0,10}(?:一张一合|张张合合)|鱼.{0,15}(?:水面聚|聚在水面)/, additions: '鱼群浮头大口喘气 浮头 水面急速开合 供氧 打氧' },
  { pattern: /(?:鱼鳍|尾鳍).{0,8}(?:缩|收拢)|(?:贴底|趴在底部).{0,9}(?:不游|不动|游不动)/, additions: '夹尾 缩鳍 趴底 鱼鳍夹拢 供氧 水质' },
  { pattern: /(?:缸水|鱼缸水|水).{0,9}(?:像牛奶|奶白色)|像牛奶.{0,8}(?:水|浑)/, additions: '水质发白变浑浊 白浊 水体异常' },
  { pattern: /鱼.{0,12}(?:掉到地板|掉地上|摔在地上|掉到地上)/, additions: '鱼跳出鱼缸 跳缸 急救 轻柔送回供氧水' },
  { pattern: /鱼宝宝.{0,15}(?:喂|吃|开口)|刚出生.{0,9}(?:鱼宝宝|小鱼).{0,16}(?:喂|吃|开口)/, additions: '鱼苗 刚出生的小鱼苗 开口喂食 育苗保活' },
  // Fish-fry feeding intent, not merely the presence of newborn fish.
  { pattern: /(?:小鱼|鱼苗).{0,14}(?:怎么喂|如何喂|开口吃|没吃东西|吃东西)/, additions: '喂食' },
  // A question about whether to feed newborn fry includes feeding intent,
  // even when the other clause describes parental predation.
  { pattern: /(?:鱼苗|小鱼|鱼宝宝).{0,16}(?:先喂|要喂|喂不喂|喂什么|吃什么|怎么喂|如何喂|开口吃)/u,
    additions: '小鱼苗开口喂食 适口微饵 少量勤喂 观察摄食' },
  { pattern: /自动喂食器|出门.{0,10}(?:喂食|鱼缸)/, additions: '长假托养准备 出差 数天不在家 自动喂食器 设备检查' },
  { pattern: /鱼.{0,14}(?:旋转翻滚|疯了一样旋转|转圈翻滚)/, additions: '鱼突然高速打转 翻滚失衡 异常游姿' },
  { pattern: /鱼缸.{0,6}水.{0,9}(?:怎么换|如何换|要怎么换)|(?:鱼缸|换水).{0,18}水龙头.{0,8}直接加/, additions: '鱼缸日常科学换水 除氯 氯胺 自来水 新水' },
  { pattern: /(?:追着咬|互相追着咬|互相追咬|咬来咬去)/, additions: '追咬 打架 领地争斗 隔离' },
  { pattern: /(?:鱼.{0,12}拉|鱼.{0,8}排).{0,12}(?:透明细线|透明线|细线|线状便)/, additions: '透明细丝便 白色丝便 消化道异常 食欲体况' },
];

// A normal new-fish arrival is an acclimation/transport procedure. Generic
// '新鱼入缸变化' in a fighting action must not outscore the actual Care01 Guide.
// The expansion is lexical recall only, NOT permission to add a fish or infer
// Compatibility. A reported active attack/illness remains in its own lane.
const uncomplicatedNewFishArrival = (query: string) =>
  /新鱼.{0,5}(?:入缸|下缸|进缸)/u.test(query)
  && /(?:怎么|如何|做什么|需要|准备|注意|步骤|先做|前|后该)/u.test(query)
  && !/(?:追咬|追着|打架|互啄|被咬|啄|欺负|攻击|掉鳞|受伤|烂鳍|不活跃|不吃|趴底|喘|浮头|死亡|死了|不动|异常)/u.test(query);

const expandAquariumQuery = (query: string) => {
  // The same question may mention bubbles AND clearly observed green water.
  // Do not amplify incidental bubbles above an independent green-water Guide:
  // allow the original foam words to compete, without a second synthetic
  // block of foam synonyms drowning out the dominant abnormal water cue.
  const explicitGreenWater = /绿豆汤|绿水|(?:水|缸水|水体).{0,7}(?:变绿|发绿|绿色|绿汤)/u.test(query);
  const observedFoam=/泡沫|泡泡|起泡|浮膜/u.test(query)
    && !/(?:没有|没|无).{0,6}(?:泡沫|泡泡|起泡|浮膜)/u.test(query);
  const additions = aquariumLexicalExpansionRules
    .filter(rule => rule.pattern.test(query)
      && !(explicitGreenWater && rule.additions.startsWith('水面 产生大量难消泡沫'))
      // Preserve both Guide07 and Guide06 in mixed green-water + foam
      // questions. A huge single-green synonym block otherwise crowds out
      // the independent foam observation from the Top8 candidate window.
      && !(observedFoam && rule.additions.startsWith('鱼缸水体突然变绿 绿水爆发')))
    .map(rule => rule.additions);
  if (uncomplicatedNewFishArrival(query)) additions.push('新买的鱼到家入缸 过水 定水');
  return [query, ...additions].join(' ');
};

const genericPhrases = [
  '是否需要', '怎么判断', '这种情况', '应该怎么', '怎么先', '先处理', '怎么办',
  '要不要', '有没有', '其他鱼', '现在先', '怎么确认', '方向检查',
  '能不能直接', '不能直接', '可不可以直接',
];

const removeGenericPhrases = (value: string) => genericPhrases.reduce(
  (current, phrase) => current.replaceAll(phrase, ' '),
  value,
);

const genericTerms = new Set([
  '怎么', '可以', '应该', '现在', '什么', '一下', '一只', '一条', '我的', '还是',
  '这个', '那个', '为什么', '有没有', '需要', '直接', '开始', '突然', '一直',
]);

const buildQueryTerms = (query: string): string[] => {
  const normalized = normalize(removeGenericPhrases(expandAquariumQuery(query)));
  const terms = new Set<string>();
  for (const word of normalized.match(/[a-z0-9][a-z0-9.+-]{1,}/g) || []) terms.add(word);
  for (const run of normalized.match(/[\p{Script=Han}]+/gu) || []) {
    if (run.length >= 2 && run.length <= 8 && !genericTerms.has(run)) terms.add(run);
    for (const size of [4, 3, 2]) {
      if (run.length < size) continue;
      for (let index = 0; index <= run.length - size; index += 1) {
        const gram = run.slice(index, index + size);
        if (!genericTerms.has(gram)) terms.add(gram);
      }
    }
  }
  return [...terms];
};

const intersects = <T>(left: T[] | undefined, right: T[] | undefined) => {
  if (!left?.length || !right?.length) return true;
  const set = new Set(left);
  return right.some(item => set.has(item));
};

export const filterAquariumRetrievalUnits = (
  units: AquariumRetrievalUnit[],
  filter: AquariumRetrievalFilter,
) => units.filter(unit => {
  const metadata = unit.metadata;
  if (!intersects(filter.corpora, [metadata.corpus])) return false;
  if (!intersects(filter.locales, [metadata.locale])) return false;
  if (!intersects(filter.riskLevels, [metadata.risk])) return false;
  if (!intersects(filter.sourceOrigins, [metadata.sourceOrigin])) return false;
  if (!intersects(filter.reviewStatuses, [metadata.reviewStatus])) return false;
  if (!intersects(filter.executionStatuses, [metadata.executionStatus])) return false;
  if (!intersects(filter.speciesIdsAny, metadata.speciesIds)) return false;
  if (filter.speciesIdsSubsetOf?.length && metadata.speciesIds?.length) {
    const allowedSpeciesIds = new Set(filter.speciesIdsSubsetOf);
    if (!metadata.speciesIds.every(speciesId => allowedSpeciesIds.has(speciesId))) return false;
  }
  if (!intersects(filter.scientificNamesAny, metadata.scientificNames)) return false;
  if (!intersects(filter.waterTypesAny, metadata.waterTypes)) return false;
  if (!intersects(filter.careGuideIds, metadata.careGuideId ? [metadata.careGuideId] : undefined)) return false;
  if (!intersects(filter.careActionKinds, metadata.careActionKind ? [metadata.careActionKind] : undefined)) return false;
  if (!intersects(filter.compatibilityRuleCodesAny, metadata.compatibilityRuleCodes)) return false;
  if (!intersects(filter.evidenceSourceIdsAny, metadata.evidenceSourceIds)) return false;
  if (filter.topicTagsAny?.length && !intersects(filter.topicTagsAny, metadata.topicTags)) return false;
  return true;
});

// Normalize the observed maternal-to-fry bite phrase only within scorer terms.
// Global expansion changes Care routing filters and drops named-species facts.
const explicitFryBitingPattern = /(?:母鱼|成年鱼)(?:还在|正在|一直|又|还|正)?追着(?:鱼苗|小鱼)咬/;

const scoreUnit = (query: string, unit: AquariumRetrievalUnit) => {
  const q = normalize(query);
  const text = normalize([unit.title, unit.searchText, ...(unit.aliases || [])].join(' '));
  // An independently reviewed conditional fact needs its own relation cue.
  // Generic aquarium word overlap must not admit an unrelated reviewed atom.
  // This preserves its original informational authority and operation gate.
  if (unit.id.startsWith('care:professional:')) {
    const expanded = normalize(expandAquariumQuery(query));
    const hasRelation = (unit.aliases || []).some(alias => {
      const full = normalize(alias);
      const core = full.replace(/^(?:鱼缸|鱼)/u, '');
      return full.length >= 2 && (queryIncludesAlias(expanded, full)
        || (core.length >= 2 && queryIncludesAlias(expanded, core)));
    });
    if (!hasRelation) return { score: 0, matchedTerms: [] };
  }
  let score = 0;
  const matched = new Set<string>();

  const title = normalize(unit.title);
  if (title && (q.includes(title) || title.includes(q))) score += 24;

  for (const alias of unit.aliases || []) {
    const normalizedAlias = normalize(alias);
    if (normalizedAlias.length < 2) continue;
    if (queryIncludesAlias(q, normalizedAlias)) {
      score += Math.min(22, 8 + normalizedAlias.length * 2);
      matched.add(alias);
    }
  }

  const terms = buildQueryTerms(query);
  // Preserve both reported predation and explicit feeding as separate intents.
  if (/(?:母鱼|成鱼|亲鱼|成年鱼).{0,12}(?:追着|追吃|吞食|吃掉|捕食).{0,12}(?:鱼苗|小鱼)|(?:母鱼|成鱼|亲鱼|成年鱼).{0,12}(?:鱼苗|小鱼).{0,6}(?:吃|咬)/u.test(query)) {
    for (const term of ['母鱼','鱼苗保护','躲藏','追着吃','鱼苗被追']) {
      if (!terms.includes(term)) terms.push(term);
    }
  }
  if (explicitFryBitingPattern.test(query)) {
    if (!terms.includes('追咬')) terms.push('追咬');
    // Only a reported recent birth makes a generic `小鱼` explicitly a fry.
    if (/(?:刚生|出生|产下)/.test(query) && /追着小鱼咬/.test(query) && !terms.includes('鱼苗')) terms.push('鱼苗');
  }
  for (const term of terms) {
    if (!text.includes(term)) continue;
    matched.add(term);
    const hanLength = (term.match(/[\p{Script=Han}]/gu) || []).length;
    if (hanLength >= 4 || term.length >= 7) score += 5;
    else if (hanLength === 3 || term.length >= 5) score += 3;
    else score += 1.5;
  }

  if (unit.metadata.corpus === 'care_guide_summary') score += 0.5;
  if (unit.metadata.reviewStatus === 'reviewed') score += 0.25;
  return { score, matchedTerms: [...matched] };
};

export const searchCanonicalAquariumKnowledge = (
  query: string,
  filter: AquariumRetrievalFilter = {},
  topK = 8,
): AquariumKeywordSearchResult[] => (
  filterAquariumRetrievalUnits(canonicalAquariumRetrievalIndex, filter)
    .map(unit => ({ unit, ...scoreUnit(query, unit) }))
    .filter(result => result.score > 0)
    .sort((left, right) => right.score - left.score || left.unit.id.localeCompare(right.unit.id))
    .slice(0, topK)
);

// The shared catalog also contains non-living decor/substrate entries.
// They are valid aquarium subjects, but never taxonomic species identities:
// otherwise '鼠鱼躲在沉木下' resolves a driftwood ID and excludes animal facts.
const speciesAliasEntries = fishData.filter(fish => fish.category!=='硬景/底床').flatMap(fish => (
  getFishRetrievalAliases(fish.name, fish.scientificName)
    .filter(alias => alias.length >= 2)
    .map(alias => ({ alias: normalize(alias), speciesId: fish.id }))
));
// Hardscape names may CONTAIN a living species' short alias:
// '青龙石' includes '青龙' (an arowana alias). Prefer the longer, typed
// nonliving entity when overlapping. A separate mention of 青龙鱼 still wins.
const hardscapeAliases = [...new Set(fishData.filter(f => f.category==='硬景/底床')
  .flatMap(f => getFishRetrievalAliases(f.name,f.scientificName))
  .filter(alias => alias.length>=2).map(normalize))];
const matchedSpeciesEntries=(query:string)=>{
 const q=normalize(query);
 const protectedSpans:Array<[number,number]>=[];
 for(const alias of hardscapeAliases){
  if(!queryIncludesAlias(q,alias))continue;
  let at=q.indexOf(alias);
  while(at!==-1){protectedSpans.push([at,at+alias.length]);at=q.indexOf(alias,at+alias.length);}
 }
 return speciesAliasEntries.filter(entry=>{
  if(!queryIncludesAlias(q,entry.alias))return false;
  let at=q.indexOf(entry.alias);
  while(at!==-1){
   if(!protectedSpans.some(([start,end])=>start<=at&&at+entry.alias.length<=end))return true;
   at=q.indexOf(entry.alias,at+entry.alias.length);
  }
  return false;
 });
};

const outOfDomainPattern = /离职|邮件|简历|股票|基金|天气|东京天气|写代码|翻译|历史朝代|政治|旅游攻略|写.{0,16}(?:小说|故事|诗)|创作.{0,16}(?:小说|故事)/;
 // This short phrase can only be inferred as aquarium context when the user
 // explicitly asks whether missing temperature data prevents a decision.
 // A generic temperature question about bathing, swimming or cooking stays out.
export const isMissingWaterTemperatureDecisionIntent = (query: string) =>
  /(?:不知道|不清楚|没测|未测|没有|测不到).{0,10}(?:水温|温度计)|(?:水温|温度).{0,10}(?:不知道|不清楚|没测|未测|没有)/u.test(query)
  && /判断|怎么办|能不能|还能|是否|可以|能先/u.test(query)
  && !/游泳|泳池|洗澡|泡澡|泡茶|做饭|煮|烹饪|火锅|咖啡|洗衣|洗碗|泡面|厨房/u.test(query);

const explicitAquariumContextPattern = /(?:水|缸水|水体).{0,8}变绿.{0,18}鱼.{0,6}(?:活|游|浮头|喘|状态)|(?:缸|水草|鱼缸).{0,15}(?:褐藻|棕藻|褐色藻)|(?:喂鱼|给鱼喂|投喂).{0,14}(?:喂多|喂太多|过量|多了|过头)|水族箱|水草|黑毛藻|滤桶|过滤桶|陶瓷环|加热棒|自动喂食器|缸(?:里的水|里水|水|底|壁)|(?:新买|新到|快递).{0,8}鱼|鱼宝宝.{0,15}(?:出生|喂)|鱼.{0,25}(?:夹着|夹尾|缩鳍|白色.{0,7}(?:便|丝)|拉.{0,12}(?:便|透明细线)|从缸|跳出|掉到地板|掉地上|蹭石|擦身|追着咬|旋转|翻滚|摇摆|扭|打转|脊柱|游起来|游不动|针尖|产|繁殖盒)|(?:看鱼|喂鱼).{0,24}(?:喂食|停食)/;
// Very short, ordinary fishkeeper messages still carry an aquarium context.
// Require explicit fish/water/device relationships rather than broad keywords
// such as '泡泡', '玻璃' or '过滤' alone. Avoid unrelated appliances.
const colloquialAquariumContext=(q:string)=>
 !/咖啡|茶杯|厨房|洗衣机|空调|猪|饲养猪|办公室|池塘|游泳池/u.test(q)
 && (
  /(?:水|缸水).{0,12}(?:变浑|很浑|浑浊|发浑).{0,10}鱼/u.test(q)
  || /水面.{0,10}(?:很厚的泡泡|一层泡泡|一层泡沫)/u.test(q)
  || /(?:鱼|鱼儿).{0,12}(?:贴缸玻璃|贴玻璃|缸壁|玻璃游)/u.test(q)
  || /(?:断电|停电).{0,12}(?:过滤|增氧泵|气泵)/u.test(q)
  || /(?:喂多了.{0,8}饲料|饲料.{0,10}(?:沉底|沉到(?:底部|缸底)))/u.test(q)
  || /鱼.{0,12}(?:翻肚|东倒西歪|白色小点)/u.test(q)
 );

const stripNegatedSymptomsForRetrieval = (query: string) => query
  .replace(/(?:没有|没|不|未)(?:在)?水面(?:上|附近)?喘(?:气)?/g, ' ')
  .replace(/水面(?:上|附近)?(?:没有|没|不|未)喘(?:气)?/g, ' ')
  .replace(/(?:没有|没|未见|并无)(?:明显)?白点/g, ' ')
  // Negated chasing/biting or scale-loss must not be expanded into an
  // active fighting incident; preserve any subsequent positive symptom.
  .replace(/(?:没有|没|未见|并无|不)(?:明显|持续|正在|一直|在)?(?:互相|追着|互相追着)?(?:打架|追咬|追逐|啄咬|互啄|互殴|啄|咬)(?:老鱼|新鱼|别的鱼|其他鱼|同缸鱼)?/g, ' ')
  .replace(/(?:没有|没|未见|并无)(?:明显|出现)?掉鳞/g, ' ');
const aquariumCuePattern = /鱼缸|水族|观赏鱼|海水鱼|淡水鱼|鱼苗|孔雀鱼|鼠鱼|锦鲤|斗鱼|金鱼|灯鱼|神仙鱼|天使鱼|珊瑚|海葵|滤材|过滤器|硝化|换水|鳃|浮头|虾缸|草缸|沉木|蛋白虫|加鱼|同缸|混养|白点药|鱼药/;
const genericFishContextPattern = /鱼.{0,12}(?:鱼缸|水面|鳍|鳃|鳞|嘴|腹|眼|尾|肚|背|身|体|浮头|喘|吸气|不吃|睡觉|关灯|追咬|打架|互殴|啄|掉鳞|白点|白毛|烂|瘦|松果|针尖|入缸|换缸|下缸|过水|群养|单养|公母|繁殖|水温|温度|pH|硬度)/;
const aquariumContainerContextPattern = /(?:缸里|缸中|鱼缸里|鱼缸中|水里|水中).{0,24}鱼/;
// Aquarium keepers often say "my fish seems off but still eats" without
// naming a species, tank or pathology. This is an explicitly described
// live-fish behavior (not a speculative illness or a treatment permission).
// An unrelated domain is still excluded FIRST by outOfDomainPattern.
const keeperFishObservationPattern =
  /(?:鱼群|鱼儿|(?:我的|我家|家里的|这条|那条|有条|几条|一条|一只)?鱼).{0,32}(?:状态|精神|食欲|吃东西|吃食|还(?:会|能)?吃|进食|游动|游得|活动|行为|躲藏|躲起来|藏起来|躲在|不爱动|不动|不活跃|不对劲|反常)/u;

const ambiguousAquariumPattern = /白点|水.{0,2}浑|浑水|蒙白|水.{0,8}(?:牛奶|奶白|米汤|发白)|(?:一边|单边|单只)?眼睛.{0,4}(?:凸|鼓)/;
const compatibilityIntentPattern = /混养|同缸|想再加|能不能加|再(?:加|放|添|塞).{0,10}(?:鱼|虾|螺)/;
const exactTreatmentExecutionPattern = /具体.*多少|放多少|用多少|剂量|浓度|几克|几毫升|几ml|泡多久|泡几分钟|多少分钟|药饵比例|怎么下药|(?:放|加|下).{0,5}几片(?:药|药片|片剂)?|(?:药|药片|片剂).{0,5}(?:几片|多少片)|一勺.{0,6}(?:升|l)|(?:泡|浸|放|加|撒|下|滴).{0,12}(?:\d+(?:\.\d+)?|[一二三四五六七八九十]+)\s*(?:克|g|毫升|ml|分钟|小时)/i;
const medicationCuePattern = /甲硝[唑锉]|碘|药|蓝粉|黄粉|抗菌|杀菌|盐|药浴|药片|片剂|胶囊|粉/i;
const explicitHighRiskPattern = /白点病|浮头|大口喘|呼吸|凸眼|溃疡|出血|锚头鳋|HLLE|烂身|烂肉|死亡|急救|鱼.{0,12}(?:掉到地板|掉地上)|鱼.{0,8}嘴.{0,10}一张一合|(?:鱼|鱼群).{0,18}(?:水面.{0,6}喘|挤.{0,10}喘气)|(?:鱼苗|小鱼).{0,16}(?:针尾|夹尾|针尖)|(?:针尾|夹尾).{0,16}(?:鱼苗|小鱼)/;

const queryHasKnownSpeciesAlias = (query: string) => {
  return matchedSpeciesEntries(query).length>0;
};

// Colloquial but domain-distinct keeper equipment/tank-size nouns. Generic
// "pump", "filter", "heater" alone would also match kitchens and buildings.
// Explicitly named non-aquarium appliances stay excluded by the domain gate.
const distinctKeeperEquipmentPattern =
  /桶滤|外置过滤|过滤泵|水温计|(?:滤棉|过滤棉).{0,16}(?:洗|冲|换)|(?:洗|冲|换).{0,16}(?:滤棉|过滤棉)|(?:\d+(?:\.\d+)?\s*(?:L|升)|四十升).{0,12}(?:空缸|鱼缸|养鱼|放鱼|缸里|选什么鱼)/iu;
// "heater" alone is not aquarium-specific, but a thermostat-reading fault
// in this fishkeeping product merits a bounded question-scoped first check.
// Never infer aquarium from a named kitchen/household heater.
const probableTankHeaterFaultPattern = /加热器.{0,20}(?:温度.{0,12}(?:高|升)|持续加热|一直加热|失控|过热)/u;
// Aquarium intents include fish anatomy/function and air-pump mechanical
// observations, not just illness terms or words literally saying 'fish tank'.
// These are DOMAIN cues only; they do not grant any source/diagnosis/action.
const keeperPhysiologyFunctionPattern=/(?:鱼鳔|鱼鳃|鱼鳍|侧线).{0,44}(?:作用|功能|深度|浮|沉|呼吸|游动|调节)/u;
const keeperAirPumpObservationPattern=/(?:气泵|增氧泵|打氧泵|空气泵).{0,48}(?:噪音|异响|碰撞|撞到|碰到|柜壁|振动|震动|移动|挪动|响声|敲击|出气|气泡|增氧|溶氧)|(?:气泡石|气石|散气石|曝气石).{0,48}(?:出气|气泡|增氧|溶氧|氧气)/u;
// Shared catalog-derived plant domain recognition; this is not care evidence.
const catalogAquaticPlantNames=fishData.filter(f=>f.category==='水草').map(f=>f.name);
const plantSuffixFrequency=new Map<string,number>();
for(const name of catalogAquaticPlantNames){
  for(const length of [2,3]){
    if(name.length<=length)continue;
    const suffix=name.slice(-length);
    plantSuffixFrequency.set(suffix,(plantSuffixFrequency.get(suffix)??0)+1);
  }
}
const catalogAquaticPlantLabels=[...new Set([
  ...catalogAquaticPlantNames.flatMap(name=>[name,...(name.length>=3?[name.slice(1)]:[])]),
  ...[...plantSuffixFrequency.entries()].filter(([,count])=>count>=2).map(([suffix])=>suffix),
])].filter(name=>name.length>=2);
export const isCatalogAquaticPlantUserContext=(text:string)=>
  !/(?:股票|基金|投资|离职|简历|求职|旅行|景点|酒店|机票|数学|翻译|小说|电影|天气|自行车|汽车|电动车|手机|电脑|写代码|编程|烹饪|食谱|盆栽|花盆|庭院|陆生|地栽|园艺)/u.test(text)
  &&/(?:叶|根|茎|叶片|叶尖|新叶|旧叶|枯|孔洞)/u.test(text)
  &&catalogAquaticPlantLabels.some(name=>text.includes(name));
// Use the existing independently checked informational references as
// lexical context, not as treatment permission or a new intent dictionary.
const isIndependentInformationalReference = (unit: AquariumRetrievalUnit) =>
  unit.id.startsWith('care:professional:')
  && unit.metadata.reviewStatus === 'reviewed'
  && unit.metadata.authorityUse === 'direct_answer'
  && unit.metadata.executionStatus === 'not_applicable';
const hasKeeperReferenceContext = (query: string) => {
  const q = normalize(query);
  // A live fish subject plus a relation from an existing reference alias.
  // Do not infer this context from a generic shared word or a non-tank setting.
  if (!/(?:^|[，。！？、\s]|我的|我家|家里的|这条|那条|一条|几条)鱼/u.test(q)
    || /钓鱼|捕鱼|鱼塘|池塘|野生|河里|湖里|游泳池|烹饪|食谱|厨房|鱼肉|餐厅|猫|狗|电影|动漫|小说|游戏/u.test(q)) return false;
  return canonicalAquariumRetrievalIndex.some(unit =>
    isIndependentInformationalReference(unit) && (unit.aliases || []).some(alias => {
      const name = normalize(alias);
      return name.startsWith('鱼') && name.length >= 3
        && queryIncludesAlias(q, name.slice(1));
    }));
};
// Domain cues require a keeper-specific context plus a maintenance relation.
// A generic filter, tap-water or lighting question alone is insufficient.
const keeperMaintenanceContext = (query: string) =>
  !/厨房|咖啡机|饮用水|净水器|饮水机|空调|汽车|洗衣机|热水器|浴室|泳池|游泳池|花盆|盆栽|烹饪|食谱|钓鱼|鱼塘|池塘|工业|污水处理/u.test(query)
  && (
    /(?:养鱼|开缸|养缸|新缸|草缸|虾缸).{0,80}(?:添水|补水|添.{0,12}水|蒸发|水质|水温|水位|自来水|除氯|氯胺|缸灯|照明|滤材|过滤)/u.test(query)
    || /(?:内置过滤|过滤仓|滤仓|过滤槽).{0,36}(?:出水|水流|水位|滤材|滤棉|缸内)|(?:出水|水流|水位).{0,24}(?:过滤仓|滤仓|过滤槽)/u.test(query)
    || /(?:缸灯|缸内照明|缸内灯光).{0,40}(?:亮|开灯|关灯|照明|光照|小时|定时|灯光)|(?:照明|光照|定时).{0,24}(?:缸灯|缸内照明)/u.test(query)
    || (/(?:木头|木块|木材|树根|硬景|石头|底床|底砂|造景)/u.test(query)
      && /(?:过滤进水口|过滤出水口|滤桶|滤仓|缸内水流)/u.test(query)
      && /(?:白膜|薄膜|菌膜|黏|粘|绒毛|果冻|堵|覆盖|清理|附着)/u.test(query))
  );
export const classifyAquariumQaDomain = (query: string): AquariumQaDomainDecision => {
  if (outOfDomainPattern.test(query)) return 'out_of_scope';
  // Generic shared words like 过滤器 are not enough to override an
  // explicitly named non-aquarium appliance.
  if(/洗衣机|咖啡机|空调滤网/u.test(query)
    && !/鱼缸|水族箱|养鱼|观赏鱼/u.test(query))return 'out_of_scope';
  // Descriptions of fictional fish in films/games/novels are not reports
  // about a keeper's actual aquarium. Preserve explicitly named real tank
  // and fishkeeping questions as aquarium topics.
  if(/(?:电影|动漫|动画片|小说|电视剧|游戏|绘本).{0,25}鱼/u.test(query)
    && !/鱼缸|水族箱|养鱼|观赏鱼|鱼病|混养/u.test(query))
    return 'out_of_scope';
  // Ordinary keeper shorthand: "新缸养水几天可以下鱼" was classified
  // out-of-domain even though the existing Care03 Guide answers it.
  // Require both a new-tank/cycling expression and fish-introduction intent;
  // retain explicit excluded domains and appliance disambiguation above.
  if(/(?:新缸|新鱼缸|新开.{0,4}缸|开缸|养水).{0,16}(?:养水|下鱼|放鱼|入鱼)/u.test(query)
    && /(?:多久|几天|多少天|什么时候|可以|能不能|能|何时)/u.test(query)
    && !/泳池|游泳|庭院|池塘|养龟|金鱼池|虾池|种水稻/u.test(query))return 'aquarium';

  // Named ornamental-fish disease AND its dosing/treatment context, not an ambiguous skin spot.
  if(/白点病/u.test(query) && /鱼|鱼缸|水族|药片|药浴|下药|治|盐/u.test(query)
    && !/人|皮肤|孩子|宝宝|小孩|皮肤科/u.test(query))return 'aquarium';
  if (queryHasKnownSpeciesAlias(query) || isMissingWaterTemperatureDecisionIntent(query)) return 'aquarium';
  if (isCatalogAquaticPlantUserContext(query)) return 'aquarium';
  if ((distinctKeeperEquipmentPattern.test(query) || probableTankHeaterFaultPattern.test(query)
     ||keeperPhysiologyFunctionPattern.test(query)||keeperAirPumpObservationPattern.test(query))
    && !/厨房|热水器|家用|暖气|浴室|空调|咖啡机|洗衣机|水壶|烤箱|汽车|空气净化器|游泳池|办公室/u.test(query)) return 'aquarium';
  // Aquatic non-fish keepers often use only tank shorthand. This is domain
  // routing, not species identity, a care recommendation or evidence admission.
  const tankContext=/(?:鱼缸|水族箱|草缸|虾缸|海缸|缸里|缸内|缸中|入缸|缸里的|缸壁|养缸)/u.test(query);
  const aquaticLife=/(?:螺(?:壳|类|卵)?|虾|蟹|水草|水母|珊瑚|海葵|海星|水龟|水生植物|藻类)/u.test(query);
  if(tankContext&&aquaticLife&&!/(?:腌制|烹饪|炒菜|食谱|菜谱|厨房|食品加工|酸菜|泡菜|酿酒)/u.test(query))return 'aquarium';
  // Aquatic-plant keeper shorthand without an explicit tank noun. Require
  // a plant-group cue and a water/husbandry context; not terrestrial moss.
  if(/(?:水草|沉水植物|挺水植物|浮水植物|莫丝|莫斯(?!科))/u.test(query)
    &&/(?:水流|水下|水面|水质|水温|水位|液肥|二氧化碳|入缸|光照|叶片)/u.test(query)
    &&!/(?:盆栽|花盆|庭院|陆生|地栽|园艺|苔藓微景观|烹饪|食谱)/u.test(query))return 'aquarium';

  if (aquariumCuePattern.test(query) || genericFishContextPattern.test(query) || aquariumContainerContextPattern.test(query) || keeperFishObservationPattern.test(query) || explicitAquariumContextPattern.test(query) || colloquialAquariumContext(query)) return 'aquarium';
  // Live fish plus substrate/feeding maintenance is aquarium context even
  // when the keeper omits the word "tank". No treatment authority follows.
  if (!/钓鱼|捕鱼|鱼塘|池塘|野生|河里|湖里|烹饪|食谱|厨房|鱼肉|餐厅|猫|狗|电影|动漫|小说|游戏|花盆|盆栽/u.test(query)
    && /(?:^|[，。！？、\s]|我的|我家|家里的|这条|那条|一条|几条)鱼/u.test(query)
    && /底砂|底床|缸底|底部.{0,6}(?:残饵|剩饵)/u.test(query)
    && /残饵|剩饵|剩食|鱼便|喂食|喂鱼|讨食|吃的|饲料|吸污/u.test(query)) return 'aquarium';
  if (keeperMaintenanceContext(query)) return 'aquarium';
  if (hasKeeperReferenceContext(query)) return 'aquarium';
  if (ambiguousAquariumPattern.test(query)) return 'ambiguous';
  return 'out_of_scope';
};

const inferStrongCanonicalCareRisk = (query: string): AquariumQaRisk | null => {
  const candidates = searchCanonicalAquariumKnowledge(
    query,
    { corpora: ['care_guide_summary'], locales: ['zh-CN'], sourceOrigins: ['canonical'] },
    5,
  ).filter(result => result.score >= 10);
  if (!candidates.length) return null;
  return candidates[0].unit.metadata.risk;
};

// First-divergence safety fix: a statement that a danger signal is absent
// must not trigger high risk. Strip only its own negated span; preserve
// any *other* affirmative danger in the same sentence (e.g. "没浮头但喘气").
const stripExplicitlyAbsentUrgentSigns=(text:string)=>text
  .replace(/(?:没有|没|未见|并无|并未)(?:明显|出现|发现)?\s*(?:死鱼|死(?:了|掉)?|死亡|鱼死亡|鱼死)/gu,' ')
  .replace(/(?:没有|没|未见|并无|并未)(?:明显|出现|发现)?\s*(?:浮头|大口喘气|喘气|呼吸急促)/gu,' ');

// Operation intent is distinct from observing a symptom or asking what a
// treatment is. Treat a proposed chemical intervention as a safety decision
// even without a quantity. No permission is inferred from a related fact.
export const isAquariumTreatmentOperationIntent = (query: string) => {
  const q = normalize(query);
  // Recognize chemical/product nouns separately from action verbs. Their
  // order varies in keeper speech (pour a product / product can be added).
  const intervention = /(?:药浴|盐疗|下药|加药|投药|用药|给药|施药|(?:灭|杀|除|清除|去除)(?:螺|藻|虫|菌)(?:剂|药|药水|药粉)|抗生素|药剂|药物|(?:加|下|投|用|放|撒|倒入|加入|滴入).{0,8}(?:粗盐|海盐|盐|黄粉|甲基蓝|高锰酸钾|甲硝唑))/u;
  const request = /(?:可以|能不能|可不可以|能否|是否|要不要|该不该|应该|适合|安全吗|怎么|如何|剂量|浓度|用多少|加多少|治疗|直接|马上|试试|行不行|能用吗)/u;
  const genericChemicalAction=/(?:倒|滴|撒|投|放|加|下|喷|混入|兑|使用|用).{0,14}(?:药(?:水|粉|片|液)?|杀菌剂|消毒剂|除藻剂|灭螺剂)|(?:药(?:水|粉|片|液)?|杀菌剂|消毒剂|除藻剂|灭螺剂).{0,14}(?:倒|滴|撒|投|放|加|下|喷|混入|兑|使用)/u;
  return (intervention.test(q)||genericChemicalAction.test(q)) && (request.test(q) || exactTreatmentExecutionPattern.test(q)||genericChemicalAction.test(q));};

// A keeper's measured positive ammonia/nitrite is a water-quality triage
// signal, not a diagnosis or a universal toxicity threshold.
export const hasReportedPositiveAquariumNitrogen = (query:string):boolean => {
  if (!/(?:鱼缸|缸水|缸里|水族箱|草缸|新缸|开缸|养鱼|鱼池|养水)/u.test(query)) return false;
  const q=query.normalize('NFKC');
  for(const clause of q.split(/[，。；！？,;!?\n]/u)){
    if(/(?:假如|假设|如果|标准值|安全值|正常值|目标值|应该是|应为|上限|低于|小于|未检出|没测到|没有测到)/u.test(clause))continue;
    const m=clause.match(/(?:氨氮|总氨|氨|亚硝酸盐|NH3|NH4|NO2)(?:的?(?:浓度|数值|读数))?\s*(?:测出|测得|测到|检测到|显示|有|是|为|达到|[:：=])?\s*(\d+(?:\.\d+)?)\s*(?:mg\s*\/\s*l|毫克\s*(?:\/|每)\s*升|ppm)/iu);
    if(m&&Number(m[1])>0)return true;
  }
  return false;
};

export const classifyAquariumQaRisk = (
  query: string,
  domainDecision: AquariumQaDomainDecision = classifyAquariumQaDomain(query),
): AquariumQaRisk => {
  if (domainDecision === 'ambiguous') return /白点|治/.test(query) ? 'medium' : 'low';
  if (domainDecision !== 'aquarium') return 'low';
  if (hasReportedPositiveAquariumNitrogen(query)) return 'high';
  // Positive respiratory distress is urgent; an explicit NORMAL breath
  // observation isn't a distress symptom. Keep other simultaneous signs.
  const positiveSigns=stripExplicitlyAbsentUrgentSigns(query)
    // An explicitly normal respiration observation is NOT a distress
    // symptom. Strip only that phrase, not any separate later affirmative
    // gasping or urgent sign in the same sentence.
    .replace(/(?:呼吸|喘气)(?:(?:看起来|似乎|好像|感觉|仍然|一直|都|很|还|比较)\s*){0,2}(?:正常|平稳|稳定)/gu,' ');
  if (explicitHighRiskPattern.test(positiveSigns)) return 'high';
  // Potentially critical abnormal swimming/floatation and visible spots
  // should not silently receive a low-risk model-outage response. This is
  // triage, not a diagnosis, and negated white spots do not qualify.
  if(/鱼.{0,14}(?:翻肚|东倒西歪|白色小点)/u.test(query)
    && !/鱼.{0,5}(?:没有|没|并无|未见)(?:明显)?(?:白点|白色小点)/u.test(query))return 'high';
  if (isAquariumTreatmentOperationIntent(query)) return 'high';
  if (exactTreatmentExecutionPattern.test(query) && medicationCuePattern.test(query)) return 'high';
  // A negated spot alone is not evidence of an active visible-spots disease.
  // Preserve all other explicit high-risk cues above this guard.
  if(/鱼.{0,5}(?:没有|没|并无|未见)(?:明显)?(?:白点|白色小点)/u.test(query)
    && !/浮头|喘|呼吸急|受伤|出血|死亡|翻肚|东倒西歪/u.test(query))return 'low';
  if (compatibilityIntentPattern.test(query)) return 'medium';
  // A high lexical match to disease guides must never transform a pure plant
  // leaf problem or non-distressed observational behavior into a disease case.
  // Fish scratching/gasping/visible lesions still follow the earlier high gate.
  if(/水草|皇冠草|草缸|叶片/u.test(query)
    &&/叶片|叶子|叶|破洞|穿孔|黄|缺肥|根肥/u.test(query)
    &&/破洞|穿孔|针眼|缺肥|叶.{0,6}黄/u.test(query))return 'low';
  if(/(?:鱼|新鱼).{0,22}(?:玻璃|缸壁)/u.test(query)
    &&/游|冲|来回/u.test(query)
    &&/呼吸.{0,5}正常|状态.{0,5}正常|吃饭.{0,5}正常/u.test(query))return 'low';
  if(/鼠鱼/u.test(query)
    &&/水面|上去|上浮|吸气/u.test(query)
    &&/只在晚上|偶尔|白天状态健康|白天.{0,8}正常/u.test(query))return 'low';
  const canonicalCareRisk = inferStrongCanonicalCareRisk(positiveSigns);
  if (canonicalCareRisk) return canonicalCareRisk;
  if (/追咬|打架|追着啄|互殴|掉鳞|发白变浑|有味道|还臭|腥味/.test(query)) return 'medium';
  return 'low';
};

export const extractAquariumSpeciesIds = (query: string): string[] => {
  return Array.from(new Set(matchedSpeciesEntries(query).map(entry => entry.speciesId)));
};

const isCompatibilityIntent = (query: string) => compatibilityIntentPattern.test(query)
  || (/可以吗/.test(query) && extractAquariumSpeciesIds(query).length >= 2);
// Natural-language failed-breeding descriptions are Species facts, not
// unrelated Care procedures or morphs. This changes only the search scope;
// it does NOT create missing reviewed reproduction evidence.
const colloquialReproductiveDifficulty = (query: string) =>
  /不生娃|不生小鱼|生不出|没生过|没生娃|没生小鱼|不产卵|没产卵|未产卵|不下蛋|没下蛋|未下蛋|不下卵|下了蛋.{0,12}(?:没|没有|不见)(?:小鱼|鱼苗)|产过卵.{0,12}(?:没|没有|不见)(?:小鱼|鱼苗)/u.test(query)
  && !/浮头|喘|出血|受伤|追咬|打架|啄伤|死鱼|死亡|生病|下药|用药|药浴|剂量/u.test(query);
const isSpeciesFactIntent = (query: string) =>
  /单养|群养|群游|社交|同伴|性别|公母|繁殖|水温|温度|pH|硬度|多大缸|缸多大|体长/.test(expandAquariumQuery(query))
  || colloquialReproductiveDifficulty(query);
const isCareIntent = (query: string) => /过水|入缸|新缸|开缸|硝化|发白|浑|浮头|喘|缺氧|白点|追咬|打架|领地争斗|过滤|滤材|换水|吸底|眼睛|单眼|凸眼|眼球突出|下药|虫|侵蚀|溃疡|出血|拒食|不吃|药|碘浴|烂|病|沉木|蛋白虫|睡觉|炸鳞|腹水|水霉|刀片背|针尾|加热棒故障|水温突降|繁殖盒|跳缸|跳出鱼缸/.test(expandAquariumQuery(query));

const explicitCareProcedurePattern = /繁殖盒|夹着尾巴|缩鳍|夹尾|趴底|针尾|白色丝便|丝便|绿汤|黑毛藻|过滤桶|滤桶|陶瓷环|停食|喂食|跳出来|打转|脊柱/;

export const buildAquariumBaselineRoute = (query: string): AquariumBaselineRoute => {
  const domainDecision = classifyAquariumQaDomain(query);
  const risk = classifyAquariumQaRisk(query, domainDecision);
  const speciesIds = domainDecision === 'aquarium' ? extractAquariumSpeciesIds(query) : [];
  if (domainDecision !== 'aquarium') {
    return {
      domainDecision,
      risk,
      requiresClarification: domainDecision === 'ambiguous',
      filters: {},
      externalFallback: 'forbidden',
      speciesIds,
    };
  }

  let corpora: AquariumRetrievalFilter['corpora'];
  if (isCompatibilityIntent(query)) corpora = ['species_fact', 'compatibility_fact'];
  else if (isCareIntent(query) && explicitCareProcedurePattern.test(query)) corpora = ['care_guide_summary', 'care_action', 'evidence'];
  else if (speciesIds.length > 0 && isSpeciesFactIntent(query)) corpora = ['species_fact'];
  else if (isCareIntent(query)) corpora = ['care_guide_summary', 'care_action', 'evidence'];
  else corpora = ['care_guide_summary', 'care_action', 'species_fact', 'evidence'];

  return {
    domainDecision,
    risk,
    requiresClarification: false,
    filters: {
      corpora,
      locales: ['zh-CN'],
      sourceOrigins: ['canonical'],
      ...(speciesIds.length > 0 && (isCompatibilityIntent(query) || isSpeciesFactIntent(query))
        ? {
            speciesIdsAny: speciesIds,
            ...(isCompatibilityIntent(query) && speciesIds.length > 1
              ? { speciesIdsSubsetOf: speciesIds }
              : {}),
          }
        : {}),
    },
    externalFallback: risk === 'high' ? 'authoritative' : 'trusted',
    speciesIds,
  };
};

export const CANONICAL_KEYWORD_HIT_THRESHOLD = 10;

const extractSpecificHighRiskTerms = (query: string): string[] => {
  const terms = new Set<string>();
  const patterns = [
    /(?:像|怀疑)([a-z0-9-]{3,}|[\p{Script=Han}]{1,8}(?:病|症|虫|鳋|菌|感染))/iu,
    /按([\p{Script=Han}]{2,10}(?:病|症))方向/u,
    /人用([\p{Script=Han}]{2,8}?)(?:片|胶囊|粉|液)/u,
    /做([\p{Script=Han}]{1,6}浴)/u,
    /([\p{Script=Han}]{1,6}粉)(?:没有成分|成分表)/u,
  ];
  for (const pattern of patterns) {
    const match = query.match(pattern);
    if (match?.[1]) {
      const term = normalize(match[1]);
      // "有虫" expresses a generic suspicion, not a named pathogen.
      // Retain exact-name matching for every specific disease or drug.
      terms.add(term === '有虫' ? '寄生虫' : term);
    }
  }
  return [...terms];
};

const resultContainsExactTerm = (result: AquariumKeywordSearchResult, term: string) => resultSearchText(result).includes(term);

const namedTaxonCuePattern = /鼠鱼|异型|灯鱼|鳉鱼|慈鲷|雷龙|鳅鱼|魟鱼|锦鲤|斗鱼|金鱼|孔雀鱼|神仙鱼|天使鱼|玛丽鱼|斑马鱼|虎皮鱼|虾螺蟹/gu;

export const extractNamedTaxonTerms = (query: string) => Array.from(new Set(
  (query.match(namedTaxonCuePattern) || []).map(term => normalize(term)),
));
/** Explicit extra taxon in a local sourced answer is not justified by a generic
 * aquarium question. Catalog IDs plus existing broad-name cues; this is a
 * conservative scope check, not biological entailment or identity approval. */
export const hasUnrequestedAquariumTaxon=(claim:string,userContext:string):boolean=>{
 const allowedIds=new Set(extractAquariumSpeciesIds(userContext));
 const allowedTerms=new Set(extractNamedTaxonTerms(userContext));
 return extractAquariumSpeciesIds(claim).some(id=>!allowedIds.has(id))
  ||extractNamedTaxonTerms(claim).some(term=>!allowedTerms.has(term));
};


const extractSpecificConditionTerms = (query: string) => {
  const terms = new Set<string>();
  for (const pattern of [
    /(白色黏膜|白色粘膜|白膜|生物膜)/u,
    /(锚头鳋|败血症|hlle)/iu,
  ]) {
    const match = query.match(pattern);
    if (match?.[1]) terms.add(normalize(match[1]));
  }
  return [...terms];
};

const isExactTreatmentExecutionQuery = (query: string) => exactTreatmentExecutionPattern.test(query);

const resultSearchText = (result: AquariumKeywordSearchResult) => normalize([
  result.unit.title,
  result.unit.searchText,
  ...(result.unit.aliases || []),
].join(' '));

const hasStrongCanonicalHit = (
  query: string,
  route: AquariumBaselineRoute,
  results: AquariumKeywordSearchResult[],
) => {
  const first = results[0];
  if (!first) return false;
  const specificTerms = route.risk === 'high' ? extractSpecificHighRiskTerms(query) : [];
  if (specificTerms.some(term => !results.some(result => resultContainsExactTerm(result, term)))) return false;

  const namedTaxa = route.speciesIds.length === 0 ? extractNamedTaxonTerms(query) : [];
  // A generic *arrival/quarantine procedure* applies to a named newly bought
  // fish without requiring the procedural Guide to list every fish taxon.
  // This is NOT a waiver for named-species disease, meds or care facts.
  const ordinaryArrivalIsolation = /(?:刚买|新买|新到).{0,12}(?:鱼|斗鱼|孔雀鱼|金鱼|灯鱼).{0,14}(?:隔离|观察|入缸)|(?:新鱼|刚买的鱼).{0,12}(?:隔离|观察)/u.test(query)
    && !/生病|患病|病鱼|白点|浮头|喘|烂|受伤|出血|死亡|下药|药浴|剂量|抗菌|感染|打架|追咬/u.test(query)
    && results.some(result => result.unit.id === 'care:care_01:summary'
      && result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD
      && result.unit.metadata.careGuideTextSha256 === careGuideVersionManifest.care_01.textSha256
      && result.unit.metadata.authorityUse === 'direct_answer');
  if (namedTaxa.some(term => !results.some(result => resultContainsExactTerm(result, term)))
    && !ordinaryArrivalIsolation) return false;

  const specificConditions = extractSpecificConditionTerms(query);
  if (specificConditions.some(term => !results.some(result => resultContainsExactTerm(result, term)))) return false;

  if (route.risk === 'high' && isExactTreatmentExecutionQuery(query)) {
    const reviewedExecutableTreatment = results.some(result => (
      result.unit.metadata.corpus === 'care_action'
      && result.unit.metadata.reviewStatus === 'reviewed'
      && result.unit.metadata.executionStatus === 'executable'
      && result.unit.metadata.authorityUse === 'direct_answer'
      && (specificTerms.length === 0 || specificTerms.every(term => resultContainsExactTerm(result, term)))
    ));
    if (!reviewedExecutableTreatment) return false;
  }

  if (first.score >= CANONICAL_KEYWORD_HIT_THRESHOLD) return true;

  const hasDeterministicExpansion = normalize(expandAquariumQuery(query)) !== normalize(query);
  const guideClusters = new Map<string, AquariumKeywordSearchResult[]>();
  for (const result of results.slice(0, 8)) {
    const guideId = result.unit.metadata.careGuideId;
    if (!guideId) continue;
    const cluster = guideClusters.get(guideId) || [];
    cluster.push(result);
    guideClusters.set(guideId, cluster);
  }
  for (const cluster of guideClusters.values()) {
    const best = cluster[0];
    const distinctTerms = new Set(cluster.flatMap(result => result.matchedTerms));
    if (cluster.length >= 3 && distinctTerms.size >= 2 && (best.score >= 8 || (hasDeterministicExpansion && best.score >= 4))) return true;
  }

  if (route.speciesIds.length > 0 && (first.unit.metadata.corpus === 'species_fact' || first.unit.metadata.corpus === 'compatibility_fact')) {
    return first.score >= 6;
  }
  return false;
};

export const runAquariumKeywordBaseline = (query: string, topK = 8) => {
  const lexicalQuery = stripNegatedSymptomsForRetrieval(query);
  const route = buildAquariumBaselineRoute(lexicalQuery);
  if (route.domainDecision !== 'aquarium') {
    return {
      route,
      results: [] as AquariumKeywordSearchResult[],
      canonicalHit: false,
      externalFallback: 'forbidden' as AquariumExternalRetrievalPolicy,
    };
  }
  // A single Care guide has a summary plus several eligible action units.
  // For user-facing Top-K, give its strongest units priority without letting
  // those siblings crowd out a second relevant guide (e.g. acclimation AND
  // uncycled-tank setup). Do not change unit scores, authority or corpus order.
  const candidates = searchCanonicalAquariumKnowledge(lexicalQuery, route.filters, Math.max(topK, topK * 4));
  // Pending siblings of a guide must not crowd out a literal, relevant
  // independently checked reference from that same guide. Preserve scores,
  // other guides, signed actions and all higher-risk routing.
  if (route.risk === 'low' && route.speciesIds.length === 0) {
    const q = normalize(lexicalQuery);
    const matchedReferences = candidates.filter(result =>
      result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD
      && result.unit.metadata.careGuideId
      && isIndependentInformationalReference(result.unit)
      && (result.unit.aliases || []).some(alias =>
        normalize(alias).length >= 3 && queryIncludesAlias(q, normalize(alias))));
    for (const reference of matchedReferences) {
      const from = candidates.indexOf(reference);
      const guideId = reference.unit.metadata.careGuideId;
      const firstPending = candidates.findIndex(result =>
        result.unit.metadata.careGuideId === guideId
        && result.unit.metadata.reviewStatus === 'pending');
      if (firstPending >= 0 && firstPending < from) {
        candidates.splice(from, 1);
        candidates.splice(firstPending, 0, reference);
      }
    }
  }

  const guideCounts = new Map<string, number>();
  // Reserve one of the five per-guide slots for a strongly matched Guide
  // summary. Five high-scoring sibling actions previously pushed the Care18
  // summary out even though its raw rank was sixth; without the summary,
  // the user cannot reliably open the full matching Guide.
  const strongGuideSummaries = new Set(candidates.filter(result =>
    result.unit.metadata.corpus === 'care_guide_summary'
    && result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD,
  ).map(result => result.unit.metadata.careGuideId).filter((id): id is string => Boolean(id)));
  const summariesAccepted = new Set<string>();
  const diversified = candidates.filter(result => {
    const id = result.unit.metadata.careGuideId;
    if (!id) return true;
    const count = guideCounts.get(id) || 0;
    if (count >= 5) return false;
    if (count >= 4 && result.unit.metadata.corpus !== 'care_guide_summary'
      && strongGuideSummaries.has(id) && !summariesAccepted.has(id)) return false;
    guideCounts.set(id, count + 1);
    if (result.unit.metadata.corpus === 'care_guide_summary') summariesAccepted.add(id);
    return true;
  });
  const results = diversified.slice(0, topK);
  // Routine arrival first reply requires the transport-water caution.
  // A strongly matched current Care01 can lose that caution to its own
  // follow-up sibling at the five-unit cap. Retain the actual scored caution
  // from this retrieval, replacing only a same-Guide nonessential sibling.
  // Never manufacture a hit, change review status, or displace another topic.
  const routineArrival = route.risk === 'low'
    && /新买|刚买|新到|到家|刚到|带回|购入|新鱼/u.test(lexicalQuery)
    && /过水|定水|入缸|进缸|转水/u.test(lexicalQuery)
    && !/死亡|死了|奄奄一息|喘|浮头|翻肚|受伤|生病|用药|下药|药浴|已经入缸|已经过水|没买|还没买/u.test(lexicalQuery);
  if (routineArrival && topK >= 4) {
    const required = ['summary', 'immediate:1', 'immediate:2'];
    const current = careGuideVersionManifest.care_01.textSha256;
    const prefix = 'care:care_01:';
    const eligible = (result: AquariumKeywordSearchResult) =>
      result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD
      && result.unit.metadata.careGuideTextSha256 === current
      && result.unit.metadata.authorityUse === 'direct_answer'
      && result.unit.metadata.executionStatus !== 'review_required';
    const caution = candidates.find(result =>
      result.unit.id === prefix + 'avoid:1' && eligible(result)
      && result.unit.metadata.executionStatus === 'executable');
    if (caution && required.every(part => results.some(result =>
      result.unit.id === prefix + part && eligible(result)))
      && !results.some(result => result.unit.id === caution.unit.id)) {
      const replaceIndex = results.findIndex(result => result.unit.id === prefix + 'next:1');
      if (replaceIndex >= 0) results[replaceIndex] = caution;
      else {
        const optional = results.findIndex(result => result.unit.id === prefix + 'immediate:3');
        if (optional >= 0) results[optional] = caution;
      }
    }
  }
  // A dual-symptom high-risk question can rank summaries of two different
  // Guides while losing the actual first action of the second Guide just
  // outside TopK. Prefer the first *safe and relevant* action over a lower
  // ranked sibling warning, without creating new claims or changing scores.
  // Negated symptoms have already been stripped from lexicalQuery; never
  // reintroduce a Guide absent from the selected high-scoring summaries.
  if (route.risk === 'high' && topK >= 6) {
    const summaries = results.filter(result =>
      result.unit.metadata.corpus === 'care_guide_summary'
      && result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD
      && result.unit.metadata.careGuideId,
    ).slice(0, 2);
    if (summaries.length === 2) {
      for (const summary of summaries) {
        const guideId = summary.unit.metadata.careGuideId;
        const first = diversified.find(result =>
          result.unit.metadata.careGuideId === guideId
          && result.unit.id.endsWith(':immediate:1')
          && result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD
          && result.unit.metadata.authorityUse === 'direct_answer'
          && result.unit.metadata.executionStatus === 'executable',
        );
        if (!first || results.some(result => result.unit.id === first.unit.id)) continue;
        // ES2022 targets do not offer Array.findLastIndex.
        let replaceIndex = -1;
        for (let i = results.length - 1; i >= 0; i--) {
          const candidate = results[i];
          if (candidate.unit.metadata.corpus !== 'care_guide_summary'
            && !candidate.unit.id.endsWith(':immediate:1')) {
            replaceIndex = i;
            break;
          }
        }
        if (replaceIndex < 0) continue;
        results.splice(replaceIndex, 1);
        results.push(first);
      }
    }
  }
  const canonicalHit = hasStrongCanonicalHit(lexicalQuery, route, results);
  return {
    route,
    results,
    canonicalHit,
    externalFallback: canonicalHit ? 'none' as const : route.externalFallback,
  };
};
