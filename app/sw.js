// Ưu tiên bản mới trên mạng, mất mạng thì dùng bản đã lưu.
const C='nha-dep-1',F=['./','index.html','data.js','core.js','scene.js','ui.js','vendor/three.min.js','vendor/OrbitControls.js','vendor/GLTFExporter.js','manifest.webmanifest','icon-192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('nha-dep-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const q=r.clone();caches.open(C).then(c=>c.put(e.request,q));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
