/* Path-Tracing-Foto (nur PC): Momentaufnahme der Umgebung in einfache Netze backen und Strahl für Strahl rechnen */
export async function fotoTracer({T,ren,sc,cam,envT,sun,fort,fertig,weite=120,proben=200,maxDreiecke=700000}){
const{WebGLPathTracer}=await import('./lib/pathtracer.js');
const P=cam.getWorldPosition(new T.Vector3()),gruppen=new Map();let anzahl=0;
const M=new T.Matrix4(),IM=new T.Matrix4(),N=new T.Matrix3(),kugel=new T.Sphere(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Vector3(),n=new T.Vector3(),fa=new T.Color();
/* Texturen ohne gewöhnliches Bild (komprimiert, Rohdaten) einmal über die Grafikkarte abzeichnen */
const gemalt=new Map(),bild=t=>{if(!t||!t.image)return null;const i=t.image;if(!t.isCompressedTexture&&!t.isDataTexture&&i.width&&(i.tagName||typeof ImageBitmap!=='undefined'&&i instanceof ImageBitmap))return t;
if(gemalt.has(t.uuid))return gemalt.get(t.uuid);const b=Math.min(1024,i.width||1024),rt=new T.WebGLRenderTarget(b,b);rt.texture.colorSpace=T.SRGBColorSpace;
const wdh=t.repeat.clone(),vers=t.offset.clone();t.repeat.set(1,1);t.offset.set(0,0);const q=new T.Scene(),ma=new T.MeshBasicMaterial({map:t,toneMapped:false,fog:false}),fl=new T.Mesh(new T.PlaneGeometry(2,2),ma);q.add(fl);const vor=ren.getRenderTarget();ren.setRenderTarget(rt);ren.render(q,new T.OrthographicCamera(-1,1,1,-1,0,1));const d=new Uint8Array(b*b*4);ren.readRenderTargetPixels(rt,0,0,b,b,d);ren.setRenderTarget(vor);rt.dispose();ma.dispose();fl.geometry.dispose();t.repeat.copy(wdh);t.offset.copy(vers);t.updateMatrix();
const n=new T.DataTexture(d,b,b);n.colorSpace=T.SRGBColorSpace;n.wrapS=t.wrapS;n.wrapT=t.wrapT;n.repeat.copy(t.repeat);n.offset.copy(t.offset);n.magFilter=n.minFilter=T.LinearFilter;n.needsUpdate=true;gemalt.set(t.uuid,n);return n};
const gruppe=mat=>{let g=gruppen.get(mat.uuid);if(!g){const s=new T.MeshStandardMaterial({color:mat.color?mat.color.clone():new T.Color(1,1,1),map:bild(mat.map),roughness:mat.roughness??.9,metalness:mat.metalness??0,vertexColors:true,side:T.DoubleSide,alphaTest:mat.alphaTest||(mat.transparent&&mat.map?.5:0)});
if(mat.emissive&&mat.emissive.getHex()){s.emissive.copy(mat.emissive);s.emissiveIntensity=mat.emissiveIntensity??1;s.emissiveMap=bild(mat.emissiveMap)}
if(mat.transparent&&!mat.map&&mat.opacity<.9){s.transparent=true;s.opacity=mat.opacity;s.metalness=Math.max(s.metalness,.3);s.roughness=Math.min(s.roughness,.08)}
if(mat.customProgramCacheKey().startsWith('boden'))s.color.multiplyScalar(.6);
g={s,p:[],n:[],u:[],c:[]};gruppen.set(mat.uuid,g)}return g};
/* Das Spiel gibt Netzdaten nach dem Hochladen frei: kurz von der Grafikkarte zurücklesen */
const gl=ren.getContext(),geliehen=new Set();
const hole=x=>{const at=x&&x.isInterleavedBufferAttribute?x.data:x;if(!at||at.array)return;if(!at.puffer||!at.puffer[0])return;const[buf,A]=at.puffer;gl.bindBuffer(gl.COPY_READ_BUFFER,buf);const q=new A(gl.getBufferParameter(gl.COPY_READ_BUFFER,gl.BUFFER_SIZE)/A.BYTES_PER_ELEMENT);gl.getBufferSubData(gl.COPY_READ_BUFFER,0,q);gl.bindBuffer(gl.COPY_READ_BUFFER,null);at.array=q;geliehen.add(at)};
const lade=o=>{const g=o.geometry;for(const k in g.attributes)hole(g.attributes[k]);hole(g.index);if(o.isInstancedMesh){hole(o.instanceMatrix);hole(o.instanceColor)}return g.attributes.position.array!=null};
/* Boden: seine Farben entstehen im Spiel erst beim Zeichnen (Gras, Sand, Wege). Deshalb einmal senkrecht von oben ohne Licht und Schatten abnehmen */
const istBoden=m=>!Array.isArray(m)&&m.customProgramCacheKey().startsWith('boden'),R=40;let grund=null;
{const aus=[],lichter=[];sc.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){if(o.visible&&!(o.isMesh&&istBoden(o.material))){o.visible=false;aus.push(o)}}else if(o.isLight){lichter.push([o,o.intensity]);o.intensity=0}});
const al=new T.AmbientLight(0xffffff,Math.PI);sc.add(al);const env=sc.environment,hg=sc.background,ne=sc.fog,tm=ren.toneMapping,vor=ren.getRenderTarget();sc.environment=sc.background=sc.fog=null;ren.toneMapping=T.NoToneMapping;
const G=2048,rt=new T.WebGLRenderTarget(G,G);rt.texture.colorSpace=T.SRGBColorSpace;const oben=new T.OrthographicCamera(-R,R,R,-R,1,600);oben.position.set(P.x,P.y+300,P.z);oben.up.set(0,0,-1);oben.lookAt(P.x,P.y,P.z);
try{ren.setRenderTarget(rt);ren.clear();ren.render(sc,oben);const d=new Uint8Array(G*G*4);ren.readRenderTargetPixels(rt,0,0,G,G,d);const t=new T.DataTexture(d,G,G);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;grund={s:new T.MeshStandardMaterial({map:t,roughness:1,vertexColors:true,side:T.DoubleSide}),p:[],n:[],u:[],c:[]};grund.s.color.setScalar(.62);gruppen.set('grund',grund)}
finally{ren.setRenderTarget(vor);rt.dispose();sc.remove(al);for(const o of aus)o.visible=true;for(const[o,i]of lichter)o.intensity=i;sc.environment=env;sc.background=hg;sc.fog=ne;ren.toneMapping=tm}}
const netze=[],frei=()=>{for(const at of geliehen)at.array=null;geliehen.clear()};
sc.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const mat=Array.isArray(o.material)?o.material[0]:o.material;
if(!mat||mat.visible===false||mat.isShaderMaterial||mat.blending===T.AdditiveBlending||(mat.transparent&&mat.opacity<.2))return;
if(o.isInstancedMesh){netze.push({o,d:0});return}
if(!o.geometry.boundingSphere){if(!lade(o))return;o.geometry.computeBoundingSphere()}kugel.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
const d=kugel.center.distanceTo(P)-kugel.radius;if(d<weite*1.5)netze.push({o,d:Math.max(0,d)})});
netze.sort((x,y)=>x.d-y.d);
let r0=-1e9,r1=weite;const backe=(o,welt,farbe)=>{const g=o.geometry,pos=g.attributes.position,uv=g.attributes.uv,col=g.attributes.color,idx=g.index;
const anz=idx?idx.count:pos.count,von=g.drawRange.start,bis=Math.min(anz,von+g.drawRange.count);
let punkte=null,normalen=g.attributes.normal;
if(o.isSkinnedMesh){const q=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++){o.getVertexPosition(i,a);a.toArray(q,i*3)}const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(q,3));if(idx)h.setIndex(idx);h.computeVertexNormals();punkte=h.attributes.position;normalen=h.attributes.normal}
const Q=punkte||pos;N.getNormalMatrix(welt);
const teile=Array.isArray(o.material)?g.groups.map(t=>({von:t.start,bis:t.start+t.count,mat:o.material[t.materialIndex]})):[{von,bis,mat:o.material}];
for(const t of teile){if(!t.mat||t.mat.visible===false)continue;let G=gruppe(t.mat);const fern=G,boden=grund&&!o.isInstancedMesh&&istBoden(t.mat);
for(let i=t.von;i+2<t.bis&&anzahl<maxDreiecke;i+=3){const i0=idx?idx.getX(i):i,i1=idx?idx.getX(i+1):i+1,i2=idx?idx.getX(i+2):i+2;
a.fromBufferAttribute(Q,i0).applyMatrix4(welt);b.fromBufferAttribute(Q,i1).applyMatrix4(welt);c.fromBufferAttribute(Q,i2).applyMatrix4(welt);
m.copy(a).add(b).add(c).multiplyScalar(1/3);const r=Math.max(a.distanceTo(m),b.distanceTo(m),c.distanceTo(m));const ab=m.distanceTo(P)-r;if(ab>r1||ab<=r0||r<1e-6)continue;
const nah=boden&&[a,b,c].every(v=>Math.abs(v.x-P.x)<R&&Math.abs(v.z-P.z)<R);G=nah?grund:fern;anzahl++;G.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
for(const k of[i0,i1,i2]){if(normalen)n.fromBufferAttribute(normalen,k).applyMatrix3(N).normalize();else n.copy(c).sub(b).cross(m.copy(a).sub(b)).normalize();
G.n.push(n.x,n.y,n.z);if(nah){const v=k===i0?a:k===i1?b:c;G.u.push((v.x-P.x+R)/(2*R),(P.z+R-v.z)/(2*R))}else G.u.push(uv?uv.getX(k):0,uv?uv.getY(k):0);
if(col&&t.mat.vertexColors){fa.fromBufferAttribute(col,k)}else fa.setRGB(1,1,1);if(farbe)fa.multiply(farbe);G.c.push(fa.r,fa.g,fa.b)}}}};
const ic=new T.Color(),viele=[];
/* in Ringen nach Abstand: erst alles Nahe (feste Formen, dann Bäume, Hecken …), danach das Weitere, solange Platz ist */
for(const{o}of netze){if(!o.isInstancedMesh||!lade(o))continue;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
for(let i=0;i<o.count;i++){o.getMatrixAt(i,IM);M.multiplyMatrices(o.matrixWorld,IM);kugel.copy(o.geometry.boundingSphere).applyMatrix4(M);const d=kugel.center.distanceTo(P)-kugel.radius;if(kugel.radius>1e-4&&d<weite*.8)viele.push([d,o,i])}}
viele.sort((x,y)=>x[0]-y[0]);
/* 1. feste Formen (Boden, Straßen, Häuser) von nah nach fern, höchstens zwei Drittel; 2. Bäume, Hecken, Gräser nach Abstand */
const alle=maxDreiecke;maxDreiecke=Math.round(alle*.72);
for(const[boden,von,bis]of[[true,-1e9,40],[false,-1e9,60],[false,60,weite*1.5],[true,40,weite*1.5]]){r0=von;r1=bis;for(const{o,d}of netze){if(anzahl>=maxDreiecke)break;if(o.isInstancedMesh||d>bis||istBoden(o.material)!==boden||!lade(o))continue;backe(o,o.matrixWorld,null);frei()}}
maxDreiecke=alle;r0=-1e9;r1=1e9;
for(const[,o,i]of viele){if(anzahl>=maxDreiecke)break;o.getMatrixAt(i,IM);M.multiplyMatrices(o.matrixWorld,IM);let f=null;if(o.instanceColor){o.getColorAt(i,ic);f=ic}backe(o,M,f)}
frei();
const szene=new T.Scene(),weg=[];
for(const G of gruppen.values()){if(!G.p.length)continue;const g=new T.BufferGeometry();
g.setAttribute('position',new T.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(G.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(G.u,2));g.setAttribute('color',new T.Float32BufferAttribute(G.c,3));
szene.add(new T.Mesh(g,G.s));weg.push(g,G.s);G.p=G.n=G.u=G.c=null}
szene.environment=envT;szene.background=envT;szene.environmentIntensity=.8;szene.backgroundIntensity=1;szene.backgroundBlurriness=0;szene.environmentRotation=new T.Euler();szene.backgroundRotation=new T.Euler();
if(sun){const s=new T.DirectionalLight(sun.color,sun.intensity);s.position.setFromMatrixPosition(sun.matrixWorld);s.target.position.setFromMatrixPosition(sun.target.matrixWorld);szene.add(s,s.target)}
szene.updateMatrixWorld(true);if(window.PT_TEST){window.PT_BILD=szene;ren.render(szene,cam);window.PT_PNG=ren.domElement.toDataURL();window.PT_R=()=>{ren.render(szene,cam);window.PT_PNG2=ren.domElement.toDataURL()};window.PT_M=[...gruppen.values()].filter(g=>g.s.map).slice(0,400).map(g=>[g.s.map.image.width,g.s.color.getHexString(),g.s.map.colorSpace,g.s.map.repeat.x]);return{test:true}}
const pt=new WebGLPathTracer(ren);pt.bounces=4;pt.filterGlossyFactor=.5;pt.tiles.set(3,3);pt.renderDelay=0;pt.fadeDuration=0;pt.minSamples=1;pt.dynamicLowRes=false;pt.rasterizeScene=false;pt.textureSize.set(1024,1024);
const groesse=ren.getSize(new T.Vector2()),pr=ren.getPixelRatio();
try{pt.setScene(szene,cam);
await new Promise((ok,nein)=>{const t0=performance.now();const runde=()=>{try{pt.renderSample();const s=Math.floor(pt.samples);const weiter=fort(s,proben);if(!weiter||s>=proben||performance.now()-t0>9e4&&s>=16){if(weiter)fertig?.();ok();return}requestAnimationFrame(runde)}catch(e){nein(e)}};runde()})}
finally{const rest=()=>{try{pt.dispose()}catch{}for(const x of weg)x.dispose();ren.setRenderTarget(null);ren.setPixelRatio(pr);ren.setSize(groesse.x,groesse.y,false)};fotoTracer.aufraeumen=rest}
return{dreiecke:anzahl,netze:netze.length,proben:Math.floor(pt.samples)}}
