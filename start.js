/* Schonender Grafikstart fürs Handy: Grafikprogramme und Formen einzeln vorbereiten statt alles im ersten Bild */
import * as T from 'three';
import {hatZusatz} from './lichtwelt.js';
const hat=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),warte=ms=>new Promise(r=>setTimeout(r,ms));
/* Notstufe: einfache Beleuchtung mit deutlich kleineren Grafikprogrammen */
export const ersatz=new Map();
export function einfach(sc,LI,truebe,karg,teile){
 const alt=ersatz,um=(m,fig)=>{if(!m||!m.isMeshStandardMaterial)return m;if(alt.has(m))return alt.get(m);/* Fahrer und Leute behalten Glanz und Stoffstruktur */const n=fig?new T.MeshPhongMaterial():new T.MeshLambertMaterial();
  for(const k of['name','map','alphaMap','alphaTest','alphaHash','transparent','opacity','side','vertexColors','depthWrite','depthTest','emissiveMap','emissiveIntensity','fog','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','visible','forceSinglePass','blending','toneMapped'])if(m[k]!==undefined)n[k]=m[k];
  n.color=m.color;if(fig){n.bumpMap=m.bumpMap;n.bumpScale=(m.bumpScale||0)*2;const gl=1-(m.roughness??1);n.shininess=8+gl*gl*140;n.specular=new T.Color().setScalar(.04+gl*gl*.75+(m.metalness||0)*.25)}n.emissive=m.emissive;n.userData=m.userData;const d={...m.defines};delete d.STANDARD;if('PHYSICAL' in d){delete d.PHYSICAL;d.LW_RAND=''}if(Object.keys(d).length)n.defines=d;
  if((!karg||fig||m.userData.patch)&&hatZusatz(m)){n.onBeforeCompile=m.onBeforeCompile;const ck=hat(m,'customProgramCacheKey')?m.customProgramCacheKey.call(m):m.onBeforeCompile.toString();n.customProgramCacheKey=()=>(fig?'P':'L')+ck}
  alt.set(m,n);return n};
 const geh=(o,fig)=>{fig=fig||!!o.userData.figur;const m=o.material;if(m&&(Array.isArray(m)||m.isMeshStandardMaterial))o.material=Array.isArray(m)?m.map(x=>um(x,fig)):um(m,fig);for(const c of o.children)geh(c,fig)},alle=()=>geh(sc,false);alle.teil=o=>{let f=false;for(let p=o.parent;p;p=p.parent)f=f||!!p.userData.figur;geh(o,f)};alle();
 sc.environment=null;sc.add(new T.HemisphereLight([0xcfdcec,0xc9b4b4,0x27344e][LI],[0x7c7a6c,0x5e5550,0x10131c][LI],[truebe?3:2.6,1.7,1.1][LI]));return alle}
/* Bilder ohne Umweg über den Grafikchip laden: Bildpunkte und alle Verkleinerungen werden hier berechnet */
export function sicher(t,mitMips=true){const im=t?.image;if(!im||t.isDataTexture||t.isDataArrayTexture||t.isCubeTexture||t.isRenderTargetTexture||t.isCompressedTexture||!(im.width>0))return t;const w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});if(t.flipY){g.translate(0,h);g.scale(1,-1)}g.drawImage(im,0,0);let d=new Uint8Array(g.getImageData(0,0,w,h).data.buffer);
 t.name=t.name||(im.src?im.src.split('/').pop():'gezeichnet '+w+'x'+h);const m=[{data:d,width:w,height:h}];if(mitMips&&t.generateMipmaps&&t.minFilter!==T.LinearFilter&&t.minFilter!==T.NearestFilter){let a=w,b=h;while(a>1||b>1){const u=Math.max(1,a>>1),v=Math.max(1,b>>1),n=new Uint8Array(u*v*4);for(let y=0,k=0;y<v;y++){const y0=Math.min(b-1,y*2)*a,y1=Math.min(b-1,y*2+1)*a;for(let x=0;x<u;x++){const x0=Math.min(a-1,x*2),x1=Math.min(a-1,x*2+1),p=(y0+x0)*4,q=(y0+x1)*4,r=(y1+x0)*4,s=(y1+x1)*4;for(let e=0;e<4;e++)n[k++]=d[p+e]+d[q+e]+d[r+e]+d[s+e]+2>>2}}m.push({data:n,width:u,height:v});d=n;a=u;b=v}}
 t.isDataTexture=true;t.image={data:m[0].data,width:w,height:h};t.mipmaps=m.length>1?m:[];if(m.length===1&&t.minFilter!==T.NearestFilter)t.minFilter=T.LinearFilter;t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=false;t.unpackAlignment=4;t.needsUpdate=true;t.onUpdate=()=>{t.image={data:null,width:w,height:h};t.mipmaps=[];t.onUpdate=null};return t}
