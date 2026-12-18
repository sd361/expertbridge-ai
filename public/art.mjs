

function dial(t,ma=12) {
 let marks='';
 for(let k=0;k<=50;k++){
   let a=-130+5.2*k, big=k%5===0;
   marks+=`<g transform="rotate(${a})"><path d="M0 -83v${big?11:5}" stroke="${big?'#143370':'#7190b5'}" stroke-width="${big?2:1.2}"/>${big?`<text y="-58" transform="rotate(${-a} 0 -62)">${k/5}</text>`:''}</g>`;
 }
 return `<div class="instrument" dir="ltr">
 <svg viewBox="0 0 352 238" width="100%" aria-hidden="true" class="gauge">
 <defs>
 <linearGradient id="rim" x2=".8" y2="1"><stop stop-color="#b8ceef"/><stop offset=".22" stop-color="white"/><stop offset=".36" stop-color="#839ec7"/><stop offset=".55" stop-color="#e2efff"/><stop offset=".92" stop-color="#a2b6d4"/><stop offset="1" stop-color="#7993bc"/></linearGradient>
 <linearGradient id="screen" x2=".2" y2="1"><stop stop-color="#c9daef"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#eef4fb"/></linearGradient>
 </defs>
 <g transform="translate(176 116)" font-family="Arial" font-weight="bold" font-size="12" text-anchor="middle" fill="#243d68">
 <g fill="none" stroke="#9ec5fc" stroke-opacity=".56"><circle r="114" stroke-dasharray="2 6"/><path d="M-172 0h344M0 -116v237M-146 -68v136m292 0v-136" stroke-dasharray="5 4"/><path d="M-136 -44h-20m20 88h-20m312 0h-20m0-88h20"/></g>
 <rect x="-19" y="94" width="38" height="27" fill="url(#rim)" rx="4"/><circle cy="6" r="104" fill="#102665" opacity=".55"/>
 <circle r="104" fill="url(#rim)" stroke="#cbe3ff"/><circle r="95" fill="#2c4c7f"/><circle r="91.5" fill="url(#screen)"/>
 <path d="M-67 56A87 87 0 1 1 67 56" fill="none" stroke="#aed0fa" stroke-width="4" pathLength="100"/>
 <path id="dialArc" d="M-67 56A87 87 0 1 1 67 56" fill="none" stroke="#0ccab4" stroke-width="4" pathLength="100" stroke-dasharray="${(ma-4)*6.25} 100"/>
 ${marks}
 <text y="20" fill="#47618c" font-size="11">bar</text>
 <rect x="-35" y="37" width="70" height="26" rx="6" fill="#193360"/>
 <text y="55" fill="#83ffde" font-size="17" font-family="monospace" id="dialNum">${((ma-4)*.625).toFixed(2)}</text>
 <g id="needle" transform="rotate(${(ma-12)*16.25})"><path fill="#ec5637" d="M-3 9L-1 -73Q0 -77 1 -73L3 9Z"/></g>
 <circle r="9" fill="#18396a"/><circle r="4.5" fill="url(#rim)"/>
 </g></svg>
 <div class="control"><output id="current">${ma.toFixed(1)} mA</output><input id="currentInput" aria-label="${t('تيار الإشارة بالملي أمبير','Current in mA')}" type="range" min="4" max="20" step="0.1" value="${ma}"><output id="percent">${+((ma-4)*6.25).toFixed(1)}%</output></div>
 </div>`;
}
function artwork(id){
 const [dark,light,edge,shade]={
 loop:['#1461c7','#dfedff','#379bfa','#90bcf5'],english:['#6939b7','#eee5ff','#ab79f5','#c9abfb'],
 bids:['#a44615','#ffead2','#ff984a','#fac286'],sql:['#007869','#d7f5ef','#23b8a6','#72d7c7']
 }[id];
 const paths={
 loop:`<g fill="white" stroke="${dark}" stroke-width="3"><path d="M87 53h96v56H87z" fill="${shade}" transform="rotate(-10 135 81)"/><rect x="99" y="23" width="114" height="84" rx="12" fill="${edge}"/><rect x="108" y="30" width="96" height="68" rx="8"/></g><path d="M118 80a38 38 0 0 1 76 0" fill="none" stroke="${shade}" stroke-width="9"/><path d="M118 80a38 38 0 0 1 40-38" fill="none" stroke="${dark}" stroke-width="9"/><path d="M156 80l19-24" stroke="${dark}" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="80" r="6" fill="${dark}"/><path d="M33 95h22l6-14 8 25 7-11h20m118-32h19l6-17 9 32 6-15h20" stroke="${dark}" stroke-width="2" fill="none"/>`,
 english:`<g transform="rotate(-10 128 66)"><path d="M79 31h90a12 12 0 0 1 12 12v42a12 12 0 0 1-12 12h-56l-24 18V97H79a12 12 0 0 1-12-12V43a12 12 0 0 1 12-12" fill="${edge}" stroke="${dark}" stroke-width="2.5"/><text x="91" y="78" fill="white" font-size="43" font-weight="bold">Aa</text></g><g transform="rotate(9 194 58)"><path d="M161 18h60a13 13 0 0 1 13 13v42a13 13 0 0 1-13 13h-4v15l-23-15h-33a13 13 0 0 1-13-13V31a13 13 0 0 1 13-13" fill="white" stroke="${dark}" stroke-width="2.5"/><g fill="${dark}"><circle cx="173" cy="52" r="5"/><circle cx="191" cy="52" r="5"/><circle cx="209" cy="52" r="5"/></g></g>`,
 bids:`<g stroke="${dark}" stroke-width="2.5" stroke-linejoin="round"><rect x="91" y="23" width="85" height="95" rx="7" fill="${shade}" transform="rotate(-13 133 70)"/><g transform="rotate(8 161 74)"><rect x="115" y="17" width="85" height="104" rx="7" fill="white"/><path d="M130 35h36m-36 14h55M130 63h55m-55 14h27" stroke-linecap="round"/><path d="M132 108V96m13 12V86m13 22V91" stroke-width="7" stroke="${edge}"/><circle cx="200" cy="91" r="24" fill="${edge}"/><path d="M188 91l8 8 15-17" stroke="white" stroke-width="5"/></g></g>`,
 sql:`<g stroke="${dark}" stroke-width="2.5">${[84,57,30].map(y=>`<path d="M98 ${y}v24a52 16 0 0 0 104 0v-24" fill="${edge}"/><ellipse cx="150" cy="${y}" rx="52" ry="16" fill="${shade}"/><circle cx="118" cy="${y+24}" r="3" stroke="none" fill="white"/>`).join('')}<ellipse cx="150" cy="30" rx="52" ry="16" fill="white"/><rect x="171" y="67" width="73" height="41" fill="#fff" rx="10"/></g><text x="207" y="94" font-size="21" font-weight="bold" text-anchor="middle" fill="${dark}">SQL</text>`
 };
 return `<div class="illustration" style="background:${light}"><svg viewBox="0 0 300 140" aria-hidden="true" direction="ltr" font-family="Arial"><circle cx="150" cy="71" r="104" fill="none" stroke="${shade}" stroke-dasharray="1.5 6" stroke-width="2"/><circle cx="150" cy="73" r="84" fill="white" opacity=".32"/><ellipse cx="150" cy="124" rx="75" ry="6" fill="${shade}" opacity=".45"/><path fill="${edge}" d="M51 37l4 9 9 4-9 4-4 9-4-9-9-4 9-4zm191 56l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/><circle cx="250" cy="33" r="4" fill="${dark}"/>${paths[id]}</svg></div>`;
}

export {dial,artwork};
