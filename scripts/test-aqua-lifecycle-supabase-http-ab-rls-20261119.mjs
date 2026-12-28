/**
 * True Supabase Auth + PostgREST HTTP A/B owner-RLS regression.
 * NO production, no service role, no migrations, no test user creation.
 * Requires pre-existing disposable A/B accounts and a species row owned by
 * each account WITH >=1 old batch, so cleanup cannot delete its parent.
 *
 * Never loads .env files or falls back to the project's linked Supabase ref.
 * This intentionally fails before any network call without explicit staging
 * opt-in. Keep Aqua production & FSNow entirely out of scope.
 */
import assert from 'node:assert/strict';

const env=process.env;
const required=(name)=>{
 const value=(env[name]||'').trim();
 if(!value)throw Error('STAGING_PREFLIGHT_MISSING_'+name);
 return value;
};
const productionRefs=new Set([
 'ydiygvhuqpogmqlcvgob', // AquaGuide Production
 'uocpvxocvkyiwglmkfkg', // FSNow Production (never for Aqua testing)
]);
const base=new URL(required('AQUA_STAGING_SUPABASE_URL'));
const cloud=base.hostname.match(/^([a-z0-9]{20})\.supabase\.co$/);
const local=['127.0.0.1','localhost'].includes(base.hostname)
 &&base.protocol==='http:'&&base.port==='54321';
if(!local){
 const stagingRef=required('AQUA_STAGING_VERIFIED_REF');
 if(!cloud||base.protocol!=='https:'||cloud[1]!==stagingRef
  ||productionRefs.has(stagingRef))throw Error('STAGING_PREFLIGHT_PRODUCTION_OR_UNVERIFIED_HOST_REFUSED');
}
if(base.pathname!=='/'||base.search||base.hash)
 throw Error('STAGING_PREFLIGHT_ROOT_URL_REQUIRED');
if(required('AQUA_STAGING_WRITE_ACK')!=='I_CONFIRM_ISOLATED_NON_PRODUCTION')
 throw Error('STAGING_PREFLIGHT_EXPLICIT_NONPROD_ACK_REQUIRED');
const key=required('AQUA_STAGING_PUBLISHABLE_KEY');
if(key.startsWith('sb_secret_')||key.startsWith('sb_service_'))
 throw Error('STAGING_PREFLIGHT_SERVICE_ROLE_NOT_ALLOWED');
if(key.split('.').length===3){
 try{
  const payload=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString());
  if(payload.role==='service_role'||payload.role==='supabase_admin')
   throw Error('STAGING_PREFLIGHT_SERVICE_ROLE_NOT_ALLOWED');
 }catch(e){if(String(e?.message).includes('SERVICE_ROLE_NOT_ALLOWED'))throw e;}
}
const idPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const aSpecies=required('AQUA_STAGING_A_SPECIES_ROW_ID');
const bSpecies=required('AQUA_STAGING_B_SPECIES_ROW_ID');
if(!idPattern.test(aSpecies)||!idPattern.test(bSpecies)||aSpecies===bSpecies)
 throw Error('STAGING_PREFLIGHT_DISTINCT_SPECIES_UUID_REQUIRED');
const aEmail=required('AQUA_STAGING_A_EMAIL'),aPass=required('AQUA_STAGING_A_PASSWORD');
const bEmail=required('AQUA_STAGING_B_EMAIL'),bPass=required('AQUA_STAGING_B_PASSWORD');
if(aEmail===bEmail)throw Error('STAGING_PREFLIGHT_TWO_DISTINCT_USERS_REQUIRED');

