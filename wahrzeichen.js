import{ORT}from'./ortk.js';
/* Wahrzeichen nach Fotos: Zierrat auf den amtlichen LoD2-Wänden (Theater, Orangerie, Marstall, Schlosskirche, Bahnhof, Obelisk) */
export const WZ=ORT?({binz:{588:'kurhaus',142:'ziegelkirche'},granitz:{3:'jagdschloss'},spyker:{25:'spyker'},ranzow:{44:'ranzow'},altefaehr:{444:'ziegelkirche'},wiek:{295:'ziegelkirche'},bergen:{2157:'ziegelkirche'},garz:{75:'ziegelhaus',78:'ziegelhaus'}}[ORT]||{}):{2745:'bahnhof',1117:'theater',1114:'orangerie',866:'marstall',1209:'kirche',2489:'bahnhof'};
/* neu berechnete Orte bringen ihre Nummern selbst mit */
export function ladeWZ(D){if(!D.WZ)return;for(const k in WZ)delete WZ[k];Object.assign(WZ,D.WZ)}
export const WZ_FARBE={jagdschloss:['#ecd9a8','#6d6f70'],spyker:['#a8332a','#5f7268'],ranzow:['#f4f1ea','#a5432e'],ziegelkirche:['#b56a52','#9c4232'],ziegelhaus:['#b06048','#a5432e'],kurhaus:['#f6f0dc','#a5432e'],theater:['#f3f1ea'],orangerie:['#f1eee4'],marstall:['#a9583e','#8f3f2b'],kirche:['#fbf0cc'],bahnhof:['#a34f39','#4c4a4e']};

