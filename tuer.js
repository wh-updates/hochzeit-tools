import{tuerTeile}from'./front.js';import{netz}from'./stadt.js';
/* Türen zum Ein- und Aussteigen und Betreten: Tür auf, Figur geht durch, Tür zu */
/* Haustür: Holzblatt mit Füllungen, Oberlicht, Zarge, Klinke und Stufe. Lokal: x quer, y hoch, z zur offenen Seite */
export function tuerModell(T,art,b=1.15,h=2.25,hinten=0x14161a){
const g=new T.Group(),m=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,...o}),q=(p,x,y,z,sx,sy,sz,mat)=>{const k=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);k.position.set(x,y,z);p.add(k);return k};
const zarge=m(0xe8e4da),stein=m(0x8d8a84,{roughness:.9}),messing=m(0xcdb474,{metalness:.8,roughness:.3}),glas=m(0x9fc3d6,{roughness:.08,metalness:.5,transparent:true,opacity:.62}),alu=m(0x8f969c,{metalness:.7,roughness:.35});
q(g,0,h/2,-.02,b,h,.02,new T.MeshBasicMaterial({map:flurBild(T),color:hinten===0x14161a?0xffffff:hinten}));/* nie eine einfarbige Fläche hinter der Tür */
for(const s of[-1,1])q(g,s*(b/2+.06),h/2+.03,.03,.12,h+.06,.14,zarge);q(g,0,h+.09,.03,b+.24,.12,.14,zarge);q(g,0,h+.17,.06,b+.34,.05,.2,zarge);q(g,0,.02,.14,b+.3,.04,.28,stein);
const fl=[];if(art==='glas'){for(const s of[-1,1]){const f=new T.Group();f.position.set(s*b/4,0,.05);q(f,0,h/2,0,b/2-.02,h-.04,.015,glas);for(const e of[-1,1])q(f,e*(b/4-.025),h/2,0,.05,h,.04,alu);for(const y of[.06,h*.5,h-.04])q(f,0,y,0,b/2,y<.1?.12:.06,.04,alu);q(f,-s*(b/4-.09),1.05,.035,.025,.5,.025,messing);g.add(f);fl.push({f,s})}}
else{const c=document.createElement('canvas');c.width=128;c.height=256;const k=c.getContext('2d');k.fillStyle='#4e3322';k.fillRect(0,0,128,256);for(let i=0;i<420;i++){const x=(i*37.7)%128;k.strokeStyle=i%3?'rgba(30,18,10,.28)':'rgba(150,108,72,.22)';k.lineWidth=.6+i%4*.4;k.beginPath();k.moveTo(x,(i*53)%256);k.bezierCurveTo(x+2,(i*53)%256+20,x-2,(i*53)%256+40,x+1,(i*53)%256+70);k.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const holz=m(0xffffff,{map:t,roughness:.42}),dunkel=m(0x35231a),f=new T.Group(),w=b-.02;f.position.set(-b/2+.01,0,.045);
 q(f,w/2,h/2,0,w,h-.03,.05,holz);/* Füllungen mit Profilleiste, unten zwei, oben Glas */
 for(const[y,hh]of[[h*.2,h*.26],[h*.49,h*.22]]){q(f,w/2,y,.028,w*.74,hh,.012,dunkel);q(f,w/2,y,.036,w*.66,hh-.09,.014,holz)}
 q(f,w/2,h*.78,.028,w*.62,h*.27,.012,zarge);q(f,w/2,h*.78,.036,w*.55,h*.24,.008,glas);q(f,w/2,h*.78,.044,.025,h*.24,.008,zarge);
 q(f,w*.87,1.04,.04,.07,.22,.012,messing);q(f,w*.82,1.08,.075,.15,.028,.028,messing);q(f,w*.87,1.08,.055,.028,.028,.05,messing);q(f,w/2,h*.62,.035,w*.22,.035,.012,messing);g.add(f);fl.push({f,dreh:true})}
let ist=0;return{g,auf(k){ist=k;const e=k*k*(3-2*k);for(const t of fl){if(t.dreh)t.f.rotation.y=e*(hinten===0x14161a?-1.7:1.7);else t.f.position.x=t.s*(b/4+e*b*.44)}},get k(){return ist},weg(){g.removeFromParent();g.traverse(o=>o.geometry?.dispose())}}}
/* Blick in den beleuchteten Flur (einmal gezeichnet, für alle Türen) */
let flur_=null;function flurBild(T){if(flur_)return flur_;const c=document.createElement('canvas');c.width=128;c.height=256;const k=c.getContext('2d'),f=(col,p)=>{k.fillStyle=col;k.beginPath();p.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.fill()};
f('#d9c7a4',[[0,0],[128,0],[128,256],[0,256]]);f('#efe2c4',[[0,0],[128,0],[96,46],[32,46]]);f('#b39b76',[[0,0],[32,46],[32,190],[0,256]]);f('#c4ad86',[[128,0],[96,46],[96,190],[128,256]]);f('#7c5b3c',[[0,256],[32,190],[96,190],[128,256]]);
k.strokeStyle='rgba(0,0,0,.25)';for(let i=1;i<6;i++){k.beginPath();k.moveTo(i*21.3,256);k.lineTo(32+i*10.7,190);k.stroke()}f('#5d4230',[[47,92],[81,92],[81,190],[47,190]]);f('#fff6da',[[55,16],[73,16],[70,27],[58,27]]);f('#8a3b32',[[52,256],[76,256],[69,192],[59,192]]);
const g=k.createRadialGradient(64,40,5,64,60,190);g.addColorStop(0,'rgba(255,236,190,.25)');g.addColorStop(1,'rgba(30,18,8,.38)');k.fillStyle=g;k.fillRect(0,0,128,256);flur_=new T.CanvasTexture(c);flur_.colorSpace=T.SRGBColorSpace;return flur_}
/* Haustüren an allen betretbaren Häusern: gleiche Bauart wie die ruhende Tür an dieser Stelle, öffnen beim Näherkommen, man läuft einfach hindurch */
const modell=(T,f)=>{const d=tuerTeile(f.st,f.k),g=new T.Group(),mat=X_.lack({roughness:.5}),flur=new T.Mesh(new T.PlaneGeometry(f.b,f.h),new T.MeshBasicMaterial({map:flurBild(T)}));flur.position.set(0,f.h/2,.012);g.add(flur);const n=netz(T);for(const w of d.fest)n.box(...w);g.add(new T.Mesh(n.bau(),mat));const fl=d.fl.map(([x0,r,l])=>{const m=netz(T);for(const w of l)m.box(...w);const o=new T.Mesh(m.bau(),mat);o.position.x=x0;g.add(o);return[o,r]});let ist=0;return{g,auf(k){ist=k;const e=k*k*(3-2*k);for(const[o,r]of fl)o.rotation.y=-e*r*1.6},get k(){return ist},weg(){g.removeFromParent();g.traverse(o=>o.geometry?.dispose())}}};let X_=null;
export function baueHaustueren(X,{liste,fassade,sperrt}){const{T,sc,H}=X,da=new Map();X_=X.S;
return{tick(dt,px,py,hd,v,fuss){let rein=null;for(const q of liste()){const nah=Math.hypot(q.x-px,q.y-py);let d=da.get(q);if(nah>45){if(d){d.t.weg();da.delete(q);if(d.f.st){d.f.dyn=false;X.tuerLod?.neu()}}continue}
 if(!d){const f=fassade(q.x,q.y);let t,b=1.15;if(f.st){t=modell(T,f);b=f.b;f.dyn=true;X.tuerLod?.neu()}else{const art=q.k==='netto'||q.k==='tanke'?'glas':'haus';b=q.k==='netto'?1.9:1.15;t=tuerModell(T,art,b,2.25)}t.g.position.set(f.x,f.z??H(q.x,q.y),-f.y);t.g.rotation.y=f.n+Math.PI/2;sc.add(t.g);d={t,f,b};da.set(q,d)}
 const{f,t}=d,ax=px-f.x,ay=py-f.y,c=Math.cos(f.n),s=Math.sin(f.n),vor=ax*c+ay*s,quer=-ax*s+ay*c,offen=fuss&&!sperrt(q.k)&&Math.hypot(ax,ay)<2.8;
 t.auf(Math.max(0,Math.min(1,t.k+(offen?dt*2.6:-dt*1.8))));
 const hinein=fuss&&v>.2&&vor<.95&&vor>-.6&&Math.abs(quer)<d.b/2+.25&&Math.cos(hd-f.n)<-.35;if(hinein&&(t.k>.6||sperrt(q.k)))rein=q}return rein}}}
