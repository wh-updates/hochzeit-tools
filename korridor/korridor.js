// Teststrecke Putbus–Binz: Kacheln werden während der Fahrt nachgeladen und wieder verworfen
import * as THREE from 'three';
// derselbe schonende Bild-Upload wie im Spiel (ohne ihn bricht die Grafik auf Mali-Chips ab)
import {sicher} from '../start.js';
import {verkehr} from './verkehr.js?v=250';
import {vorbereiten,ausstattung,hausdetail,hausAblage,hausFertig,lodSetzen} from './mehr.js?v=240';
const S=await(await fetch('strecke.json?v=240')).json(),T=S.t,R=S.r,DA=new Set(S.k);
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
let saat=7;const zz=()=>(saat=(saat*16807)%2147483647)/2147483647;
const male=(br,ho,f)=>{const c=document.createElement('canvas');c.width=br;c.height=ho;f(c.getContext('2d'),br,ho);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return sicher(t)};
const korn=(g,br,ho,n,farben,gr)=>{for(let i=0;i<n;i++){g.fillStyle=farben[zz()*farben.length|0];g.fillRect(zz()*br,zz()*ho,gr*(.5+zz()),gr*(.5+zz()))}};
const tGras=male(256,256,(g,b,h)=>{g.fillStyle='#d6d6d6';g.fillRect(0,0,b,h);korn(g,b,h,2600,['#a8a8a8','#c0c0c0','#f4f4f4','#b4b4b4'],3);g.lineWidth=1.4;for(let i=0;i<1400;i++){const x=zz()*b,y=zz()*h;g.strokeStyle=zz()<.5?'#9a9a9a':'#ffffff';g.beginPath();g.moveTo(x,y);g.lineTo(x+(zz()-.5)*5,y-3-zz()*6);g.stroke()}});
const tAsphalt=male(256,256,(g,b,h)=>{g.fillStyle='#dcdcdc';g.fillRect(0,0,b,h);korn(g,b,h,7000,['#bdbdbd','#c9c9c9','#efefef','#fbfbfb','#a9a9a9'],2)});
const tPflaster=male(128,128,(g,b,h)=>{g.fillStyle='#8c8c8c';g.fillRect(0,0,b,h);for(let y=0;y<8;y++)for(let x=-1;x<8;x++){const v=205+zz()*40|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x*16+(y&1)*8+1,y*16+1,14,14)}});
// Fassadenfeld 3 m × 2,8 m: Fenster mit Rahmen, Sprosse, Fensterbank und Sturz
const fenster=(g)=>{g.fillStyle='#8d8d8d';g.fillRect(70,42,116,150);g.fillStyle='#fafafa';g.fillRect(74,46,108,142);const v=g.createLinearGradient(0,50,0,184);v.addColorStop(0,'#8da2b8');v.addColorStop(.45,'#3f4d5c');v.addColorStop(1,'#2a333d');g.fillStyle=v;g.fillRect(82,54,92,126);g.fillStyle='#fafafa';g.fillRect(125,54,6,126);g.fillRect(82,96,92,5);g.fillStyle='#c9c9c9';g.fillRect(64,190,128,10);g.fillStyle='#777';g.fillRect(64,200,128,3)};
const tPutz=male(256,256,(g,b,h)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,b,h);korn(g,b,h,2500,['#e4e4e4','#fbfbfb','#dedede'],2);fenster(g)});
const tZiegel=male(256,256,(g,b,h)=>{g.fillStyle='#c9c4bc';g.fillRect(0,0,b,h);for(let y=0;y<28;y++)for(let x=-1;x<12;x++){const v=200+zz()*55|0;g.fillStyle=`rgb(${v},${v*.95|0},${v*.92|0})`;g.fillRect(x*22+(y&1)*11,y*9.15,20,7.5)}fenster(g)});
const tPutzGlatt=male(128,128,(g,b,h)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,b,h);korn(g,b,h,1400,['#e2e2e2','#fbfbfb','#dcdcdc'],2)});
const tZiegelGlatt=male(256,256,(g,b,h)=>{g.fillStyle='#c9c4bc';g.fillRect(0,0,b,h);for(let y=0;y<28;y++)for(let x=-1;x<12;x++){const v=200+zz()*55|0;g.fillStyle=`rgb(${v},${v*.95|0},${v*.92|0})`;g.fillRect(x*22+(y&1)*11,y*9.15,20,7.5)}});
const tDach=male(128,128,(g,b,h)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,b,h);for(let y=0;y<8;y++){for(let x=0;x<8;x++){const v=205+zz()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x*16,y*16,15,13)}g.fillStyle='#7d7d7d';g.fillRect(0,y*16+13,b,3)}});
// Pflanzenbilder aus Blender (blender/pflanzen.py). Eigener schonender Upload: Farbe unter durchsichtigen Stellen, Laub wird in der Ferne nicht dünner
async function pflanze(name){const im=await createImageBitmap(await(await fetch(`bilder/${name}.png?v=240`)).blob()),w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,h);g.scale(1,-1);g.drawImage(im,0,0);
  let d=new Uint8Array(g.getImageData(0,0,w,h).data.buffer),m=[0,0,0],n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){m[0]+=d[i];m[1]+=d[i+1];m[2]+=d[i+2];n++}for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=m[0]/n;d[i+1]=m[1]/n;d[i+2]=m[2]/n}
  // Zweierpotenzen sind nicht nötig; Stufen selbst rechnen
  const mips=[{data:d,width:w,height:h}];let a=w,b=h,stufe=0;while(a>1||b>1){const u=Math.max(1,a>>1),v=Math.max(1,b>>1),neu=new Uint8Array(u*v*4);stufe++;
    for(let y=0,k=0;y<v;y++)for(let x=0;x<u;x++,k+=4){let r=0,gr=0,bl=0,al=0,gw=0;for(const[dx,dy]of[[0,0],[1,0],[0,1],[1,1]]){const p=(Math.min(b-1,y*2+dy)*a+Math.min(a-1,x*2+dx))*4,q=d[p+3]+1;r+=d[p]*q;gr+=d[p+1]*q;bl+=d[p+2]*q;gw+=q;al+=d[p+3]}neu[k]=r/gw;neu[k+1]=gr/gw;neu[k+2]=bl/gw;neu[k+3]=Math.min(255,al/4*(stufe<5?1.12:1))}
    mips.push({data:neu,width:u,height:v});d=neu;a=u;b=v}
  const t=new THREE.DataTexture(mips[0].data,w,h);t.mipmaps=mips;t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=false;t.anisotropy=handy?2:4;t.needsUpdate=true;return t}