const FELDER=['map','alphaMap','normalMap','bumpMap','emissiveMap','roughnessMap','metalnessMap'];
/* Wächter: Was erst während der Fahrt dazukommt, wird sofort vereinfacht, seine Bilder werden selbst berechnet, und gezeigt wird es erst, wenn das Grafikprogramm fertig übersetzt ist */
export function waechter(ren,sc,cam,wandeln){const kennt=new WeakSet(),neu=new Set(),alt=T.Object3D.prototype.add,W={letztes:'',zeit:0},ms=o=>Array.isArray(o.material)?o.material:o.material?[o.material]:[];sc.traverse(o=>{for(const m of ms(o))kennt.add(m)});
 T.Object3D.prototype.add=function(...o){alt.apply(this,o);for(const x of o)if(x)neu.add(x);return this};
 W.pruefe=()=>{if(!neu.size)return;const l=[...neu];neu.clear();for(const x of l){let p=x;while(p.parent)p=p.parent;if(p!==sc)continue;wandeln.teil(x);x.traverse(o=>{let fremd=false;for(const m of ms(o)){if(kennt.has(m))continue;kennt.add(m);fremd=true;W.letztes=m.type+(m.map?'+Bild':'');W.zeit=performance.now();for(const k of FELDER){const t=m[k];if(t&&t.image)sicher(t)}}
  if(fremd&&o.layers.mask){const a=o.layers.mask;o.layers.mask=0;Promise.race([ren.compileAsync(o,cam,sc),warte(1500)]).catch(()=>{}).then(()=>{if(!o.layers.mask)o.layers.mask=a})}})}};return W}
/* teile: [[Name, erstes Kind, letztes Kind], …]. Jeder Schritt wird gemeldet; was beim letzten Mal abgebrochen ist (meide), kommt in einfachster Form */
export async function schonstart(ren,sc,cam,teile,step,schritt,bild,meide,laden){
 const gl=ren.getContext(),alle=[],weg=()=>gl.isContextLost();await Promise.race([Promise.all(laden),warte(25000)]);
 const tex=new Set();sc.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)for(const f of FELDER)if(m[f]?.image)tex.add(m[f])});for(const t of tex)sicher(t);await warte(20);
 sc.children.forEach((c,i)=>{const t=teile.find(t=>i>=t[1]&&i<t[2])?.[0]||'Himmel';c.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.layers.mask)alle.push([o,t,o.layers.mask])})});
 const ruhe=async()=>{const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();if(!s)return false;const t0=performance.now();do await warte(4);while(!weg()&&gl.getSyncParameter(s,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()-t0<8000);gl.deleteSync(s);return!weg()};
 for(const a of alle)a[0].layers.mask=0;const schat=ren.shadowMap.enabled;ren.shadowMap.enabled=false;schritt('L','Leeres Bild',0);step(performance.now());if(!await ruhe())return false;if(schat){ren.shadowMap.enabled=true;schritt('L','Schatten',0);bild();if(!await ruhe())return false}
 const gr=new Map();for(const a of alle){const m=Array.isArray(a[0].material)?a[0].material[0]:a[0].material;let l=gr.get(m);if(!l)gr.set(m,l=[]);l.push(a)}
 /* auch Unsichtbares einmal zeichnen: je Bauart ein Vertreter, damit später kein Programm mehr fehlt */
 const zwingen=(p,art)=>{const z=[];for(const[o]of p){const g=o.geometry?.attributes||{},k=[o.type,!!o.isInstancedMesh,!!o.instanceColor,o.receiveShadow,!!g.color,!!g.uv].join();if(art.has(k))continue;art.add(k);const f=o.frustumCulled;o.frustumCulled=false;z.push(()=>o.frustumCulled=f);for(let q=o;q;q=q.parent)if(!q.visible){q.visible=true;z.push(()=>q.visible=false)}}return z};
 const fertig=new Set(),grau=new T.DataTexture(new Uint8Array([150,150,150,255]),1,1);grau.needsUpdate=true;let n=0;
 for(let[m,l]of gr){n++;const name=l[0][1]+' '+n,f=n/gr.size;if(weg())return false;
  if(meide.includes('P '+name)||m.userData.patch&&l[0][1]==='Boden'&&meide.some(x=>x.startsWith('P Boden'))){const b=new T.MeshBasicMaterial({color:m.color?.clone().multiplyScalar(.8)||0x999999,vertexColors:!!m.vertexColors&&!!l[0][0].geometry.attributes.color,map:m.map||null,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest});b.userData.istErsatz=true;for(const a of l){if(a[0].geometry.isInstancedBufferGeometry||a[0].isPoints)a[2]=0;else a[0].material=b}m=b}
  if(meide.includes('W '+name)){for(const a of l)a[2]=0;continue}
  for(const k of FELDER){const t=m[k];if(!t||fertig.has(t))continue;if(meide.includes('T '+t.name)){m[k]=k==='map'?grau:null;m.needsUpdate=true;continue}schritt('T',t.name,f);ren.initTexture(t);if(!await ruhe())return false;fertig.add(t)}
  const art=new Set();for(let i=0;i<l.length;i+=24){const p=l.slice(i,i+24);if(!i){schritt(m.userData.istErsatz?'W':'P',name,f,'übersetzen');await Promise.race([ren.compileAsync(p[0][0],cam,sc),warte(6000)]);if(weg())return false}
   schritt(m.userData.istErsatz?'W':'P',name,f,'zeichnen '+(i/24+1));for(const a of p)a[0].layers.mask=a[2];const zur=zwingen(p,art);bild();for(const z of zur)z();if(!await ruhe())return false;for(const a of p)a[0].layers.mask=0}}
 for(const a of alle)a[0].layers.mask=a[2];schritt('E','Erstes Bild',1);bild();return ruhe()}
