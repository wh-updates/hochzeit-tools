/* Eigenleben der Passanten: Tagesablauf, Einkaufen, Gassi, Jogger, Kinderwagen, Berufe, Paare, Plaudern, Grüßen, Schimpfen, Fotowunsch, Wiedererkennen, Wetter */
export function baueAlltag(X,leute,z){
const {T,sc,D,H,zelle}=X,{auf,wege}=z,R=Math.random,pick=a=>a[R()*a.length|0];
let hk={std:()=>12,P:{},geld:null,vorfall:null,tipp:null,insel:null,bus:null};
const NAMEN=['Herr Voss','Frau Kühl','Herr Lange','Jette','Opa Hinnerk','Frau Schwarz','Tom','Mareike'];
/* ---------- Dinge in der Hand ---------- */
const M={},mat=c=>M[c]||(M[c]=new T.MeshStandardMaterial({color:c,roughness:.75}));
const teil=(g,geo,c,x,y,zz,rz=0)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,zz);m.rotation.z=rz;m.castShadow=true;g.add(m);return m},B=(a,b,c)=>new T.BoxGeometry(a,b,c),Z=(r,h,n=8,r2=r)=>new T.CylinderGeometry(r,r2,h,n);
const rad=(g,x,zz,r=.11)=>{const m=teil(g,Z(r,.04,12),0x1c1e22,x,r,zz);m.rotation.x=Math.PI/2};
const BAU={
schirm:g=>{teil(g,Z(.012,.95),0x777c82,.14,1.62,.16);teil(g,new T.ConeGeometry(.62,.26,8,1,true),pick([0x1f3f66,0x7a2530,0x222428,0x2f5a3a]),.14,2.16,.16).material.side=T.DoubleSide},
tuete:g=>{teil(g,B(.26,.28,.14),0xd9cfae,.04,.62,.3);teil(g,B(.12,.07,.02),0x8a7a55,.04,.8,.3)},
hund:g=>{const h=new T.Group(),f=pick([0x6b4a2e,0x2a2624,0xc9a878,0xe6e2da]);h.position.set(.45,0,.62);g.add(h);teil(h,B(.42,.2,.17),f,0,.34,0);teil(h,B(.17,.17,.15),f,.27,.48,0);teil(h,B(.1,.07,.09),f,.39,.45,0);teil(h,B(.18,.04,.04),f,-.27,.45,0,-.6);h.userData.beine=[[-.15,-.06],[-.15,.06],[.15,-.06],[.15,.06]].map(([x,q])=>teil(h,B(.055,.25,.055),f,x,.13,q));teil(g,Z(.006,.75),0xa33028,.27,.72,.45,.75);return h},
wagen:g=>{teil(g,B(.7,.3,.46),0x2c4460,.78,.72,0);teil(g,B(.26,.24,.46),0x223650,.56,.95,0,.35);teil(g,Z(.014,.55),0x8c9195,.36,.9,0,-.9);for(const x of[.52,1.02])for(const q of[-.22,.22])rad(g,x,q);teil(g,B(.55,.03,.3),0x8c9195,.77,.4,0)},
post:g=>{teil(g,B(.3,.34,.16),0xf2c200,-.02,.92,-.3);teil(g,Z(.135,.09,12),0xf2c200,0,1.76,0);teil(g,B(.13,.015,.18),0xf2c200,.14,1.73,0)},
besen:g=>{teil(g,Z(.016,1.35),0x8a6a42,.42,.75,.14,-.45);teil(g,B(.12,.14,.4),0x5c472f,.74,.1,.14);teil(g,Z(.135,.08,12),0x3f7a3a,0,1.76,0)},
tonne:g=>{teil(g,B(.5,.85,.5),0x3a3f44,.7,.55,0);teil(g,B(.55,.08,.54),0x24282c,.7,1.02,0);for(const q of[-.22,.22])rad(g,.52,q);teil(g,Z(.135,.09,12),0xe8741a,0,1.76,0)}};
const ding=(p,n,an)=>{const A=p.al,d=p.dinge||(p.dinge={});if(an&&!d[n]){const g=new T.Group();const extra=BAU[n](g);g.userData.extra=extra;d[n]=g;p.g.add(g)}if(d[n])d[n].visible=an};
const leer=p=>{for(const n in p.dinge||{}){p.dinge[n].visible=false}};
/* ---------- Sprechblasen ---------- */
function sage(p,text,sek=3.2){const A=p.al;if(!A)return;let s=p.blase;if(!s){const c=document.createElement('canvas');c.width=512;c.height=96;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;s=p.blase=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,transparent:true}));s.userData={c,t};sc.add(s)}
const{c,t}=s.userData,k=c.getContext('2d');k.clearRect(0,0,512,96);k.font='600 34px Arial,sans-serif';const w=Math.min(504,k.measureText(text).width+44);k.fillStyle='rgba(255,255,255,.94)';k.beginPath();k.roundRect(256-w/2,8,w,70,22);k.fill();k.beginPath();k.moveTo(240,76);k.lineTo(256,94);k.lineTo(272,76);k.fill();k.fillStyle='#14181c';k.textAlign='center';k.textBaseline='middle';k.fillText(text,256,45,470);t.needsUpdate=true;A.rede=sek}
function blase(p,dt){const s=p.blase;if(!s)return;const A=p.al;if(A&&A.rede>0&&!p.aus&&p.g.visible){A.rede-=dt;s.visible=true;const d=Math.hypot(X.cam.position.x-p.x,X.cam.position.z+p.y),f=Math.max(1,Math.min(2.2,d/7));s.scale.set(2.4*f,.45*f,1);s.position.set(p.x,H(p.x,p.y)+2.12*p.z+.2*f,-p.y)}else s.visible=false}
/* ---------- Ziele ---------- */
const frei=(ax,ay,bx,by)=>{const l=Math.hypot(bx-ax,by-ay);for(let d=.6;d<l-1.3;d+=.5)if(zelle(ax+(bx-ax)*d/l,ay+(by-ay)*d/l)&16)return false;return true};
const LAEDEN=D.SH.map(s=>[s[0],s[1],s[4]]),TUEREN=(D.DOR||[]).filter(d=>d[5]===1&&d[4]<1.6&&Math.abs(d[2]-H(d[0],d[1]))<1.6).map(d=>[d[0],d[1],'']);
const nahes=(liste,p)=>{for(const q of liste)if(Math.abs(q[0]-p.x)<13&&Math.abs(q[1]-p.y)<13&&Math.hypot(q[0]-p.x,q[1]-p.y)<13&&frei(p.x,p.y,q[0],q[1]))return q;return null};
/* ---------- Rolle je nach Tageszeit ---------- */
function neu(p,i){const h=hk.std(),r=R();let rolle='bummel';
if(h>=6&&h<9)rolle=r<.4?'arbeit':r<.55?'post':r<.67?'muell':r<.82?'gassi':r<.92?'jogger':'bummel';
else if(h>=9&&h<18)rolle=r<.24?'einkauf':r<.36?'gassi':r<.44?'wagen':r<.52?'jogger':r<.6?'post':r<.69?'garten':r<.73?'muell':'bummel';
else if(h>=18&&h<22)rolle=r<.3?'heim':r<.5?'gassi':r<.68?'jogger':'bummel';
else rolle=r<.6?'heim':'bummel';
leer(p);p.g.rotation.z=0;p.g.scale.setScalar(p.z);p.kind=false;p.folge=null;for(const q of leute)if(q.folge===p){q.folge=null;q.al=null;q.aus=true;q.g.visible=false}p.al={rolle,rede:0,name:NAMEN[i%NAMEN.length],v0:p.v0??(p.v0=p.v),zt:6+R()*25,plaudern:0,gruss:0,foto:R()<.13&&h>8&&h<20?1:0,i};
const A=p.al;p.v=rolle==='jogger'?2.7:rolle==='arbeit'?1.6:rolle==='post'||rolle==='muell'||rolle==='garten'?.95:A.v0;
/* Paare und Familien: der Nächste läuft nebenher */
if((rolle==='bummel'||rolle==='wagen')&&i%2===0&&leute[i+1]&&R()<.55){const q=leute[i+1];leer(q);q.folge=p;q.kind=rolle==='wagen'?false:R()<.35;q.g.scale.setScalar(q.kind?q.z*.62:q.z);q.w=p.w;q.d=p.d;q.r=p.r;q.al={rolle:'folge',rede:0,name:NAMEN[(i+1)%NAMEN.length],v0:q.v0??(q.v0=q.v),plaudern:0,gruss:0,foto:0,zt:9,i:i+1};q.aus=false;q.x=p.x;q.y=p.y;q.h=p.h;q.g.visible=true;q.bank=null}}
const stelle=(p,o,d,ph,v,arm)=>{p.g.position.set(p.x,H(p.x,p.y),-p.y);p.g.rotation.y=p.h;if(d<60){p.m.gehen(ph,v,p.blick||0,arm?{R:new T.Vector3(.2,1.55,.3)}:null);p.m.fertig()}};
const dreh=(p,w,dt)=>{p.h+=Math.atan2(Math.sin(w-p.h),Math.cos(w-p.h))*Math.min(1,dt*5)};
const laufZu=(p,x,y,v,dt)=>{const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy);if(l<.15)return true;const s=Math.min(l,v*dt);p.x+=dx/l*s;p.y+=dy/l*s;dreh(p,Math.atan2(dy,dx),dt);p.ph+=v*dt*4.25/p.z;return false};
const SMALL=['Moin!','Schöner Tag heute.','Der Wind hat wieder gedreht.','Am Hafen gibt’s frischen Fisch.','Haben Sie den Roland gehört?','Im Schlosspark blüht es.','Früher war hier weniger los.','Fotografieren Sie auch Hunde?'];
/* ---------- Plätze ---------- */
const RUF={verkauf:['Frische Fischbrötchen!','Wer will noch eins?','Heute besonders günstig!'],cafe:['Noch einen Kaffee, bitte.','Der Kuchen ist gut.','Herrlich hier.'],korb:['So lässt es sich aushalten.','Hast du die Sonnencreme?'],spiel:['Fang!','Zu hoch!'],fest:['Was soll die Lampe kosten?','Schöne Stimmung!','Gleich spielt die Kapelle.'],bus:['Der Bus kommt wieder spät.','Noch fünf Minuten.'],schlange:['Einmal mit Zwiebeln!','Ich war vor Ihnen.'],tuch:[]};
function amPlatz(p,o,d){const A=p.al,q=A.platz,{dt,px,py,now}=o;
if(A.geht){const da=laufZu(p,q.x,q.y,p.v,dt);if(!da&&Math.hypot(q.x-p.x,q.y-p.y)>.2){stelle(p,o,d,p.ph,p.v);return true}A.geht=false}
/* Bus hält: einsteigen */
if(q.art==='bus'){const b=hk.bus?.();if(b&&Math.abs(b.v)<1&&Math.hypot(b.x-p.x,b.y-p.y)<9){const da=laufZu(p,b.x,b.y,1.4,dt);stelle(p,o,d,p.ph,1.4);if(da||Math.hypot(b.x-p.x,b.y-p.y)<1.8){p.aus=true;p.g.visible=false;q.p=null;p.al=null}return true}}
A.bis-=dt;if((A.bis<0||!hk.insel.aktiv(q,hk.std(),X.regen))&&d>28){p.aus=true;p.g.visible=false;q.p=null;q.da=false;p.al=null;return true}
q.da=true;p.x=q.x;p.y=q.y;p.h=q.h;p.g.visible=true;
if((A.zt-=dt)<0){A.zt=9+R()*20;const l=RUF[q.art];if(l?.length&&d<14)sage(p,pick(l))}
if(q.pose==='lieg'){p.g.rotation.order='YZX';p.g.position.set(p.x+Math.cos(p.h)*.85,H(p.x,p.y)+.16,-(p.y+Math.sin(p.h)*.85));p.g.rotation.set(0,p.h,Math.PI/2);if(d<60){p.m.gehen(0,0,0,null);p.m.fertig()}return true}
p.g.position.set(p.x,H(p.x,p.y),-p.y);p.g.rotation.set(0,p.h,0);
if(d<60){if(q.pose==='sitz')p.m.sitzen(now*.001+A.i,Math.sin(now*.0004+A.i)*.5);else p.m.gehen(0,0,Math.sin(now*.0005+A.i)*.6,q.pose==='spiel'?{R:new T.Vector3(.3,1.25+Math.sin(now*.0035)*.2,.25)}:null);p.m.fertig()}return true}
const besetzt=q=>q.p&&!q.p.aus&&q.p.al?.platz===q;
const verfuegbar=(p,px,py)=>p!==leute[0]&&!p.folge&&!p.al?.platz&&!leute.some(f=>f.folge===p)&&(p.aus||Math.hypot(p.x-px,p.y-py)>45);
let takt=0,busAlt=9,anfang=true;
function plaetze(o){const I=hk.insel;if(!I)return;const{dt,px,py}=o,s=hk.std();
/* Aussteigen, wenn der Bus gerade angehalten hat */
const b=hk.bus?.();if(b){const v=Math.abs(b.v);if(v<.5&&busAlt>=.5&&I.plaetze.some(q=>q.art==='bus'&&Math.hypot(q.x-b.x,q.y-b.y)<14)){const p=leute.find(p=>verfuegbar(p,px,py));if(p){let best=null,e=30;for(const w of wege)for(let d=0;d<=w.l;d+=4){const a=auf(w,d),k=Math.hypot(a[0]-b.x,a[1]-b.y);if(k<e&&k>3){e=k;best=[w,d,a]}}if(best){leer(p);p.al=null;p.bank=null;[p.w,p.d]=best;p.r=R()<.5?1:-1;p.x=b.x+2;p.y=b.y+1;p.aus=false;p.g.visible=true}}}busAlt=v}
if((takt-=dt)>0)return;takt=1.2;
for(const q of I.plaetze)if(q.da&&!besetzt(q))q.da=false;
const max=Math.ceil(leute.length*.6);let n=leute.filter(p=>!p.aus&&p.al?.platz).length;if(n>=max)return;
const l=I.plaetze.filter(q=>{if(besetzt(q)||!I.aktiv(q,s,X.regen))return false;const e=Math.hypot(q.x-px,q.y-py);return e<(anfang?90:110)&&e>(anfang?8:30)}).sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py));
for(const q of l.slice(0,anfang?max-n:2)){const p=leute.find(p=>verfuegbar(p,px,py)||anfang&&p!==leute[0]&&!p.folge&&!p.al?.platz&&!leute.some(f=>f.folge===p));if(!p||n>=max)break;leer(p);for(const f of leute)if(f.folge===p){f.folge=null;f.al=null;f.aus=true;f.g.visible=false}
 p.al={rolle:'platz',platz:q,rede:0,name:NAMEN[leute.indexOf(p)%NAMEN.length],v0:p.v0??(p.v0=p.v),zt:2+R()*12,plaudern:0,gruss:0,foto:0,bis:40+R()*120,i:leute.indexOf(p)};p.g.scale.setScalar(p.z);p.v=p.al.v0;p.bank=null;p.steh=0;p.aus=false;p.x=q.x;p.y=q.y;p.h=q.h;p.g.visible=true;q.p=p;q.da=true;n++}
