/* Schonender Grafikstart fürs Handy: Grafikprogramme und Formen einzeln vorbereiten statt alles im ersten Bild */
import * as T from 'three';
const hat=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),warte=ms=>new Promise(r=>setTimeout(r,ms));
/* Notstufe: einfache Beleuchtung mit deutlich kleineren Grafikprogrammen */
export function einfach(sc,LI,truebe,karg,teile){
 if(karg){const l=teile.find(t=>t[0]==='Leute');sc.children.forEach((c,i)=>{if(i>=l[1]&&i<l[2])c.traverse(o=>{if(o.isMesh||o.isPoints)o.layers.mask=0})});sc.traverse(o=>{if(o.geometry?.isInstancedBufferGeometry)o.layers.mask=0})}
 const alt=new Map(),um=(m,fig)=>{if(!m||!m.isMeshStandardMaterial)return m;if(alt.has(m))return alt.get(m);/* Fahrer und Leute behalten Glanz und Stoffstruktur */const n=fig?new T.MeshPhongMaterial():new T.MeshLambertMaterial();
  for(const k of['name','map','alphaMap','alphaTest','alphaHash','transparent','opacity','side','vertexColors','depthWrite','depthTest','emissiveMap','emissiveIntensity','fog','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','visible','forceSinglePass','blending','toneMapped'])if(m[k]!==undefined)n[k]=m[k];
  n.color=m.color;if(fig){n.bumpMap=m.bumpMap;n.bumpScale=(m.bumpScale||0)*2;const gl=1-(m.roughness??1);n.shininess=8+gl*gl*140;n.specular=new T.Color().setScalar(.04+gl*gl*.75+(m.metalness||0)*.25)}n.emissive=m.emissive;n.userData=m.userData;const d={...m.defines};delete d.STANDARD;delete d.PHYSICAL;if(Object.keys(d).length)n.defines=d;
  if((!karg||fig||m.userData.patch)&&hat(m,'onBeforeCompile')){n.onBeforeCompile=m.onBeforeCompile;const ck=hat(m,'customProgramCacheKey')?m.customProgramCacheKey.call(m):m.onBeforeCompile.toString();n.customProgramCacheKey=()=>(fig?'P':'L')+ck}
  alt.set(m,n);return n};
 const geh=(o,fig)=>{fig=fig||!!o.userData.figur;const m=o.material;if(m&&(Array.isArray(m)||m.isMeshStandardMaterial))o.material=Array.isArray(m)?m.map(x=>um(x,fig)):um(m,fig);for(const c of o.children)geh(c,fig)},alle=()=>geh(sc,false);alle();
 sc.environment=null;sc.add(new T.HemisphereLight([0xcfdcec,0xc9b4b4,0x27344e][LI],[0x7c7a6c,0x5e5550,0x10131c][LI],[truebe?3:2.6,1.7,1.1][LI]));return alle}
/* teile: [[Name, erstes Kind, letztes Kind], …]; meldet jeden Schritt, damit ein Abbruch zugeordnet werden kann */
export async function schonstart(ren,sc,cam,teile,step,schritt,bild){
 const gl=ren.getContext(),alle=[];sc.children.forEach((c,i)=>{const t=teile.find(t=>i>=t[1]&&i<t[2])?.[0]||'Himmel';c.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine)&&o.layers.mask)alle.push([o,t,o.layers.mask])})});
 for(const a of alle)a[0].layers.mask=0;step(performance.now());
 const gr=new Map();for(const a of alle){const m=Array.isArray(a[0].material)?a[0].material[0]:a[0].material;let l=gr.get(m);if(!l)gr.set(m,l=[]);l.push(a)}
 let n=0;for(const[m,l]of gr){n++;for(let i=0;i<l.length;i+=24){const p=l.slice(i,i+24),name=p[0][1]+' '+n+'/'+gr.size+(m.map?.image?.src?' '+m.map.image.src.split('/').pop():'');schritt(name,n/gr.size);if(gl.isContextLost())return false;
   if(!i){await Promise.race([ren.compileAsync(p[0][0],cam,sc),warte(6000)])}
   for(const a of p)a[0].layers.mask=a[2];bild();
   const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();if(!s)return false;const t0=performance.now();do await warte(4);while(!gl.isContextLost()&&gl.getSyncParameter(s,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()-t0<8000);gl.deleteSync(s);for(const a of p)a[0].layers.mask=0;if(gl.isContextLost())return false}}
 for(const a of alle)a[0].layers.mask=a[2];schritt('Erstes Bild',1);bild();
 return true}
