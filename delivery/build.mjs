import {readFileSync,writeFileSync} from 'node:fs';
import {posix} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=new URL('../public/',import.meta.url);
const src=(path,mode='utf8')=>readFileSync(new URL(path,root),mode);
const format={css:'text/css',html:'text/html',mjs:'text/javascript',png:'image/png',svg:'image/svg+xml',webp:'image/webp',woff:'font/woff',webmanifest:'application/manifest+json'};
const mime=name=>format[name.split('.').pop()];
const data=name=>'data:'+mime(name)+';base64,'+src(name,'base64');

// Package the application's small set of single-line named ESM imports for browsers
// that do not allow local module loading from file://. Fail on unfamiliar constructs.
export function bundle(entry='app.mjs'){
 const order=[],done=new Set(),visiting=new Set();
 function add(name){
  if(done.has(name))return;
  if(visiting.has(name)||!name.endsWith('.mjs')||name.startsWith('/')||name.includes('..'))throw Error('Unexpected module '+name);
  visiting.add(name);
  const exports=[];
  const source=name==='admin-preview.mjs'?
   readFileSync(new URL('./admin-preview.mjs',import.meta.url),'utf8').replaceAll("from '../public/","from './"):src(name);
  let code=source.replace(/^import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];[ \t]*$/gm,(_,names,rel)=>{
   const module=posix.normalize(posix.join(posix.dirname(name),rel));
   add(module);
   return 'const {'+names+'}=modules['+JSON.stringify(module)+'];';
  }).replace(/^export \{([^}]+)\};/gm,(_,ids)=>{exports.push(...ids.split(','));return ''})
    .replace(/^export (const|function)\s+(\w+)/gm,(_,kind,id)=>{exports.push(id);return kind+' '+id});
  if(name==='project-course.mjs'&&code.includes('const tracks=[],topics=[];'))exports.push('topics');
  if(/^\s*(?:import |export )/m.test(code))throw Error('Unresolved module '+name);
  if(name===entry)order.push(code);
  else order.push('modules['+JSON.stringify(name)+']=(()=>{\n'+code+'\nreturn {'+exports.join(',')+'};\n})();');
  visiting.delete(name);done.add(name);
 }
 add(entry);
 return 'const modules=Object.create(null);\n'+order.join('\n');
}
export function offlinePage(){
 const html=src('index.html');
 let style=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m=>src(m[1])).join('\n');
 style=style.replace(/url\(['"]?((?:Regular|Bold)\.woff|plant\.webp)['"]?\)/g,(_,name)=>'url("'+data(name)+'")');
 const js=bundle().replaceAll('src="mark.svg"','src="'+data('mark.svg')+'"').replace(/<\/script/gi,'<\\/script');
 return html.replace('<html lang="ar"', '<html data-mode="offline" lang="ar"')
  .replace('<meta charset="UTF-8">',`<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'">`)
  .replaceAll('src="mark.svg"','src="'+data('mark.svg')+'"')
  .replace(/<link [^>]*>\s*/g,'')
  .replace('<script src="app.mjs" type="module"></script>',()=>'<style>'+style+'</style>')
  .replace('</body>',()=>'<script type="module">\n'+js+'\n</script></body>');
}
export function edgeModule(qrFile){
 const files={};
 let sw=src('service.mjs');
 const list=[...sw.matchAll(/'(\/[^']+?)'/g)].map(m=>m[1]);
 for(const path of list){
  const name=path.slice(1);
  if(!/^(?:fieldwise\/)?[\w-]+\.[A-Za-z0-9]+$/.test(name)||!mime(name))throw Error('Bad shell entry '+name);
  if(name.endsWith('.mjs')&&!['app.mjs','install.mjs'].includes(name))continue;
  const binary=/\.(woff|webp|png)$/.test(name);
  const content=name==='app.mjs'?bundle():src(name,binary?'base64':'utf8');
  files[path]=[mime(name)+(binary?'':'; charset=utf-8'),content,binary];
 }
 // A QR printed for a different deployment must never send someone to the wrong host.
 if(qrFile){
  const svg=readFileSync(qrFile,'utf8');
  const origin=svg.match(/data-origin="(https:\/\/[a-z0-9.-]+)"/)?.[1];
  if(!origin)throw Error('Missing QR deployment origin');
  files['/install-qr.svg'][1]=svg;
  files['/install.html'][1]=files['/install.html'][1].replace(/data-qr-origin="[^"]*"/,'data-qr-origin="'+origin+'"');
 }
 const targets=['/',...Object.keys(files)];
 sw=sw.replace(/^const assets=.*;$/m,()=> 'const assets='+JSON.stringify(targets)+';')
      .replace("credentials:'omit'","credentials:'same-origin',redirect:'error'")
      .replace("eb-shell-","eb-shell-edge-");
 // The owner-only copy has a separate fictional walkthrough. It is never
 // part of the public Node app, course bundle, service worker or offline pack.
 files['/admin-preview.html']=['text/html; charset=utf-8',readFileSync(new URL('./admin-preview.html',import.meta.url),'utf8'),false];
 files['/admin-preview.mjs']=['text/javascript; charset=utf-8',bundle('admin-preview.mjs'),false];
 for(const file of ['owner.html','owner.mjs']){
  files['/'+file]=[mime(file)+'; charset=utf-8',readFileSync(new URL('./'+file,import.meta.url),'utf8'),false];
 }
 files['/service.mjs']=['text/javascript; charset=utf-8',sw,false];
 const entry=readFileSync(new URL('./entry.mjs',import.meta.url),'utf8').replace('export function makeEntry','function makeEntry');
 return entry+'\nexport default makeEntry('+JSON.stringify(files)+');\n';
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [mode,destination]=process.argv.slice(2);
 if(!['offline','edge'].includes(mode)||!destination)throw Error('Specify offline or edge and a destination file.');
 writeFileSync(destination,mode==='offline'?offlinePage():edgeModule(process.argv[4]));
}
