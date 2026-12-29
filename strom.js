// Freileitungen, Gitter- und Holzmasten, Funktürme an ihren OSM-Standorten (bau/strom.py, blender/strom.py)
export async function baueStrom(X){
  const{T,sc,H,D}=X,S=D.ST,leer={lod(){}};if(!S)return leer;let M;try{M=await(await fetch('strom_modelle.json')).json()}catch{return leer}
  const stoff=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.15}),geo={};
  for(const[n,m]of Object.entries(M)){const P=new Float32Array(m.p.length),C=new Float32Array(m.p.length),f=m.f.map(h=>new T.Color(h));for(let i=0;i<m.p.length;i++)P[i]=m.p[i]/1000;
    for(let t=0;t<m.c.length;t++)for(let k=0;k<3;k++){const c=f[m.c[t]],o=(t*3+k)*3;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();geo[n]=g}
  const nah=[],Mx=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),p=new T.Vector3(),e=new T.Vector3();
  const setz=(name,liste,zelle,weit)=>{const G=new Map();for(const l of liste){const k=Math.floor(l[0]/zelle)+'|'+Math.floor(l[1]/zelle);(G.get(k)||G.set(k,[]).get(k)).push(l)}
    for(const l of G.values()){const m=new T.InstancedMesh(geo[name],stoff,l.length);l.forEach(([x,y,w,s],i)=>m.setMatrixAt(i,Mx.compose(p.set(x,H(x,y),-y),q.setFromAxisAngle(Y,w),e.setScalar(s||1))));m.computeBoundingSphere();sc.add(m);if(weit)nah.push([m,l[0][0],l[0][1],weit+zelle])}};
  setz('gittermast',S.g,600);setz('holzmast',S.h,200,400);setz('funkturm',S.f.map(([x,y,h])=>[x,y,0,h/45]),600);
  const V=[],W=[],seil=(Z,a,b,za,zb,dx,dy,dz,durch)=>{let u;for(let i=0;i<=6;i++){const t=i/6,v=[a[0]+(b[0]-a[0])*t+dx,za+(zb-za)*t+dz-durch*4*t*(1-t),-(a[1]+(b[1]-a[1])*t+dy)];if(u)Z.push(...u,...v);u=v}};
  for(const[typ,x1,y1,x2,y2,g1,g2]of S.l){const l=Math.hypot(x2-x1,y2-y1);if(l<1)continue;const nx=-(y2-y1)/l,ny=(x2-x1)/l,a=[x1,y1],b=[x2,y2];
    if(typ){const za=H(x1,y1)+(g1?0:-15),zb=H(x2,y2)+(g2?0:-15);for(const[h,w]of[[23.1,5.5],[27.1,4.2]])for(const s of[-w,w])seil(V,a,b,za,zb,nx*s,ny*s,h,Math.min(5,l*.018));seil(V,a,b,za,zb,0,0,33.8,l*.008)}
    else{const za=H(x1,y1),zb=H(x2,y2);for(const s of[-.5,0,.5])seil(W,a,b,za,zb,nx*s,ny*s,7.55,Math.min(.8,l*.012))}}
  for(const[P,f]of[[V,0x50565a],[W,0x33363a]]){if(!P.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const s=new T.LineSegments(g,new T.LineBasicMaterial({color:f}));s.userData.ohneKoll=1;sc.add(s)}
  let lx=1e9,ly=0;const lod=(x,y)=>{if(Math.hypot(x-lx,y-ly)<25)return;lx=x;ly=y;for(const[m,mx,my,w]of nah)m.visible=Math.hypot(mx-x,my-y)<w};lod(0,0);return{lod}}
