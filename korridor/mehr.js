// Ausstattung und Einzelheiten der Teststrecke (Wege, Gleise, Zäune, Schilder, Büsche, Hausdetails)
import * as THREE from 'three';
import {sicher} from '../start.js';
const L=o=>new THREE.MeshLambertMaterial(o),FARBE=new Map(),rgb=h=>FARBE.get(h)||FARBE.set(h,new THREE.Color(h)).get(h);
export const sammler=()=>({p:[],c:[],u:[]});
export const flaeche=(Z,v,farbe,uv)=>{const c=rgb(farbe);for(let i=1;i+1<v.length;i++)for(const k of[0,i,i+1]){const q=v[k];Z.p.push(q[0],q[1],q[2]);Z.c.push(c.r,c.g,c.b);if(uv)Z.u.push(uv[k][0],uv[k][1])}};
// Quader: Mitte unten (x, z, -y) in Three, Breite längs der Richtung w, Tiefe quer dazu
export function kasten(Z,x,y,z,w,br,ti,ho,farbe){const c=Math.cos(w),s=Math.sin(w),P=(a,b,h)=>[x+c*a-s*b,z+h,-(y+s*a+c*b)],a=br/2,b=ti/2,
  A=P(-a,-b,0),B=P(a,-b,0),C=P(a,b,0),D=P(-a,b,0),E=P(-a,-b,ho),F=P(a,-b,ho),G=P(a,b,ho),H=P(-a,b,ho);
  flaeche(Z,[A,B,F,E],farbe);flaeche(Z,[B,C,G,F],farbe);flaeche(Z,[C,D,H,G],farbe);flaeche(Z,[D,A,E,H],farbe);flaeche(Z,[E,F,G,H],farbe)}
