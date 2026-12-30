// Alternate delivery for the same ExpertBridge public UI and existing first-party API.
// No user-configurable upstream, cookies for the hosting platform, or forwarded identity headers.
const service='https://expertbridge-sd361.onrender.com';
const getSet=new Set(['topic-feed','health','state','experts','resources','releases','film/ar','film/en']);
const postSet=new Set(['study','editor-agent','topic-edit','admin','logout','trial','login','signup','discuss','expert-maps','fieldwise','practice','coach','tutor-link','signal','roomtext','enroll','answer','goal','apply','availability','slot','withdraw','book','confirm','cancel','complete']);
const protections={
 'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow',
 'permissions-policy':'camera=(self), microphone=(self), geolocation=()',
 'content-security-policy':"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; media-src 'self' blob:"
};
const problem=(status,error='offline')=>Response.json({error},{status,headers:protections});
// Supply only the public Auth client configuration to the signed-in owner.
// A verification link must travel from this browser directly to its issuer.
function emailClient(env){
 const origin=env?.EB_AUTH_ORIGIN, key=env?.EB_AUTH_PUBLIC;
 if(typeof origin!=='string'||!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(origin)||
   typeof key!=='string'||!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))return null;
 return {origin,key};
}
async function limitedBody(req,limit){
 if(Number(req.headers.get('content-length'))>limit||!req.body)return null;
 let size=0;
 const buffer=new Uint8Array(limit);
 const src=req.body.getReader();
 for(;;){
  const {value,done}=await src.read();
  if(done)return buffer.slice(0,size);
  if(size+value.byteLength>limit){await src.cancel();return null}
  buffer.set(value,size);
  size+=value.byteLength;
 }
}
// Trusted Sites ingress identity, not a role provided by the browser app.
function siteOwner(req,env){
 const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
 return !!req.headers.get('oai-authenticated-user-id')&&!!email&&email===env?.EB_OWNER_EMAIL&&/^[a-f0-9]{64}$/.test(env?.EB_OWNER_TICKET||'');
}
async function callApp(req,url,fetchService,env){
 const op=url.pathname.slice(5);
 const post=req.method==='POST',film=op==='film/en'||op==='film/ar';
 const claim=op==='owner-claim',contact=op==='owner-contact';
 if(url.search||!(post?postSet.has(op)||claim:req.method==='GET'&&(getSet.has(op)||contact)))return problem(404,'not_found');
 if(claim||contact){
  // Only an interactive sign-in with the designated private Site account.
  // Service access has no visitor identity and must not reveal this contact.
  if(!siteOwner(req,env))return problem(403,'forbidden');
  const email=req.headers.get('oai-authenticated-user-email').trim().toLowerCase();
  if(contact){
   const auth=emailClient(env);
   return Response.json(auth?{email,auth}:{email},{headers:protections});
  }
 }
 const h=new Headers();
 // Only this app's host-only session is relevant to its server.
 const session=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-eb=([a-f0-9]{64})(?:;|$)/);
 if(session)h.set('cookie','__Host-eb='+session[1]);
 let body;
 if(post){
  if(req.headers.get('origin')!==url.origin||req.headers.get('x-bridge')!=='1'||
   (req.headers.has('sec-fetch-site')&&req.headers.get('sec-fetch-site')!=='same-origin'))return problem(403,'forbidden');
  if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return problem(415,'invalid');
  body=await limitedBody(req,op==='study'?58000:op==='editor-agent'?48000:op==='topic-edit'?65000:op==='signal'?70000:op==='expert-maps'?32000:op==='fieldwise'?24000:op==='coach'?14000:op==='admin'?40000:6000);
  if(!body)return problem(413,'invalid');
  if(claim){
   if(!session)return problem(401,'sign_in');
   let viewer;
   try{viewer=JSON.parse(new TextDecoder().decode(body)).viewer}catch{return problem(400,'invalid')}
   if(typeof viewer!=='string'||!/^[a-f0-9-]{36}$/.test(viewer))return problem(400,'invalid');
   body=JSON.stringify({viewer,ticket:env.EB_OWNER_TICKET});
  }
  h.set('content-type','application/json');h.set('x-bridge','1');h.set('origin',service);
 }else if(film&&req.headers.has('range')){
  const range=req.headers.get('range');
  if(!/^bytes=\d+-\d*$/.test(range))return problem(416,'invalid');
  h.set('range',range);
 }
 const upstream=await fetchService(service+'/api/'+op,{method:req.method,body,headers:h,redirect:'manual',signal:AbortSignal.timeout(25000)});
 const kind=upstream.headers.get('content-type')?.split(';')[0];
 if(upstream.status>=300&&upstream.status<400||!(kind==='application/json'||film&&kind==='video/mp4')){
  await upstream.body?.cancel();
  return problem(503);
 }
 const headers=new Headers(protections);
 headers.set('content-type',kind==='application/json'?'application/json; charset=utf-8':kind);
 if(film)for(const key of ['accept-ranges','content-range','content-length']){
  if(upstream.headers.has(key))headers.set(key,upstream.headers.get(key));
 }
 // Do not forward unrelated host state. Reconstruct only our session cookie.
 const sid=upstream.headers.get('set-cookie')?.match(/^__Host-eb=([0-9a-f]{64}|);/);
 if(sid&&['state','trial','login','logout','signup'].includes(op)){
  const age=sid[1]?(op==='trial'?14400:43200):0;
  headers.set('set-cookie','__Host-eb='+sid[1]+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age);
 }
 return new Response(upstream.body,{status:upstream.status,headers});
}
export function makeEntry(assets,fetchService=fetch){
 return {async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(path.startsWith('/api/')){
   try{return await callApp(request,url,fetchService,env)}catch{return problem(503)}
  }
  if(!['GET','HEAD'].includes(request.method))return problem(405,'not_found');
  const key=path==='/'?'/index.html':path;
  if(!Object.hasOwn(assets,key))return problem(404,'not_found');
  if(['/owner.html','/owner.mjs','/admin-preview.html','/admin-preview.mjs'].includes(key)&&!siteOwner(request,env))return problem(404,'not_found');
  const [mime,data,isBinary]=assets[key];
  const content=request.method==='HEAD'?null:isBinary?Uint8Array.from(atob(data),c=>c.charCodeAt(0)):data;
  const headers={...protections,'content-type':mime,'cache-control':'private, no-cache'};
  if(['/owner.html','/owner.mjs','/admin-preview.html','/admin-preview.mjs'].includes(key))headers['cache-control']='private, no-store';
  if(key==='/owner.html'){
   headers['cache-control']='private, no-store';
   const auth=emailClient(env);
   headers['content-security-policy']+="; connect-src 'self'"+(auth?' '+auth.origin:'');
  }
  if(key==='/admin-preview.html'){
   headers['content-security-policy']+="; connect-src 'none'";
   headers['cache-control']='private, no-store';
  }
  return new Response(content,{headers});
 }};
}
