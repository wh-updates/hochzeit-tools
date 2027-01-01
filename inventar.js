/* Straßeninventar: Verkehrszeichen und Zebrastreifen nach Mapillary (umland/inventar.json),
   Leitpfosten, Leitplanken (Lage nach Regel, nicht vermessen) und Randlinien. */
export async function baueInventar(T,sc,korn){
const MOEB=await fetch('./umland/strassenmoebel.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}));
const ZAUN=await fetch('./umland/zaun.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}));
const DATEN=await fetch('./umland/inventar.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}));
/* Bildtafeln: 8x8 Felder */
const c=document.createElement('canvas');c.width=c.height=1024;const z=c.getContext('2d');
const kr=(r,f)=>{z.fillStyle=f;z.beginPath();z.arc(0,0,r,0,7);z.fill()},poly=(p,f)=>{z.fillStyle=f;z.beginPath();p.forEach(([a,b],i)=>i?z.lineTo(a,b):z.moveTo(a,b));z.closePath();z.fill()},
 strich=(p,w,f='#111')=>{z.strokeStyle=f;z.lineWidth=w;z.lineCap=z.lineJoin='round';z.beginPath();p.forEach(([a,b],i)=>i?z.lineTo(a,b):z.moveTo(a,b));z.stroke()},
 wort=(t,s,f='#111',y=2)=>{z.fillStyle=f;z.font=`700 ${s}px Arial`;z.textAlign='center';z.textBaseline='middle';z.fillText(t,0,y)},
 ring=()=>{kr(62,'#c1121c');kr(48,'#fff')},blau=()=>{kr(62,'#fff');kr(59,'#154889')},quad=()=>{poly([[-60,-60],[60,-60],[60,60],[-60,60]],'#fff');poly([[-56,-56],[56,-56],[56,56],[-56,56]],'#154889')},
 gefahr=()=>{poly([[0,-60],[64,52],[-64,52]],'#c1121c');poly([[0,-36],[44,41],[-44,41]],'#fff')},
 pfeil=(p,f='#fff',w=13)=>{strich(p,w,f);const[a,b]=p.at(-2),[x,y]=p.at(-1),h=Math.atan2(y-b,x-a);poly([[x+Math.cos(h)*20,y+Math.sin(h)*20],[x-Math.sin(h)*17,y+Math.cos(h)*17],[x+Math.sin(h)*17,y-Math.cos(h)*17]],f)},
 mann=(x,y,f)=>{z.fillStyle=f;z.beginPath();z.arc(x+4,y-26,7,0,7);z.fill();strich([[x+2,y-14],[x,y+6],[x-13,y+24]],8,f);strich([[x,y+6],[x+12,y+24]],8,f);strich([[x-12,y-4],[x+1,y-13],[x+15,y-2]],7,f)};
const MAL={give:()=>{poly([[-64,-52],[64,-52],[0,60]],'#c1121c');poly([[-44,-40],[44,-40],[0,39]],'#fff')},
 stop:()=>{const a=r=>Array.from({length:8},(_,k)=>[Math.cos(k*.7854+.3927)*r,Math.sin(k*.7854+.3927)*r]);poly(a(64),'#c1121c');poly(a(59),'#fff');poly(a(55),'#c1121c');wort('STOP',38,'#fff')},
 prio:()=>{const a=r=>[[0,-r],[r,0],[0,r],[-r,0]];poly(a(64),'#111');poly(a(62),'#fff');poly(a(44),'#f7ba0b')},
 kreuz:()=>{gefahr();strich([[0,-16],[0,32]],11);strich([[-18,14],[18,14]],7)},
 kreis:()=>{blau();for(let k=0;k<3;k++){const a=k*2.094;z.strokeStyle='#fff';z.lineWidth=10;z.beginPath();z.arc(0,0,32,a,a+1.3);z.stroke();const e=a+1.3,x=Math.cos(e)*32,y=Math.sin(e)*32;poly([[x+Math.cos(e)*13,y+Math.sin(e)*13],[x-Math.cos(e)*13,y-Math.sin(e)*13],[x-Math.sin(e)*19,y+Math.cos(e)*19]],'#fff')}},
 einf:()=>{kr(62,'#c1121c');poly([[-42,-11],[42,-11],[42,11],[-42,11]],'#fff')},zu:ring,
 ueber:()=>{ring();for(const[x,f]of[[-18,'#c1121c'],[18,'#111']]){poly([[x-13,-6],[x-8,-18],[x+8,-18],[x+13,-6],[x+13,14],[x-13,14]],f)}},
 halt:()=>{kr(62,'#c1121c');kr(50,'#154889');strich([[-34,-34],[34,34]],11,'#c1121c');strich([[34,-34],[-34,34]],11,'#c1121c')},
 park_nein:()=>{kr(62,'#c1121c');kr(50,'#154889');strich([[-34,-34],[34,34]],11,'#c1121c')},
 park:()=>{quad();wort('P',92,'#fff',4)},zebra:()=>{quad();poly([[0,-46],[52,42],[-52,42]],'#fff');mann(0,10,'#111')},
 spiel:()=>{quad();mann(-20,8,'#fff');mann(20,18,'#fff')},
 kurve_l:()=>{gefahr();pfeil([[12,32],[12,8],[-6,-6]],'#111',9)},kurve_r:()=>{gefahr();pfeil([[-12,32],[-12,8],[6,-6]],'#111',9)},
 achtung:()=>{gefahr();wort('!',56,'#111',14)},wild:()=>{gefahr();strich([[-18,22],[-8,6],[10,6],[20,-8]],9);strich([[-8,6],[-12,32]],5);strich([[10,6],[16,32]],5);strich([[20,-8],[12,-18]],4)},
 kinder:()=>{gefahr();mann(-10,8,'#111');mann(12,14,'#111')},bau:()=>{gefahr();mann(-6,6,'#111');poly([[2,32],[18,10],[32,32]],'#111')},
 huckel:()=>{gefahr();z.fillStyle='#111';z.beginPath();z.arc(0,30,22,Math.PI,0);z.fill()},
 ampel_w:()=>{gefahr();for(const[y,f]of[[-6,'#c1121c'],[10,'#f7ba0b'],[26,'#00763a']]){z.save();z.translate(0,y);kr(7,f);z.restore()}},
 rechts:()=>{blau();pfeil([[-26,26],[-26,0],[16,0]])},links:()=>{blau();pfeil([[26,26],[26,0],[-16,0]])},gerade:()=>{blau();pfeil([[0,32],[0,-22]])},vorbei:()=>{blau();pfeil([[-22,-22],[16,16]])},
 rad:()=>{blau();z.strokeStyle='#fff';z.lineWidth=6;for(const x of[-24,24]){z.beginPath();z.arc(x,12,17,0,7);z.stroke()}strich([[-24,12],[-8,-14],[14,-14],[24,12],[0,12],[-8,-14]],5,'#fff')},
 andreas:()=>{for(const w of[.5,-.5]){z.save();z.rotate(w);poly([[-64,-11],[64,-11],[64,11],[-64,11]],'#c1121c');poly([[-38,-9],[38,-9],[38,9],[-38,9]],'#fff');z.restore()}},
 fussweg:()=>{blau();mann(0,6,'#fff')},wegweiser:()=>{poly([[-62,-38],[62,-38],[62,38],[-62,38]],'#111');poly([[-58,-34],[58,-34],[58,34],[-58,34]],'#ffd500');for(const y of[-16,6])strich([[-44,y],[34,y]],7);pfeil([[10,22],[40,22]],'#111',5)}};
for(const v of[10,20,30,40,50,60,70,80,90,100,120])MAL[v]=()=>{ring();wort(v,v>99?46:56)};
const ART=Object.keys(MAL);ART.forEach((k,i)=>{z.save();z.translate((i%8)*128+64,(i>>3)*128+64);MAL[k]();z.restore()});
const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const tafel=new T.MeshStandardMaterial({map:tex,alphaTest:.5,roughness:.35,side:T.DoubleSide});
tafel.onBeforeCompile=s=>{s.vertexShader='attribute vec2 zelle;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=uv/8.+zelle;');s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(.42,.43,.45);')};
const quader=(liste)=>{const g=[];for(const[w,h,t,x,y,zz,f]of liste){const b=new T.BoxGeometry(w,h,t).toNonIndexed().translate(x,y,zz),col=new T.Color(f),C=new Float32Array(b.attributes.position.count*3);for(let i=0;i<C.length;i+=3)col.toArray(C,i);b.setAttribute('color',new T.BufferAttribute(C,3));g.push(b)}
 const n=g.reduce((a,b)=>a+b.attributes.position.count,0),out=new T.BufferGeometry();for(const name of['position','normal','color']){const A=new Float32Array(n*3);let p=0;for(const b of g){A.set(b.attributes[name].array,p);p+=b.attributes[name].array.length}out.setAttribute(name,new T.BufferAttribute(A,3))}return out};
/* x = Fahrtrichtung */
const G={pfosten:quader([[.09,1,.11,0,.5,0,0xf2f2ee],[.094,.18,.114,0,.8,0,0x17181a],[.096,.12,.04,0,.8,0,0xe8eef0]]),
planke:quader([[4.02,.07,.06,0,.5,0,0x9aa2a8],[4.02,.06,.025,0,.59,-.015,0x858d93],[4.02,.07,.06,0,.68,0,0xb4bcc1],[.07,.72,.1,-1,.36,-.08,0x6f767b],[.07,.72,.1,1,.36,-.08,0x6f767b]]),
 zaun:quader([[2,.08,.05,0,.9,0,0x6b5338],[2,.08,.05,0,.45,0,0x6b5338],[.1,1.1,.1,-.95,.55,0,0x5a4630],[.1,1.1,.1,0,.55,0,0x5a4630]]),mauer:quader([[2.05,1.1,.32,0,.55,0,0x8f8578],[2.05,.09,.42,0,1.14,0,0xa39a8d]]),hecke:quader([[2.1,1.15,.7,0,.57,0,0x4a5a2c],[1.5,.3,.55,.1,1.24,0,0x56672f]]),
 mast:quader([[.06,2.75,.06,0,1.37,0,0x8c9195]]),ampel:quader([[.1,3.2,.1,0,1.6,0,0x4b5054],[.3,.85,.26,0,3,.12,0x17181a],[.14,.14,.02,0,3.27,.26,0xc1121c],[.14,.14,.02,0,3,.26,0x5a4a10],[.14,.14,.02,0,2.73,.26,0x0e3a1c]])};
const matt=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.15});
const farbe=korn(new T.MeshStandardMaterial({color:0xd9d9d4,roughness:.8,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(1,1,1);
const setze=(m,i,f,kipp=0,ri=0)=>{E.set(0,f.r,0);Q.setFromEuler(E);if(kipp){const a=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0).cross(new T.Vector3(Math.cos(ri),0,-Math.sin(ri))),kipp);/* in Fahrtrichtung */Q.premultiply(a)}M.compose(V.set(f.x,f.h,-f.y),Q,S);m.setMatrixAt(i,M)};
const RASTER=new Map(),rk=(x,y)=>(x>>3)+'_'+(y>>3);
const inst=(gr,geo,mat,l,weich)=>{if(!l.length)return null;const m=new T.InstancedMesh(geo,mat,l.length);l.forEach((f,i)=>setze(m,i,f));m.receiveShadow=true;gr.add(m);if(weich)l.forEach((f,i)=>{(f.ms||(f.ms=[])).push([m,i])});return m};
/* Zeichen aus den Daten im Kasten einer Kachel bzw. Ortskarte */
function zeichen(gr,liste,o){const{h,strassen,frei}=o,schild=[],ampel=[],P=[],I=[];
 for(const[x0,y0,art,ri]of liste){let x=x0,y=y0;
  if(art==='streifen'){let best=null,bd=9;for(const s of strassen)for(let i=1;i<s.pts.length;i++){const[ax,ay]=s.pts[i-1],[bx,by]=s.pts[i],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),d=Math.hypot(x-ax-dx*t,y-ay-dy*t);if(d<bd){bd=d;const l=Math.sqrt(l2);best=[ax+dx*t,ay+dy*t,dx/l,dy/l,s.br]}}
   if(!best||best[4]<4)continue;const[mx,my,ux,uy,br]=best;for(let q=-br/2+.45;q<br/2-.3;q+=1){const n=P.length/3;for(const[a,b]of[[-1.6,q-.25],[1.6,q-.25],[1.6,q+.25],[-1.6,q+.25]]){const px=mx+ux*a-uy*b,py=my+uy*a+ux*b;P.push(px,h(px,py)+.16,-py)}I.push(n,n+1,n+2,n,n+2,n+3)}continue}
  /* nie auf die Fahrbahn: zur Seite rücken */
  if(!frei(x,y)){let ok=false;for(let d=1;d<=6&&!ok;d+=.8)for(let k=0;k<8&&!ok;k++){const a=k*.7854,px=x0+Math.cos(a)*d,py=y0+Math.sin(a)*d;if(frei(px,py)){x=px;y=py;ok=true}}if(!ok)continue}
  const a=(ri??0)*Math.PI/180;(art==='ampel'?ampel:schild).push({x,y,h:h(x,y)-.02,r:Math.PI-a,art})}
 inst(gr,G.ampel,matt,ampel,1);
 if(schild.length){inst(gr,G.mast,matt,schild,1);const g=new T.PlaneGeometry(.66,.66).translate(0,2.45,.045),Z=new Float32Array(schild.length*2);schild.forEach((f,i)=>{const k=ART.indexOf(f.art);Z[i*2]=(k%8)/8;Z[i*2+1]=(7-(k>>3))/8});g.setAttribute('zelle',new T.InstancedBufferAttribute(Z,2));inst(gr,g,tafel,schild,1)}
 if(I.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);const m=new T.Mesh(g,farbe);m.receiveShadow=true;gr.add(m)}
 return[...schild,...ampel]}
function zaeune(gr,key,ox,oy,h,sperre,nur){const L={z:[],m:[],h:[],p:[]};for(const[k0,a,b,c,d]of ZAUN[key]||[]){const k=k0==='P'?'p':k0;if(nur&&k0!==nur)continue;const ax=ox+a/10,ay=oy+b/10,bx=ox+c/10,by=oy+d/10,l=Math.hypot(bx-ax,by-ay);if(l<.3)continue;const n=Math.max(1,Math.round(l/(k==='p'?4:2))),r=Math.atan2(by-ay,bx-ax),s=l/n/(k==='p'?4:2);for(let i=0;i<n;i++){const x=ax+(bx-ax)*(i+.5)/n,y=ay+(by-ay)*(i+.5)/n;if(!sperre(x,y,ax+(bx-ax)*i/n,ay+(by-ay)*i/n,ax+(bx-ax)*(i+1)/n,ay+(by-ay)*(i+1)/n))continue;L[k].push({x,y,h:h(x,y)-.05,r,s})}}
 for(const[k,geo]of[['z',G.zaun],['m',G.mauer],['h',G.hecke],['p',G.planke]]){const m=inst(gr,geo,matt,L[k]);if(m)L[k].forEach((f,i)=>{setze(m,i,f);m.getMatrixAt(i,M);M.scale(V.set(f.s,1,1));m.setMatrixAt(i,M)})}}
Object.assign(G,{lampe:quader([[.12,4.8,.12,0,2.4,0,0x3b4246],[.08,.08,.7,0,4.8,.3,0x3b4246],[.24,.14,.42,0,4.76,.66,0x2c3134]]),glut:new T.BoxGeometry(.18,.05,.32).translate(0,4.67,.66),
 bank:quader([[1.6,.07,.42,0,.45,0,0x7a5a3a],[1.6,.3,.06,0,.72,-.2,0x7a5a3a],[.08,.45,.4,-.66,.22,0,0x3a3d40],[.08,.45,.4,.66,.22,0,0x3a3d40]]),eimer:quader([[.36,.7,.36,0,.55,0,0x4b5054],[.42,.07,.42,0,.93,0,0x2e3336],[.08,.3,.08,0,.15,0,0x2e3336]]),
 hydrant:quader([[.26,.7,.26,0,.35,0,0xb52a22],[.34,.14,.34,0,.72,0,0x8f1f1a],[.46,.12,.14,0,.48,0,0x8f1f1a]]),strommast:quader([[.24,9,.24,0,4.5,0,0x6b5a45],[1.5,.1,.1,0,8.6,0,0x55483a],[.06,.16,.06,-.65,8.73,0,0x9fb4b0],[.06,.16,.06,.65,8.73,0,0x9fb4b0]]),
 kasten:quader([[.1,.8,.1,0,.4,0,0x55595c],[.44,.56,.28,0,1.08,0,0xf2c400],[.3,.04,.02,0,1.18,.15,0x222222]]),radstand:quader([-.9,-.3,.3,.9].flatMap(x=>[[.05,.7,.05,x,.35,-.3,0x7c8287],[.05,.7,.05,x,.35,.3,0x7c8287],[.05,.05,.65,x,.72,0,0x7c8287]]))});
const glut=new T.MeshStandardMaterial({color:0xd9d4c4,roughness:.4,emissive:0xffd9a0,emissiveIntensity:0});
/* weicher Lichtfleck am Boden, ohne harte Kante */
const lc=document.createElement('canvas');lc.width=lc.height=128;{const k=lc.getContext('2d'),gr=k.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++){const t=i/8;gr.addColorStop(t,`rgba(255,214,150,${(.55*(1-t)*(1-t)).toFixed(3)})`)}k.fillStyle=gr;k.fillRect(0,0,128,128)}
const fleck=new T.MeshBasicMaterial({map:new T.CanvasTexture(lc),transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,opacity:0,visible:false});
const G_fleck=new T.PlaneGeometry(13,13).rotateX(-Math.PI/2).translate(0,.2,1.2);
function nacht(n){glut.emissiveIntensity=n*1.6;fleck.opacity=n*.7;fleck.visible=n>.04}
function moebel(gr,key,ox,oy,{h,strassen,frei,sperre,drin}){const L={lampe:[],bank:[],eimer:[],hydrant:[],strommast:[],kasten:[],radstand:[]};
 for(const[a,b,art]of MOEB[key]||[]){let x=ox+a/10,y=oy+b/10;if(!drin(x,y))continue;const x0=x,y0=y;if(!frei(x,y)){let ok=false;for(let d=1;d<=6&&!ok;d+=.8)for(let k=0;k<8&&!ok;k++){const px=x0+Math.cos(k*.7854)*d,py=y0+Math.sin(k*.7854)*d;if(frei(px,py)){x=px;y=py;ok=true}}if(!ok)continue}
  /* Masten und Kästen mindestens 0,7 m neben dem Fahrbahnrand */
  for(const s of strassen)for(let i=1;i<s.pts.length;i++){const[ax,ay]=s.pts[i-1],[bx,by]=s.pts[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),px=x-ax-dx*t,py=y-ay-dy*t,d=Math.hypot(px,py),soll=(s.br||0)/2+.7;if(s.br>=3.5&&d<soll&&d>.05){const nx=x+px/d*(soll-d),ny=y+py/d*(soll-d);if(frei(nx,ny)){x=nx;y=ny}}}
  /* zur Straße gedreht */
  let bd=30,r=0;for(const s of strassen)for(let i=1;i<s.pts.length;i++){const[ax,ay]=s.pts[i-1],[bx,by]=s.pts[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),px=ax+dx*t-x,py=ay+dy*t-y,d=Math.hypot(px,py);if(d<bd){bd=d;r=Math.atan2(px,-py)}}
  const k=art==='mast'?'strommast':art==='rad'?'radstand':art,f={x,y,h:h(x,y)-.03,r};L[k].push(f);if(k==='strommast')sperre(x,y)}
 const alle=[];for(const k in L){const m=inst(gr,G[k],matt,L[k],k==='strommast'?0:1);if(k!=='strommast')alle.push(...L[k]);if(k==='lampe'&&m){const g=inst(gr,G.glut,glut,L[k]),p=inst(gr,G_fleck,fleck,L[k]);L[k].forEach((f,i)=>f.aus=[[g,i],[p,i]])}}
 return alle}
