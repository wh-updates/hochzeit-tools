/* Laternenleuchten (Schein und Lichtkegel) und Spiegelung auf nasser Fahrbahn, beides im Menü abschaltbar */
import * as T from 'three';
import {FXS,NASS,SP} from './wetter.js';
import {saeule} from './effekte.js';
export function baueGlanz(X,sc,lam,H){if(!lam.length)return;
const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),v=g.createRadialGradient(32,32,1,32,32,31);v.addColorStop(0,'rgba(255,240,205,1)');v.addColorStop(.18,'rgba(255,205,130,.55)');v.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=v;g.fillRect(0,0,64,64);
const F=new Map();for(const l of lam){const k=Math.floor(l.x/200)+'|'+Math.floor(l.y/200);if(!F.has(k))F.set(k,[]);const x=l.mod?l.x+Math.cos(l.a):l.x,y=l.mod?l.y+Math.sin(l.a):l.y;F.get(k).push([l.i,x,H(l.x,l.y)+(l.mod?6.3:3.8),-y,l.mod?6.2:3.7])}
const pm=new T.PointsMaterial({map:new T.CanvasTexture(c),size:3.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:0}),km=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}),kg=saeule(T,.16,1,1,10),grp=new T.Group(),o=new T.Object3D();
for(const l of F.values()){const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(p=>p.slice(1,4)),3));const p=new T.Points(pg,pm),k=new T.InstancedMesh(kg,km,l.length);const wo=new Map(),Y_=pg.attributes.position,weg=new T.Matrix4().makeScale(0,0,0),alt=new Map();(X.lampeAus||(X.lampeAus=[])).push((nr,aus)=>{const i=wo.get(nr);if(i===undefined)return;if(aus&&!alt.has(i)){const m=new T.Matrix4();k.getMatrixAt(i,m);alt.set(i,[m,Y_.getY(i)]);k.setMatrixAt(i,weg);Y_.setY(i,-999)}else if(!aus&&alt.has(i)){const[m,y]=alt.get(i);alt.delete(i);k.setMatrixAt(i,m);Y_.setY(i,y)}else return;k.instanceMatrix.needsUpdate=Y_.needsUpdate=true});l.forEach(([nr,x,h,z,t],i)=>{wo.set(nr,i);o.position.set(x,h-.1,z);o.scale.set(t*.42,t-.2,t*.42);o.updateMatrix();k.setMatrixAt(i,o.matrix)});k.computeBoundingSphere();for(const m of[p,k]){m.userData.ohneKoll=m.userData.ohneAO=true;m.renderOrder=3;grp.add(m)}}
grp.visible=false;sc.add(grp);
X.beiLicht.push(n=>{const a=n*FXS.leucht.value;grp.visible=a>.05;pm.opacity=a;km.opacity=a*.2})}
/* Spiegelbild der Umgebung, nur solange die Fahrbahn nass ist */
let rt=null,vk=null;const P=new T.Vector3(),D_=new T.Vector3(),U=new T.Vector3(),gr=new T.Vector2();
export function spiegeln(ren,sc,cam,h){if(!SP.da)return;if(!FXS.spiegel.value||NASS.value<.4){SP.an.value=0;return}
ren.getDrawingBufferSize(gr);const w=Math.max(64,gr.x*.35|0),b=Math.max(64,gr.y*.35|0);if(!rt)rt=new T.WebGLRenderTarget(w,b,{type:T.HalfFloatType});else if(rt.width!==w||rt.height!==b)rt.setSize(w,b);
vk=vk||new T.PerspectiveCamera();cam.updateMatrixWorld();cam.getWorldPosition(P);cam.getWorldDirection(D_);U.set(0,1,0).applyQuaternion(cam.quaternion);vk.position.set(P.x,2*h-P.y,P.z);vk.up.set(U.x,-U.y,U.z);vk.lookAt(P.x+D_.x,2*h-P.y-D_.y,P.z+D_.z);vk.projectionMatrix.copy(cam.projectionMatrix);vk.projectionMatrixInverse.copy(cam.projectionMatrixInverse);vk.updateMatrixWorld();
SP.an.value=0;SP.bild.value=null;const s=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.render(sc,vk);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=s;
SP.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vk.projectionMatrix).multiply(vk.matrixWorldInverse);SP.bild.value=rt.texture;SP.h.value=h;SP.an.value=Math.min(1,(NASS.value-.4)*2.5)}
