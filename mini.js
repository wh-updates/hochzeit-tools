import{BERUF}from'./alltag.js';
/* Zufällige Mini-Missionen und Gespräche mit Passanten */
export function baueMini({T,sc,H,P,LEB,AUF,W,UI}){
const R=a=>a[Math.random()*a.length|0],box=document.createElement('div');box.id='mini';box.hidden=true;document.body.append(box);
const css=document.createElement('style');css.textContent='#mini{position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));z-index:2;display:flex;gap:10px;align-items:center;background:#0b0f13d9;color:#fff;border:2px solid #ffc21a;border-radius:22px;padding:8px 14px;font:600 17px system-ui;max-width:62vw}#mini[hidden]{display:none}#mini{overflow:hidden;line-height:1.3}#mini::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:var(--rest,0%);background:#ffc21a}#mini button{flex:none}#mini button{border:0;border-radius:16px;padding:8px 14px;font:700 14px system-ui;background:#ffc21a;color:#0b0f13}#mini button+button{background:#ffffff26;color:#fff}#mini button:active{transform:scale(.92)}.imraum #mini,.foto #mini,.ueber #mini,.redet #mini{display:none}';document.head.append(css);
const mast=new T.Mesh(new T.CylinderGeometry(.5,.5,30,12,1,true),new T.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide,fog:false}));mast.visible=false;mast.userData.ohneAO=true;sc.add(mast);
let m=null,angebot=null,warte=40+Math.random()*50,gilt=0,alt='',pos=[0,0];
const zeig=(text,knoepfe=[])=>{const k=text+knoepfe.length;if(k===alt)return;alt=k;box.textContent='';box.style.removeProperty('--rest');const s=document.createElement('span');s.textContent=text;box.append(s);for(const[t,f]of knoepfe){const b=document.createElement('button');b.textContent=t;b.onclick=f;box.append(b)}box.hidden=false},aus=()=>{box.hidden=true;alt='';mast.visible=false};
const punkt=(px,py,a,b)=>{const w=Math.random()*6.283,d=a+Math.random()*(b-a);return W.stelle(px+Math.cos(w)*d,py+Math.sin(w)*d,6)};
const orte=()=>Object.values(AUF.orte).filter(o=>o[2]);
const DINGE=['den vergessenen Schirm','eine Tüte Brötchen','den verlorenen Schlüssel','ein eiliges Päckchen','die Lesebrille','einen Blumenstrauß'];
function neu(px,py){const art=R(['bring','suche','gruss','klingel','foto','rennen','taxi','tier']);
const fern=()=>{const l=orte().filter(o=>{const d=Math.hypot(o[0]-px,o[1]-py);return d>80&&d<600});return l.length?R(l):null};
if(art==='foto'){const o=fern();return o&&{art,t:`Foto-Auftrag: ${o[2]}`,x:o[0],y:o[1],zeit:240,lohn:150,n:1,f0:P.stat.fotos}}
if(art==='rennen'){const[x,y]=punkt(px,py,90,160);return{art,t:'Wettrennen: fahr durch drei Tore',x,y,zeit:110,lohn:60,n:3}}
if(art==='taxi'){const a=fern(),b=fern();return a&&b&&a!==b?{art,t:`Fahrt: hol den Gast ab (${a[2]})`,x:a[0],y:a[1],ziel:b,zeit:120+Math.hypot(a[0]-px,a[1]-py)/3+Math.hypot(b[0]-a[0],b[1]-a[1])/3,lohn:70,n:2}:null}
if(art==='tier'){const[x,y]=punkt(px,py,50,130);return{art,t:`${R(['Hund Bello','Katze Minka','Das Zwergkaninchen'])} ist ausgebüxt. Such!`,x,y,zeit:200,lohn:50,n:1}}
if(art==='bring'){const l=orte().filter(o=>{const d=Math.hypot(o[0]-px,o[1]-py);return d>80&&d<600});if(!l.length)return null;const o=R(l),d=Math.hypot(o[0]-px,o[1]-py);return{art,t:`Bring ${R(DINGE)}: ${o[2]}`,x:o[0],y:o[1],zeit:40+d/2.5,lohn:30+Math.round(d/10),n:1}}
if(art==='suche')return{art,t:'Drei Zettel sind weggeweht. Sammle sie ein',zeit:150,lohn:45,n:3,...(([x,y])=>({x,y}))(punkt(px,py,25,70))};
if(art==='gruss')return{art,t:'Sprich drei Leute an (zu Fuß)',zeit:240,lohn:35,n:3};
return{art,t:'Grüße drei Leute mit der Klingel',zeit:200,lohn:35,n:3}}
/* Navigation zum Ziel; beim Suchen (Tier) bleibt es beim Warm-Kalt */
const fuehr=()=>{if(m?.x!==undefined&&m.art!=='tier')AUF.lenke(m.x,m.y)},frei=()=>{if(m?.x!==undefined&&m.art!=='tier')AUF.lenke()};
const fertig=()=>{frei();AUF.plus(m.lohn);AUF.ton([[660,0,.12],[880,.12,.12],[1320,.24,.3]]);AUF.toast(`Geschafft: +${m.lohn} €`);m=null;aus()};
const zaehl=art=>{if(!m||m.art!==art)return;if(--m.n<=0)fertig()};
function tick(dt,px,py,ruhe,fuss){pos=[px,py];
if(m){m.zeit-=dt;if(m.zeit<=0){frei();AUF.toast('Zu spät. Vielleicht nächstes Mal');m=null;aus();return}let t=m.t;
if(m.x!==undefined){const d=Math.hypot(m.x-px,m.y-py);mast.visible=m.art!=='tier';mast.position.set(m.x,H(m.x,m.y)+15,-m.y);t+=m.art==='tier'?(d<15?' · ganz nah':d<40?' · warm':' · kalt'):` · ${Math.round(d)} m`;
if(m.art==='foto'){if(d<30&&P.stat.fotos>m.f0)return fertig();if(d<30)t+=' · jetzt Kamera zücken'}
else if((m.art==='rennen'||m.art==='taxi')&&fuss){if(d<20)t+=' · nur mit Fahrzeug'}
else if(d<4){if(m.art==='rennen'){if(--m.n<=0)return fertig();AUF.ton([[990,0,.1],[1320,.08,.15]]);[m.x,m.y]=punkt(px,py,90,160);fuehr()}else if(m.art==='taxi'&&m.n===2){m.n=1;m.t=`Bring den Gast: ${m.ziel[2]}`;m.x=m.ziel[0];m.y=m.ziel[1];fuehr();AUF.ton([[660,0,.1],[880,.1,.15]])}else if(m.art==='suche'){if(--m.n<=0)return fertig();AUF.ton([[880,0,.1],[1100,.08,.15]]);[m.x,m.y]=punkt(px,py,25,70);fuehr()}else return fertig()}}
if(['suche','gruss','klingel','rennen'].includes(m.art))t+=` · noch ${m.n}`;if(alt!=='lauf'){zeig('',[['✕',()=>{frei();m=null;aus()}]]);alt='lauf'}box.firstChild.textContent=`${t} · ${Math.ceil(m.zeit)} s`;return}
if(angebot){box.hidden=!ruhe;if(!ruhe)return;gilt-=dt;box.style.setProperty('--rest',Math.max(0,gilt/30*100)+'%');if(gilt<=0){angebot=null;aus()}return}
if(!ruhe)return;warte-=dt;if(warte>0)return;warte=75+Math.random()*90;const a=neu(px,py);if(!a)return;angebot=a;gilt=30;AUF.ton([[740,0,.1],[990,.1,.2]]);zeig(`${a.t} (+${a.lohn} €)`,[['Los',()=>{m=angebot;angebot=null;alt='';fuehr()}],['Nein',()=>{angebot=null;aus()}]])}
/* Gespräche */
const WER=['Spaziergängerin','Spaziergänger'],SATZ=['Na, auch unterwegs?','Schöner Tag, um durch Putbus zu laufen.','Haben Sie den Rasenden Roland gehört? Der pfeift bis hierher.','Die Rosen an den Häusern sind hier das Beste.','Ich such seit zehn Minuten meine Brille. Sie sitzt auf meinem Kopf, oder?','Im Park wohnt ein Eichhörnchen, das Kekse klaut.'];
const HOEFLICH=['Danke, das ist aber nett!','Ach, hören Sie auf … na gut, weiter.','Sie haben aber gute Laune!'];
function ansprechen(px,py,fuss){if(!fuss)return null;const p=LEB.nah(px,py,2.3);if(!p||p.bank)return null;return{t:'Ansprechen',f:()=>{p.steh=6;const n=BERUF[p.al?.rolle]||WER[p.ph%2?0:1],o=orte().map(o=>[Math.hypot(o[0]-px,o[1]-py),o]).filter(a=>a[0]>60).sort((a,b)=>a[0]-b[0]),z=R(o.slice(0,5));
const himmel=(x,y)=>['Osten','Nordosten','Norden','Nordwesten','Westen','Südwesten','Süden','Südosten'][(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8];
UI.rede([[n,R(SATZ),[['Nett plaudern',null,[[n,R(HOEFLICH)]]],['Nach dem Weg fragen',null,[[n,z?`Kennen Sie schon: ${z[1][2]}? Etwa ${Math.round(z[0]/10)*10} Meter Richtung ${himmel(z[1][0]-px,z[1][1]-py)}.`:'Immer der Nase nach.']]],['Tschüss sagen',null]]]],()=>{p.steh=1;zaehl('gruss')})}}}
return{tick,ansprechen,klingel:()=>{if(m?.art==='klingel'&&LEB.nah(pos[0],pos[1],10))zaehl('klingel')},laeuft:()=>!!m}}
