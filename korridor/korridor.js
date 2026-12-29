// Teststrecke Putbus–Binz: Kacheln werden während der Fahrt nachgeladen und wieder verworfen
import * as THREE from 'three';
// derselbe schonende Bild-Upload wie im Spiel (ohne ihn bricht die Grafik auf Mali-Chips ab)
import {sicher} from '../start.js';
const S=await(await fetch('strecke.json')).json(),T=S.t,R=S.r,DA=new Set(S.k);
const handy=matchMedia('(pointer:coarse)').matches,info=document.getElementById('info');
let gl=null,cv0;for(let i=0;!gl;i++){cv0=document.createElement('canvas');const g=cv0.getContext('webgl2',{antialias:true,powerPreference:handy?'default':'high-performance',alpha:false,stencil:false});if(g&&!g.isContextLost())gl=g;else{info.textContent='Grafik ist nach einem Abbruch noch gesperrt. Es geht von selbst weiter …\nSonst Chrome ganz beenden und neu öffnen. ('+i*3+' s)';await new Promise(r=>setTimeout(r,3000))}}
const re=new THREE.WebGLRenderer({canvas:cv0,context:gl});re.setPixelRatio(Math.min(devicePixelRatio,handy?1.25:1.5));document.body.prepend(re.domElement);
const gpu=(()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).slice(0,60)})();
const bericht=t=>{if(location.protocol==='https:')fetch('../update.php?bericht=1',{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:`Teststrecke · ${t} · ${gpu}`}).catch(()=>{})};
const sz=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.3,1500),HIMMEL=0xbcd3ea;sz.background=new THREE.Color(HIMMEL);sz.fog=new THREE.Fog(HIMMEL,350,900);
sz.add(new THREE.HemisphereLight(0xffffff,0x77705f,2.1));const so=new THREE.DirectionalLight(0xfff0d8,1.4);so.position.set(-.5,1,.6);sz.add(so);
const groesse=()=>{re.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',groesse);groesse();
const boden=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x7d8a68}));boden.position.y=-.6;sz.add(boden);
const L=o=>new THREE.MeshLambertMaterial(o);
// Fensterfeld 3 m × 2,8 m
const fc=document.createElement('canvas');fc.width=fc.height=64;{const g=fc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#e8e8e8';g.fillRect(17,14,30,34);g.fillStyle='#4a5866';g.fillRect(20,17,24,28);g.fillStyle='#e8e8e8';g.fillRect(31,17,2,28)}
const ft=new THREE.CanvasTexture(fc);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.colorSpace=THREE.SRGBColorSpace;sicher(ft);
const mWand=L({map:ft,vertexColors:true,side:THREE.DoubleSide}),mDach=L({vertexColors:true,side:THREE.DoubleSide}),mWeg=L({color:0x55585c,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),mStr=new THREE.MeshBasicMaterial({color:0xe6e6e0,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
const krone=new THREE.IcosahedronGeometry(1,1),stamm=new THREE.CylinderGeometry(.13,.2,1,5,1,true).translate(0,.5,0),mKrone=L({color:0xffffff,flatShading:true}),mStamm=L({color:0x5c4a37});
const WAND=['#e9e4d8','#d8cbb4','#c4745a','#efeae2','#b9624a','#d9d6cf','#e6d5a8','#f2f0ea'].map(c=>new THREE.Color(c));
const kacheln=new Map();let bytes=0,holt=0,fertig=[];
const bild=async(blob,klein)=>createImageBitmap(blob,klein?{resizeWidth:256,resizeHeight:256,resizeQuality:'medium'}:{});
const textur=b=>{const t=new THREE.Texture(b);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=handy?2:4;t.needsUpdate=true;sicher(t);re.initTexture(t);return t};
// Höhe wie im sichtbaren Geländenetz (10-m-Raster, gleiche Dreiecksteilung)
const hoehe=(h,x,y)=>{const u=Math.min(49.999,Math.max(0,x/10)),v=Math.min(49.999,Math.max(0,y/10)),i=u|0,j=v|0,a=u-i,b=v-j,p=j*202+i*2,o=h[p],r=h[p+2],n=h[p+202],m=h[p+204];return(a+b<=1?o+a*(r-o)+b*(n-o):m+(1-a)*(n-m)+(1-b)*(r-m))/10};
async function hole(k){holt++;const e={stufe:0};kacheln.set(k,e);try{
  const[a,c]=await Promise.all([fetch(`tiles/k${k}.json`),fetch(`tiles/k${k}.jpg`)]);if(!a.ok||!c.ok)throw 0;
  const txt=await a.text(),blob=await c.blob();bytes+=txt.length+blob.size;
  e.d=JSON.parse(txt);e.blob=blob;e.bild=await bild(blob,true);fertig.push(k)}catch{setTimeout(()=>kacheln.delete(k),3000)}holt--}
function baue(k){const e=kacheln.get(k);if(!e||!e.d)return;const[ki,kj]=k.split('_').map(Number),g=new THREE.Group(),d=e.d,h=d.h;g.position.set(ki*T,0,-kj*T);
  const pg=new THREE.PlaneGeometry(T,T,50,50),P=pg.attributes.position,U=pg.attributes.uv;
  for(let j=0;j<51;j++)for(let i=0;i<51;i++){const n=j*51+i;P.setXYZ(n,i*10,h[j*202+i*2]/10,-j*10);U.setXY(n,i/50,j/50)}
  const ix=pg.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  pg.computeVertexNormals();e.mat=L({map:textur(e.bild)});g.add(new THREE.Mesh(pg,e.mat));
  const cv=new OffscreenCanvas(256,256),cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(e.bild,0,0);const px=cx.getImageData(0,0,256,256).data;
  const W={p:[],c:[],u:[]},D={p:[],c:[]},col=new THREE.Color();
  d.b.forEach((haus,hn)=>{let tief=1e9;for(const f of haus)for(let i=3;i<f.length;i+=3)tief=Math.min(tief,f[i]/10);
    const wf=WAND[(hn*7+ki*3+kj)%WAND.length&7]||WAND[0];
    for(const f of haus){const dach=f[0],V=[];for(let i=1;i<f.length;i+=3)V.push([f[i]/10,f[i+1]/10,f[i+2]/10]);
      let nx=0,ny=0,nz=0;V.forEach((a,i)=>{const b=V[(i+1)%V.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])});
      const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),flach=V.map(v=>az>=ax&&az>=ay?new THREE.Vector2(v[0],v[1]):ax>=ay?new THREE.Vector2(v[1],v[2]):new THREE.Vector2(v[0],v[2]));
      if(dach){let x=0,y=0;V.forEach(v=>{x+=v[0];y+=v[1]});const q=4*((255-Math.min(255,Math.max(0,y/V.length/T*256|0)))*256+Math.min(255,Math.max(0,x/V.length/T*256|0)));col.setRGB(px[q]/255,px[q+1]/255,px[q+2]/255,THREE.SRGBColorSpace)}
      const l=Math.hypot(nx,ny)||1,tx=-ny/l,ty=nx/l,Z=dach?D:W,c=dach?col:wf;
      for(const tri of THREE.ShapeUtils.triangulateShape(flach,[]))for(const i of tri){const v=V[i];Z.p.push(v[0],v[2],-v[1]);Z.c.push(c.r,c.g,c.b);if(!dach)W.u.push((v[0]*tx+v[1]*ty)/3,(v[2]-tief)/2.8)}}});
  for(const[Z,m]of[[W,mWand],[D,mDach]])if(Z.p.length){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(Z.p,3));b.setAttribute('color',new THREE.Float32BufferAttribute(Z.c,3));if(Z.u)b.setAttribute('uv',new THREE.Float32BufferAttribute(Z.u,2));b.computeVertexNormals();g.add(new THREE.Mesh(b,m))}
  const n=d.t.length/3;if(n){const kr=new THREE.InstancedMesh(krone,mKrone,n),st=new THREE.InstancedMesh(stamm,mStamm,n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();
    for(let i=0;i<n;i++){const x=d.t[i*3],y=d.t[i*3+1],t=d.t[i*3+2],z=hoehe(h,x,y),r=Math.min(4.5,1+t*.17);
      kr.setMatrixAt(i,m.compose(p.set(x,z+t-t*.42,-y),q,s.set(r,t*.42,r)));st.setMatrixAt(i,m.compose(p.set(x,z,-y),q,s.set(1,t*.45,1)));
      kr.setColorAt(i,col.setHSL(.25+((x*7+y*13)%10)/250,.34,.23+((x*3+y)%7)/100))}
    g.add(kr,st);e.baeume=[kr,st]}
  // Fahrbahn aus den Streckenpunkten dieser Kachel
  const weg=[],mitte=[];for(let i=0;i+1<R.length;i++){const[ax,ay]=R[i],[bx,by]=R[i+1];if(Math.floor(ax/T)!==ki||Math.floor(ay/T)!==kj)continue;
    const l=Math.hypot(bx-ax,by-ay);if(!l)continue;const ox=-(by-ay)/l,oy=(bx-ax)/l;
    const band=(z,br,auf,von,bis,nl,nq)=>{const e_=(t,q)=>{const x=ax+(bx-ax)*t+ox*br*q-ki*T,y=ay+(by-ay)*t+oy*br*q-kj*T;return[x,hoehe(h,x,y)+auf,-y]};
      for(let u=0;u<nl;u++)for(let v=0;v<nq;v++){const t0=von+(bis-von)*u/nl,t1=von+(bis-von)*(u+1)/nl,q0=v*2/nq-1,q1=(v+1)*2/nq-1;z.push(...e_(t0,q0),...e_(t1,q0),...e_(t1,q1),...e_(t0,q0),...e_(t1,q1),...e_(t0,q1))}};
    band(weg,2.9,.12,-.12,1.12,4,4);if(i%2)band(mitte,.08,.16,0,1,3,1)}
  for(const[a,m]of[[weg,mWeg],[mitte,mStr]])if(a.length){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a,3));b.computeVertexNormals();g.add(new THREE.Mesh(b,m))}
  e.g=g;e.d=null;e.h=h;e.stufe=1;sz.add(g)}
