/* Königsweg nach Fotos: elliptischer Steg über dem Königsstuhl, schräger Mast mit Seilen, darunter der Kreidefelsen */
import{ORT}from'./ortk.js';
export function skywalk(X){if(ORT!=='koenigsstuhl')return null;const{T,H0,PLAT}=X,
w=.52,c=Math.cos(w),s=Math.sin(w),a=34,b=17,M=[95,45],E=[M[0]-c*a,M[1]-s*a],deck=Math.max(-7,H0(E[0],E[1])+.25),
P=(t,r=0)=>{const u=Math.cos(t)*(a+r),v=Math.sin(t)*(b+r);return[M[0]+c*u-s*v,M[1]+s*u+c*v]},
ort=(x,y)=>{const u=(x-M[0])*c+(y-M[1])*s,v=-(x-M[0])*s+(y-M[1])*c;return{q:Math.hypot(u/a,v/b),u,v}};
PLAT.push((x,y)=>{if(Math.hypot(x-M[0],y-M[1])>a+3)return null;const o=ort(x,y),d=Math.abs(o.q-1)*Math.hypot(o.u,o.v)/(o.q||1);return d<1.7?deck:null});
X.KAHL=(x,y)=>Math.hypot(x-M[0],y-M[1])<a+9;
return{deck,E,bauen(feld,lack){const stahl=lack({roughness:.45,metalness:.55}),boden=lack({roughness:.8}),kreide=lack({roughness:.96,flatShading:true,side:T.DoubleSide}),f=feld(stahl,M[0],M[1]),g=feld(boden,M[0],M[1]),k=feld(kreide,M[0],M[1]),
V=([x,y],h)=>[x,h,-y],v3=q=>new T.Vector3(...q),N=96;
for(let i=0;i<N;i++){const t=i/N*6.283,u=(i+1)/N*6.283,A=V(P(t,-1.6),deck),B=V(P(t,1.6),deck),C=V(P(u,1.6),deck),D=V(P(u,-1.6),deck),farbe=new T.Color(i%2?0x9c9e9b:0x8f918f);
g.tri(v3(A),v3(B),v3(C),farbe);g.tri(v3(A),v3(C),v3(D),farbe);
for(const r of[-1.62,1.62]){const p=V(P(t,r),deck),q=V(P(u,r),deck);f.rohr([p[0],deck-.22,p[2]],[q[0],deck-.22,q[2]],.24,0x6f7477,.24,6);f.rohr([p[0],deck+1.12,p[2]],[q[0],deck+1.12,q[2]],.05,0xd4d8da,.05,6);f.rohr(p,[p[0],deck+1.12,p[2]],.035,0x9aa0a3,.035,5);for(const h of[.3,.55,.82])f.rohr([p[0],deck+h,p[2]],[q[0],deck+h,q[2]],.012,0xb9bec0,.012,3)}}
/* Mast, zum Land geneigt, und Tragseile */
const fuss=[M[0]-c*(a+9),M[1]-s*(a+9)],fh=H0(fuss[0],fuss[1])-1,spitze=[M[0]-c*(a+15),M[1]-s*(a+15)],top=deck+32;
f.rohr(V(fuss,fh),V(spitze,top),.75,0xc9ced1,.38,14);for(let i=6;i<N-4;i+=6){f.rohr(V(spitze,top-.4),V(P(i/N*6.283,1.62),deck+.05),.045,0x55595c,.045,4)}
for(const q of[-9,9]){const p=[fuss[0]-c*18-s*q,fuss[1]-s*18+c*q];f.rohr(V(spitze,top),V(p,H0(...p)),.07,0x55595c,.07,5)};
/* Kreidefelsen unter dem vorderen Teil */
const K=[M[0]+c*12,M[1]+s*12],unten=H0(K[0],K[1])-30,oben=deck-3.5,R=56,S=22,schicht=[];
let z=7;const rnd=()=>(z=(z*16807)%2147483647)/2147483647,rinne=[...Array(R)].map((_,i)=>.82+.2*Math.abs(Math.sin(i*.55))+.14*rnd());
for(let j=0;j<=S;j++){const q=j/S,h=unten+(oben-unten)*q,r=10+13*Math.pow(1-q,1.6)-(j===S?3.5:0),ring=[];for(let i=0;i<R;i++){const t=i/R*6.283,rr=r*rinne[i]*(.94+.12*rnd());ring.push(v3([K[0]+Math.cos(t)*rr,h+(j&&j<S?(rnd()-.5)*2.4:0),-(K[1]+Math.sin(t)*rr)]))}schicht.push(ring)}
const weiss=new T.Color(0xd9d6ca),grau=new T.Color(0xb3ae9d),gruen=new T.Color(0x74804e);
for(let j=0;j<S;j++)for(let i=0;i<R;i++){const n=(i+1)%R,A=schicht[j][i],B=schicht[j][n],C=schicht[j+1][n],D=schicht[j+1][i],
fa=weiss.clone().lerp(grau,Math.max(0,(1-rinne[i])*3+rnd()*.3-.05));if(j>S-3&&rnd()<.45||j<3&&rnd()<.5)fa.lerp(gruen,.7);else if(j%5===2)fa.lerp(grau,.35);k.tri(A,B,C,fa);k.tri(A,C,D,fa)}
const mitte=v3([K[0],oben+2,-K[1]]);for(let i=0;i<R;i++)k.tri(schicht[S][i],schicht[S][(i+1)%R],mitte,new T.Color(0x6f7f45))}}}
