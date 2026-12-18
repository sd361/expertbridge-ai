

function connect({id,video,t,api,btn,message}){
 const $=s=>document.querySelector(s), local=$('#self'), remote=$('#remote'), controls=$('#controls'), state=$('#callStatus');
 const say=msg=>{state.textContent=msg};
 let stream,phone,stopped=false,joined=false,cursor=0,timer,expiry,mute=false,cam=false;
 const signal=(kind,sdp)=>api('signal',{id,after:cursor,kind,sdp});
 function draw(){
  controls.innerHTML=(stream&&!stopped?btn('mute',mute?t('تشغيل الميكروفون','Unmute'):t('كتم الصوت','Mute'),mute?'MicOff':'Mic','btn plain')+(video?btn('camera',cam?t('تشغيل الفيديو','Camera on'):t('إيقاف الفيديو','Camera off'),cam?'VideoOff':'Video','btn plain'):''):'')+btn('leave',stopped?t('إعادة المحاولة','Retry'):t('قطع الاتصال','Disconnect'),'PhoneOff','btn plain red');
 }
 function close(){
  if(stopped)return;
  stopped=true;clearTimeout(timer);clearTimeout(expiry);
  phone?.close();
  stream?.getTracks().forEach(track=>track.stop());
  remote.srcObject=local.srcObject=null;
  if(joined)signal('bye').catch(()=>{});
 }
 function fail(msg){close();say(msg);draw()}
 function toggle(act){
  if(!stream||stopped)return;
  if(act==='mute'){mute=!mute;stream.getAudioTracks().forEach(tr=>tr.enabled=!mute)}
  else{cam=!cam;stream.getVideoTracks().forEach(tr=>tr.enabled=!cam)}
  draw();
 }
 function create(){
  phone?.close();
  const pc=phone=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const received=new MediaStream();
  remote.srcObject=received;
  pc.ontrack=({track})=>{received.addTrack(track);remote.play().catch(()=>{remote.controls=true})};
  pc.onconnectionstatechange=()=>{
   if(stopped||phone!==pc)return;
   if(pc.connectionState==='connected')say(t('متصل','Connected'));
   if(pc.connectionState==='disconnected')say(t('انقطع الاتصال مؤقتاً','Connection interrupted'));
   if(pc.connectionState==='failed')fail(t('تعذّر الربط المباشر. جرّب شبكة أخرى.','Direct connection failed. Try another network.'));
  };
  stream.getTracks().forEach(track=>pc.addTrack(track,stream));
  return pc;
 }
 async function share(pc,kind){
  await pc.setLocalDescription(kind==='offer'?await pc.createOffer():await pc.createAnswer());
  if(pc.iceGatheringState!=='complete')await new Promise(ok=>{
   const stop=setTimeout(ok,3500);
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(stop);ok()}};
  });
  if(!stopped)await signal(kind,pc.localDescription.sdp);
 }
 async function tick(first=false){
  if(stopped)return;
  try{
   const {messages,host,expires}=await signal(first?'hello':undefined);
   if(stopped)return;
   joined=true;
   if(first)expiry=setTimeout(()=>fail(t('انتهى وقت الجلسة','Session ended')),Math.max(0,Date.parse(expires)-Date.now()));
   for(const m of messages){
    if(stopped)return;
    cursor=m.seq;
    if(m.kind==='bye'){phone?.close();phone=null;remote.srcObject=null;say(t('غادر الطرف الآخر','The other person left'));continue}
    if(host&&m.kind==='hello'){
     say(t('جارٍ الاتصال…','Connecting…'));
     const pc=create();if(!video)pc.addTransceiver('video',{direction:'recvonly'});
     await share(pc,'offer');
    }
    if(!host&&m.kind==='offer'){
     say(t('جارٍ الاتصال…','Connecting…'));
     const pc=create();
     await pc.setRemoteDescription({type:'offer',sdp:m.sdp});
     await share(pc,'answer');
    }
    if(host&&m.kind==='answer'&&phone?.signalingState==='have-local-offer')await phone.setRemoteDescription({type:'answer',sdp:m.sdp});
   }
   if(!stopped)timer=setTimeout(tick,phone?.connectionState==='connected'?7000:1600);
  }catch(e){if(!stopped)fail(message(e))}
 }
 async function start(){
  draw();say(t('السماح بالوصول للأجهزة…','Waiting for permission…'));
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{width:{ideal:640},height:{ideal:480}}:false});
   if(stopped){stream.getTracks().forEach(x=>x.stop());return}
   local.srcObject=stream;local.muted=true;draw();
   say(t('بانتظار الطرف الآخر…','Waiting for the other person…'));
   await tick(true);
  }catch{if(!stopped)fail(t('تحقق من إذن الميكروفون والكاميرا أو جرّب الصوت فقط.','Check microphone and camera access, or try audio only.'))}
 }
 start();return {close,toggle};
}

export {connect};
