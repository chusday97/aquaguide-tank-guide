/** Aqua private assistant READ test: real Express HTTP, injection only for
 * the authentication verifier + database. Does NOT claim live Supabase
 * credentials/RLS have been exercised. Production route uses requireAuth and
 * user-scoped Supabase JWT. No writes or model calls. */
import assert from 'node:assert/strict';
import express,{type RequestHandler} from 'express';
import {createAquaPrivateReadRouter} from '../apps/api/src/routes/aquarium-qa-private-read';
import {ApiError,apiErrorHandler,notFoundHandler} from '../apps/api/src/http';

const A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const TANK_A='10000000-0000-4000-8000-000000000001';
const TANK_B='20000000-0000-4000-8000-000000000002';
const fixture={
 aquariums:[
  {id:TANK_A,owner_id:A,name:'小客厅缸',deleted_at:null,created_at:'2026-01-01'},
  {id:TANK_B,owner_id:B,name:'别人的鱼缸',deleted_at:null,created_at:'2026-01-01'},
  {id:'30000000-0000-4000-8000-000000000003',owner_id:A,
   name:'已删除鱼缸',deleted_at:'2026-01-15',created_at:'2026-01-01'},
 ],
 aquarium_species:[
  {id:'z1',aquarium_id:TANK_A,species_catalog_key:'sp_0001',quantity:4,deleted_at:null},
  {id:'z2',aquarium_id:TANK_A,species_catalog_key:'sp_0002',quantity:2,deleted_at:null},
  {id:'z3',aquarium_id:TANK_B,species_catalog_key:'sp_0004',quantity:66,deleted_at:null},
  {id:'z4',aquarium_id:TANK_A,species_catalog_key:'sp_0005',quantity:8,deleted_at:'2026-01-02'},
 ],
 species_favorites:[
  {id:'fa',owner_id:A,deleted_at:null},
  {id:'fb',owner_id:B,deleted_at:null},
 ],
 care_favorites:[
  {id:'fc',owner_id:A,deleted_at:null},
  {id:'fd',owner_id:A,deleted_at:'2026-01-02'},
  {id:'fe',owner_id:B,deleted_at:null},
 ],
} as Record<string,Record<string,unknown>[]>;

const operations:string[]=[];
function fakeClient(trusted:string){
 const from=(table:string)=>{
  if(!Object.hasOwn(fixture,table))throw new Error('UNAPPROVED_TABLE_'+table);
  const filters:Array<(r:Record<string,unknown>)=>boolean>=[];
  let selected='',opts:Record<string,unknown>={};
  let cap=Infinity;
  const q={
   select(columns:string,options:Record<string,unknown>={}){selected=columns;opts=options;return q;},
   eq(field:string,value:unknown){filters.push(r=>r[field]===value);return q;},
   is(field:string,value:unknown){filters.push(r=>r[field]===value);return q;},
   order(){return q;},
   limit(n:number){cap=n;return q;},
   async maybeSingle(){const rows=execute();return {data:rows[0]??null,error:null};},
   then(onFulfilled:(v:unknown)=>unknown,onRejected?:(e:unknown)=>unknown){
    return Promise.resolve(result()).then(onFulfilled,onRejected);
   }
  };
  function execute(){
   // Simulate RLS by owner/parent; code ALSO explicitly checks owner.
   const permitted=fixture[table].filter(row=>{
    if(table==='aquarium_species'){
     const parent=fixture.aquariums.find(t=>t.id===row.aquarium_id);
     return parent?.owner_id===trusted;
    }
    return row.owner_id===trusted;
   });
   const chosen=permitted.filter(row=>filters.every(f=>f(row))).slice(0,cap);
   operations.push(table+'|'+selected+'|'+chosen.length);
   return chosen;
  }
  function result(){
   const data=execute();
   if(opts.head===true&&opts.count==='exact')return {data:null,count:data.length,error:null};
   return {data,error:null};
  }
  return q;
 };
 return {from};
}

