/* Silos, Tanks und Trafos (OSM): ersetzen die Hausklötze aus den Gebäudedaten. Höhe aus diesen Daten, Gestalt geschätzt. */
let P=null;
export async function ladeAnlagen(){if(P)return P;P=fetch('./umland/anlagen.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[]).then(L=>{
 const Z=new Map(),C=60,A=L.map(([art,x,y,hoch,r,q])=>{const p=[];for(let i=0;i<q.length;i+=2)p.push([x+q[i]/10,y+q[i+1]/10]);return{art,x,y,hoch,r,p}});
 for(const a of A){const R=Math.max(...a.p.map(q=>Math.hypot(q[0]-a.x,q[1]-a.y)))+3;for(let i=Math.floor((a.x-R)/C);i<=Math.floor((a.x+R)/C);i++)for(let j=Math.floor((a.y-R)/C);j<=Math.floor((a.y+R)/C);j++){const k=i+'|'+j;(Z.get(k)||Z.set(k,[]).get(k)).push(a)}}
 const innen=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 const nah=(x,y,p,d)=>innen(x,y,p)||p.some((a,i)=>{const b=p[(i+1)%p.length],u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-u*t,y-a[1]-v*t)<d});
 /* gehören alle Punkte (x,y,x,y…) zu einer Anlage? */
 const treffer=q=>{for(const a of Z.get(Math.floor(q[0]/C)+'|'+Math.floor(q[1]/C))||[]){let ja=true;for(let i=0;i<q.length&&ja;i+=2)ja=nah(q[i],q[i+1],a.p,1.6);if(ja)return a}return null};
 return{A,treffer,innen}});return P}
