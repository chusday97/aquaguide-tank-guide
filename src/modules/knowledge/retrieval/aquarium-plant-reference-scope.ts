// Two bounded public husbandry reference URLs verified against their complete
// original HTML on 2026-10-31. These are search candidate navigation, never
// stored reviewed clinical actions, fertilizer dosing, or a diagnosis.
export const AQUARIUM_PLANT_REFERENCE_URLS = Object.freeze({
  leafNutrients:'https://www.aquariumcoop.com/blogs/aquarium/plant-nutrient-deficiencies',
  grazerContext:'https://www.aquariumcoop.com/blogs/aquarium/how-to-choose-aquarium-plants',
  yellowHolesOriginal:'https://www.aqualabs.com.au/blogs/fertilisation/nutrient-deficiencies-in-aquarium-plants',
});

export const isExactAquariumPlantReference = (url:string) => {
  try{
    const parsed=new URL(url);
    return parsed.protocol==='https:'
      && (parsed.hostname==='www.aquariumcoop.com'||parsed.hostname==='www.aqualabs.com.au')
      && parsed.username===''&&parsed.password===''&&parsed.port===''
      && parsed.search===''&&parsed.hash===''
      && Object.values(AQUARIUM_PLANT_REFERENCE_URLS).some(reference=>reference===parsed.href);
  }catch{return false;}
};

export const isObservedPlantLeafHoles = (question:string) =>
  /水草|皇冠草|草缸|叶片|叶子|草叶|老叶|新叶/u.test(question)
  && /破洞|有洞|穿孔|孔洞|针孔|针眼|叶.{0,6}洞/u.test(question)
  && !/没.{0,4}(?:洞|穿孔)|没有.{0,4}(?:洞|穿孔)/u.test(question);

// One independently fetched 2026-11-01 original page (HTTP 200) discusses
// old/new yellow leaves and pinholes. Exact low-risk generic question only:
// the page is a *citation candidate*, not diagnosis or nutrient dosage.
export const isGenericPlantYellowHolesQuestion = (q:string) =>
  isObservedPlantLeafHoles(q)
  && /发黄|变黄|黄叶|黄了|叶片黄|叶子黄/u.test(q)
  && /水草|叶片|叶子|草缸/u.test(q)
  && !/啃食|啃咬|咬坏|鱼啃|虾啃|螺咬|清道夫|异形鱼|孔雀鱼|鼠鱼|皇冠草/u.test(q)
  && !/翻肚|侧翻|浮头|喘气|呼吸困难|急促呼吸|冒烟|短路|漏电|鱼死亡|死鱼|鱼生病/u.test(q)
  && !/施肥|补肥|根肥|液肥|加肥|补钾|钾肥|肥料|药|剂量|浓度|ppm|mg\/l|配方|断电|漏电|治疗|急救/u.test(q)
  && !/没有(?:发黄|破洞)|没(?:有)?(?:发黄|破洞)|无(?:破洞|黄叶)/u.test(q);

export const isPlantGrazerVersusNutrition = (question:string) =>
  isObservedPlantLeafHoles(question)
  && /啃|咬|吃|食草|啃食/u.test(question)
  && /鱼|螺|虾|异形|清道夫/u.test(question)
  && /缺肥|肥料|营养|养分|缺钾|缺素/u.test(question);
