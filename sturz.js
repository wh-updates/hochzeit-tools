/* Stürze: Gelenkpuppe mit Schwerkraft, danach aufstehen, Rad aufheben, aufsteigen; dazu weiche Übergänge zwischen zwei Haltungen */
export function baueSturz(X,RAD){
const {T,sc,H,zelle}=X,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),wg=new T.Group();wg.userData.figur=true;sc.add(wg);
const S2=['L','R'],NA=['hip','neck','kopf',...S2.flatMap(s=>['ul'+s,'ll'+s,'ft'+s,'ua'+s,'la'+s,'ha'+s])],RA={hip:.13,neck:.1,kopf:.09,ul:.13,ll:.07,ft:.085,ua:.11,la:.06,ha:.05},ra=n=>RA[n]||RA[n.slice(0,2)];
const ko=K=>V(K.head.x+.03,K.head.y+.2,0);
/* Gelenkpunkte einer Figur im Bezug ihres Netzes */
const punkte=f=>f.punkte();
const welt=(f,P)=>{f.mensch.updateWorldMatrix(true,false);for(const n of NA)P[n].applyMatrix4(f.mensch.matrixWorld);return P};
const inv=new T.Matrix4(),lokal=(f,P)=>{f.mensch.updateWorldMatrix(true,false);inv.copy(f.mensch.matrixWorld).invert();const o={};for(const n of NA)o[n]=P[n].clone().applyMatrix4(inv);return o};
const haut=(f,P)=>f.pose(P);
/* feste Abstände */
const regeln=K=>{const D=(a,b,k=1,min=false)=>{const p=n=>n==='neck'?K.head:n==='kopf'?ko(K):K[n];return[a,b,p(a).distanceTo(p(b)),k,min]},r=[D('hip','neck'),D('neck','kopf'),D('ulL','ulR'),D('uaL','uaR'),D('hip','ulL'),D('hip','ulR'),D('neck','uaL'),D('neck','uaR'),D('neck','ulL'),D('neck','ulR'),D('uaL','ulL',.5),D('uaR','ulR',.5),D('uaL','ulR',.4),D('uaR','ulL',.4),D('kopf','uaL',.25),D('kopf','uaR',.25)];for(const s of S2){r.push(D('ul'+s,'ll'+s),D('ll'+s,'ft'+s),D('ua'+s,'la'+s),D('la'+s,'ha'+s));r.push(['ul'+s,'ft'+s,.42,.8,true],['ua'+s,'ha'+s,.24,.8,true],['ft'+s,s==='L'?'ulR':'ulL',.4,.5,true],['ha'+s,'neck',.24,.5,true])}r.push(['llL','llR',.16,.6,true],['ftL','ftR',.14,.5,true]);return r};
const dd=V();function halten(P,R,n){for(let i=0;i<n;i++)for(const[a,b,l,k,min]of R){dd.copy(P[b]).sub(P[a]);const d=dd.length()||1e-5;if(min&&d>l)continue;dd.multiplyScalar((d-l)/d*.5*k);P[a].add(dd);P[b].sub(dd)}}
/* Haltungen fürs Aufstehen, im Bezug der Figur: x vorn */
const um=(x,y,z)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(x,y,z,'YXZ'));
function haltung(f,art){const{K,setze_,an,glied,hand}=f;if(art==='steh'){f.gehen(0,0);return punkte(f)}const p={vier:[V(-.16,.5,0),-1.15,-1.3,-.5,.1,{L:V(.42,.06,-.2),R:V(.42,.06,.2)},{L:V(-.52,.09,-.13),R:V(-.5,.09,.13)}],sitz:[V(-.12,.15,0),.25,.2,0,0,{L:V(-.42,.06,-.3),R:V(-.42,.06,.3)},{L:V(.5,.1,-.15),R:V(.42,.1,.15)}],knie:[V(-.05,.55,0),-.35,-.55,-.2,0,{L:V(.3,.2,-.24),R:V(.3,.62,.16)},{L:V(-.42,.09,-.12),R:V(.3,.1,.12)}]}[art];
setze_('hip',p[0],um(0,0,p[1]));setze_('chest',an('hip',K.chest),um(0,0,p[2]));setze_('head',an('chest',K.head),um(0,0,p[3]));for(const[s,z]of[['L',-1],['R',1]]){const e=glied('ul'+s,'ll'+s,'ft'+s,an('hip',K['ul'+s]),p[6][s],art==='vier'?V(.4,-1,0):V(1,art==='sitz'?1:.1,z*.06),V(1,0,0)),h=glied('ua'+s,'la'+s,'ha'+s,an('chest',K['ua'+s]),p[5][s],V(-1,-.1,z*.4),V(-1,-.25,z*.15)),q=new T.Matrix4();setze_('ft'+s,e,q.identity());setze_('ha'+s,h,q.identity())}return punkte(f)}
let Z=null;const weich=t=>t<=0?0:t>=1?1:t*t*(3-2*t),win=a=>Math.atan2(Math.sin(a),Math.cos(a));
const heim=RAD.FIG.mensch.parent;
/* o: figur, x, y (Bezugspunkt), vx, vy, hoch, dreh (Kopf voraus), rad{h,seite,nick}, auto */
function los(o){const f=o.f;const P=welt(f,punkte(f)),a=V(o.x,H(o.x,o.y),-o.y);wg.position.copy(a);wg.rotation.set(0,0,0);wg.updateMatrixWorld(true);wg.add(f.mensch);f.mensch.position.set(0,0,0);wg.visible=true;const A={},n=1/120,hx=o.vx,hz=-o.vy,l=Math.hypot(hx,hz)||1;for(const k of NA){P[k].sub(a);const y=P[k].y,fk=1+(o.dreh||0)*(y-.95);A[k]=P[k].clone().sub(V(hx*fk+(Math.random()-.5)*.5,o.hoch+(Math.random()-.5)*.3,hz*fk+(Math.random()-.5)*.5).multiplyScalar(n))}
Z={f,P,A,R:regeln(f.K),t:0,ph:'fall',ruhe:0,rest:0,vor:V(hx/l,0,hz/l),auto:o.auto,rad:o.rad?{...o.rad,kipp:o.rad.kipp||0,w:o.rad.seite*1.1,nw:o.rad.nick||0,nick:0}:null,kt:0};for(const h of f.hals)h.visible=true;for(const k in f.teile)f.teile[k].visible=true;if(f.helm)f.helm.visible=true}
const boden=(x,z)=>H(x+wg.position.x,-(z+wg.position.z))-wg.position.y,fest=(x,z)=>zelle(x+wg.position.x,-(z+wg.position.z))&16;
function puppe(dt){const{P,A,R}=Z;Z.rest+=dt;const h=1/120;let mv=0;while(Z.rest>=h){Z.rest-=h;Z.t+=h;const schutz=Z.t<.55?1:0;mv=0;
for(const n of NA){const p=P[n],a=A[n];let vx=(p.x-a.x)*.9985,vy=(p.y-a.y)*.9985-9.81*h*h,vz=(p.z-a.z)*.9985;if(schutz&&n[0]==='h'&&n[1]==='a'){const s=n[2]==='L'?-1:1,q=P.neck,k=26*h*h;vx+=(q.x+Z.vor.x*.45-Z.vor.z*s*.2-p.x)*k;vz+=(q.z+Z.vor.z*.45+Z.vor.x*s*.2-p.z)*k;vy+=(q.y-.3-p.y)*k}a.copy(p);p.x+=vx;p.y+=vy;p.z+=vz}
/* Knie nach vorn, Ellenbogen nach hinten */
const up=dd.copy(P.neck).sub(P.hip).clone(),sd=P.ulR.clone().sub(P.ulL),fw=up.cross(sd).normalize();for(const s of S2)for(const[a,b,c,v]of[['ul','ll','ft',1],['ua','la','ha',-1]]){const m=(P[b+s].x-(P[a+s].x+P[c+s].x)/2)*fw.x+(P[b+s].y-(P[a+s].y+P[c+s].y)/2)*fw.y+(P[b+s].z-(P[a+s].z+P[c+s].z)/2)*fw.z;if(m*v<.01){const k=(.01-m*v)*.35*v;P[b+s].addScaledVector(fw,k);P[c+s].addScaledVector(fw,-k*.5);P[a+s].addScaledVector(fw,-k*.5)}}
halten(P,R,7);
for(const n of NA){const p=P[n],a=A[n],r=ra(n);if(fest(p.x,p.z)&&!fest(a.x,a.z)){const fx=fest(p.x,a.z),fz=fest(a.x,p.z);if(fx||!fz){const v=p.x-a.x;p.x=a.x;a.x=p.x+v*.18}if(fz||!fx){const v=p.z-a.z;p.z=a.z;a.z=p.z+v*.18}}
const q=Z.auto;if(q&&q.g.visible){const c=Math.cos(q.h),s=Math.sin(q.h),dx=p.x+wg.position.x-q.x,dy=-(p.z+wg.position.z)-q.y;let u=dx*c+dy*s,w=dx*s-dy*c;const ho=(u>.75?.88:1.4)+(q.z??0)-wg.position.y,ex=2.08+r-Math.abs(u),ew=.88+r-Math.abs(w),eh=ho+r-p.y;if(ex>0&&ew>0&&eh>0){if(eh<ex&&eh<ew)p.y+=eh;else if(ew<ex)w+=Math.sign(w)*ew;else u+=Math.sign(u)*ex;p.x=q.x+u*c+w*s-wg.position.x;p.z=-(q.y+u*s-w*c)-wg.position.z;a.lerp(p,.12)}}
const b=boden(p.x,p.z)+r;if(p.y<b){if(Z.t>.8){a.lerp(p,.05)}const vy=p.y-a.y;p.y=b;a.y=b+vy*.12;const k=n==='ha'||n==='ft'?.2:.09;a.x+=(p.x-a.x)*k;a.z+=(p.z-a.z)*k}mv=Math.max(mv,p.distanceTo(a)/h)}
Z.ruhe=mv<1.1?Z.ruhe+h:0}}
function rad(dt){const r=Z.rad;if(!r)return;if(Z.ph==='fall'||Z.ph==='auf'||Z.ph==='geh'){r.nick+=r.nw*dt;r.nw-=7.5*dt;if(r.nick<0){r.nick=0;r.nw=Math.abs(r.nw)>.9?-r.nw*.25:0}const ende=1.36;r.w+=Math.sign(r.kipp||r.seite)*6.5*Math.sin(Math.max(.12,Math.abs(r.kipp)))*dt;r.kipp+=r.w*dt;if(Math.abs(r.kipp)>ende){r.kipp=ende*Math.sign(r.kipp);r.w=Math.abs(r.w)>.7?-r.w*.24:0}}}
/* liefert false, sobald alles vorbei ist */
function tick(dt,px,py,hd){if(!Z)return false;const f=Z.f;Z.kt+=dt;rad(dt);
if(Z.ph==='fall'){puppe(dt);haut(f,Z.P);if(Z.ruhe>.08&&Z.t>.6||Z.t>1){const{P}=Z,up=P.neck.clone().sub(P.hip),fw=up.clone().cross(P.ulR.clone().sub(P.ulL)).normalize(),bauch=fw.y<.15,d=bauch?1:-1;let h=Math.atan2(-up.z*d,up.x*d);if(Math.hypot(up.x,up.z)<.25)h=Math.atan2(-fw.z,fw.x);Z.h=h;const m=P.hip.clone().lerp(P.neck,bauch?.35:0),x=m.x+wg.position.x,y=-(m.z+wg.position.z);Z.x=x;Z.y=y;const L=n=>{const o=haltung(f,n),q=new T.Matrix4().makeRotationY(h).setPosition(m.x,boden(m.x,m.z),m.z);for(const k of NA)o[k].applyMatrix4(q);return o};Z.S=[P,L(bauch?'vier':'sitz'),L('knie'),L('steh')];Z.D=[.34,.28,.26];Z.i=0;Z.u=-.05;Z.ph='auf'}}
else if(Z.ph==='auf'){Z.u+=dt;while(Z.i<3&&Z.u>=Z.D[Z.i]){Z.u-=Z.D[Z.i];Z.i++}if(Z.i<3){const t=weich(Z.u/Z.D[Z.i]),a=Z.S[Z.i],b=Z.S[Z.i+1],P={};for(const n of NA)P[n]=a[n].clone().lerp(b[n],t);halten(P,Z.R,5);for(const n of NA){const g=boden(P[n].x,P[n].z)+ra(n)*.9;if(P[n].y<g)P[n].y=g}haut(f,P)}
if(Z.i>=3){wg.position.set(Z.x,H(Z.x,Z.y),-Z.y);wg.rotation.y=Z.h;f.gehen(0,0);if(!Z.rad){Z.ph='fertig'}else{Z.ph='geh';Z.gp=0;Z.gv=0}}}
if(Z.ph==='geh'){const s=Math.sin(hd),c=Math.cos(hd),zx=px-s*.55-c*.15,zy=py+c*.55-s*.15,dx=zx-Z.x,dy=zy-Z.y,d=Math.hypot(dx,dy);if(Z.gz===undefined)Z.gz=Z.kt+Math.min(.85,.25+d*.22);const rz=Math.max(.05,Z.gz-Z.kt);Z.gv+=((d>.12?Math.max(1.6,d/rz):0)-Z.gv)*Math.min(1,dt*18);const zh=d>.25?Math.atan2(dy,dx):hd,w=win(zh-Z.h);Z.h+=w*Math.min(1,dt*15);if(d>.05){const q=Math.min(d,Z.gv*dt);Z.x+=dx/d*q;Z.y+=dy/d*q}Z.gp+=Z.gv*dt*3.7699/(.69*Math.max(.12,Math.min(1,Math.abs(Z.gv)/1.2)));wg.position.set(Z.x,H(Z.x,Z.y),-Z.y);wg.rotation.y=Z.h;f.gehen(Z.gp,Z.gv,0,null,0,0,Math.max(0,(Z.gv-1.9)/2.5));if(d<.14&&Math.abs(win(hd-Z.h))<.2||Z.kt>Z.gz+.25){Z.ph='heb';Z.u=0;Z.k0=Z.rad.kipp;Z.A2=welt(f,punkte(f));f.mensch.position.set(0,0,0);RAD.root.add(f.mensch)}}
if(Z.ph==='heb'){Z.u+=dt;const t=weich(Z.u/.5),r=Z.rad;r.nick=0;r.kipp=Z.k0*(1-t);const g=q=>V(...q).applyAxisAngle(V(1,0,0),r.kipp);const l=g([.24,1.03,-.27]),q=g([.24,1.03,-.03]);l.y=Math.max(.3,l.y);q.y=Math.max(.3,q.y);const e=1-t;f.gehen(0,0,0,{L:l,R:q},-.16-.1*e,-.55-.1*e);if(t<1||Z.u<.52){if(e>.02){const P=punkte(f);P.neck.x+=.28*Math.sin(e*2.6);P.kopf.x+=.34*Math.sin(e*2.6);P.neck.y-=.1*e;P.kopf.y-=.12*e;P.uaL.x+=.26*Math.sin(e*2.6);P.uaR.x+=.26*Math.sin(e*2.6);halten(P,Z.R,4);haut(f,P)}}else Z.ph='fertig'}
if(Z.ph==='fertig'){const P=welt(f,punkte(f)),erg={x:Z.x,y:Z.y,h:Z.h,P,rad:!!Z.rad};if(Z.rad)heim.add(f.mensch);else Z.zurueck?.(f);const e=Z.ende;Z=null;e?.(erg);return false}
f.fertig();return true}
const mitte=()=>Z?Z.ph==='fall'?[Z.P.hip.x+wg.position.x,-(Z.P.hip.z+wg.position.z)]:Z.ph==='auf'?[Z.x,Z.y]:[Z.x,Z.y]:null;
/* ---------- weicher Übergang: von Haltung P (Welt) in die gerade gesetzte ---------- */
let B=null;
/* keys(von, ziel, f) liefert Zwischenhaltungen im Bezug der Figur */
const blende=(P,d,keys)=>B={P,d,t:0,keys};
const cr=(a,b,c,d,t)=>{const o=V(),t2=t*t,t3=t2*t;for(const k of['x','y','z'])o[k]=.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);return o};
function nach(f,dt){if(!B)return;B.t+=dt;const t=B.t/B.d;if(t>=1){B=null;return}const Z_=punkte(f);
 if(!B.K){const A=lokal(f,B.P);B.K=[A,...(typeof B.keys==='function'?B.keys(A,Z_,f):[])];B.R=regeln(f.K);f.pose(Z_)}
 const L=[...B.K,Z_],n=L.length-1,x=weich(t*.5+.25*weich(t)+t*.25)*n,i=Math.min(n-1,x|0),u=x-i,P={};
 for(const k of NA)P[k]=cr(L[Math.max(0,i-1)][k],L[i][k],L[i+1][k],L[Math.min(n,i+2)][k],u);
 halten(P,B.R,3);haut(f,P);f.fertig()}