export const netz=(g,Z,m)=>{if(!Z.p.length)return null;const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(Z.p,3));if(Z.c.length)b.setAttribute('color',new THREE.Float32BufferAttribute(Z.c,3));if(Z.u.length)b.setAttribute('uv',new THREE.Float32BufferAttribute(Z.u,2));b.computeVertexNormals();const o=new THREE.Mesh(b,m);g.add(o);return o};
const mFest=L({vertexColors:true,side:THREE.DoubleSide});
const mWegSeite=m=>{const k=m.clone();k.polygonOffset=true;k.polygonOffsetFactor=-1;k.polygonOffsetUnits=-1;return k};
let W=null,mLaub=null;
const bildTafel=(br,ho,f)=>{const c=document.createElement('canvas');c.width=br;c.height=ho;f(c.getContext('2d'),br,ho);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return sicher(t)};
const schilder=new Map();
function schild(schluessel,br,ho,mal){let m=schilder.get(schluessel);if(!m){m=new THREE.MeshBasicMaterial({map:bildTafel(br,ho,mal),transparent:false,alphaTest:.4});if(/^(v\d|halt)/.test(schluessel))m.userData.rund=true;if(schluessel!=='kreuz'){}schilder.set(schluessel,m)}return m}
const tafel=new THREE.PlaneGeometry(1,1),scheibe=new THREE.CircleGeometry(.5,20),mRueck=L({color:0x8d9196});
function zeigen(g,mat,x,y,z,w,br,ho){const o=new THREE.Mesh(tafel,mat);o.position.set(x,z,-y);o.rotation.y=w+Math.PI/2;o.scale.set(br,ho,1);o.userData.fest=true;g.add(o);if(mat.userData.ohne)return;const h=new THREE.Mesh(tafel,mRueck);h.position.copy(o.position);h.rotation.y=o.rotation.y+Math.PI;h.scale.copy(o.scale).multiplyScalar(.96);h.userData.fest=true;if(mat.userData.rund)h.geometry=scheibe;g.add(h)}
const text=(g,t,x,y,gr,br)=>{g.font=`bold ${gr}px sans-serif`;g.textAlign='center';g.textBaseline='middle';while(g.measureText(t).width>br&&gr>10){gr-=2;g.font=`bold ${gr}px sans-serif`}g.fillText(t,x,y)};
// Modelle aus Blender (blender/modelle.py): einmal laden, je Kachel vervielfältigen
const MOD={};
for(const[n,m]of Object.entries(await(await fetch('modelle.json?v=270')).json())){const P=new Float32Array(m.p.length),C=new Float32Array(m.p.length),f=m.f.map(h=>new THREE.Color(h));
  for(let i=0;i<m.p.length;i++)P[i]=m.p[i]/1000;for(let t=0;t<m.c.length;t++)for(let k=0;k<3;k++){const c=f[m.c[t]],o=(t*3+k)*3;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();g.computeBoundingSphere();MOD[n]=g}
const SCHAU=Object.fromEntries(await Promise.all(['baeckerei','mode','schmuck','buecher','rad','essen','cafe','markt','geschenke'].map(async n=>{const im=await createImageBitmap(await(await fetch(`bilder/s_${n}.jpg?v=270`)).blob());return[n,new THREE.MeshBasicMaterial({map:bildTafel(512,384,c=>c.drawImage(im,0,0,512,384))})]})));
const fensterArt=[MOD.fenster0,MOD.fenster1,MOD.fenster2],tuerArt=[0,1,2,3,4].map(i=>MOD['tuer'+i]);
function modelle(g,liste,fern,weit){for(const[n,l]of Object.entries(liste)){const m=new THREE.InstancedMesh(MOD[n],mFest,l.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),e=new THREE.Vector3(1,1,1);
  l.forEach(([x,y,z,w],i)=>m.setMatrixAt(i,M.compose(p.set(x,z,-y),q.setFromAxisAngle(Y,w),e)));m.computeBoundingSphere();g.add(m);fern.push([m,weit])}}
// Art: [Unterzeile, Grund, Schrift, Schaufensterbild]
const ART={baeckerei:['Bäckerei','#7a4a1f','#fff3d6','baeckerei'],mode:['Mode','#20242b','#f4f1ea','mode'],schmuck:['Schmuck','#4a2a12','#ffd98a','schmuck'],buecher:['Bücher','#1f4a33','#f2ead2','buecher'],rad:['Fahrräder','#f4f4f0','#14406b','rad'],essen:['Restaurant','#5a1f1f','#f7e6c4','essen'],cafe:['Café','#e8dcc4','#4a2c14','cafe'],
  markt:['Markt','#f2f2ee','#1d5a33','markt'],geschenke:['Geschenke & Andenken','#1f3a5f','#ffffff','geschenke'],laden:['','#1f3a5f','#ffffff',null],toepferei:['Töpferei','#7a3b1f','#fff1dc','geschenke'],kiosk:['Kiosk','#20242b','#ffd23a','markt'],blumen:['Blumen','#2f5d3a','#ffffff','geschenke'],friseur:['Friseur','#2b2b30','#ffffff','mode'],optik:['Augenoptik','#ffffff','#10325c','schmuck'],
  apotheke:['Apotheke','#ffffff','#b0161c','markt'],arzt:['','#ffffff','#1d2a36',null],hotel:['Hotel','#f3efe4','#27466b',null],museum:['Museum','#3a2b4a','#ffffff',null],galerie:['Galerie','#ffffff','#222222','geschenke'],handwerk:['','#5a5348','#ffffff',null],
  feuerwehr:['Freiwillige Feuerwehr','#b3161a','#ffffff',null],schule:['Schule','#ffffff','#14406b',null],post:['Post','#f7c600','#111111',null],tanke:['Tankstelle','#ffffff','#14406b','markt'],kirche:['','#f1ede2','#2a2a2a',null],amt:['','#ffffff','#14406b',null],polizei:['Polizei','#14406b','#ffffff',null],info:['Tourist-Information','#14406b','#ffffff',null],bahnhof:['Bahnhof','#14406b','#ffffff',null]};
// nächste Hauswand zum Kartenpunkt, die zur Straße zeigt
function wandFinden(haeuser,px,py,rx,ry){let best=null,bd=14;for(const haus of haeuser||[])for(const f of haus){if(f[0])continue;let z0=1e9;for(let i=3;i<f.length;i+=3)z0=Math.min(z0,f[i]/10);const u=[];for(let i=1;i<f.length;i+=3)if(f[i+2]/10-z0<.6)u.push([f[i]/10,f[i+1]/10]);if(u.length<2)continue;
  let a=u[0],b=u[0],L=0;for(const p of u)for(const q of u){const l=Math.hypot(p[0]-q[0],p[1]-q[1]);if(l>L){L=l;a=p;b=q}}if(L<2)continue;
  const tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L,m=Math.min(1.9,L/2),t=Math.max(m,Math.min(L-m,(px-a[0])*tx+(py-a[1])*ty)),x=a[0]+tx*t,y=a[1]+ty*t;let nx=-ty,ny=tx;if(nx*(rx-x)+ny*(ry-y)<0){nx=-nx;ny=-ny}
  const zur=(nx*(rx-x)+ny*(ry-y))/(Math.hypot(rx-x,ry-y)||1),d=Math.hypot(x-px,y-py)+(1-zur)*7;if(zur>.35&&d<bd){bd=d;best={x,y,w:Math.atan2(ny,nx),z0,breit:L,a,tx,ty,t}}}return best}
const inPoly=(P,u,h)=>{let d=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>h)!==(b[1]>h)&&u<(b[0]-a[0])*(h-a[1])/(b[1]-a[1])+a[0])d=!d}return d};
// Ein Haus nahe der Straße: echte Fensterrahmen, Tür, Sockel, Dachrinne, Schornstein
export function hausdetail(A,haus,zahl,nx0,ny0){
  const art=zahl%3,br=art===2?1.6:1.05,waende=[];let hoch=-1e9,tief=1e9;
  for(const f of haus){const V=[];for(let i=1;i<f.length;i+=3)V.push([f[i]/10,f[i+1]/10,f[i+2]/10]);
    for(const v of V){hoch=Math.max(hoch,v[2]);tief=Math.min(tief,v[2])}
    if(f[0])continue;let nx=0,ny=0,nz=0;V.forEach((a,i)=>{const b=V[(i+1)%V.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])});const l=Math.hypot(nx,ny);if(l<1e-6||Math.abs(nz)>l)continue;nx/=l;ny/=l;
    const tx=-ny,ty=nx,o=V[0],P=V.map(v=>[(v[0]-o[0])*tx+(v[1]-o[1])*ty,v[2]]);let u0=1e9,u1=-1e9,z0=1e9,z1=-1e9;for(const[u,z]of P){u0=Math.min(u0,u);u1=Math.max(u1,u);z0=Math.min(z0,z);z1=Math.max(z1,z)}
    waende.push({nx,ny,tx,ty,o,P,u0,u1,z0,z1})}
  if(!waende.length)return;
  // Tür: breiteste Wand, die zur Straße zeigt
  let vorn=null,best=0;for(const w of waende){const b=w.u1-w.u0,d=w.nx*(nx0-w.o[0])+w.ny*(ny0-w.o[1]);if(d>0&&b>best&&w.z0<tief+1&&b>1.8){best=b;vorn=w}}
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),eins=new THREE.Vector3(1,1,1);
  const setze=(liste,w,u,z,aus)=>{const x=w.o[0]+w.tx*u+w.nx*aus,y=w.o[1]+w.ty*u+w.ny*aus;q.setFromAxisAngle(Y,Math.atan2(w.nx,-w.ny));liste.push(M.compose(p.set(x,z,-y),q,eins).clone())};
  for(const w of waende){const b=w.u1-w.u0;if(b<1.8)continue;const n=Math.max(1,Math.floor((b-.5)/(br+1.35))),ab=b/n,mitte=vorn===w?Math.floor(n/2):-1;
    for(let e=0;e<6;e++){const z=tief+.95+e*2.8;if(z+1.5>w.z1)break;for(let k=0;k<n;k++){const u=w.u0+ab*(k+.5);if(e===0&&k===mitte)continue;
        if(inPoly(w.P,u-br/2-.1,z+.05)&&inPoly(w.P,u+br/2+.1,z+.05)&&inPoly(w.P,u-br/2-.1,z+1.45)&&inPoly(w.P,u+br/2+.1,z+1.45))setze(A.fenster[art],w,u,z,.02)}}
    if(mitte>=0)setze(A.tuer[zahl%5],w,w.u0+ab*(mitte+.5),Math.max(w.z0,tief)+.02,.03);
    // Sockel und Dachrinne
    const mx=w.o[0]+w.tx*(w.u0+w.u1)/2,my=w.o[1]+w.ty*(w.u0+w.u1)/2,wi=Math.atan2(w.ty,w.tx);
    if(w.z0<tief+.8)kasten(A.fest,mx+w.nx*.03,my+w.ny*.03,w.z0-.4,wi,b+.06,.08,.9,'#77736c');
    const oben=w.P.filter(v=>Math.abs(v[1]-w.z1)<.15);if(oben.length>=2){let a=1e9,c=-1e9;for(const v of oben){a=Math.min(a,v[0]);c=Math.max(c,v[0])}if(c-a>1.5){const u=(a+c)/2;kasten(A.fest,w.o[0]+w.tx*u+w.nx*.12,w.o[1]+w.ty*u+w.ny*.12,w.z1-.14,wi,c-a+.3,.24,.14,'#4b4f54')}}}
  if(hoch-tief>5.5&&vorn){let firstx=0,firsty=0,n=0;for(const f of haus)if(f[0])for(let i=1;i<f.length;i+=3)if(f[i+2]/10>hoch-.3){firstx+=f[i]/10;firsty+=f[i+1]/10;n++}
    if(n>1&&n<9){firstx/=n;firsty/=n;const wi=Math.atan2(vorn.ty,vorn.tx),d=(zahl%2?1:-1)*.9;kasten(A.fest,firstx+vorn.tx*d,firsty+vorn.ty*d,hoch-.9,wi,.55,.55,1.7,'#8a4a38');kasten(A.fest,firstx+vorn.tx*d,firsty+vorn.ty*d,hoch+.8,wi,.7,.7,.12,'#3c3c3e')}}}
