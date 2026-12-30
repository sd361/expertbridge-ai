import { Problem, insist } from './trial.mjs';
export const enabled = !!process.env.SUPABASE_URL && !!process.env.SUPABASE_PUBLISHABLE_KEY;
const key=process.env.SUPABASE_PUBLISHABLE_KEY;
const base=process.env.SUPABASE_URL;
if(enabled && (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base)||!key.startsWith('sb_publishable_'))) throw Error('Expected a Supabase URL and publishable key');
const known=['sign_in','forbidden','state','outside_window','enroll_first','invalid','unavailable','overlap','invalid_time','limit','stale_report','mentor_unavailable','pending','approval_required','coach_off'];
export async function sb(path,body,token,method) {
 insist(enabled,'cloud_off',503);
 const headers={apikey:key,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 let r;
 try { r=await fetch(base+path,{method:method||(body?'POST':'GET'),headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(10000),redirect:'error'}) }
 catch {throw new Problem('offline',503)}
 const result=await r.json().catch(()=>null);
 if(!r.ok){
  if(r.status===429)throw new Problem('limit',429);
  if(path.startsWith('/auth/')){
   if(result?.error_code==='email_not_confirmed')throw new Problem('verify_email');
   if(path.includes('signup'))throw new Problem('signup_failed');
   throw new Problem(path.includes('password')?'wrong_credentials':'sign_in',401);
  }
  if(['staff_only','suspended'].includes(result?.message))throw new Problem(result.message,403);
  if(result?.code==='23P01')throw new Problem('overlap',409);
  if(result?.code==='23505')throw new Problem('unavailable',409);
  if(r.status===401)throw new Problem('sign_in',401);
  throw new Problem(known.includes(result?.message)?result.message:'request_failed',409);
 }
 return result;
}
export async function auth(signup,email,password,name,lang,origin) {
 const data=signup ? await sb('/auth/v1/signup?redirect_to='+encodeURIComponent(origin+'/'),{email,password,data:{full_name:name,preferred_language:lang}}) :
 await sb('/auth/v1/token?grant_type=password',{email,password});
 if(!data?.access_token)return null;
 return tokens(data);
}
function tokens(d) {
 insist(d.access_token&&d.refresh_token,'sign_in',401);
 return {access:d.access_token,refresh:d.refresh_token,renew:Date.now()+((d.expires_in||3600)-75)*1000};
}
export async function action(session,op,args={}) {
 if(session.renew<Date.now()){
  session.sync??=sb('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh}).then(d=>Object.assign(session,tokens(d))).finally(()=>{delete session.sync});
  await session.sync;
 }
 if(op==='study')return sb('/rest/v1/rpc/eb_study',args,session.access);
 if(op==='ai-reserve')return sb('/rest/v1/rpc/eb_ai_reserve',args,session.access);
 if(op==='admin')return sb('/rest/v1/rpc/eb_console',args,session.access);
 if(op==='discuss')return sb('/rest/v1/rpc/eb_discuss',args,session.access);
 if(op==='topic-edit')return sb('/rest/v1/rpc/eb_topic_edit',args,session.access);
 if(op==='expert-maps')return sb('/rest/v1/rpc/eb_expert_maps',args,session.access);
 if(op==='fieldwise')return sb('/rest/v1/rpc/eb_fieldwise',args,session.access);
 if(op==='practice')return sb('/rest/v1/rpc/eb_practice',{payload:args},session.access);
 return sb('/rest/v1/rpc/eb_action',{op,args},session.access);
}
export const directory=()=>sb('/rest/v1/experts?select=user_id,display_name,category,headline_ar,headline_en,bio_ar,bio_en,experience_years&is_approved=eq.true&accepting_bookings=eq.true&rate_iqd=eq.0&limit=60');
export async function check(){
 if(!enabled)return false;
 const r=await sb('/rest/v1/courses?select=code&published=eq.true&limit=30');
 return ['loop','bids','english','sql'].every(c=>r.some(row=>row.code===c));
}
