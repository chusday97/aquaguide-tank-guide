import type { CareTopic } from '../../data/careTopicsData';
import { getCanonicalRuntimeCareTopic } from '../../data/runtimeRuleContent';

export type CareCategoryId =
  | 'all'
  | 'fish_health'
  | 'water_quality'
  | 'new_stock'
  | 'feeding'
  | 'maintenance'
  | 'breeding'
  | 'death'
  | 'equipment'
  | 'beginner';

const getCanonicalText = (topic: CareTopic) => {
  const canonical = getCanonicalRuntimeCareTopic(topic) || topic;
  return [
    canonical.id,
    canonical.title,
    canonical.category,
    canonical.summary,
    ...canonical.keywords,
  ].join(' ');
};

export const matchesCareCategory = (topic: CareTopic, categoryId: CareCategoryId) => {
  if (categoryId === 'all') return true;
  const text = getCanonicalText(topic);

  switch (categoryId) {
    case 'fish_health':
      return /鱼只异常|疾病|生病|白点|烂尾|趴缸|拒食|浮头|呼吸|喘|追咬|打架/.test(text);
    case 'water_quality':
      return /水质|水浑|白浊|发白|发绿|异味|油膜|氨氮|亚硝酸盐|绿水/.test(text);
    case 'new_stock':
      return topic.id === 'care_01'
        || /新鱼|入缸|过水|检疫/.test(text);
    case 'feeding':
      return /日常喂食|喂食|饲料|残饵|拒食/.test(text);
    case 'maintenance':
      return /换水维护|换水|困水|除氯|清洁|日常养护/.test(text);
    case 'breeding':
      return /怀孕|鱼苗|繁殖|母鱼|临产|产后|开口|平游/.test(text);
    case 'death': {
      const canonical = getCanonicalRuntimeCareTopic(topic) || topic;
      return /死亡处理|死鱼|异常死亡/.test(`${canonical.title} ${canonical.category}`);
    }
    case 'equipment':
      return /设备问题|设备维护|设备|过滤|滤材|加热棒|气泵|灯光|水泵/.test(text);
    case 'beginner':
      return /新手|新缸|开缸|新鱼|入缸|过水|换水|白浊/.test(text);
    default:
      return false;
  }
};

export const getCareCategoryTopicIds = (topics: CareTopic[], categoryId: CareCategoryId) => (
  topics.filter(topic => matchesCareCategory(topic, categoryId)).map(topic => topic.id)
);