export const hausAblage=()=>({fenster:[[],[],[]],tuer:[[],[],[],[],[]],fest:sammler()});
// Fenster und Türen in zwei Stufen: nah mit allen Teilen, sonst nur Rahmen und Scheibe
const fensterFern=[0,1,2].map(i=>MOD[`fenster${i}_fern`]),tuerFern=[0,1,2,3,4].map(i=>MOD[`tuer${i}_fern`]);
export function lodSetzen(l,cx,cz){let a=0,b=0;for(const x of l.m){const p=x.elements,d=(p[12]-cx)**2+(p[14]-cz)**2;if(d<NAH*NAH)l.nah.setMatrixAt(a++,x);else if(d<320*320)l.weit.setMatrixAt(b++,x)}
  l.nah.count=a;l.weit.count=b;l.nah.instanceMatrix.needsUpdate=l.weit.instanceMatrix.needsUpdate=true}
const NAH=45;
export function hausFertig(g,A,fern,lod){const inst=(geo,fernGeo,l)=>{if(!l.length)return;const [nah,weit]=[geo,fernGeo].map(ge=>{const m=new THREE.InstancedMesh(ge,mFest,l.length);l.forEach((x,i)=>m.setMatrixAt(i,x));m.computeBoundingSphere();m.count=0;g.add(m);fern.push([m,340]);return m});lod.push({nah,weit,m:l})};
  A.fenster.forEach((l,i)=>inst(fensterArt[i],fensterFern[i],l));A.tuer.forEach((l,i)=>inst(tuerArt[i],tuerFern[i],l));const f=netz(g,A.fest,mFest);if(f)fern.push([f,500])}