export function wahrzeichen(X,netz,glas){if(ORT&&!Object.keys(WZ).length)return()=>false;const{T,D,H}=X,V=(x,y,h)=>new T.Vector3(x,h,-y),W=new Map(),glow=netz(T),stein=netz(T);
/* Wände je Gebäude: Anfang, Richtung, Außenseite, Breite, Höhe */
for(const i in WZ){const l=[],z0=D.BZ[i];for(const[t,R]of D.B[i]){if(t!=='W')continue;const r=R[0],p=[];for(let k=0;k<r.length;k+=3)p.push([r[k]/10,r[k+1]/10,r[k+2]/10]);let nx=0,ny=0;p.forEach((a,k)=>{const b=p[(k+1)%p.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0])});const n=Math.hypot(nx,ny);if(!n)continue;nx/=n;ny/=n;const ux=-ny,uy=nx;let u0=1e9,u1=-1e9,h1=0,h0=1e9,A;for(const a of p){const u=a[0]*ux+a[1]*uy;if(u<u0){u0=u;A=a}u1=Math.max(u1,u);h1=Math.max(h1,a[2]);h0=Math.min(h0,a[2])}const b=u1-u0,mx=A[0]+ux*b/2,my=A[1]+uy*b/2;l.push({x:A[0],y:A[1],ux,uy,nx,ny,b,h1,h0,mx,my,g:Math.max(z0,H(mx+nx*.6,my+ny*.6)),z0,i:+i})}W.set(WZ[i],[...(W.get(WZ[i])||[]),...l])}
const nahWand=(x,y)=>{for(const l of W.values())for(const w of l){const dx=x-w.x,dy=y-w.y,u=dx*w.ux+dy*w.uy,o=dx*w.nx+dy*w.ny;if(u>-1&&u<w.b+1&&Math.abs(o)<1.3)return true}return false};
/* Bauteile in Wandkoordinaten: u entlang, h über Boden, o vor der Wand */
const P=(w,u,h,o)=>V(w.x+w.ux*u+w.nx*o,w.y+w.uy*u+w.ny*o,w.g+h),ry=w=>Math.atan2(w.uy,w.ux),box=(w,u,h,o,b,hh,t,k,rz=0,n=stein)=>n.box(w.x+w.ux*u+w.nx*o,w.g+h,-(w.y+w.uy*u+w.ny*o),b,hh,t,k,ry(w),rz);
const C=k=>new T.Color(k);
/* Rundbogenfenster mit Gewände und Sprossen */
function bogen(w,u,h,b,hh,rahmen=0xeeeae0,tor){const r=b/2,gr=C(tor?0x5a3d28:0x26323b),n=tor?stein:glow,o=.04,pt=[[u-r,h],[u+r,h]];for(let i=0;i<=8;i++){const a=i/8*Math.PI;pt.push([u+Math.cos(a)*r,h+hh-r+Math.sin(a)*r])}for(let i=1;i<pt.length-1;i++)n.tri(P(w,...pt[0],o),P(w,...pt[i],o),P(w,...pt[i+1],o),gr);
for(const s of[-1,1])box(w,u+s*(r+.06),h+(hh-r)/2,.07,.14,hh-r,.14,rahmen);box(w,u,h-.08,.1,b+.4,.14,.22,rahmen);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI;box(w,u+Math.cos(a)*(r+.06),h+hh-r+Math.sin(a)*(r+.06),.07,(r+.1)*.42,.14,.14,rahmen,a+Math.PI/2)}
box(w,u,h+hh/2,.06,.06,hh,.04,rahmen);for(let k=1;k<=Math.floor((hh-r)/.9);k++)box(w,u,h+k*(hh-r)/Math.floor((hh-r)/.9),.06,b,.05,.04,rahmen)}
const reihe=(w,abst,f,rand=.8)=>{const n=Math.floor((w.b-2*rand)/abst);for(let i=0;i<n;i++)f(w.b/2+(i-(n-1)/2)*abst,i,n)};
const sims=(w,h,t,k=0xf6f4ee,hh=.25)=>box(w,w.b/2,h,t/2,w.b+t,hh,t,k);
const fest=X.wz=[];const saeule=(x,y,g,h,r,k=0xf4f2ec)=>{fest.push([x,y,r*1.1]);stein.rohr([x,g,-y],[x,g+h,-y],r,k,r*.82,14);stein.box(x,g+.12,-y,r*2.6,.24,r*2.6,k).box(x,g+h+.1,-y,r*2.5,.2,r*2.5,k)};
const gewand=new T.LatheGeometry([[0,0],[.3,0],[.27,.16],[.2,.45],[.155,.72],[.185,.92],[.21,1.02],[.13,1.12],[.065,1.17],[0,1.18]].map(p=>new T.Vector2(...p)),12),kopf=new T.SphereGeometry(.12,10,8),dutt=new T.SphereGeometry(.07,8,6),M4=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
const statue=(x,y,h,k=0xe8e4da)=>{const Z=-y,f=h+.3,d=(x*7+y*3|0)&1?1:-1;stein.box(x,h+.08,Z,.66,.16,.66,k).box(x,h+.23,Z,.5,.14,.5,k).geo(gewand,M4(x,f,Z),k).geo(kopf,M4(x,f+1.29,Z),k).geo(dutt,M4(x-.06*d,f+1.37,Z),k);
stein.rohr([x+.19*d,f+1,Z],[x+.34*d,f+.82,Z+.06],.055,k,.045,6).rohr([x+.34*d,f+.82,Z+.06],[x+.3*d,f+1.12,Z+.14],.045,k,.035,6).rohr([x-.19*d,f+1,Z],[x-.25*d,f+.68,Z+.04],.055,k,.045,6).rohr([x-.25*d,f+.68,Z+.04],[x-.17*d,f+.5,Z+.12],.045,k,.035,6)};
/* andere Orte: hohe Kirchenfenster und Zinnen auf den Schlosstürmen */
if(ORT){const kirche=W.has('ziegelkirche');
for(const w of W.get('ziegelkirche')||[]){if(w.b<3.5||w.h0>3||w.h1<5)continue;const h=Math.min(w.h1,13);reihe(w,3.4,u=>bogen(w,u,1.3,Math.min(1.3,w.b*.4),h-2.6,0xe6d6c0));sims(w,.35,.16,0x8a6a5a,.7)}
for(const w of[...(W.get('jagdschloss')||[])]){if(w.h1<12||w.b<.8)continue;const n=Math.max(1,Math.round(w.b/1.5));for(let i=0;i<n;i++)box(w,(i+.5)*w.b/n,w.h1+.35,-.18,w.b/n*.55,.75,.4,0xecd9a8);sims(w,w.h1-.35,.22,0xc9a86a,.3)}
/* Kurhaus Binz: Rundbogen im Erdgeschoss, Fensterachsen und Gesimse darüber */
for(const w of W.get('kurhaus')||[]){if(w.b<2.2||w.h0>3)continue;const n=Math.min(6,Math.floor((w.h1-.6)/3.4));if(n<1)continue;reihe(w,3,u=>{bogen(w,u,.8,1.5,2.6,0xfdfaf0);for(let k=1;k<n;k++)bogen(w,u,.9+k*3.4,1.15,1.9,0xfdfaf0)},.5);sims(w,3.8,.22,0xfdfaf0,.3);sims(w,n*3.4+.5,.4,0xfdfaf0,.4);sims(w,.35,.14,0xbdb4a0,.7);for(let i=0;i<=Math.floor(w.b/6);i++){const u=Math.min(w.b-.2,.2+i*6);box(w,u,(n*3.4+.5)/2,.08,.34,n*3.4+.5,.16,0xfdfaf0)}}
for(const n of[stein,glow]){const o=new T.Mesh(n.bau(),new T.MeshStandardMaterial({vertexColors:true,roughness:n===glow?.15:.85,side:T.DoubleSide}));o.castShadow=X.Q>0;o.receiveShadow=true;X.sc.add(o)}
return kirche?nahWand:()=>false}
/* ---------- Theater: Säulenvorhalle mit Giebel, Rundbogenreihen ---------- */
{const l=W.get('theater'),vorn=l.filter(w=>w.ny<-.8&&w.h1<12);
if(vorn.length){const w=vorn.reduce((a,b)=>b.b>a.b?b:a),m=w.b/2,pb=11.4;for(let i=0;i<3;i++)box(w,m,.08+i*.16,2.4-i*.3,pb+1.4-i*.4,.17,3-i*.4,0xc9c4b8);
for(const u of[-4.8,-1.65,1.65,4.8]){const p=P(w,m+u,0,2.6);saeule(p.x,-p.z,w.g+.5,6.6,.46)}
box(w,m,7.75,1.5,pb,1,3,0xf4f2ec);box(w,m,8.35,1.6,pb+.5,.2,3.3,0xfaf8f2);
const k=C(0xf3f1ea),A=P(w,m-pb/2,8.45,3),B=P(w,m+pb/2,8.45,3),S_=P(w,m,11,3),A_=P(w,m-pb/2,8.45,.1),B_=P(w,m+pb/2,8.45,.1),S2=P(w,m,11,.1),dk=C(0x6b6d70);stein.tri(A,B,S_,k);stein.tri(A,S_,S2,dk);stein.tri(A,S2,A_,dk);stein.tri(B,B_,S2,dk);stein.tri(B,S2,S_,dk);
for(const[u,h]of[[-pb/2,8.5],[0,11],[pb/2,8.5]]){const p=P(w,m+u,h,2.7);statue(p.x,-p.z,w.g+h)}
for(const u of[-3.2,0,3.2])bogen(w,m+u,.5,1.7,3.8,0xf6f4ee,true)}
for(const w of l){if(w.b<6||w.h0>3)continue;sims(w,4.9,.18);sims(w,Math.min(w.h1,9.2),.45,0xf6f4ee,.35);if(!vorn.includes(w)){reihe(w,3,u=>{bogen(w,u,1,1.3,2.7);bogen(w,u,5.6,1.3,2.5)})}else if(w.b<11)reihe(w,3,u=>{bogen(w,u,1.1,1.2,2.6);bogen(w,u,5.6,1.2,2.4)},1.2);
if(w.h1>13){reihe(w,1.7,(u,i,n)=>bogen(w,u,9.9,.9,1.5+.5*(1-Math.abs(i-(n-1)/2)/n*2)),w.b*.24);const p=P(w,w.b/2,0,-.2);statue(p.x,-p.z,w.g+w.h1-.2)}}}
/* ---------- Orangerie: hohe Rundbogenfenster, achteckiger Pavillon ---------- */
{for(const w of W.get('orangerie')){if(w.b<5||w.h0>3)continue;const hoch=Math.min(6.2,w.h1-2);reihe(w,2.7,u=>bogen(w,u,.7,1.9,hoch),.5);for(let i=0;i<=Math.floor((w.b-1)/2.7);i++){const u=w.b/2+(i-Math.floor((w.b-1)/2.7)/2)*2.7;if(u>.2&&u<w.b-.2)box(w,u,(hoch+1)/2,.09,.28,hoch+1,.18,0xf8f6f0)}sims(w,hoch+1.25,.35,0xf8f6f0,.45);sims(w,.35,.12,0xbcb6a8,.7)}
const e=W.get('orangerie').filter(w=>w.ux!==0&&w.nx<-.9&&w.h0<3).sort((a,b)=>a.mx-b.mx)[0];if(e){const cx=e.mx-3.2,cy=e.my,g=H(cx,cy),R_=4.2;fest.push([cx,cy,R_*.95]);stein.geo(new T.CylinderGeometry(R_,R_,11,8),new T.Matrix4().makeRotationY(Math.PI/8).setPosition(cx,g+5.5,-cy),0xf1eee4).geo(new T.CylinderGeometry(R_+.35,R_+.35,.4,8),new T.Matrix4().makeRotationY(Math.PI/8).setPosition(cx,g+11.1,-cy),0xf8f6f0).geo(new T.CylinderGeometry(R_+.2,R_+.2,.3,8),new T.Matrix4().makeRotationY(Math.PI/8).setPosition(cx,g+7,-cy),0xf8f6f0).geo(new T.ConeGeometry(R_,1.6,8),new T.Matrix4().makeRotationY(Math.PI/8).setPosition(cx,g+12.1,-cy),0x6b6d70);
for(let k=0;k<8;k++){const a=k*Math.PI/4,ap=R_*Math.cos(Math.PI/8),s=2*R_*Math.sin(Math.PI/8),nx=Math.cos(a),ny=Math.sin(a),w={x:cx+nx*ap+ny*s/2,y:cy+ny*ap-nx*s/2,ux:-ny,uy:nx,nx,ny,b:s,g};bogen(w,s/2,.7,1.8,5.6);bogen(w,s/2,7.8,1.3,2.5)}}}
/* ---------- Marstall: Backstein mit Lisenen, weiße Giebel ---------- */
{const l=W.get('marstall'),lang=Math.max(...l.map(w=>w.b));for(const w of l){if(w.b<4||w.h0>3)continue;const tr=Math.max(2.5,Math.min(w.h1,5.5));if(w.b<lang*.45){const A=P(w,0,0,.02),B=P(w,w.b,0,.02),E=P(w,w.b,tr,.02),F=P(w,0,tr,.02),k=C(0xeeebe2);stein.tri(A,B,E,k);stein.tri(A,E,F,k);if(w.h1>tr+1.5){stein.tri(F,E,P(w,w.b/2,w.h1-.15,.02),k);bogen(w,w.b/2,tr+.3,1,1.6)}reihe(w,2.6,(u,i,n)=>bogen(w,u,i===(n>>1)?.1:1.2,1.2,i===(n>>1)?3.4:2.4,0xd8d3c6,i===(n>>1)))}else{reihe(w,3.3,u=>{bogen(w,u,1.1,1.5,Math.min(3.2,tr-1.6));box(w,u+1.65,tr/2,.08,.45,tr,.16,0x93452f)})}sims(w,tr,.3,0xd9d2c2,.3);sims(w,.3,.12,0x8a857a,.6)}}
/* ---------- Schlosskirche: Rundbögen in zwei Zonen, Turm, Brüstung ---------- */
{for(const w of W.get('kirche')){if(w.b<4)continue;if(w.h0<3){const tief=Math.min(w.h1,12.6);reihe(w,3.6,u=>{bogen(w,u,1.2,1.6,3.4,0xf6f1e2);bogen(w,u,6.4,1.8,4.6,0xf6f1e2)},.6);sims(w,5.5,.25,0xf6f1e2);sims(w,tief-.2,.5,0xf6f1e2,.45);sims(w,.4,.15,0xb8b0a0,.8)}
if(w.h1>20&&w.h1<23&&w.b>12&&Math.abs(w.nx)>.8){reihe(w,3.4,u=>bogen(w,u,14.2,1.5,4,0xf6f1e2));sims(w,21.6,.4,0xf6f1e2,.35)}
if(w.h1>26){bogen(w,w.b/2,14,1.6,3.6,0xf6f1e2);for(const u of[-1.6,0,1.6])bogen(w,w.b/2+u,22.6,1,2.8,0xf6f1e2);sims(w,21.8,.45,0xf6f1e2,.4);sims(w,w.h1,.5,0xf6f1e2,.35);for(let u=.3;u<w.b;u+=.55)box(w,u,w.h1+.5,0,.18,.7,.18,0xf6f1e2);sims(w,w.h1+.95,.3,0xf6f1e2,.15)}}
const t=W.get('kirche').filter(w=>w.h1>26&&w.ny>.8)[0]||W.get('kirche').find(w=>w.h1>26);if(t){const cx=t.mx-t.nx*3.2,cy=t.my-t.ny*3.2,h=t.z0+28.2;stein.rohr([cx,h,-cy],[cx,h+2.4,-cy],.09,0x3d3a36).box(cx,h+1.8,-cy,1,.14,.14,0xc9a84a)}}
/* ---------- Bahnhof: Backstein, helle Bögen, Schild, Türmchen ---------- */
{const l=W.get('bahnhof');for(const w of l){if(w.b<4||w.h0>3)continue;const tr=Math.min(w.h1,5.4);reihe(w,2.5,(u,i,n)=>{const tuer=i===(n>>1)&&w.b>8;bogen(w,u,tuer?.1:1,1.3,tuer?3:2.3,0xd9cdb4,tuer);if(w.h1>7)bogen(w,u,5.9,.9,1.5,0xd9cdb4)},.4);sims(w,tr-.1,.25,0xd9cdb4,.2);sims(w,tr-.45,.12,0x7d3a2a,.3);sims(w,.35,.12,0x6f6a62,.7)}
const t=l.find(w=>w.h1>10);if(t){const cx=t.mx-t.nx*2,cy=t.my-t.ny*2,g=t.g;stein.box(cx,g+6,-cy,3.8,12,3.8,0xa34f39,ry(t)).box(cx,g+12.1,-cy,4.3,.3,4.3,0xd9cdb4,ry(t)).geo(new T.ConeGeometry(2.9,3.4,4),new T.Matrix4().makeRotationY(Math.PI/4+ry(t)).setPosition(cx,g+13.9,-cy),0x45474b);for(let k=0;k<4;k++){const a=ry(t)+k*Math.PI/2,nx=Math.cos(a),ny=Math.sin(a),w={x:cx+nx*1.91+ny*1.9,y:cy+ny*1.91-nx*1.9,ux:-ny,uy:nx,nx,ny,g};bogen(w,1.9,9.4,1,1.8,0xd9cdb4)}}
for(const w of l.filter(w=>w.b>9&&w.h0<3&&w.h1<6.5).slice(0,4)){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#f4f1e8';g.fillRect(0,0,512,128);g.strokeStyle='#222';g.lineWidth=8;g.strokeRect(10,10,492,108);g.fillStyle='#161616';g.font='700 84px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Putbus',256,68);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.8,.7),new T.MeshStandardMaterial({map:tx,roughness:.6})),p=P(w,w.b/2,3.9,.2);m.position.copy(p);m.rotation.y=Math.atan2(w.nx,-w.ny);X.sc.add(m)}}
/* ---------- Obelisk: Inschrifttafeln und Kettenpfosten ---------- */
{const h=H(0,0);for(let k=0;k<4;k++){const a=k*Math.PI/2;stein.box(Math.cos(a)*1.48,h+2,-Math.sin(a)*1.48,.06,1.2,1.7,0x55524c,a)}for(let k=0;k<16;k++){const a=k/16*6.283,b=(k+1)/16*6.283,x=Math.cos(a)*4.6,y=Math.sin(a)*4.6,g=H(x,y),x2=Math.cos(b)*4.6,y2=Math.sin(b)*4.6,g2=H(x2,y2),mx=(x+x2)/2,my=(y+y2)/2,mh=(g+g2)/2+.45;fest.push([x,y,.12]);stein.rohr([x,g,-y],[x,g+.7,-y],.11,0x8d877c,.09,8).rohr([x,g+.62,-y],[mx,mh,-my],.025,0x2a2c2e,.025,5).rohr([mx,mh,-my],[x2,g2+.62,-y2],.025,0x2a2c2e,.025,5)}}
const mesh=(n,m)=>{const o=new T.Mesh(n.bau(),m);o.castShadow=X.Q>0;o.receiveShadow=true;X.sc.add(o)};
mesh(stein,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));
const gm=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.2,envMapIntensity:1.6,side:T.DoubleSide,emissive:0xffc978,emissiveIntensity:0});mesh(glow,gm);X.beiLicht.push(n=>gm.emissiveIntensity=n*.16);
return nahWand}
