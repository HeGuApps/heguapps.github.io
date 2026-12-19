/* HeGu Estruturas NBR para iPhone: guarda os arquivos do app no aparelho para abrir rápido e sem internet. */
const VERSAO='hegu-estruturas-iphone-10.8'; // troque a cada atualização dos arquivos
const ANTIGOS=[]; // caches de versões antigas deste mesmo app (os de outros apps HeGu ficam)
const ARQS=["./", "apple-touch-icon.png", "hegu-ios.js", "icone-192.png", "icone-512.png", "index.html", "manifest.webmanifest", "js/aco.js", "js/calc.js", "js/data.js", "js/draw.js", "js/fem.js", "js/lajes.js", "js/mais.js", "js/qrcode.js", "js/sapata.js", "js/trelica.js", "js/ui.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO&&(k.indexOf(VERSAO.split('-iphone-')[0]+'-iphone-')===0||ANTIGOS.indexOf(k)>=0)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const rede=/\/$|index\.html$/.test(u.pathname)||r.mode==='navigate';
 if(rede){e.respondWith(fetch(r).then(resp=>{if(resp.ok){const cp=resp.clone();caches.open(VERSAO).then(c=>c.put(r.mode==='navigate'?'./':r,cp))}return resp}).catch(()=>caches.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}).then(x=>x||caches.match('index.html'))));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(resp=>{if(resp.ok){const cp=resp.clone();caches.open(VERSAO).then(c=>c.put(r,cp))}return resp})))});
