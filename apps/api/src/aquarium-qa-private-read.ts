/** Authenticated, read-only Aqua private question data.
 * Separate from biological RAG and public product help: only the server's
 * verified Supabase user ID + user JWT may select user-owned rows. Never
 * use a caller-provided userId, service-role key, or LLM-written SQL. */
import { z } from 'zod';
import { uuidSchema } from '../../../packages/contracts/src/index';
import { ApiError } from './http';
import type { userClientFor } from './data-utils';

export const aquaPrivateReadQuerySchema=z.discriminatedUnion('scope',[
 z.object({scope:z.literal('tanks')}).strict(),
 z.object({scope:z.literal('tank_livestock'),aquariumId:uuidSchema}).strict(),
 z.object({scope:z.literal('favorites_count')}).strict(),
]);
export type AquaPrivateReadQuery=z.infer<typeof aquaPrivateReadQuerySchema>;
type UserClient=ReturnType<typeof userClientFor>;
type Item={speciesCatalogKey:string;quantity:number};
export type AquaPrivateReadResult=
 | {scope:'tanks';source:'authenticated_user_data';answer:string;
    tankCount:number;tanks:Array<{id:string;name:string}>}
 | {scope:'tank_livestock';source:'authenticated_user_data';answer:string;
    aquariumId:string;aquariumName:string;speciesCount:number;livestockCount:number;
    items:Item[]}
 | {scope:'favorites_count';source:'authenticated_user_data';answer:string;
    speciesFavoritesCount:number;careFavoritesCount:number};

const failDatabase=(message:string):never=>{
 throw new ApiError(503,'DEPENDENCY_UNAVAILABLE',message);
};
const validateCount=(n:unknown)=>{
 if(!Number.isSafeInteger(n)||Number(n)<0)
  failDatabase('收藏数量无法可靠核对，请稍后重试。');
 return Number(n);
};
const text=(value:unknown)=>typeof value==='string'?value.trim():'';

/** Called only after requireAuth verifies a Bearer token against Supabase.
 * All selections have explicit owner constraints as defense in depth to
 * already enabled RLS. A private-read result cannot assert a care diagnosis.
 */
export async function readAquaPrivateData(input:{
 client:UserClient;authenticatedUserId:string;query:AquaPrivateReadQuery
}):Promise<AquaPrivateReadResult>{
 const {client,authenticatedUserId:userId,query}=input;
 if(!uuidSchema.safeParse(userId).success)
  throw new ApiError(401,'AUTH_REQUIRED','登录身份无效，请重新登录。');
 if(query.scope==='tanks'){
  const {data,error}=await client.from('aquariums')
   .select('id,owner_id,name').eq('owner_id',userId)
   .is('deleted_at',null).order('created_at',{ascending:true}).limit(101);
  if(error||!Array.isArray(data))failDatabase('鱼缸信息暂时无法安全读取。');
  if(data.length>100)failDatabase('鱼缸记录超出单次只读查询范围，未返回不完整数量。');
  if(data.some(row=>row.owner_id!==userId||!uuidSchema.safeParse(row.id).success
    ||!text(row.name)))failDatabase('鱼缸数据的归属或字段未能通过核验。');
  const tanks=data.map(row=>({id:row.id as string,name:text(row.name).slice(0,100)}));
  return{scope:'tanks',source:'authenticated_user_data',
   answer:tanks.length?'当前账号共有 '+tanks.length+' 个已保存的鱼缸：'
    +tanks.map(t=>t.name).join('、')+'。':'当前账号没有查询到已保存的鱼缸。',
   tankCount:tanks.length,tanks};
 }
 if(query.scope==='tank_livestock'){
  const {data:tank,error:tankError}=await client.from('aquariums')
   .select('id,owner_id,name').eq('id',query.aquariumId)
   .eq('owner_id',userId).is('deleted_at',null).maybeSingle();
  if(tankError)failDatabase('鱼缸归属暂时无法核实。');
  if(!tank||tank.owner_id!==userId||!uuidSchema.safeParse(tank.id).success)
   throw new ApiError(404,'NOT_FOUND','没有找到可访问的鱼缸。');
  const {data,error}=await client.from('aquarium_species')
   .select('aquarium_id,species_catalog_key,quantity')
   .eq('aquarium_id',tank.id).is('deleted_at',null).limit(501);
  if(error||!Array.isArray(data))failDatabase('缸内生物记录暂时无法读取。');
  if(data.length>500)failDatabase('缸内记录超出单次只读范围，未提供不完整数量。');
  if(data.some(row=>row.aquarium_id!==tank.id
    ||typeof row.species_catalog_key!=='string'||!row.species_catalog_key.trim()
    ||!Number.isSafeInteger(row.quantity)||row.quantity<1))
   failDatabase('缸内生物记录含未核验的字段。');
  const items=data.map(row=>({
   speciesCatalogKey:(row.species_catalog_key as string).slice(0,100),
   quantity:row.quantity as number}));
  const total=items.reduce((sum,i)=>sum+i.quantity,0);
  if(!Number.isSafeInteger(total))failDatabase('缸内生物数量超出可靠范围。');
  const aquariumName=text(tank.name).slice(0,100);
  return{scope:'tank_livestock',source:'authenticated_user_data',
   answer:'鱼缸「'+aquariumName+'」当前登记了 '+items.length
    +' 种物种记录，合计 '+total
    +' 个生物个体（可能包含鱼、虾、螺等，不能直接等同鱼的数量）。',
   aquariumId:tank.id,aquariumName,speciesCount:items.length,
   livestockCount:total,items};
 }
 const counts:Record<'species'|'care',number>={species:0,care:0};
 for(const kind of ['species','care'] as const){
  const table=kind==='species'?'species_favorites':'care_favorites';
  const {count,error}=await client.from(table)
   .select('id',{count:'exact',head:true})
   .eq('owner_id',userId).is('deleted_at',null);
  if(error)failDatabase('收藏数量暂时无法核验。');
  counts[kind]=validateCount(count);
 }
 return{scope:'favorites_count',source:'authenticated_user_data',
  answer:'当前账号收藏了 '+counts.species+' 个物种条目、'
   +counts.care+' 篇养护文章（来自已授权的实时个人记录）。',
  speciesFavoritesCount:counts.species,careFavoritesCount:counts.care};
}
