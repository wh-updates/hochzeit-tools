/* Speichert das Spiel auf dem Gerät und verwirft den Speicher, sobald eine neue Fassung da ist */
const C='putbus3d';
async function pruefe(){const d=await(await fetch('./version.json',{cache:'no-store'})).json(),c=await caches.open(C),a=await c.match('./__fassung'),alt=a?await a.text():null;if(alt!==d.version){await caches.delete(C);await(await caches.open(C)).put('./__fassung',new Response(d.version))}}
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||/\.php$|\/daten\//.test(u.pathname))return;
if(u.pathname.endsWith('version.json'))return;
e.respondWith((async()=>{if(r.mode==='navigate'){try{await pruefe();const a=await fetch(r.url,{cache:'no-cache',credentials:'same-origin'});if(a.ok&&!a.redirected)(await caches.open(C)).put('./__start',a.clone());return a}catch{return await caches.match('./__start')||Response.error()}}
const c=await caches.open(C),k=await c.match(r.url);if(k)return k;const a=await fetch(r.url,{cache:'no-cache'});if(a.status===200)c.put(r.url,a.clone());return a})())});
