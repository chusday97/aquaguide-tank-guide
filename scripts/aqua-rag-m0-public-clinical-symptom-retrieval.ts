/**
 * General symptom passage retriever, not question-answer templates.
 * This is a SMALL public-page text snapshot when the local full-HTML
 * fingerprint check is unavailable. Its quotes are checked against public
 * article text; it MUST NOT be misreported as a signed scientific review,
 * an HTML-SHA verified source, or permission to treat a fish.
 *
 * A future original-HTML indexed crawler may replace this snapshot only
 * after verifying paragraph quotes and original document fingerprints.
 */
import {classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';

export type ClinicalTextFact=Readonly<{ id:string;url:string;publisher:string;title:string;
 /** <=25-word source excerpt, quoted verbatim in the public article text. */
 quote:string;
 /** Faithful bounded general meaning; not an individual diagnostic verdict. */
 statementZh:string;visibleWhen:string;checkZh?:string; terms:readonly string[];
 quoteScope:'public_page_text_snapshot_not_html_sha_verified';
 expertSigned:false;actionPermission:false;licenseReviewed:false;
}>;
const UF='https://ask.ifas.ufl.edu/publication/FA004';
const AQ='https://www.aqueon.com/articles/aquarium-disease-prevention';
const PFK='https://www.practicalfishkeeping.co.uk/features/frequently-asked-questions-on-treating-sick-fish/';
export const AQUA_CLINICAL_TEXT_FACTS:readonly ClinicalTextFact[]=[
 {id:'clinical:uf:fin-signs',url:UF,publisher:'UF/IFAS Extension',title:'Introduction to Fish Health Management',
  quote:'These include the presence of sores (ulcers or hemorrhages), ragged fins',
  statementZh:'公开鱼类健康资料将溃疡、出血斑及鳍缘破损列为需要警惕的体表异常；单一表现并不能指向唯一病原。',
  visibleWhen:'鱼鳍边缘出现毛边、缺口，或体表同时有出血斑、溃疡',terms:['fin','fray','ulcer'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:uf:unusual-behavior',url:UF,publisher:'UF/IFAS Extension',title:'Introduction to Fish Health Management',
  quote:'gasping at the surface, or rubbing against objects indicate something may be wrong.',
  statementZh:'鱼在水面喘气或反复摩擦物体属于需要进一步检查的行为异常，不足以独立认定特定感染。',
  visibleWhen:'鱼持续在水面喘气，或反复摩擦缸内物体',terms:['breath','rub'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:uf:abdomen-enlargement',url:UF,publisher:'UF/IFAS Extension',title:'Introduction to Fish Health Management',
  quote:'an enlarged, fluid-filled abdomen and protruding eyes.',
  statementZh:'公开鱼类健康资料将腹部明显膨大列为一种需要调查的身体变化，但不能仅靠鼓肚确定原因。',
  visibleWhen:'鱼的腹部明显膨大或继续增大',terms:['abdomen','swelling'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:uf:protruding-eye',url:UF,publisher:'UF/IFAS Extension',title:'Introduction to Fish Health Management',
  quote:'an enlarged, fluid-filled abdomen and protruding eyes.',
  statementZh:'公开资料记录了鱼眼球突出这一类异常体征；需要区分是单侧还是双侧，不能直接推定原因。',
  visibleWhen:'鱼眼球明显突出，或只有一侧异常隆起',terms:['eye','swelling'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:aq:visible-signs',url:AQ,publisher:'Aqueon',title:'Freshwater Aquarium Disease Prevention, Recognition and Treatment',
  quote:'Look for white spots, cloudy eyes, bloody patches, a white body film or torn, ragged fins.',
  statementZh:'公开水族养护资料建议从白点、眼部浑浊、出血斑、体表白膜和鱼鳍撕裂等不同表现区分情况，不应将它们视为同一种病。',
  visibleWhen:'鱼体有白点、眼部浑浊、出血斑、白膜或鳍缘撕裂',terms:['fin','fray','red','blood','eye','cloud','white','ulcer'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:aq:fin-disease-observations',url:AQ,publisher:'Aqueon',title:'Freshwater Aquarium Disease Prevention, Recognition and Treatment',
  quote:'cloudy eyes, tattered fins, and hemorrhaging (bloody patches) or open sores (ulcers)',
  statementZh:'鳍部破损、体表出血斑或溃疡可见于部分鱼病；有无伴随症状及变化范围更值得核对，但不能由此确定病原。',
  visibleWhen:'鳍缘破损并出现出血斑，或体表同时出现溃疡',terms:['fin','fray','red','blood','ulcer','eye','cloud'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:aq:breathing',url:AQ,publisher:'Aqueon',title:'Freshwater Aquarium Disease Prevention, Recognition and Treatment',
  quote:'fish do not normally gasp at the surface.',
  statementZh:'持续在水面喘气不是可直接忽略的正常表现，必须关注呼吸、活动及多条鱼是否同时异常。',
  visibleWhen:'鱼持续在水面喘气，或多条鱼同时出现呼吸异常',terms:['breath'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:pfk:fin-rot-blood',url:PFK,publisher:'Practical Fishkeeping',title:'Frequently asked questions on treating sick fish',
  quote:'The fins and tail become streaked with blood and they begin to fray.',
  statementZh:'公开鱼病资料描述过鱼鳍血丝与鳍缘逐渐破损并存的现象；这只是需要考虑的异常方向，不能直接确诊病原。',
  visibleWhen:'鳍缘出现血丝、发红，或破损范围继续扩大',terms:['fin','fray','red','blood'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:pfk:rubbing',url:PFK,publisher:'Practical Fishkeeping',title:'Frequently asked questions on treating sick fish',
  quote:'Protozoan infections irritate the fish and make them itch.',
  statementZh:'某些寄生虫性刺激可伴随鱼体发痒、蹭擦表现，但蹭缸本身不等于已感染寄生虫。',
  visibleWhen:'鱼反复蹭擦缸内物体，并伴随体表异常',terms:['rub'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:oa:fish-surface-stress',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9656208/',
  publisher:'MDPI / original authors (CC BY 4.0)',title:'Advanced Techniques for the Intelligent Diagnosis of Fish Diseases: A Review',
  quote:'Fish are often subjected to a variety of physical, chemical, and biological stresses that could damage the surface of the fish.',
  statementZh:'鱼体表面异常可能涉及物理、化学或生物性压力，不能仅凭局部发红、肿胀或鳞片变化确定具体病因。',
  visibleWhen:'鱼体表面出现局部发红、肿胀、颜色或鳞片形态变化',
  terms:['body_surface','red','swelling','scale_rise','color_spot'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:oa:ornamental-bacterial-signs',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12029747/',
  publisher:'MDPI / original authors (CC BY 4.0)',title:'Antibiotic Abuse in Ornamental Fish: An Overlooked Reservoir for Antibiotic Resistance',
  quote:'Pathogenic microorganisms including Edwardsiella, Flavobacterium, and Shewanella spp. cause diseases like hemorrhagic septicemia, fin rot, skin ulcers, and exophthalmia',
  statementZh:'部分观赏鱼感染性疾病可伴随鱼鳍破损或皮肤溃疡，但这些伴随体征并不等于当前鱼已感染某种病原。',
  visibleWhen:'局部发红或肿胀以外，还伴随明确破溃或鳍缘破损',
  terms:['body_surface','red','swelling','scale_rise','color_spot'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:oa:mouth-integrity-tilapia',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC13111080/',
  publisher:'Frontiers / Martínez-Yáñez (CC BY 4.0)',
  title:'EPI-DOM framework for assessing fish welfare: external and internal indicators for tilapia',
  quote:'Visible cuts, erosions, or inflammation of the lips and jaw, including focal hemorrhage, irregular margins, and difficulty capturing feed',
  statementZh:'罗非鱼健康研究记录了鱼嘴唇和颌部发炎、局部破损、边缘不规则或取食困难等不同体征；鱼嘴红肿只能提示需要区分这些外观，不能直接判为感染。',
  visibleWhen:'鱼嘴唇或颌部发红，并伴随擦破、边缘不规则或取食困难',
  checkZh:'从外部核对鱼嘴唇的红肿是否伴随破损、边缘变化或取食困难，并记录是否继续扩大。',
  terms:['mouth','red','swelling'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:oa:scale-raise-salmon-scope',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12845207/',
  publisher:'MDPI / Polley et al. (CC BY 4.0)',
  title:'Review of Major and Minor Pathogens of Adult Pacific Salmon in Freshwater',
  quote:'expanding the scale pockets of infected fish, causing raised scales and white patches that give an undesirable appearance',
  statementZh:'鲑鱼的研究记录过鱼鳞翘起同时出现白色斑块的情况；仅凭观赏鱼的鳞片竖起不能套用鲑鱼病因，更不能认为已经感染。',
  visibleWhen:'鱼鳞翘起还伴有局部白色斑块或扩大',
  checkZh:'记录鱼鳞翘起是零星还是成片，并从外部观察是否同时出现白色斑块。',
  terms:['body_surface','scale_rise'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
 {id:'clinical:oa:skin-red-spots-tilapia',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC13111080/',
  publisher:'Frontiers / Martínez-Yáñez (CC BY 4.0)',
  title:'EPI-DOM framework for assessing fish welfare: external and internal indicators for tilapia',
  quote:'Small pinpoint or diffuse red spots on the skin, visible to the naked eye, indicative of superficial vascular damage',
  statementZh:'罗非鱼资料描述了肉眼可见的点状或弥散红斑及其可能关联的表层血管变化；鱼腹的紫色斑块不能直接等同于这些红斑，需要分别核对颜色和边界。',
  visibleWhen:'鱼体表斑块呈红色点状或弥散分布，或与原先紫色描述不同',
  checkZh:'记录鱼体表斑块的颜色、边界和范围，并核对是否另外出现点状红斑。',
  terms:['body_surface','color_spot'],
  quoteScope:'public_page_text_snapshot_not_html_sha_verified',expertSigned:false,actionPermission:false,licenseReviewed:false},
];/** Cross-language symptom concepts only. No sentence, disease verdict or * treatment is keyed to a particular user question. */
const concepts=[
 {name:'fin',zh:/(?:鳍|鱼尾|尾巴|尾部)/u},
 {name:'fray',zh:/(?:破损|破裂|裂开|裂口|缺损|烂鳍|毛边|腐烂|破洞|缺口)/u},
 {name:'red',zh:/(?:发红|泛红|红斑|血丝|血线|充血|出血|红色|红肿)/u},
 {name:'blood',zh:/(?:血丝|血线|充血|出血|溃疡|红斑)/u},
 {name:'ulcer',zh:/(?:溃烂|溃疡|伤口|烂肉|出血点)/u},
 {name:'eye',zh:/(?:眼睛|眼球|凸眼|蒙眼|眼白|眼部)/u},
 {name:'cloud',zh:/(?:浑浊|蒙眼|白膜|眼睛发白|眼白)/u},
 {name:'abdomen',zh:/(?:腹部|鱼肚|鼓肚|肚子|腹水|腹胀)/u},
 {name:'swelling',zh:/(?:肿|鼓|凸|突出|隆起|变大|膨大)/u},
 {name:'breath',zh:/(?:呼吸|喘气|急促|浮头|水面吸气|缺氧)/u},
 {name:'rub',zh:/(?:蹭缸|擦缸|蹭石|磨蹭|摩擦|挠痒)/u},
 {name:'white',zh:/(?:白点|白斑|白膜|白色|发白|棉絮)/u},
 {name:'body_surface',zh:/(?:鱼嘴|鱼口|鱼腹|鱼鳞|鱼皮|鱼身|鱼体|体表)/u},
 {name:'mouth',zh:/(?:鱼嘴|鱼口|嘴部|口周|嘴唇|鱼唇)/u},
 {name:'scale_rise',zh:/(?:鳞片.{0,8}(?:翘|竖|立)|鱼鳞.{0,8}(?:翘|竖|立)|松鳞|立鳞|竖鳞)/u},
 {name:'color_spot',zh:/(?:紫色|发紫|斑块|斑片|颜色异常|局部变色)/u},
];
const symptomBearing=/(?:鱼|鱼鳍|鳃|虾|水族|体表|白点|鳍部|蒙眼|凸眼|腹水|蹭缸|浮头)/u;
// Positive *current USER* observation is required. Negated symptoms are
// discriminators, not permission to retrieve disease facts about their presence.
export const isPositivelyReportedConcept=(pattern:RegExp,question:string)=>{
 const scan=new RegExp(pattern.source,'gu');
 for(const m of question.matchAll(scan)){
  const before=question.slice(Math.max(0,m.index-13),m.index);
  if(!/(?:没有|没见|未见|未发现|没看到|没有看到|没发现|未出现|并无|不存在|不见|不是|有没有|有无|是否|担心有|怀疑有).{0,8}$/u.test(before))return true;
 }
 return false;
};
const bodyPartOnly=new Set(['fin','body_surface','eye','mouth','abdomen']);
export const retrievePublicClinicalSymptomPassages=(
 question:string,priorUserQuestions:readonly string[]=[],
):ClinicalTextFact[]=>{
 // Explicit fiction/game contexts do not become real animal health evidence.
 // Do not reject colloquial fishkeeper wording such as "鱼频繁蹭缸" simply
 // because the older keyword router does not yet classify that wording.
 if(classifyAquariumQaDomain(question)==='out_of_scope'
  &&/(?:游戏|电影|动画片?|动漫|小说|电视剧|绘本)/u.test(question))return[];
 const current=concepts.filter(x=>isPositivelyReportedConcept(x.zh,question)).map(x=>x.name);
 // A bare body part is not evidence of the lesion described by a quote.
 // Require a positive MORPHOLOGICAL/behavioral observation, or fail closed
 // to the general model with independent symptom and action review.
 if(!current.length||current.every(x=>bodyPartOnly.has(x))||(!symptomBearing.test(question)
  &&!priorUserQuestions.slice(-2).some(q=>symptomBearing.test(q))))return[];
 // Do not pull a disease from unrelated history into the current question.
 const matches=AQUA_CLINICAL_TEXT_FACTS.map(f=>{
  const shared=current.filter(x=>f.terms.includes(x));
  // A short, directly matching morphological source should outrank a broad
  // surface-stress paragraph. This is retrieval relevance, not diagnosis.
  const score=shared.reduce((n,x)=>n+(['fin','red','fray','scale_rise','color_spot','mouth'].includes(x)?2:1),0)
   +(shared.length>=2&&f.terms.length<=3?2:0);
  return{fact:f,score,matched:shared.length};
 }).filter(x=>x.matched>=(current.length>=2?2:1)&&x.score>=(current.length>=2?2:1)
    // A broad mention of whiteness does not entail the cited white spots/film:
    // only admit the one-term exception for the exact visible morphology described.
    // Cotton-like lesions remain an evidence gap unless supported directly.
    ||x.matched>=1&&current.includes('white')&&x.fact.terms.includes('white')
      &&/(?:白点|白斑|白膜|白色.{0,2}(?:斑|点))/u.test(question))
   .sort((a,b)=>b.score-a.score||((a.fact.publisher==='UF/IFAS Extension'?3:a.fact.publisher==='Practical Fishkeeping'?2:1)
    -(b.fact.publisher==='UF/IFAS Extension'?3:b.fact.publisher==='Practical Fishkeeping'?2:1))*(-1)
    ||a.fact.id.localeCompare(b.fact.id));
 if(!matches.length)return[];
 const picked:ClinicalTextFact[]=[];
 const seen=new Set<string>();
 for(const row of matches){
  // Two different source publishers are preferred when the source scope
  // allows; at most one short excerpt per article in a user answer.
  if(seen.has(row.fact.url))continue;
  picked.push(row.fact);seen.add(row.fact.url);
  if(picked.length===2)break;
 }
 return picked;
};
export const renderPublicClinicalSymptomResult=(
 question:string,facts:readonly ClinicalTextFact[],reportedObservation='',
)=>{
 if(!facts.length)return null;
 if(facts.some(f=>f.actionPermission||f.expertSigned||f.licenseReviewed
  ||f.quoteScope!=='public_page_text_snapshot_not_html_sha_verified'))return null;
 const sources=facts.map((f,i)=>({id:'S'+(i+1),title:f.title,url:f.url,
  sourceId:f.id,publisher:f.publisher,quote:f.quote}));
 if(reportedObservation.trim()){
  // Distinguish an explicitly reported NEW observation from general source
  // examples. Do not replay the entire first-turn differential after history
  // has provided real user evidence; do not interpret absence as diagnosis.
  const observed=reportedObservation.trim().slice(0,110);
  const remaining=facts.length>1?facts[1]:facts[0];
  const remainingId=facts.length>1?'S2':'S1';
  const update=[
   '结论：你本轮明确补充了「'+observed+'」。这些是当前已报告的情况；不能仅凭它们确认或排除具体病因。',
   '本轮重点：公开资料还列有另一项需要核对的可见线索：**如果'+remaining.visibleWhen+'**，应当关注其变化；这是来源中描述的可能表现，不代表你已经观察到。 ['+remainingId+']',
   '判断依据：'+facts[0].statementZh+' [S1] 目前不应将未报告的表现直接套用到这条鱼。',
   '下一步：继续记录你刚描述的「'+observed+'」是否保持不变；重点从外部观察「'+remaining.visibleWhen+'」是否新出现或加重。',   '需及时求助的情况：如果出现明显呼吸困难、失衡、多条鱼同时异常或迅速恶化，应寻求水生动物专业人员帮助。',
   '来源：公开原网页文本短摘录已核对；原HTML指纹与独立专家签核尚未完成，以上仅用于一般现象解释，不授权实体处理。',
  ];
  return{answer:update.join('\n'),sources};
 }

 // The initial message must already contain the highest-ranked supported
 // fact, not defer every useful result to a branch selection or second turn.
 const direct='针对你描述的「'+question.slice(0,85)+'」，当前可参考的资料指出：'
   +facts[0].statementZh+' [S1] 这只是一般排查线索，不能据此确诊或自行治疗。';
 const lines=['结论：'+(reportedObservation?'结合你补充的「'+reportedObservation.slice(0,85)+'」，':'')+direct,
  '可能性（公开资料的一般描述，非确诊）：',
  ...facts.map((f,i)=>'- **如果'+f.visibleWhen+'**：'
   +(i===0?'这是首条资料提示的可见情况，可优先核对是否真的出现；未报告的表现不能当作已发生。':f.statementZh)
   +' [S'+(i+1)+']'),
  '下一步：'+(facts[0].checkZh??'现在先记录已看见的异常部位、形态和范围，留意是否持续扩大；同时从外部观察呼吸与游姿有没有明显变化。'),  '需及时求助的情况：如果出现明显呼吸困难、失衡、多条鱼同时异常或迅速恶化，应寻求水生动物专业人员帮助。',
  '来源：公开原网页文本短摘录已核对；原HTML指纹与独立专家签核尚未完成，以上仅用于一般现象解释，不授权实体处理。']; return{answer:lines.join('\n'),sources};
};
