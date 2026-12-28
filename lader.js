/* Vor dem Spiel: nach Neuerungen sehen, fehlende Dateien einmal laden, prüfen und auf dem Gerät behalten. Danach läuft alles vom Gerät. */
const $=i=>document.getElementById(i),C='putbus3d-2',D='./__d/',warte=ms=>new Promise(r=>setTimeout(r,ms)),text=t=>$('lt').textContent=t,les=k=>{try{return JSON.parse(localStorage['pb_'+k])}catch{return null}};
const eigen=location.protocol==='https:'&&!/claude|anthropic/.test(location.hostname)||location.search.includes('lader');
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const frag=(t,ms)=>new Promise(r=>{const w=navigator.serviceWorker.controller;if(!w)return r(0);const k=new MessageChannel;k.port1.onmessage=e=>r(e.data);w.postMessage(t,[k.port2]);setTimeout(()=>r(0),ms)});
async function helfer(){await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});for(const t=Date.now();Date.now()-t<9000;await warte(150))if(await frag('da',700)===2)return true;return false}
async function sammeln(neu,alt,c){
 const da=new Set((await c.keys()).map(r=>r.url.split('/').pop())),/* die ganze Insel: zuerst Putbus, dann alle Orte, jede Datei nur einmal */
 l=Object.entries(neu.d).filter(([p,[h]])=>!da.has(h)&&da.add(h)).sort((a,b)=>a[0].startsWith('o/')-b[0].startsWith('o/')),ges=l.reduce((s,[,q])=>s+q[1],0),mb=n=>(n/1048576).toLocaleString('de-DE',{maximumFractionDigits:n<1e7?1:0});let ist=0,falsch=0;if(!l.length)return 0;
 const zeig=()=>{text(`${ges<1.5e7&&alt?'Neuerungen werden geladen':'Das Spiel wird einmalig komplett geladen'}: ${mb(ist)} von ${mb(ges)} MB`);$('lb').style.width=ist/ges*100+'%'};zeig();
 const einer=async()=>{for(let q;q=l.shift();){const[p,[h,n]]=q;let ok=false;for(let v=0;v<3&&!ok;v++){try{const r=await fetch(`./${p}?frisch=${h.slice(0,8)}${v||''}`,{cache:'no-store'});if(r.ok){const b=await r.arrayBuffer();if(await sha(b)===h){await c.put(D+h,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||''}}));ok=true}}}catch(e){if(e?.name==='QuotaExceededError'){if(!p.startsWith('o/'))throw e;/* Speicher voll: die übrigen Orte kommen beim Besuch */l.length=0;return}}if(!ok)await warte(400*(v+1))}if(!ok&&!p.endsWith('.html'))falsch++;ist+=n;zeig()}};
 await Promise.all(Array.from({length:6},einer));return falsch}
async function vorbereiten(){
 navigator.storage?.persist?.().catch(()=>{});
 text('Suche nach Neuerungen …');const hilf=helfer().catch(()=>false);let fertig=false;const nach=fetch('./update.php?auto=1',{cache:'no-store'}).then(r=>r.json()).catch(()=>null).finally(()=>fertig=true);
 setTimeout(()=>fertig||text('Eine neue Fassung wird eingespielt …'),2500);await Promise.race([nach,warte(25000)]);fertig=true;
 if(!await hilf)return;const c=await caches.open(C),ar=await c.match('./__liste'),alt=ar?await ar.json():null;
 for(let v=0;v<3;v++){let neu;try{neu=await(await fetch('./dateien.json?frisch='+Date.now(),{cache:'no-store'})).json()}catch{return}if(!neu?.d)return;
  const f=await sammeln(neu,alt,c);if(f){if(v<2){await warte(1500);continue}if(alt)return}
  if(!alt||alt.version!==neu.version||JSON.stringify(alt.d)!==JSON.stringify(neu.d)){await c.put('./__liste',new Response(JSON.stringify(neu),{headers:{'Content-Type':'application/json'}}));await frag('liste',3000);const soll=new Set(Object.values(neu.d).map(q=>q[0]));for(const r of await c.keys())if(r.url.includes('/__d/')&&!soll.has(r.url.split('/').pop()))await c.delete(r);
   if(alt&&['index.html','lader.js'].some(p=>alt.d[p]?.[0]!==neu.d[p]?.[0])&&sessionStorage.pb_neu!==neu.version){sessionStorage.pb_neu=neu.version;location.reload();await new Promise(()=>{})}}
  navigator.storage?.persist?.().catch(()=>{});return}}
if(!window.ZU_ALT){if(eigen&&'serviceWorker'in navigator&&'caches'in window&&window.isSecureContext)try{await vorbereiten()}catch(e){console.warn(e)}
$('lb').style.width='0';text('Putbus wird aufgebaut …');import('./main.js').catch(e=>{console.error(e);text('Das Spiel konnte nicht geladen werden. Bitte die Verbindung prüfen und neu laden.')})}