/* Rechteck um eine Fläche */
function kasten(p){let b=null;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],w=Math.atan2(q[1]-p[i][1],q[0]-p[i][0]),c=Math.cos(w),s=Math.sin(w),U=p.map(([x,y])=>x*c+y*s),V=p.map(([x,y])=>y*c-x*s),u0=Math.min(...U),u1=Math.max(...U),v0=Math.min(...V),v1=Math.max(...V),F=(u1-u0)*(v1-v0);if(!b||F<b.F){const u=(u0+u1)/2,v=(v0+v1)/2;b={F,w,l:u1-u0,b:v1-v0,x:u*c-v*s,y:u*s+v*c}}}if(b.b>b.l){[b.l,b.b]=[b.b,b.l];b.w+=Math.PI/2}return b}
/* liste: Anlagen; O,N: Nullpunkt; H(x,y): Bodenhöhe; hoehe: gemessene Höhen je Anlage */
export function baueAnlagen(T,liste,O,N,H,hoehe){if(!liste.length)return null;const Q=[],F=[],col=new T.Color(),farbe=f=>{col.set(f);return[col.r,col.g,col.b]};
 const tri=(a,b,c,f)=>{const k=farbe(f);for(const v of[a,b,c]){Q.push(v[0],v[2],-v[1]);F.push(...k)}},quad=(a,b,c,d,f)=>{tri(a,b,c,f);tri(a,c,d,f)};
 const dreh=(x,y,w,u,v,z)=>[x+Math.cos(w)*u-Math.sin(w)*v,y+Math.sin(w)*u+Math.cos(w)*v,z];
 const box=(x,y,z,w,l,b,h,f)=>{const e=[[-l/2,-b/2],[l/2,-b/2],[l/2,b/2],[-l/2,b/2]],u=e.map(([a,c])=>dreh(x,y,w,a,c,z)),o=e.map(([a,c])=>dreh(x,y,w,a,c,z+h));for(let i=0;i<4;i++)quad(u[i],u[(i+1)%4],o[(i+1)%4],o[i],f);quad(...o,f)};
 const ring=(x,y,r,z,n=20)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*6.28319/n)*r,y+Math.sin(i*6.28319/n)*r,z]);
 const mantel=(u,o,f)=>{for(let i=0;i<u.length;i++){const j=(i+1)%u.length;quad(u[i],u[j],o[j],o[i],f)}};
 const zyl=(x,y,r,z0,z1,f)=>mantel(ring(x,y,r,z0),ring(x,y,r,z1),f);
 const kuppel=(x,y,r,z,h,f)=>{let u=ring(x,y,r,z);for(let i=1;i<=4;i++){const a=i*Math.PI/8,o=ring(x,y,Math.max(.05,r*Math.cos(a)),z+h*Math.sin(a));mantel(u,o,f);u=o}};
 for(const a of liste){const x=a.x-O,y=a.y-N,z=H(x,y)-.1,m=a.hoch||hoehe?.get(a)||0,r=Math.max(1.2,a.r),p=a.p.map(q=>[q[0]-O,q[1]-N]);
  if(a.art==='silo'){const h=Math.max(6,Math.min(30,m||(r<5?14:11)));zyl(x,y,r,z,z+h,0xc3c6c0);for(let s=2.4;s<h;s+=2.4)zyl(x,y,r+.05,z+s,z+s+.12,0x8d928e);mantel(ring(x,y,r+.12,z+h),ring(x,y,.35,z+h+r*.55),0x7d8884);zyl(x,y,.35,z+h+r*.5,z+h+r*.55+.35,0x5d6662);
   for(const s of[-.25,.25])box(x+r+.12,y+s,z,0,.06,.06,h,0x4a4f52);for(let s=.4;s<h;s+=.4)box(x+r+.12,y,z+s,0,.04,.5,.04,0x4a4f52)}
  else if(a.art==='tank'){const h=Math.max(2,Math.min(16,m||r*1.5));zyl(x,y,r,z,z+h,0xdcdfe0);zyl(x,y,r+.06,z+h-.25,z+h,0x9aa1a4);kuppel(x,y,r,z+h,r*.22,0xc4c9cb);box(x+r+.1,y,z,0,.08,.5,h+.4,0x5a5f62)}
  else if(a.art==='faul'){const h=Math.max(3,Math.min(8,m?m*.6:6));zyl(x,y,r,z,z+h,0x9b9d94);zyl(x,y,r+.08,z+h-.3,z+h,0x777a72);kuppel(x,y,r,z+h,r*.5,0x4f6b52)}
  else if(a.art==='guelle'){const h=Math.max(2,Math.min(5,m||4));zyl(x,y,r,z,z+h,0x8f8d84);zyl(x,y,r-.25,z,z+h,0x77756d);mantel(ring(x,y,r-.25,z+h),ring(x,y,r,z+h),0xa6a49b);const d=ring(x,y,r-.25,z+h-.7);for(let i=0;i<d.length;i++)tri([x,y,z+h-.7],d[i],d[(i+1)%d.length],0x3d3222)}
  else if(a.art==='fahr'){/* Fahrsilo: drei Betonwände, abgedeckter Siliagehaufen */const k=kasten(p),l=k.l,b=k.b,E=(u,v,s)=>dreh(k.x,k.y,k.w,u,v,H(k.x,k.y)+s);
   for(const s of[-1,1])box(...E(0,s*(b/2-.15),-.1),k.w,l,.3,2.4,0xa8a69e);box(...E(-l/2+.15,0,-.1),k.w,.3,b,2.4,0xa8a69e);
   const q=[[-l/2+.3,-b/2+.3,.1],[l/2,-b/2+.3,.1],[l/2,b/2-.3,.1],[-l/2+.3,b/2-.3,.1],[-l/2+1.2,-b/4,2.6],[l*.22,-b/4,2.6],[l*.22,b/4,2.6],[-l/2+1.2,b/4,2.6]].map(e=>E(...e));
   for(const[i,j,c,d]of[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(q[i],q[j],q[c],q[d],0x2f3431);for(let u=-l/2+2;u<l*.2;u+=2.4)for(const v of[-b/8,b/8])box(...E(u,v,2.58),k.w,.8,.8,.16,0x141414)}
  else if(a.art==='turm'){/* Trafoturm: fensterloser Backsteinturm mit Zeltdach und Isolatoren */const k=kasten(p),l=Math.min(4,Math.max(2.2,k.l)),b=Math.min(4,Math.max(2.2,k.b)),h=Math.max(6,Math.min(11,m||8));
   box(x,y,z,k.w,l,b,h,0x9a533c);for(let s=.5;s<h;s+=.5)box(x,y,z+s,k.w,l+.02,b+.02,.04,0xb9927c);const e=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>dreh(x,y,k.w,u*(l/2+.25),v*(b/2+.25),z+h));for(let i=0;i<4;i++)tri(e[i],e[(i+1)%4],[x,y,z+h+1.3],0x4a3a34);
   box(...dreh(x,y,k.w,0,-b/2-.02,z),k.w,1,.06,2,0x52595c);box(...dreh(x,y,k.w,0,-b/2-.06,z+1.4),k.w,.28,.02,.24,0xe6c419);for(const s of[-.6,0,.6]){box(...dreh(x,y,k.w,s,b/2+.2,z+h-1),k.w,.08,.4,.08,0x3f4447);box(...dreh(x,y,k.w,s,b/2+.38,z+h-.94),k.w,.14,.14,.24,0x6b3a2a)}}
  else{/* Trafostation: niedrige Blechkabine mit Lüftungstüren und Warnschild */const k=kasten(p),l=Math.min(6,Math.max(1.6,k.l)),b=Math.min(3.2,Math.max(1.2,k.b)),h=l>3.4?2.5:1.9;
   box(x,y,z,k.w,l+.3,b+.3,.22,0x8b8a84);box(x,y,z+.22,k.w,l,b,h-.22,0x8f9c90);box(x,y,z+h,k.w,l+.18,b+.18,.12,0x5f6a63);
   const t=Math.max(1,Math.floor(l/1.1));for(const s of[-1,1])for(let i=0;i<t;i++){const u=-l/2+(i+.5)*l/t,v=s*(b/2+.012);box(...dreh(x,y,k.w,u,v,z+.35),k.w,l/t-.14,.02,h-.55,0x7c897e);for(let n=0;n<4;n++)box(...dreh(x,y,k.w,u,v+s*.012,z+.55+n*.13),k.w,l/t-.4,.012,.05,0x4d574f);if(!i)box(...dreh(x,y,k.w,u,v+s*.014,z+h-.6),k.w,.22,.012,.19,0xe6c419)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setAttribute('color',new T.Float32BufferAttribute(F,3));g.computeVertexNormals();
 const M=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));M.receiveShadow=true;return M}
