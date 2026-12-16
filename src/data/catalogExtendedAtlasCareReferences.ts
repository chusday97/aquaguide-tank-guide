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
export const extendedAtlasIds=[...profiles.keys()];
export function getExtendedAtlasCareProfile(fish:{id:string;category:string;scientificName?:string}):ExtendedCareProfile|null {
 const p=profiles.get(fish.id);
 return p&&p.category===fish.category&&p.scientificName===fish.scientificName?p:null;
}