/* Haltung aus Eckwerten: Hüfte, Vorneigung, Blickrichtung, Füße, Hände */
function bau(f,{hip,vor=0,yaw=0,ftL,ftR,haL,haR}){const K=f.K,q=new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw),dir=(x,y,z)=>V(x,y,z).applyQuaternion(q),o={hip:hip.clone()},up=dir(Math.sin(vor),Math.cos(vor),0),l=K.head.distanceTo(K.hip);
 o.neck=o.hip.clone().addScaledVector(up,l);o.kopf=o.neck.clone().addScaledVector(dir(Math.sin(vor*.4),Math.cos(vor*.4),0),.2);
 const ik=(a,c,l1,l2,pol)=>{const d=c.clone().sub(a);let L=d.length();const mx=(l1+l2)*.995;if(L>mx){d.multiplyScalar(mx/L);L=mx}const u=d.clone().normalize(),w=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-w*w)),p=pol.clone().addScaledVector(u,-pol.dot(u)).normalize();return[a.clone().addScaledVector(u,w).addScaledVector(p,h),a.clone().add(d)]};
 for(const[s,z,ft,ha]of[['L',-1,ftL,haL],['R',1,ftR,haR]]){const u=K['ul'+s].clone().sub(K.hip);o['ul'+s]=o.hip.clone().add(dir(u.x,u.y,u.z));const a=K['ua'+s].clone().sub(K.head);o['ua'+s]=o.neck.clone().add(dir(a.x,a.y,a.z));
  const F=ft||o['ul'+s].clone().add(V(0,-.86,0));[o['ll'+s],o['ft'+s]]=ik(o['ul'+s],F,K['ul'+s].distanceTo(K['ll'+s]),K['ll'+s].distanceTo(K['ft'+s]),dir(1,0,z*.08));
  const H_=ha||o['ua'+s].clone().add(dir(.04,-.52,z*.07));[o['la'+s],o['ha'+s]]=ik(o['ua'+s],H_,K['ua'+s].distanceTo(K['la'+s]),K['la'+s].distanceTo(K['ha'+s]),dir(-1,-.3,z*.5))}return o}