function weg(k,e){if(e.g){sz.remove(e.g);e.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh)o.geometry.dispose()});e.mat.map.dispose();e.mat.dispose()}e.bild?.close();e.scharfBild?.close();kacheln.delete(k)}
let schaerft=false;
async function schaerfen(k,e){schaerft=true;const b=await bild(e.blob,false);if(kacheln.get(k)===e){e.mat.map.dispose();e.mat.map=textur(b);e.scharfBild=b;e.stufe=2}else b.close();schaerft=false}
function nachladen(x,y){const will=[];let scharf=null;
  for(const k of DA){const[i,j]=k.split('_').map(Number),d=Math.hypot(Math.max(i*T-x,0,x-(i+1)*T),Math.max(j*T-y,0,y-(j+1)*T)),e=kacheln.get(k);
    if(d<750){if(!e)will.push([d,k]);else if(e.stufe===1&&d<260&&(!scharf||d<scharf[0]))scharf=[d,k,e]}
    else if(d>1000&&e&&e.g!==undefined){weg(k,e);continue}
    if(e?.stufe===2&&d>450){e.mat.map.dispose();e.mat.map=textur(e.bild);e.scharfBild.close();e.scharfBild=null;e.stufe=1}
    if(e?.baeume){e.baeume[0].visible=d<550;e.baeume[1].visible=d<200}}
  will.sort((a,b)=>a[0]-b[0]);while(holt<2&&will.length)hole(will.shift()[1]);
  if(fertig.length)baue(fertig.shift());else if(scharf&&!schaerft)schaerfen(scharf[1],scharf[2])}
