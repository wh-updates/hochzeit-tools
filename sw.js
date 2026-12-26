/* Liefert das Spiel vom Gerät: lader.js legt geprüfte Dateien nach Prüfsumme ab, hier wird nur nachgeschlagen */
const C='putbus3d-2',W=new URL('./',location).pathname,D='./__d/';let liste=null;
const hol=async()=>{if(!liste){const r=await(await caches.open(C)).match('./__liste');liste=r?await r.json():{d:{}}}return liste};
const gespeichert=async p=>{const h=(await hol()).d[p]?.[0];return h?(await caches.open(C)).match(D+h):undefined};
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
/* Startseite und Lader: erst Netz, nach 3 Sekunden oder ohne Netz vom Gerät */
const frisch=(r,p)=>new Promise(async ok=>{const u=setTimeout(async()=>{const k=await gespeichert(p);if(k)ok(k)},3000);try{const a=await fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache',credentials:'same-origin'});clearTimeout(u);ok(a.ok?a:await gespeichert(p)||a)}catch{clearTimeout(u);ok(await gespeichert(p)||Response.error())}});
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('putbus3d')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='liste')liste=null;e.waitUntil(hol().then(()=>e.ports[0]?.postMessage(2)))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(W)||u.search.includes('frisch='))return;const p=decodeURIComponent(u.pathname.slice(W.length))||'index.html';if(/\.php$|^daten\/|^(dateien|neueste)\.json$/.test(p))return;
if(p==='index.html'||p==='lader.js')return e.respondWith(frisch(r,p));
e.respondWith((async()=>{const k=await gespeichert(p);if(k)return k;const a=await fetch(r.url,{cache:'no-cache'}),h=(await hol()).d[p]?.[0];if(h&&a.status===200)e.waitUntil(a.clone().arrayBuffer().then(async b=>{if(await sha(b)===h)await(await caches.open(C)).put(D+h,new Response(b,{headers:{'Content-Type':a.headers.get('Content-Type')||''}}))}).catch(()=>{}));return a})())});