export function baueTuerSzene(X){const{T,sc,H}=X,dunkel=new T.MeshBasicMaterial({color:0x101114}),
m=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...o}),holz=m(0x6d4429),rahmen=m(0xe9e4d8),griff=m(0xd8c08a,{metalness:.7,roughness:.3}),glas=m(0x8fb4c4,{transparent:true,opacity:.55,roughness:.1,metalness:.4}),metall=m(0x9aa0a6,{metalness:.6}),busblau=m(0x1c5c96),rot=m(0x8c2f26);
const quader=(g,x,y,z,sx,sy,sz,mat)=>{const q=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);q.position.set(x,y,z);g.add(q);return q};
let S=null;
/* Bausatz in Türkoordinaten: x quer, y hoch, z nach außen */
function bausatz(art,b,h,farbe){const g=new T.Group(),fl=[];quader(g,0,h/2,-.015,b,h,.02,dunkel);
 if(art!=='auto')for(const s of[-1,1])quader(g,s*(b/2+.035),h/2,.01,.07,h+.07,.07,rahmen);
 if(art!=='auto')quader(g,0,h+.035,.01,b+.14,.07,.07,rahmen);
 if(art==='glas'||art==='bus'){for(const s of[-1,1]){const f=new T.Group();f.position.set(s*b/4,0,.04);quader(f,0,h/2,0,b/2,h,.02,glas);for(const e of[-1,1])quader(f,e*(b/4-.02),h/2,0,.04,h,.035,art==='bus'?busblau:metall);for(const y of[.04,h-.04])quader(f,0,y,0,b/2,.08,.035,art==='bus'?busblau:metall);g.add(f);fl.push({f,s})}}
 else{const f=new T.Group();f.position.set(-b/2,0,.02);const mat=art==='auto'?farbe:art==='zug'?rot:holz;
  if(art==='auto'){quader(f,b/2,h*.29,.02,b,h*.58,.05,mat);quader(f,b/2,h*.78,.02,b*.9,h*.38,.02,glas);quader(f,b/2,h-.02,.02,b,.05,.05,mat);for(const e of[.03,b-.03])quader(f,e,h*.78,.02,.06,h*.44,.05,mat)}
  else{quader(f,b/2,h/2,.02,b,h,.05,mat);for(const y of[h*.28,h*.72])quader(f,b/2,y,.05,b*.66,h*.3,.012,mat)}
  quader(f,b*.86,h*(art==='auto'?.5:.46),.07,.12,.04,.04,griff);g.add(f);fl.push({f,dreh:true})}
 return{g,auf(k){for(const q of fl){if(q.dreh)q.f.rotation.y=-k*(art==='auto'?1.15:1.7);else q.f.position.x=q.s*(b/4+k*b*.42)}}}}
