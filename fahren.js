/* Fahren: Blinker, Rettungseinsatz (Platz machen), Waschanlage, Fähre nach Wittow */
import {netz} from './stadt.js';
import {ORT,reise} from './ortk.js';
export function baueFahren(X,o){
const {T,sc,D,H,zelle}=X,R=Math.random,P=o.P,C=c=>new T.Color(c),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.55});
const form=f=>{const n=netz(T);f((x,y,z,w,h,d,c)=>n.box(x,y,z,w,h,d,C(c),0));return n.bau()};
/* ---------- Blinker ---------- */
let blink=0,bAlt=0,uhr=0,hist=[],ruhe=0;
const leiste=document.createElement('div');leiste.style.cssText='position:fixed;left:50%;translate:-50% 0;bottom:calc(30px + env(safe-area-inset-bottom));display:none;gap:110px;z-index:4';
const knopf=(t,s,l)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-label',l);b.style.cssText='width:58px;height:58px;border-radius:50%;border:2px solid #fff8;background:#1c232bcc;color:#fff;font-size:24px;touch-action:none';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();blink=blink===s?0:s;uhr=0};leiste.appendChild(b);return b},kl=knopf('◀',1,'Links blinken'),kr=knopf('▶',-1,'Rechts blinken');document.body.appendChild(leiste);
addEventListener('keydown',e=>{if(e.code==='KeyQ')blink=blink===1?0:1;if(e.code==='KeyE')blink=blink===-1?0:-1});
const orange=new T.MeshBasicMaterial({color:0xffa012}),lg=new T.BoxGeometry(.12,.13,.22);
const lampen=w=>w.blinkL||(w.blinkL=[1,-1].map(s=>{const g=new T.Group();for(const x of[w.A.vo-.04,-w.A.hi+.04]){const m=new T.Mesh(lg,orange);m.position.set(x,w.art==='bus'?1.05:.68,-s*(w.A.b-.1));g.add(m)}g.visible=false;w.g.add(g);return g}));
/* ---------- Straße vor uns: Wegenden verketten, immer möglichst geradeaus ---------- */
const strassen=D.W.filter(w=>w[1]>=4.5&&!w[4]);
function vorweg(x,y,h,laenge){const l=[[x,y]];let rest=laenge;for(let n=0;n<60&&rest>0;n++){let b=null,bw=1e9;for(const w of strassen){const p=w[2];for(let i=0;i<p.length;i++){if(Math.abs(p[i][0]-x)>45||Math.abs(p[i][1]-y)>45)continue;for(const j of[i-1,i+1]){if(!p[j])continue;const d=Math.hypot(p[i][0]-x,p[i][1]-y),e=Math.hypot(p[j][0]-x,p[j][1]-y);if(d>(n?.8:9)||e<1.5)continue;const a=Math.abs(Math.atan2(Math.sin(Math.atan2(p[j][1]-y,p[j][0]-x)-h),Math.cos(Math.atan2(p[j][1]-y,p[j][0]-x)-h)));if(a+d*.05<bw){bw=a+d*.05;b=p[j]}}}}
 if(!b||bw>1.9)break;h=Math.atan2(b[1]-y,b[0]-x);rest-=Math.hypot(b[0]-x,b[1]-y);[x,y]=b;l.push([x,y])}return l}
