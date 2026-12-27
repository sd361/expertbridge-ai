// Keep the install flow independent of account requests, even on a cold start.
const paths={
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 ios:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM10 5h4m-4 14h4',
 android:'M3 15a9 9 0 0 1 18 0ZM7 7 5 4m12 3 2-3M8 11h.1m7.9 0h.1M5 18h14',
 desktop:'M4 3h16a2 2 0 0 1 2 2v11H2V5a2 2 0 0 1 2-2ZM12 16v5m-5 0h10',
 check:'M4 12l5 5L20 6',
 link:'m8 12 4-4a5 5 0 0 1 7 7l-3 3M16 12l-4 4a5 5 0 0 1-7-7l3-3',
 share:'M5 10H3v11h18V10h-2M12 15V2M7 7l5-5 5 5',
};
export function installIcon(key){
 return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}
export function deviceInfo(nav={}){
 const ua=nav.userAgent||'';
 const ios=/iPhone|iPad|iPod/i.test(ua)||(/Mac/i.test(nav.platform||ua)&&nav.maxTouchPoints>1);
 const android=/Android/i.test(ua);
 const apple=/Mac/i.test(nav.platform||ua);
 return {device:ios?'ios':android?'android':'desktop',mac:apple&&!ios,
  embedded:/FBAN|FBAV|Instagram|Telegram|GSA\/|ChatGPT|;\s*wv\)/i.test(ua)||ios&&!/Safari|CriOS|EdgiOS|FxiOS/i.test(ua)};
}
export function watchShell(win,change){
 let sw;try{sw=win.navigator?.serviceWorker}catch{change(false);return}
 if(!sw||!win.MessageChannel){change(false);return}
 let sequence=0;
 function inspect(worker){
  if(!worker)return;
  const id=++sequence;
  const {port1,port2}=new win.MessageChannel();
  const timer=setTimeout(()=>{port1.close();if(id===sequence)change(false)},7500);
  port1.onmessage=({data})=>{
   clearTimeout(timer);port1.close();
   if(id===sequence)change(data===true);
  };
  try{worker.postMessage('check-install-shell',[port2])}catch{clearTimeout(timer);port1.close();change(false)}
 }
 sw.addEventListener('controllerchange',()=>inspect(sw.controller));
 sw.register('/service.mjs',{scope:'/',updateViaCache:'none'}).catch(()=>{if(!sw.controller)change(false)});
 sw.ready.then(reg=>inspect(reg.active)).catch(()=>change(false));
}
// One event can be used once, synchronously in response to a real button press.
export function installState(win,changed){
 const mode=win.matchMedia?.('(display-mode: standalone)');
 let installed=!!(win.navigator?.standalone||mode?.matches);
 let pending=null,busy=false,notice='';
 const state=()=>({installed,available:!!pending,busy,notice});
 const publish=()=>changed(state());
 function complete(){
  installed=true;pending=null;busy=false;notice='installed';publish();
 }
 win.addEventListener('appinstalled',complete);
 mode?.addEventListener?.('change',event=>{if(event.matches)complete()});
 win.addEventListener('beforeinstallprompt',event=>{
  if(installed||busy||typeof event.prompt!=='function')return;
  event.preventDefault();pending=event;notice='';publish();
 });
 async function prompt(){
  if(!pending||installed||busy)return;
  const current=pending;
  pending=null;busy=true;
  try{
   const decision=current.prompt();
   publish();
   const result=await decision;
   const answer=result?.outcome?result:await current.userChoice;
   if(!installed)notice=answer?.outcome==='accepted'?'accepted':'manual';
  }catch{if(!installed)notice='manual'}
  finally{busy=false;publish()}
 }
 return {state,prompt};
}
export function installSteps(device,t,mac=false){
 if(device==='ios')return [
  t('افتح هذا الرابط في Safari على الآيفون أو الآيباد.','Open this link in Safari on your iPhone or iPad.'),
  t('اضغط على «مشاركة» ','Tap Share ')+installIcon('share')+t(' ثم «إضافة إلى الشاشة الرئيسية».',' then Add to Home Screen.'),
  t('فعّل «فتح كتطبيق ويب» إذا ظهر، ثم اضغط «إضافة».','Turn on Open as Web App if shown, then tap Add.')
 ];
 if(device==='android')return [
  t('افتح الرابط في Chrome على هاتف أندرويد.','Open the link in Chrome on Android.'),
  t('من قائمة ⋮ اختر «التثبيت وإنشاء اختصار» أو «إضافة إلى الشاشة الرئيسية».','In the ⋮ menu, choose Install and create shortcut or Add to Home screen.'),
  t('اضغط «تثبيت» وأكّد الخيار إذا طُلب منك.','Tap Install and confirm if asked.')
 ];
 const edge=t('في Edge اضغط أيقونة التثبيت في شريط العنوان، ثم اختر «تثبيت».','In Edge, click the install icon in the address bar and choose Install.');
 const chrome=t('في Chrome افتح ⋮ ثم «بثّ وحفظ ومشاركة» واختر «تثبيت الصفحة كتطبيق».','In Chrome, open ⋮, choose Cast, save, and share, then Install page as app.');
 const safari=t('في Safari على Mac افتح «مشاركة» ثم «إضافة إلى Dock».','In Safari on Mac, open Share, then Add to Dock.');
 return mac?[safari,chrome,edge]:[edge,chrome,safari];
}
export function installUI(win,onInstall=()=>{}){
 const info=deviceInfo(win.navigator);
 let device=info.device,host=null,t,ready=null;
 const action=installState(win,status=>{
  refreshActions(status);
  if(status.installed)onInstall();
 });
 function refreshActions(state=action.state()){
  if(!host?.isConnected)return;
  const local=device===info.device;
  const prompt=host.querySelector('[data-setup="prompt"]');
  prompt.hidden=!local||state.installed||!(state.available||state.busy);
  prompt.disabled=state.busy;
  const status=host.querySelector('[data-setup-notice]');
  status.textContent=!local?'':state.installed?t('التطبيق مثبّت على هذا الجهاز.','The app is installed on this device.'):
   state.notice==='accepted'?t('وافق المتصفح على التثبيت. انتظر ظهور الأيقونة.','Installation accepted. Wait for the app icon.'):
   state.notice==='manual'?t('يمكنك إعادة المحاولة من قائمة المتصفح.','Try again from the browser menu.'):'';
  status.hidden=!status.textContent;
  host.querySelector('.setup-method').hidden=local&&state.installed;
 }
 function shell(value){
  ready=value;
  if(!host?.isConnected)return;
  const node=host.querySelector('[data-setup-ready]');
  node.classList.toggle('is-ready',ready===true);
  node.textContent=ready===true?t('التمارين متاحة دون إنترنت في هذا المتصفح','Exercises available offline in this browser'):
   ready===false?t('افتح التطبيق وأنت متصل للتحقق من حفظ التمارين.','Open the app online to check offline availability.'):
   t('جارٍ التحقق من حفظ التمارين…','Checking offline availability…');
 }
 function render(focus=false){
  const tabs=[['desktop',t('الحاسبة','Computer')],['android',t('أندرويد','Android')],['ios',t('آيفون','iPhone')]];
  const desktop=device==='desktop';
  host.innerHTML=`<div class="setup-switch" role="group" aria-label="${t('نوع الجهاز','Device')}">
   ${tabs.map(([id,label])=>`<button type="button" data-setup="${id}" aria-pressed="${id===device}">${installIcon(id)}<span>${label}</span></button>`).join('')}
  </div>
  <div class="setup-action">
   <button class="setup-primary" type="button" data-setup="prompt" hidden>${installIcon('download')}${t('ثبّت على هذا الجهاز','Install on this device')}</button>
   <p data-setup-notice role="status" hidden></p>
  </div>
  <div class="setup-method">
   ${device===info.device&&info.embedded?`<p class="setup-embedded">${t('أنت داخل متصفح مدمج. انسخ الرابط وافتحه في ','In an in-app browser? Copy the link to ')}${device==='ios'?'Safari':'Chrome'}.</p>`:''}
   <h2>${desktop?t('اختر طريقة متصفحك','Choose your browser'):device==='ios'?t('التثبيت من Safari','Install from Safari'):t('التثبيت من Chrome','Install from Chrome')}</h2>
   <ol class="${desktop?'setup-browsers':''}">${installSteps(device,t,info.mac).map((line,i)=>`<li><span aria-hidden="true">${desktop?'':i+1}</span><div>${line}</div></li>`).join('')}</ol>
  </div>
  <div class="setup-saving"><span data-setup-ready role="status"></span><p>${t('افتح التطبيق بعد تثبيته وأنت متصل أول مرة. الحسابات والمحادثات تحتاج إلى الإنترنت.','Go online the first time you launch the installed app. Accounts and chat require internet access.')}</p></div>
  <button class="setup-copy" type="button" data-setup="copy">${installIcon('link')}<span>${t('نسخ رابط التثبيت','Copy install link')}</span></button>
  <input type="url" class="setup-url" readonly hidden dir="ltr" aria-label="${t('رابط التثبيت','Install link')}">`;
  refreshActions();shell(ready);
  if(focus)host.querySelector('[data-setup="'+device+'"]').focus({preventScroll:true});
 }
 async function handle(event){
  const button=event.target.closest('button[data-setup]');
  if(!button||!host.contains(button))return;
  const id=button.dataset.setup;
  if(id==='prompt')return action.prompt();
  if(id==='copy'){
   const link=new URL('/install.html',win.location.origin).href;
   try{
    await win.navigator.clipboard.writeText(link);
    button.querySelector('span').textContent=t('تم نسخ الرابط','Link copied');
   }catch{
    const box=host.querySelector('.setup-url');
    box.hidden=false;box.value=link;box.focus();box.select();
   }
   return;
  }
  if(['desktop','android','ios'].includes(id)){device=id;render(true)}
 }
 function mount(root,translate){
  if(host)host.removeEventListener('click',handle);
  host=root;t=translate;render();host.addEventListener('click',handle);
 }
 return {shell,mount,installed:()=>action.state().installed};
}
function showInstallPage(){
 const guide=installUI(window);
 if(guide.installed()){location.replace('/launch.html');return}
 const qs=s=>document.querySelector(s);
 let english=false;
 try{english=localStorage.getItem('eb-en')==='true'}catch{}
 const t=(ar,en)=>english?en:ar;
 function draw(){
  document.documentElement.lang=t('ar','en');document.documentElement.dir=t('rtl','ltr');
  document.title=t('تثبيت التطبيق','Install app')+' | ExpertBridge';
  for(const node of document.querySelectorAll('[data-ar]'))node.textContent=t(node.dataset.ar,node.dataset.en);
  guide.mount(qs('#setup-guide'),t);
 }
 qs('#setup-language').onclick=()=>{
  english=!english;
  try{localStorage.setItem('eb-en',JSON.stringify(english))}catch{}
  draw();
 };
 qs('#setup-transfer').hidden=qs('#setup-transfer').dataset.qrOrigin!==location.origin;
 draw();watchShell(window,guide.shell);
}
if(typeof document!=='undefined'&&document.documentElement.dataset?.page==='install')showInstallPage();