const merke=(l)=>{for(const f of l){const k=rk(Math.floor(f.x),Math.floor(f.y));if(!RASTER.has(k))RASTER.set(k,[]);RASTER.get(k).push(f)}return l};
const vergiss=l=>{for(const f of l){const k=rk(Math.floor(f.x),Math.floor(f.y)),a=RASTER.get(k);if(a){const i=a.indexOf(f);if(i>=0)a.splice(i,1)}}};
/* Fahrzeug streift Pfosten oder Schild: es kippt weg */
function ramm(x,y,ri){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const f of RASTER.get((((Math.floor(x))>>3)+i)+'_'+(((Math.floor(y))>>3)+j))||[]){if(f.um||Math.hypot(f.x-x,f.y-y)>1.25)continue;f.um=1;for(const[m,n]of f.aus||[]){m.setMatrixAt(n,new T.Matrix4().makeScale(0,0,0));m.instanceMatrix.needsUpdate=true}for(const[m,n]of f.ms||[]){setze(m,n,f,1.45,ri);m.instanceMatrix.needsUpdate=true}}}
/* Leitplanke am Straßenrand: durchlaufendes Wellprofil, Pfosten alle 2 m, Enden in den Boden abgesenkt */
const plM=new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.5,side:T.DoubleSide}),PROFIL=[[.0,.45],[.055,.51],[.01,.565],[.01,.605],[.055,.66],[.0,.72]],PF=[.6,.64,.68],PD=[.38,.41,.44];
function band(gr,laeufe){const P=[],C=[],IX=[];
 const kasten=(x,y,h,c,sn)=>{const n=P.length/3,a=.04,b=.03,E=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+c*u-sn*v,y+sn*u+c*v]);for(const z of[0,.68])for(const[X_,Y_]of E){P.push(X_,h+z,-Y_);C.push(...PD)}for(let k=0;k<4;k++){const p=n+k,q=n+(k+1)%4;IX.push(p,q,q+4,p,q+4,p+4)}IX.push(n+4,n+5,n+6,n+4,n+6,n+7)};
 const pfosten=[];for(const L of laeufe){if(L.length<2)continue;const Q=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];for(let k=i>1?1:0;k<=2;k++){const t=k/2;Q.push([a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.h+(b.h-a.h)*t])}}
  const n0=P.length/3,m=PROFIL.length,N=Q.length;Q.forEach(([x,y,h],i)=>{const[ax,ay]=Q[Math.max(0,i-1)],[bx,by]=Q[Math.min(N-1,i+1)],l=Math.hypot(bx-ax,by-ay)||1,c=(bx-ax)/l,sn=(by-ay)/l,v=L[0].seite,/* Welle zeigt zur Fahrbahn */nx=sn*v,ny=-c*v,ende=Math.min(i,N-1-i),tief=ende>=3?0:[.55,.3,.1][ende];
   for(const[d,z]of PROFIL){P.push(x+nx*d,h+z-tief,-(y+ny*d));C.push(...(d>.03?PF:PD))}
   if(i)for(let k=0;k<m-1;k++){const p=n0+(i-1)*m+k,q=n0+i*m+k;IX.push(p,q,q+1,p,q+1,p+1)}
   if(ende>=1)pfosten.push([x-nx*.05,y-ny*.05,h-tief,c,sn])})}
 for(const p of pfosten)kasten(...p);
 if(!IX.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(IX);g.computeVertexNormals();const me=new T.Mesh(g,plM);me.receiveShadow=true;me.userData.ohneAO=true;gr.add(me);return me}
return{band,moebel,nacht,quader,daten:DATEN,zaeune,zeichen,inst,G,matt,farbe,merke,vergiss,ramm}}
