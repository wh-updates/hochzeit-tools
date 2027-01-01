/* Straßen, die den Ortsdaten (gebackene Bodenbilder) fehlen, als Belag mit Markierung ins Gelände legen */
export function baueFehlwege(T,sc,liste,H){
 const F={A:0x4a4c50,S:0x6f6b64,P:0x85807a,G:0x8d7658},P=[],C=[],IX=[],c=new T.Color();
 const band=(pts,ab,br,hoch,farbe)=>{c.set(farbe);const n0=P.length/3,quer=Math.max(1,Math.ceil(br/2));pts.forEach(([x,y,nx,ny],i)=>{for(let k=0;k<=quer;k++){const o=ab+(k/quer-.5)*br,px=x+nx*o,py=y+ny*o;P.push(px,H(px,py)+hoch,-py);C.push(c.r,c.g,c.b)}if(i)for(let k=0;k<quer;k++){const a=n0+i*(quer+1)+k,b=a-quer-1;IX.push(b,a,a+1,b,a+1,b+1)}})};
 const fein=(w,s)=>{const q=[];for(let i=1;i<w.length;i++){const[ax,ay]=w[i-1],[bx,by]=w[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/s));for(let k=i>1?1:0;k<=n;k++)q.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
  return q.map(([x,y],i)=>{const[a,b]=q[Math.max(0,i-1)],[d,e]=q[Math.min(q.length-1,i+1)],l=Math.hypot(d-a,e-b)||1;return[x,y,-(e-b)/l,(d-a)/l]})};
 for(const[art,br,w,,,belag]of liste){const p=fein(w,2),breit=/trunk|primary|secondary/.test(art);
  band(p,0,br+1,.05,belag==='G'?0x7d6c50:0x77705f);band(p,0,br,.08,F[belag]);
  if(breit){for(const s of[-1,1])band(p,s*(br/2-.35),.15,.1,0xd9d9d2);for(let i=0;i+3<p.length;i+=6)band(p.slice(i,i+3),0,.13,.1,0xd9d9d2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(IX);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));m.receiveShadow=true;m.userData.ohneKoll=true;sc.add(m);return m}
