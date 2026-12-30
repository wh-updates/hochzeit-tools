/* Fehler finden und melden: läuft still mit (automatisch), Formular für Spieler, Testansicht mit ?debug=1 */
import * as T from 'three';
const lade=(k,d)=>{try{const v=localStorage.getItem('pb_'+k);return v===null?d:JSON.parse(v)}catch{return d}},merke=(k,v)=>{try{localStorage.setItem('pb_'+k,JSON.stringify(v))}catch{}};
const ARTEN={programm:'Programmfehler',laden:'Ladefehler',ruckeln:'Starkes Ruckeln',absturz:'Absturz',haengt:'Figur hängt fest',boden:'Unter dem Boden',wand:'In einer Wand',schwebt:'Objekt schwebt',versunken:'Objekt versunken',ueberschneidung:'Objekte ineinander',stau:'Stau',dreht:'Dreht auf der Stelle'};

export function baueDebug(A){
const q=new URLSearchParams(location.search);if(q.has('debug'))merke('debug',q.get('debug')!=='0'?1:0);const PRUEF=!!lade('debug',0);
const API=lade('api',null)||(A.eigen?'./update.php':'https://sebastiankrueger.photography/putbus3d/update.php');
const SENDEN=!navigator.webdriver||lade('api',null)!==null;
let geraet=lade('geraet',null);if(!/^[a-f0-9]{16}$/.test(geraet)){geraet=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');merke('geraet',geraet)}
const ort=A.ort||'putbus';
const funde=[],gesehen=new Set(),warte=[],marken=[];let offen=false,nSitz=0;

/* ---------- Bildschirmfoto und 10-Sekunden-Video ---------- */
function foto(br=1280){A.zeichne();const l=A.leinwand,f=Math.min(1,br/l.width),c=document.createElement('canvas');c.width=Math.round(l.width*f);c.height=Math.round(l.height*f);c.getContext('2d').drawImage(l,0,0,c.width,c.height);return c}
const jpg=(c,g=.82)=>new Promise(r=>c.toBlob(r,'image/jpeg',g));
const vc=document.createElement('canvas'),vg=vc.getContext('2d',{alpha:false});let rec=null,teile=[],vorher=null,recSeit=0,vLetzt=0;
const vTyp=self.MediaRecorder&&vc.captureStream?['video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t)):null;
function starteVideo(){if(!vTyp||rec)return;try{const l=A.leinwand;vc.width=A.mini?360:480;vc.height=Math.round(vc.width*l.height/l.width/2)*2;const r=new MediaRecorder(vc.captureStream(12),{mimeType:vTyp,videoBitsPerSecond:A.mini?450000:700000}),st=[];r.ondataavailable=e=>e.data.size&&st.push(e.data);r.start(1000);rec=r;teile=st;recSeit=performance.now()}catch{rec=null}}
function stoppeVideo(){return new Promise(res=>{const r=rec,st=teile,alt=vorher,dauer=performance.now()-recSeit;rec=null;if(!r)return res(alt);r.onstop=()=>res(dauer<5000&&alt?alt:st.length?new Blob(st,{type:vTyp.split(';')[0]}):alt);try{r.stop()}catch{res(alt)}})}
function bild(now){if(!vTyp||offen||!rec&&A.fps()<18)return;if(!rec)starteVideo();if(!rec||now-vLetzt<(A.mini?99:80))return;vLetzt=now;vg.drawImage(A.leinwand,0,0,vc.width,vc.height);
 if(now-recSeit>10000){const r=rec,st=teile;rec=null;r.onstop=()=>{vorher=new Blob(st,{type:vTyp.split(';')[0]})};r.stop();starteVideo()}}

/* ---------- Senden ---------- */
async function sende(m,dateien={}){const f=new FormData();f.append('m',JSON.stringify({geraet,v:A.fass(),ort,...m}));for(const[k,b]of Object.entries(dateien))if(b)f.append(k,b,k+(b.type.includes('video')?b.type.includes('mp4')?'.mp4':'.webm':'.jpg'));
 const r=await fetch(API+'?meldung=neu',{method:'POST',body:f});const j=await r.json().catch(()=>({}));if(!j.id)throw new Error(j.fehler||'Der Server antwortet nicht ('+r.status+').');return j.id}
/* automatische Funde: höchstens 25 je Sitzung, gleiche Stelle nur einmal */
function fund(art,x,y,diag,pos){const k=art+'|'+(art==='programm'||art==='laden'?diag.slice(0,80):Math.round(x/10)+'|'+Math.round(y/10));if(gesehen.has(k)||nSitz>=25)return;gesehen.add(k);nSitz++;
 const p=A.pos(),e={art,x:Math.round(x*10)/10,y:Math.round(y*10)/10,h:p.h,diag:`${diag} · Spieler ${p.x.toFixed(0)}/${p.y.toFixed(0)} · ${A.fps().toFixed(0)} B/s · ${innerWidth}x${innerHeight}`};funde.push(e);if(funde.length>60)funde.shift();if(PRUEF){marke(x,y,pos);liste()}if(SENDEN)warte.push(e)}
setInterval(async()=>{const e=warte.shift();if(!e||!navigator.onLine)return;let b=null;try{if(!document.hidden&&!offen)b=await jpg(foto(640),.6)}catch{}sende(e,{bild:b}).catch(()=>{})},6000);

/* ---------- Programm- und Ladefehler ---------- */
const prog=(art,t)=>{const p=A.pos();fund(art,p.x,p.y,String(t).replace(/https?:\/\/[^/\s]+/g,'').slice(0,160))};
addEventListener('error',e=>{if(e.message)prog('programm',e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno);else{const t=e.target;if(t&&(t.src||t.href))prog('laden',(t.src||t.href).split('/').slice(-2).join('/'))}},true);
addEventListener('unhandledrejection',e=>prog('programm',e.reason?.message||e.reason));
const holen=window.fetch.bind(window);window.fetch=(u,o)=>holen(u,o).then(r=>{const s=String(u?.url||u);if(!r.ok&&!/\.php/.test(s))prog('laden',r.status+' '+s.split('/').slice(-2).join('/'));return r});

/* ---------- Absturz beim letzten Mal ---------- */
const vorbei=lade('lebt',null);const lebe=()=>merke('lebt',{t:Date.now(),ort,x:A.pos().x,y:A.pos().y,h:A.pos().h});
addEventListener('pagehide',()=>merke('lebt',null));document.addEventListener('visibilitychange',()=>document.hidden?merke('lebt',null):lebe());

/* ---------- Beobachter: läuft zweimal je Sekunde ---------- */
let haengt=0,letzt=null,inWand=0,unter=0,lahm=0;const autoMerk=new WeakMap(),mensMerk=new WeakMap(),paare=new Map(),moebel=new Set();
function dreh(merk,o,x,y,h,t){const m=merk.get(o)||{x,y,h,t,dh:0,steh:t};let d=h-m.h;d=Math.atan2(Math.sin(d),Math.cos(d));m.dh+=Math.abs(d);m.h=h;if(Math.hypot(x-m.x,y-m.y)>.4){m.x=x;m.y=y;m.dh=0;m.t=t;m.steh=t}else if(t-m.t>3){if(m.dh>2.5)m.kreisel=true;m.dh=0;m.t=t}merk.set(o,m);return m}
function schau(){const t=performance.now()/1000;if(offen||document.hidden||document.body.classList.contains('titelan'))return;const p=A.pos(),z=A.zustand();if(Math.floor(t)%5===0)lebe();
 if(A.fps()<12)lahm++;else lahm=0;if(lahm>16)fund('ruckeln',p.x,p.y,'länger als 8 s unter 12 Bildern je Sekunde');
 const frei=!z.sitzt&&!z.raum&&!z.over&&!z.foto&&!z.sturz&&!z.wagen&&!z.fahrt;
 /* hängt fest: Eingabe, aber keine Bewegung */
 if((frei||z.wagen)&&z.gas&&letzt&&Math.hypot(p.x-letzt.x,p.y-letzt.y)<.15&&!fahrt)haengt++;else haengt=0;letzt=p;if(haengt>=12)fund('haengt',p.x,p.y,'6 s Gas ohne Bewegung'+(z.wagen?', im Fahrzeug':z.fuss?', zu Fuß':', mit Rad'));
 if(frei&&(A.zelle(p.x,p.y)&7)===6&&!(A.zelle(p.x,p.y)&80))inWand++;else inWand=0;if(inWand>=4)fund('wand',p.x,p.y,'Spielfigur steht in einem Gebäude');
 if(!z.raum&&!z.over&&A.cam.position.y<A.H(A.cam.position.x,-A.cam.position.z)-.3)unter++;else unter=0;if(unter>=4)fund('boden',p.x,p.y,'Kamera unter dem Gelände');
 /* Verkehr */
 const autos=A.VERK.alle().filter(a=>!a.aus&&Math.hypot(a.x-p.x,a.y-p.y)<80);
 for(let i=0;i<autos.length;i++){const a=autos[i],m=dreh(autoMerk,a,a.x,a.y,a.h,t);
  if(m.kreisel){m.kreisel=false;fund('dreht',a.x,a.y,'Fahrzeug dreht sich auf der Stelle',a.g?.position.y)}
  if(t-m.steh>60)fund('stau',a.x,a.y,'Fahrzeug steht seit über 60 s',a.g?.position.y);
  if(a.g){const d=a.g.position.y-A.H(a.x,a.y);if(d>1.2)fund('schwebt',a.x,a.y,`Fahrzeug ${d.toFixed(1)} m über dem Boden`,a.g.position.y);else if(d<-.8)fund('versunken',a.x,a.y,`Fahrzeug ${(-d).toFixed(1)} m im Boden`,a.g.position.y)}
  for(let j=i+1;j<autos.length;j++){const b=autos[j],k=a.i+'|'+b.i;if(Math.hypot(a.x-b.x,a.y-b.y)<1.6){const n=(paare.get(k)||0)+1;paare.set(k,n);if(n>=4)fund('ueberschneidung',a.x,a.y,'zwei Fahrzeuge ineinander',a.g?.position.y)}else paare.delete(k)}}
 for(const l of A.LEB.menschen){if(l.aus||!l.g?.visible)continue;const x=l.g.position.x,y=-l.g.position.z;if(Math.hypot(x-p.x,y-p.y)>50)continue;
  const m=dreh(mensMerk,l,x,y,l.g.rotation.y,t);if(m.kreisel){m.kreisel=false;fund('dreht',x,y,'Figur dreht sich auf der Stelle',l.g.position.y)}
  const d=l.g.position.y-A.H(x,y);if(d>1.2)fund('schwebt',x,y,`Figur ${d.toFixed(1)} m über dem Boden`,l.g.position.y);else if(d<-.8)fund('versunken',x,y,`Figur ${(-d).toFixed(1)} m im Boden`,l.g.position.y);
  const c=A.zelle(x,y);if((c&7)===6&&!(c&80))fund('ueberschneidung',x,y,'Figur steht in einem Gebäude',l.g.position.y);
  if(autos.some(a=>Math.hypot(a.x-x,a.y-y)<.7))fund('ueberschneidung',x,y,'Figur steckt in einem Fahrzeug',l.g.position.y)}
 /* Straßenmöbel in der Nähe: nur Messbares, jedes einmal */
 A.D.FU.forEach((f,i)=>{const[n,x,y]=f;if(moebel.has(i)||Math.abs(x-p.x)>30||Math.abs(y-p.y)>30||!/bench|bin|waste|post|hydrant|bicycle|vending|phone|bollard/.test(n))return;moebel.add(i);
  const c=A.zelle(x,y);if((c&7)===6&&!(c&80))fund('ueberschneidung',x,y,`${n} ragt in ein Gebäude`);
  else{const h=[[.6,0],[-.6,0],[0,.6],[0,-.6]].map(([a,b])=>A.H(x+a,y+b)),d=Math.max(...h)-Math.min(...h);if(d>.9)fund('schwebt',x,y,`${n} an einer Geländekante (${d.toFixed(1)} m), schwebt oder versinkt`)}})}
setInterval(schau,500);

/* ---------- Oberfläche ---------- */
const css=document.createElement('style');css.textContent=`
#mk{position:absolute;pointer-events:auto;right:calc(14px + env(safe-area-inset-right,0px) + clamp(60px,19vmin,86px)*1.6);top:calc(14px + env(safe-area-inset-top,0px));width:34px;height:34px;min-height:0;padding:0;border-radius:50%;z-index:3;font-weight:900;font-size:18px;box-shadow:inset 0 0 0 2px #ffffff55;opacity:.8}
body.titelan #mk{display:none}
#mf{position:fixed;inset:0;z-index:20;background:#070b10f2;overflow:auto;touch-action:pan-y;padding:12px max(12px,env(safe-area-inset-left,0px)) 24px;user-select:text;-webkit-user-select:text}
#mf>div{max-width:760px;margin:auto;display:grid;gap:10px}#mf h2{margin:0;font-size:22px;color:#ffc21a}#mf canvas{width:100%;height:auto;border-radius:8px;touch-action:none;cursor:crosshair}
#mf .z{display:flex;flex-wrap:wrap;gap:6px}#mf .z button{background:#1b252e;border:1px solid #ffffff22}#mf button.an,#mf .z button.an{background:#ffc21a;color:#0b0f13}
#mf textarea,#mf input[type=url]{width:100%;box-sizing:border-box;border-radius:8px;border:1px solid #ffffff33;background:#141c23;color:#fff;font:16px system-ui;padding:10px;user-select:text;-webkit-user-select:text}
#mf label{display:flex;gap:8px;align-items:flex-start}#mf small{opacity:.65}#mf .weg{justify-self:end}
#pa{position:fixed;left:50%;transform:translateX(-50%);top:calc(104px + env(safe-area-inset-top,0px));z-index:6;background:#000c;border-radius:8px;padding:6px 10px;font:12px/1.4 ui-monospace,monospace;text-align:center;max-width:90vw}
#pa button{min-height:30px;padding:4px 10px;font:inherit;margin:2px}#pl{max-height:30vh;overflow:auto;text-align:left}`;document.head.append(css);
const el=(tag,txt,p,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;p?.append(e);return e};
const kn=el('button','!',document.getElementById('hud')||document.body);kn.id='mk';kn.title='Fehler melden (F8)';kn.setAttribute('aria-label','Fehler melden');kn.onclick=()=>melden();
{const h=el('h2','Fehler'),b=el('button','Fehler melden (F8)');b.onclick=()=>{A.menueZu();setTimeout(melden,260)};A.set.append(h,b)}
let fenster=null;
function zu(){fenster?.remove();fenster=null;offen=false}
addEventListener('keydown',e=>{if(e.key==='F8'){e.preventDefault();e.stopPropagation();offen?zu():melden();return}if(offen){e.stopPropagation();if(e.key==='Escape')zu()}},true);
async function melden(vor={}){if(offen)return;offen=true;const p=A.pos();let shot;try{shot=foto(1280)}catch{shot=document.createElement('canvas');shot.width=640;shot.height=360}
 const video=await stoppeVideo();vorher=null;
 fenster=el('div',0,document.body);fenster.id='mf';const d=el('div',0,fenster);
 el('button','✕ Schließen',d,'weg').onclick=zu;el('h2',vor.titel||'Fehler melden',d);
 const reiter=el('div',0,d,'z'),neuR=el('button','Neue Meldung',reiter,'an'),meinR=el('button','Meine Meldungen',reiter),neu=el('div',0,d),mein=el('div',0,d);neu.style.cssText=mein.style.cssText='display:grid;gap:10px';mein.hidden=true;
 neuR.onclick=()=>{neu.hidden=false;neu.style.display='grid';mein.style.display='none';neuR.className='an';meinR.className=''};
 meinR.onclick=async()=>{neu.style.display='none';mein.hidden=false;mein.style.display='grid';meinR.className='an';neuR.className='';mein.textContent='Lade …';const l=lade('meldungen',[]);if(!l.length){mein.textContent='Du hast noch nichts gemeldet.';return}
  let s={};try{s=(await(await fetch(API+'?meldung=status&ids='+l.map(m=>m.id).join(','))).json()).s||{}}catch{}mein.textContent='';for(const m of l)el('div',`${m.d} · ${m.t} · ${s[m.id]||'nicht mehr gespeichert'}`,mein)};
 /* Screenshot mit Markierung */
 el('small','Das ist dein aktueller Blick. Kreise die Stelle mit dem Finger oder der Maus ein.',neu);
 const c=el('canvas',0,neu);c.width=shot.width;c.height=shot.height;const g=c.getContext('2d'),striche=[];
 const male=()=>{g.drawImage(shot,0,0);g.strokeStyle='#ff2d2d';g.lineWidth=c.width/180;g.lineCap=g.lineJoin='round';for(const s of striche){g.beginPath();s.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}};male();
 const punkt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
 let st=null;c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);striche.push(st=[punkt(e)]);male()};c.onpointermove=e=>{if(st){st.push(punkt(e));male()}};c.onpointerup=c.onpointercancel=()=>st=null;
 el('button','Markierung löschen',el('div',0,neu,'z')).onclick=()=>{striche.length=0;male()};
 el('small',`Stelle: ${A.ortName} · ${p.x.toFixed(0)} / ${p.y.toFixed(0)}`,neu);
 let kat='';const kz=el('div',0,neu,'z');for(const k of['Gebäude','Straße','Fahrzeug','Figur','Sonstiges']){const b=el('button',k,kz);b.onclick=()=>{kat=k;for(const o of kz.children)o.className=o===b?'an':''}}
 const tx=el('textarea',0,neu);tx.rows=4;tx.maxLength=1500;tx.placeholder='Was stimmt nicht? Wie sollte es aussehen?';
 let vChk=null;if(video){const l=el('label',0,neu);vChk=el('input',0,l);vChk.type='checkbox';vChk.checked=true;el('span','Video der letzten Sekunden mitschicken',l);const v=el('video',0,neu);v.controls=true;v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(video);v.style.maxWidth='320px'}
 el('small','Eigenes Foto der echten Stelle (freiwillig):',neu);const fi=el('input',0,neu);fi.type='file';fi.accept='image/*';
 const li=el('input',0,neu);li.type='url';li.placeholder='oder Link zu einem öffentlichen Foto (https://…, nicht von Google)';
 const kl=el('label',0,neu),kc=el('input',0,kl);kc.type='checkbox';el('span','Auf Foto bzw. Link sind keine erkennbaren Gesichter oder Kennzeichen, und ich darf das Bild zeigen.',kl);
 el('small','Gespeichert werden Screenshot, Stelle, deine Angaben und eine zufällige Gerätekennung, keine Namen oder IP-Adressen. Alles wird nach 90 Tagen gelöscht. Fotos und Links werden erst geprüft.',neu);
 const info=el('div','',neu),ab=el('button','Absenden',neu,'an');
 ab.onclick=async()=>{const link=li.value.trim(),f=fi.files[0];
  if(!kat)return void(info.textContent='Bitte oben die Fehlerart antippen.');
  if(link&&(!/^https:\/\//i.test(link)||/(^|\.)(google\.[a-z.]+|googleusercontent\.com|gstatic\.com|ggpht\.com|goo\.gl|googleapis\.com|g\.co)$/i.test((()=>{try{return new URL(link).hostname}catch{return'google.de'}})())))return void(info.textContent='Der Link muss mit https:// beginnen und darf nicht von Google sein.');
  if((f||link)&&!kc.checked)return void(info.textContent='Bitte den Haken bei Gesichtern und Kennzeichen setzen.');
  ab.disabled=true;info.textContent='Wird gesendet …';
  try{let fb=null;if(f){const b=await createImageBitmap(f),s=Math.min(1,1600/Math.max(b.width,b.height)),k=document.createElement('canvas');k.width=Math.round(b.width*s);k.height=Math.round(b.height*s);k.getContext('2d').drawImage(b,0,0,k.width,k.height);fb=await jpg(k,.82)}
   let bb=await jpg(c,.8);if(bb.size>590000)bb=await jpg(c,.55);
   const id=await sende({art:'spieler',kat,text:tx.value,link,x:p.x,y:p.y,h:p.h,diag:`${vor.diag||''} ${A.fps().toFixed(0)} B/s ${innerWidth}x${innerHeight}`},{bild:bb,foto:fb,video:vChk?.checked&&video.size<9e6?video:null});
   merke('meldungen',[{id,d:new Date().toLocaleDateString('de-DE'),t:kat+(tx.value?': '+tx.value.slice(0,40):'')},...lade('meldungen',[])].slice(0,30));
   neu.textContent='Danke! Deine Meldung ist angekommen. Den Stand siehst du unter „Meine Meldungen“.'}catch(e){info.textContent=e.message||'Senden hat nicht geklappt.';ab.disabled=false}}}

/* nach einem Absturz fragen */
if(vorbei&&Date.now()-vorbei.t<864e5){fund('absturz',vorbei.ort===ort?vorbei.x:A.pos().x,vorbei.ort===ort?vorbei.y:A.pos().y,'Spiel wurde nicht sauber beendet, Ort '+vorbei.ort);
 const warten=setInterval(()=>{if(document.body.classList.contains('titelan'))return;clearInterval(warten);setTimeout(()=>melden({titel:'Das Spiel ist beim letzten Mal abgestürzt. Was ist passiert?',diag:'nach Absturz'}),1500)},1000)}

/* ---------- Testansicht (?debug=1) ---------- */
const mgeo=new T.CylinderGeometry(.5,.5,14,8,1,true),mmat=new T.MeshBasicMaterial({color:0xff1a1a,transparent:true,opacity:.55,depthTest:false,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false});
function marke(x,y,h){const m=new T.Mesh(mgeo,mmat);m.position.set(x,(h??A.H(x,y))+7,-y);m.renderOrder=999;A.sc.add(m);marken.push(m);if(marken.length>40)A.sc.remove(marken.shift())}
let fahrt=null,anzeige=null,ls=null;
function liste(){if(!ls)return;ls.textContent='';for(const f of funde.slice().reverse()){const b=el('button',`${ARTEN[f.art]||f.art} ${f.x.toFixed(0)}/${f.y.toFixed(0)}`,ls);b.title=f.diag;b.onclick=()=>{testfahrt(false);A.go(f.x-6*Math.cos(f.h||0),f.y-6*Math.sin(f.h||0),f.h||0)}}}
let ftBtn=null;
function testfahrt(an){clearInterval(fahrt);fahrt=null;if(ftBtn)ftBtn.textContent='Testfahrt starten';if(!an)return;
 const wege=A.D.W.filter(w=>/primary|secondary|tertiary|residential|living|unclassified|pedestrian|service/.test(w[0])&&w[2].length>1);if(!wege.length)return;
 const offenW=new Set(wege);let w=null,i=0,s=0;const nahe=(x,y)=>{let b=null,bd=1e18,um=false;for(const k of offenW){const a=k[2][0],e=k[2].at(-1),da=(a[0]-x)**2+(a[1]-y)**2,de=(e[0]-x)**2+(e[1]-y)**2;if(da<bd){bd=da;b=k;um=false}if(de<bd){bd=de;b=k;um=true}}if(!b)return null;offenW.delete(b);return um?b[2].slice().reverse():b[2]};
 w=nahe(A.pos().x,A.pos().y);if(ftBtn)ftBtn.textContent='Testfahrt stoppen';
 fahrt=setInterval(()=>{if(offen||!w)return;let rest=5;while(rest>0){const a=w[i],b=w[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s+rest<l){s+=rest;rest=0}else{rest-=l-s;s=0;i++;if(i>=w.length-1){w=nahe(b[0],b[1]);i=0;if(!w){testfahrt(false);return}break}}}
  const a=w[i],b=w[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=a[0]+(b[0]-a[0])*s/l,y=a[1]+(b[1]-a[1])*s/l,h=Math.atan2(b[1]-a[1],b[0]-a[0]);A.go(x,y,h);
  const c=A.zelle(x,y);if((c&7)===6&&!(c&80))fund('wand',x,y,'Fahrbahn führt durch ein Gebäude ('+(wege.length-offenW.size)+'. Straße)')},300)}
if(PRUEF){anzeige=el('div',0,document.body);anzeige.id='pa';const t=el('div','',anzeige),z=el('div',0,anzeige);ftBtn=el('button','Testfahrt starten',z);ftBtn.onclick=()=>testfahrt(!fahrt);el('button','Liste',z).onclick=()=>{ls.hidden=!ls.hidden};
 el('button','Ausblenden',z).onclick=()=>{testfahrt(false);merke('debug',0);anzeige.remove();for(const m of marken)A.sc.remove(m)};ls=el('div',0,anzeige);ls.id='pl';ls.hidden=true;
 setInterval(()=>{const p=A.pos();t.textContent=`${A.fps().toFixed(0)} B/s · ${performance.memory?(performance.memory.usedJSHeapSize/1048576|0)+' MB · ':''}${ort} ${p.x.toFixed(0)}/${p.y.toFixed(0)} · V ${A.fass()} · ${funde.length} Funde`},500)}
/* Sprung aus der Meldungsliste */
if(q.has('gx')){const x=+q.get('gx'),y=+q.get('gy'),h=+q.get('gh')||0;const warten=setInterval(()=>{if(document.body.classList.contains('titelan'))return;clearInterval(warten);A.go(x-6*Math.cos(h),y-6*Math.sin(h),h);if(PRUEF)marke(x,y)},500)}
return{bild,offen:()=>offen,melden,funde,testfahrt,schau}}