anfang=false}
/* vor dem Laufen: true, wenn die Figur hier schon fertig bewegt ist */
function vor(p,o,d){const i=leute.indexOf(p),{dt,px,py,v,fuss,kfz}=o;if(!p.al)neu(p,i);const A=p.al;
if(p.folge){const q=p.folge;if(q.aus){p.aus=true;p.g.visible=false;p.folge=null;p.al=null;return true}if(q.al?.drin){p.g.visible=false;return true}p.g.visible=true;const s=p.kind?.55:.75,zx=q.x+Math.sin(q.h)*s,zy=q.y-Math.cos(q.h)*s;const l=Math.hypot(zx-p.x,zy-p.y);if(l>6){p.x=zx;p.y=zy}const vv=q.al?.steht?0:q.vi??q.v;if(l>.05){const t=Math.min(1,dt*5);p.x+=(zx-p.x)*t;p.y+=(zy-p.y)*t}p.h=q.h;p.ph+=vv*dt*4.25/(p.z*(p.kind?.62:1));ding(p,'schirm',!!q.al?.schirm);stelle(p,o,d,p.ph,vv);return true}
/* fester Platz: Strand, Café, Imbiss, Fest, Haltestelle */
if(A.platz)return amPlatz(p,o,d);
/* im Laden oder zu Hause */
if(A.drin){A.drin-=dt;p.g.visible=false;if(A.drin<=0){A.drin=0;if(A.rolle==='einkauf'){p.g.visible=true;ding(p,'tuete',true);A.zurueck=true}else{p.aus=true;p.g.visible=false;p.al=null}}return true}
if(A.ziel){const[tx,ty]=A.ziel,w=A.zurueck?A.von:A.ziel;const da=laufZu(p,w[0],w[1],p.v,dt);if(!A.zurueck&&Math.hypot(tx-p.x,ty-p.y)<.9){A.drin=A.rolle==='einkauf'?5+R()*9:9e9;if(A.rolle!=='einkauf'){p.aus=true;p.g.visible=false;p.al=null}return true}if(A.zurueck&&da){A.ziel=null;A.zurueck=false;A.rolle='bummel'}stelle(p,o,d,p.ph,p.v);return true}
if((A.rolle==='einkauf'||A.rolle==='arbeit'||A.rolle==='heim')&&(A.zt-=dt)<0){const q=nahes(A.rolle==='einkauf'?LAEDEN:TUEREN,p);if(q){A.ziel=q;A.von=[p.x,p.y];return false}A.zt=1.5}
/* Post, Müll, Garten: immer wieder kurz anhalten */
if((A.rolle==='post'||A.rolle==='muell'||A.rolle==='garten')){A.zt-=dt;if(A.zt<0){if(A.zt<-(A.rolle==='garten'?14:4))A.zt=8+R()*10;A.steht=true;stelle(p,o,d,A.rolle==='garten'?p.ph+=dt*2.5:p.ph,0,A.rolle==='post');return true}}
/* auf dich reagieren */

const langsam=Math.abs(v)<.4;A.gruss-=dt;
if(!fuss&&d<6&&Math.abs(v)>(kfz?9:6)&&A.gruss<=0){A.gruss=12;A.wut=2.2;sage(p,pick(['He! Langsam!','Spinnst du?!','Hier wohnen Leute!']));if(kfz&&Math.abs(v)>13&&R()<.3){sage(p,'Ich ruf die Polizei!');hk.vorfall?.('rasen')}}
if(A.wut>0){A.wut-=dt;dreh(p,Math.atan2(py-p.y,px-p.x),dt);A.steht=true;stelle(p,o,d,p.ph,0,true);return true}
if(A.foto>0&&fuss&&d<9&&X.regen<.1){if(A.foto===1){A.foto=2;A.fz=14;sage(p,'Machst du ein Foto von mir?',6)}A.fz-=dt;if(A.fz<0)A.foto=0;else{dreh(p,Math.atan2(py-p.y,px-p.x),dt);A.steht=true;stelle(p,o,d,p.ph,0);return true}}
if(fuss&&d<2.6&&langsam){A.nah=(A.nah||0)+dt;if(A.nah>.7){if(!A.begruesst){A.begruesst=true;const m=hk.P.npc||(hk.P.npc={}),n=(m[A.name]=(m[A.name]||0)+1);const t=hk.tipp?.();sage(p,n===1?`Moin! Ich bin ${A.name}.`:n<4?`Moin, ${A.name} hier. Wir kennen uns.`:t||`Na, wieder unterwegs? ${pick(SMALL.slice(1))}`,4)}else if((A.zweit=(A.zweit||0)+dt)>5){A.zweit=-9;sage(p,hk.tipp?.()||pick(SMALL),4)}if(A.nah<14){dreh(p,Math.atan2(py-p.y,px-p.x),dt);A.steht=true;stelle(p,o,d,p.ph,0);return true}}}else A.nah=0;
/* untereinander plaudern */
if(A.plaudern>0){A.plaudern-=dt;const q=A.mit;if(q&&!q.aus){dreh(p,Math.atan2(q.y-p.y,q.x-p.x),dt);A.steht=true;if(R()<dt*.35&&!(q.al?.rede>0))sage(p,pick(['…und dann?','Na sowas!','Hast du schon gehört?','Nee, wirklich?','Bis Samstag!','Das Wetter wieder…']),2.2);stelle(p,o,d,p.ph,0,Math.sin(o.now*.004+i)>.7);return true}A.plaudern=0}
if(A.rolle==='bummel'&&!(A.pause>0))for(const q of leute){if(q===p||q.aus||q.bank||q.folge||p.folge||leute.some(f=>f.folge===p||f.folge===q)||q.al?.rolle!=='bummel'||q.al.pause>0||Math.hypot(q.x-p.x,q.y-p.y)>2.2)continue;const t=9+R()*12;A.plaudern=q.al.plaudern=t;A.mit=q;q.al.mit=p;A.pause=q.al.pause=t+40;break}
A.pause-=dt;A.steht=false;return false}
/* nach dem Laufen: Dinge und Wetter */
function nach(p,o){const A=p.al;if(!A||p.folge)return;A.schirm=X.regen>.15&&A.i%3!==2&&A.rolle!=='jogger';ding(p,'schirm',A.schirm);p.v=A.schirm?A.v0*1.2:p.v;
ding(p,'post',A.rolle==='post');ding(p,'besen',A.rolle==='garten');ding(p,'tonne',A.rolle==='muell');ding(p,'wagen',A.rolle==='wagen');ding(p,'hund',A.rolle==='gassi');
const h=p.dinge?.hund;if(h?.visible){const hd=h.userData.extra;const w=A.steht?0:Math.sin(p.ph*2.2)*.5;hd.userData.beine.forEach((b,i)=>b.rotation.z=i%3?w:-w)}}
return{vor,nach,blase:(dt,o)=>{for(const p of leute)blase(p,dt);if(o)plaetze(o)},ruf:(q,t)=>{if(q.p&&!q.p.aus&&q.p.al)sage(q.p,t)},haken:h=>Object.assign(hk,h),
foto(px,py,hd){for(const p of leute){const A=p.al;if(!A||p.aus||A.foto!==2)continue;const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<9&&(dx*Math.cos(hd)+dy*Math.sin(hd))/d>.5){A.foto=0;sage(p,'Super, danke! Hier, für dich.',4);hk.geld?.(20);return true}}return false}}}
