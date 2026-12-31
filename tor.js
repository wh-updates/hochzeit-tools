/* Mönchguter Tor über der B 196 zwischen Sellin und Baabe: Grundriss und Dachhöhen aus den amtlichen LoD2-Daten,
   Holzaufbau und die vier Figuren (Bäuerin, Fischer, Mönch, Ritter) frei nach Beschreibung */
import{ORT}from'./ortk.js';
const LAGE={baabe:[-644.4,278.5],sellin:[449.6,-2078.5]};
export function moenchgutTor(X,netz){const L=LAGE[ORT];if(!L)return;const{T,sc,H0}=X,[mx,my]=L,a=.276,c=Math.cos(a),s=Math.sin(a),z=H0(mx,my),n=netz(T),r=netz(T),
P=(u,v)=>[mx+c*u-s*v,my+s*u+c*v],b=(u,v,h,lu,ho,lv,f,rz=0)=>{const[x,y]=P(u,v);n.box(x,z+h,-y,lu,ho,lv,f,a,rz)},V=(u,v,h)=>{const[x,y]=P(u,v);return new T.Vector3(x,z+h,-y)};
const holz=0x5a3d26,hell=0x8a6440,dunkel=0x3a281a,TR=6.1,FI=8.7;
for(const q of[-1,1]){
/* Seitenhäuschen: Sockel, Bretterwand, Eckpfosten */
b(q*6.65,0,.25,4.2,1.1,6.5,0x8d8577);b(q*6.65,0,3.45,4,5.4,6.3,hell);
for(const u of[4.62,6.65,8.68])for(const v of[-3.18,3.18])b(q*u,v,3.4,.3,5.5,.3,holz);
for(const v of[-3.17,3.17]){for(let k=0;k<13;k++)b(q*(4.9+k*.292),v,3.45,.035,5.3,.04,dunkel);b(q*6.65,v*1.005,.95,4.1,.22,.24,holz);b(q*6.65,v*1.005,3.3,4.1,.22,.24,holz)}
for(let k=0;k<20;k++)b(q*8.66,-2.9+k*.305,3.45,.04,5.3,.035,dunkel);
/* Kopfbänder zur Durchfahrt */
for(const v of[-3.18,0,3.18]){b(q*3.72,v,4.35,2.1,.26,.26,holz,q*-.72)}
/* Figur auf Sockel, je eine an jeder Ecke der Durchfahrt */
for(const v of[-1,1]){const F=q<0?v<0?'m':'r':v<0?'b':'f',u=q*6.65,w=v*3.75,k={m:0x5b4632,r:0x7f8489,b:0x74402f,f:0x3c5468}[F],kr=(h0,h1,r0,r1,f,g=10)=>{const A=V(u,w,h0),B=V(u,w,h1);n.rohr([A.x,A.y,A.z],[B.x,B.y,B.z],r0,f,r1,g)};
kr(-.2,.7,.42,.38,0x9a7a52);kr(.7,1.75,F==='b'?.44:.34,.24,k);kr(1.75,2.15,.26,.17,k);kr(2.12,2.42,.12,.12,0xc89f7a);
if(F==='m'){kr(2.1,2.58,.2,.07,0x4a3928)}else if(F==='b'){kr(2.32,2.56,.17,.09,0xe8e2d2)}else if(F==='f'){kr(2.38,2.46,.24,.24,0xd8b23c);kr(2.44,2.6,.14,.1,0xd8b23c)}else{kr(2.2,2.58,.16,.08,0x9aa0a5);b(u+.33,w,1.6,.05,1.7,.05,0x9aa0a5)}
b(u-.27,w,1.72,.12,.62,.16,k,.12);b(u+.27,w,1.72,.12,.62,.16,k,-.12)}}
/* Balken und Giebelfeld über der Straße: lichte Höhe 5 m */
for(const v of[-3.18,0,3.18])b(0,v,5.25,9.5,.42,.36,holz);for(const v of[-3.18,3.18]){b(0,v,5.8,9.3,.75,.14,hell);b(0,v,6.12,17.9,.26,.34,holz)}b(0,0,6.1,17.6,.08,6.3,dunkel);
/* Reetdach mit abgewalmten Enden, Überstand rundum */
const R=new T.Color(0x7c6a4e),R2=new T.Color(0x6d5c43),e=.55,E=[[-8.8-e,-3.3-e],[8.8+e,-3.3-e],[8.8+e,3.3+e],[-8.8-e,3.3+e]],t=TR-.15,A=V(-7.6,0,FI),B=V(7.6,0,FI),Q=E.map(([u,v])=>V(u,v,t)),D=E.map(([u,v])=>V(u,v,t-.32));
r.tri(Q[0],Q[1],B,R);r.tri(Q[0],B,A,R);r.tri(Q[2],Q[3],A,R);r.tri(Q[2],A,B,R);r.tri(Q[1],Q[2],B,R2);r.tri(Q[3],Q[0],A,R2);
for(let i=0;i<4;i++){const j=(i+1)%4;r.tri(D[i],D[j],Q[j],R2);r.tri(D[i],Q[j],Q[i],R2)}r.tri(D[0],D[2],D[1],R2);r.tri(D[0],D[3],D[2],R2);
{const[x,y]=P(0,0);r.box(x,z+FI+.02,-y,15.6,.26,.7,0x5e4f3a,a)}
const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide});for(const g of[n,r]){const o=new T.Mesh(g.bau(),m);o.castShadow=o.receiveShadow=true;sc.add(o)}}