const fetchJson=async(method,path,token,body,options={})=>{
 const response=await fetch(new URL(path,base),{
  method,signal:AbortSignal.timeout(16000),
  headers:{
   apikey:key,
   ...(token?{authorization:'Bearer '+token}:{}),
   ...(body?{'content-type':'application/json'}:{}),
   ...(options.prefer?{prefer:options.prefer}:{}),
  },
  ...(body?{body:JSON.stringify(body)}:{})
 });
 const raw=await response.text();
 let data;try{data=raw?JSON.parse(raw):null;}catch{data=null;}
 return {ok:response.ok,status:response.status,data};
};
const successful=(r,label)=>{
 if(!r.ok)throw Error(label+'_HTTP_'+r.status+'_'+(r.data?.code||''));
 return r.data;
};
const login=async(email,password)=>{
 const r=await fetchJson('POST','auth/v1/token?grant_type=password',null,
  {email,password});
 const x=successful(r,'STAGING_SIGN_IN');
 assert.ok(typeof x.access_token==='string'&&x.access_token.length>40);
 const me=successful(await fetchJson('GET','auth/v1/user',x.access_token),
  'STAGING_GET_USER');
 assert.ok(idPattern.test(me.id),'real Supabase Auth user expected');
 return {token:x.access_token,userId:me.id};
};
const rows=async(token,table,filters,select='*')=>{
 const q=new URLSearchParams({select,...filters});
 const r=await fetchJson('GET','rest/v1/'+table+'?'+q,token);
 const data=successful(r,'STAGING_READ_'+table);
 assert.ok(Array.isArray(data));
 return data;
};
const batchRows=(token,filters)=>rows(token,'aquarium_species_batches',filters,
 'id,aquarium_species_id,quantity,life_stage,deleted_at');
const parent=(token,id)=>rows(token,'aquarium_species',
 {id:'eq.'+id,deleted_at:'is.null'},'id,aquarium_id,quantity');
