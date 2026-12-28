/* offene Dächer: Kolonnaden, Pavillons, Tankstellen – Stützen am Rand, flach geneigtes Dach */
import*as T from 'three';
export function offeneDaecher(X){const D=X.D;if(!D.DA?.length)return;
const weiss=new T.MeshStandardMaterial({color:0xf2f0ea,roughness:.6}),dach=new T.MeshStandardMaterial({color:0x7d7470,roughness:.75,side:T.DoubleSide}),st=new T.CylinderGeometry(.14,.17,1,10),pos=[],tri=[],fries=[];
for(const[h,p]of D.DA){const tk=(D.TS||[]).some(t=>Math.hypot(t[0]-p[0][0],t[1]-p[0][1])<30);const z=Math.min(...p.map(q=>X.H(q[0],q[1]))),mx=p.reduce((a,q)=>a+q[0],0)/p.length,my=p.reduce((a,q)=>a+q[1],0)/p.length,e=Math.max(2.6,h-.6),V=(x,y,y_)=>[x,z+y_,-y];
p.forEach((a,i)=>{const b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2.8));
for(let k=0;k<n;k++){if(tk&&k)break;const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;if(k===0||l>3)pos.push([x+(mx-x)*.04,y+(my-y)*.04,X.H(x,y),z+e])}
tri.push(...V(a[0],a[1],e),...V(b[0],b[1],e),...V(mx,my,h+.4));fries.push(...V(a[0],a[1],e-.45),...V(b[0],b[1],e-.45),...V(b[0],b[1],e),...V(a[0],a[1],e-.45),...V(b[0],b[1],e),...V(a[0],a[1],e))})}
const s=new T.InstancedMesh(st,weiss,pos.length),M=new T.Matrix4();pos.forEach(([x,y,g,o],i)=>s.setMatrixAt(i,M.makeScale(1,o-g,1).setPosition(x,(o+g)/2,-y)));s.castShadow=X.Q>0;X.sc.add(s);
const netz=(v,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=X.Q>0;o.receiveShadow=true;X.sc.add(o)};
netz(tri,dach);netz(fries,new T.MeshStandardMaterial({color:0xf2f0ea,roughness:.6,side:T.DoubleSide}))}
