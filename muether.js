/* Müther-Turm, der ehemalige Rettungsturm am Binzer Strand (Strandzugang 6): schmaler Fuß, darauf eine Kapsel aus zwei Betonschalen mit Rundumverglasung. */
import*as T from 'three';
import{ORT}from './ortk.js';
const MX=338,MY=-164;
export const muetherWeg=(x,y)=>ORT==='binz'&&Math.hypot(x-MX,y-MY)<8;
export function muether(X){if(ORT!=='binz')return;
/* Ring mit abgerundet quadratischem Grundriss */
const N=48,z0=X.H(MX,MY),g=new T.Group(),weiss=new T.MeshStandardMaterial({color:0xeeece6,roughness:.55,side:T.DoubleSide}),glas=new T.MeshStandardMaterial({color:0x1c2b36,roughness:.08,metalness:.6,side:T.DoubleSide}),P=(r,h,i)=>{const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),k=Math.pow(c**4+s**4,-.25);return[r*k*c,h,r*k*s]};
const band=(prof,mat)=>{const p=[],ix=[];for(const[r,h]of prof)for(let i=0;i<=N;i++)p.push(...P(r,h,i));for(let j=0;j<prof.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();const m=new T.Mesh(q,mat);m.castShadow=X.Q>0;m.receiveShadow=true;g.add(m)};
band([[1.15,-.6],[.8,.3],[.72,2.2],[.95,2.7]],weiss);
band([[.95,2.7],[1.9,2.85],[2.7,3.2],[3.15,3.65],[3.25,3.85]],weiss);
band([[3.18,3.85],[3.32,4.6],[3.18,5.35]],glas);
band([[3.25,5.35],[3.15,5.55],[2.6,6.05],[1.7,6.45],[.7,6.68],[.02,6.73]],weiss);
/* Fensterholme an den vier Seiten */
for(let i=0;i<N;i+=4){const a=P(3.3,3.85,i),b=P(3.36,5.35,i),s=new T.Mesh(new T.BoxGeometry(.07,1.52,.07),weiss);s.position.set((a[0]+b[0])/2,4.6,(a[2]+b[2])/2);g.add(s)}
/* Treppe zur Kapsel */
for(let i=0;i<14;i++){const s=new T.Mesh(new T.BoxGeometry(.34,.1,1.1),weiss);s.position.set(-6.6+i*.3,.15+i*.2,0);g.add(s)}
g.position.set(MX,z0,-MY);X.sc.add(g)}
