// Decorative vectors, kept separate from the schematic diagrams in the exercises.
const paths={
 bolt:'M14.6 2 4 14h7l-1.5 8L20 9h-7Z',
 gear:'M10 2h4l.7 2.6 2.2 1.3 2.6-.8 2 3.5-1.9 2v2.8l1.9 2-2 3.5-2.6-.8-2.2 1.3L14 22h-4l-.7-2.6-2.2-1.3-2.6.8-2-3.5 1.9-2v-2.8l-1.9-2 2-3.5 2.6.8 2.2-1.3ZM15.7 12a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0',
 gauge:'M5 17a9 9 0 1 1 14 0Zm7-5 4-4M5 10h1m12 0h1M12 4v1m-3 12v4h6v-4',
 relay:'M4 3h16v18H4zM7 6h10v5H7zm0 9h2m3 0h.2m3 0h1.6M7 18h2m3 0h.2m3 0h1.6',
 pms:'M2 4h20v13H2zM9 17v3h6v-3M7 20h10M5 11h3l2-4 3 7 2-4h4',
 tester:'M5 3h11v18H5zM8 6h5v3H8zM13 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M10.5 14l1.8-1.8M8 19h.5m4 0h.5M16 18h2q2 0 2-3V9m0-2V3m-1 4h2v3h-2z',
 tower:'M4 22 12 2l8 20M7 22l9-8-7-5m8 13L8 14l7-5M5 8h14M3 13h18M5 8v2m14-2v2M3 13v2m18-2v2',
 valve:'M2 10l20 10V10L2 20Zm10 5V7M6 7a6 5 0 1 1 12 0Z',
 pump:'M2 10h3a7 7 0 0 1 7-6h9v4h-4a7 7 0 1 1-12 6H2zM5 21h14M9 18l-1 3m7-3 1 3M14 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 cable:'M6 3v4m4-4v4M4 7h8v4l-3 2H7l-3-2zM8 13v3a5 5 0 0 0 10 0v-4m-3 0h6V7l-3-4-3 4z',
 rotor:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 10q0-6 5-6M14 12q6 0 6 5M12 14q0 6-5 6M10 12q-6 0-6-5'
};
export const symbol=(name,size=26)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const top='var(--roof)',side='var(--side)',face='var(--face)',dark='var(--dark)',wire='var(--wire)',accent='var(--signal)';
const path=(d,fill='none',stroke='currentColor',width=1.1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
function block(x,y,w,h,d){
 return `<g transform="translate(${x} ${y})">`+path(`M0 0l${w} ${w*.38}v${h}l-${w} -${w*.38}Z`,face)+path(`M${w} ${w*.38}l${d} -${d*.5}v${h}l-${d} ${d*.5}Z`,side)+path(`M0 0l${d} -${d*.5}l${w} ${w*.38}l-${d} ${d*.5}Z`,top)+'</g>';
}
function site(){
 const crane=path('M95 98V31H84V96M84 86l11-10-11-11 11-11-11-11 11-12M84 86l11 10M84 31l5-20 6 20M13 31l76-20 61 20', 'none',wire,1.65)
 +path('M10 31h145v7H10Z',side,wire)
 +repeat(12,i=>path(`M${10+i*12} 31l6 7 6-7`,'none',wire,1.05))
 +path('M13 38h22v8H13Z',face)+path('M78 38h22v12H78Z',top)+path('M80 40h9v6h-9Z',dark)
 +path('M131 38v21h4V38m-2 21v6','none',wire)
 +path('M130 57h7l-2 5h-3Z',accent)+path('M122 75l11-10 10 10','none',wire)
 +block(120,75,24,7,7);
 const steel=block(23,107,62,6,41)+repeat(3,i=>block(24,94-i*16,59,3,36))
 +repeat(4,i=>{let x=24+19.6*i,y=94+i*7.45;return path(`M${x} ${y+12}v-58m36 24v-42`,'none',wire,2.5)})
 +path('M24 47l58.8 22.35 36-18-58.8-22.35Z M24 47v15m59 7v15m36-33v18','none',wire,1.55)
 +path('M26 80l17 18M44 87l-17 4M65 95l17 18M82 102l-17 4','none',top,1.7);
 return crane+steel+block(107,113,26,12,26)+block(125,106,22,8,13)
  +repeat(4,i=>path(`M${113+i*4} ${116+i*1.6}v6`,'none',dark,1.5))+path('M13 112l66 25 70-32','none',wire);
}
function test(){
 const cabinet=(x,y)=>block(x,y,31,68,20)+`<g transform="translate(${x} ${y}) skewY(20.8)">`+
 path('M3 4h25v60H3Z',face)+path('M6 10h19v16H6Z',dark)+path('M9 13h13v6H9Z',accent)+
 path('M7 31h17m-17 4h17m-17 4h17M6 53h19v6H6Z','none',wire)+
 repeat(3,i=>`<circle cx="${8+i*7}" cy="46" r="1.8" fill="${i===2?accent:dark}"/>`)+'</g>';
 const meter=block(23,70,52,39,30)+`<g transform="translate(23 70) skewY(20.8)">`+
 path('M4 4H48V34H4Z',top)+path('M8 8h24v15H8Z',dark)+path('M10 16h5l2-6 4 11 3-6h6','none','#53e5cf',1.6)
 +'<circle cx="40" cy="16" r="5" fill="var(--side)" stroke="currentColor"/>'+path('M40 16l3-3','none',top,1.5)
 +repeat(5,i=>`<circle cx="${11+i*7}" cy="29" r="2" fill="${i%2?dark:accent}"/>`)+'</g>';
 return cabinet(98,40)+cabinet(64,27)+path('M105 116c-7 30 49 15 24-18M94 75c22-26 41 64 12 51','none',wire,2)
 +meter+path('M34 103C27 133 71 149 89 131S135 120 119 94','none',accent,2.7)
 +path('M41 106C46 127 64 132 94 132S154 122 112 90','none',wire,2.1)
 +path('M18 55h8l4-13 7 20 4-12 6 5h9','none',wire,1.8);
}
function works(){
 function stack(x,y,h){
  return `<g transform="translate(${x} ${y})">`+path(`M-8 0l3 -${h}h10L8 0Z`,face)+path(`M0 0v-${h}h5L8 0Z`,side)
  +repeat(2,i=>path(`M-5.8 -${h-6-i*11}h11.6`,'none',accent,4))+
  `<ellipse cx="0" cy="-${h}" rx="5" ry="2" fill="${dark}" stroke="currentColor"/></g>`;
 }
 const hall=block(47,77,57,32,40)+`<g transform="translate(47 77) skewY(20.8)">`+
 repeat(6,i=>path(`M${4+8.4*i} 6h5v8h-5Z`,dark))+path('M4 20h23v12H4Z',side)+path('M34 21h18m-18 4h18','none',wire,1.3)+'</g>';
 const pipes=path('M75 115V96q0-7 7-4l41 15q9 3 9-6v-9m-48 27v-13q0-5 6-3l30 11q20 8 20-12V94','none','currentColor',5)
 +path('M75 115V96q0-7 7-4l41 15q9 3 9-6v-9m-48 27v-13q0-5 6-3l30 11q20 8 20-12V94','none',top,3);
 return stack(78,81,56)+stack(100,85,70)+block(99,66,36,28,20)+block(120,57,17,18,11)+hall+block(25,85,27,20,15)+pipes+
 path('M13 98 30 30l17 64M15 88l24-25-16-14M44 87 20 64l14-16M17 47h26M10 63h40M17 47v6m26-6v6M10 63v6m40-6v6','none',wire,1.6)
 +path('M1 56q4 7 9 10m40 0q19 12 38 1M1 45q8 7 16 5m26 0q19 9 39 0','none',wire,.8);
}
export function scene(id){
 const image=({construction:site,commissioning:test,operation:works})[id];
 return `<svg class="phase-art" aria-hidden="true" viewBox="0 0 170 150" stroke-linejoin="round" stroke-linecap="round">
  <ellipse fill="var(--shade)" cx="86" cy="115" rx="76" ry="21"/>
  <g opacity=".32" stroke="var(--wire)" stroke-width=".75">${repeat(9,i=>`<path fill="none" d="M${i*17-35} 94l125 48M${i*17+21} 93l-90 45"/>`)}</g>
  ${image()}</svg>`;
}
