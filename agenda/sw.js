/* HeGu Agenda para iPhone: guarda os arquivos do app para abrir rápido e mesmo sem sinal.
   Os dados da agenda continuam vindo do servidor (Supabase), que não passa por aqui. */
const VERSAO='hegu-agenda-iphone-1.2.2'; // troque este nome a cada atualização dos arquivos
const ARQS=['./','index.html','app.js','supabase.js','qrcode.js','ponte-iphone.js','ativacao.js','config.json','manifest.webmanifest',
 'icone.png','apple-touch-icon.png','icone-192.png','icone-512.png','nunito-500.woff2','nunito-700.woff2','nunito-800.woff2','nunito-900.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQS.map(a=>new Request(a,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const rede=/\/$|index\.html$|config\.json$/.test(u.pathname)||r.mode==='navigate';
 if(rede){e.respondWith(fetch(r).then(resp=>{if(resp.ok){const cp=resp.clone();caches.open(VERSAO).then(c=>c.put(r.mode==='navigate'?'./':r,cp))}return resp}).catch(()=>caches.match(r.mode==='navigate'?'./':r,{ignoreSearch:r.mode==='navigate'}).then(x=>x||caches.match('index.html'))));return}
 e.respondWith(caches.match(r).then(x=>x||fetch(r).then(resp=>{if(resp.ok){const cp=resp.clone();caches.open(VERSAO).then(c=>c.put(r,cp))}return resp})))});
