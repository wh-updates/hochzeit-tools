import{ORT}from'./ortk.js';
/* Netto "Am Mühlenberg 2" nach Luftbild (GeoBasis) und Straßenfotos: Klinker, Walmdach, Eingangsturm, Pflaster, Stützmauer zur Straße */
import {modell,modellNr,mitRaedern} from './autos.js';
import {radG} from './wagenbau.js';
import {netz} from './stadt.js';
const U=[[-710.5,-184],[-681,-178.8],[-674.6,-216],[-706.3,-221]];
export const MARKT={tuer:[-687.6,-222]};
/* Parkdeck vor der Stützmauer: oben eben auf Parkplatzhöhe */
const DECK={x0:-706,x1:-668,y0:-277,y1:-268};
const drin=(x,y)=>{let c=false;for(let i=0,j=U.length-1;i<U.length;j=i++){const[a,b]=U[i],[d,e]=U[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const fest=(GR,x,y)=>{const i=Math.floor(x+1900),j=Math.floor(y+2100);GR[j*3800+i]|=16};
/* vor dem ersten Aufbau: Grundriss sperren */
export function marktSperren(GR){if(ORT)return;for(let x=-712;x<=-674;x++)for(let y=-222;y<=-178;y++)if(drin(x+.5,y+.5))fest(GR,x,y)}
export function baueMarkt(X,GR){if(ORT)return;const{T,sc,H}=X,n=netz(T),boden=netz(T);
const DECKH=X.H0((DECK.x0+DECK.x1)/2,DECK.y1+2);X.PLAT.push((x,y)=>x>=DECK.x0&&x<=DECK.x1&&y>=DECK.y0&&y<=DECK.y1?Math.max(DECKH,X.H0(x,y)):null);
const Z=Math.min(...U.map(([x,y])=>H(x,y))),HO=3.6,V=(x,y,h)=>new T.Vector3(x,h,-y),K=c=>new T.Color(c);
const klinker=K(0xa85a42),sockel=K(0x6e3a2e),ziegel=K(0x9c4a38),weiss=K(0xf4f1ea),glas=K(0x2b4658);
const tri=(a,b,c,k,oben=1)=>{const nn=b.clone().sub(a).cross(c.clone().sub(a));(oben?nn.y>0:true)?boden.tri(a,b,c,k):boden.tri(a,c,b,k)};
for(let i=0;i<U.length;i++){const[ax,ay]=U[i],[bx,by]=U[(i+1)%U.length],l=Math.hypot(bx-ax,by-ay),w=Math.atan2(by-ay,bx-ax),mx=(ax+bx)/2,my=(ay+by)/2;
 n.box(mx,Z+HO/2-.4,-my,l+.1,HO+.8,.3,klinker,w);n.box(mx,Z+.25,-my,l+.14,.9,.36,sockel,w);n.box(mx,Z+HO+.06,-my,l+.5,.18,.6,weiss,w)}
/* Walmdach */
{const[a,b,c,d]=U.map(([x,y])=>V(x,y,Z+HO+.1)),r1=V(-696,-188,Z+8.4),r2=V(-691,-211,Z+8.4);tri(a,b,r1,ziegel);tri(b,c,r2,ziegel);tri(b,r2,r1,ziegel);tri(c,d,r2,ziegel);tri(d,a,r1,ziegel);tri(d,r1,r2,ziegel)}
/* Front zum Parkplatz: Sprossenfenster, Eingangsturm mit Zeltdach und Schild */
const A=U[3],B=U[2],w=Math.atan2(B[1]-A[1],B[0]-A[0]),c=Math.cos(w),s=Math.sin(w),nx=s,ny=-c,an=(u,d)=>[A[0]+c*u+nx*d,A[1]+s*u+ny*d];
for(const u of[2.6,6,9.4,12.8,25,28.4]){const[x,y]=an(u,.2);n.box(x,Z+1.55,-y,1.9,1.5,.08,weiss,w);n.box(x,Z+1.55,-y,1.7,1.3,.12,glas,w);n.box(x,Z+1.55,-y,.07,1.3,.15,weiss,w);n.box(x,Z+1.55,-y,1.7,.07,.15,weiss,w)}
{const um=(u,d,z)=>{const[x,y]=an(u,d);return V(x,y,Z+z)},[x,y]=an(19,1),th=6.2;
 n.box(x,Z+th/2-.3,-y,5.6,th+.6,3,klinker,w);const e=[um(16,-.7,th),um(22,-.7,th),um(22,2.7,th),um(16,2.7,th)],sp=um(19,1,th+2.3);for(let i=0;i<4;i++)tri(e[i],e[(i+1)%4],sp,ziegel);
 {const[px,py]=an(19,2.53);n.box(px,Z+1.35,-py,3.2,2.7,.1,glas,w);for(const u of[-.8,0,.8])n.box(px+c*u+nx*.04,Z+1.35,-(py+s*u+ny*.04),.08,2.7,.1,weiss,w)}
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;const g=cv.getContext('2d');g.fillStyle='#ffd500';g.fillRect(0,0,512,160);g.fillStyle='#161616';g.font='bold 118px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('NETTO',256,86);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(4.6,1.45),new T.MeshBasicMaterial({map:t}));const[sx,sy]=an(19,2.58);m.position.set(sx,Z+4.5,-sy);m.rotation.y=w;sc.add(m)}
/* Pflaster, dem Gelände angepasst */
const matte=(x0,y0,x1,y1,k,off)=>{const nx_=Math.ceil(x1-x0),ny_=Math.ceil(y1-y0);for(let i=0;i<nx_;i++)for(let j=0;j<ny_;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>{const x=x0+(x1-x0)*a/nx_,y=y0+(y1-y0)*b/ny_;return V(x,y,H(x,y)+off)});if(drin(x0+(x1-x0)*(i+.5)/nx_,y0+(y1-y0)*(j+.5)/ny_))continue;boden.tri(q[0],q[1],q[2],k);boden.tri(q[0],q[2],q[3],k)}};
const asphalt=K(0x8c8782),strich=K(0xe8e8e2);
matte(-708,-268,-668,-219,asphalt,.08);
for(let x=-699;x<=-672;x+=2.6){matte(x,-257,x+.12,-252,strich,.1);matte(x,-243.5,x+.12,-238.5,strich,.1)}
/* parkende Wagen */
const farben=[0x2f6fb0,0xb8322b,0x8d9499,0x23262a,0xe9e4d8];
const radM=radG(T,{seg:12});[[-698,-241,1],[-694.6,-241,0],[-689.4,-240.6,1],[-683,-239,0],[-695,-254.6,1],[-685,-254.6,0],[-670,-239.5,2],[-669,-245,2],[-668.5,-250.5,2]].forEach(([x,y,r],i)=>{const a=modell(T,modellNr(['hatchback','station-wagon','suv','sedan','compact-car'][i%5]),0),k=netz(T);k.geo(a.rest,null,0xffffff);mitRaedern(T,k,radM,a.rad);for(const g of[a.st,a.br])k.geo(g,null,0xffffff);const th=r===2?0:Math.PI/2*(r?1:-1),dx=Math.cos(th)*1.3,dy=-Math.sin(th)*1.3,neig=Math.atan2(H(x+dx,y+dy)-H(x-dx,y-dy),2.6),M=new T.Matrix4().makeRotationY(th).multiply(new T.Matrix4().makeRotationZ(neig)).setPosition(x,H(x,y),-y),lack=a.kar.clone();lack.deleteAttribute('color');n.geo(lack,M,farben[i%farben.length]).geo(k.bau(),M,0xffffff);for(let q=-2;q<=2;q++)for(let b=-1;b<=1;b++)r===2?fest(GR,x+q,y+b*.7):fest(GR,x+b*.7,y+q)});
/* Stützmauer mit Geländer und Werbefläche (nach Straßenfoto) */
{const D_=DECK,oben=DECKH,grau=K(0xd9c9a8),metall=0x8b9094;
 const wand=(ax,ay,bx,by)=>{const l=Math.hypot(bx-ax,by-ay),m=Math.ceil(l/2),w_=Math.atan2(by-ay,bx-ax);for(let i=0;i<m;i++){const t=(i+.5)/m,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,u=X.H0(x,y)-.4;if(oben-u>.05)n.box(x,(oben+u)/2,-y,l/m+.02,oben-u,.3,grau,w_);fest(GR,x,y)}
  for(const z of[1.1,.15])n.rohr([ax,oben+z,-ay],[bx,oben+z,-by],.035,metall);const st=Math.ceil(l/.33);for(let i=0;i<=st;i++){const t=i/st,x=ax+(bx-ax)*t,y=ay+(by-ay)*t;n.rohr([x,oben,-y],[x,oben+1.1,-y],i%6?.012:.035,metall,i%6?.012:.035,4)}};
 wand(D_.x0,D_.y0,D_.x1,D_.y0);wand(D_.x0,D_.y1,D_.x0,D_.y0);wand(D_.x1,D_.y0,D_.x1,D_.y1);
 const e=[V(D_.x0,D_.y0,oben+.02),V(D_.x1,D_.y0,oben+.02),V(D_.x1,D_.y1,oben+.02),V(D_.x0,D_.y1,oben+.02)];tri(e[0],e[1],e[2],asphalt);tri(e[0],e[2],e[3],asphalt);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const g=cv.getContext('2d');g.fillStyle='#ffd500';g.fillRect(0,0,1024,256);g.fillStyle='#161616';g.textAlign='center';g.textBaseline='middle';g.font='bold 150px sans-serif';g.fillText('NETTO',512,100);g.font='bold 54px sans-serif';g.fillText('Lebensmitteldiscounter',512,210);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const x=-690,hw=Math.min(2.4,Math.max(1.2,oben-X.H0(x,D_.y0)-.6)),m=new T.Mesh(new T.PlaneGeometry(hw*4,hw),new T.MeshBasicMaterial({map:t}));m.position.set(x,oben-hw/2-.3,-(D_.y0-.19));sc.add(m)}
/* Alleestraße: Steinpfosten mit Kette an der Parkseite (nach Straßenfoto) */
{const ax=-706,ay=-319,ux=.945,uy=.326;let vor=null;for(let d=12;d<=104;d+=4){const x=ax+ux*d+uy*4.5,y=ay+uy*d-ux*4.5,h=H(x,y);n.rohr([x,h-.1,-y],[x,h+.85,-y],.14,0x8f8b84,.11,8);fest(GR,x,y);if(vor){const m=[(x+vor[0])/2,(h+vor[2])/2+.45,-(y+vor[1])/2];n.rohr([vor[0],vor[2]+.7,-vor[1]],m,.025,0x33363a,.025,4).rohr(m,[x,h+.7,-y],.025,0x33363a,.025,4)}vor=[x,y,h]}}
/* gelbe Netto-Säule an der Einfahrt */
{const x=-702.4,y=-306,h=H(x,y);n.box(x,h+.6,-y,.18,1.4,.18,0x55585c);const cv=document.createElement('canvas');cv.width=256;cv.height=512;const g=cv.getContext('2d');g.fillStyle='#ffd500';g.fillRect(0,0,256,512);g.fillStyle='#161616';g.textAlign='center';g.textBaseline='middle';g.font='bold 74px sans-serif';g.fillText('NETTO',128,170);g.font='bold 66px sans-serif';g.fillText('7 – 21',128,300);g.fillText('P',128,420);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const fl=new T.MeshBasicMaterial({map:t}),gb=new T.MeshBasicMaterial({color:0xffd500}),m=new T.Mesh(new T.BoxGeometry(1.3,2.6,.22),[gb,gb,gb,gb,fl,fl]);m.position.set(x,h+2.6,-y);m.rotation.y=Math.PI/2-.33;sc.add(m);fest(GR,x,y)}
/* Unterstand mit Einkaufswagen */
{const[ux,uy]=an(12,3.4),h=H(ux,uy),P=(u,d,z)=>{const x=ux+c*u+nx*d,y=uy+s*u+ny*d;return[x,h+z,-y]};
 for(const u of[-1.2,1.2])for(const d of[-1.6,1.6]){n.rohr(P(u,d,0),P(u,d,2.2),.045,0x8b9094);const q=P(u,d,0);fest(GR,q[0],-q[2])}
 {const q=P(0,0,2.27);n.box(q[0],q[1],q[2],2.7,.1,3.5,K(0x9fc4d0),w)}
 for(const u of[-1.2,1.2])n.rohr(P(u,-1.6,1),P(u,1.6,1),.035,0x8b9094);
 for(const u of[-.55,.55])for(let i=0;i<5;i++){const d=-1.1+i*.42,dr=0x9ba1a8,o=(a,e,z)=>P(u+a,d+e,z);
  for(const a of[-.28,.28]){n.rohr(o(a,-.35,.95),o(a,.35,.95),.014,dr);n.rohr(o(a,-.25,.55),o(a,.35,.55),.014,dr);n.rohr(o(a,-.35,.95),o(a,-.25,.55),.014,dr);n.rohr(o(a,.35,.95),o(a,.35,.55),.014,dr);n.rohr(o(a,-.25,.55),o(a,-.3,.1),.016,dr);n.rohr(o(a,.3,.55),o(a,.3,.1),.016,dr);for(const e of[-.3,.3])n.rohr(o(a-.02,e,.07),o(a+.02,e,.07),.06,0x17181a,.06,8);for(const e of[-.17,0,.17])n.rohr(o(a,e,.57),o(a,e,.93),.008,dr)}
  n.rohr(o(-.28,-.4,1.02),o(.28,-.4,1.02),.025,0xd9a91f);for(const[e,z]of[[.35,.95],[.35,.55],[-.35,.95]])n.rohr(o(-.28,e,z),o(.28,e,z),.014,dr)}
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=P(a*.55,b*.8,0);fest(GR,q[0],-q[2])}}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}),g=new T.Mesh(n.bau(),mat),f=new T.Mesh(boden.bau(),mat);g.castShadow=X.Q>0;g.receiveShadow=f.receiveShadow=true;sc.add(g,f);
return{Z}}