const PFL=['linde','buche','eiche','kiefer','birke','busch','gras'],pflBild=Object.fromEntries(await Promise.all(PFL.map(async n=>[n,await pflanze(n)])));
const baumGeo=(()=>{const P=[],U=[],I=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,x=Math.cos(a)*.5,z=Math.sin(a)*.5,n=P.length/3;P.push(-x,0,-z,x,0,z,x,1,z,-x,1,-z);U.push(0,0,1,0,1,1,0,1);I.push(n,n+1,n+2,n,n+2,n+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();
const mBaum=PFL.slice(0,5).map(n=>new THREE.MeshBasicMaterial({map:pflBild[n],alphaTest:.4,side:THREE.DoubleSide}));
const mPutz=L({map:tPutz,vertexColors:true,side:THREE.DoubleSide}),mZiegel=L({map:tZiegel,vertexColors:true,side:THREE.DoubleSide}),mDach=L({map:tDach,vertexColors:true,side:THREE.DoubleSide}),
  mGras=L({map:tGras,vertexColors:true,side:THREE.DoubleSide}),mWeg=L({map:tAsphalt,color:0x6a6c70,side:THREE.DoubleSide}),mGeh=L({map:tPflaster,color:0xaaa59d,side:THREE.DoubleSide}),mStr=L({color:0xf0efe8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const mPutzGlatt=L({map:tPutzGlatt,vertexColors:true,side:THREE.DoubleSide}),mZiegelGlatt=L({map:tZiegelGlatt,vertexColors:true,side:THREE.DoubleSide});
const WAND=['#e9e4d8','#ddd0b8','#efeae2','#d9d6cf','#e6d5a8','#f2f0ea','#cfd6d4','#e8c9a8'].map(c=>new THREE.Color(c)),ZIEG=['#b9624a','#a9543f','#c4745a'].map(c=>new THREE.Color(c));
// Straßenachse: nächster Punkt und Höhenquerschnitt
const OFF=S.off,N=R.length,NORM=R.map((p,i)=>{const a=R[Math.max(0,i-2)],b=R[Math.min(N-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
const gitter=new Map();R.forEach(([x,y],i)=>{const k=(x/20|0)+'_'+(y/20|0);(gitter.get(k)||gitter.set(k,[]).get(k)).push(i)});
const naechst=(x,y,weit)=>{let best=weit*weit,bi=-1;const cx=x/20|0,cy=y/20|0;for(let i=cx-1;i<=cx+1;i++)for(let j=cy-1;j<=cy+1;j++)for(const n of gitter.get(i+'_'+j)||[]){const d=(R[n][0]-x)**2+(R[n][1]-y)**2;if(d<best){best=d;bi=n}}return bi<0?null:[bi,Math.sqrt(best)]};
const mSand=L({map:tAsphalt,color:0x9b8a68,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),mWegHell=mWeg.clone();mWegHell.color.set(0x8d8f92);
for(const m of[mWeg,mGeh,mWegHell]){}
const mWegNeben=mWeg.clone(),mGehNeben=mGeh.clone();for(const m of[mWegNeben,mGehNeben,mWegHell]){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1}
const extraProben=vorbereiten({bilder:pflBild,zz,T,R,NORM,o:S.o,naechst,mWeg:mWegNeben,mGeh:mGehNeben,mSand,mWegHell});
const kacheln=new Map();let bytes=0,holt=0,fertig=[];
const bild=async(blob,klein)=>createImageBitmap(blob,klein?{resizeWidth:256,resizeHeight:256,resizeQuality:'medium'}:{});
const textur=b=>{const t=new THREE.Texture(b);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=handy?2:4;t.needsUpdate=true;sicher(t);re.initTexture(t);return t};
const hoehe=(h,x,y)=>{const u=Math.min(99.999,Math.max(0,x/5)),v=Math.min(99.999,Math.max(0,y/5)),i=u|0,j=v|0,a=u-i,b=v-j,p=j*101+i,o=h[p],r=h[p+1],n=h[p+101],m=h[p+102];return(a+b<=1?o+a*(r-o)+b*(n-o):m+(1-a)*(n-m)+(1-b)*(r-m))/10};
const bodenAus=(h,ki,kj)=>(x,y)=>{const t=naechst(x,y,15.9);if(t){const n=t[0],nm=NORM[n],q=(x-R[n][0])*nm[0]+(y-R[n][1])*nm[1],a=Math.abs(q),laengs=(x-R[n][0])*nm[1]-(y-R[n][1])*nm[0];
    if(Math.abs(laengs)<6){const sei=q>0?0:1;if(a<OFF[0])return S.z[n];if(a<OFF[OFF.length-1]){let k=0;while(a>OFF[k+1])k++;const i=sei*OFF.length+k,f=(a-OFF[k])/(OFF[k+1]-OFF[k]);return S.z[n]+(S.q[n][i]+(S.q[n][i+1]-S.q[n][i])*f)/100+(S.o[n]&&a<5.6?.11:0)}}}
  return hoehe(h,x-ki*T,y-kj*T)};
async function hole(k){holt++;const e={stufe:0};kacheln.set(k,e);try{
  const[a,c]=await Promise.all([fetch(`tiles/k${k}.json?v=240`),fetch(`tiles/k${k}.jpg`)]);if(!a.ok||!c.ok)throw 0;
  const txt=await a.text(),blob=await c.blob();bytes+=txt.length+blob.size;
  e.d=JSON.parse(txt);e.blob=blob;e.bild=await bild(blob,true);fertig.push(k)}catch{setTimeout(()=>kacheln.delete(k),3000)}holt--}
function baue(k){const e=kacheln.get(k);if(!e||!e.d)return;const[ki,kj]=k.split('_').map(Number),g=new THREE.Group(),d=e.d,h=d.h;g.position.set(ki*T,0,-kj*T);
  const pg=new THREE.PlaneGeometry(T,T,100,100),P=pg.attributes.position,U=pg.attributes.uv;
  for(let j=0;j<101;j++)for(let i=0;i<101;i++){const n=j*101+i;let z=h[n]/10;const t=naechst(ki*T+i*5,kj*T+j*5,11.5);if(t){const q=S.q[t[0]];let tief=0;for(const v of q)tief=Math.min(tief,v);z=Math.min(z,S.z[t[0]]+tief/100-.45)}P.setXYZ(n,i*5,z,-j*5);U.setXY(n,i/100,j/100)}
  const ix=pg.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  pg.computeVertexNormals();e.mat=L({map:textur(e.bild)});g.add(new THREE.Mesh(pg,e.mat));
  const cv=new OffscreenCanvas(256,256),cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(e.bild,0,0);const px=cx.getImageData(0,0,256,256).data;
  const neu=()=>({p:[],c:[],u:[]}),WP=neu(),WZ=neu(),NP=neu(),NZ=neu(),A=hausAblage(),fern=[],boden=bodenAus(h,ki,kj),D=neu(),col=new THREE.Color(),farbe=(x,y)=>{const q=4*((255-Math.min(255,Math.max(0,y/T*256|0)))*256+Math.min(255,Math.max(0,x/T*256|0)));return col.setRGB(px[q]/255,px[q+1]/255,px[q+2]/255,THREE.SRGBColorSpace)};
  d.b.forEach((haus,hn)=>{let tief=1e9;for(const f of haus)for(let i=3;i<f.length;i+=3)tief=Math.min(tief,f[i]/10);
    const zahl=Math.abs(hn*7+ki*3+kj*5),zg=zahl%4===0,wf=zg?ZIEG[zahl%3]:WAND[zahl%8];
    const hx=ki*T+haus[0][1]/10,hy=kj*T+haus[0][2]/10,an=naechst(hx,hy,55),nah=!!an;if(nah)hausdetail(A,haus,zahl,R[an[0]][0]-ki*T,R[an[0]][1]-kj*T);
    for(const f of haus){const dach=f[0],V=[];for(let i=1;i<f.length;i+=3)V.push([f[i]/10,f[i+1]/10,f[i+2]/10]);
      let nx=0,ny=0,nz=0;V.forEach((a,i)=>{const b=V[(i+1)%V.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])});
      const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),flach=V.map(v=>az>=ax&&az>=ay?new THREE.Vector2(v[0],v[1]):ax>=ay?new THREE.Vector2(v[1],v[2]):new THREE.Vector2(v[0],v[2]));
      let c=wf;if(dach){let x=0,y=0;V.forEach(v=>{x+=v[0];y+=v[1]});c=farbe(x/V.length,y/V.length);c.multiplyScalar(1.15)}
      const l=Math.hypot(nx,ny),tx=l?-ny/l:1,ty=l?nx/l:0,Z=dach?D:nah?(zg?NZ:NP):zg?WZ:WP,steil=Math.hypot(1,nz?l/Math.abs(nz):0);
      for(const tri of THREE.ShapeUtils.triangulateShape(flach,[]))for(const i of tri){const v=V[i];Z.p.push(v[0],v[2],-v[1]);Z.c.push(c.r,c.g,c.b);const u=v[0]*tx+v[1]*ty;
        if(dach){const nl=l||1,quer=(v[0]*nx+v[1]*ny)/nl;Z.u.push(u/2.4,l?quer*(Math.hypot(l,nz)/Math.abs(nz||1))/2.4:v[1]/2.4)}else Z.u.push(u/3,(v[2]-tief)/2.8)}}});
  const netz=(Z,m)=>{if(!Z.p.length)return;const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(Z.p,3));if(Z.c.length)b.setAttribute('color',new THREE.Float32BufferAttribute(Z.c,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(Z.u,2));b.computeVertexNormals();g.add(new THREE.Mesh(b,m))};
  netz(WP,mPutz);netz(WZ,mZiegel);netz(NP,mPutzGlatt);netz(NZ,mZiegelGlatt);netz(D,mDach);e.lod=[];hausFertig(g,A,fern,e.lod);ausstattung(g,e,d.x,ki,kj,boden,fern);e.fern=fern;
  const arten=[[],[],[],[],[]];for(let i=0;i<d.t.length;i+=3){const x=d.t[i],y=d.t[i+1];if(naechst(ki*T+x,kj*T+y,7.5))continue;arten[d.x?.a[i/3]??(x*7+y*13)%3].push(i)}
  e.baeume=[];arten.forEach((l,a)=>{if(!l.length)return;const b=new THREE.InstancedMesh(baumGeo,mBaum[a],l.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),hoch=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),sk=new THREE.Vector3();
    l.forEach((i,k)=>{const x=d.t[i],y=d.t[i+1],t=d.t[i+2],br=Math.min(15,Math.max(2.5,t*[.82,.75,1.02,.58,.55][a]));q.setFromAxisAngle(hoch,(x*31+y*17)%63/10);
      b.setMatrixAt(k,m.compose(p.set(x,hoehe(h,x,y)-.2,-y),q,sk.set(br,t*1.1,br)));b.setColorAt(k,col.setHSL(.2+((x*7+y*13)%10)/80,.16,.82+((x*3+y)%7)/40))});
    b.computeBoundingSphere();g.add(b);e.baeume.push(b)});
  // Straße: durchgehendes Band mit ebener Fahrbahn, Bankett/Gehweg und echten Böschungen
  {const F=neu(),G=neu(),Gr=neu(),Li=neu();
    const punkt=(n,q,z)=>{const x=R[n][0]+NORM[n][0]*q-ki*T,y=R[n][1]+NORM[n][1]*q-kj*T;return[x,z,-y,x,y]};
    const viereck=(Z,a,b,c,d_,us,cs)=>{const V=[a,b,c,d_];for(const k of[0,1,2,0,2,3]){const v=V[k];Z.p.push(v[0],v[1],v[2]);Z.u.push(v[3]*us,v[4]*us);if(cs){const f=cs[k];Z.c.push(f[0],f[1],f[2])}}};
    const gruen=v=>{farbe(v[3],v[4]);const m=(col.r+col.g+col.b)/3;return[col.r*.45+m*.2+.05,col.g*.45+m*.2+.1,col.b*.45+m*.15+.02]};
    for(let n=0;n+1<N;n++){if(Math.floor(R[n][0]/T)!==ki||Math.floor(R[n][1]/T)!==kj)continue;const za=S.z[n],zb=S.z[n+1],town=S.o[n];
      const eben=(Z,q0,q1,auf,us)=>viereck(Z,punkt(n,q0,za+auf),punkt(n+1,q0,zb+auf),punkt(n+1,q1,zb+auf),punkt(n,q1,za+auf),us);
      eben(F,-3.2,0,0,.4);eben(F,0,3.2,0,.4);
      if(town){eben(G,3.2,3.38,.1,.8);eben(G,-3.38,-3.2,.1,.8);if(n%3===0)eben(Li,-.06,.06,.012,1)}
      else{if(n%4<2)eben(Li,-.07,.07,.012,1);eben(Li,2.85,2.97,.012,1);eben(Li,-2.97,-2.85,.012,1)}
      for(const sei of[0,1]){const vz=sei?-1:1,rand=town?1:0;
        {const a=punkt(n,3.2*vz,za),b=punkt(n+1,3.2*vz,zb),c=punkt(n+1,3.6*vz,zb-.02),d_=punkt(n,3.6*vz,za-.02);viereck(Gr,a,b,c,d_,.45,[[.13,.12,.09],[.13,.12,.09],gruen(c),gruen(d_)])}
        for(let k=0;k<OFF.length-1;k++){const i0=sei*OFF.length+k,a=punkt(n,OFF[k]*vz,za+S.q[n][i0]/100),b=punkt(n+1,OFF[k]*vz,zb+S.q[n+1][i0]/100),c=punkt(n+1,OFF[k+1]*vz,zb+S.q[n+1][i0+1]/100),d_=punkt(n,OFF[k+1]*vz,za+S.q[n][i0+1]/100);viereck(Gr,a,b,c,d_,.45,[gruen(a),gruen(b),gruen(c),gruen(d_)])}}}
    netz(F,mWeg);netz(G,mGeh);netz(Gr,mGras);netz(Li,mStr)}
  e.g=g;e.d=null;e.lx=undefined;e.h=h;e.stufe=1;sz.add(g)}
function weg(k,e){if(e.g){sz.remove(e.g);e.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh&&!o.userData.fest)o.geometry.dispose()});e.mat.map.dispose();e.mat.dispose()}e.bild?.close();e.scharfBild?.close();kacheln.delete(k)}
let schaerft=false;
async function schaerfen(k,e){schaerft=true;const b=await bild(e.blob,false);if(kacheln.get(k)===e){e.mat.map.dispose();e.mat.map=textur(b);e.scharfBild=b;e.stufe=2}else b.close();schaerft=false}
function nachladen(x,y){const will=[];let scharf=null;
  for(const k of DA){const[i,j]=k.split('_').map(Number),d=Math.hypot(Math.max(i*T-x,0,x-(i+1)*T),Math.max(j*T-y,0,y-(j+1)*T)),e=kacheln.get(k);
    if(d<750){if(!e)will.push([d,k]);else if(e.stufe===1&&d<260&&(!scharf||d<scharf[0]))scharf=[d,k,e]}
    else if(d>1000&&e&&e.g!==undefined){weg(k,e);continue}
    if(e?.stufe===2&&d>450){e.mat.map.dispose();e.mat.map=textur(e.bild);e.scharfBild.close();e.scharfBild=null;e.stufe=1}
    if(e?.lod&&d<340){const[ki,kj]=k.split('_').map(Number),lx=x-ki*T,ly=y-kj*T;if(e.lx===undefined||Math.hypot(lx-e.lx,ly-e.ly)>6){e.lx=lx;e.ly=ly;for(const l of e.lod)lodSetzen(l,lx,-ly)}}
    if(e?.baeume)for(const m of e.baeume)m.visible=d<600;if(e?.fern)for(const[m,w]of e.fern)m.visible=d<w}
  will.sort((a,b)=>a[0]-b[0]);while(holt<2&&will.length)hole(will.shift()[1]);
  if(fertig.length)baue(fertig.shift());else if(scharf&&!schaerft)schaerfen(scharf[1],scharf[2])}
// Fahrt
const M=[0];for(let i=1;i<R.length;i++)M.push(M[i-1]+Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]));const ENDE=M[M.length-1];
const ort=s=>{s=Math.min(ENDE-.01,Math.max(0,s));let a=0,b=M.length-1;while(b-a>1){const m=a+b>>1;M[m]>s?b=m:a=m}const t=(s-M[a])/((M[b]-M[a])||1);return[R[a][0]+(R[b][0]-R[a][0])*t,R[a][1]+(R[b][1]-R[a][1])*t]};
const voraus=m=>{m=Math.min(ENDE,Math.max(0,m));const i=Math.min(N-1,Math.round(m/ENDE*(N-1)));return S.z[i]};
let s=Math.min(ENDE,+new URLSearchParams(location.search).get('m')||0),richtung=1,kmh=70,blick=0,neig=0,zug=null,hz=null;
for(const b of document.querySelectorAll('button[data-v]'))b.onclick=()=>{kmh=+b.dataset.v;document.querySelectorAll('button[data-v]').forEach(x=>x.classList.toggle('an',x===b))};
document.getElementById('um').onclick=()=>richtung=-richtung;
const c=re.domElement;c.onpointerdown=e=>{zug=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!zug)return;blick+=(e.clientX-zug[0])*.005;neig=Math.max(-.6,Math.min(.9,neig+(e.clientY-zug[1])*.004));zug=[e.clientX,e.clientY]};c.onpointerup=c.onpointercancel=()=>zug=null;
let vor=0,bilder=0,seit=0,fps=0,lang=[],haenger=0;const start=performance.now();
const VK=await verkehr(sz,R,M,S.z,ort);extraProben.push(VK.probe);
// Grafikprogramme vor dem ersten Bild einzeln übersetzen
{const p=new THREE.Scene();p.fog=sz.fog;p.add(new THREE.HemisphereLight(),new THREE.DirectionalLight());const d=new THREE.BoxGeometry(),dc=d.clone();dc.setAttribute('color',dc.attributes.position.clone());const leer=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);leer.colorSpace=THREE.SRGBColorSpace;leer.needsUpdate=true;
  const ik=new THREE.InstancedMesh(baumGeo,mBaum[0],1);ik.setColorAt(0,new THREE.Color());d.computeVertexNormals();
  for(const o of[new THREE.Mesh(d,L({map:leer})),new THREE.Mesh(dc,mPutz),new THREE.Mesh(dc,mGras),new THREE.Mesh(d,mWeg),new THREE.Mesh(d,mStr),ik,...extraProben]){p.add(o);await Promise.race([re.compileAsync(o,cam,p),new Promise(r=>setTimeout(r,3000))])}ik.dispose()}