const kl=v=>Math.max(0,Math.min(1,v)),weich=v=>{v=kl(v);return v*v*(3-2*v)};
/* o: art, x,y,z (Schwelle), n (Richtung nach außen), b, h, eltern+lokal (bei Fahrzeugen), farbe, raus, start|ziel [x,y], fertig */
function los(o){if(S)ende(true);const k=o.w?.tuerAuf?{g:new T.Group(),auf:v=>o.w.tuerAuf(v)}:bausatz(o.art,o.b,o.h,o.farbe);
 if(o.eltern){k.g.position.set(...o.lokal);k.g.rotation.set(0,o.seite>0?0:Math.PI,0);o.eltern.add(k.g)}else{k.g.position.set(o.x,o.z,-o.y);k.g.rotation.y=o.n+Math.PI/2;sc.add(k.g)}
 const c=Math.cos(o.n),s=Math.sin(o.n),vor=[o.x+c*.75,o.y+s*.75],innen=[o.x-c*.55,o.y-s*.55];
 S={o,k,t:0,vor,innen,pos:o.raus?innen.slice():(o.start||vor).slice(),h:o.n+(o.raus?0:Math.PI)}}
function ende(still){if(!S)return;const s=S;S=null;s.k.auf(0);s.k.g.removeFromParent();s.k.g.traverse(q=>q.geometry?.dispose());if(!still)s.o.fertig?.()}
/* Zeitplan in Sekunden: hinein: hingehen .5, öffnen .45, durchgehen .8, schließen .4 */
/* Auto und Bus mit Fahrerfigur: zur Tür, öffnen, dann in Phasen auf den Sitz und umgekehrt */
function sitzTick(q,o,dt,t){const m=o.fig,ST=o.sturz,bus=o.art==='bus',D=bus?2.6:1.7,ab=o.raus?.5:.95,ende_=ab+D+.55;q.k.auf(weich(o.raus?t/.45:(t-.45)/.45)-weich((t-ab-D-.05)/.45));
 const da=o.raus?t>=ab:t<ab;if(!o.raus&&t>=ab){if(!q.b){q.b=1;m.setz();ST.blende(ST.punkte(o.fussM),D,bus?ST.keys.bus:(A,Z,f)=>ST.keys.auto(A,Z,f,-m.mensch.position.y))}m.mensch.visible=true;m.setz();if(t<ab+D){ST.nach(m,dt);}}
 else if(o.raus&&t<ab){m.mensch.visible=true;m.setz()}
 else if(o.raus){m.mensch.visible=false;if(!q.b){q.b=1;m.setz();ST.blende(ST.punkte(m),D,bus?ST.keys.busRaus:(A,Z,f)=>ST.keys.autoRaus(A,Z,f,0))}}
 let x=q.vor[0],y=q.vor[1],h=o.n+Math.PI,v=0;if(!o.raus){const u=kl(t/.55),a=o.start||q.vor;x=a[0]+(q.vor[0]-a[0])*u;y=a[1]+(q.vor[1]-a[1])*u;v=u<1?Math.min(1.5,Math.hypot(q.vor[0]-a[0],q.vor[1]-a[1])/.55):0;if(v>.2)h=Math.atan2(q.vor[1]-a[1],q.vor[0]-a[0])}else h=o.n;
 const r={an:da,x,y,z:H(x,y),h,v,dt,blick:0,tuer:o,nach:o.raus?f=>{if(q.t<ab+D)ST.nach(f,q.dt)}:null};q.dt=dt;if(t>=ende_){if(!o.raus)m.mensch.visible=false;ende()}return r}