const mkBatch=async(token,id,stage)=>{
 const data=successful(await fetchJson('POST','rest/v1/aquarium_species_batches',
  token,{aquarium_species_id:id,quantity:1,
   entry_date:new Date().toISOString().slice(0,10),life_stage:stage,
   reproductive_state:'unknown'},
  {prefer:'return=representation'}),'STAGING_INSERT_'+stage);
 assert.ok(Array.isArray(data)&&data.length===1&&idPattern.test(data[0].id));
 assert.equal(data[0].life_stage,stage,'stage MUST survive HTTP write');
 return data[0];
};
const remove=async(token,id)=>{
 const r=await fetchJson('DELETE','rest/v1/aquarium_species_batches?id=eq.'+id,
  token,null,{prefer:'return=representation'});
 return successful(r,'STAGING_CLEANUP');
};
const rejectRls=(r,label)=>{
 if(r.ok){
  if(Array.isArray(r.data)&&r.data.length===0)return;
  throw Error('SECURITY_FAIL_'+label+'_ALLOWED');
 }
 if(![401,403,404].includes(r.status))
  throw Error('SECURITY_FAIL_'+label+'_UNEXPECTED_HTTP_'+r.status);
};
let a=null,b=null;
const inserted=[];
let complete=false;
try {
 a=await login(aEmail,aPass);b=await login(bEmail,bPass);
 assert.notEqual(a.userId,b.userId,'two real Auth users required');
 const ownA=await parent(a.token,aSpecies),ownB=await parent(b.token,bSpecies);
 assert.equal(ownA.length,1,'A owns nominated parent row');
 assert.equal(ownB.length,1,'B owns nominated parent row');
 assert.deepEqual(await parent(b.token,aSpecies),[],'B cannot see A parent');
 assert.deepEqual(await parent(a.token,bSpecies),[],'A cannot see B parent');
 const oldA=await batchRows(a.token,{aquarium_species_id:'eq.'+aSpecies,
  deleted_at:'is.null'});
 const oldB=await batchRows(b.token,{aquarium_species_id:'eq.'+bSpecies,
  deleted_at:'is.null'});
 if(!oldA.length||!oldB.length)throw Error('STAGING_PREFLIGHT_EACH_PARENT_NEEDS_OLD_BATCH_FOR_SAFE_CLEANUP');

 const fry=await mkBatch(a.token,aSpecies,'fry');
 inserted.push({token:a.token,id:fry.id,who:'A'});
 const subadult=await mkBatch(a.token,aSpecies,'subadult');
 inserted.push({token:a.token,id:subadult.id,who:'A'});
 const bFry=await mkBatch(b.token,bSpecies,'fry');
 inserted.push({token:b.token,id:bFry.id,who:'B'});
 const ids=[fry.id,subadult.id];

 for(const id of ids){
  assert.equal((await batchRows(a.token,{id:'eq.'+id})).length,1);
  assert.deepEqual(await batchRows(b.token,{id:'eq.'+id}),[],
   'B MUST NOT read A stage');
  rejectRls(await fetchJson('PATCH','rest/v1/aquarium_species_batches?id=eq.'+id,
   b.token,{quantity:99},{prefer:'return=representation'}),'CROSS_OWNER_PATCH');
  rejectRls(await fetchJson('DELETE','rest/v1/aquarium_species_batches?id=eq.'+id,
   b.token,null,{prefer:'return=representation'}),'CROSS_OWNER_DELETE');
  rejectRls(await fetchJson('GET',
   'rest/v1/aquarium_species_batches?'+new URLSearchParams({
    select:'id',id:'eq.'+id}),null),'ANONYMOUS_READ');
  const aRead=await batchRows(a.token,{id:'eq.'+id});
  assert.equal(aRead.length,1,'owner row intact after cross-owner negative tests');
  assert.equal(aRead[0].quantity,1);
 }
 rejectRls(await fetchJson('POST','rest/v1/aquarium_species_batches',b.token,
  {aquarium_species_id:aSpecies,quantity:1,
   entry_date:new Date().toISOString().slice(0,10),
   life_stage:'fry',reproductive_state:'unknown'},
  {prefer:'return=representation'}),'CROSS_OWNER_INSERT');

 successful(await fetchJson('POST','auth/v1/logout',a.token),'STAGING_LOGOUT_A');
 const again=await login(aEmail,aPass);
 assert.equal(again.userId,a.userId,'re-login must restore SAME user');
 a=again;
 for(const [id,stage] of [[fry.id,'fry'],[subadult.id,'subadult']]){
  const v=await batchRows(a.token,{id:'eq.'+id});
  assert.equal(v.length,1,'HTTP persisted after signout + fresh JWT');
  assert.equal(v[0].life_stage,stage);
 }
 assert.equal((await batchRows(b.token,{id:'eq.'+bFry.id})).length,1);
 assert.ok((await batchRows(a.token,{aquarium_species_id:'eq.'+aSpecies,
  deleted_at:'is.null'})).some(row=>oldA.some(o=>o.id===row.id)),
 'historical batches must survive stage writes');
 complete=true;
 console.log('AQUA_STAGE_SUPABASE_TRUE_AUTH_POSTGREST_RLS_PASS',JSON.stringify({
  target:local?'local-127.0.0.1:54321':'explicit-staging-cloud',
  users:2,createdLifeStages:['fry','subadult','fry'],
  ownerRead:true,crossOwnerReadDenied:true,crossOwnerWriteDenied:true,
  anonymousReadDenied:true,reloginReadback:true,
  oldStagePreserved:true,productionWrites:0
 }));
}finally{
 const cleanupProblems=[];
 for(const item of inserted.reverse()){
  try{
   const token=item.who==='A'?a?.token:b?.token;
   if(!token)throw Error('MISSING_AUTH_TOKEN');
   await remove(token,item.id);
  }catch(e){cleanupProblems.push({row:item.id,error:String(e?.message).slice(0,120)});}
 }
 if(cleanupProblems.length){
  console.error('STAGING_CLEANUP_FAILED',JSON.stringify(cleanupProblems));
  process.exitCode=1;
 }
 if(!complete)console.error('AQUA_STAGE_SUPABASE_TRUE_HTTP_RLS_NOT_PASSED');
}
