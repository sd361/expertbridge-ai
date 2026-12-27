import {mkdirSync,writeFileSync} from 'node:fs';
import {offlinePage} from '../delivery/build.mjs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const out=fileURLToPath(new URL('./www/',import.meta.url));
const url='https://expertbridge-sd361.onrender.com/';
const launch=`<aside id="native-online" style="padding:12px;background:#102f4d;color:white;text-align:center;font-family:system-ui;position:relative;z-index:10"><button id="native-connect" type="button" style="border:0;border-radius:8px;padding:10px 18px;background:#d0f4e9;color:#13354c;font-weight:700">فتح التطبيق المتصل / Open online</button><p style="font-size:12px;margin:6px">التقدم المحلي لا يتزامن تلقائياً · Local progress stays on this device</p><span id="native-error" role="status"></span></aside>`;
const script=`<script type="module">
 document.getElementById('native-connect').addEventListener('click',async()=>{
  try{
   const target=${JSON.stringify(url)};
   if(window.__TAURI__?.core?.invoke){await window.__TAURI__.core.invoke('open_online');}
   else if(window.Capacitor?.Plugins?.Browser){await window.Capacitor.Plugins.Browser.open({url:target});}
   else {window.open(target,'_blank','noopener,noreferrer');}
  }catch{document.getElementById('native-error').textContent='https://expertbridge-sd361.onrender.com/';}
 });
 </script>`;
const html=offlinePage().replace('<html data-mode="offline"','<html data-native="true" data-mode="offline"').replace("connect-src 'none'","connect-src ipc: http://ipc.localhost").replace('<body>','<body>'+launch).replace('</body>',script+'</body>');
mkdirSync(out,{recursive:true});writeFileSync(join(out,'index.html'),html);
console.log('Built offline ExpertBridge native assets');
