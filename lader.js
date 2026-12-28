/* Vor dem Spiel: nach Neuerungen sehen, fehlende Dateien einmal laden, prüfen und auf dem Gerät behalten. Danach läuft alles vom Gerät. */
const $=i=>document.getElementById(i),C='putbus3d-2',D='./__d/',warte=ms=>new Promise(r=>setTimeout(r,ms)),text=t=>$('lt').textContent=t,les=k=>{try{return JSON.parse(localStorage['pb_'+k])}catch{return null}};
const eigen=location.protocol==='https:'&&!/claude|anthropic/.test(location.hostname)||location.search.includes('lader');
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const frag=(t,ms)=>new Promise(r=>{const w=navigator.serviceWorker.controller;if(!w)return r(0);const k=new MessageChannel;k.port1.onmessage=e=>r(e.data);w.postMessage(t,[k.port2]);setTimeout(()=>r(0),ms)});
async function helfer(){await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});for(const t=Date.now();Date.now()-t<9000;await warte(150))if(await frag('da',700)===2)return true;return false}
/* gepackte Fassung holen und auspacken; ohne Entpacker im Browser das Original */
const packt='DecompressionStream'in window;
async function datei(neu,p,h,zusatz){const z=packt&&neu.z?.[p]&&!zusatz,r=await fetch(`./${p}${z?'.jz.txt':''}?frisch=${h.slice(0,8)}${zusatz}`,{cache:'no-store'});if(!r.ok)return null;let b=await r.arrayBuffer();const u=new Uint8Array(b,0,Math.min(2,b.byteLength));if(z&&u[0]===31&&u[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return await sha(b)===h?[b,z?'application/json':r.headers.get('Content-Type')||'']:null}
/* sofort nötig: Programm und der gewählte Ort. Alles andere folgt während des Spiels */
const ORT_=(()=>{try{const o=localStorage.pb_ort||'';return /^[a-z]+$/.test(o)&&o!=='putbus'?o:''}catch{return''}})();
const hier=ORT_?`o/${ORT_}/`:'',sofort=p=>/(^|\/)tiles\/|^roland\//.test(p)?false:p.startsWith('o/')?!!hier&&p.startsWith(hier):!(hier&&/^(stadt|raster|feinhoehe)\.json$/.test(p)),
/* Reihenfolge danach: Bodenkacheln des Ortes, Rest von Putbus, andere Orte */
rang=p=>p.startsWith(hier+'tiles/')?0:p.startsWith('o/')?2:1;
async function sammeln(neu,alt,c,still){
 const da=new Set((await c.keys()).map(r=>r.url.split('/').pop())),/* jede Datei nur einmal */
 l=Object.entries(neu.d).filter(([p,[h]])=>sofort(p)!==!!still&&!da.has(h)&&da.add(h)).sort((a,b)=>rang(a[0])-rang(b[0])),gr=(p,n)=>packt&&neu.z?.[p]||n,ges=l.reduce((s,[p,q])=>s+gr(p,q[1]),0),mb=n=>(n/1048576).toLocaleString('de-DE',{maximumFractionDigits:n<1e7?1:0});let ist=0,falsch=0;if(!l.length)return 0;
 const zeig=()=>{if(still)return still(ist,ges);text(`${ges<1.5e7&&alt?'Neuerungen werden geladen':'Das Spiel wird einmalig geladen'}: ${mb(ist)} von ${mb(ges)} MB`);$('lb').style.width=ist/ges*100+'%'};zeig();
 const einer=async()=>{for(let q;q=l.shift();){const[p,[h,n]]=q;let ok=false;for(let v=0;v<3&&!ok;v++){try{const q=await datei(neu,p,h,v||'');if(q){await c.put(D+h,new Response(q[0],{headers:{'Content-Type':q[1]}}));ok=true}}catch(e){if(e?.name==='QuotaExceededError'){if(!still)throw e;/* Speicher voll: die übrigen Orte kommen beim Besuch */l.length=0;return}}if(!ok)await warte(400*(v+1))}if(!ok&&!p.endsWith('.html'))falsch++;ist+=gr(p,n);zeig()}};
 await Promise.all(Array.from({length:still?matchMedia('(pointer:coarse)').matches?2:4:8},einer));return falsch}
/* übrige Orte während des Spiels nachladen, mit kleiner Anzeige am Rand */
async function nachladen(){const c=await caches.open(C),l=await c.match('./__liste');if(!l)return;const neu=await l.json(),e=document.createElement('div');e.style.cssText='position:fixed;right:8px;bottom:4px;z-index:5;font:11px system-ui;color:#fff;opacity:.55;pointer-events:none;text-shadow:0 1px 2px #000';document.body.append(e);
 await sammeln(neu,null,c,(i,g)=>{e.textContent=`Insel wird nachgeladen: ${Math.floor(i/g*100)} %`});e.remove()}
async function vorbereiten(){
 navigator.storage?.persist?.().catch(()=>{});
 text('Suche nach Neuerungen …');const hilf=helfer().catch(()=>false);let fertig=false;const nach=fetch('./update.php?auto=1',{cache:'no-store'}).then(r=>r.json()).catch(()=>null).finally(()=>fertig=true);
 setTimeout(()=>fertig||text('Eine neue Fassung wird eingespielt …'),2500);await Promise.race([nach,warte(8000)]);fertig=true;
 if(!await hilf)return;const c=await caches.open(C),ar=await c.match('./__liste'),alt=ar?await ar.json():null;
 for(let v=0;v<3;v++){let neu;try{neu=await(await fetch('./dateien.json?frisch='+Date.now(),{cache:'no-store'})).json()}catch{return}if(!neu?.d)return;
  const f=await sammeln(neu,alt,c);if(f){if(v<2){await warte(1500);continue}if(alt)return}
  if(!alt||alt.version!==neu.version||JSON.stringify(alt.d)!==JSON.stringify(neu.d)){await c.put('./__liste',new Response(JSON.stringify(neu),{headers:{'Content-Type':'application/json'}}));await frag('liste',3000);const soll=new Set(Object.values(neu.d).map(q=>q[0]));for(const r of await c.keys())if(r.url.includes('/__d/')&&!soll.has(r.url.split('/').pop()))await c.delete(r);
   if(alt&&['index.html','lader.js'].some(p=>alt.d[p]?.[0]!==neu.d[p]?.[0])&&sessionStorage.pb_neu!==neu.version){sessionStorage.pb_neu=neu.version;location.reload();await new Promise(()=>{})}}
  navigator.storage?.persist?.().catch(()=>{});return}}
if(!window.ZU_ALT){if(eigen&&'serviceWorker'in navigator&&'caches'in window&&window.isSecureContext)try{await vorbereiten()}catch(e){console.warn(e)}
$('lb').style.width='0';text('Putbus wird aufgebaut …');import('./main.js').then(()=>{if(eigen&&navigator.serviceWorker?.controller)setTimeout(()=>nachladen().catch(e=>console.warn(e)),4000)}).catch(e=>{console.error(e);text('Das Spiel konnte nicht geladen werden. Bitte die Verbindung prüfen und neu laden.')})}