// Fahrt
const M=[0];for(let i=1;i<R.length;i++)M.push(M[i-1]+Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]));const ENDE=M[M.length-1];
const ort=s=>{s=Math.min(ENDE-.01,Math.max(0,s));let a=0,b=M.length-1;while(b-a>1){const m=a+b>>1;M[m]>s?b=m:a=m}const t=(s-M[a])/((M[b]-M[a])||1);return[R[a][0]+(R[b][0]-R[a][0])*t,R[a][1]+(R[b][1]-R[a][1])*t]};
let s=Math.min(ENDE,+new URLSearchParams(location.search).get('m')||0),richtung=1,kmh=70,blick=0,neig=0,zug=null,hz=null;
for(const b of document.querySelectorAll('button[data-v]'))b.onclick=()=>{kmh=+b.dataset.v;document.querySelectorAll('button[data-v]').forEach(x=>x.classList.toggle('an',x===b))};
document.getElementById('um').onclick=()=>richtung=-richtung;
const c=re.domElement;c.onpointerdown=e=>{zug=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!zug)return;blick+=(e.clientX-zug[0])*.005;neig=Math.max(-.6,Math.min(.9,neig+(e.clientY-zug[1])*.004));zug=[e.clientX,e.clientY]};c.onpointerup=c.onpointercancel=()=>zug=null;
let vor=0,bilder=0,seit=0,fps=0,lang=[],haenger=0;const start=performance.now();
// Grafikprogramme vor dem ersten Bild einzeln übersetzen
{const p=new THREE.Scene();p.fog=sz.fog;p.add(new THREE.HemisphereLight(),new THREE.DirectionalLight());const d=new THREE.BoxGeometry(),dc=d.clone();dc.setAttribute('color',dc.attributes.position.clone());const leer=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);leer.colorSpace=THREE.SRGBColorSpace;leer.needsUpdate=true;
  const ik=new THREE.InstancedMesh(krone,mKrone,1);ik.setColorAt(0,new THREE.Color());
  for(const o of[new THREE.Mesh(d,L({map:leer})),new THREE.Mesh(dc,mWand),new THREE.Mesh(dc,mDach),new THREE.Mesh(d,mWeg),new THREE.Mesh(d,mStr),ik,new THREE.InstancedMesh(stamm,mStamm,1)]){p.add(o);await Promise.race([re.compileAsync(o,cam,p),new Promise(r=>setTimeout(r,3000))])}ik.dispose()}
