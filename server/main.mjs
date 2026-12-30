import {probeDatabase} from './infrastructure.mjs';
import {pathToFileURL} from "node:url";
import {createServer} from 'node:http';
import {randomBytes,createHash} from 'node:crypto';
import {readFileSync,statSync,createReadStream} from 'node:fs';
import {extname} from 'node:path';
import {Problem,insist,clean,trialStore} from './trial.mjs';
import {operatorRequest,requireOwner} from './console.mjs';
import * as cloud from './cloud.mjs';
import {ownerProposal,clearTutor,tutorLinked,tutorLink,tutorChat} from './tutor.mjs';
import {courses,lookup} from '../public/lessons.mjs';
import {expertMapAllowed,expertMapRequest} from '../public/expert-maps.mjs';
import {payload} from '../public/fieldwise/records.mjs';
import {grade,advance,findArea} from '../public/practice.mjs';
const base=new URL('../public/',import.meta.url);
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff':'font/woff','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
const files=new Map();
const trial=trialStore();
const sessions=new Map(), limits=new Map(),rooms=new Map();
const secure=!!process.env.RENDER || process.env.SECURE_COOKIES==='1';
const cookie=secure?'__Host-eb':'eb_local';
const ai=!!process.env.OPENAI_API_KEY;
const id=()=>randomBytes(32).toString('hex');
const hash=s=>createHash('sha256').update(s).digest('hex');
function limited(key,n,seconds=60){
 const now=Date.now();
 let entry=limits.get(key);
 if(!entry||entry.until<now){entry={until:now+seconds*1000,n:0};limits.set(key,entry)}
 insist(++entry.n<=n,'limit',429);
}
function drop(handle){
 const s=sessions.get(handle);
 clearTutor(s);
 if(s?.guest)trial.remove(s.guest);
 sessions.delete(handle);
}
setInterval(()=>{
 const now=Date.now();
 for(const [k,v] of sessions)if(v.until<now)drop(k);else tutorLinked(v);
 for(const [k,v] of limits)if(v.until<now) limits.delete(k);
 for(const [k,v] of rooms)if(v.expiry<now||now-v.last>120000)rooms.delete(k);
 trial.purge();
},30000).unref();
function attach(res,s){
 if(s)insist(sessions.size<1500,'busy',503);
 const sid=s?id():'';
 const age=s?(s.guest?14400:43200):0;
 if(s)sessions.set(hash(sid),{...s,until:Date.now()+age*1000});
 res.setHeader('Set-Cookie',cookie+'='+sid+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age+(secure?'; Secure':''));
}
async function body(req,max){
 insist(req.headers['content-type']?.split(';')[0]==='application/json','invalid',415);
 let size=0,buf=[];
 for await(const chunk of req){size+=chunk.length;insist(size<=max,'invalid',413);buf.push(chunk)}
 let data;
 try{data=JSON.parse(Buffer.concat(buf).toString('utf8'))}catch{throw new Problem('invalid')}
 insist(data&&typeof data==='object'&&!Array.isArray(data));return data;
}
function json(res,value,code=200){
 res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});
 res.end(JSON.stringify(value));
}
function serveFile(req,res,path){
 const name=path==='/'?'index.html':path.slice(1);
 insist(/^(?:fieldwise\/)?[a-zA-Z0-9_-]+\.(html|css|woff|svg|png|webp|mjs|webmanifest)$/.test(name),'not_found',404);
 if(!files.has(name)){
  let data;try{data=readFileSync(new URL(name,base))}catch{throw new Problem('not_found',404)}
  files.set(name,data);
 }
 const data=files.get(name);
 res.writeHead(200,{'Content-Type':mime[extname(name)],'Content-Length':data.length,'Cache-Control':'no-cache'});
 res.end(req.method==='HEAD'?undefined:data);
}
function stream(req,res,lang){
 const file=new URL('../media/current-'+lang+'.mp4',import.meta.url);
 const size=statSync(file).size;
 const range=req.headers.range;
 let start=0,end=size-1;
 if(range){
  const m=/^bytes=(\d+)-(\d*)$/.exec(range);
  insist(m,'invalid',416);start=+m[1];if(m[2])end=Math.min(+m[2],size-1);
  insist(start<=end,'invalid',416);res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
 }
 res.writeHead(range?206:200,{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':end-start+1});
 if(req.method==='HEAD')return res.end();
 const src=createReadStream(file,{start,end});src.on('error',()=>res.destroy());src.pipe(res);
}
async function handler(req,res){
 const path=new URL(req.url,'http://local').pathname;
 const origin=(secure?'https://':'http://')+req.headers.host;
 const ip=String(secure?(req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']?.split(',').at(-1)||req.socket.remoteAddress):req.socket.remoteAddress).slice(0,100);
 const sid=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)||'';
 const handle=hash(sid);let s=sessions.get(handle);
 if(s&&s.until<=Date.now()){drop(handle);s=null}
 const run=(op,a={})=>s.guest?trial.action(s.guest,op,a):cloud.action(s,op,a);
 if(['GET','HEAD'].includes(req.method)){
  if(path==='/healthz')return json(res,{ok:true,version:'0.9.0',accounts:cloud.enabled});
  if(path==='/api/health'){
   limited('health'+ip,15);
   const ok=await cloud.check().catch(()=>false);
   return json(res,{version:'0.9.0',database:ok?'connected':'unavailable',trial:true},ok?200:503);
  }
  if(!path.startsWith('/api/'))return serveFile(req,res,path);
  limited('get'+ip,180);
  if(path==='/api/state'){
   let user=null;
   if(s){
    try{user=await run('dashboard')}catch(e){if(e.status!==401&&e.message!=='suspended')throw e;drop(handle);attach(res,null)}
   }
   const practice=!user?null:s.guest?(s.practice||{}):await cloud.action(s,'practice');
   return json(res,{user,practice,cloud:cloud.enabled,ai:user?.staff==='owner'&&!user.trial&&ai,tutorLinked:!!user&&!user.trial&&tutorLinked(s)});
  }
  if(path==='/api/topic-feed')return json(res,cloud.enabled?await cloud.sb('/rest/v1/rpc/eb_topic_feed',{}):[]);
  if(path==='/api/releases')return json(res,cloud.enabled?await cloud.sb('/rest/v1/rpc/eb_app_releases',{}):{rows:[]});
  if(path==='/api/resources')return json(res,cloud.enabled?await cloud.sb('/rest/v1/rpc/eb_resources',{}):{announcement:{},rows:[]});
  if(path==='/api/experts') return json(res,cloud.enabled?await cloud.directory():[]);
  if(/^\/api\/film\/(en|ar)$/.test(path)){
   insist(s,'sign_in',401);const d=await run('dashboard');
   insist(d.enrolled.includes('loop'),'enroll_first',403);
   return stream(req,res,path.slice(-2));
  }
  throw new Problem('not_found',404);
 }
 insist(req.method==='POST'&&path.startsWith('/api/'),'not_found',404);
 insist(req.headers['x-bridge']==='1' && (!req.headers.origin || req.headers.origin===origin)
   && (!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'),'forbidden',403);
 const op=path.slice(5);
 limited('post'+ip,450);
 const a=await body(req,op==='study'?58000:op==='editor-agent'?48000:op==='topic-edit'?65000:op==='signal'?70000:op==='expert-maps'?32000:op==='fieldwise'?24000:op==='coach'?14000:op==='admin'?40000:6000);
 if(op==='logout'){
  if(s&&!s.guest)await cloud.sb('/auth/v1/logout?scope=local',{},s.access,'POST').catch(()=>{});
  drop(handle);attach(res,null);return json(res,{ok:true});
 }
 if(['trial','login','signup'].includes(op)){
  limited('auth'+ip,18,600);
  insist(!s,'signed_in',409);
  if(op==='trial'){attach(res,{guest:trial.create(a.name)});return json(res,{ok:true})}
  const email=clean(a.email,5,245).toLowerCase();insist(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  limited('authmail'+hash(email),8,900);
  insist(typeof a.password==='string'&&a.password.length>=10&&a.password.length<=128);
  const t=await cloud.auth(op==='signup',email,a.password,op==='signup'?clean(a.name,2,50):'',a.lang==='en'?'en':'ar',
   process.env.RENDER_EXTERNAL_URL || origin);
  if(!t)return json(res,{verify:true});
  const user=await cloud.action(t,'dashboard');attach(res,{...t,user:user.uid});return json(res,{ok:true});
 }
 insist(s,'sign_in',401);
 if(op==='study'){
  insist(!s.guest&&a.viewer===s.user,'forbidden',403);
  insist(['read','write','pilot','pilot-summary','join','leave'].includes(a.op)&&a.payload&&typeof a.payload==='object'&&!Array.isArray(a.payload));
  limited('study'+handle,110);
  if(a.op==='pilot-summary')requireOwner(await cloud.action(s,'dashboard'),s.user);
  return json(res,await cloud.action(s,'study',{op:a.op,payload:a.payload}));
 }
 if(op==='owner-claim'){
  insist(!s.guest&&s.user===a.viewer&&typeof a.ticket==='string'&&/^[a-f0-9]{64}$/.test(a.ticket),'forbidden',403);
  limited('owner'+handle,4,600);
  const granted=await cloud.sb('/rest/v1/rpc/eb_accept_owner',{ticket:a.ticket},s.access);
  insist(granted===true,'forbidden',403);
  return json(res,{ok:true});
 }
 if(op==='admin'){
  insist(!s.guest,'staff_only',403);
  limited('admin'+s.user,55);
  const input=operatorRequest(a,s.user);
  requireOwner(await cloud.action(s,'dashboard'),s.user);
  if(input.args.id||input.op.startsWith('save_'))limited('adminWrite'+s.user,24);
  if(input.op==='probe_infra'){
   limited('infraProbe'+s.user,5,600);
   await cloud.action(s,'admin',{op:'infrastructure',args:{viewer:s.user}});
   const reachable=await probeDatabase(input.args);
   insist(sessions.get(handle)===s&&s.until>Date.now(),'sign_in',401);
   return json(res,{ok:true,reachable});
  }
  const result=await cloud.action(s,'admin',input);
  insist(sessions.get(handle)===s&&s.until>Date.now(),'sign_in',401);
  if(input.op==='suspend'&&result?.ok){
   for(const [h,session] of sessions)if(session.user===input.args.id)drop(h);
  }
  if(input.op==='infrastructure')result.runtime={databaseConnected:true,hosting:process.env.RENDER?'Render':'Node',cloudKeyConfigured:ai,dbKeyConfigured:cloud.enabled};
  if(input.op==='ai')result.runtime={cloudConfigured:ai,cloudModel:process.env.OPENAI_MODEL||'gpt-4.1-mini',personalModel:'openrouter/free'};
  return json(res,result);
 }
 if(op==='discuss'){
  insist(!s.guest,'forbidden',403);
  insist(a.viewer===s.user,'sign_in',401);
  limited('discuss'+handle,45);
  const {op:mode}=a, data={};
  insist(['list','read','start','reply','close'].includes(mode));
  const uuid=x=>{insist(typeof x==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(x));return x};
  if(mode==='start'){
   limited('ask'+handle,10,600);
   insist(findArea(a.area)&&['field','report','lesson','lab','topic'].includes(a.kind)&&Number.isInteger(a.variant)&&a.variant>=0&&a.variant<=3);
   Object.assign(data,{mentor:uuid(a.mentor),area:a.area,kind:a.kind,variant:a.variant});
  }else if(mode!=='list')data.id=uuid(a.id);
  if(mode==='reply'||mode==='start')Object.assign(data,{text:clean(a.text,mode==='start'?3:1,800),nonce:uuid(a.nonce)});
  return json(res,await cloud.action(s,'discuss',{op:mode,payload:data}));
 }
 if(op==='topic-edit'){insist(!s.guest&&a.viewer===s.user,'staff_only',403);limited('topic'+handle,55);requireOwner(await cloud.action(s,'dashboard'),s.user);return json(res,await cloud.action(s,'topic-edit',{payload:a}))}
 if(op==='expert-maps'){
  insist(!s.guest,'forbidden',403);insist(a.viewer===s.user,'sign_in',401);limited('expertmaps'+handle,45);
  const data=expertMapRequest(a);insist(data);insist(expertMapAllowed(await run('dashboard')),'forbidden',403);
  return json(res,await cloud.action(s,'expert-maps',{op:a.op,payload:data}));
 }
 if(op==='fieldwise'){
  insist(!s.guest,'forbidden',403);
  limited('fw'+handle,45);
  insist(a.viewer===s.user,'sign_in',401);
  const input=payload(a);insist(input);
  return json(res,await cloud.action(s,'fieldwise',{op:a.op,payload:input}));
 }
 if(op==='practice'){
  limited('practice'+handle,40);
  const {track,variant,answers,run:runId}=a;
  const marks=grade(track,variant,answers);
  insist(marks!==null&&typeof runId==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(runId));
  if(s.guest){
   trial.action(s.guest,'dashboard');
   s.lastRun??={};
   if(s.lastRun[track]!==runId){
    s.practice=advance(s.practice||{},track,variant,marks);
    s.lastRun[track]=runId;
   }
   return json(res,s.practice);
  }
  return json(res,await cloud.action(s,'practice',{track,variant,marks,run:runId}));
 }
 if(op==='coach'||op==='tutor-link'||op==='editor-agent'){
  insist(!s.guest,'forbidden',403);
  const link=op==='tutor-link';
  if(link&&a.op==='forget')return json(res,await tutorLink(s,a));
  limited('tutor:'+handle,15);
  if(link)limited('links:'+s.user,12,600);
  if(!link&&a.lesson&&!a.engine){
   // Older installed versions still send the original lesson-specific request.
   insist(lookup(a.lesson));
   Object.assign(a,{viewer:s.user,topic:'lesson-'+a.lesson,engine:'openai',turns:[]});
  }
  const viewer=await run('dashboard');
  insist(viewer?.uid===s.user&&sessions.get(handle)===s&&s.until>Date.now(),'sign_in',401);
  if(!link&&a.engine!=='router'){
   insist(viewer.staff==='owner'&&!viewer.trial,'staff_only',403);
   insist(ai,'coach_off',403);
   limited('ai:'+s.user,8,3600);limited('ai:all',50,86400);
  }
  const reserve=()=>cloud.action(s,'ai-reserve',{engine_name:a.engine});
  if(op==='editor-agent')insist(viewer.staff==='owner'&&a.viewer===s.user,'staff_only',403);
  const result=await (link?tutorLink(s,a):op==='editor-agent'?ownerProposal(s,a,viewer,fetch,reserve):tutorChat(s,a,fetch,reserve));
  insist(sessions.get(handle)===s&&s.until>Date.now(),'sign_in',401);
  return json(res,result);
 }
 if(op==='signal'||op==='roomtext'){
  limited('signal'+handle,160);
  const key=clean(a.id,36,36);insist(/^[a-f0-9-]{36}$/.test(key));
  // Never send a peer address to someone outside the active, confirmed booking.
  const member=await run('room',{id:key});
  const side=member.host?'host':'learner',other=member.host?'learner':'host';
  let room=rooms.get(key);
  if(!room){room={expiry:Date.parse(member.expires),seq:0,messages:[]};rooms.set(key,room)}
  room.last=Date.now();
  if(op==='roomtext'){
   room.chat??=[];
   if(a.text!==undefined){
    limited('roomtext'+handle,30);
    const text=clean(a.text,1,800);
    const nonce=clean(a.nonce,36,36);
    if(!room.chat.some(m=>m.side===side&&m.nonce===nonce)){
     room.chat.push({side,text,nonce,at:new Date().toISOString()});
     if(room.chat.length>60)room.chat.shift();
    }
   }
   return json(res,{messages:room.chat.map(m=>({mine:m.side===side,at:m.at,text:m.text}))});
  }
  if(a.kind){
   insist(['hello','offer','answer','bye'].includes(a.kind));
   insist(!(member.host&&a.kind==='answer')&&!(!member.host&&a.kind==='offer'),'forbidden',403);
   if(a.kind==='offer'||a.kind==='answer')insist(typeof a.sdp==='string'&&a.sdp.startsWith('v=0')&&a.sdp.length<60000);
   if(['hello','bye'].includes(a.kind))room.messages=room.messages.filter(x=>x.kind==='hello'&&x.side===other);
   room.messages.push({seq:++room.seq,side,kind:a.kind,sdp:['offer','answer'].includes(a.kind)?a.sdp:undefined});
   if(room.messages.length>12)room.messages.shift();
  }
  return json(res,{host:member.host,expires:member.expires,messages:room.messages.filter(m=>m.side===other&&m.seq>(Number(a.after)||0))});
 }
 insist(['enroll','answer','goal','apply','availability','slot','withdraw','book','confirm','cancel','complete'].includes(op),'not_found',404);
 limited('write'+handle,75);
 if(op==='enroll')insist(courses.some(c=>c.id===a.course));
 if(op==='answer'){
  const e=lookup(a.lesson);
  insist(e&&e.c.id===a.course&&Number.isInteger(a.option)&&a.option>=0&&a.option<3);
  a.passed=e.u.answer===a.option;
 }
 return json(res,await run(op,a));
}
export function makeServer(){
 return createServer({requestTimeout:15000,headersTimeout:10000},(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; media-src 'self' blob:");
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Permissions-Policy','camera=(self), microphone=(self), geolocation=()');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  handler(req,res).catch(e=>{
   if(res.headersSent)return res.destroy();
   if(e instanceof Problem)return json(res,{error:e.message},e.status);
   console.warn('Request error',e.name);
   json(res,{error:'request_failed'},500);
  });
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||3000);
 makeServer().listen(port,process.env.RENDER?'0.0.0.0':'127.0.0.1',async()=>{
  console.log('ExpertBridge + Fieldwise 0.9 • listening on '+port);
  if(cloud.enabled)console.log('Course catalog:',await cloud.check().catch(()=>false)?'4 tracks online':'connection needs review');
 });
}
