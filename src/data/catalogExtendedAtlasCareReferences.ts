/** Display-only adapter for B2–B4; never consumed by stocking or compatibility authority. */
import coral from './catalogCoralCareBatch18References.json';
import other from './catalogB2Remaining20References.json';
import coralGaps from './catalogB2Gap14References.json';
import plant22 from './catalogB3PlantBatch22References.json';
import plant16 from './catalogB3PlantBatch16References.json';
import plant14 from './catalogB3PlantFinal14References.json';
import plantLinks from './catalogB3PlantReuse14References.json';
import plantGaps from './catalogB3PlantGapReferences.json';
import plantFinalGaps from './catalogB3PlantGapFinalReferences.json';
import hardscape from './catalogB4Hardscape11References.json';

type SourceTable = Record<string, readonly string[]>;
type Ref = { source: string; scope: string; zh: string; en: string };
type RecordRow = { id: string; scientificName: string; kind: string; compatibilityEligible: boolean; fields: Record<string,Ref|null>; risk?: Ref; identityNote?: string };
type Batch = { sources: SourceTable; records: RecordRow[] };
type Gap = Ref & { id: string; field: string; status?: string };
type Hold = { id: string; field: string; zh: string; en: string; status: string };
type Link = { id: string; scientificName: string; referenceRecordId: string; compatibilityEligible: boolean };
export type ExtendedReference = Ref & { publisher: string; url: string };
export type ExtendedCareField = { key: string; label: readonly [string,string]; reference: ExtendedReference|null; hold?: {zh:string;en:string} };
export type ExtendedCareProfile = { id:string; kind:string; category:string; scientificName:string; compatibilityEligible:false; fields:ExtendedCareField[]; identityNote?:string; referenceRecordId?:string };
const labels:Record<string,readonly [string,string]> = {
 temperature:['水温','Water temperature'],water_temperature:['水温','Water temperature'],specific_gravity:['海水比重','Specific gravity'],ph:['pH','pH'],kh:['碳酸盐硬度 KH','KH'],calcium:['钙','Calcium'],magnesium:['镁','Magnesium'],nitrate:['硝酸盐','Nitrate'],phosphate:['磷酸盐','Phosphate'],ammonia_nitrite:['氨与亚硝酸盐','Ammonia and nitrite'],light:['光照','Lighting'],flow:['水流','Flow'],feeding:['饲喂','Feeding'],spacing:['摆放间距','Spacing'],maintenance:['日常维护','Maintenance'],safety:['安全注意事项','Safety'],housing:['饲养环境','Housing'],substrate:['底床','Substrate'],filtration:['过滤','Filtration'],social:['群养条件','Social housing'],health:['健康观察','Health'],land_access:['陆区','Land access'],air_temperature:['空气温度','Air temperature'],humidity:['湿度','Humidity'],water_dish:['水盆','Water dish'],placement:['摆放与适用场景','Placement'],compatibility_risk:['同缸风险','Tankmate risks'],predation_risk:['捕食风险','Predation risk'],acclimation:['适应过程','Acclimation'],transfer_safety:['转移安全','Transfer safety'],co2:['CO₂需求参考','CO₂ reference'],position:['种植位置','Planting position'],growth:['生长速度','Growth rate'],difficulty:['养护难度','Difficulty'],nutrition:['营养供给','Nutrition'],water:['水质条件','Water conditions'],material:['材质','Material'],water_effect:['水质影响','Water effects'],preparation:['入缸前准备','Preparation'],lifespan:['使用寿命参考','Lifespan reference'],risk:['安全与风险','Safety and risks']
};
const profiles = new Map<string,ExtendedCareProfile>();
function sourceRef(v:Ref, table:SourceTable):ExtendedReference|null {
 const pair=table[v.source];
 const url=pair?.[1]??(v.source.startsWith('https://')?v.source:'');
 if(!url.startsWith('https://')||!v.zh||!v.en)return null;
 return {...v,publisher:pair?.[0]??(url.includes('flowgrow.de')?'Flowgrow':url.includes('tropica.com')?'Tropica':new URL(url).hostname),url};
}
function register(batch:Batch,category:string|((r:RecordRow)=>string)) {
 for(const row of batch.records){
  if(profiles.has(row.id)||row.compatibilityEligible!==false)throw new Error('Duplicate or eligible atlas display profile: '+row.id);
  const fields=Object.entries(row.fields).map(([key,v])=>({key,label:labels[key]??[key,key] as const,reference:v?sourceRef(v,batch.sources):null}));
  if(row.risk)fields.push({key:'risk',label:labels.risk,reference:sourceRef(row.risk,batch.sources)});
  profiles.set(row.id,{id:row.id,kind:row.kind,category:typeof category==='string'?category:category(row),scientificName:row.scientificName,compatibilityEligible:false,fields,identityNote:row.identityNote});
 }
}
register(coral as unknown as Batch,'珊瑚/海水无脊椎');
register(other as unknown as Batch,r=>['axolotl','newt','frog'].includes(r.kind)?'两栖/爬宠':'珊瑚/海水无脊椎');
for(const batch of [plant22,plant16,plant14])register(batch as unknown as Batch,'水草');
register(hardscape as unknown as Batch,'硬景/底床');
function applyGap(g:Gap,table:SourceTable,allow:boolean) {
 const field=profiles.get(g.id)?.fields.find(f=>f.key===g.field);
 if(!field||field.reference)throw new Error('Invalid atlas gap: '+g.id+':'+g.field);
 if(allow){const value=sourceRef(g,table);if(!value)throw new Error('Missing source for atlas gap: '+g.id);field.reference=value;}
 else field.hold={zh:g.zh,en:g.en};
}
for(const g of coralGaps.records as Gap[])applyGap(g,coralGaps.sources,g.status==='reference_candidate');
for(const g of [...plantGaps.records,...plantFinalGaps.records] as Gap[])applyGap(g,{},true);
for(const g of plantFinalGaps.dispositions as Hold[]){
 const field=profiles.get(g.id)?.fields.find(f=>f.key===g.field);
 if(!field||field.reference)throw new Error('Invalid hold: '+g.id+':'+g.field);
 field.hold={zh:g.zh,en:g.en};
}
for(const row of [...plantLinks.records,...plant16.reuse] as Link[]){
 const p=profiles.get(row.referenceRecordId);
 if(!p||p.category!=='水草'||p.scientificName!==row.scientificName||profiles.has(row.id)||row.compatibilityEligible!==false)throw new Error('Invalid atlas reference link: '+row.id);
 profiles.set(row.id,{...p,id:row.id,referenceRecordId:p.id,fields:p.fields.map(f=>({...f}))});
}
// Same catalog taxon in two records; supplier husbandry context, not a verified injection target.
for(const id of ['sp_0094','sp_0310']){
 const profile=profiles.get(id);
 const field=profile?.fields.find(f=>f.key==='co2');
 if(!profile||profile.scientificName!=='Echinodorus amazonicus'||!field||field.reference)throw new Error('Unexpected Amazon sword CO2 scope: '+id);
 field.reference={source:'https://www.aquapets.ca/products/echinodorus-amazonicus',publisher:'Aquapets',url:'https://www.aquapets.ca/products/echinodorus-amazonicus',scope:'species_reference',zh:'同名大叶皇冠供应商养护参考：不必额外注入CO₂，补充可促进生长；不设固定注入浓度。',en:'Named Amazon sword supplier reference: supplemental CO₂ is optional and may improve growth; no fixed dosing target is set here.'};
 delete field.hold;
}
// Household display references: exact catalog identity fence, not exact biological identification.
const householdGroupGapReferences = [
  {
    "id": "sp_0074",
    "taxon": "Bucephalandra sp.",
    "key": "water",
    "url": "https://www.aquariumcoop.com/blogs/aquarium/bucephalandra",
    "zh": "辣椒榕属参考：21–28℃、pH 6–8；避免骤变，转水后观察根茎和新叶。并非本商品品系独立验证值。",
    "en": "Bucephalandra genus reference: 21–28°C, pH 6–8. Keep conditions stable and monitor rhizomes and new leaves after submersion; not a verified variety-specific range."
  },
  {
    "id": "sp_0301",
    "taxon": "Bucephalandra sp. Blue",
    "key": "water",
    "url": "https://www.aquariumcoop.com/blogs/aquarium/bucephalandra",
    "zh": "辣椒榕属参考：21–28℃、pH 6–8；避免骤变，转水后观察根茎和新叶。并非本商品品系独立验证值。",
    "en": "Bucephalandra genus reference: 21–28°C, pH 6–8. Keep conditions stable and monitor rhizomes and new leaves after submersion; not a verified variety-specific range."
  },
  {
    "id": "sp_0100",
    "taxon": "Vesicularia sp.",
    "key": "light",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属圣诞莫斯参考：低至较强光均可适应，弱光下分枝较少；先用适中光照，观察藻类和枝条。",
    "en": "Related Christmas moss reference: tolerates a range of light; branching is reduced in dim light. Start with moderate light and observe algae and shoots."
  },
  {
    "id": "sp_0100",
    "taxon": "Vesicularia sp.",
    "key": "co2",
    "url": "https://tropica.com/products/vesicularia-montagnei-christmas-moss-003a-tc",
    "zh": "同属圣诞莫斯的CO₂需求较低；不强制额外注入，按实际生长调整。",
    "en": "Related Christmas moss is rated low in CO₂ demand; do not require extra injection solely for this plant."
  },
  {
    "id": "sp_0100",
    "taxon": "Vesicularia sp.",
    "key": "growth",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属参考：圣诞莫斯生长较慢；分枝和铺展随条件变化，不承诺固定生长速度。",
    "en": "Related Christmas moss grows slowly; branching and spread vary with conditions."
  },
  {
    "id": "sp_0100",
    "taxon": "Vesicularia sp.",
    "key": "difficulty",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属参考：中等养护难度；保持光照和水质稳定，观察分枝。",
    "en": "Related Christmas moss is rated medium difficulty; maintain stable conditions and monitor branching."
  },
  {
    "id": "sp_0100",
    "taxon": "Vesicularia sp.",
    "key": "water",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属圣诞莫斯资料：pH 5–7；仅作同属对照，不作为未知商品种的精确阈值。优先保持稳定。",
    "en": "Related Christmas moss reference: pH 5–7; comparison only, not a target for the unidentified trade form. Prioritize stability."
  },
  {
    "id": "sp_0357",
    "taxon": "Vesicularia sp. Giant",
    "key": "light",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属圣诞莫斯参考：低至较强光均可适应，弱光下分枝较少；先用适中光照，观察藻类和枝条。",
    "en": "Related Christmas moss reference: tolerates a range of light; branching is reduced in dim light. Start with moderate light and observe algae and shoots."
  },
  {
    "id": "sp_0357",
    "taxon": "Vesicularia sp. Giant",
    "key": "co2",
    "url": "https://tropica.com/products/vesicularia-montagnei-christmas-moss-003a-tc",
    "zh": "同属圣诞莫斯的CO₂需求较低；不强制额外注入，按实际生长调整。",
    "en": "Related Christmas moss is rated low in CO₂ demand; do not require extra injection solely for this plant."
  },
  {
    "id": "sp_0357",
    "taxon": "Vesicularia sp. Giant",
    "key": "growth",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属参考：圣诞莫斯生长较慢；分枝和铺展随条件变化，不承诺固定生长速度。",
    "en": "Related Christmas moss grows slowly; branching and spread vary with conditions."
  },
  {
    "id": "sp_0357",
    "taxon": "Vesicularia sp. Giant",
    "key": "difficulty",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属参考：中等养护难度；保持光照和水质稳定，观察分枝。",
    "en": "Related Christmas moss is rated medium difficulty; maintain stable conditions and monitor branching."
  },
  {
    "id": "sp_0357",
    "taxon": "Vesicularia sp. Giant",
    "key": "water",
    "url": "https://www.flowgrow.de/db/aquaticplants/vesicularia-montagnei-christmas-moss",
    "zh": "同属圣诞莫斯资料：pH 5–7；仅作同属对照，不作为未知商品种的精确阈值。优先保持稳定。",
    "en": "Related Christmas moss reference: pH 5–7; comparison only, not a target for the unidentified trade form. Prioritize stability."
  },
  {
    "id": "sp_0355",
    "taxon": "Vallisneria nana",
    "key": "growth",
    "url": "https://www.flowgrow.de/db/aquaticplants/vallisneria-gracilis",
    "zh": "常以小水兰名称销售的细叶水兰（V. gracilis）参考：中速，定植后通过走茎扩展。",
    "en": "Trade-name comparator V. gracilis: moderate growth, spreading by runners after establishment."
  },
  {
    "id": "sp_0355",
    "taxon": "Vallisneria nana",
    "key": "difficulty",
    "url": "https://www.flowgrow.de/db/aquaticplants/vallisneria-gracilis",
    "zh": "细叶水兰商品群参考：较易养护，保持适当光照；及时疏除过密走茎。",
    "en": "Narrow-leaved Vallisneria trade reference: easy with sufficient light; thin crowded runners."
  },
  {
    "id": "sp_0355",
    "taxon": "Vallisneria nana",
    "key": "water",
    "url": "https://www.flowgrow.de/db/aquaticplants/vallisneria-gracilis",
    "zh": "细叶水兰商品群参考：V. gracilis 适温24–29℃、pH 6–8；旧商品名可能混用，不视为本株精确阈值。",
    "en": "Trade-name comparator V. gracilis: optimum 24–29°C, pH 6–8; old trade names are ambiguous, not an exact target for this plant."
  },
  {
    "id": "sp_0356",
    "taxon": "Vallisneria gigantea",
    "key": "light",
    "url": "https://tropica.com/en/plants/plantdetails/Vallisneria-americana-Gigantea-%28054%29/4501",
    "zh": "大水兰商品群参考：适中光照，定期疏剪长叶，避免遮住其他水草。",
    "en": "Giant Vallisneria trade reference: moderate light; thin long leaves to avoid shading other plants."
  },
  {
    "id": "sp_0356",
    "taxon": "Vallisneria gigantea",
    "key": "difficulty",
    "url": "https://www.flowgrow.de/db/aquaticplants/vallisneria-australis",
    "zh": "大水兰旧商品名常对应 V. australis；资料评级较易养护，走茎繁殖快，需疏剪。",
    "en": "Giant Vallisneria trade-name comparator V. australis is easy and spreads rapidly by runners; thin when crowded."
  },
  {
    "id": "sp_0356",
    "taxon": "Vallisneria gigantea",
    "key": "water",
    "url": "https://www.flowgrow.de/db/aquaticplants/vallisneria-australis",
    "zh": "V. australis（大水兰旧商品名参考）适温18–28℃、pH 6–8；保持稳定，非当前实株鉴定结果。",
    "en": "V. australis, a giant Vallisneria trade-name comparator: optimum 18–28°C and pH 6–8. Keep stable; not confirmation of the plant's identity."
  },
  {
    "id": "sp_0371",
    "taxon": "Haliclona sp. Blue",
    "key": "temperature",
    "url": "https://www.saltcorner.com/AquariumLibrary/browsespecies.php?CritterID=3262",
    "zh": "同属蓝海绵养护案例参考：22–28℃。当前商品种未确认，不能当作精确适温；先核对供应商实际饲养条件。",
    "en": "Related blue Haliclona care example: 22–28°C. Not an exact target for this unidentified trade form; verify supplier conditions."
  },
  {
    "id": "sp_0371",
    "taxon": "Haliclona sp. Blue",
    "key": "specific_gravity",
    "url": "https://www.saltcorner.com/AquariumLibrary/browsespecies.php?CritterID=3262",
    "zh": "同属案例比重1.023–1.025；海绵尤其怕盐度骤变。缓慢适应，勿直接套用为精确目标。",
    "en": "Related example specific gravity 1.023–1.025; sponges are sensitive to sudden salinity changes. Acclimate gradually; not an exact target."
  },
  {
    "id": "sp_0371",
    "taxon": "Haliclona sp. Blue",
    "key": "ph",
    "url": "https://www.saltcorner.com/AquariumLibrary/browsespecies.php?CritterID=3262",
    "zh": "同属蓝海绵案例 pH 8.0–8.4；保持稳定，不为追求数字突然调整。商品种专属范围待核。",
    "en": "Related blue sponge example pH 8.0–8.4; maintain stability and avoid abrupt chemical adjustment. Exact trade-form range pending."
  }
];
for(const row of householdGroupGapReferences){
 const profile=profiles.get(row.id);
 const field=profile?.fields.find(f=>f.key===row.key);
 if(!profile||profile.scientificName!==row.taxon||!field||field.reference)throw new Error('Unexpected household group gap: '+row.id+':'+row.key);
 const ref=sourceRef({source:row.url,scope:'group_reference',zh:row.zh,en:row.en},{});
 if(!ref)throw new Error('Missing household group reference: '+row.id+':'+row.key);
 field.reference=ref;
 // Preserve historical hold in source batches; display the explicit qualifier instead of a blank.
 delete field.hold;
}
export const extendedAtlasIds=[...profiles.keys()];
export function getExtendedAtlasCareProfile(fish:{id:string;category:string;scientificName?:string}):ExtendedCareProfile|null {
 const p=profiles.get(fish.id);
 return p&&p.category===fish.category&&p.scientificName===fish.scientificName?p:null;
}
