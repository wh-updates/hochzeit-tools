/* Schlösschen Lichtenstein (Lietzow) nach Foto: Zinnenturm, Treppengiebel, Rundbogenfenster auf den amtlichen Wänden */
import{ORT}from'./ortk.js';
export function schloss(X){if(ORT!=='lietzow')return;const{T,D,sc}=X,i=Object.keys(D.WZ||{}).find(k=>D.WZ[k]==='schloss');if(i===undefined)return;
const z0=D.BZ[i],V=(x,y,h)=>new T.Vector3(x,z0+h,-y),lage={weiss:[],rahmen:[],glas:[],schwarz:[],fahne:[],gold:[]},
dazu=(k,g,x,y,h,ry=0)=>{const q=g.index?g.toNonIndexed():g;q.rotateY(ry);q.translate(x,z0+h,-y);lage[k].push(q)};
const W=D.B[i].filter(b=>b[0]==='W').map(b=>{const r=b[1][0],p=[];for(let k=0;k<r.length;k+=3)p.push([r[k]/10,r[k+1]/10,r[k+2]/10]);return p});
/* Turm: alle Wandpunkte, die bis ganz oben reichen */
const oben=Math.max(...W.flat().map(p=>p[2])),T_=W.filter(p=>p.some(q=>q[2]>oben-.1)),P=T_.flat().filter(q=>q[2]>oben-.1),
cx=(Math.min(...P.map(p=>p[0]))+Math.max(...P.map(p=>p[0])))/2,cy=(Math.min(...P.map(p=>p[1]))+Math.max(...P.map(p=>p[1])))/2,R=P.reduce((s,p)=>s+Math.hypot(p[0]-cx,p[1]-cy),0)/P.length;
dazu('weiss',new T.CylinderGeometry(R+.38,R+.38,1.3,24,1,true),cx,cy,oben-.35);
dazu('weiss',new T.RingGeometry(R-.1,R+.38,24).rotateX(-Math.PI/2),cx,cy,oben+.3);
dazu('weiss',new T.RingGeometry(R-.1,R+.38,24).rotateX(Math.PI/2),cx,cy,oben-1);
for(let n=0;n<12;n++){const a=n/12*6.2832,x=cx+Math.cos(a)*(R+.2),y=cy+Math.sin(a)*(R+.2);dazu('weiss',new T.BoxGeometry(.36,.7,.78),x,y,oben+.65,a)}
for(let n=0;n<20;n++){const a=n/20*6.2832,x=cx+Math.cos(a)*(R+.17),y=cy+Math.sin(a)*(R+.17);dazu('weiss',new T.BoxGeometry(.42,.75,.24),x,y,oben-1.3,a)}
dazu('rahmen',new T.CylinderGeometry(.05,.05,3.4,6),cx,cy,oben+2);['schwarz','fahne','gold'].forEach((k,n)=>dazu(k,new T.PlaneGeometry(1.3,.27),cx+.67,cy,oben+3.52-n*.27));
/* Rundbogenfenster: t = Richtung entlang der Wand, n = nach außen */
const bogen=(b,h)=>{const s=new T.Shape();s.moveTo(-b/2,0);s.lineTo(b/2,0);s.lineTo(b/2,h-b/2);s.absarc(0,h-b/2,b/2,0,Math.PI);s.lineTo(-b/2,0);return new T.ShapeGeometry(s,8)};
const fenster=(x,y,h,nx,ny,b,hh)=>{const ry=Math.atan2(nx,-ny);dazu('rahmen',bogen(b+.24,hh+.22),x+nx*.05,y+ny*.05,h-.1,ry);dazu('glas',bogen(b,hh),x+nx*.08,y+ny*.08,h,ry);dazu('rahmen',new T.PlaneGeometry(.07,hh-.1),x+nx*.1,y+ny*.1,h+hh/2-.05,ry)};
for(const h of[6,11.5,17,21.5])for(const a of[-2.3,3.3])fenster(cx+Math.cos(a)*(R+.02),cy+Math.sin(a)*(R+.02),h,Math.cos(a),Math.sin(a),.5,1.35);
/* Haus: Mitte aus den Wänden ohne Turm */
const H_=W.filter(p=>!T_.includes(p)),Q=H_.flat(),mx=Q.reduce((s,p)=>s+p[0],0)/Q.length,my=Q.reduce((s,p)=>s+p[1],0)/Q.length;
for(const p of H_){let a=null,b=null,l=0;for(const u of p)for(const v of p){const d=Math.hypot(u[0]-v[0],u[1]-v[1]);if(d>l){l=d;a=u;b=v}}if(l<4)continue;
const tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l;let nx=ty,ny=-tx;if((a[0]+tx*l/2-mx)*nx+(a[1]+ty*l/2-my)*ny<0){nx=-nx;ny=-ny}
const am=(u,o=0)=>[a[0]+tx*u+nx*o,a[1]+ty*u+ny*o],first=Math.max(...p.map(q=>q[2])),trauf=Math.min(...p.filter(q=>q[2]>3).map(q=>q[2])),n=Math.max(2,Math.round(l/3));
for(const h of[1.1,4.6,8.1])if(h+2.2<trauf)for(let k=0;k<n;k++){const u=(k+.5)/n*l;for(const d of[-.36,.36])fenster(...am(u+d),h,nx,ny,.55,1.75)}
if(first-trauf<2)continue;
/* Treppengiebel mit Abdeckplatten und Spitze */
const ry=Math.atan2(ty,tx),S=5,br=l/2/S;
for(let s=0;s<S;s++){const hoch=trauf+(s+1)/S*(first-trauf)+.55,tief=trauf+s/S*(first-trauf)-.15;for(const u of[(s+.5)*br,l-(s+.5)*br]){dazu('weiss',new T.BoxGeometry(br+.02,hoch-tief,.42),...am(u,-.12),(hoch+tief)/2,ry);dazu('rahmen',new T.BoxGeometry(br+.12,.14,.55),...am(u,-.12),hoch+.07,ry)}}
dazu('weiss',new T.BoxGeometry(.5,1.1,.5),...am(l/2,-.12),first+1.2,ry);dazu('rahmen',new T.BoxGeometry(.66,.14,.66),...am(l/2,-.12),first+1.82,ry);
for(const d of[-.7,0,.7])fenster(...am(l/2+d),trauf+.6,nx,ny,.48,d?1.7:2.1)}
const F={weiss:[0xf6f5f0,.9],rahmen:[0xc9c4b6,.8],glas:[0x26323d,.25],fahne:[0xb3201f,.7],schwarz:[0x151515,.7],gold:[0xe0a91e,.7]};
for(const k in lage){const pos=[],nor=[];for(const g of lage[k]){pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
const m=new T.Mesh(g,new T.MeshStandardMaterial({color:F[k][0],roughness:F[k][1],side:T.DoubleSide}));m.name='schloss-'+k;m.castShadow=k==='weiss';m.receiveShadow=true;sc.add(m)}
/* die Normfenster des Gebäudemodells weichen den Rundbogen */
return(x,y)=>W.some(p=>{let a=p[0],b=p[0],l=0;for(const u of p)for(const v of p){const d=Math.hypot(u[0]-v[0],u[1]-v[1]);if(d>l){l=d;a=u;b=v}}const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(l*l||1)));return Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1]))<.6})}
