/* Bauwerke aus Blender: modelliert, Umgebungsverdeckung eingebrannt, zwei Entfernungsstufen. Werkstatt: blender/bauwerk.py */
import * as T from 'three';
const aus=async s=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
export async function baueBauten(X,PFAD){if(!X.D.BAU)return null;let L;try{L=await(await fetch(`./${PFAD}bauten.json?v=${X.D.BAU}`)).json()}catch{return null}
const{sc,Q,H,stil}=X,stein=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),glas=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.2,envMapIntensity:1.3,emissive:0xffb566,emissiveIntensity:0}),dach=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.35});X.leucht.push([glas,0,.55]);const l=[];
for(const b of L){const g=new T.Group(),st=[];for(const s of[b.nah,b.fern]){const p=await aus(s.p),c=await aus(s.c),P=new Int16Array(p.buffer),F=new Float32Array(P.length),C=new Float32Array(c.length),k=new T.Color();for(let i=0;i<P.length;i++)F[i]=P[i]/100;for(let i=0;i<c.length;i+=3){k.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,T.SRGBColorSpace);C[i]=k.r;C[i+1]=k.g;C[i+2]=k.b}
const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(F,3));ge.setAttribute('color',new T.BufferAttribute(C,3));ge.computeVertexNormals();let a=0;s.g.forEach((n,i)=>{ge.addGroup(a*3,n*3,i);a+=n});const m=new T.Mesh(ge,[stein,glas,dach]);m.castShadow=Q>0;m.receiveShadow=true;g.add(m);st.push(m)}
g.position.set(b.x,b.z,-b.y);sc.add(g);l.push({x:b.mx,y:b.my,st})}
return{lod(px,py,over){for(const b of l){const n=!over&&Math.hypot(b.x-px,b.y-py)<(Q?260:150);b.st[0].visible=n;b.st[1].visible=!n}}}}