// Grashalme und Büsche: gekreuzte Bilder
const kreuz=()=>{const P=[],U=[],I=[];for(let k=0;k<2;k++){const a=k*Math.PI/2,x=Math.cos(a)*.5,z=Math.sin(a)*.5,n=P.length/3;P.push(-x,0,-z,x,0,z,x,1,z,-x,1,-z);U.push(0,0,1,0,1,1,0,1);I.push(n,n+1,n+2,n,n+2,n+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
const strauchGeo=kreuz();let mBusch,mGrasbueschel;
export function vorbereiten(werkzeug){W=werkzeug;const zz=W.zz;
  mBusch=new THREE.MeshBasicMaterial({map:W.bilder.busch,alphaTest:.4,side:THREE.DoubleSide});mGrasbueschel=new THREE.MeshBasicMaterial({color:0xc4c8bc,map:W.bilder.gras,alphaTest:.35,side:THREE.DoubleSide});
  return[new THREE.Mesh(strauchGeo,mBusch),new THREE.Mesh(strauchGeo,mGrasbueschel),new THREE.Mesh(tafel,mRueck),new THREE.Mesh(tafel,schild('probe',8,8,c=>{c.fillStyle='#fff';c.fillRect(0,0,8,8)})),new THREE.Mesh(fensterArt[0],mFest)]}
const instanz=(g,mat,liste,fern,weit)=>{if(!liste.length)return;const m=new THREE.InstancedMesh(strauchGeo,mat,liste.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
  liste.forEach(([x,z,y,br,ho,dreh],i)=>{q.setFromAxisAngle(Y,dreh);m.setMatrixAt(i,M.compose(p.set(x,z,y),q,s.set(br,ho,br)));m.setColorAt(i,c.setScalar(.9+((i*37)%19)/90))});m.computeBoundingSphere();g.add(m);fern.push([m,weit])};
// Alles aus den Kartendaten für eine Kachel
export function ausstattung(g,e,x,ki,kj,boden,fern,haeuser){const T=W.T;if(!x)return;
  const F=[sammler(),sammler(),sammler(),sammler()],Z=sammler(),Li=sammler();
  const hoch=(X,Y)=>boden(X+ki*T,Y+kj*T);
  // Nebenstraßen, Geh- und Feldwege
  for(const[art,br,l]of x.w){const S=F[art],auf=art===1||art===3?.09:.05+br*.004;let alt=null;
    for(let i=0;i<l.length;i+=2){const ax=l[Math.max(0,i-2)],ay=l[Math.max(1,i-1)],bx=l[Math.min(l.length-2,i+2)],by=l[Math.min(l.length-1,i+3)],d=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/d*br,ny=(bx-ax)/d*br;
      const a=[l[i]+nx,hoch(l[i]+nx,l[i+1]+ny)+auf,-(l[i+1]+ny)],b=[l[i]-nx,hoch(l[i]-nx,l[i+1]-ny)+auf,-(l[i+1]-ny)];
      if(alt){const u=art===1?.8:.4,uv=[alt[1],alt[0],a,b].map(v=>[v[0]*u,v[2]*u]);flaeche(S,[alt[1],alt[0],a,b],'#ffffff',[uv[1],uv[0],uv[2],uv[3]].length?[uv[0],uv[1],uv[2],uv[3]]:uv);
        if(br>=2.4&&art===0&&(i%8)<4){const m0=[(alt[0][0]+alt[1][0])/2,(alt[0][1]+alt[1][1])/2+.012,(alt[0][2]+alt[1][2])/2],m1=[(a[0]+b[0])/2,(a[1]+b[1])/2+.012,(a[2]+b[2])/2],qx=nx/br*.05,qy=ny/br*.05;
          flaeche(Li,[[m0[0]-qx,m0[1],m0[2]+qy],[m0[0]+qx,m0[1],m0[2]-qy],[m1[0]+qx,m1[1],m1[2]-qy],[m1[0]-qx,m1[1],m1[2]+qy]],'#f0efe8')}}
      alt=[a,b]}}
  for(const[S,m]of[[F[0],W.mWeg],[F[1],W.mGeh],[F[2],W.mSand],[F[3],W.mWegHell]]){delete S.c;S.c=[];netz(g,S,m)}
  netz(g,Li,mFest);
  // Gleise: Schwellen und zwei Schienen (Kleinbahn 750 mm)
  for(const[normal,l]of x.g){const spur=normal?.7175:.375;for(let i=2;i<l.length;i+=2){const ax=l[i-2],ay=l[i-1],bx=l[i],by=l[i+1],d=Math.hypot(bx-ax,by-ay);if(d<.05)continue;const w=Math.atan2(by-ay,bx-ax),mx=(ax+bx)/2,my=(ay+by)/2,z=hoch(mx,my);
      kasten(Z,mx,my,z-.05,w,d+.02,spur*2+1.1,.14,'#6e6459');for(let s=.3;s<d;s+=.65)kasten(Z,ax+(bx-ax)*s/d,ay+(by-ay)*s/d,z+.09,w,.22,spur*2+.55,.07,'#4a3526');
      for(const v of[-spur,spur])kasten(Z,mx-Math.sin(w)*v,my+Math.cos(w)*v,z+.16,w,d+.02,.07,.11,'#8d8f93')}}
  // Zäune, Hecken, Mauern, Leitplanken
  const busch=[];
  for(const[art,l]of x.z)for(let i=2;i<l.length;i+=2){const ax=l[i-2],ay=l[i-1],bx=l[i],by=l[i+1],d=Math.hypot(bx-ax,by-ay);if(d<.1)continue;const w=Math.atan2(by-ay,bx-ax),mx=(ax+bx)/2,my=(ay+by)/2,z=hoch(mx,my);
    if(art===0){for(const h of[.45,.95])kasten(Z,mx,my,z+h,w,d,.05,.09,'#8a6a48');for(let s=.1;s<d;s+=.22)kasten(Z,ax+(bx-ax)*s/d,ay+(by-ay)*s/d,z+.08,w,.09,.03,1.05,'#96744f')}
    else if(art===1){kasten(Z,mx,my,z-.1,w,d,.55,1,'#31461f');for(let s=.4;s<d;s+=.8){const px=ax+(bx-ax)*s/d,py=ay+(by-ay)*s/d;busch.push([px,z-.1,-py,1.3,1.5,(px+py)%3])}}
    else if(art===2){kasten(Z,mx,my,z-.2,w,d+.1,.35,1.3,'#93807a');kasten(Z,mx,my,z+1.1,w,d+.14,.45,.1,'#5f5a55')}
    else{kasten(Z,mx,my,z+.5,w,d,.08,.3,'#b9bec4');kasten(Z,ax,ay,z-.1,w,.1,.1,.9,'#777c82')}}
  // Einzelne Gegenstände
  const dinge={};
  for(const[art,px,py,w,wert]of x.p){const z=hoch(px,py),k=(a,b,c,d,e2,f,dx=0,dy=0)=>kasten(Z,px+Math.cos(w)*dx-Math.sin(w)*dy,py+Math.sin(w)*dx+Math.cos(w)*dy,z+a,w,b,c,d,f);
    const zx=Math.cos(w),zy=Math.sin(w),vor=(m,h,br,ho,dreh=0)=>zeigen(g,m,px+Math.cos(w+dreh)*.08,py+Math.sin(w+dreh)*.08,z+h,w+dreh,br,ho);
    const stell=(n,X=px,Y=py,wi=w,zz_=hoch(X,Y))=>(dinge[n]||(dinge[n]=[])).push([X,Y,zz_,wi]);
    if(art===0)stell(wert?'pfosten_l':'pfosten_r');
    else if(art===1)stell('laterne');
    else if(art===2)stell('bank');
    else if(art===3)stell('eimer');
    else if(art===4){k(0,.07,.07,2.6,0,'#8a8f94');vor(schild('halt',128,128,c=>{c.fillStyle='#f7d116';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#0a7a35';c.lineWidth=10;c.beginPath();c.arc(64,64,52,0,7);c.stroke();c.fillStyle='#0a7a35';text(c,'H',64,69,72,90)}),2.35,.55,.55,Math.PI/2);
      stell('haus_halt',px-zx*1.9,py-zy*1.9)}
    else if(art===12)stell('ladesaeule');
    else if(art===13)stell('radbuegel');
    else if(art===14)stell('glascontainer');
    else if(art===15)stell('hydrant');
    else if(art===16)stell('automat');
    else if(art===17){k(0,.07,.07,2.4,0,'#8a8f94');vor(schild('parken',128,128,c=>{c.fillStyle='#1454a3';c.fillRect(2,2,124,124);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(8,8,112,112);c.fillStyle='#fff';text(c,'P',64,68,92,100)}),2.15,.62,.62)}
    else if(art===5){for(const d of[-.55,.55])k(0,.08,.08,1.6,0,'#8a8f94',-.05,d);const m=schild('ort'+wert,256,160,(c,b,h)=>{c.fillStyle='#f7d116';c.fillRect(0,0,b,h);c.strokeStyle='#111';c.lineWidth=7;c.strokeRect(7,7,b-14,h-14);c.fillStyle='#111';text(c,wert,b/2,h*.4,48,b-30);text(c,'Kreis Vorpommern-Rügen',b/2,h*.72,19,b-30)});vor(m,1.55,1.4,.9)}
    else if(art===6){k(0,.08,.08,2.3,0,'#8a8f94');vor(schild('v'+wert,128,128,c=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#cc1417';c.lineWidth=14;c.beginPath();c.arc(64,64,53,0,7);c.stroke();c.fillStyle='#111';text(c,String(wert),64,68,58,84)}),2.1,.7,.7)}
    else if(art===7)stell('briefkasten');
    else if(art===8){kasten(Z,px,py,z,w,.24,.24,8,'#6d5139');k(7.4,.08,1.4,.1,0,'#4a3a2c')}
    else if(art===9){for(const d of[-.7,.7])k(0,.1,.1,1.9,0,'#6d5139',0,d);vor(schild('info',192,128,(c,b,h)=>{c.fillStyle='#e8e4d6';c.fillRect(0,0,b,h);c.fillStyle='#8fb07a';c.fillRect(12,32,100,84);c.strokeStyle='#4a6fa5';c.lineWidth=5;c.beginPath();c.moveTo(12,90);c.lineTo(60,60);c.lineTo(112,72);c.stroke();c.fillStyle='#333';for(let i=0;i<6;i++)c.fillRect(122,36+i*13,56,5);text(c,'Information',b/2,17,22,b)}),1.35,1.5,1)}
    else if(art===10){k(0,.12,.12,2.6,0,'#d9d9d9');const m=schild('kreuz',128,128,c=>{for(const a of[.62,-.62]){c.save();c.translate(64,64);c.rotate(a);c.fillStyle='#cc1417';c.fillRect(-60,-12,120,24);c.fillStyle='#fff';c.fillRect(-42,-9,84,18);c.restore()}});m.userData.ohne=true;vor(m,2.5,1.1,1.1)}
    else if(art===11){const q=w;for(let v=-2.8;v<=2.81;v+=.8){const mx=px-Math.sin(q)*v,my=py+Math.cos(q)*v;kasten(Z,mx,my,boden(mx+ki*T,my+kj*T)-.004,q,3,.45,.016,'#ecebe4')}}}
  modelle(g,dinge,fern,380);
  // Läden und Einrichtungen: Schild (eigene Gestaltung, keine Firmenlogos) und Schaufenster an der Hauswand zur Straße
  const belegt=[];
  for(const[px,py,name,sorte='laden']of x.n){const i=W.naechst(px+ki*T,py+kj*T,130);if(!i)continue;const rx=W.R[i[0]][0]-ki*T,ry=W.R[i[0]][1]-kj*T;
    const[unter,grund,schrift,schau]=ART[sorte]||ART.laden,wand=wandFinden(haeuser,px,py,rx,ry);
    const tafelM=schild('n'+name+sorte,512,128,(c,b,h)=>{c.fillStyle=grund;c.fillRect(0,0,b,h);c.strokeStyle=schrift;c.lineWidth=4;c.strokeRect(7,7,b-14,h-14);c.fillStyle=schrift;text(c,name,b/2,unter&&unter!==name?50:h/2+2,54,b-40);if(unter&&unter!==name)text(c,unter,b/2,98,28,b-40)});
    if(wand){// nebeneinander statt ineinander: freien Platz an derselben Wand suchen, sonst nur ein Schild darüber
      const{w,z0,breit,a,tx,ty,t}=wand,m=Math.min(1.9,breit/2),frei=(X,Y)=>!belegt.some(p=>Math.hypot(p[0]-X,p[1]-Y)<3.5);
      let platz=null;for(const v of[0,3.6,-3.6,7.2,-7.2,10.8,-10.8]){const u=t+v;if(u<m-.01||u>breit-m+.01)continue;const X=a[0]+tx*u,Y=a[1]+ty*u;if(frei(X,Y)){platz=[X,Y];break}}
      if(!platz){const h=belegt.filter(p=>Math.hypot(p[0]-wand.x,p[1]-wand.y)<3.5).length;zeigen(g,tafelM,wand.x+Math.cos(w)*.23,wand.y+Math.sin(w)*.23,z0+2.75+h*.7,w,2.6,.65);belegt.push([wand.x,wand.y]);continue}
      belegt.push(platz);const[wx,wy]=platz,zx=Math.cos(w),zy=Math.sin(w),br=Math.min(3.4,Math.max(1.6,breit-.3));
      if(schau&&SCHAU[schau]){kasten(Z,wx+zx*.1,wy+zy*.1,z0+.32,w,.12,br+.14,2.02,'#3a3d40');zeigen(g,SCHAU[schau],wx+zx*.175,wy+zy*.175,z0+1.33,w,br,1.86)}
      zeigen(g,tafelM,wx+zx*.21,wy+zy*.21,z0+2.75,w,Math.min(br+.3,3.2),Math.min(br+.3,3.2)/4)}
    else{const d=Math.hypot(rx-px,ry-py)||1,w=Math.atan2(ry-py,rx-px),f=Math.max(0,Math.min(d-6.2,7)),vx=px+(rx-px)/d*f,vy=py+(ry-py)/d*f,z=hoch(vx,vy);
      kasten(Z,vx,vy,z,w,.08,.08,2.4,'#444a50');zeigen(g,tafelM,vx+Math.cos(w)*.07,vy+Math.sin(w)*.07,z+2.75,w,2.4,.6)}}
  const fest=netz(g,Z,mFest);if(fest)fern.push([fest,650]);
  // Büsche aus den Höhendaten
  const S=x.s;for(let i=0;i<S.length;i+=3){const px=S[i],py=S[i+1],h=S[i+2];busch.push([px,hoch(px,py)-.25,-py,Math.max(1.6,h*1.5),h*1.15+.2,(px*7+py)%3])}
  instanz(g,mBusch,busch,fern,420);
  // Grasbüschel und Blumen am Straßenrand
  const gras=[];let s=(ki*92821+kj*68917)>>>0;const z0=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
  for(let n=0;n<W.R.length;n++){const[rx,ry]=W.R[n];if(Math.floor(rx/T)!==ki||Math.floor(ry/T)!==kj)continue;const stadt=W.o[n];
    for(let k=0;k<(stadt?2:9);k++){const q=(z0()<.5?-1:1)*((stadt?6:3.7)+z0()*z0()*6),lang=z0()*3-1.5,nm=W.NORM[n],X=rx+nm[0]*q+nm[1]*lang,Y=ry+nm[1]*q-nm[0]*lang,h=.22+z0()*.34;gras.push([X-ki*T,boden(X,Y)-.03,-(Y-kj*T),h*2.4,h,z0()*3.14])}}
  instanz(g,mGrasbueschel,gras,fern,130);
}
