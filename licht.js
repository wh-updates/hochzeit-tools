/* Scheinwerferlicht am Boden: beginnt an der Front, folgt dem Gelände und endet an Häusern, Bäumen, Zäunen und Fahrzeugen */
import {saeule,saeulenStoff} from './effekte.js';
let luft=null,luftG=null;
/* weicher Lichtfleck ohne jede Kante (128×64), für alle Scheinwerferflächen */
export const weichFleck=g=>{const d=g.createImageData(128,64);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const u=x/127,v=(y/63*2-1)/(.3+.7*u),a=Math.pow(Math.min(1,u/.2),1.5)*Math.pow(1-u,1.3)*Math.pow(Math.max(0,1-v*v),1.6);d.data.set([255,238,205,Math.round(a*200)],(y*128+x)*4)}g.putImageData(d,0,0)};
const N=27,K=18;let mat=null,staerke=0;
const stoff=X=>{if(mat)return mat;const T=X.T,c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d'),d=g.createImageData(128,64);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const u=x/127,v=y/63*2-1,a=Math.pow(Math.min(1,u/.16),1.5)*Math.pow(1-u,1.4)*Math.pow(Math.max(0,1-v*v),1.2),i=(y*128+x)*4;d.data.set([255,238,205,Math.round(a*165)],i)}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;mat=new T.MeshBasicMaterial({color:X.stil?0x9c9480:0x5a5446,map:t,transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-8});luft=saeulenStoff(T);X.beiLicht.push(n=>{staerke=n;mat.opacity=n;mat.visible=n>.04;luft.opacity=n*.085;luft.visible=n>.04});luft.visible=false;mat.opacity=staerke;mat.visible=staerke>.04;return mat};
/* freie Strecke von (x,y) in Richtung (dx,dy) */
export const frei=(X,x,y,dx,dy,max)=>{if(!X.HI)return max;for(let t=.15;t<max;t+=.3)if(X.HI.fest(x+dx*t,y+dy*t,.05,true))return t;return max};
export function lichtKegel(X,vorn,lang=13,weit=3,hoch=.68,seit=.55){const T=X.T,g=new T.BufferGeometry(),P=new Float32Array(N*K*3),uv=new Float32Array(N*K*2),ix=[];
for(let i=0;i<N;i++)for(let k=0;k<K;k++){const j=i*K+k;P.set([vorn,.09,0],j*3);if(i&&k){const a=j,b=j-K,c=j-K-1,d=j-1;ix.push(a,b,c,a,c,d)}}
g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(vorn+lang/2,0,0),lang);
const m=new T.Mesh(g,stoff(X));m.renderOrder=2;m.userData.ohneKoll=m.userData.ohneAO=true;let n=0;const p=new T.Vector3(),e=new T.Vector3();
m.onBeforeRender=()=>{if(n++%4)return;const w=m.matrixWorld.elements;p.setFromMatrixPosition(m.matrixWorld);const fx=w[0],fy=-w[2],l=Math.hypot(fx,fy)||1,cx=fx/l,cy=fy/l,rx=cy,ry=-cx;/* vorwärts (cx,cy), rechts (rx,ry) */
const R_=[],F_=[];for(let i=0;i<N;i++){const v=i/(N-1)*2-1,z0=v*.75,z1=v*weit,dz=z1-z0,d=Math.hypot(lang,dz),ax=lang/d,az=dz/d,x0=p.x+cx*vorn+rx*z0,y0=-p.z+cy*vorn+ry*z0,dx=cx*ax+rx*az,dy=cy*ax+ry*az,f=frei(X,x0,y0,dx,dy,d);R_.push([x0,y0,dx,dy,ax,az,z0,d]);F_.push(f)}
for(let i=0;i<N;i++){const[x0,y0,dx,dy,ax,az,z0,d]=R_[i];let g_=0,w_=0;for(let o=-3;o<=3;o++){const q=4-Math.abs(o),j_=Math.max(0,Math.min(N-1,i+o));g_+=q*F_[j_]/R_[j_][7];w_+=q}const f=Math.min(F_[i],d*g_/w_),kurz=Math.max(0,1-f/d);
for(let k=0;k<K;k++){const s=Math.min(f,d*k/(K-1)),j=i*K+k,lx=vorn+ax*s,lz=z0+az*s,wx=x0+dx*s,wy=y0+dy*s;P[j*3]=lx;P[j*3+1]=X.H(wx,wy)-p.y+.09;P[j*3+2]=lz;uv[j*2]=kurz<.01?s/d:Math.max(s/d,1-(f-s)/Math.min(4,.5+f*.6)*Math.min(1,f/1.5));uv[j*2+1]=i/(N-1)}}
g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true};
/* Lichtbündel in der Luft vor beiden Scheinwerfern */
luftG||=saeule(T,.09,1.15,9).rotateZ(Math.PI/2);for(const z of[-seit,seit]){const k=new T.Mesh(luftG,luft);k.position.set(vorn,hoch,z);k.rotation.z=-.045;k.renderOrder=2;k.userData.ohneKoll=k.userData.ohneAO=true;m.add(k)}
return m}