function tick(dt){if(!S)return null;const q=S,o=q.o;q.t+=dt;const t=q.t;if(o.fig&&!q.o.alt)return sitzTick(q,o,dt,t);let auf,a,b,u,duck=0,da=true,h;
 const zu=o.ziel||q.vor;
 if(!o.raus){auf=weich((t-.45)/.45)-weich((t-1.65)/.4);
  if(t<.55){a=o.start||q.vor;b=q.vor;u=kl(t/.55)}else{a=q.vor;b=q.innen;u=kl((t-.85)/.75);if(o.art==='auto')duck=weich((t-.9)/.45);da=t<1.62}
  h=o.n+Math.PI}
 else{auf=weich(t/.45)-weich((t-1.45)/.4);
  if(t<1.2){a=q.innen;b=q.vor;u=kl((t-.4)/.75);if(o.art==='auto')duck=1-weich((t-.55)/.55);da=t>.3;h=o.n}else{a=q.vor;b=zu;u=kl((t-1.2)/.5);h=Math.hypot(b[0]-a[0],b[1]-a[1])>.2&&u<1?Math.atan2(b[1]-a[1],b[0]-a[0]):o.n}}
 q.k.auf(auf);const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,d=Math.hypot(x-q.pos[0],y-q.pos[1]),v=Math.min(1.6,d/Math.max(.004,dt));q.pos=[x,y];
 const dreh=Math.atan2(Math.sin(h-q.h),Math.cos(h-q.h));q.h+=dreh*Math.min(1,dt*12);
 const r={an:da,x,y,z:o.z-(o.tief||0),h:q.h,v,dt,blick:0,spr:duck?{h:duck,l:0,arm:0,vor:duck*.6,hoch:0}:null,tuer:o};
 if(t>=(o.raus?1.9:2.1)){ende();}return r}
/* Kamera schräg vor der Tür */
function kamera(cam,o){const c=Math.cos(o.n),s=Math.sin(o.n),w=o.weit||4.2,x=o.x+c*w-s*w*.45,y=o.y+s*w+c*w*.45;cam.position.set(x,o.z+(o.auge||1.9),-y);cam.up.set(0,1,0);cam.lookAt(o.x,o.z+.9,-o.y);cam.fov=cam.aspect<1?68:52}
return{los,tick,kamera,aktiv:()=>!!S,ab:()=>ende(true)}}
