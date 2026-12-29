import{ORT}from'./ortk.js';
/* Netto "Am Mühlenberg 2": Gebäude nach OpenStreetMap, Parkplatz, Unterstand für Einkaufswagen */
import {modell,modellNr,mitRaedern} from './autos.js';
import {radG} from './wagenbau.js';
import {netz} from './stadt.js';
const U=[[-703.8,-204.6],[-673.3,-198.3],[-665.6,-235.2],[-682,-238.6],[-681.4,-241.5],[-686.2,-242.5],[-686.8,-239.6],[-696.5,-241.6],[-700.9,-220.1],[-705.2,-221],[-707.7,-208.7],[-703.1,-207.7]];
export const MARKT={tuer:[-690.8,-241.4]};
const drin=(x,y)=>{let c=false;for(let i=0,j=U.length-1;i<U.length;j=i++){const[a,b]=U[i],[d,e]=U[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const fest=(GR,x,y)=>{const i=Math.floor(x+1900),j=Math.floor(y+2100);GR[j*3800+i]|=16};
/* vor dem ersten Aufbau: Grundriss sperren */
export function marktSperren(GR){if(ORT)return;for(let x=-708;x<=-665;x++)for(let y=-243;y<=-198;y++)if(drin(x+.5,y+.5))fest(GR,x,y)}
export function baueMarkt(X,GR){if(ORT)return;const{T,sc,H}=X,n=netz(T),boden=netz(T);
const Z=Math.min(...U.map(([x,y])=>H(x,y))),HO=4.2,V=(x,y,h)=>new T.Vector3(x,h,-y),K=c=>new T.Color(c);
const wand=K(0xe8e4da),sockel=K(0x9a3b32),dach=K(0x55585c);
for(let i=0;i<U.length;i++){const[ax,ay]=U[i],[bx,by]=U[(i+1)%U.length],l=Math.hypot(bx-ax,by-ay),w=Math.atan2(by-ay,bx-ax),mx=(ax+bx)/2,my=(ay+by)/2;
 n.box(mx,Z+HO/2-.4,-my,l+.1,HO+.8,.25,wand,w);n.box(mx,Z+.35,-my,l+.14,1.1,.3,sockel,w);n.box(mx,Z+HO+.15,-my,l+.2,.35,.4,K(0xd9a91f),w)}
const F=T.ShapeUtils.triangulateShape(U.map(p=>new T.Vector2(...p)),[]);for(const f of F){const[a,b,c]=f.map(i=>V(U[i][0],U[i][1],Z+HO));const nn=b.clone().sub(a).cross(c.clone().sub(a));nn.y>0?boden.tri(a,b,c,dach):boden.tri(a,c,b,dach)}
/* Front zum Parkplatz: Schaufenster und Schild */
const A=[-696.5,-241.6],B=[-665.6,-235.2],w=Math.atan2(B[1]-A[1],B[0]-A[0]),c=Math.cos(w),s=Math.sin(w),nx=s,ny=-c;
const an=(u,d)=>[A[0]+c*u+nx*d,A[1]+s*u+ny*d];
for(const u of[17,21,25,28.6]){const[x,y]=an(u,.16);n.box(x,Z+1.7,-y,2.8,1.9,.08,K(0x2b4658),w);n.box(x,Z+2.68,-y,2.9,.09,.14,K(0xf4f1ea),w)}
{const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d');g.fillStyle='#f2c200';g.fillRect(0,0,512,128);g.fillStyle='#c8102e';g.font='bold 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('NETTO',256,68);
const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const sch=new T.Mesh(new T.PlaneGeometry(7,1.75),new T.MeshBasicMaterial({map:t}));for(const[x,y,ry,h]of[[...an(6,.45),w,3.5],[-706,-233,w-Math.PI/2,0]]){const m=h?sch:sch.clone();m.position.set(x,Z+(h||5.2),-y);m.rotation.y=ry;sc.add(m);if(!h)n.rohr([x,H(x,y),-y],[x,Z+4.4,-y],.14,0x8b9094)}}
/* Vordach über dem Eingang */
{const[x,y]=an(6,1.1);n.box(x,Z+2.75,-y,5,.14,2.1,K(0x3a3d40),w);for(const u of[3.7,8.3]){const[px,py]=an(u,1.95);n.rohr([px,H(px,py),-py],[px,Z+2.75,-py],.05,0x8b9094)}}
/* Pflaster, dem Gelände angepasst */
const matte=(x0,y0,x1,y1,k,off)=>{const nx_=Math.ceil((x1-x0)/1.5),ny_=Math.ceil((y1-y0)/1.5);for(let i=0;i<nx_;i++)for(let j=0;j<ny_;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>{const x=x0+(x1-x0)*a/nx_,y=y0+(y1-y0)*b/ny_;return V(x,y,H(x,y)+off)});if(drin(x0+(x1-x0)*(i+.5)/nx_,y0+(y1-y0)*(j+.5)/ny_))continue;boden.tri(q[0],q[1],q[2],k);boden.tri(q[0],q[2],q[3],k)}};
const asphalt=K(0x45474b),strich=K(0xe8e8e2);
matte(-701,-266,-667,-239,asphalt,.05);matte(-716,-234,-697,-202,asphalt,.05);
for(let x=-698;x<=-670;x+=2.7){matte(x,-264,x+.12,-258.8,strich,.07);matte(x,-253.5,x+.12,-248.3,strich,.07)}
for(let y=-231;y<=-206;y+=2.7){matte(-716,y,-711.5,y+.12,strich,.07)}
/* parkende Wagen */
const farben=[0x2f6fb0,0xb8322b,0x8d9499,0x23262a,0xe9e4d8];
const radM=radG(T,{seg:12});[[-695.3,-261.4],[-687.2,-261.4],[-676.4,-261.4],[-692.6,-250.9],[-681.8,-250.9]].forEach(([x,y],i)=>{const a=modell(T,modellNr(['hatchback','station-wagon','suv','sedan','compact-car'][i]),0),k=netz(T);k.geo(a.rest,null,0xffffff);mitRaedern(T,k,radM,a.rad);for(const g of[a.st,a.br])k.geo(g,null,0xffffff);const M=new T.Matrix4().makeRotationY(Math.PI/2*(i%2?1:-1)).setPosition(x,H(x,y),-y),lack=a.kar.clone();lack.deleteAttribute('color');n.geo(lack,M,farben[i]).geo(k.bau(),M,0xffffff);for(let q=-2;q<=2;q++)for(let b=-1;b<=1;b++)fest(GR,x+b*.7,y+q)});
/* Unterstand mit Einkaufswagen */
{const[ux,uy]=an(20,3.4),h=H(ux,uy),P=(u,d,z)=>{const x=ux+c*u+nx*d,y=uy+s*u+ny*d;return[x,h+z,-y]};
 for(const u of[-1.2,1.2])for(const d of[-1.6,1.6]){n.rohr(P(u,d,0),P(u,d,2.2),.045,0x8b9094);const q=P(u,d,0);fest(GR,q[0],-q[2])}
 {const q=P(0,0,2.27);n.box(q[0],q[1],q[2],2.7,.1,3.5,K(0x9fc4d0),w)}
 for(const u of[-1.2,1.2])n.rohr(P(u,-1.6,1),P(u,1.6,1),.035,0x8b9094);
 for(const u of[-.55,.55])for(let i=0;i<5;i++){const d=-1.1+i*.42,dr=0x9ba1a8,o=(a,e,z)=>P(u+a,d+e,z);
  for(const a of[-.28,.28]){n.rohr(o(a,-.35,.95),o(a,.35,.95),.014,dr);n.rohr(o(a,-.25,.55),o(a,.35,.55),.014,dr);n.rohr(o(a,-.35,.95),o(a,-.25,.55),.014,dr);n.rohr(o(a,.35,.95),o(a,.35,.55),.014,dr);n.rohr(o(a,-.25,.55),o(a,-.3,.1),.016,dr);n.rohr(o(a,.3,.55),o(a,.3,.1),.016,dr);for(const e of[-.3,.3])n.rohr(o(a-.02,e,.07),o(a+.02,e,.07),.06,0x17181a,.06,8);for(const e of[-.17,0,.17])n.rohr(o(a,e,.57),o(a,e,.93),.008,dr)}
  n.rohr(o(-.28,-.4,1.02),o(.28,-.4,1.02),.025,0xd9a91f);for(const[e,z]of[[.35,.95],[.35,.55],[-.35,.95]])n.rohr(o(-.28,e,z),o(.28,e,z),.014,dr)}
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=P(a*.55,b*.8,0);fest(GR,q[0],-q[2])}}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}),g=new T.Mesh(n.bau(),mat),f=new T.Mesh(boden.bau(),mat);g.castShadow=X.Q>0;g.receiveShadow=f.receiveShadow=true;sc.add(g,f);
return{Z}}