/* Aufsteigen: neben das Rad, rechtes Bein hinten herum, Rahmen zwischen die Beine, auf den Sattel */
function radKeys(f,R){const h=R.hip,g=.02+f.K.ftL.y,v=(x,y,z)=>V(x,y,z),bar={haL:R.haL,haR:R.haR};
 return[bau(f,{hip:v(h.x+.14,.95,-.4),vor:.2,ftL:v(h.x+.2,g,-.42),ftR:v(h.x+.08,g,-.28),...bar}),
  bau(f,{hip:v(h.x+.14,.97,-.24),vor:.55,ftL:v(h.x+.24,g,-.32),ftR:v(h.x-.62,h.y+.02,-.06),...bar}),
  bau(f,{hip:v(h.x+.1,Math.max(.9,h.y-.02),-.04),vor:.42,ftL:v(h.x+.24,g,-.3),ftR:v(h.x+.06,g+.04,.3),...bar})]}
const auf=()=>(A,Z_,f)=>radKeys(f,Z_),ab=()=>(A,Z_,f)=>radKeys(f,A).reverse();
/* Ins Auto: Rücken zum Sitz, Po voran, dann die Beine herein. Bezug: Fahrerfigur, Tür bei -z */
function autoKeys(f,S,boden){const h=S.hip,g=boden+f.K.ftL.y,v=(x,y,z)=>V(x,y,z),R=Math.PI/2;
 return[bau(f,{hip:v(h.x+.12,boden+.93,h.z-.7),yaw:Math.PI,ftL:v(h.x+.14,g,h.z-.58),ftR:v(h.x+.1,g,h.z-.84)}),
  bau(f,{hip:v(h.x+.06,boden+.9,h.z-.55),yaw:R,ftL:v(h.x-.06,g,h.z-.62),ftR:v(h.x+.2,g,h.z-.62)}),
  bau(f,{hip:v(h.x,h.y+.03,h.z-.24),vor:.5,yaw:R,ftL:v(h.x-.08,g,h.z-.66),ftR:v(h.x+.2,g,h.z-.66)}),
  bau(f,{hip:v(h.x,h.y+.01,h.z-.04),vor:.25,yaw:R*.45,ftL:v(h.x+.3,h.y-.12,h.z-.34),ftR:v(h.x+.4,g+.12,h.z-.62),haL:S.haL,haR:S.haR})]}