type TrustedReq=express.Request & {verifiedUser?:string};
const authorize:RequestHandler=(req,_res,next)=>{
 const h=req.header('authorization');
 const user=h==='Bearer token-A'?A:h==='Bearer token-B'?B:null;
 if(!user)return next(new ApiError(401,'AUTH_REQUIRED','请先登录。'));
 (req as TrustedReq).verifiedUser=user;next();
};
const app=express();
app.use(express.json());
app.use('/api/v1',createAquaPrivateReadRouter({
 authorize,enabled:true,
 getVerifiedContext:(req)=>{
  const user=(req as TrustedReq).verifiedUser;
  if(!user)throw new Error('cannot_bypass_authentication');
  return {userId:user,client:fakeClient(user) as any};
 }
}));
app.use('/api/v1',notFoundHandler);
app.use(apiErrorHandler);
const listener=app.listen(0,'127.0.0.1');
try{
 await new Promise<void>((resolve,reject)=>{
  if(listener.listening)resolve();
  else {listener.once('listening',resolve);listener.once('error',reject);}
 });
 const addr=listener.address();assert.ok(addr&&typeof addr!=='string');
 const root='http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/my-data';
 const fetchData=async(url:string,token?:string,init:RequestInit={})=>{
  const res=await fetch(url,{...init,headers:{
   ...(token?{Authorization:'Bearer '+token}:{}),...init.headers}});
  const json=await res.json();
  return {status:res.status,...json};
 };
 const anonymous=await fetchData(root+'?scope=tanks');
 assert.equal(anonymous.status,401);
 const a=await fetchData(root+'?scope=tanks','token-A');
 assert.equal(a.status,200);
 assert.equal(a.data.tankCount,1);
 assert.deepEqual(a.data.tanks,[{id:TANK_A,name:'小客厅缸'}]);
 assert.ok(!JSON.stringify(a).includes('别人的鱼缸'));
 const own=await fetchData(root+'?scope=tank_livestock&aquariumId='+TANK_A,'token-A');
 assert.equal(own.status,200);
 assert.equal(own.data.livestockCount,6);
 assert.equal(own.data.speciesCount,2);
 assert.match(own.data.answer,/不能直接等同鱼的数量/u);
 const other=await fetchData(root+'?scope=tank_livestock&aquariumId='+TANK_B,'token-A');
 assert.equal(other.status,404);
 assert.ok(!JSON.stringify(other).includes('别人的鱼缸'));
 const spoof=await fetchData(root+'?scope=tanks&userId='+B,'token-A');
 assert.equal(spoof.status,400,'query-supplied identity rejected even with auth');
 const fakeBody=await fetchData(root+'?scope=tanks','token-A',{
  method:'GET',headers:{'content-type':'application/json'},
  body:undefined
 });
 assert.equal(fakeBody.data.tankCount,1);
 const favorites=await fetchData(root+'?scope=favorites_count','token-A');
 assert.equal(favorites.status,200);
 assert.equal(favorites.data.speciesFavoritesCount,1);
 assert.equal(favorites.data.careFavoritesCount,1);
 const invalid=await fetchData(root+'?scope=tank_livestock&aquariumId=invalid','token-A');
 assert.equal(invalid.status,400);
 const b=await fetchData(root+'?scope=tanks','token-B');
 assert.equal(b.status,200);
 assert.equal(b.data.tankCount,1);
 assert.equal(b.data.tanks[0].id,TANK_B);
 // A refresh or a new GET must be backed by a fresh user-scoped read,
 // never by chat history or a previous user's cached answer.
 const refresh=await fetchData(root+'?scope=tank_livestock&aquariumId='+TANK_A,'token-A');
 assert.equal(refresh.status,200);
 assert.equal(refresh.data.livestockCount,6);
 const put=await fetchData(root+'?scope=tanks','token-A',{method:'POST'});
 assert.equal(put.status,404);
 // A separately mounted disabled instance has no user-data read path.
 const disabled=express();
 disabled.use('/api/v1',createAquaPrivateReadRouter({enabled:false,
  authorize:(_r,_s,_n)=>{throw new Error('disabled_auth_called');},
  getVerifiedContext:()=>{throw new Error('disabled_database_called');}}));
 disabled.use('/api/v1',notFoundHandler);disabled.use(apiErrorHandler);
 const off=disabled.listen(0,'127.0.0.1');
 try{
  await new Promise<void>(res=>off.once('listening',()=>res()));
  const addr2=off.address();assert.ok(addr2&&typeof addr2!=='string');
  const disabledRes=await fetch('http://127.0.0.1:'+addr2.port
   +'/api/v1/aquarium-qa/my-data?scope=tanks',
   {headers:{authorization:'Bearer token-A'}});
  assert.equal(disabledRes.status,404);
 }finally{await new Promise<void>(res=>off.close(()=>res()));}
 assert.ok(operations.some(t=>t.startsWith('aquarium_species|')));
 assert.ok(operations.some(t=>t.startsWith('species_favorites|')));
 console.log(JSON.stringify({kind:'AQUA_PRIVATE_ASSISTANT_HTTP_AUTHZ_FIXTURE_TEST',
  testCases:12,ownData:'pass',anonymous:'blocked',crossUser:'blocked',
  spoofedUserId:'blocked',refreshRead:'pass',favoritesRead:'pass',
  writes:'not_authorized',realSupabaseSession:'NOT_TESTED'}));
}finally{
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
}
