// Private, online-only setup. The browser never receives the invitation secret.
const el=id=>document.getElementById(id);
const errors={
 forbidden:'تعذّر إتمام التفعيل. افتح الصفحة من حساب ChatGPT المالك وسجّل الدخول إلى التطبيق من جديد. إذا انتهت الدعوة، اطلب تجديدها.',
 offline:'تعذّر الاتصال بالتطبيق. قد يستغرق تشغيل الخادم دقيقة. أعد المحاولة.',
 sign_in:'انتهت جلسة الدخول. سجّل الدخول مرة أخرى.',
 mismatch:'كلمتا المرور غير متطابقتين. أعد كتابة كلمة المرور.',
 signup_failed:'تعذّر إنشاء الحساب. إذا سبق أن سجّلت، اختر تسجيل الدخول. إذا تكرر الخطأ فقد يحتاج إرسال البريد إلى إعداد إضافي.',
 verify_email:'البريد بانتظار التأكيد. استخدم أحدث رابط في خيار تأكيد البريد أعلاه، ثم سجّل الدخول.',
 bad_link:'هذا ليس رابط تأكيد التسجيل لهذا التطبيق. انسخ عنوان زر التأكيد من أحدث رسالة، وليس عنوان الصفحة التي فُتحت بعد الضغط.',
 expired:'الرابط غير صالح أو استُخدم من قبل. جرّب تسجيل الدخول إذا أكّدت البريد سابقاً. وإلا استخدم أحدث رسالة في صندوق بريدك.',
 wrong_email:'هذا التأكيد لا يخص الحساب المحجوز. تأكد من البريد الظاهر أعلى الصفحة.',
 mail_limit:'خدمة البريد حدّت الإرسال مؤقتاً. استخدم آخر رسالة أو حاول طلب رسالة جديدة بعد ساعة.',
 mail_failed:'تعذّر طلب رسالة جديدة. جرّب الدخول أولاً إذا سبق أن أكّدت البريد.',
 wrong_credentials:'تعذّر الدخول. تأكد من كلمة مرور ExpertBridge وتفعيل البريد.',
 signed_in:'يوجد حساب مفتوح. حدّث الصفحة للتحقق منه.',
 limit:'تجاوزت حد المحاولات. انتظر قليلاً قبل إعادة المحاولة.',
 invalid:'راجع كلمة المرور. اختر من 10 إلى 128 حرفاً.',
 stale:'الجلسة قديمة أو لا تطابق الدعوة. سجّل الخروج من التطبيق ثم ادخل من هذه الصفحة مجدداً.'
};
let busy=false,email='',current=null,auth=null;
function error(e){
 if(e.message==='verify_email'&&auth)el('confirmBox').open=true;
 el('alert').textContent=errors[e.message]||errors.offline;
 el('alert').hidden=false;
}
async function request(route,data){
 const response=await fetch('/api/'+route,{method:data?'POST':'GET',redirect:'error',cache:'no-store',credentials:'same-origin',
  headers:data?{'content-type':'application/json','x-bridge':'1'}:{},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(50000)});
 const result=await response.json();
 if(!response.ok)throw Error(result.error||'offline');
 return result;
}
function screen(title,status,index,...visible){
 el('title').textContent=title;el('status').textContent=status;
 document.querySelectorAll('.track span').forEach((step,i)=>{
  step.classList.toggle('done',i<index);
  if(i+1===index)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');
 });
 for(const id of ['credentials','toggle','exit','retry','activate','open','alert','confirmBox'])el(id).hidden=!visible.includes(id);
 el('latest').value='';
}
function credentials(login,waiting=false){
 el('credentials').reset();el('email').value=email;
 el('repeat').disabled=login;el('confirm').hidden=login;
 el('pw').autocomplete=login?'current-password':'new-password';
 el('passLabel').textContent=login?'كلمة مرور ExpertBridge':'كلمة مرور جديدة للتطبيق';
 el('submit').textContent=login?'تسجيل الدخول وتفعيل الإدارة':'إنشاء الحساب وإرسال رابط التأكيد';
 el('toggle').textContent=login?'أول مرة تستخدم التطبيق؟ إنشاء حساب':'سبق أن أنشأت حساباً';
 if(login)screen(waiting?'راجع بريدك الإلكتروني':'تسجيل الدخول والتفعيل',
  waiting?'استخدم أحدث رسالة فقط. إذا سبق أن أكّدت البريد، أدخل كلمة مرور التطبيق أدناه دون إعادة التسجيل.':
  'إذا أكّدت البريد، أدخل كلمة مرور التطبيق لتفعيل صلاحيات المدير على حسابك.',waiting?2:3,'credentials','toggle');
 else screen('إنشاء حساب المدير','حجزنا الإدارة لهذا البريد. اختر كلمة مرور خاصة بتطبيق ExpertBridge من 10 أحرف على الأقل. احتفظ بها لنفسك.',1,'credentials','toggle');
 el('confirmBox').hidden=!login||!auth;
 el('confirmBox').open=login&&waiting&&!!auth;
 el('confirmationNote').textContent='';
}
// Only the project's own signup link is accepted. The link itself, its
// redirect destination and any sessions are never stored, opened or relayed.
async function verifyLink(){
 const raw=el('latest').value.trim();
 el('latest').value='';
 let u;
 try{u=new URL(raw)}catch{throw Error('bad_link')}
 const token=u.searchParams.get('token'),type=u.searchParams.get('type');
 if(!auth||u.origin!==auth.origin||u.username||u.password||u.hash||u.pathname!=='/auth/v1/verify'||
    u.searchParams.getAll('token').length!==1||u.searchParams.getAll('type').length!==1||
    !['signup','email'].includes(type)||!token||!/^[a-zA-Z0-9_-]{32,256}$/.test(token))throw Error('bad_link');
 const result=await authPost('/verify',{type:'signup',token_hash:token});
 // A confirmation never replaces a fresh password sign-in for the owner.
 if(result.access_token)await authPost('/logout?scope=local',{},result.access_token).catch(()=>{});
 if(result.user?.email?.trim().toLowerCase()!==email)throw Error('wrong_email');
 if(!result.user?.email_confirmed_at)throw Error('verify_email');
 try{sessionStorage.removeItem('eb-owner-wait')}catch{}
 credentials(true);
 el('confirmBox').hidden=true;
 el('status').textContent='تم تأكيد بريدك. أدخل كلمة مرور ExpertBridge التي اخترتها عند التسجيل لتفعيل الإدارة.';
 el('pw').focus();
}
async function authPost(path,data,access){
 if(!auth)throw Error('offline');
 const headers={apikey:auth.key,'Content-Type':'application/json'};
 if(access)headers.Authorization='Bearer '+access;
 const r=await fetch(auth.origin+'/auth/v1'+path,{method:'POST',body:JSON.stringify(data),headers,
   cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(18000)});
 if(r.status===429)throw Error(path==='/resend'?'mail_limit':'limit');
 if(!r.ok)throw Error(path==='/resend'?'mail_failed':r.status>=500?'offline':'expired');
 return r.status===204?{}:await r.json();
}
async function resend(){
 if(!email||!auth||!window.confirm('طلب رسالة جديدة قد يُبطل الرابط السابق. هل تريد المتابعة؟'))return;
 el('latest').value='';el('confirmationNote').textContent='';
 await authPost('/resend',{type:'signup',email});
 el('confirmationNote').textContent='تم إرسال الطلب. راجع أحدث رسالة في صندوق بريدك والبريد غير المرغوب فيه.';
}
function signedIn(){
 if(current.staff==='owner'&&!current.trial){
  try{sessionStorage.removeItem('eb-owner-wait')}catch{}
  screen('حساب المدير مفعّل','أصبحت لوحة الإدارة متاحة في قائمة حسابك، وفي قائمة «المزيد» على الهاتف.',3,'open');return;
 }
 if(current.trial)screen('تستخدم حساب ضيف','سجّل الخروج من حساب الضيف قبل إعداد الإدارة. ستفقد بيانات التجربة المؤقتة عند الخروج.',1,'exit');
 else screen('تفعيل صلاحية المدير','إذا سجّلت الدخول للتو بالبريد المحجوز، اضغط على التفعيل. إذا كنت تستخدم حساباً آخر، سجّل الخروج أولاً.',3,'activate','exit');
}
async function state(){
 const result=await request('state');if(!result.cloud)throw Error('offline');
 current=result.user;
}
async function activate(){
 if(!current||current.trial||current.staff==='owner')return;
 try{await request('owner-claim',{viewer:current.uid})}
 catch(e){if(e.message==='forbidden')throw Error('stale');throw e}
 await state();if(current?.staff!=='owner')throw Error('offline');
 signedIn();
}
async function boot(){
 try{
  const profile=await request('owner-contact');
  if(!profile?.email)throw Error('forbidden');
  auth=profile.auth||null;
  email=profile.email;el('contact').textContent=email;el('profile').hidden=false;
  await state();
  if(current)return signedIn();
  let waiting=false;
  try{waiting=sessionStorage.getItem('eb-owner-wait')==='1'}catch{}
  const step=window.location?.hash;
  credentials(step!=='#create',step==='#confirm'||(waiting&&step!=='#login'));
 }catch(e){
  screen('إعداد حساب المدير',e.message==='forbidden'?'هذه الصفحة خاصة بحساب ChatGPT الذي يملك المشروع. افتحها من نفس الحساب الذي تستخدمه هنا.':errors.offline,1,'retry');
 }
}
async function run(action){
 if(busy)return;
 busy=true;el('alert').hidden=true;
 document.querySelectorAll('button').forEach(btn=>btn.disabled=true);
 try{await action()}catch(e){error(e)}
 finally{busy=false;document.querySelectorAll('button').forEach(btn=>btn.disabled=false)}
}
el('credentials').addEventListener('submit',e=>{
 e.preventDefault();void run(async()=>{
  const login=el('repeat').disabled;
  const password=el('pw').value;
  if(!login&&password!==el('repeat').value)throw Error('mismatch');
  if(!email||password.length<10||password.length>128)throw Error('invalid');
  el('pw').value='';el('repeat').value='';
  const r=await request(login?'login':'signup',{email,password,...login?{}:{name:'مدير المنصة',lang:'ar'}});
  if(r.verify){
   try{sessionStorage.setItem('eb-owner-wait','1')}catch{}
   return credentials(true,true);
  }
  await state();
  if(!current)throw Error('sign_in');
  signedIn();
  if(login)await activate();
 });
});
el('verifyForm').addEventListener('submit',e=>{e.preventDefault();void run(verifyLink)});
el('resend').onclick=()=>run(resend);
el('toggle').onclick=()=>credentials(!el('repeat').disabled);
el('retry').onclick=()=>run(boot);
el('exit').onclick=()=>run(async()=>{await request('logout',{});await boot()});
el('activate').onclick=()=>run(activate);
window.addEventListener('pagehide',()=>{el('credentials').reset();el('latest').value='';el('contact').textContent='';el('profile').hidden=true});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
void run(boot);