let tot=false,gemeldet=false;
re.domElement.addEventListener('webglcontextlost',ev=>{ev.preventDefault();tot=true;re.setAnimationLoop(null);const t=`ABBRUCH nach ${((performance.now()-start)/1000)|0} s bei ${(s/1000).toFixed(1)} km · Kacheln ${kacheln.size} · Formen ${re.info.memory.geometries} Bilder ${re.info.memory.textures}`;bericht(t);info.textContent='Die Grafik ist abgebrochen.\n'+t+'\nBitte Foto an Claude schicken.'});
re.setAnimationLoop(t=>{if(tot)return;const dt=vor?(t-vor)/1000:0;vor=t;
  const[x,y]=ort(s),e=kacheln.get(`${Math.floor(x/T)}_${Math.floor(y/T)}`),da=!!e?.g;
  nachladen(x,y);
  const fahrt=VK.bild(Math.min(dt,.1),s,richtung,da?kmh/3.6*Math.min(dt,.1):0);
  if(da){s+=richtung*fahrt;if(s>=ENDE){s=ENDE;richtung=-1}if(s<=0){s=0;richtung=1}
    let a=0,b=M.length-1;while(b-a>1){const m=a+b>>1;M[m]>s?b=m:a=m}hz=S.z[a]+(S.z[b]-S.z[a])*Math.min(1,(s-M[a])/((M[b]-M[a])||1))}
  const[ax,ay]=ort(s-richtung*4),[bx,by]=ort(s+richtung*10),w=Math.atan2(by-ay,bx-ax)-blick;
  // rechts fahren: 1,4 m neben der Mittellinie
  const q=Math.atan2(by-ay,bx-ax),px=x+Math.sin(q)*1.4,py=y-Math.cos(q)*1.4,h=(hz??0)+1.5;
  cam.position.set(px,h,-py);cam.lookAt(px+Math.cos(w)*10,h-neig*6-.35+(voraus(s+richtung*10)-(hz??0))*.8,-(py+Math.sin(w)*10));
  re.render(sz,cam);
  if(performance.now()-start>8000&&dt>0){lang.push([t,dt]);if(dt>.1)haenger++}
  if(!gemeldet&&performance.now()-start>20000){gemeldet=true;bericht(`LÄUFT ${fps.toFixed(0)} Bilder/s · Hänger ${haenger} · Kacheln ${kacheln.size}`)}
  bilder++;seit+=dt;if(seit>.5){fps=bilder/seit;bilder=0;seit=0;lang=lang.filter(v=>t-v[0]<5000);
    info.textContent=`Teststrecke Putbus–Binz\n${(s/1000).toFixed(1)} von ${(ENDE/1000).toFixed(1)} km${da?'':' · wartet auf Daten'}\n${fps.toFixed(0)} Bilder/s\nlängstes Bild (5 s): ${(Math.max(0,...lang.map(v=>v[1]))*1000).toFixed(0)} ms\nHänger über 0,1 s: ${haenger}\nKacheln: ${[...kacheln.values()].filter(v=>v.g).length} · geladen ${(bytes/1e6).toFixed(1)} MB`}
  window.stand={s,da,scharf:e?.stufe,fps,haenger,n:kacheln.size,tri:re.info.render.triangles,aufrufe:re.info.render.calls}});