/* ---------- Feuerwehr und Rettung ---------- */
const spurt=[];let einsatz=null,naechst=150+R()*240,ton=null;
const wagenBild=feuer=>{const g=new T.Group(),f=feuer?0xc4221c:0xf2f1ec;g.add(new T.Mesh(form(b=>{b(-.5,1.3,0,3,1.55,1.9,f);b(1.55,1.05,0,1.1,1.2,1.9,f);b(1.62,1.35,0,1,.45,1.92,0x20303a);b(-.5,.95,0,3.02,.18,1.92,feuer?0xf4f2ea:0xc4221c);for(const x of[1.4,-1.3])for(const z of[-.9,.9])b(x,.38,z,.74,.74,.3,0x17181a);if(feuer){b(-.5,2.2,.35,3.1,.08,.08,0xc9cdd0);b(-.5,2.2,-.35,3.1,.08,.08,0xc9cdd0);for(let i=0;i<9;i++)b(-1.9+i*.35,2.2,0,.07,.06,.7,0xc9cdd0)}}),mat));
 const blau=[-.55,.55].map(z=>{const m=new T.Mesh(new T.BoxGeometry(.28,.2,.34),new T.MeshBasicMaterial({color:0x2a6bff}));m.position.set(1.55,1.77,z);g.add(m);return m});g.userData.blau=blau;sc.add(g);g.visible=false;return g},autos=[wagenBild(true),wagenBild(false)];
