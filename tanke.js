import{ORT}from'./ortk.js';
/* Tanke!Putbus, Bahnhofstraße 15a: nach Luftbildern (geschwungenes Dach auf Stahlstreben, Glas-Shop mit Tonnendach, Preismast) */
import {netz} from './stadt.js';
const O=[340.7,55.8],U=[.0692,.9976],V=[.9976,-.0692],an=(u,v)=>[O[0]+U[0]*u+V[0]*v,O[1]+U[1]*u+V[1]*v],lokal=(x,y)=>[(x-O[0])*U[0]+(y-O[1])*U[1],(x-O[0])*V[0]+(y-O[1])*V[1]];
export const TANKE={tuer:an(21,8.1),saeule:an(20,3.2),innen:(x,y)=>{if(ORT)return false;const[u,v]=lokal(x,y);return u>-3&&u<47&&v>-1&&v<15}};
const PUMPEN=[10,20,30];
export function tankeSperren(GR){if(ORT)return;const fuer=(u0,u1,v0,v1,bit)=>{for(let u=u0;u<=u1;u+=.45)for(let v=v0;v<=v1;v+=.45){const[x,y]=an(u,v),i=Math.floor(x+1900),j=Math.floor(y+2100),k=j*3800+i;GR[k]=bit>0?GR[k]|bit:bit<0?GR[k]&~7|2:GR[k]&~(16|32|128|8)}};
fuer(-1,46,-.3,13.4,0);fuer(-6,46,-.6,13.4,-1);fuer(2,44,9.3,14,16);fuer(7,39,.2,.5,16);for(const u of PUMPEN)fuer(u-.6,u+.6,4.2,4.8,16);fuer(-7.4,-7,9,9.6,16)}
export function baueTanke(X){if(ORT)return;const{T,sc,H,Q}=X,n=netz(T),glas=netz(T),boden=netz(T),Z=H(...an(22,5)),f=a=>new T.Color(a),V3=(u,y,v)=>{const[x,n_]=an(u,v);return new T.Vector3(x,Z+y,-n_)},P=(u,y,v)=>V3(u,y,v).toArray();
const quad=(N,a,b,c,d,k)=>{const F=f(k);N.tri(a,b,c,F);N.tri(a,c,d,F);N.tri(a,c,b,F);N.tri(a,d,c,F)};
const kasten=(u0,u1,y0,y1,v0,v1,k,N=n)=>{const p=(u,y,v)=>V3(u,y,v),a=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(let i=0;i<4;i++){const[s,t]=a[i],[q,r]=a[(i+1)%4];quad(N,p(s,y0,t),p(q,y0,r),p(q,y1,r),p(s,y1,t),k)}quad(N,p(u0,y1,v0),p(u1,y1,v0),p(u1,y1,v1),p(u0,y1,v1),k)};
const stab=(a,b,r,k=0xe9ecee)=>n.rohr(P(...a),P(...b),r,k,r,7);
/* Pflaster */
for(let u=-6;u<46;u+=2)for(let v=-.6;v<13;v+=1.7){const p=(a,b)=>{const[x,y]=an(a,b);return new T.Vector3(x,H(x,y)+.05,-y)},k=((Math.round(u/2)+Math.round(v))&1)?0x55585b:0x505356;quad(boden,p(u,v),p(u+2,v),p(u+2,v+1.7),p(u,v+1.7),k)}
/* Dach: leicht gewölbt, Westkante höher */
const dy=v=>6.3+.75*Math.sin(Math.PI*(v+.8)/11.4)-(v+.8)*.09,VS=[-.8,1,3,5,7,9,10.6];
for(let i=1;i<VS.length;i++){const a=VS[i-1],b=VS[i],e=u=>u;quad(n,V3(-1,dy(a)+.22,a),V3(45,dy(a)+.22,a),V3(45,dy(b)+.22,b),V3(-1,dy(b)+.22,b),0xb9bec2);quad(n,V3(-1,dy(a),a),V3(-1,dy(b),b),V3(45,dy(b),b),V3(45,dy(a),a),0xe4e6e7);for(const u of[-1,45])quad(n,V3(u,dy(a),a),V3(u,dy(b),b),V3(u,dy(b)+.22,b),V3(u,dy(a)+.22,a),0x5a6066)}
for(const v of[-.8,10.6])quad(n,V3(-1,dy(v),v),V3(45,dy(v),v),V3(45,dy(v)+.22,v),V3(-1,dy(v)+.22,v),0x5a6066);
/* Stützen beginnen am Gelände bzw. auf der Mauer, nie in der Luft */const bg=(u,v)=>H(...an(u,v))-Z-.15;
/* Fachwerk und Streben */
for(let u=2;u<=42;u+=8){for(let i=1;i<VS.length;i++){const a=VS[i-1],b=VS[i],m=(a+b)/2;stab([u,dy(a)-.05,a],[u,dy(b)-.05,b],.06);stab([u,dy(a)-.75,a],[u,dy(b)-.75,b],.05);stab([u,dy(a)-.75,a],[u,dy(m)-.05,m],.035);stab([u,dy(m)-.05,m],[u,dy(b)-.75,b],.035)}
for(const[s,v]of[[-1.7,.1],[1.7,1.9]])stab([u,u<7||u>39?bg(u,.35):.9,.35],[u+s,dy(v)-.7,v],.09);
stab([u,bg(u,8.8),8.8],[u,3.4,8.8],.11);for(const[s,v]of[[-2,8],[2,8],[0,6.4],[0,10.2]])stab([u,3.4,8.8],[u+s,dy(v)-.7,v],.06)}
for(const v of[-.6,3,7,10.4])stab([-1,dy(v)-.1,v],[45,dy(v)-.1,v],.05);
/* Mauer zur Straße */
kasten(7,39,-.4,.95,.15,.55,0xa9a8a2);for(const u of[6.8,39.2])kasten(u-.15,u+.15,.35,.85,.1,.6,0xe8641c);
/* Zapfsäulen mit Schutzbügeln */
for(const u of PUMPEN){kasten(u-.85,u+.85,0,.14,4.1,4.9,0x9a9c9e);kasten(u-.45,u+.45,.14,1.35,4.25,4.75,0x8b9298);kasten(u-.5,u+.5,1.35,2.05,4.2,4.8,0xc8202a);for(const v of[4.19,4.81])kasten(u-.32,u+.32,1.5,1.9,v-.01,v+.01,0x14181c);
for(const s of[-1,1]){for(const i of[0,1,2]){const q=u+s*(.2+i*.09);kasten(q-.03,q+.03,.95,1.2,4.19,4.21,[0x17181a,0x2f8f4f,0xd9b21a][i])}stab([u+s*.47,1.15,4.5],[u+s*.72,.45,4.5],.025,0x17181a);stab([u+s*.72,.45,4.5],[u+s*.47,.9,4.3],.025,0x17181a);
const q=u+s*1.15;stab([q,0,3.9],[q,.6,3.9],.04,0xb9bfc4);stab([q,0,5.1],[q,.6,5.1],.04,0xb9bfc4);stab([q,.6,3.9],[q,.6,5.1],.04,0xb9bfc4)}}
kasten(25,25.12,.02,.07,.6,8.6,0xf0f0ea);
/* Shop: Glasfront, weiße Pfosten, Tonnendach */
kasten(2.2,43.8,0,.35,9.3,14,0x3b3f43);kasten(2.4,43.6,.35,3.25,9.75,13.8,0x1d2b33,glas);
for(let u=2.3;u<=43.8;u+=1.85)kasten(u-.05,u+.05,.35,3.3,9.6,9.75,0xdfe3e5);for(const y of[2.45,3.25])kasten(2.2,43.8,y,y+.1,9.55,9.75,0xdfe3e5);
for(const u of[2.3,43.7])kasten(u-.1,u+.1,.35,3.3,9.6,14,0xc9ced1);
const bogen=i=>[3.3+1.25*Math.sin(i/10*Math.PI),9.0+i/10*5.3];
for(let i=1;i<=10;i++){const[a,v]=bogen(i-1),[b,w]=bogen(i);for(let u=2,k=0;u<44;u+=.75,k++){const e=Math.min(44,u+.75);quad(n,V3(u,a,v),V3(e,a,v),V3(e,b,w),V3(u,b,w),k&1?0x8d9296:0x9ea3a7)}for(const u of[2,44])quad(n,V3(u,3.3,11.65),V3(u,a,v),V3(u,b,w),V3(u,3.3,11.65),0x52606a)}
/* Eingang */
kasten(20,22,.35,2.45,9.5,9.6,0x0c1216);for(const u of[20,21,22])kasten(u-.04,u+.04,.35,2.45,9.45,9.56,0xc8202a);
/* schräger Glasbau am Südende */
for(let i=0;i<6;i++){const v0=9.3+i*.78,v1=v0+.78;quad(glas,V3(2,0,v0),V3(2,0,v1),V3(.4,3.3,v1),V3(.4,3.3,v0),0x27424c);stab([2,0,v0],[.4,3.3,v0],.035,0xdfe3e5)}
for(const y of[1.1,2.2,3.3]){const u=2-y/3.3*1.6;stab([u,y,9.3],[u,y,14],.035,0xdfe3e5)}quad(n,V3(.4,3.3,9.3),V3(2.2,3.3,9.3),V3(2.2,3.3,14),V3(.4,3.3,14),0x9ea3a7);
/* Gasflaschenkäfige und Automat */
for(const u of[37,39]){kasten(u,u+1.6,.1,.16,8.7,9.45,0x6a7075);kasten(u,u+1.6,1.7,1.76,8.7,9.45,0x6a7075);for(let q=0;q<=1.6;q+=.2)stab([u+q,.1,8.7],[u+q,1.7,8.7],.012,0x8b9196);for(let q=.2;q<1.6;q+=.4)for(const y of[.16,.9])n.rohr(P(u+q,y,9.1),P(u+q,y+.6,9.1),.15,0xc22a22,.13,9)}
kasten(5,6.1,0,1.9,8.75,9.45,0xc8202a);kasten(5.1,6,.9,1.7,8.73,8.76,0xd8ecf4);
/* Stehtisch und Bank */
stab([-3,0,6],[-3,1.05,6],.05,0x9aa0a4);n.rohr(P(-3,1.05,6),P(-3,1.1,6),.36,0xf2f2ee,.36,16);stab([-3,.3,6],[-3,.9,6],.09,0xd63c78);
for(const v of[8,9.2]){{const p=an(-4.7,v),q=an(-4.7,v<8.6?v+1:v-1);(X.BAENKE||=[]).push(['bench',p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])])}kasten(-5.6,-3.8,.42,.5,v-.22,v+.22,0x2b2724);for(const u of[-5.4,-4])kasten(u-.06,u+.06,0,.42,v-.18,v+.18,0x202326)}kasten(-5.5,-3.9,.72,.8,8.3,8.9,0x2b2724);for(const u of[-5.3,-4.1])kasten(u-.05,u+.05,0,.72,8.5,8.7,0x202326);
/* Preismast: zwei rote Klingen */
for(const[v,h,k]of[[8.6,9.4,.9],[9.5,7.6,.7]]){const a=V3(-7.2,0,v),b=V3(-7.2,0,v+.45),c=V3(-7.2,h,v+k+.5),d=V3(-7.2,h-.5,v+k+.2);quad(n,a,b,c,d,0xc8161d);quad(n,V3(-7.35,0,v),V3(-7.35,0,v+.45),V3(-7.35,h,v+k+.5),V3(-7.35,h-.5,v+k+.2),0xa81218)}
const mat=(o)=>new T.MeshStandardMaterial({vertexColors:true,...o});
const m=new T.Mesh(n.bau(),mat({roughness:.55,metalness:.25}));m.castShadow=Q>0;m.receiveShadow=true;sc.add(m);sc.add(new T.Mesh(glas.bau(),mat({roughness:.06,metalness:.5,envMapIntensity:1.5})));const b=new T.Mesh(boden.bau(),mat({roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));b.receiveShadow=true;sc.add(b);
/* Schilder */
const tafel=(txt,w,h,bg,fg,u,y,v,nord)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;let s=c.height*.7;g.font=`800 ${s}px system-ui,sans-serif`;const br=g.measureText(txt).width;if(br>490){s*=490/br;g.font=`800 ${s}px system-ui,sans-serif`}g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,c.height/2);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));q.position.copy(V3(u,y,v));const r=nord?[-U[0],U[1]]:[-V[0],V[1]];q.rotation.y=Math.atan2(r[0],r[1]);sc.add(q);return q};
tafel('Tanke!Putbus',5.2,.7,'#ffffff','#c8161d',21,2.9,9.5);tafel('BISTRO · SHOP · 24 h',3.6,.4,'#14181c','#ffffff',27,2.9,9.5);tafel('GAS',1.4,.45,'#ffffff','#14181c',38.6,2.05,8.68);
tafel('Tanke!Putbus',4,.55,'#c8161d','#ffffff',22,dy(-.8)+.1,-.83);
const preise=[['Diesel','1,60⁹'],['Super E10','1,85⁹'],['Super E5','1,88⁹'],['Super+','1,94⁹']];
preise.forEach(([s,p],i)=>{const y=6.6-i*1.05;for(const d of[-1,1]){tafel(p,1.7,.7,'#0d0f11','#f4f7f8',-7.28+d*.13,y,10.4,true).rotation.y+=d>0?0:Math.PI;tafel(s,1.7,.24,'#ffffff','#14181c',-7.28+d*.13,y+.47,10.4,true).rotation.y+=d>0?0:Math.PI}});
for(const d of[-1,1])tafel('Tanke!Putbus',1.9,.6,'#c8161d','#ffffff',-7.28+d*.13,2.2,10.4,true).rotation.y+=d>0?0:Math.PI}