let tot=false,gemeldet=false;
re.domElement.addEventListener('webglcontextlost',ev=>{ev.preventDefault();tot=true;re.setAnimationLoop(null);const t=`ABBRUCH nach ${((performance.now()-start)/1000)|0} s bei ${(s/1000).toFixed(1)} km · Kacheln ${kacheln.size} · Formen ${re.info.memory.geometries} Bilder ${re.info.memory.textures}`;bericht(t);info.textContent='Die Grafik ist abgebrochen.\n'+t+'\nBitte Foto an Claude schicken.'});
re.setAnimationLoop(t=>{if(tot)return;const dt=vor?(t-vor)/1000:0;vor=t;
  const[x,y]=ort(s),e=kacheln.get(`${Math.floor(x/T)}_${Math.floor(y/T)}`),da=!!e?.g;
  nachladen(x,y);
  if(da){s+=richtung*kmh/3.6*Math.min(dt,.1);if(s>=ENDE){s=ENDE;richtung=-1}if(s<=0){s=0;richtung=1}
    const z=hoehe(e.h,x-Math.floor(x/T)*T,y-Math.floor(y/T)*T);hz=hz===null?z:hz+(z-hz)*Math.min(1,dt*6)}
  const[ax,ay]=ort(s-richtung*4),[bx,by]=ort(s+richtung*10),w=Math.atan2(by-ay,bx-ax)-blick;
  // rechts fahren: 1,4 m neben der Mittellinie
  const q=Math.atan2(by-ay,bx-ax),px=x+Math.sin(q)*1.4,py=y-Math.cos(q)*1.4,h=(hz??0)+1.9;
  cam.position.set(px,h,-py);cam.lookAt(px+Math.cos(w)*10,h-neig*6-.4,-(py+Math.sin(w)*10));
  re.render(sz,cam);
  if(performance.now()-start>8000&&dt>0){lang.push([t,dt]);if(dt>.1)haenger++}
  if(!gemeldet&&performance.now()-start>20000){gemeldet=true;bericht(`LÄUFT ${fps.toFixed(0)} Bilder/s · Hänger ${haenger} · Kacheln ${kacheln.size}`)}
  bilder++;seit+=dt;if(seit>.5){fps=bilder/seit;bilder=0;seit=0;lang=lang.filter(v=>t-v[0]<5000);
    info.textContent=`Teststrecke Putbus–Binz\n${(s/1000).toFixed(1)} von ${(ENDE/1000).toFixed(1)} km${da?'':' · wartet auf Daten'}\n${fps.toFixed(0)} Bilder/s\nlängstes Bild (5 s): ${(Math.max(0,...lang.map(v=>v[1]))*1000).toFixed(0)} ms\nHänger über 0,1 s: ${haenger}\nKacheln: ${[...kacheln.values()].filter(v=>v.g).length} · geladen ${(bytes/1e6).toFixed(1)} MB`}
  window.stand={s,da,scharf:e?.stufe,fps,haenger,n:kacheln.size,tri:re.info.render.triangles,aufrufe:re.info.render.calls}});
