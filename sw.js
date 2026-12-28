// يعمل دون إنترنت: الشبكة أولًا ليصل التحديث، ثم النسخة المحفوظة عند الانقطاع
const C='jawla-11';
const F=['./','app.js','data.js','manifest.webmanifest','icons/192.png','lib/d3-array.min.js','lib/d3-geo.min.js','lib/topojson-client.min.js','lib/land.json',...['arabic','latin'].flatMap(s=>[400,600,700].map(w=>`fonts/markazi-text-${s}-${w}-normal.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jawla-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))))});
