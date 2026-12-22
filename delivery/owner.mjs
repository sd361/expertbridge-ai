// Private, online-only setup. The browser never receives the invitation secret.
const el=id=>document.getElementById(id);
const errors={
 forbidden:'تعذّر إتمام التفعيل. افتح الصفحة من حساب ChatGPT المالك وسجّل الدخول إلى التطبيق من جديد. إذا انتهت الدعوة، اطلب تجديدها.',
 offline:'تعذّر الاتصال بالتطبيق. قد يستغرق تشغيل الخادم دقيقة. أعد المحاولة.',
 sign_in:'انتهت جلسة الدخول. سجّل الدخول مرة أخرى.',
 mismatch:'كلمتا المرور غير متطابقتين. أعد كتابة كلمة المرور.',
 signup_failed:'تعذّر إنشاء الحساب. إذا سبق أن سجّلت، اختر تسجيل الدخول. إذا تكرر الخطأ فقد يحتاج إرسال البريد إلى إعداد إضافي.',
 verify_email:'افتح رسالة تأكيد الحساب، ثم ارجع إلى هذه الصفحة وسجّل الدخول.',
 wrong_credentials:'تعذّر الدخول. تأكد من كلمة مرور ExpertBridge وتفعيل البريد.',
 signed_in:'يوجد حساب مفتوح. حدّث الصفحة للتحقق منه.',
 limit:'تجاوزت حد المحاولات. انتظر قليلاً قبل إعادة المحاولة.',
 invalid:'راجع كلمة المرور. اختر من 10 إلى 128 حرفاً.',
 stale:'الجلسة قديمة أو لا تطابق الدعوة. سجّل الخروج من التطبيق ثم ادخل من هذه الصفحة مجدداً.'
};
let busy=false,email='',current=null;
function error(e){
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
 for(const id of ['credentials','toggle','exit','retry','activate','open','alert'])el(id).hidden=!visible.includes(id);
}
function credentials(login,waiting=false){
 el('credentials').reset();el('email').value=email;
 el('repeat').disabled=login;el('confirm').hidden=login;
 el('pw').autocomplete=login?'current-password':'new-password';
 el('passLabel').textContent=login?'كلمة مرور ExpertBridge':'كلمة مرور جديدة للتطبيق';
 el('submit').textContent=login?'تسجيل الدخول وتفعيل الإدارة':'إنشاء الحساب وإرسال رابط التأكيد';
 el('toggle').textContent=login?'العودة لإنشاء حساب':'سبق أن أنشأت حساباً';
 if(login)screen(waiting?'راجع بريدك الإلكتروني':'تسجيل الدخول والتفعيل',
  waiting?'افتح رابط التأكيد الذي طلبته في بريدك، ثم ارجع إلى هذه الصفحة حتى لو فتح الرابط نافذة أخرى. أدخل كلمة مرور التطبيق لتفعيل الإدارة. تحقّق من البريد غير المرغوب فيه أيضاً.':
  'إذا أكّدت البريد، أدخل كلمة مرور التطبيق لتفعيل صلاحيات المدير على حسابك.',waiting?2:3,'credentials','toggle');
 else screen('إنشاء حساب المدير','حجزنا الإدارة لهذا البريد. اختر كلمة مرور خاصة بتطبيق ExpertBridge من 10 أحرف على الأقل. احتفظ بها لنفسك.',1,'credentials','toggle');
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
  email=profile.email;el('contact').textContent=email;el('profile').hidden=false;
  await state();
  if(current)return signedIn();
  let waiting=false;
  try{waiting=sessionStorage.getItem('eb-owner-wait')==='1'}catch{}
  credentials(waiting,waiting);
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
el('toggle').onclick=()=>credentials(!el('repeat').disabled);
el('retry').onclick=()=>run(boot);
el('exit').onclick=()=>run(async()=>{await request('logout',{});await boot()});
el('activate').onclick=()=>run(activate);
window.addEventListener('pagehide',()=>{el('credentials').reset();el('contact').textContent='';el('profile').hidden=true});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
void run(boot);