/* In den Bus: zwei Stufen hinauf, in den Gang, auf den Fahrersitz. Tür bei +z */
function busKeys(f,S){const h=S.hip,y=f.K.ftL.y,v=(x,y,z)=>V(x,y,z),st=(x,b,z,yaw,a)=>bau(f,{hip:v(x,b+.93,z),yaw,vor:.08,ftL:v(x-.1*Math.sin(yaw)+(a?-.14:.1)*Math.cos(yaw),b+y+(a?0:.14),z+(a?-.16:.1)),ftR:v(x+.1*Math.sin(yaw)+(a?.1:-.14)*Math.cos(yaw),b+y+(a?.14:0),z+(a?.1:-.16))}),X0=h.x+.9,R=Math.PI/2;
 /* Straße -.24, Stufe -.04, Wagenboden .08 unter bzw. über dem Bezug der Figur */
 return[st(X0,-.24,2.75,R,1),st(X0,-.04,2.15,R,0),st(X0,.08,1.55,R,1),st(X0-.15,.08,.95,R,0),st(h.x+.35,.08,.55,R*1.4,1),bau(f,{hip:v(h.x+.14,.93,h.z+.14),vor:.3,ftL:v(h.x+.34,y+.08,h.z-.06),ftR:v(h.x+.34,y+.08,h.z+.22)})]}
return{keys:{auf,ab,auto:(A,Z_,f,g)=>autoKeys(f,Z_,g),autoRaus:(A,Z_,f,g)=>autoKeys(f,A,g).reverse(),bus:(A,Z_,f)=>busKeys(f,Z_),busRaus:(A,Z_,f)=>busKeys(f,A).reverse()},nach,los,tick,aktiv:()=>!!Z,phase:()=>Z?.ph,rad:()=>Z?.rad||null,mitte,punkte:f=>welt(f,punkte(f)),blende,blendet:()=>!!B,dann:f=>{if(Z)Z.ende=f},zurueck:f=>{if(Z)Z.zurueck=f},ab:()=>{if(!Z)return;const f=Z.f;if(Z.rad)heim.add(f.mensch);else Z.zurueck?.(f);Z=null},wg}}
