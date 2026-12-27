import {insist} from './trial.mjs';
const providers=['render','railway','vps','aws','gcp'];
export function infraRequest(a,args){
 const op=a.op;
 if(op==='backup_infra')return;
 if(['rollback_infra','restore_infra'].includes(op)){
  insist(typeof a.id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(a.id));
  args.id=a.id;
  if(op==='restore_infra'){insist(a.confirm==='RESTORE');args.confirm='RESTORE'}
  return;
 }
 if(op==='save_infra'){
  insist(typeof a.db_ref==='string'&&/^(?:[a-z0-9]{20})?$/.test(a.db_ref));
  insist(providers.includes(a.hosting)&&typeof a.host==='string'&&a.host.length<=100&&/^[a-z0-9.-]*$/.test(a.host));
  Object.assign(args,{db_ref:a.db_ref,hosting:a.hosting,host:a.host});
 }else if(op==='probe_infra'){
  insist(typeof a.db_ref==='string'&&/^[a-z0-9]{20}$/.test(a.db_ref));
  insist(typeof a.public_key==='string'&&/^sb_publishable_[a-zA-Z0-9_-]{10,200}$/.test(a.public_key));
  Object.assign(args,{db_ref:a.db_ref,public_key:a.public_key});
 }else throw Error('invalid');
}
export async function probeDatabase(args,send=fetch){
 // Fixed HTTPS origin and endpoint, no redirects or forwarded production credentials.
 try{
  const r=await send('https://'+args.db_ref+'.supabase.co/rest/v1/rpc/eb_resources',{
   method:'POST',headers:{apikey:args.public_key,'Content-Type':'application/json'},body:'{}',redirect:'error',signal:AbortSignal.timeout(7000)});
  if(!r.ok)return false;
  const d=await r.json();return Array.isArray(d?.rows)&&typeof d?.announcement==='object';
 }catch{return false}
}
