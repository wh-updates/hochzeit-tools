/* Treppen an den in der Karte verzeichneten Stellen: Stufen folgen dem vermessenen Gelände, ab 1,2 m Höhe mit Geländer */
export function baueTreppen(X){const{T,sc,H,D,Q}=X;
const stufen=[],pfosten=[],holme=[];
for(const w of D.W){if(w[0]!=='steps'||w[2].length<2)continue;const br=Math.max(1.4,Math.min(6,w[1]||1.8)),P=w[2];
 const pkt=[];for(let i=1;i<P.length;i++){const[ax,ay]=P[i-1],[bx,by]=P[i],l=Math.hypot(bx-ax,by-ay);if(l<.05)continue;const n=Math.max(1,Math.round(l/.34));for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n;pkt.push({x:ax+(bx-ax)*(u+v)/2,y:ay+(by-ay)*(u+v)/2,a:Math.atan2(by-ay,bx-ax),l:l/n})}}
 if(!pkt.length)continue;const hs=pkt.map(p=>H(p.x,p.y)),hoch=Math.max(...hs)-Math.min(...hs);
 pkt.forEach((p,i)=>{const h=hs[i];stufen.push({x:p.x,y:p.y,a:p.a,l:p.l+.03,br,oben:h+.09,dick:.34});
  if(hoch>1.2){const vor=hs[Math.min(hs.length-1,i+1)],zur=hs[Math.max(0,i-1)],neig=Math.atan2(vor-zur,p.l*(i&&i<hs.length-1?2:1));
   for(const s of[-1,1]){const x=p.x-Math.sin(p.a)*s*(br/2+.04),y=p.y+Math.cos(p.a)*s*(br/2+.04);if(i%4===0)pfosten.push({x,y,z:h});holme.push({x,y,z:h+.98,a:p.a,neig,l:p.l/Math.cos(neig)+.02})}}})}
if(!stufen.length)return 0;
const M=new T.Matrix4(),qu=new T.Quaternion(),eu=new T.Euler(0,0,0,'YZX'),po=new T.Vector3(),sk=new T.Vector3(),c=new T.Color();
const netz=(geo,farbe,l,fn)=>{if(!l.length)return;const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:farbe,roughness:.85}),l.length);l.forEach((e,i)=>{fn(e,i);m.setMatrixAt(i,M.compose(po,qu,sk))});m.castShadow=m.receiveShadow=Q>0;sc.add(m);return m};
const box=new T.BoxGeometry(1,1,1);
const st=netz(box,0xffffff,stufen,e=>{po.set(e.x,e.oben-e.dick/2,-e.y);qu.setFromEuler(eu.set(0,e.a,0));sk.set(e.l,e.dick,e.br)});
stufen.forEach((e,i)=>st.setColorAt(i,c.set(0xa8a49c).multiplyScalar(i%2?1:.9)));
netz(box,0x4a4d50,pfosten,e=>{po.set(e.x,e.z+.5,-e.y);qu.identity();sk.set(.07,1.02,.07)});
netz(box,0x5b5f63,holme,e=>{po.set(e.x,e.z,-e.y);qu.setFromEuler(eu.set(0,e.a,e.neig));sk.set(e.l,.06,.06)});
return stufen.length}