function klang(an,d){try{if(!ton){if(!an)return;const a=new(window.AudioContext||window.webkitAudioContext)(),os=a.createOscillator(),g=a.createGain();os.type='square';g.gain.value=0;os.connect(g).connect(a.destination);os.start();ton={a,os,g}}ton.os.frequency.value=(performance.now()%1400<700)?435:580;ton.g.gain.value=an?Math.max(0,.05*(1-d/130)):0;if(an&&ton.a.state==='suspended')ton.a.resume()}catch{}}
function starte(){const feuer=R()<.5,i=feuer?0:1,weg=spurt.slice(-70);if(weg.length<28)return false;einsatz={g:autos[i],feuer,weg:weg.map(p=>[p[0],p[1]]),s:0,x:weg[0][0],y:weg[0][1],h:0,warte:0,vorbei:false};o.toast(feuer?'Feuerwehr im Einsatz hinter dir':'Rettungswagen hinter dir',2600);return true}
function fahre(dt,now,px,py,hd,v,kfz){const e=einsatz,g=e.g,abst=Math.hypot(e.x-px,e.y-py);let tempo=15;
 if(!e.vorbei&&abst<14){/* Ist Platz? rechts ran oder fast stehen */
  let q=null,qd=12;for(const w of strassen)for(let i=1;i<w[2].length;i++){const[ax,ay]=w[2][i-1],[bx,by]=w[2][i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(ax+dx*t-px,ay+dy*t-py);if(d<qd){qd=d;q=[ax+dx*t,ay+dy*t]}}
  const rechts=q?(px-q[0])*Math.sin(hd)-(py-q[1])*Math.cos(hd):9,platz=!kfz||Math.abs(v)<3||rechts>1.3;
  if(platz||e.warte>6){if(!platz)o.vorfall('rettung');else if(kfz){o.toast('Danke fürs Platzmachen');P.ruf=Math.min(10,(P.ruf||0)+.3)}e.vorbei=true;const l=vorweg(px,py,hd,90);e.weg=[[e.x,e.y],...l.slice(1).length?l.slice(1):[[px+Math.cos(hd)*25,py+Math.sin(hd)*25]]];e.s=0;e.links=true}
  else{tempo=Math.max(0,(abst-7)*2);e.warte+=dt;if(e.warte>1&&!e.gesagt){e.gesagt=1;o.toast('Platz machen: rechts ran oder anhalten!',2600)}}}
 e.s+=tempo*dt;let s=e.s,i=1;for(;i<e.weg.length;i++){const l=Math.hypot(e.weg[i][0]-e.weg[i-1][0],e.weg[i][1]-e.weg[i-1][1]);if(s<=l)break;s-=l}
 if(i>=e.weg.length||(e.vorbei&&abst>110)){g.visible=false;einsatz=null;klang(false);return}
 const[ax,ay]=e.weg[i-1],[bx,by]=e.weg[i],l=Math.hypot(bx-ax,by-ay)||1,h=Math.atan2(by-ay,bx-ax);e.h+=Math.atan2(Math.sin(h-e.h),Math.cos(h-e.h))*(e.s<1?1:Math.min(1,dt*6));
 const aus=e.links&&abst<12?2.4:0;e.x=ax+(bx-ax)*s/l-Math.sin(h)*aus;e.y=ay+(by-ay)*s/l+Math.cos(h)*aus;g.visible=true;g.position.set(e.x,H(e.x,e.y),-e.y);g.rotation.y=e.h;g.userData.blau.forEach((m,k)=>m.visible=(now%300<150)===!k);klang(true,abst)}
/* ---------- Dreck und Waschanlage ---------- */
let wasch=null;const bg=new T.CylinderGeometry(.34,.34,1.6,14),bm=new T.MeshStandardMaterial({color:0x2f7fd0,roughness:1}),buersten=[-1,1].map(s=>{const m=new T.Mesh(bg,bm);m.visible=false;m.userData.s=s;sc.add(m);return m}),braun=C(0x8a7358),grund=C(0);
function dreck(w,dt){if(!w.lackM)return;const d=P.auto.dreck=Math.min(1,(P.auto.dreck||0)+Math.abs(w.v)*dt/5000*(X.regen>.2?2.5:1));grund.set(P.auto.farbe||0xb5382e);w.lackM.color.copy(grund).lerp(braun,d*.75);w.lackM.roughness=.35+d*.5;w.lackM.clearcoat=1-d}
function waschen(dt,now){const{w}=wasch;wasch.t+=dt;w.v=0;const u=Math.sin(wasch.t*1.9);buersten.forEach(m=>{const x=u*w.A.vo,z=m.userData.s*(w.A.b+.3-Math.abs(Math.sin(wasch.t*7))*.08),c=Math.cos(w.h),s=Math.sin(w.h),a=w.x+c*x-s*z,b=w.y+s*x+c*z;m.visible=true;m.position.set(a,H(w.x,w.y)+.85,-b);m.rotation.y=now*.012*m.userData.s});
 if(wasch.t>5){P.auto.dreck=0;buersten.forEach(m=>m.visible=false);wasch=null;o.toast('Blitzsauber!')}}
/* ---------- Fähre nach Wittow (Ralswiek <-> Wiek) ---------- */
let kai=null;
if(ORT==='ralswiek'||ORT==='wiek'){const[sx,sy]=X.INS?.ort.fest||D.OM.orte.heim,nass=(x,y)=>(zelle(x,y)&7)===6;
 suche:for(let r=6;r<900;r+=2)for(let a=0;a<6.28;a+=2/r){const x=sx+Math.cos(a)*r,y=sy+Math.sin(a)*r,z=zelle(x,y);if(z&16||nass(x,y))continue;for(let k=0;k<6.28;k+=.4){const c=Math.cos(k),s=Math.sin(k);if([3,6,10,14].every(d=>nass(x+c*d,y+s*d))){kai=[x,y,k];break suche}}}
 if(kai){const[x,y,h]=kai,boot=new T.Mesh(form(b=>{b(0,.35,0,9,.9,4.2,0x1f3550);b(0,.86,0,9.1,.12,4.3,0xf2f1ec);b(-2.6,1.9,0,2.2,1.9,2.2,0xf2f1ec);b(-2.6,2.35,0,2.24,.6,2.24,0x20303a);b(-2.6,3.05,0,2.5,.14,2.5,0xc4221c);for(const z of[-2.1,2.1])b(.8,1.35,z,6.8,.08,.08,0xc9cdd0);b(5.2,.9,0,1.6,.1,3,0x555a60)}),mat);boot.position.set(x+Math.cos(h)*8,H(x,y)*0+.3-D.Z0,-(y+Math.sin(h)*8));boot.rotation.y=h+3.1416;sc.add(boot);
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#1f3f66';g.fillRect(0,0,512,128);g.fillStyle='#fff';g.font='700 62px Arial';g.textAlign='center';g.fillText('Fähre Wittow',256,86,490);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(2.6,.65),new T.MeshBasicMaterial({map:t}));s.position.set(x,H(x,y)+2.6,-y);s.rotation.y=h-1.5708;sc.add(s);const s2=s.clone();s2.rotation.y=h+1.5708;sc.add(s2);const m=new T.Mesh(new T.CylinderGeometry(.05,.05,2.4,8),new T.MeshStandardMaterial({color:0x777c82}));m.position.set(x,H(x,y)+1.2,-y);sc.add(m)}}
function faehre(){const ziel=ORT==='wiek'?'ralswiek':'wiek';if(!o.zahle(6))return;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:50;background:linear-gradient(#9cc7e8 55%,#1f5f8a 55%);display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;font:700 24px Arial;text-shadow:0 2px 6px #000a';d.innerHTML='<div style="font-size:90px">⛴️</div><div>Überfahrt '+(ziel==='wiek'?'nach Wittow':'zurück nach Ralswiek')+' …</div>';document.body.appendChild(d);setTimeout(()=>reise(ziel),3200)}
/* ---------- je Bild ---------- */
function tick(dt,now){const[px,py,hd,v]=o.pos(),w=o.ich(),kfz=!!w&&(w.art==='auto'||w.art==='bus'),tempo=kfz?w.v:v,zeige=kfz&&!o.still();
 leiste.style.display=zeige?'flex':'none';if(!kfz)blink=0;
 const an=now%700<380;kl.style.background=blink===1&&an?'#e08a00':'#1c232bcc';kr.style.background=blink===-1&&an?'#e08a00':'#1c232bcc';
 for(const q of[w]){if(!q||!kfz)continue;const l=lampen(q);l[0].visible=blink===1&&an;l[1].visible=blink===-1&&an;bAlt=q}
 if(bAlt&&bAlt!==w){for(const g of bAlt.blinkL)g.visible=false;bAlt=0}
 if(kfz){dreck(w,dt);uhr+=dt;ruhe-=dt;
  hist.push([now,w.h]);while(hist.length&&now-hist[0][0]>3000)hist.shift();const dreh=Math.atan2(Math.sin(w.h-hist[0][1]),Math.cos(w.h-hist[0][1]));
  if(w.v>2.5&&Math.abs(dreh)>1.15&&ruhe<=0){ruhe=7;const s=dreh>0?1:-1;if(blink!==s){o.toast('Vergessen zu blinken!');o.vorfall('blinker')}else uhr=Math.max(uhr,17)}
  if(blink&&uhr>20)blink=0}else hist=[];
 if(wasch)waschen(dt,now);
 if((kfz||!o.fuss())&&Math.abs(tempo)>1){const l=spurt[spurt.length-1];if(!l||Math.hypot(l[0]-px,l[1]-py)>3){if(l&&Math.hypot(l[0]-px,l[1]-py)>30)spurt.length=0;spurt.push([px,py]);if(spurt.length>90)spurt.shift()}}
 if(einsatz)fahre(dt,now,px,py,hd,tempo,kfz);else if((naechst-=dt)<0){naechst=(kfz||!o.fuss())&&starte()?240+R()*300:25}}
function aktion(){const[px,py,,v]=o.pos(),w=o.ich(),tempo=w?w.v:v;if(Math.abs(tempo)>.8||wasch)return null;
 if(kai&&Math.hypot(px-kai[0],py-kai[1])<9&&o.geld()>=6)return{t:'Fähre nach '+(ORT==='wiek'?'Ralswiek':'Wittow')+': 6 €',f:faehre};
 if(w?.art==='auto'&&(P.auto.dreck||0)>.25&&P.auto.tank>.5&&o.geld()>=8&&o.saeulen().some(s=>Math.hypot(px-s[0],py-s[1])<13))return{t:'Waschanlage: 8 €',f:()=>{if(o.zahle(8))wasch={w,t:0}}};return null}
return{tick,aktion,starte:()=>starte(),get einsatz(){return einsatz},get blink(){return blink},kai}}
